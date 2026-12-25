/* Chapter 9 - Noise and Digital Modulation
   The look of Chapters 1 to 3: content 16 pt, text 60 : figure 40 on every slide with a figure.
   Colours: orange = height (voltage, power, noise, SNR, energy), blue = time, frequency, bandwidth and rates,
   purple = phase, green = result. So ASK is orange, FSK is blue and PSK is purple.
   One letter, one meaning: k = Boltzmann's constant, n = bits per symbol, M = number of symbols, L = bits in a block,
   p = bit error rate, N = noise power, N_0 = noise power density, S = signal power, eta = spectral efficiency.
   A step that uses a ready-made formula shows it in the step: rule(tex). */
(function () {
  const { T, L, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS } = App.B;
  const P1 = "Noise", P2 = "ASK, FSK and PSK", P3 = "More bits per symbol", P4 = "Pulses and bandwidth",
    P5 = "Detection and bit errors", P6 = "Choosing a method", P7 = "Chapter review";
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
  // a slide that the students read at home: the kicker says so
  const selfStudy = (x) => Object.assign(x, { kicker: "Self-study · " + (App.KINDS[x.kind] || x.kind) + " · " + x.part });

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
  const ALL = [P1, P2, P3, P4, P5, P6, P7];
  const divider = (part, fig) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part)), fig.type ? fig : W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, fig)),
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

      concept(P1, "The noise floor: −174 dBm in each hertz", [
        FL([
          ["Source", T("Heat moves the electrons. Theory and measurement show that a conductor gives $kT$ in each hertz: Boltzmann's constant times the temperature in kelvin."), "\\cH{N_0} = kT, \\qquad k = 1.38 \\times 10^{-23}\\ \\text{J/K}"],
          ["290 K", T("Noise is stated for 290 K, which is 17 °C."), "\\cH{N_0} = 1.38 \\times 10^{-23} \\times 290 = \\cH{4.00 \\times 10^{-21}}\\ \\text{W}"],
          ["In dBm", "10\\log_{10}\\dfrac{4.00 \\times 10^{-21}\\ \\text{W}}{10^{-3}\\ \\text{W}} = \\cH{-174}\\ \\text{dBm}"],
          ["$B$ hertz", T("$N = N_0B = kTB$. In decibels, a product is a sum:")],
        ], { labelw: 92, gap: 10, frag: false }),
        KEY("\\cH{N_{\\text{dBm}}} = \\cH{-174} + 10\\log_{10}\\cT{B} \\qquad (\\cT{B} \\text{ in Hz})", { tone: "ans" }),
      ], [
        plot({ h: 380, x: [3, 8], y: [-150, -84], xaxis: "bottom", xticks: [[3, "1 k"], [4, ""], [5, "100 k"], [6, ""], [7, "10 M"], [8, ""]], yticks: [[-140, "−140"], [-120, "−120"], [-100, "−100"]], xlabel: "Hz", ylabel: "noise floor (dBm)", pad: { l: 62, r: 50, t: 34, b: 42 },
          curves: [{ f: (x) => -174 + 10 * x, n: 2, cls: "s2" }], dots: [[log10(12500), -133.03, "f1 s1"], [log10(2e5), -120.99, "f1 s1"], [log10(2e7), -100.99, "f1 s1"]],
          labels: [[log10(12500) + 0.16, -134.6, "utility radio, 12.5 kHz", "l", "c1"], [log10(2e5) + 0.16, -122.6, "FM, 200 kHz", "l", "c1"], [log10(2e7) - 0.12, -99.4, "Wi-Fi, 20 MHz", "br", "c1"]] }),
        T("Ten times the bandwidth brings ten times the noise: 10 dB more."),
      ]),

      example(P1, "Example: the same signal in two receivers", "<b class='c2'>−95 dBm</b> arrives at a telemetry radio with <b class='c1'>12.5 kHz</b> and at a Wi-Fi receiver with <b class='c1'>20 MHz</b>. Both are at 290 K and add no noise.", "the noise and the SNR", [
        ["Variables", T("$S = -95$ dBm, $B = 12.5$ kHz or 20 MHz")],
        ["Equation", "\\cH{N} = -174 + 10\\log_{10}\\cT{B}, \\quad \\cR{\\SNR} = \\cH{S} - \\cH{N}"],
        ["Radio", "\\cH{N} = -174 + 41.0 = \\cH{-133.0}\\ \\text{dBm}", "\\cR{\\SNR} = -95 - (-133.0) = \\cR{38.0}\\ \\text{dB}"],
        ["Wi-Fi", "\\cH{N} = -174 + 73.0 = \\cH{-101.0}\\ \\text{dBm}", "\\cR{\\SNR} = -95 - (-101.0) = \\cR{6.0}\\ \\text{dB}"],
        ["ans", T("38 dB and 6 dB. The wide receiver collects 32 dB more noise.")],
      ], plot({ h: 330, x: [0, 2], y: [-145, -80], xaxis: "bottom", xticks: [[0.5, "radio"], [1.5, "Wi-Fi"]], yticks: [[-140, "−140"], [-120, "−120"], [-100, "−100"]], grid: false, ylabel: "dBm", pad: { l: 62, r: 40, t: 34, b: 42 },
        curves: [block(-145, -133, 0.1, 0.9, "d"), block(-145, -101, 1.1, 1.9, "d"), flat(-95, 0.1, 1.9, "s2")], rises: [[0.5, -133, -95, 3, "38 dB"], [1.5, -101, -95, 3, ""]], labels: [[0.1, -94, "signal", "bl", "c2"], [1.5, -94, "6 dB", "b", "c3"], [0.15, -139, "noise", "l"], [1.15, -120, "noise", "l"]] }), { gap: 12, show: [[0, 4]] }),

      practice(P1, "Practice: the noise in a substation", "An engineer measures the noise at the site of a new radio in a 500 kV substation. A spectrum analyser with a filter of 100 kHz shows −98 dBm. The radio has a channel of 25 kHz, receives −90 dBm and needs an SNR of 15 dB. Will it work? How many decibels is this noise above the thermal noise at 290 K?", [
        ["Variables", T("Noise −98 dBm in 100 kHz, $S = -90$ dBm")],
        ["Equation", "\\cH{N} = \\cH{N_0} + 10\\log_{10}\\cT{B}, \\qquad \\SNR = \\cH{S} - \\cH{N}"],
        ["Density", "\\cH{N_0} = -98 - 10\\log_{10}10^5 = \\cH{-148}\\ \\text{dBm/Hz}"],
        ["Channel", "\\cH{N} = -148 + 44.0 = \\cH{-104.0}\\ \\text{dBm}", "\\cR{\\SNR} = -90 - (-104.0) = \\cR{14.0}\\ \\text{dB}"],
        ["ans", T("No, 1 dB is missing. The noise is $-148 - (-174) = 26$ dB higher.")],
      ], plot({ h: 270, x: [0, 10], y: [0, 1.6], xticks: [], yticks: [], grid: false, xlabel: "$f$", ylabel: "noise in the substation", pad: { l: 24, r: 50, t: 34, b: 14 },
        curves: [flat(1, 0, 10, "s0 pl-thin"), block(0, 1, 1, 6, "d", true), block(0, 1, 7.4, 8.65, "d", true)], labels: [[3.5, 0.5, "100 kHz", "c", "c1"], [8.05, 1.04, "25 kHz", "b", "c1"]] }), { gap: 8 }),

      concept(P1, "Noise figure: the receiver makes the SNR worse", [
        T("An amplifier also adds its own noise. The <b>noise figure</b> NF is the SNR that is lost, in dB:"),
        KEY("\\text{NF} = \\cR{\\SNR_{\\text{in}}} - \\cR{\\SNR_{\\text{out}}}"),
        DEF([
          ["$S$", 2, "Signal: −90 dBm becomes −70 dBm", "It gets only the gain, here 20 dB."],
          ["$N$", 0, "Noise: −114 dBm becomes −88 dBm", "It gets the gain of 20 dB and the NF of 6 dB."],
          ["SNR", 3, "24 dB becomes 18 dB", "So NF = 24 − 18 = 6 dB."],
        ], { gap: 4 }),
        T("A receiver works as if its input noise were higher:"),
        KEY("\\cH{N} = -174 + 10\\log_{10}\\cT{B} + \\text{NF}", { tone: "ans", style: { marginBottom: "0" } }),
      ], [
        plot({ h: 380, x: [0, 2], y: [-124, -56], xaxis: "bottom", xticks: [[0.5, "input"], [1.5, "output"]], yticks: [], grid: false, ylabel: "dBm", pad: { l: 20, r: 50, t: 34, b: 42 },
          curves: [block(-124, -114, 0.1, 0.9, "d"), block(-124, -88, 1.1, 1.9, "d"), flat(-90, 0.1, 0.9, "s2"), flat(-70, 1.1, 1.9, "s2")], rises: [[0.5, -114, -90, 3, "24 dB"], [1.5, -88, -70, 3, "18 dB"]],
          labels: [[0.12, -89, "−90", "bl", "c2"], [1.12, -69, "−70", "bl", "c2"], [0.12, -119, "−114", "l"], [1.12, -94, "−88", "l"]] }),
        T("The input noise is the floor for 1 MHz: $-174 + 60 = -114$ dBm. Real receivers have 3 to 10 dB."),
      ]),

      (() => {
        const chain = (S, N, names, a, b) => plot({ h: 216, x: [0, 2.35], y: [-126, -56], xaxis: "bottom", xticks: names.map((t, k) => [k + (k ? 0 : 0.12), t]), yticks: [], grid: false, pad: { l: 14, r: 40, t: 14, b: 42 },
          curves: [{ f: (x) => (x < 1 ? N[0] + (N[1] - N[0]) * x : x < 2 ? N[1] + (N[2] - N[1]) * (x - 1) : N[2]), cls: "s0", fill: "fd", base: -126 }, { f: (x) => (x < 1 ? S[0] + (S[1] - S[0]) * x : x < 2 ? S[1] + (S[2] - S[1]) * (x - 1) : S[2]), cls: "s2" }],
          rises: [[0.06, N[0], S[0], 3, a], [2, N[2], S[2], 3, b]] });
        return concept(P1, "The first amplifier decides", DEF([
          ["1", 3, "Amplifier at the antenna, then the cable", "The amplifier has 20 dB of gain and NF = 1 dB: 24 − 1 = 23 dB. Signal and noise are now both far above the noise floor. The cable makes both 3 dB smaller, and the SNR stays the same."],
          ["2", 2, "Cable first, then the amplifier", "The signal loses 3 dB in the cable. The noise cannot fall below the noise floor: 24 − 3 = 21 dB. The amplifier takes 1 dB more: 20 dB."],
        ], { rowh: 210, gap: 14 }), [
          chain([-90, -70, -73], [-114, -93, -96], ["antenna", "amplifier", "cable"], "24", "23 dB"),
          chain([-90, -93, -73], [-114, -114, -93], ["antenna", "cable", "amplifier"], "24", "20 dB"),
        ], { top: [T("At the antenna, the SNR is 24 dB. A cable with a loss of 3 dB leads to the receiver.")],
          bottom: [T("So a <b>low-noise amplifier</b> (LNA) stands at the antenna: on the mast, or in front of a satellite dish.")] });
      })(),

      example(P1, "Example: the sensitivity of a meter radio", "The <b>sensitivity</b> is the smallest signal power that gives the required SNR. A radio has <b class='c1'>150 kHz</b>, <b>NF = 7 dB</b> and needs <b class='c2'>12 dB</b>.", "$S_{\\min}$", [
        ["Variables", T("$B = 150\\,000$ Hz, NF = 7 dB, $\\SNR_{\\min} = 12$ dB")],
        ["Equation", T("Noise of the receiver plus the SNR:"), "\\cH{S_{\\min}} = -174 + 10\\log_{10}\\cT{B} + \\text{NF} + \\cR{\\SNR_{\\min}}"],
        ["Substitute", "\\cH{S_{\\min}} = -174 + 51.8 + 7 + 12"],
        ["Calculate", "\\cH{S_{\\min}} = \\cH{-103.2}\\ \\text{dBm} = 10^{-10.32}\\ \\text{mW}"],
        ["ans", T("−103.2 dBm, about 0.05 pW. A weaker signal gives too many wrong bits.")],
      ], plot({ h: 330, x: [0, 3], y: [-182, -92], xaxis: "bottom", xticks: [[0.5, "$B$"], [1.5, "NF"], [2.5, "SNR"]], yticks: [[-174, "−174"]], grid: false, ylabel: "dBm", pad: { l: 62, r: 40, t: 44, b: 42 },
        curves: [flat(-174, 0, 3, "sd pl-dash pl-thin"), block(-174, -122.2, 0.12, 0.88, 1), block(-122.2, -115.2, 1.12, 1.88, "d"), block(-115.2, -103.2, 2.12, 2.88, 3)],
        labels: [[0.5, -148, "+51.8", "c", "c1"], [1.5, -114.2, "+7", "b"], [2.5, -102.4, "−103.2", "b", "c2"], [2.5, -109.4, "+12", "c", "c3"]] }), { gap: 13, show: [[0, 4]] }),

      concept(P1, "Energy per bit and noise: Eb/N0", [
        T("$R_b$ is the bit rate in bit/s. A bit that lasts longer brings more energy, so a slow link works with less power."),
        KEY("\\cH{E_b} = \\cH{S}\\,\\cT{T_b} = \\dfrac{\\cH{S}}{\\cT{R_b}}, \\qquad \\dfrac{\\cH{E_b}}{\\cH{N_0}} = \\dfrac{\\cH{S}}{\\cH{N_0}\\,\\cT{R_b}} = \\dfrac{\\cH{S}}{\\cH{N}} \\cdot \\dfrac{\\cT{B}}{\\cT{R_b}}"),
        DEF([
          ["$E_b$", 2, "Energy per bit, in joule", "Power $S$ times the bit time $T_b = 1/R_b$"],
          ["$N_0$", 2, "Noise density, in W/Hz = joule", "$N_0 = N/B$. The ratio $E_b/N_0$ has no unit. It compares links of all bandwidths and bit rates."],
          ["dB", 0, "In decibels, with $N_0 = -174 + \\text{NF}$", "$E_b/N_0 = S - N_0 - 10\\log_{10}R_b$"],
        ], { gap: 10 }),
      ], [
        plot({ h: 232, x: [0, 8.6], y: [0, 1.5], xticks: [[4, "$T_b$"], [8, ""]], yticks: [[1, "$S$"]], grid: false, xlabel: "$t$", ylabel: "2 bits, slow", pad: { l: 40, r: 40, t: 34, b: 42 }, curves: [block(0, 1, 0.04, 3.96, 2), block(0, 1, 4.04, 7.96, 2)], labels: [[2, 0.5, "$E_b$", "c", "c2"], [6, 0.5, "$E_b$", "c", "c2"]] }),
        plot({ h: 232, x: [0, 8.6], y: [0, 1.5], xticks: [[1, "$T_b$"]], yticks: [[1, "$S$"]], grid: false, xlabel: "$t$", ylabel: "8 bits, four times as fast", pad: { l: 40, r: 40, t: 34, b: 42 }, curves: range(0, 7, 1).map((k) => block(0, 1, k + 0.04, k + 0.96, 2)), labels: [[0.52, 0.5, "$E_b$", "c", "c2"]] }),
      ]),

      practice(P1, "Practice: the video of an inspection drone", "A drone flies along a high-voltage line and sends its video at 8 Mb/s. The receiver on the ground has a noise figure of 6 dB and gets −90 dBm. The link needs an $E_b/N_0$ of at least 10.5 dB. Does it work? If not, which bit rate is the highest with the same power?", [
        ["Variables", T("$S = -90$ dBm, NF = 6 dB, $R_b = 8 \\times 10^6$ bit/s")],
        ["Equation", "\\cH{E_b/N_0} = \\cH{S} - (-174 + \\text{NF}) - 10\\log_{10}\\cT{R_b}"],
        ["8 Mb/s", "\\cH{E_b/N_0} = -90 - (-168) - 69.0 = \\cR{9.0}\\ \\text{dB}"],
        ["Highest", "10\\log_{10}\\cT{R_b} = -90 - (-168) - 10.5 = 67.5", "\\cT{R_b} = 10^{6.75} = 5.6 \\times 10^6\\ \\text{bit/s}"],
        ["ans", T("No: 9.0 dB is 1.5 dB too low. At most 5.6 Mb/s works.")],
      ], W("site", { kind: "line", w: FW, h: 190 }), { gap: 11 }),

      practice(P1, "Practice: a remote switch at the end of a valley", "The radio of a remote switch uses a channel of 12.5 kHz, and its antenna gets −112 dBm. The cable to the receiver loses 4 dB. The receiver has a noise figure of 6 dB and must give an SNR of 14 dB. Does the link work? Does it work with an amplifier of 30 dB and NF = 1 dB at the antenna? (Its gain is so high that the noise of the later parts does not count.)", [
        ["Variables", T("$B = 12.5$ kHz, $S = -112$ dBm")],
        ["Equation", "\\SNR = \\cH{S} - (-174 + 10\\log_{10}\\cT{B}) - \\text{losses}"],
        ["Antenna", "\\SNR = -112 - (-174 + 41.0) = \\cH{21.0}\\ \\text{dB}"],
        ["Now", "21.0 - 4 - 6 = \\cR{11.0}\\ \\text{dB}, \\;\\text{less than 14 dB}"],
        ["Amplifier", "21.0 - 1 = \\cR{20.0}\\ \\text{dB}"],
        ["ans", T("No, 3 dB are missing. With the amplifier: yes, with 6 dB to spare")],
      ], W("chain", { w: FW, h: 120, blocks: [["Cable", "loss 4 dB", ""], ["Receiver", "NF = 6 dB", ""]] }), { gap: 9 }),

      /* ---------------- 2. ASK, FSK and PSK ---------------- */
      divider(P2, { x: [0, 4], y: [-1.3, 1.3], curves: [{ f: psk([1, 0, 1, 1], 3), cls: "s4", n: 1600 }, { f: level([1, 0, 1, 1]), cls: "s2", n: 2400 }] }),

      (() => {
        const b = [1, 0, 1, 1, 0], z = noise(21, 26), o = { x: [0, 5], vlines: grid(5) };
        return concept(P2, "What digital modulation does", DEF([
          ["1", 0, "The message is a stream of bits", "The bit rate is $R_b$, in bits per second. One bit lasts $T_b = 1/R_b$."],
          ["2", 4, "The modulator switches a carrier", "Here the carrier has two states: the second one is the first one upside down."],
          ["3", 3, "The receiver decides which state was sent", "It does not need the exact wave. As long as the noise is not too large, every bit is right."],
        ], { rowh: 134, gap: 14 }), [
          mini(148, Object.assign({ curves: [{ f: level(b), cls: "s0", n: 2400 }], labels: bitLabels(b, 1.0) }, o, { y: [-1.3, 1.9] })),
          mini(148, Object.assign({ curves: [{ f: psk(b, 2), cls: "s4", n: 1800 }] }, o)),
          mini(148, Object.assign({ curves: [{ f: (t) => 0.75 * psk(b, 2)(t) + 0.17 * z(t), cls: "sd pl-thin", n: 1500 }], labels: bitLabels(b, 1.05, 1, "c3") }, o, { y: [-1.4, 2.1] })),
        ], { top: [T("<b>Digital modulation</b> puts bits on a carrier. An antenna, a radio channel or a power line passes only a band of high frequencies, and the bits alone would not fit into it.")] });
      })(),

      { kind: "concept", part: P2, title: "Where digital modulation is used",
        blocks: [TB(["System", "Carrier", "Bit rate", "The bits switch"], [
          ["Remote control of a gate", "433 MHz", "a few kb/s", "the amplitude (on or off)"],
          ["Electricity meter with a radio, type Wi-SUN", "920 MHz", "from 50 kb/s", "the frequency"],
          ["Electricity meter on the power line, type PRIME", "42 to 89 kHz", "tens of kb/s", "the phase"],
          ["GPS satellite", "1575.42 MHz", "50 bit/s", "the phase"],
          ["Satellite television", "10.7 to 12.75 GHz", "tens of Mb/s", "the phase"],
          ["Wi-Fi", "2.4 GHz, 5 GHz", "from 6 Mb/s", "the phase and the amplitude"],
        ], { full: true, widths: [410, 220, 170, 320] }),
        T("A power company uses all of them: in the radios of its meters and remote switches, on the power line itself, and in the microwave links between its substations. The best method depends on the noise, on the free bandwidth and on the price of the receiver."),
      ] },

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

      example(P2, "Example: the two signals of a power line modem", "A modem sends <b class='c1'>2400 bit/s</b> with BPSK and <b class='c2'>5 V</b> on a carrier of <b class='c1'>72 kHz</b>, into 50 Ω.", "$s(t)$ for each bit, and $E_b$", [
        ["Signals", "1\\text{: } \\cH{5}\\cos(\\cT{144\\,000\\pi} t)\\ \\text{V}", "0\\text{: } \\cH{5}\\cos(\\cT{144\\,000\\pi} t + \\cS{180^\\circ})\\ \\text{V}"],
        ["Bit time", "\\cT{T_b} = \\dfrac{1}{\\cT{R_b}} = \\dfrac{1}{2400} = \\cT{417}\\ \\text{µs}"],
        ["Power", rule("\\text{power of a cosine} = A^2/(2R)"), "\\cH{S} = \\dfrac{\\cH{5}^2}{2 \\times 50} = \\cH{0.25}\\ \\text{W}"],
        ["Energy", "\\cH{E_b} = \\cH{S}\\,\\cT{T_b} = 0.25 \\times 417 = \\cR{104}\\ \\text{µJ}"],
        ["ans", T("104 µJ per bit. Only the phase of the two signals differs, by 180°.")],
      ], [
        mini(190, { x: [0, 2], y: [-1.3, 2.1], vlines: grid(2), curves: [{ f: psk([1, 0], 5), cls: "s4", n: 1800 }], labels: [[0.5, 1.15, "<b>1</b>", "b"], [1.5, 1.15, "<b>0</b>", "b"]] }),
        T("The figure shows 5 cycles in each bit. The real signal has $f_cT_b = 72\\,000/2400 = 30$ cycles."),
      ], { gap: 8 }),

      (() => {
        const b = [0, 1, 1, 0, 1], o = { x: [0, 5], vlines: grid(5), xticks: [], pad: { l: 10, r: 40, t: 14, b: 4 } }, h = 112;
        const fig = (f, cls, step) => DRAW(mini(h, o), mini(h, Object.assign({ curves: [{ f, cls, n: 1800 }] }, o)), { step });
        return practice(P2, "Practice: draw three keyed signals", "The controller of a pump sends the bits 0 1 1 0 1 at 1000 bit/s. Draw the signal that the receiver sees with (a) on-off keying on a carrier of 2 kHz, (b) FSK with 1 kHz for a 0 and 3 kHz for a 1, and (c) BPSK on a carrier of 2 kHz, with the phase 0° for a 1. Say how many cycles each bit has.", [
          ["", T("One bit lasts $1/1000$ s = 1 ms. A 1 has 2 kHz × 1 ms = 2 cycles, and a 0 has no carrier.")],
          ["", T("A 0 has 1 kHz × 1 ms = 1 cycle, and a 1 has 3 cycles. The amplitude is always the same.")],
          ["", T("Every bit has 2 cycles. A 1 starts at the top, and a 0 starts at the bottom, because $\\cos 180° = -1$.")],
        ], [fig(ask(b, 2), "s2", 1), fig(fsk(b, 3, 1), "s1", 2), fig(psk(b, 2), "s4", 3)], { labelw: 0, letters: true, rowh: 108, gap: 8 });
      })(),

      (() => {
        const b = [1, 0, 0, 1, 1];
        return practice(P2, "Practice: read the signal of a meter", "The figure shows the signal of a water meter on an oscilloscope. The data sheet says that a 1 has the lower one of the two frequencies. Which bits does the meter send, and how many per second? Find the two frequencies, and write the equation of the signal for a 1 and for a 0.", [
          ["Bits", T("The frequency changes at 0.5 and 1.5 ms. One bit lasts 0.5 ms: 1 0 0 1 1")],
          ["Bit rate", "\\cT{R_b} = \\dfrac{1}{\\cT{T_b}} = \\dfrac{1}{0.0005\\ \\text{s}} = \\cT{2000}\\ \\text{bit/s}"],
          ["1", "\\text{2 cycles in 0.5 ms: } \\cT{f_1} = \\dfrac{2}{0.0005} = \\cT{4}\\ \\text{kHz}"],
          ["0", "\\text{4 cycles in 0.5 ms: } \\cT{f_0} = \\dfrac{4}{0.0005} = \\cT{8}\\ \\text{kHz}"],
          ["ans", T("1 0 0 1 1 at 2 kb/s<br>1: $3\\cos(8000\\pi t)$ V<br>0: $3\\cos(16\\,000\\pi t)$ V")],
        ], plot({ h: 280, x: [0, 2.6], y: [-3.6, 4.4], xticks: [0, 0.5, 1, 1.5, 2, 2.5], yticks: [[-3, "−3"], 0, 3], xlabel: "ms", ylabel: "V", pad: { l: 44, r: 56, t: 34, b: 42 }, curves: [{ f: (t) => 3 * fsk(b, 2, 4)(t / 0.5), x: [0, 2.499], cls: "s0", n: 1800 }] }), { gap: 8 });
      })(),

      (() => {
        const o = { y: [-0.35, 1.35], pad: { l: 10, r: 40, t: 18, b: 40 }, xlabel: "$f$" }, s = (c) => (f) => sinc(f - c);
        return concept(P2, "The bandwidth of a keyed carrier", [
          FL([
            ["Bit", T("One bit is a rectangular pulse of the width $T_b$. Its spectrum is a sinc, with the first zero at $1/T_b = R_b$.")],
            ["Carrier", T("The carrier moves the spectrum to $f_c$. Now both sides count, from $f_c - R_b$ to $f_c + R_b$:"), "\\text{ASK, BPSK: } \\; \\cT{B} = \\cT{2R_b}"],
            ["FSK", T("FSK is two such signals, one at each frequency. The band is wider by their distance:"), "\\text{FSK: } \\; \\cT{B} = |\\cT{f_1 - f_0}| + \\cT{2R_b}"],
          ], { labelw: 92, gap: 16, frag: false }),
          DEF([
            ["$B$", 1, "Bandwidth from zero to zero (null-to-null)", "It holds for rectangular pulses. The small side lobes lie outside this band."],
          ], { style: { marginTop: "8px" } }),
        ], [
          mini(160, Object.assign({}, o, { x: [-3.4, 3.4], yaxis: "zero", xticks: [[-1, "$-R_b$"], [0, "0"], [1, "$R_b$"]], curves: [{ f: s(0), cls: "s0", fill: "fd", n: 700 }] })),
          mini(160, Object.assign({}, o, { x: [-3.4, 3.4], yaxisLine: false, xticks: [[-1, "$f_c{-}R_b$"], [1, "$f_c{+}R_b$"]], curves: [{ f: s(0), cls: "s4", fill: "f4", n: 700 }], spans: [[-1, 1, 1.18, 1, ""]], labels: [[1.12, 1.1, "$2R_b$", "l", "c1"]] })),
          mini(160, Object.assign({}, o, { x: [-3.9, 3.9], yaxisLine: false, xticks: [[-1.2, "$f_0$"], [1.2, "$f_1$"]], curves: [{ f: s(-1.2), cls: "s1", fill: "f1", n: 700 }, { f: s(1.2), cls: "s1", fill: "f1", n: 700 }], spans: [[-2.2, 2.2, 1.18, 1, ""]] })),
        ]);
      })(),

      example(P2, "Example: the band of a meter radio", "A meter radio (Wi-SUN) sends <b class='c1'>50 kb/s</b> by FSK. Its frequencies are <b class='c1'>50 kHz</b> apart, and its channel is <b class='c1'>200 kHz</b> wide.", "$B$ for FSK and BPSK", [
        ["Variables", T("$R_b = 50$ kb/s, $|f_1 - f_0| = 50$ kHz")],
        ["Equation", "\\cT{B} = |\\cT{f_1 - f_0}| + \\cT{2R_b}, \\;\\; \\text{BPSK: } \\cT{B} = \\cT{2R_b}"],
        ["Substitute", "\\cT{B} = 50 + 2 \\times 50, \\;\\; \\text{BPSK: } \\cT{B} = 2 \\times 50"],
        ["Calculate", "\\cT{B} = \\cR{150}\\ \\text{kHz}, \\;\\; \\text{BPSK: } \\cT{B} = \\cR{100}\\ \\text{kHz}"],
        ["ans", T("150 kHz: it fits, with 25 kHz free on each side. BPSK needs less, but its receiver is more complex.")],
      ], plot({ h: 300, x: [-125, 125], y: [0, 1.5], xaxis: "bottom", yaxisLine: false, xticks: [[-100, "−100"], [-25, "−25"], [25, "25"], [100, "100"]], yticks: [], grid: false, xlabel: "kHz", pad: { l: 14, r: 60, t: 34, b: 42 },
        curves: [{ f: (f) => (abs(f) <= 100 ? 1.46 : 0), cls: "sd pl-dash pl-thin", n: 2400 }, { f: (f) => (abs(f + 25) < 50 ? sinc((f + 25) / 50) : 0), cls: "s1", fill: "f1", n: 900 }, { f: (f) => (abs(f - 25) < 50 ? sinc((f - 25) / 50) : 0), cls: "s1", fill: "f1", n: 900 }], spans: [[-75, 75, 1.12, 3, "150 kHz"]], labels: [[-100, 1.5, "the channel", "bl"]] }), { gap: 16, show: [[0, 4]] }),

      practice(P2, "Practice: two tones on the low-voltage line", "An electricity meter sends its readings on the low-voltage line by FSK: 63.3 kHz for a 1 and 74 kHz for a 0, at 2400 bit/s. Find the bandwidth and the edges of the band. Solar inverters in the street disturb the line above 80 kHz. How high can the bit rate be if the band must end at 80 kHz?", [
        ["Equation", "\\cT{B} = |\\cT{f_1 - f_0}| + \\cT{2R_b}"],
        ["Substitute", "\\cT{B} = (74 - 63.3) + 2 \\times 2.4 = \\cT{15.5}\\ \\text{kHz}"],
        ["Edges", "\\text{low: } \\cT{f_1 - R_b} = 63.3 - 2.4 = \\cT{60.9}\\ \\text{kHz}", "\\text{high: } \\cT{f_0 + R_b} = 74 + 2.4 = \\cT{76.4}\\ \\text{kHz}"],
        ["Highest", "\\cT{74 + R_b} = 80 \\;\\; \\Rightarrow \\;\\; \\cT{R_b} = \\cT{6}\\ \\text{kb/s}"],
        ["ans", T("15.5 kHz, from 60.9 to 76.4 kHz. At most 6 kb/s")],
      ], plot({ h: 280, x: [50, 96], y: [0, 1.5], xaxis: "bottom", yaxisLine: false, xticks: [[63.3, "63.3"], [74, "74"], [85, "85"]], yticks: [], grid: false, xlabel: "kHz", pad: { l: 14, r: 60, t: 34, b: 42 },
        curves: (() => { const z = noise(31, 1.6); return [{ f: (f) => (f < 80 ? 0 : 0.55 + 0.13 * z(f)), x: [80, 96], cls: "s0 pl-thin", fill: "fd", n: 500 }]; })(), stems: [{ x: [63.3, 74], y: [1, 1], cls: "1", arrow: true }], labels: [[88, 0.92, "inverters", "b"], [63.3, 1.03, "1", "b", "c1"], [74, 1.03, "0", "b", "c1"]] }), { gap: 12 }),

      { kind: "concept", part: P2, title: "Strengths and limits of ASK, FSK and PSK",
        blocks: [TB(["", "ASK", "FSK", "PSK"], [
          ["Strength", "The transmitter is only a switch. A 0 needs no battery power.", "A changing level does little harm, because the amplitude carries no data.", "It needs the least power for the same number of errors."],
          ["Limit", "Noise and a changing level look like data.", "It needs more bandwidth than ASK and PSK.", "The receiver needs the phase of the carrier."],
          ["Receiver", "An envelope detector", "Two filters and a comparison", "A copy of the carrier"],
          ["Use", "Remote controls, car keys, optical fibre", "Meter radios, Bluetooth, old telephone modems", "Satellites, meters on the power line, Wi-Fi"],
        ], { full: true, widths: [110, 330, 340, 340] }),
        T("Choose <b class='c2'>ASK</b> when the distance is short and the price matters most. Choose <b class='c1'>FSK</b> when the level changes and the receiver must be simple. Choose <b class='c4'>PSK</b> when the signal is weak or the band is narrow.")] },

      (() => {
        const z = noise(41, 26), b = [1, 0, 1, 1, 0], o = { x: [0, 5], xticks: [], pad: { l: 10, r: 40, t: 14, b: 4 } };
        return practice(P2, "Practice: choose the keying for three systems", "Choose ASK, FSK or PSK for each system, and give two reasons. (a) A cheap button with a small battery opens the gate of a substation from 15 m away. (b) A sensor sits on a turning crane, so its level at the receiver goes up and down all the time. (c) A relay sends its trip signal over 180 km of line. The signal is weak, and the channel is only 4 kHz wide.", [
          ["", T("ASK. At 15 m, the signal is far above the noise. The transmitter is one switch, and a 0 needs no battery power.")],
          ["", T("FSK. The changing level does not change the frequency. Two filters are enough, so the receiver is simple.")],
          ["", T("PSK. It gives the fewest errors for a weak signal. Its band is only $2R_b$: 2 kb/s fit into 4 kHz.")],
        ], [
          mini(112, Object.assign({ y: [-1.2, 1.2], curves: [{ f: (t) => 0.95 * cos(TAU * 3 * t), x: [0, 5], cls: "sd pl-thin", n: 1500 }] }, o)),
          mini(112, Object.assign({ y: [-1.2, 1.2], curves: [{ f: (t) => (0.55 + 0.42 * sin(TAU * t / 1.7)) * cos(TAU * 6 * t), cls: "sd pl-thin", n: 1800 }] }, o)),
          mini(112, Object.assign({ y: [-1.2, 1.2], curves: [{ f: (t) => 0.2 * cos(TAU * 4 * t) + 0.12 * z(t), cls: "sd pl-thin", n: 1500 }] }, o)),
        ], { labelw: 0, letters: true, rowh: 106, gap: 8 });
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

      concept(P3, "A point for each symbol", [
        KEY("\\cH{A}\\cos(\\theta + \\cS{\\phi}) = \\cH{I}\\cos\\theta - \\cH{Q}\\sin\\theta, \\qquad \\theta = 2\\pi\\cT{f_c}t"),
        FL([
          ["Origin", rule("\\cos(a + b) = \\cos a\\cos b - \\sin a\\sin b"), "\\cH{I} = \\cH{A}\\cos\\cS{\\phi}, \\qquad \\cH{Q} = \\cH{A}\\sin\\cS{\\phi}"],
        ], { labelw: 80, frag: false, gap: 4 }),
        DEF([
          ["$I$", 2, "In-phase part: how much cosine", "The horizontal axis"],
          ["$Q$", 2, "Quadrature part: how much negative sine", "The vertical axis, 90° from the first"],
          ["$A$", 2, "Amplitude: the distance from the centre", "$A^2 = I^2 + Q^2$, as in a right triangle"],
          ["$\\phi$", 4, "Phase: the angle from the $I$ axis", "$\\tan\\phi = Q/I$"],
        ], { gap: 8 }),
      ], [
        constel(326, 314, { pts: [["p", 3, 2]], marks: { p: 2 }, vec: "p", L: 3.9, r: 10, pad: { l: 8, r: 38, t: 26, b: 8 } }),
        mini(140, { x: [0, 2], y: [-4.2, 4.2], curves: [{ f: (t) => 3 * cos(TAU * t), cls: "sd pl-dash pl-thin" }, { f: (t) => -2 * sin(TAU * t), cls: "sd pl-dash pl-thin" }, { f: (t) => sqrt(13) * cos(TAU * t + Math.atan2(2, 3)), cls: "s2" }] }),
        T("All points together: the <b>constellation</b>"),
      ]),

      { kind: "visual", part: P3, title: "The carrier of each point",
        blocks: [
          T("Left: the 16 points of a method called 16-QAM. Right: the carrier of the orange point during one symbol. The dashed wave has $I = 1$ and $Q = 0$. On the website, a click on a point shows its carrier."),
          W("iqPoint", { mode: "16qam", pick: "0010" }),
        ] },

      { kind: "concept", part: P3, title: "Four constellations",
        blocks: [
          G([["bpsk", "out"], ["qpsk", "out"], ["8psk", "out"], ["16qam", null]].map(([m, labels]) => constel(229, 200, { m, labels, r: 7, L: 5, axes: m === "bpsk", pad: { l: 28, r: 32, t: 24, b: 6 } })), { gap: 0, style: { marginLeft: "200px" } }),
          TB(["", "BPSK", "QPSK", "8-PSK", "16-QAM"], [
            ["States $M$", "2", "4", "8", "16"],
            ["Bits $n$", "1", "2", "3", "4"],
            ["What changes", "phase", "phase", "phase", "amplitude, phase"],
            ["$R_s$ for 12 Mb/s", "12 MBd", "6 MBd", "4 MBd", "3 MBd"],
          ], { full: true, widths: [200, 230, 230, 230, 230], center: [1, 2, 3, 4] }),
          T("QPSK is quadrature PSK. <b>QAM</b> is quadrature amplitude modulation: $I$ and $Q$ each take a few levels. 64-QAM has 8 × 8 points and 6 bits per symbol, and 256-QAM has 16 × 16 points and 8 bits."),
        ] },

      (() => {
        const s = [[1, 45], [1, 135], [1, 225], [1, 315]], q = Math.SQRT1_2, o = { x: [0, 4], vlines: grid(4) };
        return concept(P3, "QPSK is two BPSK signals", DEF([
          ["$I$", 2, "The first bit of each pair switches the cosine", "The bits 1 0 0 1 give a BPSK signal."],
          ["$Q$", 2, "The second bit switches the negative sine", "The bits 1 1 0 0 give a second BPSK signal with the same frequency."],
          ["+", 4, "The transmitter sends the sum", "11 has the phase 45°, 01 has 135°, 00 has 225° and 10 has 315°."],
        ], { rowh: 140, gap: 14 }), [
          mini(148, Object.assign({}, o, { y: [-1.2, 1.7], curves: [{ f: (t) => q * level([1, 0, 0, 1])(t) * cos(TAU * 2 * t), cls: "s2", n: 1600 }], labels: bitLabels([1, 0, 0, 1], 0.85) })),
          mini(148, Object.assign({}, o, { y: [-1.2, 1.7], curves: [{ f: (t) => -q * level([1, 1, 0, 0])(t) * sin(TAU * 2 * t), cls: "s2", n: 1600 }], labels: bitLabels([1, 1, 0, 0], 0.85) })),
          mini(148, Object.assign({}, o, { y: [-1.2, 1.9], curves: [{ f: symbols(s, 2), cls: "s4", n: 1600 }], labels: bitLabels(["11", "01", "00", "10"], 1.05) })),
        ], { bottom: [T("The receiver separates the two again, because the average of $\\cos\\theta\\sin\\theta$ is 0 (with $\\theta = 2\\pi f_ct$). So QPSK sends twice as many bits in the same bandwidth, with the same energy for each bit as BPSK.")] });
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
        ], { bottom: [T("The bit error rate is then about the share of wrong symbols divided by $n$.")] });
      })(),

      concept(P3, "Why 16-QAM is better than 16-PSK", [
        T("Both have the average $A^2 = 1$, so the same power. A larger distance $d$ between neighbours allows more noise."),
        FL([
          ["16-PSK", T("$A = 1$, with 360°/16 = 22.5° between two:"), "\\cH{d} = 2\\sin(22.5^\\circ/2) = \\cH{0.390}"],
          ["16-QAM", T("With the levels ±1 and ±3, $A^2$ is 2, 10 or 18 for 4, 8 and 4 points: average 10. Divide all levels by $\\surd10$:"), "\\cH{d} = 2/\\sqrt{10} = \\cH{0.632}"],
          ["ans", T("$20\\log_{10}(0.632/0.390) = 4.2$ dB more noise is allowed with 16-QAM.")],
        ], { labelw: 100, gap: 12, frag: false }),
        T("The limit of QAM: the amplitude changes, so the amplifier must be linear. PSK has a constant amplitude."),
      ], [
        constel(FW, 252, { m: "16psk", marks: { "0000": 2, "0001": 2 }, spans: [["0000", "0001", ""]], L: 4.4, axes: false, r: 7, pad: { l: 91, r: 91, t: 16, b: 0 } }),
        constel(FW, 252, { m: "16qam", marks: { "1111": 2, "1011": 2 }, spans: [["1111", "1011", ""]], L: 4.4, axes: false, r: 7, pad: { l: 91, r: 91, t: 16, b: 0 } }),
      ]),

      example(P3, "Example: bits, symbols and time", "In a <b>16-QAM</b> link, each symbol lasts <b class='c1'>0.5 µs</b>.", "$R_b$, and $M$ for 12 Mb/s with the same $T_s$", [
        ["Variables", T("$M = 16 = 2^4$, so $n = 4$. $T_s = 0.5$ µs")],
        ["Equation", "\\cT{R_s} = \\dfrac{1}{\\cT{T_s}}, \\quad \\cT{R_b} = n\\,\\cT{R_s}, \\quad \\cH{M} = 2^{\\,n}"],
        ["Substitute", "\\cT{R_s} = \\dfrac{1}{0.5 \\times 10^{-6}} = \\cT{2 \\times 10^6}\\ \\text{Bd} = \\cT{2}\\ \\text{MBd}", "\\cT{R_b} = 4 \\times \\cT{2} = \\cT{8}\\ \\text{Mb/s}"],
        ["12 Mb/s", "n = \\dfrac{\\cT{R_b}}{\\cT{R_s}} = \\dfrac{12}{2} = 6, \\qquad \\cH{M} = 2^6 = \\cH{64}"],
        ["ans", T("8 Mb/s. For 12 Mb/s: 64-QAM, in the same bandwidth")],
      ], [constel(FW, 206, { m: "16qam", axes: false, L: 4, r: 7, pad: { l: 120, r: 120, t: 16, b: 0 } }), constel(FW, 206, { m: "64qam", axes: false, L: 4, r: 6, pad: { l: 120, r: 120, t: 16, b: 0 } })], { gap: 14, show: [[1, 4]] }),

      example(P3, "Example: the power of a 16-QAM transmitter", "$I$ and $Q$ take the levels <b class='c2'>−3, −1, 1 and 3 V</b>. The load has <b>50 Ω</b>.", "$A$ and $\\phi$ of (3, 1), and the power", [
        ["Amplitude", "\\cH{A} = \\sqrt{\\cH{I}^2 + \\cH{Q}^2} = \\sqrt{3^2 + 1^2} = \\cH{3.16}\\ \\text{V}"],
        ["Phase", "\\tan\\cS{\\phi} = \\cH{Q}/\\cH{I} = 1/3 \\;\\; \\Rightarrow \\;\\; \\cS{\\phi} = \\cS{18.4^\\circ}"],
        ["Average", "\\overline{A^2} = \\dfrac{4 \\times 2 + 8 \\times 10 + 4 \\times 18}{16} = \\cH{10}\\ \\text{V}^2"],
        ["Power", rule("\\text{power of a cosine} = A^2/(2R)"), "\\cH{S} = 10/(2 \\times 50) = \\cH{0.10}\\ \\text{W}", "\\cH{S_{\\max}} = 18/(2 \\times 50) = \\cH{0.18}\\ \\text{W}"],
        ["ans", T("3.16 V, 18.4° and 0.10 W. The corners have $10\\log_{10}1.8 = 2.6$ dB more.")],
      ], [constel(FW, 330, { m: "16qam", vec: "1011", marks: { "1011": 2 }, L: 4.2, r: 9, at: [2, 1.12, "b"], ends: ["3", "1"], pad: { l: 50, r: 76, t: 22, b: 0 } }), T("$A^2$: 2 V² (4 inner points), 10 V² (8 points) and 18 V² (4 corners)")], { gap: 8 }),

      practice(P3, "Practice: an old fax machine", "A fax machine sends 2400 symbols per second through a telephone line. It needs a bit rate of 9600 bit/s. How many bits must each symbol carry, and how many points does the constellation have? How long does one symbol last? A newer machine sends 14 400 bit/s with the same symbol rate. How many points does it need, and why must its telephone line be better?", [
        ["Variables", T("$R_s = 2400$ Bd, $R_b = 9600$ or 14 400 bit/s")],
        ["Equation", "n = \\dfrac{\\cT{R_b}}{\\cT{R_s}}, \\qquad \\cH{M} = 2^{\\,n}, \\qquad \\cT{T_s} = \\dfrac{1}{\\cT{R_s}}"],
        ["Old", "n = \\dfrac{9600}{2400} = 4, \\quad \\cH{M} = \\cH{16}, \\quad \\cT{T_s} = \\cT{417}\\ \\text{µs}"],
        ["New", "n = \\dfrac{14\\,400}{2400} = 6, \\quad \\cH{M} = 2^6 = \\cH{64}"],
        ["ans", T("16 and 64 points. 64 points are closer together: less noise is allowed.")],
      ], [W("chain", { w: FW, h: 112, blocks: [["Fax machine", "", ""], ["Telephone line", "", ""]] })], { gap: 7 }),

      (() => {
        const s = [[1, 270], [1, 0], [1, 180], [1, 90]];
        return practice(P3, "Practice: read a QPSK signal", "A sensor sends QPSK with the phase 0° for the bits 00, 90° for 01, 180° for 11 and 270° for 10. The figure shows four symbols, each with one cycle of the carrier. Which eight bits were sent, and how high is the bit rate? The pulses are rectangular. How wide is the band, and how wide is it with BPSK at the same bit rate?", [
          ["Read", T("At the start: 0 and rising (270°), top (0°), bottom (180°), 0 and falling (90°)")],
          ["Bits", "10 \\;\\; 00 \\;\\; 11 \\;\\; 01"],
          ["Bit rate", "\\cT{R_s} = 1/\\cT{T_s} = \\cT{2}\\ \\text{kBd}, \\;\\; \\cT{R_b} = 2\\cT{R_s} = \\cT{4}\\ \\text{kb/s}"],
          ["Band", "\\cT{B} = \\cT{2R_s} = \\cT{4}\\ \\text{kHz}", "\\text{BPSK: } \\cT{R_s} = \\cT{R_b}, \\; \\cT{B} = 2 \\times 4 = \\cT{8}\\ \\text{kHz}"],
          ["ans", T("10 00 11 01, 4 kb/s, 4 and 8 kHz")],
        ], plot({ h: 270, x: [0, 2.1], y: [-1.25, 1.5], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], xlabel: "ms", ylabel: "signal", pad: { l: 24, r: 56, t: 34, b: 42 }, curves: [{ f: (t) => symbols(s, 1)(t / 0.5), x: [0, 1.999], cls: "s0", n: 1800 }] }), { gap: 9 });
      })(),

      practice(P3, "Practice: one amplifier, two methods", "The amplifier of a microwave link gives at most 2 W at any moment. It is used for 16-QAM, with the levels −3, −1, 1 and 3 times a constant on each axis. What is the largest average power? What is it with QPSK, and by how many decibels is this signal stronger? Why might the engineer still choose 16-QAM?", [
        ["Points", T("$A^2$ is 2, 10 or 18, for 4, 8 and 4 points. The largest value, 18, is 2 W.")],
        ["Average", "(4 \\times 2 + 8 \\times 10 + 4 \\times 18)/16 = \\cH{10}"],
        ["16-QAM", "\\cH{S} = \\dfrac{10}{18} \\times 2\\ \\text{W} = \\cH{1.11}\\ \\text{W}"],
        ["QPSK", "\\text{constant amplitude: } \\cH{S} = \\cH{2}\\ \\text{W}", "10\\log_{10}(2/1.11) = \\cR{2.6}\\ \\text{dB}"],
        ["ans", T("1.11 W and 2 W: 2.6 dB. 16-QAM sends two times as many bits.")],
      ], W("chain", { w: FW, h: 112, blocks: [["Modulator", "", ""], ["Amplifier", "at most 2 W", ""]] }), { gap: 4 }),

      /* ---------------- 4. Pulses and bandwidth ---------------- */
      divider(P4, { x: [-1.2, 1.2], y: [0, 1.2], yaxis: "zero", curves: [{ f: (f) => rcSpec(f, 0.35), cls: "s1", fill: "f1", n: 900 }, { f: (f) => rcSpec(f, 1), cls: "s2", n: 900 }] }),

      (() => {
        // a rectangular pulse after an ideal low-pass filter that ends at Rs/2
        const cut = (t) => { let s = 0; for (let k = 0; k < 40; k++) s += sinc(t - 0.5 + (k + 0.5) / 40) / 40; return s; };
        const tx = { x: [-3.4, 3.4], y: [-0.35, 1.25], yaxis: "zero", vlines: [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((v) => [v, "sd pl-dash pl-thin"]) }, fx = { x: [-3.4, 3.4], y: [-0.35, 1.25], yaxis: "zero" };
        return concept(P4, "Rectangular pulses disturb the neighbours", DEF([
          ["1", 0, "A rectangular pulse", "Its spectrum is a sinc with side lobes. The first one, $\\sinc(1.43) = -0.22$, lies in the band of a neighbour."],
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
          ["Bits", T("The fastest pattern, 1 0 1 0, is a sine with one cycle in two symbols. Its frequency $R_s/2$ is the smallest bandwidth.")],
          ["Carrier", T("Now both sides count: $2 \\times R_s/2 = R_s$.")],
          ["Filter", T("A real filter cannot end suddenly. Its slope has the shape of a raised cosine. It makes the band wider by the <b>roll-off factor</b> $\\alpha$, from 0 to 1.")],
        ], { labelw: 88, gap: 14, frag: false }),
        KEY("\\cT{B} = (1 + \\cT{\\alpha})\\,\\cT{R_s}", { tone: "ans" }),
        DEF([
          ["$\\alpha$", 1, "Roll-off factor", "Satellite television uses 0.2, 0.25 or 0.35. A small $\\alpha$ saves bandwidth, but it needs a better filter."],
        ], { gap: 10 }),
      ], [
        plot({ h: 400, x: [-1.15, 1.15], y: [0, 1.35], xaxis: "bottom", yaxisLine: false, xticks: [[-1, "$f_c{-}R_s$"], [0, "$f_c$"], [1, "$f_c{+}R_s$"]], yticks: [], grid: false, xlabel: "$f$", pad: { l: 40, r: 50, t: 40, b: 42 },
          curves: [{ f: (f) => rcSpec(f, 1), cls: "s2", n: 900 }, { f: (f) => rcSpec(f, 0.35), cls: "s1", n: 900 }, { f: (f) => (abs(f) < 0.5 ? 1 : 0), cls: "sd pl-dash", n: 2400 }], spans: [[-0.5, 0.5, 0.5, 1, "$R_s$"]], dots: [[-0.5, 0.5, "f1 s1"], [0.5, 0.5, "f1 s1"]],
          labels: [[0.53, 1.0, "$\\alpha = 0$", "l", "dim"], [0.66, 0.4, "$\\alpha = 1$", "bl", "c2"], [0.42, 0.14, "0.35", "r", "c1"]] }),
        T("Each slope passes half of the height at $f_c \\pm R_s/2$. So the width there is $R_s$, for every $\\alpha$."),
      ]),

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

      { kind: "visual", part: P4, title: "No pulse disturbs the others",
        blocks: [
          T("Bottom: eight pulses in grey, and their sum in orange. At each green dot, all other pulses are 0, so the receiver reads the right value. On the website, a slider changes $\\alpha$."),
          W("raisedCos", { a: 0.35 }),
        ] },

      { kind: "concept", part: P4, title: "Spectral efficiency",
        blocks: [
          T("The <b>spectral efficiency</b> $\\eta$ says how many bits per second fit into one hertz. Its unit is bit/s/Hz."),
          KEY("\\cR{\\eta} = \\dfrac{\\cT{R_b}}{\\cT{B}} = \\dfrac{n\\,\\cT{R_s}}{(1 + \\cT{\\alpha})\\,\\cT{R_s}} = \\dfrac{n}{1 + \\cT{\\alpha}}"),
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
        ["Equation", "\\cT{B} = (1 + \\cT{\\alpha})\\cT{R_s}\\text{, so } \\cT{R_s} = \\dfrac{\\cT{B}}{1 + \\cT{\\alpha}}, \\;\\; n = \\dfrac{\\cT{R_b}}{\\cT{R_s}}"],
        ["Substitute", "\\cT{R_s} = \\dfrac{28}{1.2} = \\cT{23.3}\\ \\text{MBd}, \\quad n \\ge \\dfrac{100}{23.3} = 4.3"],
        ["Calculate", T("$n$ is a whole number: $n = 5$."), "\\cH{M} = 2^5 = \\cH{32}, \\quad 5 \\times 23.3 = \\cT{117}\\ \\text{Mb/s}"],
        ["ans", T("32-QAM. 16-QAM gives only $4 \\times 23.3 = 93$ Mb/s.")],
      ], plot({ h: 300, x: [-20, 20], y: [0, 1.5], xaxis: "bottom", yaxisLine: false, xticks: [[-14, "−14"], [0, "$f_c$"], [14, "14"]], yticks: [], grid: false, xlabel: "MHz", pad: { l: 14, r: 76, t: 34, b: 42 },
        curves: [{ f: (f) => rcSpec(f / (28 / 1.2), 0.2), cls: "s1", fill: "f1", n: 1200 }], spans: [[-14, 14, 1.18, 1, "28 MHz"]] }), { gap: 11 }),

      practice(P4, "Practice: programmes on a satellite", "One channel of a television satellite is 36 MHz wide, and its pulses have a roll-off factor of 0.2. Three of four bits are data, and the others are check bits that correct errors. One programme in high definition needs 8 Mb/s of data. How many programmes fit into the channel with QPSK, and how many with 8-PSK? Why do small dishes receive the QPSK channel better?", [
        ["Symbols", "\\cT{R_s} = \\dfrac{\\cT{B}}{1 + \\cT{\\alpha}} = \\dfrac{36}{1.2} = \\cT{30}\\ \\text{MBd}"],
        ["QPSK", "\\text{data: } 0.75 \\times 2 \\times 30 = \\cT{45}\\ \\text{Mb/s}", "45 \\div 8 = 5.6 \\;\\; \\Rightarrow \\;\\; \\cR{5}\\ \\text{programmes}"],
        ["8-PSK", "\\text{data: } 0.75 \\times 3 \\times 30 = \\cT{67.5}\\ \\text{Mb/s}", "67.5 \\div 8 = 8.4 \\;\\; \\Rightarrow \\;\\; \\cR{8}\\ \\text{programmes}"],
        ["ans", T("5 and 8. The points of QPSK are farther apart, so a weak signal is enough.")],
      ], W("chain", { w: FW, h: 112, blocks: [["Satellite", "36 MHz", ""], ["Dish and TV", "", ""]] }), { gap: 9 }),

      practice(P4, "Practice: the spectrum of an unknown link", "An engineer finds a microwave link on a roof, but no papers. The figure shows its spectrum, which has raised-cosine pulses. A test receiver shows 64 different points. Find the symbol rate, the roll-off factor and the bit rate. How much faster is the link with 256 points in the same band?", [
        ["Symbols", T("$R_s$ is the width at half of the height:"), "\\cT{R_s} = 7428 - 7412 = \\cT{16}\\ \\text{MBd}"],
        ["Roll-off", "\\cT{B} = 7430 - 7410 = \\cT{20}\\ \\text{MHz}", "\\cT{B} = (1 + \\cT{\\alpha})\\cT{R_s}\\text{: } \\; \\cT{\\alpha} = 20/16 - 1 = \\cT{0.25}"],
        ["Bit rate", "64 = 2^6\\text{: } \\cT{R_b} = 6 \\times 16 = \\cT{96}\\ \\text{Mb/s}"],
        ["256-QAM", "256 = 2^8\\text{: } \\cT{R_b} = 8 \\times 16 = \\cT{128}\\ \\text{Mb/s}"],
        ["ans", T("16 MBd, 0.25, 96 Mb/s, and 32 Mb/s more")],
      ], [plot({ h: 290, x: [7406, 7434], y: [0, 1.35], xaxis: "bottom", xticks: range(7408, 7432, 2).map((v) => [v, v % 10 === 0 ? String(v) : ""]), yticks: [[0.5, "½"], [1, "1"]], xlabel: "MHz", ylabel: "height", pad: { l: 40, r: 76, t: 34, b: 42 }, curves: [{ f: (f) => rcSpec((f - 7420) / 16, 0.25), cls: "s0", fill: "fd", n: 1500 }] }), T("There is one grid line every 2 MHz.")], { gap: 7 }),

      selfStudy(concept(P4, "FSK with many tones", [
        FL([
          ["Distance", T("When two tones differ by one cycle in each symbol, the average of their product is 0, and filters can separate them: $1/T_s = R_s$. (A coherent receiver needs only $R_s/2$.)")],
          ["Band", "M \\text{ tones, each } R_s \\text{ wide: } \\; \\cT{B} = \\cH{M}\\,\\cT{R_s}"],
          ["Efficiency", "\\cR{\\eta} = \\dfrac{\\cT{R_b}}{\\cT{B}} = \\dfrac{n\\,\\cT{R_s}}{\\cH{M}\\,\\cT{R_s}} = \\dfrac{n}{\\cH{M}}"],
        ], { labelw: 116, gap: 8, frag: false }),
        TB(["$M$", "2", "4", "8", "16"], [["$n/M$", "1/2 = 0.5", "2/4 = 0.5", "3/8 = 0.375", "4/16 = 0.25"]], { full: true, center: [1, 2, 3, 4] }),
        T("More tones cost bandwidth, but a weaker signal is enough. This suits a sensor with few bits and a long distance."),
      ], [
        mini(240, { x: [0, 9.4], y: [0, 1.4], xaxis: "bottom", xlabel: "$f$", pad: { l: 10, r: 40, t: 30, b: 30 }, xticks: [], curves: range(1, 8, 1).map((c) => ({ f: (f) => Math.max(0, sinc(f - c)), x: [c - 1, c + 1], cls: "s1", fill: c === 3 ? "f2" : "f1", n: 300 })), spans: [[5, 6, 1.12, 1, "$R_s$"]], labels: [[0.2, 1.45, "8 tones, one is on", "bl"]] }),
        mini(200, { x: [0, 3], y: [-1.2, 1.9], vlines: grid(3), curves: [{ f: (t) => cos(TAU * [3, 6, 1][Math.min(2, floor(t))] * t), cls: "s1", n: 1800 }], labels: bitLabels(["010", "101", "000"], 1.05) }),
      ])),

      /* ---------------- 5. Detection and bit errors ---------------- */
      divider(P5, constel(380, 380, { m: "qpsk", noise: { eb: 6, N: 500, rad: 3 }, L: 5.4, axes: false })),

      (() => {
        // a BPSK signal with noise, its product with the carrier, and the running average over each bit
        const b = [1, 0, 1, 1, 0], S = 60, N = b.length * S, z = noise(57, 9), r = [], q = [], a = [];
        for (let i = 0, s = 0; i < N; i++) { const t = (i + 0.5) / S, c = cos(TAU * 2 * t), v = level(b)(t) * c + 0.45 * z(t); if (i % S === 0) s = 0; s += v * c / (S / 2); r.push(v); q.push(v * c); a.push(s); }
        const at = (l) => (t) => l[Math.max(0, Math.min(N - 1, floor(t * S)))], o = { x: [0, 5], vlines: grid(5), pad: { l: 10, r: 40, t: 18, b: 4 } };
        return concept(P5, "How a receiver reads BPSK", [
          FL([
            ["Multiply", T("The receiver multiplies the signal by a copy of the carrier, $\\cos\\theta$ with $\\theta = 2\\pi f_ct$:"), rule("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"), "\\pm\\cH{A}\\cos\\theta \\cdot \\cos\\theta = \\pm\\tfrac{1}{2}\\cH{A} \\pm \\tfrac{1}{2}\\cH{A}\\cos 2\\theta"],
            ["Average", T("Over one bit, the average of the part with $2\\theta$ is 0, and most of the noise cancels.")],
            ["Decide", T("Positive is a 1, and negative is a 0.")],
          ], { labelw: 98, gap: 10, frag: false }),
          DEF([
            ["$\\phi$", 4, "Coherent detection", "The copy must have the phase of the carrier. A phase-locked loop (PLL) follows it."],
            ["$Q$", 2, "QPSK and QAM", "A second multiplier with $-\\sin\\theta$ gives $Q$."],
          ], { gap: 8, style: { marginTop: "8px" } }),
        ], [
          mini(166, Object.assign({}, o, { y: [-2, 3.1], curves: [{ f: at(r), cls: "sd pl-thin", n: N }], labels: bitLabels(b, 1.9).concat([]) })),
          mini(166, Object.assign({}, o, { y: [-2, 2.8], curves: [{ f: at(q), cls: "s2 pl-thin", n: N }], labels: [[0.08, 2.95, "product", "tl", "c2"]] })),
          mini(166, Object.assign({}, o, { y: [-1.5, 2.3], curves: [{ f: at(a), cls: "s3", n: N * 2 }], dots: b.map((_, k) => [k + 0.985, a[(k + 1) * S - 1], "f3 s3"]), labels: [[0.08, 2.45, "average up to now", "tl", "c3"]] })),
        ]);
      })(),

      two("visual", P5, "Noise moves the points", DEF([
        ["1", 0, "The sent points (grey)", "The transmitter sends one of 16 points in each symbol time."],
        ["2", 1, "The received symbols (blue)", "Noise moves each symbol a little, in a random direction. The figure shows 1000 symbols."],
        ["3", 0, "The borders (dashed)", "The receiver chooses the nearest point. So a border lies halfway between two points."],
        ["4", 2, "Wrong symbols (orange)", "Here the noise was larger than half the distance. On the website, a slider changes $E_b/N_0$."],
      ], { rowh: 120, gap: 12 }), W("constNoise", { mode: "16qam", eb: 9, h: 372 })),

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

      { kind: "concept", part: P5, title: "More bits per symbol need more energy per bit",
        blocks: [
          TB(["Method", "Bits $n$", "bit/s/Hz, $\\alpha = 0.25$", "$E_b/N_0$ for $p = 10^{-5}$", "$E_b/N_0$ for $p = 10^{-6}$", "SNR for $p = 10^{-6}$"], [
            ["BPSK", "1", "0.8", "9.6 dB", "10.5 dB", "10.5 dB"],
            ["QPSK", "2", "1.6", "9.6 dB", "10.5 dB", "13.5 dB"],
            ["8-PSK", "3", "2.4", "13.0 dB", "13.9 dB", "18.7 dB"],
            ["16-QAM", "4", "3.2", "13.4 dB", "14.4 dB", "20.4 dB"],
            ["64-QAM", "6", "4.8", "17.8 dB", "18.8 dB", "26.6 dB"],
            ["256-QAM", "8", "6.4", "22.5 dB", "23.5 dB", "32.5 dB"],
          ], { full: true, widths: [150, 100, 190, 230, 230, 220], center: [1, 2, 3, 4, 5] }),
          T("The energies are read from the calculated curves, for coherent detection and the Gray code. More points stand closer together, so each bit needs more energy."),
          M("\\text{SNR column: } \\dfrac{\\cH{S}}{\\cH{N}} = \\dfrac{\\cH{E_b}}{\\cH{N_0}} \\cdot \\dfrac{\\cT{R_b}}{\\cT{B}}. \\text{ With } \\cT{B} = \\cT{R_s}, \\; \\cT{R_b}/\\cT{B} = n\\text{:} \\quad \\cR{\\SNR_{\\text{dB}}} = \\cH{E_b/N_0} + 10\\log_{10}n", { style: { paddingLeft: "0" } }),
        ] },

      example(P5, "Example: the smallest power for a 16-QAM link", "A receiver with <b>NF = 5 dB</b> must read 16-QAM with <b class='c1'>10 Mb/s</b> and $p = 10^{-6}$.", "the smallest $S$, also for QPSK", [
        ["Variables", T("$E_b/N_0 = 14.4$ dB for 16-QAM, 10.5 dB for QPSK")],
        ["Equation", rule("E_b/N_0 = S - N_0 - 10\\log_{10}R_b"), "\\cH{S} = \\cH{E_b/N_0} + (-174 + \\text{NF}) + 10\\log_{10}\\cT{R_b}"],
        ["16-QAM", "\\cH{S} = 14.4 - 169 + 70 = \\cH{-84.6}\\ \\text{dBm}"],
        ["QPSK", "\\cH{S} = 10.5 - 169 + 70 = \\cH{-88.5}\\ \\text{dBm}"],
        ["ans", T("−84.6 and −88.5 dBm. QPSK works with 3.9 dB less, but it needs two times the bandwidth.")],
      ], plot({ h: 330, x: [0, 2], y: [-122, -74], xaxis: "bottom", xticks: [[0.5, "16-QAM"], [1.5, "QPSK"]], yticks: [], grid: false, ylabel: "dBm", pad: { l: 24, r: 50, t: 40, b: 42 },
        curves: [block(-122, -99, 0.1, 0.9, "d"), block(-122, -99, 1.1, 1.9, "d"), flat(-84.6, 0.1, 0.9, "s2"), flat(-88.5, 1.1, 1.9, "s2")], rises: [[0.5, -99, -84.6, 3, "14.4"], [1.5, -99, -88.5, 3, "10.5"]],
        labels: [[0.12, -83.8, "−84.6", "bl", "c2"], [1.12, -87.7, "−88.5", "bl", "c2"], [1, -110, "−169 + 70 = −99", "c"]] }), { gap: 14, show: [[0, 4]] }),

      (() => {
        const pb = (p) => (x) => 1 - Math.pow(1 - p, Math.pow(10, x));
        return concept(P5, "Errors in a block of bits", [
          T("A receiver checks its bits in blocks of $L$ bits. One wrong bit is enough, and the whole block must be sent again."),
          FL([
            ["One bit", T("It is right with the probability"), "1 - \\cH{p}"],
            ["All $L$ bits", T("The errors are independent, so multiply:"), "(1 - \\cH{p})(1 - \\cH{p}) \\cdots = (1 - \\cH{p})^L"],
            ["Block", T("In all other cases, at least one bit is wrong:")],
          ], { labelw: 116, gap: 12, frag: false }),
          KEY("\\cR{p_{\\text{block}}} = 1 - (1 - \\cH{p})^L \\;\\approx\\; L\\,\\cH{p} \\quad (\\text{if } L\\,\\cH{p} \\text{ is small})", { tone: "ans" }),
          T("Example: $L = 100$ and $p = 0.001$ give $1 - 0.999^{100} = 0.095$. The short form gives 0.1."),
        ], [
          plot({ h: 370, x: [1, 7], y: [0, 1.12], xaxis: "bottom", xticks: [[2, "$10^2$"], [4, "$10^4$"], [6, "$10^6$"]], yticks: [0, 0.5, 1], xlabel: "$L$", ylabel: "share of wrong blocks", pad: { l: 50, r: 50, t: 34, b: 42 }, curves: [{ f: pb(1e-3), cls: "s2" }, { f: pb(1e-5), cls: "s1" }], labels: [[2.62, 0.62, "$p = 10^{-3}$", "r", "c2"], [4.72, 0.62, "$p = 10^{-5}$", "r", "c1"]] }),
          T("A long block needs a much smaller $p$."),
        ]);
      })(),

      example(P5, "Example: messages of 1000 bits", "A control centre sends messages of <b>1000 bits</b> over a link with $p =$ <b class='c2'>$10^{-5}$</b>.", "the wrong share, and $p$ for only 0.1%", [
        ["Variables", T("$L = 1000$, $p = 10^{-5}$")],
        ["Equation", "\\cR{p_{\\text{block}}} = 1 - (1 - \\cH{p})^L"],
        ["Calculate", "1 - 0.99999^{1000} = 1 - 0.99005 = \\cR{0.00995}"],
        ["0.1%", T("99.9% are right: $(1 - p)^{1000} = 0.999$"), "\\cH{p} = 1 - 0.999^{1/1000} = \\cH{1.0 \\times 10^{-6}}"],
        ["ans", T("1% wrong. For 0.1%, the bit error rate must be 10 times smaller.")],
      ], plot({ h: 310, x: [0, 2], y: [0, 1.32], xaxis: "bottom", xticks: [[0.5, "$10^{-5}$"], [1.5, "$10^{-6}$"]], yticks: [[1, "1%"]], grid: false, ylabel: "wrong messages", pad: { l: 58, r: 50, t: 34, b: 42 }, xlabel: "$p$", curves: [block(0, 0.995, 0.2, 0.8, 2), block(0, 0.1, 1.2, 1.8, 3)], labels: [[1.5, 0.13, "0.1%", "b", "c3"]] }), { gap: 16, show: [[0, 5]] }),

      practice(P5, "Practice: the test of a new link", "Before a new link to a substation is used, a tester sends bits at 2 Mb/s for 5 minutes and counts 120 wrong bits. Later, the link will carry frames of 1500 bytes one after the other. Find the bit error rate. Which share of the frames will contain an error? After how many seconds, on average, does the next wrong frame come?", [
        ["Bits", "2 \\times 10^6 \\times 5 \\times 60 = 6 \\times 10^8"],
        ["Error rate", "\\cH{p} = \\dfrac{\\text{wrong bits}}{\\text{all bits}} = \\dfrac{120}{6 \\times 10^8} = \\cH{2 \\times 10^{-7}}"],
        ["Frame", "L = 1500 \\times 8 = 12\\,000", "1 - (1 - \\cH{p})^L \\approx L\\,\\cH{p} = \\cR{0.0024}"],
        ["Time", "\\text{frames: } \\dfrac{2 \\times 10^6}{12\\,000} = 167\\ \\text{per second}", "167 \\times 0.0024 = 0.4\\ \\text{wrong ones per second}"],
        ["ans", T("$2 \\times 10^{-7}$, 0.24%, every 2.5 s")],
      ], W("chain", { w: FW, h: 112, blocks: [["Tester", "2 Mb/s", ""], ["Link", "", ""], ["Counter", "120 wrong", ""]] }), { gap: 6 }),

      practice(P5, "Practice: the readings of a smart meter", "A smart meter sends messages of 2000 bits by QPSK at 100 kb/s. The company wants 98% of the messages to arrive without an error. Which bit error rate is allowed? Read the $E_b/N_0$ that QPSK needs from the figure. The receiver has a noise figure of 8 dB. Which power must arrive at its input?", [
        ["Error rate", "(1 - \\cH{p})^{2000} = 0.98", "\\cH{p} = 1 - 0.98^{1/2000} = \\cH{1.0 \\times 10^{-5}}"],
        ["Read", T("The curve of QPSK at $10^{-5}$: $E_b/N_0 = 9.6$ dB")],
        ["Equation", "\\cH{S} = \\cH{E_b/N_0} + (-174 + \\text{NF}) + 10\\log_{10}\\cT{R_b}"],
        ["Calculate", "\\cH{S} = 9.6 - 166 + 50 = \\cH{-106.4}\\ \\text{dBm}"],
        ["ans", T("$p = 10^{-5}$, 9.6 dB, −106.4 dBm")],
      ], W("berCurves", { w: FW, h: 350, set: "mary", plain: true }), { gap: 12 }),

      practice(P5, "Practice: a trip command that is sent again", "A relay sends a trip command of 8 bits over a power line with strong noise: 2% of the bits are wrong. The other relay opens its circuit breaker only when all 8 bits are right. How often does one command fail? The relay sends the command three times in a row. How often do all three fail? How many times must it be sent, so that fewer than 1 in 10 000 trips are missed?", [
        ["One", "1 - (1 - \\cH{p})^L = 1 - 0.98^8 = \\cR{0.149}"],
        ["Three", T("All three must fail, so multiply:"), "0.149^3 = \\cR{0.0033}"],
        ["Four", "0.149^4 = 0.0005, \\;\\text{more than 0.0001}"],
        ["Five", "0.149^5 = \\cR{0.00007}, \\;\\text{less than 0.0001}"],
        ["ans", T("15%, then 0.33%. Five times are needed.")],
      ], W("site", { kind: "line", w: FW, h: 180 }), { gap: 12 }),

      concept(P5, "The Shannon limit for one bit", [
        FL([
          ["Capacity", rule("C = B\\log_2(1 + S/N)"), T("$C$: highest bit rate. $S = E_bC$, $N = N_0B$:"), "2^{\\,\\cT{C/B}} = 1 + \\dfrac{\\cH{E_b}}{\\cH{N_0}} \\cdot \\dfrac{\\cT{C}}{\\cT{B}} \\;\\; \\Rightarrow \\;\\; \\dfrac{\\cH{E_b}}{\\cH{N_0}} = \\dfrac{2^{\\,\\cT{C/B}} - 1}{\\cT{C/B}}"],
          ["Band", T("A wider band makes both sides smaller:")],
        ], { labelw: 100, gap: 8, frag: false }),
        TB(["$C/B$", "4", "1", "0.1", "0.001"], [["$E_b/N_0$", "3.75", "1", "0.718", "0.693"], ["in dB", "5.7", "0", "−1.4", "<b>−1.6</b>"]], { full: true, center: [1, 2, 3, 4] }),
        DEF([
          ["−1.6", 3, "No link works below −1.6 dB", "BPSK needs 9.6 dB for $p = 10^{-5}$: 11.2 dB more. Codes that correct errors come within about 1 dB."],
        ], { style: { marginTop: "0" } }),
      ], [
        plot({ h: 400, x: [0, 6.2], y: [-3.4, 13], xaxis: "bottom", xticks: [0, 1, 2, 4, 6], yticks: [[-1.6, "−1.6"], 0, 5, 10], xlabel: "$C/B$", ylabel: "$E_b/N_0$ (dB)", pad: { l: 62, r: 76, t: 34, b: 42 },
          curves: [{ f: (x) => 10 * log10((Math.pow(2, x) - 1) / x), x: [0.001, 6.2], cls: "s3", fill: "fd", base: -3.4 }, flat(-1.6, 0, 6.2, "sd pl-dash pl-thin")], dots: [[1, 9.6, "f4 s4"]], labels: [[1.2, 9.9, "BPSK, no code", "l", "c4"], [3.4, 0.2, "impossible", "c"]] }),
        T("Below the green curve, no method can work without errors."),
      ]),

      practice(P5, "Practice: a better code for a space probe", "A space probe sends its pictures with BPSK, without a code. For $p = 10^{-5}$, it needs an $E_b/N_0$ of 9.6 dB for each bit. New software adds a code that corrects errors, and then 2.1 dB for each data bit is enough. The power and the dish stay the same. How many times faster can the probe send its data? How far is this code from the Shannon limit of −1.6 dB?", [
        ["Saved", "9.6 - 2.1 = \\cR{7.5}\\ \\text{dB}, \\qquad 10^{7.5/10} = \\cR{5.6}"],
        ["Equation", "\\cH{E_b} = \\dfrac{\\cH{S}}{\\cT{R_b}} \\;\\; \\Rightarrow \\;\\; \\cT{R_b} = \\dfrac{\\cH{S}}{\\cH{E_b}}"],
        ["Rate", T("$S$ is the same and $E_b$ is 5.6 times smaller, so $R_b$ is 5.6 times higher.")],
        ["Limit", "2.1 - (-1.6) = \\cR{3.7}\\ \\text{dB}"],
        ["ans", T("5.6 times faster, 3.7 dB above the limit")],
      ], W("chain", { w: FW, h: 112, blocks: [["Space probe", "", ""], ["Dish on earth", "", ""]] }), { gap: 12 }),

      (() => {
        const ph = [1, 1, 0, 1, 1, 0], o = { x: [0, 6], vlines: grid(6), y: [-1.3, 2.2] }, lab = ["start", "1", "0", "0", "1", "0"];
        return concept(P5, "Differential PSK needs no copy of the carrier", DEF([
          ["1", 4, "The bits are changes of the phase", "In differential PSK (DPSK), a 1 keeps the phase of the symbol before, and a 0 changes it by 180°. A start symbol is the reference."],
          ["2", 4, "The receiver compares two symbols", "It multiplies each symbol by the one before. The same phase gives a positive average: 1. The opposite phase gives a negative one: 0."],
          ["3", 3, "Every phase works", "Here the whole signal is upside down, for example because two wires are exchanged. The comparison still gives the right bits."],
        ], { rowh: 144, gap: 14 }), [
          mini(152, Object.assign({ curves: [{ f: psk(ph, 2), cls: "s4", n: 1800 }], labels: bitLabels(lab, 1.05) }, o)),
          mini(152, Object.assign({}, o, { y: [-1.3, 2.2], curves: [{ f: (t) => (t < 1 ? null : (bit(ph, t) === bit(ph, t - 1) ? 1 : -1) * cos(TAU * 2 * t) ** 2), x: [1, 6], cls: "s2", fill: "f2", n: 1800 }], labels: [[0.08, 2.3, "the products", "tl", "c2"]] })),
          mini(152, Object.assign({ curves: [{ f: (t) => -psk(ph, 2)(t), cls: "s4", n: 1800 }], labels: bitLabels(lab, 1.05, 1, "c3") }, o)),
        ], { bottom: [T("The symbol before is noisy too: for $p = 10^{-5}$, DPSK needs 10.3 dB, and BPSK only 9.6 dB.")] });
      })(),

      two("concept", P5, "Four receivers for two states", [
        TB(["Method", "What the receiver does", "$E_b/N_0$"], [
          ["BPSK, coherent", "multiplies by a copy of the carrier", "9.6 dB"],
          ["DPSK", "compares each symbol with the one before", "10.3 dB"],
          ["FSK, coherent", "multiplies by copies of both tones", "12.6 dB"],
          ["FSK, two filters", "compares the energy behind two filters", "13.4 dB"],
        ], { full: true, widths: [215, 320, 117], center: [2] }),
        T("$E_b/N_0$ is for $p = 10^{-5}$. The two signals of FSK are 90° apart, not opposite. The square of their distance is one half, so FSK needs 3 dB more."),
        T("Choose a coherent receiver for a weak signal. Choose DPSK or two filters for a simple receiver."),
      ], [
        W("berCurves", { w: FW, h: 420, set: "binary", plain: true }),
        T("Dashed: <b>noncoherent</b> receivers, which need no carrier phase"),
      ]),

      practice(P5, "Practice: a meter with exchanged wires", "A meter sends the bits 1 0 0 1 1 0 with DPSK: a 1 keeps the phase, and a 0 changes it by 180°. The start symbol has the phase 0°. Write the phases of all seven symbols. In one house, two wires are exchanged, so every phase changes by 180°. Show that the receiver still finds the right bits. What does a BPSK receiver read in both cases, if 0° is a 1?", [
        ["Phases", T("0° | 0°, 180°, 0°, 0°, 0°, 180°")],
        ["Exchanged", T("180° | 180°, 0°, 180°, 180°, 180°, 0°")],
        ["DPSK", T("same, change, change, same, same, change: 1 0 0 1 1 0 in both cases")],
        ["BPSK", T("1 0 1 1 1 0, and then 0 1 0 0 0 1")],
        ["ans", T("DPSK stays right. BPSK inverts every bit.")],
      ], [mini(150, { x: [0, 2], y: [-1.3, 2.1], vlines: grid(2), curves: [{ f: psk([1, 1], 3), cls: "s0", n: 1500 }], labels: [[1, 2.2, "a 1: the same phase", "t"]] }), mini(150, { x: [0, 2], y: [-1.3, 2.1], vlines: grid(2), curves: [{ f: psk([1, 0], 3), cls: "s0", n: 1500 }], labels: [[1, 2.2, "a 0: the opposite phase", "t"]] })], { gap: 9 }),

      /* ---------------- 6. Choosing a method ---------------- */
      divider(P6, (() => { const st = [[0, 0], [10.5, 1], [13.5, 2], [20.4, 4], [26.6, 6], [32.5, 8]]; return { x: [0, 36], y: [0, 10], xaxis: "bottom", curves: [{ f: (x) => { const c = Math.log2(1 + undb(x)); return c > 10 ? null : c; }, cls: "sd pl-dash" }, { f: (x) => st.filter((s) => s[0] <= x).pop()[1], cls: "s1", n: 2400 }] }; })()),

      { kind: "concept", part: P6, title: "Compare the methods",
        blocks: [TB(["Method", "bit/s/Hz", "$E_b/N_0$", "Choose it when ...", "Used by"], [
          ["FSK, two filters", "0.3", "14.2 dB", "the receiver must be simple and the level changes", "meter radios, Bluetooth"],
          ["BPSK, DPSK", "0.8", "10.5, 11.2 dB", "the signal is very weak and few bits are enough", "GPS, power line meters"],
          ["QPSK", "1.6", "10.5 dB", "the signal is weak and the band is narrow", "satellite television"],
          ["16-QAM", "3.2", "14.4 dB", "the signal is good", "4G, 5G and Wi-Fi"],
          ["64-QAM", "4.8", "18.8 dB", "the signal is strong and bandwidth is expensive", "microwave links, Wi-Fi"],
          ["256-QAM", "6.4", "23.5 dB", "the signal is very strong", "Wi-Fi near the router"],
        ], { full: true, widths: [185, 110, 170, 370, 285], center: [1, 2] }),
        T("$E_b/N_0$ is for $p = 10^{-6}$, and bit/s/Hz for $\\alpha = 0.25$ (FSK: a meter radio with 50 kb/s in 150 kHz). GSM telephones use Gaussian minimum-shift keying (GMSK), an FSK with smooth changes.")] },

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
          G([["64qam", 17], ["16qam", 12], ["qpsk", 7]].map(([m, eb]) => constel(320, 236, { m, noise: { eb, N: 1500, rad: 1.8 }, L: 5, axes: false, r: m === "64qam" ? 3 : 5, pad: { l: 50, r: 50, t: 16, b: 0 } })), { gap: 0, style: { marginLeft: "160px" } }),
          TB(["", "Near the router", "In the next room", "Far away"], [
            ["Method", "64-QAM: 6 bits", "16-QAM: 4 bits", "QPSK: 2 bits"],
            ["Code rate $r$", "¾", "¾", "½"],
            ["Data bits", "$6 \\times 0.75 = 4.5$", "$4 \\times 0.75 = 3$", "$2 \\times 0.5 = 1$"],
          ], { full: true, widths: [160, 320, 320, 320], center: [1, 2, 3] }),
          T("The <b>code rate</b> $r$ is the share of data bits. The others are check bits that correct errors: $R_b = n\\,r\\,R_s$."),
        ] },

      { kind: "visual", part: P6, title: "The best method for each SNR",
        blocks: [
          T("Blue: the fastest method with $p = 10^{-6}$, without a code, for $B = R_s$. Dashed: the Shannon limit $\\log_2(1 + S/N)$. On the website, the slider changes the SNR."),
          W("adaptive", { snr: 25 }),
        ] },

      example(P6, "Example: the data rates of Wi-Fi", "Wi-Fi (IEEE 802.11a) sends <b>48 carriers</b> at the same time. Each carries one symbol every <b class='c1'>4 µs</b>.", "$R_b$: 64-QAM with $r = ¾$, BPSK with $r = ½$", [
        ["Variables", T("$R_s = 1/(4\\ \\text{µs}) = 250$ kBd on each carrier")],
        ["Equation", "\\cT{R_b} = 48 \\cdot n\\,r\\,\\cT{R_s}"],
        ["64-QAM", "\\cT{R_b} = 48 \\times 6 \\times 0.75 \\times 0.25 = \\cT{54}\\ \\text{Mb/s}"],
        ["BPSK", "\\cT{R_b} = 48 \\times 1 \\times 0.5 \\times 0.25 = \\cT{6}\\ \\text{Mb/s}"],
        ["ans", T("54 and 6 Mb/s: the highest and the lowest rate of this standard")],
      ], mini(260, { x: [0, 49], y: [0, 1.5], xaxis: "bottom", xlabel: "$f$", pad: { l: 10, r: 40, t: 34, b: 14 }, curves: range(1, 48, 1).map((k) => ({ f: (f) => Math.max(0, sinc(f - k)), x: [k - 1, k + 1], cls: "s1 pl-thin", n: 60 })), labels: [[1, 1.16, "48 carriers in 20 MHz", "bl", "c1"]] }), { gap: 20 }),

      practice(P6, "Practice: Wi-Fi in a workshop", "The standard for Wi-Fi asks for a receiver that works with 54 Mb/s down to −65 dBm, with 24 Mb/s down to −74 dBm and with 6 Mb/s down to −82 dBm. At the door of a workshop, the level is −60 dBm. It falls by 5 dB for every 10 m between the machines. How far from the door does each rate work? A computer loads a drawing of 60 MB. How long does this take at 25 m and at 40 m?", [
        ["Distance", "\\cT{\\text{distance}} = \\dfrac{\\cH{-60} - \\text{limit}}{0.5\\ \\text{dB per metre}}", "\\text{54: } \\cT{10}\\ \\text{m}, \\quad \\text{24: } \\cT{28}\\ \\text{m}, \\quad \\text{6: } \\cT{44}\\ \\text{m}"],
        ["25 m", "24\\ \\text{Mb/s: } \\; 60 \\times 8 / 24 = \\cT{20}\\ \\text{s}"],
        ["40 m", "6\\ \\text{Mb/s: } \\; 60 \\times 8 / 6 = \\cT{80}\\ \\text{s}"],
        ["ans", T("10, 28 and 44 m. 20 s and 80 s")],
      ], plot({ h: 280, x: [0, 52], y: [-90, -52], xaxis: "bottom", xticks: [0, 10, 20, 30, 40, 50], yticks: [[-80, "−80"], [-70, "−70"], [-60, "−60"]], xlabel: "m", ylabel: "level (dBm)", pad: { l: 58, r: 44, t: 34, b: 42 }, curves: [{ f: (d) => -60 - 0.5 * d, n: 2, cls: "s0" }] }), { gap: 11 }),

      practice(P6, "Practice: more power or fewer points?", "A microwave link sends 64-QAM with 2 W and 20 MBd. Its receiver needs an SNR of 26.6 dB for 64-QAM and 20.4 dB for 16-QAM. On a clear day, the SNR is 32 dB. In heavy rain, the signal loses 8 dB. Does 64-QAM still work? How much power would it need? Which bit rate is left if the link changes to 16-QAM? Which solution is better, and why?", [
        ["Rain", "\\cR{\\SNR} = 32 - 8 = \\cR{24}\\ \\text{dB}, \\;\\text{less than 26.6 dB}"],
        ["Power", "26.6 - 24 = 2.6\\ \\text{dB}, \\quad 2 \\times 10^{0.26} = \\cH{3.6}\\ \\text{W}"],
        ["16-QAM", T("24 dB is more than 20.4 dB: it works."), "\\cT{R_b} = 4 \\times 20 = \\cT{80} \\;\\; (\\text{before: } 6 \\times 20 = \\cT{120})"],
        ["ans", T("No. 3.6 W, or 80 Mb/s. 16-QAM is better: rain is short, and no larger amplifier is needed.")],
      ], W("chain", { w: FW, h: 112, blocks: [["Transmitter", "2 W", ""], ["Receiver", "32 dB", ""]] }), { gap: 14 }),

      practice(P6, "Practice: choose a method for three links", "Choose FSK, BPSK, QPSK, 16-QAM or 64-QAM for each link, and give two reasons. (a) A gas meter with a small battery sends 200 bits per day to a car in the street. (b) Two control centres need 130 Mb/s in a channel of 28 MHz, and large dishes give a strong signal. (c) A ship sends its data over a satellite. The signal is too weak for 16-QAM, and the band is narrow.", [
        ["", T("FSK. Transmitter and receiver are simple and cheap. A changing level does no harm.")],
        ["", T("64-QAM. The link needs $130/28 = 4.6$ bit/s/Hz, and 16 points give at most 4. The strong signal allows 64 points.")],
        ["", T("QPSK. It works with a weaker signal than 16-QAM, and its band is half as wide as with BPSK.")],
      ], [
        mini(112, { x: [0, 3], y: [0, 1.5], xaxis: "bottom", xlabel: "days", pad: { l: 10, r: 72, t: 14, b: 8 }, curves: [0.4, 1.4, 2.4].map((d) => block(0, 1, d, d + 0.05, 0)) }),
        W("channel", { kind: "radio", w: FW, h: 112 }),
        (() => { const z = noise(83, 26); return mini(112, { x: [0, 5], y: [-1.2, 1.2], pad: { l: 10, r: 40, t: 14, b: 4 }, curves: [{ f: (t) => 0.24 * cos(TAU * 4 * t) + 0.11 * z(t), cls: "sd pl-thin", n: 1500 }] }); })(),
      ], { labelw: 0, letters: true, rowh: 106, gap: 8 }),

      /* ---------------- 7. Chapter review ---------------- */
      divider(P7, constel(380, 380, { m: "16qam", noise: { eb: 12, N: 900, rad: 3 }, L: 4.8, axes: false })),

      { kind: "summary", part: P7, title: "Summary",
        cols: [[
          DEF([
            ["1", 2, "Noise", "Its power is $N_0B$. At 290 K, $N_0$ is −174 dBm/Hz. The receiver adds its noise figure."],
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
          KEY("\\cH{N} = \\cH{N_0}\\cT{B} = kT\\cT{B}, \\qquad \\cH{N_0} = kT"),
          KEY("\\cH{N_{\\text{dBm}}} = -174 + 10\\log_{10}\\cT{B} + \\text{NF}"),
          KEY("\\text{NF} = \\cR{\\SNR_{\\text{in}}} - \\cR{\\SNR_{\\text{out}}}"),
          KEY("\\cH{S_{\\min}} = -174 + 10\\log_{10}\\cT{B} + \\text{NF} + \\cR{\\SNR_{\\min}}"),
        ], [
          KEY("\\cH{E_b} = \\dfrac{\\cH{S}}{\\cT{R_b}}, \\qquad \\dfrac{\\cH{E_b}}{\\cH{N_0}} = \\dfrac{\\cH{S}}{\\cH{N}} \\cdot \\dfrac{\\cT{B}}{\\cT{R_b}}"),
          KEY("\\cH{E_b/N_0} = \\cH{S} - (-174 + \\text{NF}) - 10\\log_{10}\\cT{R_b}"),
          KEY("\\cR{p_{\\text{block}}} = 1 - (1 - \\cH{p})^L \\approx L\\,\\cH{p}"),
          KEY("\\text{Shannon limit: } \\cH{E_b/N_0} > -1.6\\ \\text{dB}"),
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
          KEY("\\text{with check bits: } \\; \\cT{R_b} = n\\,r\\,\\cT{R_s}"),
        ]] },

      { kind: "terms", part: P7, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["white noise", "noise with the same power in each hertz"],
          ["noise power density $N_0$", "the noise power in one hertz: −174 dBm/Hz at 290 K"],
          ["noise figure (NF)", "the decibels of SNR that an amplifier or a receiver loses"],
          ["low-noise amplifier (LNA)", "the first amplifier, close to the antenna, with a small noise figure"],
          ["sensitivity", "the smallest signal power that gives the required SNR"],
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
          "It is two BPSK signals, cosine and sine. The receiver separates them completely.",
          "The points are close together. Only a high SNR keeps the noise below half the distance.",
          "The points stay where they are. But a wrong symbol now has only one wrong bit.",
          "DPSK needs no copy of the carrier, and it works when wires are exchanged.",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (1)",
        blocks: [L([
          "A data sheet gives the noise at the input of a receiver as a two-sided density, $N_0/2 = 3 \\times 10^{-19}$ W/Hz. The channel is 200 kHz wide, and the signal has 6 pW. Find the noise power in watts and in dBm, and the SNR in dB. Which bandwidth gives an SNR of 20 dB with the same signal?",
          "The radio of a remote switch has a channel of 25 kHz and a noise figure of 5 dB, and it needs an SNR of 18 dB. The antenna gets −98 dBm, and its cable loses 3 dB. Find the sensitivity, and say how many decibels are to spare. A new radio needs the same SNR in a channel of 100 kHz. Does it still work?",
        ], { ordered: true, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$N_0 = 6 \\times 10^{-19}$ W/Hz, $N = N_0B = 1.2 \\times 10^{-13}$ W = −99.2 dBm. $S/N = 6 \\times 10^{-12}/N = 50$, which is 17.0 dB. For 20 dB, $S/N = 100$: half the noise, so $B = 100$ kHz.",
          "$-174 + 44.0 + 5 + 18 = -107.0$ dBm. The receiver gets $-98 - 3 = -101$ dBm: 6 dB to spare. Four times the bandwidth brings $10\\log_{10}4 = 6$ dB more noise. Then nothing is to spare: a small loss stops the link.",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (2)",
        blocks: [L([
          "A power line modem may use the band from 80 to 92 kHz. It sends 4800 bit/s by BPSK on 86 kHz with rectangular pulses. Find the two edges of its band. Another modem uses FSK with two tones that are 4.8 kHz apart, at the same bit rate. Does it fit? Which bit rate is the highest for FSK when the distance of the tones is always equal to the bit rate?",
          "A microwave link sends 64-QAM. One symbol lasts 80 ns, and the roll-off factor is 0.28. Find the symbol rate, the bit rate, the bandwidth and the spectral efficiency. The company wants 150 Mb/s in the same channel. How many points would this need, and why does nobody build it?",
        ], { ordered: true, start: 3, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$86 \\pm 4.8$: from 81.2 to 90.8 kHz. FSK: $4.8 + 2 \\times 4.8 = 14.4$ kHz, more than the 12 kHz of the band, so it does not fit. With $|f_1 - f_0| = R_b$, $B = 3R_b = 12$ kHz: $R_b = 4$ kb/s.",
          "$R_s = 1/(80\\ \\text{ns}) = 12.5$ MBd, $R_b = 6 \\times 12.5 = 75$ Mb/s, $B = 1.28 \\times 12.5 = 16$ MHz, $\\eta = 75/16 = 4.7$ bit/s/Hz. $n = 150/12.5 = 12$, so $M = 2^{12} = 4096$ points. They are so close together that very little noise is allowed.",
        ], { ordered: true, start: 3 })] },

      { kind: "homework", part: P7, title: "Homework (3)",
        blocks: [L([
          "A switch reads an address of 4 bits. On a bad line, 10% of the bits are wrong. How likely is it that only the first bit is wrong? How likely is it that at least one bit is wrong? After a repair, $p$ is $10^{-4}$. How often is an address wrong now?",
          "A QPSK link sends 5 Mb/s, and a counter shows 50 wrong bits per second. The receiver has a noise figure of 4 dB. Find the bit error rate and the signal power at the receiver. QPSK needs 9.6 dB for $p = 10^{-5}$ and 10.5 dB for $10^{-6}$. By which factor must the transmitter power rise for 5 wrong bits per second?",
        ], { ordered: true, start: 5, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "First bit wrong, three right: $0.1 \\times 0.9^3 = 0.073$. At least one wrong: $1 - 0.9^4 = 0.344$. After the repair: $4 \\times 10^{-4}$, one address in 2500.",
          "$p = 50/(5 \\times 10^6) = 10^{-5}$, so $E_b/N_0 = 9.6$ dB. $S = 9.6 - 174 + 4 + 67.0 = -93.4$ dBm. For $p = 10^{-6}$: $10.5 - 9.6 = 0.9$ dB more, and $10^{0.09} = 1.23$ times the power.",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P7, title: "Homework (4)",
        blocks: [L([
          "A relay sends the bits 1 1 0 1 0 0 with DPSK. A 1 keeps the phase, and a 0 changes it by 180°. The start symbol has the phase 180°. Write all phases. On the way, a pulse of noise turns the third symbol after the start by 180°. Which bits does the receiver read, and how many are wrong?",
          "A radio channel of 20 MHz has an SNR of 22 dB, and $B = R_s$. For $p = 10^{-6}$, QPSK needs 13.5 dB, 16-QAM needs 20.4 dB and 64-QAM needs 26.6 dB. Which method is the fastest one that works, and which bit rate does it give? Compare it with the capacity of Shannon. What can bring the link closer to this capacity?",
        ], { ordered: true, start: 7, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "180° | 180°, 180°, 0°, 0°, 180°, 0°. The third symbol becomes 180°. The receiver compares 180, 180, 180, 180, 0, 180, 0: it reads 1 1 1 0 0 0. Bits 3 and 4 are wrong, because the turned symbol is used two times.",
          "16-QAM: $4 \\times 20 = 80$ Mb/s. $S/N = 10^{2.2} = 158$, so $C = 20\\log_2 159 = 146$ Mb/s, and the link uses 55% of it. A code with check bits lets 64-QAM work at a lower SNR.",
        ], { ordered: true, start: 7 })] },

    ],
  });
})();
