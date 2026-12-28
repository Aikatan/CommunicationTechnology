/* Chapter 2 - Signal and System Analysis
   Content 16 pt, text 60 : figure 40 on every slide with a figure (652 px, a gap of 24 pt = 33.6 px, 434 px).
   Colours: orange = height, blue = time and frequency, purple = shift and phase, green = result.
   Example: the problem band with a Find box, then numbered steps. Practice: a word problem only;
   the steps are the instructor's answer and start with "Read" (what is given, what to find). */
(function () {
  const { T, L, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS, QUICK } = App.B;
  const P1 = "Signals", P2 = "Shift and scale", P3 = "Sinusoids", P4 = "Line spectra", P5 = "Two waves of the same frequency",
    P6 = "Energy and power", P7 = "The impulse", P8 = "Chapter review", P9 = "Examples to review at home";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, exp = Math.exp, rad = (d) => d * PI / 180;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  const example = (part, title, given, find, rows, fig, o) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), fig, { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });

  // a word problem with visible steps, in class or for reading at home
  const solved = (part, title, problem, rows, fig, o) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), fig, { top: [PB(problem)] });
  // Part 9: examples to read at home. They use only what the lecture part teaches. The kicker names the topic
  const home = (topic, hard, x) => Object.assign(x, { part: P9, kicker: "Review at home · " + topic + (hard ? " · harder" : "") });
  // a practice in class: session n, problem i of m. The steps are the instructor's answer
  const inClass = (n, i, m, x) => Object.assign(x, { kicker: "Practice in class " + n + " · problem " + i + " of " + m });
  // homework: slide n, the first problem has the number start. At most 6 problems in a chapter, about 50 minutes
  const homework = (n, start, problems, answers) => ({ kind: "homework", part: P8, title: "Homework (" + n + ")",
    blocks: [L(problems, { ordered: true, start, style: { display: "flex", flexDirection: "column", gap: "14px" } })], answer: [L(answers, { ordered: true, start })] });

  // a part with the average 0 is struck out in red, with the reason beside it
  const zero = (tex, note) => "\\,\\textcolor{e03131}{\\cancel{\\textcolor{556270}{" + tex + "}}^{\\;\\text{" + (note || "average = 0") + "}}}";
  // a rule from mathematics, written in the step that uses it (never only a code)
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, body) => W("fnplot", Object.assign({ w: FW, h, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, body));
  // one step of a time operation: the graph before (dashed) and after; dots = the key points
  const stepPlot = (o) => W("fnplot", Object.assign({ w: FW, h: 132, x: [-1.6, 2.6], y: [0, 1.2], xticks: [-1, 0, 1, 2], yticks: [], yaxis: "zero", xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 10, r: 78, t: 16, b: 38 } }, o, {
    curves: [o.prev ? { f: o.prev, cls: "sd pl-dash pl-thin", n: 2400 } : null, { f: o.g, cls: "s" + o.k, fill: "f" + o.k, n: 2400 }].filter(Boolean),
    dots: (o.pts || []).map(([x, y]) => [x, y, "fb s" + o.k]),
    labels: [[o.nx != null ? o.nx : (o.x || [-1.6])[0] + 0.03, (o.y || [0, 1.2])[1], o.name, "tl", o.k === "d" ? "dim" : "c" + o.k]] }));
  // the pulse of the time operations: 0, a jump to 1 at t = 0, then down to 0 at t = 2
  const pulse = (u) => (u >= 0 && u <= 2 ? 1 - u / 2 : 0);

  // a line spectrum from a list [f, A, phase in degrees]: the amplitudes (orange) and the phases (purple)
  const blue = (v) => "<span class='c1'>" + String(v).replace("-", "−") + "</span>";
  const num = (v) => String(Math.round(v * 100) / 100).replace("-", "−");
  const lines = (comps, two) => {
    const out = [];
    comps.forEach(([f, A, ph]) => {
      if (!f || !two) out.push([f, A, ph]);
      else out.push([f, A / 2, ph], [-f, A / 2, Math.abs(ph) === 180 ? 180 : -ph]);
    });
    return out;
  };
  const spectrum = (comps, o) => {
    o = Object.assign({ two: false, unit: "", ha: 222, hp: 206, phase: true, name: "Amplitude" }, o);
    const ls = lines(comps, o.two), fm = Math.max(...comps.map((c) => c[0])) * 1.16, am = Math.max(...ls.map((l) => l[1]));
    const x0 = o.two ? -fm : 0, x = [x0, fm], pad = { l: 24, r: 88 };
    const axes = { w: FW, x, xaxis: "zero", yticks: [], grid: false, yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl" };
    const ki = am * 1.0 / (o.ha - 112), top = am + 72 * ki;
    const title = o.name + (o.unit ? " (" + o.unit + ")" : "");
    const amp = (full) => W("fnplot", Object.assign({}, axes, { h: o.ha, y: [0, am], pad: Object.assign({ t: 72, b: 40 }, pad), xaxis: "bottom",
      xticks: full ? [[0, blue(0)]].concat(ls.filter((l) => l[0]).map((l) => [l[0], blue(l[0])])) : [[0, blue(0)]],
      stems: full ? [{ x: ls.map((l) => l[0]), y: ls.map((l) => l[1]), cls: "2", arrow: true }] : [],
      labels: [[x0, top, title, "tl", "c2"]].concat(full ? ls.map((l) => [l[0], l[1], num(l[1]), "b", "c2"]) : []) }));
    const ps = ls.filter((l) => l[2]), hi = Math.max(0, ...ps.map((l) => l[2])), lo = Math.min(0, ...ps.map((l) => l[2])), sp = (hi - lo) || 1;
    const up = 34 + (hi > 0 ? 36 : 6), dn = lo < 0 ? 38 : 8, kp = sp / (o.hp - up - dn);
    const pha = (full) => W("fnplot", Object.assign({}, axes, { h: o.hp, y: [lo, hi + 1e-6], pad: Object.assign({ t: up, b: dn }, pad), xlabel: "$f$", xticks: [],
      stems: full ? [{ x: ps.map((l) => l[0]), y: ps.map((l) => l[2]), cls: "4" }] : [],
      labels: [[x0, hi + up * kp, "Phase", "tl", "c4"]].concat(full ? ps.map((l) => [l[0], l[2] + (l[2] > 0 ? 8 : -6) * kp, num(l[2]) + "°", l[2] > 0 ? "b" : "t", "c4"]) : []) }));
    if (o.draw) return [DRAW(amp(false), amp(true), { step: o.draw }), DRAW(pha(false), pha(true), { step: o.draw })];
    const list = o.phase ? [amp(true), pha(true)] : [amp(true)];
    return o.at ? list.map((b) => F(o.at, b)) : list;
  };

  // the complex plane with equal scales: 1 unit = k px
  const plane = (o) => { const k = (FW - 40) / (o.x[1] - o.x[0]); return W("fnplot", Object.assign({ w: FW, h: Math.round(k * (o.y[1] - o.y[0])) + 40, xticks: [], yticks: [], grid: false, xaxis: "zero", yaxis: "zero", xlabel: "Re", xlabelAnchor: "tr", xlabelDy: 8, ylabel: "Im", pad: { l: 20, r: 20, t: 20, b: 20 } }, o)); };
  const circle = (r, cls) => [1, -1].map((s) => ({ f: (x) => s * Math.sqrt(Math.max(0, r * r - x * x)), x: [-r, r], n: 900, cls: cls || "sd pl-thin" }));

  const noise = (t, k0) => { const r = (k) => { const s = sin(k * 12.9898 + 78.233) * 43758.5453; return 2 * (s - Math.floor(s)) - 1; }; const k = Math.floor(t * k0), u = t * k0 - k; return r(k) * (1 - u) + r(k + 1) * u; };
  const samples = (n, f, dt) => ({ x: Array.from({ length: n }, (_, k) => k * dt), y: Array.from({ length: n }, (_, k) => f(k * dt)) });

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7, P8, P9];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part), { style: { gap: "13px" } }), W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "02", week: 2, title: "Signal and System Analysis", pt: 16,
    slides: [
      /* ---------------- 1. Signals ---------------- */
      divider(P1, { curves: [{ f: (t) => 0.9 * sin(PI * t / 1.6) + 0.35 * sin(2.6 * t), cls: "s1" }], stems: [Object.assign({ cls: "2" }, samples(14, (t) => 0.9 * sin(PI * t / 1.6) + 0.35 * sin(2.6 * t), 0.3))] }),

      concept(P1, "Why we analyse signals", DEF([
        ["$f$", 1, "Which frequencies are in it?", "The answer shows which channel can carry the signal, and which load disturbs the grid."],
        ["$t_0$", 4, "When does it come?", "The delay of an echo gives the distance to a fault on a power line."],
        ["$P$", 2, "How much power does it carry?", "The answer gives the heat in a cable and the size of an amplifier."],
      ], { rowh: 134, gap: 12 }), [
        mini(134, { y: [0, 1.3], xlabel: "$f$", stems: [{ x: [0.5, 1.7, 2.6], y: [1, 0.55, 0.35], cls: "1", arrow: true }] }),
        mini(134, { y: [-0.6, 1.5], curves: [{ f: (t) => exp(-Math.pow((t - 0.4) / 0.09, 2)) - 0.35 * exp(-Math.pow((t - 2.8) / 0.09, 2)), cls: "s0", n: 1600 }], spans: [[0.4, 2.8, 1.15, 4, "$t_0$"]] }),
        mini(134, { y: [-0.1, 1.3], curves: [{ f: (t) => cos(PI * t) ** 2, cls: "s2", fill: "f2" }] }),
      ], { top: [T("Meters, relays and radios work with signals. This chapter answers three questions about them:")] }),

      concept(P1, "What a signal is", DEF([
        ["$v(t)$", 0, "Mains voltage", "It repeats 50 times per second. A relay or a meter reads it."],
        ["$T(t)$", 0, "Machine temperature", "It changes slowly. A sensor turns it into a voltage."],
        ["$s(t)$", 0, "Radio carrier", "A transmitter sends it to an antenna."],
      ], { rowh: 130, gap: 12 }), [
        mini(130, { curves: [{ f: (t) => cos(PI * t), cls: "s0" }] }),
        mini(130, { curves: [{ f: (t) => 1.1 - 1.7 * exp(-t / 1.1) + 0.05 * sin(5 * t), cls: "s0" }], y: [-1, 1.3] }),
        mini(130, { curves: [{ f: (t) => cos(9 * PI * t), cls: "s0", n: 1600 }] }),
      ], { top: [T("A <b>signal</b> is a quantity that changes with time and carries information.")] }),

      concept(P1, "Three pairs of classes", DEF([
        ["$t$", 0, "Continuous-time or discrete-time", "A sensor gives a value at every moment. A computer stores only <b>samples</b>: values at regular times."],
        ["$T_0$", 0, "Periodic or aperiodic", "The mains voltage repeats every $T_0 = 20$ ms. A lightning surge comes only once."],
        ["$x$", 0, "Deterministic or random", "A formula gives every value of a test tone. Nobody can calculate the next value of noise."],
      ], { rowh: 150, gap: 14 }), [
        [{ curves: [{ f: (t) => 0.9 * sin(PI * t / 1.6) + 0.35 * sin(2.6 * t), cls: "s1" }] }, { stems: [Object.assign({ cls: "1" }, samples(11, (t) => 0.9 * sin(PI * t / 1.6) + 0.35 * sin(2.6 * t), 0.38))] }],
        [{ curves: [{ f: (t) => cos(PI * t), cls: "s1" }] }, { curves: [{ f: (t) => (t < 0.6 ? 0 : 1.75 * (exp(-(t - 0.6) / 0.9) - exp(-(t - 0.6) / 0.12))), cls: "s1" }] }],
        [{ curves: [{ f: (t) => cos(PI * t), cls: "s1" }] }, { curves: [{ f: (t) => 1.15 * noise(t, 9), cls: "s1", n: 900 }] }],
      ].map((p) => G(p.map((b) => mini(156, Object.assign({ w: 209, xlabel: "", pad: { l: 6, r: 24, t: 18, b: 4 } }, b))), { gap: 16 }))),

      example(P1, "Example: classify four signals", "The figure shows four signals.", "the three classes of each one", [
        ["$3\\cos(20\\pi t)$", T("It is continuous, and a formula gives it. One turn is $2\\pi$. $20\\pi t = 2\\pi$ gives $t = 0.1$ s, so it repeats every 0.1 s: periodic.")],
        ["$\\cos(0.2\\pi n)$", T("It is discrete: $n$ counts the samples. It repeats after 10 samples, because $0.2\\pi \\times 10 = 2\\pi$.")],
        ["Radio noise", T("It is continuous and random. It never repeats, so it is aperiodic.")],
        ["One surge", T("It is continuous and deterministic. It comes only once, so it is aperiodic.")],
      ], [
        { curves: [{ f: (t) => cos(3 * PI * t), cls: "s0" }] },
        { stems: [Object.assign({ cls: "0" }, samples(21, (t) => cos(PI * t), 0.2))] },
        { curves: [{ f: (t) => 1.15 * noise(t, 14), cls: "s0", n: 1200 }] },
        { curves: [{ f: (t) => (t < 0.5 ? 0 : 1.5 * (exp(-(t - 0.5) / 0.9) - exp(-(t - 0.5) / 0.08))), cls: "s0", n: 1200 }] },
      ].map((b, i) => mini(100, Object.assign({ pad: { l: 10, r: 40, t: 14, b: 4 }, xlabel: i === 1 ? "$n$" : "$t$" }, b))), { labelw: 150, rowh: 100, gap: 8 }),

      solved(P1, "Example: four recordings in a substation", "A substation stores four signals: (a) the 50 Hz busbar voltage, (b) the same voltage after a relay takes 1000 samples per second, (c) the voltage of one surge test, and (d) the noise of a radio with no message. Give the three classes of each one.", [
        ["", T("Continuous and deterministic. It repeats every $1/50 = 0.02\\ \\text{s}$: periodic.")],
        ["", T("Discrete: it has only samples. It repeats after $1000/50 = 20$ samples: periodic.")],
        ["", T("Continuous and deterministic. It comes only once: aperiodic.")],
        ["", T("Continuous and random. Noise never repeats: aperiodic.")],
      ], [
        { curves: [{ f: (t) => cos(PI * t), cls: "s0" }] },
        { stems: [Object.assign({ cls: "0" }, samples(21, (t) => cos(PI * t / 2), 0.2))] },
        { curves: [{ f: (t) => (t < 0.5 ? 0 : 1.5 * (exp(-(t - 0.5) / 0.9) - exp(-(t - 0.5) / 0.08))), cls: "s0", n: 1200 }] },
        { curves: [{ f: (t) => 1.15 * noise(t, 14), cls: "s0", n: 1200 }] },
      ].map((b, i) => mini(82, Object.assign({ pad: { l: 10, r: 40, t: 12, b: 4 }, xlabel: i === 1 ? "$n$" : "$t$" }, b))), { labelw: 0, letters: true, rowh: 82, gap: 8 }),

      /* ---------------- 2. Shift and scale ---------------- */
      divider(P2, { x: [-2.4, 3], y: [0, 1.25], yaxis: "zero", curves: [{ f: pulse, cls: "sd pl-dash", n: 2400 }, { f: (t) => pulse(-t), cls: "s1", fill: "f1", n: 2400 }, { f: (t) => pulse(2 * (t - 1.7)), cls: "s4", fill: "f4", n: 2400 }] }),

      concept(P2, "Shift: the same signal, but later", [
        T("Look at $y(t) = x(t - 0.5)$. Put in some times:"),
        TB(["$t$ (s)", "0", "0.5", "1.5", "2.5"], [
          ["$t - 0.5$", "−0.5", "0", "1", "2"],
          ["$y = x(t - 0.5)$", "0", "1", "0.5", "0"],
        ], { full: true, center: [1, 2, 3, 4], widths: [240, null, null, null, null] }),
        T("$x$ jumps to 1 at 0 s. $y$ jumps to 1 at 0.5 s, because $0.5 - 0.5 = 0$. Each value comes 0.5 s later, so the graph moves to the right."),
        DEF([
          ["$-t_0$", 4, "$x(t - t_0)$ is a delay", "The graph moves to the right by $t_0$."],
          ["$+t_0$", 4, "$x(t + t_0)$ is an advance", "The graph moves to the left by $t_0$."],
        ], { gap: 10 }),
      ], [
        stepPlot({ h: 210, y: [0, 1.35], g: pulse, k: "d", pts: [[0, 1], [2, 0]], name: "$x(t)$", x: [-1, 3.2], xticks: [0, 1, 2, 3] }),
        stepPlot({ h: 210, y: [0, 1.35], g: (t) => pulse(t - 0.5), prev: pulse, k: "4", pts: [[0.5, 1], [2.5, 0]], name: "$x(t - 0.5)$", nx: 1.05, x: [-1, 3.2], xticks: [0, 1, 2, 3] }),
      ]),

      concept(P2, "Scale: the same signal, but faster", [
        T("Look at $y(t) = x(2t)$. Put in some times:"),
        TB(["$t$ (s)", "0", "0.5", "1"], [
          ["$2t$", "0", "1", "2"],
          ["$y = x(2t)$", "1", "0.5", "0"],
        ], { full: true, center: [1, 2, 3], widths: [240, null, null, null] }),
        T("$x$ ends at 2 s. $y$ ends at 1 s, because $2 \\times 1 = 2$. So the graph is two times shorter."),
        DEF([
          ["$a > 1$", 1, "$x(at)$ is faster and shorter", "Divide each time by $a$."],
          ["$a < 1$", 1, "Between 0 and 1, it is slower and longer", "$x(t/2)$ lasts two times as long."],
          ["$-t$", 1, "$x(-t)$ is reversed", "The end of $x$ at 2 s comes at −2 s."],
        ], { gap: 8 }),
      ], [
        stepPlot({ h: 210, y: [0, 1.35], g: (t) => pulse(2 * t), prev: pulse, k: "1", pts: [[0, 1], [1, 0]], name: "$x(2t)$", x: [-2.4, 2.8], xticks: [-2, -1, 0, 1, 2] }),
        stepPlot({ h: 210, y: [0, 1.35], g: (t) => pulse(-t), prev: pulse, k: "1", pts: [[0, 1], [-2, 0]], name: "$x(-t)$", x: [-2.4, 2.8], xticks: [-2, -1, 0, 1, 2] }),
      ]),

      concept(P2, "Two operations: take the factor out first", [
        T("In $x(2t - 2)$, the delay is not 2 s. Take the 2 out of the bracket first:"),
        M("2t - 2 = \\cT{2}(t - \\cS{1}) \\;\\;\\to\\;\\; \\cT{a = 2}, \\quad \\cS{t_0 = 1}\\ \\text{s}", { style: { paddingLeft: "0" } }),
        KEY("x(at + b) = x\\big(\\cT{a}(t - \\cS{t_0})\\big), \\qquad \\cS{t_0} = -\\dfrac{b}{a}"),
        T("Where does a point of $x$ at the time $t_k$ go?"),
        FL([
          ["Equal", "\\cT{a}(t - \\cS{t_0}) = t_k"],
          ["Divide", "t - \\cS{t_0} = t_k/\\cT{a}"],
          ["Add", "t = t_k/\\cT{a} + \\cS{t_0}"],
        ], { labelw: 100, gap: 10, frag: false }),
        KEY("\\text{divide each time by } \\cT{a}\\text{, then add } \\cS{t_0}", { tone: "ans" }),
      ], [plot({ h: 340, x: [-0.6, 3.4], y: [0, 1.55], xticks: [0, 1, 2, 3], yticks: [1], xlabel: "$t$ (s)", pad: { l: 30, r: 82, t: 16, b: 42 },
        curves: [{ f: pulse, cls: "sd pl-dash pl-thin", n: 2400 }, { f: (t) => pulse(2 * (t - 1)), cls: "s4", fill: "f4", n: 2400 }],
        spans: [[0, 1, 1.12, 4, "$t_0 = 1$ s"]], labels: [[1.35, 0.8, "$x(2t - 2)$", "l", "c4"], [0.1, 0.3, "$x(t)$", "l", "dim"]] }),
        T("Check it with the figure:<br>The jump at 0 s goes to $0/2 + 1 = 1$ s.<br>The end at 2 s goes to $2/2 + 1 = 2$ s.")]),

      example(P2, "Example: scale and shift", "$x(t)$ jumps to 1 at 0 s and falls to 0 at 2 s.", "$y(t) = x(-2t + 4)$", [
        ["Take out", "-2t + 4 = \\cT{{-}2}(t - \\cS{2})", "\\cT{a = -2}, \\qquad \\cS{t_0 = 2}\\ \\text{s}"],
        ["Jump", T("The jump was at 0 s:"), "0/(\\cT{{-}2}) + \\cS{2} = 0 + 2 = 2\\ \\text{s}"],
        ["End", T("The end was at 2 s:"), "2/(\\cT{{-}2}) + \\cS{2} = -1 + 2 = 1\\ \\text{s}"],
        ["ans", T("$y$ rises from 0 at 1 s to 1 at 2 s, and then jumps to 0.")],
      ], [
        stepPlot({ h: 190, y: [0, 1.35], g: pulse, k: "d", pts: [[0, 1], [2, 0]], name: "$x(t)$", x: [-1.2, 3], xticks: [-1, 0, 1, 2] }),
        F(4, stepPlot({ h: 190, y: [0, 1.35], g: (t) => pulse(-2 * (t - 2)), prev: pulse, k: "4", pts: [[2, 1], [1, 0]], name: "$y(t)$", x: [-1.2, 3], xticks: [-1, 0, 1, 2] })),
      ], { gap: 16 }),

      example(P2, "Example: find a fault by its echo", "A fault locator sends a pulse $x(t)$ down a power line at <b>$3 \\times 10^8$ m/s</b>. A smaller, inverted echo comes back after <b class='c4'>0.4 ms</b>.", "the distance $d$", [
        ["Variables", T("$v = 3 \\times 10^8$ m/s, $t_0 = 0.4 \\times 10^{-3}$ s<br>Height of the echo in the figure: −0.3")],
        ["Equation", "r(t) = \\cH{-0.3}\\,x(t - \\cS{t_0})", "2d = v\\,\\cS{t_0} \\;\\text{(there and back)} \\;\\Rightarrow\\; d = \\dfrac{v\\,\\cS{t_0}}{2}"],
        ["Substitute", "d = \\dfrac{3 \\times 10^8 \\times \\cS{0.4 \\times 10^{-3}}}{2}"],
        ["Calculate", "d = \\dfrac{1.2 \\times 10^5}{2}\\ \\text{m}"],
        ["ans", T("$d = 60\\,000$ m = 60 km")],
      ], plot({ x: [-0.05, 0.56], yaxis: "zero", y: [-0.6, 1.5], xticks: [0, [0.4, "<span class='c4'>0.4</span>"]], yticks: [[-0.3, "−0.3"], 1], xlabel: "$t$ (ms)",
        curves: [{ f: (t) => exp(-Math.pow(t / 0.012, 2)) - 0.3 * exp(-Math.pow((t - 0.4) / 0.012, 2)), cls: "s0", n: 1600 }],
        spans: [[0, 0.4, 1.2, 4, "$t_0$"]], labels: [[0.03, 0.85, "$x(t)$", "l"], [0.4, 0.12, "$r(t)$", "b"]] }), { gap: 14 }),

      /* ---------------- 3. Sinusoids ---------------- */
      divider(P3, { curves: [{ f: (t) => cos(PI * t), cls: "sd pl-dash" }, { f: (t) => cos(PI * t - 1.1), cls: "s2" }], spans: [[0, 0.35, 1.17, 4, ""], [0.35, 2.35, 1.17, 1, ""]] }),

      concept(P3, "Amplitude, frequency and phase", [
        KEY("x(t) = \\cH{A}\\cos(2\\pi \\cT{f}\\, t + \\cS{\\phi})"),
        DEF([
          ["$A$", 2, "Amplitude", "the peak value", "$1.5$ V"],
          ["$f$", 1, "Frequency: cycles per second", "$f = 1/T = 1/0.001$", "$1$ kHz"],
          ["$\\phi$", 4, "Phase", "$\\phi = -360^\\circ\\,t_0/T = -360^\\circ \\times 0.2/1$", "$-72^\\circ$"],
        ]),
        T("The peak comes $t_0 = 0.2$ ms late. One period is one full turn, 360°, so this is $0.2/1$ of a turn. Late means minus."),
        KEY("x(t) = \\cH{1.5}\\cos(2\\pi\\cdot\\cT{1000}\\,t \\cS{\\,-\\,72^\\circ})\\ \\text{V}", { tone: "ans" }),
      ], plot({ h: 400, x: [0, 1.55], y: [-1.9, 2.5], xticks: [0, 0.5, 1, 1.5], yticks: [-1.5, 1.5], xlabel: "$t$ (ms)",
        curves: [{ f: (t) => 1.5 * cos(TAU * (t - 0.2)), cls: "s0" }],
        vlines: [[0.2, "sd pl-dash pl-thin"], [1.2, "sd pl-dash pl-thin"]],
        spans: [[0.2, 1.2, 1.95, 1, "$T = 1$ ms"], [0, 0.2, 1.95, 4, "$t_0$"]],
        rises: [[1.2, 0, 1.5, 2, ""]], labels: [[1.21, 0.35, "$A$", "l", "c2"]] })),

      concept(P3, "Standard form", [
        KEY("\\cH{A}\\cos(\\omega t + \\cS{\\phi}), \\qquad \\cH{A > 0}, \\qquad \\cS{-180^\\circ < \\phi \\le 180^\\circ}"),
        DEF([
          ["$-90^\\circ$", 4, "$\\sin\\theta = \\cos(\\theta - 90^\\circ)$", "A sine peaks 90° later than a cosine."],
          ["$180^\\circ$", 4, "$-\\cos\\theta = \\cos(\\theta + 180^\\circ)$", "A minus sign is half a turn."],
          ["$90^\\circ$", 4, "$-\\sin\\theta = \\cos(\\theta + 90^\\circ)$", "Both changes together: −90° + 180° = 90°."],
        ]),
        T("The angle $\\omega t$ uses $\\omega = 2\\pi f$ in rad/s. In standard form, you can compare the amplitudes and the phases of two sinusoids directly."),
      ], plane({ x: [-1.65, 1.65], y: [-1.5, 1.5], curves: circle(1), xlabel: "", ylabel: "",
        arrows: [[0, 0, 1, 0, 2], [0, 0, 0, 1, 4], [0, 0, -1, 0, 4], [0, 0, 0, -1, 4]],
        labels: [[1.06, 0.06, "$\\cos$", "bl", "c2"], [0.08, 1.06, "$-\\sin$: $90^\\circ$", "bl", "c4"], [-1.04, 0.06, "$-\\cos$", "br", "c4"], [0.08, -1.06, "$\\sin$: $-90^\\circ$", "tl", "c4"]] })),

      concept(P3, "Harmonics and the period of a sum", [
        KEY("\\cT{f_0} = \\text{HCF of the frequencies}, \\qquad \\cT{T_0 = \\dfrac{1}{f_0}}"),
        DEF([
          ["$f_0$", 1, "Fundamental frequency", "The highest common factor. The sum repeats every $T_0$.", "$1$ Hz"],
          ["$nf_0$", 1, "Harmonic number $n$", "A sinusoid at $n$ times the fundamental frequency.", "$n = 2, 3$"],
        ]),
        T("In 1 s, the 2 Hz part makes 2 full cycles and the 3 Hz part makes 3. Then the sum starts again.<br>If the frequencies have no common factor, it never does. Example: 1 Hz and $\\surd 2$ Hz."),
      ], plot({ h: 360, x: [0, 2], y: [-2.3, 3.2], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], xlabel: "$t$ (s)", pad: { l: 20, r: 78, t: 16, b: 42 },
        curves: [{ f: (t) => cos(4 * PI * t) + cos(6 * PI * t), cls: "s0" }], vlines: [[1, "sd pl-dash pl-thin"]], spans: [[0, 1, 2.35, 1, "$T_0 = 1$ s"]],
        labels: [[1.05, 3.2, "2 Hz + 3 Hz", "tl"]] })),

      example(P3, "Example: write a current from its graph", "The current in the figure has a DC part. It peaks at <b class='c1'>3 ms</b> and <b class='c1'>13 ms</b>.", "$i(t)$ in standard form", [
        ["Variables", T("Maximum $M = 9$ A, minimum $m = -5$ A<br>$t_0 = 3$ ms, $T = 13 - 3 = 10$ ms<br>$f = 1/T = 100$ Hz, $\\omega = 2\\pi f = 200\\pi$")],
        ["DC", "A_0 = \\dfrac{M + m}{2} = \\dfrac{9 + (-5)}{2} = 2\\ \\text{A}"],
        ["Amplitude", "\\cH{A} = \\dfrac{M - m}{2} = \\dfrac{9 - (-5)}{2} = \\cH{7}\\ \\text{A}"],
        ["Phase", "\\cS{\\phi} = -360^\\circ \\times \\dfrac{t_0}{T} = -360^\\circ \\times \\dfrac{3}{10} = \\cS{-108^\\circ}"],
        ["ans", T("$i(t) = 2 + 7\\cos(200\\pi t - 108^\\circ)$ A")],
      ], [plot({ h: 262, x: [0, 16], y: [-6, 12], xticks: [0, [3, blue(3)], 8, [13, blue(13)]], yticks: [-5, 2, 9], xlabel: "$t$ (ms)", ylabel: "$i(t)$ (A)",
        curves: [{ f: (t) => 2 + 7 * cos(0.2 * PI * (t - 3)), cls: "s0" }, { f: () => 2, n: 2, cls: "sd pl-dash pl-thin" }] }), T("The DC value is in the middle between the maximum and the minimum. The amplitude is half of the distance between them.")]),

      example(P3, "Example: standard form and the first peak", "$x(t) = -6\\sin(200\\pi t + 150^\\circ)$", "the standard form and the first peak after $t = 0$", [
        ["Cosine", rule("-\\sin\\theta = \\cos(\\theta + 90^\\circ)"), "150^\\circ + 90^\\circ = 240^\\circ, \\;\\; 240^\\circ - 360^\\circ = \\cS{-120^\\circ}", "-6\\sin(\\omega t + 150^\\circ) = \\cH{6}\\cos(\\omega t \\cS{\\,-\\,120^\\circ})"],
        ["Period", T("One period is one turn: $\\omega T = 2\\pi$. Divide by $\\omega$:"), "\\cT{T} = \\dfrac{2\\pi}{\\omega} = \\dfrac{2\\pi}{200\\pi} = 0.01\\ \\text{s} = \\cT{10\\ \\text{ms}}"],
        ["Peak", T("Turn $\\phi = -360^\\circ\\,t_0/T$ round. Multiply by $T$, and divide by $-360^\\circ$:"), "\\cS{t_0} = \\dfrac{\\cS{\\phi}}{-360^\\circ} \\times \\cT{T} = \\dfrac{\\cS{-120^\\circ}}{-360^\\circ} \\times 10\\ \\text{ms} = \\dfrac{10}{3}\\ \\text{ms}"],
        ["ans", T("$6\\cos(200\\pi t - 120^\\circ)$ and $t_0 = 3.33$ ms")],
      ], plot({ x: [0, 16], y: [-7, 8.8], xticks: [0, [3.333, "<span class='c4'>3.33</span>"], 10], yticks: [-6, 6], xlabel: "$t$ (ms)", ylabel: "$x(t)$",
        curves: [{ f: (t) => 6 * cos(0.2 * PI * t - rad(120)), cls: "s0" }], vlines: [[3.333, "s4 pl-dash pl-thin"]] }), { gap: 14, labelw: 98 }),

      example(P3, "Example: the delay between two sensors", "Two sensors measure the same 50 Hz wave: $v_1 = 10\\cos(100\\pi t + 30^\\circ)$ V and $v_2 = 10\\cos(100\\pi t - 42^\\circ)$ V.", "the delay at sensor 2", [
        ["Variables", T("$\\phi_1 = 30^\\circ$, $\\phi_2 = -42^\\circ$, $f = 50$ Hz")],
        ["Equation", rule("360^\\circ \\text{ is one period } T"), "\\cS{\\Delta t} = \\dfrac{\\cS{\\phi_1 - \\phi_2}}{360^\\circ} \\times \\cT{T}, \\qquad \\cT{T} = \\dfrac{1}{f}"],
        ["Substitute", "\\cS{\\Delta t} = \\dfrac{30^\\circ - (-42^\\circ)}{360^\\circ} \\times \\dfrac{1}{50}\\ \\text{s}"],
        ["Calculate", "\\cS{\\Delta t} = \\dfrac{72^\\circ}{360^\\circ} \\times 20\\ \\text{ms} = 0.2 \\times 20 = \\cS{4}\\ \\text{ms}"],
        ["ans", T("Sensor 2 has the smaller phase: it gets the wave 4 ms later")],
      ], plot({ x: [0, 30], y: [-11, 16], xticks: [0, 10, 20, 30], yticks: [-10, 10], xlabel: "$t$ (ms)", ylabel: "$v$ (V)",
        curves: [{ f: (t) => 10 * cos(0.1 * PI * t + rad(30)), cls: "s0" }, { f: (t) => 10 * cos(0.1 * PI * t - rad(42)), cls: "sd" }], spans: [[18.333, 22.333, 11.8, 4, "4 ms"]],
        labels: [[15.3, 7.5, "$v_1$", "r"], [25.2, 7.5, "$v_2$", "l", "dim"]] }), { gap: 15 }),

      example(P3, "Example: the period of three terms", "$x(t) = 4\\cos(80\\pi t) + 2\\sin(120\\pi t) - \\cos(200\\pi t + 45^\\circ)$", "$T_0$ and the harmonics", [
        ["Variables", T("$\\omega = 80\\pi$, $120\\pi$ and $200\\pi$ rad/s")],
        ["Equation", "\\cT{f} = \\dfrac{\\omega}{2\\pi}, \\;\\; \\cT{f_0} = \\text{HCF}, \\;\\; \\cT{T_0} = \\dfrac{1}{f_0}, \\;\\; n = \\dfrac{f}{f_0}"],
        ["Substitute", "\\cT{f} = \\dfrac{80\\pi}{2\\pi},\\ \\dfrac{120\\pi}{2\\pi},\\ \\dfrac{200\\pi}{2\\pi} = \\cT{40,\\ 60,\\ 100\\ \\text{Hz}}"],
        ["Calculate", "\\cT{f_0} = \\text{HCF}(40, 60, 100) = \\cT{20\\ \\text{Hz}}", "\\cT{T_0} = \\dfrac{1}{20}\\ \\text{s}, \\quad n = \\dfrac{40}{20},\\ \\dfrac{60}{20},\\ \\dfrac{100}{20} = 2,\\ 3,\\ 5"],
        ["ans", T("$T_0 = 50$ ms, harmonics 2, 3 and 5")],
      ], plot({ x: [0, 110], y: [-7.5, 10.5], xticks: [0, 50, 100], yticks: [-5, 5], xlabel: "$t$ (ms)", ylabel: "$x(t)$",
        curves: [{ f: (t) => 4 * cos(0.08 * PI * t) + 2 * sin(0.12 * PI * t) - cos(0.2 * PI * t + PI / 4), cls: "s0", n: 1200 }], vlines: [[50, "sd pl-dash pl-thin"], [100, "sd pl-dash pl-thin"]],
        spans: [[50, 100, 7, 1, "$T_0$"]] })),

      inClass(1, 1, 2, practice(P3, "Practice: the output of a pressure sensor", "The output voltage of a pressure sensor moves up and down between −1 V and 5 V. The first peak comes 1 ms after the recording starts, and the next peak comes 4 ms later. Write the voltage as a DC value plus a sinusoid in standard form.", [
        ["Variables", T("Maximum $M = 5$ V, minimum $m = -1$ V<br>$t_0 = 1$ ms, $T = 4$ ms: $f = 1/T = 250$ Hz<br>$\\omega = 2\\pi f = 500\\pi$ rad/s")],
        ["DC", "A_0 = \\dfrac{M + m}{2} = \\dfrac{5 + (-1)}{2} = 2\\ \\text{V}"],
        ["Amplitude", "\\cH{A} = \\dfrac{M - m}{2} = \\dfrac{5 - (-1)}{2} = \\cH{3}\\ \\text{V}"],
        ["Phase", "\\cS{\\phi} = -360^\\circ \\times \\dfrac{t_0}{T} = -360^\\circ \\times \\dfrac{1}{4} = \\cS{-90^\\circ}"],
        ["ans", T("$v(t) = 2 + 3\\cos(500\\pi t - 90^\\circ)$ V")],
      ], plot({ h: 310, x: [0, 7], y: [-1.6, 6.6], xticks: [0, 1, 3, 5, 7], yticks: [-1, 2, 5], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)",
        curves: [{ f: (t) => 2 + 3 * cos(0.5 * PI * (t - 1)), cls: "s0" }] }), { gap: 16 })),

      inClass(1, 2, 2, practice(P3, "Practice: the balance of three motor currents", "A technician records the three currents of a motor as $i_a = 10\\sin(100\\pi t + 90^\\circ)$, $i_b = -10\\cos(100\\pi t + 60^\\circ)$ and $i_c = -10\\sin(100\\pi t + 30^\\circ)$ A. Currents are balanced when their amplitudes are equal and their phases are 120° apart. Is this motor balanced?", [
        ["Read", T("Write each current as a positive cosine.<br>$\\sin$: −90°, $\\;-\\cos$: ±180°, $\\;-\\sin$: +90°")],
        ["$i_a$", "\\cH{10}\\cos(\\omega t + 90^\\circ - 90^\\circ) = \\cH{10}\\cos(\\omega t)"],
        ["$i_b$", "\\cH{10}\\cos(\\omega t + 60^\\circ - 180^\\circ) = \\cH{10}\\cos(\\omega t \\cS{\\,-\\,120^\\circ})"],
        ["$i_c$", "\\cH{10}\\cos(\\omega t + 30^\\circ + 90^\\circ) = \\cH{10}\\cos(\\omega t \\cS{\\,+\\,120^\\circ})"],
        ["ans", T("Yes: 10 A each, at $0^\\circ$, $-120^\\circ$ and $120^\\circ$")],
      ], (() => {
        const ax = { x: [-1.55, 1.55], y: [-1.2, 1.2], curves: circle(1) };
        return DRAW(plane(ax), plane(Object.assign({}, ax, { arrows: [[0, 0, 1, 0, 2], [0, 0, -0.5, 0.866, 2], [0, 0, -0.5, -0.866, 2]], labels: [[1.02, 0.08, "$i_a$", "bl", "c2"], [-0.55, 0.9, "$i_c$", "br", "c2"], [-0.55, -0.9, "$i_b$", "tr", "c2"]] })), { step: 5 });
      })(), { labelw: 92, gap: 16 })),

      /* ---------------- 4. Line spectra ---------------- */
      divider(P4, { y: [0, 1.2], stems: [{ x: [0.4, 1.2, 2, 2.8, 3.6], y: [0.45, 1, 0.7, 0.5, 0.3], cls: "2", arrow: true }] }),

      concept(P4, "Time domain and frequency domain", DEF([
        ["$t$", 0, "Time domain", "The graph shows the value of the signal at each time. The three frequencies are hard to see."],
        ["$f$", 1, "Frequency domain: the spectrum", "The graph shows the size of each frequency. One line stands for one sinusoid. Here the amplitudes are 1, 0.6 and 0.4."],
      ], { rowh: 220, gap: 16 }), [
        plot({ h: 224, x: [0, 2], y: [-2.1, 2.6], xticks: [0, 1, 2], yticks: [], xlabel: "$t$ (ms)", ylabel: "$x(t)$", pad: { l: 24, r: 88, t: 20, b: 40 }, curves: [{ f: (t) => cos(TAU * t) + 0.6 * cos(2 * TAU * t - PI / 2) + 0.4 * cos(4 * TAU * t + PI / 4), cls: "s0" }] }),
        ...spectrum([[1, 1, 0], [2, 0.6, 0], [4, 0.4, 0]], { ha: 228, phase: false }).map((b) => { b.cfg.xlabel = "$f$ (kHz)"; b.cfg.pad.r = 100; return b; }),
      ]),

      concept(P4, "One-sided line spectrum", [
        KEY("x(t) = \\cH{A_0} + \\textstyle\\sum \\cH{A}\\cos(2\\pi \\cT{f}\\, t + \\cS{\\phi})"),
        DEF([
          ["$A$", 2, "Amplitude spectrum", "A line of height $A$ at the frequency $f$"],
          ["$\\phi$", 4, "Phase spectrum", "A line of height $\\phi$ at the frequency $f$"],
          ["$A_0$", 2, "DC value", "A line of height $A_0$ at $f = 0$"],
        ]),
        T("The sign $\\textstyle\\sum$ means: add all the sinusoids of the signal. The figure shows this one:"),
        KEY("2 + \\cH{3}\\cos(2\\pi\\cdot\\cT{100}\\,t \\cS{\\,-\\,60^\\circ})", { tone: "ans" }),
      ], spectrum([[0, 2, 0], [100, 3, -60]], { ha: 250, hp: 190 })),

      example(P4, "Example: from an equation to its spectrum", "$v(t) = 2 - 5\\cos(100\\pi t + 30^\\circ) + 3\\sin(300\\pi t)$ V", "the one-sided spectrum", [
        ["$-\\cos$", T("A minus sign is a phase of +180° or −180°. Choose the one that keeps the phase between −180° and 180°. $30^\\circ + 180^\\circ = 210^\\circ$ is too large, so take −180°:"), "30^\\circ - 180^\\circ = \\cS{-150^\\circ}", "-5\\cos(100\\pi t + 30^\\circ) = \\cH{5}\\cos(100\\pi t \\cS{\\,-\\,150^\\circ})"],
        ["$\\sin$", T("A sine is a cosine with the phase −90°:"), "3\\sin(300\\pi t) = \\cH{3}\\cos(300\\pi t \\cS{\\,-\\,90^\\circ})"],
        ["Lines", "\\cT{f} = \\dfrac{\\omega}{2\\pi}: \\;\\; \\dfrac{100\\pi}{2\\pi} = \\cT{50\\ \\text{Hz}}, \\;\\; \\dfrac{300\\pi}{2\\pi} = \\cT{150\\ \\text{Hz}}"],
        ["ans", T("DC 2 V, &nbsp; 5 V at 50 Hz, &nbsp; 3 V at 150 Hz")],
      ], spectrum([[0, 2, 0], [50, 5, -150], [150, 3, -90]], { unit: "V", at: 4 }), { labelw: 88, gap: 14 }),

      concept(P4, "Euler's formula: an arrow of length 1", [
        KEY("e^{j\\cS{\\theta}} = \\cos\\cS{\\theta} + j\\sin\\cS{\\theta}, \\qquad j^2 = -1"),
        DEF([
          ["$\\theta$", 4, "The angle", "The arrow points at the angle $\\theta$ from the real axis, for example $\\theta = 60^\\circ$."],
          ["Re", 0, "Along the real axis: $\\cos\\theta$", "$\\cos 60^\\circ = 0.5$"],
          ["Im", 0, "Along the imaginary axis: $\\sin\\theta$", "$\\sin 60^\\circ = 0.866$"],
        ]),
        T("So $e^{j60^\\circ} = 0.5 + j0.866$. The length is $\\sqrt{0.5^2 + 0.866^2} = 1$."),
        T("$A e^{j\\phi}$ is an arrow of length $A$ at the angle $\\phi$. For example, $4e^{j30^\\circ}$ has the length 4 and the angle 30°: $4\\cos 30^\\circ + j4\\sin 30^\\circ = 3.46 + j2$."),
      ], plane({ x: [-1.25, 1.45], y: [-1.2, 1.3], curves: circle(1).concat([{ f: (x) => 866 * (x - 0.5), x: [0.5, 0.501], n: 2, cls: "sd pl-thin pl-dash" }, { f: (x) => Math.sqrt(Math.max(0, 0.0784 - x * x)), x: [0.14, 0.28], n: 80, cls: "s4 pl-thin" }]),
        arrows: [[0, 0, 0.5, 0.866, 4]],
        labels: [[0.56, 0.92, "$e^{j\\theta}$", "bl", "c4"], [0.3, 0.14, "$\\theta$", "l", "c4"], [0.3, -0.04, "$\\cos\\theta$", "t"], [0.54, 0.5, "$\\sin\\theta$", "l"]] })),

      concept(P4, "Where Euler's formula comes from", [
        FL([
          ["Name", "y = \\cos\\cS{\\theta} + j\\sin\\cS{\\theta}"],
          ["Start", T("At $\\theta = 0$, cos is 1 and sin is 0:"), "y = 1 + j0 = 1"],
          ["Change", rule("(\\cos\\theta)' = -\\sin\\theta, \\;\\; (\\sin\\theta)' = \\cos\\theta"), "y' = -\\sin\\cS{\\theta} + j\\cos\\cS{\\theta}"],
          ["Take out $j$", T("$j \\times j = -1$, so $-\\sin\\theta = j \\times j\\sin\\theta$:"), "y' = j\\,(\\cos\\cS{\\theta} + j\\sin\\cS{\\theta}) = j\\,y"],
          ["Compare", T("$e^{j\\theta}$ also starts at 1, and its derivative is also $j$ times itself. So it is the same function:"), "e^{j\\cS{\\theta}} = \\cos\\cS{\\theta} + j\\sin\\cS{\\theta}"],
        ], { labelw: 124, gap: 11, frag: false }),
      ], [
        plane({ x: [-1.3, 1.7], y: [-1.12, 1.24], curves: circle(1), arrows: [[0, 0, 0.866, 0.5, 4], [0.866, 0.5, 0.466, 1.193, 2]], labels: [[0.42, 0.14, "$y$", "l", "c4"], [0.74, 1, "$j\\,y$", "l", "c2"]] }),
        T("Times $j$ is a quarter turn. So the change (orange) is always at a right angle to the arrow, and the tip moves along the circle."),
      ]),

      concept(P4, "A cosine is two turning arrows", [
        FL([
          ["Add", "e^{j\\theta} + e^{-j\\theta} = (\\cos\\theta + j\\sin\\theta) + (\\cos\\theta - j\\sin\\theta)"],
          ["Cancel", "e^{j\\theta} + e^{-j\\theta} = 2\\cos\\theta + " + zero("j\\sin\\theta - j\\sin\\theta", "= 0")],
          ["Halve", "\\cos\\theta = \\dfrac{e^{j\\theta} + e^{-j\\theta}}{2}"],
          ["Put in", T("Use the angle $\\theta = 2\\pi ft + \\phi$, and multiply by $A$:")],
        ], { labelw: 88, gap: 14, frag: false }),
        KEY("\\cH{A}\\cos(2\\pi f t + \\phi) = \\cH{\\tfrac{A}{2}}\\,e^{j(2\\pi \\cT{f} t + \\phi)} + \\cH{\\tfrac{A}{2}}\\,e^{-j(2\\pi \\cT{f} t + \\phi)}", { tone: "ans" }),
        DEF([
          ["$+f$", 1, "One arrow turns anticlockwise", "Length $A/2$, $f$ turns per second"],
          ["$-f$", 4, "One arrow turns clockwise", "Length $A/2$, $f$ turns per second"],
        ], { gap: 10 }),
      ], W("turningPair", { w: FW })),

      concept(P4, "Two-sided line spectrum", [
        DEF([
          ["$A/2$", 2, "Two lines for each cosine", "Half of the amplitude at $+f$ and half at $-f$"],
          ["$\\pm\\phi$", 4, "Phase", "$+\\phi$ at $+f$ and $-\\phi$ at $-f$"],
          ["$A_0$", 2, "DC value", "One line of the full height at $f = 0$"],
        ]),
        KEY("2 + \\cH{3}\\cos(2\\pi\\cdot\\cT{100}\\,t \\cS{\\,-\\,60^\\circ})", { tone: "ans" }),
        T("One cosine is two arrows of the length $A/2$ that turn at $+f$ and $-f$. Here: 3/2 = 1.5 at each of ±100 Hz."),
      ], spectrum([[0, 2, 0], [100, 3, -60]], { two: true, ha: 244, hp: 214 })),

      example(P4, "Example: draw a two-sided spectrum", "$w(t) = 7 - 10\\cos(40\\pi t - 60^\\circ) + 4\\sin(120\\pi t)$ V", "the two-sided spectrum", [
        ["$-\\cos$", T("$-60^\\circ - 180^\\circ = -240^\\circ$ is too small. So take +180°:"), "-60^\\circ + 180^\\circ = \\cS{120^\\circ}", "-10\\cos(40\\pi t - 60^\\circ) = \\cH{10}\\cos(40\\pi t + \\cS{120^\\circ})"],
        ["$\\sin$", "4\\sin(120\\pi t) = \\cH{4}\\cos(120\\pi t \\cS{\\,-\\,90^\\circ})"],
        ["Lines", "\\cT{f} = \\dfrac{\\omega}{2\\pi}: \\quad \\dfrac{40\\pi}{2\\pi} = \\cT{20\\ \\text{Hz}}, \\quad \\dfrac{120\\pi}{2\\pi} = \\cT{60\\ \\text{Hz}}"],
        ["Halve", "\\cH{10/2 = 5}\\ \\text{at}\\ \\cT{\\pm 20\\ \\text{Hz}}, \\quad \\cH{4/2 = 2}\\ \\text{at}\\ \\cT{\\pm 60\\ \\text{Hz}}"],
        ["Phase", "\\cS{\\pm120^\\circ}\\ \\text{at}\\ \\pm 20\\ \\text{Hz}, \\qquad \\cS{\\mp90^\\circ}\\ \\text{at}\\ \\pm 60\\ \\text{Hz}"],
        ["ans", T("7 V at DC, 5 V and 2 V on each side")],
      ], spectrum([[0, 7, 0], [20, 10, 120], [60, 4, -90]], { two: true, unit: "V", at: 6, ha: 214, hp: 224 }), { labelw: 88, gap: 10 }),

      example(P4, "Example: read a two-sided spectrum", "The figure shows a two-sided spectrum. The DC line has the phase <b class='c4'>180°</b>.", "$x(t)$", [
        ["Equation", rule("\\text{each cosine has two lines of } A/2"), "\\cH{A} = 2 \\times \\text{height}, \\qquad \\cS{\\phi} = \\text{phase at } \\cT{{+}f}"],
        ["DC", "\\cH{4}\\cos\\cS{180^\\circ} = -4"],
        ["50 Hz", "\\cH{A = 2 \\times 3 = 6}, \\quad \\cS{\\phi = 45^\\circ}", "\\cT{\\omega = 2\\pi \\times 50 = 100\\pi}"],
        ["150 Hz", "\\cH{A = 2 \\times 1 = 2}, \\quad \\cS{\\phi = -90^\\circ}", "\\cT{\\omega = 2\\pi \\times 150 = 300\\pi}", rule("\\cos(\\theta - 90^\\circ) = \\sin\\theta")],
        ["ans", T("$x(t) = -4 + 6\\cos(100\\pi t + 45^\\circ)$ $+\\ 2\\sin(300\\pi t)$")],
      ], spectrum([[0, 4, 180], [50, 6, 45], [150, 2, -90]], { two: true, ha: 208, hp: 222 }), { gap: 12 }),

      concept(P4, "The product of two cosines is a sum", [
        FL([
          ["Two rules", "\\cos(a - b) = \\cos a\\cos b + \\sin a\\sin b", "\\cos(a + b) = \\cos a\\cos b - \\sin a\\sin b"],
          ["Add", T("Add both lines. The sines cancel:"), "\\cos(a - b) + \\cos(a + b)", "= 2\\cos a\\cos b + " + zero("\\sin a\\sin b - \\sin a\\sin b", "= 0")],
          ["Halve", T("Divide by 2:")],
        ], { labelw: 114, gap: 16, frag: false }),
        KEY("\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)", { tone: "ans" }),
        T("Check it with $a = 60^\\circ$ and $b = 30^\\circ$:<br>Left: $\\cos 60^\\circ \\times \\cos 30^\\circ = 0.5 \\times 0.866 = 0.433$.<br>Right: $½\\cos 30^\\circ + ½\\cos 90^\\circ = 0.433 + 0 = 0.433$."),
      ], [
        plot({ h: 210, x: [0, 1], y: [-1.2, 1.7], xticks: [0, 0.5, 1], yticks: [], xlabel: "$t$ (s)", ylabel: "5 Hz × 1 Hz", pad: { l: 24, r: 88, t: 22, b: 40 },
          curves: [{ f: (t) => cos(2 * PI * t), cls: "sd pl-dash pl-thin" }, { f: (t) => -cos(2 * PI * t), cls: "sd pl-dash pl-thin" }, { f: (t) => cos(2 * PI * t) * cos(10 * PI * t), cls: "s0", n: 1400 }] }),
        ...spectrum([[4, 0.5, 0], [6, 0.5, 0]], { phase: false, ha: 210 }),
        T("The product has two new frequencies: the difference, $5 - 1 = 4$ Hz, and the sum, $5 + 1 = 6$ Hz."),
      ]),

      example(P4, "Example: the product of two cosines", "$x(t) = 8\\cos(200\\pi t)\\cos(60\\pi t)$", "the two-sided spectrum", [
        ["Variables", T("$a = 200\\pi t$ and $b = 60\\pi t$")],
        ["Equation", "\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"],
        ["Angles", "a - b = 200\\pi t - 60\\pi t = 140\\pi t", "a + b = 200\\pi t + 60\\pi t = 260\\pi t"],
        ["Put in", T("$8 \\times ½ = 4$:"), "x(t) = \\cH{4}\\cos(140\\pi t) + \\cH{4}\\cos(260\\pi t)"],
        ["Lines", "140\\pi/2\\pi = \\cT{70}\\ \\text{Hz}, \\quad 260\\pi/2\\pi = \\cT{130}\\ \\text{Hz}"],
        ["ans", T("$4/2 = 2$ at ±70 and ±130 Hz. Nothing at 30 or 100 Hz")],
      ], [
        plot({ h: 186, x: [0, 70], y: [-9, 11], xticks: [0, 20, 40, 60], yticks: [], xlabel: "$t$ (ms)", ylabel: "$x(t)$", pad: { l: 24, r: 88, t: 18, b: 40 },
          curves: [{ f: (t) => 8 * cos(0.06 * PI * t), cls: "sd pl-dash pl-thin" }, { f: (t) => -8 * cos(0.06 * PI * t), cls: "sd pl-dash pl-thin" }, { f: (t) => 8 * cos(0.06 * PI * t) * cos(0.2 * PI * t), cls: "s0", n: 1400 }] }),
        ...spectrum([[70, 4, 0], [130, 4, 0]], { two: true, phase: false, ha: 204, at: 6 }),
      ], { gap: 12 }),

      inClass(2, 1, 2, practice(P4, "Practice: the display of an analysis program", "A computer program always shows two-sided spectra. A student measures $x(t) = 2 - 4\\cos(100\\pi t) + 6\\sin(300\\pi t + 30^\\circ)$ V with it. Draw the two graphs that the program shows.", [
        ["Read", T("Two-sided: half of each amplitude, at $\\pm f$.")],
        ["$-\\cos$", "0^\\circ + 180^\\circ = \\cS{180^\\circ}", "-4\\cos(100\\pi t) = \\cH{4}\\cos(100\\pi t + \\cS{180^\\circ})"],
        ["$\\sin$", "30^\\circ - 90^\\circ = \\cS{-60^\\circ}", "6\\sin(300\\pi t + 30^\\circ) = \\cH{6}\\cos(300\\pi t \\cS{\\,-\\,60^\\circ})"],
        ["Lines", "\\cT{f} = \\dfrac{\\omega}{2\\pi}: \\;\\; \\dfrac{100\\pi}{2\\pi} = \\cT{50\\ \\text{Hz}}, \\;\\; \\dfrac{300\\pi}{2\\pi} = \\cT{150\\ \\text{Hz}}"],
        ["Halve", "\\cH{4/2 = 2}\\ \\text{at}\\ \\cT{\\pm 50\\ \\text{Hz}}, \\quad \\cH{6/2 = 3}\\ \\text{at}\\ \\cT{\\pm 150\\ \\text{Hz}}"],
        ["ans", T("DC 2 V, phases $\\pm180^\\circ$ and $\\mp60^\\circ$")],
      ], spectrum([[0, 2, 0], [50, 4, 180], [150, 6, -60]], { two: true, unit: "V", draw: 6, ha: 166, hp: 206 }), { labelw: 88, gap: 14 })),

      inClass(2, 2, 2, practice(P4, "Practice: the output of a cheap inverter", "A technician measures the output voltage of a cheap 60 Hz inverter, but saves only the two-sided spectrum in the figure. Write the voltage $v(t)$. Which harmonic is present, and what does the DC line tell you about the voltage?", [
        ["Read", T("One cosine has two lines of the height $A/2$.")],
        ["60 Hz", "\\cH{A = 2 \\times 75 = 150}, \\quad \\cS{\\phi = -30^\\circ}", "\\cT{\\omega = 2\\pi \\times 60 = 120\\pi}"],
        ["180 Hz", "\\cH{A = 2 \\times 25 = 50}, \\quad \\cS{\\phi = 90^\\circ}", "\\cT{\\omega = 2\\pi \\times 180 = 360\\pi}"],
        ["ans", T("$20 + 150\\cos(120\\pi t - 30^\\circ)$ $+\\ 50\\cos(360\\pi t + 90^\\circ)$ V"), T("Harmonic $180/60 = 3$. The average is 20 V, not 0.")],
      ], spectrum([[0, 20, 0], [60, 150, -30], [180, 50, 90]], { two: true, unit: "V", ha: 172, hp: 200 }), { gap: 9 })),

      /* ---------------- 5. Two waves of the same frequency ---------------- */
      QUICK(P4, "a sinusoid and its lines", [
        ["Write $4\\sin(100\\pi t)$ as a cosine, and find its frequency.", "\\sin\\theta = \\cos(\\theta \\cS{\\,-\\,90^\\circ})", "4\\cos(100\\pi t \\cS{\\,-\\,90^\\circ})", "2\\pi\\cT{f} = 100\\pi, \\qquad \\cT{f} = \\dfrac{100\\pi}{2\\pi} = \\cT{50}\\ \\text{Hz}"],
        ["Write $-6\\cos(80\\pi t + 30^\\circ)$ with a positive amplitude.", "-\\cos\\theta = \\cos(\\theta \\cS{\\,+\\,180^\\circ})", "\\cS{30^\\circ + 180^\\circ = 210^\\circ}, \\qquad \\cS{210^\\circ - 360^\\circ = -150^\\circ}", "\\cH{6}\\cos(80\\pi t \\cS{\\,-\\,150^\\circ})"],
        ["A signal has lines at 60 Hz and 100 Hz. Find its period $T_0$.", "\\text{HCF of 60 and 100: } \\; \\cT{f_0} = \\cT{20}\\ \\text{Hz}", "\\cT{T_0} = \\dfrac{1}{\\cT{f_0}} = \\dfrac{1}{20} = 0.05\\ \\text{s} = \\cT{50}\\ \\text{ms}"],
        ["$x(t) = 3 + 8\\cos(200\\pi t)$. Find the lines of the two-sided spectrum.", "\\text{DC: } \\; \\cH{3}\\ \\text{at}\\ \\cT{0}\\ \\text{Hz, not halved}", "\\cT{f} = 200\\pi/2\\pi = \\cT{100}\\ \\text{Hz}", "\\cH{8/2 = 4}\\ \\text{at}\\ \\cT{-100}\\ \\text{Hz and at}\\ \\cT{100}\\ \\text{Hz}"],
      ]),

      divider(P5, { x: [0, 3], y: [-2.1, 2.3], curves: [{ f: (t) => cos(TAU * t), cls: "s1" }, { f: (t) => 0.8 * cos(TAU * t - 1), cls: "s4" }, { f: (t) => cos(TAU * t) + 0.8 * cos(TAU * t - 1), cls: "s3" }] }),

      concept(P5, "Two waves of the same frequency make one", DEF([
        ["$0^\\circ$", 4, "In the same direction, they add", "$1 + 0.8 = 1.8$. The peaks come at the same time."],
        ["$90^\\circ$", 4, "At a right angle, use Pythagoras", "$\\sqrt{1^2 + 0.8^2} = 1.28$. The sum is in between."],
        ["$180^\\circ$", 4, "In opposite directions, they cancel", "$1 - 0.8 = 0.2$. A peak meets a valley."],
      ], { rowh: 116, gap: 10 }), [0, 90, 180].map((d, i) => mini(116, { x: [0, 2.4], y: [-2, i ? 2 : 3.6], curves: [{ f: (t) => cos(TAU * t), cls: "s1 pl-thin" }, { f: (t) => 0.8 * cos(TAU * t - rad(d)), cls: "s4 pl-thin" }, { f: (t) => cos(TAU * t) + 0.8 * cos(TAU * t - rad(d)), cls: "s3" }], labels: i ? [] : [[0.05, 3.8, "<span class='c1'>wave 1</span>, <span class='c4'>wave 2</span>, <span class='c3'>sum</span>", "tl"]] })),
      { top: [T("Draw each sinusoid as an arrow. Its length is the amplitude, and its angle is the phase. Two waves of the same frequency turn equally fast, so the angle between them never changes. Their sum is one arrow, and so it is one sinusoid.")],
        bottom: [T("For any other angle, add the arrows as complex numbers.")] }),

      example(P5, "Example: two terms at the same frequency", "$x(t) = 3\\cos(100\\pi t) + 4\\sin(100\\pi t)$", "the one-sided spectrum", [
        ["Variables", T("$A_1 = 3$, $\\phi_1 = 0^\\circ$<br>$A_2 = 4$, $\\phi_2 = -90^\\circ$, because it is a sine")],
        ["Equation", T("Add the two arrows. The sum is the arrow $z$, with the length $|z|$ and the angle $\\angle z$:"), "z = \\cH{A_1}e^{j\\cS{\\phi_1}} + \\cH{A_2}e^{j\\cS{\\phi_2}}, \\quad \\cH{A} = |z|, \\quad \\cS{\\phi} = \\angle z"],
        ["Substitute", rule("e^{j0^\\circ} = 1, \\;\\; e^{-j90^\\circ} = -j"), "z = \\cH{3}e^{j\\cS{0^\\circ}} + \\cH{4}e^{-j\\cS{90^\\circ}} = 3 - j4"],
        ["Calculate", "\\cH{A} = \\sqrt{3^2 + 4^2} = \\cH{5}", "\\cS{\\phi} = \\tan^{-1}(-4/3) = \\cS{-53.1^\\circ}"],
        ["ans", T("One line, not two: $5\\cos(100\\pi t - 53.1^\\circ)$")],
      ], plane({ x: [-0.7, 4.6], y: [-4.5, 0.9], arrows: [[0, 0, 3, 0, "d"], [3, 0, 3, -4, "d"], [0, 0, 3, -4, 2]],
        labels: [[1.5, 0.1, "3", "b", "dim"], [3.12, -2, "4", "l", "dim"], [1.35, -2.1, "5", "tr", "c2"], [0.75, -0.38, "$-53.1^\\circ$", "l", "c4"]] }), { gap: 11 }),

      concept(P5, "One wave on two paths", [
        T("A sound reaches you directly, and again over a wall. Both copies have the same frequency."),
        FL([
          ["Delay", T("A path of the length $\\ell$ takes time:"), "\\cT{t_1} = \\ell_1/v, \\qquad \\cS{t_2} = \\ell_2/v"],
          ["Sum", T("Each copy has its own gain $g$:"), "y(t) = \\cT{g_1}\\,x(t - \\cT{t_1}) + \\cS{g_2}\\,x(t - \\cS{t_2})"],
          ["Turns", T("A wave makes $f$ turns in one second. So in the time $t_1$, it makes $ft_1$ turns. A whole turn changes nothing.")],
        ], { labelw: 96, gap: 12, frag: false }),
        KEY(["\\text{whole turns apart: the copies add}", "\\text{half a turn apart: the copies cancel}"], { tone: "ans" }),
      ], [W("twoPaths", { w: FW, h: 230, tx: "", rx: "", l1: "direct: $\\ell_1, g_1$", l2: "$\\ell_2, g_2$" }), T("The speed $v$ is 340 m/s for sound, and $3 \\times 10^8$ m/s for radio waves.")]),

      example(P5, "Example: the sound of a pump on two paths", "A pump makes the sound $x(t) = 6\\cos(200\\pi t)$. Path 1: <b class='c1'>34 m</b>, gain <b class='c1'>0.5</b>. Path 2, over a wall: <b class='c4'>51 m</b>, gain <b class='c4'>0.25</b>. The speed is 340 m/s.", "$y(t)$", [
        ["Delays", "\\cT{t_1} = 34/340 = \\cT{0.1}, \\;\\; \\cS{t_2} = 51/340 = \\cS{0.15}\\ \\text{s}"],
        ["Turns", T("$f = 200\\pi/2\\pi = 100$ Hz:"), "100 \\times \\cT{0.1} = 10, \\qquad 100 \\times \\cS{0.15} = 15"],
        ["Add", T("Both are whole turns, so the copies add:"), "\\cT{0.5} \\times 6 + \\cS{0.25} \\times 6 = 3 + 1.5 = 4.5"],
        ["52.7 m", T("If path 2 is 52.7 m, they cancel in part:"), "100 \\times \\cS{52.7}/340 = 15.5, \\qquad 3 - 1.5 = 1.5"],
        ["ans", T("$4.5\\cos(200\\pi t)$. With 52.7 m: 1.5")],
      ], [W("twoPaths", { w: FW, h: 170, tx: "", rx: "", l1: "34 m", l2: "51 m" }), mini(150, { x: [0, 2.4], y: [-5, 8], curves: [{ f: (t) => 3 * cos(TAU * t), cls: "s1 pl-thin" }, { f: (t) => 1.5 * cos(TAU * t), cls: "s4 pl-thin" }, { f: (t) => 4.5 * cos(TAU * t), cls: "s3" }], labels: [[0.05, 8.4, "<span class='c1'>path 1</span>, <span class='c4'>path 2</span>, <span class='c3'>sum</span>", "tl"]] })], { gap: 16 }),

      inClass(3, 1, 2, practice(P5, "Practice: two motors on one cable", "Two motors share one cable. Motor 1 takes $30\\cos(100\\pi t)$ A, and motor 2 takes $40\\cos(100\\pi t - 90^\\circ)$ A. A student says: \"The cable carries a peak of 70 A.\" Is this right? Write the total current as one cosine.", [
        ["Arrows", T("The angle between the currents is 90°, so they do not simply add."), "z = \\cH{30} + \\cH{40}e^{-j\\cS{90^\\circ}} = 30 - j40"],
        ["Length", "\\cH{A} = \\sqrt{30^2 + 40^2} = \\sqrt{2500} = \\cH{50}\\ \\text{A}"],
        ["Angle", "\\cS{\\phi} = \\tan^{-1}(-40/30) = \\cS{-53.1^\\circ}"],
        ["ans", T("No. It is $50\\cos(100\\pi t - 53.1^\\circ)$ A: a peak of 50 A.")],
      ], plot({ h: 300, x: [0, 40], y: [-55, 78], xticks: [0, 10, 20, 30, 40], yticks: [-40, 0, 40], xlabel: "$t$ (ms)", ylabel: "the two currents (A)", curves: [{ f: (t) => 30 * cos(0.1 * PI * t), cls: "s0" }, { f: (t) => 40 * cos(0.1 * PI * t - PI / 2), cls: "sd" }] }), { gap: 14 })),

      inClass(3, 2, 2, practice(P5, "Practice: an alarm in a hall", "An alarm makes a tone of 170 Hz. A worker hears it directly over 20 m with the amplitude 3, and again over a wall after 21 m with the amplitude 2. Sound travels at 340 m/s. Which amplitude does the worker hear? The company changes the tone to 340 Hz. Is the alarm louder or weaker now?", [
        ["Difference", T("The second path is 1 m longer. It takes $1/340$ s more.")],
        ["170 Hz", "170 \\times 1/340 = 0.5\\ \\text{turn}", T("Half a turn: the copies cancel in part."), "3 - 2 = 1"],
        ["340 Hz", "340 \\times 1/340 = 1\\ \\text{turn} \\;\\to\\; 3 + 2 = 5"],
        ["ans", T("1 with 170 Hz. With 340 Hz it is 5: much louder at this place.")],
      ], [W("twoPaths", { w: FW, h: 230, tx: "", rx: "", l1: "20 m", l2: "21 m" })], { gap: 11 })),

      /* ---------------- 6. Energy and power ---------------- */
      divider(P6, { y: [-1.1, 1.3], curves: [{ f: (t) => cos(PI * t), cls: "sd pl-dash" }, { f: (t) => cos(PI * t) ** 2, cls: "s2", fill: "f2" }, { f: () => 0.5, n: 2, cls: "s3" }] }),

      concept(P6, "Energy signals and power signals", [
        T("The power in a resistor is $v^2/R$ or $i^2R$. With $R = 1$ Ω, it is simply $x^2(t)$ at each moment."),
        T("<b>Energy signal</b>: it ends or dies away. Add up the power over all time:"),
        KEY("E = \\int_{-\\infty}^{\\infty} \\cH{x^2(t)}\\,dt \\quad \\text{(joules)}"),
        T("<b>Power signal</b>: it goes on for ever, so its energy is infinite. Use the average over one period:"),
        KEY("P = \\dfrac{1}{\\cT{T_0}}\\int_0^{\\cT{T_0}} \\cH{x^2(t)}\\,dt \\quad \\text{(watts)}"),
        T("For another resistor, divide by $R$ for a voltage, or multiply by $R$ for a current."),
      ], [
        mini(210, { x: [-0.6, 4], y: [-0.5, 1.4], curves: [{ f: (t) => (t < 0 ? 0 : exp(-t) * cos(5 * t)), cls: "s2", fill: "f2", n: 1400 }], labels: [[0.9, 1.4, "it dies away", "tl"]] }),
        mini(210, { y: [-1.2, 1.9], curves: [{ f: (t) => cos(PI * t), cls: "s2", fill: "f2" }], labels: [[0.1, 1.9, "it goes on for ever", "tl"]] }),
      ]),

      example(P6, "Example: the energy of a discharge", "A capacitor discharges into <b>50 Ω</b>: $v(t) = 10e^{-5t}$ V for $t \\ge 0$.", "the energy $E$", [
        ["Square", "v^2(t) = 10^2 \\times e^{-2 \\times 5t} = \\cH{100}e^{-10t}"],
        ["Integrate", "\\int_0^\\infty \\cH{100}e^{-10t}\\,dt = \\left[\\dfrac{\\cH{100}e^{-10t}}{-10}\\right]_0^\\infty", "= \\left[-10e^{-10t}\\right]_0^\\infty"],
        ["Upper", T("For $t \\to \\infty$, the exponential has died away: 0")],
        ["Lower", T("At $t = 0$, $e^0 = 1$: $\\;-10 \\times 1 = -10$")],
        ["Subtract", "0 - (-10) = 10\\ \\text{V}^2\\text{s}"],
        ["Divide", T("The power is $v^2/R$: $\\;E = 10/50$")],
        ["ans", T("$E = 0.2$ J")],
      ], plot({ x: [0, 0.8], y: [0, 12.5], xticks: [0, 0.4, 0.8], yticks: [5, 10], xlabel: "$t$ (s)", ylabel: "$v(t)$ (V)", curves: [{ f: (t) => 10 * exp(-5 * t), cls: "s2", fill: "f2" }] }), { gap: 12 }),

      example(P6, "Example: a ramp and a step", "The voltage in the figure is across <b>1 Ω</b>.", "the energy $E$", [
        ["Parts", T("From 0 to 2 s, it rises 6 V in 2 s: $x = 3t$.<br>From 2 to 3 s, it stays at 6 V: $x = 6$.")],
        ["Ramp", "\\int_0^2 (\\cH{3t})^2\\,dt = \\int_0^2 9t^2\\,dt = \\left[3t^3\\right]_0^2", "= 3 \\times 2^3 - 3 \\times 0^3 = \\cH{24}"],
        ["Step", "\\int_2^3 \\cH{6}^2\\,dt = \\left[36t\\right]_2^3 = 36 \\times 3 - 36 \\times 2 = \\cH{36}"],
        ["Add", "E = 24 + 36"],
        ["ans", T("$E = 60$ J")],
      ], plot({ x: [0, 4], y: [0, 7.8], xticks: [0, 1, 2, 3, 4], yticks: [3, 6], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", curves: [{ f: (t) => (t < 2 ? 3 * t : t < 3 ? 6 : 0), cls: "s2", fill: "f2", n: 2400 }] }), { gap: 16 }),

      concept(P6, "The power of a sinusoid", [
        T("The square of $A\\cos\\theta$ is $A^2\\cos^2\\theta$. What is the average of $\\cos^2\\theta$ over one full turn?"),
        TB(["$\\theta$", "0°", "90°", "180°", "270°", "Average"], [
          ["$\\cos\\theta$", "1", "0", "−1", "0", "0"],
          ["$\\cos^2\\theta$", "1", "0", "1", "0", "<b class='c3'>½</b>"],
        ], { full: true, center: [1, 2, 3, 4, 5] }),
        T("The square swings between 0 and 1, and ½ is in the middle. The rule for $\\cos a\\cos b$ with $a = b = \\theta$ shows the same:"),
        M("\\cos^2\\theta = \\tfrac{1}{2}\\cos 0 + \\tfrac{1}{2}\\cos 2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}" + zero("\\cos 2\\theta"), { style: { paddingLeft: "0" } }),
        KEY("P = \\cH{A}^2 \\times \\tfrac{1}{2} = \\dfrac{\\cH{A}^2}{2}", { tone: "ans" }),
        T("The frequency and the phase do not change it."),
      ], [
        mini(210, { x: [0, 2], y: [-1.25, 1.75], curves: [{ f: (t) => cos(TAU * t), cls: "s0" }, { f: () => 0, n: 2, cls: "s3" }], labels: [[0.08, 1.8, "$\\cos\\theta$: <span class='c3'>average 0</span>", "tl"]] }),
        mini(210, { x: [0, 2], y: [-0.4, 1.6], curves: [{ f: (t) => cos(TAU * t) ** 2, cls: "s2", fill: "f2" }, { f: () => 0.5, n: 2, cls: "s3" }], labels: [[0.08, 1.65, "$\\cos^2\\theta$: <span class='c3'>average ½</span>", "tl"]] }),
      ]),

      example(P6, "Example: energy or power?", "The figure shows four voltages across 1 Ω.", "the class of each one, and $E$ or $P$", [
        ["Pulse", T("It ends: energy signal.<br>2 V for 3 s: $E = 2^2 \\times 3 = 12$ J")],
        ["$5e^{-3t}$", T("It dies away: energy signal. $(5e^{-3t})^2 = 25e^{-6t}$<br>$E = \\int_0^\\infty 25e^{-6t}\\,dt = \\left[25e^{-6t}/(-6)\\right]_0^\\infty$<br>At $t = \\infty$: 0. At $t = 0$: $25/(-6) = -4.17$<br>$E = 0 - (-4.17) = 4.17$ J")],
        ["$4\\cos(10t)$", T("It goes on for ever: power signal.<br>$P = A^2/2 = 4^2/2 = 8$ W")],
        ["3 V DC", T("It goes on for ever: power signal.<br>$P = 3^2 = 9$ W")],
      ], [
        { y: [-0.2, 1.3], curves: [{ f: (t) => (t > 0.6 && t < 2.6 ? 0.9 : 0), cls: "s2", fill: "f2", n: 2400 }] },
        { y: [-0.2, 1.3], curves: [{ f: (t) => (t < 0.6 ? 0 : exp(-1.2 * (t - 0.6))), cls: "s2", fill: "f2", n: 2400 }] },
        { curves: [{ f: (t) => cos(2.2 * PI * t), cls: "s2", fill: "f2" }] },
        { y: [-0.2, 1.3], curves: [{ f: () => 0.8, n: 2, cls: "s2", fill: "f2" }] },
      ].map((b) => mini(108, Object.assign({ pad: { l: 10, r: 40, t: 14, b: 4 } }, b))), { labelw: 128, rowh: 108, gap: 5 }),

      concept(P6, "The RMS value", [
        T("Which DC voltage heats a resistor as much as this signal? Its square must be the average power:"),
        FL([
          ["Square", T("$x^2(t)$ is the power in 1 Ω at each moment.")],
          ["Average", T("The average over one period is $P$.")],
          ["Root", "X_{\\text{rms}}^2 = P \\;\\;\\to\\;\\; X_{\\text{rms}} = \\sqrt{P}"],
          ["Sinusoid", "X_{\\text{rms}} = \\sqrt{\\dfrac{\\cH{A}^2}{2}} = \\dfrac{\\cH{A}}{\\sqrt{2}} = 0.707\\,\\cH{A}"],
        ], { labelw: 116, gap: 14, frag: false }),
        KEY("\\text{mains: peak } \\cH{325}\\ \\text{V} \\;\\to\\; 325 \\times 0.707 = \\cR{230}\\ \\text{V RMS}", { tone: "ans" }),
        T("RMS means root mean square. Meters and the labels of machines give RMS values."),
      ], [
        W("fnplot", { w: FW, h: 140, x: [0, 2], y: [0, 1.15], xticks: [], yticks: [], xlabel: "$t$", xlabelAnchor: "bl", grid: false, pad: { l: 10, r: 78, t: 16, b: 10 }, curves: [{ f: (t) => cos(TAU * t) ** 2, cls: "s2", fill: "f2" }], labels: [[2.04, 1, "$x^2(t)$", "l", "c2"]] }),
        W("fnplot", { w: FW, h: 140, x: [0, 2], y: [0, 1.15], xticks: [], yticks: [], xlabel: "$t$", xlabelAnchor: "bl", grid: false, pad: { l: 10, r: 78, t: 16, b: 10 }, curves: [{ f: (t) => cos(TAU * t) ** 2, cls: "sd pl-dash pl-thin" }, { f: () => 0.5, n: 2, cls: "s2", fill: "f2" }], labels: [[2.04, 0.55, "$P$", "l", "c2"]] }),
        W("fnplot", { w: FW, h: 150, x: [0, 2], y: [-1.1, 1.15], xticks: [], yticks: [], xaxis: "zero", xlabel: "$t$", xlabelAnchor: "tl", grid: false, pad: { l: 10, r: 78, t: 16, b: 6 }, curves: [{ f: (t) => cos(TAU * t), cls: "s0" }, { f: () => 0.707, n: 2, cls: "s3" }], labels: [[2.04, 0.707, "$X_{\\text{rms}}$", "l", "c3"]] }),
      ]),

      concept(P6, "Power from the line spectrum", [
        T("Two sinusoids with different frequencies: what is the power of the sum?"),
        M("(x_1 + x_2)^2 = x_1^2 + x_2^2 +" + zero("2x_1x_2"), { style: { paddingLeft: "0" } }),
        T("The product $x_1x_2$ is again two cosines, at the sum and at the difference of the frequencies. Each one has the average 0, so the powers simply add."),
        KEY("\\text{one-sided: } P = \\cH{A_0}^2 + \\textstyle\\sum \\dfrac{\\cH{A}^2}{2} \\qquad 2^2 + \\dfrac{3^2}{2} = 8.5\\ \\text{W}"),
        T("Two-sided, each line is $A/2$, and $(A/2)^2 + (A/2)^2 = A^2/2$:"),
        KEY("\\text{two-sided: } P = \\textstyle\\sum (\\cH{\\text{height}})^2 \\quad 2^2 + 1.5^2 + 1.5^2 = 8.5\\ \\text{W}"),
        T("With equal frequencies, add the arrows first."),
      ], [...spectrum([[0, 2, 0], [100, 3, 0]], { phase: false, ha: 240 }), ...spectrum([[0, 2, 0], [100, 3, 0]], { phase: false, ha: 240, two: true })]),

      example(P6, "Example: a cable that carries harmonics", "A cable of <b>2 Ω</b> carries a current with the one-sided spectrum in the figure.", "$I_{\\text{rms}}$, the heat, the harmonic part", [
        ["Variables", T("$A_1 = 10$, $A_5 = 4$, $A_7 = 3$ A, $R = 2$ Ω")],
        ["Equation", "I_{\\text{rms}}^2 = \\textstyle\\sum \\dfrac{\\cH{A}^2}{2}, \\qquad P = I_{\\text{rms}}^2 R"],
        ["Substitute", "I_{\\text{rms}}^2 = \\dfrac{\\cH{10}^2 + \\cH{4}^2 + \\cH{3}^2}{2} = 62.5", "P_{5,7} = \\dfrac{\\cH{4}^2 + \\cH{3}^2}{2} \\times 2 = 25\\ \\text{W}"],
        ["Calculate", "I_{\\text{rms}} = \\sqrt{62.5} = 7.91\\ \\text{A}", "P = 62.5 \\times 2 = 125\\ \\text{W}, \\quad 25/125 = 0.20"],
        ["ans", T("7.91 A, 125 W, harmonics 20%")],
      ], spectrum([[50, 10, 0], [250, 4, 0], [350, 3, 0]], { unit: "A", phase: false, ha: 320 }), { gap: 16 }),

      { kind: "concept", part: P6, title: "Choose the method",
        blocks: [TB(["What you have", "What to use", "Take care"], [
          ["A signal that ends or dies away", "Energy: integrate $x^2(t)$ over all time", "Its average power is 0."],
          ["A periodic waveform with corners or gaps", "Power: average $x^2(t)$ over one period", "Include the time when the signal is 0."],
          ["A sum of sinusoids, or a line spectrum", "Power: $A_0^2$ plus $A^2/2$ for each line", "First add the terms of equal frequency."],
          ["The reading of a meter", "Power: $V_{\\text{rms}}^2/R$ or $I_{\\text{rms}}^2 R$", "Meters and ratings give RMS, not peak."],
        ], { full: true, widths: [370, 400, 350] }),
        T("Choose the spectrum when the signal is a sum of sinusoids: there is no integral to solve.")] },

      solved(P6, "Example: choose the method", "An engineer has four results for a heater of 50 Ω: (a) one surge on a screen, (b) the spectrum of its current, with a line of 4 A at 50 Hz and a line of 2 A at 150 Hz, (c) a voltage that is 400 V for 2 ms of each 5 ms and 0 V for the rest, and (d) a multimeter that shows 230 V. How does the engineer find the energy or the power in each case?", [
        ["", T("It dies away: an energy signal. Integrate $v^2(t)/50$ from the start of the surge until it is over.")],
        ["", T("Lines: add $A^2/2$ for each line, then multiply by $R$.<br>$P = (4^2/2 + 2^2/2) \\times 50 = (8 + 2) \\times 50 = 500$ W")],
        ["", T("Periodic with gaps: average over one period.<br>$P = 400^2/50 \\times 2/5 = 3200 \\times 0.4 = 1280$ W")],
        ["", T("The meter already shows the RMS value.<br>$P = 230^2/50 = 1058$ W")],
      ], [
        mini(84, { y: [-0.2, 1.2], curves: [{ f: (t) => (t < 0.5 ? 0 : 1.35 * (exp(-(t - 0.5) / 0.9) - exp(-(t - 0.5) / 0.08))), cls: "s0", n: 1200 }] }),
        mini(84, { y: [0, 1.3], xlabel: "$f$", stems: [{ x: [0.9, 2.7], y: [1, 0.5], cls: "2", arrow: true }], labels: [[1.02, 0.8, "4 A", "l", "c2"], [2.82, 0.45, "2 A", "l", "c2"]] }),
        mini(84, { y: [0, 1.2], curves: [{ f: (t) => (t % 1 < 0.4 ? 1 : 0), x: [0, 3.99], cls: "s0", n: 2400 }] }),
        mini(84, { y: [-1.2, 1.2], curves: [{ f: (t) => cos(PI * t), cls: "s0" }, { f: () => 0.707, n: 2, cls: "s3" }] }),
      ], { labelw: 0, letters: true, rowh: 84, gap: 5 }),

      /* ---------------- 7. The impulse ---------------- */
      QUICK(P6, "power, RMS value and energy", [
        ["A sinusoid has the amplitude 10 V. Find its power at 1 Ω and its RMS value.", "P = \\dfrac{\\cH{A}^2}{2} = \\dfrac{10^2}{2} = \\cR{50}\\ \\text{W}", "V_{\\text{rms}} = \\sqrt{P} = \\sqrt{50} = \\cR{7.07}\\ \\text{V}"],
        ["$v(t) = 3 + 4\\cos(100\\pi t)$ V. Find its power at 1 Ω.", "P = \\cH{A_0}^2 + \\dfrac{\\cH{A}^2}{2} = 3^2 + \\dfrac{4^2}{2}", "= 9 + 8 = \\cR{17}\\ \\text{W}"],
        ["A pulse of 2 V lasts 3 s. Find its energy at 1 Ω.", "E = \\int_{\\cT{0}}^{\\cT{3}} \\cH{2}^2\\,dt = \\big[\\,4t\\,\\big]_{\\cT{0}}^{\\cT{3}}", "= 4 \\times 3 - 4 \\times 0 = \\cR{12}\\ \\text{J}"],
        ["A voltage is 10 V for 30% of each period and 0 V for the rest. Find its power at 1 Ω and its RMS value.", "P = \\cH{10}^2 \\times \\cT{0.3} = \\cR{30}\\ \\text{W}", "V_{\\text{rms}} = \\sqrt{30} = \\cR{5.48}\\ \\text{V}"],
      ]),

      divider(P7, { x: [-1, 3], y: [0, 4.6], xaxis: "bottom", curves: [[1, "sd pl-dash"], [0.5, "s1"], [0.25, "s2"]].map(([w, cls]) => ({ f: (t) => (Math.abs(t - 0.6) < w / 2 ? 1 / w : 0), cls, n: 2400 })), stems: [{ x: [2.3], y: [4], cls: "3", arrow: true }] }),

      concept(P7, "An impulse: very short, but with an area", [
        T("A hammer blow and a switching spike are over in a moment, but they have an effect. The area counts, not the shape."),
        DEF([
          ["$\\tau$", 1, "Make a pulse shorter and higher", "Its width is $\\tau$ and its height is $1/\\tau$. The area is always $\\tau \\times 1/\\tau = 1$."],
          ["$\\delta(t)$", 0, "Let the width go to 0", "Now it is 0 everywhere, except at $t = 0$. Its area is still 1. This is the <b>impulse</b>."],
          ["$5\\,\\delta$", 2, "$5\\,\\delta(t - 2)$", "This is an impulse at $t = 2$ s with the area 5."],
        ], { gap: 12 }),
        T("In a graph, an arrow shows an impulse. The number beside it is the area."),
      ], [
        plot({ h: 236, x: [-1, 1.4], y: [0, 4.9], xticks: [0, 1], yticks: [1, 2, 4], xlabel: "$t$", ylabel: "equal areas", pad: { l: 30, r: 50, t: 24, b: 42 }, curves: [[1, "sd"], [0.5, "s1"], [0.25, "s0"]].map(([w, cls]) => ({ f: (t) => (Math.abs(t) < w / 2 ? 1 / w : 0), cls, n: 2400 })) }),
        plot({ h: 226, x: [-1, 3.6], y: [0, 6.4], xticks: [0, 2], yticks: [], grid: false, xlabel: "$t$ (s)", pad: { l: 30, r: 78, t: 24, b: 42 }, stems: [{ x: [0], y: [1.6], cls: "0", arrow: true }, { x: [2], y: [5], cls: "2", arrow: true }], labels: [[0.12, 1.6, "$\\delta(t)$, area 1", "l"], [2, 5.1, "$5\\,\\delta(t - 2)$", "b", "c2"]] }),
      ]),

      concept(P7, "An impulse picks one value", [
        T("Multiply a signal by an impulse at $t_0$, and integrate:"),
        FL([
          ["Only $t_0$", T("The impulse is 0 at all other times. So only the value $x(t_0)$ counts.")],
          ["Take out", T("$x(t_0)$ is one number. Put it in front:"), "\\int x(t)\\,\\delta(t - t_0)\\,dt = \\cH{x(t_0)}\\int \\delta(t - t_0)\\,dt"],
          ["Area", T("The area of the impulse is 1:"), "\\cH{x(t_0)} \\times 1 = \\cH{x(t_0)}"],
        ], { labelw: 116, gap: 14, frag: false }),
        KEY("\\int_{\\cT{t_a}}^{\\cT{t_b}} x(t)\\,\\delta(t - t_0)\\,dt = \\cH{x(t_0)} \\;\\;\\text{ if }\\; \\cT{t_a} < t_0 < \\cT{t_b}", { tone: "ans" }),
        T("If $t_0$ is outside the limits, the integral does not meet the impulse. Then the result is 0."),
      ], [
        plot({ h: 230, x: [0, 4], y: [0, 3.4], xticks: [[0.5, "$t_a$"], [2, "$t_0$"], [3.5, "$t_b$"]], yticks: [], grid: false, xlabel: "$t$", pad: { l: 24, r: 50, t: 24, b: 42 }, curves: [{ f: (t) => 1.6 + 0.8 * sin(1.3 * t), cls: "s0" }], stems: [{ x: [2], y: [1.6 + 0.8 * sin(2.6)], cls: "2", arrow: true }], dots: [[2, 1.6 + 0.8 * sin(2.6), "f2 s2"]], labels: [[2.1, 2.5, "$x(t_0)$", "l", "c2"], [1.1, 2.75, "$x(t)$", "b"]], vlines: [[0.5, "s1 pl-dash pl-thin"], [3.5, "s1 pl-dash pl-thin"]] }),
        T("The sampler of Chapter 6 works in this way: one impulse picks one value of the signal."),
      ]),

      example(P7, "Example: two integrals with an impulse", "$\\int_{-1}^{4} 8\\cos(\\pi t/6)\\,\\delta(t - 2)\\,dt$ and $\\int_{0}^{5} (t^2 + 1)\\,\\delta(t + 3)\\,dt$", "both values", [
        ["Place 1", T("The impulse is where $t - 2 = 0$: at $t = 2$. This is between −1 and 4.")],
        ["Value 1", T("Put $t = 2$ into the signal:"), "8\\cos(\\pi \\times 2/6) = 8\\cos 60^\\circ = 8 \\times 0.5 = \\cH{4}"],
        ["Place 2", T("The impulse is where $t + 3 = 0$: at $t = -3$. This is not between 0 and 5.")],
        ["Value 2", T("The integral misses the impulse: 0")],
        ["ans", T("4 and 0")],
      ], [
        plot({ h: 176, x: [-1.4, 4.6], y: [-7, 11.5], xticks: [-1, 2, 4], yticks: [], grid: false, yaxis: "zero", xlabel: "$t$", pad: { l: 14, r: 50, t: 20, b: 38 }, curves: [{ f: (t) => 8 * cos(PI * t / 6), cls: "s0" }], stems: [{ x: [2], y: [4], cls: "2", arrow: true }], dots: [[2, 4, "f2 s2"]], labels: [[2.25, 6.6, "value 4", "l", "c2"]], vlines: [[-1, "s1 pl-dash pl-thin"], [4, "s1 pl-dash pl-thin"]] }),
        plot({ h: 176, x: [-4.4, 5.8], y: [0, 34], xticks: [[-3, "−3"], [0, "0"], [5, "5"]], yticks: [], grid: false, xlabel: "$t$", pad: { l: 14, r: 50, t: 20, b: 38 }, curves: [{ f: (t) => t * t + 1, cls: "s0" }], stems: [{ x: [-3], y: [10], cls: "d", arrow: true }], vlines: [[0, "s1 pl-dash pl-thin"], [5, "s1 pl-dash pl-thin"]] }),
      ], { gap: 9 }),

      (() => {
        // the limits a and b as a band, and the impulse at t0: orange inside, grey outside
        const line = (a, b, t0) => { const lo = Math.min(a, t0), hi = Math.max(b, t0), d = (hi - lo) * 0.12;
          return W("fnplot", { w: 210, h: 84, x: [lo - d, hi + d], y: [0, 1.15], xticks: [[a, blue(a)], [b, blue(b)], [t0, String(t0).replace("-", "−")]], yticks: [], grid: false, yaxisLine: false, xaxis: "zero", pad: { l: 8, r: 20, t: 4, b: 30 },
            curves: [{ f: () => 0.62, x: [a, b], n: 2, cls: "none", fill: "f1" }], stems: [{ x: [t0], y: [1.1], cls: t0 > a && t0 < b ? "2" : "d", arrow: true }] }); };
        return QUICK(P7, "is the impulse inside the limits?", [
          ["$\\displaystyle\\int_{0}^{5} (3t - 1)\\,\\delta(t - 2)\\,dt$", line(0, 5, 2), T("The impulse is at 2: inside."), "t = 2\\text{: } \\; 3 \\times 2 - 1", "= 6 - 1 = \\cH{5}"],
          ["$\\displaystyle\\int_{3}^{5} (3t - 1)\\,\\delta(t - 2)\\,dt$", line(3, 5, 2), T("The impulse is at 2: outside."), "\\text{value} = \\cH{0}"],
          ["$\\displaystyle\\int_{-4}^{0} t^2\\,\\delta(t + 3)\\,dt$", line(-4, 0, -3), T("$t + 3 = 0$, so it is at −3: inside."), "t = -3\\text{: } \\; (-3)^2 = \\cH{9}"],
          ["$\\displaystyle\\int_{-1}^{1} 5e^{-2t}\\,\\delta(t - 0.5)\\,dt$", line(-1, 1, 0.5), T("The impulse is at 0.5: inside."), "5e^{-2 \\times 0.5} = 5e^{-1}", "= 5 \\times 0.368 = \\cH{1.84}"],
        ]);
      })(),

      inClass(4, 1, 2, practice(P7, "Practice: a filter in front of a load", "The figure shows the two-sided spectrum of the voltage across a 1 Ω load. A filter then removes the 300 Hz component. How much power does the load get before and after, and what percentage of the power is lost?", [
        ["Variables", T("DC: 2 V, ±100 Hz: 3 V, ±300 Hz: 1 V")],
        ["Equation", rule("(A/2)^2 + (A/2)^2 = A^2/2"), "P = \\textstyle\\sum (\\cH{\\text{height}})^2 \\quad \\text{(two-sided, 1 Ω)}"],
        ["Substitute", "\\text{Before: } P = \\cH{2}^2 + 2 \\times \\cH{3}^2 + 2 \\times \\cH{1}^2 = 24\\ \\text{W}", "\\text{After: } P = \\cH{2}^2 + 2 \\times \\cH{3}^2 = 22\\ \\text{W}"],
        ["Calculate", "\\text{loss} = \\dfrac{24 - 22}{24} = 0.083"],
        ["ans", T("24 W, then 22 W: a loss of 8.3%")],
      ], spectrum([[0, 2, 0], [100, 6, 0], [300, 2, 0]], { two: true, phase: false, unit: "V", ha: 310 }), { gap: 14 })),

      inClass(4, 2, 2, practice(P7, "Practice: a sampler", "A sampler multiplies a voltage by an impulse with the area 3, and integrates from 0 to 10 ms. The voltage is $v(t) = 4 + 2\\cos(100\\pi t)$ V. Which value does the sampler give when the impulse comes at 5 ms? What does it give when the impulse comes too late, at 15 ms?", [
        ["Place 1", T("5 ms is between 0 and 10 ms.")],
        ["Angle", "100\\pi \\times 0.005 = 0.5\\pi = 90^\\circ"],
        ["Voltage", "4 + 2\\cos(0.5\\pi) = 4 + 2 \\times 0 = 4\\ \\text{V}"],
        ["Area", T("The area is 3, not 1: $\\;3 \\times 4 = 12$")],
        ["Place 2", T("15 ms is outside the limits: 0")],
        ["ans", T("12 at 5 ms, and 0 at 15 ms")],
      ], plot({ h: 300, x: [0, 24], y: [0, 8.4], xticks: [0, 5, 10, 15, 20], yticks: [[4, "4"]], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", pad: { l: 24, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 4 + 2 * cos(0.1 * PI * t), cls: "s0" }], vlines: [[10, "s1 pl-dash pl-thin"]] }), { gap: 13 })),

      /* ---------------- 8. Chapter review and homework ---------------- */
      divider(P8, { curves: [{ f: (t) => 1.1 * cos(PI * t / 4 - 0.6) , cls: "sd pl-dash" }, { f: (t) => -1.1 * cos(PI * t / 4 - 0.6), cls: "sd pl-dash" }, { f: (t) => 1.1 * cos(PI * t / 4 - 0.6) * cos(6 * PI * t), cls: "s2", n: 1600 }] }),

      { kind: "summary", part: P8, title: "Summary",
        cols: [[
          DEF([
            ["1", 0, "Signals", "Ask three questions: which frequencies, when, and how much power?"],
            ["2", 4, "Shift and scale", "Take the factor out: $x(a(t - t_0))$. Divide each time by $a$, then add $t_0$."],
            ["3", 1, "Sinusoids", "$A\\cos(2\\pi ft + \\phi)$ with $A > 0$. A sum repeats every $1/f_0$."],
            ["4", 2, "Line spectra", "One-sided: a line $A$ at $f$. Two-sided: two lines $A/2$ at $\\pm f$."],
          ], { gap: 8 }),
        ], [
          DEF([
            ["5", 4, "Equal frequencies", "Add the arrows. Whole turns add, and half turns cancel."],
            ["6", 2, "Energy and power", "A sinusoid has the power $A^2/2$. The powers of different frequencies add."],
            ["7", 0, "Impulse", "It has no width, but an area. It picks one value of a signal."],
          ], { gap: 8 }),
        ]] },

      { kind: "formulas", part: P8, title: "Key formulas (1)",
        cols: [[
          KEY("x(at + b) = x\\big(\\cT{a}(t - \\cS{t_0})\\big), \\quad \\cS{t_0} = -\\dfrac{b}{a}"),
          KEY("\\cT{f} = \\dfrac{1}{T}, \\quad \\cS{\\phi} = -360^\\circ\\,\\dfrac{\\cS{t_0}}{T}, \\quad \\cT{T_0} = \\dfrac{1}{f_0}"),
          KEY(["\\sin\\theta = \\cos(\\theta \\cS{\\,-\\,90^\\circ})", "-\\cos\\theta = \\cos(\\theta \\cS{\\,+\\,180^\\circ})"]),
          KEY("y(t) = g_1x(t - t_1) + g_2x(t - t_2), \\;\\; t_1 = \\ell_1/v"),
        ], [
          KEY("E = \\int_{-\\infty}^{\\infty} \\cH{x^2(t)}\\,dt, \\quad P = \\dfrac{1}{\\cT{T_0}}\\int_0^{\\cT{T_0}} \\cH{x^2(t)}\\,dt"),
          KEY("\\text{sinusoid: } P = \\dfrac{\\cH{A}^2}{2}, \\quad X_{\\text{rms}} = \\sqrt{P} = \\dfrac{\\cH{A}}{\\sqrt{2}}"),
          KEY("P = \\cH{A_0}^2 + \\textstyle\\sum \\dfrac{\\cH{A}^2}{2}"),
          KEY("\\int_{t_a}^{t_b} x(t)\\,\\delta(t - t_0)\\,dt = \\cH{x(t_0)}, \\;\\; t_a < t_0 < t_b"),
        ]] },

      { kind: "formulas", part: P8, title: "Key formulas (2): mathematics",
        cols: [[
          KEY("e^{j\\theta} = \\cos\\theta + j\\sin\\theta, \\qquad j^2 = -1"),
          KEY("\\cos\\theta = \\dfrac{e^{j\\theta} + e^{-j\\theta}}{2}"),
          KEY("|a + jb| = \\sqrt{a^2 + b^2}, \\quad \\angle = \\tan^{-1}(b/a)"),
        ], [
          KEY("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"),
          KEY("\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"),
          KEY("\\int e^{-at}\\,dt = \\dfrac{e^{-at}}{-a}, \\qquad \\int t^2\\,dt = \\dfrac{t^3}{3}"),
        ]] },

      { kind: "terms", part: P8, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["period $T_0$", "the shortest time after which a signal repeats"],
          ["fundamental frequency $f_0$", "the highest common factor of the frequencies in a periodic signal"],
          ["harmonic", "a sinusoid at a whole multiple of $f_0$"],
          ["phase $\\phi$", "the angle of a sinusoid at $t = 0$"],
          ["line spectrum", "the amplitude and the phase of each frequency in a signal"],
          ["gain of a path", "the factor by which a path makes the amplitude smaller"],
          ["energy signal", "a signal that ends or dies away: its energy is finite"],
          ["power signal", "a signal that goes on for ever: its average power is finite"],
          ["RMS value", "the DC value that gives the same average power in a resistor"],
          ["impulse $\\delta(t)$", "a pulse with the width 0 and the area 1"],
        ], { full: true, widths: [370, null] })] },

      { kind: "review", part: P8, title: "Review questions",
        blocks: [L([
          "A student draws $x(2t - 6)$ as a pulse that is 2 times shorter and 6 s late. What is wrong?",
          "A sine and a cosine have the same amplitude and frequency. Which spectrum is different?",
          "Why does a two-sided spectrum show two lines for one cosine?",
          "Two loudspeakers play the same tone. Why is it weak at one place and loud at another?",
          "The peak of a sinusoidal voltage doubles. What happens to the RMS value and to the heat?",
          "Two sinusoids give 3 W each in the same resistor. When is the total power not 6 W?",
        ], { ordered: true })],
        answer: [L([
          "The delay is 3 s, because $x(2t - 6) = x(2(t - 3))$.",
          "Only the phase spectrum: the phases are $-90^\\circ$ and $0^\\circ$.",
          "A cosine is the sum of two arrows of half the length. They turn in opposite directions.",
          "The two paths are different. Half a turn apart, the waves cancel. Whole turns apart, they add.",
          "The RMS value $A/\\sqrt{2}$ is 2 times larger. The heat follows its square: $2^2 = 4$ times larger.",
          "When they have the same frequency. Then the arrows add first.",
        ], { ordered: true })] },

      homework(1, 1, [
          "A test set plays the record of a fault two times slower and starts it 3 s late. In the record, the pulse $x(t)$ begins at 0 s and ends at 2 s. When does the new pulse $y(t)$ begin and end? Write $y(t)$ in terms of $x(t)$, and draw it.",
          "A current is the sum of two parts: $4\\sin(60\\pi t)$ A and $-3\\cos(100\\pi t + 20^\\circ)$ A. Write both parts in standard form. After what time does the total current repeat?",
        ], [
          "Two times slower: $a = ½$. The delay is $t_0 = 3$ s, so $y(t) = x((t - 3)/2)$.<br>Begin: $0/½ + 3 = 3$ s. End: $2/½ + 3 = 7$ s. The pulse lasts 4 s, two times as long.",
          "$4\\cos(60\\pi t - 90^\\circ)$ A, and $3\\cos(100\\pi t - 160^\\circ)$ A because $20^\\circ - 180^\\circ = -160^\\circ$.<br>The frequencies are $60\\pi/2\\pi = 30$ Hz and 50 Hz. The highest common factor is 10 Hz, so it repeats every $1/10 = 0.1$ s.",
        ]),

      homework(2, 3, [
          "A program shows the two-sided spectrum of a voltage: 4 V at 0 Hz, 3 V at ±50 Hz and 1 V at ±150 Hz. All phases are 0. Write the voltage $v(t)$. Then draw the one-sided spectrum. Which lines are different, and why?",
          "Two loudspeakers on a platform play the same tone of 170 Hz equally loudly. A passenger stands 10 m from the first one and 13 m from the second one. Is the tone loud or weak there? The passenger walks on, and the distances are now 10 m and 14 m. What changes? Sound travels at 340 m/s.",
        ], [
          "Two lines make one cosine of twice the height: $v(t) = 4 + 6\\cos(100\\pi t) + 2\\cos(300\\pi t)$ V.<br>One-sided: 4 V at 0, 6 V at 50 Hz and 2 V at 150 Hz. The line at 0 Hz stays the same, because it is not split into two halves.",
          "3 m more takes $3/340$ s: $170 \\times 3/340 = 1.5$ turns. Half a turn is left, so the waves cancel, and the tone is very weak. With 4 m more: $170 \\times 4/340 = 2$ whole turns. The waves add, and the tone is loud.",
        ]),

      homework(3, 5, [
          "A cable of 0.5 Ω feeds a computer room. The current has peaks of 20 A at 50 Hz, 8 A at 150 Hz and 4 A at 250 Hz. Find the RMS current and the heat in the cable. By what percentage does the heat fall when a filter removes the 150 Hz current?",
          "A student must find $\\int_0^5 (5t + 1)\\,\\delta(t - 3)\\,dt$ and starts to integrate $5t + 1$. Explain why this is not necessary, and give the value. What is the result when the limits are 4 and 5?",
        ], [
          "$I_{\\text{rms}}^2 = (20^2 + 8^2 + 4^2)/2 = 240$ A², so $I_{\\text{rms}} = 15.5$ A, and the heat is $240 \\times 0.5 = 120$ W. Without 150 Hz: $(20^2 + 4^2)/2 = 208$ A², or 104 W. The heat falls by $16/120 = 13.3$%.",
          "The impulse is 0 everywhere except at $t = 3$. So only the value of $5t + 1$ at $t = 3$ counts: $5 \\times 3 + 1 = 16$. With the limits 4 and 5, the impulse is outside, and the result is 0.",
        ]),

      /* ---------------- 9. Examples to review at home: only what the lecture part teaches ---------------- */
      divider(P9, { curves: [{ f: (t) => cos(PI * t), cls: "sd pl-dash" }, { f: (t) => cos(PI * t - 1.1), cls: "s2" }], spans: [[0, 0.35, 1.17, 4, ""], [0.35, 2.35, 1.17, 1, ""]] }),

      home(P2, false, solved(P2, "Example: play a fault record again", "A recorder stores the fault pulse $x(t)$ in the figure. An engineer plays the record 3 times faster, and starts the playback 2 ms before $t = 0$. Write the new signal $y(t)$ in terms of $x(t)$, and find its begin and its end.", [
        ["Factor", T("3 times faster: $a = 3$<br>2 ms earlier: $t_0 = -2$ ms")],
        ["Equation", "y(t) = x\\big(\\cT{3}(t + \\cS{2})\\big) = x(3t + 6)"],
        ["Begin", "0/\\cT{3} + (\\cS{-2}) = -2\\ \\text{ms}"],
        ["End", "2/\\cT{3} + (\\cS{-2}) = 0.67 - 2 = -1.33\\ \\text{ms}"],
        ["ans", T("$x(3t + 6)$, from −2 ms to −1.33 ms")],
      ], [
        stepPlot({ h: 158, x: [-3, 3], xticks: [-2, -1, 0, 1, 2], xlabel: "$t$ (ms)", pad: { l: 10, r: 92, t: 16, b: 38 }, g: pulse, k: "0", pts: [[0, 1], [2, 0]], name: "$x(t)$" }),
        F(5, stepPlot({ h: 158, x: [-3, 3], xticks: [-2, -1, 0, 1, 2], xlabel: "$t$ (ms)", pad: { l: 10, r: 92, t: 16, b: 38 }, g: (t) => pulse(3 * (t + 2)), k: "4", pts: [[-2, 1], [-1.333, 0]], name: "$y(t)$", nx: 0.2 })),
      ], { gap: 14 })),

      home(P2, true, example(P2, "Example: find the equation from a graph", "The dashed line is $x(t)$. The solid line is $y(t)$.", "$y(t)$ in terms of $x(t)$", [
        ["Variables", T("Jump: from 0 to 3 s. End: from 2 to −1 s.")],
        ["Equation", "y(t) = x\\big(\\cT{a}(t - \\cS{t_0})\\big)", "\\dfrac{t_k}{\\cT{a}} + \\cS{t_0} = \\text{new time}"],
        ["Substitute", "\\dfrac{0}{\\cT{a}} + \\cS{t_0} = 3, \\qquad \\dfrac{2}{\\cT{a}} + \\cS{t_0} = -1"],
        ["Calculate", "\\cS{t_0 = 3}, \\quad \\dfrac{2}{\\cT{a}} = -1 - 3 = -4, \\quad \\cT{a} = \\dfrac{2}{-4} = \\cT{-\\tfrac{1}{2}}"],
        ["ans", T("$y(t) = x(-(t - 3)/2)$")],
      ], plot({ h: 340, x: [-2, 4], y: [0, 1.3], xticks: [-1, 0, 1, 2, 3], yticks: [], yaxis: "zero", xlabel: "$t$ (s)", pad: { l: 14, r: 78, t: 24, b: 42 },
        curves: [{ f: pulse, cls: "sd pl-dash", n: 2400 }, { f: (t) => pulse(-(t - 3) / 2), cls: "s4", fill: "f4", n: 2400 }],
        dots: [[0, 1, "fb sd"], [2, 0, "fb sd"], [3, 1, "fb s4"], [-1, 0, "fb s4"]], labels: [[0.15, 1.08, "$x(t)$", "l", "dim"], [2.9, 1.1, "$y(t)$", "r", "c4"]] }))),

      home(P3, false, solved(P3, "Example: the vibration of three machines", "Two machines stand on one floor. One vibrates at 15 Hz and the other at 25 Hz, and a sensor measures the sum. After what time does the measured signal repeat, and which harmonics does it have? A third machine at 40 Hz is then switched on. Does the repeat time change?", [
        ["Variables", T("$f = 15$ Hz and $25$ Hz, later also $40$ Hz")],
        ["Equation", "\\cT{f_0} = \\text{HCF}(f), \\quad \\cT{T_0} = \\dfrac{1}{f_0}, \\quad n = \\dfrac{f}{f_0}"],
        ["Substitute", "\\cT{f_0} = \\text{HCF}(15, 25) = \\cT{5\\ \\text{Hz}}"],
        ["Calculate", "\\cT{T_0} = \\dfrac{1}{5} = \\cT{0.2\\ \\text{s}}, \\quad n = \\dfrac{15}{5},\\ \\dfrac{25}{5} = 3,\\ 5"],
        ["40 Hz", "\\cT{f_0} = \\text{HCF}(15, 25, 40) = \\cT{5}, \\;\\; n = \\dfrac{40}{5} = 8"],
        ["ans", T("Always 0.2 s. Harmonics 3 and 5.")],
      ], plot({ h: 300, x: [0, 0.44], y: [-2.3, 2.9], xticks: [0, 0.2, 0.4], yticks: [], xlabel: "$t$ (s)", pad: { l: 20, r: 78, t: 24, b: 42 }, ylabel: "15 Hz + 25 Hz",
        curves: [{ f: (t) => cos(30 * PI * t) + cos(50 * PI * t), cls: "s0", n: 1000 }] }), { gap: 16 })),

      home(P4, false, example(P4, "Example: the current of a rectifier", "The figure shows the one-sided spectrum of a rectifier current.", "$i(t)$ and its harmonics", [
        ["Variables", T("$f = 50$, $250$ and $350$ Hz, $A = 100$, $19$ and $13$ A, $\\phi = 180^\\circ$ at 250 Hz")],
        ["Equation", "i(t) = \\textstyle\\sum \\cH{A}\\cos(2\\pi \\cT{f}\\,t + \\cS{\\phi}), \\quad \\cT{f_0} = \\text{HCF}"],
        ["Substitute", "\\cH{100}\\cos(\\cT{100\\pi} t) + \\cH{19}\\cos(\\cT{500\\pi} t + \\cS{180^\\circ})", "+\\ \\cH{13}\\cos(\\cT{700\\pi} t)\\ \\text{A}"],
        ["Calculate", "\\cT{f_0} = \\text{HCF}(50, 250, 350) = \\cT{50\\ \\text{Hz}}", "\\cT{T_0} = 1/50\\ \\text{s}, \\quad 250/50 = 5, \\quad 350/50 = 7"],
        ["ans", T("$T_0 = 20$ ms, harmonics 1, 5 and 7")],
      ], spectrum([[50, 100, 0], [250, 19, 180], [350, 13, 0]], { unit: "A", ha: 246, hp: 186 }))),

      home(P5, false, example(P5, "Example: add two arrows", "$z = 3e^{j45^\\circ} + 4e^{-j30^\\circ}$", "the length and the angle of $z$", [
        ["Variables", T("$A_1 = 3$, $\\phi_1 = 45^\\circ$, $A_2 = 4$, $\\phi_2 = -30^\\circ$")],
        ["Equation", rule("\\cos(-\\theta) = \\cos\\theta, \\; \\sin(-\\theta) = -\\sin\\theta"), "\\cH{A}e^{j\\cS{\\phi}} = \\cH{A}\\cos\\cS{\\phi} + j\\cH{A}\\sin\\cS{\\phi}"],
        ["Substitute", "\\cH{3}\\cos\\cS{45^\\circ} + j\\cH{3}\\sin\\cS{45^\\circ} = 2.121 + j2.121", "\\cH{4}\\cos\\cS{30^\\circ} - j\\cH{4}\\sin\\cS{30^\\circ} = 3.464 - j2"],
        ["Calculate", "z = 5.585 + j0.121 \\;\\; \\text{(add both lines)}", "\\cH{|z|} = \\sqrt{5.585^2 + 0.121^2} = \\cH{5.59}", "\\cS{\\angle z} = \\tan^{-1}(0.121/5.585) = \\cS{1.2^\\circ}"],
        ["ans", T("$z = 5.59\\,e^{j1.2^\\circ}$")],
      ], plane({ x: [-0.4, 6.4], y: [-2.5, 2.9], arrows: [[0, 0, 2.12, 2.12, "d"], [0, 0, 3.46, -2, "d"], [0, 0, 5.585, 0.121, 2]],
        curves: [{ f: (x) => 2.12 - 0.5774 * (x - 2.12), x: [2.12, 5.585], n: 2, cls: "sd pl-dash pl-thin" }, { f: (x) => -2 + (x - 3.46), x: [3.46, 5.585], n: 2, cls: "sd pl-dash pl-thin" }],
        labels: [[2.1, 2.25, "$3e^{j45^\\circ}$", "b", "dim"], [3.3, -2.05, "$4e^{-j30^\\circ}$", "tr", "dim"], [5.6, 0.25, "$z$", "bl", "c2"]] }), { gap: 16 })),

      home(P5, true, solved(P5, "Example: count the lines", "A circuit squares a 50 Hz signal and multiplies it by 10, which gives $10\\cos^2(100\\pi t)$. Another circuit adds $4\\sin(200\\pi t)$. A student says that the one-sided spectrum of the sum has three lines. Is the student right?", [
        ["Read", T("Write one cosine for each frequency.")],
        ["Square", rule("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"), "10\\cos^2(100\\pi t) = 5 + 5\\cos(200\\pi t)"],
        ["Arrows", rule("\\sin\\theta = \\cos(\\theta - 90^\\circ), \\;\\; e^{-j90^\\circ} = -j"), "\\text{at 100 Hz:} \\quad \\cH{5}e^{j\\cS{0^\\circ}} + \\cH{4}e^{-j\\cS{90^\\circ}} = 5 - j4"],
        ["Length", "\\cH{A} = \\sqrt{5^2 + 4^2} = \\cH{6.40}"],
        ["ans", T("No: two lines, 5 at DC and 6.40 at 100 Hz")],
      ], plot({ h: 310, x: [0, 22], y: [-3, 15], xticks: [0, 10, 20], yticks: [5, 10], xlabel: "$t$ (ms)", ylabel: "the sum",
        curves: [{ f: (t) => 10 * cos(0.1 * PI * t) ** 2 + 4 * sin(0.2 * PI * t), cls: "s0", n: 1200 }] }), { gap: 11 })),

      home(P5, true, solved(P5, "Example: where is it quiet?", "A machine hums at 340 Hz. A flat wall sends the sound back with the same strength. Sound travels at 340 m/s. How much longer must the second path be, so that a worker hears nothing? Is it then also quiet when the machine hums at 170 Hz?", [
        ["Turns", T("An extra path $\\Delta\\ell$ takes $\\Delta\\ell/v$, or $f\\Delta\\ell/v$ turns.")],
        ["Quiet", T("Half a turn apart, $A - A = 0$:"), "340 \\times \\Delta\\ell/340 = 0.5 \\;\\to\\; \\Delta\\ell = 0.5\\ \\text{m}"],
        ["170 Hz", "170 \\times 0.5/340 = 0.25\\ \\text{turn} = 90^\\circ", T("At a right angle: $\\sqrt{A^2 + A^2} = 1.41\\,A$")],
        ["ans", T("0.5 m. At 170 Hz, it is not quiet there: 1.41 times one wave.")],
      ], [[180, "340 Hz: half a turn"], [90, "170 Hz: a quarter turn"]].map(([d, name]) => mini(170, { x: [0, 2.4], y: [-1.6, 2.6], curves: [{ f: (t) => cos(TAU * t), cls: "s1 pl-thin" }, { f: (t) => cos(TAU * t - rad(d)), cls: "s4 pl-thin" }, { f: (t) => cos(TAU * t) + cos(TAU * t - rad(d)), cls: "s3" }], labels: [[0.05, 2.7, name, "tl"]] })), { gap: 16 })),

      home(P6, false, solved(P6, "Example: the energy of a surge generator", "A surge generator tests an insulator. At $t = 0$ its switch closes, and a charged capacitor discharges into a 50 Ω resistor. The voltage across the resistor is $v(t) = 400e^{-100t}$ V. How much energy does the resistor turn into heat?", [
        ["Square", "v^2(t) = \\cH{400}^2e^{-200t} = \\cH{160\\,000}\\,e^{-200t}"],
        ["Integrate", "\\int_0^\\infty \\cH{160\\,000}\\,e^{-200t}\\,dt = \\left[\\dfrac{\\cH{160\\,000}\\,e^{-200t}}{-200}\\right]_0^\\infty", "= \\left[-800e^{-200t}\\right]_0^\\infty"],
        ["Limits", T("Upper: 0. Lower: $-800 \\times 1 = -800$.")],
        ["Subtract", "0 - (-800) = 800\\ \\text{V}^2\\text{s}, \\qquad E = 800/50"],
        ["ans", T("$E = 16$ J")],
      ], plot({ h: 300, x: [0, 40], y: [0, 490], xticks: [0, 20, 40], yticks: [200, 400], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", curves: [{ f: (t) => 400 * exp(-0.1 * t), cls: "s2", fill: "f2" }] }), { gap: 12 })),

      home(P6, true, example(P6, "Example: power at the same frequency", "$x(t) = 3\\cos(100\\pi t) + 4\\cos(100\\pi t + 60^\\circ)$ V across <b>1 Ω</b>", "the power $P$", [
        ["Variables", T("$A_1 = 3$, $\\phi_1 = 0^\\circ$<br>$A_2 = 4$, $\\phi_2 = 60^\\circ$, $R = 1$ Ω")],
        ["Equation", "z = \\cH{A_1}e^{j\\cS{\\phi_1}} + \\cH{A_2}e^{j\\cS{\\phi_2}}, \\quad \\cH{A} = |z|, \\quad P = \\dfrac{\\cH{A}^2}{2}"],
        ["Substitute", "\\cH{4}e^{j\\cS{60^\\circ}} = 4\\cos 60^\\circ + j4\\sin 60^\\circ = 2 + j3.46", "z = \\cH{3} + \\cH{4}e^{j\\cS{60^\\circ}} = 5 + j3.46"],
        ["Calculate", "\\cH{A} = \\sqrt{5^2 + 3.46^2} = \\cH{6.08}, \\quad P = \\dfrac{\\cH{6.08}^2}{2}"],
        ["Compare", "3^2/2 + 4^2/2 = 12.5\\ \\text{W is wrong here}"],
        ["ans", T("$P = 18.5$ W")],
      ], plane({ x: [-0.4, 5.9], y: [-0.6, 4], arrows: [[0, 0, 3, 0, "d"], [3, 0, 5, 3.464, "d"], [0, 0, 5, 3.464, 2]],
        labels: [[1.5, 0.08, "3", "b", "dim"], [4.2, 1.7, "4", "l", "dim"], [2.3, 1.9, "6.08", "br", "c2"], [3.55, 0.42, "$60^\\circ$", "l", "c4"]] }), { gap: 16 })),

      home(P7, true, example(P7, "Example: two impulses in one integral", "$\\int_{0}^{10} (2t + 1)\\,\\big[\\delta(t - 3) - 2\\,\\delta(t - 4) + \\delta(t - 12)\\big]\\,dt$", "the value", [
        ["Split", T("The integral of a sum is the sum of three integrals.")],
        ["$t = 3$", T("Inside the limits, area 1:"), "1 \\times (2 \\times 3 + 1) = 7"],
        ["$t = 4$", T("Inside the limits, area −2:"), "-2 \\times (2 \\times 4 + 1) = -18"],
        ["$t = 12$", T("Outside the limits 0 and 10: 0")],
        ["ans", T("$7 - 18 + 0 = -11$")],
      ], plot({ h: 342, x: [0, 14], y: [-13, 32], xticks: [3, 4, [10, "10"], 12], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", ylabel: "$2t + 1$ and 3 impulses", pad: { l: 14, r: 50, t: 34, b: 42 }, curves: [{ f: (t) => 2 * t + 1, cls: "s0", n: 2 }], stems: [{ x: [3], y: [6], cls: "2", arrow: true }, { x: [4], y: [-12], cls: "2", arrow: true }, { x: [12], y: [6], cls: "d", arrow: true }], vlines: [[10, "s1 pl-dash pl-thin"]] }), { gap: 13 })),
    ],
  });
})();
