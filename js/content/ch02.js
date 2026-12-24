/* Chapter 2 - Signal and System Analysis
   Content 18 pt, text 60 : figure 40 on every slide with a figure (652 px, a gap of 24 pt = 33.6 px, 434 px).
   Colours: orange = height, blue = time and frequency, purple = shift and phase, green = result.
   Example: the problem band with a Find box, then numbered steps. Practice: a word problem only;
   the steps are the instructor's answer and start with "Read" (what is given, what to find). */
(function () {
  const { T, L, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS } = App.B;
  const P1 = "Signals", P2 = "Time operations", P3 = "Sinusoids", P4 = "Line spectra", P5 = "Energy and power", P6 = "Chapter review";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, exp = Math.exp, rad = (d) => d * PI / 180;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  const example = (part, title, given, find, rows, fig, o) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), fig, { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });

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
  const plane = (o) => { const k = (FW - 40) / (o.x[1] - o.x[0]); return W("fnplot", Object.assign({ w: FW, h: Math.round(k * (o.y[1] - o.y[0])) + 40, xticks: [], yticks: [], grid: false, xaxis: "zero", yaxis: "zero", xlabel: "Re", xlabelAnchor: "tr", ylabel: "Im", pad: { l: 20, r: 20, t: 20, b: 20 } }, o)); };
  const circle = (r, cls) => [1, -1].map((s) => ({ f: (x) => s * Math.sqrt(Math.max(0, r * r - x * x)), x: [-r, r], n: 900, cls: cls || "sd pl-thin" }));

  const noise = (t, k0) => { const r = (k) => { const s = sin(k * 12.9898 + 78.233) * 43758.5453; return 2 * (s - Math.floor(s)) - 1; }; const k = Math.floor(t * k0), u = t * k0 - k; return r(k) * (1 - u) + r(k + 1) * u; };
  const samples = (n, f, dt) => ({ x: Array.from({ length: n }, (_, k) => k * dt), y: Array.from({ length: n }, (_, k) => f(k * dt)) });
  const classes = (t) => T(t);

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part)), W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "02", week: 2, title: "Signal and System Analysis", pt: 18,
    slides: [
      /* ---------------- 1. Signals ---------------- */
      divider(P1, { curves: [{ f: (t) => 0.9 * sin(PI * t / 1.6) + 0.35 * sin(2.6 * t), cls: "s1" }], stems: [Object.assign({ cls: "2" }, samples(14, (t) => 0.9 * sin(PI * t / 1.6) + 0.35 * sin(2.6 * t), 0.3))] }),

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
        ["$t$", 0, "Continuous-time or discrete-time", "It has a value at every $t$, or it has samples only."],
        ["$T_0$", 0, "Periodic or aperiodic", "It repeats every $T_0$ seconds, or it never repeats."],
        ["$x$", 0, "Deterministic or random", "It follows a formula, or it cannot be predicted."],
      ], { rowh: 150, gap: 14 }), [
        [{ curves: [{ f: (t) => 0.9 * sin(PI * t / 1.6) + 0.35 * sin(2.6 * t), cls: "s1" }] }, { stems: [Object.assign({ cls: "1" }, samples(11, (t) => 0.9 * sin(PI * t / 1.6) + 0.35 * sin(2.6 * t), 0.38))] }],
        [{ curves: [{ f: (t) => 0.75 * cos(PI * t) + 0.35 * cos(2 * PI * t + 1), cls: "s1" }] }, { curves: [{ f: (t) => (t < 0.6 ? 0 : 1.75 * (exp(-(t - 0.6) / 0.9) - exp(-(t - 0.6) / 0.12))), cls: "s1" }] }],
        [{ curves: [{ f: (t) => cos(PI * t), cls: "s1" }] }, { curves: [{ f: (t) => 1.15 * noise(t, 9), cls: "s1", n: 900 }] }],
      ].map((p) => G(p.map((b) => mini(156, Object.assign({ w: 209, xlabel: "", pad: { l: 6, r: 24, t: 18, b: 4 } }, b))), { gap: 16 }))),

      example(P1, "Example: classify five signals", "The figure shows five signals.", "the three classes of each one", [
        ["$3\\cos(20\\pi t)$", classes("continuous, periodic, deterministic<br>$T_0 = 2\\pi/20\\pi = 0.1$ s")],
        ["$\\cos(0.2\\pi n)$", classes("discrete, periodic, deterministic<br>$0.2\\pi \\times 10 = 2\\pi$, so $N = 10$")],
        ["$e^{-t}\\cos(20\\pi t)$", classes("continuous, aperiodic, deterministic")],
        ["Radio noise", classes("continuous, aperiodic, random")],
        ["One surge", classes("continuous, aperiodic, deterministic")],
      ], [
        { curves: [{ f: (t) => cos(3 * PI * t), cls: "s0" }] },
        { stems: [Object.assign({ cls: "0" }, samples(21, (t) => cos(PI * t), 0.2))] },
        { curves: [{ f: (t) => exp(-t) * cos(6 * PI * t), cls: "s0", n: 900 }] },
        { curves: [{ f: (t) => 1.15 * noise(t, 14), cls: "s0", n: 1200 }] },
        { curves: [{ f: (t) => (t < 0.5 ? 0 : 1.5 * (exp(-(t - 0.5) / 0.9) - exp(-(t - 0.5) / 0.08))), cls: "s0", n: 1200 }] },
      ].map((b, i) => mini(80, Object.assign({ pad: { l: 10, r: 40, t: 12, b: 4 }, xlabel: i === 1 ? "$n$" : "$t$" }, b))), { labelw: 168, rowh: 80, gap: 8 }),

      practice(P1, "Practice: four recordings in a substation", "A substation stores four signals: (a) the 50 Hz busbar voltage, (b) the same voltage after a relay takes 1000 samples per second, (c) the voltage of one surge test, and (d) the noise of a radio with no message. Is each one continuous or discrete, periodic or aperiodic, and deterministic or random?", [
        ["", classes("continuous, periodic ($T_0 = 1/50 = 0.02$ s), deterministic")],
        ["", classes("discrete, periodic ($N = 1000/50 = 20$), deterministic")],
        ["", classes("continuous, aperiodic, deterministic")],
        ["", classes("continuous, aperiodic, random")],
      ], [
        { curves: [{ f: (t) => cos(PI * t), cls: "s0" }] },
        { stems: [Object.assign({ cls: "0" }, samples(21, (t) => cos(PI * t / 2), 0.2))] },
        { curves: [{ f: (t) => (t < 0.5 ? 0 : 1.5 * (exp(-(t - 0.5) / 0.9) - exp(-(t - 0.5) / 0.08))), cls: "s0", n: 1200 }] },
        { curves: [{ f: (t) => 1.15 * noise(t, 14), cls: "s0", n: 1200 }] },
      ].map((b, i) => mini(82, Object.assign({ pad: { l: 10, r: 40, t: 12, b: 4 }, xlabel: i === 1 ? "$n$" : "$t$" }, b))), { labelw: 0, letters: true, rowh: 82, gap: 8 }),

      /* ---------------- 2. Time operations ---------------- */
      divider(P2, { x: [-2.4, 3], y: [0, 1.25], yaxis: "zero", curves: [{ f: pulse, cls: "sd pl-dash", n: 2400 }, { f: (t) => pulse(-t), cls: "s1", fill: "f1", n: 2400 }, { f: (t) => pulse(2 * (t - 1.7)), cls: "s4", fill: "f4", n: 2400 }] }),

      concept(P2, "Shift, scale and reverse", DEF([
        ["$t_0$", 4, "Shift: $x(t - t_0)$", "$t_0 > 0$ moves the graph right: a delay.<br>$t_0 < 0$ moves it left: an advance.<br>The point at 2 s goes to 2 + 0.5 = 2.5 s."],
        ["$a$", 1, "Scale: $x(at)$", "$a > 1$ makes the signal faster and shorter.<br>$0 < a < 1$ makes it slower and longer.<br>The point at 2 s goes to 2 ÷ 2 = 1 s."],
        ["$-t$", 1, "Reverse: $x(-t)$", "The graph turns over about $t = 0$.<br>The point at 2 s goes to −2 s."],
      ], { rowh: 152, gap: 12 }), [
        stepPlot({ h: 156, g: (t) => pulse(t - 0.5), prev: pulse, k: "4", pts: [[0.5, 1], [2.5, 0]], name: "$x(t - 0.5)$", x: [-2, 2.8] }),
        stepPlot({ h: 156, g: (t) => pulse(2 * t), prev: pulse, k: "1", pts: [[0, 1], [1, 0]], name: "$x(2t)$", x: [-2, 2.8] }),
        stepPlot({ h: 156, g: (t) => pulse(-t), prev: pulse, k: "1", pts: [[0, 1], [-2, 0]], name: "", x: [-2, 2.8], xticks: [-2, -1, 0, 1, 2] }),
      ]),

      concept(P2, "Two operations: rearrange first", [
        KEY("x(at + b) = x\\big(\\cT{a}(t - \\cS{t_0})\\big), \\qquad \\cS{t_0} = -\\dfrac{b}{a}"),
        T("It follows from $at + b = a\\big(t + \\tfrac{b}{a}\\big)$. In the figure, $2t - 2 = 2(t - 1)$: $a = 2$ and $t_0 = 1$ s."),
        FL([
          ["Scale", T("Divide every time by $\\cT{a}$. Reverse if $a < 0$.")],
          ["Shift", T("Add $\\cS{t_0}$ to every time.")],
        ]),
        KEY("\\text{a point at } t_k \\;\\to\\; \\dfrac{t_k}{\\cT{a}} + \\cS{t_0}", { tone: "ans" }),
      ], plot({ h: 340, x: [-0.6, 3.4], y: [0, 1.55], xticks: [0, 1, 2, 3], yticks: [1], xlabel: "$t$ (s)", pad: { l: 30, r: 82, t: 16, b: 42 },
        curves: [{ f: pulse, cls: "sd pl-dash pl-thin", n: 2400 }, { f: (t) => pulse(2 * (t - 1)), cls: "s4", fill: "f4", n: 2400 }],
        spans: [[0, 1, 1.12, 4, "$t_0 = 1$ s"]], labels: [[1.35, 0.8, "$x(2t - 2)$", "l", "c4"], [0.1, 0.3, "$x(t)$", "l", "dim"]] })),

      example(P2, "Example: scale and shift", "$x(t)$ is the first pulse on the right.", "$y(t) = x(-2t + 4)$", [
        ["Rearrange", "x(-2t + 4) = x\\big(\\cT{{-}2}(t - \\cS{2})\\big)", "\\cT{a = -2}, \\quad \\cS{t_0} = -4/(-2) = \\cS{2}"],
        ["Scale", "t_k \\div (\\cT{{-}2}): \\quad 0 \\to 0, \\quad 2 \\to -1"],
        ["Shift", "t_k + \\cS{2}: \\quad 0 \\to 2, \\quad -1 \\to 1"],
      ], [
        stepPlot({ g: pulse, k: "d", pts: [[0, 1], [2, 0]], name: "$x(t)$" }),
        F(2, stepPlot({ g: (t) => pulse(-2 * t), prev: pulse, k: "1", pts: [[0, 1], [-1, 0]], name: "$x(-2t)$" })),
        F(3, stepPlot({ g: (t) => pulse(-2 * (t - 2)), prev: (t) => pulse(-2 * t), k: "4", pts: [[2, 1], [1, 0]], name: "$y(t)$" })),
      ], { labelw: 132, rowh: 132, gap: 8 }),

      (() => {
        const x = (u) => (u < -1 || u > 2 ? 0 : u < 1 ? u + 1 : 2), o = { x: [-5, 3], pad: { l: 10, r: 78, t: 16, b: 38 }, xticks: [-4, -2, 0, 2] };
        return example(P2, "Example: change the time and the value", "$x(t)$ is the first graph on the right. Its height is 2.", "$y(t) = 1 - x(t/2 + 1)$", [
          ["Rearrange", "x\\big(\\tfrac{t}{2} + 1\\big) = x\\big(\\cT{\\tfrac{1}{2}}(t + \\cS{2})\\big)", "\\cT{a = \\tfrac{1}{2}}, \\quad \\cS{t_0} = -1 \\div \\tfrac{1}{2} = \\cS{-2}"],
          ["Time", "t_k \\div \\cT{\\tfrac{1}{2}} - \\cS{2} = 2t_k - \\cS{2}", "2t_k - \\cS{2}: \\quad -1 \\to -4, \\quad 1 \\to 0, \\quad 2 \\to 2"],
          ["Value", "1 - \\cH{x}: \\quad 0 \\to 1, \\quad 2 \\to -1"],
        ], [
          stepPlot(Object.assign({ g: x, k: "d", y: [0, 2.7], pts: [[-1, 0], [1, 2], [2, 2]], name: "$x(t)$" }, o)),
          F(2, stepPlot(Object.assign({ g: (t) => x(t / 2 + 1), k: "4", y: [0, 2.7], pts: [[-4, 0], [0, 2], [2, 2]], name: "" }, o))),
          F(3, W("fnplot", Object.assign({ w: FW, h: 132, y: [-1.1, 1.3], yaxis: "zero", xaxis: "zero", yticks: [], xlabel: "$t$ (s)", xlabelAnchor: "bl" }, o, { curves: [{ f: (t) => 1 - x(t / 2 + 1), cls: "s2", n: 2400 }], dots: [[-4, 1, "fb s2"], [0, -1, "fb s2"], [2, -1, "fb s2"]], labels: [[0.25, 1.3, "$y(t)$", "tl", "c2"], [2.2, -0.72, "−1", "l", "c2"]] }))),
        ], { labelw: 132, rowh: 132, gap: 8 });
      })(),

      example(P2, "Example: find the equation from a graph", "The dashed line is $x(t)$. The solid line is $y(t)$.", "$y(t)$ in terms of $x(t)$", [
        ["Variables", T("Jump: from 0 to 3 s. End: from 2 to −1 s.")],
        ["Equation", "y(t) = x\\big(\\cT{a}(t - \\cS{t_0})\\big)", "\\dfrac{t_k}{\\cT{a}} + \\cS{t_0} = \\text{new time}"],
        ["Substitute", "\\dfrac{0}{\\cT{a}} + \\cS{t_0} = 3, \\qquad \\dfrac{2}{\\cT{a}} + \\cS{t_0} = -1"],
        ["Calculate", "\\cS{t_0 = 3}, \\qquad \\cT{a} = \\dfrac{2}{-1 - 3} = \\cT{-\\tfrac{1}{2}}"],
        ["ans", T("$y(t) = x(-(t - 3)/2)$")],
      ], plot({ h: 340, x: [-2, 4], y: [0, 1.3], xticks: [-1, 0, 1, 2, 3], yticks: [], yaxis: "zero", xlabel: "$t$ (s)", pad: { l: 14, r: 78, t: 24, b: 42 },
        curves: [{ f: pulse, cls: "sd pl-dash", n: 2400 }, { f: (t) => pulse(-(t - 3) / 2), cls: "s4", fill: "f4", n: 2400 }],
        dots: [[0, 1, "fb sd"], [2, 0, "fb sd"], [3, 1, "fb s4"], [-1, 0, "fb s4"]], labels: [[0.15, 1.08, "$x(t)$", "l", "dim"], [2.9, 1.1, "$y(t)$", "r", "c4"]] })),

      example(P2, "Example: find a fault by its echo", "A fault locator sends a pulse $x(t)$ down a power line at <b>$3 \\times 10^8$ m/s</b>. A smaller, inverted echo comes back after <b class='c4'>0.4 ms</b>.", "the distance $d$", [
        ["Variables", T("$v = 3 \\times 10^8$ m/s, $t_0 = 0.4 \\times 10^{-3}$ s<br>Height of the echo in the figure: −0.3")],
        ["Equation", "r(t) = \\cH{-0.3}\\,x(t - \\cS{t_0})", "2d = v\\,\\cS{t_0} \\;\\text{(there and back)} \\;\\Rightarrow\\; d = \\dfrac{v\\,\\cS{t_0}}{2}"],
        ["Substitute", "d = \\dfrac{3 \\times 10^8 \\times \\cS{0.4 \\times 10^{-3}}}{2}"],
        ["Calculate", "d = \\dfrac{1.2 \\times 10^5}{2}\\ \\text{m}"],
        ["ans", T("$d = 60\\,000$ m = 60 km")],
      ], plot({ x: [-0.05, 0.56], yaxis: "zero", y: [-0.6, 1.5], xticks: [0, [0.4, "<span class='c4'>0.4</span>"]], yticks: [[-0.3, "−0.3"], 1], xlabel: "$t$ (ms)",
        curves: [{ f: (t) => exp(-Math.pow(t / 0.012, 2)) - 0.3 * exp(-Math.pow((t - 0.4) / 0.012, 2)), cls: "s0", n: 1600 }],
        spans: [[0, 0.4, 1.2, 4, "$t_0$"]], labels: [[0.03, 0.85, "$x(t)$", "l"], [0.4, 0.12, "$r(t)$", "b"]] }), { gap: 14 }),

      (() => {
        const ax = { h: 158, x: [-3, 3], xticks: [-2, -1, 0, 1, 2], xlabel: "$t$ (ms)", pad: { l: 10, r: 92, t: 16, b: 38 } };
        return practice(P2, "Practice: play a fault record again", "A recorder stores the fault pulse $x(t)$ in the figure. An engineer plays the record 3 times faster, and starts the playback 2 ms before $t = 0$. Write the new signal $y(t)$ in terms of $x(t)$, and draw it.", [
          ["Variables", T("3 times faster: $a = 3$. Starts 2 ms early: $t_0 = -2$ ms.")],
          ["Equation", "y(t) = x\\big(\\cT{a}(t - \\cS{t_0})\\big)"],
          ["Substitute", "y(t) = x\\big(\\cT{3}(t + \\cS{2})\\big) = x(3t + 6)"],
          ["Calculate", "\\dfrac{t_k}{\\cT{a}} + \\cS{t_0}: \\;\\; \\dfrac{0}{\\cT{3}} - \\cS{2} = -2, \\;\\; \\dfrac{2}{\\cT{3}} - \\cS{2} = -1.33"],
          ["ans", T("A pulse from −2 ms to −1.33 ms, height 1")],
        ], [
          stepPlot(Object.assign({ g: pulse, k: "0", pts: [[0, 1], [2, 0]], name: "$x(t)$" }, ax)),
          DRAW(stepPlot(Object.assign({ g: () => null, k: "4", name: "$y(t)$" }, ax)), stepPlot(Object.assign({ g: (t) => pulse(3 * (t + 2)), k: "4", pts: [[-2, 1], [-1.333, 0]], name: "$y(t)$", nx: 0.2 }, ax)), { step: 5 }),
        ]);
      })(),

      (() => {
        const ax = { h: 158, x: [-3, 3], xticks: [-2, -1, 0, 1, 2], pad: { l: 10, r: 78, t: 16, b: 38 } };
        const yax = Object.assign({ w: FW, y: [-2.1, 1.35], yaxis: "zero", xaxis: "zero", yticks: [], xlabel: "$t$ (s)", xlabelAnchor: "bl" }, ax);
        return practice(P2, "Practice: a recording played backwards", "A sound engineer plays the recording $x(t)$ in the figure backwards and delays the result by 2 s. An inverting amplifier then makes it 2 times larger. Write the output $y(t)$ in terms of $x(t)$, and draw it.", [
          ["Variables", T("Backwards: $a = -1$. Delay: $t_0 = 2$ s. Inverted and 2 times larger: $K = -2$.")],
          ["Equation", "y(t) = \\cH{K}\\,x\\big(\\cT{a}(t - \\cS{t_0})\\big)"],
          ["Substitute", "y(t) = \\cH{-2}\\,x\\big({-}(t - \\cS{2})\\big) = \\cH{-2}\\,x(2 - t)"],
          ["Calculate", "t_k/\\cT{a} + \\cS{t_0} = -t_k + \\cS{2}: \\quad 0 \\to 2, \\quad 2 \\to 0"],
          ["ans", T("From 0 at 0 s down to −2 at 2 s, then back to 0")],
        ], [
          stepPlot(Object.assign({ g: pulse, k: "0", pts: [[0, 1], [2, 0]], name: "$x(t)$" }, ax)),
          DRAW(W("fnplot", Object.assign({ labels: [[-2.97, 1.35, "$y(t)$", "tl", "c4"]] }, yax)), W("fnplot", Object.assign({ curves: [{ f: (t) => -2 * pulse(-(t - 2)), cls: "s4", fill: "f4", n: 2400 }], dots: [[2, -2, "fb s4"], [0, 0, "fb s4"]], labels: [[-2.97, 1.35, "$y(t)$", "tl", "c4"], [2.2, -1.8, "−2", "l", "c2"]] }, yax)), { step: 5 }),
        ]);
      })(),

      practice(P2, "Practice: three settings of an oscilloscope", "A signal generator gives the pulse $x(t)$. An engineer changes the gain, the time scale and the trigger time of an oscilloscope, and then sees the pulse $y(t)$. Find the three settings from the figure, and write $y(t)$ in terms of $x(t)$.", [
        ["Variables", T("Height: $K = 3/1 = 3$. Jump: from 0 to −1 s. End: from 2 to 3 s.")],
        ["Equation", "y(t) = \\cH{K}x\\big(\\cT{a}(t - \\cS{t_0})\\big), \\;\\; \\dfrac{t_k}{\\cT{a}} + \\cS{t_0} = \\text{new } t"],
        ["Substitute", "\\dfrac{0}{\\cT{a}} + \\cS{t_0} = -1, \\qquad \\dfrac{2}{\\cT{a}} + \\cS{t_0} = 3"],
        ["Calculate", "\\cS{t_0 = -1}, \\qquad \\cT{a} = \\dfrac{2}{3 - (-1)} = \\cT{\\tfrac{1}{2}}"],
        ["ans", T("$y(t) = 3\\,x((t + 1)/2)$")],
      ], plot({ h: 310, x: [-2, 4], y: [0, 3.9], xticks: [-1, 0, 1, 2, 3], yticks: [[1, ""], [3, ""]], yaxis: "zero", xlabel: "$t$ (s)", pad: { l: 14, r: 78, t: 18, b: 42 },
        curves: [{ f: pulse, cls: "sd pl-dash", n: 2400 }, { f: (t) => 3 * pulse((t + 1) / 2), cls: "s0", n: 2400 }],
        labels: [[0.25, 1.25, "$x(t)$", "l", "dim"], [1.2, 1.6, "$y(t)$", "bl"], [0.12, 3, "3", "l", "tick"], [-0.12, 1, "1", "r", "tick"]] })),

      /* ---------------- 3. Sinusoids ---------------- */
      divider(P3, { curves: [{ f: (t) => cos(PI * t), cls: "sd pl-dash" }, { f: (t) => cos(PI * t - 1.1), cls: "s2" }], spans: [[0, 0.35, 1.17, 4, ""], [0.35, 2.35, 1.17, 1, ""]] }),

      concept(P3, "Amplitude, frequency and phase", [
        KEY("x(t) = \\cH{A}\\cos(2\\pi \\cT{f}\\, t + \\cS{\\phi})"),
        DEF([
          ["$A$", 2, "Amplitude", "the peak value", "$1.5$ V"],
          ["$f$", 1, "Frequency: cycles per second", "$f = 1/T = 1/0.001$", "$1$ kHz"],
          ["$\\phi$", 4, "Phase", "$\\phi = -360^\\circ\\,t_0/T = -360^\\circ \\times 0.2/1$", "$-72^\\circ$"],
        ]),
        T("One period is 360°. This peak comes $t_0 = 0.2$ ms late."),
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
        T("The angle $\\omega t$ uses $\\omega = 2\\pi f$ in rad/s."),
      ], plane({ x: [-1.65, 1.65], y: [-1.5, 1.5], curves: circle(1), xlabel: "", ylabel: "",
        arrows: [[0, 0, 1, 0, 2], [0, 0, 0, 1, 4], [0, 0, -1, 0, 4], [0, 0, 0, -1, 4]],
        labels: [[1.06, 0.06, "$\\cos$", "bl", "c2"], [0.08, 1.06, "$-\\sin$: $90^\\circ$", "bl", "c4"], [-1.04, 0.06, "$-\\cos$", "br", "c4"], [0.08, -1.06, "$\\sin$: $-90^\\circ$", "tl", "c4"]] })),

      concept(P3, "Harmonics and the period of a sum", [
        KEY("\\cT{f_0} = \\text{HCF of the frequencies}, \\qquad \\cT{T_0 = \\dfrac{1}{f_0}}"),
        DEF([
          ["$f_0$", 1, "Fundamental frequency", "The highest common factor. The sum repeats every $T_0$.", "$1$ Hz"],
          ["$kf_0$", 1, "Harmonic number $k$", "A sinusoid at $k$ times the fundamental frequency.", "$k = 2, 3$"],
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
      ], plot({ x: [0, 16], y: [-6, 12], xticks: [0, [3, blue(3)], 8, [13, blue(13)]], yticks: [-5, 2, 9], xlabel: "$t$ (ms)", ylabel: "$i(t)$ (A)",
        curves: [{ f: (t) => 2 + 7 * cos(0.2 * PI * (t - 3)), cls: "s0" }, { f: () => 2, n: 2, cls: "sd pl-dash pl-thin" }] })),

      example(P3, "Example: standard form and the first peak", "$x(t) = -6\\sin(200\\pi t + 150^\\circ)$", "the standard form and the first peak after $t = 0$", [
        ["Cosine", rule("-\\sin\\theta = \\cos(\\theta + 90^\\circ)"), "-6\\sin(\\omega t + 150^\\circ) = \\cH{6}\\cos(\\omega t + \\cS{240^\\circ})", "150^\\circ + 90^\\circ = 240^\\circ, \\;\\; 240^\\circ - 360^\\circ = \\cS{-120^\\circ}"],
        ["Variables", T("$\\phi = -120^\\circ$, $\\omega = 200\\pi$ rad/s")],
        ["Equation", "\\cT{T} = \\dfrac{2\\pi}{\\omega}, \\qquad \\cS{t_0} = \\dfrac{-\\cS{\\phi}}{360^\\circ} \\times \\cT{T}"],
        ["Substitute", "\\cT{T} = \\dfrac{2\\pi}{200\\pi} = \\cT{10\\ \\text{ms}}, \\quad \\cS{t_0} = \\dfrac{120^\\circ}{360^\\circ} \\times 10\\ \\text{ms}"],
        ["Calculate", "\\cS{t_0} = 0.333 \\times 10 = 3.33\\ \\text{ms}"],
        ["ans", T("$6\\cos(200\\pi t - 120^\\circ)$ and $t_0 = 3.33$ ms")],
      ], plot({ x: [0, 16], y: [-7, 8.8], xticks: [0, [3.333, "<span class='c4'>3.33</span>"], 10], yticks: [-6, 6], xlabel: "$t$ (ms)", ylabel: "$x(t)$",
        curves: [{ f: (t) => 6 * cos(0.2 * PI * t - rad(120)), cls: "s0" }], vlines: [[3.333, "s4 pl-dash pl-thin"]] }), { gap: 11 }),

      example(P3, "Example: the period of three terms", "$x(t) = 4\\cos(80\\pi t) + 2\\sin(120\\pi t) - \\cos(200\\pi t + 45^\\circ)$", "$T_0$ and the harmonics", [
        ["Variables", T("$\\omega = 80\\pi$, $120\\pi$ and $200\\pi$ rad/s")],
        ["Equation", "\\cT{f} = \\dfrac{\\omega}{2\\pi}, \\;\\; \\cT{f_0} = \\text{HCF}, \\;\\; \\cT{T_0} = \\dfrac{1}{f_0}, \\;\\; k = \\dfrac{f}{f_0}"],
        ["Substitute", "\\cT{f} = \\dfrac{80\\pi}{2\\pi},\\ \\dfrac{120\\pi}{2\\pi},\\ \\dfrac{200\\pi}{2\\pi} = \\cT{40,\\ 60,\\ 100\\ \\text{Hz}}"],
        ["Calculate", "\\cT{f_0} = \\text{HCF}(40, 60, 100) = \\cT{20\\ \\text{Hz}}", "\\cT{T_0} = \\dfrac{1}{20}\\ \\text{s}, \\quad k = \\dfrac{40}{20},\\ \\dfrac{60}{20},\\ \\dfrac{100}{20} = 2,\\ 3,\\ 5"],
        ["ans", T("$T_0 = 50$ ms, harmonics 2, 3 and 5")],
      ], plot({ x: [0, 110], y: [-7.5, 10.5], xticks: [0, 50, 100], yticks: [-5, 5], xlabel: "$t$ (ms)", ylabel: "$x(t)$",
        curves: [{ f: (t) => 4 * cos(0.08 * PI * t) + 2 * sin(0.12 * PI * t) - cos(0.2 * PI * t + PI / 4), cls: "s0", n: 1200 }], vlines: [[50, "sd pl-dash pl-thin"], [100, "sd pl-dash pl-thin"]],
        spans: [[50, 100, 7, 1, "$T_0$"]] })),

      example(P3, "Example: the delay between two sensors", "Two sensors measure the same 50 Hz wave: $v_1 = 10\\cos(100\\pi t + 30^\\circ)$ V and $v_2 = 10\\cos(100\\pi t - 42^\\circ)$ V.", "the delay at sensor 2", [
        ["Variables", T("$\\phi_1 = 30^\\circ$, $\\phi_2 = -42^\\circ$, $f = 50$ Hz")],
        ["Equation", rule("360^\\circ \\text{ is one period } T"), "\\cS{\\Delta t} = \\dfrac{\\cS{\\phi_1 - \\phi_2}}{360^\\circ} \\times \\cT{T}, \\qquad \\cT{T} = \\dfrac{1}{f}"],
        ["Substitute", "\\cS{\\Delta t} = \\dfrac{30^\\circ - (-42^\\circ)}{360^\\circ} \\times \\dfrac{1}{50}\\ \\text{s}"],
        ["Calculate", "\\cS{\\Delta t} = \\dfrac{72^\\circ}{360^\\circ} \\times 20\\ \\text{ms} = 0.2 \\times 20\\ \\text{ms}"],
        ["ans", T("Sensor 2 has the smaller phase: it gets the wave 4 ms later")],
      ], plot({ x: [0, 30], y: [-11, 16], xticks: [0, 10, 20, 30], yticks: [-10, 10], xlabel: "$t$ (ms)", ylabel: "$v$ (V)",
        curves: [{ f: (t) => 10 * cos(0.1 * PI * t + rad(30)), cls: "s0" }, { f: (t) => 10 * cos(0.1 * PI * t - rad(42)), cls: "sd" }], spans: [[18.333, 22.333, 11.8, 4, "4 ms"]],
        labels: [[15.3, 7.5, "$v_1$", "r"], [25.2, 7.5, "$v_2$", "l", "dim"]] }), { gap: 15 }),

      practice(P3, "Practice: the output of a pressure sensor", "The output voltage of a pressure sensor moves up and down between −1 V and 5 V. The first peak comes 1 ms after the recording starts, and the next peak comes 4 ms later. Write the voltage as a DC value plus a sinusoid in standard form.", [
        ["Variables", T("Maximum $M = 5$ V, minimum $m = -1$ V<br>$t_0 = 1$ ms, $T = 4$ ms: $f = 1/T = 250$ Hz<br>$\\omega = 2\\pi f = 500\\pi$ rad/s")],
        ["DC", "A_0 = \\dfrac{M + m}{2} = \\dfrac{5 + (-1)}{2} = 2\\ \\text{V}"],
        ["Amplitude", "\\cH{A} = \\dfrac{M - m}{2} = \\dfrac{5 - (-1)}{2} = \\cH{3}\\ \\text{V}"],
        ["Phase", "\\cS{\\phi} = -360^\\circ \\times \\dfrac{t_0}{T} = -360^\\circ \\times \\dfrac{1}{4} = \\cS{-90^\\circ}"],
        ["ans", T("$v(t) = 2 + 3\\cos(500\\pi t - 90^\\circ)$ V")],
      ], plot({ h: 310, x: [0, 7], y: [-1.6, 6.6], xticks: [0, 1, 3, 5, 7], yticks: [-1, 2, 5], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)",
        curves: [{ f: (t) => 2 + 3 * cos(0.5 * PI * (t - 1)), cls: "s0" }] }), { gap: 12 }),

      practice(P3, "Practice: the balance of three motor currents", "A technician records the three currents of a motor as $i_a = 10\\sin(100\\pi t + 90^\\circ)$, $i_b = -10\\cos(100\\pi t + 60^\\circ)$ and $i_c = -10\\sin(100\\pi t + 30^\\circ)$ A. Currents are balanced when their amplitudes are equal and their phases are 120° apart. Is this motor balanced?", [
        ["Read", T("Write each current as a positive cosine.<br>$\\sin$: −90°, $\\;-\\cos$: ±180°, $\\;-\\sin$: +90°")],
        ["$i_a$", "\\cH{10}\\cos(\\omega t + 90^\\circ - 90^\\circ) = \\cH{10}\\cos(\\omega t)"],
        ["$i_b$", "\\cH{10}\\cos(\\omega t + 60^\\circ - 180^\\circ) = \\cH{10}\\cos(\\omega t \\cS{\\,-\\,120^\\circ})"],
        ["$i_c$", "\\cH{10}\\cos(\\omega t + 30^\\circ + 90^\\circ) = \\cH{10}\\cos(\\omega t \\cS{\\,+\\,120^\\circ})"],
        ["ans", T("Yes: 10 A each, at $0^\\circ$, $-120^\\circ$ and $120^\\circ$")],
      ], (() => {
        const ax = { x: [-1.55, 1.55], y: [-1.2, 1.2], curves: circle(1) };
        return DRAW(plane(ax), plane(Object.assign({}, ax, { arrows: [[0, 0, 1, 0, 2], [0, 0, -0.5, 0.866, 2], [0, 0, -0.5, -0.866, 2]], labels: [[1.02, 0.08, "$i_a$", "bl", "c2"], [-0.55, 0.9, "$i_c$", "br", "c2"], [-0.55, -0.9, "$i_b$", "tr", "c2"]] })), { step: 5 });
      })(), { labelw: 92, gap: 16 }),

      practice(P3, "Practice: the vibration of three machines", "Two machines stand on one floor. One vibrates at 15 Hz and the other at 25 Hz, and a sensor measures the sum. After what time does the measured signal repeat, and which harmonics does it have? A third machine at 40 Hz is then switched on. Does the repeat time change?", [
        ["Variables", T("$f = 15$ Hz and $25$ Hz, later also $40$ Hz")],
        ["Equation", "\\cT{f_0} = \\text{HCF}(f), \\quad \\cT{T_0} = \\dfrac{1}{f_0}, \\quad k = \\dfrac{f}{f_0}"],
        ["Substitute", "\\cT{f_0} = \\text{HCF}(15, 25) = \\cT{5\\ \\text{Hz}}"],
        ["Calculate", "\\cT{T_0} = \\dfrac{1}{5} = \\cT{0.2\\ \\text{s}}, \\quad k = \\dfrac{15}{5},\\ \\dfrac{25}{5} = 3,\\ 5"],
        ["40 Hz", "\\cT{f_0} = \\text{HCF}(15, 25, 40) = \\cT{5}, \\;\\; k = \\dfrac{40}{5} = 8"],
        ["ans", T("Always 0.2 s. Harmonics 3 and 5.")],
      ], plot({ h: 300, x: [0, 0.44], y: [-2.3, 2.9], xticks: [0, 0.2, 0.4], yticks: [], xlabel: "$t$ (s)", pad: { l: 20, r: 78, t: 24, b: 42 }, ylabel: "15 Hz + 25 Hz",
        curves: [{ f: (t) => cos(30 * PI * t) + cos(50 * PI * t), cls: "s0", n: 1000 }] }), { gap: 11 }),

      practice(P3, "Practice: the power pulses of a heater", "The voltage $v(t) = 325\\cos(100\\pi t)$ V feeds a 50 Ω heater, and the heater turns $p(t) = v^2(t)/R$ into heat. Write $p(t)$ as a DC value plus a sinusoid. How many times per second does the power reach its peak?", [
        ["Variables", T("$A = 325$ V, $\\omega = 100\\pi$ rad/s, $R = 50$ Ω<br>and $\\cos^2\\theta = (1 + \\cos 2\\theta)/2$")],
        ["Equation", "p(t) = \\dfrac{\\cH{A}^2}{R}\\cos^2(\\omega t) = \\dfrac{\\cH{A}^2}{2R}\\big(1 + \\cos(2\\omega t)\\big)"],
        ["Substitute", "p(t) = \\dfrac{\\cH{325}^2}{2 \\times 50}\\big(1 + \\cos(200\\pi t)\\big)"],
        ["Calculate", "\\dfrac{\\cH{325}^2}{100} = 1056\\ \\text{W}, \\qquad \\cT{f} = \\dfrac{200\\pi}{2\\pi} = \\cT{100\\ \\text{Hz}}"],
        ["ans", T("$1056 + 1056\\cos(200\\pi t)$ W<br>100 peaks per second")],
      ], plot({ h: 310, x: [0, 33], y: [-360, 460], xticks: [0, 10, 20, 30], yticks: [-325, 325], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", pad: { l: 66, r: 84, t: 34, b: 42 },
        curves: [{ f: (t) => 325 * cos(0.1 * PI * t), cls: "s0" }] }), { gap: 14 }),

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
        KEY("2 + \\cH{3}\\cos(2\\pi\\cdot\\cT{100}\\,t \\cS{\\,-\\,60^\\circ})", { tone: "ans" }),
      ], spectrum([[0, 2, 0], [100, 3, -60]], { ha: 250, hp: 190 })),

      example(P4, "Example: from an equation to its spectrum", "$v(t) = 2 - 5\\cos(100\\pi t + 30^\\circ) + 3\\sin(300\\pi t)$ V", "the one-sided spectrum", [
        ["Cosine", T("$-\\cos$: phase ±180°, $\\;\\sin$: phase −90°"), "-5\\cos(100\\pi t + 30^\\circ) = \\cH{5}\\cos(100\\pi t \\cS{\\,-\\,150^\\circ})", "3\\sin(300\\pi t) = \\cH{3}\\cos(300\\pi t \\cS{\\,-\\,90^\\circ})"],
        ["Lines", "\\cT{f} = \\dfrac{\\omega}{2\\pi}: \\;\\; \\dfrac{100\\pi}{2\\pi} = \\cT{50\\ \\text{Hz}}, \\;\\; \\dfrac{300\\pi}{2\\pi} = \\cT{150\\ \\text{Hz}}"],
        ["ans", T("DC 2 V, &nbsp; 5 V at 50 Hz, &nbsp; 3 V at 150 Hz")],
      ], spectrum([[0, 2, 0], [50, 5, -150], [150, 3, -90]], { unit: "V", at: 3 }), { labelw: 98 }),

      example(P4, "Example: the current of a rectifier", "The figure shows the one-sided spectrum of a rectifier current.", "$i(t)$ and its harmonics", [
        ["Variables", T("$f = 50$, $250$ and $350$ Hz, $A = 100$, $19$ and $13$ A, $\\phi = 180^\\circ$ at 250 Hz")],
        ["Equation", "i(t) = \\textstyle\\sum \\cH{A}\\cos(2\\pi \\cT{f}\\,t + \\cS{\\phi}), \\quad \\cT{f_0} = \\text{HCF}"],
        ["Substitute", "\\cH{100}\\cos(\\cT{100\\pi} t) + \\cH{19}\\cos(\\cT{500\\pi} t + \\cS{180^\\circ})", "+\\ \\cH{13}\\cos(\\cT{700\\pi} t)\\ \\text{A}"],
        ["Calculate", "\\cT{f_0} = \\text{HCF}(50, 250, 350) = \\cT{50\\ \\text{Hz}}", "\\cT{T_0} = 1/50\\ \\text{s}, \\quad 250/50 = 5, \\quad 350/50 = 7"],
        ["ans", T("$T_0 = 20$ ms, harmonics 1, 5 and 7")],
      ], spectrum([[50, 100, 0], [250, 19, 180], [350, 13, 0]], { unit: "A", ha: 246, hp: 186 })),

      concept(P4, "Euler's formula: an arrow of length 1", [
        KEY("e^{j\\cS{\\theta}} = \\cos\\cS{\\theta} + j\\sin\\cS{\\theta}, \\qquad j^2 = -1"),
        DEF([
          ["$\\theta$", 4, "The angle", "The arrow points at the angle $\\theta$ from the real axis."],
          ["Re", 0, "Along the real axis", "$\\cos\\theta$"],
          ["Im", 0, "Along the imaginary axis", "$\\sin\\theta$"],
        ]),
        T("$A e^{j\\phi}$ is an arrow of length $A$ at the angle $\\phi$."),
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

      example(P4, "Example: add two arrows", "$z = 3e^{j45^\\circ} + 4e^{-j30^\\circ}$", "the length and the angle of $z$", [
        ["Variables", T("$A_1 = 3$, $\\phi_1 = 45^\\circ$, $A_2 = 4$, $\\phi_2 = -30^\\circ$")],
        ["Equation", rule("\\cos(-\\theta) = \\cos\\theta, \\; \\sin(-\\theta) = -\\sin\\theta"), "\\cH{A}e^{j\\cS{\\phi}} = \\cH{A}\\cos\\cS{\\phi} + j\\cH{A}\\sin\\cS{\\phi}"],
        ["Substitute", "\\cH{3}\\cos\\cS{45^\\circ} + j\\cH{3}\\sin\\cS{45^\\circ} = 2.121 + j2.121", "\\cH{4}\\cos\\cS{30^\\circ} - j\\cH{4}\\sin\\cS{30^\\circ} = 3.464 - j2"],
        ["Calculate", "z = 5.585 + j0.121 \\;\\; \\text{(add both lines)}", "\\cH{|z|} = \\sqrt{5.585^2 + 0.121^2} = \\cH{5.59}", "\\cS{\\angle z} = \\tan^{-1}(0.121/5.585) = \\cS{1.2^\\circ}"],
        ["ans", T("$z = 5.59\\,e^{j1.2^\\circ}$")],
      ], plane({ x: [-0.4, 6.4], y: [-2.5, 2.9], arrows: [[0, 0, 2.12, 2.12, "d"], [0, 0, 3.46, -2, "d"], [0, 0, 5.585, 0.121, 2]],
        curves: [{ f: (x) => 2.12 - 0.5774 * (x - 2.12), x: [2.12, 5.585], n: 2, cls: "sd pl-dash pl-thin" }, { f: (x) => -2 + (x - 3.46), x: [3.46, 5.585], n: 2, cls: "sd pl-dash pl-thin" }],
        labels: [[2.1, 2.25, "$3e^{j45^\\circ}$", "b", "dim"], [3.3, -2.05, "$4e^{-j30^\\circ}$", "tr", "dim"], [5.6, 0.25, "$z$", "bl", "c2"]] }), { gap: 13 }),

      concept(P4, "A cosine is two turning arrows", [
        KEY("\\cos\\theta = \\dfrac{e^{j\\theta} + e^{-j\\theta}}{2}"),
        KEY("\\cH{A}\\cos(2\\pi f t + \\phi) = \\cH{\\tfrac{A}{2}}\\,e^{j(2\\pi \\cT{f} t + \\phi)} + \\cH{\\tfrac{A}{2}}\\,e^{-j(2\\pi \\cT{f} t + \\phi)}"),
        DEF([
          ["$+f$", 1, "One arrow turns anticlockwise", "Length $A/2$, $f$ turns per second"],
          ["$-f$", 4, "One arrow turns clockwise", "Length $A/2$, $f$ turns per second"],
        ]),
        T("The imaginary parts cancel. The sum is real:<br>$e^{j\\theta} + e^{-j\\theta} = (\\cos\\theta + j\\sin\\theta) + (\\cos\\theta - j\\sin\\theta) = 2\\cos\\theta$."),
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
        ["Cosine", T("$-\\cos$: phase ±180°, $\\;\\sin$: phase −90°"), "-10\\cos(40\\pi t - 60^\\circ) = \\cH{10}\\cos(40\\pi t + \\cS{120^\\circ})", "4\\sin(120\\pi t) = \\cH{4}\\cos(120\\pi t \\cS{\\,-\\,90^\\circ})"],
        ["Lines", "\\cT{f} = \\dfrac{\\omega}{2\\pi}: \\quad \\dfrac{40\\pi}{2\\pi} = \\cT{20\\ \\text{Hz}}, \\quad \\dfrac{120\\pi}{2\\pi} = \\cT{60\\ \\text{Hz}}"],
        ["Halve", "\\cH{10/2 = 5}\\ \\text{at}\\ \\cT{\\pm 20\\ \\text{Hz}}, \\quad \\cH{4/2 = 2}\\ \\text{at}\\ \\cT{\\pm 60\\ \\text{Hz}}"],
        ["Phase", "\\cS{\\pm120^\\circ}\\ \\text{at}\\ \\pm 20\\ \\text{Hz}, \\qquad \\cS{\\mp90^\\circ}\\ \\text{at}\\ \\pm 60\\ \\text{Hz}"],
        ["ans", T("Five lines: 7 V at DC, 5 V and 2 V on each side")],
      ], spectrum([[0, 7, 0], [20, 10, 120], [60, 4, -90]], { two: true, unit: "V", at: 5, ha: 214, hp: 224 }), { labelw: 98 }),

      example(P4, "Example: read a two-sided spectrum", "The figure shows a two-sided spectrum. The DC line has the phase <b class='c4'>180°</b>.", "$x(t)$", [
        ["Equation", rule("\\text{each cosine has two lines of } A/2"), "\\cH{A} = 2 \\times \\text{height}, \\qquad \\cS{\\phi} = \\text{phase at } \\cT{{+}f}"],
        ["DC", "\\cH{4}\\cos\\cS{180^\\circ} = -4"],
        ["50 Hz", "\\cH{A = 2 \\times 3 = 6}, \\qquad \\cS{\\phi = 45^\\circ}"],
        ["150 Hz", "\\cH{A = 2 \\times 1 = 2}, \\qquad \\cS{\\phi = -90^\\circ}", rule("\\cos(\\theta - 90^\\circ) = \\sin\\theta")],
        ["ans", T("$x(t) = -4 + 6\\cos(100\\pi t + 45^\\circ)$ $+\\ 2\\sin(300\\pi t)$")],
      ], spectrum([[0, 4, 180], [50, 6, 45], [150, 2, -90]], { two: true, ha: 208, hp: 222 })),

      example(P4, "Example: two terms at the same frequency", "$x(t) = 3\\cos(100\\pi t) + 4\\sin(100\\pi t)$", "the one-sided spectrum", [
        ["Variables", T("$A_1 = 3$, $\\phi_1 = 0^\\circ$<br>$A_2 = 4$, $\\phi_2 = -90^\\circ$, because it is a sine")],
        ["Equation", "z = \\cH{A_1}e^{j\\cS{\\phi_1}} + \\cH{A_2}e^{j\\cS{\\phi_2}}, \\quad \\cH{A} = |z|, \\quad \\cS{\\phi} = \\angle z"],
        ["Substitute", rule("e^{j0^\\circ} = 1, \\;\\; e^{-j90^\\circ} = -j"), "z = \\cH{3}e^{j\\cS{0^\\circ}} + \\cH{4}e^{-j\\cS{90^\\circ}} = 3 - j4"],
        ["Calculate", "\\cH{A} = \\sqrt{3^2 + 4^2} = \\cH{5}", "\\cS{\\phi} = \\tan^{-1}(-4/3) = \\cS{-53.1^\\circ}"],
        ["ans", T("One line: 5 at 50 Hz, phase −53.1°. Not two lines.")],
      ], plane({ x: [-0.7, 4.6], y: [-4.5, 0.9], arrows: [[0, 0, 3, 0, "d"], [3, 0, 3, -4, "d"], [0, 0, 3, -4, 2]],
        labels: [[1.5, 0.1, "3", "b", "dim"], [3.12, -2, "4", "l", "dim"], [1.35, -2.1, "5", "tr", "c2"], [0.75, -0.38, "$-53.1^\\circ$", "l", "c4"]] }), { gap: 15 }),

      example(P4, "Example: the product of two cosines", "$x(t) = 8\\cos(60\\pi t)\\cos(200\\pi t)$", "the two-sided spectrum", [
        ["Variables", T("$a = 60\\pi t$, $b = 200\\pi t$")],
        ["Equation", "\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"],
        ["Substitute", "8 \\cdot \\tfrac{1}{2}\\cos(-140\\pi t) + 8 \\cdot \\tfrac{1}{2}\\cos(260\\pi t)"],
        ["Calculate", rule("\\cos(-\\theta) = \\cos\\theta"), "x(t) = \\cH{4}\\cos(140\\pi t) + \\cH{4}\\cos(260\\pi t)", "\\cT{f} = \\dfrac{140\\pi}{2\\pi} = \\cT{70\\ \\text{Hz}}, \\quad \\dfrac{260\\pi}{2\\pi} = \\cT{130\\ \\text{Hz}}"],
        ["ans", T("$4/2 = 2$ at ±70 Hz and ±130 Hz"), T("No line at 30 or 100 Hz")],
      ], [
        plot({ h: 200, x: [0, 70], y: [-9, 11], xticks: [0, 20, 40, 60], yticks: [], xlabel: "$t$ (ms)", ylabel: "$x(t)$", pad: { l: 24, r: 88, t: 18, b: 40 },
          curves: [{ f: (t) => 8 * cos(0.06 * PI * t), cls: "sd pl-dash pl-thin" }, { f: (t) => -8 * cos(0.06 * PI * t), cls: "sd pl-dash pl-thin" }, { f: (t) => 8 * cos(0.06 * PI * t) * cos(0.2 * PI * t), cls: "s0", n: 1400 }] }),
        ...spectrum([[70, 4, 0], [130, 4, 0]], { two: true, phase: false, ha: 214, at: 5 }),
      ], { gap: 12 }),

      practice(P4, "Practice: the frequencies in a sensor signal", "The voltage of a vibration sensor is $x(t) = 5 - 6\\sin(30\\pi t) + 8\\cos(50\\pi t - 45^\\circ)$ V. An engineer wants to see which frequencies it contains and how strong each one is. Draw the one-sided spectrum.", [
        ["Read", T("Draw the amplitude and the phase of each term.")],
        ["Cosine", rule("-\\sin\\theta = \\cos(\\theta + 90^\\circ)"), "-6\\sin(30\\pi t) = \\cH{6}\\cos(30\\pi t + \\cS{90^\\circ})"],
        ["Lines", "\\cT{f} = \\dfrac{\\omega}{2\\pi}: \\quad \\dfrac{30\\pi}{2\\pi} = \\cT{15\\ \\text{Hz}}, \\quad \\dfrac{50\\pi}{2\\pi} = \\cT{25\\ \\text{Hz}}"],
        ["ans", T("DC 5 V, &nbsp; 6 V at 15 Hz, &nbsp; 8 V at 25 Hz")],
      ], spectrum([[0, 5, 0], [15, 6, 90], [25, 8, -45]], { unit: "V", draw: 4, ha: 178, hp: 186 }), { labelw: 98 }),

      practice(P4, "Practice: the display of an analysis program", "A computer program always shows two-sided spectra. A student measures $x(t) = 2 - 4\\cos(100\\pi t) + 6\\sin(300\\pi t + 30^\\circ)$ V with it. Draw the two graphs that the program shows.", [
        ["Read", T("Two-sided: half of each amplitude, at $\\pm f$.")],
        ["Cosine", T("$-\\cos$: phase ±180°, $\\;\\sin$: phase −90°"), "-4\\cos(100\\pi t) = \\cH{4}\\cos(100\\pi t + \\cS{180^\\circ})", "6\\sin(300\\pi t + 30^\\circ) = \\cH{6}\\cos(300\\pi t \\cS{\\,-\\,60^\\circ})"],
        ["Lines", "\\cT{f} = \\dfrac{\\omega}{2\\pi}: \\;\\; \\dfrac{100\\pi}{2\\pi} = \\cT{50\\ \\text{Hz}}, \\;\\; \\dfrac{300\\pi}{2\\pi} = \\cT{150\\ \\text{Hz}}"],
        ["Halve", "\\cH{4/2 = 2}\\ \\text{at}\\ \\cT{\\pm 50\\ \\text{Hz}}, \\quad \\cH{6/2 = 3}\\ \\text{at}\\ \\cT{\\pm 150\\ \\text{Hz}}"],
        ["ans", T("DC 2 V, phases $\\pm180^\\circ$ and $\\mp60^\\circ$")],
      ], spectrum([[0, 2, 0], [50, 4, 180], [150, 6, -60]], { two: true, unit: "V", draw: 5, ha: 166, hp: 206 }), { labelw: 98, gap: 11 }),

      practice(P4, "Practice: the output of a cheap inverter", "A technician measures the output voltage of a cheap 60 Hz inverter, but saves only the two-sided spectrum in the figure. Write the voltage $v(t)$. Which harmonic is present, and what does the DC line tell you about the voltage?", [
        ["Read", T("Two lines at $\\pm f$ make one cosine. $A$ is twice the height.")],
        ["60 Hz", "\\cH{A = 2 \\times 75 = 150}, \\qquad \\cS{\\phi = -30^\\circ}"],
        ["180 Hz", "\\cH{A = 2 \\times 25 = 50}, \\qquad \\cS{\\phi = 90^\\circ}"],
        ["ans", T("$20 + 150\\cos(120\\pi t - 30^\\circ)$ $+\\ 50\\cos(360\\pi t + 90^\\circ)$ V"), T("Harmonic $180/60 = 3$. The average is 20 V, not 0.")],
      ], spectrum([[0, 20, 0], [60, 150, -30], [180, 50, 90]], { two: true, unit: "V", ha: 172, hp: 200 }), { gap: 16 }),

      practice(P4, "Practice: count the lines", "A circuit squares a 50 Hz signal and multiplies it by 10, which gives $10\\cos^2(100\\pi t)$. Another circuit adds $4\\sin(200\\pi t)$. A student says that the one-sided spectrum of the sum has three lines. Is the student right?", [
        ["Read", T("Write one cosine for each frequency.")],
        ["Square", rule("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"), "10\\cos^2(100\\pi t) = 5 + 5\\cos(200\\pi t)"],
        ["Arrows", rule("\\sin\\theta = \\cos(\\theta - 90^\\circ), \\;\\; e^{-j90^\\circ} = -j"), "\\text{at 100 Hz:} \\quad \\cH{5}e^{j\\cS{0^\\circ}} + \\cH{4}e^{-j\\cS{90^\\circ}} = 5 - j4"],
        ["Length", "\\cH{A} = \\sqrt{5^2 + 4^2} = \\cH{6.40}"],
        ["ans", T("No: two lines, 5 at DC and 6.40 at 100 Hz")],
      ], plot({ h: 310, x: [0, 22], y: [-3, 15], xticks: [0, 10, 20], yticks: [5, 10], xlabel: "$t$ (ms)", ylabel: "the sum",
        curves: [{ f: (t) => 10 * cos(0.1 * PI * t) ** 2 + 4 * sin(0.2 * PI * t), cls: "s0", n: 1200 }] }), { gap: 11 }),

      /* ---------------- 5. Energy and power ---------------- */
      divider(P5, { y: [-1.1, 1.3], curves: [{ f: (t) => cos(PI * t), cls: "sd pl-dash" }, { f: (t) => cos(PI * t) ** 2, cls: "s2", fill: "f2" }, { f: () => 0.5, n: 2, cls: "s3" }] }),

      concept(P5, "Energy signals and power signals", [
        T("<b>Energy signal</b>: it ends or dies away. Its total energy is finite."),
        KEY("E = \\int_{-\\infty}^{\\infty} \\cH{x^2(t)}\\,dt \\quad \\text{(joules)}"),
        T("<b>Power signal</b>: it goes on for ever. Use the average over one period."),
        KEY("P = \\dfrac{1}{\\cT{T_0}}\\int_0^{\\cT{T_0}} \\cH{x^2(t)}\\,dt \\quad \\text{(watts)}"),
        T("The power is $v^2/R$ or $i^2R$, so it is $x^2(t)$ in 1 Ω. For another $R$: divide by $R$ for a voltage, multiply by $R$ for a current."),
      ], [
        mini(210, { x: [-0.6, 4], y: [-0.5, 1.4], curves: [{ f: (t) => (t < 0 ? 0 : exp(-t) * cos(5 * t)), cls: "s2", fill: "f2", n: 1400 }] }),
        mini(210, { y: [-1.2, 1.4], curves: [{ f: (t) => cos(PI * t), cls: "s2", fill: "f2" }] }),
      ]),

      concept(P5, "RMS value: square, average, root", [
        FL([
          ["Square", T("$x^2(t)$ is never negative.")],
          ["Average", "\\cH{P} = \\dfrac{1}{\\cT{T_0}}\\int_0^{\\cT{T_0}} x^2(t)\\,dt"],
          ["Root", "X_{\\text{rms}} = \\sqrt{P}"],
        ], { labelw: 112, rowh: 130, gap: 8, frag: false }),
        KEY("X_{\\text{rms}}\\text{: the DC value with the same average power in } R", { tone: "ans" }),
      ], [
        W("fnplot", { w: FW, h: 130, x: [0, 2], y: [0, 1.15], xticks: [], yticks: [], xlabel: "$t$", xlabelAnchor: "bl", grid: false, pad: { l: 10, r: 78, t: 16, b: 10 }, curves: [{ f: (t) => cos(TAU * t) ** 2, cls: "s2", fill: "f2" }], labels: [[2.04, 1, "$x^2(t)$", "l", "c2"]] }),
        W("fnplot", { w: FW, h: 130, x: [0, 2], y: [0, 1.15], xticks: [], yticks: [], xlabel: "$t$", xlabelAnchor: "bl", grid: false, pad: { l: 10, r: 78, t: 16, b: 10 }, curves: [{ f: (t) => cos(TAU * t) ** 2, cls: "sd pl-dash pl-thin" }, { f: () => 0.5, n: 2, cls: "s2", fill: "f2" }], labels: [[2.04, 0.55, "$P$", "l", "c2"]] }),
        W("fnplot", { w: FW, h: 130, x: [0, 2], y: [-1.1, 1.15], xticks: [], yticks: [], xaxis: "zero", xlabel: "$t$", xlabelAnchor: "tl", grid: false, pad: { l: 10, r: 78, t: 16, b: 6 }, curves: [{ f: (t) => cos(TAU * t), cls: "s0" }, { f: () => 0.707, n: 2, cls: "s3" }], labels: [[2.04, 0.707, "$X_{\\text{rms}}$", "l", "c3"]] }),
      ]),

      example(P5, "Example: the energy of an exponential", "$v(t) = 10e^{-5t}$ V for $t \\ge 0$, across <b>50 Ω</b>", "the energy $E$", [
        ["Variables", T("$v^2(t) = 10^2e^{-2 \\times 5t} = 100e^{-10t}$, $R = 50$ Ω")],
        ["Equation", "E = \\dfrac{1}{R}\\int_0^\\infty \\cH{v^2(t)}\\,dt"],
        ["Substitute", "E = \\dfrac{1}{50}\\int_0^\\infty \\cH{100e^{-10t}}\\,dt"],
        ["Calculate", rule("e^{-\\infty} = 0, \\;\\; e^0 = 1"), "E = \\dfrac{1}{50}\\left[\\dfrac{100e^{-10t}}{-10}\\right]_0^\\infty = \\dfrac{1}{50} \\times \\dfrac{100}{10}"],
        ["ans", T("$E = 10/50 = 0.2$ J")],
      ], plot({ x: [0, 0.8], y: [0, 12.5], xticks: [0, 0.4, 0.8], yticks: [5, 10], xlabel: "$t$ (s)", ylabel: "$v(t)$ (V)", curves: [{ f: (t) => 10 * exp(-5 * t), cls: "s2", fill: "f2" }] })),

      example(P5, "Example: a ramp and a step", "The voltage in the figure is across <b>1 Ω</b>.", "the energy $E$", [
        ["Variables", T("From 0 to 2 s: $x = (6/2)\\,t = 3t$<br>From 2 to 3 s: $x = 6$. $R = 1$ Ω")],
        ["Equation", "E = \\dfrac{1}{R}\\int \\cH{x^2(t)}\\,dt"],
        ["Substitute", "E = \\int_{\\cT{0}}^{\\cT{2}} (\\cH{3t})^2\\,dt + \\int_{\\cT{2}}^{\\cT{3}} \\cH{6}^2\\,dt"],
        ["Calculate", rule("\\int 9t^2\\,dt = 3t^3"), "E = \\left[3t^3\\right]_0^2 + \\left[36t\\right]_2^3", "E = 3 \\times 2^3 + 36 \\times (3 - 2) = 24 + 36"],
        ["ans", T("$E = 60$ J")],
      ], plot({ x: [0, 4], y: [0, 7.8], xticks: [0, 1, 2, 3, 4], yticks: [3, 6], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", curves: [{ f: (t) => (t < 2 ? 3 * t : t < 3 ? 6 : 0), cls: "s2", fill: "f2", n: 2400 }] }), { gap: 15 }),

      example(P5, "Example: a half-sine pulse", "$x(t) = 10\\sin(50\\pi t)$ V from 0 to <b class='c1'>20 ms</b>, across <b>1 Ω</b>", "the energy $E$", [
        ["Variables", T("$A = 10$ V, $\\omega = 50\\pi$ rad/s, from 0 to 0.02 s, $R = 1$ Ω")],
        ["Equation", "E = \\dfrac{1}{R}\\int_0^{\\cT{0.02}} \\cH{A}^2\\sin^2(\\omega t)\\,dt"],
        ["Substitute", rule("\\sin^2\\theta = \\tfrac{1}{2} - \\tfrac{1}{2}\\cos 2\\theta"), "E = \\int_0^{\\cT{0.02}} \\dfrac{\\cH{10}^2}{2}\\big(1 - \\cos(100\\pi t)\\big)\\,dt"],
        ["Calculate", T("$2\\pi/100\\pi = 0.02$ s: one full cycle gives 0."), "E = (\\cH{10}^2/2) \\times \\cT{0.02} - 0 = 50 \\times 0.02"],
        ["ans", T("$E = 1$ J")],
      ], plot({ x: [-5, 30], y: [0, 12.5], xticks: [0, 10, 20, 30], yticks: [5, 10], xlabel: "$t$ (ms)", ylabel: "$x(t)$ (V)", curves: [{ f: (t) => (t > 0 && t < 20 ? 10 * sin(0.05 * PI * t) : 0), cls: "s2", fill: "f2", n: 1400 }] }), { gap: 15 }),

      two("concept", P5, "The integral of a cosine that dies away", FL([
        ["Euler", "\\cos(bt) = \\tfrac{1}{2}e^{\\cT{jbt}} + \\tfrac{1}{2}e^{\\cS{-jbt}}"],
        ["Multiply", "e^{-at}\\cos(bt) = \\tfrac{1}{2}e^{-(a \\cT{\\,-\\,jb})t} + \\tfrac{1}{2}e^{-(a \\cS{\\,+\\,jb})t}"],
        ["Integrate", rule("\\int_0^\\infty e^{-at}\\,dt = 1/a"), "\\dfrac{1}{2}\\cdot\\dfrac{1}{a \\cT{\\,-\\,jb}} + \\dfrac{1}{2}\\cdot\\dfrac{1}{a \\cS{\\,+\\,jb}}"],
        ["Combine", "\\dfrac{1}{2}\\cdot\\dfrac{(a + jb) + (a - jb)}{(a - jb)(a + jb)} = \\dfrac{1}{2}\\cdot\\dfrac{2a}{a^2 - j^2b^2}"],
        ["ans", T("$a/(a^2 + b^2)$, because $j^2 = -1$")],
      ], { labelw: 128, gap: 20 }), plot({ x: [0, 2.2], y: [-1.05, 1.45], xticks: [], yticks: [1], xlabel: "$t$",
        curves: [{ f: (t) => exp(-1.6 * t), cls: "sd pl-dash pl-thin" }, { f: (t) => -exp(-1.6 * t), cls: "sd pl-dash pl-thin" }, { f: (t) => exp(-1.6 * t) * cos(9 * t), cls: "s2", fill: "f2", n: 1200 }],
        labels: [[0.62, 0.62, "$e^{-at}$", "l", "dim"], [0.1, 1.3, "$e^{-at}\\cos(bt)$", "l", "c2"]] }),
        { top: [PB("$e^{-at}\\cos(bt)$ with $a > 0$ dies away.", "its integral from 0 to $\\infty$")] }),

      example(P5, "Example: a damped cosine", "$x(t) = e^{-2t}\\cos(10t)$ V for $t \\ge 0$, across <b>1 Ω</b>", "the energy $E$", [
        ["Variables", rule("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"), "e^{-4t}\\cos^2(10t) = \\tfrac{1}{2}e^{-\\cT{4}t} + \\tfrac{1}{2}e^{-\\cT{4}t}\\cos(\\cS{20}t)", T("so $a = 4$ and $b = 20$, with $R = 1$ Ω")],
        ["Equation", rule("\\int_0^\\infty e^{-at}\\cos(bt)\\,dt = a/(a^2 + b^2)"), "E = \\int_0^\\infty \\cH{x^2(t)}\\,dt = \\dfrac{1}{2}\\cdot\\dfrac{1}{\\cT{a}} + \\dfrac{1}{2}\\cdot\\dfrac{\\cT{a}}{\\cT{a}^2 + \\cS{b}^2}"],
        ["Substitute", "E = \\dfrac{1}{2}\\cdot\\dfrac{1}{\\cT{4}} + \\dfrac{1}{2}\\cdot\\dfrac{\\cT{4}}{\\cT{4}^2 + \\cS{20}^2}"],
        ["Calculate", "E = 0.125 + 0.005"],
        ["ans", T("$E = 0.130$ J")],
      ], plot({ x: [0, 2.2], y: [-1.05, 1.45], xticks: [0, 1, 2], yticks: [-1, 1], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", curves: [{ f: (t) => exp(-2 * t), cls: "sd pl-dash pl-thin" }, { f: (t) => -exp(-2 * t), cls: "sd pl-dash pl-thin" }, { f: (t) => exp(-2 * t) * cos(10 * t), cls: "s2", fill: "f2", n: 1200 }] }), { gap: 10 }),

      example(P5, "Example: the power of any sinusoid", "$x(t) = A\\cos(\\omega t + \\phi)$ V across <b>1 Ω</b>", "$P$ and $X_{\\text{rms}}$", [
        ["Variables", T("Amplitude $A$, period $T$, $R = 1$ Ω")],
        ["Equation", "P = \\dfrac{1}{\\cT{T}}\\int_0^{\\cT{T}} \\cH{x^2(t)}\\,dt, \\qquad X_{\\text{rms}} = \\sqrt{P}"],
        ["Substitute", rule("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"), "P = \\dfrac{1}{\\cT{T}}\\int_0^{\\cT{T}} \\dfrac{\\cH{A}^2}{2}\\big(1 + \\cos(2\\omega t + 2\\phi)\\big)\\,dt"],
        ["Calculate", T("Full cycles of the cosine give 0."), "P = \\dfrac{\\cH{A}^2}{2} + 0, \\qquad X_{\\text{rms}} = \\dfrac{\\cH{A}}{\\sqrt{2}} = 0.707\\cH{A}"],
        ["ans", T("$P = A^2/2$, for every $\\omega$ and every $\\phi$")],
      ], plot({ x: [0, 2], y: [-1.1, 1.45], xticks: [0, [1, "$T$"], [2, "$2T$"]], yticks: [[1, "$A^2$"]], xlabel: "$t$",
        curves: [{ f: (t) => cos(TAU * t), cls: "sd pl-dash pl-thin" }, { f: (t) => cos(TAU * t) ** 2, cls: "s2", fill: "f2" }, { f: () => 0.5, cls: "s3", n: 2 }],
        labels: [[0.06, 1.42, "$x^2(t)$", "tl", "c2"], [2.06, 0.55, "$A^2/2$", "l", "c3"]] }), { gap: 15 }),

      example(P5, "Example: a half-wave rectified sine", "A rectifier passes only the positive half of a sine with the peak <b class='c2'>10 V</b> to <b>1 Ω</b>.", "$P$ and $V_{\\text{rms}}$", [
        ["Variables", T("$A = 10$ V, on from 0 to $T/2$, $R = 1$ Ω")],
        ["Equation", "P = \\dfrac{1}{\\cT{T}}\\int_0^{\\cT{T/2}} \\cH{A}^2\\sin^2(\\omega t)\\,dt, \\;\\; V_{\\text{rms}} = \\sqrt{P}"],
        ["Substitute", T("$\\sin^2\\theta = \\tfrac{1}{2} - \\tfrac{1}{2}\\cos 2\\theta$ has the average ½."), "P = \\dfrac{\\cH{10}^2}{\\cT{T}}\\cdot\\dfrac{1}{2}\\cdot\\dfrac{\\cT{T}}{2}"],
        ["Calculate", "P = \\dfrac{100}{4} = 25, \\qquad V_{\\text{rms}} = \\sqrt{25} = 5\\ \\text{V}"],
        ["ans", T("25 W and 5 V. A full sine gives $10^2/2 = 50$ W.")],
      ], plot({ x: [0, 2], y: [0, 12.5], xticks: [0, [0.5, "$T/2$"], [1, "$T$"], [2, "$2T$"]], yticks: [5, 10], xlabel: "$t$", ylabel: "$v(t)$ (V)", curves: [{ f: (t) => 10 * Math.max(0, sin(TAU * t)), cls: "s2", fill: "f2", n: 1200 }] }), { gap: 14 }),

      example(P5, "Example: a heater with a thyristor", "A supply of <b class='c2'>325 V peak</b> feeds a <b>50 Ω</b> heater. The thyristors conduct from <b class='c1'>90°</b> in every half-cycle.", "$V_{\\text{rms}}$ and $P$", [
        ["Variables", T("$A = 325$ V, $R = 50$ Ω, $\\alpha = 90^\\circ = \\pi/2$")],
        ["Equation", "V_{\\text{rms}}^2 = \\dfrac{1}{\\pi}\\int_{\\cT{\\alpha}}^{\\cT{\\pi}} \\cH{A}^2\\sin^2\\theta\\,d\\theta, \\qquad P = \\dfrac{V_{\\text{rms}}^2}{R}"],
        ["Substitute", rule("\\sin^2\\theta = \\tfrac{1}{2} - \\tfrac{1}{2}\\cos 2\\theta"), "\\int_{\\cT{\\pi/2}}^{\\cT{\\pi}}\\sin^2\\theta\\,d\\theta = \\left[\\dfrac{\\theta}{2} - \\dfrac{\\sin 2\\theta}{4}\\right]_{\\cT{\\pi/2}}^{\\cT{\\pi}}", "= \\left(\\tfrac{\\pi}{2} - 0\\right) - \\left(\\tfrac{\\pi}{4} - 0\\right) = \\tfrac{\\pi}{4}"],
        ["Calculate", "V_{\\text{rms}}^2 = \\dfrac{\\cH{325}^2}{\\pi}\\cdot\\dfrac{\\pi}{4}, \\quad V_{\\text{rms}} = \\dfrac{\\cH{325}}{2} = 162.5\\ \\text{V}"],
        ["ans", T("162.5 V and $162.5^2/50 = 528$ W")],
      ], plot({ x: [0, 2], y: [-1.15, 1.4], xticks: [[0, "0"], [0.5, "$\\pi$"], [1, "$2\\pi$"], [2, "$4\\pi$"]], yticks: [[1, "325"]], xlabel: "$\\theta$", ylabel: "$v$ (V)",
        curves: [{ f: (t) => sin(TAU * t), cls: "sd pl-dash pl-thin" }, { f: (t) => (t % 0.5 >= 0.25 ? sin(TAU * t) : 0), cls: "s2", fill: "f2", n: 2400 }] }), { gap: 8 }),

      example(P5, "Example: a sawtooth wave", "The sawtooth voltage in the figure is across <b>1 Ω</b>.", "$P$ and $V_{\\text{rms}}$", [
        ["Variables", T("Slope 12/2: $x = 6t$, $T_0 = 2$ s, $R = 1$ Ω")],
        ["Equation", "P = \\dfrac{1}{\\cT{T_0}}\\int_{\\cT{-1}}^{\\cT{1}} \\cH{x^2(t)}\\,dt, \\qquad V_{\\text{rms}} = \\sqrt{P}"],
        ["Substitute", "P = \\dfrac{1}{\\cT{2}}\\int_{\\cT{-1}}^{\\cT{1}} (\\cH{6}t)^2\\,dt"],
        ["Calculate", rule("\\int 36t^2\\,dt = 12t^3"), "P = \\dfrac{1}{2}\\left[12t^3\\right]_{-1}^{1} = \\dfrac{12 + 12}{2} = 12", "V_{\\text{rms}} = \\sqrt{12}"],
        ["ans", T("$P = 12$ W, $V_{\\text{rms}} = 3.46$ V")],
      ], plot({ x: [-2, 4], y: [-7, 9], xticks: [-1, 1, 3], yticks: [-6, 6], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", curves: [{ f: (t) => 6 * ((((t + 1) % 2) + 2) % 2 - 1), cls: "s2", fill: "f2", n: 2400 }] }), { gap: 15 }),

      example(P5, "Example: a repeated exponential", "$x(t) = 4e^{-t}$ V for $0 \\le t < 2$ s. It repeats every <b class='c1'>2 s</b>, across <b>1 Ω</b>.", "$P$ and $V_{\\text{rms}}$", [
        ["Variables", T("$x^2(t) = 4^2e^{-2t} = 16e^{-2t}$, $T_0 = 2$ s, $R = 1$ Ω")],
        ["Equation", "P = \\dfrac{1}{\\cT{T_0}}\\int_0^{\\cT{T_0}} \\cH{x^2(t)}\\,dt, \\qquad V_{\\text{rms}} = \\sqrt{P}"],
        ["Substitute", "P = \\dfrac{1}{\\cT{2}}\\int_0^{\\cT{2}} \\cH{16e^{-2t}}\\,dt"],
        ["Calculate", "P = \\dfrac{1}{2}\\left[\\dfrac{16e^{-2t}}{-2}\\right]_0^2 = \\dfrac{16}{4}(1 - e^{-4}) = 3.93", "V_{\\text{rms}} = \\sqrt{3.93}"],
        ["ans", T("$P = 3.93$ W, $V_{\\text{rms}} = 1.98$ V")],
      ], plot({ x: [0, 6], y: [0, 5], xticks: [0, 2, 4, 6], yticks: [2, 4], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", curves: [{ f: (t) => 4 * exp(-(t % 2)), x: [0, 5.999], cls: "s2", fill: "f2", n: 2400 }] })),

      example(P5, "Example: energy, power or neither", "The figure shows five voltages across 1 Ω.", "the class, and $E$ or $P$", [
        ["$5e^{-3t}$, $t \\ge 0$", T("energy signal: $e^{-6t}$ has the integral 1/6, so $E = 25/6 = 4.17$ J")],
        ["$4\\cos(10t)$", T("power signal: $P = A^2/2 = 4^2/2 = 8$ W")],
        ["3, $t \\ge 0$", T("power signal: it is on for half of all time, $P = 3^2/2 = 4.5$ W")],
        ["$2t$, $t \\ge 0$", T("neither: $E$ and $P$ are both infinite")],
        ["$e^{-t}$, all $t$", T("neither: it grows for ever to the left")],
      ], [
        { x: [-1, 4], curves: [{ f: (t) => (t < 0 ? 0 : exp(-1.5 * t)), cls: "s2", fill: "f2", n: 1400 }] },
        { x: [-1, 4], curves: [{ f: (t) => cos(5 * t), cls: "s2", fill: "f2" }], y: [-1.2, 1.3] },
        { x: [-1, 4], curves: [{ f: (t) => (t < 0 ? 0 : 0.8), cls: "s2", fill: "f2", n: 1400 }] },
        { x: [-1, 4], curves: [{ f: (t) => (t < 0 ? 0 : 0.28 * t), cls: "s2", fill: "f2" }] },
        { x: [-1, 4], curves: [{ f: (t) => 0.42 * exp(-t), cls: "s2", fill: "f2" }] },
      ].map((b) => mini(80, Object.assign({ y: [0, 1.2], pad: { l: 10, r: 40, t: 12, b: 4 } }, b))), { labelw: 168, rowh: 80, gap: 8 }),

      concept(P5, "Power from the line spectrum", [
        T("<b>One-sided</b>: a sinusoid gives $A^2/2$, DC gives $A_0^2$."),
        KEY("P = \\cH{A_0}^2 + \\textstyle\\sum \\dfrac{\\cH{A}^2}{2} \\qquad 2^2 + \\dfrac{3^2}{2} = 8.5\\ \\text{W}"),
        T("<b>Two-sided</b>: $(A/2)^2 + (A/2)^2 = A^2/2$, the same power."),
        KEY("P = \\textstyle\\sum (\\cH{\\text{height}})^2 \\qquad 2^2 + 1.5^2 + 1.5^2 = 8.5\\ \\text{W}"),
        DEF([
          ["$f$", 1, "One line for each frequency", "Add terms of the same frequency before you use the rule."],
          ["$\\phi$", 4, "The phases do not matter", "A phase moves a sinusoid in time, but keeps its power."],
        ], { gap: 12 }),
      ], [...spectrum([[0, 2, 0], [100, 3, 0]], { phase: false, ha: 240 }), ...spectrum([[0, 2, 0], [100, 3, 0]], { phase: false, ha: 240, two: true })]),

      example(P5, "Example: a cable that carries harmonics", "A cable of <b>2 Ω</b> carries a current with the one-sided spectrum in the figure.", "$I_{\\text{rms}}$, the heat, the harmonic part", [
        ["Variables", T("$A_1 = 10$, $A_5 = 4$, $A_7 = 3$ A, $R = 2$ Ω")],
        ["Equation", "I_{\\text{rms}}^2 = \\textstyle\\sum \\dfrac{\\cH{A}^2}{2}, \\qquad P = I_{\\text{rms}}^2 R"],
        ["Substitute", "I_{\\text{rms}}^2 = \\dfrac{\\cH{10}^2 + \\cH{4}^2 + \\cH{3}^2}{2} = 62.5", "P_{5,7} = \\dfrac{\\cH{4}^2 + \\cH{3}^2}{2} \\times 2 = 25\\ \\text{W}"],
        ["Calculate", "I_{\\text{rms}} = \\sqrt{62.5} = 7.91\\ \\text{A}", "P = 62.5 \\times 2 = 125\\ \\text{W}, \\quad 25/125 = 0.20"],
        ["ans", T("7.91 A, 125 W, harmonics 20%")],
      ], spectrum([[50, 10, 0], [250, 4, 0], [350, 3, 0]], { unit: "A", phase: false, ha: 320 }), { gap: 13 }),

      example(P5, "Example: power at the same frequency", "$x(t) = 3\\cos(100\\pi t) + 4\\cos(100\\pi t + 60^\\circ)$ V across <b>1 Ω</b>", "the power $P$", [
        ["Variables", T("$A_1 = 3$, $\\phi_1 = 0^\\circ$<br>$A_2 = 4$, $\\phi_2 = 60^\\circ$, $R = 1$ Ω")],
        ["Equation", "z = \\cH{A_1}e^{j\\cS{\\phi_1}} + \\cH{A_2}e^{j\\cS{\\phi_2}}, \\quad \\cH{A} = |z|, \\quad P = \\dfrac{\\cH{A}^2}{2}"],
        ["Substitute", "\\cH{4}e^{j\\cS{60^\\circ}} = 4\\cos 60^\\circ + j4\\sin 60^\\circ = 2 + j3.46", "z = \\cH{3} + \\cH{4}e^{j\\cS{60^\\circ}} = 5 + j3.46"],
        ["Calculate", "\\cH{A} = \\sqrt{5^2 + 3.46^2} = \\cH{6.08}, \\quad P = \\dfrac{\\cH{6.08}^2}{2}"],
        ["Compare", "3^2/2 + 4^2/2 = 12.5\\ \\text{W is wrong here}"],
        ["ans", T("$P = 18.5$ W")],
      ], plane({ x: [-0.4, 5.9], y: [-0.6, 4], arrows: [[0, 0, 3, 0, "d"], [3, 0, 5, 3.464, "d"], [0, 0, 5, 3.464, 2]],
        labels: [[1.5, 0.08, "3", "b", "dim"], [4.2, 1.7, "4", "l", "dim"], [2.3, 1.9, "6.08", "br", "c2"], [3.55, 0.42, "$60^\\circ$", "l", "c4"]] }), { gap: 13 }),

      { kind: "concept", part: P5, title: "Choose the method",
        blocks: [TB(["What you have", "What to use", "Take care"], [
          ["A signal that ends or dies away", "Energy: integrate $x^2(t)$ over all time", "Its average power is 0."],
          ["A periodic waveform with corners or gaps", "Power: average $x^2(t)$ over one period", "Include the time when the signal is 0."],
          ["A sum of sinusoids, or a line spectrum", "Power: $A_0^2$ plus $A^2/2$ for each line", "First add the terms of equal frequency."],
          ["The reading of a meter", "Power: $V_{\\text{rms}}^2/R$ or $I_{\\text{rms}}^2 R$", "Meters and ratings give RMS, not peak."],
        ], { full: true, widths: [370, 400, 350] }),
        T("Choose the spectrum when the signal is a sum of sinusoids: there is no integral to solve.")] },

      practice(P5, "Practice: choose the method", "An engineer has four results: (a) a single lightning impulse on a screen, (b) the spectrum of a motor current, (c) a voltage that switches between 0 and 400 V, and (d) a multimeter that shows 230 V. How should the engineer find the energy or the power in each case?", [
        ["", T("It dies away: integrate $v^2(t)/R$ to find the energy.")],
        ["", T("Lines: add $A^2/2$ for each line, then multiply by $R$.")],
        ["", T("Periodic with gaps: $P = 400^2/R$ × on-time ÷ period")],
        ["", T("The reading is RMS: $P = 230^2/R$.")],
      ], [
        mini(82, { y: [-0.2, 1.2], curves: [{ f: (t) => (t < 0.5 ? 0 : 1.35 * (exp(-(t - 0.5) / 0.9) - exp(-(t - 0.5) / 0.08))), cls: "s0", n: 1200 }] }),
        mini(82, { y: [0, 1.2], xlabel: "$f$", stems: [{ x: [0.4, 2, 2.8], y: [1, 0.62, 0.45], cls: "2", arrow: true }] }),
        mini(82, { y: [0, 1.2], curves: [{ f: (t) => (t % 1 < 0.4 ? 1 : 0), x: [0, 3.99], cls: "s0", n: 2400 }] }),
        mini(82, { y: [-1.2, 1.2], curves: [{ f: (t) => cos(PI * t), cls: "s0" }, { f: () => 0.707, n: 2, cls: "s3" }] }),
      ], { labelw: 0, letters: true, rowh: 82, gap: 8 }),

      practice(P5, "Practice: the energy of a surge generator", "A surge generator tests an insulator. At $t = 0$ its switch closes, and a charged capacitor discharges into a 50 Ω resistor. The voltage across the resistor is $v(t) = 400e^{-100t}$ V. How much energy does the resistor turn into heat?", [
        ["Variables", T("$v^2(t) = 400^2e^{-200t}$, so $a = 200$. $R = 50$ Ω.")],
        ["Equation", "E = \\dfrac{1}{R}\\int_0^\\infty \\cH{v^2(t)}\\,dt"],
        ["Substitute", "E = \\dfrac{1}{50}\\int_0^\\infty \\cH{400^2e^{-200t}}\\,dt"],
        ["Calculate", rule("\\int_0^\\infty e^{-at}\\,dt = 1/a"), "E = \\dfrac{1}{50} \\times \\dfrac{\\cH{400}^2}{200} = \\dfrac{800}{50}"],
        ["ans", T("$E = 16$ J")],
      ], plot({ h: 310, x: [0, 40], y: [0, 490], xticks: [0, 20, 40], yticks: [200, 400], xlabel: "$t$ (ms)", ylabel: "$v(t)$ (V)", curves: [{ f: (t) => 400 * exp(-0.1 * t), cls: "s2", fill: "f2" }] }), { gap: 10 }),

      practice(P5, "Practice: the start of a motor", "A small motor starts. Its current rises in a straight line from 0 to 6 A in 2 s, and then falls in a straight line back to 0 in 1 s. The cable to the motor has a resistance of 2 Ω. How much energy is lost in the cable during the start?", [
        ["Variables", T("Up: $i = (6/2)\\,t = 3t$. $R = 2$ Ω<br>Down, 0 at 3 s: $i = 6(3 - t) = 18 - 6t$")],
        ["Equation", "E = R\\int \\cH{i^2(t)}\\,dt"],
        ["Substitute", "E = 2\\left(\\int_0^2 (\\cH{3t})^2\\,dt + \\int_2^3 (\\cH{18 - 6t})^2\\,dt\\right)"],
        ["Calculate", "\\left[3t^3\\right]_0^2 = 3 \\times 2^3 = 24", "\\left[\\dfrac{(18 - 6t)^3}{3 \\times (-6)}\\right]_2^3 = 0 - \\dfrac{6^3}{-18} = 12"],
        ["ans", T("$E = 2(24 + 12) = 72$ J")],
      ], plot({ h: 310, x: [0, 4], y: [0, 7.8], xticks: [0, 1, 2, 3, 4], yticks: [3, 6], xlabel: "$t$ (s)", ylabel: "$i(t)$ (A)", curves: [{ f: (t) => (t < 2 ? 3 * t : t < 3 ? 18 - 6 * t : 0), cls: "s2", fill: "f2", n: 1600 }] }), { gap: 6 }),

      practice(P5, "Practice: the energy of one radar pulse", "A radar sends short pulses into a 50 Ω antenna. One pulse has the voltage $v(t) = 4e^{-|t|/2}$ V, where $t$ is in microseconds. How much energy does the antenna receive from one pulse?", [
        ["Variables", T("$v^2(t) = 4^2e^{-|t|}$, so $a = 1$. $R = 50$ Ω.")],
        ["Equation", "E = \\dfrac{1}{R}\\int_{-\\infty}^\\infty \\cH{v^2(t)}\\,dt = \\dfrac{2}{R}\\int_0^\\infty \\cH{v^2(t)}\\,dt", T("The two sides of $t = 0$ are equal.")],
        ["Substitute", "E = \\dfrac{2}{50}\\int_0^\\infty \\cH{16e^{-t}}\\,dt"],
        ["Calculate", rule("\\int_0^\\infty e^{-at}\\,dt = 1/a"), "E = (2/50) \\times 16/1 = 32/50"],
        ["ans", T("$E = 0.64$ µJ, because $t$ is in µs")],
      ], plot({ h: 310, x: [-6, 6], y: [0, 5], xticks: [-4, 0, 4], yticks: [[2, ""], [4, ""]], yaxis: "zero", xlabel: "$t$ (µs)", pad: { l: 14, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => 4 * exp(-Math.abs(t) / 2), cls: "s2", fill: "f2", n: 1201 }], labels: [[0.5, 4.6, "$v(t)$ (V)", "l"], [-0.4, 4, "4", "r", "tick"], [-0.4, 2, "2", "r", "tick"]] }), { gap: 13 }),

      practice(P5, "Practice: a lamp with a dimmer", "A dimmer feeds a lamp from a supply with a peak of 325 V. In every half-cycle the dimmer waits for the first 60° and then switches on. What RMS voltage does the lamp get, and what percentage of its full power is that? Treat the lamp as a fixed resistor.", [
        ["Variables", T("$A = 325$ V, on from $\\alpha = 60^\\circ = \\pi/3$")],
        ["Equation", "V_{\\text{rms}}^2 = \\dfrac{1}{\\pi}\\int_{\\cT{\\alpha}}^{\\cT{\\pi}} \\cH{A}^2\\sin^2\\theta\\,d\\theta, \\quad \\dfrac{P}{P_{\\text{full}}} = \\dfrac{V_{\\text{rms}}^2}{\\cH{A}^2/2}"],
        ["Substitute", "\\int_{\\cT{\\pi/3}}^{\\cT{\\pi}}\\sin^2\\theta\\,d\\theta = \\left[\\dfrac{\\theta}{2} - \\dfrac{\\sin 2\\theta}{4}\\right]_{\\cT{\\pi/3}}^{\\cT{\\pi}}", "= 1.571 - (0.524 - 0.217) = 1.264"],
        ["Calculate", "V_{\\text{rms}} = \\cH{325}\\sqrt{1.264/\\pi} = 206\\ \\text{V}", "P/P_{\\text{full}} = 206^2 \\div (\\cH{325}^2/2) = 0.80"],
        ["ans", T("206 V, and 80% of the full power")],
      ], plot({ h: 310, x: [0, 2], y: [-1.15, 1.4], xticks: [[0, "0"], [0.5, "$\\pi$"], [1, "$2\\pi$"], [2, "$4\\pi$"]], yticks: [[1, "325"]], xlabel: "$\\theta$", ylabel: "$v$ (V)",
        curves: [{ f: (t) => sin(TAU * t), cls: "sd pl-dash pl-thin" }, { f: (t) => (t % 0.5 >= 1 / 6 ? sin(TAU * t) : 0), cls: "s2", fill: "f2", n: 2400 }] }), { gap: 8 }),

      practice(P5, "Practice: a capacitor in series", "The voltage of a sweep generator rises in a straight line from 0 to 10 V, drops to 0, and repeats. It feeds a 10 Ω load. A student then puts a large capacitor in series, which blocks the DC part only. What power does the load get before and after?", [
        ["Variables", T("$v = 10t/T$, $R = 10$ Ω<br>The average is $V_{\\text{DC}} = 10/2 = 5$ V.")],
        ["Equation", "P = \\dfrac{1}{R\\,\\cT{T}}\\int_0^{\\cT{T}} \\cH{v^2(t)}\\,dt, \\qquad P_{\\text{DC}} = \\dfrac{V_{\\text{DC}}^2}{R}"],
        ["Substitute", "P = \\dfrac{1}{10\\cT{T}}\\int_0^{\\cT{T}} \\dfrac{\\cH{10}^2t^2}{T^2}\\,dt, \\qquad P_{\\text{DC}} = \\dfrac{\\cH{5}^2}{10}"],
        ["Calculate", "P = \\dfrac{\\cH{10}^2}{10T^3}\\cdot\\dfrac{T^3}{3} = 3.33\\ \\text{W}, \\quad P_{\\text{DC}} = 2.5\\ \\text{W}"],
        ["ans", T("3.33 W. Without the DC part:<br>3.33 − 2.5 = 0.83 W")],
      ], plot({ h: 310, x: [0, 3], y: [0, 12.5], xticks: [0, [1, "$T$"], [2, "$2T$"], [3, "$3T$"]], yticks: [5, 10], xlabel: "$t$", ylabel: "$v(t)$ (V)", curves: [{ f: (t) => 10 * (t % 1), cls: "s2", fill: "f2", n: 2400 }] }), { gap: 12 }),

      practice(P5, "Practice: a filter in front of a load", "The figure shows the two-sided spectrum of the voltage across a 1 Ω load. A filter then removes the 300 Hz component. How much power does the load get before and after, and what percentage of the power is lost?", [
        ["Variables", T("DC: 2 V, ±100 Hz: 3 V, ±300 Hz: 1 V")],
        ["Equation", rule("(A/2)^2 + (A/2)^2 = A^2/2"), "P = \\textstyle\\sum (\\cH{\\text{height}})^2 \\quad \\text{(two-sided, 1 Ω)}"],
        ["Substitute", "\\text{Before: } P = \\cH{2}^2 + 2 \\times \\cH{3}^2 + 2 \\times \\cH{1}^2 = 24\\ \\text{W}", "\\text{After: } P = \\cH{2}^2 + 2 \\times \\cH{3}^2 = 22\\ \\text{W}"],
        ["Calculate", "\\text{loss} = \\dfrac{24 - 22}{24} = 0.083"],
        ["ans", T("24 W, then 22 W: a loss of 8.3%")],
      ], spectrum([[0, 2, 0], [100, 6, 0], [300, 2, 0]], { two: true, phase: false, unit: "V", ha: 310 }), { gap: 14 }),

      /* ---------------- 6. Chapter review ---------------- */
      divider(P6, { curves: [{ f: (t) => 1.1 * cos(PI * t / 4 - 0.6) , cls: "sd pl-dash" }, { f: (t) => -1.1 * cos(PI * t / 4 - 0.6), cls: "sd pl-dash" }, { f: (t) => 1.1 * cos(PI * t / 4 - 0.6) * cos(6 * PI * t), cls: "s2", n: 1600 }] }),

      { kind: "summary", part: P6, title: "Summary",
        blocks: [DEF([
          ["1", 0, "Signals", "Continuous or discrete, periodic or aperiodic, deterministic or random."],
          ["2", 4, "Time operations", "Write $x(a(t - t_0))$. Scale by $a$ first, and then shift by $t_0$."],
          ["3", 1, "Sinusoids", "$A\\cos(2\\pi f t + \\phi)$ with $A > 0$. A sum repeats every $1/f_0$."],
          ["4", 2, "Line spectra", "One-sided: one line $A$ at $f$. Two-sided: two lines $A/2$ at $\\pm f$."],
          ["5", 3, "Energy and power", "A signal that dies away has energy. A signal that goes on has power. $X_{\\text{rms}}$ is the root of $P$."],
        ], { gap: 12 })] },

      { kind: "formulas", part: P6, title: "Key formulas (1)",
        cols: [[
          KEY("x(at + b) = x\\big(\\cT{a}(t - \\cS{t_0})\\big), \\quad \\cS{t_0} = -\\dfrac{b}{a}"),
          KEY("\\cT{f} = \\dfrac{1}{T}, \\quad \\cS{\\phi} = -360^\\circ\\,\\dfrac{\\cS{t_0}}{T}, \\quad \\cT{T_0} = \\dfrac{1}{f_0}"),
          KEY(["\\sin\\theta = \\cos(\\theta \\cS{\\,-\\,90^\\circ})", "-\\cos\\theta = \\cos(\\theta \\cS{\\,+\\,180^\\circ})"]),
          KEY("\\cos\\theta = \\dfrac{e^{j\\theta} + e^{-j\\theta}}{2}"),
        ], [
          KEY("E = \\int_{-\\infty}^{\\infty} \\cH{x^2(t)}\\,dt"),
          KEY("P = \\dfrac{1}{\\cT{T_0}}\\int_0^{\\cT{T_0}} \\cH{x^2(t)}\\,dt, \\quad X_{\\text{rms}} = \\sqrt{P}"),
          KEY("P_{\\text{sinusoid}} = \\dfrac{\\cH{A}^2}{2}, \\quad X_{\\text{rms}} = \\dfrac{\\cH{A}}{\\sqrt{2}}"),
          KEY("P = \\cH{A_0}^2 + \\textstyle\\sum \\dfrac{\\cH{A}^2}{2}"),
        ]] },

      { kind: "formulas", part: P6, title: "Key formulas (2): mathematics",
        cols: [[
          KEY("\\sin^2\\theta = \\tfrac{1}{2} - \\tfrac{1}{2}\\cos 2\\theta"),
          KEY("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"),
          KEY("\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"),
          KEY("\\text{average of } \\sin^2\\theta \\text{ over half-cycles} = \\tfrac{1}{2}"),
        ], [
          KEY("\\int_0^\\infty e^{-at}\\,dt = \\dfrac{1}{a}"),
          KEY("\\int_0^\\infty e^{-at}\\cos(bt)\\,dt = \\dfrac{a}{a^2 + b^2}"),
          KEY("\\int_0^{T}\\cos(\\omega t + \\phi)\\,dt = 0 \\;\\; \\text{(full cycles)}"),
          KEY("\\int\\sin^2\\theta\\,d\\theta = \\dfrac{\\theta}{2} - \\dfrac{\\sin 2\\theta}{4}"),
        ]] },

      { kind: "terms", part: P6, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["period $T_0$", "the shortest time after which a signal repeats"],
          ["fundamental frequency $f_0$", "the highest common factor of the frequencies in a periodic signal"],
          ["harmonic", "a sinusoid at a whole multiple of $f_0$"],
          ["phase $\\phi$", "the angle of a sinusoid at $t = 0$"],
          ["line spectrum", "the amplitude and the phase of each frequency in a signal"],
          ["energy signal", "a signal with a finite energy and an average power of 0"],
          ["power signal", "a signal with a finite average power that is not 0"],
          ["RMS value", "the DC value that gives the same average power in a resistor"],
        ], { full: true, widths: [370, null] })] },

      { kind: "review", part: P6, title: "Review questions",
        blocks: [L([
          "A student draws $x(2t - 6)$ as a pulse that is 2 times shorter and 6 s late. What is wrong?",
          "A sine and a cosine have the same amplitude and frequency. Which spectrum is different?",
          "The peak of a sinusoidal voltage doubles. What happens to the RMS value and to the heat?",
          "Two sinusoids give 3 W each in the same resistor. When is the total power not 6 W?",
          "Why does a single lightning surge have an average power of 0, although it can destroy a transformer?",
        ], { ordered: true })],
        answer: [L([
          "The delay is 3 s, because $x(2t - 6) = x(2(t - 3))$.",
          "Only the phase spectrum: the phases are $-90^\\circ$ and $0^\\circ$.",
          "The RMS value $A/\\sqrt{2}$ is 2 times larger. The heat follows its square: $2^2 = 4$ times larger.",
          "At the same frequency the arrows add first. The total is 6 W only when they are $90^\\circ$ apart.",
          "Its energy is finite, and the average is taken over all time. The energy does the damage.",
        ], { ordered: true })] },

      { kind: "homework", part: P6, title: "Homework (1)",
        blocks: [L([
          "The pulse $x(t)$ jumps to 1 at $t = 0$ and falls in a straight line to 0 at $t = 2$ s. An editor plays it backwards at half speed, delays the result by 2 s, and makes it 2 times larger. Write the new signal $y(t)$ in terms of $x(t)$, and draw it.",
          "A current is the sum of two parts: $4\\sin(60\\pi t)$ A and $-3\\cos(100\\pi t + 20^\\circ)$ A. Write both parts in standard form. After what time does the total current repeat?",
        ], { ordered: true, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$y(t) = 2x(-(t - 2)/2)$: $a = -1/2$, $t_0 = 2$ s. The points move by $t_k/a + t_0$: $0 \\to 2$ and $2 \\to -2$. From 0 at −2 s up to 2 at 2 s, then a jump to 0.",
          "$4\\cos(60\\pi t - 90^\\circ)$ and $3\\cos(100\\pi t - 160^\\circ)$ A, because 20° − 180° = −160°. The frequencies are $60\\pi/2\\pi = 30$ Hz and 50 Hz. HCF(30, 50) = 10 Hz, so it repeats every 1/10 = 0.1 s.",
        ], { ordered: true })] },

      { kind: "homework", part: P6, title: "Homework (2)",
        blocks: [L([
          "The voltage across a 10 Ω load is $v(t) = 3 + 8\\sin(80\\pi t + 45^\\circ) - 2\\cos(200\\pi t)$ V. Draw its two-sided spectrum. What does a true RMS meter show, and how much power does the load use?",
          "After a lightning strike, the voltage on a 50 Ω cable end is $v(t) = 100e^{-20t}\\cos(300t)$ V for $t \\ge 0$. How much energy does the 50 Ω termination absorb?",
        ], { ordered: true, start: 3, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "DC 3 V, 8/2 = 4 V at ±40 Hz (45° − 90°: phase $\\mp45^\\circ$), 2/2 = 1 V at ±100 Hz (phase $\\pm180^\\circ$). $3^2 + 8^2/2 + 2^2/2 = 43$ V². The meter shows $\\sqrt{43} = 6.56$ V, and the power is 43/10 = 4.3 W.",
          "$v^2 = 100^2e^{-40t}(½ + ½\\cos 600t)$. The integrals are $1/a$ and $a/(a^2 + b^2)$ with $a = 40$, $b = 600$: $E = \\dfrac{100^2}{50}\\left(\\dfrac{1}{2 \\times 40} + \\dfrac{40}{2(40^2 + 600^2)}\\right) = 200 \\times 0.01256 = 2.51$ J.",
        ], { ordered: true, start: 3 })] },

      { kind: "homework", part: P6, title: "Homework (3)",
        blocks: [L([
          "A full-wave rectifier without a smoothing capacitor feeds a 5 Ω load. The load voltage is a rectified sine with a peak of 10 V. Find the total power, and the share of the power that comes from the DC part.",
          "A cable of 0.5 Ω feeds a computer room. The current has peaks of 20 A at 50 Hz, 8 A at 150 Hz and 4 A at 250 Hz. Find the RMS current and the cable loss. By what percentage does the loss fall when a filter removes the 150 Hz current?",
        ], { ordered: true, start: 5, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "The square is the same as for a full sine: $P = (10^2/2)/5 = 10$ W. The average of a half-sine is $V_{\\text{DC}} = 2A/\\pi = 20/\\pi = 6.37$ V, because $\\int_0^{\\pi}\\sin\\theta\\,d\\theta = 2$. It gives $6.37^2/5 = 8.1$ W: 81% of the power.",
          "$I_{\\text{rms}}^2 = (20^2 + 8^2 + 4^2)/2 = 240$ A², $I_{\\text{rms}} = 15.5$ A, loss $240 \\times 0.5 = 120$ W. Without 150 Hz: $(20^2 + 4^2)/2 = 208$ A², $208 \\times 0.5 = 104$ W. That is 16/120 = 13.3% less.",
        ], { ordered: true, start: 5 })] },
    ],
  });
})();
