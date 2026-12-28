/* Chapter 9 - Noise and Digital Modulation
   The look of Chapters 1 to 3: content 16 pt, text 60 : figure 40 on every slide with a figure.
   Colours: orange = height (voltage, power, noise, SNR, energy), blue = time, frequency, bandwidth and rates,
   purple = phase, green = result. So ASK is orange, FSK is blue and PSK is purple.
   One letter, one meaning: k = Boltzmann's constant, n = bits per symbol, M = number of symbols, L = bits in a block,
   p = bit error rate, N = noise power, N_0 = noise power density, S = signal power, eta = spectral efficiency.
   The code rate has no letter (r is the pulse rate in Chapter 1). Bit rates are in b/s, as in the other chapters.
   Order of the topics: the plan of 2026-12-25. The energy per bit stands in Part 5, just before the bit error rate.
   A step that uses a ready-made formula shows it in the step: rule(tex). */
(function () {
  const { T, L, M, N, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS, SP, QUICK } = App.B;
  const P1 = "Noise", P2 = "ASK, FSK and PSK", P3 = "More bits per symbol", P4 = "Pulses and bandwidth",
    P5 = "Detection and bit errors", P6 = "Choosing a method", P7 = "Chapter review", P8 = "Examples to review at home";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, exp = Math.exp, abs = Math.abs, floor = Math.floor, log10 = Math.log10, sqrt = Math.sqrt,
    { sinc, undb, rng, gauss } = App.dsp, { rcSpec, rcPulse } = App.ch09;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  // show: [[k, n]] = the figure k (from 0) appears with the step n, because it shows a result
  const example = (part, title, given, find, rows, fig, { show = [], ...o } = {}) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b, k) => { const at = show.find((x) => x[0] === k); return at ? F(at[1], b) : b; }), { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });
  // a rule that a step uses, in grey (never only a code)
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });
  // a part that disappears is struck out in red, with the reason beside it
  const zero = (tex, note) => "\\,\\textcolor{e03131}{\\cancel{\\textcolor{556270}{" + tex + "}}^{\\;\\text{" + (note || "average = 0") + "}}}";
  // a word problem with visible steps, in class or for reading at home: a figure to draw is shown finished
  const solved = (part, title, problem, rows, fig, o) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b) => (b.type === "draw" ? b.done : b)), { top: [PB(problem)] });
  // Part 8: examples to read at home. They use only what the lecture part teaches. The kicker names the topic
  const home = (topic, hard, x) => Object.assign(x, { part: P8, kicker: "Review at home · " + topic + (hard ? " · harder" : "") });
  // a practice in class: session n, problem i of m. The steps are the instructor's answer
  const inClass = (n, i, m, x) => Object.assign(x, { kicker: "Practice in class " + n + " · problem " + i + " of " + m });
  // homework: slide n, the first problem has the number start. At most 6 problems in a chapter, about 55 minutes
  const homework = (n, start, problems, answers) => ({ kind: "homework", part: P7, title: "Homework (" + n + ")",
    blocks: [L(problems, { ordered: true, start, style: { display: "flex", flexDirection: "column", gap: "14px" } })], answer: [L(answers, { ordered: true, start })] });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
  // two small graphs side by side: time and frequency
  const pair = (h, a, b) => G([
    mini(h, Object.assign({ w: 206, pad: { l: 6, r: 35, t: 18, b: 4 } }, a)),
    mini(h, Object.assign({ w: 212, pad: { l: 6, r: 35, t: 18, b: 4 }, xlabel: "$f$" }, b)),
  ], { gap: 16 });
  const constel = (w, h, o) => W("constel", Object.assign({ w, h }, o));
  const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, k) => a + k * d);
  // a horizontal line at y from a to b, and a filled block from y0 to y1
  const flat = (y, a, b, cls) => ({ f: () => y, x: [a, b], n: 2, cls });
  const block = (y0, y1, a, b, k, thin) => ({ f: () => y1, x: [a, b], n: 2, cls: "s" + k + (thin ? " pl-thin" : ""), fill: "f" + k, base: y0 });

  /* ---- signals ---- */
  // smooth noise with the RMS value 1; rate = independent values per unit of time
  const noise = (seed, rate) => { const r = rng(seed), a = Array.from({ length: 4096 }, () => gauss(r)); return (t) => { const u = (t + 20) * rate, k = floor(u), w = u - k; return 1.22 * (a[k & 4095] * (1 - w) + a[(k + 1) & 4095] * w); }; };
  // the bits as levels +1 and -1, one bit per unit of time
  const bit = (b, t) => b[Math.max(0, Math.min(b.length - 1, floor(t)))];
  const level = (b) => (t) => (bit(b, t) ? 1 : -1);
  // keyed carriers; f = whole carrier cycles per bit
  const ask = (b, f) => (t) => (bit(b, t) ? cos(TAU * f * t) : 0);
  const fsk = (b, f1, f0) => (t) => cos(TAU * (bit(b, t) ? f1 : f0) * t);
  const psk = (b, f) => (t) => level(b)(t) * cos(TAU * f * t);
  // symbols with a phase in degrees and an amplitude
  const symbols = (s, f) => (t) => { const [A, d] = s[Math.max(0, Math.min(s.length - 1, floor(t)))]; return A * cos(TAU * f * t + d * PI / 180); };
  const grid = (n, d) => range(d || 1, n - (d || 1), d || 1).map((k) => [k, "sd pl-dash pl-thin"]);
  const bitLabels = (b, y, d, cls) => b.map((v, k) => [(k + 0.5) * (d || 1), y, "<b>" + v + "</b>", "b", cls || ""]);

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7, P8];
  const divider = (part, fig) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part), { style: { gap: "13px" } }), fig.type ? fig : W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, fig)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "09", week: 10, title: "Noise and Digital Modulation", pt: 16,
    slides: [

      /* ---------------- 1. Noise ---------------- */
      (() => { const z = noise(3, 14); return divider(P1, { y: [-1.7, 1.7], curves: [{ f: (t) => sin(TAU * t / 2) + 0.27 * z(t), cls: "s2 pl-thin", n: 900 }, { f: (t) => sin(TAU * t / 2), cls: "s1" }] }); })(),

      (() => {
        const b = [1, 0, 1, 1, 0, 0, 1, 0], z = noise(5, 12), y = [-1.35, 1.35];
        const fig = (A) => mini(132, { x: [0, 8], y, curves: [{ f: (t) => A * level(b)(t) + 0.13 * z(t), cls: "sd pl-thin", n: 1500 }, { f: (t) => A * level(b)(t), cls: "s2", n: 1500 }] });
        return concept(P1, "Noise limits every receiver", DEF([
          ["1", 2, "Near the transmitter", "The signal is strong. The noise is there too, but it is much smaller."],
          ["2", 2, "Farther away", "The signal is weaker, and the noise is the same. The bits can still be read."],
          ["3", 2, "Too far away", "The noise is as large as the signal. The receiver now reads some bits wrongly."],
        ], { rowh: 126, gap: 14 }), [fig(1), fig(0.42), fig(0.13)],
        { top: [T("<b>Noise</b> is a random voltage that adds to every signal. It never stops, and it cannot be predicted.")],
          bottom: [T("The <b>signal-to-noise ratio</b> (SNR) is the signal power divided by the noise power. An amplifier makes both larger by the same factor, so it cannot make a weak signal clearer.")] });
      })(),

      (() => {
        const z = noise(8, 30), zb = noise(9, 40);
        const burst = (t) => { const u = ((t % 1) + 1) % 1; return exp(-Math.pow((u - 0.25) / 0.07, 2)); };
        return concept(P1, "Where noise comes from", DEF([
          ["1", 2, "Thermal noise: every conductor", "The electrons in a warm conductor move at random. This makes a small random voltage in every resistor, antenna and transistor."],
          ["2", 0, "Machines and power lines", "Switches, motors and sparks make short pulses. Corona on a high-voltage line makes bursts that repeat with the 50 Hz voltage."],
          ["3", 0, "Nature: lightning and the sun", "Lightning gives strong pulses, mainly below 30 MHz. The sun gives weak noise above that."],
        ], { rowh: 146, gap: 14 }), [
          mini(148, { y: [-1.3, 1.3], curves: [{ f: (t) => 0.3 * z(t), cls: "s2 pl-thin", n: 900 }] }),
          mini(148, { y: [-1.3, 1.3], curves: [{ f: (t) => 0.75 * sin(TAU * t), cls: "sd pl-dash pl-thin" }, { f: (t) => (0.03 + 0.36 * burst(t)) * zb(t), cls: "s0 pl-thin", n: 1200 }], labels: [[2.05, 1.38, "voltage, 50 Hz", "tl", "dim"]] }),
          mini(148, { y: [-1.3, 1.3], curves: [{ f: (t) => 0.05 * z(t) + (t > 1.2 ? 1.25 * exp(-(t - 1.2) / 0.16) * cos(24 * (t - 1.2)) : 0), cls: "s0 pl-thin", n: 1400 }] }),
        ], { bottom: [T("Thermal noise is always present, so this part calculates with it. All other noise must be measured.")] });
      })(),

      concept(P1, "Noise power grows with the bandwidth", [
        T("Thermal noise is equally strong at all radio frequencies. Such noise is called <b>white noise</b>."),
        KEY("\\cH{N} = \\cH{N_0}\\,\\cT{B}"),
        DEF([
          ["$N_0$", 2, "Noise power density, in W/Hz", "The noise power in each hertz of bandwidth"],
          ["$B$", 1, "Bandwidth of the receiver, in Hz", "Its filter stops the noise at all other frequencies."],
          ["$N$", 2, "Noise power, in W", "The area of the rectangle: height times width"],
          ["½", 0, "Two-sided spectrum: the same power", "Height $N_0/2$, width $2B$: $2B \\times N_0/2 = N_0B$"],
        ], { gap: 10 }),
      ], [
        plot({ h: 232, x: [0, 10], y: [0, 1.6], xticks: [], yticks: [[1, "$N_0$"]], grid: false, xlabel: "$f$", ylabel: "one-sided", pad: { l: 66, r: 40, t: 34, b: 42 },
          curves: [block(0, 1, 4.6, 7.4, 2), flat(1, 0, 10, "s2 pl-dash")], spans: [[4.6, 7.4, 1.22, 1, "$B$"]], labels: [[6, 0.5, "$N$", "c", "c2"]] }),
        plot({ h: 232, x: [-10, 10], y: [0, 1.6], xticks: [[0, "0"]], yticks: [[0.5, "$N_0/2$"]], yaxis: "zero", grid: false, xlabel: "$f$", ylabel: "two-sided", pad: { l: 66, r: 40, t: 34, b: 42 },
          curves: [block(0, 0.5, -7.4, -4.6, 2), block(0, 0.5, 4.6, 7.4, 2), flat(0.5, -10, 10, "s2 pl-dash")], spans: [[4.6, 7.4, 0.74, 1, "$B$"], [-7.4, -4.6, 0.74, 1, "$B$"]] }),
      ]),

      concept(P1, "Thermal noise: −174 dBm in each hertz", [
        T("Heat moves the electrons in every conductor. Theory and measurement show that this gives the noise power density $kT$."),
        FL([
          ["Formula", T("$k$ is Boltzmann's constant, and $T$ is in kelvin:"), "\\cH{N_0} = kT, \\qquad k = 1.38 \\times 10^{-23}\\ \\text{J/K}"],
          ["Kelvin", T("Data sheets use 17 °C: $T = 17 + 273 = 290$ K")],
          ["Multiply", "\\cH{N_0} = 1.38 \\times 10^{-23} \\times 290 = 4.00 \\times 10^{-21}\\ \\text{W/Hz}"],
          ["Milliwatts", T("dBm compares with 1 mW, so change the unit:"), "4.00 \\times 10^{-21}\\ \\text{W} = 4.00 \\times 10^{-18}\\ \\text{mW}"],
          ["In dBm", "\\log_{10}(4.00 \\times 10^{-18}) = 0.60 - 18 = -17.4", "10 \\times (-17.4) = \\cH{-174}\\ \\text{dBm}"],
        ], { labelw: 108, gap: 9, frag: false }),
        KEY("\\cH{N_0} = \\cH{-174}\\ \\text{dBm in each hertz, at 290 K}", { tone: "ans" }),
      ], [
        plot({ h: 330, x: [0, 10], y: [0, 1.5], xaxis: "bottom", xticks: [], yticks: [[1, "−174"]], grid: false, xlabel: "$f$", ylabel: "dBm in each hertz", pad: { l: 62, r: 40, t: 34, b: 42 },
          curves: [block(0, 1, 4, 5, 2), flat(1, 0, 10, "s2 pl-dash")], spans: [[4, 5, 1.16, 1, "1 Hz"]] }),
        T("Each hertz brings the same noise power. It is very small, but a weak radio signal is small too."),
        T("The unit: 1 J = 1 W × 1 s, and 1 s = 1/Hz. So J and W/Hz are the same."),
      ]),

      concept(P1, "The noise floor: add the bandwidth", [
        FL([
          ["Power", T("The noise of all hertz together:"), "\\cH{N} = \\cH{N_0}\\,\\cT{B}"],
          ["Decibels", T("In decibels, a product becomes a sum:"), "\\cH{N_{\\text{dBm}}} = \\cH{N_{0,\\text{dBm}}} + 10\\log_{10}\\cT{B}"],
        ], { labelw: 108, gap: 12, frag: false }),
        KEY("\\cH{N_{\\text{dBm}}} = \\cH{-174} + 10\\log_{10}\\cT{B} \\qquad (\\cT{B} \\text{ in Hz})", { tone: "ans" }),
        FL([
          ["12.5 kHz", T("The channel of a utility radio has 12 500 Hz:"), "10\\log_{10}12\\,500 = 10 \\times 4.10 = \\cT{41.0}", "\\cH{N} = -174 + 41.0 = \\cH{-133.0}\\ \\text{dBm}"],
          ["$10 \\times B$", T("Ten times the bandwidth, ten times the noise:"), "10\\log_{10}10 = 10\\ \\text{dB more}"],
        ], { labelw: 108, gap: 12, num: 3, frag: false }),
      ], [
        plot({ h: 400, x: [3, 8], y: [-150, -84], xaxis: "bottom", xticks: [[3, "1 k"], [4, ""], [5, "100 k"], [6, ""], [7, "10 M"], [8, ""]], yticks: [[-140, "−140"], [-120, "−120"], [-100, "−100"]], xlabel: "Hz", ylabel: "noise floor (dBm)", pad: { l: 62, r: 50, t: 34, b: 42 },
          curves: [{ f: (x) => -174 + 10 * x, n: 2, cls: "s2" }], dots: [[log10(12500), -133.03, "f1 s1"], [log10(2e5), -120.99, "f1 s1"], [log10(2e7), -100.99, "f1 s1"]],
          labels: [[log10(12500) + 0.22, -134.6, "utility radio, 12.5 kHz", "l", "c1"], [log10(2e5) + 0.22, -122.6, "FM, 200 kHz", "l", "c1"], [log10(2e7) - 0.12, -99.4, "Wi-Fi, 20 MHz", "br", "c1"]] }),
        T("The <b>noise floor</b> is the noise power in the band of the receiver. A signal below it cannot be read directly."),
      ]),

      example(P1, "Example: the same signal in two receivers", "<b class='c2'>−95 dBm</b> arrives at a telemetry radio with <b class='c1'>12.5 kHz</b> and at a Wi-Fi receiver with <b class='c1'>20 MHz</b>. Both are at 290 K and add no noise.", "the noise and the SNR", [
        ["Variables", T("$S = -95$ dBm, $B = 12.5$ kHz or 20 MHz")],
        ["Equation", "\\cH{N} = -174 + 10\\log_{10}\\cT{B}, \\quad \\cR{\\SNR} = \\cH{S} - \\cH{N}"],
        ["Radio", "10\\log_{10}12\\,500 = \\cT{41.0}", "\\cH{N} = -174 + 41.0 = \\cH{-133.0}\\ \\text{dBm}", "\\cR{\\SNR} = -95 - (-133.0) = \\cR{38.0}\\ \\text{dB}"],
        ["Wi-Fi", "10\\log_{10}(20 \\times 10^6) = \\cT{73.0}", "\\cH{N} = -174 + 73.0 = \\cH{-101.0}\\ \\text{dBm}", "\\cR{\\SNR} = -95 - (-101.0) = \\cR{6.0}\\ \\text{dB}"],
        ["ans", T("38 dB and 6 dB. The wide receiver collects 73 − 41 = 32 dB more noise.")],
      ], plot({ h: 330, x: [0, 2], y: [-145, -80], xaxis: "bottom", xticks: [[0.5, "radio"], [1.5, "Wi-Fi"]], yticks: [[-140, "−140"], [-120, "−120"], [-100, "−100"]], grid: false, ylabel: "dBm", pad: { l: 62, r: 40, t: 34, b: 42 },
        curves: [block(-145, -133, 0.1, 0.9, "d"), block(-145, -101, 1.1, 1.9, "d"), flat(-95, 0.1, 1.9, "s2")], rises: [[0.5, -133, -95, 3, "38 dB"], [1.5, -101, -95, 3, ""]], labels: [[0.1, -94, "signal", "bl", "c2"], [1.5, -94, "6 dB", "b", "c3"], [0.15, -139, "noise", "l"], [1.15, -120, "noise", "l"]] }), { gap: 8, show: [[0, 4]] }),

      concept(P1, "Noise figure: the receiver makes the SNR worse", [
        T("An amplifier adds noise of its own. The <b>noise figure</b> NF is the SNR that is lost in the amplifier, in dB:"),
        KEY("\\text{NF} = \\cR{\\SNR_{\\text{in}}} - \\cR{\\SNR_{\\text{out}}}"),
        T("Example: an amplifier with a gain of 20 dB. The noise at its input is the noise floor for 1 MHz: $-174 + 60 = -114$ dBm."),
        DEF([
          ["$S$", 2, "Signal: −90 + 20 = −70 dBm", "It gets the gain."],
          ["$N$", 0, "Noise: −114 + 20 + 6 = −88 dBm", "It gets the gain, and 6 dB from the amplifier's own noise."],
          ["SNR", 3, "Input: 24 dB, output: 18 dB", "−90 − (−114) = 24 dB, and −70 − (−88) = 18 dB<br>The difference is the noise figure: NF = 24 − 18 = 6 dB"],
        ], { gap: 8 }),
      ], [
        plot({ h: 400, x: [0, 2], y: [-124, -56], xaxis: "bottom", xticks: [[0.5, "input"], [1.5, "output"]], yticks: [], grid: false, ylabel: "dBm", pad: { l: 20, r: 50, t: 34, b: 42 },
          curves: [block(-124, -114, 0.1, 0.9, "d"), block(-124, -88, 1.1, 1.9, "d"), flat(-90, 0.1, 0.9, "s2"), flat(-70, 1.1, 1.9, "s2")], rises: [[0.5, -114, -90, 3, "24 dB"], [1.5, -88, -70, 3, "18 dB"]],
          labels: [[0.12, -89, "−90", "bl", "c2"], [1.12, -69, "−70", "bl", "c2"], [0.12, -119, "−114", "l"], [1.12, -94, "−88", "l"]] }),
        T("Receivers for radios have a noise figure of about 3 to 10 dB."),
      ]),

      concept(P1, "The noise floor of a real receiver", [
        FL([
          ["Output", T("The receiver loses the noise figure:"), "\\cR{\\SNR_{\\text{out}}} = \\cR{\\SNR_{\\text{in}}} - \\text{NF}"],
          ["Input", T("$\\SNR_{\\text{in}}$ is the signal minus the noise floor:"), "\\cR{\\SNR_{\\text{out}}} = \\cH{S} - (-174 + 10\\log_{10}\\cT{B}) - \\text{NF}"],
          ["Together", T("Write both noise terms in one bracket:"), "\\cR{\\SNR_{\\text{out}}} = \\cH{S} - (-174 + 10\\log_{10}\\cT{B} + \\text{NF})"],
        ], { labelw: 108, gap: 9, frag: false }),
        T("So a real receiver works as if its noise floor were higher by NF:"),
        KEY("\\cH{N} = -174 + 10\\log_{10}\\cT{B} + \\text{NF}", { tone: "ans" }),
        FL([
          ["1 MHz", T("With the values of the slide before:"), "\\cH{N} = -174 + 60 + 6 = \\cH{-108}\\ \\text{dBm}", "\\cR{\\SNR} = -90 - (-108) = \\cR{18}\\ \\text{dB, as before}"],
        ], { labelw: 108, gap: 9, num: 4, frag: false }),
      ], plot({ h: 456, x: [0, 3], y: [-182, -70], xaxis: "bottom", xticks: [[0.5, "$B$"], [1.5, "NF"], [2.5, "SNR"]], yticks: [[-174, "−174"], [-108, "−108"]], grid: false, ylabel: "dBm", pad: { l: 62, r: 40, t: 44, b: 42 },
        curves: [flat(-174, 0, 3, "sd pl-dash pl-thin"), flat(-108, 0, 3, "sd pl-dash pl-thin"), block(-174, -114, 0.12, 0.88, 1), block(-114, -108, 1.12, 1.88, "d"), block(-108, -90, 2.12, 2.88, 3), flat(-90, 0.12, 2.88, "s2")],
        labels: [[0.5, -144, "+60", "c", "c1"], [1.5, -115, "+6", "t"], [2.5, -99, "18", "c", "c3"], [0.12, -89, "signal, −90 dBm", "bl", "c2"]] })),

      concept(P1, "The sensitivity of a receiver", [
        T("The <b>sensitivity</b> $S_{\\min}$ is the smallest signal power with which a receiver still works well."),
        FL([
          ["Noise", T("The receiver has its noise floor:"), "\\cH{N} = -174 + 10\\log_{10}\\cT{B} + \\text{NF}"],
          ["Need", T("The modulation needs at least $\\SNR_{\\min}$ above this noise:"), "\\cH{S_{\\min}} = \\cH{N} + \\cR{\\SNR_{\\min}}"],
        ], { labelw: 108, gap: 12, frag: false }),
        KEY("\\cH{S_{\\min}} = -174 + 10\\log_{10}\\cT{B} + \\text{NF} + \\cR{\\SNR_{\\min}}", { tone: "ans" }),
        FL([
          ["Example", T("$B = 200$ kHz, NF = 6 dB, $\\SNR_{\\min} = 12$ dB"), "10\\log_{10}200\\,000 = \\cT{53}", "\\cH{N} = -174 + 53 + 6 = \\cH{-115}\\ \\text{dBm}", "\\cH{S_{\\min}} = -115 + 12 = \\cH{-103}\\ \\text{dBm}"],
        ], { labelw: 108, gap: 12, num: 3, frag: false }),
      ], [
        plot({ h: 400, x: [0, 10], y: [-126, -72], xaxis: "bottom", xticks: [[6, "limit"]], yticks: [[-115, "−115"], [-103, "−103"]], grid: false, xlabel: "distance", ylabel: "dBm", pad: { l: 62, r: 24, t: 34, b: 42 }, xlabelAnchor: "br",
          curves: [flat(-115, 0, 10, "s0 pl-thin"), flat(-103, 0, 10, "s3 pl-dash"), { f: (x) => -73 - 5 * x, x: [0, 9.6], n: 2, cls: "s2" }], dots: [[6, -103, "f3 s3"]], rises: [[1.2, -115, -103, 3, "12 dB"]],
          labels: [[2.4, -83, "received signal", "bl", "c2"], [9.9, -102.4, "$S_{\\min}$", "br", "c3"], [3.4, -115.6, "noise floor $N$", "tl"]] }),
        T("The signal becomes weaker with the distance. Beyond the green dot, the receiver makes too many errors."),
      ]),

      concept(P1, "Three ways to a better sensitivity", DEF([
          ["$B$", 1, "A narrower band collects less noise", "100 kHz instead of 200 kHz: $10\\log_{10}100\\,000 = 50$<br>$S_{\\min} = -174 + 50 + 6 + 12 = -106$ dBm<br>The price: fewer bits per second fit into the band."],
          ["NF", 0, "A better first amplifier adds less noise", "NF = 3 dB instead of 6 dB:<br>$S_{\\min} = -174 + 53 + 3 + 12 = -106$ dBm<br>The price: the amplifier costs more."],
          ["SNR", 3, "A simpler modulation needs less SNR", "9 dB instead of 12 dB:<br>$S_{\\min} = -174 + 53 + 6 + 9 = -106$ dBm<br>The price: fewer bits in each symbol (Parts 3 and 5)."],
        ], { rowh: 132, gap: 12 }),
        plot({ h: 420, x: [0, 4], y: [-182, -84], xaxis: "bottom", xticks: [[0.5, "now"], [1.5, "$B$"], [2.5, "NF"], [3.5, "SNR"]], yticks: [[-174, "−174"]], grid: false, ylabel: "dBm", pad: { l: 62, r: 20, t: 34, b: 42 },
          curves: [[-121, -115, -103], [-124, -118, -106], [-121, -118, -106], [-121, -115, -106]].flatMap(([b, n, s], k) => [block(-174, b, k + 0.12, k + 0.88, 1), block(b, n, k + 0.12, k + 0.88, "d"), block(n, s, k + 0.12, k + 0.88, 3)]).concat(flat(-174, 0, 4, "sd pl-dash pl-thin")),
          labels: [[0.5, -148, "53", "c", "c1"], [1.5, -149, "50", "c", "c1"], [2.5, -148, "53", "c", "c1"], [3.5, -148, "53", "c", "c1"], [0.5, -102, "−103", "b", "c2"], [1.5, -105, "−106", "b", "c2"], [2.5, -105, "−106", "b", "c2"], [3.5, -105, "−106", "b", "c2"]] }),
        { top: [T("A smaller value is better: −106 dBm is better than −103 dBm. The receiver of the slide before has −103 dBm.")],
          bottom: [T("3 dB better means that one half of the transmitter power is enough for the same distance.")] }),

      example(P1, "Example: the sensitivity of a meter radio", "The radio of an electricity meter has a bandwidth of <b class='c1'>150 kHz</b> and a noise figure of <b>7 dB</b>. It needs an SNR of <b class='c3'>12 dB</b>.", "$S_{\\min}$", [
        ["Variables", T("$B = 150\\,000$ Hz, NF = 7 dB, $\\SNR_{\\min} = 12$ dB")],
        ["Equation", "\\cH{S_{\\min}} = -174 + 10\\log_{10}\\cT{B} + \\text{NF} + \\cR{\\SNR_{\\min}}"],
        ["Substitute", "10\\log_{10}150\\,000 = 10 \\times 5.18 = \\cT{51.8}", "\\cH{S_{\\min}} = -174 + 51.8 + 7 + 12"],
        ["Calculate", "\\cH{S_{\\min}} = \\cH{-103.2}\\ \\text{dBm}", "10^{-103.2/10} = 4.8 \\times 10^{-11}\\ \\text{mW} = 0.048\\ \\text{pW}"],
        ["ans", T("−103.2 dBm. A weaker signal gives too many wrong bits.")],
      ], plot({ h: 330, x: [0, 3], y: [-182, -92], xaxis: "bottom", xticks: [[0.5, "$B$"], [1.5, "NF"], [2.5, "SNR"]], yticks: [[-174, "−174"]], grid: false, ylabel: "dBm", pad: { l: 62, r: 40, t: 44, b: 42 },
        curves: [flat(-174, 0, 3, "sd pl-dash pl-thin"), block(-174, -122.2, 0.12, 0.88, 1), block(-122.2, -115.2, 1.12, 1.88, "d"), block(-115.2, -103.2, 2.12, 2.88, 3)],
        labels: [[0.5, -148, "+51.8", "c", "c1"], [1.5, -114.2, "+7", "b"], [2.5, -102.4, "−103.2", "b", "c2"], [2.5, -109.4, "+12", "c", "c3"]] }), { gap: 12, show: [[0, 4]] }),

      QUICK(P1, "noise and sensitivity", [
        ["A receiver has a bandwidth of 1 MHz and a noise figure of 4 dB. Find its noise power.", "\\cH{N} = -174 + 10\\log_{10}\\cT{B} + \\text{NF} = -174 + 10\\log_{10}\\cT{10^6} + 4", "= -174 + 60 + 4 = \\cH{-110}\\ \\text{dBm}"],
        ["It needs an SNR of 10 dB. Find its sensitivity.", "\\cH{S_{\\min}} = \\cH{N} + \\cR{\\SNR_{\\min}} = -110 + 10 = \\cH{-100}\\ \\text{dBm}"],
        ["A signal of −92 dBm arrives. Find the SNR. How many decibels are left above the sensitivity?", "\\cR{\\SNR} = -92 - (-110) = \\cR{18}\\ \\text{dB}", "-92 - (-100) = 8\\ \\text{dB}"],
      ], { cols: 1 }),

      ...(() => {
        const chain = (S, N, names) => plot({ h: 400, x: [0, 2.35], y: [-126, -58], xaxis: "bottom", xticks: names.map((t, k) => [k + (k ? 0 : 0.12), t]), yticks: [], grid: false, ylabel: "dBm", pad: { l: 14, r: 44, t: 34, b: 42 },
          curves: [{ f: (x) => (x < 1 ? N[0] + (N[1] - N[0]) * x : x < 2 ? N[1] + (N[2] - N[1]) * (x - 1) : N[2]), cls: "s0", fill: "fd", base: -126 }, { f: (x) => (x < 1 ? S[0] + (S[1] - S[0]) * x : x < 2 ? S[1] + (S[2] - S[1]) * (x - 1) : S[2]), cls: "s2" }],
          rises: [0, 1, 2].map((k) => [k + (k ? 0 : 0.06), N[k], S[k], 3, (S[k] - N[k]) + (k === 2 ? " dB" : "")]),
          labels: S.map((v, k) => (k || S[1] < v ? [k + (k ? 0 : 0.04), v + 1.5, String(v).replace("-", "−"), k ? "b" : "bl", "c2"] : [0.16, v - 0.5, String(v).replace("-", "−"), "tl", "c2"])).concat(N.map((v, k) => [k + (k ? 0 : 0.04), v - 1.5, String(v).replace("-", "−"), k ? "t" : "tl"])) });
        return [
          concept(P1, "The first amplifier decides (1): amplifier, then cable", [
            T("The signal at the antenna has −90 dBm. For 1 MHz, the noise floor is −114 dBm. An amplifier (20 dB, NF = 1 dB) stands at the antenna. Then a cable loses 3 dB."),
            FL([
              ["Antenna", "\\cR{\\SNR} = \\cH{-90} - (-114) = \\cR{24}\\ \\text{dB}"],
              ["Amplifier", T("Both get 20 dB. The noise gets 1 dB more:"), "\\cH{S} = -90 + 20 = \\cH{-70}\\ \\text{dBm}", "N = -114 + 20 + 1 = -93\\ \\text{dBm}"],
              ["Cable", T("Both are far above the noise floor now. So the cable makes both 3 dB smaller:"), "\\cH{S} = -70 - 3 = \\cH{-73}, \\qquad N = -93 - 3 = -96"],
              ["Receiver", "\\cR{\\SNR} = \\cH{-73} - (-96) = \\cR{23}\\ \\text{dB}"],
            ], { labelw: 112, gap: 10, frag: false }),
            T("Only the 1 dB of the amplifier is lost. The cable does not make the SNR worse."),
          ], chain([-90, -70, -73], [-114, -93, -96], ["antenna", "amplifier", "cable"])),
          concept(P1, "The first amplifier decides (2): cable, then amplifier", [
            T("Now the cable comes first. The signal, the noise floor, the cable and the amplifier are the same as before."),
            FL([
              ["Signal", "\\cH{S} = -90 - 3 = \\cH{-93}\\ \\text{dBm}"],
              ["Noise", T("It stays at −114 dBm. The cable is a warm conductor, so it makes thermal noise itself. Its noise is never below the noise floor.")],
              ["Cable end", "\\cR{\\SNR} = \\cH{-93} - (-114) = \\cR{21}\\ \\text{dB}"],
              ["Amplifier", "\\cH{S} = -93 + 20 = \\cH{-73}\\ \\text{dBm}", "N = -114 + 20 + 1 = -93\\ \\text{dBm}", "\\cR{\\SNR} = \\cH{-73} - (-93) = \\cR{20}\\ \\text{dB}"],
            ], { labelw: 112, gap: 10, frag: false }),
            T("The 3 dB of the cable are lost too. So a <b>low-noise amplifier</b> (LNA) stands at the antenna: on the mast, or in front of a satellite dish."),
          ], chain([-90, -93, -73], [-114, -114, -93], ["antenna", "cable", "amplifier"])),
        ];
      })(),

      inClass(1, 1, 2, practice(P1, "Practice: the noise in a substation", "An engineer measures the noise at the site of a new radio in a 500 kV substation. A spectrum analyser with a filter of 100 kHz shows −98 dBm. The radio has a channel of 25 kHz, receives −90 dBm and needs an SNR of 15 dB. Will it work? How many decibels is this noise above the thermal noise at 290 K?", [
        ["Variables", T("Noise −98 dBm in 100 kHz, $S = -90$ dBm")],
        ["Equation", "\\cH{N} = \\cH{N_0} + 10\\log_{10}\\cT{B}, \\qquad \\SNR = \\cH{S} - \\cH{N}"],
        ["1 hertz", "\\cH{N_0} = \\cH{N} - 10\\log_{10}\\cT{B} = -98 - 50 = \\cH{-148}\\ \\text{dBm}"],
        ["25 kHz", "10\\log_{10}25\\,000 = \\cT{44.0}", "\\cH{N} = -148 + 44.0 = \\cH{-104.0}\\ \\text{dBm}", "\\cR{\\SNR} = -90 - (-104.0) = \\cR{14.0}\\ \\text{dB}"],
        ["Thermal", "-148 - (-174) = 26\\ \\text{dB}"],
        ["ans", T("No, 1 dB is missing. This noise is 26 dB above the thermal noise.")],
      ], plot({ h: 270, x: [0, 10], y: [0, 1.6], xticks: [], yticks: [], grid: false, xlabel: "$f$", ylabel: "noise in the substation", pad: { l: 24, r: 50, t: 34, b: 14 },
        curves: [flat(1, 0, 10, "s0 pl-thin"), block(0, 1, 1, 6, "d", true), block(0, 1, 7.4, 8.65, "d", true)], labels: [[3.5, 0.5, "100 kHz", "c", "c1"], [8.05, 1.04, "25 kHz", "b", "c1"]] }), { gap: 6 })),

      inClass(1, 2, 2, practice(P1, "Practice: a remote switch at the end of a valley", "The antenna of a remote switch gets −112 dBm in a channel of 12.5 kHz. The cable loses 4 dB. The receiver has NF = 6 dB and needs an SNR of 14 dB. Does the link work? Does it work with an amplifier (30 dB, NF = 1 dB) at the antenna? Its gain is so high that the noise of the later parts does not count.", [
        ["Variables", T("$S = -112$ dBm, $10\\log_{10}12\\,500 = 41.0$")],
        ["Antenna", "\\cH{N} = -174 + 41.0 = \\cH{-133.0}\\ \\text{dBm}", "\\cR{\\SNR} = -112 - (-133.0) = \\cR{21.0}\\ \\text{dB}"],
        ["Now", T("The cable takes 4 dB, and the receiver 6 dB:"), "21.0 - 4 - 6 = \\cR{11.0}\\ \\text{dB}, \\;\\text{less than 14 dB}"],
        ["Amplifier", T("Only its own noise figure counts:"), "21.0 - 1 = \\cR{20.0}\\ \\text{dB}, \\;\\text{more than 14 dB}"],
        ["ans", T("No, 3 dB are missing. With the amplifier: yes, 6 dB are to spare.")],
      ], W("chain", { w: FW, h: 120, blocks: [["Cable", "loss 4 dB", ""], ["Receiver", "NF = 6 dB", ""]] }), { gap: 10 })),

      /* ---------------- 2. ASK, FSK and PSK ---------------- */
      divider(P2, { x: [0, 4], y: [-1.3, 1.3], curves: [{ f: psk([1, 0, 1, 1], 3), cls: "s4", n: 1600 }, { f: level([1, 0, 1, 1]), cls: "s2", n: 2400 }] }),

      (() => {
        const b = [1, 0, 1, 1, 0], z = noise(21, 26), o = { x: [0, 5], vlines: grid(5) };
        return concept(P2, "What digital modulation does", DEF([
          ["1", 0, "The message is a stream of bits", "The bit rate is $R_b$, in bits per second. One bit lasts $T_b = 1/R_b$."],
          ["2", 4, "The modulator switches a carrier", "Here the carrier has two states: the second one is the first one upside down."],
          ["3", 3, "The receiver decides which state was sent", "It does not need the exact wave. As long as the noise is not too large, every bit is right."],
        ], { rowh: 126, gap: 12 }), [
          mini(136, Object.assign({ curves: [{ f: level(b), cls: "s0", n: 2400 }], labels: bitLabels(b, 1.0) }, o, { y: [-1.3, 1.9] })),
          mini(136, Object.assign({ curves: [{ f: psk(b, 2), cls: "s4", n: 1800 }] }, o)),
          mini(136, Object.assign({ curves: [{ f: (t) => 0.75 * psk(b, 2)(t) + 0.17 * z(t), cls: "sd pl-thin", n: 1500 }], labels: bitLabels(b, 1.05, 1, "c3") }, o, { y: [-1.4, 2.1] })),
        ], { top: [T("<b>Digital modulation</b> puts bits on a carrier. An antenna, a radio channel or a power line passes only a band of high frequencies, and the bits alone would not fit into it.")],
          bottom: [T("A power company uses it in meter radios, in remote switches, on the power line itself and in microwave links.")] });
      })(),

      (() => {
        const b = [1, 0, 1, 1, 0], o = { x: [0, 5], vlines: grid(5) };
        return concept(P2, "ASK, FSK and PSK of the same bits", DEF([
          ["bits", 0, "The message: 1 0 1 1 0", "A carrier has an amplitude, a frequency and a phase. The bits can switch each one."],
          ["$A$", 2, "Amplitude-shift keying (ASK)", "1: $A\\cos(2\\pi f_ct)$, 0: no carrier. This simplest form is also called on-off keying (OOK)."],
          ["$f$", 1, "Frequency-shift keying (FSK)", "1: $A\\cos(2\\pi f_1t)$, 0: $A\\cos(2\\pi f_0t)$. The amplitude is constant."],
          ["$\\phi$", 4, "Phase-shift keying (PSK)", "1: phase 0°, 0: phase 180° (upside down). With two phases, it is called binary PSK (BPSK)."],
        ], { rowh: 118, gap: 12 }), [
          mini(122, Object.assign({ curves: [{ f: level(b), cls: "s0", n: 2400 }], labels: bitLabels(b, 1.0) }, o, { y: [-1.3, 2.1], pad: { l: 10, r: 40, t: 10, b: 4 } })),
          mini(122, Object.assign({ curves: [{ f: ask(b, 2), cls: "s2", n: 1800 }] }, o)),
          mini(122, Object.assign({ curves: [{ f: fsk(b, 1, 3), cls: "s1", n: 1800 }] }, o)),
          mini(122, Object.assign({ curves: [{ f: psk(b, 2), cls: "s4", n: 1800 }] }, o)),
        ]);
      })(),

      example(P2, "Example: the two signals of a power line modem", "A modem sends <b class='c1'>2400 b/s</b> with BPSK and <b class='c2'>5 V</b> on a carrier of <b class='c1'>72 kHz</b>, into 50 Ω.", "$s(t)$ for each bit, the cycles in one bit, and the power", [
        ["Carrier", "2\\pi\\cT{f_c} = 2\\pi \\times 72\\,000 = \\cT{144\\,000\\pi}"],
        ["Signals", "1\\text{: } \\cH{5}\\cos(\\cT{144\\,000\\pi} t)\\ \\text{V}", "0\\text{: } \\cH{5}\\cos(\\cT{144\\,000\\pi} t + \\cS{180^\\circ})\\ \\text{V}"],
        ["Bit time", "\\cT{T_b} = \\dfrac{1}{\\cT{R_b}} = \\dfrac{1}{2400} = \\cT{0.000417}\\ \\text{s} = \\cT{417}\\ \\text{µs}"],
        ["Cycles", "\\cT{f_c T_b} = 72\\,000 \\times 0.000417 = \\cT{30}"],
        ["Power", rule("\\text{power of a cosine} = A^2/(2R)"), "\\cH{S} = \\dfrac{\\cH{5}^2}{2 \\times 50} = \\dfrac{25}{100} = \\cH{0.25}\\ \\text{W}"],
        ["ans", T("30 cycles in each bit, and 0.25 W. The two phases differ by 180°.")],
      ], [
        mini(190, { x: [0, 2], y: [-1.3, 2.1], vlines: grid(2), curves: [{ f: psk([1, 0], 5), cls: "s4", n: 1800 }], labels: [[0.5, 1.15, "<b>1</b>", "b"], [1.5, 1.15, "<b>0</b>", "b"]] }),
        T("The figure shows only 5 cycles in each bit. 30 cycles would be too close together to see."),
      ], { gap: 5 }),

      (() => {
        const b = [1, 0, 0, 1, 1];
        return solved(P2, "Example: read the signal of a meter", "The figure shows the signal of a water meter on an oscilloscope. The first bit ends at the first change. The data sheet says that a 1 has the lower one of the two frequencies. Which bits does the meter send, and how many per second? Find the two frequencies, and write the equation of the signal for a 1 and for a 0.", [
          ["Bits", T("The first change is at 0.5 ms, so $T_b = 0.5$ ms. The slow parts are a 1, and the fast part lasts two bits: 1 0 0 1 1")],
          ["Bit rate", "\\cT{R_b} = \\dfrac{1}{\\cT{T_b}} = \\dfrac{1}{0.0005\\ \\text{s}} = \\cT{2000}\\ \\text{b/s} = \\cT{2}\\ \\text{kb/s}"],
          ["1", "\\text{2 cycles in 0.5 ms: } \\cT{f_1} = \\dfrac{2}{0.0005} = \\cT{4000}\\ \\text{Hz}"],
          ["0", "\\text{4 cycles in 0.5 ms: } \\cT{f_0} = \\dfrac{4}{0.0005} = \\cT{8000}\\ \\text{Hz}"],
          ["ans", T("1: $3\\cos(2\\pi \\times 4000\\,t) = 3\\cos(8000\\pi t)$ V<br>0: $3\\cos(2\\pi \\times 8000\\,t) = 3\\cos(16\\,000\\pi t)$ V")],
        ], plot({ h: 280, x: [0, 2.6], y: [-3.6, 4.4], xticks: [0, 0.5, 1, 1.5, 2, 2.5], yticks: [[-3, "−3"], 0, 3], xlabel: "ms", ylabel: "V", pad: { l: 44, r: 56, t: 34, b: 42 }, curves: [{ f: (t) => 3 * fsk(b, 2, 4)(t / 0.5), x: [0, 2.499], cls: "s0", n: 1800 }] }), { gap: 8 });
      })(),

      (() => {
        const o = { y: [-0.35, 1.35], pad: { l: 10, r: 66, t: 18, b: 40 }, xlabel: "$f$" }, s = (c) => (f) => sinc(f - c);
        return concept(P2, "The bandwidth of ASK and BPSK", [
          T("Example: 2400 b/s on a carrier of 72 kHz"),
          FL([
            ["One bit", T("It is a rectangular pulse of the width $T_b$. Its spectrum is a sinc with the first zero at $1/T_b$, and $1/T_b = R_b$. Here this is 2.4 kHz.")],
            ["Carrier", T("The carrier moves the spectrum to $f_c$. Now there is one side below $f_c$ and one side above it.")],
            ["Lowest", "\\cT{f_L} = \\cT{f_c - R_b} = 72 - 2.4 = \\cT{69.6}\\ \\text{kHz}"],
            ["Highest", "\\cT{f_H} = \\cT{f_c + R_b} = 72 + 2.4 = \\cT{74.4}\\ \\text{kHz}"],
            ["Width", "\\cT{B} = \\cT{f_H - f_L} = 74.4 - 69.6 = \\cT{4.8}\\ \\text{kHz}"],
          ], { labelw: 100, gap: 12, frag: false }),
          KEY("\\text{ASK, BPSK: } \\; \\cT{B} = (\\cT{f_c + R_b}) - (\\cT{f_c - R_b}) = \\cT{2R_b}", { tone: "ans" }),
          T("This is the width from zero to zero (<b>null-to-null</b>). About 90% of the power lies inside. The small side lobes lie outside."),
        ], [
          mini(210, Object.assign({}, o, { x: [-3.4, 3.4], yaxis: "zero", xticks: [[-1, "$-R_b$"], [0, "0"], [1, "$R_b$"]], curves: [{ f: s(0), cls: "s0", fill: "fd", n: 700 }], labels: [[1.2, 1.1, "one bit", "l"]] })),
          mini(210, Object.assign({}, o, { x: [-3.4, 3.4], xlabel: "kHz", yaxisLine: false, xticks: [[-1, "69.6"], [0, "72"], [1, "74.4"]], curves: [{ f: s(0), cls: "s4", fill: "f4", n: 700 }], spans: [[-1, 1, 1.18, 1, ""]], labels: [[1.12, 1.1, "$2R_b$", "l", "c1"]] })),
        ]);
      })(),

      (() => {
        const o = { y: [-0.35, 1.5], pad: { l: 10, r: 66, t: 18, b: 40 }, xlabel: "kHz", x: [-0.5, 12.9], yaxisLine: false }, s = (c) => (f) => sinc((f - c) / 2);
        return concept(P2, "The bandwidth of FSK", [
          T("Example: the water meter with 4 and 8 kHz and 2 kb/s"),
          FL([
            ["Two parts", T("FSK is two ASK signals. One is on during each 1, and the other one during each 0.")],
            ["Each part", T("Each one needs the bit rate on both sides of its own frequency, as ASK does.")],
            ["Lowest", "\\cT{f_L} = 4 - 2 = \\cT{2}\\ \\text{kHz}"],
            ["Highest", "\\cT{f_H} = 8 + 2 = \\cT{10}\\ \\text{kHz}"],
            ["Width", "\\cT{B} = 10 - 2 = \\cT{8}\\ \\text{kHz} = (8 - 4) + 2 \\times 2"],
          ], { labelw: 108, gap: 12, frag: false }),
          KEY("\\text{FSK: } \\; \\cT{B} = |\\cT{f_1 - f_0}| + \\cT{2R_b}", { tone: "ans" }),
          T("With BPSK, this meter needs only $2 \\times 2 = 4$ kHz."),
        ], [
          mini(210, Object.assign({}, o, { xticks: [[2, "2"], [4, "4"], [6, "6"]], curves: [{ f: s(4), cls: "s1", fill: "f1", n: 700 }], labels: [[6.4, 1.1, "all bits 1", "l"]] })),
          mini(210, Object.assign({}, o, { xticks: [[2, "2"], [4, "4"], [8, "8"], [10, "10"]], curves: [{ f: s(4), cls: "s1", fill: "f1", n: 700 }, { f: s(8), cls: "s1", fill: "f1", n: 700 }], spans: [[2, 10, 1.22, 1, "8 kHz"]] })),
        ]);
      })(),

      example(P2, "Example: the band of a meter radio", "A meter radio (Wi-SUN) sends <b class='c1'>50 kb/s</b> by FSK. Its frequencies are <b class='c1'>50 kHz</b> apart, and its channel is <b class='c1'>200 kHz</b> wide.", "$B$ for FSK and for BPSK", [
        ["Variables", T("$R_b = 50$ kb/s, $|f_1 - f_0| = 50$ kHz")],
        ["FSK", "\\cT{B} = |\\cT{f_1 - f_0}| + \\cT{2R_b}", "\\cT{B} = 50 + 2 \\times 50 = \\cR{150}\\ \\text{kHz}"],
        ["Free", T("$200 - 150 = 50$ kHz, so 25 kHz on each side")],
        ["BPSK", "\\cT{B} = \\cT{2R_b} = 2 \\times 50 = \\cR{100}\\ \\text{kHz}"],
        ["ans", T("150 kHz fits into the channel. BPSK needs only 100 kHz, but its receiver is more complex.")],
      ], plot({ h: 300, x: [-125, 125], y: [0, 1.5], xaxis: "bottom", yaxisLine: false, xticks: [[-100, "−100"], [-25, "−25"], [25, "25"], [100, "100"]], yticks: [], grid: false, xlabel: "kHz", pad: { l: 14, r: 60, t: 34, b: 42 },
        curves: [{ f: (f) => (abs(f) <= 100 ? 1.46 : 0), cls: "sd pl-dash pl-thin", n: 2400 }, { f: (f) => (abs(f + 25) < 50 ? sinc((f + 25) / 50) : 0), cls: "s1", fill: "f1", n: 900 }, { f: (f) => (abs(f - 25) < 50 ? sinc((f - 25) / 50) : 0), cls: "s1", fill: "f1", n: 900 }], spans: [[-75, 75, 1.12, 3, "150 kHz"]], labels: [[-100, 1.5, "the channel", "bl"]] }), { gap: 16, show: [[0, 4]] }),

      (() => {
        // the voltage behind an envelope detector: it follows the height of each bit with a small delay
        const env = (b, A) => { const q = Math.exp(-1 / 0.13), v = [0]; b.forEach((x, k) => v.push(A * x + (v[k] - A * x) * q)); return (t) => { const k = Math.max(0, Math.min(b.length - 1, floor(t))), u = A * b[k]; return u + (v[k] - u) * Math.exp(-(t - k) / 0.13); }; };
        const b = [1, 0, 1, 1], nb = b.map((x) => 1 - x), o = { x: [0, 4], y: [-1.15, 1.75], vlines: grid(4), pad: { l: 40, r: 40, t: 14, b: 4 } }, dots = (f, k) => [0.5, 1.5, 2.5, 3.5].map((t) => [t, f(t), "f" + k + " s" + k]);
        const fig = (A, lab) => mini(138, Object.assign({}, o, { yticks: [[0.5, "0.5"]], curves: [{ f: (t) => A * ask(b, 6)(t), cls: "sd pl-thin", n: 1800 }, { f: env(b, A), cls: "s2", n: 900 }], hlines: [[0.5, "s0 pl-dash"]], dots: dots(env(b, A), 2), labels: lab }));
        return concept(P2, "Receivers for ASK and FSK", DEF([
          ["ASK", 2, "An envelope detector and a limit", "A 1 has the amplitude 1 V. The detector of Chapter 4 gives the height. In the middle of the bit, more than 0.5 V is a 1, and less is a 0."],
          ["FSK", 1, "Two filters and a comparison", "One filter passes $f_1$, the other $f_0$. Behind each stands an envelope detector. The larger voltage gives the bit."],
          ["40%", 0, "The level falls to 40%", "ASK: a 1 has only 0.4 V, less than 0.5 V. The receiver reads a 0, and this is wrong. FSK: 0.4 V is still more than 0 V, so the bit is right."],
        ], { rowh: 138, gap: 14 }), [
          fig(1, bitLabels(["1", "0", "1", "1"], 1.05)),
          mini(138, Object.assign({}, o, { y: [-0.1, 1.75], xaxis: "bottom", curves: [{ f: env(b, 1), cls: "s1", n: 900 }, { f: env(nb, 1), cls: "s4 pl-dash", n: 900 }], dots: dots(env(b, 1), 1).concat(dots(env(nb, 1), 4)), labels: [[0.5, 1.1, "filter $f_1$", "b", "c1"], [1.5, 1.1, "filter $f_0$", "b", "c4"], [2.5, 1.1, "$f_1$", "b", "c1"], [3.5, 1.1, "$f_1$", "b", "c1"]] })),
          fig(0.4, [[0.5, 0.6, "0?", "b", "c2"], [1.5, 0.6, "0", "b"], [2.5, 0.6, "0?", "b", "c2"], [3.5, 0.6, "0?", "b", "c2"]]),
        ], { bottom: [T("Neither receiver needs the phase of the carrier. A PSK receiver needs it: Part 5 shows how it works.")] });
      })(),

      { kind: "concept", part: P2, title: "Strengths and limits of ASK, FSK and PSK",
        blocks: [TB(["", "ASK", "FSK", "PSK"], [
          ["Strength", "The transmitter is only a switch. A 0 needs no battery power.", "A changing level does little harm, because the amplitude carries no data.", "It needs the least power for the same number of errors."],
          ["Limit", "Noise and a changing level look like data.", "It needs more bandwidth than ASK and PSK.", "The receiver needs the phase of the carrier."],
          ["Receiver", "An envelope detector", "Two filters and a comparison", "A copy of the carrier"],
          ["Use", "Remote controls, car keys, optical fibre", "Meter radios, Bluetooth, old telephone modems", "Satellites, meters on the power line, Wi-Fi"],
        ], { full: true, widths: [110, 330, 340, 340] }),
        T("Choose <b class='c2'>ASK</b> when the distance is short and the price matters most. Choose <b class='c1'>FSK</b> when the level changes and the receiver must be simple. Choose <b class='c4'>PSK</b> when the signal is weak or the band is narrow.")] },

      (() => {
        const b = [0, 1, 1, 0, 1], o = { x: [0, 5], vlines: grid(5), xticks: [], pad: { l: 10, r: 40, t: 14, b: 4 } }, h = 112;
        const fig = (f, cls, step) => DRAW(mini(h, o), mini(h, Object.assign({ curves: [{ f, cls, n: 1800 }] }, o)), { step });
        return inClass(2, 1, 2, practice(P2, "Practice: draw three keyed signals", "The controller of a pump sends the bits 0 1 1 0 1 at 1000 b/s. Draw the signal that the receiver sees with (a) on-off keying on a carrier of 2 kHz, (b) FSK with 1 kHz for a 0 and 3 kHz for a 1, and (c) BPSK on a carrier of 2 kHz, with the phase 0° for a 1. Say how many cycles each bit has.", [
          ["", T("One bit lasts $1/1000$ s = 1 ms. A 1 has 2 kHz × 1 ms = 2 cycles, and a 0 has no carrier.")],
          ["", T("A 0 has 1 kHz × 1 ms = 1 cycle, and a 1 has 3 cycles. The amplitude is always the same.")],
          ["", T("Every bit has 2 cycles. A 1 starts at the top, and a 0 starts at the bottom, because $\\cos 180° = -1$.")],
        ], [fig(ask(b, 2), "s2", 1), fig(fsk(b, 3, 1), "s1", 2), fig(psk(b, 2), "s4", 3)], { labelw: 0, letters: true, rowh: 108, gap: 8 }));
      })(),

      (() => {
        const z = noise(41, 26), b = [1, 0, 1, 1, 0], o = { x: [0, 5], xticks: [], pad: { l: 10, r: 40, t: 14, b: 4 } };
        return inClass(2, 2, 2, practice(P2, "Practice: choose the keying for three systems", "Choose ASK, FSK or PSK for each system, and give two reasons. (a) A cheap button with a small battery opens the gate of a substation from 15 m away. (b) A sensor sits on a turning crane, so its level at the receiver goes up and down all the time. (c) A relay sends its trip signal over 180 km of line. The signal is weak, and the channel is only 4 kHz wide.", [
          ["", T("ASK. At 15 m, the signal is far above the noise. The transmitter is one switch, and a 0 needs no battery power.")],
          ["", T("FSK. The changing level does not change the frequency. Two filters are enough, so the receiver is simple.")],
          ["", T("PSK. It gives the fewest errors for a weak signal. Its band is only $2R_b$: 2 kb/s fit into 4 kHz.")],
        ], [
          mini(112, Object.assign({ y: [-1.2, 1.2], curves: [{ f: (t) => 0.95 * cos(TAU * 3 * t), x: [0, 5], cls: "sd pl-thin", n: 1500 }] }, o)),
          mini(112, Object.assign({ y: [-1.2, 1.2], curves: [{ f: (t) => (0.55 + 0.42 * sin(TAU * t / 1.7)) * cos(TAU * 6 * t), cls: "sd pl-thin", n: 1800 }] }, o)),
          mini(112, Object.assign({ y: [-1.2, 1.2], curves: [{ f: (t) => 0.2 * cos(TAU * 4 * t) + 0.12 * z(t), cls: "sd pl-thin", n: 1500 }] }, o)),
        ], { labelw: 0, letters: true, rowh: 106, gap: 8 }));
      })(),

      /* ---------------- 3. More bits per symbol ---------------- */
      divider(P3, constel(380, 380, { m: "16qam", r: 9 })),

      (() => {
        const b = [1, 0, 1, 1, 0, 1, 0, 0];
        const fig = (n) => {
          const M0 = 1 << n, v = range(0, 8 / n - 1, 1).map((k) => parseInt(b.slice(k * n, k * n + n).join(""), 2)), y = (q) => 2 * q / (M0 - 1) - 1;
          return mini(114, { x: [0, 8], y: [-1.15, 2.4], xaxis: "bottom", grid: true, yticks: range(0, M0 - 1, 1).map((q) => [y(q), ""]), pad: { l: 14, r: 40, t: 8, b: 6 }, vlines: range(n, 8 - n, n).map((k) => [k, "sd pl-dash pl-thin"]),
            curves: [{ f: (t) => y(v[Math.min(v.length - 1, floor(t / n))]), cls: "s2", n: 2400 }],
            labels: v.map((q, k) => [(k + 0.5) * n, 1.25, "<b>" + b.slice(k * n, k * n + n).join("") + "</b>", "b"]) });
        };
        return concept(P3, "Symbols carry groups of bits", DEF([
          ["1", 2, "$n = 1$ bit per symbol: $M = 2$ states", "One pulse lasts $T_s = T_b$. Eight bits need eight symbols."],
          ["2", 2, "$n = 2$ bits per symbol: $M = 4$ states", "$T_s = 2T_b$. Four symbols are enough, so the bandwidth is only one half."],
          ["4", 2, "$n = 4$ bits per symbol: $M = 16$ states", "$T_s = 4T_b$. Two symbols are enough, and the bandwidth is one quarter."],
        ], { rowh: 111, gap: 12 }), [fig(1), fig(2), fig(4)],
        { top: [T("A <b>symbol</b> is one state of the carrier. With $M$ different states, each symbol carries $n$ bits. The <b>symbol rate</b> $R_s$ is the number of symbols per second, in baud (Bd)."),
          KEY("\\cH{M} = 2^{\\,n}, \\qquad \\cT{R_s} = \\cT{R_b}/n = 1/\\cT{T_s}, \\qquad \\cT{B} = \\cT{2R_s} \\;\\; \\text{(from zero to zero, rectangular pulses)}")] });
      })(),

      example(P3, "Example: bits, symbols and time", "In a <b>16-QAM</b> link, each symbol lasts <b class='c1'>0.5 µs</b>.", "$R_b$, and $M$ for 12 Mb/s with the same $T_s$", [
        ["Bits", T("16-QAM has $M = 16$ states. $16 = 2^4$, so $n = 4$ bits.")],
        ["Symbols", "\\cT{R_s} = \\dfrac{1}{\\cT{T_s}} = \\dfrac{1}{0.5 \\times 10^{-6}} = \\cT{2 \\times 10^6}\\ \\text{Bd} = \\cT{2}\\ \\text{MBd}"],
        ["Bit rate", "\\cT{R_b} = n\\,\\cT{R_s} = 4 \\times 2 = \\cT{8}\\ \\text{Mb/s}"],
        ["12 Mb/s", "n = \\dfrac{\\cT{R_b}}{\\cT{R_s}} = \\dfrac{12}{2} = 6\\ \\text{bits}", "\\cH{M} = 2^6 = \\cH{64}\\ \\text{states}"],
        ["ans", T("8 Mb/s. 12 Mb/s needs 64-QAM. The symbol rate and the bandwidth stay the same.")],
      ], [constel(FW, 206, { m: "16qam", axes: false, L: 4, r: 7, pad: { l: 120, r: 120, t: 16, b: 0 } }), constel(FW, 206, { m: "64qam", axes: false, L: 4, r: 6, pad: { l: 120, r: 120, t: 16, b: 0 } })], { gap: 11, show: [[1, 4]] }),

      concept(P3, "One wave from a cosine and a sine", [
        T("A carrier with any amplitude and any phase is the sum of a cosine and a sine. Example: 5 V and 53.1°, with $\\theta = 2\\pi f_ct$"),
        FL([
          ["Rule", rule("\\cos(a + b) = \\cos a\\cos b - \\sin a\\sin b")],
          ["Insert", "5\\cos(\\theta + 53.1^\\circ) = 5\\cos\\theta\\cos 53.1^\\circ - 5\\sin\\theta\\sin 53.1^\\circ"],
          ["Values", "\\cos 53.1^\\circ = 0.6, \\qquad \\sin 53.1^\\circ = 0.8"],
          ["Multiply", "5 \\times 0.6 = 3, \\qquad 5 \\times 0.8 = 4"],
          ["Result", "\\cH{5}\\cos(\\theta + \\cS{53.1^\\circ}) = \\cH{3}\\cos\\theta - \\cH{4}\\sin\\theta"],
        ], { labelw: 84, gap: 12, frag: false }),
        T("With letters, the same steps give:"),
        KEY("\\cH{A}\\cos(\\theta + \\cS{\\phi}) = \\cH{I}\\cos\\theta - \\cH{Q}\\sin\\theta, \\qquad \\cH{I} = \\cH{A}\\cos\\cS{\\phi}, \\;\\; \\cH{Q} = \\cH{A}\\sin\\cS{\\phi}", { tone: "ans" }),
        T("So the transmitter needs only two numbers for each symbol, $I$ and $Q$. Here $I = 3$ and $Q = 4$."),
      ], [
        mini(150, { x: [0, 2], y: [-5.6, 5.6], pad: { l: 40, r: 40, t: 18, b: 4 }, yticks: [[3, "3"]], curves: [{ f: (t) => 3 * cos(TAU * t), cls: "sd" }], labels: [[0.12, 5.9, "$3\\cos\\theta$", "tl"]] }),
        mini(150, { x: [0, 2], y: [-5.6, 5.6], pad: { l: 40, r: 40, t: 18, b: 4 }, yticks: [[4, "4"]], curves: [{ f: (t) => -4 * sin(TAU * t), cls: "sd" }], labels: [[0.12, 5.9, "$-4\\sin\\theta$", "tl"]] }),
        mini(150, { x: [0, 2], y: [-5.6, 5.6], pad: { l: 40, r: 40, t: 18, b: 4 }, yticks: [[5, "5"]], curves: [{ f: (t) => 3 * cos(TAU * t) - 4 * sin(TAU * t), cls: "s2" }], labels: [[0.12, 6.1, "the sum", "tl", "c2"]] }),
      ]),

      concept(P3, "A point for each symbol", [
        T("Draw the two numbers $I$ and $Q$ as a point. Here it is the wave of the slide before, with $I = 3$ and $Q = 4$."),
        DEF([
          ["$I$", 2, "In-phase part: how much cosine", "The horizontal axis: 3"],
          ["$Q$", 2, "Quadrature part: how much negative sine", "The vertical axis: 4. Quadrature means 90° apart."],
          ["$A$", 2, "Amplitude: the distance from the centre", "The three lines make a right triangle: $A^2 = I^2 + Q^2$.<br>$A^2 = 3^2 + 4^2 = 25$, so $A = \\surd25 = 5$ V"],
          ["$\\phi$", 4, "Phase: the angle from the $I$ axis", "$\\tan\\phi = Q/I = 4/3 = 1.333$, so $\\phi = 53.1°$"],
        ], { gap: 12 }),
        T("Every state of the carrier is one point. All points of a method in one diagram are its <b>constellation</b>."),
      ], [
        constel(400, 380, { pts: [["p", 3, 4]], marks: { p: 2 }, vec: "p", ends: ["3", "4"], L: 5.2, r: 10, pad: { l: 20, r: 38, t: 26, b: 8 } }),
        T("The distance is the amplitude, and the angle is the phase."),
      ]),

      example(P3, "Example: the wave of two points", "A modem uses the levels −3, −1, 1 and 3 V for $I$ and for $Q$. It sends the points <b class='c2'>(3, 1)</b> and then <b class='c2'>(−3, 1)</b>.", "$A$, $\\phi$ and the wave of both points", [
        ["Amplitude", "\\cH{A} = \\sqrt{\\cH{I}^2 + \\cH{Q}^2} = \\sqrt{3^2 + 1^2} = \\sqrt{10} = \\cH{3.16}\\ \\text{V}"],
        ["Phase", "\\tan\\cS{\\phi} = \\cH{Q}/\\cH{I} = 1/3 = 0.333 \\;\\; \\Rightarrow \\;\\; \\cS{\\phi} = \\cS{18.4^\\circ}"],
        ["(−3, 1)", T("The amplitude is the same: $(-3)^2 = 3^2$.")],
        ["Its phase", T("$\\tan\\phi = 1/(-3)$. The calculator shows −18.4°, but the point is on the left side. So add 180°:"), "\\cS{\\phi} = -18.4^\\circ + 180^\\circ = \\cS{161.6^\\circ}"],
        ["ans", T("$3.16\\cos(\\theta + 18.4°)$ V and<br>$3.16\\cos(\\theta + 161.6°)$ V")],
      ], [
        constel(FW, 300, { pts: [["a", 3, 1], ["b", -3, 1]], marks: { a: 2, b: 2 }, vec: "a", at: [2, 1.0, "b"], ends: ["3", "1"], L: 4.2, r: 9, pad: { l: 60, r: 74, t: 26, b: 0 } }),
        T("Always draw the point first. The picture shows on which side it lies."),
      ], { gap: 11 }),

      { kind: "visual", part: P3, title: "The carrier of each point",
        blocks: [
          T("Left: the 16 points of a method called 16-QAM. Right: the carrier of the orange point (3, 1) during one symbol. The dashed wave has $I = 1$ and $Q = 0$. On the website, a click on a point shows its carrier."),
          W("iqPoint", { mode: "16qam", pick: "1011" }),
        ] },

      { kind: "concept", part: P3, title: "Four constellations",
        blocks: [
          G([["bpsk", "out"], ["qpsk", "out"], ["8psk", "out"], ["16qam", null]].map(([m, labels]) => constel(229, 200, { m, labels, r: 7, L: 5, axes: m === "bpsk", pad: { l: 28, r: 32, t: 24, b: 6 } })), { gap: 0, style: { marginLeft: "200px" } }),
          TB(["", "BPSK", "QPSK", "8-PSK", "16-QAM"], [
            ["States $M$", "2", "4", "8", "16"],
            ["Bits $n$", "1", "2", "3", "4"],
            ["What changes", "phase", "phase", "phase", "amplitude, phase"],
            ["$R_s$ for 12 Mb/s", "12/1 = 12 MBd", "12/2 = 6 MBd", "12/3 = 4 MBd", "12/4 = 3 MBd"],
          ], { full: true, widths: [200, 230, 230, 230, 230], center: [1, 2, 3, 4] }),
          T("QPSK is quadrature PSK. <b>QAM</b> is quadrature amplitude modulation: $I$ and $Q$ each take a few levels. 64-QAM has 8 × 8 points and 6 bits per symbol, and 256-QAM has 16 × 16 points and 8 bits."),
        ] },

      (() => {
        const s = [[1, 45], [1, 135], [1, 225], [1, 315]], q = Math.SQRT1_2, o = { x: [0, 4], vlines: grid(4) };
        return concept(P3, "QPSK is two BPSK signals", DEF([
          ["$I$", 2, "The first bit of each pair switches the cosine", "A 1 gives $I = +1$, and a 0 gives $I = -1$. The bits 1 0 0 1 give a BPSK signal."],
          ["$Q$", 2, "The second bit switches the negative sine", "A 1 gives $Q = +1$, and a 0 gives $Q = -1$. The bits 1 1 0 0 give a second BPSK signal."],
          ["+", 4, "The transmitter sends the sum", "$\\tan\\phi = Q/I$. For 11, this is $1/1 = 1$, so $\\phi$ is 45°. 01 has 135°, 00 has 225°, and 10 has 315°."],
        ], { rowh: 128, gap: 11 }), [
          mini(133, Object.assign({}, o, { y: [-1.2, 1.7], curves: [{ f: (t) => q * level([1, 0, 0, 1])(t) * cos(TAU * 2 * t), cls: "s2", n: 1600 }], labels: bitLabels([1, 0, 0, 1], 0.85) })),
          mini(133, Object.assign({}, o, { y: [-1.2, 1.7], curves: [{ f: (t) => -q * level([1, 1, 0, 0])(t) * sin(TAU * 2 * t), cls: "s2", n: 1600 }], labels: bitLabels([1, 1, 0, 0], 0.85) })),
          mini(133, Object.assign({}, o, { y: [-1.2, 1.9], curves: [{ f: symbols(s, 2), cls: "s4", n: 1600 }], labels: bitLabels(["11", "01", "00", "10"], 1.05) })),
        ], { bottom: [T("For 01, $\\tan\\phi = 1/(-1) = -1$. The calculator shows −45°, but the point is on the left: −45° + 180° = 135°."), T("The receiver reads both waves one by one (Part 5). So QPSK sends twice the bits of BPSK in the same band.")] });
      })(),

      (() => {
        const ring = (labels) => labels.map((b, i) => { const a = TAU * (1 / 16 + i / 8); return [b, sqrt(10) * cos(a), sqrt(10) * sin(a)]; });
        const fig = (labels, a, b) => constel(FW, 234, { pts: ring(labels), labels: "out", marks: { [a]: 2, [b]: 2 }, spans: [[a, b, ""]], L: 4.8, axes: false, r: 7, pad: { l: 109, r: 109, t: 18, b: 0 } });
        return concept(P3, "Gray code: neighbours differ in one bit", DEF([
          ["1", 2, "The points in counting order", "The order is 000, 001, 010, 011, 100 and so on. Noise usually moves a point only to its neighbour. But between 011 and 100, all three bits change: one wrong symbol gives three wrong bits."],
          ["2", 3, "The points in the Gray code", "The order is 000, 001, 011, 010, 110, 111, 101, 100. Two neighbours always differ in one bit, so one wrong symbol gives only one wrong bit. For the four levels of 16-QAM on one axis, the order is 00, 01, 11, 10."],
        ], { rowh: 226, gap: 14 }), [
          fig(["000", "001", "010", "011", "100", "101", "110", "111"], "011", "100"),
          fig(["000", "001", "011", "010", "110", "111", "101", "100"], "010", "110"),
        ], { bottom: [T("Only one of the 3 bits in a wrong symbol is wrong. So 3% wrong symbols give about 3%/3 = 1% wrong bits.")] });
      })(),

      concept(P3, "A circle or a square of 16 points?", [
        T("Both figures show 16 points with the same average power. The orange line is the distance between two neighbours. Noise makes an error when it moves a point by more than half of this distance."),
        DEF([
          ["1", 4, "16-PSK: a circle, with one amplitude", "The points stand only on the circle, so they are close together. The centre is empty. A simple amplifier is enough, because the amplitude is constant."],
          ["2", 2, "16-QAM: a square, with three amplitudes", "The points use the whole area. They are farther apart, so more noise is allowed. The amplitude changes, so the amplifier must be linear."],
        ], { rowh: 150, gap: 14 }),
        T("Up to 8 points, a circle is good. For 16 points and more, engineers choose the square: QAM."),
      ], [
        constel(FW, 232, { m: "16psk", marks: { "0000": 2, "0001": 2 }, spans: [["0000", "0001", ""]], L: 4.4, axes: false, r: 7, pad: { l: 101, r: 101, t: 16, b: 0 } }),
        constel(FW, 232, { m: "16qam", marks: { "1111": 2, "1011": 2 }, spans: [["1111", "1011", ""]], L: 4.4, axes: false, r: 7, pad: { l: 101, r: 101, t: 16, b: 0 } }),
      ]),

      concept(P3, "The square leaves more space for noise", [
        FL([
          ["Square", T("The levels are −3, −1, 1 and 3. The distance between two neighbours is $3 - 1 = \\cH{2}$.")],
          ["Its power", T("The power of a point is $I^2 + Q^2$. 4 points have $1^2 + 1^2 = 2$, 8 points have $3^2 + 1^2 = 10$, and the 4 corners have $3^2 + 3^2 = 18$. The average:"), "\\dfrac{4 \\times 2 + 8 \\times 10 + 4 \\times 18}{16} = \\dfrac{160}{16} = 10"],
          ["Circle", T("All 16 points have the same power, 10:"), "\\cH{A} = \\sqrt{10} = \\cH{3.16}"],
          ["Its distance", T("Two neighbours are 360°/16 = 22.5° apart. Half of this angle gives half of the distance:"), "2 \\times 3.16 \\times \\sin 11.25^\\circ = 2 \\times 3.16 \\times 0.195 = \\cS{1.23}"],
        ], { labelw: 124, gap: 8, frag: false }),
        KEY("\\cH{2}\\,/\\,\\cS{1.23} = 1.6 \\;\\text{ times the distance in the square}", { tone: "ans" }),
      ], [
        constel(FW, 236, { m: "16qam", marks: { "1111": 2, "1011": 2 }, spans: [["1111", "1011", "2", "b"]], L: 4.4, r: 7, pad: { l: 95, r: 95, t: 22, b: 0 } }),
        constel(FW, 236, { m: "16psk", marks: { "0000": 4, "0001": 4 }, spans: [["0000", "0001", "  1.23", "l", 4]], L: 4.4, r: 7, pad: { l: 95, r: 95, t: 22, b: 0 } }),
      ]),

      /* ---------------- 4. Pulses and bandwidth ---------------- */
      divider(P4, { x: [-1.2, 1.2], y: [0, 1.2], yaxis: "zero", curves: [{ f: (f) => rcSpec(f, 0.35), cls: "s1", fill: "f1", n: 900 }, { f: (f) => rcSpec(f, 1), cls: "s2", n: 900 }] }),

      (() => {
        // a rectangular pulse after an ideal low-pass filter that ends at Rs/2
        const cut = (t) => { let s = 0; for (let k = 0; k < 40; k++) s += sinc(t - 0.5 + (k + 0.5) / 40) / 40; return s; };
        const tx = { x: [-3.4, 3.4], y: [-0.35, 1.25], yaxis: "zero", vlines: [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((v) => [v, "sd pl-dash pl-thin"]) }, fx = { x: [-3.4, 3.4], y: [-0.35, 1.25], yaxis: "zero" };
        return concept(P4, "Rectangular pulses disturb the neighbours", DEF([
          ["1", 0, "A rectangular pulse", "Its spectrum is a sinc with side lobes. The first one is at 1.43 times the symbol rate, in the band of a neighbour. It has 22% of the main height."],
          ["2", 2, "A sharp filter cuts off the side lobes", "Now the pulse is longer than its symbol and runs into the next ones. This is <b>intersymbol interference</b> (ISI)."],
          ["3", 3, "A shaped pulse", "Its spectrum has a smooth end. In the middle of every other symbol, the pulse is exactly 0: no ISI."],
        ], { rowh: 138, gap: 14 }), [
          pair(146, Object.assign({ curves: [{ f: (t) => (abs(t) < 0.5 ? 1 : 0), cls: "s0", n: 2400 }] }, tx), Object.assign({ curves: [{ f: sinc, cls: "s0", fill: "fd", n: 700 }] }, fx)),
          pair(146, Object.assign({ curves: [{ f: cut, cls: "s2", n: 300 }], dots: [-3, -2, -1, 1, 2, 3].map((t) => [t, cut(t), "f2 s2"]) }, tx), Object.assign({ curves: [{ f: (f) => (abs(f) < 0.5 ? sinc(f) : 0), cls: "s2", fill: "f2", n: 2400 }] }, fx)),
          pair(146, Object.assign({ curves: [{ f: (t) => rcPulse(t, 0.35), cls: "s3", n: 700 }], dots: [-3, -2, -1, 1, 2, 3].map((t) => [t, 0, "f3 s3"]) }, tx), Object.assign({ curves: [{ f: (f) => rcSpec(f, 0.35), cls: "s3", fill: "f3", n: 900 }] }, fx)),
        ], { top: [T("Left: one pulse, with dashed lines between the symbols. Right: its spectrum.")] });
      })(),

      concept(P4, "The bandwidth of raised-cosine pulses", [
        FL([
          ["Symbols", T("The fastest pattern is 1 0 1 0: one cycle in two symbols. Its frequency $R_s/2$ is the smallest bandwidth.")],
          ["Carrier", T("With a carrier, both sides count: $2 \\times R_s/2 = R_s$.")],
          ["Filter", T("A real filter cannot end suddenly. Its slope has the shape of a cosine that is raised above 0. It makes the band wider by the <b>roll-off factor</b> $\\alpha$ (0 to 1).")],
        ], { labelw: 92, gap: 12, frag: false }),
        KEY("\\cT{B} = \\cT{R_s} + \\cT{\\alpha R_s} = (1 + \\cT{\\alpha})\\,\\cT{R_s}", { tone: "ans" }),
        T("Example: 16 MBd and $\\alpha = 0.25$ need $1.25 \\times 16 = 20$ MHz. Rectangular pulses need $2 \\times 16 = 32$ MHz."),
        T("Satellite television uses $\\alpha = 0.2$, 0.25 or 0.35. A small $\\alpha$ saves bandwidth, but it needs a better filter."),
      ], [
        plot({ h: 400, x: [-1.15, 1.15], y: [0, 1.35], xaxis: "bottom", yaxisLine: false, xticks: [[-1, "$f_c{-}R_s$"], [0, "$f_c$"], [1, "$f_c{+}R_s$"]], yticks: [], grid: false, xlabel: "$f$", pad: { l: 40, r: 50, t: 40, b: 42 },
          curves: [{ f: (f) => rcSpec(f, 1), cls: "s2", n: 900 }, { f: (f) => rcSpec(f, 0.35), cls: "s1", n: 900 }, { f: (f) => (abs(f) < 0.5 ? 1 : 0), cls: "sd pl-dash", n: 2400 }], spans: [[-0.5, 0.5, 0.5, 1, "$R_s$"]], dots: [[-0.5, 0.5, "f1 s1"], [0.5, 0.5, "f1 s1"]],
          labels: [[0.53, 1.0, "$\\alpha = 0$", "l", "dim"], [0.66, 0.4, "$\\alpha = 1$", "bl", "c2"], [0.42, 0.14, "0.35", "r", "c1"]] }),
        T("Each slope passes half of the height at $f_c \\pm R_s/2$. So the width there is $R_s$, for every $\\alpha$."),
      ]),

      { kind: "visual", part: P4, title: "No pulse disturbs the others",
        blocks: [
          T("Bottom: eight pulses in grey, and their sum in orange. At each green dot, all other pulses are 0, so the receiver reads the right value. On the website, a slider changes $\\alpha$."),
          W("raisedCos", { a: 0.35 }),
        ] },

      { kind: "concept", part: P4, title: "One rule for every bandwidth",
        blocks: [
          T("The formulas look different, but the rule is always the same: $B = f_H - f_L$, the highest frequency minus the lowest one, on the positive side."),
          TB(["Signal", "Lowest $f_L$", "Highest $f_H$", "Bandwidth", "Where the band ends"], [
            ["Pulse, width $\\tau$", "0", "$1/\\tau$", "<b class='c1'>$1/\\tau$</b>", "First zero, at $1/\\tau$"],
            ["PCM (smallest)", "0", "$R_b/2$", "<b class='c1'>$R_b/2$</b>", "The fastest bits: 1 0 1 0"],
            ["AM and DSB-SC", "$f_c - W$", "$f_c + W$", "<b class='c1'>$2W$</b>", "End of the message"],
            ["SSB (upper)", "$f_c$", "$f_c + W$", "<b class='c1'>$W$</b>", "One sideband only"],
            ["FM", "$f_c - (\\Delta f + f_m)$", "$f_c + (\\Delta f + f_m)$", "<b class='c1'>$2(\\Delta f + f_m)$</b>", "About 98% of the power"],
            ["ASK and BPSK", "$f_c - R_b$", "$f_c + R_b$", "<b class='c1'>$2R_b$</b>", "First zeros beside $f_c$"],
            ["Raised cosine", "$f_c - (1 + \\alpha)R_s/2$", "$f_c + (1 + \\alpha)R_s/2$", "<b class='c1'>$(1 + \\alpha)R_s$</b>", "The filter stops the rest"],
          ], { full: true, widths: [236, 214, 214, 156, 300] }),
          T("Without a carrier (the first two), the band starts at 0. A carrier moves the spectrum to $f_c$, and then both sides count. So $B$ is two times as large. Only SSB sends one side alone."),
          T("$W$ and $f_m$: highest message frequency, $\\Delta f$: deviation, $R_b$: bit rate, $R_s$: symbol rate, $\\alpha$: roll-off", { dim: true }),
        ] },

      { kind: "concept", part: P4, title: "Spectral efficiency",
        blocks: [
          T("The <b>spectral efficiency</b> $\\eta$ says how many bits per second fit into one hertz. Its unit is b/s/Hz."),
          M("\\cR{\\eta} = \\dfrac{\\cT{R_b}}{\\cT{B}}, \\qquad \\cT{R_b} = n\\,\\cT{R_s}, \\qquad \\cT{B} = (1 + \\cT{\\alpha})\\,\\cT{R_s}"),
          KEY("\\cR{\\eta} = \\dfrac{n\\,\\cancel{\\cT{R_s}}}{(1 + \\cT{\\alpha})\\,\\cancel{\\cT{R_s}}} = \\dfrac{n}{1 + \\cT{\\alpha}}"),
          TB(["Method", "BPSK", "QPSK", "8-PSK", "16-QAM", "64-QAM", "256-QAM"], [
            ["Bits per symbol $n$", "1", "2", "3", "4", "6", "8"],
            ["Rectangular, $B = 2R_s$: $n/2$", "0.5", "1", "1.5", "2", "3", "4"],
            ["Raised cosine, $\\alpha = 0.25$: $n/1.25$", "0.8", "1.6", "2.4", "3.2", "4.8", "6.4"],
            ["Smallest band, $\\alpha = 0$: $n$", "1", "2", "3", "4", "6", "8"],
          ], { full: true, widths: [392, 105, 105, 110, 130, 130, 148], center: [1, 2, 3, 4, 5, 6] }),
          T("The value depends on the bandwidth that is meant, so an engineer always names it. Many bits per symbol save bandwidth, but their points are close together and need a strong signal."),
        ] },

      example(P4, "Example: the smallest constellation for a microwave link", "A link between two substations has a channel of <b class='c1'>28 MHz</b> and $\\alpha =$ <b class='c1'>0.2</b>. It must carry <b class='c1'>100 Mb/s</b>.", "the smallest $M$", [
        ["Variables", T("$B = 28$ MHz, $\\alpha = 0.2$, $R_b = 100$ Mb/s")],
        ["Symbols", rule("B = (1 + \\alpha)R_s"), "\\cT{R_s} = \\dfrac{\\cT{B}}{1 + \\cT{\\alpha}} = \\dfrac{28}{1.2} = \\cT{23.3}\\ \\text{MBd}"],
        ["Bits", rule("R_b = nR_s"), "n = \\dfrac{\\cT{R_b}}{\\cT{R_s}} = \\dfrac{100}{23.3} = 4.3"],
        ["Round up", T("4 bits give only $4 \\times 23.3 = 93$ Mb/s. So $n = 5$:"), "\\cH{M} = 2^5 = \\cH{32}, \\quad \\cT{R_b} = 5 \\times 23.3 = \\cT{117}\\ \\text{Mb/s}"],
        ["ans", T("$M = 32$: the link uses 32-QAM.")],
      ], plot({ h: 300, x: [-20, 20], y: [0, 1.5], xaxis: "bottom", yaxisLine: false, xticks: [[-14, "−14"], [0, "$f_c$"], [14, "14"]], yticks: [], grid: false, xlabel: "MHz", pad: { l: 14, r: 76, t: 34, b: 42 },
        curves: [{ f: (f) => rcSpec(f / (28 / 1.2), 0.2), cls: "s1", fill: "f1", n: 1200 }], spans: [[-14, 14, 1.18, 1, "28 MHz"]] }), { gap: 11 }),

      (() => {
        const s = [[1, 270], [1, 0], [1, 180], [1, 90]];
        return inClass(3, 1, 2, practice(P4, "Practice: read a QPSK signal", "A sensor sends QPSK with the phase 0° for the bits 00, 90° for 01, 180° for 11 and 270° for 10. The figure shows four symbols, each with one cycle of the carrier. Which eight bits were sent, and how high is the bit rate? The pulses are rectangular. How wide is the band, and how wide is it with BPSK at the same bit rate?", [
          ["Read", T("At the start of each symbol, the signal is 0 and rising (270°), at the top (0°), at the bottom (180°), 0 and falling (90°).")],
          ["Bits", "10 \\;\\; 00 \\;\\; 11 \\;\\; 01"],
          ["Bit rate", "\\cT{R_s} = 1/(0.5\\ \\text{ms}) = \\cT{2}\\ \\text{kBd}", "\\cT{R_b} = 2\\cT{R_s} = 2 \\times 2 = \\cT{4}\\ \\text{kb/s}"],
          ["QPSK", "\\cT{B} = \\cT{2R_s} = 2 \\times 2 = \\cT{4}\\ \\text{kHz}"],
          ["BPSK", "\\cT{R_s} = \\cT{R_b}\\text{, so } \\cT{B} = \\cT{2R_b} = 2 \\times 4 = \\cT{8}\\ \\text{kHz}"],
          ["ans", T("10 00 11 01, 4 kb/s, 4 kHz and 8 kHz")],
        ], plot({ h: 270, x: [0, 2.1], y: [-1.25, 1.5], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], xlabel: "ms", ylabel: "signal", pad: { l: 24, r: 56, t: 34, b: 42 }, curves: [{ f: (t) => symbols(s, 1)(t / 0.5), x: [0, 1.999], cls: "s0", n: 1800 }] }), { gap: 8 }));
      })(),

      inClass(3, 2, 2, practice(P4, "Practice: programmes on a satellite", "One channel of a television satellite is 36 MHz wide, and its pulses have a roll-off factor of 0.2. Three of four bits are data, and the others are check bits that correct errors. One programme in high definition needs 8 Mb/s of data. How many programmes fit into the channel with QPSK, and how many with 8-PSK? Why do small dishes receive the QPSK channel better?", [
        ["Symbols", "\\cT{R_s} = \\dfrac{\\cT{B}}{1 + \\cT{\\alpha}} = \\dfrac{36}{1.2} = \\cT{30}\\ \\text{MBd}"],
        ["QPSK", "\\text{data: } 0.75 \\times 2 \\times 30 = \\cT{45}\\ \\text{Mb/s}", "45 \\div 8 = 5.6 \\;\\; \\Rightarrow \\;\\; \\cR{5}\\ \\text{programmes}"],
        ["8-PSK", "\\text{data: } 0.75 \\times 3 \\times 30 = \\cT{67.5}\\ \\text{Mb/s}", "67.5 \\div 8 = 8.4 \\;\\; \\Rightarrow \\;\\; \\cR{8}\\ \\text{programmes}"],
        ["ans", T("5 and 8. The points of QPSK are farther apart, so a weak signal is enough.")],
      ], W("chain", { w: FW, h: 112, blocks: [["Satellite", "36 MHz", ""], ["Dish and TV", "", ""]] }), { gap: 9 })),

      /* ---------------- 5. Detection and bit errors ---------------- */
      divider(P5, constel(380, 380, { m: "qpsk", noise: { eb: 6, N: 500, rad: 3 }, L: 5.4, axes: false })),

      (() => {
        const b = [1, 0, 1, 1, 0], o = { x: [0, 5], vlines: grid(5), pad: { l: 40, r: 40, t: 18, b: 4 } }, c = (t) => cos(TAU * 2 * t);
        return concept(P5, "How a receiver reads BPSK (1): multiply", [
          T("The receiver gets $+A\\cos\\theta$ for a 1 and $-A\\cos\\theta$ for a 0, with $\\theta = 2\\pi f_ct$. It has its own copy of the carrier, $\\cos\\theta$."),
          FL([
            ["Multiply", T("It multiplies the signal by the copy. For a 1:"), "\\cH{A}\\cos\\theta \\times \\cos\\theta = \\cH{A}\\cos^2\\theta"],
            ["Rule", rule("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta")],
            ["A 1 gives", "\\cR{+\\tfrac{1}{2}A} + \\tfrac{1}{2}\\cH{A}\\cos 2\\theta"],
            ["A 0 gives", T("Both signs change:"), "\\cR{-\\tfrac{1}{2}A} - \\tfrac{1}{2}\\cH{A}\\cos 2\\theta"],
          ], { labelw: 108, gap: 12, frag: false }),
          T("So the product is a constant that shows the bit, plus a wave with two times the frequency."),
          DEF([
            ["$\\phi$", 4, "Coherent detection", "The copy must have the phase of the carrier. A phase-locked loop (PLL) follows it."],
          ], { gap: 8 }),
        ], [
          mini(138, Object.assign({}, o, { y: [-2.6, 4.2], yticks: [[2, "2"], [-2, "−2"]], curves: [{ f: (t) => 2 * psk(b, 2)(t), cls: "s4", n: 1800 }], labels: bitLabels(b, 2.35).concat([]) })),
          mini(118, Object.assign({}, o, { y: [-1.4, 1.4], yticks: [[1, "1"], [-1, "−1"]], curves: [{ f: c, cls: "sd", n: 1800 }] })),
          mini(118, Object.assign({}, o, { y: [-2.4, 2.4], yticks: [[2, "2"], [-2, "−2"]], curves: [{ f: (t) => 2 * psk(b, 2)(t) * c(t), cls: "s2", fill: "f2", n: 1800 }, { f: level(b), cls: "s3", n: 2400 }] })),
          T("Top: the signal with $A = 2$ V. Middle: the copy. Bottom: the product (orange) and its constant part, +1 V or −1 V (green)."),
        ]);
      })(),

      (() => {
        // a BPSK signal with noise, its product with the carrier, and the running average over each bit
        const b = [1, 0, 1, 1, 0], S = 60, N = b.length * S, z = noise(57, 9), r = [], q = [], a = [];
        for (let i = 0, s = 0; i < N; i++) { const t = (i + 0.5) / S, c = cos(TAU * 2 * t), v = 2 * (level(b)(t) * c + 0.45 * z(t)); if (i % S === 0) s = 0; s += v * c / S; r.push(v); q.push(v * c); a.push(s); }
        const at = (l) => (t) => l[Math.max(0, Math.min(N - 1, floor(t * S)))], o = { x: [0, 5], vlines: grid(5), pad: { l: 40, r: 40, t: 18, b: 4 } };
        return concept(P5, "How a receiver reads BPSK (2): average and decide", [
          FL([
            ["Average", T("A filter takes the average over one bit. The wave with $2\\theta$ is as often above 0 as below 0, so it disappears:"), "\\cR{\\tfrac{1}{2}A} +" + zero("\\tfrac{1}{2}A\\cos 2\\theta") + "\\;\\; = \\;\\; \\cR{\\tfrac{1}{2}A}"],
            ["Noise", T("The noise is sometimes positive and sometimes negative. So most of it disappears in the average too.")],
            ["Decide", T("The average is about +½$A$ for a 1, and about −½$A$ for a 0. The border is 0: positive is a 1, and negative is a 0.")],
            ["Numbers", T("With $A = 2$ V, the averages are +1 V and −1 V. An error happens only when the noise changes the average by more than 1 V.")],
          ], { labelw: 98, gap: 16, frag: false }),
        ], [
          mini(136, Object.assign({}, o, { y: [-4.4, 4.4], yticks: [[2, "2"], [-2, "−2"]], curves: [{ f: at(r), cls: "sd pl-thin", n: N }] })),
          mini(136, Object.assign({}, o, { y: [-4.4, 4.4], yticks: [[2, "2"], [-2, "−2"]], curves: [{ f: at(q), cls: "s2 pl-thin", n: N }] })),
          mini(136, Object.assign({}, o, { y: [-1.5, 1.5], yticks: [[1, "1"], [-1, "−1"]], curves: [{ f: at(a), cls: "s3", n: N * 2 }], dots: b.map((_, k) => [k + 0.985, a[(k + 1) * S - 1], "f3 s3"]) })),
          T("Top: the signal with noise. Middle: the product. Bottom: the average so far. Each green dot decides one bit: 1 0 1 1 0."),
        ]);
      })(),

      ...(() => {
        const o = { x: [0, 2], y: [-4.6, 6.4], pad: { l: 40, r: 40, t: 18, b: 4 } }, v = (t) => 3 * cos(TAU * t) - sin(TAU * t);
        const figs = (g, name, avg, text) => [
          mini(142, Object.assign({}, o, { curves: [{ f: v, cls: "s4", n: 900 }], labels: [[0.04, 6.9, "received: $3\\cos\\theta - 1\\sin\\theta$", "tl", "c4"]] })),
          mini(142, Object.assign({}, o, { y: [-1.5, 2.1], curves: [{ f: g, cls: "s0", n: 900 }], labels: [[0.04, 2.25, "in the receiver: $" + name + "$", "tl"]] })),
          mini(142, Object.assign({}, o, { yticks: [[avg, String(avg)]], hlines: [[avg, "s3 pl-dash"]], curves: [{ f: (t) => v(t) * g(t), cls: "s2", n: 900 }], labels: [[0.04, 6.9, "product, average " + avg, "tl", "c3"]] })),
          T(text),
        ];
        return [
          concept(P5, "How a receiver reads I and Q (1): the cosine", [
            T("A symbol of QPSK or QAM has a cosine and a sine: $I\\cos\\theta - Q\\sin\\theta$. For $I$, the receiver multiplies it by $\\cos\\theta$:"),
            FL([
              ["Multiply", "\\cH{I}\\cos^2\\theta - \\cH{Q}\\sin\\theta\\cos\\theta"],
              ["Rules", rule("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta, \\quad \\sin\\theta\\cos\\theta = \\tfrac{1}{2}\\sin 2\\theta")],
              ["Insert", "\\tfrac{1}{2}\\cH{I} + \\tfrac{1}{2}\\cH{I}\\cos 2\\theta - \\tfrac{1}{2}\\cH{Q}\\sin 2\\theta"],
              ["Average", "\\cR{\\tfrac{1}{2}I} +" + zero("\\tfrac{1}{2}I\\cos 2\\theta") + "\\;\\; -" + zero("\\tfrac{1}{2}Q\\sin 2\\theta"), "= \\; \\cR{\\tfrac{1}{2}I}"],
            ], { labelw: 98, gap: 14, frag: false }),
            KEY("\\text{average of } (\\text{signal} \\times \\cos\\theta) = \\cR{\\tfrac{1}{2}I}", { tone: "ans" }),
            T("$Q$ has disappeared, so the receiver knows $I$ alone."),
          ], figs((t) => cos(TAU * t), "\\cos\\theta", 1.5, "The point (3, 1): one half of $I = 3$ is 1.5.")),
          concept(P5, "How a receiver reads I and Q (2): the negative sine", [
            T("For $Q$, a second multiplier uses $-\\sin\\theta$. It gets the same signal, $I\\cos\\theta - Q\\sin\\theta$:"),
            FL([
              ["Multiply", T("Minus times minus is plus:"), "-\\cH{I}\\sin\\theta\\cos\\theta + \\cH{Q}\\sin^2\\theta"],
              ["Rules", rule("\\sin^2\\theta = \\tfrac{1}{2} - \\tfrac{1}{2}\\cos 2\\theta, \\quad \\sin\\theta\\cos\\theta = \\tfrac{1}{2}\\sin 2\\theta")],
              ["Insert", "-\\tfrac{1}{2}\\cH{I}\\sin 2\\theta + \\tfrac{1}{2}\\cH{Q} - \\tfrac{1}{2}\\cH{Q}\\cos 2\\theta"],
              ["Average", "-" + zero("\\tfrac{1}{2}I\\sin 2\\theta") + "\\;\\; + \\cR{\\tfrac{1}{2}Q} -" + zero("\\tfrac{1}{2}Q\\cos 2\\theta"), "= \\; \\cR{\\tfrac{1}{2}Q}"],
            ], { labelw: 98, gap: 11, frag: false }),
            KEY("\\text{average of } (\\text{signal} \\times (-\\sin\\theta)) = \\cR{\\tfrac{1}{2}Q}", { tone: "ans" }),
            T("So $I$ and $Q$ do not disturb each other. The receiver reads QPSK as two BPSK signals, and each bit is as safe as with BPSK alone."),
          ], figs((t) => -sin(TAU * t), "-\\sin\\theta", 0.5, "The point (3, 1): one half of $Q = 1$ is 0.5.")),
        ];
      })(),

      two("visual", P5, "Noise moves the points", DEF([
        ["1", 0, "The sent points (grey)", "The transmitter sends one of 16 points in each symbol time."],
        ["2", 1, "The received symbols (blue)", "Noise moves each symbol a little, in a random direction. The figure shows 1000 symbols."],
        ["3", 0, "The borders (dashed)", "The receiver chooses the nearest point. So a border lies halfway between two points."],
        ["4", 2, "Wrong symbols (orange)", "Here the noise was larger than half the distance. A slider on the website changes $E_b/N_0$ (next slides)."],
      ], { rowh: 124, gap: 11 }), W("constNoise", { mode: "16qam", eb: 9, h: 372 })),

      concept(P5, "Energy per bit", [
        T("More power gives fewer errors, and so does more time for each bit. The <b>energy per bit</b> $E_b$ counts both:"),
        KEY("\\cH{E_b} = \\cH{S}\\,\\cT{T_b} = \\dfrac{\\cH{S}}{\\cT{R_b}} \\qquad (\\text{because } \\cT{T_b} = 1/\\cT{R_b})"),
        T("Example: a receiver gets $S = 1$ pW $= 10^{-12}$ W."),
        FL([
          ["100 kb/s", "\\cT{T_b} = \\dfrac{1}{100\\,000} = \\cT{10^{-5}}\\ \\text{s}", "\\cH{E_b} = 10^{-12} \\times 10^{-5} = \\cH{10^{-17}}\\ \\text{J}"],
          ["400 kb/s", "\\cT{T_b} = \\dfrac{1}{400\\,000} = \\cT{0.25 \\times 10^{-5}}\\ \\text{s}", "\\cH{E_b} = 10^{-12} \\times 0.25 \\times 10^{-5} = \\cH{0.25 \\times 10^{-17}}\\ \\text{J}"],
        ], { labelw: 108, gap: 12, frag: false }),
        T("Four times the bit rate leaves only one quarter of the energy for each bit. So a slow link works with less power than a fast one."),
      ], [
        plot({ h: 232, x: [0, 8.6], y: [0, 1.5], xticks: [[4, "$T_b$"], [8, ""]], yticks: [[1, "$S$"]], grid: false, xlabel: "$t$", ylabel: "100 kb/s: 2 bits", pad: { l: 40, r: 40, t: 34, b: 42 }, curves: [block(0, 1, 0.04, 3.96, 2), block(0, 1, 4.04, 7.96, 2)], labels: [[2, 0.5, "$E_b$", "c", "c2"], [6, 0.5, "$E_b$", "c", "c2"]] }),
        plot({ h: 232, x: [0, 8.6], y: [0, 1.5], xticks: [[1, "$T_b$"]], yticks: [[1, "$S$"]], grid: false, xlabel: "$t$", ylabel: "400 kb/s: 8 bits", pad: { l: 40, r: 40, t: 34, b: 42 }, curves: range(0, 7, 1).map((k) => block(0, 1, k + 0.04, k + 0.96, 2)), labels: [[0.52, 0.5, "$E_b$", "c", "c2"]] }),
      ]),

      concept(P5, "The ratio of bit energy to noise: Eb/N0", [
        T("The number of errors depends on the bit energy divided by the noise in each hertz. This works for every bit rate."),
        FL([
          ["Ratio", "\\dfrac{\\cH{E_b}}{\\cH{N_0}} = \\dfrac{\\cH{S}}{\\cT{R_b}\\,\\cH{N_0}} \\qquad (\\text{because } \\cH{E_b} = \\cH{S}/\\cT{R_b})"],
          ["Decibels", T("In decibels, a division is a subtraction:"), "\\cH{E_b/N_0} = \\cH{S} - \\cH{N_0} - 10\\log_{10}\\cT{R_b}"],
          ["Receiver", T("Its noise in each hertz is −174 dBm plus NF.")],
        ], { labelw: 98, gap: 10, frag: false }),
        KEY("\\cH{E_b/N_0} = \\cH{S} - (-174 + \\text{NF}) - 10\\log_{10}\\cT{R_b}", { tone: "ans" }),
        FL([
          ["Example", T("$S = -90$ dBm, NF = 6 dB, $R_b = 1$ Mb/s:"), "10\\log_{10}10^6 = 60", "\\cH{E_b/N_0} = -90 - (-168) - 60 = \\cR{18}\\ \\text{dB}"],
        ], { labelw: 98, gap: 10, num: 4, frag: false }),
      ], [
        plot({ h: 400, x: [0, 3], y: [-182, -70], xaxis: "bottom", xticks: [[0.5, "noise"], [1.5, "bit rate"], [2.5, "$E_b/N_0$"]], yticks: [[-174, "−174"], [-108, "−108"], [-90, "−90"]], grid: false, ylabel: "dBm", pad: { l: 62, r: 40, t: 34, b: 42 },
          curves: [flat(-174, 0, 3, "sd pl-dash pl-thin"), flat(-90, 0, 3, "s2 pl-dash"), block(-174, -168, 0.12, 0.88, "d"), block(-168, -108, 1.12, 1.88, 1), block(-108, -90, 2.12, 2.88, 3)],
          labels: [[0.12, -166, "+6 = −168", "bl"], [1.5, -138, "+60", "c", "c1"], [2.5, -99, "18 dB", "c", "c3"], [0.12, -88.5, "signal $S$", "bl", "c2"]] }),
        T("$E_b$ is in joule, and $N_0$ in W/Hz is joule too. So the ratio has no unit."),
      ]),

      solved(P5, "Example: the video of an inspection drone", "A drone flies along a high-voltage line and sends its video at 8 Mb/s. The receiver on the ground has a noise figure of 6 dB and gets −90 dBm. The link needs an $E_b/N_0$ of at least 10.5 dB. Does it work? If not, which bit rate is the highest with the same power?", [
        ["Equation", "\\cH{E_b/N_0} = \\cH{S} - (-174 + \\text{NF}) - 10\\log_{10}\\cT{R_b}"],
        ["8 Mb/s", "10\\log_{10}(8 \\times 10^6) = \\cT{69.0}", "\\cH{E_b/N_0} = -90 - (-168) - 69.0 = \\cR{9.0}\\ \\text{dB}"],
        ["Highest", T("Now $E_b/N_0$ is 10.5 dB, and $R_b$ is unknown:"), "10.5 = -90 + 168 - 10\\log_{10}\\cT{R_b}", "10\\log_{10}\\cT{R_b} = 78 - 10.5 = 67.5", "\\cT{R_b} = 10^{67.5/10} = \\cT{5.6 \\times 10^6}\\ \\text{b/s}"],
        ["ans", T("No: 9.0 dB is 1.5 dB too low. At most 5.6 Mb/s works.")],
      ], W("site", { kind: "line", w: FW, h: 190 }), { gap: 9 }),

      { kind: "concept", part: P5, title: "Read a bit error rate curve", colw: [FW, 652],
        cols: [[
          T("The <b>bit error rate</b> $p$ (BER) is the share of wrong bits:"),
          KEY("\\cH{p} = \\dfrac{\\text{wrong bits}}{\\text{all bits}}"),
          FL([
            ["", T("Choose $p$, for example $10^{-5}$: one wrong bit in 100 000.")],
            ["", T("Go right to the curve of the method.")],
            ["", T("Read $E_b/N_0$ below the curve: 9.6 dB for BPSK.")],
          ], { frag: false, gap: 14 }),
          T("Each line of the vertical axis means 10 times fewer errors."),
        ], [W("berCurves", { w: 652, h: 352, set: "mary", mode: "bpsk", eb: 9.6 }), T("The curves are calculated: $p$ is the probability that random noise crosses half the distance between two points.")]] },

      solved(P5, "Example: the test of a new link", "Before a new link to a substation is used, a tester sends bits at 2 Mb/s for 5 minutes and counts 120 wrong bits. The link uses QPSK. Find the bit error rate. Which $E_b/N_0$ does the link have? How many wrong bits will come in one hour?", [
        ["All bits", T("5 minutes are $5 \\times 60 = 300$ s."), "2 \\times 10^6 \\times 300 = 6 \\times 10^8\\ \\text{bits}"],
        ["Error rate", "\\cH{p} = \\dfrac{\\text{wrong bits}}{\\text{all bits}} = \\dfrac{120}{6 \\times 10^8} = \\cH{2 \\times 10^{-7}}"],
        ["Read", T("$2 \\times 10^{-7}$ is just above the line of $10^{-7}$. There, the curve of QPSK has about 11 dB.")],
        ["One hour", T("1 hour is 12 times 5 minutes: $12 \\times 120 = 1440$ wrong bits")],
        ["ans", T("$p = 2 \\times 10^{-7}$, about 11 dB, 1440 wrong bits per hour")],
      ], W("berCurves", { w: FW, h: 360, set: "mary", plain: true }), { gap: 11 }),

      { kind: "concept", part: P5, title: "More bits per symbol need more energy per bit",
        blocks: [
          TB(["Method", "Bits $n$", "b/s/Hz, $\\alpha = 0.25$", "$E_b/N_0$ for $p = 10^{-5}$", "$E_b/N_0$ for $p = 10^{-6}$"], [
            ["BPSK", "1", "1/1.25 = 0.8", "9.6 dB", "10.5 dB"],
            ["QPSK", "2", "2/1.25 = 1.6", "9.6 dB", "10.5 dB"],
            ["8-PSK", "3", "3/1.25 = 2.4", "13.0 dB", "13.9 dB"],
            ["16-QAM", "4", "4/1.25 = 3.2", "13.4 dB", "14.4 dB"],
            ["64-QAM", "6", "6/1.25 = 4.8", "17.8 dB", "18.8 dB"],
            ["256-QAM", "8", "8/1.25 = 6.4", "22.5 dB", "23.5 dB"],
          ], { full: true, widths: [170, 120, 270, 280, 280], center: [1, 2, 3, 4] }),
          T("More points stand closer together, so less noise is enough for an error. Each bit needs more energy to be safe."),
          T("QPSK needs no more energy per bit than BPSK, because it is two separate BPSK signals. The energies come from calculated curves, with the Gray code."),
        ] },

      concept(P5, "From the energy per bit to the SNR", [
        T("A receiver measures the SNR, but the table shows $E_b/N_0$. One can be calculated from the other."),
        FL([
          ["Signal", T("Energy of one bit, times bits per second:"), "\\cH{S} = \\cH{E_b}\\,\\cT{R_b} = \\cH{E_b} \\times n\\cT{R_s}"],
          ["Noise", T("Noise in one hertz, times the bandwidth. Here $B = R_s$:"), "\\cH{N} = \\cH{N_0}\\,\\cT{B} = \\cH{N_0}\\,\\cT{R_s}"],
          ["Divide", "\\dfrac{\\cH{S}}{\\cH{N}} = \\dfrac{\\cH{E_b} \\times n\\,\\cancel{\\cT{R_s}}}{\\cH{N_0}\\,\\cancel{\\cT{R_s}}} = n \\times \\dfrac{\\cH{E_b}}{\\cH{N_0}}"],
        ], { labelw: 92, gap: 10, frag: false }),
        KEY("\\cR{\\SNR} = \\dfrac{\\cH{E_b}}{\\cH{N_0}} + 10\\log_{10}n \\quad \\text{(in dB)}", { tone: "ans" }),
        T("16-QAM has $n = 4$: $14.4 + 10\\log_{10}4 = 14.4 + 6.0 = 20.4$ dB."), SP(4),
      ], [
        TB(["Method", "$E_b/N_0$", "$10\\log_{10}n$", "SNR"], [
          ["BPSK", "10.5", "0.0", "<b>10.5</b>"],
          ["QPSK", "10.5", "3.0", "<b>13.5</b>"],
          ["8-PSK", "13.9", "4.8", "<b>18.7</b>"],
          ["16-QAM", "14.4", "6.0", "<b>20.4</b>"],
          ["64-QAM", "18.8", "7.8", "<b>26.6</b>"],
          ["256-QAM", "23.5", "9.0", "<b>32.5</b>"],
        ], { full: true, center: [1, 2, 3], widths: [140, 88, 122, 84] }),
        T("All values in dB, for $p = 10^{-6}$. The last column is the SNR that the receiver needs for one wrong bit in a million."),
      ]),

      example(P5, "Example: the smallest power for a 16-QAM link", "A receiver with <b>NF = 5 dB</b> must read 16-QAM with <b class='c1'>10 Mb/s</b> and $p = 10^{-6}$.", "the smallest $S$, also for QPSK", [
        ["Table", T("$E_b/N_0$: 14.4 dB (16-QAM), 10.5 dB (QPSK)")],
        ["Equation", rule("E_b/N_0 = S - (-174 + \\text{NF}) - 10\\log_{10}R_b"), "\\cH{S} = \\cH{E_b/N_0} + (-174 + \\text{NF}) + 10\\log_{10}\\cT{R_b}"],
        ["Noise, rate", "-174 + 5 = -169, \\qquad 10\\log_{10}10^7 = 70"],
        ["16-QAM", "\\cH{S} = 14.4 - 169 + 70 = \\cH{-84.6}\\ \\text{dBm}"],
        ["QPSK", "\\cH{S} = 10.5 - 169 + 70 = \\cH{-88.5}\\ \\text{dBm}"],
        ["ans", T("−84.6 and −88.5 dBm. QPSK works with 3.9 dB less, but it needs two times the bandwidth.")],
      ], plot({ h: 330, x: [0, 2], y: [-122, -74], xaxis: "bottom", xticks: [[0.5, "16-QAM"], [1.5, "QPSK"]], yticks: [], grid: false, ylabel: "dBm", pad: { l: 24, r: 50, t: 40, b: 42 },
        curves: [block(-122, -99, 0.1, 0.9, "d"), block(-122, -99, 1.1, 1.9, "d"), flat(-84.6, 0.1, 0.9, "s2"), flat(-88.5, 1.1, 1.9, "s2")], rises: [[0.5, -99, -84.6, 3, "14.4"], [1.5, -99, -88.5, 3, "10.5"]],
        labels: [[0.12, -83.8, "−84.6", "bl", "c2"], [1.12, -87.7, "−88.5", "bl", "c2"], [1, -110, "−169 + 70 = −99", "c"]] }), { gap: 12, show: [[0, 5]] }),

      (() => {
        const pb = (p) => (x) => 1 - Math.pow(1 - p, Math.pow(10, x));
        return concept(P5, "Errors in a block of bits", [
          T("A receiver checks its bits in blocks of $L$ bits. One wrong bit is enough, and the whole block must be sent again. Example: $L = 100$ and $p = 0.001$"),
          FL([
            ["One bit", T("It is right with the probability"), "1 - \\cH{p} = 1 - 0.001 = 0.999"],
            ["All bits", T("The errors are independent, so multiply all:"), "(1 - \\cH{p})^L = 0.999^{100} = 0.905"],
            ["Block", T("In all other cases, at least one bit is wrong:"), "1 - 0.905 = \\cR{0.095}"],
          ], { labelw: 98, gap: 12, frag: false }),
          KEY("\\cR{p_{\\text{block}}} = 1 - (1 - \\cH{p})^L \\;\\approx\\; L\\,\\cH{p} \\quad (\\text{if } L\\,\\cH{p} \\text{ is small})", { tone: "ans" }),
          T("The short form gives $100 \\times 0.001 = 0.1$, almost the same."),
        ], [
          plot({ h: 370, x: [1, 7], y: [0, 1.12], xaxis: "bottom", xticks: [[2, "$10^2$"], [4, "$10^4$"], [6, "$10^6$"]], yticks: [0, 0.5, 1], xlabel: "$L$", ylabel: "share of wrong blocks", pad: { l: 50, r: 50, t: 34, b: 42 }, curves: [{ f: pb(1e-3), cls: "s2" }, { f: pb(1e-5), cls: "s1" }], dots: [[2, 0.0952, "f2 s2"]], labels: [[2.62, 0.62, "$p = 10^{-3}$", "r", "c2"], [4.72, 0.62, "$p = 10^{-5}$", "r", "c1"]] }),
          T("A long block needs a much smaller $p$."),
        ]);
      })(),

      example(P5, "Example: messages of 1000 bits", "A control centre sends messages of <b>1000 bits</b> over a link with $p =$ <b class='c2'>$10^{-5}$</b>.", "the wrong share, and $p$ for only 0.1%", [
        ["Variables", T("$L = 1000$, $p = 10^{-5}$")],
        ["Equation", "\\cR{p_{\\text{block}}} = 1 - (1 - \\cH{p})^L"],
        ["Now", "1 - 0.99999^{1000} = 1 - 0.99005 = \\cR{0.00995}"],
        ["0.1%", T("Then 99.9% of the messages are right:"), "(1 - \\cH{p})^{1000} = 0.999", "1 - \\cH{p} = 0.999^{1/1000} = 0.999999", "\\cH{p} = 1 - 0.999999 = \\cH{10^{-6}}"],
        ["ans", T("1% wrong. For 0.1%, the bit error rate must be 10 times smaller.")],
      ], plot({ h: 310, x: [0, 2], y: [0, 1.32], xaxis: "bottom", xticks: [[0.5, "$10^{-5}$"], [1.5, "$10^{-6}$"]], yticks: [[1, "1%"]], grid: false, ylabel: "wrong messages", pad: { l: 58, r: 50, t: 34, b: 42 }, xlabel: "$p$", curves: [block(0, 0.995, 0.2, 0.8, 2), block(0, 0.1, 1.2, 1.8, 3)], labels: [[1.5, 0.13, "0.1%", "b", "c3"]] }), { gap: 10, show: [[0, 5]] }),

      QUICK(P5, "symbols, bandwidth and errors", [
        ["A link sends 40 Mb/s with 16-QAM. Find the bits per symbol and the symbol rate.", "16 = 2^4\\text{: } \\; n = \\cH{4}\\ \\text{bits}", "\\cT{R_s} = \\dfrac{\\cT{R_b}}{n} = \\dfrac{40}{4} = \\cT{10}\\ \\text{MBd}"],
        ["The pulses have $\\alpha = 0.25$. Find the bandwidth and the spectral efficiency.", "\\cT{B} = (1 + \\cT{\\alpha})\\cT{R_s} = 1.25 \\times 10 = \\cT{12.5}\\ \\text{MHz}", "\\cR{\\eta} = \\dfrac{\\cT{R_b}}{\\cT{B}} = \\dfrac{40}{12.5} = \\cR{3.2}\\ \\text{b/s/Hz}"],
        ["−95 dBm arrive at 100 kb/s, and NF = 4 dB. Find $E_b/N_0$.", "\\cH{N_0} = -174 + 4 = -170\\ \\text{dBm/Hz}", "\\cH{E_b/N_0} = \\cH{S} - \\cH{N_0} - 10\\log_{10}\\cT{R_b}", "= -95 - (-170) - 10\\log_{10}\\cT{10^5}", "= 75 - 50 = \\cH{25}\\ \\text{dB}"],
        ["A block has 2000 bits, and $p = 10^{-6}$. How often does a block have an error?", "\\cR{p_{\\text{block}}} \\approx L\\,\\cH{p} = 2000 \\times 10^{-6} = 0.002", T("0.2% of the blocks, or 1 of 500")],
      ]),

      (() => {
        const ph = [1, 1, 0, 1, 1, 0], o = { x: [0, 6], vlines: grid(6), y: [-1.3, 2.2] }, lab = ["start", "1", "0", "0", "1", "0"];
        return concept(P5, "Differential PSK needs no copy of the carrier", DEF([
          ["1", 4, "The bits are changes of the phase", "In differential PSK (DPSK), a 1 keeps the phase of the symbol before, and a 0 changes it by 180°. A start symbol is the reference."],
          ["2", 4, "The receiver compares two symbols", "It multiplies each symbol by the one before. The same phase gives a positive average: 1. The opposite phase gives a negative one: 0."],
          ["3", 3, "Every phase works", "Here the whole signal is upside down, for example because two wires are exchanged. The comparison still gives the right bits."],
        ], { rowh: 144, gap: 14 }), [
          mini(152, Object.assign({ curves: [{ f: psk(ph, 2), cls: "s4", n: 1800 }], labels: bitLabels(lab, 1.05) }, o)),
          mini(152, Object.assign({}, o, { y: [-1.3, 2.2], curves: [{ f: (t) => (t < 1 ? null : (bit(ph, t) === bit(ph, t - 1) ? 1 : -1) * cos(TAU * 2 * t) ** 2), x: [1, 6], cls: "s2", fill: "f2", n: 1800 }], labels: [[0.08, 2.3, "product", "tl", "c2"]] })),
          mini(152, Object.assign({ curves: [{ f: (t) => -psk(ph, 2)(t), cls: "s4", n: 1800 }], labels: bitLabels(lab, 1.05, 1, "c3") }, o)),
        ], { bottom: [T("The symbol before is noisy too: for $p = 10^{-5}$, DPSK needs 10.3 dB, and BPSK only 9.6 dB.")] });
      })(),

      { kind: "example", part: P5, title: "Example: a meter with exchanged wires (1): DPSK",
        blocks: [
          PB("A meter sends the bits <b>1 0 0 1 1 0</b> with DPSK. The start symbol has the phase <b class='c4'>0°</b>. In one house, two wires are exchanged, so every phase changes by <b class='c4'>180°</b>.", "the received bits"),
          TB(["Symbol", "start", "1", "2", "3", "4", "5", "6"], [
            ["Bit", "", "1", "0", "0", "1", "1", "0"],
            ["<b class='c4'>Sent</b>", "0°", "0°", "180°", "0°", "0°", "0°", "180°"],
            ["Same as before?", "", "same", "other", "other", "same", "same", "other"],
            ["<b class='c4'>With exchanged wires</b>", "180°", "180°", "0°", "180°", "180°", "180°", "0°"],
            ["Same as before?", "", "same", "other", "other", "same", "same", "other"],
            ["<b class='c3'>Received bit</b>", "", "<b class='c3'>1</b>", "<b class='c3'>0</b>", "<b class='c3'>0</b>", "<b class='c3'>1</b>", "<b class='c3'>1</b>", "<b class='c3'>0</b>"],
          ], { full: true, center: [1, 2, 3, 4, 5, 6, 7], widths: [308, 116, 116, 116, 116, 116, 116, 116] }),
          T("Sent: a 1 repeats the phase before it, and a 0 adds 180°. With exchanged wires, every phase has 180° more, and 180° + 180° = 360° is again 0°."),
          N("<b>The receiver compares each phase with the one before. Both cases give the right bits: 1 0 0 1 1 0.</b>", "ok"),
        ] },

      two("example", P5, "Example: a meter with exchanged wires (2): BPSK", [
        TB(["Symbol", "1", "2", "3", "4", "5", "6"], [
          ["Bit", "1", "0", "0", "1", "1", "0"],
          ["<b class='c4'>Sent</b>", "0°", "180°", "180°", "0°", "0°", "180°"],
          ["<b class='c4'>Exchanged</b>", "180°", "0°", "0°", "180°", "180°", "0°"],
          ["<b class='c2'>Received</b>", "<b class='c2'>0</b>", "<b class='c2'>1</b>", "<b class='c2'>1</b>", "<b class='c2'>0</b>", "<b class='c2'>0</b>", "<b class='c2'>1</b>"],
        ], { full: true, center: [1, 2, 3, 4, 5, 6], widths: [130, 87, 87, 87, 87, 87, 87] }),
        T("A BPSK receiver does not compare two symbols. It knows only the rule: 0° is a 1, and 180° is a 0. It cannot see that the wires are exchanged."),
        N("<b>Every bit is wrong: 0 1 1 0 0 1. So meters on the power line often use DPSK.</b>", "ok"),
      ], [
        mini(170, { x: [0, 2], y: [-1.3, 2.1], vlines: grid(2), curves: [{ f: psk([1, 0], 3), cls: "s4", n: 1500 }], labels: [[0.03, 2.2, "sent: 1, then 0", "tl"]] }),
        mini(170, { x: [0, 2], y: [-1.3, 2.1], vlines: grid(2), curves: [{ f: psk([0, 1], 3), cls: "s2", n: 1500 }], labels: [[0.03, 2.2, "read: 0, then 1", "tl", "c2"]] }),
      ], { top: [PB("The same meter sends the same bits <b>1 0 0 1 1 0</b> with BPSK: <b class='c4'>0°</b> is a 1, and <b class='c4'>180°</b> is a 0. Again two wires are exchanged.", "the received bits")] }),

      /* ---------------- 6. Choosing a method ---------------- */
      divider(P6, (() => { const st = [[0, 0], [10.5, 1], [13.5, 2], [20.4, 4], [26.6, 6], [32.5, 8]]; return { x: [0, 36], y: [0, 10], xaxis: "bottom", curves: [{ f: (x) => { const c = Math.log2(1 + undb(x)); return c > 10 ? null : c; }, cls: "sd pl-dash" }, { f: (x) => st.filter((s) => s[0] <= x).pop()[1], cls: "s1", n: 2400 }] }; })()),

      { kind: "concept", part: P6, title: "Compare the methods",
        blocks: [TB(["Method", "b/s/Hz", "$E_b/N_0$", "Choose it when ...", "Used by"], [
          ["FSK, two filters", "0.3", "14.2 dB", "the receiver must be simple and the level changes", "meter radios, Bluetooth"],
          ["BPSK, DPSK", "0.8", "10.5, 11.2 dB", "the signal is very weak and few bits are enough", "GPS, power line meters"],
          ["QPSK", "1.6", "10.5 dB", "the signal is weak and the band is narrow", "satellite television"],
          ["16-QAM", "3.2", "14.4 dB", "the signal is good", "4G, 5G and Wi-Fi"],
          ["64-QAM", "4.8", "18.8 dB", "the signal is strong and bandwidth is expensive", "microwave links, Wi-Fi"],
          ["256-QAM", "6.4", "23.5 dB", "the signal is very strong", "Wi-Fi near the router"],
        ], { full: true, widths: [185, 110, 170, 370, 285], center: [1, 2] }),
        T("$E_b/N_0$ comes from the calculated curves for $p = 10^{-6}$, and b/s/Hz is for $\\alpha = 0.25$. For FSK, it is the meter radio with 50 kb/s in 150 kHz: $50/150 = 0.3$. FSK with two filters needs no copy of the carrier, but more energy.")] },

      (() => {
        const z = noise(71, 3.2);
        return concept(P6, "Digital modulation in an electricity company", DEF([
          ["1", 4, "Meters on the low-voltage line: DPSK", "The standards PRIME and G3-PLC use many carriers below 95 kHz. Each one has DPSK with 2, 4 or 8 phases. In strong noise, the meters use 2 phases."],
          ["2", 1, "Meters and switches by radio: FSK", "Thousands of small radios must be cheap and must run for years. The meter radios of the type Wi-SUN use FSK with 50 kb/s and more."],
          ["3", 2, "Links between substations: QAM", "A microwave link carries protection, control and telephone calls. Its dishes give a strong signal, so many points are possible."],
        ], { rowh: 158, gap: 14 }), [
          mini(160, { x: [30, 100], y: [0, 1.5], xaxis: "bottom", xlabel: "kHz", pad: { l: 10, r: 66, t: 14, b: 40 }, xticks: [[42, "42"], [89, "89"]], curves: [{ f: (f) => 0.16 + 0.05 * z(f), cls: "sd pl-thin", fill: "fd", n: 700 }], stems: [{ x: range(43, 88, 3), y: range(43, 88, 3).map(() => 1.1), cls: "4", arrow: true }] }),
          W("site", { kind: "province", w: FW, h: 160 }),
          W("channel", { kind: "radio", w: FW, h: 160 }),
        ]);
      })(),

      { kind: "concept", part: P6, title: "Adaptive modulation",
        blocks: [
          T("The SNR of a radio link changes with the distance and with every wall. The receiver measures it and reports it. The transmitter then chooses the method for the next block. This is <b>adaptive modulation</b>."),
          G([["64qam", 17], ["16qam", 12], ["qpsk", 7]].map(([m, eb]) => constel(290, 216, { m, noise: { eb, N: 1500, rad: 1.8 }, L: 5, axes: false, r: m === "64qam" ? 3 : 5, pad: { l: 50, r: 50, t: 16, b: 0 } })), { gap: 0, style: { marginLeft: "250px" } }),
          TB(["", "Near the router", "In the next room", "Far away"], [
            ["Method", "64-QAM: 6 bits", "16-QAM: 4 bits", "QPSK: 2 bits"],
            ["Code rate", "¾", "¾", "½"],
            ["Data bits per symbol", "$6 \\times 0.75 = 4.5$", "$4 \\times 0.75 = 3$", "$2 \\times 0.5 = 1$"],
          ], { full: true, widths: [250, 290, 290, 290], center: [1, 2, 3] }),
          T("The <b>code rate</b> is the share of data bits. The other bits are check bits that correct errors. The data rate is $R_b = n \\times \\text{code rate} \\times R_s$."),
        ] },

      { kind: "visual", part: P6, title: "The best method for each SNR",
        blocks: [
          T("Blue: the fastest method with $p = 10^{-6}$, for $B = R_s$. Dashed: the capacity from Chapter 1 for each hertz, $C/B = \\log_2(1 + S/N)$. No method can be above it. On the website, the slider changes the SNR."),
          W("adaptive", { snr: 25 }),
          T("At 25 dB: $S/N = 10^{25/10} = 316$, so $C/B = \\log_2(1 + 316) = \\log_{10}317/\\log_{10}2 = 2.50/0.301 = 8.3$ b/s in each hertz."),
        ] },

      solved(P6, "Example: more power or fewer points?", "A microwave link sends 64-QAM with 2 W and 20 MBd. 64-QAM needs an SNR of 26.6 dB, and 16-QAM needs 20.4 dB. On a clear day, the SNR is 32 dB, but heavy rain takes 8 dB of it. How much power does 64-QAM need in the rain? Which bit rate has 16-QAM? Which solution is better?", [
        ["Rain", "\\cR{\\SNR} = 32 - 8 = \\cR{24}\\ \\text{dB}, \\;\\text{less than 26.6 dB}"],
        ["Power", T("$26.6 - 24 = 2.6$ dB are missing:"), "10^{2.6/10} = 1.82, \\qquad 1.82 \\times 2 = \\cH{3.6}\\ \\text{W}"],
        ["16-QAM", T("24 dB is more than 20.4 dB, so it works."), "\\cT{R_b} = 4 \\times 20 = \\cT{80}\\ \\text{Mb/s}", "\\text{64-QAM had } 6 \\times 20 = \\cT{120}\\ \\text{Mb/s}"],
        ["ans", T("3.6 W, or 80 Mb/s with 16-QAM. This is better: rain is short, and the amplifier can stay.")],
      ], W("chain", { w: FW, h: 112, blocks: [["Transmitter", "2 W", ""], ["Receiver", "32 dB", ""]] }), { gap: 9 }),

      example(P6, "Example: the data rates of Wi-Fi", "Wi-Fi (IEEE 802.11a) sends <b>48 carriers</b> at the same time (OFDM). Each one carries one symbol every <b class='c1'>4 µs</b>.", "$R_b$ for 64-QAM (code rate ¾) and for BPSK (½)", [
        ["One carrier", "\\cT{R_s} = \\dfrac{1}{\\cT{T_s}} = \\dfrac{1}{4\\ \\text{µs}} = \\cT{0.25}\\ \\text{MBd}"],
        ["Equation", "\\cT{R_b} = 48 \\times n \\times \\text{code rate} \\times \\cT{R_s}"],
        ["64-QAM", T("$n = 6$ bits, and three of four bits are data:"), "\\cT{R_b} = 48 \\times 6 \\times 0.75 \\times 0.25 = \\cT{54}\\ \\text{Mb/s}"],
        ["BPSK", T("$n = 1$ bit, and one of two bits is data:"), "\\cT{R_b} = 48 \\times 1 \\times 0.5 \\times 0.25 = \\cT{6}\\ \\text{Mb/s}"],
        ["ans", T("54 and 6 Mb/s: the highest and the lowest rate of this standard")],
      ], mini(260, { x: [0, 49], y: [0, 1.5], xaxis: "bottom", xlabel: "$f$", pad: { l: 10, r: 40, t: 34, b: 14 }, curves: range(1, 48, 1).map((k) => ({ f: (f) => Math.max(0, sinc(f - k)), x: [k - 1, k + 1], cls: "s1 pl-thin", n: 60 })), labels: [[1, 1.16, "48 carriers in 20 MHz", "bl", "c1"]] }), { gap: 14 }),

      inClass(4, 1, 2, practice(P6, "Practice: a trip command that is sent again", "A relay sends a trip command of 8 bits over a power line with strong noise: 2% of the bits are wrong. The other relay opens its circuit breaker only when all 8 bits are right. How often does one command fail? The relay sends the command three times in a row. How often do all three fail? How many times must it be sent, so that fewer than 1 in 10 000 trips are missed?", [
        ["One", T("All 8 bits must be right, each with 0.98:"), "1 - (1 - \\cH{p})^L = 1 - 0.98^8 = 1 - 0.851 = \\cR{0.149}"],
        ["Three", T("All three must fail, so multiply:"), "0.149^3 = \\cR{0.0033}"],
        ["Four", "0.149^4 = 0.0005, \\;\\text{more than 0.0001}"],
        ["Five", "0.149^5 = \\cR{0.00007}, \\;\\text{less than 0.0001}"],
        ["ans", T("15%, then 0.33%. Five times are needed.")],
      ], W("site", { kind: "line", w: FW, h: 180 }), { gap: 9 })),

      inClass(4, 2, 2, practice(P6, "Practice: choose a method for three links", "Choose FSK, BPSK, QPSK, 16-QAM or 64-QAM for each link, and give two reasons. (a) A gas meter with a small battery sends 200 bits per day to a car in the street. (b) Two control centres need 130 Mb/s in a channel of 28 MHz, and large dishes give a strong signal. (c) A ship sends its data over a satellite. The signal is too weak for 16-QAM, and the band is narrow.", [
        ["", T("FSK. Transmitter and receiver are simple and cheap. A changing level does no harm.")],
        ["", T("64-QAM. The link needs $130/28 = 4.6$ b/s/Hz, and 16 points give at most 4. The strong signal allows 64 points.")],
        ["", T("QPSK. It works with a weaker signal than 16-QAM, and its band is half as wide as with BPSK.")],
      ], [
        mini(112, { x: [0, 3], y: [0, 1.5], xaxis: "bottom", xlabel: "days", pad: { l: 10, r: 72, t: 14, b: 8 }, curves: [0.4, 1.4, 2.4].map((d) => block(0, 1, d, d + 0.05, 0)) }),
        W("channel", { kind: "radio", w: FW, h: 112 }),
        (() => { const z = noise(83, 26); return mini(112, { x: [0, 5], y: [-1.2, 1.2], pad: { l: 10, r: 40, t: 14, b: 4 }, curves: [{ f: (t) => 0.24 * cos(TAU * 4 * t) + 0.11 * z(t), cls: "sd pl-thin", n: 1500 }] }); })(),
      ], { labelw: 0, letters: true, rowh: 106, gap: 8 })),

      /* ---------------- 7. Chapter review and homework ---------------- */
      divider(P7, constel(380, 380, { m: "16qam", noise: { eb: 12, N: 900, rad: 3 }, L: 4.8, axes: false })),

      { kind: "summary", part: P7, title: "Summary",
        cols: [[
          DEF([
            ["1", 2, "Noise", "The noise floor is $-174 + 10\\log_{10}B$ in dBm, plus the noise figure. The sensitivity lies above it by the SNR."],
            ["2", 1, "ASK, FSK and PSK", "The bits switch the amplitude, the frequency or the phase. ASK and BPSK need $2R_b$."],
            ["3", 4, "More bits per symbol", "A symbol is a point $(I, Q)$ and carries $n = \\log_2M$ bits. The Gray code keeps bit errors rare."],
          ], { gap: 14 }),
        ], [
          DEF([
            ["4", 1, "Pulses and bandwidth", "Raised-cosine pulses need $(1 + \\alpha)R_s$ and do not disturb each other."],
            ["5", 2, "Detection and bit errors", "$E_b/N_0$ decides the bit error rate. More points need more energy per bit."],
            ["6", 3, "Choosing a method", "Weak signal: BPSK or QPSK. Strong signal and narrow band: QAM. Simple receiver: FSK."],
          ], { gap: 14 }),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (1): noise and energy",
        cols: [[
          KEY("\\cH{N} = \\cH{N_0}\\cT{B}, \\qquad \\cH{N_0} = kT"),
          KEY("\\cH{N_{\\text{dBm}}} = -174 + 10\\log_{10}\\cT{B} + \\text{NF}"),
          KEY("\\text{NF} = \\cR{\\SNR_{\\text{in}}} - \\cR{\\SNR_{\\text{out}}}"),
          KEY("\\cH{S_{\\min}} = -174 + 10\\log_{10}\\cT{B} + \\text{NF} + \\cR{\\SNR_{\\min}}"),
        ], [
          KEY("\\cH{E_b} = \\cH{S}\\,\\cT{T_b} = \\dfrac{\\cH{S}}{\\cT{R_b}}"),
          KEY("\\cH{E_b/N_0} = \\cH{S} - (-174 + \\text{NF}) - 10\\log_{10}\\cT{R_b}"),
          KEY("\\dfrac{\\cH{S}}{\\cH{N}} = \\dfrac{\\cH{E_b}}{\\cH{N_0}} \\cdot \\dfrac{\\cT{R_b}}{\\cT{B}}"),
          KEY("\\cR{p_{\\text{block}}} = 1 - (1 - \\cH{p})^L \\approx L\\,\\cH{p}"),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (2): modulation",
        cols: [[
          KEY("\\cH{M} = 2^{\\,n}, \\qquad \\cT{R_s} = \\dfrac{\\cT{R_b}}{n} = \\dfrac{1}{\\cT{T_s}}"),
          KEY("\\text{rectangular pulses: } \\; \\cT{B} = \\cT{2R_s}"),
          KEY("\\text{FSK: } \\; \\cT{B} = |\\cT{f_1 - f_0}| + \\cT{2R_b}"),
          KEY("\\text{raised cosine: } \\; \\cT{B} = (1 + \\cT{\\alpha})\\cT{R_s}"),
        ], [
          KEY("\\cH{A}\\cos(\\theta + \\cS{\\phi}) = \\cH{I}\\cos\\theta - \\cH{Q}\\sin\\theta"),
          KEY("\\cH{A}^2 = \\cH{I}^2 + \\cH{Q}^2, \\qquad \\tan\\cS{\\phi} = \\cH{Q}/\\cH{I}"),
          KEY("\\cR{\\eta} = \\dfrac{\\cT{R_b}}{\\cT{B}} = \\dfrac{n}{1 + \\cT{\\alpha}}"),
          KEY("\\text{data rate: } \\; \\cT{R_b} = n \\times \\text{code rate} \\times \\cT{R_s}"),
        ]] },

      { kind: "terms", part: P7, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["white noise", "noise with the same power in each hertz"],
          ["noise floor", "the noise power in the band of the receiver: −174 dBm for each hertz at 290 K"],
          ["noise figure (NF)", "the decibels of SNR that an amplifier or a receiver loses"],
          ["low-noise amplifier (LNA)", "the first amplifier, close to the antenna, with a small noise figure"],
          ["sensitivity $S_{\\min}$", "the smallest signal power that gives the required SNR"],
          ["ASK, FSK, PSK", "switching of the amplitude, the frequency or the phase of a carrier"],
          ["BPSK, QPSK", "PSK with two phases and with four phases"],
          ["quadrature amplitude modulation (QAM)", "a method in which $I$ and $Q$ each take several levels"],
          ["constellation", "all points $(I, Q)$ of a method in one diagram"],
        ], { full: true, widths: [360, null] })] },

      { kind: "terms", part: P7, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["symbol, symbol rate", "one state of the carrier; symbols per second, in baud (Bd)"],
          ["Gray code", "labels for the points: two neighbours differ in one bit"],
          ["intersymbol interference (ISI)", "a pulse disturbs the symbols after it"],
          ["roll-off factor $\\alpha$", "the extra bandwidth of a raised-cosine pulse, from 0 to 1"],
          ["spectral efficiency $\\eta$", "bits per second in one hertz"],
          ["energy per bit $E_b$", "the signal power times the time of one bit"],
          ["bit error rate (BER) $p$", "the number of wrong bits divided by the number of all bits"],
          ["coherent detection", "detection with a copy of the carrier that has the right phase"],
          ["differential PSK (DPSK)", "PSK in which each bit is a change of the phase"],
          ["adaptive modulation", "the transmitter changes the method when the SNR changes"],
        ], { full: true, widths: [360, null] })] },

      { kind: "review", part: P7, title: "Review questions",
        blocks: [L([
          "Why does a receiver use no more bandwidth than the signal needs?",
          "Why does FSK still work when the level of the signal changes, but ASK does not?",
          "Why does QPSK need no more energy per bit than BPSK, although it sends twice as many bits?",
          "Why is a QAM signal with 256 points used only near the router?",
          "Why does the Gray code make the bit error rate lower, but not the number of wrong symbols?",
          "Why do meters on the power line use DPSK, and not BPSK?",
        ], { ordered: true })],
        answer: [L([
          "The noise power is $N_0B$. More bandwidth brings more noise, but no more signal.",
          "FSK reads the frequency. ASK reads the level, so a change looks like another bit.",
          "It is two BPSK signals, a cosine and a sine. The receiver reads each one alone.",
          "The points are close together. Only a high SNR keeps the noise below half the distance.",
          "The points stay where they are. But a wrong symbol now has only one wrong bit.",
          "DPSK needs no copy of the carrier, and it works when wires are exchanged.",
        ], { ordered: true })] },

      homework(1, 1, [
          "A data sheet gives the noise at the input of a receiver as a two-sided density, $N_0/2 = 3 \\times 10^{-19}$ W/Hz. The channel is 200 kHz wide, and the signal has 6 pW. Find the noise power in watts and in dBm, and the SNR in dB. Which bandwidth gives an SNR of 20 dB with the same signal?",
          "The radio of a remote switch has a channel of 25 kHz and a noise figure of 5 dB, and it needs an SNR of 18 dB. The antenna gets −98 dBm, and its cable loses 3 dB. Find the sensitivity, and say how many decibels are to spare. A new radio needs the same SNR in a channel of 100 kHz. Does it still work?",
        ], [
          "$N_0 = 6 \\times 10^{-19}$ W/Hz, $N = N_0B = 1.2 \\times 10^{-13}$ W = −99.2 dBm. $S/N = 6 \\times 10^{-12}/N = 50$, which is 17.0 dB. For 20 dB, $S/N = 100$: half the noise, so $B = 100$ kHz.",
          "$-174 + 44.0 + 5 + 18 = -107.0$ dBm. The receiver gets $-98 - 3 = -101$ dBm: 6 dB to spare. Four times the bandwidth brings $10\\log_{10}4 = 6$ dB more noise. Then nothing is to spare: a small loss stops the link.",
        ]),

      homework(2, 3, [
          "A power line modem may use the band from 80 to 92 kHz. It sends 4800 b/s by BPSK on 86 kHz with rectangular pulses. Find the two edges of its band. Another modem uses FSK with two tones that are 4.8 kHz apart, at the same bit rate. Does it fit? Which bit rate is the highest for FSK when the distance of the tones is always equal to the bit rate?",
          "A microwave link sends 64-QAM. One symbol lasts 80 ns, and the roll-off factor is 0.28. Find the symbol rate, the bit rate, the bandwidth and the spectral efficiency. The company wants 150 Mb/s in the same channel. How many points would this need, and what does the link need for so many points?",
        ], [
          "$86 \\pm 4.8$: from 81.2 to 90.8 kHz. FSK: $4.8 + 2 \\times 4.8 = 14.4$ kHz, more than the 12 kHz of the band, so it does not fit. With $|f_1 - f_0| = R_b$, $B = 3R_b = 12$ kHz: $R_b = 4$ kb/s.",
          "$R_s = 1/(80\\ \\text{ns}) = 12.5$ MBd, $R_b = 6 \\times 12.5 = 75$ Mb/s, $B = 1.28 \\times 12.5 = 16$ MHz, $\\eta = 75/16 = 4.7$ b/s/Hz. $n = 150/12.5 = 12$, so $M = 2^{12} = 4096$ points. They are very close together, so the link needs a very high SNR.",
        ]),

      homework(3, 5, [
          "A QPSK link sends 5 Mb/s, and a counter shows 50 wrong bits per second. The receiver has a noise figure of 4 dB. Find the bit error rate and the signal power at the receiver. QPSK needs 9.6 dB for $p = 10^{-5}$ and 10.5 dB for $10^{-6}$. By which factor must the transmitter power rise for 5 wrong bits per second?",
          "A radio channel of 20 MHz has an SNR of 22 dB, and $B = R_s$. For $p = 10^{-6}$, QPSK needs 13.5 dB, 16-QAM needs 20.4 dB and 64-QAM needs 26.6 dB. Which method do you choose? Give two reasons, and find the bit rate. In heavy rain, the SNR falls by 5 dB. What should the link do now, and which bit rate is left?",
        ], [
          "$p = 50/(5 \\times 10^6) = 10^{-5}$, so $E_b/N_0 = 9.6$ dB. $S = 9.6 - 174 + 4 + 67.0 = -93.4$ dBm. For $p = 10^{-6}$: $10.5 - 9.6 = 0.9$ dB more, and $10^{0.09} = 1.23$ times the power.",
          "16-QAM. It works, because 22 dB is more than 20.4 dB, but 64-QAM does not. It is two times as fast as QPSK in the same band. $R_b = 4 \\times 20 = 80$ Mb/s. In rain: $22 - 5 = 17$ dB is too low for 16-QAM. The link changes to QPSK: $2 \\times 20 = 40$ Mb/s.",
        ]),

      /* ---------------- 8. Examples to review at home: only what the lecture part teaches ---------------- */
      divider(P8, constel(380, 380, { m: "64qam", r: 7, L: 4.8, axes: false })),

      home(P2, false, solved(P2, "Example: two tones on the low-voltage line", "An electricity meter sends its readings on the low-voltage line by FSK: 63.3 kHz for a 1 and 74 kHz for a 0, at 2400 b/s. Find the bandwidth and the edges of the band. Solar inverters in the street disturb the line above 80 kHz. How high can the bit rate be if the band must end at 80 kHz?", [
        ["Equation", "\\cT{B} = |\\cT{f_1 - f_0}| + \\cT{2R_b}"],
        ["Substitute", "\\cT{B} = (74 - 63.3) + 2 \\times 2.4", "\\cT{B} = 10.7 + 4.8 = \\cT{15.5}\\ \\text{kHz}"],
        ["Edges", "\\cT{f_L} = 63.3 - 2.4 = \\cT{60.9}\\ \\text{kHz}", "\\cT{f_H} = 74 + 2.4 = \\cT{76.4}\\ \\text{kHz}"],
        ["Highest", T("The upper edge may be 80 kHz:"), "74 + \\cT{R_b} = 80 \\;\\; \\Rightarrow \\;\\; \\cT{R_b} = 80 - 74 = \\cT{6}\\ \\text{kb/s}"],
        ["ans", T("15.5 kHz, from 60.9 to 76.4 kHz. At most 6 kb/s")],
      ], plot({ h: 280, x: [50, 96], y: [0, 1.5], xaxis: "bottom", yaxisLine: false, xticks: [[63.3, "63.3"], [74, "74"], [85, "85"]], yticks: [], grid: false, xlabel: "kHz", pad: { l: 14, r: 60, t: 34, b: 42 },
        curves: (() => { const z = noise(31, 1.6); return [{ f: (f) => (f < 80 ? 0 : 0.55 + 0.13 * z(f)), x: [80, 96], cls: "s0 pl-thin", fill: "fd", n: 500 }]; })(), stems: [{ x: [63.3, 74], y: [1, 1], cls: "1", arrow: true }], labels: [[88, 0.92, "inverters", "b"], [63.3, 1.03, "1", "b", "c1"], [74, 1.03, "0", "b", "c1"]] }), { gap: 12 })),

      home(P3, false, solved(P3, "Example: an old fax machine", "A fax machine sends 2400 symbols per second through a telephone line. It needs a bit rate of 9600 b/s. How many bits must each symbol carry, and how many points does the constellation have? How long does one symbol last? A newer machine sends 14 400 b/s with the same symbol rate. How many points does it need, and why must its telephone line be better?", [
        ["Old: bits", "n = \\dfrac{\\cT{R_b}}{\\cT{R_s}} = \\dfrac{9600}{2400} = 4, \\qquad \\cH{M} = 2^{\\,n} = 2^4 = \\cH{16}"],
        ["Old: time", "\\cT{T_s} = \\dfrac{1}{\\cT{R_s}} = \\dfrac{1}{2400} = \\cT{0.000417}\\ \\text{s} = \\cT{417}\\ \\text{µs}"],
        ["New", "n = \\dfrac{14\\,400}{2400} = 6, \\qquad \\cH{M} = 2^6 = \\cH{64}"],
        ["ans", T("16 points, 417 µs and 64 points. 64 points are closer together, so less noise is allowed.")],
      ], [W("chain", { w: FW, h: 112, blocks: [["Fax machine", "", ""], ["Telephone line", "", ""]] })], { gap: 12 })),

      home(P4, true, solved(P4, "Example: the spectrum of an unknown link", "An engineer finds a microwave link on a roof, but no papers. The figure shows its spectrum, which has raised-cosine pulses. A test receiver shows 64 different points. Find the symbol rate, the roll-off factor and the bit rate. How much faster is the link with 256 points in the same band?", [
        ["Symbols", T("$R_s$ is the width at half of the height:"), "\\cT{R_s} = 7428 - 7412 = \\cT{16}\\ \\text{MBd}"],
        ["Roll-off", "\\cT{B} = 7430 - 7410 = \\cT{20}\\ \\text{MHz}", "1 + \\cT{\\alpha} = \\cT{B}/\\cT{R_s} = 20/16 = 1.25 \\;\\; \\Rightarrow \\;\\; \\cT{\\alpha} = \\cT{0.25}"],
        ["64-QAM", "64 = 2^6\\text{: } \\; \\cT{R_b} = 6 \\times 16 = \\cT{96}\\ \\text{Mb/s}"],
        ["256-QAM", "256 = 2^8\\text{: } \\; \\cT{R_b} = 8 \\times 16 = \\cT{128}\\ \\text{Mb/s}"],
        ["ans", T("16 MBd, 0.25 and 96 Mb/s. With 256 points: $128 - 96 = 32$ Mb/s more")],
      ], [plot({ h: 290, x: [7406, 7434], y: [0, 1.35], xaxis: "bottom", xticks: range(7408, 7432, 2).map((v) => [v, v % 10 === 0 ? String(v) : ""]), yticks: [[0.5, "½"], [1, "1"]], xlabel: "MHz", ylabel: "height", pad: { l: 40, r: 76, t: 34, b: 42 }, curves: [{ f: (f) => rcSpec((f - 7420) / 16, 0.25), cls: "s0", fill: "fd", n: 1500 }] }), T("There is one grid line every 2 MHz.")], { gap: 7 })),

      home(P5, true, solved(P5, "Example: the readings of a smart meter", "A smart meter sends messages of 2000 bits by QPSK at 100 kb/s. The company wants 98% of the messages to arrive without an error. Which bit error rate is allowed? Read the $E_b/N_0$ that QPSK needs from the figure. The receiver has a noise figure of 8 dB. Which power must arrive at its input?", [
        ["Error rate", T("98% of the messages are right:"), "(1 - \\cH{p})^{2000} = 0.98", "1 - \\cH{p} = 0.98^{1/2000} = 0.99999", "\\cH{p} = 1 - 0.99999 = \\cH{10^{-5}}"],
        ["Read", T("The curve of QPSK at $10^{-5}$: $E_b/N_0 = 9.6$ dB")],
        ["Equation", "\\cH{S} = \\cH{E_b/N_0} + (-174 + \\text{NF}) + 10\\log_{10}\\cT{R_b}"],
        ["Substitute", "-174 + 8 = -166, \\qquad 10\\log_{10}10^5 = 50", "\\cH{S} = 9.6 - 166 + 50 = \\cH{-106.4}\\ \\text{dBm}"],
        ["ans", T("$p = 10^{-5}$, 9.6 dB, −106.4 dBm")],
      ], W("berCurves", { w: FW, h: 350, set: "mary", plain: true }), { gap: 7 })),

      home(P6, true, solved(P6, "Example: Wi-Fi in a workshop", "Wi-Fi works with 54 Mb/s down to −65 dBm, with 24 Mb/s down to −74 dBm and with 6 Mb/s down to −82 dBm. At the door of a workshop, the level is −60 dBm. It falls by 5 dB for every 10 m. How far from the door does each rate work? How long does a drawing of 60 MB take at 25 m and at 40 m?", [
        ["Fall", T("5 dB in 10 m are 0.5 dB in each metre.")],
        ["Distance", T("The fall to each limit, divided by 0.5 dB:"), "\\text{54 Mb/s: } \\; (65 - 60)/0.5 = \\cT{10}\\ \\text{m}", "\\text{24 Mb/s: } \\; (74 - 60)/0.5 = \\cT{28}\\ \\text{m}", "\\text{6 Mb/s: } \\; (82 - 60)/0.5 = \\cT{44}\\ \\text{m}"],
        ["25 m", T("24 Mb/s works: $60 \\times 8/24 = 20$ s")],
        ["40 m", T("Only 6 Mb/s works: $60 \\times 8/6 = 80$ s")],
        ["ans", T("10, 28 and 44 m. 20 s and 80 s")],
      ], plot({ h: 280, x: [0, 52], y: [-90, -52], xaxis: "bottom", xticks: [0, 10, 20, 30, 40, 50], yticks: [[-80, "−80"], [-70, "−70"], [-60, "−60"]], xlabel: "m", ylabel: "level (dBm)", pad: { l: 58, r: 44, t: 34, b: 42 }, curves: [{ f: (d) => -60 - 0.5 * d, n: 2, cls: "s0" }] }), { gap: 10 })),

    ],
  });
})();
