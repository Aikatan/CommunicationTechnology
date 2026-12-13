/* Chapter 3 - Fourier Series and Fourier Transform
   The look of Chapter 2: content 18 pt, text 60 : figure 40 on every slide with a figure.
   Colours: orange = height, blue = time and frequency, purple = shift and phase, green = result.
   Example: the problem band with a Find box, then numbered steps. Practice: a word problem only;
   the steps are the instructor's answer.
   A step that uses a ready-made formula shows it in the step: rule(tex). */
(function () {
  const { T, L, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS } = App.B;
  const P1 = "Fourier series", P2 = "The Fourier transform", P3 = "Pairs and properties",
    P4 = "Bandwidth", P5 = "Choosing a Fourier tool", P6 = "Modulation", P7 = "Chapter review";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, exp = Math.exp, abs = Math.abs, sinc = App.dsp.sinc, tri = App.dsp.tri;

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

  // a slide that the students read at home: the kicker says so
  const selfStudy = (x) => Object.assign(x, { kicker: "Self-study · " + x.kind + " · " + x.part });

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part)), W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "03", week: 3, title: "Fourier Series and Fourier Transform", pt: 18,
    slides: [
      /* ---------------- 1. Fourier series ---------------- */
      divider(P1, { x: [0, 2], y: [-1.5, 1.5], curves: [{ f: square, cls: "sd pl-dash", n: 2400 }, { f: squareSum(5), cls: "s2", n: 1200 }] }),

      concept(P1, "What a Fourier series is", DEF([
        ["1", 2, "One sine", "It repeats as often as the square wave."],
        ["3", 2, "Three sines", "Two smaller and faster sines are added. The sum comes closer."],
        ["13", 2, "Thirteen sines", "The sum is almost the square wave. Only a small peak stays next to each edge."],
      ], { rowh: 134, gap: 14 }), [1, 5, 25].map((N) => pair(140,
        { x: [0, 2], y: [-1.45, N === 1 ? 2.3 : 1.45], curves: range(1, N, 2).map((n) => ({ f: (t) => 4 / (n * PI) * sin(TAU * n * t), cls: "s1" + (N > 5 ? " pl-thin" : ""), n: 1200 })), labels: N === 1 ? [[0.05, 2.4, "the sines", "tl", "c1"]] : [] },
        { x: [0, 2], y: [-1.45, N === 1 ? 2.3 : 1.45], xlabel: "$t$", curves: [{ f: square, cls: "sd pl-dash pl-thin", n: 2400 }, { f: squareSum(N), cls: "s2", n: 1600 }], labels: N === 1 ? [[0.05, 2.4, "their sum", "tl", "c2"]] : [] })),
        { top: [T("A <b>Fourier series</b> writes a signal that repeats as a sum of sines.")],
          bottom: [T("The list of the sines is the <b>spectrum</b>. Part 2 covers signals that happen only once.")] }),

      (() => {
        // a bar that is hot from 0.3 to 0.7 of its length, as a sum of sines
        const b = (n) => 2 / (n * PI) * (cos(0.3 * n * PI) - cos(0.7 * n * PI)), part = (n) => (x) => b(n) * sin(n * PI * x);
        const hot = (x) => (x > 0.3 && x < 0.7 ? 1 : 0), sum = (N) => (x) => { let v = 0; for (let n = 1; n <= N; n++) v += part(n)(x); return v; };
        const ax = { x: [0, 1], xlabel: "$x$" };
        return concept(P1, "Where it comes from", DEF([
          ["1807", 0, "Joseph Fourier, a French mathematician", "He asks how heat moves along a metal bar. The temperature along the bar can have any shape."],
          ["1", 1, "Any shape is difficult, a sine is easy", "So he writes the shape as a sum of sines, and solves each sine."],
          ["2", 2, "Add the results", "The sum is the answer for the whole shape."],
        ], { rowh: 146, gap: 14 }), [
          mini(152, Object.assign({ y: [-0.5, 1.9], curves: [{ f: hot, cls: "s0", n: 2400 }], labels: [[0.02, 2, "temperature of the bar", "tl"]] }, ax)),
          mini(152, Object.assign({ y: [-0.6, 1.2], curves: [{ f: part(1), cls: "s1" }, { f: part(3), cls: "s1" }, { f: part(7), cls: "s1", n: 900 }] }, ax)),
          mini(152, Object.assign({ y: [-0.5, 1.6], curves: [{ f: hot, cls: "sd pl-dash pl-thin", n: 2400 }, { f: sum(15), cls: "s2", n: 1200 }] }, ax)),
        ], { bottom: [T("A circuit is the same: phasors solve one sine at a time. With Fourier, they solve every signal.")] });
      })(),

      concept(P1, "What it is for", DEF([
        ["1", 1, "See what a channel does", "A telephone line stops the high frequencies, so the edges become round."],
        ["2", 1, "Find a hidden disturbance", "It is hard to see in the time graph. The spectrum shows it as a second line."],
        ["3", 1, "Share one cable, or the air", "Each radio station has its own band of frequencies."],
        ["4", 1, "Remove noise", "A filter keeps the wanted frequencies and stops the others."],
      ], { rowh: 118, gap: 12 }), [
        pair(122, { x: [0, 2], y: [-1.45, 1.45], curves: [{ f: square, cls: "sd pl-dash pl-thin", n: 2400 }, { f: squareSum(3), cls: "s0", n: 1200 }] }, { x: [0, 10], y: [0, 1.2], curves: [{ f: (f) => (f < 4 ? 1.1 : 0), cls: "s1 pl-dash pl-thin", fill: "f1", n: 2400 }].concat(comb([[5, 0.2], [7, 0.143], [9, 0.111]], "sd")), stems: [{ x: [1, 3], y: [1, 0.333], cls: "2", arrow: true }] }),
        pair(122, { x: [0, 2.5], y: [-1.3, 1.3], curves: [{ f: (t) => sin(TAU * t) + 0.035 * sin(11 * TAU * t), cls: "s0", n: 1600 }] }, { x: [0, 6], y: [0, 1.2], stems: [{ x: [1], y: [1], cls: "2", arrow: true }], curves: comb([[4.6, 0.2]]) }),
        pair(122, { x: [0, 3], y: [-1.3, 1.3], curves: [{ f: (t) => 0.45 * (sin(9 * t) + sin(17 * t + 1) + sin(29 * t + 2)), cls: "s0", n: 1200 }] }, { x: [0, 6], y: [0, 1.2], curves: [1, 3, 5].map((c, k) => ({ f: (f) => [1, 0.75, 0.9][k] * tri((f - c) / 0.7), x: [c - 0.7, c + 0.7], cls: "s" + [2, 4, 3][k], fill: "f" + [2, 4, 3][k] })) }),
        pair(122, { x: [0, 3], y: [-1.5, 1.5], curves: [{ f: (t) => sin(3.6 * t) + 0.5 * noise(t, 16), cls: "sd pl-thin", n: 900 }, { f: (t) => sin(3.6 * t), cls: "s0" }] }, { x: [0, 6], y: [0, 1.2], curves: [{ f: (f) => (f < 1.6 ? 1.05 : 0), cls: "s3 pl-dash pl-thin", n: 2400 }, { f: (f) => 0.22 + 0.06 * noise(f, 7), cls: "sd", fill: "fd", n: 900 }], stems: [{ x: [0.8], y: [0.95], cls: "2", arrow: true }] }),
      ]),

      concept(P1, "The formula of the Fourier series", [
        KEY("x(t) = \\cH{A_0} + \\textstyle\\sum \\cH{A_n}\\cos(2\\pi\\, \\cT{nf_0}\\, t + \\cS{\\phi_n})"),
        DEF([
          ["$f_0$", 1, "Fundamental frequency", "$f_0 = 1/T_0$. The signal repeats every $T_0$."],
          ["$nf_0$", 1, "Harmonic $n$", "A sinusoid at $n$ times $f_0$, with $n = 1, 2, 3, \\dots$"],
          ["$A_n$", 2, "Amplitude of the harmonic $n$", "The height of one line in the one-sided spectrum"],
          ["$A_0$", 2, "DC value", "The average of $x(t)$ over one period"],
        ], { gap: 14 }),
      ], [
        plot({ h: 250, x: [0, 2], y: [-2, 4], xticks: [[0, "0"], [1, "$T_0$"], [2, "$2T_0$"]], yticks: [], xlabel: "$t$", ylabel: "$x(t)$", pad: { l: 24, r: 60, t: 24, b: 42 },
          curves: [{ f: (t) => 0.7 + 1.6 * cos(TAU * t) + 0.9 * cos(2 * TAU * t - PI / 2) + 0.5 * cos(3 * TAU * t), cls: "s0" }], vlines: [[1, "sd pl-dash pl-thin"]] }),
        lineFig([[0, 0.7, "$A_0$"], [1, 1.6, "$A_1$"], [2, 0.9, "$A_2$"], [3, 0.5, "$A_3$"]], { h: 240, x: [0, 3.5], unit: "", ticks: [[0, "0"], [1, "$f_0$"], [2, "$2f_0$"], [3, "$3f_0$"]] }),
      ]),

      concept(P1, "One harmonic has a cosine part and a sine part", [
        KEY("\\cH{A_n}\\cos(\\theta + \\cS{\\phi_n}) = \\cH{a_n}\\cos\\theta + \\cH{b_n}\\sin\\theta, \\qquad \\theta = 2\\pi\\cT{nf_0}t"),
        DEF([
          ["$a_n$", 2, "The cosine part", "$a_n = A_n\\cos\\phi_n$"],
          ["$b_n$", 2, "The sine part", "$b_n = -A_n\\sin\\phi_n$"],
          ["$A_n$", 2, "The amplitude", "$A_n^2 = a_n^2 + b_n^2$, as in a right triangle"],
        ], { gap: 14 }),
        KEY("\\cH{3}\\cos\\theta + \\cH{4}\\sin\\theta = \\cH{5}\\cos(\\theta \\cS{\\,-\\,53.1^\\circ})", { tone: "ans" }),
        T("Here $5^2 = 3^2 + 4^2$ and $\\tan 53.1^\\circ = 4/3$. It follows from $\\cos(\\theta + \\phi) = \\cos\\theta\\cos\\phi - \\sin\\theta\\sin\\phi$."),
      ], [[(t) => 3 * cos(TAU * t), "$3\\cos\\theta$", "s0"], [(t) => 4 * sin(TAU * t), "$4\\sin\\theta$", "s0"], [(t) => 3 * cos(TAU * t) + 4 * sin(TAU * t), "the sum: amplitude 5", "s2"]].map(([f, name, cls]) =>
        mini(160, { x: [0, 2], y: [-5.4, 9.4], curves: [{ f, cls }], labels: [[0.08, 9.6, name, "tl", cls === "s2" ? "c2" : ""]] }))),

      example(P1, "Example: find the size of one part", "$x(t) = 3\\cos\\theta + 5\\cos 2\\theta$", "the size of $\\cos\\theta$, by calculation", [
        ["Multiply", "x(t)\\cos\\theta = \\cH{3}\\cos^2\\theta + \\cH{5}\\cos 2\\theta\\cos\\theta"],
        ["Part 1", rule("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"), T("$\\cos 2\\theta$ has the average 0, so $\\cos^2\\theta$ has the average ½."), "\\cH{3} \\times \\tfrac{1}{2} = 1.5"],
        ["Part 2", T("The areas above and below 0 are equal: the average is 0.")],
        ["Double", "2 \\times (1.5 + 0) = \\cH{3}"],
        ["ans", T("The size is 3, as in the equation.")],
      ], [
        mini(206, { x: [0, 2], y: [-0.6, 4.6], curves: [{ f: (t) => 3 * cos(TAU * t) ** 2, cls: "s2", fill: "f2" }, { f: () => 1.5, n: 2, cls: "s3" }], labels: [[0.08, 4.75, "$3\\cos^2\\theta$: <span class='c3'>average 1.5</span>", "tl"]] }),
        mini(214, { x: [0, 2], y: [-5.4, 8.6], curves: [{ f: (t) => 5 * cos(2 * TAU * t) * cos(TAU * t), cls: "s2", fill: "f2" }, { f: () => 0, n: 2, cls: "s3" }], labels: [[0.08, 8.9, "$5\\cos 2\\theta\\cos\\theta$: <span class='c3'>average 0</span>", "tl"]] }),
      ], { gap: 11, show: [[0, 2], [1, 3]] }),

      concept(P1, "The formula for one harmonic", [
        FL([
          ["Multiply", "x(t)\\cos(2\\pi\\cT{nf_0}t)"],
          ["Average", T("Integrate over one full period, and divide by $T_0$.")],
          ["Double", "\\cH{a_n} = \\dfrac{2}{\\cT{T_0}}\\int_0^{\\cT{T_0}} x(t)\\cos(2\\pi\\cT{nf_0}t)\\,dt"],
          ["Sine", T("Do the same with the sine."), "\\cH{b_n} = \\dfrac{2}{\\cT{T_0}}\\int_0^{\\cT{T_0}} x(t)\\sin(2\\pi\\cT{nf_0}t)\\,dt"],
        ], { labelw: 112, frag: false, gap: 14 }),
        T("The DC value is the average of $x(t)$ itself:"),
        KEY("\\cH{A_0} = \\dfrac{1}{\\cT{T_0}}\\int_0^{\\cT{T_0}} x(t)\\,dt"),
      ], (() => {
        const x = (t) => 3 * cos(TAU * t) + 5 * cos(2 * TAU * t);
        return [
          mini(172, { x: [0, 2], y: [-6, 15], curves: [{ f: x, cls: "s0" }], labels: [[0.08, 15.6, "$x(t) = 3\\cos\\theta + 5\\cos 2\\theta$", "tl"]] }),
          mini(172, { x: [0, 2], y: [-3, 14], curves: [{ f: (t) => x(t) * cos(TAU * t), cls: "s2", fill: "f2", n: 900 }, { f: () => 1.5, n: 2, cls: "s3" }], labels: [[0.08, 14.5, "$x(t)\\cos\\theta$ and <span class='c3'>its average</span>", "tl"]] }),
          T("The average of $\\cos^2\\theta$ is ½. The average of $\\cos 2\\theta\\cos\\theta$ is 0."),
          M(["\\cR{\\text{average}} = \\cH{3} \\times \\tfrac{1}{2} + \\cH{5} \\times 0 = \\cR{1.5}", "\\cH{a_1} = 2 \\times \\cR{1.5} = \\cH{3}"], { style: { paddingLeft: "0", paddingBottom: "4px" } }),
        ];
      })()),

      concept(P1, "Symmetry saves work", DEF([
        ["$a_n$", 2, "Even: $x(-t) = x(t)$", "Only cosines, because a cosine is even too: $b_n = 0$."],
        ["$b_n$", 2, "Odd: $x(-t) = -x(t)$", "Only sines, because a sine is odd too: $a_n = 0$."],
        ["1, 3", 1, "The second half is the first half upside down", "Only $n = 1, 3, 5, \\dots$ An even harmonic is not upside down after half a period."],
        ["0", 2, "The areas above and below 0 are equal", "No DC value: $A_0 = 0$."],
      ], { rowh: 118, gap: 12 }), [
        { x: [-2, 2], yaxis: "zero", y: [-0.2, 1.3], curves: [{ f: train(1.5, 0.6), cls: "s0", n: 2400 }] },
        { x: [-2, 2], yaxis: "zero", curves: [{ f: (t) => 2 * (frac(t / 1.5 + 0.5) - 0.5), cls: "s0", n: 2400 }] },
        { x: [0, 2], curves: [{ f: (t) => 0.85 * cos(TAU * t - 1) + 0.35 * cos(3 * TAU * t + 0.6), cls: "s0" }], vlines: [[0.5, "sd pl-dash"], [1, "sd pl-dash"]] },
        { x: [0, 2], curves: [{ f: (t) => 0.7 * cos(TAU * t - 1) + 0.45 * cos(2 * TAU * t), cls: "s2", fill: "f2" }] },
      ].map((b) => mini(122, b))),

      example(P1, "Example: the harmonics of a square wave", "A square wave is $+A$ in the first half of each period and $-A$ in the second half.", "$A_n$", [
        ["Variables", T("Odd: only $b_n$. Both halves give the same area: take the first half two times.")],
        ["Equation", "b_n = \\dfrac{2}{\\cT{T_0}}\\int_0^{\\cT{T_0}} \\cH{x(t)}\\sin(2\\pi n\\cT{f_0}t)\\,dt"],
        ["Substitute", "b_n = \\dfrac{4}{\\cT{T_0}}\\int_0^{\\cT{T_0/2}} \\cH{A}\\sin(2\\pi n\\cT{f_0}t)\\,dt"],
        ["Calculate", rule("\\int\\sin(bt)\\,dt = -\\cos(bt)/b"), "b_n = \\dfrac{4\\cH{A}}{T_0}\\cdot\\dfrac{T_0}{2\\pi n}\\big(1 - \\cos(n\\pi)\\big)", T("$\\cos(n\\pi)$: −1 for odd $n$, +1 for even $n$")],
        ["ans", T("$A_n = 4A/(n\\pi)$ for odd $n$, or else 0")],
      ], [plot({ x: [0, 2], y: [-1.5, 1.75], xticks: [[0, "0"], [0.5, "$T_0/2$"], [1, "$T_0$"], [2, "$2T_0$"]], yticks: [[-1, "$-A$"], [1, "$A$"]], xlabel: "$t$", pad: { l: 58, r: 60, t: 34, b: 42 },
        curves: [{ f: square, cls: "s0", n: 2400 }, { f: squareSum(1), cls: "s2 pl-dash" }], labels: [[0.62, 1.3, "$n = 1$", "l", "c2"]] }), T("In the second half, both curves are negative. Their product is positive: the same area.")], { gap: 7 }),

      example(P1, "Example: a square wave from 0 V to 4 V", "A square wave of <b class='c2'>0 V</b> and <b class='c2'>4 V</b> at <b class='c1'>500 Hz</b>", "the DC value, and $A_1$, $A_3$, $A_5$", [
        ["Variables", T("DC: the average of 0 and 4 V is 2 V. What is left is a square wave of ±2 V: $A = 2$ V.")],
        ["Equation", "\\text{square wave } \\pm A\\text{:} \\;\\; \\cH{A_n} = \\dfrac{4A}{n\\pi} \\;\\text{at}\\; \\cT{nf_0}"],
        ["$n = 1$", "\\cH{A_1} = \\dfrac{4 \\times 2}{\\pi} = \\cH{2.55}\\ \\text{V} \\;\\; \\text{at} \\;\\; \\cT{500\\ \\text{Hz}}"],
        ["$n = 3$", "\\cH{A_3} = \\dfrac{4 \\times 2}{3\\pi} = \\cH{0.849}\\ \\text{V} \\;\\; \\text{at} \\;\\; \\cT{1500\\ \\text{Hz}}"],
        ["$n = 5$", "\\cH{A_5} = \\dfrac{4 \\times 2}{5\\pi} = \\cH{0.509}\\ \\text{V} \\;\\; \\text{at} \\;\\; \\cT{2500\\ \\text{Hz}}"],
        ["ans", T("$2 + 2.55\\sin(1000\\pi t) + \\dots$ V")],
      ], [
        plot({ h: 206, x: [0, 4.4], y: [0, 6.4], xticks: [0, 1, 2, 3, 4], yticks: [[2, "2"], [4, "4"]], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", pad: { l: 40, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => 2 + 2 * square(t / 2), cls: "s0", n: 2400 }, { f: () => 2, n: 2, cls: "s3 pl-dash" }] }),
        lineFig([[0, 2, "2"], [500, 2.55, "2.55"], [1500, 0.849, "0.849"], [2500, 0.509, "0.509"]], { h: 222, x: [0, 2900], name: "Amplitude (V)" }),
      ], { gap: 14, show: [[1, 6]] }),

      example(P1, "Example: the harmonics of a pulse train", "Height $A$, width $\\tau$, period $T_0$. The <b>duty cycle</b> is $d = \\tau/T_0$.", "$A_0$ and $a_n$", [
        ["Variables", T("Even: only $a_n$. On from $-\\tau/2$ to $\\tau/2$.")],
        ["DC", "A_0 = \\dfrac{\\text{area of one pulse}}{\\text{period}} = \\dfrac{\\cH{A}\\cT{\\tau}}{\\cT{T_0}} = \\cH{A}\\cT{d}"],
        ["Equation", "a_n = \\dfrac{2}{\\cT{T_0}}\\int_{\\cT{-\\tau/2}}^{\\cT{\\tau/2}} \\cH{A}\\cos(2\\pi n\\cT{f_0}t)\\,dt"],
        ["Integrate", rule("\\int\\cos(bt)\\,dt = \\sin(bt)/b"), "a_n = \\dfrac{2\\cH{A}}{T_0}\\cdot\\dfrac{2\\sin(\\pi n\\cT{f_0\\tau})}{2\\pi n\\cT{f_0}}"],
        ["Simplify", T("$f_0\\tau = \\tau/T_0 = d$ and $T_0f_0 = 1$")],
        ["ans", T("$A_0 = Ad$, and $a_n = (2A/n\\pi)\\sin(n\\pi d)$")],
      ], plot({ x: [-1.4, 1.4], y: [0, 13], xticks: [[-1, "$-T_0$"], [0, "0"], [1, "$T_0$"]], yticks: [], yaxis: "zero", xlabel: "$t$", pad: { l: 24, r: 60, t: 30, b: 42 }, curves: [{ f: (t) => 10 * train(1, 0.25)(t), cls: "s0", n: 2400 }], spans: [[-0.125, 0.125, 4.5, 1, ""]], labels: [[0.17, 4.5, "$\\tau$", "l", "c1"], [1.17, 10, "$A$", "l", "c2"]] }), { gap: 9 }),

      example(P1, "Example: pulses of 10 V with the duty cycle 0.25", "$A = 10$ V, $d = 0.25$", "$A_0$, and $a_1$ to $a_4$", [
        ["Equation", "A_0 = \\cH{A}\\cT{d}, \\qquad a_n = \\dfrac{2\\cH{A}}{n\\pi}\\sin(n\\pi\\cT{d})"],
        ["DC", "A_0 = 10 \\times 0.25 = \\cH{2.5}\\ \\text{V}"],
        ["$n = 1$", "a_1 = \\dfrac{20}{\\pi}\\sin 45^\\circ = \\cH{4.50}\\ \\text{V}"],
        ["$n = 2$", "a_2 = \\dfrac{20}{2\\pi}\\sin 90^\\circ = \\cH{3.18}\\ \\text{V}"],
        ["$n = 3$", "a_3 = \\dfrac{20}{3\\pi}\\sin 135^\\circ = \\cH{1.50}\\ \\text{V}"],
        ["$n = 4$", "a_4 = \\dfrac{20}{4\\pi}\\sin 180^\\circ = \\cH{0}"],
        ["ans", T("No harmonic 4, because $\\sin 180^\\circ = 0$")],
      ], [
        plot({ h: 206, x: [-1.4, 1.4], y: [0, 13], xticks: [[-1, "$-T_0$"], [0, "0"], [1, "$T_0$"]], yticks: [], yaxis: "zero", xlabel: "$t$", pad: { l: 24, r: 60, t: 30, b: 42 }, curves: [{ f: (t) => 10 * train(1, 0.25)(t), cls: "s0", n: 2400 }], labels: [[1.17, 10, "10 V", "l", "c2"]] }),
        lineFig([[0, 2.5, "2.5"], [1, 4.5, "4.50"], [2, 3.18, "3.18"], [3, 1.5, "1.50"], [4, 0, "0"]], { h: 222, x: [0, 4.4], name: "Amplitude (V)", unit: "", ticks: [[0, "0"], [1, "$f_0$"], [2, "$2f_0$"], [3, "$3f_0$"], [4, "$4f_0$"]] }),
      ], { gap: 11, show: [[1, 6]] }),

      concept(P1, "Harmonics in a power system", DEF([
        ["1", 2, "Linear load, such as a heater", "The current is a 50 Hz sine: only the harmonic 1."],
        ["3, 5", 2, "Single-phase rectifier: computer, LED lamp", "Short peaks: $n = 3, 5, 7$ (150, 250, 350 Hz)<br>LED: light-emitting diode"],
        ["5, 7", 2, "Three-phase six-pulse rectifier: a motor drive", "Blocks: $n = 5, 7, 11, 13$ (250 to 650 Hz)"],
      ], { rowh: 150, gap: 14 }), [
        pair(156, { x: [0, 2], curves: [{ f: (t) => sin(TAU * t), cls: "s0" }] }, { x: [0, 14], y: [0, 1.2], stems: [{ x: [1], y: [1], cls: "2", arrow: true }] }),
        pair(156, { x: [0, 2], curves: [{ f: peaks, cls: "s0", n: 1600 }] }, { x: [0, 14], y: [0, 1.2], stems: [{ x: [1, 3, 5, 7], y: [1, 0.864, 0.636, 0.385], cls: "2", arrow: true }], curves: comb([[9, 0.173]]) }),
        pair(156, { x: [0, 2], curves: [{ f: blocks, cls: "s0", n: 2400 }] }, { x: [0, 14], y: [0, 1.2], stems: [{ x: [1], y: [1], cls: "2", arrow: true }], curves: comb([[5, 0.2], [7, 0.143], [11, 0.091], [13, 0.077]]) }),
      ], { bottom: [T("In all three currents, the second half is the first half upside down: no even harmonics.")] }),

      practice(P1, "Practice: a digital output behind a filter", "The output of a microcontroller switches between 0 V and 5 V. It is on for 0.5 ms and off for 0.5 ms, again and again. A filter then removes everything above 4 kHz. Write the voltage after the filter as a sum.", [
        ["Variables", T("DC: the average, 2.5 V. Left: ±2.5 V.<br>$A = 2.5$ V, $T_0 = 1$ ms, $f_0 = 1$ kHz")],
        ["Equation", "\\cH{A_n} = \\dfrac{4A}{n\\pi} \\;\\; \\text{at} \\;\\; \\cT{nf_0}, \\;\\; n \\text{ odd}"],
        ["Substitute", "\\cH{A_1} = \\dfrac{4 \\times 2.5}{\\pi}, \\quad \\cH{A_3} = \\dfrac{4 \\times 2.5}{3\\pi}"],
        ["Calculate", "\\cH{3.18}\\ \\text{V at}\\ \\cT{1\\ \\text{kHz}}, \\quad \\cH{1.06}\\ \\text{V at}\\ \\cT{3\\ \\text{kHz}}", T("5 kHz is above 4 kHz: removed.")],
        ["ans", T("$2.5 + 3.18\\sin(2000\\pi t)$ $+\\ 1.06\\sin(6000\\pi t)$ V")],
      ], plot({ h: 300, x: [0, 2.2], y: [0, 6.4], xticks: [0, 0.5, 1, 1.5, 2], yticks: [[5, "5"]], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", pad: { l: 40, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 2.5 + 2.5 * square(t), cls: "s0", n: 2400 }] }), { gap: 8 }),

      /* ---------------- 2. The Fourier transform ---------------- */
      divider(P2, { x: [-3.5, 3.5], y: [-0.4, 1.2], yaxis: "zero", curves: [{ f: (x) => sinc(x), cls: "s2", fill: "f2", n: 900 }] }),

      concept(P2, "One formula for the two-sided spectrum", [
        KEY("c_n = \\dfrac{1}{\\cT{T_0}}\\int_0^{\\cT{T_0}} x(t)\\,e^{-j2\\pi \\cT{nf_0}t}\\,dt"),
        FL([
          ["Split", rule("e^{-j\\theta} = \\cos\\theta - j\\sin\\theta"), T("$c_n$ has the factor $1/T_0$, but $a_n$ and $b_n$ have $2/T_0$. So the parts are $a_n/2$ and $b_n/2$.")],
          ["Join", "c_n = \\dfrac{a_n - jb_n}{2}, \\qquad |c_n| = \\dfrac{\\sqrt{a_n^2 + b_n^2}}{2} = \\dfrac{\\cH{A_n}}{2}"],
        ], { labelw: 100, gap: 18, frag: false }),
        DEF([
          ["$|c_n|$", 2, "The height of one two-sided line", "$A_n/2$ at $\\pm nf_0$. The DC line is $c_0 = A_0$."],
          ["$\\angle c_n$", 4, "The phase of the line", "$\\phi_n$ at $+nf_0$ and $-\\phi_n$ at $-nf_0$, because $a_n - jb_n = A_n(\\cos\\phi_n + j\\sin\\phi_n)$"],
        ], { gap: 8, style: { marginTop: "8px" } }),
      ], [
        lineFig([[-2, 0.9, "$A_2/2$"], [-1, 1.5, "$A_1/2$"], [0, 1.1, "$A_0$"], [1, 1.5, "$A_1/2$"], [2, 0.9, "$A_2/2$"]], { h: 262, x: [-2.5, 2.5], unit: "", name: "$|c_n|$", ticks: [[-2, "$-2f_0$"], [-1, "$-f_0$"], [0, "0"], [1, "$f_0$"], [2, "$2f_0$"]] }),
        W("fnplot", { w: FW, h: 230, x: [-2.5, 2.5], y: [-1, 1], xticks: [], yticks: [], grid: false, xaxis: "zero", yaxisLine: false, xlabel: "$f$", xlabelAnchor: "bl", pad: { l: 24, r: 60, t: 66, b: 44 }, stems: [{ x: [-2, -1, 1, 2], y: [-0.6, 1, -1, 0.6], cls: "4" }], labels: [[-2.5, 2.1, "$\\angle c_n$", "tl", "c4"], [1, -1.08, "$\\phi_1$", "t", "c4"], [-1, 1.08, "$-\\phi_1$", "b", "c4"], [2, 0.68, "$\\phi_2$", "b", "c4"], [-2, -0.68, "$-\\phi_2$", "t", "c4"]] }),
      ]),

      (() => {
        const sp = (f) => sinc(f), ax = { x: [-3.2, 3.2], y: [-0.28, 1.15], yaxis: "zero" }, tx = { x: [-4.4, 4.4], y: [-0.1, 1.3], yaxis: "zero" };
        const row = (T0) => pair(144, Object.assign({ curves: [{ f: T0 ? train(T0, 1) : box(1), cls: "s0", n: 2400 }] }, tx),
          Object.assign({ curves: T0 ? [{ f: sp, cls: "sd pl-dash pl-thin" }].concat(comb(range(-3, 3, 1 / T0).map((f) => [f, sp(f)]))) : [{ f: sp, cls: "s2", fill: "f2" }] }, ax));
        return concept(P2, "From lines to a curve", DEF([
          ["2", 1, "Period $T_0 = 2$ ms", "The lines are $1/T_0 = 0.5$ kHz apart."],
          ["4", 1, "Period $T_0 = 4$ ms", "The lines are only 0.25 kHz apart. They follow the same curve."],
          ["∞", 1, "One pulse: the period is infinite", "The lines have no gap between them. They become a continuous curve: the <b>Fourier transform</b>."],
        ], { rowh: 138, gap: 14 }), [row(2), row(4), row(0)], { top: [T("Keep the same 1 ms pulse, and make the period longer. The lines are drawn as $T_0c_n$, because $c_n$ alone becomes smaller when the period is longer.")] });
      })(),

      concept(P2, "The Fourier transform", [
        FL([
          ["Multiply", "T_0\\,c_n = \\int_{-T_0/2}^{T_0/2} x(t)\\,e^{-j2\\pi \\cT{nf_0}t}\\,dt"],
          ["Stretch", T("$T_0 \\to \\infty$: the lines $nf_0$ become every $f$.")],
        ], { labelw: 112, gap: 14, frag: false }),
        KEY("\\cH{X(f)} = \\int_{-\\infty}^{\\infty} x(t)\\,e^{-j2\\pi \\cT{f}t}\\,dt", { tone: "ans" }),
        DEF([
          ["$|X|$", 2, "Amplitude spectrum, in V/Hz", "The amplitude per hertz, for a signal in volts"],
          ["$\\angle X$", 4, "Phase spectrum", "The angle of $X(f)$ at each frequency"],
          ["$X(0)$", 2, "The value at $f = 0$", "The area under $x(t)$, because $e^0 = 1$"],
        ], { gap: 12 }),
      ], [
        plot({ h: 236, x: [-2, 2], y: [0, 1.4], xticks: [0], yticks: [], yaxis: "zero", xlabel: "$t$", ylabel: "$x(t)$", pad: { l: 24, r: 60, t: 24, b: 42 }, curves: [{ f: (t) => exp(-2.2 * t * t), cls: "s0", fill: "f2" }], labels: [[0.55, 0.75, "area = $X(0)$", "l", "c2"]] }),
        plot({ h: 236, x: [-2, 2], y: [0, 1.4], xticks: [0], yticks: [], yaxis: "zero", xlabel: "$f$", ylabel: "$|X(f)|$", pad: { l: 24, r: 60, t: 24, b: 42 }, curves: [{ f: (f) => exp(-4.5 * f * f), cls: "s2" }], dots: [[0, 1, "f2 s2"]], labels: [[0.14, 1.05, "$X(0)$", "l", "c2"]] }),
      ]),

      example(P2, "Example: the transform of a rectangular pulse", "A pulse has the height $A$ from $-\\tau/2$ to $\\tau/2$, and is 0 elsewhere.", "$X(f)$", [
        ["Variables", rule("e^{-j\\theta} = \\cos\\theta - j\\sin\\theta"), T("Even pulse: the sine part gives 0.")],
        ["Equation", "X(f) = \\int_{-\\infty}^{\\infty} \\cH{x(t)}\\cos(2\\pi\\cT{f}t)\\,dt"],
        ["Substitute", "X(f) = \\int_{\\cT{-\\tau/2}}^{\\cT{\\tau/2}} \\cH{A}\\cos(2\\pi\\cT{f}t)\\,dt"],
        ["Calculate", rule("\\int\\cos(bt)\\,dt = \\sin(bt)/b"), "X(f) = \\cH{A}\\left[\\dfrac{\\sin(2\\pi\\cT{f}t)}{2\\pi\\cT{f}}\\right]_{\\cT{-\\tau/2}}^{\\cT{\\tau/2}} = \\cH{A}\\,\\dfrac{\\sin(\\pi\\cT{f\\tau})}{\\pi\\cT{f}}"],
        ["ans", T("$X(f) = A\\tau\\,\\sinc(f\\tau)$")],
      ], [
        plot({ h: 180, x: [-1.5, 1.5], y: [0, 1.35], xticks: [[-0.5, "$-\\tau/2$"], [0.5, "$\\tau/2$"]], yticks: [], yaxis: "zero", xlabel: "$t$", ylabel: "$x(t)$", pad: { l: 24, r: 60, t: 24, b: 42 }, curves: [{ f: box(1), cls: "s0", n: 2400 }], labels: [[0.56, 1, "$A$", "l", "c2"]] }),
        F(5, plot({ h: 200, x: [-3.3, 3.3], y: [-0.3, 1.6], xticks: [[-2, "$-2/\\tau$"], [-1, ""], [1, "$1/\\tau$"], [2, "$2/\\tau$"]], yticks: [], yaxis: "zero", xlabel: "$f$", ylabel: "$X(f)$", pad: { l: 24, r: 60, t: 24, b: 42 }, curves: [{ f: sinc, cls: "s2", fill: "f2", n: 900 }], dots: [[0, 1, "f2 s2"]], labels: [[0.42, 1, "$A\\tau$", "l", "c2"]] })),
        F(5, T("$\\sinc(x) = \\sin(\\pi x)/(\\pi x)$ with $x = f\\tau$")),
      ], { gap: 8 }),

      concept(P2, "The sinc function", [
        KEY("\\sinc(x) = \\dfrac{\\sin(\\pi x)}{\\pi x}"),
        DEF([
          ["0", 3, "The largest value", "$\\sinc(0) = 1$, because $\\sin x \\approx x$ for a small $x$."],
          ["1, 2", 1, "The zeros", "$\\sin(\\pi x) = 0$ at $x = \\pm1, \\pm2, \\pm3, \\dots$"],
          ["0.5", 2, "Halfway to the first zero", "$\\sin(0.5\\pi)/(0.5\\pi) = 1/1.571 = 0.637$"],
          ["1.5", 2, "The first negative peak", "$\\sin(1.5\\pi)/(1.5\\pi) = -1/4.712 = -0.212$.<br>The minus sign is a phase of 180°."],
        ], { gap: 10 }),
        T("The angle $\\pi x$ is in radians. Set the calculator to radians."),
      ], plot({ h: 380, x: [-3.4, 3.4], y: [-0.35, 1.25], xticks: [-3, -2, -1, 0, 1, 2, 3], yticks: [], yaxis: "zero", xlabel: "$x$", ylabel: "$\\sinc(x)$", pad: { l: 24, r: 50, t: 34, b: 42 },
        curves: [{ f: (x) => sinc(x), cls: "s2", n: 900 }], dots: [[0, 1, "f3 s3"], [0.5, sinc(0.5), "f2 s2"], [1.5, sinc(1.5), "f2 s2"], [1, 0, "fb s1"], [2, 0, "fb s1"], [-1, 0, "fb s1"], [-2, 0, "fb s1"], [3, 0, "fb s1"], [-3, 0, "fb s1"]],
        labels: [[0.66, 0.66, "0.637", "l", "c2"], [1.6, -0.26, "−0.212", "l", "c2"]] })),

      concept(P2, "A short pulse has a wide spectrum", DEF([
        ["2", 1, "Width $\\tau = 2$ ms", "First zero at $1/\\tau = 0.5$ kHz. $X(0) = 2$ mV/Hz."],
        ["1", 1, "Width $\\tau = 1$ ms", "First zero at 1 kHz. $X(0) = 1$ mV/Hz."],
        ["½", 1, "Width $\\tau = 0.5$ ms", "First zero at 2 kHz. $X(0) = 0.5$ mV/Hz."],
      ], { rowh: 146, gap: 14 }), [2, 1, 0.5].map((tau) => pair(152, { x: [-1.9, 1.9], y: [-0.1, 1.4], yaxis: "zero", curves: [{ f: box(tau), cls: "s0", n: 2400 }] },
        { x: [-4.4, 4.4], y: [-0.5, 2.2], yaxis: "zero", curves: [{ f: (f) => (abs(f) < 1 / tau ? tau * sinc(f * tau) : 0), cls: "none", fill: "f2", n: 900 }, { f: (f) => tau * sinc(f * tau), cls: "s2", n: 900 }] })),
        { top: [T("Three pulses of $A = 1$ V. $X(f) = A\\tau\\,\\sinc(f\\tau)$: the first zero is at $1/\\tau$, and $X(0) = A\\tau$.")] }),

      example(P2, "Example: the spectrum of one pulse", "One pulse: height <b class='c2'>2 V</b>, width <b class='c1'>0.5 ms</b>", "the zeros, and $X(f)$ at 0, 1 and 3 kHz", [
        ["Variables", T("$A = 2$ V, $\\tau = 0.5$ ms, $1/\\tau = 2$ kHz")],
        ["Equation", rule("\\sinc(x) = \\sin(\\pi x)/(\\pi x)"), "X(f) = \\cH{A}\\cT{\\tau}\\,\\sinc(f\\cT{\\tau}), \\;\\; \\text{0 at } \\cT{\\pm 1/\\tau, \\pm 2/\\tau}"],
        ["$f = 0$", "X(0) = \\cH{2} \\times \\cT{0.0005}\\ \\text{V/Hz} = \\cH{1}\\ \\text{mV/Hz}"],
        ["1 kHz", "X = 1 \\times \\sinc(1 \\times 0.5) = \\cH{0.637}\\ \\text{mV/Hz}"],
        ["3 kHz", "X = 1 \\times \\sinc(3 \\times 0.5) = \\cH{-0.212}\\ \\text{mV/Hz}"],
        ["ans", T("1, 0.637 and 0.212 mV/Hz.<br>The phase at 3 kHz is 180°.<br>Zeros at ±2 kHz, ±4 kHz, …")],
      ], plot({ x: [-5.4, 5.4], y: [-0.35, 1.3], xticks: [-4, -2, 0, 2, 4], yticks: [], yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "$X(f)$ (mV/Hz)", pad: { l: 14, r: 100, t: 34, b: 42 },
        curves: [{ f: (f) => sinc(f / 2), cls: "s2", fill: "f2", n: 900 }], dots: [[0, 1, "f2 s2"], [1, sinc(0.5), "f2 s2"], [3, sinc(1.5), "f2 s2"]], labels: [[1.4, 0.68, "0.637", "l", "c2"]] }), { gap: 11, show: [[0, 5]] }),

      example(P2, "Example: the transform of an exponential", "$x(t) = 10e^{-100t}$ V for $t \\ge 0$", "$X(f)$, and $f$ where $|X| = 0.707X(0)$", [
        ["Variables", T("$A = 10$ V, $a = 100$ per second")],
        ["Equation", "X(f) = \\int_0^\\infty \\cH{A}e^{-at}\\,e^{-j2\\pi\\cT{f}t}\\,dt"],
        ["Substitute", rule("\\int_0^\\infty e^{-at}\\,dt = 1/a"), "\\cH{10}\\int_0^\\infty e^{-(100 + j2\\pi\\cT{f})t}\\,dt = \\dfrac{\\cH{10}}{100 + j2\\pi\\cT{f}}"],
        ["Calculate", "|X| = \\dfrac{10}{\\sqrt{100^2 + (2\\pi\\cT{f})^2}}, \\;\\; X(0) = \\cH{0.1}", "2\\pi\\cT{f} = 100\\text{:}\\;\\; |X| = 10/(100\\sqrt{2}) = 0.0707"],
        ["ans", T("$f = 100/(2\\pi) = 15.9$ Hz")],
      ], [
        plot({ h: 170, x: [-8, 60], y: [0, 13], xticks: [0, 20, 40], yticks: [], yaxis: "zero", xlabel: "$t$ (ms)", ylabel: "$x(t)$ (V)", pad: { l: 14, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => (t < 0 ? 0 : 10 * exp(-0.1 * t)), cls: "s0", n: 2400 }], labels: [[-1.5, 10, "10", "r", "tick"]] }),
        plot({ h: 184, x: [-70, 70], y: [0, 0.13], xticks: [[-50, "−50"], [0, "0"], [50, "50"]], yticks: [], yaxis: "zero", xlabel: "$f$ (Hz)", ylabel: "$|X(f)|$ (V/Hz)", pad: { l: 14, r: 88, t: 24, b: 42 }, curves: [{ f: (f) => 10 / Math.hypot(100, TAU * f), cls: "s2", fill: "f2" }], dots: [[0, 0.1, "f2 s2"], [15.9, 0.0707, "f2 s2"]], labels: [[19.5, 0.08, "15.9 Hz", "l", "c1"]] }),
        F(4, M(["\\text{Rule: } |a + jb| = \\sqrt{a^2 + b^2}", "X(0) = 10/100 = \\cH{0.1}\\ \\text{V/Hz}"], { style: { paddingLeft: "0", color: "var(--dim)" } })),
      ], { gap: 8, show: [[1, 4]] }),

      selfStudy(example(P2, "Example: a table that uses ω", "A table gives the spectrum of a rectangular pulse in V/Hz as $X(\\omega) = 8\\sin(0.0005\\,\\omega)/\\omega$.", "the pulse", [
        ["Variables", T("$\\omega = 2\\pi f$, so $\\pi f = \\omega/2$")],
        ["Equation", "X = \\cH{A}\\,\\dfrac{\\sin(\\pi f\\cT{\\tau})}{\\pi f} = \\cH{A}\\,\\dfrac{\\sin(\\omega\\cT{\\tau/2})}{\\omega/2}", "\\quad\\;\\; = \\dfrac{\\cH{2A}\\sin(\\omega\\cT{\\tau/2})}{\\omega}"],
        ["Compare", "\\cH{2A = 8}, \\qquad \\cT{\\tau/2 = 0.0005}"],
        ["Calculate", "\\cH{A = 4}\\ \\text{V}, \\qquad \\cT{\\tau = 0.001}\\ \\text{s}"],
        ["ans", T("4 V, from −0.5 ms to 0.5 ms")],
      ], plot({ h: 310, x: [-1.4, 1.4], y: [0, 5], xticks: [-1, [-0.5, "−0.5"], [0.5, "0.5"], 1], yticks: [], yaxis: "zero", xlabel: "$t$ (ms)", ylabel: "$x(t)$ (V)", pad: { l: 24, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 4 * box(1)(t), cls: "s0", n: 2400 }], labels: [[0.58, 4, "4", "l", "c2"]] }), { show: [[0, 5]] })),

      practice(P2, "Practice: a test pulse for a cable", "An engineer tests a cable with one rectangular pulse of 5 V that lasts 4 ms. A computer program calculates the spectrum of the stored pulse. What value does it show at $f = 0$, and at 125 Hz? What is the lowest frequency at which the spectrum is 0?", [
        ["Variables", T("$A = 5$ V, $\\tau = 0.004$ s")],
        ["Equation", "X(f) = \\cH{A}\\cT{\\tau}\\,\\sinc(f\\cT{\\tau}), \\qquad \\text{first zero at } \\cT{1/\\tau}"],
        ["Substitute", "5 \\times 0.004 = 0.02, \\;\\; 0.02\\,\\sinc(125 \\times 0.004)"],
        ["Calculate", "\\sinc(0.5) = \\sin(0.5\\pi)/(0.5\\pi) = 0.637", "X(0) = \\cH{20}\\ \\text{mV/Hz}, \\quad 20 \\times 0.637 = \\cH{12.7}"],
        ["ans", T("20 and 12.7 mV/Hz. It is 0 at $1/0.004 = 250$ Hz.")],
      ], plot({ h: 300, x: [-5, 5], y: [0, 6.2], xticks: [-4, -2, 0, 2, 4], yticks: [], yaxis: "zero", xlabel: "$t$ (ms)", ylabel: "$x(t)$ (V)", pad: { l: 14, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 5 * box(4)(t), cls: "s0", n: 2400 }], labels: [[2.3, 5, "5", "l", "tick"]] }), { gap: 14 }),

      practice(P2, "Practice: the spectrum of a voltage surge", "A surge on a line falls as $v(t) = 8000e^{-20\\,000t}$ V after $t = 0$. A measuring system must show its spectrum well, up to the frequency where $|V(f)|$ is 0.707 of its value at $f = 0$. Find $V(0)$ and this frequency.", [
        ["Variables", T("$A = 8000$ V, $a = 20\\,000$ per second")],
        ["Equation", "|V(f)| = \\left|\\dfrac{\\cH{A}}{a + j2\\pi\\cT{f}}\\right| = \\dfrac{\\cH{A}}{\\sqrt{a^2 + (2\\pi\\cT{f})^2}}"],
        ["Substitute", "V(0) = \\dfrac{\\cH{A}}{a} = \\dfrac{\\cH{8000}}{20\\,000}", "2\\pi\\cT{f} = a\\text{:} \\;\\; |V| = \\cH{A}/(a\\sqrt{2}) = 0.707\\,V(0)"],
        ["Calculate", "V(0) = \\cH{0.4}\\ \\text{V/Hz}, \\quad \\cT{f} = \\dfrac{20\\,000}{2\\pi} = \\cT{3183}"],
        ["ans", T("0.4 V/Hz, and 3.18 kHz")],
      ], plot({ h: 300, x: [-40, 260], y: [0, 10], xticks: [0, 100, 200], yticks: [], yaxis: "zero", xlabel: "$t$ (µs)", ylabel: "$v(t)$ (kV)", pad: { l: 14, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => (t < 0 ? 0 : 8 * exp(-0.02 * t)), cls: "s0", n: 2400 }], labels: [[-6, 8, "8", "r", "tick"]] }), { gap: 14 }),

      practice(P2, "Practice: find the pulse from its spectrum", "The figure shows the spectrum of one rectangular pulse. Find the height and the width of the pulse. A second pulse must have its first zero at 40 kHz, but the same value at $f = 0$. How must the engineer change the height and the width?", [
        ["Variables", T("$X(0) = 0.1$ mV/Hz, first zero at 20 kHz")],
        ["Equation", "\\text{first zero} = \\dfrac{1}{\\cT{\\tau}}, \\qquad X(0) = \\cH{A}\\cT{\\tau}"],
        ["Substitute", "\\cT{\\tau} = \\dfrac{1}{20\\,000}\\ \\text{s}, \\qquad \\cH{A} = \\dfrac{0.1 \\times 10^{-3}}{50 \\times 10^{-6}}"],
        ["Calculate", "\\cT{\\tau = 50}\\ \\text{µs}, \\qquad \\cH{A = 2}\\ \\text{V}"],
        ["Pulse 2", "\\cT{\\tau} = \\dfrac{1}{40\\,000} = \\cT{25}\\ \\text{µs}, \\;\\; \\cH{A} = \\dfrac{2 \\times 50}{25} = \\cH{4}\\ \\text{V}"],
        ["ans", T("2 V, 50 µs. Pulse 2: half the width and double the height.")],
      ], plot({ h: 300, x: [-54, 54], y: [-0.032, 0.15], xticks: [[-40, "−40"], [-20, "−20"], [0, "0"], [20, "20"], [40, "40"]], yticks: [], yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "$X(f)$ (mV/Hz)", pad: { l: 14, r: 100, t: 34, b: 42 }, curves: [{ f: (f) => 0.1 * sinc(f / 20), cls: "s0", n: 900 }], labels: [[6, 0.104, "0.1", "l", "tick"]] }), { gap: 10 }),

      /* ---------------- 3. Pairs and properties ---------------- */
      divider(P3, { x: [-2, 2], y: [0, 1.2], yaxis: "zero", curves: [{ f: (x) => tri(x / 1.5), cls: "sd pl-dash" }, { f: (x) => 1 * tri(x / 0.6), cls: "s2", fill: "f2" }] }),

      concept(P3, "Impulses: lines with an area", DEF([
        ["$\\delta(t)$", 0, "An impulse: width 0 and area 1", "It is a pulse of $A = 1/\\tau$ with $\\tau \\to 0$. Then $X(f) = \\sinc(f\\tau) \\to 1$: all frequencies, equally strong."],
        ["1", 0, "A constant (DC)", "It never changes, so it has only the frequency 0: one impulse $\\delta(f)$."],
        ["cos", 0, "A cosine at $f_0$", "Two impulses with the area ½, at $f_0$ and $-f_0$. These are the two-sided lines of Chapter 2."],
      ], { rowh: 162, gap: 14 }), [
        pair(168, { x: [-2, 2], y: [0, 1.4], yaxis: "zero", stems: [{ x: [0], y: [1], cls: "0", arrow: true }] }, { x: [-2, 2], y: [0, 1.4], yaxis: "zero", curves: [{ f: () => 0.8, n: 2, cls: "s2", fill: "f2" }], labels: [[0.15, 0.86, "1", "bl", "c2"]] }),
        pair(168, { x: [-2, 2], y: [0, 1.4], yaxis: "zero", curves: [{ f: () => 0.8, n: 2, cls: "s0" }] }, { x: [-2, 2], y: [0, 1.4], yaxis: "zero", stems: [{ x: [0], y: [1], cls: "2", arrow: true }], labels: [[0.2, 0.9, "1", "l", "c2"]] }),
        pair(168, { x: [-2, 2], yaxis: "zero", curves: [{ f: (t) => cos(TAU * t), cls: "s0" }] }, { x: [-2, 2], y: [0, 1.4], yaxis: "zero", stems: [{ x: [-1, 1], y: [0.8, 0.8], cls: "2", arrow: true }], labels: [[1, 0.8, "½", "b", "c2"], [-1, 0.8, "½", "b", "c2"]] }),
      ]),

      { kind: "concept", part: P3, title: "Useful transform pairs", top: [T("$x(t) \\leftrightarrow X(f)$: a signal and its transform. The pulse $\\rect(t/\\tau)$ is 1 from $-\\tau/2$ to $\\tau/2$, or else 0.")],
        cols: [[
          DEF([
            ["1", 0, "Rectangular pulse: height $A$, width $\\tau$", M("\\cH{A}\\rect(t/\\cT{\\tau}) \\leftrightarrow \\cH{A}\\cT{\\tau}\\,\\sinc(f\\cT{\\tau})")],
            ["2", 0, "Exponential from $t = 0$", M("e^{-at} \\leftrightarrow \\dfrac{1}{a + j2\\pi f}")],
            ["3", 0, "Impulse: all frequencies equally", M("\\delta(t) \\leftrightarrow 1")],
            ["4", 0, "Constant: only the frequency 0", M("1 \\leftrightarrow \\delta(f)")],
          ], { rowh: 110, gap: 12 }),
        ], [
          DEF([
            ["5", 0, "Cosine: two lines of ½", M("\\cos(2\\pi\\cT{f_0}t) \\leftrightarrow \\tfrac{1}{2}\\delta(f - \\cT{f_0}) + \\tfrac{1}{2}\\delta(f + \\cT{f_0})")],
            ["6", 0, "Sine: a cosine delayed by 90°", M("\\sin(2\\pi\\cT{f_0}t) \\leftrightarrow -\\tfrac{j}{2}\\delta(f - \\cT{f_0}) + \\tfrac{j}{2}\\delta(f + \\cT{f_0})")],
            ["7", 0, "Sinc (pair 1 reversed): nothing above $W$", M("\\sinc(2\\cT{W}t) \\leftrightarrow \\tfrac{1}{2W}\\rect(f/2\\cT{W})")],
            ["8", 0, "Sum", M("\\cH{a}x(t) + \\cH{b}y(t) \\leftrightarrow \\cH{a}X(f) + \\cH{b}Y(f)")],
          ], { rowh: 110, gap: 12 }),
        ]] },

      concept(P3, "A delay changes only the phase", [
        KEY("x(t - \\cS{t_0}) \\leftrightarrow X(f)\\,e^{-j2\\pi f\\cS{t_0}}"),
        FL([
          ["Transform", "\\int x(t - \\cS{t_0})\\,e^{-j2\\pi ft}\\,dt, \\qquad u = t - \\cS{t_0}"],
          ["Replace", "\\int x(u)\\,e^{-j2\\pi f(u + \\cS{t_0})}\\,du = e^{-j2\\pi f\\cS{t_0}}\\,X(f)"],
        ], { labelw: 128, gap: 16, frag: false }),
        DEF([
          ["$|X|$", 2, "The amplitudes stay the same", "The length of $e^{-j\\theta}$ is always 1."],
          ["$\\angle X$", 4, "The phase changes by $-360^\\circ f t_0$", "$2\\pi ft_0$ radians are $360^\\circ ft_0$. It grows with $f$."],
        ], { style: { marginTop: "16px" } }),
      ], [
        mini(156, { x: [-1.5, 3], y: [0, 1.5], yaxis: "zero", curves: [{ f: box(1), cls: "sd pl-dash", n: 2400 }, { f: (t) => box(1)(t - 1.5), cls: "s4", fill: "f4", n: 2400 }], spans: [[0, 1.5, 1.2, 4, "$t_0$"]] }),
        mini(156, { x: [-3, 3], y: [0, 1.35], yaxis: "zero", xlabel: "$f$", curves: [{ f: (f) => abs(sinc(f)), cls: "s2", fill: "f2", n: 900 }], labels: [[0.5, 1.3, "unchanged", "tl", "c2"]] }),
        mini(156, { x: [-3, 3], y: [-1.2, 1.3], yaxis: "zero", xlabel: "$f$", curves: [{ f: (f) => -0.38 * f, cls: "s4", n: 2 }], labels: [[0.5, 1.3, "phase change", "tl", "c4"]] }),
      ]),

      concept(P3, "Faster in time, wider in frequency", [
        KEY("x(\\cT{a}t) \\leftrightarrow \\dfrac{1}{\\cT{a}}\\,X\\!\\left(\\dfrac{f}{\\cT{a}}\\right) \\qquad (a > 0)"),
        FL([
          ["Transform", "\\int x(\\cT{a}t)\\,e^{-j2\\pi ft}\\,dt, \\qquad u = \\cT{a}t, \\quad dt = \\dfrac{du}{\\cT{a}}"],
          ["Replace", "\\dfrac{1}{\\cT{a}}\\int x(u)\\,e^{-j2\\pi (f/\\cT{a})u}\\,du = \\dfrac{1}{\\cT{a}}\\,X\\!\\left(\\dfrac{f}{\\cT{a}}\\right)"],
        ], { labelw: 128, gap: 16, frag: false }),
        DEF([
          ["$a$", 1, "Play the signal $a$ times faster", "Each frequency becomes $a$ times higher."],
          ["$1/a$", 2, "The spectrum becomes lower", "The signal is shorter, so its area is smaller."],
        ], { style: { marginTop: "16px" } }),
      ], [
        pair(230, { x: [-1.4, 1.4], y: [0, 1.4], yaxis: "zero", curves: [{ f: tri, cls: "s0" }], labels: [[-1.4, 1.35, "$x(t)$", "tl"]] }, { x: [-3.4, 3.4], y: [0, 1.4], yaxis: "zero", curves: [{ f: (f) => sinc(f) ** 2, cls: "s2", fill: "f2", n: 900 }] }),
        pair(230, { x: [-1.4, 1.4], y: [0, 1.4], yaxis: "zero", curves: [{ f: (t) => tri(2 * t), cls: "s1" }], labels: [[-1.4, 1.35, "$x(2t)$", "tl", "c1"]] }, { x: [-3.4, 3.4], y: [0, 1.4], yaxis: "zero", curves: [{ f: (f) => 0.5 * sinc(f / 2) ** 2, cls: "s2", fill: "f2", n: 900 }, { f: (f) => sinc(f) ** 2, cls: "sd pl-dash pl-thin", n: 900 }] }),
      ]),

      example(P3, "Example: the transform of a sum", "$x(t) = 4 + 6\\cos(100\\pi t) - 2\\sin(400\\pi t)$", "$X(f)$", [
        ["Variables", T("DC 4, cosine 6 (50 Hz), sine −2 (200 Hz)")],
        ["Equation", "1\\text{:} \\;\\; \\delta(f)", "\\cos: \\;\\; \\tfrac{1}{2} \\;\\text{at}\\; \\cT{f_0}, \\quad \\tfrac{1}{2} \\;\\text{at}\\; \\cT{-f_0}", "\\sin: \\;\\; -\\tfrac{j}{2} \\;\\text{at}\\; \\cT{f_0}, \\quad \\tfrac{j}{2} \\;\\text{at}\\; \\cT{-f_0}"],
        ["Substitute", "\\cH{6} \\times \\tfrac{1}{2} = 3 \\;\\text{at}\\; \\cT{50} \\;\\text{and}\\; \\cT{-50}", "\\cH{-2} \\times (-\\tfrac{j}{2}) = j \\;\\text{at}\\; \\cT{200}, \\quad -j \\;\\text{at}\\; \\cT{-200}"],
        ["Calculate", "4\\,\\delta(f) + 3\\,\\delta(f - \\cT{50}) + 3\\,\\delta(f + \\cT{50})", "+\\ j\\,\\delta(f - \\cT{200}) - j\\,\\delta(f + \\cT{200})"],
        ["ans", T("Five impulses: 4, 3, 3, $j$ and $-j$")],
      ], lineFig([[-200, 1, "$-j$"], [-50, 3], [0, 4], [50, 3], [200, 1, "$j$"]], { h: 320, x: [-240, 240], name: "Area of each impulse" }), { gap: 8, show: [[0, 4]] }),

      example(P3, "Example: a sine and a cosine together", "$x(t) = \\cos(2000\\pi t) + \\sin(2000\\pi t)$", "$X(f)$, and $x(t)$ as one cosine", [
        ["Variables", T("$f_0 = 1000$ Hz for both terms")],
        ["Equation", "\\cos: \\;\\; \\tfrac{1}{2} \\;\\text{at}\\; \\cT{f_0}, \\quad \\tfrac{1}{2} \\;\\text{at}\\; \\cT{-f_0}", "\\sin: \\;\\; -\\tfrac{j}{2} \\;\\text{at}\\; \\cT{f_0}, \\quad \\tfrac{j}{2} \\;\\text{at}\\; \\cT{-f_0}"],
        ["Substitute", "X(f) = (0.5 - j0.5)\\,\\delta(f - \\cT{1000})", "\\qquad\\quad +\\ (0.5 + j0.5)\\,\\delta(f + \\cT{1000})"],
        ["Calculate", "|0.5 - j0.5| = \\sqrt{0.5^2 + 0.5^2} = 0.707", "\\text{one line is } \\cH{A}/2\\text{, so } \\cH{A} = 2 \\times 0.707 = \\cH{1.414}", "\\cS{\\phi} = \\tan^{-1}(-1) = \\cS{-45^\\circ}"],
        ["ans", T("$x(t) = 1.414\\cos(2000\\pi t - 45^\\circ)$")],
      ], plot({ x: [0, 2], y: [-1.7, 2.5], xticks: [0, 0.5, 1, 1.5, 2], yticks: [[-1.414, "−1.41"], [1.414, "1.41"]], xlabel: "$t$ (ms)", ylabel: "$x(t)$", pad: { l: 72, r: 88, t: 34, b: 42 },
        curves: [{ f: (t) => cos(TAU * t), cls: "sd pl-dash pl-thin" }, { f: (t) => sin(TAU * t), cls: "sd pl-dash pl-thin" }, { f: (t) => cos(TAU * t) + sin(TAU * t), cls: "s2" }].concat(comb([[0.125, 1.414]], "s4")) }), { gap: 11, show: [[0, 5]] }),

      example(P3, "Example: a pulse that starts at t = 0", "A pulse of <b class='c2'>2 V</b> starts at $t = 0$ and lasts <b class='c1'>1 ms</b>.", "$|X|$ and $\\angle X$ at 250 Hz", [
        ["Variables", T("$A = 2$ V, $\\tau = 1$ ms, centre $t_0 = 0.5$ ms")],
        ["Equation", rule("\\text{pulse } A\\tau\\,\\sinc(f\\tau), \\text{ delay } e^{-j2\\pi ft_0}"), "X(f) = \\cH{A}\\cT{\\tau}\\,\\sinc(f\\cT{\\tau})\\,e^{-j2\\pi f\\cS{t_0}}"],
        ["Substitute", "|X| = \\cH{2} \\times \\cT{1} \\times \\sinc(0.25)\\ \\text{mV/Hz}", "\\cS{\\angle X} = -360^\\circ \\times 250 \\times \\cS{0.0005}"],
        ["Calculate", "\\sinc(0.25) = \\dfrac{\\sin(0.25\\pi)}{0.25\\pi} = 0.900"],
        ["ans", T("1.80 mV/Hz, with the phase $-45^\\circ$")],
      ], [
        plot({ h: 200, x: [-1, 2.2], y: [0, 2.8], xticks: [0, [0.5, "<span class='c4'>0.5</span>"], 1, 2], yticks: [], yaxis: "zero", xlabel: "$t$ (ms)", pad: { l: 14, r: 88, t: 20, b: 42 }, curves: [{ f: (t) => 2 * box(1)(t), cls: "sd pl-dash pl-thin", n: 2400 }, { f: (t) => 2 * box(1)(t - 0.5), cls: "s0", n: 2400 }], labels: [[1.08, 2, "2 V", "l", "c2"]] }),
        plot({ h: 218, x: [-3.2, 3.2], y: [0, 3.2], xticks: [-2, -1, 0, 1, 2], yticks: [], yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "$|X(f)|$ (mV/Hz)", pad: { l: 14, r: 100, t: 24, b: 42 }, curves: [{ f: (f) => 2 * abs(sinc(f)), cls: "s2", fill: "f2", n: 900 }], dots: [[0.25, 1.8, "f2 s2"]], labels: [[0.45, 1.8, "1.80", "l", "c2"]] }),
      ], { gap: 16, show: [[1, 4]] }),

      selfStudy(example(P3, "Example: a pulse with two steps", "The pulse in the figure has the heights <b class='c2'>1 V</b> and <b class='c2'>3 V</b>.", "$X(0)$, and $X(f)$ at 250 Hz", [
        ["Variables", T("The sum of two centred pulses:<br>1 V for 4 ms, and 3 − 1 = 2 V for 2 ms")],
        ["Equation", rule("\\text{one pulse: } A\\tau\\,\\sinc(f\\tau). \\;\\; \\text{Add them.}"), "X(f) = \\cH{A_1}\\cT{\\tau_1}\\,\\sinc(f\\cT{\\tau_1}) + \\cH{A_2}\\cT{\\tau_2}\\,\\sinc(f\\cT{\\tau_2})"],
        ["Substitute", "X(0) = \\cH{1} \\times \\cT{4} + \\cH{2} \\times \\cT{2} = \\cH{8}\\ \\text{mV/Hz}", "250 \\times 0.004 = 1, \\qquad 250 \\times 0.002 = 0.5", "X(250) = 4\\,\\sinc(1) + 4\\,\\sinc(0.5)"],
        ["Calculate", "X(250) = 0 + 4 \\times 0.637 = \\cH{2.55}\\ \\text{mV/Hz}"],
        ["ans", T("8 mV/Hz, and 2.55 mV/Hz at 250 Hz")],
      ], [
        plot({ h: 166, x: [-3.2, 3.2], y: [0, 3.9], xticks: [-2, -1, 0, 1, 2], yticks: [], yaxis: "zero", xlabel: "$t$ (ms)", pad: { l: 14, r: 88, t: 20, b: 42 }, curves: [{ f: (t) => box(4)(t) + 2 * box(2)(t), cls: "s0", n: 2400 }], labels: [[1.1, 3, "3 V", "l", "c2"], [2.1, 1, "1 V", "l", "c2"]] }),
        plot({ h: 178, x: [-1.1, 1.1], y: [-2, 12], xticks: [-1, [-0.5, "−0.5"], 0, [0.5, "0.5"], 1], yticks: [], yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "$X(f)$ (mV/Hz)", pad: { l: 14, r: 100, t: 24, b: 42 }, curves: [{ f: (f) => 4 * sinc(4 * f) + 4 * sinc(2 * f), cls: "s2", fill: "f2", n: 900 }], dots: [[0.25, 2.546, "f2 s2"]], labels: [[0.32, 3.4, "2.55", "l", "c2"]] }),
        F(4, M(["\\text{Rule: } \\sinc(x) = \\sin(\\pi x)/(\\pi x)", "\\sinc(1) = 0, \\;\\; \\sinc(0.5) = 2/\\pi = 0.637"], { style: { paddingLeft: "0", color: "var(--dim)" } })),
      ], { gap: 14, show: [[1, 4]] })),

      practice(P3, "Practice: the output of an analysis program", "The voltage of a sensor is $x(t) = 2 + 8\\cos(120\\pi t) + 6\\sin(300\\pi t)$ V. A program calculates its Fourier transform and prints one complex number for each frequency where it finds something. Which frequencies and which numbers does it print?", [
        ["Variables", T("DC: 2. Cosine: 8 at 60 Hz. Sine: 6 at 150 Hz.")],
        ["Equation", "\\cH{A}\\cos: \\;\\; \\tfrac{\\cH{A}}{2} \\;\\text{at}\\; \\cT{f_0} \\;\\text{and}\\; \\cT{-f_0}", "\\cH{A}\\sin: \\;\\; -j\\tfrac{\\cH{A}}{2} \\;\\text{at}\\; \\cT{f_0}, \\quad j\\tfrac{\\cH{A}}{2} \\;\\text{at}\\; \\cT{-f_0}"],
        ["Substitute", "\\tfrac{8}{2} = 4 \\;\\text{at}\\; \\cT{\\pm60}, \\qquad -j\\tfrac{6}{2} = -j3 \\;\\text{at}\\; \\cT{150}"],
        ["ans", T("2 at 0 Hz, and 4 at ±60 Hz<br>$-j3$ at 150 Hz, and $j3$ at −150 Hz")],
      ], plot({ h: 300, x: [0, 34], y: [-14, 20], xticks: [0, 10, 20, 30], yticks: [-10, 0, 10], xlabel: "$t$ (ms)", ylabel: "$x(t)$ (V)", curves: [{ f: (t) => 2 + 8 * cos(0.12 * PI * t) + 6 * sin(0.3 * PI * t), cls: "s0" }] })),

      practice(P3, "Practice: a voice message played faster", "A voice message has the frequencies 300 Hz to 3400 Hz and lasts 60 s. An app plays it in 40 s. Which frequencies does the voice now have? Does a telephone channel that stops at 4 kHz still pass all of it?", [
        ["Variables", T("$a = 60/40 = 1.5$, from 300 to 3400 Hz")],
        ["Equation", "x(\\cT{a}t) \\leftrightarrow \\tfrac{1}{a}X(f/\\cT{a}): \\quad \\cT{f_{\\text{new}} = af}"],
        ["Substitute", "\\cT{1.5 \\times 300}, \\qquad \\cT{1.5 \\times 3400}"],
        ["Calculate", "\\cT{450\\ \\text{Hz}}, \\qquad \\cT{5100\\ \\text{Hz}}"],
        ["ans", T("450 to 5100 Hz. No: the channel removes the part above 4000 Hz.")],
      ], plot({ h: 310, x: [0, 6], y: [0, 1.3], xticks: [0, 2, [4, "4"], 6], yticks: [], xlabel: "$f$ (kHz)", ylabel: "$|X(f)|$", pad: { l: 24, r: 100, t: 34, b: 42 }, curves: [{ f: (f) => (f > 0.3 && f < 3.4 ? 0.95 * exp(-Math.pow((f - 1.1) / 1.6, 2)) + 0.05 : 0), cls: "s0", n: 2400 }] })),

      practice(P3, "Practice: the delay of a protection signal", "A protection signal with parts at 50, 150 and 250 Hz arrives 2 ms late. A student says: \"All parts have the same delay, so all phases change by the same angle.\" Is the student right? What happens to the amplitudes?", [
        ["Variables", T("$t_0 = 0.002$ s, $f = 50$, 150 and 250 Hz")],
        ["Equation", "\\cS{\\Delta\\phi} = -360^\\circ\\,\\cT{f}\\,\\cS{t_0}"],
        ["Substitute", "\\cS{\\Delta\\phi} = -360^\\circ \\times \\cS{0.002} \\times \\cT{f} = -0.72^\\circ \\times \\cT{f}"],
        ["Calculate", "\\cT{50}: \\cS{-36^\\circ}, \\quad \\cT{150}: \\cS{-108^\\circ}, \\quad \\cT{250}: \\cS{-180^\\circ}"],
        ["ans", T("No: the angle grows with the frequency. The amplitudes stay the same.")],
      ], (() => {
        const x = (t) => cos(0.1 * PI * t) + 0.4 * cos(0.3 * PI * t) + 0.25 * cos(0.5 * PI * t);
        return plot({ h: 310, x: [0, 30], y: [-1.8, 2.4], xticks: [0, 10, 20, 30], yticks: [], xlabel: "$t$ (ms)", ylabel: "sent (dashed) and received", pad: { l: 24, r: 88, t: 34, b: 42 }, curves: [{ f: x, cls: "sd pl-dash" }, { f: (t) => x(t - 2), cls: "s0" }] });
      })()),

      /* ---------------- 4. Bandwidth ---------------- */
      divider(P4, { x: [0, 3.2], y: [0, 1.2], curves: [{ f: (f) => (f < 1 ? sinc(f) ** 2 : 0), cls: "none", fill: "f2" }, { f: (f) => sinc(f) ** 2, cls: "s2" }], vlines: [[1, "s1 pl-dash"]] }),

      (() => {
        // the part of the energy of a rectangular pulse below f (in units of 1/tau)
        const N = 6000, E = [0]; for (let k = 1; k <= N; k++) E.push(E[k - 1] + 2 * sinc((k - 0.5) * 12 / N) ** 2 * 12 / N);
        const en = (f) => 100 * E[Math.round(Math.min(1, f / 12) * N)];
        return concept(P4, "Three ways to state a bandwidth", [
          T("The <b>bandwidth</b> $B$ holds most of the energy, which is the area under $|X(f)|^2$. Here: one pulse of the width $\\tau$."),
          DEF([
            ["3 dB", 2, "Half-power bandwidth: $0.44/\\tau$", "Up to where $|X(f)|^2$ falls to one half. Choose it for filters, amplifiers and channels."],
            ["$1/\\tau$", 1, "First-null bandwidth: $1/\\tau$", "Up to the first zero: 90% of the energy. Choose it for a quick estimate of pulses."],
            ["99%", 3, "Occupied bandwidth: about $10/\\tau$", "The band with 99% of the energy or power. Choose it for a radio licence."],
          ], { gap: 12 }),
          T("Half the pulse width always needs two times the bandwidth."),
        ], [
          plot({ h: 244, x: [0, 3.2], y: [0, 1.25], xticks: [[0, "0"], [0.443, "0.44"], [1, "$1/\\tau$"], [2, "$2/\\tau$"], [3, "$3/\\tau$"]], yticks: [], xlabel: "$f$", ylabel: "$|X(f)|^2$", pad: { l: 24, r: 60, t: 24, b: 42 }, grid: false,
            curves: [{ f: (f) => (f < 1 ? sinc(f) ** 2 : 0), cls: "none", fill: "f2", n: 1200 }, { f: (f) => sinc(f) ** 2, cls: "s2" }], dots: [[0.443, 0.5, "f2 s2"], [1, 0, "f1 s1"]], labels: [[0.56, 0.56, "$\\sinc^2(0.44) = ½$", "l", "c2"]] }),
          plot({ h: 244, x: [0, 12], y: [0, 118], xticks: [[1, "$1/\\tau$"], [5, "$5/\\tau$"], [10, "$10/\\tau$"]], yticks: [], xlabel: "$f$", ylabel: "energy below $f$ (%)", pad: { l: 24, r: 60, t: 30, b: 42 }, grid: false,
            curves: [{ f: en, cls: "s3" }], dots: [[1, 90.3, "f1 s1"], [10.16, 99, "f3 s3"]], labels: [[1.4, 76, "90", "l", "c1"], [10.2, 82, "99", "c", "c3"]] }),
        ]);
      })(),

      example(P4, "Example: the bandwidth of a pulse train", "Height <b class='c2'>4 V</b>, width <b class='c1'>0.25 ms</b>, period <b class='c1'>1 ms</b>", "the DC value, $B$, the harmonics below $B$", [
        ["Variables", T("$A = 4$ V, $\\tau = 0.25$ ms, $T_0 = 1$ ms<br>The first zero is at $1/\\tau$, as for one pulse.")],
        ["Equation", rule("\\text{average} = \\text{area of one pulse}/\\text{period}"), "A_0 = \\cH{A}\\dfrac{\\cT{\\tau}}{\\cT{T_0}}, \\qquad \\cT{f_0 = \\dfrac{1}{T_0}}, \\qquad \\cT{B = \\dfrac{1}{\\tau}}"],
        ["Substitute", "A_0 = \\dfrac{4 \\times 0.25}{1}, \\qquad \\cT{B} = \\dfrac{1}{0.00025}\\ \\text{Hz}"],
        ["Calculate", "A_0 = \\cH{1}\\ \\text{V}, \\quad \\cT{f_0 = 1}\\ \\text{kHz}, \\quad \\cT{B = 4}\\ \\text{kHz}"],
        ["ans", T("1 V and 4 kHz. The harmonics at 1, 2 and 3 kHz are below $B$, and the line at 4 kHz is 0.")],
      ], [
        plot({ h: 186, x: [-1.5, 1.5], y: [0, 5.4], xticks: [-1, 0, 1], yticks: [], yaxis: "zero", xlabel: "$t$ (ms)", pad: { l: 14, r: 88, t: 20, b: 42 }, curves: [{ f: (t) => 4 * train(1, 0.25)(t), cls: "s0", n: 2400 }], labels: [[0.17, 4.2, "4 V", "l", "c2"]] }),
        plot({ h: 232, x: [-9.5, 9.5], y: [-0.28, 1.45], xticks: [[-8, "−8"], [-4, "−4"], [0, "0"], [4, "4"], [8, "8"]], yticks: [], yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "two-sided lines (V)", pad: { l: 14, r: 100, t: 28, b: 42 }, curves: [{ f: (f) => sinc(f / 4), cls: "sd pl-dash pl-thin", n: 900 }].concat(comb(range(-9, 9, 1).map((n) => [n, sinc(n / 4)])).map((c) => Object.assign(c, { cls: "s2" }))), dots: [[4, 0, "f1 s1"], [-4, 0, "f1 s1"]] }),
      ], { gap: 10, show: [[1, 4]] }),

      example(P4, "Example: the power that a channel passes", "A square wave of $\\pm A$ is across 1 Ω. A channel passes only the harmonics 1, 3 and 5.", "the part of the power that passes", [
        ["Variables", T("$A_n = 4A/(n\\pi)$ for odd $n$. The square of $\\pm A$ is always $A^2$, so $P = A^2$.")],
        ["Equation", rule("\\text{one sinusoid in 1 Ω: } P = A_n^2/2"), "\\dfrac{P_n}{P} = \\dfrac{\\cH{A_n}^2/2}{A^2} = \\dfrac{16A^2}{n^2\\pi^2}\\cdot\\dfrac{1}{2A^2} = \\dfrac{8}{n^2\\pi^2}"],
        ["Substitute", "\\dfrac{P_1 + P_3 + P_5}{P} = \\dfrac{8}{\\pi^2}\\left(1 + \\dfrac{1}{3^2} + \\dfrac{1}{5^2}\\right)"],
        ["Calculate", "0.811 + 0.090 + 0.032"],
        ["ans", T("93.3% of the power passes")],
      ], plot({ x: [0, 2], y: [-1.5, 1.75], xticks: [[0, "0"], [1, "$T_0$"], [2, "$2T_0$"]], yticks: [[-1, "$-A$"], [1, "$A$"]], xlabel: "$t$", pad: { l: 58, r: 60, t: 34, b: 42 }, ylabel: "input and output",
        curves: [{ f: square, cls: "sd pl-dash", n: 2400 }, { f: squareSum(5), cls: "s2", n: 1200 }] }), { gap: 14 }),

      example(P4, "Example: a square wave through a channel", "<b class='c2'>±5 V</b> at <b class='c1'>2 kHz</b>, across 1 Ω. A channel passes up to <b class='c1'>11 kHz</b>.", "the power that passes", [
        ["Variables", T("$A = 5$ V, $f_0 = 2$ kHz, limit 11 kHz")],
        ["Equation", "\\cT{f = nf_0}, \\; n \\text{ odd}, \\qquad P = \\cH{A}^2/R", rule("A_n = 4A/(n\\pi)"), "P_n/P = (A_n^2/2)/A^2 = 8/(n\\pi)^2"],
        ["Substitute", "\\cT{f = 2,\\ 6,\\ 10,\\ 14}\\ \\text{kHz}: \\text{ 14 kHz is stopped}", "\\dfrac{8}{\\pi^2}\\left(1 + \\dfrac{1}{9} + \\dfrac{1}{25}\\right) = 0.933"],
        ["Calculate", "0.933 \\times 5^2/1 = 0.933 \\times 25\\ \\text{W}"],
        ["ans", T("23.3 W, which is 93.3% of 25 W")],
      ], [
        plot({ h: 196, x: [0, 1], y: [-7, 8.6], xticks: [0, 0.5, 1], yticks: [[-5, "−5"], [5, "5"]], xlabel: "$t$ (ms)", pad: { l: 44, r: 88, t: 20, b: 42 }, curves: [{ f: (t) => 5 * square(2 * t), cls: "sd pl-dash pl-thin", n: 2400 }, { f: (t) => 5 * squareSum(5)(2 * t), cls: "s2", n: 1200 }] }),
        lineFig([[2, 6.37, "6.37"], [6, 2.12, "2.12"], [10, 1.27, "1.27   "], [14, 0.91, "0.91"]], { h: 216, x: [0, 15.5], unit: "kHz", name: "Amplitude (V)", more: { vlines: [[11, "s1 pl-dash"]] } }),
      ], { gap: 11, show: [[0, 5]] }),

      concept(P4, "Pulses for data: rectangular or sinc", [
        DEF([
          ["$R_b$", 1, "Rectangular pulse: $B = R_b$", "The width is $T_b$, so the first null is at $1/T_b = R_b$. It is easy to make. Choose it for a short cable, where bandwidth is cheap."],
          ["$R_b/2$", 1, "Sinc pulse: $B = R_b/2$", "It is 0 in the middle of all the other bits, so the bits do not disturb each other. Its zeros are $T_b$ apart: $2W = R_b$. Choose a pulse close to it for a radio channel."],
        ], { rowh: 190, gap: 14 }),
      ], [
        pair(196, { x: [-2.6, 2.6], y: [-0.35, 1.3], yaxis: "zero", curves: [{ f: box(1), cls: "s0", n: 2400 }] }, { x: [-2.6, 2.6], y: [-0.35, 1.3], yaxis: "zero", curves: [{ f: (f) => sinc(f), cls: "s2", fill: "f2", n: 900 }], dots: [[1, 0, "f1 s1"]], labels: [[1.06, 0.12, "$R_b$", "bl", "c1"]] }),
        pair(196, { x: [-2.6, 2.6], y: [-0.35, 1.3], yaxis: "zero", curves: [{ f: (t) => sinc(t - 1), cls: "sd pl-dash pl-thin", n: 900 }, { f: (t) => sinc(t), cls: "s0", n: 900 }] }, { x: [-2.6, 2.6], y: [-0.35, 1.3], yaxis: "zero", curves: [{ f: box(1), cls: "s2", fill: "f2", n: 2400 }], dots: [[0.5, 0, "f1 s1"]], labels: [[0.6, 0.12, "$R_b/2$", "bl", "c1"]] }),
      ], { top: [T("A data signal sends $R_b$ bits per second. Each bit lasts $T_b = 1/R_b$.")],
        bottom: [T("One of 64 messages has $\\log_2 64 = 6$ bits, because $2^6 = 64$. One message every $T$ seconds then needs $R_b = 6/T$.")] }),

      example(P4, "Example: the band of a data signal", "One of <b>64</b> messages every <b class='c1'>3 ms</b>", "$B$ with rectangular and with sinc pulses", [
        ["Variables", T("64 messages, $T = 0.003$ s")],
        ["Equation", "\\text{bits} = \\log_2 64, \\qquad \\cT{R_b} = \\dfrac{\\text{bits}}{T}", rule("\\text{rect: 0 at } 1/T_b, \\;\\; \\text{sinc: ends at } \\tfrac{1}{2T_b}"), "\\cT{B_{\\text{rect}} = 1/T_b = R_b}, \\quad \\cT{B_{\\text{sinc}} = R_b/2}"],
        ["Substitute", "\\log_2 64 = 6\\ \\text{bits}, \\qquad \\cT{R_b} = \\dfrac{6}{0.003}"],
        ["Calculate", "\\cT{R_b = 2000}\\ \\text{bit/s}, \\quad \\cT{B = 2000}\\ \\text{or}\\ \\cT{1000}"],
        ["ans", T("Rectangular: 2 kHz. Sinc: 1 kHz.")],
      ], plot({ x: [0, 3.4], y: [-0.4, 1.75], xticks: [0, 1, 2, 3], yticks: [], xlabel: "$t$ (ms)", ylabel: "one message: 6 bits", pad: { l: 24, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => ([1, 0, 1, 1, 0, 1][Math.floor(t * 2)] || 0), cls: "s0", n: 2400 }],
        labels: ["1", "0", "1", "1", "0", "1"].map((b, k) => [k * 0.5 + 0.25, 1.08, b, "b", "c1"]), spans: [[1, 1.5, 0.45, 1, "$T_b$"]] })),

      example(P4, "Example: how many messages fit", "A channel of <b class='c1'>4 kHz</b>. Each message is one of <b>256</b>.", "the messages per second", [
        ["Variables", T("$B = 4000$ Hz, 256 messages")],
        ["Equation", rule("\\text{rect: 0 at } 1/T_b, \\;\\; \\text{sinc: ends at } \\tfrac{1}{2T_b}"), "\\cT{R_b = 1/T_b = B} \\;\\text{(rect)}, \\quad \\cT{R_b = 2B} \\;\\text{(sinc)}", "\\text{messages per second} = \\cT{R_b}/\\log_2 256"],
        ["Substitute", "\\log_2 256 = 8\\ \\text{bits}, \\qquad \\dfrac{4000}{8} \\;\\text{and}\\; \\dfrac{2 \\times 4000}{8}"],
        ["Calculate", "500 \\;\\text{and}\\; 1000"],
        ["ans", T("500 per second, or 1000 with sinc")],
      ], [
        plot({ h: 200, x: [-11, 11], y: [-0.3, 1.45], xticks: [[-4, "−4"], [0, "0"], [4, "4"], [8, "8"]], yticks: [], yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "4000 bit/s", pad: { l: 14, r: 100, t: 24, b: 42 }, curves: [{ f: (f) => sinc(f / 4), cls: "s2", fill: "f2", n: 900 }] }),
        plot({ h: 200, x: [-11, 11], y: [-0.3, 1.45], xticks: [[-4, "−4"], [0, "0"], [4, "4"], [8, "8"]], yticks: [], yaxis: "zero", xlabel: "$f$ (kHz)", ylabel: "8000 bit/s", pad: { l: 14, r: 100, t: 24, b: 42 }, curves: [{ f: box(8), cls: "s2", fill: "f2", n: 2400 }] }),
      ]),

      practice(P4, "Practice: the pulses of a level sensor", "A level sensor in a water tank sends pulses of 10 V. Each pulse lasts 0.2 ms, and the sensor sends 1000 pulses per second. What does a DC voltmeter show? How wide must the cable channel be for the first-null bandwidth, and how many harmonics lie below it?", [
        ["Variables", T("$A = 10$ V, $\\tau = 0.2$ ms, $T_0 = 1$ ms")],
        ["Equation", rule("\\text{average} = \\text{area of one pulse}/\\text{period}"), "A_0 = \\cH{A}\\dfrac{\\cT{\\tau}}{\\cT{T_0}}, \\qquad \\cT{B = \\dfrac{1}{\\tau}}, \\qquad \\cT{f_0 = \\dfrac{1}{T_0}}"],
        ["Substitute", "A_0 = 10 \\times \\dfrac{0.2}{1}, \\qquad \\cT{B} = \\dfrac{1}{0.0002}"],
        ["Calculate", "A_0 = \\cH{2}\\ \\text{V}, \\quad \\cT{B = 5}\\ \\text{kHz}, \\quad \\cT{f_0 = 1}\\ \\text{kHz}"],
        ["ans", T("2 V and 5 kHz. Four harmonics:<br>1, 2, 3 and 4 kHz")],
      ], plot({ h: 300, x: [0, 2.6], y: [0, 12.6], xticks: [[0.2, "0.2"], 1, 2], yticks: [[10, "10"]], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", curves: [{ f: (t) => (frac(t) < 0.2 ? 10 : 0), cls: "s0", n: 2400 }] }), { gap: 10 }),

      practice(P4, "Practice: a clock signal through a long cable", "A clock signal is a square wave of ±5 V at 3 kHz across 1 Ω. A long cable passes only frequencies below 10 kHz. Which harmonics reach the receiver, and how many watts do they carry? Does the receiver still see sharp edges?", [
        ["Variables", T("$A = 5$ V, $f_0 = 3$ kHz, limit 10 kHz")],
        ["Equation", "\\cT{f = nf_0}, \\; n \\text{ odd}, \\qquad P = \\cH{A}^2/R", "P_n/P = (A_n^2/2)/A^2 = 8/(n\\pi)^2"],
        ["Substitute", "\\cT{f = 3,\\ 9,\\ 15}\\ \\text{kHz}: \\text{ 15 kHz is stopped}"],
        ["Calculate", "8/\\pi^2 = 0.811, \\qquad 8/(3\\pi)^2 = 0.090", "(0.811 + 0.090) \\times 25\\ \\text{W} = 22.5\\ \\text{W}"],
        ["ans", T("3 and 9 kHz, 22.5 W. No: sharp edges need the high harmonics.")],
      ], plot({ h: 300, x: [0, 1], y: [-7, 8.6], xticks: [0, 0.5, 1], yticks: [[-5, "−5"], [5, "5"]], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", curves: [{ f: (t) => 5 * square(3 * t), cls: "s0", n: 2400 }] }), { gap: 8 }),

      practice(P4, "Practice: the data link of an electricity meter", "An electricity meter sends one of 256 different messages every 2 ms. The only free radio channel is 3 kHz wide. Can the meter use rectangular pulses? Can it use sinc pulses?", [
        ["Variables", T("256 messages, $T = 2$ ms<br>The channel has 3 kHz.")],
        ["Equation", rule("\\text{rect: 0 at } 1/T_b, \\;\\; \\text{sinc: ends at } \\tfrac{1}{2T_b}"), "\\cT{R_b} = \\dfrac{\\log_2 256}{T}, \\quad \\cT{B_{\\text{rect}} = R_b}, \\quad \\cT{B_{\\text{sinc}} = \\dfrac{R_b}{2}}"],
        ["Substitute", "\\log_2 256 = 8, \\quad \\cT{R_b} = \\dfrac{8}{0.002} = \\cT{4000}\\ \\text{bit/s}"],
        ["Calculate", "\\cT{B_{\\text{rect}} = 4}\\ \\text{kHz} > 3, \\quad \\cT{B_{\\text{sinc}} = 2}\\ \\text{kHz} < 3"],
        ["ans", T("Only sinc pulses fit (2 kHz).")],
      ], plot({ h: 310, x: [0, 2.3], y: [-0.4, 1.75], xticks: [0, 1, 2], yticks: [], xlabel: "$t$ (ms)", ylabel: "one message", pad: { l: 24, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => ([1, 1, 0, 1, 0, 0, 1, 0][Math.floor(t * 4)] || 0), cls: "s0", n: 2400 }] })),

      practice(P4, "Practice: choose the bandwidth", "Three people need a bandwidth: (a) an engineer buys an amplifier for music, (b) a technician quickly chooses a cable for pulses of 10 µs, and (c) a regulator checks that a transmitter stays inside its licensed band. Which definition does each one use, and what is the value for (b)?", [
        ["", T("The 3 dB bandwidth: an amplifier is described by the frequencies where its power falls to one half.")],
        ["", T("The first-null bandwidth: $1/(10 \\times 10^{-6}) = 100$ kHz.")],
        ["", T("The occupied bandwidth: 99% of the power must be inside the licensed band.")],
      ], [
        mini(104, { x: [0, 4], y: [0, 1.25], xlabel: "$f$", curves: [{ f: (f) => 1 / Math.sqrt(1 + Math.pow(f / 2.2, 8)), cls: "s0" }] }),
        mini(104, { x: [0, 4], y: [0, 1.25], curves: [{ f: (t) => (t % 1.6 < 0.4 ? 1 : 0), cls: "s0", n: 2400 }] }),
        mini(104, { x: [0, 4], y: [0, 1.25], xlabel: "$f$", curves: [{ f: (f) => sinc((f - 2) / 0.6) ** 2, cls: "s0", n: 900 }] }),
      ], { labelw: 0, letters: true, rowh: 104, gap: 8 }),

      /* ---------------- 5. Choosing a Fourier tool ---------------- */
      divider(P5, { y: [-1.3, 1.3], stems: [Object.assign({ cls: "1" }, samples(14, (t) => 0.8 * sin(PI * t / 1.3) + 0.3 * sin(2.9 * t), 0.3))], curves: [{ f: (t) => 0.8 * sin(PI * t / 1.3) + 0.3 * sin(2.9 * t), cls: "sd pl-dash pl-thin" }] }),

      (() => {
        const wave = (t) => 0.75 * cos(PI * t) + 0.35 * cos(2 * PI * t + 1), bump = (u) => exp(-2.5 * u * u);
        const per = (f) => bump(f) + bump(f - 2.4) + bump(f + 2.4), p = { l: 6, r: 35, t: 10, b: 4 };
        return concept(P5, "Four Fourier tools", DEF([
          ["1", 1, "Fourier series: a periodic signal", "Lines at $nf_0$. Choose it for harmonics."],
          ["2", 1, "Fourier transform: one pulse or a message", "A continuous curve. Choose it for pulses and filters."],
          ["3", 1, "DTFT (discrete-time Fourier transform): samples", "It repeats every $f_s$, the sampling rate (Chapter 6)."],
          ["4", 1, "DFT (discrete Fourier transform): $N$ samples", "$N$ lines. Instruments calculate it with the FFT (fast Fourier transform)."],
        ], { rowh: 121, gap: 10 }), [
          pair(123, { pad: p, curves: [{ f: wave, cls: "s0" }] }, { pad: p, x: [-3.6, 3.6], y: [0, 1.2], yaxis: "zero", stems: [{ x: [-2.4, -1.2, 1.2, 2.4], y: [0.5, 1, 1, 0.5], cls: "2", arrow: true }] }),
          pair(123, { pad: p, x: [-2, 2], y: [0, 1.3], yaxis: "zero", curves: [{ f: (t) => exp(-3 * t * t), cls: "s0" }] }, { pad: p, x: [-3.6, 3.6], y: [0, 1.2], yaxis: "zero", curves: [{ f: bump, cls: "s2", fill: "f2" }] }),
          pair(123, { pad: p, x: [-2, 2], y: [0, 1.3], yaxis: "zero", stems: [{ x: range(-1.5, 1.5, 0.3), y: range(-1.5, 1.5, 0.3).map((t) => exp(-3 * t * t)), cls: "0" }] }, { pad: p, x: [-3.6, 3.6], y: [0, 1.2], yaxis: "zero", curves: [{ f: per, cls: "s2", fill: "f2" }] }),
          pair(123, { pad: p, stems: [Object.assign({ cls: "0" }, samples(13, wave, 0.3))] }, { pad: p, x: [-3.6, 3.6], y: [0, 1.2], yaxis: "zero", curves: comb(range(-3.4, 3.4, 0.2).map((f) => [f, per(f)])) }),
        ]);
      })(),

      concept(P5, "The FFT in an instrument", [
        T("An instrument stores $N$ samples in a <b>window</b> of the length $T_w$. The DFT treats the window as one period: its lines are $1/T_w$ apart."),
        KEY("\\cT{T_w} = \\dfrac{N}{f_s}, \\qquad \\cT{\\Delta f} = \\dfrac{1}{\\cT{T_w}} = \\dfrac{f_s}{N}"),
        DEF([
          ["$f_s$", 1, "Sampling rate", "The number of samples per second"],
          ["$\\Delta f$", 1, "Frequency resolution", "The gap between two lines of the FFT"],
          ["$T_w$", 1, "A longer window", "Closer lines, but a slower display"],
        ], { gap: 14 }),
        T("A frequency $f$ is on the line number $k = f/\\Delta f$."),
      ], [
        plot({ h: 236, x: [0, 4.4], y: [-1.3, 1.8], xticks: [[0, "0"], [4, "$T_w$"]], yticks: [], grid: false, xlabel: "$t$", pad: { l: 24, r: 60, t: 20, b: 42 }, curves: [{ f: (t) => sin(PI * t), x: [0, 4], cls: "sd pl-dash pl-thin" }], stems: [Object.assign({ cls: "1" }, samples(20, (t) => sin(PI * t), 0.2))], spans: [[0, 4, 1.45, 1, ""]], labels: [[2, 1.5, "$N$ samples", "b", "c1"]] }),
        plot({ h: 236, x: [0, 6.4], y: [0, 1.5], xticks: [[0, "0"], [1, "$\\Delta f$"], [2, "$2\\Delta f$"], [4, "$4\\Delta f$"]], yticks: [], grid: false, xlabel: "$f$", pad: { l: 24, r: 60, t: 20, b: 42 }, stems: [{ x: [2, 4, 6], y: [1, 0.35, 0.2], cls: "2", arrow: true }], curves: comb([[1, 0.05], [3, 0.05], [5, 0.05]]), spans: [[2, 3, 0.62, 1, ""]], labels: [[3.12, 0.64, "$1/T_w$", "l", "c1"]] }),
      ]),

      example(P5, "Example: a power-quality analyser", "The window has <b class='c1'>10 cycles</b> of 50 Hz, with <b class='c1'>10 240</b> samples per second.", "$N$, $\\Delta f$, the line of 150 Hz", [
        ["Variables", T("$f_0 = 50$ Hz, $f_s = 10\\,240$ per second")],
        ["Equation", "\\cT{T_w} = 10 \\times 1/f_0, \\qquad N = f_s\\cT{T_w}", "\\cT{\\Delta f} = 1/\\cT{T_w}, \\qquad k = f/\\cT{\\Delta f}"],
        ["Substitute", "\\cT{T_w} = \\dfrac{10}{50} = \\cT{0.2}\\ \\text{s}, \\quad N = 10\\,240 \\times \\cT{0.2}"],
        ["Calculate", "N = 2048, \\;\\; \\cT{\\Delta f} = \\dfrac{1}{0.2} = \\cT{5}\\ \\text{Hz}, \\;\\; k = \\dfrac{150}{5}"],
        ["ans", T("2048 samples, 5 Hz, and line 30.<br>The harmonic $n$ is on the line $10n$.")],
      ], [
        plot({ h: 200, x: [0, 220], y: [-1.3, 1.7], xticks: [0, 100, 200], yticks: [], xlabel: "$t$ (ms)", ylabel: "10 cycles", pad: { l: 24, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => 0.85 * sin(0.1 * PI * t) + 0.25 * sin(0.3 * PI * t), x: [0, 200], cls: "s0", n: 1600 }] }),
        lineFig([[10, 1, ""], [30, 0.3, ""], [50, 0.16, ""]], { h: 200, x: [0, 62], unit: "", name: "Line number $k$", ticks: [0, 10, 30, 50], t: 48 }),
      ], { show: [[1, 5]] }),

      { kind: "concept", part: P5, title: "Choose the instrument",
        blocks: [TB(["Instrument", "It shows", "Strengths", "Limits"], [
          ["Oscilloscope", "$x(t)$ against time", "Shape, peaks, timing, short events", "Small harmonics are hard to see."],
          ["Spectrum analyser", "$|X(f)|$ in dB", "Weak signals next to strong ones", "It shows no phase. It is made for radio, not for 50 Hz."],
          ["Power-quality analyser", "Each harmonic, in % of the fundamental", "Three phases, up to the harmonic 50, for days", "It stops at a few kHz."],
          ["FFT of an oscilloscope", "The DFT of the stored samples", "A quick look with one instrument", "It misses weak signals."],
        ], { full: true, widths: [220, 250, 330, 320] }),
        T("Choose the oscilloscope for a waveform, the spectrum analyser for radio signals, and the power-quality analyser for harmonics in a power system.")] },

      practice(P5, "Practice: two frequencies close together", "A generator starts to oscillate at 50.5 Hz while the grid stays at 50 Hz. An analyser must show the two frequencies on two different lines. How long must its window be at least, and how many cycles of 50 Hz is that? Why is the display now slow?", [
        ["Variables", T("$\\Delta f = 50.5 - 50 = 0.5$ Hz, $f_0 = 50$ Hz")],
        ["Equation", "\\cT{\\Delta f} = \\dfrac{1}{\\cT{T_w}} \\;\\Rightarrow\\; \\cT{T_w} = \\dfrac{1}{\\cT{\\Delta f}}, \\quad \\text{cycles} = f_0\\cT{T_w}"],
        ["Substitute", "\\cT{T_w} = \\dfrac{1}{0.5}, \\qquad \\text{cycles} = 50 \\times 2"],
        ["Calculate", "\\cT{T_w = 2}\\ \\text{s}, \\qquad 100\\ \\text{cycles}"],
        ["ans", T("2 s, or 100 cycles. Each new picture needs 2 s of samples.")],
      ], lineFig([[50, 1, ""], [50.5, 0.75, ""]], { h: 290, x: [49.2, 51.2], name: "What the display must show", t: 60 })),

      selfStudy(practice(P5, "Practice: which window is better?", "An oscilloscope takes 10 240 samples per second. A student calculates one FFT with 4096 samples and one with 1000 samples. On which lines does the third harmonic of 50 Hz fall in each case? Which FFT should the student use?", [
        ["Variables", T("$f_s = 10\\,240$ per second, $f = 150$ Hz")],
        ["Equation", "\\cT{\\Delta f} = \\dfrac{f_s}{N}, \\qquad k = \\dfrac{f}{\\cT{\\Delta f}}"],
        ["Substitute", "\\cT{\\Delta f} = \\dfrac{10\\,240}{4096} = \\cT{2.5}, \\quad \\dfrac{10\\,240}{1000} = \\cT{10.24}\\ \\text{Hz}"],
        ["Calculate", "k = \\dfrac{150}{2.5} = 60, \\qquad k = \\dfrac{150}{10.24} = 14.6"],
        ["ans", T("4096 samples: on line 60. With 1000 samples, it falls between two lines.")],
      ], [
        [[[60, 1, ""]], { x: [56, 64], name: "4096 samples" }, [56, 58, 60, 62, 64]],
        // the lines of a sinusoid that stands at k = 14.648
        [range(12, 17, 1).map((k) => [k, abs(sinc(k - 14.648)), ""]), { x: [11, 18], name: "1000 samples" }, range(12, 17, 1)],
      ].map(([ls, o, ticks]) => {
        const fig = (l, t) => lineFig(l, Object.assign({ h: 170, max: 1, unit: "", t: 48, ticks: t, more: { xlabel: "$k$" } }, o));
        return DRAW(fig([], []), fig(ls, ticks), { step: 5 });
      }), { gap: 14 })),

      practice(P5, "Practice: four statements", "A student writes: (a) a periodic current has a continuous spectrum, (b) one lightning surge has a continuous spectrum, (c) a pulse of double height needs double bandwidth, and (d) an FFT with a longer window has lines farther apart. Which statements are wrong, and why?", [
        ["", T("Wrong: a periodic signal has lines at $nf_0$ only.")],
        ["", T("Right: a surge is not periodic, so it has no lines.")],
        ["", T("Wrong: the first zero $1/\\tau$ depends on the width only.")],
        ["", T("Wrong: $\\Delta f = 1/T_w$, so the lines are closer together.")],
      ], [
        mini(82, { curves: [{ f: (t) => peaks(t / 1.6), cls: "s0", n: 1600 }] }),
        mini(82, { y: [0, 1.3], curves: [{ f: (t) => (t < 0.5 ? 0 : 1.5 * (exp(-(t - 0.5) / 0.9) - exp(-(t - 0.5) / 0.08))), cls: "s0", n: 1200 }] }),
        mini(82, { y: [0, 1.3], curves: [{ f: (t) => (t > 0.6 && t < 1.2 ? 0.55 : t > 2.4 && t < 3 ? 1.1 : 0), cls: "s0", n: 2400 }] }),
        mini(82, { curves: [{ f: (t) => cos(TAU * t), cls: "s0" }] }),
      ], { labelw: 0, letters: true, rowh: 82, gap: 8 }),

      practice(P5, "Practice: choose the instrument", "A factory has three tasks: (a) find out in one week which machines take a current that is not a sine, (b) find out why the 450 MHz radio link loses data when a new machine runs, and (c) find out why a relay trips when a large motor starts. Which instrument is the right one for each task?", [
        ["", T("Power-quality analyser: it records the harmonics of each current for days.")],
        ["", T("Spectrum analyser: it shows a weak interfering signal next to 450 MHz.")],
        ["", T("Oscilloscope: it stores the shape of the short voltage dip.")],
      ], [
        mini(104, { curves: [{ f: (t) => blocks(t / 1.8), cls: "s0", n: 2400 }] }),
        mini(104, { y: [0, 1.3], xlabel: "$f$", curves: [{ f: (f) => 0.08 + exp(-Math.pow((f - 1.8) / 0.12, 2)) + 0.3 * exp(-Math.pow((f - 2.5) / 0.1, 2)), cls: "s0", n: 1200 }] }),
        mini(104, { curves: [{ f: (t) => (t > 1.2 && t < 2.4 ? 0.45 : 1) * sin(5 * PI * t), cls: "s0", n: 1600 }] }),
      ], { labelw: 0, letters: true, rowh: 104, gap: 8 }),

      /* ---------------- 6. Modulation ---------------- */
      divider(P6, { curves: [{ f: (t) => 0.75 + 0.35 * cos(PI * t / 2 - 0.6), cls: "sd pl-dash" }, { f: (t) => -0.75 - 0.35 * cos(PI * t / 2 - 0.6), cls: "sd pl-dash" }, { f: (t) => (0.75 + 0.35 * cos(PI * t / 2 - 0.6)) * cos(7 * PI * t), cls: "s2", n: 1800 }] }),

      concept(P6, "A carrier moves the spectrum", [
        KEY("m(t)\\cos(2\\pi\\cT{f_c}t) \\leftrightarrow \\tfrac{1}{2}M(f - \\cT{f_c}) + \\tfrac{1}{2}M(f + \\cT{f_c})"),
        FL([
          ["Split", "\\cos(2\\pi\\cT{f_c}t) = \\tfrac{1}{2}e^{j2\\pi\\cT{f_c}t} + \\tfrac{1}{2}e^{-j2\\pi\\cT{f_c}t}"],
          ["Shift", "\\int m(t)\\,e^{j2\\pi\\cT{f_c}t}e^{-j2\\pi ft}\\,dt", "= \\int m(t)\\,e^{-j2\\pi(f - \\cT{f_c})t}\\,dt = M(f - \\cT{f_c})"],
          ["Add", T("The other half moves to $-f_c$. Each copy is half as high.")],
        ], { labelw: 100, gap: 14, frag: false }),
        T("This is the <b>modulation theorem</b>. $m(t)$ is the message, $f_c$ is the <b>carrier frequency</b>, and the multiplier is the <b>modulator</b>."),
      ], [
        W("mixer", { w: FW, h: 126, in: "$m(t)$", lo: "$\\cos(2\\pi f_c t)$", out: "$x(t)$" }),
        mini(164, { x: [-6.4, 6.4], y: [0, 1.3], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 18, b: 38 }, xticks: [[0, "0"]], curves: [{ f: tri, cls: "s2", fill: "f2", n: 1200 }], labels: [[0.8, 1, "$M(f)$", "l", "c2"]] }),
        mini(164, { x: [-6.4, 6.4], y: [0, 1.3], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 18, b: 44 }, xticks: [[-4.5, "$-f_c$"], [0, "0"], [4.5, "$f_c$"]], curves: [{ f: (f) => 0.5 * tri(f - 4.5) + 0.5 * tri(f + 4.5), cls: "s2", fill: "f2", n: 1200 }], labels: [[0.4, 1.1, "$X(f)$", "l", "c2"]] }),
      ]),

      concept(P6, "Sidebands and bandwidth", [
        DEF([
          ["$W$", 1, "Baseband signal: the message", "Around $f = 0$, up to the highest frequency $W$"],
          ["$2W$", 1, "Bandpass signal: after the modulator", "From $f_c - W$ to $f_c + W$: two times the band"],
          ["USB", 2, "Upper sideband", "The part above $f_c$"],
          ["LSB", 4, "Lower sideband", "The part below $f_c$, in mirror image"],
        ], { gap: 14 }),
        T("The carrier has two lines of the height $A/2$. So a message line at $f_m$ moves to $f_c \\pm f_m$, with $A/2$ times its height:"),
        KEY("A\\,m(t)\\cos(2\\pi\\cT{f_c}t) \\leftrightarrow \\tfrac{\\cH{A}}{2}M(f - \\cT{f_c}) + \\tfrac{\\cH{A}}{2}M(f + \\cT{f_c})"),
      ], [
        plot({ h: 236, x: [-2.4, 7.6], y: [0, 1.4], xticks: [[-2, "$-W$"], [0, ""], [2, "$W$"]], yticks: [], grid: false, yaxis: "zero", xlabel: "$f$", ylabel: "$M(f)$", pad: { l: 14, r: 50, t: 24, b: 42 }, curves: [{ f: (f) => tri(f / 2), cls: "s2", fill: "f2", n: 1200 }] }),
        plot({ h: 250, x: [-2.4, 7.6], y: [-0.22, 1.4], xaxis: "zero", xticks: [[2.8, "$f_c - W$"], [6.8, "$f_c + W$"]], yticks: [], grid: false, yaxis: "zero", xlabel: "$f$", ylabel: "$X(f)$, positive side", pad: { l: 14, r: 50, t: 24, b: 42 },
          curves: [{ f: (f) => 0.7 * tri((f - 4.8) / 2), x: [2.8, 4.8], cls: "s4", fill: "f4" }, { f: (f) => 0.7 * tri((f - 4.8) / 2), x: [4.8, 6.8], cls: "s2", fill: "f2" }].concat(comb([[4.8, 0.85]], "sd")), labels: [[3.7, 0.5, "LSB", "r", "c4"], [5.9, 0.5, "USB", "l", "c2"]], spans: [[2.8, 6.8, -0.14, 1, ""]] }),
      ]),

      example(P6, "Example: the lines after a modulator", "$m(t) = 4\\cos(20\\pi t) + 2\\cos(50\\pi t)$, carrier $3\\cos(200\\pi t)$", "the lines of $X(f)$", [
        ["Variables", T("$M(f)$, half of each amplitude:<br>2 at ±10 Hz and 1 at ±25 Hz<br>$A = 3$, $f_c = 100$ Hz")],
        ["Equation", "\\cT{f = \\pm f_c \\pm f_m}", "\\cH{\\text{height of } X = \\tfrac{A}{2} \\times \\text{height of } M}"],
        ["Substitute", "\\cT{100 \\pm 10}: \\cH{1.5 \\times 2}, \\qquad \\cT{100 \\pm 25}: \\cH{1.5 \\times 1}"],
        ["Calculate", "\\cH{3}\\ \\text{at}\\ \\cT{90, 110\\ \\text{Hz}}, \\qquad \\cH{1.5}\\ \\text{at}\\ \\cT{75, 125\\ \\text{Hz}}"],
        ["ans", T("The same four lines at negative $f$. Bandwidth: 125 − 75 = 50 Hz.")],
      ], [
        lineFig([[-25, 1], [-10, 2], [10, 2], [25, 1]], { h: 206, x: [-33, 33], name: "$M(f)$" }),
        lineFig([[75, 1.5], [90, 3], [110, 3], [125, 1.5]], { h: 216, x: [66, 134], name: "$X(f)$, positive side" }),
      ], { show: [[1, 4]] , gap: 14 }),

      example(P6, "Example: find the carrier from the spectrum", "$M(f)$: <b class='c2'>4</b> at <b class='c1'>±5 kHz</b>. $X(f)$: <b class='c2'>6</b> at <b class='c1'>±45</b> and <b class='c1'>±55 kHz</b>.", "the carrier $A\\cos(2\\pi f_c t)$", [
        ["Variables", T("$f_m = 5$ kHz, lines at 45 and 55 kHz")],
        ["Equation", "\\cT{f_c + f_m = 55}, \\;\\; \\cT{f_c - f_m = 45}, \\;\\; \\cH{\\tfrac{A}{2} \\times 4 = 6}"],
        ["Substitute", "\\cT{f_c = \\dfrac{45 + 55}{2}}, \\qquad \\cH{A = \\dfrac{2 \\times 6}{4}}"],
        ["Calculate", "\\cT{f_c = 50}\\ \\text{kHz}, \\qquad \\cH{A = 3}"],
        ["ans", T("The carrier is $3\\cos(2\\pi \\cdot 50\\,000t)$.")],
      ], [
        lineFig([[-5, 4], [5, 4]], { h: 206, x: [-14, 14], unit: "kHz", name: "$M(f)$", max: 5 }),
        lineFig([[45, 6], [55, 6]], { h: 216, x: [36, 64], unit: "kHz", name: "$X(f)$, positive side", more: { vlines: [[50, "s1 pl-dash"]] } }),
      ]),

      selfStudy(example(P6, "Example: a squared cosine on a carrier", "$x(t) = \\cos^2(100\\pi t)\\cos(800\\pi t)$", "the one-sided spectrum", [
        ["Variables", rule("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"), "\\cos^2(100\\pi t) = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos(200\\pi t)", T("Message: DC and 100 Hz. $f_c = 400$ Hz.")],
        ["Equation", "\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"],
        ["Substitute", "\\tfrac{1}{2}\\cos(800\\pi t) + \\tfrac{1}{2}\\cos(200\\pi t)\\cos(800\\pi t)"],
        ["Calculate", "x = \\cH{\\tfrac{1}{2}}\\cos(\\cT{800\\pi}t) + \\cH{\\tfrac{1}{4}}\\cos(\\cT{600\\pi}t)", "\\quad\\;\\; +\\ \\cH{\\tfrac{1}{4}}\\cos(\\cT{1000\\pi}t)"],
        ["ans", T("0.5 at 400 Hz, 0.25 at 300, 500 Hz")],
      ], [
        plot({ h: 200, x: [0, 22], y: [-1.2, 1.6], xticks: [0, 10, 20], yticks: [], xlabel: "$t$ (ms)", ylabel: "$x(t)$", pad: { l: 24, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => cos(0.1 * PI * t) ** 2, cls: "sd pl-dash pl-thin" }, { f: (t) => -(cos(0.1 * PI * t) ** 2), cls: "sd pl-dash pl-thin" }, { f: (t) => cos(0.1 * PI * t) ** 2 * cos(0.8 * PI * t), cls: "s0", n: 1600 }] }),
        F(5, lineFig([[300, 0.25, "0.25"], [400, 0.5, "0.5"], [500, 0.25, "0.25"]], { h: 220, x: [220, 580] })),
      ]), { gap: 10 }),

      example(P6, "Example: a pulse on a carrier", "A pulse of <b class='c1'>0.5 ms</b> multiplies a carrier at <b class='c1'>100 kHz</b>.", "the null-to-null bandwidth", [
        ["Variables", T("$\\tau = 0.5$ ms, $f_c = 100$ kHz<br>Null-to-null: from the first zero below $f_c$ to the first zero above it")],
        ["Equation", rule("\\text{pulse: } A\\tau\\,\\sinc(f\\tau), \\text{ 0 at } f = \\pm 1/\\tau"), "\\text{on the carrier: 0 at } \\cT{f_c \\pm \\tfrac{1}{\\tau}}, \\quad \\cT{B = \\dfrac{2}{\\tau}}"],
        ["Substitute", "\\cT{\\dfrac{1}{\\tau}} = \\dfrac{1}{0.0005} = \\cT{2}\\ \\text{kHz}, \\qquad \\cT{B} = 2 \\times \\cT{2}"],
        ["Calculate", "\\cT{100 - 2 = 98}\\ \\text{kHz}, \\qquad \\cT{100 + 2 = 102}\\ \\text{kHz}"],
        ["ans", T("$B = 4$ kHz, from 98 to 102 kHz")],
      ], [
        mini(176, { x: [-0.5, 1.5], y: [-1.2, 1.9], xlabel: "$t$", curves: [{ f: (t) => (t > 0 && t < 1 ? cos(22 * PI * t) : 0), cls: "s0", n: 2400 }], spans: [[0, 1, 1.3, 1, "$\\tau = 0.5$ ms"]] }),
        plot({ h: 236, x: [93, 107], y: [0, 1.35], xticks: [[98, "98"], [102, "102"]], yticks: [], grid: false, xlabel: "$f$ (kHz)", ylabel: "$|X(f)|$", pad: { l: 14, r: 100, t: 28, b: 42 }, curves: [{ f: (f) => abs(sinc((f - 100) / 2)), cls: "s2", fill: "f2", n: 1200 }], spans: [[98, 102, 0.12, 1, ""]], labels: [[102.3, 0.5, "$2/\\tau$", "l", "c1"]] }),
      ], { gap: 16, show: [[1, 4]] }),

      concept(P6, "A filter multiplies the spectrum", [
        KEY("Y(f) = \\cR{H(f)}\\,X(f)"),
        DEF([
          ["$H(f)$", 3, "Frequency response", "The gain and the phase shift for a sinusoid at $f$"],
          ["$|H|$", 2, "Amplitudes multiply", "A line of 10 and a gain of 0.2 give a line of 2."],
          ["$\\angle H$", 4, "Phases add", "The filter shifts the phase of each line by $\\angle H(f)$."],
        ], { gap: 14 }),
        T("Each line passes the filter on its own. An <b>ideal low-pass filter</b> has the gain 1 below its <b>cutoff</b> $f_{\\text{cut}}$, and 0 above it."),
      ], (() => {
        const X = [[0.6, 1], [1.5, 0.75], [2.4, 0.5], [3.3, 0.35]], ax = { x: [0, 4], y: [0, 1.3], xlabel: "$f$" };
        const st = (ls) => [{ x: ls.map((l) => l[0]), y: ls.map((l) => l[1]), cls: "2", arrow: true }];
        return [
          mini(164, Object.assign({ stems: st(X), labels: [[0.1, 1.36, "$X(f)$", "tl"]] }, ax)),
          mini(164, Object.assign({ curves: [{ f: (f) => (f < 1.95 ? 1 : 0), cls: "s3", fill: "f3", n: 2400 }], labels: [[2.15, 0.95, "$H(f)$", "l", "c3"]], pad: { l: 10, r: 40, t: 18, b: 38 }, xticks: [[1.95, "$f_{\\text{cut}}$"]] }, ax)),
          mini(164, Object.assign({ stems: st(X.slice(0, 2)), labels: [[0.1, 1.36, "$Y(f)$", "tl"]] }, ax)),
        ];
      })()),

      example(P6, "Example: make a DC voltage from a digital output", "A square wave from 0 to 5 V at 1 kHz: <b class='c2'>2.5 V</b> DC, and $4 \\times 2.5/\\pi =$ <b class='c2'>3.18 V</b> at <b class='c1'>1 kHz</b>. The filter has $R = 1$ kΩ and $C = 1.6$ µF.", "the output", [
        ["Variables", T("$Z_C = 1/(j2\\pi fC)$: the impedance of $C$<br>$RC = 1000 \\times 1.6 \\times 10^{-6} = 0.0016$ s")],
        ["Equation", "H(f) = \\dfrac{Z_C}{R + Z_C} = \\dfrac{1}{1 + j2\\pi fRC}", "|H(f)| = 1/\\sqrt{1 + (2\\pi fRC)^2}"],
        ["Substitute", "2\\pi fRC = 2\\pi \\times \\cT{1000} \\times 0.0016 = 10.05"],
        ["Calculate", "|H(1000)| = 1/\\sqrt{1 + 10.05^2} = 0.099", "\\cH{3.18} \\times 0.099 = \\cH{0.315}\\ \\text{V}, \\qquad H(0) = 1"],
        ["ans", T("2.5 V DC, and only 0.315 V at 1 kHz")],
      ], [W("rcLow", { w: FW, h: 146 }), plot({ h: 244, x: [0, 2.3], y: [0, 6.6], xticks: [0, 1, 2], yticks: [[2.5, "2.5"], [5, "5"]], xlabel: "$t$ (ms)", ylabel: "input and output (V)",
        curves: [{ f: (t) => 2.5 + 2.5 * square(t), cls: "sd pl-dash", n: 2400 }, { f: (t) => { let v = 2.5; for (let n = 1; n <= 41; n += 2) { const w = TAU * n * 1.6; v += 10 / (n * PI) * sin(TAU * n * t - Math.atan(w)) / Math.hypot(1, w); } return v; }, cls: "s2" }] })], { gap: 10, show: [[1, 4]] }),

      concept(P6, "Coherent demodulation", [
        T("The receiver multiplies $x(t)$ by the same carrier again."),
        FL([
          ["Multiply", rule("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"), "x(t)\\cos(2\\pi\\cT{f_c}t) = m(t)\\cos^2(2\\pi\\cT{f_c}t)", "= \\tfrac{1}{2}m(t) + \\tfrac{1}{2}m(t)\\cos(2\\pi\\,\\cT{2f_c}\\,t)"],
          ["Filter", T("The message ends at $W$. The copies start at $2f_c - W$. A cutoff $f_{\\text{cut}}$ between them keeps only the message.")],
          ["ans", T("The output is $m(t)/2$.")],
        ], { labelw: 112, gap: 16, frag: false }),
        KEY("\\cT{W} < f_{\\text{cut}} < \\cT{2f_c - W}"),
        T("Both carriers need the same frequency and phase (Chapter 4)."),
      ], [
        W("mixer", { w: FW, h: 126, in: "$x(t)$", lo: "$\\cos(2\\pi f_c t)$", lpf: "Filter", out: "$\\tfrac{1}{2}m(t)$" }),
        mini(164, { x: [-11.6, 11.6], y: [0, 0.75], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 18, b: 38 }, xticks: [[-10, "$-2f_c$"], [0, "0"], [10, "$2f_c$"]], curves: [{ f: (f) => 0.5 * tri(f) + 0.25 * tri(f - 10) + 0.25 * tri(f + 10), cls: "s2", fill: "f2", n: 2400 }, { f: (f) => (abs(f) < 4 ? 0.62 : 0), cls: "s3 pl-dash pl-thin", n: 2400 }], labels: [[4.3, 0.62, "filter", "l", "c3"]] }),
        mini(164, { x: [-11.6, 11.6], y: [0, 0.75], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 18, b: 38 }, xticks: [[-1, ""], [0, "0"], [1, ""]], curves: [{ f: (f) => 0.5 * tri(f), cls: "s2", fill: "f2", n: 2400 }], labels: [[1.4, 0.5, "$\\tfrac{1}{2}M(f)$", "l", "c2"]] }),
      ]),

      example(P6, "Example: demodulate one tone", "$x(t) = 2\\cos(2000\\pi t)\\cos(40\\,000\\pi t)$. Filter cutoff: <b class='c1'>5 kHz</b>", "the output $y(t)$", [
        ["Variables", T("$m(t) = 2\\cos(2000\\pi t)$, $f_c = 20$ kHz")],
        ["Equation", "v(t) = \\tfrac{1}{2}m(t) + \\tfrac{1}{2}m(t)\\cos(2\\pi\\,\\cT{2f_c}\\,t)"],
        ["Substitute", "\\cos(\\cT{2000\\pi}t) + \\cos(\\cT{2000\\pi}t)\\cos(\\cT{80\\,000\\pi}t)", rule("\\cos a\\cos b = \\tfrac{1}{2}[\\cos(a{-}b){+}\\cos(a{+}b)]"), "v(t) = \\cos(\\cT{2000\\pi}t) + \\tfrac{1}{2}\\cos(\\cT{78\\,000\\pi}t)", "\\qquad\\quad +\\ \\tfrac{1}{2}\\cos(\\cT{82\\,000\\pi}t)"],
        ["Filter", T("$78\\,000\\pi/2\\pi = 39$ kHz, and 41 kHz: both are above 5 kHz.")],
        ["ans", T("$y(t) = \\cos(2000\\pi t)$, which is $m(t)/2$")],
      ], lineFig([[1, 1], [39, 0.5, ""], [41, 0.5, "0.5"]], { h: 320, x: [0, 46], unit: "kHz", name: "One-sided spectrum of $v(t)$", ticks: [[1, "1"], [20, "20"], [40, "39, 41"]], more: { vlines: [[5, "s3 pl-dash"]] } }), { show: [[0, 3]] , gap: 13 }),

      practice(P6, "Practice: find the carrier of an unknown transmitter", "An engineer knows the message $m(t)$ of a small transmitter. Its two-sided spectrum is the upper figure. The lower figure shows the positive side of the transmitted spectrum. Find the frequency and the amplitude of the carrier, and the bandwidth of the transmitted signal.", [
        ["Variables", T("$M(f)$: 2 at ±1 kHz, 1 at ±3 kHz")],
        ["Equation", "\\cT{f = f_c \\pm f_m}, \\qquad \\cT{B = 2W}", "\\cH{\\text{height of } X = \\tfrac{A}{2} \\times \\text{height of } M}"],
        ["Substitute", "\\cT{f_c} = \\dfrac{19 + 21}{2}, \\quad \\cH{\\dfrac{A}{2} \\times 2 = 5}, \\quad \\cT{B} = 2 \\times 3"],
        ["Calculate", "\\cT{f_c = 20}\\ \\text{kHz}, \\quad \\cH{A = 5}, \\quad \\cT{B = 6}\\ \\text{kHz}"],
        ["ans", T("$f_c = 20$ kHz, $A = 5$, $B = 6$ kHz")],
      ], [
        lineFig([[-3, 1], [-1, 2], [1, 2], [3, 1]], { h: 176, x: [-4.2, 4.2], unit: "kHz", name: "$M(f)$", t: 66 }),
        lineFig([[17, 2.5], [19, 5], [21, 5], [23, 2.5]], { h: 190, x: [15.8, 24.2], unit: "kHz", name: "$X(f)$, positive side" }),
      ], { gap: 14 }),

      practice(P6, "Practice: two sensor tones on one carrier", "A vibration sensor gives the voltage $m(t) = 6\\cos(6000\\pi t) + 2\\cos(10\\,000\\pi t)$ V. A modulator multiplies it by $2\\cos(100\\,000\\pi t)$. Which lines does a program with a two-sided display show, and how wide must the radio channel be?", [
        ["Variables", T("$M(f)$, half of each amplitude:<br>3 at ±3 kHz, 1 at ±5 kHz<br>$A = 2$, $f_c = 50$ kHz")],
        ["Equation", "\\cT{f = \\pm f_c \\pm f_m}, \\qquad \\cT{B = 2W}", "\\cH{\\text{height of } X = \\tfrac{A}{2} \\times \\text{height of } M}"],
        ["Substitute", "\\cT{50 \\pm 3}: \\cH{1 \\times 3}, \\;\\; \\cT{50 \\pm 5}: \\cH{1 \\times 1}, \\;\\; \\cT{B} = 2 \\times 5"],
        ["ans", T("3 V at ±47 and ±53 kHz, 1 V at ±45 and ±55 kHz. Channel: 10 kHz")],
      ], plot({ h: 300, x: [0, 1.1], y: [-9, 12], xticks: [0, 0.5, 1], yticks: [[-8, "−8"], [8, "8"]], xlabel: "$t$ (ms)", ylabel: "$m(t)$ (V)", curves: [{ f: (t) => 6 * cos(6 * PI * t) + 2 * cos(10 * PI * t), cls: "s0", n: 1200 }] }), { gap: 12 }),

      practice(P6, "Practice: the radio of a control system", "A water company controls its pumps by radio. The data switch a 450 MHz carrier on and off with rectangular pulses, 9600 bits per second. The licensed channel is 25 kHz wide. Does the signal fit from null to null? Which is the highest bit rate that fits?", [
        ["Variables", T("$R_b = 9600$ bit/s, channel 25 kHz")],
        ["Equation", rule("\\text{one pulse on a carrier: 0 at } f_c \\pm 1/\\tau"), "\\tau = \\dfrac{1}{R_b}, \\qquad \\cT{B = \\dfrac{2}{\\tau} = 2R_b} \\;\\Rightarrow\\; R_b = \\dfrac{B}{2}"],
        ["Substitute", "\\cT{B} = 2 \\times 9600, \\qquad R_b = \\dfrac{25\\,000}{2}"],
        ["Calculate", "\\cT{B = 19.2}\\ \\text{kHz}, \\qquad R_b = 12\\,500\\ \\text{bit/s}"],
        ["ans", T("Yes: 19.2 kHz. The highest bit rate is 12 500 bit/s.")],
      ], mini(290, { x: [-0.5, 6.4], y: [-1.4, 1.9], curves: [{ f: (t) => ([1, 0, 1, 1, 0, 1][Math.floor(t)] ? cos(10 * PI * t) : 0), cls: "s0", n: 3600 }], labels: [[-0.3, 1.9, "the data 1 0 1 1 0 1", "tl"]] }), { gap: 10 }),

      practice(P6, "Practice: choose the low-pass filter", "A coherent receiver uses the carrier 100 kHz. The message has frequencies up to 5 kHz. In the store there are four low-pass filters, with the cutoffs 2, 10, 200 and 300 kHz. Which one can the engineer use, and what goes wrong with each of the others?", [
        ["Variables", T("$f_c = 100$ kHz, $W = 5$ kHz")],
        ["Equation", "\\cT{W} < f_{\\text{cut}} < \\cT{2f_c - W}"],
        ["Substitute", "\\cT{5} < f_{\\text{cut}} < \\cT{2 \\times 100 - 5}"],
        ["Calculate", "\\cT{5}\\ \\text{kHz} < f_{\\text{cut}} < \\cT{195}\\ \\text{kHz}"],
        ["ans", T("10 kHz. 2 kHz cuts the message. With 200 or 300 kHz, the copy at $2f_c$ passes too.")],
      ], mini(230, { x: [-260, 260], y: [0, 0.75], yaxis: "zero", xlabel: "$f$ (kHz)", pad: { l: 14, r: 100, t: 40, b: 42 }, xticks: [[-200, "−200"], [0, "0"], [200, "200"]], curves: [{ f: (f) => 0.5 * tri(f / 14) + 0.25 * tri((f - 200) / 14) + 0.25 * tri((f + 200) / 14), cls: "s0", n: 2400 }], labels: [[14, 0.74, "after the multiplier", "l"]] }), { gap: 12 }),

      practice(P6, "Practice: a filter against a disturbance", "A sensor gives a voltage of 10 V at 50 Hz. A machine nearby adds a disturbance of 3 V at 250 Hz. A technician puts a low-pass filter with $R = 1$ kΩ and $C = 3.18$ µF behind the sensor. How large is the disturbance, in percent of the sensor voltage, before and after the filter?", [
        ["Variables", T("$A_1 = 10$ V, $A_2 = 3$ V, $RC = 0.00318$ s")],
        ["Equation", "|H(f)| = \\dfrac{1}{\\sqrt{1 + (2\\pi\\cT{f}RC)^2}}, \\;\\; \\text{part} = \\dfrac{\\cH{A_2}}{\\cH{A_1}}"],
        ["Substitute", "2\\pi \\times \\cT{50} \\times 0.00318 = 1", "2\\pi \\times \\cT{250} \\times 0.00318 = 5"],
        ["Calculate", "\\dfrac{\\cH{10}}{\\sqrt{1 + 1^2}} = \\cH{7.07}\\ \\text{V}, \\;\\; \\dfrac{\\cH{3}}{\\sqrt{1 + 5^2}} = \\cH{0.588}\\ \\text{V}"],
        ["ans", T("$3/10 = 30$% before, and $0.588/7.07 = 8.3$% after")],
      ], plot({ h: 300, x: [0, 40], y: [-13, 17], xticks: [0, 20, 40], yticks: [-10, 0, 10], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", curves: [{ f: (t) => 10 * sin(0.1 * PI * t) + 3 * sin(0.5 * PI * t), cls: "s0", n: 1200 }] }), { gap: 8 }),

      /* ---------------- 7. Chapter review ---------------- */
      divider(P7, { x: [-3.5, 3.5], y: [0, 1.2], yaxis: "zero", curves: [{ f: (f) => tri(f / 0.9), cls: "sd pl-dash" }, { f: (f) => 0.6 * tri((f - 2.3) / 0.9) + 0.6 * tri((f + 2.3) / 0.9), cls: "s2", fill: "f2", n: 1200 }] }),

      { kind: "summary", part: P7, title: "Summary",
        cols: [[
          DEF([
            ["1", 2, "Fourier series", "Lines at $nf_0$. Multiply by one harmonic and average to find its size."],
            ["2", 1, "The Fourier transform", "One pulse has a continuous spectrum. A short pulse has a wide one."],
            ["3", 4, "Pairs and properties", "A delay changes only the phase. A faster signal has a wider spectrum."],
            ["4", 1, "Bandwidth", "About $1/\\tau$ for a pulse. For data, $R_b$ (rectangular) or $R_b/2$ (sinc)."],
          ], { gap: 12 }),
        ], [
          DEF([
            ["5", 0, "Tools", "Series: periodic. Transform: one pulse. FFT: samples, lines $1/T_w$ apart."],
            ["6", 2, "Modulation", "A carrier moves the spectrum to $\\pm f_c$. The bandwidth becomes $2W$."],
            ["7", 3, "Filter and receiver", "$Y(f) = H(f)X(f)$. Multiply again and filter: the output is $m(t)/2$."],
          ], { gap: 12 }),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (1)",
        cols: [[
          KEY("\\cH{a_n} = \\dfrac{2}{\\cT{T_0}}\\int_0^{\\cT{T_0}} x(t)\\cos(2\\pi\\cT{nf_0}t)\\,dt"),
          KEY("\\cH{b_n} = \\dfrac{2}{\\cT{T_0}}\\int_0^{\\cT{T_0}} x(t)\\sin(2\\pi\\cT{nf_0}t)\\,dt"),
          KEY("\\cH{A_n} = \\sqrt{a_n^2 + b_n^2}, \\qquad \\cT{f_0} = \\dfrac{1}{T_0}"),
        ], [
          KEY("\\text{square wave: } \\cH{A_n} = \\dfrac{4A}{n\\pi} \\;\\; (n \\text{ odd})"),
          KEY("\\text{pulse train: } A_0 = \\cH{A}d, \\;\\; a_n = \\dfrac{2\\cH{A}}{n\\pi}\\sin(n\\pi d)"),
          KEY("P = \\cH{A_0}^2 + \\textstyle\\sum \\dfrac{\\cH{A_n}^2}{2} \\;\\; \\text{(in 1 Ω)}"),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (2)",
        cols: [[
          KEY("X(f) = \\int_{-\\infty}^{\\infty} x(t)\\,e^{-j2\\pi\\cT{f}t}\\,dt"),
          KEY("\\cH{A}\\rect(t/\\cT{\\tau}) \\leftrightarrow \\cH{A}\\cT{\\tau}\\,\\sinc(f\\cT{\\tau})"),
          KEY("x(t - \\cS{t_0}) \\leftrightarrow X(f)\\,e^{-j2\\pi f\\cS{t_0}}"),
          KEY("x(\\cT{a}t) \\leftrightarrow \\tfrac{1}{\\cT{a}}X(f/\\cT{a})"),
        ], [
          KEY("\\cT{B \\approx \\tfrac{1}{\\tau}}, \\quad \\cT{B_{\\text{rect}} = R_b}, \\quad \\cT{B_{\\text{sinc}} = \\tfrac{1}{2}R_b}"),
          KEY("\\cT{T_w = \\tfrac{N}{f_s}}, \\qquad \\cT{\\Delta f = \\tfrac{1}{T_w}}"),
          KEY("m(t)\\cos(2\\pi\\cT{f_c}t) \\leftrightarrow \\tfrac{1}{2}M(f - \\cT{f_c}) + \\tfrac{1}{2}M(f + \\cT{f_c})"),
          KEY("Y(f) = H(f)X(f)"),
          KEY("\\text{pulse on a carrier: } \\cT{B = \\tfrac{2}{\\tau}}"),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (3): mathematics",
        cols: [[
          KEY("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"),
          KEY("\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"),
          KEY("\\cos\\theta = \\tfrac{1}{2}e^{j\\theta} + \\tfrac{1}{2}e^{-j\\theta}"),
          KEY("e^{-j\\theta} = \\cos\\theta - j\\sin\\theta"),
        ], [
          KEY("\\int\\sin(bt)\\,dt = -\\dfrac{\\cos(bt)}{b}"),
          KEY("\\int\\cos(bt)\\,dt = \\dfrac{\\sin(bt)}{b}"),
          KEY("\\int_0^{T}\\cos(\\omega t + \\phi)\\,dt = 0 \\;\\; \\text{(full cycles)}"),
          KEY("\\int_0^\\infty e^{-at}\\,dt = \\dfrac{1}{a}"),
        ]] },

      { kind: "terms", part: P7, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Fourier series", "a signal that repeats, written as a sum of sines"],
          ["duty cycle $d$", "the part of the period in which a pulse is on, $\\tau/T_0$"],
          ["harmonic", "a sinusoid at a whole multiple $nf_0$ of the fundamental frequency"],
          ["Fourier transform $X(f)$", "the spectrum of a signal that is not periodic, in V/Hz"],
          ["sinc function", "$\\sin(\\pi x)/(\\pi x)$: the spectrum of a rectangular pulse"],
          ["impulse $\\delta(t)$", "a pulse with the width 0 and the area 1"],
        ], { full: true, widths: [400, null] })] },

      { kind: "terms", part: P7, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["first-null bandwidth", "the band up to the first zero of the spectrum, $1/\\tau$ for a pulse"],
          ["null-to-null bandwidth", "from the first zero below $f_c$ to the first zero above it, $2/\\tau$"],
          ["occupied bandwidth", "the band that holds 99% of the energy or power"],
          ["frequency resolution $\\Delta f$", "the gap $1/T_w$ between two lines of the FFT"],
          ["baseband and bandpass", "a spectrum around $f = 0$, and a spectrum around $\\pm f_c$"],
          ["sideband", "the part of a modulated spectrum above or below $f_c$"],
          ["frequency response $H(f)$", "the gain and the phase shift of a filter at each frequency"],
          ["coherent demodulation", "multiplication by the same carrier again, then a low-pass filter"],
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
          "The first zero of the spectrum is at $1/\\tau$.",
          "Only the phase: it changes by $-360^\\circ f t_0$.",
          "Fourier series, Fourier transform, DFT (calculated by the FFT).",
          "It carries both sidebands.",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (1)",
        blocks: [L([
          "A square wave of ±12 V at 400 Hz passes an ideal low-pass filter with the cutoff 2.5 kHz. Write the output as a sum of sines. What percentage of the power passes?",
          "A digital output gives pulses of 5 V. It is on for 0.3 ms of every 1 ms. Find the DC value and the amplitudes at 1 kHz and 2 kHz. Which duty cycle below 50% gives no line at 3 kHz?",
        ], { ordered: true, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$4 \\times 12/(n\\pi)$ for $n = 1, 3, 5$: 15.3, 5.09 and 3.06 V at 400, 1200 and 2000 Hz (2800 Hz is stopped). $(8/\\pi^2)(1 + 1/9 + 1/25)$ = 93.3% passes.",
          "$d = 0.3$: $A_0 = 5 \\times 0.3 = 1.5$ V. With $a_n = (2A/n\\pi)\\sin(n\\pi d)$: $a_1 = (10/\\pi)\\sin(0.3\\pi) = 2.58$ V, $a_2 = (10/2\\pi)\\sin(0.6\\pi) = 1.51$ V. No line at 3 kHz: $3\\pi d = \\pi$, so $d = 1/3$.",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (2)",
        blocks: [L([
          "A capacitor discharges as $v(t) = 5e^{-2000t}$ V after $t = 0$. Find $V(0)$, and the frequency where $|V(f)|$ is 0.707 of $V(0)$. What happens to both values when the capacitor discharges two times faster?",
          "A pulse of 3 V lasts from $t = -1$ ms to $t = 1$ ms. Write its Fourier transform with $f$ and with $\\omega$. Find $X(0)$ and the first zero. What changes when the pulse starts at $t = 0$ instead?",
        ], { ordered: true, start: 3, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$V(f) = 5/(2000 + j2\\pi f)$, so $V(0) = 5/2000 = 2.5$ mV/Hz, and $f = 2000/(2\\pi) = 318$ Hz. With $a = 4000$: half the value, 1.25 mV/Hz, and two times the frequency, 637 Hz.",
          "$A\\tau = 3 \\times 0.002$, so $X = 0.006\\,\\sinc(0.002f)$ or $6\\sin(0.001\\omega)/\\omega$. $X(0) = 6$ mV/Hz, first zero $1/0.002 = 500$ Hz. Only the phase changes, by $-360^\\circ f \\times 0.001$.",
        ], { ordered: true, start: 3 })] },

      { kind: "homework", part: P7, title: "Homework (3)",
        blocks: [L([
          "A source sends one of 128 messages every 3.5 ms. Find the bandwidth with rectangular pulses and with sinc pulses. Then find the null-to-null bandwidth when the rectangular pulses switch a 433 MHz carrier on and off.",
          "An analyser must show the harmonics of 50 Hz with lines 1 Hz apart. It takes 12 800 samples per second. How long is the window, and how many samples does it store?",
        ], { ordered: true, start: 5, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$\\log_2 128 = 7$ bits, $R_b = 7/0.0035 = 2000$ bit/s. Rectangular 2 kHz, sinc 1 kHz. On the carrier: $2R_b = 4$ kHz.",
          "$T_w = 1/\\Delta f = 1$ s, and $N = 12\\,800 \\times 1 = 12\\,800$ samples.",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P7, title: "Homework (4)",
        blocks: [L([
          "$m(t) = 2\\cos(4000\\pi t) + \\cos(8000\\pi t)$ V is multiplied by $4\\cos(60\\,000\\pi t)$. Draw the two-sided spectra of $m(t)$ and of the product, and find the bandwidth.",
          "A receiver multiplies the signal of question 7 by $\\cos(60\\,000\\pi t)$. Choose the cutoff of the low-pass filter, and write the output. Why is the output larger than $m(t)/2$?",
        ], { ordered: true, start: 7, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$M(f)$, half of each amplitude: 1 at ±2 kHz, 0.5 at ±4 kHz. $X(f)$, with $A/2 = 4/2 = 2$: 2 at ±28 and ±32 kHz, 1 at ±26 and ±34 kHz. $B = 2W = 8$ kHz.",
          "Between 4 kHz and $2 \\times 30 - 4 = 56$ kHz, for example 10 kHz. The output is $4m(t)/2 = 4\\cos(4000\\pi t) + 2\\cos(8000\\pi t)$ V, because the first carrier has the amplitude 4.",
        ], { ordered: true, start: 7 })] },
    ],
  });
})();
