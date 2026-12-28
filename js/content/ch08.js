/* Chapter 8 - Multiplexing
   The look of Chapters 1 to 3: content 16 pt, text 60 : figure 40 on every slide with a figure.
   Colours in equations: orange = bits and power, blue = time, frequency, bandwidth and rates, green = result.
   Colours in figures: the users A, B, C, D are blue, orange, purple and dark in the whole chapter; green = a filter or a result.
   One letter, one meaning: N = number of signals, n = bits of one signal in a frame, b = framing bits, F = frames per second,
   R_b = bit rate of one signal, R_T = bit rate of the line, L = chips per bit, K = number of subcarriers,
   w = a code, s = the sum on the channel, delta f = the spacing between neighbours (WDM and OFDM).
   A step that uses a ready-made formula shows it in the step: rule(tex). */
(function () {
  const { T, L, N, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS, QUICK } = App.B;
  const P1 = "Sharing a channel, and FDM", P2 = "Time-division multiplexing", P3 = "E1 and T1 lines", P4 = "Wavelength-division multiplexing",
    P5 = "Code-division multiple access", P6 = "OFDM, and choosing a method", P7 = "Chapter review", P8 = "Examples to review at home";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, abs = Math.abs, floor = Math.floor, { sinc } = App.dsp;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  // show: [[k, n]] = the figure k (from 0) appears with the step n, because it shows a result
  const example = (part, title, given, find, rows, fig, { show = [], ...o } = {}) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b, k) => { const at = show.find((x) => x[0] === k); return at ? F(at[1], b) : b; }), { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });
  // a word problem with visible steps, in class or for reading at home: a figure to draw is shown finished
  const solved = (part, title, problem, rows, fig, o) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b) => (b.type === "draw" ? b.done : b)), { top: [PB(problem)] });
  // Part 8: examples to read at home. They use only what the lecture part teaches. The kicker names the topic
  const home = (topic, hard, x) => Object.assign(x, { part: P8, kicker: "Review at home · " + topic.replace(/^The /, "the ") + (hard ? " · harder" : "") });
  // a practice in class: session n, problem i of m. The steps are the instructor's answer
  const inClass = (n, i, m, x) => Object.assign(x, { kicker: "Practice in class " + n + " · problem " + i + " of " + m });
  // homework: slide n, the first problem has the number start. At most 6 problems in a chapter, about 55 minutes
  const homework = (n, start, problems, answers) => ({ kind: "homework", part: P7, title: "Homework (" + n + ")",
    blocks: [L(problems, { ordered: true, start, style: { display: "flex", flexDirection: "column", gap: "14px" } })], answer: [L(answers, { ordered: true, start })] });
  // a part that disappears is struck out in red, with the reason beside it
  const zero = (tex, note) => "\\,\\textcolor{e03131}{\\cancel{\\textcolor{556270}{" + tex + "}}^{\\;\\text{" + (note || "average = 0") + "}}}";
  // a rule that a step uses, in grey (never only a code)
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
  // a small spectrum
  const spec = (h, o) => mini(h, Object.assign({ x: [0, 10], y: [0, 1.35], xaxis: "bottom", xlabel: "$f$", pad: { l: 10, r: 40, t: 12, b: 10 } }, o));
  const plane = (kind, h) => W("tfPlane", { w: FW, h, kind });
  const bar = (h, o) => W("slotBar", Object.assign({ w: FW, h }, o));
  const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, k) => a + k * d);
  // the colours of the users A, B, C, D
  const U = [1, 2, 4, 0], NAME = ["A", "B", "C", "D"];
  // the band of one channel: a trapezoid around c with the half width hw
  const band = (c, hw, k, top, o) => Object.assign({ f: (f) => (top || 1) * Math.max(0, Math.min(1, (hw - abs(f - c)) / (0.22 * hw))), x: [c - hw, c + hw], n: 200, cls: "s" + k, fill: "f" + k }, o);
  // values that last one unit of time each: chips and bits
  const steps = (v, cls, o) => Object.assign({ f: (t) => v[Math.min(v.length - 1, Math.max(0, floor(t)))], x: [0, v.length - 1e-6], n: 2400, cls }, o);

  /* ---- codes ---- */
  const w1 = [1, 1, 1, 1], w2 = [1, -1, 1, -1], w3 = [1, 1, -1, -1], w4 = [1, -1, -1, 1];
  const spread = (d, c) => d.flatMap((b) => c.map((x) => b * x)), add = (...v) => v[0].map((_, k) => v.reduce((s, x) => s + x[k], 0));

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7, P8];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part), { style: { gap: "13px" } }), body.type ? body : W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  // the 32 slots of an E1 frame in four rows; use(k) = [colour, opacity]
  const e1Grid = (h, use) => bar(h, { T: 8, rows: [0, 1, 2, 3].map((r) => ({ y: 6 + r * (h - 8) / 4, h: (h - 8) / 4 - 6, slots: range(0, 7, 1).map((c) => { const k = 8 * r + c, [col, op] = use(k); return [c, 1, col, String(k), op]; }) })) });

  App.registerChapter({
    id: "08", week: 9, title: "Multiplexing", pt: 16,
    slides: [
      /* ---------------- 1. Sharing a channel, and FDM ---------------- */
      divider(P1, W("muxSys", { w: FW, h: 340, lw: 34, in: NAME, box: ["", ""] })),

      concept(P1, "What multiplexing is", DEF([
        ["1", 0, "Multiplexer (MUX)", "It combines the signals of several sources into one signal for the channel."],
        ["2", 0, "Channel", "One cable, one fibre or one frequency band carries all the signals together."],
        ["3", 0, "Demultiplexer (DEMUX)", "It separates the signals again, and gives each one to its own receiver."],
      ], { rowh: 114, gap: 14 }), W("muxSys", { w: FW, h: 370, lw: 88, rw: 88, in: ["relay", "meter", "phone", "camera"], out: ["relay", "meter", "phone", "camera"], mid: "one channel" }),
        { top: [T("<b>Multiplexing</b> sends several signals over one channel. The signals must not disturb each other, so that the receiver can separate them.")],
          bottom: [T("When the users are in different places, such as mobile phones, the same methods are called <b>multiple access</b>.")] }),

      concept(P1, "Why several signals share one channel", DEF([
        ["1", 0, "A channel costs more than the equipment", "A new cable between two substations needs work along the whole line. A multiplexer is only one box at each end."],
        ["2", 1, "There is only one radio spectrum", "All radio services use the same air. Each service can only have a part of the frequencies."],
        ["3", 2, "One signal does not fill the channel", "A protection relay sends 64 kb/s. One fibre can carry 10 Gb/s: more than 150 000 times as much."],
      ], { rowh: 154, gap: 14 }), [
        W("site", { kind: "line", w: FW, h: 156, label: "30 km" }),
        spec(156, { y: [0, 1.8], pad: { l: 10, r: 40, t: 18, b: 10 }, curves: [band(1.2, 0.8, 1), band(3.6, 1, 2), band(6.1, 0.9, 4), band(8.6, 0.8, 0)], labels: [[1.2, 1.06, "FM", "b", "c1"], [3.6, 1.06, "TV", "b", "c2"], [6.1, 1.06, "5G", "b", "c4"], [8.6, 1.06, "Wi-Fi", "b"]] }),
        bar(156, { T: 100, rows: [{ y: 46, h: 60, slots: [[0, 100, "n", "not used"], [0, 1.4, 2, "", 0.9]] }], labels: [[0, 24, "one relay", "l", "c2"], [100, 130, "one fibre", "r", ""]] }),
      ]),

      concept(P1, "Four ways to divide a channel", DEF([
        ["$f$", 0, "Frequency-division multiplexing (FDM)", "Each signal has its own band all the time. For light: wavelength-division multiplexing (WDM)."],
        ["$t$", 0, "Time-division multiplexing (TDM)", "Each signal has the whole band, but only in its own time slots."],
        ["±1", 0, "Code-division multiple access (CDMA)", "All signals use the whole band all the time. Each signal has its own code."],
        ["$\\Delta f$", 0, "Orthogonal FDM (OFDM)", "The band has many narrow subcarriers. Each user gets some of them for a short time."],
      ], { rowh: 121, gap: 10 }), ["fdm", "tdm", "cdma", "ofdma"].map((k) => plane(k, 123))),

      concept(P1, "From four messages to one signal", DEF([
        ["1", 2, "Modulate", "Each message gets its own carrier frequency. Modulation moves its spectrum there."],
        ["2", 0, "Add", "The channel carries the sum of all the modulated signals."],
        ["3", 3, "Filter", "In the receiver, a band-pass filter passes one channel and stops the others."],
        ["4", 2, "Demodulate", "The demodulator moves this channel back to 0 Hz. The message is there again."],
      ], { rowh: 121, gap: 10 }), (() => {
        const base = { f: (f) => Math.max(0, 1 - Math.pow(f / 1.1, 2) * 0.6) * (f < 1.1 ? 1 : 0), x: [0, 1.11], n: 600, cls: "s2", fill: "f2" }, fs = [2.3, 4.7, 7.1, 9.5], X = [0, 10.8];
        const four = (g) => fs.map((c, i) => band(c, 0.95, g && i !== 1 ? "d" : U[i], g ? 0.78 : 1));
        return [
          spec(123, { x: X, curves: [Object.assign({}, base, { cls: "s2 pl-dash", fill: null }), band(4.7, 0.95, 2)], arrows: [[1.3, 0.5, 3.5, 0.5, 2]], labels: [[4.7, 1.02, "$f_2$", "b", "c2"], [0.52, 0.42, "B", "c", "c2"]] }),
          spec(123, { x: X, curves: four(false), labels: fs.map((c, i) => [c, 1.02, "$f_" + (i + 1) + "$", "b", "c" + U[i]]) }),
          spec(123, { x: X, curves: four(true).concat({ f: (f) => (abs(f - 4.7) < 1.15 ? 1.22 : 0), x: [3.3, 6.1], n: 1400, cls: "s3 pl-dash" }), labels: [[6.05, 1.42, "filter", "tl", "c3"]] }),
          spec(123, { x: X, curves: [base], labels: [[1.4, 0.75, "message B", "l", "c2"]] }),
        ];
      })()),

      (() => {
        const X = [0, 10], H = (f, bw, p) => 1.18 / (1 + Math.pow(abs(f - 5) / bw, p));
        const row = (gap, ideal) => {
          const c = 2.6 + gap, near = [5 - c, 5 + c], leak = (k) => { const b = band(near[k], 1.3, 5); return { f: (f) => Math.min(b.f(f), H(f, 1.5, 10)), x: b.x, n: 500, cls: "none", fill: "f5" }; };
          return spec(150, { x: X, pad: { l: 10, r: 40, t: 18, b: 10 }, curves: [band(near[0], 1.3, "d"), band(5, 1.3, 2), band(near[1], 1.3, "d")].concat(ideal ? [{ f: (f) => (abs(f - 5) < 1.3 ? 1.18 : 0), n: 2400, cls: "s3" }] : [{ f: (f) => H(f, 1.5, 10), n: 900, cls: "s3" }].concat(gap ? [] : [leak(0), leak(1), leak(0), leak(1)])),
            labels: [[near[0], 0.45, "1", "c"], [5, 0.45, "2", "c", "c2"], [near[1], 0.45, "3", "c"]].concat(ideal ? [[6.5, 1.36, "filter", "tl", "c3"]] : []) });
        };
        return concept(P1, "Why FDM needs guard bands", DEF([
          ["1", 3, "An ideal filter: no gap is necessary", "It passes channel 2 and stops the others exactly at the edge. Nobody can build this filter."],
          ["2", 2, "A real filter without a gap", "Its curve falls slowly, so a part of channels 1 and 3 (red) also passes. This disturbance is called <b>crosstalk</b>."],
          ["3", 1, "A real filter with guard bands", "A <b>guard band</b> is an empty band between two channels. The curve falls inside it, so the neighbours are stopped."],
        ], { rowh: 146, gap: 14 }), [row(0, true), row(0, false), row(0.75, false)]);
      })(),

      concept(P1, "The bandwidth of N channels", [
        FL([
          ["Channels", T("$N$ channels, each with the bandwidth $B_s$:"), "N\\cT{B_s}"],
          ["Gaps", T("4 channels have 3 gaps, so $N$ channels have $N - 1$ guard bands $B_g$:"), "(N - 1)\\cT{B_g}"],
          ["Add", T("The total bandwidth $B_T$ is the sum:")],
        ], { labelw: 112, gap: 14, frag: false }),
        KEY("\\cT{B_T} = N\\cT{B_s} + (N - 1)\\cT{B_g}", { tone: "ans" }),
        T("For 4 channels of 100 kHz with gaps of 20 kHz: $B_T = 4 \\times 100 + 3 \\times 20 = 460$ kHz."),
      ], [
        plot({ h: 240, x: [0, 10.4], y: [0, 2.1], xaxis: "bottom", xticks: [], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$", pad: { l: 10, r: 40, t: 40, b: 46 },
          curves: range(0, 3, 1).map((i) => band(1 + 2.8 * i, 1, 1)), spans: [[0, 10.4, 2, 1, "$B_T$"], [0, 2, 1.25, 1, "$B_s$"], [4.8, 5.6, 1.25, 1, "$B_g$"]] }),
        T("The bandwidth $B_s$ of one channel comes from its modulation. $W$ is the highest message frequency."),
        DEF([["AM", 1, "$B_s = 2W$", "two sidebands"], ["SSB", 1, "$B_s = W$", "single sideband"]], { gap: 8 }),
      ]),

      concept(P1, "The largest number of channels", [
        T("Often the band $B_T$ is given, and $N$ is unknown. Solve the equation for $N$:"),
        FL([
          ["Expand", "\\cT{B_T} = N\\cT{B_s} + N\\cT{B_g} - \\cT{B_g}"],
          ["Add $B_g$", "\\cT{B_T} + \\cT{B_g} = N\\cT{B_s} + N\\cT{B_g}"],
          ["Factor $N$", "\\cT{B_T} + \\cT{B_g} = N\\,(\\cT{B_s} + \\cT{B_g})"],
          ["Divide", T("by $B_s + B_g$, and round down:")],
        ], { labelw: 132, gap: 18, frag: false }),
        KEY("N \\le \\dfrac{\\cT{B_T} + \\cT{B_g}}{\\cT{B_s} + \\cT{B_g}}", { tone: "ans" }),
        T("Round down, because a part of a channel is useless."),
      ], [
        plot({ h: 270, x: [0, 11.2], y: [0, 2.1], xaxis: "bottom", xticks: [], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$", pad: { l: 10, r: 40, t: 40, b: 46 },
          curves: range(0, 3, 1).map((i) => band(1 + 2.8 * i, 1, 1)), vlines: [2.8, 5.6, 8.4, 11.2].map((x) => [x, "sd pl-dash"]), spans: [[0, 10.4, 2, 1, "$B_T$"], [0, 2.8, 1.25, 1, "$B_s{+}B_g$"], [10.4, 11.2, 1.25, 2, ""]], labels: [[11.3, 1.3, "$B_g$", "bl", "c2"]] }),
        T("The picture says the same. Add one more guard band (orange) at the end. Now each channel has its own gap, and $N$ equal pieces fill the band."),
      ]),

      { kind: "visual", part: P1, title: "The number of channels in a licence of 2 MHz",
        blocks: [T("Each channel needs 200 kHz. More channels or wider guard bands make $B_T$ larger. On the website, the sliders change $N$ and $B_g$."), W("fdmBuild", { n: 8, g: 50 }),
          T("Without guard bands, 10 channels fit, but no real filter can separate them.")] },

      example(P1, "Example: the channels of a radio licence", "A company may use <b class='c1'>451.0 to 452.2 MHz</b>. One channel needs <b class='c1'>100 kHz</b>, and a guard band <b class='c1'>20 kHz</b>.", "$N$, and the band of channel 4", [
        ["Variables", T("$B_T = 1200$, $B_s = 100$, $B_g = 20$ (in kHz)")],
        ["Equation", "N \\le \\dfrac{\\cT{B_T + B_g}}{\\cT{B_s + B_g}}"],
        ["Substitute", "N \\le \\dfrac{\\cT{1200 + 20}}{\\cT{100 + 20}} = 10.2 \\;\\Rightarrow\\; N = 10"],
        ["Channel 4", T("3 channels and 3 gaps are below it:"), "\\cT{451.0} + 3 \\times \\cT{0.12} = \\cT{451.36}\\ \\text{MHz}"],
        ["ans", T("10 channels. The band of channel 4 is 451.36 to 451.46 MHz.")],
      ], plot({ h: 300, x: [0, 1240], y: [0, 1.6], xaxis: "bottom", xticks: [[0, "451.0"], [1200, "452.2"]], yticks: [], yaxisLine: false, grid: false, xlabel: "MHz", pad: { l: 40, r: 74, t: 24, b: 42 }, curves: range(0, 9, 1).map((i) => band(50 + 120 * i, 50, i === 3 ? 2 : 1)), labels: [[410, 1.03, "4", "b", "c2"], [50, 1.03, "1", "b", "c1"], [1130, 1.03, "10", "b", "c1"]] }), { gap: 16, show: [[0, 3]] }),

      (() => {
        const ax = { h: 280, x: [0, 4.2], y: [0, 1.7], xaxis: "bottom", xticks: [0, 1, [2.2, "2.2"], [3.8, "3.8"]], yticks: [], yaxisLine: false, grid: false, xlabel: "kHz", pad: { l: 24, r: 66, t: 24, b: 42 } };
        const speech = band(1.15, 0.85, 1), lab = [[1.15, 0.5, "speech", "c", "c1"]];
        return solved(P1, "Example: speech and data on one line (1): five channels", "A power line carrier has a band of 4 kHz on a 115 kV line. A filter ends the speech at 2.0 kHz. The part from 2.2 to 3.8 kHz is free for the data channels of the remote control. Each data channel needs 240 Hz, with guard bands of 80 Hz between them. How many data channels fit, and where is the last one?", [
          ["Variables", T("Free band: $B_T = 3800 - 2200 = 1600$ Hz<br>$B_s = 240$ Hz, $B_g = 80$ Hz")],
          ["Equation", "N \\le \\dfrac{\\cT{B_T + B_g}}{\\cT{B_s + B_g}}"],
          ["Substitute", "N \\le \\dfrac{\\cT{1600 + 80}}{\\cT{240 + 80}} = \\dfrac{\\cT{1680}}{\\cT{320}} = 5.25 \\;\\Rightarrow\\; N = 5"],
          ["Channel 5", T("4 channels and 4 gaps are below it:"), "\\text{start: } \\cT{2200} + 4 \\times \\cT{320} = \\cT{3480}\\ \\text{Hz}", "\\text{end: } \\cT{3480} + \\cT{240} = \\cT{3720}\\ \\text{Hz}"],
          ["ans", T("5 channels. The last one is from 3480 to 3720 Hz.")],
        ], F(3, plot(Object.assign({ curves: [speech].concat(range(0, 4, 1).map((i) => band(2.32 + 0.32 * i, 0.12, 2))), labels: lab.concat([[2.32, 1.04, "1", "b", "c2"], [3.6, 1.04, "5", "b", "c2"]]) }, ax))), { gap: 9 });
      })(),

      (() => {
        const ax = { h: 280, x: [2, 4], y: [0, 1.7], xaxis: "bottom", xticks: [[2.2, "2.2"], [3, "3"], [3.8, "3.8"]], yticks: [], yaxisLine: false, grid: false, xlabel: "kHz", pad: { l: 24, r: 66, t: 24, b: 42 } };
        return solved(P1, "Example: speech and data on one line (2): a sixth channel", "The company needs six data channels of 240 Hz each in the same free band, from 2.2 to 3.8 kHz. How wide can the guard bands be? Which problem does the sixth channel cause?", [
          ["Channels", "6 \\times \\cT{240} = \\cT{1440}\\ \\text{Hz}"],
          ["What is left", "\\cT{1600} - \\cT{1440} = \\cT{160}\\ \\text{Hz}"],
          ["Gaps", T("Between 6 channels there are 5 gaps:"), "\\cT{B_g} \\le \\cT{160}/5 = \\cT{32}\\ \\text{Hz}"],
          ["Problem", T("The gap was 80 Hz before. A filter must now stop the next channel within 32 Hz, so it must be much sharper.")],
          ["ans", T("At most 32 Hz. The filters become more expensive.")],
        ], F(3, plot(Object.assign({ curves: range(0, 5, 1).map((i) => band(2.32 + 0.272 * i, 0.12, 2)), labels: [[2.32, 1.04, "1", "b", "c2"], [3.68, 1.04, "6", "b", "c2"]] }, ax))), { labelw: 138, gap: 20 });
      })(),

      inClass(1, 1, 2, practice(P1, "Practice: draw how three systems share", "Three radio systems have four users A, B, C and D. (a) Four sensors send at the same time on the same frequency, and each multiplies its bits by its own code. (b) Four repair teams speak on one channel in turn: A, B, C, D, then A again. (c) Four stations send music all day, each on its own frequency. Draw each system in the time-frequency plane. Which method is it, and why?", [
        ["", T("CDMA: the time and the band are the same for all. Only the code is different.")],
        ["", T("TDM: one user at a time, and each one has the whole channel in its turn.")],
        ["", T("FDM: all send at the same time, but each has its own band.")],
      ], ["cdma", "tdm", "fdm"].map((k, i) => DRAW(plane("blank", 104), plane(k, 104), { step: i + 1 })), { labelw: 0, letters: true, rowh: 104, gap: 8 })),

      inClass(1, 2, 2, practice(P1, "Practice: telephone calls for an island", "A radio link carries the telephone calls of an island. Speech has frequencies up to 3.4 kHz, and the link may use 100 kHz. Guard bands of 1.2 kHz stand between the channels and also at both edges of the band. The island needs 18 calls at the same time. Is AM with two sidebands possible, or must the link use SSB (single sideband)? What is the price of this choice?", [
        ["Variables", T("$B_s$: 6.8 (AM), 3.4 (SSB) kHz, $N + 1$ gaps")],
        ["Equation", "N\\cT{B_s} + (N + 1)\\cT{B_g} \\le \\cT{B_T}", "N\\,(\\cT{B_s + B_g}) \\le \\cT{B_T - B_g}"],
        ["AM", "N \\le \\dfrac{\\cT{100 - 1.2}}{\\cT{6.8 + 1.2}} = 12.4 \\;\\Rightarrow\\; \\cR{12}\\ \\text{calls}"],
        ["SSB", "N \\le \\dfrac{\\cT{100 - 1.2}}{\\cT{3.4 + 1.2}} = 21.5 \\;\\Rightarrow\\; \\cR{21}\\ \\text{calls}"],
        ["ans", T("SSB: 21 calls. The price is a receiver that makes its own exact carrier.")],
      ], [
        spec(140, { y: [0, 1.7], pad: { l: 10, r: 40, t: 18, b: 10 }, curves: [band(3.9, 1.1, 1, 0.8), band(6.1, 1.1, 1, 0.8)], stems: [{ x: [5], y: [1.25], cls: "1", arrow: true }], labels: [[0.1, 1.75, "one AM channel", "tl"]] }),
        spec(140, { y: [0, 1.7], pad: { l: 10, r: 40, t: 18, b: 10 }, curves: [band(5, 1.1, 1, 0.8)], labels: [[0.1, 1.75, "one SSB channel", "tl"]] }),
      ], { labelw: 104, gap: 10 })),

      /* ---------------- 2. Time-division multiplexing ---------------- */
      divider(P2, W("slotBar", { w: FW, h: 330, T: 8, rows: [0, 1, 2].map((r) => ({ y: 50 + 90 * r, h: 56, slots: range(0, 7, 1).map((k) => [k, 1, U[(k + r * 8) % 4], NAME[(k + r * 8) % 4]]) })) })),

      (() => {
        const m = [(t) => 0.42 * sin(TAU * t / 5.2 + 0.4), (t) => 0.38 * cos(TAU * t / 3.7 + 0.5), (t) => 0.4 * sin(TAU * t / 7 + 2)], at = range(0.5, 8.5, 1), k3 = (i) => i % 3;
        const col = [1, 2, 4], ax = { x: [0, 9] };
        return concept(P2, "The signals take turns", DEF([
          ["1", 0, "Sample in turn", "A fast switch takes one sample of A, then one of B, then one of C. Then it starts again with A."],
          ["2", 0, "Send one after another", "Each sample uses the whole bandwidth of the line, but only for a short time."],
          ["3", 1, "Frame and time slot", "One round of all the signals is a <b>frame</b>. The part of one signal in it is its <b>time slot</b>."],
        ], { rowh: 134, gap: 14 }), [
          mini(140, Object.assign({ y: [-0.5, 2.55], xaxis: "bottom", pad: { l: 10, r: 40, t: 6, b: 8 }, curves: m.map((f, i) => ({ f: (t) => 2 - i + f(t), cls: "s" + col[i] + " pl-thin" })), dots: at.map((t, i) => [t, 2 - k3(i) + m[k3(i)](t), "f" + col[k3(i)] + " s" + col[k3(i)]]), labels: [] }, ax)),
          mini(140, Object.assign({ y: [-0.5, 0.5], pad: { l: 10, r: 40, t: 8, b: 8 }, curves: at.map((t, i) => ({ f: () => m[k3(i)](t), x: [t - 0.36, t + 0.36], n: 2, cls: "s" + col[k3(i)], fill: "f" + col[k3(i)] })) }, ax)),
          bar(140, { T: 9, lw: 10, r: 40, rows: [{ y: 14, h: 58, axis: true, slots: at.map((t, i) => [t - 0.5, 1, col[k3(i)], NAME[k3(i)]]), spans: [[0, 3, "one frame", 1], [6, 7, "slot", 1]] }], labels: [[9.35, 66, "$t$", "bl"]] }),
        ], { top: [T("<b>Time-division multiplexing</b> sends the signals one after another, in short pieces.")],
          bottom: [T("A piece can be one pulse with the height of the sample, or a group of bits. All the systems of today send bits.")] });
      })(),

      concept(P2, "The numbers of a frame", [
        KEY("\\cT{R_T} = \\underbrace{(\\cH{Nn + b})}_{\\text{bits in one frame}} \\times \\underbrace{\\cT{F}}_{\\text{frames per second}}"),
        DEF([
          ["$N, n$", 2, "$N$ signals, and $n$ bits of each one in a frame", "For example, $n$ is the number of bits of one sample."],
          ["$b$", 2, "Framing bits", "They mark the start of the frame."],
          ["$F$", 1, "Frame rate: a frame lasts $T_f = 1/F$", "With one sample of each signal in a frame, $F$ is the sampling rate $f_s$."],
          ["$R_T$", 1, "Bit rate of the line, in b/s", "One bit lasts $T_b = 1/R_T$. One slot lasts $nT_b$."],
        ], { gap: 8 }),
      ], [
        bar(290, { T: 14.6, rows: [
          { y: 56, h: 60, slots: [[0, 1, "d", "", 0.7], [1, 3, 1, "A"], [4, 3, 2, "B"], [7, 3, 4, "C"], [10, 3, 0, "D"], [13, 1, "d", "", 0.7], [14, 0.6, 1, ""]], spans: [[0, 13, "$T_f$", 1, "b"], [10, 13, "slot", 1]] },
          { y: 186, h: 50, slots: [1, 0, 1, 1, 0, 0, 1, 0].map((v, k) => [1.4 + k * 1.45, 1.45, 1, String(v), v ? 0.45 : 0.12]), spans: [[1.4, 1.4 + 8 * 1.45, "$n = 8$ bits", 2]] },
        ], zoom: [[1, 4, 0, 1.4, 13, 1]] }),
        T("The <b>efficiency</b> is the part of the bits that belongs to the signals:"),
        KEY("\\cR{\\eta} = \\dfrac{\\cH{Nn}}{\\cH{Nn + b}}", { tone: "ans" }),
      ], { bottom: [T("For example, $N = 4$, $n = 8$ and $b = 1$: a frame has $4 \\times 8 + 1 = 33$ bits. With $F = 8000$ frames per second, $R_T = 33 \\times 8000 = 264\\,000$ b/s and $\\eta = 32/33 = 97$%.")] }),

      concept(P2, "How long one frame lasts", [
        FL([
          ["Arrive", T("Each signal brings $R_b$ bits per second. In the time $T_f$ of one frame, these bits arrive:"), "\\cT{R_b}\\,\\cT{T_f}"],
          ["Leave", T("They must all fit into the slot of $n$ bits in the next frame:"), "\\cT{R_b}\\,\\cT{T_f} = \\cH{n} \\;\\Rightarrow\\; \\cT{T_f} = \\dfrac{\\cH{n}}{\\cT{R_b}}"],
          ["Line", T("It sends $N$ slots of $n$ bits in each $T_f$:"), "\\cT{R_T} = \\dfrac{N\\cH{n}}{\\cT{T_f}} = N\\cH{\\cancel{n}} \\times \\dfrac{\\cT{R_b}}{\\cH{\\cancel{n}}}"],
        ], { labelw: 88, gap: 7, frag: false }),
        KEY("\\cT{T_f} = \\dfrac{\\cH{n}}{\\cT{R_b}}, \\qquad \\cT{R_T} = N\\cT{R_b} \\;\\;\\text{(without framing bits)}", { tone: "ans" }),
        T("$T_f$ does not depend on the number of signals $N$.", { style: { paddingBottom: "4px" } }),
      ], [bar(370, { T: 3.1, lw: 64, r: 26, rows: [
        { y: 24, h: 46, name: "A", c: 1, slots: [[0, 1, 1, "8 bits"], [1, 1, 1, "8 bits", 0.12], [2, 1, 1, "", 0.12]] },
        { y: 84, h: 46, name: "B", c: 2, slots: [[0, 1, 2, "8 bits"], [1, 1, 2, "8 bits", 0.12], [2, 1, 2, "", 0.12]] },
        { y: 144, h: 46, name: "C", c: 4, slots: [[0, 1, 4, "8 bits"], [1, 1, 4, "8 bits", 0.12], [2, 1, 4, "", 0.12]] },
        { y: 252, h: 60, name: "line", axis: true, slots: [0, 1, 2].flatMap((r) => [1, 2, 4].map((c, i) => [r + i / 3, 1 / 3, c, r === 0 ? "" : NAME[i], r === 1 ? 0.3 : 0.12])), spans: [[1, 2, "$T_f$", 1]] },
      ], zoom: [[0, 1, 2, 1, 2, 3]], labels: [[3.1, 306, "$t$", "bl"]] }),
        T("With 8 bits and $R_b = 32$ kb/s: $T_f = 8/32\\,000$ s = 250 µs.", { style: { paddingBottom: "4px" } })]),

      example(P2, "Example: six remote terminals on one line", "<b>Six</b> remote terminal units send <b class='c1'>19.2 kb/s</b> each. One frame has <b class='c2'>one byte</b> of each unit, and no framing bits.", "$R_T$, and the time of a frame, a slot, a bit", [
        ["Variables", T("$N = 6$, $R_b = 19\\,200$ b/s, $n = 8$ bits, $b = 0$")],
        ["Equation", "\\cT{R_T} = N\\cT{R_b}, \\qquad \\cT{T_f} = \\dfrac{\\cH{n}}{\\cT{R_b}}, \\qquad \\cT{T_b} = \\dfrac{1}{\\cT{R_T}}"],
        ["Line", "\\cT{R_T} = 6 \\times \\cT{19.2} = \\cT{115.2}\\ \\text{kb/s}"],
        ["Frame", "\\cT{T_f} = \\dfrac{\\cH{8}}{\\cT{19\\,200}} = \\cT{417}\\ \\text{µs}"],
        ["Slot, bit", "\\dfrac{\\cT{417}}{6} = \\cT{69.4}\\ \\text{µs}, \\qquad \\cT{T_b} = \\dfrac{1}{\\cT{115\\,200}} = \\cT{8.68}\\ \\text{µs}"],
        ["ans", T("115.2 kb/s. A frame lasts 417 µs, a slot 69.4 µs, a bit 8.68 µs.")],
      ], bar(260, { T: 7, rows: [
        { y: 60, h: 60, slots: range(1, 6, 1).map((k) => [k - 1, 1, 1, String(k), k % 2 ? 0.35 : 0.15]).concat([[6, 1, 1, "1", 0.35]]), spans: [[0, 6, "417 µs", 1, "b"], [2, 3, "69.4 µs", 1]] },
      ] }), { labelw: 112, gap: 10, show: [[0, 4]] }),

      example(P2, "Example: currents and voltages in one frame", "In a substation, a merging unit turns <b>8 currents and voltages</b> into numbers: <b class='c1'>4 kSa/s</b> with <b class='c2'>16 bits</b>. Each frame has <b class='c2'>16 framing bits</b>.", "$R_T$, $\\eta$ and the bandwidth", [
        ["Variables", T("$N = 8$, $n = 16$, $b = 16$, $F = f_s = 4000$")],
        ["Equation", "\\cT{R_T} = (\\cH{Nn + b})\\cT{F}, \\qquad \\cR{\\eta} = \\dfrac{\\cH{Nn}}{\\cH{Nn + b}}", rule("\\cT{B_{\\min}} = \\cT{R_T}/2 \\;\\text{(two bits per cycle)}")],
        ["Substitute", "\\cH{8 \\times 16 + 16} = \\cH{144}\\ \\text{bits}, \\quad \\cT{R_T} = \\cH{144} \\times \\cT{4000}"],
        ["Calculate", "\\cT{R_T} = \\cT{576}\\ \\text{kb/s}, \\qquad \\cR{\\eta} = \\cH{128}/\\cH{144} = \\cR{0.889}", "\\cT{B_{\\min}} = \\cT{576}/2 = \\cT{288}\\ \\text{kHz}"],
        ["ans", T("576 kb/s in at least 288 kHz. 89% of the bits are samples.")],
      ], [
        mini(170, { x: [0, 4], y: [-1.2, 1.2], curves: [0, 1, 2].map((k) => ({ f: (t) => sin(TAU * t / 2 - k * TAU / 3), cls: "s" + U[k] })) }),
        bar(110, { T: 9, rows: [{ y: 10, h: 54, slots: [[0, 1, "d", "", 0.7]].concat(range(1, 8, 1).map((k) => [k, 1, U[(k - 1) % 4], String(k)])), spans: [[0, 9, "one frame: 250 µs", 1]] }] }),
      ], { labelw: 116, gap: 8 }),

      (() => {
        const bits = [1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1], col = (k) => (k < 3 || k > 14 ? "d" : [1, 2, 4][floor((k - 3) / 4)]);
        return concept(P2, "The receiver must find the start of the frame", [
          DEF([
            ["1", 3, "The right start", "Each receiver gets its own 4 bits: 5, 8 and 3."],
            ["2", 2, "One bit too late", "All the values are wrong: 11, 0 and 7."],
            ["3", 0, "The framing pattern", "Every frame starts with the same known bits, here 1 1 0. The receiver looks for them."],
          ], { gap: 12 }),
          T("Data can look like the pattern: 3 given bits appear by chance in 1 of $2^3 = 8$ places. So the receiver checks the same place in several frames."),
          T("Transmitter and receiver need the same bit clock and the same start. This is <b>synchronization</b>. Without it, TDM does not work."),
        ], bar(420, { T: 16, rows: [
          { y: 46, h: 52, slots: bits.map((v, k) => [k, 1, col(k), String(v), k < 3 || k > 14 ? 0.55 : 0.2]) },
          { y: 180, h: 52, slots: [[3, 4, 1, "5"], [7, 4, 2, "8"], [11, 4, 4, "3"]] },
          { y: 314, h: 52, slots: [[4, 4, 5, "11"], [8, 4, 5, "0"], [12, 4, 5, "7"]] },
        ], labels: [[0, 24, "bits on the line", "l"], [9, 160, "right start", "c", "c3"], [10, 294, "one bit too late", "c", "c5"]], vlines: [[3, 40, 232], [4, 40, 366]] }));
      })(),

      example(P2, "Example: fast and slow signals in one frame", "A and B need <b class='c1'>1000 Sa/s</b>, C <b class='c1'>2000</b> and D <b class='c1'>4000 Sa/s</b>. A sample has <b class='c2'>10 bits</b>, and a frame has <b class='c2'>4 framing bits</b>.", "the slots of a frame, and $R_T$", [
        ["Frame", T("Each slow signal has 1 slot in a frame:"), "\\cT{F} = \\cT{1000}\\ \\text{frames/s}"],
        ["Slots", "\\text{C: } \\dfrac{\\cT{2000}}{\\cT{1000}} = 2, \\quad \\text{D: } \\dfrac{\\cT{4000}}{\\cT{1000}} = 4", "\\text{all: } 1 + 1 + 2 + 4 = 8\\ \\text{slots}"],
        ["Equation", "\\cT{R_T} = (\\text{slots} \\times \\cH{n + b}) \\times \\cT{F}"],
        ["Substitute", "\\cT{R_T} = (\\cH{8 \\times 10 + 4}) \\times \\cT{1000} = \\cT{84}\\ \\text{kb/s}"],
        ["ans", T("8 slots in each frame, 84 kb/s")],
      ], [
        bar(150, { T: 8.5, rows: [{ y: 44, h: 56, slots: [[0, 0.5, "d", "", 0.7]].concat([3, 2, 3, 0, 3, 2, 3, 1].map((u, k) => [0.5 + k, 1, U[u], NAME[u]])), spans: [[0, 8.5, "one frame: 1 ms", 1, "t"]] }] }),
        T("The slots of D have equal distances, because its samples come at equal times."),
        T("With one slot for each signal, $F$ must be 4000: $(4 \\times 10 + 4) \\times 4000 = 176$ kb/s, two times as much."),
      ], { labelw: 116, gap: 12, show: [[0, 2], [1, 2], [2, 5]] }),

      concept(P2, "Fixed slots, or slots only for data", DEF([
        ["1", 1, "Synchronous TDM: fixed slots", "Strength: the delay is always the same, and no address is needed.<br>Limit: an empty slot (dashed) is lost."],
        ["2", 2, "Statistical TDM: a slot only for data", "Strength: many users can share a slow line.<br>Limit: each slot needs an address (dark). Data wait in a buffer when many users send at once."],
      ], { rowh: 178, gap: 14 }), [
        bar(182, { T: 12, rows: [{ y: 50, h: 56, axis: true, slots: [0, -1, 2, -1, 0, 1, -1, -1, -1, 1, -1, 3].map((u, k) => (u < 0 ? [k, 1, "n", ""] : [k, 1, U[u], NAME[u]])), spans: [[0, 4, "frame", 1]] }] }),
        bar(182, { T: 12, rows: [{ y: 50, h: 56, axis: true, slots: [0, 2, 0, 1, 1, 3].flatMap((u, k) => [[1.42 * k, 0.42, 0, "", 0.85], [1.42 * k + 0.42, 1, U[u], NAME[u]]]) }], labels: [[10.3, 78, "free", "c", "dim"]] }),
      ], { top: [T("A computer or a meter is silent most of the time. Here, four users send only six pieces of data.")],
        bottom: [T("Choose synchronous TDM for speech and for protection signals, because their delay must be constant. Choose statistical TDM for computer data. Ethernet and the internet work in this way.")] }),

      example(P2, "Example: 24 calls with FDM or with TDM", "<b>24 calls</b> share a cable that passes <b class='c1'>500 kHz</b>. FDM needs <b class='c1'>4 kHz</b> for each call (SSB). TDM needs <b class='c1'>64 kb/s</b> for each call.", "the bandwidth of both methods", [
        ["FDM", "\\cT{B_T} = 24 \\times \\cT{4} = \\cT{96}\\ \\text{kHz}"],
        ["TDM", "\\cT{R_T} = 24 \\times \\cT{64} = \\cT{1536}\\ \\text{kb/s}", rule("\\cT{B_{\\min}} = \\cT{R_T}/2 \\;\\text{(two bits per cycle)}"), "\\cT{B_{\\min}} = \\cT{1536}/2 = \\cT{768}\\ \\text{kHz}"],
        ["ans", T("Only FDM fits into this cable. TDM needs 8 times as much bandwidth.")],
      ], [
        plot({ h: 236, x: [0, 850], y: [0, 3], xaxis: "bottom", xticks: [0, 96, 500, 768], yticks: [], yaxisLine: false, grid: false, xlabel: "kHz", pad: { l: 14, r: 66, t: 14, b: 42 }, curves: [[96, 2.1, 1], [768, 1.1, 2]].map(([v, y, c]) => ({ f: () => y + 0.6, x: [0, v], n: 2, base: y, cls: "s" + c, fill: "f" + c })), vlines: [[500, "s3 pl-dash"]], labels: [[116, 2.4, "FDM", "l", "c1"], [250, 1.4, "TDM", "c", "c2"], [490, 0.45, "cable", "r", "c3"]] }),
        T("On a fibre, bandwidth is cheap. TDM is the usual choice there, because repeaters make the bits clean again."),
      ], { labelw: 104, gap: 14, show: [[0, 2], [1, 3]] }),

      QUICK(P2, "FDM and TDM", [
        ["12 channels of 4 kHz have guard bands of 0.5 kHz between them. Find the total bandwidth.", T("12 channels have $12 - 1 = 11$ guard bands."), "\\cT{B_T} = 12 \\times 4 + 11 \\times 0.5", "= 48 + 5.5 = \\cT{53.5}\\ \\text{kHz}"],
        ["A band has 100 kHz. One channel needs 8 kHz, and a guard band 2 kHz. How many channels fit?", "N \\le \\dfrac{\\cT{B_T} + \\cT{B_g}}{\\cT{B_s} + \\cT{B_g}} = \\dfrac{100 + 2}{8 + 2} = 10.2", T("10 channels")],
        ["TDM joins 6 signals of 32 kb/s, without framing bits. Find the total bit rate.", "\\cT{R_T} = 6 \\times 32 = \\cT{192}\\ \\text{kb/s}"],
        ["One frame has one byte of each of these 6 signals. How long does it last?", "6 \\times 8 = 48\\ \\text{bits}", "\\cT{T_f} = \\dfrac{48}{192\\,000} = 0.00025\\ \\text{s} = \\cT{0.25}\\ \\text{ms}"],
      ]),

      inClass(2, 1, 2, practice(P2, "Practice: sensors on a radio modem", "A radio modem in a wind farm carries 250 kb/s. Vibration sensors have frequencies up to 800 Hz. Their signals are sampled 25% faster than the Nyquist rate, with 12 bits per sample. A frame has one sample of each sensor and 8 framing bits. How many sensors can share the modem? How long is a frame, and how many bits per second stay free?", [
        ["Frame", "\\cT{F} = \\cT{f_s} = 1.25 \\times 2 \\times \\cT{800} = \\cT{2000}\\ \\text{Hz}"],
        ["Bits", "\\cH{Nn + b} \\le \\dfrac{\\cT{R_T}}{\\cT{F}} = \\dfrac{\\cT{250\\,000}}{\\cT{2000}} = \\cH{125}\\ \\text{bits}"],
        ["Number", "N \\le \\dfrac{\\cH{125 - 8}}{\\cH{12}} = 9.75 \\;\\Rightarrow\\; N = 9"],
        ["Used", "\\cT{R_T} = (\\cH{9 \\times 12 + 8}) \\times \\cT{2000} = \\cT{232}\\ \\text{kb/s}"],
        ["ans", T("9 sensors. A frame lasts 1/2000 s = 0.5 ms, and 18 kb/s stay free.")],
      ], [W("chain", { w: FW, h: 80, blocks: [["Sensors", "", ""], ["MUX", "", ""], ["Modem", "", ""]] }), mini(180, { y: [-1.2, 1.2], curves: [{ f: (t) => 0.5 * sin(TAU * 1.3 * t) + 0.35 * sin(TAU * 3.7 * t + 1) + 0.15 * sin(TAU * 6.9 * t), cls: "s0", n: 1400 }] })], { labelw: 104, gap: 12 })),

      inClass(2, 2, 2, practice(P2, "Practice: a trip command must not wait", "A multiplexer combines 16 channels of 64 kb/s, and each frame has 32 framing bits. One channel carries the trip command of a protection relay. A bit can wait one whole frame for its slot, and the relay allows 1 ms for this. Find the time of a frame and the efficiency with 1 byte and with 32 bytes of each channel. Which size is best, and how fast is the line then?", [
        ["Equation", "\\cT{T_f} = \\dfrac{\\cH{n}}{\\cT{R_b}}, \\qquad \\cR{\\eta} = \\dfrac{\\cH{Nn}}{\\cH{Nn + b}} = \\dfrac{\\cH{16n}}{\\cH{16n + 32}}"],
        ["1 byte", "\\cT{T_f} = \\dfrac{\\cH{8}}{\\cT{64\\,000}} = \\cT{0.125}\\ \\text{ms}, \\quad \\cR{\\eta} = \\dfrac{\\cH{128}}{\\cH{160}} = \\cR{80\\%}"],
        ["32 bytes", "\\cT{T_f} = \\dfrac{\\cH{256}}{\\cT{64\\,000}} = \\cT{4}\\ \\text{ms}, \\quad \\cR{\\eta} = \\dfrac{\\cH{4096}}{\\cH{4128}} = \\cR{99\\%}"],
        ["1 ms", "\\cH{n} = \\cT{64} \\times \\cT{1} = \\cH{64}\\ \\text{bits}, \\quad \\cR{\\eta} = \\dfrac{\\cH{1024}}{\\cH{1056}} = \\cR{97\\%}"],
        ["ans", T("8 bytes: within 1 ms, with 97%. The line has $1056 \\times 1000 = 1.056$ Mb/s.")],
      ], bar(230, { T: 8, rows: [
        { y: 44, h: 44, axis: true, slots: range(0, 7, 1).flatMap((k) => [[k, 0.2, "d", "", 0.7], [k + 0.2, 0.8, 1, ""]]) },
        { y: 156, h: 44, axis: true, slots: [[0, 0.2, "d", "", 0.7], [0.2, 3.8, 1, ""], [4, 0.2, "d", "", 0.7], [4.2, 3.8, 1, ""]] },
      ], labels: [[0, 22, "short frames", "l"], [0, 134, "long frames", "l"]] }), { labelw: 108, gap: 13 })),

      /* ---------------- 3. E1 and T1 lines ---------------- */
      divider(P3, e1Grid(300, (k) => [k === 0 ? 2 : k === 16 ? 4 : 1, k % 2 ? 0.2 : 0.4])),

      concept(P3, "E1: thirty telephone calls on one line", [
        FL([
          ["Voice", T("Speech up to 3.4 kHz is sampled at 8 kSa/s with 8 bits. One call needs $8000 \\times 8 = 64$ kb/s.")],
          ["Frame", T("Each frame has one sample of each signal, so it lasts 1/8000 s = 125 µs.")],
          ["Slots", T("A frame has 32 slots of 8 bits: $32 \\times 8 = 256$ bits.")],
          ["Rate", T("256 bits, 8000 times per second:")],
        ], { labelw: 96, gap: 12, frag: false }),
        KEY("\\cT{R_T} = \\cH{32 \\times 8} \\times \\cT{8000} = \\cR{2.048}\\ \\text{Mb/s}", { tone: "ans" }),
        T("Thailand, Europe and most other countries use E1. A slot can also carry data with 64 kb/s, for example from a protection relay."),
      ], [
        e1Grid(216, (k) => [k === 0 ? 2 : k === 16 ? 4 : 1, k === 0 || k === 16 ? 0.5 : 0.15]),
        T("<b class='c2'>Slot 0: framing.</b> A fixed pattern marks the start of the frame."),
        T("<b class='c4'>Slot 16: signalling.</b> It says who calls and when a call ends."),
        T("<b class='c1'>The other 30 slots</b> carry calls or data."),
      ]),

      { kind: "concept", part: P3, title: "E1 and T1 side by side",
        blocks: [
          W("slotBar", { w: 1120, h: 152, T: 257, lw: 50, rows: [
            { y: 34, h: 44, name: "E1", slots: range(0, 31, 1).map((k) => [8 * k, 8, k === 0 ? 2 : k === 16 ? 4 : 1, k === 0 || k === 16 ? "" : "", k === 0 || k === 16 ? 0.6 : k % 2 ? 0.15 : 0.32]) },
            { y: 98, h: 44, name: "T1", slots: [[0, 1.8, 2, "", 0.9]].concat(range(0, 23, 1).map((k) => [1.8 + (254.2 / 24) * k, 254.2 / 24, 1, "", k % 2 ? 0.15 : 0.32])) },
          ], labels: [[256, 16, "125 µs", "r", "c1"], [4, 16, "framing", "l", "c2"], [132, 16, "signalling", "c", "c4"]] }),
          TB(["", "E1", "T1"], [
            ["Bits in one frame", "$32 \\times 8 = 256$", "$24 \\times 8 + 1 = 193$"],
            ["Bit rate (8000 frames/s)", "$256 \\times 8000 = 2.048$ Mb/s", "$193 \\times 8000 = 1.544$ Mb/s"],
            ["Time of one bit, $1/R_T$", "0.488 µs", "0.648 µs"],
            ["Calls of 64 kb/s", "30", "24"],
            ["Efficiency", "$30 \\times 64/2048 = 93.75\\%$", "$24 \\times 64/1544 = 99.5\\%$"],
            ["Used in", "Thailand, Europe", "North America, Japan"],
          ], { full: true, widths: [360, 380, 380] }),
          T("T1 has almost no overhead, but E1 has its own slot for the signalling. Both frames last 125 µs, because both systems sample speech at 8 kSa/s."),
        ] },

      example(P3, "Example: one E1 line between two substations", "An E1 line carries <b>3 data channels</b> of 64 kb/s for protection and control, <b>6 calls</b>, <b>3 meters</b> of 19.2 kb/s and a <b>camera</b> of 512 kb/s.", "the slots that stay free", [
        ["Equation", "\\text{slots} = \\dfrac{\\cT{\\text{bit rate}}}{\\cT{64\\ \\text{kb/s}}} \\;\\;\\text{(rounded up)}"],
        ["Data", T("3 channels of 64 kb/s: 3 slots")],
        ["Calls", T("6 calls of 64 kb/s: 6 slots")],
        ["Meters", T("$3 \\times 19.2 = 57.6$ kb/s: together 1 slot")],
        ["Camera", T("$512/64 = 8$ slots")],
        ["Sum", T("$3 + 6 + 1 + 8 = 18$ of the 30 slots")],
        ["ans", T("12 slots are free: $12 \\times 64 = 768$ kb/s")],
      ], [
        e1Grid(236, (k) => { const j = k > 16 ? k - 1 : k; return k === 0 || k === 16 ? ["d", 0.6] : j <= 3 ? [2, 0.4] : j <= 9 ? [1, 0.3] : j === 10 ? [3, 0.4] : j <= 18 ? [4, 0.35] : ["n"]; }),
        T("<b class='c2'>Data</b>, <b class='c1'>calls</b>, <b class='c3'>meters</b>, <b class='c4'>camera</b>. Dashed: free. Grey: framing and signalling"),
      ], { labelw: 110, gap: 10, show: [[0, 7], [1, 7]] }),

      solved(P3, "Example: the telephone system of a ship", "The telephone system of a ship carries 20 calls. Each voice is sampled at 8 kSa/s and coded with 10 bits. A slot has one more bit for signalling, and a frame has one framing bit. Find the bit rate and the time of one bit. Is a cable for 1 MHz good enough? Which part of the bits is speech?", [
        ["One frame", T("20 slots of $10 + 1 = 11$ bits, and 1 framing bit: $20 \\times 11 + 1 = 221$ bits")],
        ["Line", T("One frame for each sample: 8000 per second"), "\\cT{R_T} = \\cH{221} \\times \\cT{8000} = \\cT{1\\,768\\,000}\\ \\text{b/s} = \\cT{1.768}\\ \\text{Mb/s}"],
        ["One bit", "\\cT{T_b} = 1/\\cT{R_T} = 1/\\cT{1\\,768\\,000} = \\cT{0.566}\\ \\text{µs}"],
        ["Cable", "\\cT{B_{\\min}} = \\cT{R_T}/2 = \\cT{1.768}/2 = \\cT{0.884}\\ \\text{MHz} < 1\\ \\text{MHz}"],
        ["Speech", "\\cH{20 \\times 10} = \\cH{200}\\ \\text{of}\\ \\cH{221}\\ \\text{bits}: \\;\\; 200/221 = \\cR{0.905}"],
        ["ans", T("1.768 Mb/s, 0.566 µs. The cable is good enough. 90.5% is speech.")],
      ], bar(200, { T: 12, rows: [{ y: 60, h: 56, slots: range(0, 9, 1).map((k) => [0.5 + k, 1, 1, "", k % 2 ? 0.15 : 0.32]).concat([[10.5, 1, 4, "", 0.5]]), spans: [[0.5, 10.5, "speech", 1]] }], labels: [[11.5, 38, "signalling", "r", "c4"]] }), { labelw: 116, gap: 8 }),

      /* ---------------- 4. Wavelength-division multiplexing ---------------- */
      divider(P4, W("muxSys", { w: FW, h: 340, lw: 44, rw: 44, in: ["$\\lambda_1$", "$\\lambda_2$", "$\\lambda_3$", "$\\lambda_4$"], out: ["$\\lambda_1$", "$\\lambda_2$", "$\\lambda_3$", "$\\lambda_4$"], box: ["", ""] })),

      concept(P4, "Several lasers in one fibre", [
        DEF([
          ["1", 0, "One laser for each signal", "Each laser has its own wavelength $\\lambda$: its own colour of light."],
          ["2", 0, "Optical multiplexer", "It guides all the light into one fibre."],
          ["3", 0, "Optical filters", "They separate the wavelengths. A photodiode for each one turns the light into a current."],
        ], { gap: 14 }),
        KEY("\\cT{f} = \\dfrac{c}{\\cT{\\lambda}} = \\dfrac{3 \\times 10^8}{1550 \\times 10^{-9}} = \\cT{193.5 \\times 10^{12}}\\ \\text{Hz} = \\cT{193.5}\\ \\text{THz}"),
        T("$c$ is the speed of light. WDM is FDM for light. Near 1550 nm (infrared), a fibre has its smallest loss."),
      ], [
        W("muxSys", { w: FW, h: 330, lw: 78, rw: 78, in: ["193.1", "193.2", "193.3", "193.4"], out: ["193.1", "193.2", "193.3", "193.4"], mid: "one fibre" }),
        T("Four lasers with their frequencies in THz. The spacing between them is 0.1 THz = 100 GHz."),
      ]),

      concept(P4, "The spacing in hertz and in nanometres", [
        FL([
          ["Two lasers", T("Two neighbours have the wavelengths $\\lambda_1$ and $\\lambda_2$:"), "\\cT{\\Delta f} = \\dfrac{c}{\\cT{\\lambda_1}} - \\dfrac{c}{\\cT{\\lambda_2}}"],
          ["One fraction", T("The common denominator is $\\lambda_1\\lambda_2$:"), "\\cT{\\Delta f} = \\dfrac{c\\,\\cT{\\lambda_2} - c\\,\\cT{\\lambda_1}}{\\cT{\\lambda_1\\lambda_2}} = \\dfrac{c\\,(\\cT{\\lambda_2 - \\lambda_1})}{\\cT{\\lambda_1\\lambda_2}}"],
          ["Close", T("$\\lambda_2 - \\lambda_1$ is $\\Delta\\lambda$. Both are close to $\\lambda$, so $\\lambda_1\\lambda_2 \\approx \\lambda^2$.")],
        ], { labelw: 132, gap: 12, frag: false }),
        KEY("\\cT{\\Delta f} = \\dfrac{c\\,\\cT{\\Delta\\lambda}}{\\cT{\\lambda}^2} \\qquad \\Rightarrow \\qquad \\cT{\\Delta\\lambda} = \\dfrac{\\cT{\\lambda}^2\\,\\cT{\\Delta f}}{c}", { tone: "ans" }),
        T("$c = 3 \\times 10^8$ m/s is the speed of light."),
      ], [
        plot({ h: 330, x: [1536, 1564], y: [191.6, 195.6], xaxis: "bottom", xticks: [1540, 1550, 1560], yticks: [[192.31, "192.3"], [193.55, "193.5"], [194.81, "194.8"]], xlabel: "nm", ylabel: "THz", pad: { l: 74, r: 60, t: 34, b: 42 },
          curves: [{ f: (l) => 3e5 / l, cls: "s0" }], dots: [[1540, 3e5 / 1540, "f1 s1"], [1560, 3e5 / 1560, "f1 s1"]], spans: [[1540, 1560, 191.95, 1, "$\\Delta\\lambda$ = 20 nm"]], rises: [[1561.6, 3e5 / 1560, 3e5 / 1540, 1, ""]], labels: [[1561, 194.45, "$\\Delta f$ = 2.5 THz", "r", "c1"]] }),
        T("At 1550 nm, a spacing of 100 GHz is less than 1 nm:"),
        M("\\dfrac{(1550 \\times 10^{-9})^2 \\times 10^{11}}{3 \\times 10^8} = \\cT{0.80}\\ \\text{nm}", { style: { paddingBottom: "6px" } }),
      ]),

      example(P4, "Example: the capacity of one fibre", "A link uses the band from <b class='c1'>1530 to 1565 nm</b>. Each channel has <b>200 Gb/s</b> and a spacing of <b class='c1'>75 GHz</b>.", "the number of channels and the bit rate", [
        ["Equation", "\\cT{f} = \\dfrac{c}{\\cT{\\lambda}}, \\qquad N \\le \\dfrac{\\text{width of the band}}{\\cT{\\Delta f}}"],
        ["Edges", "\\dfrac{3 \\times 10^8}{1530 \\times 10^{-9}} = \\cT{196.08 \\times 10^{12}}\\ \\text{Hz} = \\cT{196.08}\\ \\text{THz}", "\\dfrac{3 \\times 10^8}{1565 \\times 10^{-9}} = \\cT{191.69 \\times 10^{12}}\\ \\text{Hz} = \\cT{191.69}\\ \\text{THz}"],
        ["Width", "\\cT{196.08 - 191.69} = \\cT{4.39}\\ \\text{THz} = \\cT{4390}\\ \\text{GHz}"],
        ["Calculate", "N \\le \\dfrac{\\cT{4390}}{\\cT{75}} = 58.5 \\;\\Rightarrow\\; N = 58"],
        ["ans", T("58 channels: $58 \\times 200$ Gb/s = 11.6 Tb/s")],
      ], [
        plot({ h: 250, x: [191.2, 196.9], y: [0, 1.5], xaxis: "bottom", xticks: [[191.69, "191.7"], [196.08, "196.1"]], yticks: [], yaxisLine: false, grid: false, xlabel: "THz", pad: { l: 24, r: 66, t: 24, b: 42 }, curves: [{ f: () => 1, x: [191.69, 196.08], n: 2, cls: "s1", fill: "f1" }], labels: [[193.9, 0.5, "4.39 THz", "c", "c1"], [191.69, 1.04, "1565 nm", "b", "c1"], [196.08, 1.04, "1530 nm", "b", "c1"]] }),
        T("1 THz = 1000 GHz, and 1 Tb/s = 1000 Gb/s."),
      ], { labelw: 116, gap: 14 }),

      { kind: "concept", part: P4, title: "Dense or coarse WDM",
        blocks: [TB(["", "Dense WDM (DWDM)", "Coarse WDM (CWDM)"], [
          ["Spacing", "100 or 50 GHz: 0.8 or 0.4 nm", "20 nm"],
          ["Channels", "about 40 to 90 in one fibre", "at most 18 in one fibre"],
          ["Lasers", "exact, with temperature control", "simple, without cooling"],
          ["Distance", "long, with optical amplifiers", "up to about 80 km, without amplifiers"],
          ["Cost", "higher for each channel", "lower for each channel"],
          ["Use", "links between cities, sea cables", "networks of a city or of one company"],
        ], { full: true, widths: [140, 490, 490] }),
          T("A laser drifts when its temperature changes. With 20 nm between the channels, a drift of a few nanometres does not matter. With 0.8 nm, it is an error."),
          T("Choose CWDM for a short link with few channels, because it is cheap. Choose DWDM for a long link or for many channels.")] },

      inClass(3, 1, 2, practice(P4, "Practice: the E1 lines between two offices", "Two offices of a power company need 52 calls at the same time, a video link of 512 kb/s, and ten data channels of 19.2 kb/s. Several whole data channels may share one slot. How many E1 lines with 30 free slots does the company need? A new speech coder needs only 16 kb/s for each call, and four calls share one slot. How many E1 lines are necessary now?", [
        ["Video", "\\cT{512}/\\cT{64} = 8\\ \\text{slots}"],
        ["Data", "\\cT{64}/\\cT{19.2} = 3.3\\text{: three in one slot, so 4 slots}"],
        ["Lines", "\\dfrac{52 + 8 + 4}{30} = \\dfrac{64}{30} = 2.1 \\;\\Rightarrow\\; \\cR{3}\\ \\text{lines}"],
        ["Coder", "\\dfrac{52/4 + 8 + 4}{30} = \\dfrac{25}{30} \\;\\Rightarrow\\; \\cR{1}\\ \\text{line}"],
        ["ans", T("3 lines, but only 1 with the new coder")],
      ], W("muxSys", { w: FW, h: 270, lw: 90, in: ["calls", "video", "data"], out: ["", "", ""], mode: "slots", mid: "E1" }), { labelw: 112, gap: 18 })),

      inClass(3, 2, 2, practice(P4, "Practice: a laser in a hot cabinet", "A laser without cooling moves by 0.1 nm for each degree. At 25 °C it has the right wavelength, near 1550 nm. In the cabinet of a substation, the temperature rises to 60 °C. A CWDM filter passes 6.5 nm on each side of its channel, and a DWDM filter 25 GHz on each side. Does the laser stay inside each filter? How exact must its temperature be for DWDM?", [
        ["Drift", "(60 - 25) \\times \\cT{0.1} = \\cT{3.5}\\ \\text{nm}"],
        ["CWDM", "\\cT{3.5}\\ \\text{nm} < \\cT{6.5}\\ \\text{nm: inside}"],
        ["DWDM", rule("\\cT{\\Delta\\lambda} = \\cT{\\lambda}^2\\,\\cT{\\Delta f}/c"), "\\cT{\\Delta\\lambda} = \\dfrac{(1550 \\times 10^{-9})^2 \\times 25 \\times 10^9}{3 \\times 10^8} = \\cT{0.20}\\ \\text{nm}"],
        ["Control", "\\cT{0.20}/\\cT{0.1} = \\cR{2}\\ \\text{°C}"],
        ["ans", T("CWDM: yes. DWDM: no. The laser needs cooling to 25 ± 2 °C.")],
      ], [[1.05, "CWDM filter"], [0.45, "DWDM filter"]].map(([w, t]) => mini(140, { x: [0, 10], y: [0, 1.75], xaxis: "bottom", xlabel: "$\\lambda$", pad: { l: 10, r: 40, t: 18, b: 10 }, curves: [{ f: (x) => 1.12 / (1 + Math.pow(abs(x - 4) / (2.4 * w), 16)), n: 900, cls: "s3" }, { f: (x) => Math.exp(-Math.pow((x - 4) / 0.09, 2)), n: 2400, cls: "s2" }], labels: [[9.6, 1.8, t, "tr", "c3"], [0.1, 1.8, "laser at 25 °C", "tl", "c2"]] })).concat(T("The two graphs have different scales.")), { labelw: 104, gap: 7 })),

      /* ---------------- 5. Code-division multiple access ---------------- */
      divider(P5, { x: [0, 12], y: [-2.6, 2.6], curves: [steps(add(spread([1, -1, 1], w2), spread([-1, -1, 1], w3)), "s2"), steps([1, 1, 1, 1, -1, -1, -1, -1, 1, 1, 1, 1], "s3 pl-dash")] }),

      (() => {
        const c = [1, -1, 1, 1, -1, 1, -1, -1], d = [1, -1], ax = { x: [0, 16], y: [-1.35, 1.35] }, m = { vlines: [[8, "sd pl-dash pl-thin"]] };
        return concept(P5, "Each bit becomes many chips", [
          DEF([
            ["1", 1, "Data: $R_b$ bits per second", "A bit is +1 or −1 during the whole bit time."],
            ["2", 4, "Code: $L$ chips for each bit", "A chip is +1 or −1. Each user has a different code. Here, $L = 8$."],
            ["3", 2, "Data × code", "This signal goes to the channel. The bit −1 turns the whole code upside down."],
          ], { rowh: 114, gap: 14 }),
          T("The signal changes $L$ times faster and needs $L$ times the bandwidth. This is <b>direct-sequence spread spectrum</b> (DSSS). In a circuit, +1 is the bit 0 and −1 is the bit 1: an XOR gate (exclusive OR) does the multiplication."),
        ], [
          mini(118, Object.assign({ curves: [steps(d.flatMap((b) => Array(8).fill(b)), "s1")] }, ax, m)),
          mini(122, Object.assign({ curves: [steps(c.concat(c), "s4")] }, ax, m)),
          mini(122, Object.assign({ curves: [steps(spread(d, c), "s2")] }, ax, m)),
          T("$R_c$ is the <b>chip rate</b>:"),
          KEY("\\cT{R_c} = L\\,\\cT{R_b}"),
        ]);
      })(),

      concept(P5, "Orthogonal codes", [
        TB(["Code", "Chip 1", "Chip 2", "Chip 3", "Chip 4"], [["$w_1$", "+1", "+1", "+1", "+1"], ["$w_2$", "+1", "−1", "+1", "−1"], ["$w_3$", "+1", "+1", "−1", "−1"], ["$w_4$", "+1", "−1", "−1", "+1"]], { full: true, center: [1, 2, 3, 4] }),
        T("Multiply two codes chip by chip, and add the products:"),
        M(["w_2 \\text{ with } w_3\\text{:} \\quad 1 - 1 - 1 + 1 = \\cR{0}", "w_2 \\text{ with } w_2\\text{:} \\quad 1 + 1 + 1 + 1 = \\cR{4}"]),
        KEY("\\textstyle\\sum w_i\\,w_j = \\cR{0} \\;\\;\\text{for two different codes}, \\qquad \\sum w_i\\,w_i = \\cR{L}", { tone: "ans" }),
        T("Codes with the sum 0 are <b>orthogonal</b>. With 4 chips, there are 4 of them, for 4 users: the <b>Walsh codes</b>."),
      ], [w1, w2, w3, w4].map((c, i) => mini(116, { x: [0, 4], y: [-1.4, 1.4], pad: { l: 52, r: 40, t: 10, b: 8 }, curves: [steps(c, "s4", { fill: "f4" })], labels: [[-0.13, 0, "$w_" + (i + 1) + "$", "r", "c4"]] }))),

      (() => {
        const dA = [1, -1, 1], dB = [-1, -1, 1], a = spread(dA, w2), b = spread(dB, w3), s = add(a, b), p = s.map((v, k) => v * w2[k % 4]), ax = { x: [0, 12], y: [-2.5, 2.5], pad: { l: 10, r: 40, t: 8, b: 8 }, vlines: [[4, "sd pl-dash pl-thin"], [8, "sd pl-dash pl-thin"]] };
        return concept(P5, "Two users on one channel", DEF([
          ["A", 1, "User A sends +1, −1, +1 with $w_2$", "Each bit is four chips of 1 V."],
          ["B", 2, "User B sends −1, −1, +1 with $w_3$", "At the same time, and in the same band"],
          ["$s$", 0, "The channel carries the sum $s$", "Nobody can read the bits of A or B directly."],
          ["$\\times$", 3, "Receiver A: multiply $s$ by $w_2$", "The average over each bit (dashed) is +1, −1, +1: the bits of A. The part of B has the average 0."],
        ], { rowh: 121, gap: 10 }), [
          mini(123, Object.assign({ curves: [steps(a, "s1")] }, ax)), mini(123, Object.assign({ curves: [steps(b, "s2")] }, ax)), mini(123, Object.assign({ curves: [steps(s, "s0")] }, ax)),
          mini(123, Object.assign({ curves: [steps(p, "sd"), steps(dA.flatMap((v) => [v, v, v, v]), "s3 pl-dash")] }, ax)),
        ]);
      })(),

      concept(P5, "Why the other user disappears", [
        T("The bits are $d_A$ and $d_B$: +1 or −1. The channel carries"),
        M("s = d_A\\,w_2 + d_B\\,w_3"),
        FL([
          ["Multiply", T("Receiver A multiplies each chip by $w_2$:"), "s\\,w_2 = d_A\\,w_2w_2 + d_B\\,w_3w_2"],
          ["Add", T("Add the 4 chips. The codes are orthogonal:"), "\\textstyle\\sum s\\,w_2 = d_A\\sum w_2w_2 + " + zero("d_B\\textstyle\\sum w_3w_2", "sum = 0")],
          ["Divide", T("$\\sum w_2w_2 = 1 + 1 + 1 + 1 = 4$. Divide by 4:")],
        ], { labelw: 96, gap: 9, frag: false }),
        KEY("\\dfrac{1}{4}\\textstyle\\sum s\\,w_2 = \\dfrac{\\cancel{4}\\,d_A}{\\cancel{4}} = \\cR{d_A}", { tone: "ans" }),
      ], [
        T("The first bit in numbers: $d_A = +1$ and $d_B = -1$"),
        TB(["Chip", "1", "2", "3", "4"], [
          ["$w_2$", "+1", "−1", "+1", "−1"],
          ["$w_3$", "+1", "+1", "−1", "−1"],
          ["$d_A\\,w_2$", "+1", "−1", "+1", "−1"],
          ["$d_B\\,w_3$", "−1", "−1", "+1", "+1"],
          ["<b>$s$</b>", "<b>0</b>", "<b>−2</b>", "<b>+2</b>", "<b>0</b>"],
          ["$s\\,w_2$", "0", "+2", "+2", "0"],
        ], { full: true, center: [1, 2, 3, 4] }),
        T("$(0 + 2 + 2 + 0)/4 = \\cR{+1}$: the bit of A"),
        T("The same $s$ with $w_3$: $(0 - 2 - 2 + 0)/4 = -1$, the bit of B"),
      ]),

      two("example", P5, "Example: separate three users", [
        TB(["Chip", "1", "2", "3", "4", "Average"], [
          ["A: $-w_2$", "−1", "+1", "−1", "+1", ""],
          ["B: $+w_3$", "+1", "+1", "−1", "−1", ""],
          ["C: $+w_4$", "+1", "−1", "−1", "+1", ""],
          ["<b>Sum $s$</b>", "<b>+1</b>", "<b>+1</b>", "<b>−3</b>", "<b>+1</b>", ""],
          ["$s \\times w_2$", "+1", "−1", "−3", "−1", "<b class='c3'>−4/4 = −1</b>"],
          ["$s \\times w_3$", "+1", "+1", "+3", "−1", "<b class='c3'>4/4 = +1</b>"],
          ["$s \\times w_4$", "+1", "−1", "+3", "+1", "<b class='c3'>4/4 = +1</b>"],
          ["$s \\times w_1$", "+1", "+1", "−3", "+1", "<b class='c3'>0/4 = 0</b>"],
        ], { full: true, center: [1, 2, 3, 4], widths: [118, 94, 94, 94, 94, 158] }),
      ], [
        mini(122, { x: [0, 4], y: [-3.6, 2.6], pad: { l: 40, r: 40, t: 30, b: 8 }, yticks: [[1, "1"], [-3, "−3"]], curves: [steps([1, 1, -3, 1], "s0", { fill: "fd" })], labels: [[0.1, 3.5, "the sum $s$", "tl"]] }),
        T("$w_2 = (+1, -1, +1, -1)$<br>$w_3 = (+1, +1, -1, -1)$<br>$w_4 = (+1, -1, -1, +1)$"),
        T("Each receiver multiplies the same sum by its own code."),
        N("<b>A sent −1. B and C sent +1.<br>With $w_1$: 0, so nobody sends.</b>", "ok"),
      ], { top: [PB("A sends the bit <b>−1</b> with $w_2$. At the same time, B sends <b>+1</b> with $w_3$, and C sends <b>+1</b> with $w_4$.", "what each receiver reads")] }),

      (() => {
        const X = [0, 10], hill = (w, h) => (f) => h * Math.pow(sinc((f - 5) / w), 2);
        return concept(P5, "Processing gain", [
          DEF([
            ["1", 2, "In the channel", "The signal (orange, power $S$) is wide and low. A disturbance (grey, power $D$) is narrow and high."],
            ["2", 3, "Behind the multiplication by the code", "The signal is narrow again. The disturbance is spread over $L$ times the bandwidth."],
            ["3", 3, "Behind the filter", "The filter is as narrow as the data. It passes $S$, but only $D/L$ of the disturbance."],
          ], { rowh: 124, gap: 8 }),
          KEY("\\dfrac{S}{D/L} = \\cR{L} \\times \\dfrac{S}{D} \\qquad \\Rightarrow \\qquad \\cR{G_p} = L = \\dfrac{\\cT{R_c}}{\\cT{R_b}}", { tone: "ans" }),
        ], [
          spec(128, { x: X, y: [0, 1.4], curves: [{ f: hill(4.6, 0.4), n: 900, cls: "s2", fill: "f2" }, { f: (f) => 1.2 * Math.exp(-Math.pow((f - 6.2) / 0.16, 2)), n: 2400, cls: "sd", fill: "fd" }] }),
          spec(136, { x: X, y: [0, 1.4], curves: [{ f: (f) => 0.3 / (1 + Math.pow(abs(f - 6.2) / 3.4, 6)), n: 900, cls: "sd", fill: "fd" }, { f: hill(0.55, 1.2), n: 2400, cls: "s2", fill: "f2" }] }),
          spec(136, { x: X, y: [0, 1.4], curves: [{ f: (f) => (abs(f - 5) < 0.62 ? 0.3 / (1 + Math.pow(abs(f - 6.2) / 3.4, 6)) : 0), n: 2400, cls: "none", fill: "fd" }, { f: (f) => (abs(f - 5) < 0.62 ? hill(0.55, 1.2)(f) : 0), n: 2400, cls: "s2", fill: "f2" }, { f: (f) => (abs(f - 5) < 0.62 ? 1.3 : 0), n: 2400, cls: "s3 pl-dash" }] }),
          T("$G_p$ says how many times the ratio becomes better. In decibels: $10\\log_{10}L$", { style: { paddingBottom: "4px" } }),
        ]);
      })(),

      example(P5, "Example: the clock of a substation", "A GPS satellite sends <b class='c1'>50 b/s</b> with <b class='c1'>1.023 Mchip/s</b>. A receiver gets a signal of <b class='c2'>−130 dBm</b> and a noise of <b class='c2'>−111 dBm</b>.", "the SNR behind the code", [
        ["Variables", T("$R_b = 50$ b/s, $R_c = 1.023 \\times 10^6$ chip/s")],
        ["Equation", "\\cR{G_p} = \\dfrac{\\cT{R_c}}{\\cT{R_b}}, \\qquad \\text{behind} = \\text{before} + \\cR{G_{p,\\text{dB}}}"],
        ["Before", "\\SNR = \\cH{-130} - (\\cH{-111}) = \\cH{-19}\\ \\text{dB}"],
        ["Gain", "\\cR{G_p} = \\dfrac{1.023 \\times 10^6}{50} = 20\\,460", "10\\log_{10}20\\,460 = \\cR{43.1}\\ \\text{dB}"],
        ["ans", T("Before −19 dB, weaker than the noise. Behind: $-19 + 43.1 = 24.1$ dB")],
      ], [
        plot({ h: 208, x: [0, 2], y: [-30, 40], xaxis: "zero", xticks: [], yticks: [[-19, "−19"], [0, "0"], [24.1, "24"]], ylabel: "SNR in dB", pad: { l: 52, r: 24, t: 34, b: 8 }, curves: [{ f: () => -19, x: [0.35, 0.75], n: 2, cls: "s2", fill: "f2" }, { f: () => 24.1, x: [1.25, 1.65], n: 2, cls: "s3", fill: "f3" }], labels: [[0.55, 2, "before", "b", "c2"], [1.45, -2, "behind", "t", "c3"]] }),
        T("SNR means signal-to-noise ratio. All satellites of the Global Positioning System (GPS) use 1575.42 MHz, each with its own code. Substations take their exact time from these signals."),
      ], { labelw: 112, gap: 12, show: [[0, 5]] }),

      concept(P5, "Two kinds of spread spectrum", DEF([
        ["1", 1, "Direct-sequence spread spectrum (DSSS)", "Each bit is multiplied by a code.<br>Strength: signals below the noise can be received.<br>Limit: the receiver must find the start of the code.<br>Uses: GPS, 3G mobile phones"],
        ["2", 2, "Frequency-hopping spread spectrum (FHSS)", "The carrier jumps to another frequency many times per second. The code gives the order.<br>Strength: only a few hops meet a disturbance.<br>Limit: some data are lost and must be sent again.<br>Use: Bluetooth, 1600 hops per second"],
      ], { rowh: 212, gap: 14 }), [plane("cdma", 212), plane("hop", 212)],
        { bottom: [T("Choose DSSS for very weak signals. Choose FHSS for simple, cheap radios among many others.")] }),

      (() => {
        const ax = { x: [0, 4], y: [-1.5, 2.6], pad: { l: 10, r: 40, t: 8, b: 8 } };
        return concept(P5, "The codes must start at the same chip", [
          T("The bit is +1, and the code is $(+1, -1, +1, -1)$. The signal arrives one chip late."),
          FL([
            ["Signal", T("In the time of one bit:"), "\\cS{-1, \\;+1, \\;-1, \\;+1}"],
            ["Code", T("The receiver has not noticed the delay:"), "+1, \\;-1, \\;+1, \\;-1"],
            ["Product", T("Chip by chip:"), "-1, \\;-1, \\;-1, \\;-1"],
            ["Average", "(-1 - 1 - 1 - 1)/4 = \\cR{-1}, \\;\\; \\text{but the bit was } +1"],
          ], { labelw: 100, gap: 8, frag: false }),
          T("So the receiver must find the start of the code. This is its most difficult task: it tries many positions."),
          T("Users that cannot start together have <b>pseudorandom noise codes</b> (PN codes). The average of the product of two such codes is small, but not exactly 0.", { style: { paddingBottom: "4px" } }),
        ], [
          mini(150, Object.assign({ curves: [steps([-1, 1, -1, 1], "s4")], labels: [[0.05, 2.7, "signal, one chip late", "tl", "c4"]] }, ax)),
          mini(150, Object.assign({ curves: [steps(w2, "s0")], labels: [[0.05, 2.7, "code in the receiver", "tl"]] }, ax)),
          mini(150, Object.assign({ curves: [{ f: () => -1, n: 2, cls: "s3", fill: "f3" }], labels: [[0.05, 2.7, "product", "tl", "c3"]] }, ax)),
        ]);
      })(),

      (() => {
        const br = (a, v, k) => ({ f: () => v, x: [a, a + 0.6], n: 2, cls: "s" + k, fill: "f" + k });
        return concept(P5, "All users must arrive with similar power", [
          T("Two phones send to one base station with PN codes of $L = 64$ chips per bit. One is far away, one is near."),
          FL([
            ["Rest", T("For the receiver of the far phone, the near phone is a disturbance. Behind the filter, $1/L$ of its power is left.")],
            ["Problem", T("The far phone arrives with 1 nW, the near phone with 100 nW:"), "\\cH{100}/64 = \\cH{1.6}\\ \\text{nW} > \\cT{1}\\ \\text{nW}", T("The rest is stronger than the far phone. Its bits are lost.")],
            ["Control", T("The base station tells the near phone to send 100 times less. Then both arrive with 1 nW:"), "\\cH{1}/64 = \\cH{0.016}\\ \\text{nW}"],
          ], { labelw: 100, gap: 12, frag: false }),
          T("This is <b>power control</b>. It never stops, because the phones move."),
        ], plot({ h: 380, x: [0, 4], y: [0, 2.1], xaxis: "bottom", xticks: [[1, "no control"], [3, "with control"]], yticks: [[1, "1"], [1.6, "1.6"]], grid: false, ylabel: "behind the filter (nW)", pad: { l: 48, r: 24, t: 40, b: 42 }, curves: [br(0.35, 1, 1), br(1.05, 1.5625, 2), br(2.35, 1, 1), br(3.05, 0.0156, 2)], labels: [[0.65, 1.03, "far", "b", "c1"], [1.35, 1.6, "near", "b", "c2"], [2.65, 1.03, "far", "b", "c1"], [3.35, 0.05, "near", "b", "c2"]] }));
      })(),

      /* ---------------- 6. OFDM, and choosing a method ---------------- */
      divider(P6, { x: [-1.5, 5.5], y: [-0.35, 1.15], curves: range(0, 4, 1).map((k) => ({ f: (x) => sinc(x - k), n: 900, cls: "s" + [1, 2, 4, 3, 1][k] })) }),

      concept(P6, "Echoes disturb fast symbols", DEF([
        ["1", 2, "One fast carrier: 4 million symbols/s", "A symbol lasts 0.25 µs. The echo comes 0.5 µs later and falls on a different symbol (dashed line). The symbols mix: the receiver makes errors."],
        ["8", 1, "Eight slow carriers, the same bit rate", "Each one sends only 0.5 million symbols/s, so a symbol lasts 2 µs. The echo disturbs only the first quarter of it."],
      ], { rowh: 164, gap: 14 }), [
        bar(166, { T: 4.4, lw: 74, r: 14, rows: [
          { y: 12, h: 46, name: "direct", slots: range(0, 15, 1).map((k) => [k * 0.25, 0.25, 2, "", k % 2 ? 0.15 : 0.45]) },
          { y: 88, h: 46, name: "echo", slots: range(0, 13, 1).map((k) => [0.5 + k * 0.25, 0.25, 2, "", k % 2 ? 0.15 : 0.45]) },
        ], zoom: [[0, 0.25, 0, 0.5, 0.75, 1]], vlines: [[2, 4, 142]] }),
        bar(166, { T: 4.4, lw: 74, r: 14, rows: [
          { y: 12, h: 46, name: "direct", slots: [[0, 2, 1, "1", 0.45], [2, 2, 1, "2", 0.15]] },
          { y: 88, h: 46, name: "echo", slots: [[0.5, 2, 1, "1", 0.45], [2.5, 1.5, 1, "2", 0.15]] },
        ], vlines: [[2, 4, 142], [2.5, 4, 142]] }),
      ], { top: [T("A radio wave takes several paths. The longer paths bring late copies: <b>echoes</b>. A <b>symbol</b> is the part of a signal that carries one bit or one group of bits.")],
        bottom: [T("<b>OFDM</b> divides one fast stream of bits into many slow streams, and sends all of them at the same time. Each slow stream has its own carrier, a <b>subcarrier</b>.")] }),

      concept(P6, "Why two subcarriers do not disturb each other", [
        T("$T_u$ is the time of one symbol. In it, subcarrier 1 makes 1 cycle, and subcarrier 2 makes 2 cycles. With $a = 2\\pi f_1t$, they are $\\cos a$ and $\\cos 2a$."),
        FL([
          ["Multiply", T("The product formula gives two cosines:"), "\\cos a\\,\\cos 2a = \\tfrac{1}{2}\\cos a + \\tfrac{1}{2}\\cos 3a"],
          ["Average", T("They make 1 and 3 whole cycles in $T_u$:"), zero("\\tfrac{1}{2}\\cos a") + " + " + zero("\\tfrac{1}{2}\\cos 3a") + " = \\cR{0}"],
          ["Itself", T("The same subcarrier does not disappear:"), "\\cos a\\,\\cos a = \\tfrac{1}{2} + " + zero("\\tfrac{1}{2}\\cos 2a") + " = \\cR{\\tfrac{1}{2}}"],
        ], { labelw: 96, gap: 12, frag: false }),
        T("So the receiver multiplies by one subcarrier and takes the average. All the others disappear: they are <b>orthogonal</b>."),
      ], [
        mini(136, { x: [0, 1], y: [-1.2, 1.9], curves: [{ f: (t) => cos(TAU * t), cls: "s1" }, { f: (t) => cos(2 * TAU * t), cls: "s2" }], spans: [[0, 1, 1.35, 0, "$T_u$"]] }),
        mini(150, { x: [0, 1], y: [-1.2, 1.7], curves: [{ f: (t) => cos(TAU * t) * cos(2 * TAU * t), cls: "s0", fill: "fd", n: 900 }, { f: () => 0, n: 2, cls: "s3" }], labels: [[0.3, 1.8, "their product: average <span class='c3'>0</span>", "tl"]] }),
        mini(150, { x: [0, 1], y: [-0.4, 1.7], curves: [{ f: (t) => cos(TAU * t) ** 2, cls: "s1", fill: "f1", n: 900 }, { f: () => 0.5, n: 2, cls: "s3" }], labels: [[0.12, 1.8, "subcarrier 1 squared: average <span class='c3'>½</span>", "tl"]] }),
      ]),

      concept(P6, "Why the subcarriers may overlap", [
        FL([
          ["Cycles", T("In $T_u$, the subcarriers make 1, 2, 3 or more whole cycles. The product of two different ones has the average 0.")],
          ["Spacing", T("One more cycle in the time $T_u$ is $1/T_u$ more hertz. This is the distance between two neighbours:"), "\\cT{\\Delta f} = \\dfrac{1}{\\cT{T_u}}"],
          ["Band", T("$K$ subcarriers need about $K$ times the spacing:"), "\\cT{B} \\approx K\\,\\cT{\\Delta f}"],
        ], { labelw: 96, gap: 14, frag: false }),
        T("The spectra overlap, but no guard bands are needed between them. In the receiver, an FFT (fast Fourier transform) separates all the subcarriers at once."),
      ], [
        mini(186, { x: [0, 1], y: [-1.3, 2], pad: { l: 10, r: 40, t: 18, b: 10 }, curves: [1, 2, 3].map((k, i) => ({ f: (t) => sin(TAU * k * t), cls: "s" + U[i], n: 900 })), spans: [[0, 1, 1.4, 0, "$T_u$"]] }),
        plot({ h: 240, x: [-0.9, 4.9], y: [-0.3, 1.2], xticks: [[1, "$f_1$"], [2, "$f_2$"], [3, "$f_3$"]], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$", pad: { l: 10, r: 40, t: 12, b: 42 }, curves: [1, 2, 3].map((k, i) => ({ f: (x) => sinc(x - k), cls: "s" + U[i], n: 900 })), vlines: [[2, "sd pl-dash"]], dots: [[2, 1, "f2 s2"], [2, 0, "fb s0"]] }),
        T("A pulse of the length $T_u$ has a zero at $1/T_u$ and at every multiple of it. This is the spacing, so at $f_2$ the other spectra are 0."),
      ]),

      concept(P6, "The cyclic prefix", [
        DEF([
          ["1", 2, "Copy the end to the front", "The last part of each symbol is also sent before the symbol. This copy is the <b>cyclic prefix</b>."],
          ["2", 0, "The echo of the old symbol (grey)", "It ends inside the prefix, if the prefix is longer than the delay."],
          ["3", 3, "Read only during $T_u$", "Here the signal and its echo both have whole cycles. So the subcarriers are still orthogonal."],
        ], { gap: 10 }),
        KEY("\\cT{T_{\\text{sym}}} = \\cT{T_u + T_{\\text{cp}}}, \\qquad \\cR{\\eta} = \\dfrac{\\cT{T_u}}{\\cT{T_{\\text{sym}}}}", { tone: "ans" }),
        T("The prefix carries no new data, so $\\eta$ is less than 1."),
      ], [
        bar(400, { T: 4.9, lw: 74, r: 8, rows: [
          { y: 84, h: 62, name: "direct", slots: [[0, 0.8, 2, "", 0.5], [0.8, 2.4, 1, "symbol", 0.25], [3.2, 0.8, 2, "", 0.5]], spans: [[0, 0.8, "$T_{\\text{cp}}$", 2]] },
          { y: 226, h: 62, name: "echo", slots: [[0, 0.5, "d", "", 0.35], [0.5, 0.8, 2, "", 0.5], [1.3, 2.4, 1, "symbol", 0.25], [3.7, 0.8, 2, "", 0.5]], spans: [[0.8, 4, "$T_u$: read here", 3]] },
        ], vlines: [[0.8, 80, 300], [4, 80, 300]], labels: [[0.4, 30, "copy", "c", "c2"], [3.6, 30, "end", "c", "c2"]], arrows: [[3.6, 56, 0.4, 56]] }),
      ]),

      example(P6, "Example: Wi-Fi in a channel of 20 MHz", "Wi-Fi divides <b class='c1'>20 MHz</b> into <b>64</b> subcarriers, and $T_{\\text{cp}} = $ <b class='c1'>0.8 µs</b>. <b>48</b> subcarriers carry <b class='c2'>6 bits</b> each per symbol, and 3 of 4 bits are data.", "$\\Delta f$, $T_{\\text{sym}}$ and the bit rate", [
        ["Spacing", "\\cT{\\Delta f} = \\dfrac{\\cT{B}}{K} = \\dfrac{\\cT{20\\ \\text{MHz}}}{64} = \\cT{312.5}\\ \\text{kHz}"],
        ["Symbol", "\\cT{T_u} = 1/\\cT{\\Delta f} = 1/(\\cT{312.5}\\ \\text{kHz}) = \\cT{3.2}\\ \\text{µs}", "\\cT{T_{\\text{sym}}} = \\cT{T_u + T_{\\text{cp}}} = \\cT{3.2 + 0.8} = \\cT{4}\\ \\text{µs}"],
        ["Data bits", "\\cH{48 \\times 6} \\times \\tfrac{3}{4} = \\cH{288} \\times \\tfrac{3}{4} = \\cH{216}\\ \\text{per symbol}"],
        ["Bit rate", "\\cT{R_b} = \\cH{216}/(\\cT{4}\\ \\text{µs}) = \\cT{54}\\ \\text{Mb/s}"],
        ["ans", T("312.5 kHz, 4 µs and 54 Mb/s: the highest bit rate of the standard IEEE 802.11g")],
      ], [
        bar(130, { T: 4, rows: [{ y: 12, h: 54, slots: [[0, 0.8, 2, "", 0.5], [0.8, 3.2, 1, "216 data bits", 0.25]], spans: [[0, 0.8, "0.8", 2], [0.8, 4, "3.2 µs", 1]] }] }),
        T("1 of 4 bits corrects errors. The other 16 subcarriers are pilots with known values, or stay empty as a guard band."),
      ], { labelw: 112, gap: 12, show: [[0, 4], [1, 4]] }),

      solved(P6, "Example: electricity meters (1): the bit rates", "Electricity meters send with OFDM over the low-voltage line. The useful symbol time is 2.048 ms, and the prefix lasts 0.192 ms. Each of the 96 data subcarriers carries 1 bit per symbol on a noisy line, and 3 bits on a clean one. Find the spacing, the bandwidth and both bit rates.", [
        ["Spacing", "\\cT{\\Delta f} = 1/\\cT{T_u} = 1/(\\cT{0.002048}\\ \\text{s}) = \\cT{488}\\ \\text{Hz}"],
        ["Band", "\\cT{B} = K\\,\\cT{\\Delta f} = 96 \\times \\cT{488}\\ \\text{Hz} = \\cT{46.9}\\ \\text{kHz}"],
        ["Symbol", "\\cT{T_{\\text{sym}}} = \\cT{2.048 + 0.192} = \\cT{2.24}\\ \\text{ms}"],
        ["Noisy", T("96 subcarriers with 1 bit: 96 bits in each symbol"), "\\cT{R_b} = \\cH{96}/(\\cT{0.00224}\\ \\text{s}) = 42\\,900\\ \\text{b/s} = \\cT{42.9}\\ \\text{kb/s}"],
        ["Clean", "\\text{3 bits, so 3 times as much: } 3 \\times \\cT{42.9} = \\cT{129}\\ \\text{kb/s}"],
        ["ans", T("488 Hz and 46.9 kHz. 42.9 kb/s or 129 kb/s")],
      ], [bar(110, { T: 2.24, rows: [{ y: 10, h: 50, slots: [[0, 0.192, 2, "", 0.5], [0.192, 2.048, 1, "one symbol", 0.25]] }] }),
        mini(150, { x: [0, 1], y: [-1.1, 1.1], curves: [{ f: (t) => 0.13 * range(1, 9, 1).reduce((s, k) => s + sin(TAU * (k + 3) * t + k * k * 1.7), 0), cls: "s0", n: 1400 }] })], { labelw: 100, gap: 14 }),

      solved(P6, "Example: electricity meters (2): the reading", "A transformer station reads 500 electricity meters one after the other. Each meter sends 300 bytes. The line gives 42.9 kb/s when it is noisy, and 129 kb/s when it is clean. How long does it take to read all the meters?", [
        ["Data", "\\cH{500 \\times 300} = \\cH{150\\,000}\\ \\text{bytes}", "\\cH{150\\,000 \\times 8} = \\cH{1\\,200\\,000}\\ \\text{bits}"],
        ["Equation", "\\text{time} = \\dfrac{\\cH{\\text{number of bits}}}{\\cT{\\text{bit rate}}}"],
        ["Noisy", "\\dfrac{\\cH{1\\,200\\,000}}{\\cT{42\\,900}} = \\cT{28}\\ \\text{s}"],
        ["Clean", "\\dfrac{\\cH{1\\,200\\,000}}{\\cT{129\\,000}} = \\cT{9.3}\\ \\text{s}"],
        ["ans", T("28 s on a noisy line, 9.3 s on a clean one: 3 times the bit rate, a third of the time")],
      ], W("fnplot", { w: FW, h: 270, x: [0, 4], y: [0, 36], xaxis: "bottom", xticks: [[1, "noisy"], [3, "clean"]], yticks: [[9.3, "9.3"], [28, "28"]], grid: false, ylabel: "time (s)", pad: { l: 50, r: 30, t: 40, b: 42 }, curves: [{ f: (t) => (t > 0.5 && t < 1.5 ? 28 : t > 2.5 && t < 3.5 ? 9.3 : 0), cls: "s1", fill: "f1", n: 2400 }] }), { labelw: 112, gap: 18 }),

      QUICK(P6, "codes and OFDM", [
        ["A user sends 10 kb/s with a code of 64 chips. Find the chip rate and the processing gain.", "\\cT{R_c} = L\\,\\cT{R_b} = 64 \\times 10 = \\cT{640}\\ \\text{kchip/s}", "10\\log_{10}64 = 10 \\times 1.81 = \\cR{18.1}\\ \\text{dB}"],
        ["The channel carries $s = (0, 2, 0, 2)$. Read the bit of the user with $w = (1, -1, 1, -1)$.", "\\textstyle\\sum s\\,w = 0 - 2 + 0 - 2 = -4", "\\text{bit} = \\dfrac{1}{L}\\textstyle\\sum s\\,w = \\dfrac{-4}{4} = \\cR{-1}"],
        ["OFDM uses $T_u = 50$ µs and 100 subcarriers. Find the spacing and the bandwidth.", "\\cT{\\Delta f} = \\dfrac{1}{\\cT{T_u}} = \\dfrac{1}{50 \\times 10^{-6}} = \\cT{20}\\ \\text{kHz}", "\\cT{B} \\approx K\\,\\cT{\\Delta f} = 100 \\times 20 = \\cT{2}\\ \\text{MHz}"],
        ["The prefix lasts 10 µs, and each of the 100 subcarriers carries 2 bits. Find the bit rate.", "\\cT{T_{\\text{sym}}} = 50 + 10 = 60\\ \\text{µs}", "\\cT{R_b} = \\dfrac{100 \\times 2}{60 \\times 10^{-6}} = \\cT{3.33}\\ \\text{Mb/s}"],
      ]),

      concept(P6, "Strengths and limits of OFDM", DEF([
        ["+", 3, "Echoes and narrow disturbances", "The prefix removes the echoes. A narrow disturbance (red) hits only a few subcarriers. The others still carry data."],
        ["−", 2, "High peaks", "Sometimes the peaks of all subcarriers meet, and the voltage is very high for a moment. So the amplifier must be large, and it wastes power."],
        ["−", 1, "Exact frequencies", "A wrong oscillator or a fast car moves the spectra. Then the other subcarriers are not 0 at the reading point, and they disturb."],
      ], { rowh: 148, gap: 14 }), (() => {
        const K = 8, sum = (t) => { let v = 0; for (let k = 1; k <= K; k++) v += cos(TAU * k * (t - 0.5)); return v; };
        return [
          spec(152, { x: [0, 12], y: [0, 1.35], curves: range(1, 11, 1).map((k) => ({ f: () => 1, x: [k - 0.32, k + 0.32], n: 2, cls: "s" + (k === 7 || k === 8 ? "5" : "1"), fill: "f" + (k === 7 || k === 8 ? "5" : "1") })) }),
          mini(152, { x: [0, 1], y: [-3.4, 9], pad: { l: 10, r: 40, t: 10, b: 8 }, curves: [{ f: sum, cls: "s2", n: 1600 }], labels: [[0.54, 8, "all peaks meet", "l", "c2"]] }),
          spec(152, { x: [0.2, 5.8], y: [-0.3, 1.2], xaxis: "zero", yaxisLine: false, curves: [1, 2, 3, 4, 5].map((k) => ({ f: (x) => sinc(x - k), n: 900, cls: k === 3 ? "s2" : "s1 pl-thin" })), vlines: [[3.2, "s5 pl-dash"]] }),
        ];
      })()),

      { kind: "concept", part: P6, title: "Five methods compared",
        blocks: [TB(["", "Strength", "Limit", "Typical use"], [
          ["FDM", "simple, no common clock, also for analog signals", "guard bands, and one filter for each channel", "radio, cable TV, power line carrier"],
          ["TDM", "one circuit for all signals, no crosstalk", "needs synchronization, and empty slots are lost", "E1, T1, 2G phones"],
          ["WDM", "the largest bit rate in one fibre", "exact lasers and optical filters", "links between cities"],
          ["CDMA", "resists disturbances, no timetable for the users", "needs the start of the code, and similar powers", "GPS, 3G phones"],
          ["OFDM", "resists echoes, no guard bands inside", "high peaks, exact frequencies", "Wi-Fi, 4G, 5G, smart meters"],
        ], { full: true, widths: [110, 350, 360, 300] }),
          T("Choose FDM for a few analog or independent signals. Choose TDM for digital signals with a constant bit rate. Choose WDM when a fibre is full. Choose CDMA for weak signals among disturbances, and OFDM for fast data on a channel with echoes.")] },

      concept(P6, "From 1G to 5G", DEF([
        ["1G", 0, "FDMA, in the 1980s", "Each analog call has its own FM channel, for example with 30 kHz."],
        ["2G", 0, "FDMA and TDMA, in the 1990s", "Each carrier of 200 kHz has 8 time slots for 8 digital calls: 25 kHz for each call."],
        ["3G", 0, "CDMA", "All users share 5 MHz. Each one has its own code with 3.84 million chips per second."],
        ["5G", 0, "OFDMA, in 4G and 5G", "Each user gets many subcarriers for a short time, and more of them when much data wait."],
      ], { rowh: 116, gap: 10 }), ["fdm", "gsm", "cdma", "ofdma"].map((k) => plane(k, 118)),
        { top: [T("Mobile phones have used all the methods. G means generation, and MA means multiple access.")] }),

      solved(P6, "Example: the links of a power station", "A power station sends 8 calls of 64 kb/s, 4 control channels of 19.2 kb/s, 2 cameras of 2 Mb/s and a protection signal of 64 kb/s to the control centre. Possible links: a power line carrier with 4 kHz, a radio link with one E1 line, and a fibre with 155.52 Mb/s. Which link do you choose? What can you do when it breaks?", [
        ["Needed", T("$8 \\times 64 = 512$, $4 \\times 19.2 = 76.8$, $2 \\times 2000 = 4000$:"), "\\cT{512 + 76.8 + 4000 + 64} = \\cT{4653}\\ \\text{kb/s}"],
        ["Compare", T("Power line: 4 kHz is enough for one call only.<br>E1: $30 \\times 64 = 1920$ kb/s is too little.<br>Fibre: 155 520 kb/s is enough.")],
        ["Break", T("Without the cameras: $4653 - 4000 = 653$ kb/s. The E1 line can carry this.")],
        ["ans", T("The fibre. When it breaks, all signals but the cameras use the E1 line.")],
      ], W("muxSys", { w: FW, h: 300, lw: 104, in: ["calls", "control", "cameras", "protection"], out: ["", "", "", ""], mid: "which link?" }), { labelw: 110, gap: 14 }),

      inClass(4, 1, 2, practice(P6, "Practice: what do the four sensors send?", "Four wireless sensors send in the same band at the same time. Their codes are $w_1 = (+1, +1, +1, +1)$, $w_2 = (+1, -1, +1, -1)$, $w_3 = (+1, +1, -1, -1)$ and $w_4 = (+1, -1, -1, +1)$. Each sensor sends +1 V, −1 V or nothing. A receiver measures −1, 3, 1 and 1 V for the four chips. What does each sensor send? How large can the sum be when all four send?", [
        ["Equation", "\\text{bit} = \\tfrac{1}{4}\\textstyle\\sum s\\,w_i"],
        ["Code 1", "(-1 + 3 + 1 + 1)/4 = \\cR{+1}"],
        ["Code 2", "(-1 - 3 + 1 - 1)/4 = \\cR{-1}"],
        ["Code 3", "(-1 + 3 - 1 - 1)/4 = \\cR{0}"],
        ["Code 4", "(-1 - 3 - 1 + 1)/4 = \\cR{-1}"],
        ["ans", T("+1, −1, nothing, −1. In chip 1, all the codes are +1: the sum can be 4 V.")],
      ], plot({ h: 270, x: [0, 4], y: [-2, 4], xticks: [], yticks: [[-1, "−1"], [1, "1"], [3, "3"]], xlabel: "$t$", ylabel: "$s$ (V)", pad: { l: 48, r: 50, t: 34, b: 10 }, curves: [steps([-1, 3, 1, 1], "s0", { fill: "fd" })] }), { labelw: 108, gap: 8 })),

      inClass(4, 2, 2, practice(P6, "Practice: choose a method for four systems", "Choose FDM, TDM, WDM, CDMA or OFDM, and give two reasons each time. (a) A radio link with one carrier brings 20 digital calls and a protection signal to a dam. (b) All the fibres between two cities are full. (c) Fast data must cross a hall with many metal walls. (d) Many small sensors send short messages without a timetable, near a strong transmitter.", [
        ["", T("TDM: one stream of bits needs only one carrier, and the delay is constant.")],
        ["", T("WDM: no new cable is needed, and each new laser adds a complete channel.")],
        ["", T("OFDM: the prefix removes the echoes of the walls, and weak subcarriers can stay empty.")],
        ["", T("CDMA: nobody waits for a slot, and the processing gain weakens the transmitter.")],
      ], [
        mini(80, { x: [0, 4], y: [-1.2, 1.2], pad: { l: 10, r: 40, t: 6, b: 6 }, curves: [{ f: (t) => cos(TAU * 5 * t), cls: "s0", n: 1600 }] }), W("channel", { kind: "fibre", w: FW, h: 80 }),
        mini(80, { x: [0, 10], y: [0, 1.2], xaxis: "bottom", pad: { l: 10, r: 40, t: 6, b: 6 }, curves: [[1, 1], [2.2, 0.6], [3.7, 0.45], [5.4, 0.3], [7.2, 0.18]].map(([c, a]) => ({ f: (t) => a * Math.exp(-Math.pow((t - c) / 0.22, 2)), x: [c - 0.8, c + 0.8], n: 300, cls: "s0", fill: "fd" })) }),
        spec(80, { y: [0, 1.3], pad: { l: 10, r: 40, t: 6, b: 6 }, curves: [1.2, 2.8, 4.4, 8.6].map((c, i) => ({ f: (f) => [0.2, 0.3, 0.16, 0.24][i] * Math.exp(-Math.pow((f - c) / 0.3, 2)), x: [c - 1, c + 1], n: 300, cls: "s2", fill: "f2" })).concat({ f: (f) => 1.15 * Math.exp(-Math.pow((f - 6.4) / 0.2, 2)), n: 2000, cls: "sd", fill: "fd" }) }),
      ], { labelw: 0, letters: true, rowh: 80, gap: 8 })),

      /* ---------------- 7. Chapter review and homework ---------------- */
      divider(P7, W("muxSys", { w: FW, h: 340, lw: 34, in: NAME, mode: "slots", box: ["", ""] })),

      { kind: "summary", part: P7, title: "Summary",
        cols: [[
          DEF([
            ["1", 0, "FDM: a band for each signal", "Real filters need guard bands: $B_T = NB_s + (N - 1)B_g$."],
            ["2", 0, "TDM: time slots", "$R_T = (Nn + b)F$. The receiver must find the start of each frame."],
            ["3", 0, "E1 and T1", "Frames of 125 µs with 32 or 24 slots: 2.048 and 1.544 Mb/s"],
          ], { gap: 14 }),
        ], [
          DEF([
            ["4", 0, "WDM: a wavelength for each signal", "It is FDM for light. DWDM has channels every 0.8 nm, CWDM every 20 nm."],
            ["5", 0, "CDMA: a code for each user", "The receiver multiplies the sum by the code. The gain is $L = R_c/R_b$."],
            ["6", 0, "OFDM: many slow subcarriers", "Their spacing is $1/T_u$. The cyclic prefix removes the echoes."],
          ], { gap: 14 }),
        ]],
        bottom: [T("Choose by the signals (analog or bits, constant or with pauses), by the channel (echoes, disturbances, free bandwidth) and by the cost of the equipment.")] },

      { kind: "formulas", part: P7, title: "Key formulas (1): FDM and TDM",
        cols: [[
          KEY("\\cT{B_T} = N\\cT{B_s} + (N - 1)\\cT{B_g}"),
          KEY("N \\le \\dfrac{\\cT{B_T + B_g}}{\\cT{B_s + B_g}} \\;\\;\\text{(rounded down)}"),
          KEY("\\text{SSB: } \\cT{B_s = W}, \\qquad \\text{AM: } \\cT{B_s = 2W}"),
          KEY("\\text{E1: } \\cH{32 \\times 8} \\times \\cT{8000} = \\cT{2.048}\\ \\text{Mb/s}"),
          KEY("\\text{T1: } (\\cH{24 \\times 8 + 1}) \\times \\cT{8000} = \\cT{1.544}\\ \\text{Mb/s}"),
        ], [
          KEY("\\cT{R_T} = (\\cH{Nn + b})\\,\\cT{F}, \\qquad \\cT{B_{\\min}} = \\dfrac{\\cT{R_T}}{2}"),
          KEY("\\cT{T_f} = \\dfrac{1}{\\cT{F}} = \\dfrac{\\cH{n}}{\\cT{R_b}}"),
          KEY("\\cT{T_b} = \\dfrac{1}{\\cT{R_T}}, \\qquad \\text{slot} = \\cH{n}\\cT{T_b}"),
          KEY("\\cR{\\eta} = \\dfrac{\\cH{Nn}}{\\cH{Nn + b}}"),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (2): WDM, CDMA and OFDM",
        cols: [[
          KEY("\\cT{f} = \\dfrac{c}{\\cT{\\lambda}}, \\qquad \\cT{\\Delta\\lambda} = \\dfrac{\\cT{\\lambda}^2\\,\\cT{\\Delta f}}{c}"),
          KEY("\\cT{R_c} = L\\,\\cT{R_b}, \\qquad \\cR{G_p} = \\dfrac{\\cT{R_c}}{\\cT{R_b}} = L"),
          KEY("\\textstyle\\sum w_i\\,w_j = \\cR{0} \\;\\;(i \\ne j), \\qquad \\sum w_i\\,w_i = \\cR{L}"),
          KEY("\\text{bit of user } i = \\dfrac{1}{L}\\textstyle\\sum s\\,w_i"),
        ], [
          KEY("\\cT{\\Delta f} = \\dfrac{1}{\\cT{T_u}}, \\qquad \\cT{B} \\approx K\\,\\cT{\\Delta f}"),
          KEY("\\cT{T_{\\text{sym}}} = \\cT{T_u + T_{\\text{cp}}}, \\qquad \\cR{\\eta} = \\dfrac{\\cT{T_u}}{\\cT{T_{\\text{sym}}}}"),
          KEY("\\cT{R_b} = \\dfrac{\\cH{\\text{data bits of one symbol}}}{\\cT{T_{\\text{sym}}}}"),
          KEY("\\SNR \\text{ behind the code} = \\text{before} + 10\\log_{10}L"),
        ]] },

      { kind: "terms", part: P7, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["multiplexing", "sending several signals over one channel"],
          ["multiple access", "sharing one channel between users in different places"],
          ["guard band", "an empty band between two channels, in which a filter can fall"],
          ["crosstalk", "a part of another signal at the output"],
          ["frame and time slot", "one round of all the signals, and the part of one signal in it"],
          ["framing bits", "known bits that mark the start of a frame"],
          ["synchronization", "transmitter and receiver use the same clock and the same start"],
          ["statistical TDM", "slots with an address, only for users that have data"],
        ], { full: true, widths: [360, null] })] },

      { kind: "terms", part: P7, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["DWDM and CWDM", "dense WDM, 0.8 nm or less between channels, and coarse WDM, 20 nm"],
          ["chip and chip rate", "one value ±1 of a code, and the number of chips per second"],
          ["orthogonal codes", "codes whose products, chip by chip, have the sum 0"],
          ["processing gain", "chip rate divided by bit rate: the gain against a disturbance"],
          ["DSSS and FHSS", "spread spectrum with a fast code, or with a carrier that jumps"],
          ["subcarrier", "one of the many slow carriers of an OFDM signal"],
          ["cyclic prefix", "a copy of the end of an OFDM symbol, sent before the symbol"],
        ], { full: true, widths: [360, null] })] },

      { kind: "review", part: P7, title: "Review questions",
        blocks: [L([
          "Why does FDM need guard bands, but OFDM does not need them between its subcarriers?",
          "A TDM line gets twice as many channels. What happens to its bit rate, a frame and a slot?",
          "Why does a receiver check the framing bits in several frames, and not only once?",
          "Two CDMA users have the same code. One sends +1, the other −1. What is received?",
          "The lasers of a DWDM link lose their cooling. Why do the CWDM lasers beside them still work?",
          "Why is a protection signal sent in a fixed slot, and not over statistical TDM?",
        ], { ordered: true })],
        answer: [L([
          "A real filter needs room to fall. OFDM uses no filters: the subcarriers are orthogonal.",
          "The bit rate doubles. A frame lasts as long as before ($n/R_b$), so a slot is half as long.",
          "Data can look like the framing bits by chance, but not at the same place again and again.",
          "The sum is 0, so the receiver reads 0: both bits are lost.",
          "The wavelengths drift by some nanometres. That is much for 0.8 nm, but little for 20 nm.",
          "Its delay must be constant. In statistical TDM, a full buffer makes it wait.",
        ], { ordered: true })] },

      homework(1, 1, [
          "A water company may use the band from 420 to 425 MHz. Its radios use FM with a frequency deviation of 15 kHz and messages up to 5 kHz. Guard bands of 10 kHz separate the channels. Find the bandwidth of one channel with Carson's rule, the number of channels and the centre of channel 3. There are 45 stations, and each one needs two channels. Is the band wide enough?",
          "A monitor in a wind turbine takes one signal with 10 kSa/s, two with 5 kSa/s and four with 2.5 kSa/s. Each sample has 12 bits. Each frame has 8 framing bits and one sample of each slow signal. Find the slots of a frame, the bit rate of the line and the efficiency.",
        ], [
          "$B_s = 2(15 + 5) = 40$ kHz. $N \\le (5000 + 10)/(40 + 10) = 100.2$: 100 channels. Centre of channel 3: $420 + 2 \\times 0.05 + 0.02 = 420.12$ MHz. Yes: $45 \\times 2 = 90$ channels are needed.",
          "$F = 2500$ frames per second. Slots: $10/2.5 = 4$, two times $5/2.5 = 2$, and four times 1: $4 + 4 + 4 = 12$. $(12 \\times 12 + 8) \\times 2500 = 380$ kb/s. $\\eta = 144/152 = 0.947$, or 94.7%.",
        ]),

      homework(2, 3, [
          "A new substation needs 3 protection channels of 64 kb/s, 14 telephone calls of 64 kb/s and a camera of 1.5 Mb/s. How many E1 lines with 30 free slots are necessary, and how many slots stay free? A better camera coder needs only 768 kb/s. What changes?",
          "A link between two data centres uses 40 lasers. The first one has 192.1 THz, and the spacing is 100 GHz. Each laser carries 100 Gb/s. Find the frequency of the last laser and the two wavelengths at the edges. Are all of them between 1530 and 1565 nm? How long does it take to copy 10 terabytes ($10 \\times 10^{12}$ bytes)?",
        ], [
          "$1500/64 = 23.4$: 24 slots. $3 + 14 + 24 = 41$ slots: 2 lines with 60 slots, and 19 stay free. With $768/64 = 12$ slots, the sum is 29: one line is enough, and 1 slot stays free.",
          "$192.1 + 39 \\times 0.1 = 196.0$ THz. $\\lambda = c/f$: $3 \\times 10^8/(192.1 \\times 10^{12})$ m = 1561.7 nm, and 1530.6 nm for the last one: yes. $40 \\times 100 = 4000$ Gb/s $= 4 \\times 10^{12}$ b/s. $10^{13} \\times 8/(4 \\times 10^{12}) = 20$ s.",
        ]),

      homework(3, 5, [
          "Four users have the codes $w_1 = (+1, +1, +1, +1)$, $w_2 = (+1, -1, +1, -1)$, $w_3 = (+1, +1, -1, -1)$ and $w_4 = (+1, -1, -1, +1)$. A receiver measures the chips 2, 0, −4 and −2 V. Which bits do the users send, and who is silent? One user is nearer than the others. Which one is it, and why?",
          "The robots of a factory use 5G in a channel of 100 MHz, with 3276 subcarriers and a spacing of 30 kHz. The cyclic prefix lasts 2.3 µs. Which part of the channel stays empty as a guard band? Find $T_u$, the time of a symbol, and the bit rate with 8 bits on each subcarrier. How many metres longer than the direct path may an echo path be?",
        ], [
          "$w_1$: $(2 + 0 - 4 - 2)/4 = -1$. $w_2$: $(2 - 0 - 4 + 2)/4 = 0$, silent. $w_3$: $(2 + 0 + 4 + 2)/4 = +2$. $w_4$: $(2 - 0 + 4 - 2)/4 = +1$. The bits are −1, +1 and +1. User 3 is nearer: it arrives with 2 V, not 1 V.",
          "$3276 \\times 0.03 = 98.28$ MHz: 1.72 MHz stay empty. $T_u = 1/30\\,000$ s = 33.3 µs, and $33.3 + 2.3 = 35.6$ µs. $3276 \\times 8/35.6$ µs = 736 Mb/s. $2.3 \\times 10^{-6} \\times 3 \\times 10^8 = 690$ m.",
        ]),

      /* ---------------- 8. Examples to review at home: only what the lecture part teaches ---------------- */
      divider(P8, W("tfPlane", { w: FW, h: 330, kind: "ofdma" })),

      home(P1, true, solved(P1, "Example: a neighbour that is too strong", "At a receiver, the neighbouring channel arrives 15 dB stronger than the wanted one. Behind the filter, it must be 40 dB weaker than the wanted one. Outside its channel, the filter attenuates 2.5 dB more for each kilohertz. How wide must the guard band be, and how many channels of 50 kHz fit into 1 MHz? Is a better filter with 5 dB per kilohertz useful?", [
        ["Needed", T("The filter must take away $15 + 40 = 55$ dB.")],
        ["Equation", "\\cT{B_g} = \\dfrac{\\cH{55\\ \\text{dB}}}{\\cH{\\text{dB per kHz}}}, \\qquad N \\le \\dfrac{\\cT{B_T + B_g}}{\\cT{B_s + B_g}}"],
        ["2.5 dB", "\\cT{B_g} = \\dfrac{\\cH{55}}{\\cH{2.5}} = \\cT{22}\\ \\text{kHz}, \\qquad N \\le \\dfrac{\\cT{1022}}{\\cT{72}} = 14.2"],
        ["5 dB", "\\cT{B_g} = \\dfrac{\\cH{55}}{\\cH{5}} = \\cT{11}\\ \\text{kHz}, \\qquad N \\le \\dfrac{\\cT{1011}}{\\cT{61}} = 16.6"],
        ["ans", T("22 kHz and 14 channels. Yes: the better filter allows 16 channels.")],
      ], plot({ h: 280, x: [0, 10], y: [0, 1.7], xaxis: "bottom", xticks: [], yticks: [], grid: false, xlabel: "$f$", ylabel: "level in dB", pad: { l: 14, r: 50, t: 34, b: 14 }, curves: [band(2.6, 1.8, 2, 0.75), band(7.6, 1.8, "d", 1.3)], labels: [[2.6, 0.35, "wanted", "c", "c2"], [7.6, 1.33, "neighbour", "b"]], rises: [[4.95, 0.75, 1.3, 5, ""]], hlines: [[0.75, "sd pl-dash"]] }), { labelw: 108, gap: 12 })),

      home(P2, true, solved(P2, "Example: an unknown line on the oscilloscope", "An engineer measures an old TDM line without documents. One bit lasts 2 µs. The same 5 bits come again every 250 µs: they mark the start of a frame. The rest of a frame has slots of 8 bits. How many bits and how many slots does a frame have? How many bits per second does one channel carry? Which part of the line is used for the framing?", [
        ["Frame", "\\cT{250}/\\cT{2} = \\cH{125}\\ \\text{bits}", "\\cT{F} = 1/(\\cT{250}\\ \\text{µs}) = \\cT{4000}\\ \\text{frames per second}"],
        ["Slots", "N = \\dfrac{\\cH{125 - 5}}{\\cH{8}} = \\dfrac{\\cH{120}}{\\cH{8}} = 15"],
        ["Channel", "\\cT{R_b} = \\cH{8} \\times \\cT{4000} = \\cT{32\\,000}\\ \\text{b/s}"],
        ["Framing", "\\cH{5}/\\cH{125} = 0.04 = \\cR{4\\%}"],
        ["ans", T("125 bits, 15 slots with 32 kb/s each. 4% is framing.")],
      ], bar(220, { T: 12, rows: [{ y: 60, h: 56, slots: [[0, 1, "d", "", 0.7]].concat(range(0, 9, 1).map((k) => [1 + k, 1, 1, "", k % 2 ? 0.15 : 0.32])).concat([[11, 1, "d", "", 0.7]]), spans: [[0, 11, "250 µs", 1]] }], labels: [[0, 38, "5 bits", "l"], [12, 38, "5 bits", "r"]] }), { labelw: 96, gap: 12 })),

      home(P2, true, solved(P2, "Example: meters that are often silent", "An energy company reads 40 meters over one line of 64 kb/s. Each meter sends 9.6 kb/s, but only 10% of the time. A statistical multiplexer adds an address of 2 bytes to every 8 bytes of data. Why is synchronous TDM not possible? How full is the line on average? At midnight, all the meters send for 2 s. How long does the line then need to empty the buffer?", [
        ["Peak", "40 \\times \\cT{9.6} = \\cT{384}\\ \\text{kb/s} > \\cT{64}\\ \\text{kb/s}"],
        ["Average", "0.1 \\times \\cT{384} \\times \\dfrac{\\cH{8 + 2}}{\\cH{8}} = \\cT{48}\\ \\text{kb/s}, \\quad \\dfrac{\\cT{48}}{\\cT{64}} = \\cR{75\\%}"],
        ["Midnight", T("In: $384 \\times 1.25 = 480$ kb/s. Out: 64 kb/s"), "\\text{buffer} = (\\cT{480 - 64}) \\times \\cT{2} = \\cH{832}\\ \\text{kb}"],
        ["Empty", "\\cT{t} = \\cH{832}/\\cT{64} = \\cT{13}\\ \\text{s}"],
        ["ans", T("Fixed slots need 384 kb/s. The line is 75% full, and later needs 13 s.")],
      ], bar(230, { T: 12, lw: 6, r: 30, rows: [[[1, 0.8], [7.2, 0.8]], [[3.1, 0.8], [10, 0.8]], [[0.2, 0.8], [5.6, 0.8]]].map((v, k) => ({ y: 20 + 66 * k, h: 34, axis: true, slots: v.map(([a, l]) => [a, l, U[k], ""]) })), labels: [[12.35, 184, "$t$", "bl"]] }), { labelw: 104, gap: 10 })),

      home(P4, true, solved(P4, "Example: more bits in the fibre of a hospital", "Two hospitals use 8 CWDM channels of 10 Gb/s in one fibre, but now they need 200 Gb/s. An engineer replaces the laser at 1550 nm by many DWDM lasers with a spacing of 100 GHz. They must all fit into the 13 nm that its filter passes. How many lasers fit, and which bit rate does the fibre carry then? What do the new lasers need?", [
        ["Spacing", rule("\\cT{\\Delta\\lambda} = \\cT{\\lambda}^2\\,\\cT{\\Delta f}/c"), "\\cT{\\Delta\\lambda} = \\dfrac{(1550 \\times 10^{-9})^2 \\times 10^{11}}{3 \\times 10^8} = \\cT{0.80}\\ \\text{nm}"],
        ["Lasers", "N \\le \\cT{13}/\\cT{0.80} = 16.2 \\;\\Rightarrow\\; N = 16"],
        ["Bit rate", T("7 old channels and 16 new ones:"), "(7 + 16) \\times \\cT{10} = \\cT{230}\\ \\text{Gb/s}"],
        ["ans", T("16 lasers, 230 Gb/s. They need temperature control.")],
      ], mini(230, { x: [0, 10], y: [0, 1.75], xaxis: "bottom", xlabel: "$\\lambda$", pad: { l: 10, r: 40, t: 24, b: 10 }, curves: [1, 2.6, 7.4, 9].map((c) => ({ f: (x) => Math.exp(-Math.pow((x - c) / 0.07, 2)), x: [c - 0.4, c + 0.4], n: 500, cls: "s0" })).concat([{ f: (x) => 1.15 / (1 + Math.pow(abs(x - 5) / 1.25, 16)), x: [3, 7], n: 600, cls: "s3" }]).concat(range(0, 7, 1).map((k) => { const c = 4.05 + 0.27 * k; return { f: (x) => 0.95 * Math.exp(-Math.pow((x - c) / 0.05, 2)), x: [c - 0.13, c + 0.13], n: 200, cls: "s2" }; })), labels: [[5, 1.2, "13 nm", "b", "c3"]] }), { labelw: 100, gap: 6 })),

      home(P5, true, solved(P5, "Example: a sensor beside a strong transmitter", "A wireless sensor sends 15 kb/s with DSSS. It arrives with −85 dBm, and another transmitter in the same band with −75 dBm. Behind the code, the sensor must be 10 dB stronger. A code can have 32, 64, 128 or 256 chips. Find the shortest code and the chip rate. Each chip per second needs about 1 Hz, and the band is 5 MHz wide. Which bit rate is the highest possible one?", [
        ["Needed", "\\text{before: } \\cH{-85 + 75} = \\cH{-10}, \\;\\; \\cR{G_p} \\ge \\cH{20}\\ \\text{dB}"],
        ["Code", rule("\\cR{G_p} = L = 10^{\\,\\text{dB}/10}"), "L \\ge 10^{\\,20/10} = 100 \\;\\Rightarrow\\; L = 128\\ \\text{chips}"],
        ["Chip rate", "\\cT{R_c} = L\\cT{R_b} = 128 \\times \\cT{15} = \\cT{1920}\\ \\text{kchip/s}"],
        ["Fastest", "\\cT{R_b} \\le \\cT{5 \\times 10^6}/128 = \\cT{39}\\ \\text{kb/s}"],
        ["ans", T("128 chips, 1.92 Mchip/s, and at most 39 kb/s in 5 MHz")],
      ], mini(260, { x: [0, 4], y: [-100, -60], xaxis: "bottom", xlabel: "", pad: { l: 14, r: 24, t: 34, b: 10 }, curves: [{ f: () => -85, x: [0.5, 1.5], n: 2, base: -100, cls: "s2", fill: "f2" }, { f: () => -75, x: [2.4, 3.4], n: 2, base: -100, cls: "sd", fill: "fd" }], labels: [[1, -84, "−85 dBm", "b", "c2"], [2.9, -74, "−75 dBm", "b"], [1, -93, "sensor", "c", "c2"], [2.9, -88, "other", "c"]] }), { labelw: 112, gap: 10 })),

      home(P6, true, solved(P6, "Example: a camera in a mountain valley", "A camera sends its pictures through a mountain valley. The channel is 10 MHz wide, and the echoes arrive up to 12 µs late. The prefix may take at most 20% of each symbol. How long must the useful symbol be? An FFT works with 256, 512 or 1024 subcarriers: which number do you choose? 400 of them then carry 4 bits each per symbol. Find the bit rate.", [
        ["Symbol", "\\cT{T_{\\text{sym}}} \\ge \\dfrac{\\cT{12}}{0.2} = \\cT{60}, \\quad \\cT{T_u} \\ge \\cT{60 - 12} = \\cT{48}\\ \\text{µs}"],
        ["Number", "K = \\cT{B}/\\cT{\\Delta f} = \\cT{B}\\,\\cT{T_u} \\ge \\cT{10} \\times \\cT{48} = 480\\text{: } 512"],
        ["New $T_u$", "\\cT{T_u} = K/\\cT{B} = 512/(\\cT{10}\\ \\text{MHz}) = \\cT{51.2}\\ \\text{µs}", "\\cT{T_{\\text{sym}}} = \\cT{51.2 + 12} = \\cT{63.2}\\ \\text{µs}"],
        ["Bit rate", "\\cT{R_b} = \\cH{400 \\times 4}/(\\cT{63.2}\\ \\text{µs}) = \\cT{25.3}\\ \\text{Mb/s}"],
        ["ans", T("At least 48 µs. With 512 subcarriers: 51.2 µs and 25.3 Mb/s")],
      ], bar(250, { T: 3, lw: 74, r: 30, rows: [
        { y: 20, h: 50, name: "direct", axis: true, slots: [[0.2, 1.5, 1, "", 0.35]] },
        { y: 100, h: 50, name: "echo", axis: true, slots: [[0.9, 1.5, 1, "", 0.15]] },
      ], labels: [[0.55, 186, "12 µs", "c", "c1"]], vlines: [[0.2, 74, 168], [0.9, 152, 168]] }), { labelw: 108, gap: 9 })),
    ],
  });
})();
