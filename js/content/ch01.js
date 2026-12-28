/* Chapter 1 - Fundamentals of Communication Systems
   The look of Chapters 2 and 3: content 16 pt, text 60 : figure 40 on every slide with a figure
   (a slide with a chart or photos has the picture in the wide column).
   Colours: orange = power, voltage, gain; blue = frequency, bandwidth, length; purple = phase; green = result.
   Example: the problem band with a Find box, then numbered steps. Practice: a word problem only;
   the steps are the instructor's answer.
   A step that uses a ready-made formula shows the formula in the step, never only a code. */
(function () {
  const { T, L, M, TB, W, G, F, IMG, SRC, PB, FL, KEY, DEF, DRAW, PARTS, QUICK } = App.B;
  const P1 = "Communication system", P2 = "Impairments", P3 = "Decibels", P4 = "Analog and digital",
    P5 = "Bandwidth and capacity", P6 = "Modulation and antennas", P7 = "Frequency bands", P8 = "Chapter review", P9 = "Examples to review at home";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, exp = Math.exp, abs = Math.abs, log10 = Math.log10, log2 = Math.log2;
  const { lowpass2, pulses, gauss, fn } = App.ch01;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  // show: [[k, n]] = the figure k (from 0) appears with the step n, because it shows a result
  const example = (part, title, given, find, rows, fig, { show = [], ...o } = {}) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b, k) => { const at = show.find((x) => x[0] === k); return at ? F(at[1], b) : b; }), { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });
  // a rule that a step uses, in grey
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });
  // a chart or photos: the picture stands in the wide column
  const picture = (part, title, left, pic, src, o) => Object.assign({ kind: "visual", part, title, colw: [FW, 652], cols: [[].concat(left), [].concat(pic)], src }, o);
  // a word problem with visible steps, for reading at home: a figure to draw is shown finished
  const solved = (part, title, problem, rows, fig, o) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b) => (b.type === "draw" ? b.done : b)), { top: [PB(problem)] });
  // Part 9: examples to read at home. They use only what the lecture part teaches. The kicker names the topic
  const home = (topic, hard, x) => Object.assign(x, { part: P9, kicker: "Review at home · " + topic + (hard ? " · harder" : "") });
  // a practice in class: session n, problem i of m. The steps are the instructor's answer
  const inClass = (n, i, m, x) => Object.assign(x, { kicker: "Practice in class " + n + " · problem " + i + " of " + m });
  // homework: slide n, the first problem has the number start. At most 6 problems in a chapter, about 55 minutes
  const homework = (n, start, problems, answers) => ({ kind: "homework", part: P8, title: "Homework (" + n + ")",
    blocks: [L(problems, { ordered: true, start, style: { display: "flex", flexDirection: "column", gap: "14px" } })], answer: [L(answers, { ordered: true, start })] });
  // a chart that the students look at by themselves: the kicker says so
  const selfStudy = (x) => Object.assign(x, { kicker: "Self-study · " + (App.KINDS[x.kind] || x.kind) + " · " + x.part });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 5], y: [-1.5, 1.5], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));

  /* ---- signals ---- */
  const N = 600, P5B = pulses([1, 0, 1, 1, 0], N), sent = fn(P5B.ideal, 0, 5), nz = gauss(N, 11), nz2 = gauss(N, 5);
  const wave5 = (f) => fn(P5B.ideal.map((v, i) => f(v, i, P5B.ts[i])), 0, 5);
  const soft = lowpass2(P5B.ideal, P5B.dt, TAU * 1.3, 0.6);
  const softBits = fn(soft, 0, 5);
  const dashed = (f) => ({ f, cls: "sd pl-dash pl-thin", n: 2400 });
  // a smooth message, such as the output of a sensor
  const msg = (t) => 0.62 * sin(TAU * 0.28 * t + 0.4) + 0.34 * sin(TAU * 0.63 * t + 1.4);
  const speech = (t) => { const e = (a, b) => (t > a && t < b ? sin(PI * (t - a) / (b - a)) : 0); return (e(0.2, 1.5) + e(1.7, 2.6)) * (0.6 * sin(TAU * 7.3 * t) + 0.4 * sin(TAU * 10.1 * t + 1)); };
  const temp = (t) => 28 + 4 * sin(TAU * (t - 9) / 24) + 1.1 * sin(TAU * t / 5.3);
  const hours = Array.from({ length: 25 }, (_, k) => k);
  // binary pulses (1000 per second) behind an ideal channel of the bandwidth B in Hz; t in ms, 0 to 8
  const channelOut = (() => {
    const bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0], spb = 64, n = bits.length * spb, fs = 1000 * spb;
    const x = Array.from({ length: n }, (_, i) => bits[Math.floor(i / spb)]);
    return (B) => {
      const re = x.slice(), im = new Array(n).fill(0);
      if (B) {
        App.dsp.fft(re, im);
        for (let k = 0; k < n; k++) if ((k <= n / 2 ? k : n - k) * fs / n > B) { re[k] = 0; im[k] = 0; }
        App.dsp.fft(re, im, true);
      }
      return (t) => re[Math.max(0, Math.min(n - 1, Math.floor(t * spb)))];
    };
  })();
  // AM, FM and PM of the message sin(2 pi t), t from 0 to 2
  const FC = 9, mSin = (t) => sin(TAU * t);
  const am = (t) => (1 + 0.55 * mSin(t)) * cos(TAU * FC * t), fm = (t) => cos(TAU * FC * t + 5.2 * (1 - cos(TAU * t))), pm = (t) => cos(TAU * FC * t + 2.4 * mSin(t));
  // the spectrum of one station: a flat block with steep sides
  const station = (f0, w) => (f) => Math.max(0, Math.min(1, (w - abs(f - f0)) / (0.22 * w)));
  // a power in dBm along a link: straight pieces [x0, x1, level at x0, loss per km]
  const pieces = (ps, cls) => ps.map(([a, b, y, k]) => ({ f: (x) => y - k * (x - a), x: [a, b], n: 40, cls: cls || "s2" }));

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7, P8, P9];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part), { style: { gap: "13px" } }), W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 5], y: [-1.5, 1.5], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "01", week: 1, title: "Fundamentals of Communication Systems", pt: 16,
    slides: [
      /* ---------------- 1. Communication system ---------------- */
      divider(P1, { curves: [dashed(sent), { f: wave5((v, i) => 0.55 * soft[i] + 0.07 * nz[i]), cls: "s2", n: N }] }),

      concept(P1, "What a communication system does", DEF([
        ["1", 0, "The signal that is sent", "Bits as a voltage: +1 V for a 1, and −1 V for a 0."],
        ["2", 1, "The distance", "The power of the signal falls with every kilometre."],
        ["3", 2, "The signal that is received", "It is small and noisy. The receiver must still read each bit."],
      ], { rowh: 134, gap: 14 }), [
        mini(140, { curves: [{ f: sent, cls: "s0", n: 2400 }] }),
        mini(140, { y: [0, 1.2], xlabel: "km", pad: { l: 10, r: 56, t: 18, b: 38 }, xticks: [[0, "0"], [4.6, "80"]], curves: [{ f: (t) => exp(-t / 1.5), cls: "s1", fill: "f1" }] }),
        mini(140, { curves: [dashed(sent), { f: wave5((v, i) => 0.3 * soft[i] + 0.06 * nz[i]), cls: "s2", n: N }] }),
      ], { top: [T("A substation sends its measurements to a control centre that is 80 km away.")],
        bottom: [T("A <b>communication system</b> carries a message over a distance and gives a copy of it.")] }),

      concept(P1, "The signal in each part of the system", DEF([
        ["1", 0, "Source and input transducer", "A <b>transducer</b> turns the message into a voltage, for example the microphone of a telephone."],
        ["2", 1, "Transmitter", "It puts the message on a <b>carrier</b>, a sine wave of high frequency, and gives it power."],
        ["3", 0, "Channel", "A cable, a glass fibre or the air carries the signal. Loss, noise and other signals change it."],
        ["4", 2, "Receiver and output transducer", "It takes the message out of the carrier. A loudspeaker gives the sound back."],
      ], { rowh: 122, gap: 10 }), [
        mini(124, { x: [0, 2], y: [-1.3, 1.3], curves: [{ f: mSin, cls: "s0" }] }),
        mini(124, { x: [0, 2], y: [-1.7, 1.7], curves: [{ f: am, cls: "s1 pl-thin", n: 1600 }] }),
        mini(124, { x: [0, 2], y: [-1.7, 1.7], curves: [{ f: (t) => 0.35 * am(t) + 0.09 * fn(nz2, 0, 2)(t), cls: "s0 pl-thin", n: N }] }),
        mini(124, { x: [0, 2], y: [-1.3, 1.3], curves: [{ f: (t) => mSin(t) + 0.04 * fn(nz2, 0, 2)(t), cls: "s2", n: N }] }),
      ]),

      concept(P1, "Analog and digital messages", DEF([
        ["A", 0, "Analog message", "It changes smoothly, and it can take any value in a range.<br>Examples: speech, a temperature, the current in a feeder."],
        ["D", 2, "Digital message", "It is a sequence of symbols. Each symbol comes from a finite set, such as 0 and 1.<br>Examples: text, the state of a breaker (open or closed), one meter reading every 15 minutes."],
      ], { rowh: 226, gap: 16 }), [
        plot({ h: 226, x: [0, 24], y: [20, 36], xaxis: "bottom", xticks: [0, 12, 24], yticks: [20, 28, 36], xlabel: "hour", ylabel: "°C", pad: { l: 52, r: 74, t: 24, b: 42 }, curves: [{ f: temp, cls: "s0" }] }),
        plot({ h: 226, x: [0, 24], y: [20, 36], xaxis: "bottom", xticks: [0, 12, 24], yticks: [20, 28, 36], xlabel: "hour", ylabel: "°C, one whole number per hour", pad: { l: 52, r: 74, t: 24, b: 42 }, dots: hours.map((t) => [t, Math.round(temp(t)), "f2 s2"]) }),
      ]),

      concept(P1, "Four kinds of channel", DEF([
        ["1", 0, "Twisted pair", "The wires change places at each turn, so the voltages from an outside field cancel."],
        ["2", 0, "Coaxial cable", "The outer conductor is a shield around the inner conductor."],
        ["3", 0, "Optical fibre", "Light reflects along a thin glass core. Electric and magnetic fields do not disturb it."],
        ["4", 0, "Radio", "A wave travels through the air. All transmitters in the area share the same air."],
      ], { rowh: 122, gap: 10 }), ["pair", "coax", "fibre", "radio"].map((kind) => W("channel", { kind, w: FW, h: 124 }))),

      { kind: "concept", part: P1, title: "Choose the channel",
        blocks: [TB(["Channel", "Strengths", "Limits", "Typical use"], [
          ["Twisted pair", "Low cost, easy to install", "High data rates only up to about 100 m", "Telephone, office network"],
          ["Coaxial cable", "Wide bandwidth, shielded", "More loss than fibre on long links", "TV antenna, radio equipment"],
          ["Optical fibre", "Very wide bandwidth, very low loss, no interference", "Joints need special tools. It carries no power.", "Long links, high-voltage stations"],
          ["Radio", "No cable, moving users, a wide area", "Shared frequencies, interference, a licence", "Vehicles, remote sites, mobile phones"],
        ], { full: true, widths: [180, 320, 330, 290] }),
        T("A power company also has its own channels: a fibre inside the earth wire of a transmission line (OPGW, optical ground wire), and signals on the power line itself (power line carrier).")] },

      example(P1, "Example: choose the channel for three sites", "(a) a control building beside a <b>500 kV</b> switchyard, (b) <b>40 small substations</b> in one province, (c) a satellite dish and a TV, at <b>1 to 2 GHz</b>", "the best channel for each site", [
        ["", T("Strong electric and magnetic fields disturb a signal in a metal wire, but not light: <b>optical fibre</b>.")],
        ["", T("Forty long cables cost too much for a few readings each: <b>radio</b>.")],
        ["", T("The distance is short, and a high frequency needs a wide bandwidth and a shield: <b>coaxial cable</b>.")],
      ], ["switchyard", "province", "dish"].map((kind) => W("site", { kind, w: FW, h: 120 })), { labelw: 0, letters: true, rowh: 120, gap: 8 }),

      concept(P1, "Three transmission modes", DEF([
        ["1", 0, "Simplex: one direction only", "One transmitter serves many receivers, but a receiver cannot answer. Example: radio broadcast."],
        ["2", 0, "Half-duplex: both directions, in turn", "One path is enough, but only one side talks at a time. Example: a walkie-talkie."],
        ["3", 0, "Full-duplex: both directions at once", "It needs two paths, such as two frequency bands or two pairs of wires. Example: a telephone call."],
      ], { rowh: 164, gap: 14 }), ["simplex", "half", "full"].map((mode) => W("duplex", { mode, w: FW, h: 168 }))),

      /* ---------------- 2. Impairments ---------------- */
      divider(P2, { curves: [dashed(sent), { f: wave5((v, i, t) => 0.65 * soft[i] + 0.2 * sin(TAU * 2 * t) + 0.07 * nz[i]), cls: "s2", n: N }] }),

      concept(P2, "Four impairments", DEF([
        ["1", 2, "Attenuation", "The signal becomes smaller. The loss grows with the distance."],
        ["2", 2, "Distortion", "The shape changes. Here the edges become round."],
        ["3", 2, "Interference", "A signal from another source is added: a motor, a power line or another station."],
        ["4", 2, "Noise", "A random signal is added. It comes from the motion of electrons in every conductor."],
      ], { rowh: 114, gap: 10 }), [
        () => 0.45, null, (v, i, t) => v + 0.25 * sin(TAU * 2 * t), (v, i) => v + 0.12 * nz[i],
      ].map((f, k) => mini(114, { curves: [dashed(sent), { f: k === 0 ? (t) => 0.45 * sent(t) : k === 1 ? softBits : wave5(f), cls: "s2", n: N }] })),
      { top: [T("Dashed: the signal that is sent. Orange: the signal that arrives.")] }),

      concept(P2, "Distortion comes mainly from the equipment", DEF([
        ["$B$", 1, "Too little bandwidth", "A filter or an amplifier cannot follow a fast change. The edges become round and overshoot a little."],
        ["$V$", 2, "An amplifier driven too hard", "The output cannot be higher than the supply voltage, so the peaks become flat."],
      ], { rowh: 204, gap: 16 }), [
        mini(204, { y: [-1.7, 1.7], curves: [dashed(sent), { f: softBits, cls: "s2", n: N }] }),
        mini(204, { x: [0, 2], y: [-1.7, 1.7], curves: [dashed((t) => 1.5 * mSin(t)), { f: (t) => Math.max(-1, Math.min(1, 1.5 * mSin(t))), cls: "s2" }], labels: [[0.75, 1.02, "limit", "b", "dim"]], hlines: [[1, "sd pl-dash"]] }),
      ], { top: [T("An ideal system changes only the size and the delay of a signal, not its shape.")] }),

      { kind: "visual", part: P2, title: "All four impairments in one signal",
        blocks: [
          T("The received signal is smaller, its edges are round, and a sine wave and noise are added. Each bit can still be read. On the website, the sliders change each impairment."),
          W("impairMix", { h: 330 }),
        ] },

      { kind: "concept", part: P2, title: "What helps against each impairment",
        blocks: [TB(["Impairment", "Main source", "What helps", "Removed completely?"], [
          ["Attenuation", "Cables, free space", "An amplifier", "Yes, but the amplifier also raises the noise"],
          ["Distortion", "Filters, amplifiers", "More bandwidth, less input level, an equalizer", "Mostly"],
          ["Interference", "Other stations, motors, power lines", "A filter, a shield, another frequency", "Yes, if its frequency is outside the band of the message"],
          ["Noise", "Every conductor and transistor", "More signal power, a filter as narrow as the message", "No: noise in the band of the message stays"],
        ], { full: true, widths: [180, 270, 340, 330] }),
        T("An <b>equalizer</b> is a filter that gives the pulses their shape back.")] },

      example(P2, "Example: a tone on a telephone line", "A telephone line runs beside a 22 kV cable. A tone of <b class='c1'>50 Hz</b> is heard, also when nobody speaks.", "the impairment, and a remedy", [
        ["No speech", T("The tone stays without a signal: not attenuation, not distortion.")],
        ["Regular", T("One fixed frequency is not random: interference, not noise.")],
        ["Source", T("The magnetic field of the 50 Hz cable induces a voltage in the line.")],
        ["Remedy", T("Twist the wires, or use a filter: speech on the line starts at 300 Hz.")],
        ["ans", T("Interference: use a twisted pair or a filter.")],
      ], [
        mini(196, { x: [0, 4], y: [-1.5, 1.7], curves: [{ f: (t) => speech(t) + 0.4 * sin(TAU * 1.6 * t), cls: "s2 pl-thin", n: 1800 }], labels: [[0.4, 1.75, "speech", "tl"], [2.7, 1.75, "no speech", "tl"]] }),
        mini(196, { x: [0, 4], y: [-1.5, 1.7], curves: [{ f: speech, cls: "s3 pl-thin", n: 1800 }], labels: [[0.4, 1.75, "behind the filter", "tl", "c3"]] }),
      ], { gap: 14, show: [[1, 4]] }),

      inClass(1, 1, 2, practice(P2, "Practice: choose the transmission mode", "Which mode does each link need, and how many paths? (a) The computer of a control centre asks 40 substations for their readings, one after the other, on one radio channel. (b) Two relays at the ends of a line compare their currents all the time. (c) A clock in a substation takes the time from satellites.", [
        ["", T("Half-duplex, one path: a substation sends only when the computer asks.")],
        ["", T("Full-duplex, two paths: both relays send at the same moment.")],
        ["", T("Simplex, one path: the clock only listens.")],
      ], ["half", "full", "simplex"].map((mode) => DRAW(W("duplex", { mode, w: FW, h: 108, blank: true }), W("duplex", { mode, w: FW, h: 108 }), { step: { half: 1, full: 2, simplex: 3 }[mode] })), { labelw: 0, letters: true, rowh: 108, gap: 10 })),

      inClass(1, 2, 2, practice(P2, "Practice: four records of the same signal", "The same sine wave is sent through four links. The dashed line is the signal that is sent, and the solid line is the record at the far end. Which impairment does each link have, and what helps against it?", [
        ["", T("Distortion: the peaks are flat. Use less input level or a larger amplifier.")],
        ["", T("Noise: the added signal is random. Use more transmitter power.")],
        ["", T("Attenuation: only the size changes. Use an amplifier.")],
        ["", T("Interference: a regular wave is added. Use a filter.")],
      ], [
        (t) => Math.max(-0.7, Math.min(0.7, 1.15 * mSin(t))), (t) => mSin(t) + 0.13 * fn(nz2, 0, 2)(t), (t) => 0.4 * mSin(t), (t) => mSin(t) + 0.22 * sin(TAU * 8 * t),
      ].map((f) => mini(90, { x: [0, 2], y: [-1.3, 1.3], pad: { l: 10, r: 40, t: 14, b: 4 }, curves: [dashed(mSin), { f, cls: "s2", n: N }] })), { labelw: 0, letters: true, rowh: 90, gap: 8 })),

      /* ---------------- 3. Decibels ---------------- */
      divider(P3, { x: [0, 7], y: [0, 36], xaxis: "bottom", curves: pieces([[0, 4, 33, 6], [4, 7, 29, 6]]), rises: [[4, 9, 29, "1", ""]], hlines: [[5, "sd pl-dash"]] }),

      concept(P3, "What decibels are for", DEF([
        ["1", 0, "What a decibel is", "A short way to write how many times larger or smaller a power is. Every 10 dB is a factor of 10, so 20 dB means 10 × 10 = 100 times."],
        ["2", 0, "Where it comes from", "Telephone engineers needed it in the 1920s for long lines. A factor of 10 is 1 bel, after Alexander Graham Bell. A decibel is a tenth of a bel."],
        ["3", 2, "What it is used for", "The power on a radio link falls from 100 W to 0.000 000 000 1 W. Compared with 1 mW, this is from $10^5$ (50 dB) to $10^{-7}$ (−70 dB). Gains and losses only add."],
      ], { gap: 16 }), [
        plot({ h: 210, x: [0, 10], y: [0, 134], xaxis: "bottom", xticks: [[0, "0"], [5, "5"], [10, "10"]], yticks: [[100, "100"]], xlabel: "km", ylabel: "power in W", pad: { l: 58, r: 62, t: 30, b: 42 }, curves: [{ f: (d) => 100 * Math.pow(10, -1.2 * d), cls: "s2", n: 1200 }] }),
        plot({ h: 210, x: [0, 10], y: [-80, 88], xaxis: "bottom", xticks: [[0, "0"], [5, "5"], [10, "10"]], yticks: [[50, "50"], [-10, "−10"], [-70, "−70"]], xlabel: "km", ylabel: "in dB, compared with 1 mW", pad: { l: 58, r: 62, t: 30, b: 42 }, curves: [{ f: (d) => 50 - 12 * d, cls: "s2" }] }),
      ]),

      concept(P3, "Decibels turn multiplication into addition", [
        T("Every part of a link multiplies the power. The <b>gain</b> $G$ of one part compares the output power with the input power."),
        KEY("\\cH{G} = 10\\log_{10}\\dfrac{P_{\\text{out}}}{P_{\\text{in}}} \\quad \\text{in decibels (dB)}"),
        DEF([
          ["×", 0, "The power ratios multiply", "$0.1 \\times 1000 \\times 0.05 = 5$"],
          ["dB", 0, "Each ratio in decibels", "$10\\log_{10}0.1 = -10$, $10\\log_{10}1000 = 30$,<br>$10\\log_{10}0.05 = -13$"],
          ["+", 2, "Decibels add: $\\log(ab) = \\log a + \\log b$", "$-10 + 30 - 13 = 7$ dB"],
        ], { gap: 14 }),
        T("A <b>loss</b> of 13 dB is a gain of −13 dB."),
      ], [
        W("chain", { w: FW, h: 148, blocks: [["Cable", "× 0.1", "−10 dB"], ["Amplifier", "× 1000", "+30 dB"], ["Cable", "× 0.05", "−13 dB"]] }),
        plot({ h: 262, x: [0, 3.2], y: [-14, 26], xaxis: "zero", xticks: [], yticks: [], grid: false, ylabel: "Level (dB)", pad: { l: 40, r: 30, t: 24, b: 10 },
          curves: [{ f: (x) => -10 * x, x: [0, 1], cls: "s2" }, { f: (x) => -10 + 30 * (x - 1), x: [1, 2], cls: "s2" }, { f: (x) => 20 - 13 * (x - 2), x: [2, 3], cls: "s2" }],
          dots: [[0, 0, "f2 s2"], [1, -10, "f2 s2"], [2, 20, "f2 s2"], [3, 7, "f2 s2"]], labels: [[0.06, 0.8, "0", "bl", "c2"], [1.1, -10, "−10", "l", "c2"], [2.1, 21, "20", "l", "c2"], [3, 9, "7", "b", "c2"]] }),
      ]),

      concept(P3, "The same gain from two voltages", [
        FL([
          ["Power", "P = \\dfrac{V^2}{R}, \\quad \\text{with the same } R \\text{ on both sides}"],
          ["Insert", T("Put this into the gain. $R$ cancels:"), "\\cH{G} = 10\\log_{10}\\dfrac{V_{\\text{out}}^2/\\cancel{R}}{V_{\\text{in}}^2/\\cancel{R}} = 10\\log_{10}\\Big(\\dfrac{V_{\\text{out}}}{V_{\\text{in}}}\\Big)^{2}"],
          ["Square", T("$\\log x^2 = \\log x + \\log x = 2\\log x$. So the 2 comes to the front, and $10 \\times 2 = 20$:")],
        ], { labelw: 92, gap: 16 }),
        KEY("\\cH{G} = 20\\log_{10}\\dfrac{V_{\\text{out}}}{V_{\\text{in}}}", { tone: "ans" }),
        T("In the table, the power is $10^{\\,G/10}$, such as $10^{\\,3/10} = 2$. The voltage is its square root: $\\sqrt{2} = 1.41$ and $\\sqrt{100} = 10$. At 20 dB, the power is 100 times larger, but the voltage only 10 times."),
      ], TB(["Gain", "Power", "Voltage"], [
        ["3 dB", "× 2", "× 1.41"], ["10 dB", "× 10", "× 3.16"], ["20 dB", "× 100", "× 10"], ["30 dB", "× 1000", "× 31.6"], ["−3 dB", "× 0.5", "× 0.71"], ["−10 dB", "× 0.1", "× 0.32"], ["−20 dB", "× 0.01", "× 0.1"],
      ], { full: true, center: [0, 1, 2], widths: [132, 151, 151] })),

      concept(P3, "Power in dBm", [
        T("A decibel is only a ratio. To write a power, compare it with 1 mW. The unit is then <b>dBm</b>."),
        KEY("\\cH{P_{\\text{dBm}}} = 10\\log_{10}\\dfrac{P}{1\\ \\text{mW}}"),
        DEF([
          ["10", 2, "10 dB more is 10 times the power", "0 dBm = 1 mW, 10 dBm = 10 mW, 30 dBm = 1 W<br>20 W is 20 000 mW: $10\\log_{10}20\\,000 = 43$ dBm"],
          ["+", 0, "A power and a gain", "20 dBm + 13 dB = 33 dBm: 100 mW × 20 = 2 W"],
          ["−", 0, "Two powers: the 1 mW cancels", "−70 dBm − (−95 dBm) = 25 dB, a ratio"],
        ], { gap: 12 }),
        T("Do not add dBm: 20 dBm twice is 200 mW = 23 dBm."),
      ], W("dbm", { w: FW, h: 500, lo: -130, hi: 62, marks: [[60, "FM station, 1 kW"], [43, "mobile base station, 20 W"], [20, "Wi-Fi router, 100 mW"], [0, "1 mW"], [-50, "Wi-Fi in the same room"], [-100, "weak mobile signal"], [-128, "GPS satellite signal"]] })),

      concept(P3, "The signal-to-noise ratio", [
        KEY("\\SNR = \\dfrac{\\cH{S}}{N}, \\qquad \\SNR_{\\text{dB}} = 10\\log_{10}\\dfrac{\\cH{S}}{N} = \\cH{S_{\\text{dBm}}} - N_{\\text{dBm}}"),
        T("The last form follows from $\\log(a/b) = \\log a - \\log b$."),
        DEF([
          ["$S$", 2, "Signal power", "The power of the wanted signal"],
          ["$N$", 0, "Noise power", "The power of the noise at the same point"],
          ["$G$", 0, "An amplifier does not improve the SNR", "Here it raises $S$ and $N$ by 20 dB, so the SNR stays 30 dB. It also adds a little noise of its own."],
        ], { gap: 14 }),
        T("The SNR decides how well a receiver reads the signal."),
      ], plot({ h: 420, x: [0, 4], y: [-104, -28], xaxis: "bottom", xticks: [[1, "before"], [3, "behind"]], yticks: [[-100, "−100"], [-80, "−80"], [-60, "−60"], [-40, "−40"]], ylabel: "dBm", pad: { l: 70, r: 30, t: 34, b: 42 },
        curves: [{ f: () => -60, x: [0.3, 1.7], cls: "s2" }, { f: () => -90, x: [0.3, 1.7], cls: "sd" }, { f: () => -40, x: [2.3, 3.7], cls: "s2" }, { f: () => -70, x: [2.3, 3.7], cls: "sd" }],
        rises: [[1, -89, -61, "3", "30 dB"], [3, -69, -41, "3", "30 dB"]], labels: [[0.3, -59, "$S$", "bl", "c2"], [0.3, -91, "$N$", "tl", "dim"], [2.3, -39, "$S$", "bl", "c2"], [2.3, -71, "$N$", "tl", "dim"]] })),

      { kind: "concept", part: P3, title: "From a ratio to decibels and back", top: [T("$y = \\log_{10}x$ means $x = 10^{\\,y}$. To go back, divide by 10 or by 20, and then take 10 to this power.")],
        cols: [[
          DEF([
            ["dB", 2, "From two powers: 2 W in, 20 W out", M(["\\cH{G} = 10\\log_{10}\\dfrac{P_{\\text{out}}}{P_{\\text{in}}}", "\\cH{G} = 10\\log_{10}(20/2) = 10 \\times 1 = \\cH{10}\\ \\text{dB}"])],
            ["dB", 2, "From two voltages: 0.1 V in, 10 V out", M(["\\cH{G} = 20\\log_{10}\\dfrac{V_{\\text{out}}}{V_{\\text{in}}}, \\;\\; \\text{the same } R", "\\cH{G} = 20\\log_{10}(10/0.1) = 20 \\times 2 = \\cH{40}\\ \\text{dB}"])],
            ["dBm", 2, "A power in dBm: 200 mW", M(["\\cH{P_{\\text{dBm}}} = 10\\log_{10}\\dfrac{P}{1\\ \\text{mW}}", "\\cH{P_{\\text{dBm}}} = 10\\log_{10}200 = 10 \\times 2.3 = \\cH{23}\\ \\text{dBm}"])],
          ], { rowh: 132, gap: 14 }),
        ], [
          DEF([
            ["×", 0, "Back to the power: 2 W in, 10 dB", M(["P_{\\text{out}} = P_{\\text{in}} \\times 10^{\\,\\cH{G}/10}", "P_{\\text{out}} = 2 \\times 10^{\\,\\cH{10}/10} = 2 \\times 10 = 20\\ \\text{W}"])],
            ["×", 0, "Back to the voltage: 0.1 V in, 40 dB", M(["V_{\\text{out}} = V_{\\text{in}} \\times 10^{\\,\\cH{G}/20}", "V_{\\text{out}} = 0.1 \\times 10^{\\,\\cH{40}/20} = 0.1 \\times 100 = 10\\ \\text{V}"])],
            ["mW", 0, "Back to milliwatts: 23 dBm", M(["P = 1\\ \\text{mW} \\times 10^{\\,\\cH{P_{\\text{dBm}}}/10}", "P = 10^{\\,\\cH{23}/10} = 10^{\\,2.3} = 200\\ \\text{mW}"])],
          ], { rowh: 132, gap: 14 }),
        ]] },

      example(P3, "Example: an amplifier with 20 dB", "Gain <b class='c2'>20 dB</b>, input <b class='c2'>5 V</b> RMS. The input and the output both have 50 Ω.", "the output voltage and the output power", [
        ["Variables", T("$G = 20$ dB, $V_{\\text{in}} = 5$ V, $R = 50$ Ω")],
        ["Equation", rule("\\cH{G} = 20\\log_{10}(V_{\\text{out}}/V_{\\text{in}})"), "\\cH{V_{\\text{out}}} = \\cH{V_{\\text{in}}} \\times 10^{\\,G/20}, \\qquad \\cH{P_{\\text{out}}} = \\dfrac{\\cH{V_{\\text{out}}}^2}{R}"],
        ["Substitute", "\\cH{V_{\\text{out}}} = 5 \\times 10^{\\,20/20}, \\qquad \\cH{P_{\\text{out}}} = \\dfrac{(5 \\times 10)^2}{50}"],
        ["Calculate", "\\cH{V_{\\text{out}}} = 5 \\times 10 = \\cH{50}\\ \\text{V}, \\quad \\cH{P_{\\text{out}}} = \\cH{50}\\ \\text{W}"],
        ["ans", T("50 V and 50 W. The input power is $5^2/50 = 0.5$ W, so the power grows 100 times.")],
      ], [plot({ h: 330, x: [0, 2], y: [-75, 75], xticks: [], yticks: [[-70.7, "−70.7"], [70.7, "70.7"]], xlabel: "$t$", ylabel: "V", pad: { l: 76, r: 40, t: 34, b: 14 }, curves: [{ f: (t) => 70.7 * mSin(t), cls: "s2" }, { f: (t) => 7.07 * mSin(t), cls: "s0" }], labels: [[0.52, 56, "output", "l", "c2"], [0.52, 14, "input", "l"]] }), T("Output peak: $\\sqrt{2} \\times 50 = 70.7$ V,<br>from peak = 1.41 × RMS for a sine.")], { gap: 13 }),

      example(P3, "Example: the power along a cable", "<b class='c2'>2 W</b>, then 4 km of cable, an amplifier of <b class='c2'>20 dB</b>, and 3 km of cable. The cable loses <b class='c2'>6 dB per km</b>.", "the output power", [
        ["Variables", T("$P_{\\text{in}} = 2000$ mW, $G = 20$ dB<br>Cables: $4 \\times 6 = 24$, $3 \\times 6 = 18$ dB")],
        ["Equation", "\\cH{P_{\\text{out}}} = 10\\log_{10}\\dfrac{\\cH{P_{\\text{in}}}}{1\\ \\text{mW}} - 24 + G - 18"],
        ["Substitute", "\\cH{P_{\\text{out}}} = 10\\log_{10}2000 - 24 + 20 - 18"],
        ["Calculate", "10\\log_{10}2000 = 33\\ \\text{dBm}", "33 - 24 = 9, \\;\\; 9 + 20 = 29, \\;\\; 29 - 18 = \\cH{11}", "P = 1\\ \\text{mW} \\times 10^{\\,11/10} = 12.6\\ \\text{mW}"],
        ["ans", T("11 dBm, which is 12.6 mW")],
      ], plot({ h: 340, x: [0, 7.4], y: [0, 46], xaxis: "bottom", xticks: [0, 4, 7], yticks: [[9, "9"], [29, "29"]], xlabel: "km", ylabel: "dBm", pad: { l: 52, r: 62, t: 34, b: 42 }, curves: pieces([[0, 4, 33, 6], [4, 7, 29, 6]]), rises: [[4, 9, 29, "1", ""]], dots: [[0, 33, "f2 s2"], [7, 11, "f2 s2"]], labels: [[4.15, 13, "20 dB", "l", "c1"], [0.4, 33.5, "33", "l", "c2"], [6.8, 12.4, "11", "bl", "c2"]] }), { gap: 14, show: [[0, 4]] }),

      example(P3, "Example: the longest cable without an amplifier", "Transmitter <b class='c2'>100 mW</b>. Cable loss <b class='c2'>4 dB per km</b>. The receiver needs at least <b class='c2'>1 µW</b>.", "the longest distance", [
        ["Variables", T("$P_{\\text{in}} = 100$ mW, $P_{\\min} = 1$ µW $= 0.001$ mW")],
        ["Equation", T("Allowed loss, divided by 4 dB per km:"), "P_{\\text{dBm}} = 10\\log_{10}\\dfrac{P}{1\\ \\text{mW}}, \\quad \\cT{d} = \\dfrac{\\cH{P_{\\text{in}}} - \\cH{P_{\\min}}}{4}"],
        ["Substitute", "\\cH{P_{\\text{in}}} = 10\\log_{10}10^2 = \\cH{20}\\ \\text{dBm}", "\\cH{P_{\\min}} = 10\\log_{10}10^{-3} = \\cH{-30}\\ \\text{dBm}"],
        ["Calculate", "\\cT{d} = \\dfrac{20 - (-30)}{4} = \\dfrac{50}{4} = \\cT{12.5}\\ \\text{km}"],
        ["ans", T("12.5 km. The link can lose 50 dB.")],
      ], plot({ h: 340, x: [0, 16], y: [-44, 26], xaxis: "bottom", xticks: [0, [12.5, "12.5"]], yticks: [[-30, "−30"], [0, "0"], [20, "20"]], xlabel: "km", ylabel: "dBm", pad: { l: 62, r: 62, t: 34, b: 42 }, curves: pieces([[0, 16, 20, 4]]), hlines: [[-30, "s3 pl-dash"]], dots: [[12.5, -30, "f3 s3"]], labels: [[0.4, -31, "the receiver needs", "tl", "c3"]] }), { gap: 16, show: [[0, 4]] }),

      QUICK(P3, "decibels and dBm", [
        ["Write 40 mW in dBm.", "10\\log_{10}\\dfrac{40\\ \\text{mW}}{1\\ \\text{mW}} = 10 \\times 1.60 = \\cH{16}\\ \\text{dBm}"],
        ["Write −20 dBm in milliwatts.", "\\dfrac{P}{1\\ \\text{mW}} = 10^{-20/10} = 10^{-2}", "P = \\cH{0.01}\\ \\text{mW}"],
        ["An amplifier has 0.1 V at its input and 2 V at its output, with the same resistance. Find the gain.", "\\cH{G} = 20\\log_{10}\\dfrac{V_{\\text{out}}}{V_{\\text{in}}} = 20\\log_{10}\\dfrac{2}{0.1}", "= 20\\log_{10}20 = 20 \\times 1.30 = \\cH{26}\\ \\text{dB}"],
        ["10 dBm enter a cable of 5 km with 3 dB per km. Behind it, an amplifier has a gain of 12 dB. Find the output power.", "\\text{cable: } \\; 5 \\times 3 = 15\\ \\text{dB}", "10 - 15 + 12 = \\cH{7}\\ \\text{dBm}"],
      ]),

      example(P3, "Example: the SNR at a receiver", "A signal of <b class='c2'>−70 dBm</b> arrives. The noise power in the receiver is <b>0.4 pW</b>.", "the SNR in dB and as a ratio", [
        ["Variables", T("$S = -70$ dBm<br>$N = 0.4$ pW $= 4 \\times 10^{-10}$ mW")],
        ["Equation", "\\SNR_{\\text{dB}} = \\cH{S_{\\text{dBm}}} - 10\\log_{10}\\dfrac{N}{1\\ \\text{mW}}"],
        ["Substitute", "\\SNR_{\\text{dB}} = \\cH{-70} - 10\\log_{10}(4 \\times 10^{-10})"],
        ["Calculate", "10\\log_{10}4 + 10 \\times (-10) = 6 - 100 = -94", "\\SNR_{\\text{dB}} = \\cH{-70} - (-94) = \\cR{24}\\ \\text{dB}", "\\dfrac{\\cH{S}}{N} = 10^{\\,\\SNR_{\\text{dB}}/10} = 10^{\\,2.4} = \\cR{251}"],
        ["ans", T("24 dB, a ratio of about 250")],
      ], plot({ h: 320, x: [0, 3], y: [-104, -58], xaxis: "bottom", xticks: [], yticks: [[-94, "−94"], [-70, "−70"]], ylabel: "dBm", pad: { l: 70, r: 30, t: 34, b: 14 }, curves: [{ f: () => -70, x: [0.4, 2.2], cls: "s2" }, { f: () => -94, x: [0.4, 2.2], cls: "sd" }], rises: [[1.3, -93.2, -70.8, "3", "24 dB"]], labels: [[2.3, -70, "$S$", "l", "c2"], [2.3, -94, "$N$", "l", "dim"]] }), { gap: 14, show: [[0, 4]] }),

      inClass(2, 1, 2, practice(P3, "Practice: a signal on a power line", "A power line carrier transmitter sends 20 W into a 230 kV line. The coupling equipment loses 5 dB at each end, and the line loses 0.1 dB per kilometre over 250 km. The receiver needs at least 2 mW. How many milliwatts arrive? In bad weather, the line loses more. How many decibels more can it lose before the link stops?", [
        ["Variables", T("$P_{\\text{in}} = 20\\,000$ mW, $P_{\\min} = 2$ mW<br>Loss: $L = 5 + 5 + 0.1 \\times 250 = 35$ dB")],
        ["Sent", "10\\log_{10}\\cH{P_{\\text{in}}} = 10\\log_{10}20\\,000 = \\cH{43}\\ \\text{dBm}"],
        ["Arrives", "\\cH{P_{\\text{out}}} = 43 - L = 43 - 35 = \\cH{8}\\ \\text{dBm}", "P = 10^{\\,8/10} = 10^{\\,0.8} = \\cH{6.3}\\ \\text{mW}"],
        ["Needed", "10\\log_{10}\\cH{P_{\\min}} = 10\\log_{10}2 = \\cH{3}\\ \\text{dBm}"],
        ["Spare", "8 - 3 = \\cH{5}\\ \\text{dB}"],
        ["ans", T("6.3 mW, and 5 dB to spare")],
      ], W("site", { kind: "line", w: FW, h: 150, label: "250 km" }), { labelw: 116, gap: 8 })),

      inClass(2, 2, 2, practice(P3, "Practice: the noise of a sensor", "A sensor gives 0.5 V RMS. When it is off, the same input of the recorder shows 5 mV RMS of noise. The recorder needs an SNR of at least 46 dB. Is this reached? If not, how large may the noise be?", [
        ["Variables", T("Signal $V_s = 0.5$ V, noise $V_n = 0.005$ V")],
        ["Equation", T("At the same $R$: $\\SNR_{\\text{dB}} = 20\\log_{10}(\\cH{V_s}/V_n)$")],
        ["Measured", "0.5/0.005 = 100, \\quad 20\\log_{10}100 = 20 \\times 2 = \\cR{40}\\ \\text{dB}"],
        ["Needed", "46 = 20\\log_{10}(\\cH{V_s}/V_{n,\\max})"],
        ["Divide", "\\log_{10}(\\cH{V_s}/V_{n,\\max}) = 46/20 = 2.3"],
        ["Ratio", "\\cH{V_s}/V_{n,\\max} = 10^{\\,2.3} = 200"],
        ["Noise", "V_{n,\\max} = \\cH{V_s}/200 = 0.5/200 = 0.0025\\ \\text{V}"],
        ["ans", T("No. At most 2.5 mV of noise")],
      ], mini(250, { x: [0, 3], y: [-1.5, 1.5], curves: [{ f: (t) => (t < 1.8 ? mSin(1.67 * t) : 0) + 0.05 * fn(nz2, 0, 3)(t), cls: "s2", n: N }], labels: [[0.1, 1.55, "sensor on", "tl"], [1.9, 1.55, "off", "tl"]] }), { labelw: 104, gap: 9 })),

      /* ---------------- 4. Analog and digital ---------------- */
      divider(P4, { curves: [{ f: wave5((v, i) => 0.8 * soft[i] + 0.13 * nz[i]), cls: "s2", n: N }], hlines: [[0, "s3 pl-dash"]], dots: [0.5, 1.5, 2.5, 3.5, 4.5].map((t) => [t, wave5((v, i) => 0.8 * soft[i] + 0.13 * nz[i])(t), "f3 s3"]) }),

      (() => {
        const rx = wave5((v, i) => 0.7 * soft[i] + 0.12 * nz[i]);
        return concept(P4, "A digital receiver decides 1 or 0", [
          FL([
            ["Receive", T("The pulses arrive small, round and noisy.")],
            ["Decide", T("In the middle of each bit, the receiver compares the voltage with 0 V. Above 0 V it reads a 1, and below 0 V a 0.")],
            ["Send", T("It sends new, clean pulses. The noise is gone.")],
          ], { labelw: 100 }),
          DEF([
            ["1", 3, "Regenerative repeater", "A station on a long link that does these three steps"],
            ["2", 0, "Bit error", "A wrong decision. It happens when the noise moves the voltage to the other side of 0 V."],
          ], { gap: 14 }),
        ], [
          mini(236, { curves: [{ f: rx, cls: "s2", n: N }], dots: [0.5, 1.5, 2.5, 3.5, 4.5].map((t) => [t, rx(t), "f3 s3"]), labels: [0.5, 1.5, 2.5, 3.5, 4.5].map((t, k) => [t, 1.5, "<b>" + [1, 0, 1, 1, 0][k] + "</b>", "t", "c3"]) }),
          mini(210, { curves: [{ f: sent, cls: "s3", n: 2400 }] }),
        ]);
      })(),

      (() => {
        // the sum of the noise of k sections
        const hop = (k) => { const a = new Array(N).fill(0); for (let j = 0; j < k; j++) gauss(N, 40 + j).forEach((v, i) => (a[i] += v)); return fn(a, 0, 5); };
        const n1 = hop(1), n8 = hop(8);
        return concept(P4, "A long link with eight sections", DEF([
          ["1", 2, "Analog link, after 1 section", "The received signal has a little noise. An amplifier raises the signal and the noise."],
          ["8", 2, "Analog link, after 8 sections", "Every section adds its own noise, and the noise powers add up: 8 equal sections give 8 times the noise power."],
          ["8", 3, "Digital link, after 8 sections", "Each repeater sends clean pulses, so no noise adds up."],
        ], { rowh: 150, gap: 14 }), [
          mini(154, { curves: [dashed(msg), { f: (t) => msg(t) + 0.07 * n1(t), cls: "s2 pl-thin", n: N }] }),
          mini(154, { curves: [dashed(msg), { f: (t) => msg(t) + 0.07 * n8(t), cls: "s2 pl-thin", n: N }] }),
          mini(154, { curves: [{ f: sent, cls: "s3", n: 2400 }] }),
        ]);
      })(),

      example(P4, "Example: the SNR after ten sections", "An analog link has <b>10 sections</b>. The signal is always <b class='c2'>1 mW</b>, and each section adds <b>1 µW</b> of noise.", "the SNR after 1 and 10 sections", [
        ["Variables", T("$S = 1000$ µW, $N_1 = 1$ µW, $k$ sections")],
        ["Equation", T("Each section adds the noise $N_1$:"), "N = kN_1, \\qquad \\SNR_{\\text{dB}} = 10\\log_{10}\\dfrac{\\cH{S}}{kN_1}"],
        ["Substitute", "10\\log_{10}\\dfrac{1000}{1 \\times 1}, \\qquad 10\\log_{10}\\dfrac{1000}{10 \\times 1}"],
        ["Calculate", "10 \\times 3 = \\cR{30}\\ \\text{dB}, \\quad 10 \\times 2 = \\cR{20}\\ \\text{dB}"],
        ["ans", T("30 dB, then only 20 dB. In a digital link, each repeater still has 30 dB.")],
      ], plot({ h: 320, x: [0, 11], y: [0, 40], xaxis: "bottom", xticks: [1, 5, 10], yticks: [10, 20, 30], xlabel: "$k$", ylabel: "SNR (dB)", pad: { l: 52, r: 50, t: 34, b: 42 }, curves: [{ f: (k) => 30 - 10 * log10(k), x: [1, 10], cls: "s2" }, { f: () => 30, x: [1, 10], cls: "s3" }], dots: [[1, 30, "f2 s2"], [10, 20, "f2 s2"]], labels: [[10, 31, "digital", "br", "c3"], [10, 18, "analog", "tr", "c2"]] }), { show: [[0, 4]] }),

      { kind: "concept", part: P4, title: "Choose analog or digital",
        blocks: [TB(["", "Analog system", "Digital system"], [
          ["Noise", "It stays in the signal and adds up.", "Each repeater removes small noise."],
          ["Errors", "The receiver cannot find them.", "Coding can find and correct them."],
          ["Bandwidth", "Less for the same message", "More: each value becomes several bits. Compression helps."],
          ["Equipment", "Simple", "Complex, but integrated circuits make it cheap"],
          ["Examples", "AM and FM radio, a 4 to 20 mA sensor loop", "Mobile phones, Wi-Fi, digital TV, fibre links"],
        ], { full: true, widths: [170, 460, 490] }),
        T("Choose digital for a long link, for data and for storage. Analog is enough for a short and simple link, such as one pressure sensor.")] },

      /* ---------------- 5. Bandwidth and capacity ---------------- */
      divider(P5, { x: [0, 8], y: [-0.5, 1.6], curves: [dashed(channelOut(0)), { f: channelOut(500), cls: "s1", n: 512 }] }),

      concept(P5, "Two limits from physics", DEF([
        ["$B$", 1, "Bandwidth, in Hz", "The width of the frequency range that a channel passes.<br>A telephone line passes 300 to 3400 Hz, so $B = 3400 - 300 = 3100$ Hz."],
        ["$N$", 0, "Noise power, in W", "The electrons in every conductor move at random.<br>Each hertz brings the same noise power, so two times the bandwidth collects two times the noise."],
      ], { rowh: 196, gap: 16 }), [
        mini(196, { x: [0, 4.4], y: [0, 1.35], xlabel: "$f$ (Hz)", pad: { l: 10, r: 92, t: 18, b: 40 }, xticks: [[0.3, "300"], [3.4, "3400"]], curves: [{ f: (f) => (f > 0.3 && f < 3.4 ? 1 : 0), cls: "s1", fill: "f1", n: 2400 }], spans: [[0.3, 3.4, 1.14, 1, "$B$"]] }),
        mini(196, { curves: [{ f: (t) => 0.42 * fn(nz2, 0, 5)(t), cls: "sd pl-thin", n: N }] }),
      ], { top: [T("Better hardware, more money and new rules can change a system. Two limits always stay.")] }),

      concept(P5, "The fastest pattern decides the bandwidth", [
        FL([
          ["Symbols", T("A link sends $r$ symbols per second. One symbol, here one pulse, lasts $1/r$.")],
          ["Fastest", T("The pattern 1 0 1 0 changes most often. One cycle takes two symbols, so it lasts $2/r$.")],
          ["Frequency", "\\cT{f} = \\dfrac{1}{2/\\cT{r}} = \\dfrac{\\cT{r}}{2}"],
        ], { labelw: 126, gap: 20 }),
        T("The channel must pass at least this sine, so $B \\ge f$. Then the receiver can still decide 1 or 0."),
        KEY("\\cT{B} \\ge \\dfrac{\\cT{r}}{2}", { tone: "ans" }),
      ], plot({ h: 330, x: [0, 4.2], y: [-1.5, 2.3], xticks: [], yticks: [], grid: false, xlabel: "$t$", pad: { l: 24, r: 44, t: 20, b: 10 }, curves: [{ f: (t) => (t > 4 ? 0 : Math.floor(t) % 2 ? -1 : 1), cls: "sd pl-dash pl-thin", n: 2400 }, { f: (t) => 1.15 * sin(PI * t), x: [0, 4], cls: "s1" }],
        spans: [[0, 1, -1.3, 1, "$1/r$", "b"], [0, 2, 1.5, 1, "one cycle: $2/r$"]], labels: [[0.5, 0.5, "<b>1</b>", "c"], [1.5, -0.5, "<b>0</b>", "c"], [2.5, 0.5, "<b>1</b>", "c"], [3.5, -0.5, "<b>0</b>", "c"]] })),

      concept(P5, "The same pulses through three channels", DEF([
        ["250", 1, "$B = 250$ Hz, less than $r/2$", "The pulses run together. The receiver cannot read the bits."],
        ["500", 1, "$B = 500$ Hz, equal to $r/2$", "The edges are round, but the receiver can read each bit."],
        ["1500", 1, "$B = 1500$ Hz, more than $r$", "The pulses almost keep their shape."],
      ], { rowh: 142, gap: 14 }), [250, 500, 1500].map((B) => mini(146, { x: [0, 8], y: [-0.5, 1.5], curves: [dashed(channelOut(0)), { f: channelOut(B), cls: "s1", n: 512 }] })),
      { top: [T("The link sends $r = 1000$ symbols per second, so $r/2 = 500$ Hz. Dashed: the pulses that are sent.")] }),

      concept(P5, "More levels, more bits per symbol", [
        T("A symbol can have more than two levels. $n$ bits make $2^n$ patterns, so $M = 2^n$ levels carry $\\log_2 M$ bits."),
        KEY("\\cT{R_b} = \\cT{r}\\,\\log_2 \\cH{M} \\quad \\text{bit/s}"),
        DEF([
          ["$R_b$", 1, "Bit rate, in bits per second", "Symbols per second times bits per symbol"],
          ["2", 2, "Two levels: 0 and 1", "$\\log_2 2 = 1$ bit per symbol"],
          ["4", 2, "Four levels: 00, 01, 10 and 11", "$\\log_2 4 = 2$ bits per symbol"],
          ["=", 0, "On a calculator, because $\\log 2^n = n\\log 2$", "$\\log_2 x = \\log_{10}x \\div \\log_{10}2$"],
        ], { gap: 8 }),
      ], [
        plot({ h: 218, x: [0, 5], y: [-3.6, 3.6], xticks: [], yticks: [[-3, "0"], [3, "1"]], xlabel: "$t$", pad: { l: 44, r: 44, t: 24, b: 10 }, curves: [{ f: (t) => 3 * sent(t), cls: "s2", n: 2400 }] }),
        plot({ h: 218, x: [0, 5], y: [-3.6, 3.6], xticks: [], yticks: [[-3, "00"], [-1, "01"], [1, "10"], [3, "11"]], xlabel: "$t$", pad: { l: 44, r: 44, t: 24, b: 10 }, curves: [{ f: (t) => [3, -1, 1, -3, 3][Math.min(4, Math.floor(t))], cls: "s2", n: 2400 }] }),
      ]),

      example(P5, "Example: two levels or four levels?", "A meter sends <b class='c1'>9600 bit/s</b> over a telephone line with <b class='c1'>B = 3100 Hz</b>.", "the bandwidth for 2 and for 4 levels", [
        ["Variables", T("$R_b = 9600$ bit/s, $M = 2$ or $M = 4$")],
        ["Equation", rule("\\text{a cycle is two symbols: } B_{\\min} = r/2"), "\\cT{r} = \\dfrac{\\cT{R_b}}{\\log_2 \\cH{M}}, \\qquad \\cT{B_{\\min}} = \\dfrac{\\cT{r}}{2} = \\dfrac{\\cT{R_b}}{2\\log_2 \\cH{M}}"],
        ["2 levels", "\\log_2 2 = 1: \\quad \\cT{B_{\\min}} = \\dfrac{9600}{2 \\times 1} = \\cT{4800}\\ \\text{Hz}"],
        ["4 levels", "\\log_2 4 = 2: \\quad \\cT{B_{\\min}} = \\dfrac{9600}{2 \\times 2} = \\cT{2400}\\ \\text{Hz}"],
        ["ans", T("Use 4 levels: 2400 Hz fits into 3100 Hz, and 4800 Hz does not.")],
      ], plot({ h: 320, x: [0, 5.4], y: [0, 3], xaxis: "bottom", xticks: [0, [2.4, "2.4"], [3.1, "3.1"], [4.8, "4.8"]], yticks: [], grid: false, xlabel: "kHz", pad: { l: 24, r: 66, t: 20, b: 42 }, curves: [{ f: () => 3, x: [0, 3.1], cls: "none", fill: "f1" }], vlines: [[3.1, "s1 pl-dash"]], spans: [[0, 4.8, 1.9, 2, ""], [0, 2.4, 0.7, 3, "4 levels"]], labels: [[0.15, 2.95, "the telephone line", "tl", "c1"], [4, 1.95, "2 levels", "b", "c2"]] }), { gap: 14, show: [[0, 4]] }),

      concept(P5, "Noise limits the number of levels", [
        FL([
          ["Limit", T("Noise moves each level up and down. Two levels must be farther apart than the noise voltage.")],
          ["Range", T("Voltage goes with $\\sqrt{\\text{power}}$. The signal and the noise together have the power $S + N$. So the voltage has the range $\\sqrt{S + N}$.")],
          ["Divide", T("Divide this range by the noise voltage $\\sqrt{N}$:"), "\\cH{M} = \\dfrac{\\sqrt{\\cH{S} + N}}{\\sqrt{N}} = \\sqrt{\\dfrac{\\cH{S} + N}{N}}"],
        ], { labelw: 92, gap: 16 }),
        KEY("\\cH{M} = \\sqrt{1 + \\dfrac{\\cH{S}}{N}} \\quad \\text{levels}", { tone: "ans" }),
        T("Example: $S = 15$ mW and $N = 1$ mW. Then $M = \\sqrt{1 + 15} = \\sqrt{16} = 4$ levels."),
      ], [
        plot({ h: 240, x: [0, 5], y: [-5, 7], xticks: [], yticks: [-3, -1, 1, 3].map((v) => [v, ""]), xlabel: "$t$", pad: { l: 24, r: 44, t: 16, b: 8 }, curves: [{ f: (t) => [3, -1, 1, -3, 3][Math.min(4, Math.floor(t))] + 0.2 * fn(nz2, 0, 5)(t), cls: "s2 pl-thin", n: N }], labels: [[0.1, 7.3, "little noise: 4 levels", "tl"]] }),
        plot({ h: 240, x: [0, 5], y: [-5, 7], xticks: [], yticks: [-3, 3].map((v) => [v, ""]), xlabel: "$t$", pad: { l: 24, r: 44, t: 16, b: 8 }, curves: [{ f: (t) => [3, -3, 3, -3, 3][Math.min(4, Math.floor(t))] + 0.75 * fn(nz2, 0, 5)(t), cls: "s2 pl-thin", n: N }], labels: [[0.1, 7.3, "more noise: 2 levels", "tl"]] }),
      ]),

      concept(P5, "From the levels to the highest bit rate", [
        FL([
          ["Symbols", T("The channel needs $B \\ge r/2$. So the largest symbol rate is $r = 2B$.")],
          ["Bit rate", "\\cT{R_b} = \\cT{r}\\log_2 \\cH{M} = 2\\cT{B}\\log_2\\sqrt{1 + \\cH{S}/N}"],
          ["Root", T("The logarithm of a root is half as large, $\\log_2\\sqrt{x} = \\tfrac{1}{2}\\log_2 x$:"), "\\cT{R_b} = \\cancel{2}\\,\\cT{B} \\times \\cancel{\\tfrac{1}{2}}\\,\\log_2(1 + \\cH{S}/N)"],
        ], { labelw: 104, gap: 18 }),
        KEY("\\cR{C} = \\cT{B}\\log_2\\Big(1 + \\dfrac{\\cH{S}}{N}\\Big) \\quad \\text{bit/s}", { tone: "ans" }),
        T("$C$ is the <b>channel capacity</b>: the highest bit rate without errors (Claude Shannon, 1948). Use $S/N$ as a ratio, not in dB."),
      ], [
        plot({ h: 256, x: [0, 34], y: [0, 6.2], xaxis: "bottom", xticks: [0, [15, "15"], 30], yticks: [2, [4, "4"]], xlabel: "$S/N$", ylabel: "$C$ (kb/s), for $B = 1000$ Hz", pad: { l: 44, r: 72, t: 34, b: 42 }, curves: [{ f: (x) => log2(1 + x), cls: "s3" }], dots: [[15, 4, "f2 s2"]] }),
        T("Example: $B = 1000$ Hz and $S/N = 15$.<br>Symbols: $r = 2 \\times 1000 = 2000$ per second.<br>4 levels carry $\\log_2 4 = 2$ bits, so<br>$R_b = 2000 \\times 2 = 4000$ bit/s."),
        T("The formula gives the same:<br>$C = 1000 \\times \\log_2 16 = 4000$ bit/s.", { style: { paddingBottom: "6px" } }),
      ]),

      concept(P5, "More power or more bandwidth?", DEF([
        ["1", 0, "The start: $B = 1$ MHz and $S/N = 1000$", "$C = 1 \\times \\log_2 1001 = 9.97$ Mb/s"],
        ["$S$", 2, "Two times the signal power", "$S/N = 2 \\times 1000$, so $C = \\log_2 2001 = 10.97$ Mb/s.<br>$10.97/9.97 = 1.10$: only 10% more"],
        ["$B$", 1, "Two times the bandwidth", "The noise doubles too: $S/N = 1000/2 = 500$.<br>$\\log_2 501 = 8.97$, so $C = 2 \\times 8.97 = 17.9$ Mb/s.<br>$17.9/9.97 = 1.80$: 80% more"],
      ], { rowh: 140, gap: 12 }), plot({ h: 444, x: [0, 2.4], y: [0, 24], xaxis: "bottom", xticks: [[1, "now"], [2, "× 2"]], yticks: [10, 20], xlabel: "$S$", ylabel: "$C$ (Mb/s)", pad: { l: 52, r: 44, t: 34, b: 42 },
        curves: [{ f: (x) => log2(1 + 1000 * x), cls: "s2", n: 1200 }, { f: (x) => 2 * log2(1 + 500 * x), cls: "s1", n: 1200 }], dots: [[1, 9.97, "f0 s0"], [2, 10.97, "f2 s2"], [1, 17.94, "f1 s1"]], labels: [[1, 9.2, "9.97", "t"], [2, 10.2, "10.97", "t", "c2"], [1, 18.8, "17.9", "b", "c1"], [2.4, 20.6, "2 MHz", "br", "c1"], [2.4, 11.8, "1 MHz", "br", "c2"]] }),
      { top: [T("The capacity is $\\cR{C} = \\cT{B}\\log_2(1 + \\cH{S}/N)$, with $S/N$ as a ratio.")], bottom: [T("A fast system therefore uses a wide band. One 5G channel can be 100 MHz wide.")] }),

      example(P5, "Example: the capacity of a telephone line", "A telephone line has <b class='c1'>B = 3100 Hz</b> and an SNR of <b class='c2'>30 dB</b>.", "the highest bit rate without errors", [
        ["Variables", T("$B = 3100$ Hz, $\\SNR_{\\text{dB}} = 30$ dB")],
        ["Equation", "\\dfrac{\\cH{S}}{N} = 10^{\\,\\SNR_{\\text{dB}}/10}, \\quad \\cR{C} = \\cT{B}\\log_2\\Big(1 + \\dfrac{\\cH{S}}{N}\\Big)"],
        ["Substitute", "\\dfrac{\\cH{S}}{N} = 10^{\\,30/10} = \\cH{1000}, \\; \\cR{C} = 3100\\,\\log_2 1001"],
        ["Calculate", "\\log_2 1001 = \\dfrac{\\log_{10}1001}{\\log_{10}2} = 9.97", "\\cR{C} = 3100 \\times 9.97 = \\cR{30\\,900}"],
        ["ans", T("30 900 bit/s, or 30.9 kb/s")],
      ], plot({ h: 330, x: [0, 40], y: [0, 14], xaxis: "bottom", xticks: [0, 10, 20, 30, 40], yticks: [[5, "5"], [10, "10"]], xlabel: "dB", ylabel: "bits per second in each hertz", pad: { l: 52, r: 56, t: 34, b: 42 }, curves: [{ f: (d) => log2(1 + Math.pow(10, d / 10)), cls: "s3" }], dots: [[30, 9.97, "f3 s3"]], labels: [[29, 10.3, "9.97", "br", "c3"]] }), { show: [[0, 4]] }),

      example(P5, "Example: the SNR for a bit rate", "A channel with <b class='c1'>B = 3 kHz</b> must carry <b class='c1'>30 kb/s</b>.", "the smallest SNR in dB", [
        ["Variables", T("$B = 3000$ Hz, $C = 30\\,000$ bit/s")],
        ["Equation", "\\cR{C} = \\cT{B}\\log_2(1 + \\cH{S}/N)"],
        ["Divide", T("Divide both sides by $B$:"), "\\log_2(1 + \\cH{S}/N) = \\cR{C}/\\cT{B}"],
        ["Power of 2", T("$\\log_2 x = y$ means $x = 2^{\\,y}$. Then subtract 1:"), "1 + \\cH{S}/N = 2^{\\,\\cR{C}/\\cT{B}} \\;\\;\\to\\;\\; \\cH{S}/N = 2^{\\,\\cR{C}/\\cT{B}} - 1"],
        ["Substitute", "\\cH{S}/N = 2^{\\,30\\,000/3000} - 1 = 2^{10} - 1"],
        ["Calculate", "\\cH{S}/N = 1024 - 1 = \\cH{1023}", "10\\log_{10}1023 = \\cH{30.1}\\ \\text{dB}"],
        ["ans", T("At least 30.1 dB")],
      ], plot({ h: 330, x: [0, 40], y: [0, 14], xaxis: "bottom", xticks: [0, 10, 20, [30.1, "30.1"]], yticks: [[5, "5"], [10, "10"]], xlabel: "dB", ylabel: "$C/B$", pad: { l: 52, r: 56, t: 34, b: 42 }, curves: [{ f: (d) => log2(1 + Math.pow(10, d / 10)), cls: "s3" }], dots: [[30.1, 10, "f2 s2"]], vlines: [[30.1, "s2 pl-dash"]], hlines: [[10, "s3 pl-dash"]] }), { gap: 6, show: [[0, 6]] }),

      example(P5, "Example: can this link carry the video?", "Signal <b class='c2'>−70 dBm</b>, noise <b>−95 dBm</b>, <b class='c1'>B = 200 kHz</b>. The video needs <b class='c1'>2 Mb/s</b>.", "the capacity: is it enough?", [
        ["Variables", T("$S = -70$, $N = -95$ dBm, $B = 200$ kHz")],
        ["Equation", "\\SNR_{\\text{dB}} = \\cH{S} - N, \\qquad \\dfrac{\\cH{S}}{N} = 10^{\\,\\SNR_{\\text{dB}}/10}", "\\cR{C} = \\cT{B}\\log_2(1 + \\cH{S}/N)"],
        ["Substitute", "\\SNR_{\\text{dB}} = -70 - (-95) = \\cH{25}\\ \\text{dB}", "\\cR{C} = 200\\,000\\,\\log_2(1 + 10^{\\,2.5})"],
        ["Calculate", "1 + 10^{\\,2.5} = 1 + 316 = 317", "\\log_2 317 = \\log_{10}317 \\div \\log_{10}2 = 8.31", "\\cR{C} = 200\\,000 \\times 8.31 = \\cR{1.66}\\ \\text{Mb/s}"],
        ["ans", T("No: 1.66 Mb/s is less than 2 Mb/s")],
      ], plot({ h: 320, x: [0, 2.4], y: [0, 3], xaxis: "bottom", xticks: [0, 1, 2], yticks: [], grid: false, xlabel: "Mb/s", pad: { l: 24, r: 84, t: 20, b: 42 }, spans: [[0, 2, 2, 2, "the video"], [0, 1.66, 0.8, 3, "the capacity"]] }), { gap: 11, show: [[0, 4]] }),

      QUICK(P5, "noise, levels and bit rate", [
        ["A signal of −60 dBm arrives with a noise of −90 dBm. Find the SNR in dB and as a ratio.", "\\SNR_{\\text{dB}} = -60 - (-90) = \\cH{30}\\ \\text{dB}", "\\dfrac{\\cH{S}}{N} = 10^{30/10} = 10^3 = \\cH{1000}"],
        ["A channel has $B = 1$ MHz and $S/N = 1000$. Find the capacity.", "\\cR{C} = \\cT{B}\\log_2\\Big(1 + \\dfrac{\\cH{S}}{N}\\Big) = 10^6 \\times \\log_2 1001", "\\log_2 1001 = \\dfrac{\\log_{10}1001}{\\log_{10}2} = \\dfrac{3.000}{0.301} = 9.97", "\\cR{C} = 9.97 \\times 10^6\\ \\text{bit/s} = \\cR{9.97}\\ \\text{Mb/s}"],
        ["A cable has $B = 4$ kHz, and the symbols have 32 levels. Find the highest bit rate without noise.", "\\cT{r} = 2\\cT{B} = 2 \\times 4000 = \\cT{8000}\\ \\text{symbols/s}", "\\log_2 32 = 5\\ \\text{bits, because } 2^5 = 32", "\\cT{R_b} = 8000 \\times 5 = 40\\,000\\ \\text{bit/s} = \\cT{40}\\ \\text{kb/s}"],
        ["An analog link has 8 sections. The signal is 1 mW, and each section adds 0.5 µW of noise. Find the SNR at the end.", "N = 8 \\times 0.5 = 4\\ \\text{µW}", "\\dfrac{\\cH{S}}{N} = \\dfrac{1000\\ \\text{µW}}{4\\ \\text{µW}} = 250", "10\\log_{10}250 = 10 \\times 2.40 = \\cH{24}\\ \\text{dB}"],
      ]),

      inClass(3, 1, 2, practice(P5, "Practice: four statements", "A student writes: (a) a digital signal always needs less bandwidth than the analog signal of the same speech, (b) an amplifier in the middle of an analog link improves the SNR, (c) a digital repeater removes noise of any size, and (d) a digital link can be longer than an analog link of the same quality. Which statements are wrong, and why?", [
        ["", T("Wrong: each value becomes several bits, so it needs more, unless it is compressed.")],
        ["", T("Wrong: it amplifies the signal and the noise equally.")],
        ["", T("Wrong: noise that crosses 0 V gives a bit error.")],
        ["", T("Right: each repeater sends clean pulses, so the noise does not add up.")],
      ], [
        mini(78, { curves: [{ f: msg, cls: "s0" }] }),
        mini(78, { curves: [{ f: (t) => msg(t) + 0.2 * fn(nz2, 0, 5)(t), cls: "s0 pl-thin", n: N }] }),
        mini(78, { curves: [{ f: wave5((v, i) => 0.7 * soft[i] + 0.42 * nz[i]), cls: "s0 pl-thin", n: N }] }),
        mini(78, { curves: [{ f: sent, cls: "s0", n: 2400 }] }),
      ], { labelw: 0, letters: true, rowh: 78, gap: 8 })),

      inClass(3, 2, 2, practice(P5, "Practice: Wi-Fi in the next room", "Near a Wi-Fi router, the SNR is 35 dB in a channel of 20 MHz. A wall and the distance to the next room weaken the signal by 20 dB. The noise stays the same. Find the highest bit rate in both rooms. How many times weaker is the signal, and how many times slower is the link?", [
        ["Variables", T("$B = 20$ MHz. SNR: 35 and $35 - 20 = 15$ dB")],
        ["Equation", "\\cH{S}/N = 10^{\\,\\SNR_{\\text{dB}}/10}, \\quad \\cR{C} = \\cT{B}\\log_2(1 + \\cH{S}/N)", rule("\\log_2 x = \\log_{10}x \\div \\log_{10}2")],
        ["Near", "\\cH{S}/N = 10^{\\,35/10} = 3162, \\quad \\log_2 3163 = 11.63", "\\cR{C} = 20 \\times 11.63 = \\cR{233}\\ \\text{Mb/s}"],
        ["Next room", "\\cH{S}/N = 10^{\\,15/10} = 31.6, \\quad \\log_2 32.6 = 5.03", "\\cR{C} = 20 \\times 5.03 = \\cR{101}\\ \\text{Mb/s}"],
        ["ans", T("$10^{\\,20/10} = 100$ times weaker, but only $233/101 = 2.3$ times slower")],
      ], plot({ h: 320, x: [0, 3], y: [0, 42], xaxis: "bottom", xticks: [[0.8, "near"], [2.2, "next room"]], yticks: [15, 35], ylabel: "SNR (dB)", pad: { l: 52, r: 30, t: 34, b: 42 }, curves: [{ f: () => 35, x: [0.4, 1.2], cls: "s2", fill: "f2" }, { f: () => 15, x: [1.8, 2.6], cls: "s2", fill: "f2" }] }), { gap: 7 })),

      /* ---------------- 6. Modulation and antennas ---------------- */
      divider(P6, { x: [0, 2], y: [-1.8, 1.8], curves: [{ f: am, cls: "s1 pl-thin", n: 1600 }, { f: (t) => 1 + 0.55 * mSin(t), cls: "s2 pl-dash" }, { f: (t) => -1 - 0.55 * mSin(t), cls: "s2 pl-dash" }] }),

      concept(P6, "Three reasons for a carrier", DEF([
        ["1", 0, "The antenna becomes short", "A good antenna is 25 km long for a voice of 3 kHz, but only 75 cm for a carrier of 100 MHz. The slides on antennas calculate both."],
        ["2", 0, "Many stations can work at the same time", "Each station has its own carrier frequency. A filter in the receiver selects one station."],
        ["3", 0, "The signal fits into the channel", "Many channels pass only high frequencies. The carrier moves the message to a band that passes."],
      ], { rowh: 140, gap: 14 }), [
        W("antenna", { key: "fm", w: FW, h: 140, L: 55 }),
        mini(144, { x: [0, 10], y: [0, 1.4], xlabel: "$f$", pad: { l: 10, r: 40, t: 14, b: 38 }, xticks: [[2, "1"], [4, "2"], [6, "3"], [8, "4"]], yaxisLine: false, curves: [2, 4, 6, 8].map((f0, k) => ({ f: (f) => 0.72 * station(f0, 0.75)(f), x: [f0 - 0.75, f0 + 0.75], cls: "s" + (k === 1 ? 2 : "d"), fill: "f" + (k === 1 ? 2 : "d") })).concat({ f: (f) => (abs(f - 4) < 0.92 ? 1.2 : 0), x: [3, 5], cls: "s3 pl-dash", n: 1200 }), labels: [[5.2, 1.4, "filter", "tl", "c3"]] }),
        mini(144, { x: [0, 10], y: [0, 1.4], xlabel: "$f$", pad: { l: 10, r: 40, t: 14, b: 38 }, xticks: [[7.4, "$f_c$"]], curves: [{ f: (f) => Math.max(0, 1 - f / 1.1), x: [0, 1.1], cls: "s0", fill: "f0" }, { f: (f) => Math.max(0, 1 - abs(f - 7.4) / 1.1), x: [6.2, 8.6], cls: "s2", fill: "f2" }, { f: (f) => (abs(f - 7.4) < 1.5 ? 1.2 : 0), x: [5.7, 9.1], cls: "s1 pl-dash", n: 1200 }], arrows: [[1.4, 0.6, 5.5, 0.6, 2]], labels: [[0.3, 1.4, "message", "tl"]] }),
      ], { top: [T("<b>Modulation</b> puts a message on a carrier. <b>Demodulation</b> in the receiver takes it out again.")] }),

      concept(P6, "AM, FM and PM", DEF([
        ["$m$", 0, "The message $m(t)$", "It changes one of the three quantities of the carrier."],
        ["$A_c$", 2, "Amplitude modulation (AM)", "The height of the carrier follows $m(t)$. The circuit is simple, but noise also changes the height."],
        ["$f_c$", 1, "Frequency modulation (FM)", "The frequency is highest where $m(t)$ is largest. Less noise, but more bandwidth than AM."],
        ["$\\phi$", 4, "Phase modulation (PM)", "The phase follows $m(t)$. The waves are closest together where $m(t)$ rises fastest."],
      ], { rowh: 112, gap: 10 }), [
        mini(112, { x: [0, 2], y: [-1.3, 1.3], curves: [{ f: mSin, cls: "s0" }] }),
        mini(112, { x: [0, 2], y: [-1.7, 1.7], curves: [{ f: am, cls: "s2 pl-thin", n: 1600 }, { f: (t) => 1 + 0.55 * mSin(t), cls: "sd pl-dash pl-thin" }] }),
        mini(112, { x: [0, 2], y: [-1.3, 1.3], curves: [{ f: fm, cls: "s1 pl-thin", n: 1800 }] }),
        mini(112, { x: [0, 2], y: [-1.3, 1.3], curves: [{ f: pm, cls: "s4 pl-thin", n: 1800 }] }),
      ], { top: [T("The carrier is $\\cH{A_c}\\cos(2\\pi \\cT{f_c} t + \\cS{\\phi})$: an amplitude, a frequency and a phase.")] }),

      example(P6, "Example: count the AM stations", "AM radio in Thailand has the band <b class='c1'>526.5 to 1606.5 kHz</b>. Each station gets a channel of <b class='c1'>9 kHz</b>.", "the channels, and the first carrier", [
        ["Variables", T("$f_1 = 526.5$ kHz, $f_2 = 1606.5$ kHz")],
        ["Channels", "\\dfrac{\\cT{f_2} - \\cT{f_1}}{9\\ \\text{kHz}} = \\dfrac{1606.5 - 526.5}{9} = 120"],
        ["Carrier", T("It stands in the middle of its channel:"), "\\cT{f_1} + \\dfrac{9}{2} = 526.5 + 4.5 = \\cT{531}\\ \\text{kHz}"],
        ["ans", T("120 channels. Carriers every 9 kHz: 531, 540, 549 and so on")],
      ], plot({ h: 300, x: [524, 560], y: [0, 1.6], xaxis: "bottom", xticks: [531, 540, 549], yticks: [], grid: false, yaxisLine: false, xlabel: "kHz", pad: { l: 14, r: 62, t: 20, b: 42 }, curves: [531, 540, 549].map((f0, k) => ({ f: station(f0, 4.2), x: [f0 - 4.5, f0 + 4.5], cls: "s" + (k === 0 ? 2 : "d"), fill: "f" + (k === 0 ? 2 : "d") })), spans: [[526.5, 535.5, 1.25, 1, "9 kHz"]] })),

      concept(P6, "Wavelength", [
        FL([
          ["Time", T("One cycle of the wave lasts $1/f$.")],
          ["Distance", T("In this time, the wave moves by one wavelength $\\lambda$ at the speed of light $c$. Distance = speed × time:")],
        ], { labelw: 110 }),
        KEY("\\cT{\\lambda} = c \\times \\dfrac{1}{\\cT{f}} = \\dfrac{c}{\\cT{f}}", { tone: "ans" }),
        DEF([
          ["$\\lambda$", 1, "Wavelength, in m", "The distance between two peaks of the wave"],
          ["$c$", 0, "Speed of light", "$3 \\times 10^8$ m/s in air and in free space"],
        ], { gap: 14 }),
        T("100 MHz: $\\lambda = 3 \\times 10^8 / 10^8 = 3$ m. 200 MHz: half of it."),
      ], [
        plot({ h: 226, x: [0, 8], y: [-1.3, 2], xticks: [], yticks: [], grid: false, xlabel: "m", ylabel: "100 MHz", pad: { l: 20, r: 44, t: 18, b: 10 }, curves: [{ f: (x) => cos(TAU * x / 3), cls: "s1" }], spans: [[3, 6, 1.35, 1, "$\\lambda = 3$ m"]] }),
        plot({ h: 226, x: [0, 8], y: [-1.3, 2], xticks: [], yticks: [], grid: false, xlabel: "m", ylabel: "200 MHz", pad: { l: 20, r: 44, t: 18, b: 10 }, curves: [{ f: (x) => cos(TAU * x / 1.5), cls: "s1" }], spans: [[4.5, 6, 1.35, 1, "$\\lambda = 1.5$ m"]] }),
      ]),

      concept(P6, "Antenna size at four frequencies", DEF([
        ["1", 1, "AM radio, 1 MHz", "$\\lambda/4 = 3 \\times 10^8/(4 \\times 10^6) = 75$ m,<br>next to a building of 60 m"],
        ["2", 1, "FM radio, 100 MHz", "$\\lambda/4 = 3 \\times 10^8/(4 \\times 10^8) = 0.75$ m,<br>next to a person"],
        ["3", 1, "Mobile phone, 900 MHz", "$\\lambda/4 = 3 \\times 10^8/(4 \\times 9 \\times 10^8) = 0.083$ m = 8.3 cm,<br>next to a phone of 15 cm"],
        ["4", 1, "Wi-Fi, 2.4 GHz", "$\\lambda/4 = 3 \\times 10^8/(4 \\times 2.4 \\times 10^9) = 0.031$ m = 3.1 cm,<br>next to a coin of 2.6 cm"],
      ], { rowh: 100, gap: 10 }), ["am", "fm", "mob", "wifi"].map((key) => W("antenna", { key, w: FW, h: 100, L: 42 })), { top: [T("Orange: an antenna of $\\lambda/4 = c/(4f)$, with $c = 3 \\times 10^8$ m/s. Blue: the wave that it sends.")],
        bottom: [T("Without a carrier, a voice of 3 kHz needs $\\lambda/4 = 3 \\times 10^8/(4 \\times 3000) = 25\\,000$ m = 25 km, too long to build.")] }),

      picture(P6, "Two real antennas", DEF([
        ["1", 1, "AM mast, 1430 kHz", "$\\lambda/4 = c/(4f) = 52$ m. The whole steel mast is the antenna. It is 61 m high, close to $\\lambda/4$."],
        ["2", 1, "Wi-Fi antenna, 2.4 GHz", "$\\lambda/4 = c/(4f) = 3.1$ cm. The antenna is on the small green board at the top."],
      ], { gap: 20 }), G([IMG("img/ch01/ant-am-mast.jpg", { w: 200, h: 423, alt: "AM broadcast mast of station KBRC" }), IMG("img/ch01/ant-wifi-pcb.jpg", { w: 428, h: 322, alt: "Wi-Fi antenna on a printed circuit board, connected to a Wi-Fi module" })], { gap: 24 }),
      [SRC("https://commons.wikimedia.org/wiki/File:KBRC_antenna_tower.jpg", "Chetvorno, public domain", { lab: "Left" }),
        SRC("https://commons.wikimedia.org/wiki/File:Wi-Fi_network_card_by_Askey_Computers_with_Wi-Fi_Antenna_by_Amphenol-9712.jpg", "Raimond Spekking, CC BY-SA 4.0", { lab: "Right" })]),

      concept(P6, "Why a quarter wavelength?", DEF([
        ["1", 0, "Resonance", "At $\\lambda/4$, the inductance and the capacitance of the wire cancel, as in a series LC circuit. A large current flows, and the wire radiates well."],
        ["2", 0, "Ground plane", "A car roof or the earth acts as a mirror. The wire and its image work like an antenna of $\\lambda/4 + \\lambda/4 = \\lambda/2$."],
        ["3", 0, "Little reflection", "A $\\lambda/2$ antenna has about 73 Ω. Here only the upper half radiates, so it has half of this, about 36 Ω. This is close to a 50 Ω cable, so little power returns to the transmitter."],
      ], { gap: 16 }), W("monopole", { w: FW, h: 440 })),

      { kind: "concept", part: P6, title: "Choose the antenna",
        blocks: [TB(["Antenna", "Strengths", "Limits", "Typical use"], [
          ["$\\lambda/4$ monopole", "Short, about 36 Ω", "It needs a ground plane.", "Car roofs, hand-held radios, AM masts"],
          ["$\\lambda/2$ dipole", "No ground plane needed, about 73 Ω", "Two times as long", "FM and TV antennas, base stations"],
          ["Shorter than $\\lambda/4$", "It fits into a small device.", "It needs a coil, wastes power, and has a narrow bandwidth.", "Phones, car keys, AM receivers"],
          ["Longer than $\\lambda/2$", "Up to $5\\lambda/8$: more power to the horizon", "When much longer, the radiation splits into several beams.", "Radios in vehicles"],
        ], { full: true, widths: [210, 310, 320, 280] }),
        T("Choose $\\lambda/4$ above a metal surface and $\\lambda/2$ without one. Choose a shorter antenna only when there is no space: a short wire acts as a capacitance, and a coil must cancel it.")] },

      example(P6, "Example: one antenna for all FM stations", "A car has one fixed $\\lambda/4$ antenna for the whole FM band, <b class='c1'>88 to 108 MHz</b>.", "its length, and the largest error", [
        ["Variables", T("The middle: $f = (88 + 108)/2 = 98$ MHz")],
        ["Equation", "\\cT{\\lambda} = c/\\cT{f}, \\qquad \\cT{\\lambda}/4 = c/(4\\cT{f})"],
        ["Length", "\\dfrac{\\cT{\\lambda}}{4} = \\dfrac{3 \\times 10^8}{4 \\times 98 \\times 10^6} = \\cT{0.765}\\ \\text{m}"],
        ["88 MHz", "\\dfrac{3 \\times 10^8}{4 \\times 88 \\times 10^6} = 0.852\\ \\text{m}, \\;\\; \\dfrac{85.2 - 76.5}{76.5} = 0.11"],
        ["108 MHz", "\\dfrac{3 \\times 10^8}{4 \\times 108 \\times 10^6} = 0.694\\ \\text{m}, \\;\\; \\dfrac{76.5 - 69.4}{76.5} = 0.09"],
        ["ans", T("76.5 cm. The largest error is 11%, and every station is still received.")],
      ], [plot({ h: 320, x: [84, 112], y: [60, 92], xaxis: "bottom", xticks: [88, 98, 108], yticks: [[69.4, "69.4"], [76.5, "76.5"], [85.2, "85.2"]], xlabel: "MHz", ylabel: "$\\lambda/4$ (cm)", pad: { l: 66, r: 70, t: 34, b: 42 }, curves: [{ f: (f) => 7500 / f, cls: "s1" }], dots: [[98, 76.53, "f3 s3"], [88, 85.2, "f1 s1"], [108, 69.4, "f1 s1"]] }), T("At both ends, the antenna is a little off resonance, so it reflects more of the power. The rest is enough for an FM receiver.")], { gap: 14, show: [[0, 5], [1, 5]] }),

      example(P6, "Example: a 27 MHz radio on a car", "A radio works at <b class='c1'>27 MHz</b>. The antenna on the roof of the car may be <b class='c1'>1.2 m</b> long at most.", "a suitable antenna", [
        ["Variables", T("$f = 27$ MHz, 1.2 m at most, metal roof")],
        ["Equation", "\\dfrac{\\cT{\\lambda}}{4} = \\dfrac{c}{4\\cT{f}}"],
        ["Substitute", "\\dfrac{\\cT{\\lambda}}{4} = \\dfrac{3 \\times 10^8}{4 \\times 27 \\times 10^6}"],
        ["Calculate", "\\dfrac{\\cT{\\lambda}}{4} = \\cT{2.78}\\ \\text{m}"],
        ["Compare", T("Too long, and a dipole is two times as long. A short wire acts as a capacitance, and a coil cancels it.")],
        ["ans", T("A 1.2 m antenna with a coil")],
      ], plot({ h: 320, x: [0, 4], y: [0, 3.2], xaxis: "bottom", xticks: [[1, "$\\lambda/4$"], [2.8, "with a coil"]], yticks: [[1.2, "1.2"], [2.78, "2.78"]], ylabel: "m", pad: { l: 62, r: 30, t: 34, b: 42 }, rises: [[1, 0, 2.78, "1", ""], [2.8, 0, 1.2, "3", ""]] }), { gap: 16, show: [[0, 5]] }),

      QUICK(P6, "antennas and channels", [
        ["Find the length of a quarter-wave antenna for 150 MHz.", "\\cT{\\lambda} = \\dfrac{c}{\\cT{f}} = \\dfrac{3 \\times 10^8}{150 \\times 10^6} = \\cT{2}\\ \\text{m}", "\\dfrac{\\cT{\\lambda}}{4} = \\dfrac{2}{4} = \\cT{0.5}\\ \\text{m}"],
        ["A quarter-wave antenna is 25 cm long. Find its frequency.", "\\cT{\\lambda} = 4 \\times 0.25 = \\cT{1}\\ \\text{m}", "\\cT{f} = \\dfrac{c}{\\cT{\\lambda}} = \\dfrac{3 \\times 10^8}{1} = \\cT{300}\\ \\text{MHz}"],
        ["Find the length of a quarter-wave antenna for a tone of 3 kHz, without a carrier.", "\\cT{\\lambda} = \\dfrac{3 \\times 10^8}{3000} = 100\\,000\\ \\text{m} = 100\\ \\text{km}", "\\dfrac{\\cT{\\lambda}}{4} = \\cT{25}\\ \\text{km: too long, so use a carrier}"],
        ["A band is 2 MHz wide, and one channel needs 25 kHz. How many full-duplex calls are possible?", "\\dfrac{2000\\ \\text{kHz}}{25\\ \\text{kHz}} = 80\\ \\text{channels}", T("Each call needs two channels: $80/2 = 40$ calls")],
      ]),

      /* ---------------- 7. Frequency bands ---------------- */
      divider(P7, { x: [0, 10], y: [0, 1.5], xaxis: "bottom", yaxisLine: false, curves: [1, 3, 5, 7, 9].map((f0, k) => ({ f: station(f0, 0.85), x: [f0 - 0.85, f0 + 0.85], cls: "s" + [1, 2, 3, 4, 1][k], fill: "f" + [1, 2, 3, 4, 1][k] })) }),

      { kind: "concept", part: P7, title: "The names of the radio bands",
        blocks: [TB(["Band", "Full name", "Frequency", "Wavelength", "Typical use"], [
          ["VLF", "Very low frequency", "3–30 kHz", "100–10 km", "Submarines"],
          ["LF", "Low frequency", "30–300 kHz", "10–1 km", "Power line carrier"],
          ["MF", "Medium frequency", "0.3–3 MHz", "1 km–100 m", "AM radio"],
          ["HF", "High frequency", "3–30 MHz", "100–10 m", "Ships, shortwave radio"],
          ["VHF", "Very high frequency", "30–300 MHz", "10–1 m", "FM radio, aircraft"],
          ["UHF", "Ultra high frequency", "0.3–3 GHz", "1 m–10 cm", "TV, phones, Wi-Fi, GPS"],
          ["SHF", "Super high frequency", "3–30 GHz", "10–1 cm", "Satellites, microwave links"],
          ["EHF", "Extremely high frequency", "30–300 GHz", "10–1 mm", "Car radar, short fast links"],
        ], { full: true, center: [0], widths: [84, 334, 180, 172, 350] }),
        T("Each band ends at ten times its first frequency. The wavelength is $c/f$. At 3 kHz, this is $3 \\times 10^8/3000 = 10^5$ m, or 100 km. The ITU (International Telecommunication Union) chose the names. GPS is the Global Positioning System.")] },

      { kind: "visual", part: P7, title: "Where the services are",
        blocks: [
          T("Each step of the scale is a factor of 10. On the website, the slider moves the marker."),
          W("spectrumBar", { f: 1e8 }),
        ] },

      concept(P7, "Three paths of a radio wave", DEF([
        ["1", 0, "Ground wave: below about 3 MHz", "The wave follows the earth for hundreds of kilometres. AM radio uses it."],
        ["2", 0, "Sky wave: about 3 to 30 MHz", "The ionosphere, a layer of charged gas high above the earth, sends the wave back. It reaches other continents."],
        ["3", 0, "Line of sight: above about 30 MHz", "The wave passes through the ionosphere and goes straight. Hills and the curve of the earth stop it. FM, mobile phones and satellites use it."],
      ], { rowh: 160, gap: 14 }), ["ground", "sky", "sight"].map((kind) => W("wavePath", { kind, w: FW, h: 160 }))),

      { kind: "concept", part: P7, title: "Choose the band",
        blocks: [TB(["", "Low: LF and MF", "Middle: VHF and UHF", "High: SHF and EHF"], [
          ["Frequency", "30 kHz to 3 MHz", "30 MHz to 3 GHz", "3 to 300 GHz"],
          ["Antenna, $\\lambda/4$", "75 m at 1 MHz", "7.5 cm at 1 GHz", "7.5 mm at 10 GHz"],
          ["Bandwidth", "Small, 3 MHz in all: speech, slow data", "Medium, 3 GHz in all: TV, mobile data", "Large, 300 GHz in all: up to many Gb/s"],
          ["Range", "Hundreds of kilometres", "Up to tens of kilometres", "A clear path; rain weakens the signal"],
          ["Obstacles", "It passes hills and buildings.", "It passes some walls.", "Walls and trees stop it."],
          ["Example", "AM radio", "Mobile phones, Wi-Fi", "Satellite TV, microwave links"],
        ], { full: true, widths: [160, 310, 310, 340] }),
        T("Choose a low band for a long range, a high band for a high bit rate over a clear path, and a middle band when both matter.")] },

      concept(P7, "Who gives out the frequencies", DEF([
        ["1", 0, "The world: ITU", "The Radio Regulations divide the world into three regions. Thailand is in Region 3."],
        ["2", 0, "Each country", "It has its own table, which shows the service that may use each band."],
        ["3", 0, "Thailand: NBTC", "The National Broadcasting and Telecommunications Commission gives licences and sells the mobile bands by auction."],
      ], { gap: 16 }), [
        IMG("img/ch01/itu-regions.png", { w: FW, h: 220, alt: "World map of the three regions of the International Telecommunication Union" }),
        T("Blue: Region 2. Yellow: Region 1.<br>Purple: Region 3, with Thailand."),
      ], { top: [T("Two transmitters on one frequency disturb each other, so every country controls the frequencies.")],
        src: [SRC("https://commons.wikimedia.org/wiki/File:International_Telecommunication_Union_region.svg", "public domain")] }),

      picture(P7, "The frequency chart of Thailand", L([
        "Each row is one band, from VLF at the top to EHF at the bottom.",
        "Each colour is one service, for example mobile, broadcasting or satellite.",
        "Two or more services share most bands.",
        "A new system cannot simply take a free frequency: almost every part has an owner.",
      ]), IMG("img/ch01/alloc-th-2022.png", { w: 652, h: 461, alt: "Thailand spectrum allocation chart, NBTC, July 2022" }),
      [SRC("https://www.nbtc.go.th/service/7966/7988/8495/", "National Broadcasting and Telecommunications Commission, 2022")]),

      picture(P7, "Who uses the mobile bands in Thailand", L([
        "470 MHz to 4.2 GHz, in 2023. Each block shows its user.",
        "AWN, TUC and DTN are the companies behind AIS, True and DTAC. NT is National Telecom.",
        "GB is a guard band: an empty part that keeps two users apart.",
      ]), IMG("img/ch01/alloc-th-2023.png", { w: 612, h: 459, alt: "Thailand spectrum map 2023, 470 MHz to 4200 MHz, NBTC" }),
      [SRC("https://www.nbtc.go.th/service/7966/7988/8659/485918/", "National Broadcasting and Telecommunications Commission, 2023")]),

      { kind: "visual", part: P7, title: "Two bands make a phone call full-duplex",
        blocks: [
          IMG("img/ch01/alloc-th-2023-pairs.png", { w: 1120, h: 188, alt: "Detail of the Thailand spectrum map 2023, 1690 MHz to 2200 MHz" }),
          DEF([
            ["1", 1, "The phone sends in the lower band", "1710 to 1785 MHz, or 1920 to 1980 MHz. The phone has little power, and a lower frequency loses less on the way."],
            ["2", 2, "The phone receives in the upper band", "1805 to 1880 MHz, or 2110 to 2170 MHz. Each company has the same block in both bands."],
            ["3", 0, "The gap between them", "A filter needs this gap to keep the strong transmitted signal out of the receiver."],
          ], { gap: 6 }),
        ],
        src: [SRC("https://www.nbtc.go.th/service/7966/7988/8659/485918/", "National Broadcasting and Telecommunications Commission, 2023")] },

      selfStudy(picture(P7, "The frequency chart of the United States", L([
        "The chart of the NTIA (National Telecommunications and Information Administration).",
        "The rows are the same bands, but the colours are different.",
        "AM stations are 10 kHz apart, not 9 kHz as in Thailand.",
        "Wi-Fi at 2.4 GHz uses the channels 1 to 11, not 1 to 13.",
      ]), IMG("img/ch01/alloc-us.png", { w: 652, h: 452, alt: "United States frequency allocation chart, NTIA" }),
      [SRC("https://www.ntia.gov/page/united-states-frequency-allocation-chart", "NTIA, public domain")])),

      selfStudy(picture(P7, "The frequency chart of Japan", L([
        "The chart of the MIC (Ministry of Internal Affairs and Communications).",
        "Japan is in Region 3, like Thailand, but its FM band is 76 to 95 MHz.",
        "Equipment from another country can use the wrong frequencies. Each country therefore tests and approves radio equipment.",
      ]), IMG("img/ch01/alloc-jp.png", { w: 652, h: 462, alt: "Japan frequency assignment chart, MIC" }),
      [SRC("https://www.tele.soumu.go.jp/j/adm/freq/search/myuse/index.htm", "Ministry of Internal Affairs and Communications")])),

      example(P7, "Example: the bands of three devices", "A card reader at <b class='c1'>125 kHz</b>, a GPS satellite at <b class='c1'>1575 MHz</b> and the radar of a car at <b class='c1'>77 GHz</b>", "each wavelength and band", [
        ["Equation", "\\cT{\\lambda} = \\dfrac{c}{\\cT{f}} = \\dfrac{3 \\times 10^8}{\\cT{f}}"],
        ["Reader", "\\cT{\\lambda} = \\dfrac{3 \\times 10^8}{125 \\times 10^3} = \\cT{2400}\\ \\text{m}"],
        ["GPS", "\\cT{\\lambda} = \\dfrac{3 \\times 10^8}{1575 \\times 10^6} = \\cT{0.19}\\ \\text{m}"],
        ["Radar", "\\cT{\\lambda} = \\dfrac{3 \\times 10^8}{77 \\times 10^9} = \\cT{0.0039}\\ \\text{m}"],
        ["ans", T("2.4 km in LF, 19 cm in UHF, and 3.9 mm in EHF")],
      ], W("bandLadder", { w: FW, h: 400, marks: [[125e3, "card reader"], [1575e6, "GPS"], [77e9, "car radar"]] }), { labelw: 140, show: [[0, 5]] }),

      example(P7, "Example: the band of a microwave link", "Two towers stand <b class='c1'>30 km</b> apart with a clear path. The link carries <b class='c1'>1 Gb/s</b> with an SNR of <b class='c2'>30 dB</b>.", "the bandwidth, and a band", [
        ["Variables", T("$C = 10^9$ bit/s, $S/N = 10^{\\,30/10} = 1000$")],
        ["Equation", rule("\\cR{C} = \\cT{B}\\log_2(1 + \\cH{S}/N)"), "\\cT{B} = \\dfrac{\\cR{C}}{\\log_2(1 + \\cH{S}/N)}"],
        ["Substitute", "\\cT{B} = \\dfrac{10^9}{\\log_2 1001} = \\dfrac{10^9}{9.97}"],
        ["Calculate", "\\cT{B} = 1.00 \\times 10^8\\ \\text{Hz} = \\cT{100}\\ \\text{MHz}"],
        ["Compare", T("HF is only 30 − 3 = 27 MHz wide, and UHF is full. Rain stops EHF on 30 km.")],
        ["ans", T("At least 100 MHz, in the SHF band")],
      ], W("bandLadder", { w: FW, h: 400, marks: [[8e9, "SHF: 7 to 8 GHz"]] }), { gap: 10, show: [[0, 5]] }),

      inClass(4, 1, 2, practice(P7, "Practice: a radio without a label", "A repair team finds a hand-held radio without a label. Its antenna is a straight wire of 17 cm. Radios of this size work at 27 MHz, 160 MHz, 446 MHz or 2.4 GHz, and they often have a quarter-wave antenna. At which frequency does this radio work?", [
        ["Variables", T("$\\lambda/4 = 0.17$ m, $c = 3 \\times 10^8$ m/s")],
        ["Equation", "\\cT{\\lambda} = 4 \\times 0.17, \\qquad \\cT{f} = \\dfrac{c}{\\cT{\\lambda}}"],
        ["Substitute", "\\cT{\\lambda} = 0.68\\ \\text{m}, \\qquad \\cT{f} = \\dfrac{3 \\times 10^8}{0.68}"],
        ["Calculate", "\\cT{f} = 4.41 \\times 10^8\\ \\text{Hz} = \\cT{441}\\ \\text{MHz}"],
        ["ans", T("446 MHz is the nearest frequency.")],
      ], plot({ h: 300, x: [0, 3], y: [0, 21], xaxis: "bottom", xticks: [], yticks: [[17, "17"]], ylabel: "cm", pad: { l: 52, r: 30, t: 34, b: 14 }, rises: [[1, 0, 17, "1", "the antenna"]] }))),

      inClass(4, 2, 2, practice(P7, "Practice: choose a band", "Choose a band for each link, and give the reason. (a) A sensor on a farm sends a few readings per hour to a gateway 10 km away. (b) A camera sends 1 Gb/s to a screen in the same room. (c) A ship 2000 km from the coast needs speech contact without a satellite.", [
        ["", T("UHF, for example 920 MHz: an antenna of $c/(4f) = 8$ cm, 10 km of range, and only a little data.")],
        ["", T("EHF, for example 60 GHz: the band is 300 − 30 = 270 GHz wide. A range of one room is enough.")],
        ["", T("HF, for example 8 MHz: the sky wave reaches 2000 km, and speech needs little bandwidth.")],
      ], DRAW(W("bandLadder", { w: FW, h: 376 }), W("bandLadder", { w: FW, h: 376, marks: [[920e6, "(a) farm sensor"], [60e9, "(b) camera"], [8e6, "(c) ship"]] }), { step: 3 }), { labelw: 0, letters: true, rowh: 112, gap: 10 })),

      /* ---------------- 8. Chapter review ---------------- */
      divider(P8, { x: [0, 2], y: [-1.5, 1.5], curves: [{ f: mSin, cls: "s2 pl-dash" }, { f: fm, cls: "s1 pl-thin", n: 1800 }] }),

      { kind: "summary", part: P8, title: "Summary",
        cols: [[
          DEF([
            ["1", 0, "Communication system", "Transmitter, channel and receiver. Simplex, half-duplex or full-duplex."],
            ["2", 2, "Impairments", "Attenuation, distortion, interference and noise. A filter cannot remove all noise."],
            ["3", 2, "Decibels", "Gains and losses add. 10 dB is 10 times the power. 0 dBm is 1 mW."],
            ["4", 3, "Analog and digital", "A digital repeater sends clean pulses, so noise does not add up."],
          ], { gap: 12 }),
        ], [
          DEF([
            ["5", 1, "Bandwidth and capacity", "$r$ symbols per second need $r/2$ hertz. More bandwidth helps more than more power."],
            ["6", 4, "Modulation and antennas", "AM, FM and PM put a message on a carrier. A high frequency gives a short antenna."],
            ["7", 0, "Frequency bands", "Low bands reach far. High bands carry more data, but need a clear path."],
          ], { gap: 12 }),
        ]] },

      { kind: "formulas", part: P8, title: "Key formulas",
        cols: [[
          KEY("\\cH{G} = 10\\log_{10}\\dfrac{P_{\\text{out}}}{P_{\\text{in}}} = 20\\log_{10}\\dfrac{V_{\\text{out}}}{V_{\\text{in}}}"),
          KEY("\\cH{P_{\\text{dBm}}} = 10\\log_{10}\\dfrac{P}{1\\ \\text{mW}}"),
          KEY("\\SNR_{\\text{dB}} = 10\\log_{10}\\dfrac{\\cH{S}}{N} = \\cH{S_{\\text{dBm}}} - N_{\\text{dBm}}"),
          KEY("\\text{analog link, } k \\text{ equal sections: } N = kN_1"),
        ], [
          KEY("\\cT{B} \\ge \\dfrac{\\cT{r}}{2}, \\qquad \\cT{R_b} = \\cT{r}\\log_2 \\cH{M}"),
          KEY("\\cR{C} = \\cT{B}\\log_2\\Big(1 + \\dfrac{\\cH{S}}{N}\\Big)"),
          KEY("\\log_2 x = \\dfrac{\\log_{10}x}{\\log_{10}2}"),
          KEY("\\cT{\\lambda} = \\dfrac{c}{\\cT{f}}, \\qquad \\text{antenna: } \\dfrac{\\cT{\\lambda}}{4} \\text{ or } \\dfrac{\\cT{\\lambda}}{2}"),
        ]] },

      { kind: "terms", part: P8, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["transducer", "a device that turns a message into a voltage, or a voltage into a message"],
          ["channel", "the path between the transmitter and the receiver"],
          ["attenuation", "the loss of signal power on the way"],
          ["distortion", "a change of the shape of a signal, mainly by the equipment"],
          ["interference", "a signal from another source that is added to the wanted signal"],
          ["noise", "a random signal from the motion of electrons"],
          ["gain in dB", "the ratio of two powers on a logarithmic scale"],
          ["dBm", "a power compared with 1 mW, on the same scale"],
          ["SNR (signal-to-noise ratio)", "the signal power divided by the noise power"],
        ], { full: true, widths: [400, null] })] },

      { kind: "terms", part: P8, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["regenerative repeater", "a station that reads each bit and sends a new, clean pulse"],
          ["bandwidth $B$", "the width of a frequency range, in Hz"],
          ["symbol rate $r$", "the number of symbols per second"],
          ["channel capacity $C$", "the highest bit rate of a channel without errors"],
          ["carrier", "the sine wave of high frequency that carries the message"],
          ["modulation", "a message changes the amplitude, the frequency or the phase of a carrier"],
          ["wavelength $\\lambda$", "the distance between two peaks of a wave"],
          ["ground plane", "a metal surface that acts as a mirror for an antenna"],
          ["line of sight", "a straight path without obstacles between two antennas"],
        ], { full: true, widths: [400, null] })] },

      { kind: "review", part: P8, title: "Review questions",
        blocks: [L([
          "A line without a signal is not quiet. How do you see if it is noise or interference?",
          "Why can an amplifier in the receiver not improve the SNR?",
          "A power rises by 3 dB and then by 10 dB. How many times larger is it now?",
          "Why can a digital link be longer than an analog link of the same quality?",
          "$B$ doubles, and the SNR stays the same. What happens to the capacity?",
          "Why does an AM station need a mast, while a Wi-Fi router has a small antenna?",
        ], { ordered: true })],
        answer: [L([
          "Interference is regular, such as a 50 Hz tone. Noise is random.",
          "It raises the signal and the noise by the same gain, and it adds noise of its own.",
          "3 dB is $10^{\\,0.3} = 2$ times, and 10 dB is 10 times: $2 \\times 10 = 20$ times.",
          "Each repeater sends clean pulses, so the noise does not add up.",
          "It doubles: $C = B\\log_2(1 + S/N)$.",
          "$\\lambda/4 = c/(4f)$ is 75 m at 1 MHz, but only 3.1 cm at 2.4 GHz.",
        ], { ordered: true })] },

      homework(1, 1, [
          "Choose one communication system in your home, such as a TV or a doorbell with a camera. Draw its block diagram with the transducers, the transmitter, the channel and the receiver. Is it simplex, half-duplex or full-duplex? Is it analog or digital?",
          "A data cable passes a row of motors. The pulses arrive small, and a regular wave of 150 Hz lies on them. Name the two impairments. An engineer adds only an amplifier at the end of the cable. Which problem stays, and what removes it?",
        ], [
          "Example: a TV with a satellite dish. Camera and microphone, satellite transmitter, the air, the receiver box, screen and loudspeaker. Simplex, digital.",
          "Attenuation and interference. The amplifier also raises the 150 Hz wave, so the interference stays. A shield, a twisted pair or a filter removes it.",
        ]),

      homework(2, 3, [
          "A transmitter sends 5 W into 2 km of cable, which loses 7 dB per kilometre. An amplifier of 25 dB follows, and then 5 km of the same cable. Find the power at the end in dBm and in mW. Where on the link is the signal weakest?",
          "A channel of 4 kHz must carry 24 kb/s without errors. Find the smallest SNR in dB. How many levels does each symbol need when the link sends $r = 2B$ symbols per second?",
        ], [
          "$10\\log_{10}5000 = 37$ dBm. The cables lose $2 \\times 7 = 14$ and $5 \\times 7 = 35$ dB.<br>$37 - 14 + 25 - 35 = 13$ dBm, or $10^{1.3} = 20$ mW.<br>It is weakest at the end: before the amplifier it is $37 - 14 = 23$ dBm.",
          "From $C = B\\log_2(1 + S/N)$: $S/N = 2^{C/B} - 1 = 2^{24/4} - 1 = 2^6 - 1 = 63$, and $10\\log_{10}63 = 18.0$ dB.<br>$r = 2 \\times 4000 = 8000$ per second, so $24\\,000/8000 = 3$ bits per symbol and $2^3 = 8$ levels.",
        ]),

      homework(3, 5, [
          "A link has $B = 1$ MHz and an SNR of 20 dB. It must become two times faster. Plan A raises only the signal power. Find the new SNR. Plan B doubles only the bandwidth. Find the new capacity. Does plan B reach the goal?",
          "A car key sends at 315 MHz. Find the wavelength, a quarter wavelength and the band. The key is only 6 cm long. Which antenna does it have, and what does this cost?",
        ], [
          "Now: $S/N = 10^{20/10} = 100$, so $C = 1 \\times \\log_2 101 = 6.66$ Mb/s. The goal is $2 \\times 6.66 = 13.3$ Mb/s.<br>Plan A: $2\\log_2 101 = \\log_2 101^2$, so $1 + S/N = 101^2$ and $S/N = 10\\,200$, or 40.1 dB. This is 100 times the power.<br>Plan B: the noise doubles, so $S/N = 100/2 = 50$, and $C = 2\\log_2 51 = 2 \\times 5.67 = 11.3$ Mb/s. This is not enough.",
          "$\\lambda = 3 \\times 10^8/(315 \\times 10^6) = 0.952$ m, and $\\lambda/4 = 23.8$ cm. UHF is 300 MHz to 3 GHz. 23.8 cm does not fit into 6 cm, so it has a shorter antenna with a coil. It wastes power, so the range is short. This is enough for a car key.",
        ]),

      /* ---------------- 9. Examples to review at home: only what the lecture part teaches ---------------- */
      divider(P9, { x: [0, 2], y: [-1.8, 1.8], curves: [{ f: am, cls: "s1 pl-thin", n: 1600 }, { f: (t) => 1 + 0.55 * mSin(t), cls: "s2 pl-dash" }] }),

      home(P1, false, solved(P1, "Example: a bearing that becomes hot", "A thermocouple on a bearing gives a voltage. Once per minute, an electronic box reads the voltage, rounds the temperature to a whole degree and sends the number with a 450 MHz radio. In the control room, a second radio receives the number, and a display shows it. Name the two transducers, the transmitter, the channel and the receiver. Where does the message become digital?", [
        ["Transducers", T("The thermocouple turns the temperature into a voltage. The display turns the number into light.")],
        ["Transmitter", T("The electronic box with its 450 MHz radio")],
        ["Channel", T("The air between the two radios")],
        ["Receiver", T("The radio in the control room")],
        ["Digital", T("In the box: it sends only whole degrees, and they are a finite set of symbols.")],
      ], plot({ h: 290, x: [0, 12], y: [60, 92], xaxis: "bottom", xticks: [0, 4, 8, 12], yticks: [60, 70, 80, 90], xlabel: "min", ylabel: "°C", pad: { l: 52, r: 74, t: 30, b: 42 }, curves: [{ f: (t) => 64 + 22 * (1 - exp(-t / 5)) + 0.7 * sin(2.1 * t), cls: "s0" }] }), { labelw: 150, gap: 14 })),

      home(P1, false, solved(P1, "Example: three links of a power company", "A power company needs three links: (a) protection signals between two substations 80 km apart, on the same 230 kV line, (b) speech between the control room and a repair team that moves around a power plant, and (c) a data network for ten computers in one office. Which channel suits each link, and why?", [
        ["", T("<b>Optical fibre</b> in the earth wire of the line. It loses little power over 80 km, and the electric and magnetic fields of the 230 kV line do not disturb light.")],
        ["", T("<b>Radio</b>. The team moves around in the plant, so it cannot stay connected to a cable.")],
        ["", T("<b>Twisted pair</b>. The computers are less than 100 m apart, and this cable has the lowest cost.")],
      ], ["line", "plant", "office"].map((kind) => W("site", { kind, w: FW, h: 110, label: "80 km" })), { labelw: 0, letters: true, rowh: 110, gap: 8 })),

      home(P2, false, solved(P2, "Example: make weak speech clearer", "The speech on a radio link is weak and noisy. A technician has four ideas: (a) more gain in the amplifier of the receiver, (b) two times the transmitter power, (c) a receiver filter that is as wide as the speech, not ten times wider, and (d) a shorter distance to the transmitter. Which ideas make the speech clearer, and which one does not? Why?", [
        ["", T("<b>No.</b> The amplifier raises the speech and the noise by the same factor.")],
        ["", T("<b>Yes.</b> The speech arrives with two times the power, and the noise stays the same.")],
        ["", T("<b>Yes.</b> Each hertz brings the same noise power. A filter with a tenth of the width passes only a tenth of the noise.")],
        ["", T("<b>Yes.</b> A shorter path loses less power, so the speech arrives stronger.")],
      ], mini(330, { x: [0, 4], y: [-1.2, 1.2], curves: [{ f: (t) => 0.5 * speech(t) + 0.14 * fn(gauss(1400, 3), 0, 4)(t), cls: "s2 pl-thin", n: 1400 }], labels: [[0.1, 1.2, "the received signal", "tl"]] }), { labelw: 0, letters: true, rowh: 78, gap: 8 })),

      home(P3, false, solved(P3, "Example: an amplifier and a cable", "A technician measures 0.2 V at the input of an amplifier and 4 V at its output. Both sides have 75 Ω. A cable behind the amplifier loses 6 dB and ends in 75 Ω. Find the gain of the amplifier in dB, and the voltage and the power at the end of the cable.", [
        ["Variables", T("$V_{\\text{in}} = 0.2$ V, $V_{\\text{out}} = 4$ V, both at 75 Ω")],
        ["Gain", "\\cH{G} = 20\\log_{10}\\dfrac{\\cH{V_{\\text{out}}}}{\\cH{V_{\\text{in}}}} = 20\\log_{10}\\dfrac{4}{0.2} = 20\\log_{10}20", "\\cH{G} = 20 \\times 1.30 = \\cH{26}\\ \\text{dB}"],
        ["Voltage", T("The cable loses 6 dB, so its gain is −6 dB:"), "\\cH{V_{\\text{end}}} = 4 \\times 10^{\\,-6/20} = 4 \\times 0.5 = \\cH{2}\\ \\text{V}"],
        ["Power", "\\cH{P} = \\dfrac{\\cH{V_{\\text{end}}}^2}{R} = \\dfrac{2^2}{75} = \\cH{0.053}\\ \\text{W}"],
        ["ans", T("26 dB, 2 V and 53 mW")],
      ], W("chain", { w: FW, h: 120, blocks: [["Amplifier", "+26 dB"], ["Cable", "−6 dB"]] }), { gap: 12 })),

      home(P3, true, solved(P3, "Example: how many amplifiers?", "A cable of 60 km loses 2 dB per kilometre. The transmitter sends 100 mW, and the signal must never fall below 10 µW. Each amplifier raises the power back to 100 mW. How many amplifiers does the cable need, and where? Which gain does each one have?", [
        ["Variables", T("100 mW, 10 µW $= 0.01$ mW, 2 dB per km")],
        ["In dBm", "\\cH{P_{\\text{in}}} = 10\\log_{10}100 = 10 \\times 2 = \\cH{20}\\ \\text{dBm}", "\\cH{P_{\\min}} = 10\\log_{10}0.01 = 10 \\times (-2) = \\cH{-20}\\ \\text{dBm}"],
        ["Distance", T("The signal may lose $20 - (-20) = 40$ dB."), "\\cT{d} = 40/2 = \\cT{20}\\ \\text{km}"],
        ["Number", T("$60/20 = 3$ pieces, so 2 amplifiers")],
        ["Gain", T("Each one replaces a loss of 40 dB.")],
        ["ans", T("2 amplifiers of 40 dB: at 20 and 40 km")],
      ], (() => {
        const ax = (o) => plot(Object.assign({ h: 330, x: [0, 64], y: [-34, 26], xaxis: "bottom", xticks: [0, 20, 40, 60], yticks: [[-20, "−20"], [0, "0"], [20, "20"]], xlabel: "km", ylabel: "dBm", pad: { l: 62, r: 62, t: 34, b: 42 }, hlines: [[-20, "s3 pl-dash"]] }, o));
        return DRAW(ax({}), ax({ curves: pieces([[0, 20, 20, 2], [20, 40, 20, 2], [40, 60, 20, 2]]), rises: [[20, -20, 20, "1", ""], [40, -20, 20, "1", ""]] }), { step: 6 });
      })(), { gap: 12 })),

      home(P4, false, solved(P4, "Example: the telephone in a mine", "The telephone line in a mine is analog. An amplifier stands after every 3 km, and one section alone gives an SNR of 36 dB. A voice can be understood well when the SNR at the end is at least 26 dB. How long can the line be? What can the mine use for a longer line?", [
        ["Variables", T("$\\SNR_1 = 36$ dB after 1 section. Needed: 26 dB")],
        ["Equation", T("$k$ sections give $k$ times the noise power:"), "\\SNR_{\\text{dB}} = 10\\log_{10}\\dfrac{\\cH{S}}{kN_1} = \\SNR_1 - 10\\log_{10}k"],
        ["Substitute", "26 = 36 - 10\\log_{10}k"],
        ["Calculate", "10\\log_{10}k = 36 - 26 = 10", "\\log_{10}k = 10/10 = 1, \\qquad k = 10^{\\,1} = 10", "\\cT{d} = 10 \\times 3 = \\cT{30}\\ \\text{km}"],
        ["ans", T("30 km. For more: a digital line")],
      ], [W("chain", { w: FW, h: 120, blocks: [["3 km", "", ""], ["3 km", "", ""], ["3 km", "", ""]] }), T("In a digital line, each repeater sends clean pulses. The noise of the sections does not add up.")], { gap: 11 })),

      home(P5, true, solved(P5, "Example: the radio of a control system", "A radio channel for the control of a power network is 12.5 kHz wide. New equipment must send 64 kb/s. The radio measures a signal of −98 dBm and a noise of −115 dBm. Can the channel carry this bit rate? By how many decibels may the signal fall?", [
        ["Variables", T("$B = 12.5$ kHz, $C = 64$ kb/s<br>$S = -98$ dBm, $N = -115$ dBm")],
        ["Needed", "\\cR{C} = \\cT{B}\\log_2(1 + \\cH{S}/N)", "\\log_2(1 + \\cH{S}/N) = \\cR{C}/\\cT{B} = 64/12.5 = 5.12", "1 + \\cH{S}/N = 2^{\\,5.12} = 34.8, \\qquad \\cH{S}/N = 33.8", "\\SNR_{\\text{dB}} = 10\\log_{10}33.8 = \\cH{15.3}\\ \\text{dB}"],
        ["Measured", "\\SNR_{\\text{dB}} = \\cH{S} - N = -98 - (-115) = \\cH{17}\\ \\text{dB}"],
        ["Spare", "17 - 15.3 = \\cH{1.7}\\ \\text{dB}"],
        ["ans", T("Yes. The signal may fall by 1.7 dB.")],
      ], plot({ h: 320, x: [0, 3], y: [-124, -88], xaxis: "bottom", xticks: [], yticks: [[-115, "−115"], [-98, "−98"]], ylabel: "dBm", pad: { l: 82, r: 30, t: 34, b: 14 }, curves: [{ f: () => -98, x: [0.4, 2.2], cls: "s2" }, { f: () => -115, x: [0.4, 2.2], cls: "sd" }], labels: [[2.3, -98, "signal", "l", "c2"], [2.3, -115, "noise", "l", "dim"]], rises: [[1.3, -115, -98, "2", "17 dB"]] }), { gap: 10 })),

      home(P5, true, solved(P5, "Example: a camera with 16 levels", "A camera sends 8 Mb/s with symbols that have 16 levels. The radio channel is 2 MHz wide. Is the channel wide enough? Which bit rate is the highest with 16 levels in this channel?", [
        ["Variables", T("$R_b = 8$ Mb/s, $B = 2$ MHz, $M = 16$ levels")],
        ["Bits", T("Each symbol carries $\\log_2 16 = 4$ bits, because $2^4 = 16$.")],
        ["Needed", "\\cT{r} = \\dfrac{\\cT{R_b}}{4} = \\dfrac{8}{4} = 2 \\text{ million symbols per second}", "\\cT{B_{\\min}} = \\dfrac{\\cT{r}}{2} = \\dfrac{2}{2} = \\cT{1}\\ \\text{MHz}"],
        ["Highest", "\\cT{r} = 2\\cT{B} = 2 \\times 2 = 4 \\text{ million symbols per second}", "\\cT{R_b} = 4 \\times 4 = \\cT{16}\\ \\text{Mb/s}"],
        ["ans", T("Yes, 1 MHz is enough. At most 16 Mb/s")],
      ], plot({ h: 320, x: [0, 5], y: [-16.5, 16.5], xticks: [], yticks: Array.from({ length: 16 }, (_, k) => [2 * k - 15, ""]), xlabel: "$t$", ylabel: "16 levels", pad: { l: 30, r: 44, t: 24, b: 10 }, curves: [{ f: (t) => [7, -11, 3, 15, -5][Math.min(4, Math.floor(t))], cls: "s2", n: 2400 }] }), { gap: 16 })),

      home(P5, true, solved(P5, "Example: the SNR for 16 levels", "A camera with 16 levels sends 16 Mb/s, the highest bit rate of its 2 MHz channel. The receiver measures an SNR of 22 dB. Is this enough for a link without errors? If not, by how many decibels must the signal rise?", [
        ["Variables", T("$C = 16$ Mb/s, $B = 2$ MHz")],
        ["Equation", "\\cR{C} = \\cT{B}\\log_2(1 + \\cH{S}/N)"],
        ["Bits", "\\log_2(1 + \\cH{S}/N) = \\cR{C}/\\cT{B} = 16/2 = 8"],
        ["Ratio", "1 + \\cH{S}/N = 2^8 = 256, \\quad \\cH{S}/N = 256 - 1 = 255"],
        ["Needed", "\\SNR_{\\text{dB}} = 10\\log_{10}255 = \\cH{24.1}\\ \\text{dB}"],
        ["Missing", "24.1 - 22 = \\cH{2.1}\\ \\text{dB}"],
        ["ans", T("No. The signal must rise by 2.1 dB.")],
      ], plot({ h: 320, x: [0, 32], y: [0, 22], xaxis: "bottom", xticks: [0, 10, [24.1, "24.1"]], yticks: [[16, "16"]], xlabel: "SNR (dB)", ylabel: "$C$ (Mb/s)", pad: { l: 52, r: 118, t: 34, b: 42 }, curves: [{ f: (x) => 2 * log2(1 + Math.pow(10, x / 10)), cls: "s3" }], dots: [[24.1, 16, "f3 s3"]] }), { gap: 14 })),

      home(P6, false, solved(P6, "Example: the channels of a licence", "A power company has a licence for 450.0 to 450.5 MHz. One channel is 12.5 kHz wide. A half-duplex call uses one channel, and a full-duplex call uses two. How many calls of each kind are possible at once? Which mode do you choose for 30 repair teams that all call at once?", [
        ["Variables", T("$B = 450.5 - 450.0 = 0.5$ MHz $= 500$ kHz")],
        ["Channels", "\\dfrac{\\cT{B}}{12.5\\ \\text{kHz}} = \\dfrac{500}{12.5} = 40"],
        ["Half-duplex", T("One channel for each call: $40/1 = 40$ calls")],
        ["Full-duplex", T("Two channels for each call, one in each direction: $40/2 = 20$ calls")],
        ["ans", T("Half-duplex: 40 calls are enough for 30 teams, but 20 calls are not.")],
      ], plot({ h: 250, x: [0, 5], y: [0, 1.6], xaxis: "bottom", xticks: [[0, "450.0"], [4.8, "450.5"]], yticks: [], grid: false, yaxisLine: false, xlabel: "MHz", pad: { l: 34, r: 70, t: 20, b: 42 }, curves: [0.2, 0.6, 1, 1.4, 3.8, 4.2, 4.6].map((f0) => ({ f: station(f0, 0.19), x: [f0 - 0.2, f0 + 0.2], cls: "s1 pl-thin", fill: "f1" })), labels: [[2.6, 0.4, "…", "c"]], spans: [[0, 0.4, 1.25, 1, ""]] }), { labelw: 142, gap: 18 })),

      home(P6, false, solved(P6, "Example: the antennas of two smart meters", "Smart meters send their readings at 920 MHz. One meter has a metal box, and its antenna can stand on the metal lid. The other meter hangs on a wooden pole, with no metal near its antenna. Which antenna suits each meter, and how long is it?", [
        ["Variables", T("$f = 920$ MHz, $c = 3 \\times 10^8$ m/s")],
        ["Wavelength", "\\cT{\\lambda} = \\dfrac{c}{\\cT{f}} = \\dfrac{3 \\times 10^8}{920 \\times 10^6} = \\cT{0.326}\\ \\text{m}"],
        ["Metal box", T("The lid is a mirror: one wire is enough."), "\\cT{\\lambda}/4 = 32.6/4 = \\cT{8.2}\\ \\text{cm}"],
        ["Wooden pole", T("No mirror: the antenna needs two wires."), "\\cT{\\lambda}/2 = 32.6/2 = \\cT{16.3}\\ \\text{cm}"],
        ["ans", T("Monopole: 8.2 cm. Dipole: 16.3 cm")],
      ], plot({ h: 280, x: [0, 8], y: [-1.3, 2], xticks: [], yticks: [], grid: false, xlabel: "", ylabel: "920 MHz", pad: { l: 20, r: 44, t: 18, b: 10 }, curves: [{ f: (x) => cos(TAU * x / 3), cls: "s1" }], spans: [[3, 6, 1.35, 1, "$\\lambda$"]] }), { labelw: 142, gap: 13 })),

      home(P7, true, solved(P7, "Example: a radio from Japan", "An FM radio from Japan tunes from 76 to 95 MHz. The stations in Thailand are spread evenly over 88 to 108 MHz. What percentage of the Thai stations can this radio receive? Its antenna is a quarter wavelength long in the middle of the Japanese band. How long is it?", [
        ["Variables", T("The radio: 76 to 95 MHz. Thailand: 88 to 108 MHz")],
        ["Stations", T("The radio receives the common part, 88 to 95 MHz:"), "\\dfrac{\\text{common part}}{\\text{Thai band}} = \\dfrac{95 - 88}{108 - 88} = \\dfrac{7}{20} = 0.35"],
        ["Middle", "\\cT{f} = \\dfrac{76 + 95}{2} = \\cT{85.5}\\ \\text{MHz}"],
        ["Antenna", "\\dfrac{\\cT{\\lambda}}{4} = \\dfrac{c}{4\\cT{f}} = \\dfrac{3 \\times 10^8}{4 \\times 85.5 \\times 10^6} = \\cT{0.88}\\ \\text{m}"],
        ["ans", T("35% of the stations, and 88 cm")],
      ], plot({ h: 280, x: [70, 112], y: [0, 3], xaxis: "bottom", xticks: [76, 88, 108], yticks: [], yaxisLine: false, xlabel: "MHz", pad: { l: 14, r: 72, t: 20, b: 42 }, spans: [[76, 95, 2, 4, "Japan"], [88, 108, 0.8, 1, "Thailand"]] }), { gap: 14 })),
    ],
  });
})();
