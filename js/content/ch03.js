/* Chapter 3 - Fourier Series and Fourier Transform
   The look of Chapter 2: content 16 pt, text 60 : figure 40 on every slide with a figure.
   Colours: orange = height, blue = time and frequency, purple = shift and phase, green = result.
   Example: the problem band with a Find box, then numbered steps. Practice: a word problem only;
   the steps are the instructor's answer.
   A step that uses a ready-made formula shows it in the step: rule(tex).
   Quick calculation (QUICK): 1 to 4 short questions with space to write; the answers are the instructor's. */
(function () {
  const { T, L, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS, QUICK } = App.B;
  const P1 = "What a spectrum is", P2 = "Signals that repeat: the Fourier series", P3 = "One pulse: the Fourier transform", P4 = "Bandwidth",
    P5 = "A carrier moves the spectrum", P6 = "Instruments", P7 = "Chapter review", P8 = "Examples to review at home";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, exp = Math.exp, abs = Math.abs, floor = Math.floor, sinc = App.dsp.sinc, tri = App.dsp.tri;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  // show: [[k, n]] = the figure k (from 0) appears with the step n, because it shows a result
  const example = (part, title, given, find, rows, fig, { show = [], ...o } = {}) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b, k) => { const at = show.find((x) => x[0] === k); return at ? F(at[1], b) : b; }), { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });
  // a rule from mathematics or from a pair, written in the step that uses it (never only a code)
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
  // two small graphs side by side: time (blue or black) and frequency (orange)
  const pair = (h, a, b) => G([
    mini(h, Object.assign({ w: 196, pad: { l: 6, r: 35, t: 18, b: 4 } }, a)),
    mini(h, Object.assign({ w: 222, pad: { l: 6, r: 35, t: 18, b: 4 }, xlabel: "$f$" }, b)),
  ], { gap: 16 });
  // a part with the average 0 is struck out in red, with the reason beside it
  const zero = (tex, note) => "\\,\\textcolor{e03131}{\\cancel{\\textcolor{556270}{" + tex + "}}^{\\;\\text{" + (note || "average = 0") + "}}}";
  const blue = (v) => "<span class='c1'>" + String(v).replace("-", "−") + "</span>";
  const num = (v) => String(Math.round(v * 100) / 100).replace("-", "−");
  // spectral lines [f, height, label] with their values; o.ticks: [f | [f, label]]
  const lineFig = (ls, o) => {
    o = Object.assign({ h: 216, unit: "Hz", name: "Amplitude", cls: "2", t: 72 }, o);
    const am = o.max || Math.max(...ls.map((l) => l[1])), k = am / (o.h - o.t - 40), big = ls.filter((l) => l[1] > 20 * k);
    return W("fnplot", Object.assign({ w: FW, h: o.h, x: o.x, y: [0, am], xaxis: "bottom", yticks: [], grid: false, yaxisLine: false, xlabel: o.unit ? "$f$ (" + o.unit + ")" : "$f$", xlabelAnchor: "bl",
      pad: { l: 24, r: o.unit === "Hz" ? 88 : o.unit ? 100 : 60, t: o.t, b: 40 },
      xticks: (o.ticks || ls.map((l) => l[0])).map((v) => (Array.isArray(v) ? [v[0], blue(v[1])] : [v, blue(v)])),
      stems: [{ x: big.map((l) => l[0]), y: big.map((l) => l[1]), cls: o.cls, arrow: true }],
      curves: comb(ls.filter((l) => !big.includes(l)), "s" + o.cls),   // a line shorter than its arrow head has no head
      labels: [[o.x[0], am + o.t * k, o.name, "tl", "c" + o.cls]].concat(ls.map((l) => [l[0], l[1], l[2] != null ? l[2] : num(l[1]), "b", "c" + o.cls])) }, o.more));
  };
  // thin lines without heads, for many lines close together
  const comb = (ls, cls) => ls.map(([f, y]) => ({ f: (x) => (x > f ? y : 0), x: [f, f + 1e-6], n: 2, cls: (cls || "s2") + (ls.length > 9 ? " pl-thin" : "") }));
  const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, k) => a + k * d);

  /* ---- signals (period 1) ---- */
  const frac = (t) => ((t % 1) + 1) % 1;
  const square = (t) => (frac(t) < 0.5 ? 1 : -1);
  const squareSum = (N) => (t) => { let s = 0; for (let n = 1; n <= N; n += 2) s += 4 / (n * PI) * sin(TAU * n * t); return s; };
  const train = (T0, tau) => (t) => { const u = ((t % T0) + 1.5 * T0) % T0 - T0 / 2; return abs(u) < tau / 2 ? 1 : 0; };
  const box = (tau) => (t) => (abs(t) < tau / 2 ? 1 : 0);
  // the current of a computer power supply: a short pulse near each peak of the voltage
  const peaks = (t) => { const d = (c) => { const u = frac(t - c + 0.5) - 0.5; return abs(u) < 1 / 12 ? cos(6 * PI * u) ** 2 : 0; }; return d(0.25) - d(0.75); };
  // the line current of a six-pulse rectifier: blocks of 120 degrees
  const blocks = (t) => { const p = frac(t); return p > 1 / 12 && p < 5 / 12 ? 1 : p > 7 / 12 && p < 11 / 12 ? -1 : 0; };
  const noise = (t, k0) => { const r = (k) => { const v = sin(k * 12.9898 + 78.233) * 43758.5453; return 2 * (v - Math.floor(v)) - 1; }; const k = Math.floor(t * k0), u = t * k0 - k; return r(k) * (1 - u) + r(k + 1) * u; };
  const samples = (n, f, dt) => ({ x: Array.from({ length: n }, (_, k) => k * dt), y: Array.from({ length: n }, (_, k) => f(k * dt)) });

  // Part 8: examples to read at home. They use only what the lecture part teaches. The kicker names the topic
  const home = (topic, hard, x) => Object.assign(x, { part: P8, kicker: "Review at home · " + topic.replace(/^.*: the /, "The ") + (hard ? " · harder" : "") });
  // the origin of a formula: the kicker says so
  const origin = (x) => Object.assign(x, { kicker: "Where the formula comes from · " + x.part.replace(/^.*: the /, "The ") });
  // a practice in class: session n, problem i of m. The steps are the instructor's answer
  const inClass = (n, i, m, x) => Object.assign(x, { kicker: "Practice in class " + n + " · problem " + i + " of " + m });

  // homework: slide n, the first problem has the number start. At most 6 problems in a chapter, about 50 minutes
  const homework = (n, start, problems, answers) => ({ kind: "homework", part: P7, title: "Homework (" + n + ")",
    blocks: [L(problems, { ordered: true, start, style: { display: "flex", flexDirection: "column", gap: "14px" } })], answer: [L(answers, { ordered: true, start })] });

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7, P8];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part)), W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "03", week: 3, title: "Fourier Series and Fourier Transform", pt: 16,
    slides: [
      /* ---------------- 1. What a spectrum is ---------------- */
      divider(P1, { y: [0, 1.2], stems: [{ x: [0.6, 1.4, 2.2, 3], y: [1, 0.6, 0.35, 0.2], cls: "2", arrow: true }] }),

      concept(P1, "What a Fourier series is", DEF([
        ["1", 2, "One sine", "It has the same period as the square wave, but not the same shape."],
        ["3", 2, "Three sines", "Add two smaller and faster sines. The sum comes closer to the square wave."],
        ["13", 2, "Thirteen sines", "The sum is almost the square wave. Only a small peak stays next to each edge."],
      ], { rowh: 134, gap: 14 }), [1, 5, 25].map((N) => pair(140,
        { x: [0, 2], y: [-1.45, N === 1 ? 2.3 : 1.45], curves: range(1, N, 2).map((n) => ({ f: (t) => 4 / (n * PI) * sin(TAU * n * t), cls: "s1" + (N > 5 ? " pl-thin" : ""), n: 1200 })), labels: N === 1 ? [[0.05, 2.4, "the sines", "tl", "c1"]] : [] },
        { x: [0, 2], y: [-1.45, N === 1 ? 2.3 : 1.45], xlabel: "$t$", curves: [{ f: square, cls: "sd pl-dash pl-thin", n: 2400 }, { f: squareSum(N), cls: "s2", n: 1600 }], labels: N === 1 ? [[0.05, 2.4, "their sum", "tl", "c2"]] : [] })),
        { top: [T("A <b>Fourier series</b> writes a signal that repeats as a sum of sines.")],
          bottom: [T("The <b>spectrum</b> is the list of these sines: the frequency and the size of each one.")] }),

      (() => {
        // a bar that is hot from 0.3 to 0.7 of its length, as a sum of sines
        const b = (n) => 2 / (n * PI) * (cos(0.3 * n * PI) - cos(0.7 * n * PI)), part = (n) => (x) => b(n) * sin(n * PI * x);
        const hot = (x) => (x > 0.3 && x < 0.7 ? 1 : 0), sum = (N) => (x) => { let v = 0; for (let n = 1; n <= N; n++) v += part(n)(x); return v; };
        const ax = { x: [0, 1], xlabel: "$x$" };
        return concept(P1, "Where it comes from", DEF([
          ["1807", 0, "Joseph Fourier, a French mathematician", "He asks how heat moves along a metal bar. The temperature along the bar can have any shape."],
          ["1", 1, "Any shape is difficult, a sine is easy", "So he writes the shape as a sum of sines, and calculates what happens to each sine."],
          ["2", 2, "Add the results", "The sum of the results is the answer for the whole shape."],
        ], { rowh: 136, gap: 12 }), [
          mini(142, Object.assign({ y: [-0.5, 1.9], curves: [{ f: hot, cls: "s0", n: 2400 }], labels: [[0.02, 2, "temperature of the bar", "tl"]] }, ax)),
          mini(142, Object.assign({ y: [-0.6, 1.2], curves: [{ f: part(1), cls: "s1" }, { f: part(3), cls: "s1" }, { f: part(7), cls: "s1", n: 900 }] }, ax)),
          mini(142, Object.assign({ y: [-0.5, 1.6], curves: [{ f: hot, cls: "sd pl-dash pl-thin", n: 2400 }, { f: sum(15), cls: "s2", n: 1200 }] }, ax)),
        ], { bottom: [T("The same works for a circuit. A phasor describes only one sine. So split a signal into sines, calculate each one with phasors, and add the results.")] });
      })(),

      concept(P1, "What it is for", DEF([
        ["1", 1, "See what a channel does", "A telephone line stops the high frequencies of a square wave, so its edges become round."],
        ["2", 1, "Find a hidden disturbance", "A small disturbance is hard to see in the time graph. In the spectrum, it is a second line."],
        ["3", 1, "Share one cable, or the air", "Each radio station has its own band of frequencies."],
        ["4", 1, "Remove noise", "A filter keeps the wanted frequencies and stops the others."],
      ], { rowh: 118, gap: 12 }), [
        pair(122, { x: [0, 2], y: [-1.45, 1.45], curves: [{ f: square, cls: "sd pl-dash pl-thin", n: 2400 }, { f: squareSum(3), cls: "s0", n: 1200 }] }, { x: [0, 10], y: [0, 1.2], curves: [{ f: (f) => (f < 4 ? 1.1 : 0), cls: "s1 pl-dash pl-thin", fill: "f1", n: 2400 }].concat(comb([[5, 0.2], [7, 0.143], [9, 0.111]], "sd")), stems: [{ x: [1, 3], y: [1, 0.333], cls: "2", arrow: true }] }),
        pair(122, { x: [0, 2.5], y: [-1.3, 1.3], curves: [{ f: (t) => sin(TAU * t) + 0.035 * sin(11 * TAU * t), cls: "s0", n: 1600 }] }, { x: [0, 6], y: [0, 1.2], stems: [{ x: [1], y: [1], cls: "2", arrow: true }], curves: comb([[4.6, 0.2]]) }),
        pair(122, { x: [0, 3], y: [-1.3, 1.3], curves: [{ f: (t) => 0.45 * (sin(9 * t) + sin(17 * t + 1) + sin(29 * t + 2)), cls: "s0", n: 1200 }] }, { x: [0, 6], y: [0, 1.2], curves: [1, 3, 5].map((c, k) => ({ f: (f) => [1, 0.75, 0.9][k] * tri((f - c) / 0.7), x: [c - 0.7, c + 0.7], cls: "s" + [2, 4, 3][k], fill: "f" + [2, 4, 3][k] })) }),
        pair(122, { x: [0, 3], y: [-1.5, 1.5], curves: [{ f: (t) => sin(3.6 * t) + 0.5 * noise(t, 16), cls: "sd pl-thin", n: 900 }, { f: (t) => sin(3.6 * t), cls: "s0" }] }, { x: [0, 6], y: [0, 1.2], curves: [{ f: (f) => (f < 1.6 ? 1.05 : 0), cls: "s3 pl-dash pl-thin", n: 2400 }, { f: (f) => 0.22 + 0.06 * noise(f, 7), cls: "sd", fill: "fd", n: 900 }], stems: [{ x: [0.8], y: [0.95], cls: "2", arrow: true }] }),
      ]),

      /* ---------------- 2. Signals that repeat ---------------- */
      divider(P2, { x: [0, 2], y: [-1.5, 1.5], curves: [{ f: square, cls: "sd pl-dash", n: 2400 }, { f: squareSum(5), cls: "s2", n: 1200 }] }),

      concept(P2, "The formula of the Fourier series", [
        KEY("x(t) = \\cH{A_0} + \\textstyle\\sum \\cH{A_n}\\cos(2\\pi\\, \\cT{nf_0}\\, t + \\cS{\\phi_n})"),
        DEF([
          ["$A_0$", 2, "DC value", "The average of $x(t)$ over one period"],
          ["$f_0$", 1, "Fundamental frequency: $f_0 = 1/T_0$", "The signal repeats every $T_0$."],
          ["$nf_0$", 1, "Frequency of harmonic $n$", "The sign $\\textstyle\\sum$ adds one sinusoid for each $n = 1, 2, 3, \\dots$"],
          ["$A_n$", 2, "Amplitude of harmonic $n$", "It is the height of one line in the spectrum."],
          ["$\\phi_n$", 4, "Phase of harmonic $n$", "It moves the sinusoid. −90° turns a cosine into a sine."],
        ], { gap: 9 }),
      ], [
        plot({ h: 250, x: [0, 2], y: [-2, 4], xticks: [[0, "0"], [1, "$T_0$"], [2, "$2T_0$"]], yticks: [], xlabel: "$t$", ylabel: "$x(t)$", pad: { l: 24, r: 60, t: 24, b: 42 },
          curves: [{ f: (t) => 0.7 + 1.6 * cos(TAU * t) + 0.9 * cos(2 * TAU * t - PI / 2) + 0.5 * cos(3 * TAU * t), cls: "s0" }], vlines: [[1, "sd pl-dash pl-thin"]] }),
        lineFig([[0, 0.7, "$A_0$"], [1, 1.6, "$A_1$"], [2, 0.9, "$A_2$"], [3, 0.5, "$A_3$"]], { h: 240, x: [0, 3.5], unit: "", ticks: [[0, "0"], [1, "$f_0$"], [2, "$2f_0$"], [3, "$3f_0$"]] }),
      ]),

      concept(P2, "The average of cos²θ is ½", [
        T("To find the size of a harmonic, you need two averages:"),
        TB(["$\\theta$", "0°", "90°", "180°", "270°", "Average"], [
          ["$\\cos\\theta$", "1", "0", "−1", "0", "<b>0</b>"],
          ["$\\cos^2\\theta$", "1", "0", "1", "0", "<b class='c3'>½</b>"],
        ], { full: true, center: [1, 2, 3, 4, 5] }),
        DEF([
          ["$\\cos\\theta$", 0, "It is positive and negative", "The areas above and below 0 are equal. They cancel."],
          ["$\\cos^2\\theta$", 2, "It is never negative", "Minus times minus is plus. It swings between 0 and 1, and ½ is in the middle."],
        ], { gap: 8 }),
        M("\\text{In one formula: } \\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}" + zero("\\cos 2\\theta"), { style: { paddingLeft: "0" } }),
      ], [
        mini(236, { x: [0, 2], y: [-1.25, 1.75], curves: [{ f: (t) => cos(TAU * t), cls: "s0", fill: "f0" }, { f: () => 0, n: 2, cls: "s3" }], labels: [[0.08, 1.8, "$\\cos\\theta$: <span class='c3'>average 0</span>", "tl"]] }),
        mini(236, { x: [0, 2], y: [-1.25, 1.75], curves: [{ f: (t) => cos(TAU * t) ** 2, cls: "s2", fill: "f2" }, { f: () => 0.5, n: 2, cls: "s3" }], labels: [[0.08, 1.8, "$\\cos^2\\theta$: <span class='c3'>average ½</span>", "tl"]] }),
      ]),

      example(P2, "Example: find the size of one part", "$x(t) = 3\\cos\\theta + 5\\cos 2\\theta$", "the size of $\\cos\\theta$, by calculation", [
        ["Multiply", T("Multiply by the part that you want, $\\cos\\theta$:"), "x(t)\\cos\\theta = \\cH{3}\\cos^2\\theta + \\cH{5}\\cos 2\\theta\\cos\\theta"],
        ["Term 1", T("The average of $\\cos^2\\theta$ is ½:"), "\\cH{3} \\times \\tfrac{1}{2} = \\cR{1.5}"],
        ["Term 2", T("The areas above and below 0 are equal:"), zero("5\\cos 2\\theta\\cos\\theta")],
        ["Times 2", T("The average is 1.5, only half of the size. So multiply by 2:"), "2 \\times \\cR{1.5} = \\cH{3}"],
        ["ans", T("The size is 3, as in the equation.")],
      ], [
        mini(206, { x: [0, 2], y: [-0.6, 4.6], curves: [{ f: (t) => 3 * cos(TAU * t) ** 2, cls: "s2", fill: "f2" }, { f: () => 1.5, n: 2, cls: "s3" }], labels: [[0.08, 4.75, "$3\\cos^2\\theta$: <span class='c3'>average 1.5</span>", "tl"]] }),
        mini(214, { x: [0, 2], y: [-5.4, 8.6], curves: [{ f: (t) => 5 * cos(2 * TAU * t) * cos(TAU * t), cls: "s2", fill: "f2" }, { f: () => 0, n: 2, cls: "s3" }], labels: [[0.08, 8.9, "$5\\cos 2\\theta\\cos\\theta$: <span class='c3'>average 0</span>", "tl"]] }),
      ], { gap: 12, show: [[0, 2], [1, 3]] }),

      concept(P2, "The same method as a formula", [
        FL([
          ["Multiply", T("Multiply $x(t)$ by the harmonic that you want. A signal that starts at 0 and goes up has sines, so use a sine:"), "x(t)\\sin(2\\pi\\cT{nf_0}t)"],
          ["Average", T("Add up over one period, and divide by the period:"), "\\dfrac{1}{\\cT{T_0}}\\int_0^{\\cT{T_0}} x(t)\\sin(2\\pi\\cT{nf_0}t)\\,dt"],
          ["Times 2", T("$\\sin^2$ is $\\cos^2$, only moved, so its average is also ½. Multiply by 2 to get the full size:"), "\\cH{A_n} = \\dfrac{2}{\\cT{T_0}}\\int_0^{\\cT{T_0}} x(t)\\sin(2\\pi\\cT{nf_0}t)\\,dt"],
          ["DC", T("The DC value is the average of $x(t)$ itself.")],
        ], { labelw: 112, frag: false, gap: 12 }),
      ], [
        mini(176, { x: [0, 2], y: [-1.45, 2.5], curves: [{ f: square, cls: "s0", n: 2400 }, { f: (t) => sin(TAU * t), cls: "s1" }], labels: [[0.05, 2.6, "a square wave of ±1, and <span class='c1'>a sine</span>", "tl"]] }),
        mini(176, { x: [0, 2], y: [-0.5, 1.9], curves: [{ f: (t) => abs(sin(TAU * t)), cls: "s2", fill: "f2", n: 900 }, { f: () => 2 / PI, n: 2, cls: "s3" }], labels: [[0.05, 1.95, "the product: <span class='c3'>average 0.637</span>", "tl", "c2"]] }),
        T("The size of harmonic 1 is $2 \\times 0.637 = 1.27$. The next slides show where this number comes from."),
      ]),

      origin(example(P2, "The harmonics of a square wave (1): set up the integral", "A square wave is $+A$ in the first half of each period and $-A$ in the second half.", "an integral for $A_n$", [
        ["Sines", T("The wave starts at 0 and goes up, as a sine does. So it has only sines.")],
        ["Equation", "\\cH{A_n} = \\dfrac{2}{\\cT{T_0}}\\int_0^{\\cT{T_0}} \\cH{x(t)}\\sin(2\\pi n\\cT{f_0}t)\\,dt"],
        ["Half", T("In the first half, $x(t) = A$. The second half has the same area. So take the first half two times:"), "\\cH{A_n} = 2 \\times \\dfrac{2}{\\cT{T_0}}\\int_0^{\\cT{T_0/2}} \\cH{A}\\sin(2\\pi n\\cT{f_0}t)\\,dt"],
        ["ans", "A_n = \\dfrac{4A}{T_0}\\int_0^{T_0/2}\\sin(2\\pi nf_0t)\\,dt"],
      ], [plot({ h: 250, x: [0, 2], y: [-1.5, 1.75], xticks: [[0, "0"], [0.5, "$T_0/2$"], [1, "$T_0$"], [2, "$2T_0$"]], yticks: [[-1, "$-A$"], [1, "$A$"]], xlabel: "$t$", pad: { l: 58, r: 60, t: 24, b: 42 },
        curves: [{ f: square, cls: "s0", n: 2400 }, { f: squareSum(1), cls: "s2 pl-dash" }], labels: [[0.62, 1.3, "$n = 1$", "l", "c2"]] }), T("In the second half, the wave and the sine are both negative. Minus times minus is plus, so the area is the same.")], { gap: 16 })),

      origin(example(P2, "The harmonics of a square wave (2): put in the limits", "$\\displaystyle\\int_0^{T_0/2}\\sin(2\\pi nf_0t)\\,dt$, with $f_0T_0 = 1$", "the value of the integral", [
        ["Integrate", "\\left[\\dfrac{-\\cos(2\\pi n\\cT{f_0}t)}{2\\pi n\\cT{f_0}}\\right]_0^{\\cT{T_0/2}}"],
        ["Upper", T("At $t = T_0/2$, the angle is $2\\pi nf_0T_0/2 = n\\pi$, because $f_0T_0 = 1$:"), "-\\cos(n\\pi)"],
        ["Lower", T("At $t = 0$, the angle is 0, and $\\cos 0 = 1$:"), "-\\cos 0 = -1"],
        ["Subtract", "-\\cos(n\\pi) - (-1) = 1 - \\cos(n\\pi)"],
        ["ans", "\\text{integral} = \\dfrac{1 - \\cos(n\\pi)}{2\\pi nf_0}"],
      ], [
        M("\\text{Rule: } \\int\\sin(bt)\\,dt = \\dfrac{-\\cos(bt)}{b}", { style: { paddingLeft: "0", color: "var(--dim)" } }),
        plot({ h: 230, x: [0, 1.12], y: [-1.3, 1.9], xticks: [[0, "0"], [1, "$T_0/2$"]], yticks: [[-1, "−1"], [1, "1"]], xlabel: "$t$", ylabel: "$-\\cos(2\\pi f_0t)$, for $n = 1$", pad: { l: 44, r: 50, t: 28, b: 42 }, curves: [{ f: (x) => -cos(PI * x), x: [0, 1], cls: "s0" }], dots: [[0, -1, "f1 s1"], [1, 1, "f2 s2"]] }),
        T("For $n = 1$: <span class='c2'>upper 1</span>, <span class='c1'>lower −1</span>.<br>The difference is $1 - (-1) = 2$."),
      ], { gap: 11 })),

      origin(example(P2, "The harmonics of a square wave (3): odd and even n", "$A_n = \\dfrac{4A}{T_0} \\times \\dfrac{1 - \\cos(n\\pi)}{2\\pi nf_0}$, with $f_0T_0 = 1$", "$A_n$", [
        ["Simplify", T("$T_0f_0 = 1$, and $4/2 = 2$:"), "A_n = \\dfrac{4\\cH{A}(1 - \\cos n\\pi)}{2\\pi n} = \\dfrac{2\\cH{A}}{n\\pi}(1 - \\cos n\\pi)"],
        ["Odd $n$", T("$\\cos(n\\pi) = -1$, so $1 - (-1) = 2$:"), "A_n = \\dfrac{2\\cH{A}}{n\\pi} \\times 2 = \\dfrac{4\\cH{A}}{n\\pi}"],
        ["Even $n$", T("$\\cos(n\\pi) = 1$, so $1 - 1 = 0$:"), "A_n = \\dfrac{2\\cH{A}}{n\\pi} \\times 0 = 0"],
        ["ans", T("$4A/(n\\pi)$ for odd $n$, 0 for even $n$")],
      ], [
        plot({ h: 250, x: [0, 4.4], y: [-1.3, 1.9], xticks: [[1, "$\\pi$"], [2, "$2\\pi$"], [3, "$3\\pi$"], [4, "$4\\pi$"]], yticks: [[-1, "−1"], [1, "1"]], xlabel: "$\\theta$", ylabel: "$\\cos\\theta$ at $\\theta = n\\pi$", pad: { l: 44, r: 50, t: 28, b: 42 },
          curves: [{ f: (x) => cos(PI * x), cls: "s0" }], dots: [[1, -1, "f2 s2"], [3, -1, "f2 s2"], [2, 1, "f1 s1"], [4, 1, "f1 s1"]] }),
        T("<span class='c2'>At $\\pi, 3\\pi, 5\\pi, \\dots$ (odd $n$), it is −1.</span><br><span class='c1'>At $2\\pi, 4\\pi, \\dots$ (even $n$), it is 1.</span>"),
      ], { gap: 16 })),

      origin(example(P2, "The same steps with numbers: harmonic 1", "A square wave of <b class='c2'>±2 V</b> with the period <b class='c1'>2 ms</b>", "$A_1$, the size of harmonic 1", [
        ["Variables", T("$A = 2$ V, $T_0 = 0.002$ s, $f_0 = 1/0.002 = 500$ Hz")],
        ["Set up", "\\cH{A_1} = \\dfrac{4 \\times \\cH{2}}{\\cT{0.002}}\\int_0^{\\cT{0.001}}\\sin(2\\pi \\times \\cT{500}\\,t)\\,dt"],
        ["Integrate", "4000 \\times \\left[\\dfrac{-\\cos(1000\\pi t)}{1000\\pi}\\right]_0^{\\cT{0.001}}"],
        ["Upper", T("The angle is $1000\\pi \\times 0.001 = \\pi$, and $-\\cos\\pi = 1$.")],
        ["Lower", T("The angle is 0, and $-\\cos 0 = -1$.")],
        ["Subtract", "\\dfrac{1 - (-1)}{1000\\pi} = \\dfrac{2}{3142} = 0.000637"],
        ["ans", T("$A_1 = 4000 \\times 0.000637 = 2.55$ V")],
      ], [plot({ h: 270, x: [0, 4.2], y: [-3.4, 4.2], xticks: [[0, "0"], [1, "1"], [2, "2"], [4, "4"]], yticks: [[-2, "−2"], [2, "2"]], xlabel: "$t$ (ms)", ylabel: "V", pad: { l: 50, r: 88, t: 24, b: 42 },
        curves: [{ f: (t) => 2 * square(t / 2), cls: "s0", n: 2400 }, { f: (t) => 8 / PI * sin(PI * t), cls: "s2 pl-dash" }], labels: [[0.75, 3.1, "2.55 V", "l", "c2"]] }),
        T("The formula gives the same value:"), M("\\dfrac{4\\cH{A}}{n\\pi} = \\dfrac{4 \\times \\cH{2}}{1 \\times \\pi} = \\dfrac{8}{3.142} = \\cH{2.55}\\ \\text{V}", { style: { paddingLeft: "0", paddingBottom: "6px" } })], { gap: 12 })),

      example(P2, "Example: the voltage of a simple inverter", "A simple inverter makes a square wave of <b class='c2'>±310 V</b> at <b class='c1'>50 Hz</b>.", "the first three harmonics", [
        ["Variables", T("$A = 310$ V, $f_0 = 50$ Hz, $n = 1, 3, 5$")],
        ["Equation", "\\cH{A_n} = \\dfrac{4\\cH{A}}{n\\pi} = \\dfrac{4 \\times 310}{n\\pi} = \\dfrac{1240}{n\\pi}"],
        ["$n = 1$", "1240/3.142 = \\cH{395}\\ \\text{V} \\;\\text{ at }\\; 1 \\times 50 = \\cT{50}\\ \\text{Hz}"],
        ["$n = 3$", "1240/9.425 = \\cH{132}\\ \\text{V} \\;\\text{ at }\\; 3 \\times 50 = \\cT{150}\\ \\text{Hz}"],
        ["$n = 5$", "1240/15.71 = \\cH{78.9}\\ \\text{V} \\;\\text{ at }\\; 5 \\times 50 = \\cT{250}\\ \\text{Hz}"],
        ["ans", T("395 V, 132 V and 78.9 V. The first harmonic is larger than 310 V.")],
      ], [
        plot({ h: 200, x: [0, 44], y: [-440, 560], xticks: [0, 20, 40], yticks: [[-310, "−310"], [310, "310"]], xlabel: "$t$ (ms)", ylabel: "voltage (V)", pad: { l: 66, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => 310 * square(t / 20), cls: "s0", n: 2400 }, { f: (t) => 395 * sin(PI * t / 10), cls: "s2 pl-dash" }] }),
        lineFig([[50, 395, "395"], [150, 132, "132"], [250, 78.9, "78.9"]], { h: 220, x: [0, 300], name: "Amplitude (V)" }),
      ], { gap: 12, show: [[1, 5]] }),

      example(P2, "Example: a square wave from 0 V to 4 V", "A square wave of <b class='c2'>0 V</b> and <b class='c2'>4 V</b> at <b class='c1'>500 Hz</b>", "$v(t)$ as a sum of sines", [
        ["DC", T("The average of 0 V and 4 V is 2 V. Around it, a square wave of ±2 V is left: $A = 2$ V.")],
        ["Equation", "\\cH{A_n} = \\dfrac{4\\cH{A}}{n\\pi} \\text{ at } \\cT{nf_0}, \\quad n = 1, 3, 5, \\dots"],
        ["$n = 1$", "\\cH{A_1} = \\dfrac{4 \\times 2}{1 \\times \\pi} = \\dfrac{8}{3.142} = \\cH{2.55}\\ \\text{V}"],
        ["$n = 3$", "\\cH{A_3} = \\dfrac{4 \\times 2}{3 \\times \\pi} = \\dfrac{8}{9.425} = \\cH{0.849}\\ \\text{V}"],
        ["ans", T("$v = 2 + 2.55\\sin(1000\\pi t)$ $+\\ 0.849\\sin(3000\\pi t) + \\dots$ V")],
      ], [
        plot({ h: 164, x: [0, 4.4], y: [0, 6.4], xticks: [0, 1, 2, 3, 4], yticks: [[2, "2"], [4, "4"]], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", pad: { l: 40, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => 2 + 2 * square(t / 2), cls: "s0", n: 2400 }, { f: () => 2, n: 2, cls: "s3 pl-dash" }] }),
        lineFig([[0, 2, "2"], [500, 2.55, "2.55"], [1500, 0.849, "0.849"], [2500, 0.509, "0.509"]], { h: 186, x: [0, 2900], name: "Amplitude (V)" }),
        F(5, M(["2\\pi \\times \\cT{500} = \\cT{1000\\pi}", "2\\pi \\times \\cT{1500} = \\cT{3000\\pi}"], { style: { paddingLeft: "0" } })),
      ], { gap: 17, show: [[1, 5]] }),

      QUICK(P2, "the harmonics of a square wave", [
        ["A square wave has 0 V and 10 V. Find the DC value and $A$.", "\\text{DC} = \\dfrac{0 + 10}{2} = \\cR{5}\\ \\text{V}", "\\cH{A} = 10 - 5 = \\cH{5}\\ \\text{V}"],
        ["It is 2 ms high and 2 ms low, again and again. Find $f_0$.", "\\cT{T_0} = 2 + 2 = 4\\ \\text{ms} = 0.004\\ \\text{s}", "\\cT{f_0} = \\dfrac{1}{\\cT{T_0}} = \\dfrac{1}{0.004} = \\cT{250}\\ \\text{Hz}"],
        ["$A = 5$ V and $f_0 = 250$ Hz. Find the first three harmonics.", "\\cH{A_1} = \\dfrac{4\\cH{A}}{n\\pi} = \\dfrac{4 \\times 5}{1 \\times \\pi} = \\cH{6.37}\\ \\text{V at}\\ \\cT{250}\\ \\text{Hz}", "\\cH{A_2} = 0 \\;\\text{ (even)}", "\\cH{A_3} = \\dfrac{4 \\times 5}{3 \\times \\pi} = \\cH{2.12}\\ \\text{V at}\\ \\cT{750}\\ \\text{Hz}"],
        ["A filter passes only the DC value 5 V and harmonic 1 with 6.37 V. Find the power behind it at 1 Ω.", "P = \\cH{A_0}^2 + \\dfrac{\\cH{A_1}^2}{2} = 5^2 + \\dfrac{6.37^2}{2}", "= 25 + 20.3 = \\cR{45.3}\\ \\text{W}"],
      ]),

      concept(P2, "Harmonics in a power system", DEF([
        ["1", 2, "Linear load, such as a heater", "The current is a pure 50 Hz sine. It has only harmonic 1."],
        ["3, 5", 2, "Single-phase rectifier: computer, LED lamp", "The current flows only near each voltage peak. It has strong harmonics at 150, 250 and 350 Hz.<br>LED: light-emitting diode"],
        ["5, 7", 2, "Three-phase six-pulse rectifier: a motor drive", "The current flows in blocks. It has harmonics at 250, 350, 550 and 650 Hz ($n = 5, 7, 11, 13$)."],
      ], { rowh: 138, gap: 12 }), [
        pair(144, { x: [0, 2], curves: [{ f: (t) => sin(TAU * t), cls: "s0" }] }, { x: [0, 14], y: [0, 1.2], stems: [{ x: [1], y: [1], cls: "2", arrow: true }] }),
        pair(144, { x: [0, 2], curves: [{ f: peaks, cls: "s0", n: 1600 }] }, { x: [0, 14], y: [0, 1.2], stems: [{ x: [1, 3, 5, 7], y: [1, 0.864, 0.636, 0.385], cls: "2", arrow: true }], curves: comb([[9, 0.173]]) }),
        pair(144, { x: [0, 2], curves: [{ f: blocks, cls: "s0", n: 2400 }] }, { x: [0, 14], y: [0, 1.2], stems: [{ x: [1], y: [1], cls: "2", arrow: true }], curves: comb([[5, 0.2], [7, 0.143], [11, 0.091], [13, 0.077]]) }),
      ], { bottom: [T("In all three currents, the second half is the first half upside down. An even harmonic is the same in both halves, so there is none.")] }),

      inClass(1, 1, 2, practice(P2, "Practice: the sound of a siren", "A siren can drive its loudspeaker with a sine of 12 V at 500 Hz, or with a square wave of ±12 V at 500 Hz. Which one has the larger harmonic at 500 Hz, and how many percent larger is it? Why does the square wave sound sharper?", [
        ["Variables", T("$A = 12$ V, $f_0 = 500$ Hz. The sine has only one line of 12 V.")],
        ["Equation", "\\cH{A_n} = \\dfrac{4\\cH{A}}{n\\pi} = \\dfrac{4 \\times 12}{n\\pi} = \\dfrac{48}{n\\pi}"],
        ["$n = 1$", "48/3.142 = \\cH{15.3}\\ \\text{V}, \\qquad 15.3/12 = 1.27"],
        ["$n = 3$", "48/(3\\pi) = 48/9.425 = \\cH{5.09}\\ \\text{V},\\; 3 \\times 500 = \\cT{1500\\ \\text{Hz}}"],
        ["$n = 5$", "48/(5\\pi) = 48/15.71 = \\cH{3.06}\\ \\text{V},\\; 5 \\times 500 = \\cT{2500\\ \\text{Hz}}"],
        ["ans", T("The square wave, by 27%. Its harmonics at 1500 and 2500 Hz sound sharp.")],
      ], plot({ h: 290, x: [0, 4.4], y: [-15, 21], xticks: [0, 1, 2, 3, 4], yticks: [[-12, "−12"], [12, "12"]], xlabel: "$t$ (ms)", ylabel: "voltage (V)", pad: { l: 54, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 12 * square(t / 2), cls: "s0", n: 2400 }, { f: (t) => 12 * sin(PI * t), cls: "sd pl-dash" }] }), { gap: 12, labelw: 100 })),

      inClass(1, 2, 2, practice(P2, "Practice: a digital output behind a filter", "The output of a microcontroller switches between 0 V and 5 V. It is on for 0.5 ms and off for 0.5 ms, again and again. A <b>low-pass filter</b> then removes everything above 4 kHz. Write the voltage after the filter as a sum.", [
        ["DC", T("The average is $(5 + 0)/2 = 2.5$ V. Without it, ±2.5 V is left: $A = 2.5$ V.")],
        ["Period", "\\cT{T_0} = 0.5 + 0.5 = 1\\ \\text{ms}, \\quad \\cT{f_0} = 1/\\cT{T_0} = \\cT{1\\ \\text{kHz}}"],
        ["Equation", "\\cH{A_n} = \\dfrac{4\\cH{A}}{n\\pi} = \\dfrac{4 \\times 2.5}{n\\pi} = \\dfrac{10}{n\\pi} \\;\\; \\text{at} \\;\\; \\cT{nf_0}, \\;\\; n \\text{ odd}"],
        ["$n = 1$", "10/3.142 = \\cH{3.18}\\ \\text{V at}\\ \\cT{1\\ \\text{kHz}}, \\;\\; 2\\pi \\times 1000 = 2000\\pi"],
        ["$n = 3$", "10/9.425 = \\cH{1.06}\\ \\text{V at}\\ \\cT{3\\ \\text{kHz}}, \\;\\; 2\\pi \\times 3000 = 6000\\pi"],
        ["$n = 5$", T("5 kHz is above 4 kHz: the filter removes it.")],
        ["ans", T("$2.5 + 3.18\\sin(2000\\pi t)$ $+\\ 1.06\\sin(6000\\pi t)$ V")],
      ], plot({ h: 300, x: [0, 2.2], y: [0, 6.4], xticks: [0, 0.5, 1, 1.5, 2], yticks: [[5, "5"]], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", pad: { l: 40, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 2.5 + 2.5 * square(t), cls: "s0", n: 2400 }] }), { gap: 6, labelw: 104 })),

      /* ---------------- 3. One pulse ---------------- */
      divider(P3, { x: [-3.5, 3.5], y: [-0.4, 1.2], yaxis: "zero", curves: [{ f: (x) => sinc(x), cls: "s2", fill: "f2", n: 900 }] }),

      (() => {
        const sp = (f) => sinc(f), ax = { x: [-3.2, 3.2], y: [-0.28, 1.15], yaxis: "zero" }, tx = { x: [-4.4, 4.4], y: [-0.1, 1.3], yaxis: "zero" };
        const row = (T0) => pair(144, Object.assign({ curves: [{ f: T0 ? train(T0, 1) : box(1), cls: "s0", n: 2400 }] }, tx),
          Object.assign({ curves: T0 ? [{ f: sp, cls: "sd pl-dash pl-thin" }].concat(comb(range(-3, 3, 1 / T0).map((f) => [f, sp(f)]))) : [{ f: sp, cls: "s2", fill: "f2" }] }, ax));
        return concept(P3, "From lines to a curve", DEF([
          ["2", 1, "Period $T_0 = 2$ ms", "The lines are $1/T_0 = 0.5$ kHz apart."],
          ["4", 1, "Period $T_0 = 4$ ms", "The lines are only 0.25 kHz apart. They follow the same curve."],
          ["∞", 1, "One pulse: the period is infinite", "The lines have no gap between them. They become a continuous curve: the <b>Fourier transform</b>."],
        ], { rowh: 138, gap: 14 }), [row(2), row(4), row(0)], { top: [T("A pulse that comes only once has no period. So repeat a pulse of 1 ms, and make the period $T_0$ longer and longer. The lines are multiplied by $T_0$, so that you can compare their heights.")] });
      })(),

      concept(P3, "Euler's formula: a cosine and a sine in one arrow", [
        T("To find a harmonic, you need a cosine and a sine. Euler's formula (Chapter 2) puts both into one:"),
        KEY("e^{j\\cS{\\theta}} = \\cos\\cS{\\theta} + j\\sin\\cS{\\theta}, \\qquad e^{-j\\cS{\\theta}} = \\cos\\cS{\\theta} - j\\sin\\cS{\\theta}"),
        DEF([
          ["$e^{j\\theta}$", 4, "An arrow of length 1 at the angle $\\theta$", "It goes $\\cos\\theta$ along the real axis (Re) and $\\sin\\theta$ along the imaginary axis (Im)."],
          ["$e^{-j\\theta}$", 1, "The same arrow at the angle $-\\theta$", "The cosine stays the same. The sine changes its sign."],
          ["$j$", 0, "It keeps the two parts apart: $j^2 = -1$", "In the result, the real part comes from the cosine, and the part with $j$ comes from the sine."],
        ], { gap: 10 }),
      ], [
        W("fnplot", { w: FW, h: 346, x: [-1.4, 1.64], y: [-1.18, 1.18], xticks: [], yticks: [], grid: false, xaxis: "zero", yaxis: "zero", xlabel: "Re", xlabelAnchor: "tr", xlabelDy: 8, ylabel: "Im", pad: { l: 20, r: 20, t: 20, b: 20 },
          curves: [1, -1].map((s) => ({ f: (x) => s * Math.sqrt(Math.max(0, 1 - x * x)), x: [-1, 1], n: 900, cls: "sd pl-thin" })).concat([{ f: (x) => 1000 * (x - 0.5), x: [0.499134, 0.500866], n: 2, cls: "sd pl-thin pl-dash" }], [0.866, -0.866].map((y) => ({ f: () => y, x: [0, 0.5], n: 2, cls: "sd pl-thin pl-dash" }))),
          arrows: [[0, 0, 0.5, 0.866, 4], [0, 0, 0.5, -0.866, 1]],
          labels: [[0.56, 0.9, "$e^{j\\theta}$", "bl", "c4"], [0.56, -0.9, "$e^{-j\\theta}$", "tl", "c1"], [-0.05, 0.78, "$\\sin\\theta$", "r"], [-0.05, -0.78, "$-\\sin\\theta$", "r"], [0.54, 0.05, "$\\cos\\theta$", "bl"], [0.16, 0.05, "$\\theta$", "bl", "c4"]] }),
        T("Check it with $\\theta = 90^\\circ$: $\\cos 90^\\circ = 0$ and $\\sin 90^\\circ = 1$. So $e^{j90^\\circ} = j$: the arrow points straight up."),
      ]),

      concept(P3, "The average with an arrow gives half of the size", [
        T("Now multiply by the arrow $e^{-j\\theta}$, which has a cosine and a sine. Test it with the size 3: $x(t) = 3\\cos\\theta$, with $\\theta = 2\\pi nf_0t$."),
        FL([
          ["Multiply", "3\\cos\\theta\\,(\\cos\\theta - j\\sin\\theta) = \\cH{3}\\cos^2\\theta - j3\\cos\\theta\\sin\\theta"],
          ["Term 1", T("The average of $\\cos^2\\theta$ is ½: $\\;\\cH{3} \\times ½ = \\cR{1.5}$")],
          ["Term 2", T("The areas above and below 0 are equal:"), zero("j3\\cos\\theta\\sin\\theta")],
          ["Compare", T("The average is 1.5, half of the size 3. This is one of the two lines of a cosine in the two-sided spectrum (Chapter 2). So do not multiply by 2. Call this average $c_n$:")],
        ], { labelw: 112, gap: 12, frag: false }),
        KEY("\\cH{c_n} = \\dfrac{1}{\\cT{T_0}}\\int_0^{\\cT{T_0}} x(t)\\,e^{-j2\\pi \\cT{nf_0}t}\\,dt", { tone: "ans" }),
      ], [
        mini(158, { x: [0, 2], y: [-0.4, 4.9], curves: [{ f: (t) => 3 * cos(TAU * t) ** 2, cls: "s2", fill: "f2" }, { f: () => 1.5, n: 2, cls: "s3" }], labels: [[0.08, 5.1, "$3\\cos^2\\theta$: <span class='c3'>average 1.5</span>", "tl"]] }),
        mini(158, { x: [0, 2], y: [-1.8, 3.4], curves: [{ f: (t) => 3 * cos(TAU * t) * sin(TAU * t), cls: "s2", fill: "f2" }, { f: () => 0, n: 2, cls: "s3" }], labels: [[0.08, 3.6, "$3\\cos\\theta\\sin\\theta$: <span class='c3'>average 0</span>", "tl"]] }),
        lineFig([[-1, 1.5, "1.5"], [1, 1.5, "1.5"]], { h: 170, x: [-2, 2], unit: "", name: "$3\\cos\\theta$: the two-sided lines", t: 66, ticks: [[-1, "$-nf_0$"], [0, "0"], [1, "$nf_0$"]] }),
      ]),

      concept(P3, "From the average to the Fourier transform", [
        FL([
          ["Average", T("$c_n$ is the average over one period. The period can start anywhere. Here it goes from $-T_0/2$ to $T_0/2$, so that the pulse is in the middle:"), "c_n = \\dfrac{1}{T_0}\\int_{-T_0/2}^{T_0/2} x(t)\\,e^{-j2\\pi \\cT{nf_0}t}\\,dt"],
          ["Multiply", T("Multiply by $T_0$. Then $1/T_0$ is gone:"), "T_0\\,c_n = \\int_{-T_0/2}^{T_0/2} x(t)\\,e^{-j2\\pi \\cT{nf_0}t}\\,dt"],
          ["Stretch", T("One pulse has no period, so let $T_0 \\to \\infty$. The lines are $1/T_0$ apart: 250 Hz at 4 ms, but only 1 Hz at 1 s. Then there is a line at every $f$:")],
        ], { labelw: 112, gap: 14, frag: false }),
        KEY("\\cH{X(f)} = \\int_{-\\infty}^{\\infty} x(t)\\,e^{-j2\\pi \\cT{f}t}\\,dt", { tone: "ans" }),
      ], [[4, "long period: lines"], [0, "one pulse: a curve"]].map(([T0, name]) => mini(220, { x: [-3.2, 3.2], y: [-0.28, 1.45], yaxis: "zero", xlabel: "$f$", curves: T0 ? [{ f: sinc, cls: "sd pl-dash pl-thin", n: 900 }].concat(comb(range(-3, 3, 1 / T0).map((f) => [f, sinc(f)]))) : [{ f: sinc, cls: "s2", fill: "f2", n: 900 }], labels: [[0.2, 1.45, name, "tl"]] }))),

      concept(P3, "The meaning of the Fourier transform", [
        KEY("\\cH{X(f)} = \\int_{-\\infty}^{\\infty} \\cR{x(t)}\\;\\cT{e^{-j2\\pi ft}}\\,dt", { tone: "ans" }),
        T("Read it from right to left. It is the same idea as before: multiply, and add up."),
        DEF([
          ["1", 1, "Choose one frequency $f$: $\\;e^{-j2\\pi ft}$", "It is a cosine and a sine in one arrow."],
          ["2", 3, "Multiply it by the signal $x(t)$", "The product is large where both swing together."],
          ["3", 0, "Add up the product over all time: $\\int$", "If $f$ is not in the signal, plus and minus cancel."],
          ["=", 2, "The result: how much of $f$ is in the signal", "$|X|$ is the strength, and $\\angle X$ is the phase."],
        ], { gap: 9 }),
      ], [
        plot({ h: 216, x: [-2, 2], y: [0, 1.4], xticks: [0], yticks: [], yaxis: "zero", xlabel: "$t$", ylabel: "$x(t)$", pad: { l: 24, r: 60, t: 24, b: 42 }, curves: [{ f: (t) => exp(-2.2 * t * t), cls: "s0", fill: "f2" }], labels: [[0.55, 0.75, "area = $X(0)$", "l", "c2"]] }),
        plot({ h: 216, x: [-2, 2], y: [0, 1.4], xticks: [0], yticks: [], yaxis: "zero", xlabel: "$f$", ylabel: "$|X(f)|$", pad: { l: 24, r: 60, t: 24, b: 42 }, curves: [{ f: (f) => exp(-4.5 * f * f), cls: "s2" }], dots: [[0, 1, "f2 s2"]], labels: [[0.14, 1.05, "$X(0)$", "l", "c2"]] }),
        T("At $f = 0$, $e^0 = 1$. So $X(0)$ is the area under $x(t)$."),
      ]),

      origin(example(P3, "The spectrum of one pulse (1): set up the integral", "A pulse has the height $A$ from $-\\tau/2$ to $\\tau/2$, and is 0 elsewhere.", "an integral", [
        ["Equation", "X(f) = \\int_{-\\infty}^{\\infty} \\cH{x(t)}\\,e^{-j2\\pi\\cT{f}t}\\,dt"],
        ["Substitute", "X(f) = \\int_{\\cT{-\\tau/2}}^{\\cT{\\tau/2}} \\cH{A}\\,e^{-j2\\pi\\cT{f}t}\\,dt"],
        ["Euler", T("With $\\theta = 2\\pi ft$, the sine has equal areas with opposite signs on the left and on the right:"), "\\cH{A}e^{-j\\theta} = \\cH{A}\\cos\\theta - j" + zero("A\\sin\\theta", "area = 0")],
        ["ans", "X(f) = A\\int_{-\\tau/2}^{\\tau/2}\\cos(2\\pi ft)\\,dt"],
      ], [
        plot({ h: 180, x: [-1.5, 1.5], y: [0, 1.35], xticks: [[-0.5, "$-\\tau/2$"], [0.5, "$\\tau/2$"]], yticks: [], yaxis: "zero", xlabel: "$t$", ylabel: "$x(t)$", pad: { l: 24, r: 60, t: 24, b: 42 }, curves: [{ f: box(1), cls: "s0", n: 2400 }], labels: [[0.56, 1, "$A$", "l", "c2"]] }),
        plot({ h: 220, x: [-1.5, 1.5], y: [-1.2, 1.6], xticks: [[-0.5, "$-\\tau/2$"], [0.5, "$\\tau/2$"]], yticks: [], yaxis: "zero", xlabel: "$t$", ylabel: "$\\sin\\theta$: equal areas", pad: { l: 24, r: 60, t: 28, b: 42 }, curves: [{ f: (t) => sin(TAU * 0.7 * t), cls: "sd pl-dash pl-thin" }, { f: (t) => sin(TAU * 0.7 * t), x: [-0.5, 0], cls: "s1", fill: "f1" }, { f: (t) => sin(TAU * 0.7 * t), x: [0, 0.5], cls: "s2", fill: "f2" }] }),
      ], { gap: 16 })),

      origin(example(P3, "The spectrum of one pulse (2): put in the limits", "$X(f) = A\\displaystyle\\int_{-\\tau/2}^{\\tau/2}\\cos(2\\pi ft)\\,dt$", "$X(f)$ without an integral", [
        ["Integrate", "\\int_{\\cT{-\\tau/2}}^{\\cT{\\tau/2}}\\cos(2\\pi\\cT{f}t)\\,dt = \\left[\\dfrac{\\sin(2\\pi\\cT{f}t)}{2\\pi\\cT{f}}\\right]_{\\cT{-\\tau/2}}^{\\cT{\\tau/2}}"],
        ["Upper", "t = \\cT{\\tau/2}\\text{: } \\;\\; \\sin(2\\pi f \\cdot \\tau/2) = \\sin(\\pi f\\tau)"],
        ["Lower", "t = \\cT{-\\tau/2}\\text{: } \\;\\; \\sin(-\\pi f\\tau) = -\\sin(\\pi f\\tau)"],
        ["Subtract", "\\sin(\\pi f\\tau) - \\big(-\\sin(\\pi f\\tau)\\big) = 2\\sin(\\pi f\\tau)"],
        ["Divide", "\\dfrac{2\\sin(\\pi f\\tau)}{2\\pi f} = \\dfrac{\\sin(\\pi f\\tau)}{\\pi f}"],
        ["ans", "X(f) = A\\,\\dfrac{\\sin(\\pi f\\tau)}{\\pi f}"],
      ], [
        M("\\text{Rule: } \\int\\cos(bt)\\,dt = \\dfrac{\\sin(bt)}{b}", { style: { paddingLeft: "0", color: "var(--dim)" } }),
        plot({ h: 210, x: [-3.3, 3.3], y: [-1.3, 1.5], xticks: [[-1, "$-x$"], [1, "$x$"]], yticks: [], yaxis: "zero", xlabel: "$x$", ylabel: "$\\sin x$", pad: { l: 24, r: 50, t: 28, b: 42 }, curves: [{ f: (x) => sin(x), cls: "s0" }], dots: [[1, sin(1), "f2 s2"], [-1, -sin(1), "f1 s1"]] }),
        T("The sine is odd: $\\sin(-x) = -\\sin x$."),
      ], { gap: 16 })),

      origin(example(P3, "The spectrum of one pulse (3): the sinc function", "$X(f) = A\\,\\dfrac{\\sin(\\pi f\\tau)}{\\pi f}$ and $\\sinc(x) = \\dfrac{\\sin(\\pi x)}{\\pi x}$", "$X(f)$ with the sinc function", [
        ["Look", T("The sinc has the same angle at the top and at the bottom. Here $\\tau$ is missing at the bottom.")],
        ["Multiply", T("Multiply the top and the bottom by $\\tau$. The value does not change:"), "X(f) = \\cH{A}\\,\\dfrac{\\sin(\\pi f\\tau)}{\\pi f} \\times \\dfrac{\\cT{\\tau}}{\\cT{\\tau}} = \\cH{A}\\cT{\\tau}\\,\\dfrac{\\sin(\\pi f\\tau)}{\\pi f\\tau}"],
        ["Compare", T("This is the sinc with $x = f\\tau$.")],
        ["ans", T("$X(f) = A\\tau\\,\\sinc(f\\tau)$")],
      ], plot({ h: 320, x: [-3.3, 3.3], y: [-0.3, 1.4], xticks: [[-2, "$-2/\\tau$"], [-1, ""], [1, "$1/\\tau$"], [2, "$2/\\tau$"]], yticks: [], yaxis: "zero", xlabel: "$f$", ylabel: "$X(f)$", pad: { l: 24, r: 60, t: 30, b: 42 }, curves: [{ f: sinc, cls: "s2", fill: "f2", n: 900 }], dots: [[0, 1, "f2 s2"]], labels: [[0.3, 1, "$A\\tau$", "l", "c2"]] }), { gap: 13 })),

      origin(example(P3, "The same steps with numbers: one pulse at 1 kHz", "One pulse is <b class='c2'>2 V</b> high and <b class='c1'>0.5 ms</b> wide.", "$X(f)$ at $f = 1$ kHz", [
        ["Variables", T("$A = 2$ V, $f = 1000$ Hz, $\\tau/2 = 0.25$ ms $= 0.00025$ s")],
        ["Set up", "X = \\cH{2}\\int_{\\cT{-0.00025}}^{\\cT{0.00025}}\\cos(2\\pi \\times \\cT{1000}\\,t)\\,dt"],
        ["Integrate", "\\cH{2} \\times \\left[\\dfrac{\\sin(2000\\pi t)}{2000\\pi}\\right]_{\\cT{-0.00025}}^{\\cT{0.00025}}"],
        ["Upper", T("The angle is $2000\\pi \\times 0.00025 = 0.5\\pi = 90^\\circ$, and $\\sin 90^\\circ = 1$.")],
        ["Lower", T("The angle is $-90^\\circ$, and $\\sin(-90^\\circ) = -1$.")],
        ["Subtract", "\\cH{2} \\times \\dfrac{1 - (-1)}{2000\\pi} = \\dfrac{4}{6283} = 0.000637"],
        ["ans", T("$X = 0.000637$ V/Hz $= 0.637$ mV/Hz")],
      ], [plot({ h: 270, x: [-5.2, 5.2], y: [-0.3, 1.35], xticks: [[-4, "−4"], [-2, "−2"], [0, "0"], [1, blue(1)], [2, "2"], [4, "4"]], yticks: [], yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "$X(f)$ (mV/Hz)", pad: { l: 14, r: 100, t: 30, b: 42 }, curves: [{ f: (f) => sinc(f / 2), cls: "s2", fill: "f2", n: 900 }], dots: [[1, 2 / PI, "f1 s1"]], labels: [[1.25, 0.7, "0.637", "l", "c1"]] }),
        T("The formula gives the same value, with $A\\tau = 2 \\times 0.0005 = 0.001$ and $f\\tau = 1000 \\times 0.0005 = 0.5$:"), M("\\cH{A}\\cT{\\tau}\\,\\sinc(0.5) = 0.001 \\times 0.637", { style: { paddingLeft: "0", paddingBottom: "4px" } })], { gap: 8 })),

      concept(P3, "The zeros of the spectrum", [
        T("A pulse with the height $A$ and the width $\\tau$ has the spectrum"),
        KEY("X(f) = \\cH{A}\\cT{\\tau}\\,\\sinc(f\\cT{\\tau}), \\qquad \\sinc(x) = \\dfrac{\\sin(\\pi x)}{\\pi x}", { tone: "ans" }),
        DEF([
          ["0", 3, "The largest value: $X(0) = A\\tau$", "It is the area of the pulse: height times width."],
          ["1, 2", 1, "The zeros: $f = 1/\\tau, 2/\\tau, 3/\\tau, \\dots$", "There $x = f\\tau$ is 1, 2, 3, … and $\\sin(\\pi x) = 0$."],
          ["−", 4, "Between the zeros 1 and 2, it is negative", "A minus sign is a phase of 180°."],
        ], { gap: 12 }),
        T("The angle $\\pi x$ is in radians: set the calculator to radians."),
      ], [
        plot({ h: 180, x: [-1.5, 1.5], y: [0, 1.35], xticks: [[-0.5, "$-\\tau/2$"], [0.5, "$\\tau/2$"]], yticks: [], yaxis: "zero", xlabel: "$t$", ylabel: "$x(t)$", pad: { l: 24, r: 60, t: 24, b: 42 }, curves: [{ f: box(1), cls: "s0", n: 2400 }], labels: [[0.56, 1, "$A$", "l", "c2"]] }),
        plot({ h: 300, x: [-3.4, 3.4], y: [-0.35, 1.25], xticks: [[-2, "$-2/\\tau$"], [-1, ""], [1, "$1/\\tau$"], [2, "$2/\\tau$"], [3, ""]], yticks: [], yaxis: "zero", xlabel: "$f$", ylabel: "$X(f)$", pad: { l: 24, r: 50, t: 30, b: 56 },
          curves: [{ f: (x) => sinc(x), cls: "s2", fill: "f2", n: 900 }], dots: [[0, 1, "f3 s3"]].concat([-3, -2, -1, 1, 2, 3].map((x) => [x, 0, "fb s1"])), labels: [[0.25, 1, "$A\\tau$", "l", "c3"]] }),
      ]),

      concept(P3, "A short pulse has a wide spectrum", DEF([
        ["2", 1, "Width $\\tau = 2$ ms", "The first zero is at $1/\\tau = 0.5$ kHz, and $X(0)$ is 2 mV/Hz."],
        ["1", 1, "Width $\\tau = 1$ ms", "The first zero is at 1 kHz, and $X(0)$ is 1 mV/Hz."],
        ["½", 1, "Width $\\tau = 0.5$ ms", "The first zero is at 2 kHz, and $X(0)$ is 0.5 mV/Hz."],
      ], { rowh: 132, gap: 12 }), [2, 1, 0.5].map((tau) => pair(136, { x: [-1.9, 1.9], y: [-0.1, 1.4], yaxis: "zero", curves: [{ f: box(tau), cls: "s0", n: 2400 }] },
        { x: [-4.4, 4.4], y: [-0.5, 2.2], yaxis: "zero", curves: [{ f: (f) => (abs(f) < 1 / tau ? tau * sinc(f * tau) : 0), cls: "none", fill: "f2", n: 900 }, { f: (f) => tau * sinc(f * tau), cls: "s2", n: 900 }] })),
        { top: [T("Three pulses of 1 V: $X(f) = A\\tau\\,\\sinc(f\\tau)$ has its first zero at $1/\\tau$, and $X(0) = A\\tau$.")],
          bottom: [T("Half the width moves the first zero to double the frequency. So a short pulse needs a wide channel.")] }),

      example(P3, "Example: the spectrum of one pulse", "One pulse is <b class='c2'>2 V</b> high and <b class='c1'>0.5 ms</b> wide.", "$X(f)$ at 0, 1 and 3 kHz", [
        ["Variables", T("$A = 2$ V, $\\tau = 0.0005$ s")],
        ["Equation", "X(f) = \\cH{A}\\cT{\\tau}\\,\\sinc(f\\cT{\\tau}), \\;\\; \\sinc(x) = \\dfrac{\\sin(\\pi x)}{\\pi x}"],
        ["$f = 0$", "\\cH{2} \\times \\cT{0.0005} = 0.001\\ \\text{V/Hz} = \\cH{1}\\ \\text{mV/Hz}"],
        ["1 kHz", "f\\tau = 1000 \\times 0.0005 = 0.5", "\\sinc(0.5) = \\dfrac{\\sin(0.5\\pi)}{0.5\\pi} = \\dfrac{1}{1.571} = \\cH{0.637}"],
        ["3 kHz", "f\\tau = 3000 \\times 0.0005 = 1.5", "\\sinc(1.5) = \\dfrac{\\sin(1.5\\pi)}{1.5\\pi} = \\dfrac{-1}{4.712} = \\cH{-0.212}"],
        ["ans", T("1, 0.637 and −0.212 mV/Hz")],
      ], [plot({ h: 310, x: [-5.4, 5.4], y: [-0.35, 1.3], xticks: [-4, -2, 0, 2, 4], yticks: [], yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "$X(f)$ (mV/Hz)", pad: { l: 14, r: 100, t: 34, b: 42 },
        curves: [{ f: (f) => sinc(f / 2), cls: "s2", fill: "f2", n: 900 }], dots: [[0, 1, "f2 s2"], [1, sinc(0.5), "f2 s2"], [3, sinc(1.5), "f2 s2"]], labels: [[1.4, 0.68, "0.637", "l", "c2"]] }),
        T("The minus sign is a phase of 180°. The zeros are at $1/\\tau = 2$ kHz, 4 kHz, and so on.")], { gap: 13, show: [[0, 5], [1, 6]] }),

      example(P3, "Example: a test pulse for a cable", "An engineer tests a cable with one pulse of <b class='c2'>5 V</b> that lasts <b class='c1'>4 ms</b>.", "$X(f)$, the first zero", [
        ["Variables", T("$A = 5$ V, $\\tau = 0.004$ s")],
        ["$f = 0$", T("The area, height times width:"), "\\cH{5} \\times \\cT{0.004} = 0.02\\ \\text{V/Hz} = \\cH{20}\\ \\text{mV/Hz}"],
        ["125 Hz", "f\\tau = 125 \\times 0.004 = 0.5", "\\sinc(0.5) = \\dfrac{\\sin(0.5\\pi)}{0.5\\pi} = \\dfrac{1}{1.571} = 0.637", "20 \\times 0.637 = \\cH{12.7}\\ \\text{mV/Hz}"],
        ["Zero", "\\dfrac{1}{\\cT{\\tau}} = \\dfrac{1}{0.004} = \\cT{250}\\ \\text{Hz}"],
        ["ans", T("20 and 12.7 mV/Hz. First zero: 250 Hz")],
      ], [
        plot({ h: 180, x: [-5, 5], y: [0, 7], xticks: [-2, 0, 2], yticks: [], yaxis: "zero", xlabel: "$t$ (ms)", ylabel: "$x(t)$ (V)", pad: { l: 14, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => 5 * box(4)(t), cls: "s0", n: 2400 }], labels: [[2.3, 5, "5", "l", "c2"]] }),
        plot({ h: 236, x: [-620, 620], y: [-6, 27], xticks: [[-250, "−250"], [0, "0"], [250, "250"], [500, "500"]], yticks: [], yaxis: "zero", xlabel: "$f$ (Hz)", ylabel: "$X(f)$ (mV/Hz)", pad: { l: 14, r: 88, t: 28, b: 42 }, curves: [{ f: (f) => 20 * sinc(f / 250), cls: "s2", fill: "f2", n: 900 }], dots: [[0, 20, "f2 s2"], [125, 12.73, "f2 s2"], [250, 0, "fb s1"]], labels: [[150, 14, "12.7", "l", "c2"]] }),
      ], { gap: 13, show: [[1, 4]] }),

      concept(P3, "A delay changes only the phase", [
        FL([
          ["One tone", "\\cos(2\\pi\\cT{f}t)"],
          ["Delay", T("It comes $t_0$ later: write $t - t_0$ in the place of $t$."), "\\cos\\big(2\\pi\\cT{f}(t - \\cS{t_0})\\big) = \\cos(2\\pi\\cT{f}t \\cS{\\,-\\,2\\pi ft_0})"],
          ["Degrees", T("The size and the frequency stay the same. Only the phase is new. $2\\pi$ is 360°, so it is"), "\\cS{-360^\\circ \\times f \\times t_0}"],
        ], { labelw: 112, gap: 14, frag: false }),
        KEY("250\\ \\text{Hz}, \\;\\cS{1\\ \\text{ms}}\\text{: } \\;\\; 250 \\times 0.001 = 0.25\\ \\text{turn} \\;\\to\\; \\cS{-90^\\circ}", { tone: "ans" }),
        T("A signal is a sum of tones, so this is true for each line of its spectrum. A higher tone makes more turns in the same delay."),
      ], [
        mini(156, { x: [-1.5, 3], y: [0, 1.5], yaxis: "zero", curves: [{ f: box(1), cls: "sd pl-dash", n: 2400 }, { f: (t) => box(1)(t - 1.5), cls: "s4", fill: "f4", n: 2400 }], spans: [[0, 1.5, 1.2, 4, "$t_0$"]] }),
        mini(156, { x: [-3, 3], y: [0, 1.35], yaxis: "zero", xlabel: "$f$", curves: [{ f: (f) => abs(sinc(f)), cls: "s2", fill: "f2", n: 900 }], labels: [[0.5, 1.3, "size: unchanged", "tl", "c2"]] }),
        mini(156, { x: [-3, 3], y: [-1.2, 1.3], yaxis: "zero", xlabel: "$f$", curves: [{ f: (f) => -0.38 * f, cls: "s4", n: 2 }], labels: [[0.3, 1.3, "phase change", "tl", "c4"]] }),
      ]),

      concept(P3, "Faster in time, wider in frequency", [
        FL([
          ["One tone", "\\cos(2\\pi\\cT{f}t)"],
          ["Faster", T("Play it $a$ times faster: write $at$ in the place of $t$."), "\\cos(2\\pi\\cT{f}\\,\\cT{a}t) = \\cos\\big(2\\pi\\,\\cT{(af)}\\,t\\big)"],
          ["Result", T("The tone at $f$ is now a tone at $af$.")],
        ], { labelw: 112, gap: 14, frag: false }),
        KEY("\\cT{a = 2}\\text{: a tone of } 1\\ \\text{kHz becomes a tone of } 2 \\times 1 = 2\\ \\text{kHz}", { tone: "ans" }),
        T("Each tone of a signal moves in this way, so the whole spectrum becomes $a$ times wider."),
        T("It also becomes lower. The faster signal is shorter, so its area $X(0)$ is smaller."),
      ], [
        pair(230, { x: [-1.4, 1.4], y: [0, 1.4], yaxis: "zero", curves: [{ f: tri, cls: "s0" }], labels: [[-1.4, 1.35, "$x(t)$", "tl"]] }, { x: [-3.4, 3.4], y: [0, 1.4], yaxis: "zero", curves: [{ f: (f) => sinc(f) ** 2, cls: "s2", fill: "f2", n: 900 }] }),
        pair(230, { x: [-1.4, 1.4], y: [0, 1.4], yaxis: "zero", curves: [{ f: (t) => tri(2 * t), cls: "s1" }], labels: [[-1.4, 1.35, "$x(2t)$", "tl", "c1"]] }, { x: [-3.4, 3.4], y: [0, 1.4], yaxis: "zero", curves: [{ f: (f) => 0.5 * sinc(f / 2) ** 2, cls: "s2", fill: "f2", n: 900 }, { f: (f) => sinc(f) ** 2, cls: "sd pl-dash pl-thin", n: 900 }] }),
      ]),

      inClass(2, 1, 2, practice(P3, "Practice: find the pulse from its spectrum", "The figure shows the spectrum of one rectangular pulse. Find the height and the width of the pulse. A second pulse must have its first zero at 40 kHz, but the same value at $f = 0$. How must the engineer change the height and the width?", [
        ["Variables", T("$X(0) = 0.1$ mV/Hz, first zero at 20 kHz")],
        ["Equation", "\\text{first zero} = \\dfrac{1}{\\cT{\\tau}}, \\qquad X(0) = \\cH{A}\\cT{\\tau}"],
        ["Substitute", "\\cT{\\tau} = \\dfrac{1}{20\\,000}\\ \\text{s}, \\qquad \\cH{A} = \\dfrac{0.1 \\times 10^{-3}}{50 \\times 10^{-6}}"],
        ["Calculate", "\\cT{\\tau = 50}\\ \\text{µs}, \\qquad \\cH{A = 2}\\ \\text{V}"],
        ["Pulse 2", "\\cT{\\tau} = \\dfrac{1}{40\\,000} = \\cT{25}\\ \\text{µs}, \\;\\; \\cH{A} = \\dfrac{2 \\times 50}{25} = \\cH{4}\\ \\text{V}"],
        ["ans", T("2 V, 50 µs. Pulse 2: half the width and double the height.")],
      ], plot({ h: 300, x: [-54, 54], y: [-0.032, 0.15], xticks: [[-40, "−40"], [-20, "−20"], [0, "0"], [20, "20"], [40, "40"]], yticks: [], yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "$X(f)$ (mV/Hz)", pad: { l: 14, r: 100, t: 34, b: 42 }, curves: [{ f: (f) => 0.1 * sinc(f / 20), cls: "s0", n: 900 }], labels: [[6, 0.104, "0.1", "l", "tick"]] }), { gap: 15 })),

      inClass(2, 2, 2, practice(P3, "Practice: the delay of a protection signal", "A protection signal with parts at 50, 150 and 250 Hz arrives 2 ms late. A student says: \"All parts have the same delay, so all phases change by the same angle.\" Is the student right? What happens to the amplitudes?", [
        ["Variables", T("$t_0 = 0.002$ s, $f = 50$, 150 and 250 Hz")],
        ["Equation", "\\cS{\\Delta\\phi} = -360^\\circ\\,\\cT{f}\\,\\cS{t_0}"],
        ["Substitute", "\\cS{\\Delta\\phi} = -360^\\circ \\times \\cS{0.002} \\times \\cT{f} = -0.72^\\circ \\times \\cT{f}"],
        ["Calculate", "\\cT{50}: \\cS{-36^\\circ}, \\quad \\cT{150}: \\cS{-108^\\circ}, \\quad \\cT{250}: \\cS{-180^\\circ}"],
        ["ans", T("No: the angle grows with the frequency. The amplitudes stay the same.")],
      ], (() => {
        const x = (t) => cos(0.1 * PI * t) + 0.4 * cos(0.3 * PI * t) + 0.25 * cos(0.5 * PI * t);
        return plot({ h: 310, x: [0, 30], y: [-1.8, 2.4], xticks: [0, 10, 20, 30], yticks: [], xlabel: "$t$ (ms)", ylabel: "sent (dashed) and received", pad: { l: 24, r: 88, t: 34, b: 42 }, curves: [{ f: x, cls: "sd pl-dash" }, { f: (t) => x(t - 2), cls: "s0" }] });
      })())),

      /* ---------------- 4. Bandwidth ---------------- */
      divider(P4, { x: [0, 3.2], y: [0, 1.2], curves: [{ f: (f) => (f < 1 ? sinc(f) ** 2 : 0), cls: "none", fill: "f2" }, { f: (f) => sinc(f) ** 2, cls: "s2" }], vlines: [[1, "s1 pl-dash"]] }),

      (() => {
        const speech = (f) => (abs(f) > 0.3 && abs(f) < 3.4 ? 1 - 0.16 * (abs(f) - 0.3) : 0), ax = { yticks: [], yaxis: "zero", grid: false, xlabel: "$f$ (kHz)", pad: { l: 14, r: 100, t: 30, b: 42 } };
        return concept(P4, "Bandwidth: the highest minus the lowest frequency", [
          T("The <b>bandwidth</b> $B$ of a signal is the width of the band that holds its frequencies. A channel must pass this whole band. Three steps find $B$ for every signal:"),
          FL([
            ["Spectrum", T("Draw the spectrum. Look only at the positive side: the negative side is its mirror image.")],
            ["Ends", T("Find the lowest frequency $f_L$ and the highest frequency $f_H$ of the signal.")],
            ["Subtract", "\\cT{B} = \\cT{f_H} - \\cT{f_L}"],
          ], { labelw: 122, gap: 12, frag: false }),
          DEF([
            ["1", 1, "Telephone speech: 300 Hz to 3400 Hz", "$B = 3400 - 300 = 3100$ Hz"],
            ["2", 1, "A signal that starts at 0 Hz, up to 5 kHz", "$B = 5 - 0 = 5$ kHz. Here $B$ is simply $f_H$."],
          ], { gap: 8 }),
        ], [
          plot(Object.assign({ h: 226, x: [-4.2, 4.2], y: [0, 1.75], xticks: [[-3.4, "−3.4"], [0.3, blue("0.3")], [3.4, blue("3.4")]], ylabel: "",
            curves: [{ f: speech, x: [-4.2, 0], cls: "sd pl-dash pl-thin", n: 1200 }, { f: speech, x: [0, 4.2], cls: "s2", fill: "f2", n: 1200 }], spans: [[0.3, 3.4, 1.2, 1, "$B$"]], labels: [[-4.2, 1.75, "1: speech", "tl"]] }, ax)),
          plot(Object.assign({ h: 226, x: [-6.2, 6.2], y: [0, 1.75], xticks: [[-5, "−5"], [0, "0"], [5, blue("5")]], ylabel: "",
            curves: [{ f: (f) => tri(f / 5), x: [-6.2, 0], cls: "sd pl-dash pl-thin", n: 900 }, { f: (f) => tri(f / 5), x: [0, 6.2], cls: "s2", fill: "f2", n: 900 }], spans: [[0, 5, 1.2, 1, "$B$"]], labels: [[-6.2, 1.75, "2: from 0 Hz", "tl"]] }, ax)),
        ]);
      })(),

      (() => {
        // the part of the energy of a rectangular pulse below f (in units of 1/tau)
        const N = 6000, E = [0]; for (let k = 1; k <= N; k++) E.push(E[k - 1] + 2 * sinc((k - 0.5) * 12 / N) ** 2 * 12 / N);
        const en = (f) => 100 * E[Math.round(Math.min(1, f / 12) * N)];
        return concept(P4, "Three ways to state a bandwidth", [
          T("A pulse starts at 0 Hz, so $B = f_H$. But its spectrum never ends. So there are three ways to choose $f_H$. They use the energy, which is the area under $|X(f)|^2$:"),
          DEF([
            ["3 dB", 2, "Half-power bandwidth: $0.44/\\tau$", "Up to where $|X(f)|^2$ falls to one half. In decibels, this is $10\\log_{10}½ = -3$ dB. Choose it for filters, amplifiers and channels."],
            ["$1/\\tau$", 1, "First-null bandwidth: $1/\\tau$", "Up to the first zero: 90% of the energy. Choose it for a quick estimate of pulses."],
            ["99%", 3, "Occupied bandwidth: about $10/\\tau$", "The band with 99% of the energy or power. Choose it for a radio licence."],
          ], { gap: 14 }),
        ], [
          plot({ h: 244, x: [0, 3.2], y: [0, 1.25], xticks: [[0, "0"], [0.443, "$0.44/\\tau$"], [1, "$1/\\tau$"], [2, "$2/\\tau$"], [3, "$3/\\tau$"]], yticks: [], xlabel: "$f$", ylabel: "$|X(f)|^2$", pad: { l: 24, r: 60, t: 24, b: 42 }, grid: false,
            curves: [{ f: (f) => (f < 1 ? sinc(f) ** 2 : 0), cls: "none", fill: "f2", n: 1200 }, { f: (f) => sinc(f) ** 2, cls: "s2" }], dots: [[0.443, 0.5, "f2 s2"], [1, 0, "f1 s1"]], labels: [[0.56, 0.56, "$\\sinc^2(0.44) = ½$", "l", "c2"]] }),
          plot({ h: 244, x: [0, 12], y: [0, 118], xticks: [[1, "$1/\\tau$"], [5, "$5/\\tau$"], [10, "$10/\\tau$"]], yticks: [], xlabel: "$f$", ylabel: "energy below $f$ (%)", pad: { l: 24, r: 60, t: 30, b: 42 }, grid: false,
            curves: [{ f: en, cls: "s3" }], dots: [[1, 90.3, "f1 s1"], [10.16, 99, "f3 s3"]], labels: [[1.4, 76, "90", "l", "c1"], [10.2, 82, "99", "c", "c3"]] }),
        ]);
      })(),

      (() => {
        // eight pulses of 1 ms, repeated, behind an ideal low-pass filter that ends at B (kHz)
        const bits = [0, 1, 0, 1, 1, 0, 1, 0], P = 8;
        const low = (B) => { const C = []; for (let n = 1; n <= B * P + 1e-6; n++) { let a = 0, b = 0; bits.forEach((v, k) => { if (v) { const w = TAU * n * (k + 0.5) / P, h = 2 * sin(PI * n / P) / (PI * n); a += h * cos(w); b += h * sin(w); } }); C.push([n, a, b]); }
          return (t) => C.reduce((y, [n, a, b]) => y + a * cos(TAU * n * t / P) + b * sin(TAU * n * t / P), 0.5); };
        const sent = (t) => bits[floor(t) % P];
        return concept(P4, "The same pulses in three bands", DEF([
          ["$r/2$", 1, "500 Hz: the smallest bandwidth (Chapter 1)", "$r/2 = 1000/2 = 500$ Hz. The edges are round, but the receiver can read each bit."],
          ["$1/\\tau$", 2, "1000 Hz: the first-null bandwidth", "$1/\\tau = 1/0.001 = 1000$ Hz. This is two times as wide, and the pulses keep more of their shape."],
          ["$10/\\tau$", 3, "10 000 Hz: the occupied bandwidth", "$10/\\tau = 10/0.001 = 10\\,000$ Hz. The shape is almost exact, but the band is 20 times as wide as the first one."],
        ], { rowh: 134, gap: 12 }), [[0.5, "s1"], [1, "s2"], [10, "s3"]].map(([B, c]) => mini(136, { x: [0, 8], y: [-0.45, 1.5], curves: [{ f: sent, cls: "sd pl-dash pl-thin", n: 2400 }, { f: low(B), cls: c, n: 1200 }] })),
        { top: [T("A link sends $r = 1000$ pulses per second. Each pulse has the width $\\tau = 1/r = 1$ ms. Dashed: the pulses that are sent.")] });
      })(),

      example(P4, "Example: three pulses and three cables", "Three systems send pulses of <b class='c1'>50 µs</b>, <b class='c1'>4 µs</b> and <b class='c1'>0.5 µs</b>. In the store, there are cables for <b class='c1'>30 kHz</b>, <b class='c1'>500 kHz</b> and <b class='c1'>5 MHz</b>. A cable with a wider band costs more.", "a cable for each pulse", [
        ["Equation", "\\text{first-null bandwidth: } \\; \\cT{B} = 1/\\cT{\\tau}"],
        ["50 µs", "1/(50 \\times 10^{-6}) = \\cT{20}\\ \\text{kHz} \\;\\to\\; 30\\ \\text{kHz}"],
        ["4 µs", "1/(4 \\times 10^{-6}) = \\cT{250}\\ \\text{kHz} \\;\\to\\; 500\\ \\text{kHz}"],
        ["0.5 µs", "1/(0.5 \\times 10^{-6}) = \\cT{2}\\ \\text{MHz} \\;\\to\\; 5\\ \\text{MHz}"],
        ["Compare", T("Each cable must pass at least the first-null bandwidth. A wider one works too, but it costs more.")],
        ["ans", T("30 kHz, 500 kHz and 5 MHz")],
      ], [2, 1, 0.5].map((tau) => pair(116, { x: [-1.6, 1.6], y: [-0.1, 1.4], yaxis: "zero", curves: [{ f: box(tau), cls: "s0", n: 2400 }] }, { x: [0, 4.4], y: [0, 1.3], curves: [{ f: (f) => abs(sinc(f * tau)), cls: "s2", fill: "f2", n: 900 }], dots: [[1 / tau, 0, "fb s1"]] })), { labelw: 112, gap: 11 }),

      example(P4, "Example: the DC value of a pulse train", "A pulse of <b class='c2'>4 V</b> and <b class='c1'>0.25 ms</b> comes every <b class='c1'>1 ms</b>.", "the DC value $A_0$", [
        ["Variables", T("$A = 4$ V, $\\tau = 0.25$ ms, $T_0 = 1$ ms")],
        ["Equation", T("The DC value is the average over one period. Between the pulses, the voltage is 0. So take the area of one pulse, and divide it by the period:"), "A_0 = \\dfrac{\\text{area of one pulse}}{\\text{period}} = \\dfrac{\\cH{A}\\,\\cT{\\tau}}{\\cT{T_0}}"],
        ["Substitute", "A_0 = \\dfrac{\\cH{4}\\ \\text{V} \\times \\cT{0.25}\\ \\cancel{\\text{ms}}}{\\cT{1}\\ \\cancel{\\text{ms}}}"],
        ["Calculate", "A_0 = 4\\ \\text{V} \\times 0.25 = \\cR{1\\ \\text{V}}"],
        ["ans", T("The DC value is 1 V.")],
      ], [
        plot({ h: 214, x: [-1.5, 1.5], y: [0, 5.4], xticks: [-1, 0, 1], yticks: [], yaxis: "zero", xlabel: "$t$ (ms)", pad: { l: 14, r: 88, t: 20, b: 42 }, curves: [{ f: (t) => 4 * train(1, 0.25)(t), cls: "s0", n: 2400 }], labels: [[0.17, 4.2, "4 V", "l", "c2"]] }),
        plot({ h: 214, x: [-1.5, 1.5], y: [0, 5.4], xticks: [-1, 0, 1], yticks: [], yaxis: "zero", xlabel: "$t$ (ms)", pad: { l: 14, r: 88, t: 20, b: 42 }, curves: [{ f: (t) => 4 * train(1, 0.25)(t), cls: "s0", fill: "f0", n: 2400 }, { f: () => 1, n: 2, cls: "s3" }], labels: [[0.17, 1.95, "1 V", "l", "c3"]] }),
      ], { gap: 14, show: [[1, 4]] }),

      ...(() => {
        const same = "The same pulses: <b class='c2'>4 V</b>, <b class='c1'>0.25 ms</b>, every <b class='c1'>1 ms</b>.";
        // the two-sided lines of the pulse train; b = true: the lines below the first zero B in orange, the others in grey
        const lines = (h, b) => plot({ h, x: [-6.5, 6.5], y: [-0.28, 1.5], xticks: [[-4, "−4"], [0, "0"], [1, blue(1)], [2, blue(2)], [3, blue(3)], [4, blue(4)]], yticks: [], yaxis: "zero", grid: false, xlabel: "$f$ (kHz)", ylabel: "two-sided lines (V)", pad: { l: 14, r: 100, t: 28, b: 42 },
          curves: [{ f: (f) => sinc(f / 4), cls: "sd pl-dash pl-thin", n: 900 }].concat(comb(range(-3, 3, 1).map((n) => [n, sinc(n / 4)])), comb([-6, -5, 5, 6].map((n) => [n, sinc(n / 4)]), b ? "sd" : "s2")),
          dots: b ? [[4, 0, "f1 s1"], [-4, 0, "f1 s1"]] : [], labels: b ? [[4.1, 0.34, "$B$", "c", "c1"]] : [] });
        return [
          example(P4, "Example: the harmonics of a pulse train", same, "the frequencies of the lines", [
            ["Period", T("The pulses repeat every $T_0 = 1$ ms.")],
            ["Fundamental", T("The number of repeats in one second is the fundamental frequency $f_0$:"), "\\cT{f_0} = \\dfrac{1}{\\cT{T_0}} = \\dfrac{1}{0.001\\ \\text{s}} = 1000\\ \\text{Hz} = \\cT{1\\ \\text{kHz}}"],
            ["Harmonics", T("A signal that repeats has lines only at $f_0$, $2f_0$, $3f_0$ and so on:"), "\\cT{nf_0} = \\cT{1,\\ 2,\\ 3,\\ 4,\\ \\dots\\ \\text{kHz}}"],
            ["ans", T("Lines at 1, 2, 3, 4, … kHz, and the DC value at 0")],
          ], [
            plot({ h: 200, x: [-1.5, 1.5], y: [0, 6.6], xticks: [-1, 0, 1], yticks: [], yaxis: "zero", xlabel: "$t$ (ms)", pad: { l: 14, r: 88, t: 20, b: 42 }, curves: [{ f: (t) => 4 * train(1, 0.25)(t), cls: "s0", n: 2400 }], spans: [[0, 1, 5, 1, "$T_0$"]] }),
            lines(240, false),
          ], { labelw: 150, gap: 14, show: [[1, 3]] }),

          example(P4, "Example: the bandwidth of a pulse train", same, "$B$, and the harmonics below $B$", [
            ["First zero", T("The lines follow the curve of one pulse, $\\sinc(f\\tau)$. Its first zero is at $f\\tau = 1$:"), "\\cT{f} = \\dfrac{1}{\\cT{\\tau}} = \\dfrac{1}{0.00025\\ \\text{s}} = 4000\\ \\text{Hz}"],
            ["Bandwidth", T("The first-null bandwidth ends at this zero: $B = 4000$ Hz $= 4$ kHz.")],
            ["Below $B$", T("1, 2 and 3 kHz are below 4 kHz.")],
            ["At $B$", T("The curve is 0 at 4 kHz, so this line has the height 0. It does not count.")],
            ["ans", T("4 kHz. Harmonics: 1, 2 and 3 kHz")],
          ], [
            plot({ h: 184, x: [-1.5, 1.5], y: [0, 6.8], grid: false, xticks: [-1, 0, 1], yticks: [], yaxis: "zero", xlabel: "$t$ (ms)", pad: { l: 14, r: 88, t: 20, b: 42 }, curves: [{ f: (t) => 4 * train(1, 0.25)(t), cls: "s0", n: 2400 }], labels: [[0.1, 5.7, "width $\\tau = 0.25$ ms", "l", "c1"]] }),
            lines(256, true),
          ], { gap: 10, show: [[1, 1]] }),
        ];
      })(),

      QUICK(P4, "one pulse and a pulse train", [
        ["A pulse has 10 V for 2 ms. Find $X(0)$ and the first zero.", "X(0) = \\cH{A}\\cT{\\tau} = 10 \\times 0.002 = \\cH{0.02}\\ \\text{V/Hz}", "\\text{first zero} = \\dfrac{1}{\\cT{\\tau}} = \\dfrac{1}{0.002} = \\cT{500}\\ \\text{Hz}"],
        ["Find $X(f)$ of the same pulse at 125 Hz.", "f\\cT{\\tau} = 125 \\times 0.002 = 0.25", "\\sinc(0.25) = \\dfrac{\\sin(0.25\\pi)}{0.25\\pi} = \\dfrac{0.707}{0.785} = 0.900", "X = 0.02 \\times 0.900 = \\cH{0.018}\\ \\text{V/Hz}"],
        ["A pulse of 24 V and 1 ms comes every 5 ms. Find the DC value.", "\\cR{A_0} = \\dfrac{\\cH{A}\\,\\cT{\\tau}}{\\cT{T_0}} = \\dfrac{24\\ \\text{V} \\times 1\\ \\text{ms}}{5\\ \\text{ms}}", "= 24 \\times 0.2 = \\cR{4.8}\\ \\text{V}"],
        ["Which harmonics of this pulse train are below its first-null bandwidth?", "\\cT{f_0} = \\dfrac{1}{\\cT{T_0}} = \\dfrac{1}{0.005} = \\cT{200}\\ \\text{Hz}", "\\cT{B} = \\dfrac{1}{\\cT{\\tau}} = \\dfrac{1}{0.001} = \\cT{1000}\\ \\text{Hz}", T("200, 400, 600 and 800 Hz")],
      ]),

      inClass(3, 1, 2, practice(P4, "Practice: the pulses of a level sensor", "A level sensor in a water tank sends pulses of 10 V. Each pulse lasts 0.2 ms, and the sensor sends 1000 pulses per second. What does a DC voltmeter show? How wide must the cable channel be for the first-null bandwidth, and how many harmonics lie below it?", [
        ["Variables", T("$f_0 = 1000$ pulses per second $= 1$ kHz<br>$T_0 = 1/f_0 = 1/1000$ s $= 1$ ms")],
        ["DC value", "A_0 = \\dfrac{\\cH{A}\\,\\cT{\\tau}}{\\cT{T_0}} = \\dfrac{\\cH{10}\\ \\text{V} \\times \\cT{0.2}\\ \\text{ms}}{\\cT{1}\\ \\text{ms}} = \\cR{2\\ \\text{V}}"],
        ["Bandwidth", "\\cT{B} = \\dfrac{1}{\\cT{\\tau}} = \\dfrac{1}{0.0002\\ \\text{s}} = 5000\\ \\text{Hz} = \\cT{5\\ \\text{kHz}}"],
        ["Harmonics", T("The lines at 1, 2, 3 and 4 kHz are below $B$. At 5 kHz the curve of one pulse is 0, so this line has the height 0.")],
        ["ans", T("2 V, 5 kHz, and four harmonics")],
      ], plot({ h: 300, x: [0, 2.6], y: [0, 12.6], xticks: [[0.2, "0.2"], 1, 2], yticks: [[10, "10"]], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", curves: [{ f: (t) => (frac(t) < 0.2 ? 10 : 0), cls: "s0", n: 2400 }] }), { labelw: 136, gap: 16 })),

      inClass(3, 2, 2, practice(P4, "Practice: choose the bandwidth", "Three people need a bandwidth: (a) an engineer buys an amplifier for music, (b) a technician quickly chooses a cable for pulses of 10 µs, and (c) a regulator checks that a transmitter stays inside its licensed band. Which definition does each one use, and what is the value for (b)?", [
        ["", T("The 3 dB bandwidth: an amplifier is described by the frequencies where its power falls to one half.")],
        ["", T("The first-null bandwidth: $1/(10 \\times 10^{-6}) = 100$ kHz.")],
        ["", T("The occupied bandwidth: 99% of the power must be inside the licensed band.")],
      ], [
        mini(104, { x: [0, 4], y: [0, 1.25], xlabel: "$f$", curves: [{ f: (f) => 1 / Math.sqrt(1 + Math.pow(f / 2.2, 8)), cls: "s0" }] }),
        mini(104, { x: [0, 4], y: [0, 1.25], curves: [{ f: (t) => (t % 1.6 < 0.4 ? 1 : 0), cls: "s0", n: 2400 }] }),
        mini(104, { x: [0, 4], y: [0, 1.25], xlabel: "$f$", curves: [{ f: (f) => sinc((f - 2) / 0.6) ** 2, cls: "s0", n: 900 }] }),
      ], { labelw: 0, letters: true, rowh: 104, gap: 8 })),

      /* ---------------- 5. A carrier moves the spectrum ---------------- */
      divider(P5, { curves: [{ f: (t) => 0.75 + 0.35 * cos(PI * t / 2 - 0.6), cls: "sd pl-dash" }, { f: (t) => -0.75 - 0.35 * cos(PI * t / 2 - 0.6), cls: "sd pl-dash" }, { f: (t) => (0.75 + 0.35 * cos(PI * t / 2 - 0.6)) * cos(7 * PI * t), cls: "s2", n: 1800 }] }),

      concept(P5, "Impulses: lines with an area", DEF([
        ["$\\delta(t)$", 0, "An impulse: width 0 and area 1", "A pulse of the height $1/\\tau$ gets shorter and shorter. Its spectrum $\\sinc(f\\tau)$ becomes 1 everywhere: all frequencies are equally strong."],
        ["1", 0, "A constant (DC)", "It never changes, so it has only the frequency 0: one impulse $\\delta(f)$."],
        ["cos", 0, "A cosine at $f_0$", "Two impulses with the area ½, at $f_0$ and $-f_0$. These are the two-sided lines of Chapter 2."],
      ], { rowh: 162, gap: 14 }), [
        pair(168, { x: [-2, 2], y: [0, 1.4], yaxis: "zero", stems: [{ x: [0], y: [1], cls: "0", arrow: true }] }, { x: [-2, 2], y: [0, 1.4], yaxis: "zero", curves: [{ f: () => 0.8, n: 2, cls: "s2", fill: "f2" }], labels: [[0.15, 0.86, "1", "bl", "c2"]] }),
        pair(168, { x: [-2, 2], y: [0, 1.4], yaxis: "zero", curves: [{ f: () => 0.8, n: 2, cls: "s0" }] }, { x: [-2, 2], y: [0, 1.4], yaxis: "zero", stems: [{ x: [0], y: [1], cls: "2", arrow: true }], labels: [[0.2, 0.9, "1", "l", "c2"]] }),
        pair(168, { x: [-2, 2], yaxis: "zero", curves: [{ f: (t) => cos(TAU * t), cls: "s0" }] }, { x: [-2, 2], y: [0, 1.4], yaxis: "zero", stems: [{ x: [-1, 1], y: [0.8, 0.8], cls: "2", arrow: true }], labels: [[1, 0.8, "½", "b", "c2"], [-1, 0.8, "½", "b", "c2"]] }),
      ]),

      example(P5, "Example: the spectrum of a delayed impulse", "An impulse with the area <b class='c2'>5</b> comes at <b class='c4'>1 ms</b>: $x(t) = \\cH{5}\\,\\delta(t - \\cS{0.001})$", "$X(f)$, and its phase at 125 Hz", [
        ["Put in", T("Put $x(t)$ into the Fourier transform:"), "X(f) = \\int_{-\\infty}^{\\infty} \\cH{5}\\,\\delta(t - \\cS{0.001})\\,e^{-j2\\pi ft}\\,dt"],
        ["Pick", T("An impulse picks one value (Chapter 2). So put $t = 0.001$ into $e^{-j2\\pi ft}$:"), "X(f) = \\cH{5}\\,e^{-j2\\pi f \\times \\cS{0.001}}"],
        ["Size", T("The arrow $e^{-j\\theta}$ has the length 1:"), "|X(f)| = \\cH{5} \\times 1 = \\cH{5} \\;\\text{ at every } f"],
        ["Phase", T("The angle is $-2\\pi f \\times 0.001$, and $2\\pi$ is 360°:"), "-360^\\circ \\times \\cT{125} \\times \\cS{0.001} = \\cS{-45^\\circ}"],
        ["ans", T("$5\\,e^{-j2\\pi f \\times 0.001}$: size 5, and −45° at 125 Hz")],
      ], [
        mini(114, { x: [-1, 4], y: [0, 1.3], xlabel: "$t$ (ms)", yaxis: "zero", pad: { l: 14, r: 90, t: 20, b: 34 }, xticks: [[1, "1"]], stems: [{ x: [1], y: [1], cls: "2", arrow: true }], labels: [[1.15, 0.95, "$5\\,\\delta(t - 0.001)$", "l", "c2"]] }),
        mini(102, { x: [-260, 260], y: [0, 1.3], xlabel: "$f$ (Hz)", yaxis: "zero", pad: { l: 14, r: 90, t: 20, b: 14 }, curves: [{ f: () => 0.75, n: 2, cls: "s2", fill: "f2" }], labels: [[8, 0.78, "size 5", "bl", "c2"]] }),
        mini(142, { x: [-260, 260], y: [-1.5, 1.5], xlabel: "$f$ (Hz)", yaxis: "zero", pad: { l: 14, r: 90, t: 20, b: 8 }, curves: [{ f: (f) => -0.7 * f / 125, cls: "s4", n: 2 }], dots: [[125, -0.7, "f4 s4"]], labels: [[10, 1.65, "phase", "tl", "c4"], [112, -0.72, "−45°", "tr", "c4"], [125, 0.06, "125", "b", "c1"]] }),
        T("For $\\delta(t)$, the area is 1 and $t = 0$. So its spectrum is $1 \\times e^{0} = 1$ at every $f$."),
      ], { gap: 10 }),

      concept(P5, "One tone on a carrier", [
        T("Multiply a tone at $f_m$ by a much faster cosine at $f_c$, the <b>carrier</b>. What comes out?"),
        FL([
          ["Rule", T("From Chapter 2, the product of two cosines:"), "\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"],
          ["Angles", T("The carrier has $a = 2\\pi f_ct$, and the tone has $b = 2\\pi f_mt$:"), "a - b = 2\\pi\\cT{(f_c - f_m)}t, \\qquad a + b = 2\\pi\\cT{(f_c + f_m)}t"],
          ["Put in", "\\tfrac{1}{2}\\cos\\big(2\\pi\\cT{(f_c - f_m)}t\\big) + \\tfrac{1}{2}\\cos\\big(2\\pi\\cT{(f_c + f_m)}t\\big)"],
          ["Numbers", T("A tone of 1 kHz on a carrier of 10 kHz:"), "\\cT{10 - 1 = 9\\ \\text{kHz}}, \\qquad \\cT{10 + 1 = 11\\ \\text{kHz}}"],
        ], { labelw: 106, gap: 14, frag: false }),
        KEY("\\cT{f_m} \\;\\to\\; \\cT{f_c - f_m} \\;\\text{ and }\\; \\cT{f_c + f_m}\\text{, each with } \\cH{\\tfrac{1}{2}}", { tone: "ans" }),
      ], [
        W("mixer", { w: FW, h: 112, in: "tone", lo: "$\\cos(2\\pi f_c t)$", out: "$x(t)$" }),
        lineFig([[1, 1, "1"]], { h: 176, x: [0, 13.5], unit: "kHz", name: "The tone, and the place of the carrier", t: 62, ticks: [1, 10] }),
        lineFig([[9, 0.5, "½"], [11, 0.5, "½"]], { h: 176, max: 1, x: [0, 13.5], unit: "kHz", name: "The product", t: 56, ticks: [9, 11] }),
      ]),

      concept(P5, "The whole message moves", [
        T("A message is a sum of tones. Each tone moves to both sides of $f_c$, so the whole spectrum moves:"),
        KEY("m(t)\\cos(2\\pi\\cT{f_c}t) \\leftrightarrow \\tfrac{1}{2}M(f - \\cT{f_c}) + \\tfrac{1}{2}M(f + \\cT{f_c})"),
        DEF([
          ["$+f_c$", 1, "One copy around $+f_c$", "This is $\\tfrac{1}{2}M(f - f_c)$. A minus sign moves the graph to the right, as in $x(t - t_0)$."],
          ["$-f_c$", 1, "One copy around $-f_c$", "This is $\\tfrac{1}{2}M(f + f_c)$. A plus sign moves the graph to the left."],
          ["½", 2, "Each copy has half of the height", "Each tone becomes two tones of half the size."],
        ], { gap: 12 }),
      ], [
        mini(210, { x: [-6.4, 6.4], y: [0, 1.3], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 18, b: 38 }, xticks: [[0, "0"]], curves: [{ f: tri, cls: "s2", fill: "f2", n: 1200 }], labels: [[0.8, 1, "$M(f)$", "l", "c2"]] }),
        mini(216, { x: [-6.4, 6.4], y: [0, 1.3], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 18, b: 44 }, xticks: [[-4.5, "$-f_c$"], [0, "0"], [4.5, "$f_c$"]], curves: [{ f: (f) => 0.5 * tri(f - 4.5) + 0.5 * tri(f + 4.5), cls: "s2", fill: "f2", n: 1200 }], labels: [[0.3, 1.2, "$X(f)$", "l", "c2"]] }),
        T("This is the <b>modulation theorem</b>. The multiplier is a <b>modulator</b>."),
      ]),

      concept(P5, "Sidebands and bandwidth", [
        DEF([
          ["$W$", 1, "Baseband signal: the message", "Around 0 Hz. Its highest frequency is $W = 4$ kHz."],
          ["$2W$", 1, "Bandpass signal: after the modulator", "From $f_c - W$ to $f_c + W$. For $f_c = 20$ kHz: 16 to 24 kHz.<br>$(f_c + W) - (f_c - W) = 2W$, here $24 - 16 = 8$ kHz"],
          ["USB", 2, "Upper sideband", "It is the part above $f_c$: 20 to 24 kHz."],
          ["LSB", 4, "Lower sideband", "It is the part below $f_c$, the mirror image: 16 to 20 kHz."],
        ], { gap: 7 }),
        T("A carrier of the amplitude $A$ has two lines of $A/2$. So both copies have $A/2$ times the height of $M(f)$. For $A = 10$, the height 2 becomes $5 \\times 2 = 10$:"),
        KEY("A\\,m(t)\\cos(2\\pi\\cT{f_c}t) \\leftrightarrow \\tfrac{\\cH{A}}{2}M(f - \\cT{f_c}) + \\tfrac{\\cH{A}}{2}M(f + \\cT{f_c})"),
      ], [
        // both sides on a broken axis: 20 kHz is drawn at 7.4, so M(f) and its two copies have the same scale
        plot({ h: 160, x: [-12.2, 12.2], y: [0, 1.3], xticks: [[-4, "−4"], [4, "4"]], yticks: [], grid: false, yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "$M(f)$", pad: { l: 14, r: 100, t: 24, b: 38 }, curves: [{ f: (f) => tri(f / 4), x: [-4, 4], cls: "s2", fill: "f2" }], labels: [[-0.5, 1.02, "2", "br", "c2"]] }),
        (() => {
          const c = 7.4, side = (s) => [[c - 4, c, "4"], [c, c + 4, "2"]].map(([a, b, k]) => ({ f: (f) => 1.5 * tri((abs(f) - c) / 4), x: s > 0 ? [a, b] : [-b, -a], cls: "s" + k, fill: "f" + k }));
          return plot({ h: 226, x: [-12.2, 12.2], y: [-0.26, 1.95], xaxis: "zero", xbreaks: [-1.7, 1.7], xticks: [[-c - 4, "−24"], [-c, "−20"], [4 - c, "−16"], [0, "0"], [c - 4, "16"], [c, "20"], [c + 4, "24"]], yticks: [], grid: false, yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "$X(f)$", pad: { l: 14, r: 100, t: 24, b: 38 },
            curves: side(-1).concat(side(1), comb([[-c, 1.5], [c, 1.5]], "sd")), spans: [[c - 4, c + 4, -0.17, 1, ""]],
            labels: [[-c, 1.52, "10", "b", "c2"], [c, 1.52, "10", "b", "c2"], [-c - 1.4, 1.2, "USB", "r", "c2"], [c + 1.4, 1.2, "USB", "l", "c2"], [1.4 - c, 1.2, "LSB", "l", "c4"], [c - 1.4, 1.2, "LSB", "r", "c4"]] });
        })(),
        T("The marks // leave out a part of the axis. The positive side alone keeps these heights. Only a one-sided spectrum (Chapter 2) doubles them."),
      ]),

      example(P5, "Example: the lines after a modulator", "$m(t) = 4\\cos(20\\pi t) + 2\\cos(50\\pi t)$, carrier $3\\cos(200\\pi t)$", "the lines of $X(f)$", [
        ["Variables", T("Message: $20\\pi/2\\pi = 10$, $50\\pi/2\\pi = 25$ Hz<br>Carrier: $f_c = 200\\pi/2\\pi = 100$ Hz, $A = 3$")],
        ["Halve", T("$M(f)$ has half of each amplitude: $4/2 = 2$ at ±10 Hz, and $2/2 = 1$ at ±25 Hz")],
        ["Equation", "\\cT{f = \\pm f_c \\pm f_m}", "\\cH{\\text{height of } X = \\tfrac{A}{2} \\times \\text{height of } M}"],
        ["Substitute", "\\cH{A/2 = 3/2 = 1.5}: \\;\\; \\cT{100 \\pm 10}: \\cH{1.5 \\times 2}", "\\cH{A/2 = 3/2 = 1.5}: \\;\\; \\cT{100 \\pm 25}: \\cH{1.5 \\times 1}"],
        ["Calculate", "\\cH{3}\\ \\text{at}\\ \\cT{90, 110\\ \\text{Hz}}, \\qquad \\cH{1.5}\\ \\text{at}\\ \\cT{75, 125\\ \\text{Hz}}"],
        ["ans", T("Four lines, and the same at negative $f$. The bandwidth is 125 − 75 = 50 Hz.")],
      ], [
        lineFig([[-25, 1], [-10, 2], [10, 2], [25, 1]], { h: 206, x: [-33, 33], name: "$M(f)$" }),
        lineFig([[75, 1.5], [90, 3], [110, 3], [125, 1.5]], { h: 216, x: [66, 134], name: "$X(f)$, positive side" }),
      ], { show: [[1, 5]] , gap: 8 }),

      example(P5, "Example: find the carrier from the spectrum", "$M(f)$ has lines of <b class='c2'>4</b> at <b class='c1'>±5 kHz</b>. $X(f)$ has lines of <b class='c2'>6</b> at <b class='c1'>±45</b> and <b class='c1'>±55 kHz</b>.", "the carrier $A\\cos(2\\pi f_c t)$", [
        ["Variables", T("$f_m = 5$ kHz. The carrier is in the middle between the lines at 45 and 55 kHz.")],
        ["Equation", "\\cT{f_c + f_m = 55}, \\;\\; \\cT{f_c - f_m = 45}, \\;\\; \\cH{\\tfrac{A}{2} \\times 4 = 6}"],
        ["Substitute", "\\cT{f_c = \\dfrac{45 + 55}{2}}, \\qquad \\cH{A = \\dfrac{2 \\times 6}{4}}"],
        ["Calculate", "\\cT{f_c = 50}\\ \\text{kHz}, \\qquad \\cH{A = 3}"],
        ["ans", T("The carrier: $3\\cos(2\\pi \\cdot 50\\,000t)$")],
      ], [
        // both sides on a broken axis: 50 kHz is drawn at 20
        lineFig([[-5, 4], [5, 4]], { h: 164, x: [-30, 30], unit: "kHz", name: "$M(f)$", max: 5, t: 58, more: { yaxisLine: true, yaxis: "zero" } }),
        lineFig([[-25, 6], [-15, 6], [15, 6], [25, 6]], { h: 200, x: [-30, 30], unit: "kHz", name: "$X(f)$", t: 68, ticks: [[-25, "−55"], [-15, "−45"], [0, "0"], [15, "45"], [25, "55"]], more: { yaxisLine: true, yaxis: "zero", xbreaks: [-6, 6], vlines: [[-20, "s1 pl-dash"], [20, "s1 pl-dash"]] } }),
        T("The lines at −55 and −45 kHz are the second copy of $M(f)$, around −50 kHz."),
      ], { gap: 13 }),

      QUICK(P5, "an impulse and a modulator", [
        ["Find the spectrum of $6\\,\\delta(t - 0.01)$, and its size and phase at 10 Hz.", "X(f) = \\cH{6}\\,e^{-j2\\pi f \\times \\cS{0.01}}, \\qquad \\text{size } \\cH{6}", "\\text{phase} = -360^\\circ \\times \\cT{10} \\times \\cS{0.01} = \\cS{-36^\\circ}"],
        ["The carrier is $\\cos(60\\,000\\pi t)$, and the message has a tone of 2 kHz. Find the two new lines.", "2\\pi\\cT{f_c} = 60\\,000\\pi, \\qquad \\cT{f_c} = 30\\,000\\ \\text{Hz} = 30\\ \\text{kHz}", "30 - 2 = \\cT{28}\\ \\text{kHz}, \\qquad 30 + 2 = \\cT{32}\\ \\text{kHz}"],
        ["$M(f)$ has the height 3. In $X(f)$ the height is 12. Find the amplitude $A$ of the carrier.", "\\cH{\\dfrac{A}{2}} \\times 3 = 12", "\\cH{A} = \\dfrac{2 \\times 12}{3} = \\cH{8}"],
        ["A message goes up to 5 kHz. The carrier has 30 kHz. Find the band and the bandwidth.", "\\cT{f_c - W} = 30 - 5 = \\cT{25}\\ \\text{kHz}", "\\cT{f_c + W} = 30 + 5 = \\cT{35}\\ \\text{kHz}", "\\cT{B} = 35 - 25 = \\cT{10}\\ \\text{kHz}"],
      ]),

      concept(P5, "A filter multiplies the spectrum", [
        KEY("Y(f) = \\cR{H(f)}\\,X(f)"),
        DEF([
          ["$H(f)$", 3, "Frequency response of the filter", "It gives the gain and the phase shift for each $f$."],
          ["$|H|$", 2, "Amplitudes multiply", "A line of 10 and a gain of 0.2 give a line of 2."],
          ["$\\angle H$", 4, "Phases add", "The filter shifts the phase of each line by $\\angle H(f)$."],
        ], { gap: 14 }),
        T("The filter changes each line separately, so $Y(f)$ is a product. An <b>ideal low-pass filter</b> has the gain 1 below its <b>cutoff</b> $f_{\\text{cut}}$, and 0 above it."),
      ], (() => {
        const X = [[0.6, 1], [1.5, 0.75], [2.4, 0.5], [3.3, 0.35]], ax = { x: [0, 4], y: [0, 1.3], xlabel: "$f$" };
        const st = (ls) => [{ x: ls.map((l) => l[0]), y: ls.map((l) => l[1]), cls: "2", arrow: true }];
        return [
          mini(164, Object.assign({ stems: st(X), labels: [[0.1, 1.36, "$X(f)$", "tl"]] }, ax)),
          mini(164, Object.assign({ curves: [{ f: (f) => (f < 1.95 ? 1 : 0), cls: "s3", fill: "f3", n: 2400 }], labels: [[2.15, 0.95, "$H(f)$", "l", "c3"]], pad: { l: 10, r: 40, t: 18, b: 38 }, xticks: [[1.95, "$f_{\\text{cut}}$"]] }, ax)),
          mini(164, Object.assign({ stems: st(X.slice(0, 2)), labels: [[0.1, 1.36, "$Y(f)$", "tl"]] }, ax)),
        ];
      })()),

      inClass(4, 1, 3, practice(P5, "Practice: a short spike from a switch", "A switch makes a spike of 800 V that lasts only 5 µs, at $t = 3$ ms. A technician says: \"It is much shorter than one period of 50 Hz, so it has nothing at 50 Hz.\" Write the spike as an impulse. Find the size and the phase of its spectrum at 50 Hz and at 100 Hz. Is the technician right?", [
        ["Area", T("Height times width: $800 \\times 5 \\times 10^{-6} = \\cH{0.004}$ V s")],
        ["Impulse", "x(t) = \\cH{0.004}\\,\\delta(t - \\cS{0.003})"],
        ["Spectrum", "X(f) = \\cH{0.004}\\,e^{-j2\\pi f \\times \\cS{0.003}}"],
        ["Size", T("$0.004$ V/Hz, or 4 mV/Hz, at every frequency")],
        ["50 Hz", "-360^\\circ \\times \\cT{50} \\times \\cS{0.003} = \\cS{-54^\\circ}"],
        ["100 Hz", "-360^\\circ \\times \\cT{100} \\times \\cS{0.003} = \\cS{-108^\\circ}"],
        ["ans", T("No: 4 mV/Hz at 50 Hz and at 100 Hz")],
      ], (() => {
        const ax = (o) => mini(180, Object.assign({ x: [0, 220], y: [0, 1.7], xlabel: "$f$ (Hz)", pad: { l: 24, r: 88, t: 30, b: 42 }, xticks: [[50, "50"], [100, "100"]], labels: [[8, 1.95, "size of $X(f)$", "tl", "c2"]] }, o));
        return [
          mini(196, { x: [0, 22], y: [0, 1.5], xlabel: "$t$ (ms)", pad: { l: 24, r: 88, t: 30, b: 42 }, xticks: [[0, "0"], [3, "3"], [20, "20"]], curves: comb([[3, 1.15]], "s0"), labels: [[3.5, 1.1, "800 V for 5 µs", "l"]] }),
          DRAW(ax({}), ax({ curves: [{ f: () => 0.9, n: 2, cls: "s2", fill: "f2" }], labels: [[8, 1.95, "size of $X(f)$", "tl", "c2"], [214, 0.95, "4 mV/Hz", "br", "c2"]] }), { step: 4 }),
        ];
      })(), { gap: 8 })),

      inClass(4, 2, 3, practice(P5, "Practice: find the carrier of an unknown transmitter", "An engineer knows the message $m(t)$ of a small transmitter. The figures show the two-sided spectra of the message, $M(f)$, and of the transmitted signal, $X(f)$. Find the frequency and the amplitude of the carrier, and the bandwidth of the transmitted signal.", [
        ["Carrier", T("The lines at 19 and 21 kHz come from ±1 kHz. The carrier is in the middle:"), "\\cT{f_c} = (19 + 21)/2 = \\cT{20}\\ \\text{kHz}"],
        ["Amplitude", T("The lines of 2 are now 5. The factor is $A/2$:"), "\\cH{\\tfrac{A}{2} \\times 2 = 5}, \\;\\; \\text{so } \\cH{A = 5}"],
        ["Bandwidth", T("Count only the positive side:"), "\\cT{B} = 23 - 17 = \\cT{6}\\ \\text{kHz}, \\quad 2W = 2 \\times 3 = 6"],
        ["ans", T("$f_c = 20$ kHz, $A = 5$, $B = 6$ kHz")],
      ], [
        // both sides on a broken axis: 20 kHz is drawn at 4.8
        lineFig([[-3, 1], [-1, 2], [1, 2], [3, 1]], { h: 176, x: [-8.65, 8.65], unit: "", name: "$M(f)$, with $f$ in kHz", t: 66, more: { yaxisLine: true, yaxis: "zero", pad: { l: 14, r: 40, t: 66, b: 40 } } }),
        lineFig([[-7.8, 2.5], [-5.8, 5], [-3.8, 5], [-1.8, 2.5], [1.8, 2.5], [3.8, 5], [5.8, 5], [7.8, 2.5]], { h: 190, x: [-8.65, 8.65], unit: "", name: "$X(f)$, with $f$ in kHz", t: 66, ticks: [[-7.8, "−23"], [-5.8, "−21"], [-3.8, "−19"], [-1.8, "−17"], [0, "0"], [1.8, "17"], [3.8, "19"], [5.8, "21"], [7.8, "23"]], more: { yaxisLine: true, yaxis: "zero", xbreaks: [-0.9, 0.9], pad: { l: 14, r: 40, t: 66, b: 40 } } }),
      ], { gap: 14 })),

      inClass(4, 3, 3, practice(P5, "Practice: two sensors on one cable", "Two sensors share a cable that passes up to 16 kHz. Both signals have frequencies up to 4 kHz. Sensor 1 uses the cable directly. Sensor 2 first multiplies its signal by a carrier of 6, 10 or 20 kHz. Which carrier is right? Which filter gives the signal of sensor 1 at the other end?", [
        ["Band", T("It needs $f_c - 4$ to $f_c + 4$ kHz.")],
        ["6 kHz", T("2 to 10 kHz: it overlaps sensor 1.")],
        ["10 kHz", T("6 to 14 kHz: it fits below 16 kHz.")],
        ["20 kHz", T("16 to 24 kHz: the cable stops it.")],
        ["ans", T("10 kHz. A low-pass filter with a cutoff between 4 and 6 kHz")],
      ], (() => {
        const ax = (o) => plot(Object.assign({ h: 270, x: [0, 26], y: [0, 1.6], xticks: [[4, "4"], [16, "16"], [24, "24"]], yticks: [], grid: false, xlabel: "$f$ (kHz)", ylabel: "sensor 1", pad: { l: 14, r: 106, t: 34, b: 42 }, vlines: [[16, "s1 pl-dash"]], labels: [[16.4, 1.2, "limit of the cable", "l", "c1"]] }, o));
        const s1 = { f: (f) => (f < 4 ? 1 - f / 4 : 0), x: [0, 4], cls: "s0", fill: "f0", n: 600 };
        return DRAW(ax({ curves: [s1] }), ax({ xticks: [[4, "4"], [6, "6"], [14, "14"], [16, ""], [24, "24"]], curves: [s1, { f: (f) => 0.5 * tri((f - 10) / 4), x: [6, 14], cls: "s2", fill: "f2", n: 900 }, { f: (f) => (f < 5 ? 1.15 : 0), x: [0, 5.05], cls: "s3 pl-dash", n: 1200 }], labels: [[16.4, 1.2, "limit: 16 kHz", "l", "c1"], [10, 0.55, "sensor 2", "b", "c2"], [5.8, 1.05, "filter", "l", "c3"]] }), { step: 5 });
      })(), { gap: 12 })),

      /* ---------------- 6. Instruments ---------------- */
      divider(P6, { y: [-1.3, 1.3], stems: [Object.assign({ cls: "1" }, samples(14, (t) => 0.8 * sin(PI * t / 1.3) + 0.3 * sin(2.9 * t), 0.3))], curves: [{ f: (t) => 0.8 * sin(PI * t / 1.3) + 0.3 * sin(2.9 * t), cls: "sd pl-dash pl-thin" }] }),

      concept(P6, "The FFT in an instrument", [
        T("An instrument stores $N$ <b>samples</b>: values at regular times. They fill a <b>window</b> of the length $T_w$. The <b>FFT</b> (fast Fourier transform) treats the window as one period, so its lines are $1/T_w$ apart."),
        KEY("\\cT{T_w} = \\dfrac{N}{f_s}, \\qquad \\cT{\\Delta f} = \\dfrac{1}{\\cT{T_w}} = \\dfrac{f_s}{N}"),
        DEF([
          ["$f_s$", 1, "Sampling rate", "The number of samples per second"],
          ["$\\Delta f$", 1, "Frequency resolution", "The gap between two lines of the FFT"],
          ["$T_w$", 1, "A longer window", "The lines are closer, but the display is slower."],
        ], { gap: 10 }),
        T("Example: $N = 1000$ samples, $f_s = 5000$ per second. Then $T_w = 1000/5000 = 0.2$ s, and $\\Delta f = 1/0.2 = 5$ Hz."),
      ], [
        plot({ h: 216, x: [0, 4.4], y: [-1.3, 1.8], xticks: [[0, "0"], [4, "$T_w$"]], yticks: [], grid: false, xlabel: "$t$", pad: { l: 24, r: 60, t: 20, b: 42 }, curves: [{ f: (t) => sin(PI * t), x: [0, 4], cls: "sd pl-dash pl-thin" }], stems: [Object.assign({ cls: "1" }, samples(20, (t) => sin(PI * t), 0.2))], spans: [[0, 4, 1.45, 1, ""]], labels: [[2, 1.5, "$N$ samples", "b", "c1"]] }),
        plot({ h: 216, x: [0, 6.4], y: [0, 1.5], xticks: [[0, "0"], [1, "$\\Delta f$"], [2, "$2\\Delta f$"], [4, "$4\\Delta f$"]], yticks: [], grid: false, xlabel: "$f$", pad: { l: 24, r: 60, t: 20, b: 42 }, stems: [{ x: [2, 4, 6], y: [1, 0.35, 0.2], cls: "2", arrow: true }], curves: comb([[1, 0.05], [3, 0.05], [5, 0.05]]), spans: [[2, 3, 0.62, 1, ""]], labels: [[3.12, 0.64, "$1/T_w$", "l", "c1"]] }),
        T("The frequency $f$ is on the line $k = f/\\Delta f$."),
      ]),

      example(P6, "Example: a power-quality analyser", "The window has <b class='c1'>10 cycles</b> of 50 Hz, with <b class='c1'>10 240</b> samples per second.", "$N$, $\\Delta f$, the line of 150 Hz", [
        ["Variables", T("$f_0 = 50$ Hz, $f_s = 10\\,240$ per second")],
        ["Equation", "\\cT{T_w} = 10 \\times 1/f_0, \\qquad N = f_s\\cT{T_w}", "\\cT{\\Delta f} = 1/\\cT{T_w}, \\qquad k = f/\\cT{\\Delta f}"],
        ["Substitute", "\\cT{T_w} = \\dfrac{10}{50} = \\cT{0.2}\\ \\text{s}, \\quad N = 10\\,240 \\times \\cT{0.2}"],
        ["Calculate", "N = 2048, \\;\\; \\cT{\\Delta f} = \\dfrac{1}{0.2} = \\cT{5}\\ \\text{Hz}, \\;\\; k = \\dfrac{150}{5}"],
        ["ans", T("2048 samples, lines 5 Hz apart, and 150 Hz is on line 30.")],
      ], [
        plot({ h: 200, x: [0, 220], y: [-1.3, 1.7], xticks: [0, 100, 200], yticks: [], xlabel: "$t$ (ms)", ylabel: "10 cycles", pad: { l: 24, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => 0.85 * sin(0.1 * PI * t) + 0.25 * sin(0.3 * PI * t), x: [0, 200], cls: "s0", n: 1600 }] }),
        lineFig([[10, 1, ""], [30, 0.3, ""], [50, 0.16, ""]], { h: 200, x: [0, 62], unit: "", name: "Line number $k$", ticks: [0, 10, 30, 50], t: 48 }),
      ], { show: [[1, 5]] }),

      example(P6, "Example: two frequencies close together", "A generator starts to oscillate at <b class='c1'>50.5 Hz</b> while the grid stays at <b class='c1'>50 Hz</b>. An analyser must show both on different lines.", "the length of the window", [
        ["Variables", T("The lines may be only $50.5 - 50 = 0.5$ Hz apart: $\\Delta f = 0.5$ Hz.")],
        ["Equation", "\\cT{\\Delta f} = \\dfrac{1}{\\cT{T_w}} \\;\\to\\; \\cT{T_w} = \\dfrac{1}{\\cT{\\Delta f}}"],
        ["Calculate", "\\cT{T_w} = \\dfrac{1}{0.5} = \\cT{2}\\ \\text{s}"],
        ["Cycles", T("In 2 s, the grid makes $50 \\times 2 = 100$ cycles.")],
        ["ans", T("At least 2 s. So the display is slow: each new picture needs 2 s of samples.")],
      ], lineFig([[50, 1, ""], [50.5, 0.75, ""]], { h: 290, x: [49.2, 51.2], name: "What the display must show", t: 60 }), { gap: 16 }),

      QUICK(P6, "the lines of an FFT", [
        ["An FFT takes 4000 samples, at 8000 samples per second. Find the window.", "\\cT{T_w} = \\dfrac{N}{f_s} = \\dfrac{4000}{8000} = \\cT{0.5}\\ \\text{s}"],
        ["The window is 0.5 s long. Find the gap between two lines, and the line of 50 Hz.", "\\cT{\\Delta f} = \\dfrac{1}{\\cT{T_w}} = \\dfrac{1}{0.5} = \\cT{2}\\ \\text{Hz}", "k = \\dfrac{f}{\\cT{\\Delta f}} = \\dfrac{50}{2} = 25"],
        ["The lines are 2 Hz apart. Is 51 Hz on a line?", "k = \\dfrac{51}{2} = 25.5", T("No. It is between the lines 25 and 26.")],
        ["Two lines must be 0.5 Hz apart, and the memory holds 4000 samples. Find the window and $f_s$.", "\\cT{T_w} = \\dfrac{1}{0.5} = \\cT{2}\\ \\text{s}", "f_s = \\dfrac{N}{\\cT{T_w}} = \\dfrac{4000}{2} = 2000\\ \\text{samples per second}"],
      ]),

      { kind: "concept", part: P6, title: "Choose the instrument",
        blocks: [TB(["Instrument", "It shows", "Strengths", "Limits"], [
          ["Oscilloscope", "$x(t)$ against time", "Shape, peaks, timing, short events", "Small harmonics are hard to see."],
          ["Spectrum analyser", "$|X(f)|$ in dB", "Weak signals next to strong ones", "It shows no phase. It is made for radio, not for 50 Hz."],
          ["Power-quality analyser", "Each harmonic, in % of the fundamental", "Three phases, up to the harmonic 50, for days", "It stops at a few kHz."],
          ["FFT of an oscilloscope", "The spectrum of the stored samples", "A quick look with one instrument", "It misses weak signals."],
        ], { full: true, widths: [220, 250, 330, 320] }),
        T("Choose the oscilloscope for a waveform, the spectrum analyser for radio signals, and the power-quality analyser for harmonics in a power system.")] },

      example(P6, "Example: find the mistakes", "A student writes: (a) a periodic current has a continuous spectrum, (b) one lightning surge has a continuous spectrum, (c) a pulse of double height needs double bandwidth, and (d) an FFT with a longer window has lines farther apart. Which statements are wrong?", null, [
        ["", T("Wrong: a periodic signal has lines at $nf_0$ only.")],
        ["", T("Right: a surge happens once, so it has no lines.")],
        ["", T("Wrong: the first zero $1/\\tau$ depends on the width only.")],
        ["", T("Wrong: $\\Delta f = 1/T_w$, so the lines are closer together.")],
      ], [
        mini(82, { curves: [{ f: (t) => peaks(t / 1.6), cls: "s0", n: 1600 }] }),
        mini(82, { y: [0, 1.3], curves: [{ f: (t) => (t < 0.5 ? 0 : 1.5 * (exp(-(t - 0.5) / 0.9) - exp(-(t - 0.5) / 0.08))), cls: "s0", n: 1200 }] }),
        mini(82, { y: [0, 1.3], curves: [{ f: (t) => (t > 0.6 && t < 1.2 ? 0.55 : t > 2.4 && t < 3 ? 1.1 : 0), cls: "s0", n: 2400 }] }),
        mini(82, { curves: [{ f: (t) => cos(TAU * t), cls: "s0" }] }),
      ], { labelw: 0, letters: true, rowh: 82, gap: 8 }),

      /* ---------------- 7. Chapter review ---------------- */
      divider(P7, { x: [-3.5, 3.5], y: [0, 1.2], yaxis: "zero", curves: [{ f: (f) => tri(f / 0.9), cls: "sd pl-dash" }, { f: (f) => 0.6 * tri((f - 2.3) / 0.9) + 0.6 * tri((f + 2.3) / 0.9), cls: "s2", fill: "f2", n: 1200 }] }),

      { kind: "summary", part: P7, title: "Summary",
        cols: [[
          DEF([
            ["1", 1, "Spectrum", "Every signal is a sum of sinusoids. The spectrum is the list of them."],
            ["2", 2, "Fourier series", "A signal that repeats has lines at $nf_0$. Multiply, average, and multiply by 2 to find a line."],
            ["3", 2, "Fourier transform", "One pulse has a continuous spectrum. A short pulse has a wide spectrum."],
            ["4", 4, "Delay and speed", "A delay changes only the phase. A faster signal has a wider spectrum."],
          ], { gap: 8 }),
        ], [
          DEF([
            ["5", 1, "Bandwidth", "$B = f_H - f_L$, on the positive side. A pulse needs about $1/\\tau$: say which definition you use."],
            ["6", 1, "Carrier", "A carrier moves the spectrum to $\\pm f_c$. The bandwidth becomes $2W$."],
            ["7", 3, "Filter", "A filter multiplies each line of the spectrum by its gain."],
            ["8", 0, "Instruments", "The lines of an FFT are $1/T_w$ apart. A long window separates close lines."],
          ], { gap: 8 }),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (1)",
        cols: [[
          KEY("x(t) = \\cH{A_0} + \\textstyle\\sum \\cH{A_n}\\cos(2\\pi\\,\\cT{nf_0}\\,t + \\cS{\\phi_n})"),
          KEY("\\cH{A_n} = \\dfrac{2}{\\cT{T_0}}\\int_0^{\\cT{T_0}} x(t)\\sin(2\\pi\\cT{nf_0}t)\\,dt \\;\\; \\text{(sines)}"),
          KEY("\\text{square wave: } \\cH{A_n} = \\dfrac{4\\cH{A}}{n\\pi} \\;\\; (n \\text{ odd})"),
          KEY("\\cT{f_0} = 1/\\cT{T_0}, \\qquad \\cH{A_0} = \\text{average}"),
        ], [
          KEY("X(f) = \\int_{-\\infty}^{\\infty} x(t)\\,e^{-j2\\pi\\cT{f}t}\\,dt"),
          KEY("\\text{one pulse: } X(f) = \\cH{A}\\cT{\\tau}\\,\\sinc(f\\cT{\\tau})"),
          KEY("\\sinc(x) = \\dfrac{\\sin(\\pi x)}{\\pi x}"),
          KEY("\\cT{B} = \\cT{f_H} - \\cT{f_L}, \\qquad \\text{pulse: } \\cT{B \\approx 1/\\tau}"),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (2)",
        cols: [[
          KEY("\\text{delay: phase changes by } \\cS{-360^\\circ f t_0}"),
          KEY("\\text{impulse: } \\cH{k}\\,\\delta(t - \\cS{t_0}) \\leftrightarrow \\cH{k}\\,e^{-j2\\pi f\\cS{t_0}}"),
          KEY("a \\text{ times faster: } \\cT{f} \\;\\to\\; \\cT{af}"),
          KEY("m(t)\\cos(2\\pi\\cT{f_c}t) \\leftrightarrow \\tfrac{1}{2}M(f - \\cT{f_c}) + \\tfrac{1}{2}M(f + \\cT{f_c})"),
          KEY("\\text{filter: } Y(f) = \\cR{H(f)}\\,X(f)"),
          KEY("\\cT{T_w = \\tfrac{N}{f_s}}, \\qquad \\cT{\\Delta f = \\tfrac{1}{T_w}}"),
        ], [
          KEY("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"),
          KEY("\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"),
          KEY("e^{-j\\theta} = \\cos\\theta - j\\sin\\theta"),
          KEY("\\int\\sin(bt)\\,dt = -\\dfrac{\\cos(bt)}{b}"),
          KEY("\\int\\cos(bt)\\,dt = \\dfrac{\\sin(bt)}{b}"),
        ]] },

      { kind: "terms", part: P7, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["spectrum", "the frequencies in a signal, with the size of each one"],
          ["harmonic", "a sinusoid at $n$ times the fundamental frequency"],
          ["Fourier series, Fourier transform", "the spectrum of a signal that repeats, and of a signal that happens once"],
          ["sinc function", "$\\sin(\\pi x)/(\\pi x)$: the shape of the spectrum of a rectangular pulse"],
          ["impulse $\\delta(t)$", "a pulse with the width 0 and the area 1"],
          ["bandwidth $B$", "the highest minus the lowest frequency of a signal, for $f \\ge 0$"],
          ["first-null, occupied bandwidth", "up to the first zero ($1/\\tau$ for a pulse), and with 99% of the energy"],
          ["baseband and bandpass", "a spectrum around $f = 0$, and a spectrum around $\\pm f_c$"],
          ["sideband", "the part of a modulated spectrum above or below $f_c$"],
        ], { full: true, widths: [400, null] })] },

      { kind: "review", part: P7, title: "Review questions",
        blocks: [L([
          "Why does a Fourier series use sines, and not another shape?",
          "A sine and a square wave have the same period. Which one needs more bandwidth, and why?",
          "Why does a system with short pulses need a channel with a large bandwidth?",
          "A signal passes a long cable that only delays it. Which spectrum changes, and how?",
          "Which tool describes a clock signal, one lightning surge, and 4096 stored samples?",
          "Why does a modulated signal need two times the bandwidth of its message?",
        ], { ordered: true })],
        answer: [L([
          "One sine is easy to solve, for example with phasors. The results are then added.",
          "The square wave: it also has lines at $3f_0$, $5f_0$, $7f_0$ and so on.",
          "The first zero of the spectrum is at $1/\\tau$, so a small $\\tau$ gives a wide spectrum.",
          "Only the phase: it changes by $-360^\\circ f t_0$.",
          "The Fourier series, the Fourier transform, and the FFT.",
          "It has two sidebands, and each one is as wide as the message.",
        ], { ordered: true })] },

      homework(1, 1, [
          "An engineer measures three currents in a factory. Current A has one line at 50 Hz. Current B has lines at 50, 150, 250 and 350 Hz. Current C has lines at 50, 250, 350 and 550 Hz. Which one belongs to a heater, to the LED lamps, and to a motor drive? Give a reason for each.",
          "A controller gives a square wave from 0 V to 10 V at 200 Hz, but a valve needs a steady voltage. A technician can put a low-pass filter with the cutoff 20 Hz or 2 kHz behind the controller. Which one is right? Describe the output voltage in both cases.",
        ], [
          "A: the heater, because its current is a pure sine. B: the LED lamps, because a single-phase rectifier has the harmonics 3, 5 and 7. C: the motor drive, because a six-pulse rectifier has 5, 7 and 11, but not 3.",
          "The square wave has a DC value of $(0 + 10)/2 = 5$ V and harmonics at 200, 600, 1000 Hz and so on. 20 Hz is right: it stops all harmonics, and a steady 5 V is left. A cutoff of 2 kHz lets the harmonics from 200 to 1800 Hz pass, so the output is still almost a square wave.",
        ]),

      homework(2, 3, [
          "Two testers send one pulse of 5 V into a cable that passes only frequencies up to 100 kHz. The pulse of tester A lasts 10 µs, and the pulse of tester B lasts 2 µs. Which pulse has the wider spectrum, and how many times wider is it? Which pulse keeps its shape better? Give one way to help the other tester, with its disadvantage.",
          "The sound of a transformer has lines at 100 Hz and 200 Hz. One app plays a recording of it at half the speed. Another app plays it at the normal speed, but 3 s later. What does each app change in the spectrum, and what stays the same?",
        ], [
          "The first zero is at $1/\\tau$: $1/(10\\ \\text{µs}) = 100$ kHz for A, and $1/(2\\ \\text{µs}) = 500$ kHz for B. So B is 5 times wider. A keeps its shape better, because the cable passes its band up to the first zero. It stops most of the band of B. For B, a cable for 500 kHz helps, but it costs more.",
          "Half the speed: each frequency is multiplied by 0.5, so the lines are at 50 Hz and 100 Hz. The delay of 3 s: the frequencies and the amplitudes stay the same. Only the phases change.",
        ]),

      homework(3, 5, [
          "A radio station multiplies a voice with frequencies up to 3 kHz by a carrier at 1000 kHz. Draw the spectrum before and after the modulator (positive side), and mark the band of the transmitted signal. Can a second station use the carrier 1004 kHz at the same place?",
          "The sound of a fan has a line at 120 Hz. A crack in a blade adds a weak line at 116 Hz. An instrument stores 1000 samples, and it can take 10 000 or 2000 samples per second. Which setting shows the two lines separately? On which lines of the FFT are they? What is the disadvantage of this setting?",
        ], [
          "Before: from 0 to 3 kHz. After: one sideband on each side of 1000 kHz, from 997 to 1003 kHz, a band of 6 kHz. No: the second station needs 1001 to 1007 kHz, so the two bands overlap from 1001 to 1003 kHz.",
          "10 000 per second: $T_w = 1000/10\\,000 = 0.1$ s and $\\Delta f = 1/0.1 = 10$ Hz. This is more than $120 - 116 = 4$ Hz, so the two lines are not separate.<br>2000 per second: $T_w = 1000/2000 = 0.5$ s and $\\Delta f = 1/0.5 = 2$ Hz. This setting is right: $116/2 = 58$ and $120/2 = 60$, so they are on the lines 58 and 60. The disadvantage: each picture needs 0.5 s, not 0.1 s.",
        ]),

      /* ---------------- 8. Examples to review at home: only what the lecture part teaches ---------------- */
      divider(P8, { x: [0, 2], y: [-1.5, 1.5], curves: [{ f: square, cls: "sd pl-dash", n: 2400 }, { f: squareSum(9), cls: "s2", n: 1600 }] }),

      home(P2, false, example(P2, "Example: find the size of the second part", "$x(t) = 4\\cos\\theta + 6\\cos 3\\theta$", "the size of $\\cos 3\\theta$, by calculation", [
        ["Multiply", T("Multiply by the part that you want, $\\cos 3\\theta$:"), "x(t)\\cos 3\\theta = \\cH{4}\\cos\\theta\\cos 3\\theta + \\cH{6}\\cos^2 3\\theta"],
        ["Term 1", T("The areas above and below 0 are equal:"), zero("4\\cos\\theta\\cos 3\\theta")],
        ["Term 2", T("The average of a squared cosine is ½:"), "\\cH{6} \\times \\tfrac{1}{2} = \\cR{3}"],
        ["Times 2", T("The average is 3, only half of the size:"), "2 \\times \\cR{3} = \\cH{6}"],
        ["ans", T("The size is 6, as in the equation.")],
      ], [
        mini(206, { x: [0, 2], y: [-4.6, 7.4], curves: [{ f: (t) => 4 * cos(TAU * t) * cos(3 * TAU * t), cls: "s2", fill: "f2", n: 900 }, { f: () => 0, n: 2, cls: "s3" }], labels: [[0.08, 7.6, "$4\\cos\\theta\\cos 3\\theta$: <span class='c3'>average 0</span>", "tl"]] }),
        mini(206, { x: [0, 2], y: [-1, 9.6], curves: [{ f: (t) => 6 * cos(3 * TAU * t) ** 2, cls: "s2", fill: "f2", n: 900 }, { f: () => 3, n: 2, cls: "s3" }], labels: [[0.08, 9.8, "$6\\cos^2 3\\theta$: <span class='c3'>average 3</span>", "tl"]] }),
      ], { gap: 14, show: [[0, 2], [1, 3]] })),

      home(P2, true, example(P2, "Example: which square wave is it?", "A square wave has lines of 3 V at 0 Hz, 3.82 V at 1 kHz and 1.27 V at 3 kHz.", "its voltages", [
        ["Middle", T("The line at 0 Hz is the average: 3 V.")],
        ["Height", T("Solve the formula of harmonic 1 for $A$:"), "\\dfrac{4\\cH{A}}{\\pi} = 3.82 \\;\\to\\; \\cH{A} = \\dfrac{3.82 \\times 3.142}{4} = \\cH{3}\\ \\text{V}"],
        ["Voltages", T("3 V down and up from the average: $3 - 3 = 0$ V and $3 + 3 = 6$ V.")],
        ["Next line", T("Harmonic 5 is ⅕ of harmonic 1:"), "3.82/5 = \\cH{0.764}\\ \\text{V} \\;\\text{ at }\\; 5 \\times 1 = \\cT{5}\\ \\text{kHz}"],
        ["ans", T("0 V and 6 V. Next: 0.764 V at 5 kHz")],
      ], [
        lineFig([[0, 3, "3"], [1, 3.82, "3.82"], [3, 1.27, "1.27"]], { h: 204, x: [0, 5.6], unit: "kHz", name: "Amplitude (V)" }),
        plot({ h: 196, x: [0, 2.2], y: [0, 9], xticks: [0, 1, 2], yticks: [[3, "3"], [6, "6"]], xlabel: "$t$ (ms)", ylabel: "the wave (V)", pad: { l: 40, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => 3 + 3 * square(t), cls: "s0", n: 2400 }, { f: () => 3, n: 2, cls: "s3 pl-dash" }] }),
      ], { gap: 15, show: [[1, 5]] })),

      home(P2, true, example(P2, "Example: how much power passes a filter?", "A controller gives <b class='c2'>8 V</b> and <b class='c2'>0 V</b>, each for half of the time, at <b class='c1'>1 kHz</b>. A filter passes only frequencies below <b class='c1'>2 kHz</b>.", "the power before and behind, in 1 Ω", [
        ["Before", T("8 V for half of the time, 0 V for the other half:"), "P_1 = \\tfrac{1}{2} \\times \\cH{8}^2 + \\tfrac{1}{2} \\times 0^2 = \\cR{32}\\ \\text{W}"],
        ["DC", "\\cH{A_0} = (8 + 0)/2 = \\cH{4}\\ \\text{V}, \\quad \\text{so } \\cH{A} = 8 - 4 = \\cH{4}\\ \\text{V}"],
        ["$n = 1$", "\\cH{A_1} = \\dfrac{4\\cH{A}}{\\pi} = \\dfrac{4 \\times 4}{3.142} = \\cH{5.09}\\ \\text{V}\\ \\text{ at }\\ \\cT{1\\ \\text{kHz}}"],
        ["$n = 3$", T("3 kHz is above 2 kHz: the filter stops it.")],
        ["Behind", T("Add the power of each line (Chapter 2):"), "P_2 = \\cH{A_0}^2 + \\cH{A_1}^2/2 = 4^2 + 5.09^2/2", "P_2 = 16 + 12.95 = \\cR{28.95}\\ \\text{W}"],
        ["ans", T("$28.95/32 = 0.905$: 90.5% passes.")],
      ], [
        lineFig([[0, 4, "4"], [1, 5.09, "5.09"], [3, 1.7, "1.70"]], { h: 214, x: [0, 4], unit: "kHz", name: "Amplitude (V)", more: { vlines: [[2, "s3 pl-dash"]] } }),
        T("The filter (green) passes the DC value and harmonic 1. They carry most of the power."),
      ], { gap: 8 })),

      home(P3, false, example(P3, "Example: numbers in Euler's formula", "The angle is $\\theta = 60^\\circ$.", "$e^{j\\theta}$, $e^{-j\\theta}$, and half of their sum", [
        ["$+60^\\circ$", "e^{j60^\\circ} = \\cos 60^\\circ + j\\sin 60^\\circ = 0.5 + j0.866"],
        ["$-60^\\circ$", "e^{-j60^\\circ} = \\cos 60^\\circ - j\\sin 60^\\circ = 0.5 - j0.866"],
        ["Add", T("The parts with $j$ cancel:"), "0.5 + 0.5 +" + zero("j0.866 - j0.866", "= 0") + " = 1"],
        ["Half", T("Half of the sum is the cosine of 60°:"), "\\tfrac{1}{2} \\times 1 = 0.5 = \\cos 60^\\circ"],
        ["ans", T("$\\cos\\theta = ½e^{j\\theta} + ½e^{-j\\theta}$, for every angle")],
      ], W("fnplot", { w: FW, h: 346, x: [-1.4, 1.64], y: [-1.18, 1.18], xticks: [], yticks: [], grid: false, xaxis: "zero", yaxis: "zero", xlabel: "Re", xlabelAnchor: "tr", xlabelDy: 8, ylabel: "Im", pad: { l: 20, r: 20, t: 20, b: 20 },
        curves: [1, -1].map((s) => ({ f: (x) => s * Math.sqrt(Math.max(0, 1 - x * x)), x: [-1, 1], n: 900, cls: "sd pl-thin" })).concat([{ f: (x) => 1000 * (x - 0.5), x: [0.499134, 0.500866], n: 2, cls: "sd pl-thin pl-dash" }]),
        arrows: [[0, 0, 0.5, 0.866, 4], [0, 0, 0.5, -0.866, 1]], labels: [[0.56, 0.9, "$e^{j60^\\circ}$", "bl", "c4"], [0.56, -0.9, "$e^{-j60^\\circ}$", "tl", "c1"], [0.54, 0.05, "0.5", "bl"]] }), { gap: 16 })),

      home(P3, true, example(P3, "Example: a pulse that does not disturb 400 Hz", "A sensor on a cable works at <b class='c1'>400 Hz</b>. A test pulse of <b class='c2'>6 V</b> on this cable must have nothing at 400 Hz.", "the two shortest widths", [
        ["Idea", T("The spectrum must be 0 at 400 Hz. Its zeros are at $1/\\tau$, $2/\\tau$, $3/\\tau$ and so on.")],
        ["Zero 1", "\\dfrac{1}{\\cT{\\tau}} = 400 \\;\\to\\; \\cT{\\tau} = \\dfrac{1}{400} = \\cT{2.5}\\ \\text{ms}"],
        ["Zero 2", "\\dfrac{2}{\\cT{\\tau}} = 400 \\;\\to\\; \\cT{\\tau} = \\dfrac{2}{400} = \\cT{5}\\ \\text{ms}"],
        ["Compare", T("At $f = 0$, the height is $A\\tau$:"), "\\cH{6} \\times \\cT{0.0025} = 0.015, \\quad \\cH{6} \\times \\cT{0.005} = 0.030\\ \\text{V/Hz}", T("The longer pulse is two times as strong, but its band is only half as wide.")],
        ["ans", T("2.5 ms or 5 ms")],
      ], [[2.5, "$\\tau = 2.5$ ms: the first zero"], [5, "$\\tau = 5$ ms: the second zero"]].map(([tau, name]) =>
        plot({ h: 196, x: [0, 900], y: [-8, 44], xticks: [[400, "400"], [800, "800"]], yticks: [], grid: false, xlabel: "$f$ (Hz)", ylabel: name, pad: { l: 14, r: 88, t: 24, b: 42 }, curves: [{ f: (f) => 6 * tau * sinc(f * tau / 1000), cls: "s2", fill: "f2", n: 900 }], dots: [[400, 0, "fb s1"]] })), { gap: 13, show: [[0, 2], [1, 3]] })),

      home(P3, false, example(P3, "Example: a vibration that nobody can hear", "The vibration of a pump has lines at <b class='c1'>20 Hz</b> and <b class='c1'>45 Hz</b>, too low to hear well. An engineer plays a recording of 5 minutes <b class='c1'>10 times faster</b>.", "the new lines and the new length", [
        ["Variables", T("$a = 10$, and $5 \\times 60 = 300$ s")],
        ["Lines", T("Each frequency becomes $a$ times higher:"), "10 \\times 20 = \\cT{200}\\ \\text{Hz}, \\qquad 10 \\times 45 = \\cT{450}\\ \\text{Hz}"],
        ["Length", T("The recording becomes $a$ times shorter:"), "300/10 = \\cT{30}\\ \\text{s}"],
        ["ans", T("200 Hz and 450 Hz, easy to hear, in 30 s")],
      ], [
        lineFig([[20, 1, ""], [45, 0.6, ""]], { h: 176, x: [0, 520], name: "The vibration", t: 48, ticks: [[32, "20, 45"]] }),
        lineFig([[200, 1, ""], [450, 0.6, ""]], { h: 176, x: [0, 520], name: "10 times faster", t: 48 }),
      ], { gap: 14, show: [[1, 2]] })),

      home(P3, true, example(P3, "Example: is it only a delay?", "A cable changes the phase of a tone at 200 Hz by <b class='c4'>−72°</b> and of a tone at 500 Hz by <b class='c4'>−180°</b>. A student says: \"The cable changes each tone in its own way.\" Is the student right?", "the delay of each tone", [
        ["Equation", "\\text{phase change} = -360^\\circ \\times \\cT{f}\\,\\cS{t_0}", "\\text{number of turns: } \\; \\cT{f}\\cS{t_0} = \\text{phase}/360^\\circ"],
        ["200 Hz", "72/360 = 0.2 \\;\\to\\; \\cS{t_0} = 0.2/200 = \\cS{1}\\ \\text{ms}"],
        ["500 Hz", "180/360 = 0.5 \\;\\to\\; \\cS{t_0} = 0.5/500 = \\cS{1}\\ \\text{ms}"],
        ["Compare", T("The delay is the same. Only the frequencies are different, so the angles are different.")],
        ["ans", T("No: all tones have a delay of 1 ms.")],
      ], plot({ h: 300, x: [0, 640], y: [-230, 60], xticks: [[200, "200"], [500, "500"]], yticks: [[-180, "−180°"], [-72, "−72°"]], xlabel: "$f$ (Hz)", ylabel: "phase change", pad: { l: 74, r: 88, t: 30, b: 42 }, curves: [{ f: (f) => -0.36 * f, cls: "s4", n: 2 }], dots: [[200, -72, "f4 s4"], [500, -180, "f4 s4"]] }), { gap: 16 })),

      home(P4, true, example(P4, "Example: find the pulses with two instruments", "A sensor sends <b class='c1'>500 pulses per second</b>. A DC voltmeter shows <b class='c2'>2 V</b>. A spectrum analyser shows the first zero at <b class='c1'>2 kHz</b>.", "width and height", [
        ["Width", T("The first zero is at $1/\\tau$:"), "\\cT{\\tau} = 1/2000 = \\cT{0.5}\\ \\text{ms}"],
        ["Period", "\\cT{T_0} = 1/500 = \\cT{2}\\ \\text{ms}"],
        ["Height", T("The average is $A\\tau/T_0$, so"), "\\cH{A} = \\dfrac{2 \\times \\cT{T_0}}{\\cT{\\tau}} = \\dfrac{2 \\times 2}{0.5} = \\cH{8}\\ \\text{V}"],
        ["Lines", T("500, 1000 and 1500 Hz. The line at 2 kHz is on the zero, so it is missing.")],
        ["ans", T("0.5 ms and 8 V")],
      ], [
        plot({ h: 186, x: [0, 4.9], y: [0, 11.5], xticks: [0, 2, 4], yticks: [[2, "2"], [8, "8"]], xlabel: "$t$ (ms)", ylabel: "the pulses (V)", pad: { l: 40, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => (t % 2 < 0.5 ? 8 : 0), cls: "s0", n: 2400 }, { f: () => 2, n: 2, cls: "s3 pl-dash" }] }),
        plot({ h: 186, x: [0, 4.4], y: [-0.28, 1.5], xticks: [[2, "2"], [4, "4"]], yticks: [], grid: false, xlabel: "$f$ (kHz)", ylabel: "the lines", pad: { l: 40, r: 102, t: 24, b: 42 }, curves: [{ f: (f) => sinc(f / 2), cls: "sd pl-dash pl-thin", n: 900 }].concat(comb(range(0, 4, 0.5).map((f) => [f, sinc(f / 2)])).map((c) => Object.assign(c, { cls: "s2" }))), dots: [[2, 0, "fb s1"]] }),
      ], { gap: 15, show: [[0, 3]] })),

      home(P5, false, example(P5, "Example: from the impulses back to the signal", "$X(f)$ has impulses of <b class='c2'>3</b> at 0, <b class='c2'>2.5</b> at <b class='c1'>±60 Hz</b> and <b class='c2'>1</b> at <b class='c1'>±180 Hz</b>. All phases are 0.", "$x(t)$, and its largest value", [
        ["At 0", T("One impulse at 0 is a constant: 3.")],
        ["±60 Hz", T("Two impulses of $A/2$ are one cosine:"), "\\cH{A} = 2 \\times 2.5 = \\cH{5}, \\qquad 2\\pi \\times \\cT{60} = \\cT{120\\pi}"],
        ["±180 Hz", "\\cH{A} = 2 \\times 1 = \\cH{2}, \\qquad 2\\pi \\times \\cT{180} = \\cT{360\\pi}"],
        ["Largest", T("At $t = 0$, both cosines are 1:"), "x(0) = 3 + 5 + 2 = 10"],
        ["ans", T("$3 + 5\\cos(120\\pi t) + 2\\cos(360\\pi t)$. Largest: 10")],
      ], [
        lineFig([[-180, 1], [-60, 2.5], [0, 3], [60, 2.5], [180, 1]], { h: 198, x: [-215, 215], name: "Area of each impulse" }),
        plot({ h: 198, x: [0, 36], y: [-6, 14], xticks: [0, 10, 20, 30], yticks: [[10, "10"]], xlabel: "$t$ (ms)", ylabel: "$x(t)$", pad: { l: 44, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => 3 + 5 * cos(0.12 * PI * t) + 2 * cos(0.36 * PI * t), cls: "s0", n: 900 }] }),
      ], { gap: 7, show: [[1, 5]] })),

      home(P5, true, example(P5, "Example: two modulators one after the other", "$m(t) = 4\\cos(2\\pi f_mt)$ with $f_m = 1$ kHz is multiplied by $2\\cos(2\\pi f_1t)$, and then by $\\cos(2\\pi f_2t)$. $f_1 = 10$ kHz, $f_2 = 100$ kHz.", "all lines at positive $f$", [
        ["Message", T("The cosine of 4 has two lines of $4/2 = 2$, at ±1 kHz.")],
        ["First", T("Carrier 10 kHz with $A = 2$. The height is multiplied by $A/2 = 1$:"), "\\cT{10 \\pm 1}: \\;\\; \\cH{2}\\ \\text{at}\\ \\cT{\\pm 9}\\ \\text{and}\\ \\cT{\\pm 11\\ \\text{kHz}}"],
        ["Second", T("Carrier 100 kHz with $A = 1$. The height is multiplied by $A/2 = ½$:"), "\\cT{100 \\pm 9}, \\;\\; \\cT{100 \\pm 11}: \\;\\; \\cH{2 \\times \\tfrac{1}{2} = 1}"],
        ["ans", T("Four lines of 1, at 89, 91, 109 and 111 kHz")],
      ], [
        lineFig([[-11, 2, "2"], [-9, 2, "2"], [9, 2, "2"], [11, 2, "2"]], { h: 186, x: [-16, 16], unit: "kHz", name: "After the first modulator", t: 66, ticks: [[-10, "−10"], [0, "0"], [10, "10"]] }),
        lineFig([[89, 1, "1"], [91, 1, "1"], [109, 1, "1"], [111, 1, "1"]], { h: 186, x: [84, 116], unit: "kHz", name: "After the second modulator", t: 66, ticks: [90, 100, 110] }),
      ], { gap: 16, show: [[0, 2], [1, 3]] })),

      home(P5, true, example(P5, "Example: two filters one after the other", "A voltage of <b class='c2'>10 V</b> at 50 Hz has a disturbance of <b class='c2'>4 V</b> at 250 Hz. A filter has the gain <b class='c3'>1</b> at 50 Hz and <b class='c3'>0.25</b> at 250 Hz.", "the disturbance", [
        ["Before", "4/10 = 0.4 = 40\\%\\ \\text{of the voltage}"],
        ["One filter", T("Multiply each line by its gain:"), "\\cH{10} \\times \\cR{1} = \\cH{10}\\ \\text{V}, \\qquad \\cH{4} \\times \\cR{0.25} = \\cH{1}\\ \\text{V}"],
        ["Two filters", T("The second filter multiplies again:"), "\\cH{10} \\times \\cR{1} = \\cH{10}\\ \\text{V}, \\qquad \\cH{1} \\times \\cR{0.25} = \\cH{0.25}\\ \\text{V}"],
        ["ans", T("1 V (10%) after one filter, and 0.25 V (2.5%) after two")],
      ], [["Before the filters (V)", 4], ["After two filters (V)", 0.25]].map(([name, v]) => lineFig([[50, 10, "10"], [250, v, String(v)]], { h: 196, x: [0, 300], name, t: 66 })), { labelw: 132, gap: 16, show: [[1, 3]] })),

      home(P6, true, example(P6, "Example: the memory is too small", "An instrument stores <b class='c1'>5000 samples</b> and takes <b class='c1'>10 000 samples per second</b>. It cannot separate 50 Hz and 51 Hz.", "what to change", [
        ["Window", "\\cT{T_w} = \\dfrac{N}{f_s} = \\dfrac{5000}{10\\,000} = \\cT{0.5}\\ \\text{s}"],
        ["Lines", T("The gap is more than 1 Hz:"), "\\cT{\\Delta f} = 1/0.5 = \\cT{2}\\ \\text{Hz}"],
        ["Needed", T("A gap of 1 Hz needs a window of 1 s.")],
        ["Change", T("The memory is full, so take fewer per second:"), "f_s = \\dfrac{N}{\\cT{T_w}} = \\dfrac{5000}{1} = 5000\\ \\text{per second}"],
        ["ans", T("Take only 5000 samples per second.")],
      ], [
        lineFig([[50, 1, ""]], { h: 176, x: [45, 55], name: "Lines 2 Hz apart", t: 48, ticks: [46, 48, 50, 52, 54] }),
        lineFig([[50, 1, ""], [51, 0.8, ""]], { h: 176, x: [45, 55], name: "Lines 1 Hz apart", t: 48, ticks: [46, 48, 50, 51, 53] }),
      ], { gap: 16, show: [[1, 5]] })),
    ],
  });
})();
