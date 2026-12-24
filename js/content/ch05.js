/* Chapter 5 - Angle Modulation
   The look of Chapters 1 to 3: content 18 pt, text 60 : figure 40 on every slide with a figure.
   Colours: orange = height, blue = time and frequency, purple = phase, green = result.
   In the graphs: the message is black, an FM signal blue, a PM signal purple, an AM signal orange.
   Example: the problem band with a Find box, then numbered steps. Practice: a word problem only;
   the steps are the instructor's answer. A step that uses a ready-made formula shows it: rule(tex). */
(function () {
  const { T, L, M, TB, W, F, PB, FL, KEY, DEF, DRAW, PARTS } = App.B;
  const P1 = "Angle modulation", P2 = "The modulation index", P3 = "Bandwidth", P4 = "Transmitters and receivers",
    P5 = "FM in practice", P6 = "Choosing AM, FM or PM", P7 = "Chapter review";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, abs = Math.abs, J = App.dsp.besselJ;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  // show: [[k, n]] = the figure k (from 0) appears with the step n, because it shows a result
  const example = (part, title, given, find, rows, fig, { show = [], ...o } = {}) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b, k) => { const at = show.find((x) => x[0] === k); return at ? F(at[1], b) : b; }), { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });
  // a rule from mathematics or from an earlier slide, written in the step that uses it (never only a code)
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });
  // a slide that the students read at home: the kicker says so
  const selfStudy = (x) => Object.assign(x, { kicker: "Self-study · " + x.kind + " · " + x.part });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 2], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
  const col = (k, v) => "<span class='c" + k + "'>" + v + "</span>";
  const blue = (v) => col(1, String(v).replace("-", "−"));
  const N = 2400;   // points of a fast wave

  /* ---- signals: one message period is 1 ---- */
  const frac = (t) => ((t % 1) + 1) % 1;
  const tone = (t) => cos(TAU * t), tri = (t) => (frac(t) < 0.5 ? 4 * frac(t) - 1 : 3 - 4 * frac(t)), square = (t) => (frac(t) < 0.5 ? 1 : -1);
  // the integral of a message over [a, b] as a function of t (trapezoid rule)
  const integral = (m, a, b) => {
    const n = 8000, d = (b - a) / n, s = [0];
    for (let k = 1; k <= n; k++) s.push(s[k - 1] + d * (m(a + (k - 1) * d) + m(a + k * d)) / 2);
    return (t) => { const u = Math.max(0, Math.min(n - 1e-6, (t - a) / d)), k = Math.floor(u); return s[k] + (u - k) * (s[k + 1] - s[k]); };
  };
  const fm = (m, fc, df, a, b) => { const g = integral(m, a, b); return (t) => cos(TAU * (fc * t + df * g(t))); };   // f_i = fc + df m(t)
  const pm = (m, fc, kp) => (t) => cos(TAU * fc * t + kp * m(t));
  const noise = (t, k0) => { const r = (k) => { const v = sin(k * 12.9898 + 78.233) * 43758.5453; return 2 * (v - Math.floor(v)) - 1; }; const k = Math.floor(t * k0), u = t * k0 - k; return r(k) * (1 - u) + r(k + 1) * u; };
  const clip = (v, a) => Math.max(-a, Math.min(a, v));

  /* ---- the lines of tone FM: line n at fc + n fm with the height |J_n(beta)|. o.carson: shade Carson's band ---- */
  const lines = (beta, o) => {
    o = Object.assign({ h: 140, n: 8, t: 20, b: 38, cut: 0.012 }, o);
    const ns = Array.from({ length: 2 * o.n + 1 }, (_, k) => k - o.n), top = o.max || Math.max(...ns.map((n) => abs(J(n, beta)))), big = ns.filter((n) => abs(J(n, beta)) > 0.2 * top), small = ns.filter((n) => abs(J(n, beta)) > o.cut && !big.includes(n));
    return W("fnplot", Object.assign({ w: FW, h: o.h, x: [-o.n - 0.8, o.n + 0.8], y: [0, top], xaxis: "bottom", yticks: [], grid: false, yaxisLine: false, xlabel: "$f$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: o.t, b: o.b }, xticks: o.ticks || [[0, blue("$f_c$")]],
      curves: (o.carson ? [{ f: () => top * 1.08, x: [-beta - 1, beta + 1], n: 2, cls: "none", fill: "f1" }] : []).concat(small.map((n) => ({ f: (x) => (x > n ? abs(J(n, beta)) : 0), x: [n, n + 1e-6], n: 2, cls: "s2" }))),
      stems: [{ x: big, y: big.map((n) => abs(J(n, beta))), cls: "2", arrow: true }] }, o.more));
  };

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part)), W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 2], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "05", week: 5, title: "Angle Modulation", pt: 18,
    slides: [
      /* ---------------- 1. Angle modulation ---------------- */
      divider(P1, { y: [-1.3, 3.6], xaxis: "bottom", curves: [{ f: (t) => 2.6 + 0.7 * tone(t), cls: "s0" }, { f: fm(tone, 9, 5.5, 0, 2), cls: "s1", n: N }] }),

      concept(P1, "What angle modulation is", DEF([
        ["$m$", 0, "The message $m(t)$", "A voltage from a microphone or a sensor."],
        ["AM", 2, "Amplitude modulation (AM)", "The height of the carrier follows $m(t)$. The cycles stay equally long."],
        ["FM", 1, "Frequency modulation (FM)", "The height is constant. The cycles are short where $m(t)$ is large."],
        ["PM", 4, "Phase modulation (PM)", "The height is constant. The cycles are short where $m(t)$ rises."],
      ], { rowh: 104, gap: 10 }), [
        mini(104, { curves: [{ f: tone, cls: "s0" }] }),
        mini(104, { curves: [{ f: (t) => (0.6 + 0.4 * tone(t)) * cos(TAU * 9 * t), cls: "s2", n: N }, { f: (t) => 0.6 + 0.4 * tone(t), cls: "sd pl-dash pl-thin" }] }),
        mini(104, { curves: [{ f: fm(tone, 9, 5.5, 0, 2), cls: "s1", n: N }] }),
        mini(104, { curves: [{ f: pm(tone, 9, 5.5), cls: "s4", n: N }] }),
      ], { top: [T("Modulation puts a message on a carrier. The carrier is a cosine. It has a height, and it has an angle.")],
        bottom: [T("FM and PM both change the angle of the cosine. Together they are called <b>angle modulation</b>.")] }),

      (() => {
        const n = (t) => 0.3 * noise(t, 40), s = fm(tone, 6, 3.2, 0, 2), gap = 0.07;
        return concept(P1, "Why the message goes into the angle", DEF([
          ["1", 2, "Noise changes the height", "In AM the message is the height, so the noise is heard in the sound."],
          ["2", 1, "The FM receiver ignores the height", "It cuts the noisy height away. The message is still there, in the length of the cycles."],
          ["3", 1, "The transmitter saves energy", "The height never changes, so the power amplifier can work as a switch."],
          ["4", 0, "The price is bandwidth", "An FM radio station needs a much wider band than an AM station."],
        ], { rowh: 122, gap: 12 }), [
          mini(122, { curves: [{ f: (t) => (0.55 + 0.3 * tone(t) + 0.6 * n(t)) * cos(TAU * 12 * t), cls: "s2 pl-thin", n: N }, { f: (t) => 0.55 + 0.3 * tone(t) + 0.6 * n(t), cls: "s5", n: 1200 }] }),
          mini(122, { curves: [{ f: (t) => clip((1 + 1.1 * n(t)) * s(t), 0.62), cls: "s1", n: N }], hlines: [[0.62, "s3 pl-dash"], [-0.62, "s3 pl-dash"]], y: [-1.2, 1.2] }),
          mini(122, { curves: [{ f: (t) => (s(t) > 0 ? 0.9 : -0.9), cls: "s1", n: 4800 }] }),
          mini(122, { x: [0, 10], y: [0, 1.3], xaxis: "bottom", xlabel: "$f$", curves: [{ f: () => 1, x: [0.7, 1.1], n: 2, cls: "none", fill: "f2" }, { f: () => 1, x: [2.1, 9.3], n: 2, cls: "none", fill: "f1" }], labels: [[0.9, 0.98, "AM", "b", "c2"], [5.7, 0.5, "FM", "c", "c1"]] }),
        ]);
      })(),

      concept(P1, "Where angle modulation is used", DEF([
        ["1", 1, "FM radio, 88 to 108 MHz", "Music with little noise. Each station has a wide band."],
        ["2", 1, "Two-way radio", "Repair teams of an electricity company talk by FM, each team in its own narrow channel."],
        ["3", 1, "Signals on a high-voltage line", "One frequency means “no fault”. Another frequency means “open the circuit breaker”."],
        ["4", 4, "Digital data", "Wi-Fi and satellites change the phase of the carrier for each group of bits."],
      ], { rowh: 122, gap: 12 }), ["broadcast", "crew", "line", "dish"].map((kind) => (kind === "line" || kind === "dish" ? W("site", { kind, w: FW, h: 122 }) : W("fmUse", { kind, w: FW, h: 122 })))),

      (() => {
        const th = (t) => (t < 2 ? t : 2 + 3 * (t - 2));   // cycles; t in ms
        return concept(P1, "Frequency is the slope of the angle", [
          DEF([
            ["$\\theta$", 4, "The angle, in rad", "The carrier is $s(t) = A_c\\cos\\theta(t)$, with the amplitude $A_c$. Each cycle adds $2\\pi$ rad to the angle."],
            ["$f_c$", 1, "A fixed carrier frequency, in Hz", "$f_c$ cycles in each second add $2\\pi f_c$ rad in each second: $\\theta(t) = 2\\pi f_c t$, a straight line."],
            ["$f_i$", 1, "The instantaneous frequency, in Hz", "The frequency at one moment. It is the slope of the angle, divided by the $2\\pi$ rad of one cycle."],
          ], { gap: 12 }),
          KEY("\\cT{f_i(t)} = \\dfrac{1}{2\\pi}\\,\\dfrac{d\\cS{\\theta}}{dt}"),
        ], [
          plot({ h: 236, x: [0, 4], y: [0, 9], xaxis: "bottom", xticks: [], yticks: [[2, "$4\\pi$"], [8, "$16\\pi$"]], xlabel: "$t$ (ms)", ylabel: "$\\theta$ (rad)", curves: [{ f: th, cls: "s4" }], vlines: [[2, "sd pl-dash"]], pad: { l: 58, r: 88, t: 34, b: 12 } }),
          plot({ h: 176, x: [0, 4], y: [-1.2, 1.2], xticks: [0, 2, 4], yticks: [], xlabel: "$t$ (ms)", curves: [{ f: (t) => cos(TAU * th(t)), cls: "s1", n: N }], vlines: [[2, "sd pl-dash"]], pad: { l: 58, r: 88, t: 24, b: 42 } }),
          T("First 2 cycles in 2 ms: 1 kHz.<br>Then 6 cycles in 2 ms: 3 kHz."),
        ]);
      })(),

      (() => {
        const ph = [() => 1.2, (t) => 0.4 + 2.3 * t, (t) => 5 - 2.3 * t];
        return concept(P1, "A moving phase changes the frequency", DEF([
          ["0", 4, "The phase is constant", "Its slope is 0, so $f_i = f_c$. The carrier is only shifted in time."],
          ["+", 4, "The phase grows", "The slope is positive, so $f_i$ is higher than $f_c$."],
          ["−", 4, "The phase falls", "The slope is negative, so $f_i$ is lower than $f_c$."],
        ], { rowh: 110, gap: 10 }), ph.map((p, k) => App.B.G([
          mini(110, { w: 176, y: [0, 6.6], xaxis: "bottom", pad: { l: 8, r: 30, t: 22, b: 4 }, curves: [{ f: p, cls: "s4" }], labels: [[0.12, 7.5, "$\\phi$", "tl", "c4"]] }),
          mini(110, { w: 242, pad: { l: 6, r: 32, t: 14, b: 4 }, curves: [{ f: (t) => cos(TAU * 2.5 * t), cls: "sd pl-dash pl-thin", n: 1200 }, { f: (t) => cos(TAU * 2.5 * t + [1.2, TAU * t, -TAU * t][k]), cls: "s1", n: 1200 }] }),
        ], { gap: 16 })), { top: [T("The angle is $\\theta(t) = 2\\pi f_c t + \\phi(t)$. The message changes only the <b>phase</b> $\\phi(t)$, in rad. The slope of the first part gives $f_c$, and the slope of the phase is added:"), KEY("\\cT{f_i(t)} = \\cT{f_c} + \\dfrac{1}{2\\pi}\\,\\dfrac{d\\cS{\\phi}}{dt}")] });
      })(),

      example(P1, "Example: the frequency of the grid from a phase", "A <b>phasor measurement unit</b> compares the grid voltage with a 50 Hz cosine. The phase grows from <b class='c4'>20°</b> to <b class='c4'>65°</b> in <b class='c1'>2.5 s</b>.", "the grid frequency", [
        ["Variables", T("$f_c = 50$ Hz, the phase grows by $65° - 20° = 45°$")],
        ["Equation", "\\cT{f_i} = \\cT{f_c} + \\dfrac{1}{2\\pi}\\,\\dfrac{d\\cS{\\phi}}{dt}", rule("2\\pi\\text{ rad} = 360^\\circ")],
        ["Substitute", "\\cT{f_i} = 50 + \\dfrac{1}{360^\\circ} \\times \\dfrac{\\cS{45^\\circ}}{\\cT{2.5\\ \\text{s}}}"],
        ["Calculate", "\\cT{f_i} = 50 + \\dfrac{\\cS{18^\\circ}\\text{ per second}}{360^\\circ} = \\cT{50.05}\\ \\text{Hz}"],
        ["ans", T("50.05 Hz: a little above 50 Hz")],
      ], plot({ x: [0, 3], y: [0, 90], xaxis: "bottom", xticks: [0, 1, 2, 3], yticks: [[20, "20°"], [65, "65°"]], xlabel: "$t$ (s)", ylabel: "$\\phi$", curves: [{ f: (t) => 20 + 18 * t, cls: "s4" }], dots: [[0, 20, "f4 s4"], [2.5, 65, "f4 s4"]], vlines: [[2.5, "sd pl-dash"]] })),

      concept(P1, "Frequency modulation (FM)", [
        KEY("\\cT{f_i(t)} = \\cT{f_c} + k_f\\,\\cH{m(t)}"),
        DEF([
          ["$k_f$", 1, "Frequency sensitivity, in Hz/V", "1 V of message moves the frequency by $k_f$ Hz."],
          ["$\\Delta f$", 1, "Peak frequency deviation, in Hz", "$\\Delta f = k_fA_m$, with the peak $A_m$ of the message."],
          ["±", 1, "The range of the frequency", "From $f_c - \\Delta f$ to $f_c + \\Delta f$. It is highest at the peaks of $m(t)$."],
          ["$A_c$", 2, "The amplitude is constant", "RMS value: $A_c/\\surd 2$. So the power in a resistance $R$ is always $A_c^2/(2R)$, also without a message."],
        ], { gap: 12 }),
      ], [
        mini(120, { curves: [{ f: tone, cls: "s0" }], labels: [[0.06, 2.4, "$m(t)$", "tl"]], y: [-1.3, 2.2] }),
        plot({ h: 190, x: [0, 2], y: [-1.5, 1.8], xaxis: "bottom", xticks: [], yticks: [[-1, blue("$f_c - \\Delta f$")], [0, blue("$f_c$")], [1, blue("$f_c + \\Delta f$")]], xlabel: "$t$", ylabel: "$f_i(t)$", pad: { l: 116, r: 40, t: 34, b: 8 }, curves: [{ f: tone, cls: "s1" }] }),
        mini(130, { curves: [{ f: fm(tone, 9, 5.5, 0, 2), cls: "s1", n: N }], y: [-1.3, 2.2], labels: [[0.06, 2.5, "$s(t)$", "tl", "c1"]] }),
      ]),

      concept(P1, "Phase modulation (PM)", [
        KEY("\\cS{\\phi(t)} = k_p\\,\\cH{m(t)}, \\qquad \\cT{f_i(t)} = \\cT{f_c} + \\dfrac{k_p}{2\\pi}\\,\\dfrac{d\\cH{m}}{dt}"),
        DEF([
          ["$k_p$", 4, "Phase sensitivity, in rad/V", "1 V of message turns the phase by $k_p$ rad. One rad is $360°/(2\\pi) = 57.3°$."],
          ["$\\phi$", 4, "The phase follows the message", "The largest change of the phase is $k_pA_m$ rad."],
          ["$f_i$", 1, "The frequency follows the slope of $m(t)$", "It is highest where $m(t)$ rises fastest. At a peak of $m(t)$ the slope is 0, so $f_i = f_c$."],
        ], { gap: 12 }),
      ], [
        mini(120, { curves: [{ f: tone, cls: "s0" }], labels: [[0.06, 2.4, "$m(t)$", "tl"]], y: [-1.3, 2.2], vlines: [[0.75, "sd pl-dash"], [1.75, "sd pl-dash"]] }),
        plot({ h: 190, x: [0, 2], y: [-1.5, 1.8], xaxis: "bottom", xticks: [], yticks: [[0, blue("$f_c$")]], xlabel: "$t$", ylabel: "$f_i(t)$", pad: { l: 46, r: 40, t: 34, b: 8 }, curves: [{ f: (t) => -sin(TAU * t), cls: "s1" }], vlines: [[0.75, "sd pl-dash"], [1.75, "sd pl-dash"]] }),
        mini(130, { curves: [{ f: pm(tone, 9, 5.5), cls: "s4", n: N }], y: [-1.3, 2.2], labels: [[0.06, 2.5, "$s(t)$", "tl", "c4"]], vlines: [[0.75, "sd pl-dash"], [1.75, "sd pl-dash"]] }),
        T("Dashed line: $m(t)$ rises fastest."),
      ]),

      (() => {
        // one row: the message, its FM signal and its PM signal, one above the other
        const row = (m, kp, jumps) => W("fnplot", { w: 652, h: 146, x: [0, 2], y: [-5.4, 4.1], xticks: [], yticks: [], grid: false, xaxis: "bottom", yaxisLine: false, xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 58, r: 40, t: 2, b: 6 },
          curves: [{ f: (t) => 3 + 0.9 * m(t), cls: "s0", n: N }, { f: (t) => 0.25 + 1.2 * fm(m, 9, 5.5, 0, 2)(t), cls: "s1", n: N }, { f: (t) => -3.2 + 1.2 * pm(m, 9, kp)(t), cls: "s4", n: N }],
          dots: jumps ? [0.5, 1, 1.5].map((t) => [t, -3.2, "fb s4"]) : [],
          labels: [[-0.04, 3, "$m(t)$", "r"], [-0.04, 0.25, "FM", "r", "c1"], [-0.04, -3.2, "PM", "r", "c4"]] });
        return { kind: "concept", part: P1, title: "FM and PM of the same three messages", colw: [FW, 652], cols: [[DEF([
          ["1", 0, "A tone", "FM: fastest at the peaks.<br>PM: fastest where $m(t)$ rises."],
          ["2", 0, "A triangle", "FM: rises and falls with $m(t)$.<br>PM: one frequency while it rises, another while it falls."],
          ["3", 0, "A square wave", "FM: one frequency per level.<br>PM: a jump at each step."],
        ], { rowh: 146, gap: 12 })], [row(tone, 5.5), row(tri, 5.5 * TAU / 4), row(square, PI / 2, true)]],
          bottom: [T("The signal alone does not show whether it is FM or PM. The receiver must know the method.")] };
      })(),

      example(P1, "Example: the frequency range of an FM station", "An FM station has <b class='c1'>101.5 MHz</b> and $k_f =$ <b class='c1'>25 kHz/V</b>. The audio signal has a peak of <b class='c2'>3 V</b>.", "the frequency range", [
        ["Variables", T("$f_c = 101.5$ MHz, $k_f = 25$ kHz/V, $A_m = 3$ V")],
        ["Equation", "\\cT{\\Delta f} = k_f\\cH{A_m}, \\qquad \\text{range } \\cT{f_c \\pm \\Delta f}"],
        ["Substitute", "\\cT{\\Delta f} = 25\\ \\text{kHz/V} \\times \\cH{3\\ \\text{V}}"],
        ["Calculate", "\\cT{\\Delta f} = \\cT{75}\\ \\text{kHz} = 0.075\\ \\text{MHz}", "101.5 - 0.075 = \\cT{101.425}\\ \\text{MHz}", "101.5 + 0.075 = \\cT{101.575}\\ \\text{MHz}"],
        ["ans", T("From 101.425 to 101.575 MHz")],
      ], plot({ h: 300, x: [0, 2], y: [-1.5, 1.8], xaxis: "bottom", xticks: [], yticks: [[-1, blue("101.425")], [0, blue("101.5")], [1, blue("101.575")]], xlabel: "$t$", ylabel: "$f_i(t)$ (MHz)", pad: { l: 104, r: 40, t: 34, b: 12 }, curves: [{ f: (t) => 0.62 * sin(TAU * 1.1 * t) + 0.38 * sin(TAU * 3.3 * t + 0.35 * TAU), cls: "s1" }] }), { show: [[0, 4]] }),

      example(P1, "Example: PM of a triangle wave", "A PM transmitter has <b class='c1'>50 kHz</b> and $k_p =$ <b class='c4'>2 rad/V</b>. A sensor gives a triangle between <b class='c2'>−3 V</b> and <b class='c2'>+3 V</b> with the period <b class='c1'>2 ms</b>.", "the two frequencies", [
        ["Variables", T("$f_c = 50$ kHz, $k_p = 2$ rad/V")],
        ["Slope", T("The message rises by 6 V in half a period, 1 ms:"), "\\dfrac{d\\cH{m}}{dt} = \\dfrac{\\cH{6\\ \\text{V}}}{\\cT{0.001\\ \\text{s}}} = 6000\\ \\text{V/s}"],
        ["Equation", "\\cT{f_i} = \\cT{f_c} + \\dfrac{k_p}{2\\pi}\\,\\dfrac{d\\cH{m}}{dt}"],
        ["Calculate", "\\dfrac{2}{2\\pi} \\times 6000 = 1910\\ \\text{Hz} = \\cT{1.91}\\ \\text{kHz}"],
        ["ans", T("$50 + 1.91 = 51.91$ kHz while it rises, $50 - 1.91 = 48.09$ kHz while it falls")],
      ], [
        plot({ h: 200, x: [0, 4], y: [-3.6, 5.6], xticks: [0, 1, 2, 3, 4], yticks: [[-3, "−3"], [3, "3"]], xlabel: "$t$ (ms)", ylabel: "$m(t)$ (V)", curves: [{ f: (t) => 3 * tri(t / 2), cls: "s0", n: 1600 }] }),
        plot({ h: 200, x: [0, 4], y: [-1.8, 2.2], xaxis: "bottom", xticks: [0, 1, 2, 3, 4], yticks: [[-1, blue("48.09")], [1, blue("51.91")]], xlabel: "$t$ (ms)", ylabel: "$f_i$ (kHz)", pad: { l: 78, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => square(t / 2), cls: "s1", n: N }] }),
      ], { gap: 12, show: [[1, 5]] }),

      (() => {
        const ax = (o) => plot(Object.assign({ x: [0, 20], y: [-180, 270], xticks: [], yticks: [[-180, "−180°"], [0, "0"], [180, "180°"]], xlabel: "$t$ (s)", ylabel: "phase difference", pad: { l: 78, r: 74, t: 24, b: 42 } }, o));
        const band = { f: () => 10, base: -10, x: [0, 20], n: 2, cls: "none", fill: "f3" };
        return practice(P1, "Practice: connect an island to the main grid", "The generator of an island runs at 50.1 Hz, and the main grid runs at 50.0 Hz. The circuit breaker between them may close only while the phase difference is between −10° and +10°. By how many degrees does the phase difference change in one second? For how many seconds may the breaker close, and after how many seconds does the next chance come?", [
          ["Variables", T("Grid: $f_c = 50.0$ Hz. Island: $f_i = 50.1$ Hz.")],
          ["Equation", "\\cT{f_i - f_c} = \\dfrac{1}{2\\pi}\\,\\dfrac{d\\cS{\\phi}}{dt}, \\quad 2\\pi\\text{ rad} = 360^\\circ"],
          ["Slope", "\\dfrac{d\\cS{\\phi}}{dt} = 360^\\circ \\times \\cT{0.1\\ \\text{Hz}} = \\cS{36^\\circ}\\text{ in 1 s}"],
          ["Times", "\\dfrac{\\cS{10^\\circ + 10^\\circ}}{36^\\circ} = \\cT{0.56}\\ \\text{s}, \\qquad \\dfrac{\\cS{360^\\circ}}{36^\\circ} = \\cT{10}\\ \\text{s}"],
          ["ans", T("36° in 1 s. The breaker may close for 0.56 s, once in every 10 s.")],
        ], DRAW(ax({ curves: [band] }), ax({ xticks: [0, 5, 10, 15, 20], curves: [band, { f: (t) => 360 * frac((t - 3 + 5) / 10) - 180, cls: "s4", n: N }], spans: [[3, 13, -90, 1, ""]], labels: [[5.4, -95, "10 s", "t", "c1"]] }), { step: 4 }), { gap: 16 });
      })(),

      practice(P1, "Practice: a frequency sweep for a transformer", "A technician tests the windings of a transformer with a voltage whose frequency grows with time. The generator gives $v(t) = 10\\cos(40\\pi t + 200\\pi t^2)$ V, with $t$ in seconds. Which frequency does the voltage have at the start, and which one after 3 s? When does it reach 2 kHz?", [
        ["Variables", T("$\\theta = 40\\pi t + 200\\pi t^2$. Slope of $t^2$: $2t$")],
        ["Equation", "\\cT{f_i(t)} = \\dfrac{1}{2\\pi}\\,\\dfrac{d\\cS{\\theta}}{dt}"],
        ["Substitute", "\\cT{f_i(t)} = \\dfrac{40\\pi + 400\\pi t}{2\\pi} = 20 + 200t"],
        ["Calculate", "t = 0{:}\\; \\cT{20}\\ \\text{Hz}, \\quad t = 3{:}\\; 20 + 600 = \\cT{620}\\ \\text{Hz}"],
        ["2 kHz", "2000 = 20 + 200t \\;\\Rightarrow\\; t = \\dfrac{1980}{200} = \\cT{9.9}\\ \\text{s}"],
        ["ans", T("20 Hz, 620 Hz, and 2 kHz after 9.9 s")],
      ], mini(240, { x: [0, 1], y: [-1.4, 1.4], curves: [{ f: (t) => cos(TAU * (2 * t + 7 * t * t)), cls: "s1", n: N }], ylabel: "$v(t)$", pad: { l: 14, r: 44, t: 30, b: 8 } }), { gap: 14 }),

      practice(P1, "Practice: a trip signal on a high-voltage line", "A protection relay sends its state to the next substation as a tone on the high-voltage line. The input of an oscillator is +3 V without a fault, and −3 V when the circuit breaker must open. At 0 V the oscillator gives 120 kHz, and the two tones must be 300 Hz apart. Find $k_f$ and the two tones. The receiver decides at 120 kHz. Can a disturbance of 1 V cause a wrong decision?", [
        ["Variables", T("$A_m = 3$ V, $f_c = 120$ kHz, $\\Delta f = 300/2 = 150$ Hz")],
        ["Equation", "k_f = \\dfrac{\\cT{\\Delta f}}{\\cH{A_m}} = \\dfrac{\\cT{150\\ \\text{Hz}}}{\\cH{3\\ \\text{V}}} = 50\\ \\text{Hz/V}"],
        ["Tones", "120 \\pm 0.15\\ \\text{kHz} = \\cT{120.15}\\ \\text{and}\\ \\cT{119.85}\\ \\text{kHz}"],
        ["Disturbed", T("1 V moves a tone by 50 Hz. At worst: 120.10 and 119.90 kHz.")],
        ["ans", T("No: no tone reaches 120 kHz.")],
      ], W("site", { kind: "line", w: FW, h: 150 }), { gap: 8 }),

      /* ---------------- 2. The modulation index ---------------- */
      divider(P2, { y: [-1.5, 1.5], curves: [{ f: (t) => 1.3 * sin(TAU * t), cls: "s4" }, { f: (t) => 0.65 * sin(2 * TAU * t), cls: "s4 pl-dash" }] }),

      concept(P2, "FM with one tone", [
        FL([
          ["Frequency", T("The message is the tone $A_m\\cos(2\\pi f_mt)$, with the frequency $f_m$. Then"), "\\cT{f_i(t)} = \\cT{f_c} + \\cT{\\Delta f}\\cos(2\\pi\\cT{f_m}t)"],
          ["Angle", T("The slope of the angle is $2\\pi f_i$, so integrate:"), rule("\\textstyle\\int\\cos(bt)\\,dt = \\sin(bt)/b"), "\\cS{\\theta(t)} = 2\\pi\\cT{f_c}t + 2\\pi\\cT{\\Delta f}\\,\\dfrac{\\sin(2\\pi\\cT{f_m}t)}{2\\pi\\cT{f_m}}"],
        ], { labelw: 124, frag: false, gap: 9 }),
        KEY("s(t) = \\cH{A_c}\\cos\\big[2\\pi\\cT{f_c}t + \\cS{\\beta}\\sin(2\\pi\\cT{f_m}t)\\big], \\quad \\cS{\\beta} = \\dfrac{\\cT{\\Delta f}}{\\cT{f_m}}"),
        T("$\\beta$ is the <b>modulation index</b>, in rad: the largest change of the phase."),
      ], [
        plot({ h: 236, x: [0, 2], y: [-1.5, 1.9], xaxis: "bottom", xticks: [], yticks: [[-1, blue("$f_c - \\Delta f$")], [0, blue("$f_c$")], [1, blue("$f_c + \\Delta f$")]], xlabel: "$t$", ylabel: "$f_i(t)$", pad: { l: 116, r: 40, t: 34, b: 12 }, curves: [{ f: (t) => Math.max(0, tone(t)), cls: "none", fill: "f1" }, { f: tone, cls: "s1" }] }),
        plot({ h: 216, x: [0, 2], y: [-1.5, 1.9], xticks: [], yticks: [[-1, col(4, "$-\\beta$")], [0, "0"], [1, col(4, "$\\beta$")]], xlabel: "$t$", ylabel: "$\\phi(t)$", pad: { l: 116, r: 40, t: 34, b: 8 }, curves: [{ f: (t) => sin(TAU * t), cls: "s4" }] }),
        T("Shaded: $f_i > f_c$. The phase grows.", { style: { paddingBottom: "4px" } }),
      ]),

      { kind: "visual", part: P2, title: "The modulation index in time",
        blocks: [
          T("The carrier frequency is 16 kHz. While $f_i$ is above it, the phase grows, up to $\\beta$ rad."),
          W("fmTone", { df: 4, fm: 1 }),
          T("On the website, the sliders show that a larger $\\Delta f$ or a slower tone gives a larger $\\beta$."),
        ] },

      concept(P2, "PM with one tone", [
        FL([
          ["Phase", T("The phase follows the tone. Its largest change is $\\beta$:"), "\\cS{\\phi(t)} = k_p\\cH{A_m}\\cos(2\\pi\\cT{f_m}t) = \\cS{\\beta}\\cos(2\\pi\\cT{f_m}t)"],
          ["Slope", rule("\\text{the slope of } \\cos(bt) \\text{ is } -b\\sin(bt)"), T("So the largest slope of $\\phi(t)$ is $\\beta \\times 2\\pi f_m$.")],
          ["Frequency", T("Divide the slope by $2\\pi$. The frequency moves by"), "\\cT{\\Delta f} = \\cS{\\beta}\\cT{f_m}"],
        ], { labelw: 124, frag: false, gap: 12 }),
        KEY("s(t) = \\cH{A_c}\\cos\\big[2\\pi\\cT{f_c}t + \\cS{\\beta}\\cos(2\\pi\\cT{f_m}t)\\big], \\quad \\cS{\\beta} = k_p\\cH{A_m}"),
        T("$\\Delta f = \\beta f_m$ is true for FM and for PM."),
      ], [
        plot({ h: 216, x: [0, 2], y: [-1.5, 1.9], xticks: [], yticks: [[-1, col(4, "$-\\beta$")], [0, "0"], [1, col(4, "$\\beta$")]], xlabel: "$t$", ylabel: "$\\phi(t)$", pad: { l: 116, r: 40, t: 34, b: 8 }, curves: [{ f: tone, cls: "s4" }], vlines: [[0.75, "sd pl-dash"], [1.75, "sd pl-dash"]] }),
        plot({ h: 236, x: [0, 2], y: [-1.5, 1.9], xaxis: "bottom", xticks: [], yticks: [[-1, blue("$f_c - \\Delta f$")], [0, blue("$f_c$")], [1, blue("$f_c + \\Delta f$")]], xlabel: "$t$", ylabel: "$f_i(t)$", pad: { l: 116, r: 40, t: 34, b: 12 }, curves: [{ f: (t) => -sin(TAU * t), cls: "s1" }], vlines: [[0.75, "sd pl-dash"], [1.75, "sd pl-dash"]] }),
        T("Dashed line: $\\phi(t)$ rises fastest."),
      ]),

      concept(P2, "A louder tone and a higher tone", [
        TB(["", "FM", "PM"], [
          ["$\\Delta f$", "$k_fA_m$", "$\\beta f_m = k_pA_mf_m$"],
          ["$\\beta$", "$\\Delta f/f_m = k_fA_m/f_m$", "$k_pA_m$"],
          ["$A_m$ × 2 (louder)", "both × 2", "both × 2"],
          ["$f_m$ × 2 (higher)", "$\\Delta f$ stays, $\\beta$ ÷ 2", "$\\Delta f$ × 2, $\\beta$ stays"],
        ], { full: true, widths: [190, 236, null] }),
        T("A louder tone acts in the same way on FM and on PM."),
        T("A higher tone shows the difference. In FM, the amplitude of the message alone sets $\\Delta f$. In PM, the same amplitude moves the phase faster, so $\\Delta f$ grows with $f_m$."),
      ], [
        plot({ h: 216, x: [0, 4], y: [0, 4.6], xaxis: "bottom", xticks: [], yticks: [], xlabel: "$f_m$", ylabel: "$\\Delta f$", pad: { l: 24, r: 60, t: 34, b: 8 }, curves: [{ f: () => 2, n: 2, cls: "s1" }, { f: (x) => x, cls: "s4" }], labels: [[4, 1.9, "FM", "tr", "c1"], [3.2, 3.5, "PM", "br", "c4"]] }),
        plot({ h: 216, x: [0, 4], y: [0, 4.6], xaxis: "bottom", xticks: [], yticks: [], xlabel: "$f_m$", ylabel: "$\\beta$", pad: { l: 24, r: 60, t: 34, b: 8 }, curves: [{ f: (x) => 4 / x, x: [0.95, 4], cls: "s1" }, { f: () => 2, n: 2, cls: "s4" }], labels: [[4, 0.9, "FM", "tr", "c1"], [4, 2.1, "PM", "br", "c4"]] }),
      ]),

      concept(P2, "Read an FM or a PM equation", DEF([
        ["5", 2, "$A_c = 5$ V: the amplitude", "The number before the cosine."],
        ["$f_c$", 1, "$f_c = 10^8$ Hz = 100 MHz: the carrier frequency", "The number before the first $t$, divided by $2\\pi$."],
        ["4", 4, "$\\beta = 4$ rad: the modulation index", "The number before the sine."],
        ["$f_m$", 1, "$f_m = 2500$ Hz: the frequency of the tone", "The number before the second $t$, divided by $2\\pi$."],
        ["sin", 0, "FM or PM", "When the message is $A_m\\cos(2\\pi f_mt)$, this sine means FM. A cosine here means PM."],
      ], { gap: 4 }), [
        plot({ h: 250, x: [0, 0.9], y: [-5, 7], xticks: [[0, "0"], [0.4, "0.4"], [0.8, "0.8"]], yticks: [[-4, "−4"], [4, "4"]], xlabel: "$t$ (ms)", ylabel: "$\\phi(t)$ (rad)", curves: [{ f: (t) => 4 * sin(TAU * 2.5 * t), cls: "s4" }] }),
        T("One cycle takes $1/f_m$ = 0.4 ms."),
        T("Some equations use $\\omega = 2\\pi f$, for example $\\cos(6 \\times 10^8 t)$. Divide by $2\\pi$ too: $f$ = 95.5 MHz."),
      ], { top: [KEY("s(t) = \\cH{5}\\cos\\big(2\\pi \\cdot \\cT{10^8}\\,t + \\cS{4}\\sin(2\\pi \\cdot \\cT{2500}\\,t)\\big)\\ \\text{V}")] }),

      example(P2, "Example: write the signal of a two-way radio", "Carrier <b class='c2'>12 V</b> at <b class='c1'>450 MHz</b>. Test tone <b class='c2'>0.5 V</b> at <b class='c1'>1 kHz</b>. FM, $\\Delta f =$ <b class='c1'>2.5 kHz</b>.", "$\\beta$, $k_f$ and $s(t)$", [
        ["Variables", T("$A_c = 12$ V, $f_c = 450$ MHz, $A_m = 0.5$ V, $f_m = 1$ kHz, $\\Delta f = 2.5$ kHz")],
        ["Equation", "\\cS{\\beta} = \\dfrac{\\cT{\\Delta f}}{\\cT{f_m}}, \\qquad \\cT{\\Delta f} = k_f\\cH{A_m} \\;\\Rightarrow\\; k_f = \\dfrac{\\cT{\\Delta f}}{\\cH{A_m}}"],
        ["Calculate", "\\cS{\\beta} = \\dfrac{2.5}{1} = \\cS{2.5}, \\qquad k_f = \\dfrac{2.5}{0.5} = 5\\ \\text{kHz/V}"],
        ["Write", rule("s(t) = A_c\\cos[2\\pi f_ct + \\beta\\sin(2\\pi f_mt)]"), "s(t) = \\cH{12}\\cos\\big[2\\pi \\cdot \\cT{450 \\times 10^6}\\,t", "\\qquad\\qquad + \\;\\cS{2.5}\\sin(2\\pi \\cdot \\cT{1000}\\,t)\\big]\\ \\text{V}"],
        ["ans", T("$\\beta = 2.5$ and $k_f = 5$ kHz/V")],
      ], [
        plot({ h: 260, x: [0, 2], y: [-3.4, 4.6], xticks: [0, 1, 2], yticks: [[-2.5, "−2.5"], [2.5, "2.5"]], xlabel: "$t$ (ms)", ylabel: "$\\phi(t)$ (rad)", pad: { l: 64, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 2.5 * sin(TAU * t), cls: "s4" }] }),
      ], { gap: 14, show: [[0, 3]] }),

      example(P2, "Example: read a PM equation", "$s(t) = 10\\cos\\big(60\\,000\\pi t + 2.4\\cos(5000\\pi t)\\big)$ V is a PM signal. The message has the amplitude <b class='c2'>3 V</b>.", "$f_c$, $f_m$, $k_p$ and $\\Delta f$", [
        ["Variables", rule("s(t) = A_c\\cos[2\\pi f_ct + \\beta\\cos(2\\pi f_mt)]"), T("Compare: $A_c = 10$ V, $\\beta = 2.4$ rad")],
        ["Carrier", "\\cT{f_c} = \\dfrac{60\\,000\\pi}{2\\pi} = 30\\,000\\ \\text{Hz} = \\cT{30}\\ \\text{kHz}"],
        ["Tone", "\\cT{f_m} = \\dfrac{5000\\pi}{2\\pi} = 2500\\ \\text{Hz} = \\cT{2.5}\\ \\text{kHz}"],
        ["Sensitivity", "\\cS{\\beta} = k_p\\cH{A_m} \\;\\Rightarrow\\; k_p = \\dfrac{2.4}{3} = 0.8\\ \\text{rad/V}"],
        ["Deviation", "\\cT{\\Delta f} = \\cS{\\beta}\\cT{f_m} = 2.4 \\times 2.5 = \\cT{6}\\ \\text{kHz}"],
        ["ans", T("$k_p = 0.8$ rad/V and $\\Delta f = 6$ kHz")],
      ], [
        plot({ h: 260, x: [0, 0.9], y: [-3.2, 4.4], xticks: [[0, "0"], [0.4, "0.4"], [0.8, "0.8"]], yticks: [[-2.4, "−2.4"], [2.4, "2.4"]], xlabel: "$t$ (ms)", ylabel: "$\\phi(t)$ (rad)", pad: { l: 64, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 2.4 * cos(TAU * 2.5 * t), cls: "s4" }] }),
        T("One cycle takes 1/(2.5 kHz) = 0.4 ms."),
      ], { gap: 10, show: [[0, 3], [1, 3]] }),

      example(P2, "Example: an FM equation with ω", "$s(t) = 8\\cos\\big(6.2 \\times 10^8\\,t + 6\\sin(2 \\times 10^4\\,t)\\big)$ V is an FM signal, made with $k_f =$ <b class='c1'>10 kHz/V</b>.", "$f_c$, $\\Delta f$ and $A_m$", [
        ["Variables", T("$\\omega_c = 6.2 \\times 10^8$ rad/s, $\\omega_m = 2 \\times 10^4$ rad/s, $\\beta = 6$")],
        ["Equation", "\\cT{f} = \\dfrac{\\omega}{2\\pi}, \\qquad \\cT{\\Delta f} = \\cS{\\beta}\\cT{f_m}, \\qquad \\cH{A_m} = \\dfrac{\\cT{\\Delta f}}{k_f}"],
        ["Calculate", "\\cT{f_c} = \\dfrac{6.2 \\times 10^8}{2\\pi} = \\cT{98.7}\\ \\text{MHz}", "\\cT{f_m} = \\dfrac{2 \\times 10^4}{2\\pi} = 3183\\ \\text{Hz} = \\cT{3.18}\\ \\text{kHz}"],
        ["Message", "\\cT{\\Delta f} = 6 \\times 3.18 = \\cT{19.1}\\ \\text{kHz}", "\\cH{A_m} = 19.1/10 = \\cH{1.91}\\ \\text{V}"],
        ["ans", T("98.7 MHz, 19.1 kHz and 1.91 V")],
      ], plot({ h: 280, x: [0, 0.7], y: [-1.5, 1.9], xaxis: "bottom", xticks: [[0, "0"], [0.314, "0.314"], [0.628, "0.628"]], yticks: [[-1, blue("$f_c - 19.1$")], [0, blue("$f_c$")], [1, blue("$f_c + 19.1$")]], xlabel: "$t$ (ms)", ylabel: "$f_i(t)$ (kHz)", pad: { l: 128, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => cos(20 * t), cls: "s1" }] }), { gap: 8, show: [[0, 4]] }),

      (() => {
        const ax = (o) => plot(Object.assign({ h: 330, x: [0, 5], y: [0, 16], xaxis: "bottom", xticks: [0, 2, 4], yticks: [0, 6, 12], xlabel: "$f_m$ (kHz)", ylabel: "$\\Delta f$ (kHz)", pad: { l: 58, r: 112, t: 34, b: 42 } }, o)), dots = [[2, 6, "f0 s0"], [4, 12, "f0 s0"]];
        return practice(P2, "Practice: an unknown modulator", "A technician finds a modulator without a label. A test tone of 1 V at 2 kHz gives a peak frequency deviation of 6 kHz. A tone of 1 V at 4 kHz gives 12 kHz. Is it an FM or a PM modulator? Find its sensitivity. Which $\\beta$ and which $\\Delta f$ does a tone of 2 V at 500 Hz give?", [
          ["Compare", T("The voltage is the same, but $\\Delta f$ grows with $f_m$: this is PM.")],
          ["Index", "\\cS{\\beta} = \\dfrac{\\cT{\\Delta f}}{\\cT{f_m}} = \\dfrac{6}{2} = \\dfrac{12}{4} = \\cS{3}\\ \\text{rad}"],
          ["Sensitivity", "k_p = \\dfrac{\\cS{\\beta}}{\\cH{A_m}} = \\dfrac{3}{1} = 3\\ \\text{rad/V}"],
          ["New tone", "\\cS{\\beta} = k_p\\cH{A_m} = 3 \\times 2 = \\cS{6}\\ \\text{rad}", "\\cT{\\Delta f} = \\cS{\\beta}\\cT{f_m} = 6 \\times 0.5 = \\cT{3}\\ \\text{kHz}"],
          ["ans", T("PM, 3 rad/V. Then 6 rad, 3 kHz.")],
        ], DRAW(ax({ dots }), ax({ dots, curves: [{ f: (x) => 3 * x, cls: "s4" }, { f: () => 6, n: 2, cls: "s1 pl-dash" }], labels: [[4.4, 13.6, "PM", "br", "c4"], [5, 5.7, "FM", "tr", "c1"]] }), { step: 1 }), { labelw: 136, gap: 12 });
      })(),

      (() => {
        const ax = (o) => plot(Object.assign({ h: 330, x: [0, 3.6], y: [-3.6, 4.8], xticks: [0, 1, 2, 3], yticks: [], xlabel: "$t$ (ms)", ylabel: "$\\phi(t)$ (rad)" }, o));
        return practice(P2, "Practice: a vibration sensor on a wind turbine", "A vibration sensor on a wind turbine sends its voltage by PM. The receiver gets $s(t) = 4\\cos\\big(80\\,000\\pi t + 3\\cos(1200\\pi t)\\big)$ V. At this time the sensor voltage has the amplitude 2 V. Find $k_p$. Later the turbine turns two times faster, and the sensor voltage is half as large. Write the new signal. How does $\\Delta f$ change?", [
          ["Read", T("$A_c = 4$ V, $f_c = 40$ kHz, $\\beta = 3$ rad, $f_m = 1200\\pi/(2\\pi) = 600$ Hz")],
          ["Sensitivity", "k_p = \\dfrac{\\cS{\\beta}}{\\cH{A_m}} = \\dfrac{3}{2} = 1.5\\ \\text{rad/V}"],
          ["New signal", T("1 V, 1200 Hz, $\\beta = 1.5 \\times 1 = 1.5$ rad"), "s(t) = 4\\cos\\big(80\\,000\\pi t + \\cS{1.5}\\cos(\\cT{2400}\\pi t)\\big)"],
          ["Deviation", "\\cT{\\Delta f} = \\cS{\\beta}\\cT{f_m} = 3 \\times 600 = 1.5 \\times 1200"],
          ["ans", T("1.5 rad/V. $\\Delta f$ stays 1800 Hz.")],
        ], DRAW(ax({}), ax({ yticks: [[-3, "−3"], [-1.5, "−1.5"], [1.5, "1.5"], [3, "3"]], pad: { l: 64, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 3 * cos(TAU * 0.6 * t), cls: "s4" }, { f: (t) => 1.5 * cos(TAU * 1.2 * t), cls: "s4 pl-dash" }] }), { step: 3 }), { labelw: 136, gap: 9 });
      })(),

      practice(P2, "Practice: the signal of a 5 W radio", "A handheld radio at 160 MHz sends 5 W into an antenna of 50 Ω. Its microphone gives a tone of 0.5 V at 1 kHz. An amplifier raises this voltage by 6 dB before it reaches an FM modulator with $k_f = 4$ kHz/V. Write the equation of the signal at the antenna.", [
        ["Amplitude", "P = \\dfrac{\\cH{A_c}^2}{2R} \\;\\Rightarrow\\; \\cH{A_c} = \\sqrt{2PR}", "\\cH{A_c} = \\sqrt{2 \\times 5 \\times 50} = \\cH{22.4}\\ \\text{V}"],
        ["Message", "\\cH{A_m} = 0.5 \\times 10^{\\,6/20} = 0.5 \\times 2 = \\cH{1}\\ \\text{V}"],
        ["Index", "\\cS{\\beta} = \\dfrac{\\cT{\\Delta f}}{\\cT{f_m}} = \\dfrac{k_f\\cH{A_m}}{\\cT{f_m}} = \\dfrac{4 \\times 1}{1} = \\cS{4}"],
        ["Write", "s(t) = \\cH{22.4}\\cos\\big[2\\pi \\cdot \\cT{160 \\times 10^6}\\,t", "\\qquad\\qquad\\; + \\;\\cS{4}\\sin(2\\pi \\cdot \\cT{1000}\\,t)\\big]\\ \\text{V}"],
        ["ans", T("22.4 V at 160 MHz with $\\beta = 4$")],
      ], W("chain", { w: FW, h: 120, blocks: [["Amplifier", "", ""], ["FM", "", ""]] }), { gap: 9 }),

      /* ---------------- 3. Bandwidth ---------------- */
      divider(P3, { x: [-8.6, 8.6], y: [0, 0.46], xaxis: "bottom", yaxisLine: false, curves: [{ f: () => 0.43, x: [-6, 6], n: 2, cls: "none", fill: "f1" }], stems: [{ x: [-6, -5, -4, -3, -1, 0, 1, 3, 4, 5, 6], y: [6, 5, 4, 3, 1, 0, 1, 3, 4, 5, 6].map((n) => abs(J(n, 5))), cls: "2", arrow: true }] }),

      concept(P3, "FM has many lines in its spectrum", DEF([
        ["0.25", 4, "$\\beta = 0.25$: narrowband FM", "The carrier and one pair of lines, as in AM."],
        ["2", 4, "$\\beta = 2$", "Three pairs of lines. The carrier line is smaller, because the power moves to the sides."],
        ["5", 4, "$\\beta = 5$: wideband FM", "Six pairs of lines. The band is much wider."],
      ], { rowh: 122, gap: 14 }), [
        lines(0.25, { h: 122, b: 36, more: { labels: [[1, 0.12, blue("$f_m$ apart"), "bl"]] } }), lines(2, { h: 122, b: 36 }), lines(5, { h: 122, b: 36 }),
      ], { top: [T("FM with one tone repeats its pattern every $1/f_m$. A signal that repeats is a sum of sines (Fourier series), so its spectrum has lines. They stand $f_m$ apart, on both sides of $f_c$.")],
        bottom: [T("The lines farther than $(\\beta + 1)f_m$ from the carrier are very small.")] }),

      concept(P3, "Carson's rule for the bandwidth", [
        FL([
          ["Large $\\beta$", T("The tone is slow. The frequency moves slowly between $f_c - \\Delta f$ and $f_c + \\Delta f$, so the band is $2\\Delta f$.")],
          ["Small $\\beta$", T("There is one pair of lines, at $f_c \\pm f_m$, as in AM. The band is $2f_m$.")],
          ["Any $\\beta$", T("The sum fits both cases, because the other part is then small (John Carson, 1922). With $\\Delta f = \\beta f_m$:")],
        ], { labelw: 112, frag: false, gap: 7 }),
        KEY("\\cT{B_T} = 2(\\cT{\\Delta f} + \\cT{f_m}) = 2(\\cS{\\beta} + 1)\\cT{f_m}"),
        T("$B_T$, the <b>transmission bandwidth</b>, holds about 98% of the power (from the calculated lines)."),
        T("For speech or music, use the highest frequency as $f_m$.", { style: { paddingBottom: "4px" } }),
      ], [
        lines(10, { h: 156, n: 14, t: 52, more: { spans: [[-10, 10, 0.34, 1, "$2\\Delta f$"]] } }),
        lines(0.2, { h: 156, n: 14, t: 52, more: { spans: [[-1, 1, 0.5, 1, ""]], labels: [[1.6, 0.5, "$2f_m$", "l", "c1"]] } }),
        lines(4, { h: 156, n: 14, t: 52, carson: true, more: { spans: [[-5, 5, 0.52, 1, "$2(\\Delta f + f_m)$"]] } }),
      ]),

      { kind: "visual", part: P3, title: "The spectrum and Carson's band",
        blocks: [
          T("Carson's band is $2(\\beta + 1)f_m$ wide. Nearly all the power of the FM signal is inside it."),
          W("besselSpec", { beta: 4 }),
          T("On the website, the slider changes $\\beta$. The lines move outwards, and the band grows with them."),
        ] },

      concept(P3, "Narrowband FM looks like AM", [
        FL([
          ["Small phase", T("Below about $\\beta = 0.3$, the phase $\\phi$ is small. Then $\\cos\\phi \\approx 1$ and $\\sin\\phi \\approx \\phi$."), rule("\\cos(a + b) = \\cos a\\cos b - \\sin a\\sin b"), "s(t) \\approx \\cH{A_c}\\cos(2\\pi\\cT{f_c}t) - \\cH{A_c}\\cS{\\phi(t)}\\sin(2\\pi\\cT{f_c}t)"],
          ["Two lines", T("With $\\phi(t) = \\beta\\sin(2\\pi f_mt)$, the product of the two sines gives two lines at $f_c \\pm f_m$, each with half of $\\beta A_c$.")],
        ], { labelw: 132, frag: false, gap: 12 }),
        KEY("\\text{narrowband FM: } \\cT{B_T} \\approx 2\\cT{f_m}, \\text{ the same as AM}"),
        T("Drawn as phasors, the side lines have another direction. In AM they change the length of the sum. In FM they turn it, and its length stays almost constant."),
      ], [
        T("AM"), W("sidePhasor", { mode: "am", w: FW, h: 186 }),
        T("Narrowband FM"), W("sidePhasor", { mode: "fm", w: FW, h: 186 }),
      ]),

      { kind: "concept", part: P3, title: "Narrowband FM or wideband FM",
        blocks: [
          TB(["", "Narrowband FM", "Wideband FM"], [
            ["Example", "Two-way radio: $\\Delta f = 2.5$ kHz, speech up to 3 kHz", "FM radio: $\\Delta f = 75$ kHz, music up to 15 kHz"],
            ["$\\beta = \\Delta f/f_m$", "2.5/3 = 0.83", "75/15 = 5"],
            ["$B_T = 2(\\Delta f + f_m)$", "2(2.5 + 3) = 11 kHz", "2(75 + 15) = 180 kHz"],
            ["Channels in 1 MHz", "1000/12.5 = 80 channels of 12.5 kHz", "1000/200 = 5 channels of 200 kHz"],
            ["Noise", "a little better than AM", "much better than AM"],
            ["Other uses", "radio links for meters and switches", "wireless microphones"],
          ], { full: true, widths: [246, null, null] }),
          T("Choose narrowband FM when many users must share a band and speech or slow data is enough."),
          T("Choose wideband FM when the sound must be good and the band has room."),
        ] },

      example(P3, "Example: the band of an FM radio station", "An FM station uses the largest $\\Delta f$ that is allowed, <b class='c1'>75 kHz</b>. The music goes up to <b class='c1'>15 kHz</b>.", "$\\beta$ and $B_T$", [
        ["Variables", T("$\\Delta f = 75$ kHz, $f_m = 15$ kHz (the highest frequency)")],
        ["Equation", "\\cS{\\beta} = \\dfrac{\\cT{\\Delta f}}{\\cT{f_m}}, \\qquad \\cT{B_T} = 2(\\cT{\\Delta f} + \\cT{f_m})"],
        ["Substitute", "\\cS{\\beta} = \\dfrac{75}{15}, \\qquad \\cT{B_T} = 2(75 + 15)"],
        ["Calculate", "\\cS{\\beta} = \\cS{5}, \\qquad \\cT{B_T} = \\cT{180}\\ \\text{kHz}"],
        ["ans", T("180 kHz: as wide as 180/9 = 20 AM channels of 9 kHz")],
      ], lines(5, { h: 270, t: 70, b: 42, carson: true, ticks: [[-6, blue("−90")], [0, blue("$f_c$")], [6, blue("+90")]], more: { xlabel: "kHz", pad: { l: 10, r: 60, t: 70, b: 42 }, spans: [[-6, 6, 0.47, 1, "180 kHz"]] } }), { show: [[0, 4]] }),

      example(P3, "Example: a higher tone in PM and in FM", "$s(t) = 8\\cos\\big(10^6\\pi t + 3\\cos(8000\\pi t)\\big)$ V is a PM signal. Then the tone changes to <b class='c1'>8 kHz</b> with the same voltage.", "$B_T$ before and after", [
        ["Variables", T("$\\beta = 3$ rad, $f_m = 8000\\pi/(2\\pi) = 4$ kHz")],
        ["Equation", "\\cT{B_T} = 2(\\cS{\\beta} + 1)\\cT{f_m}"],
        ["Before", "\\cT{B_T} = 2(3 + 1) \\times 4 = \\cT{32}\\ \\text{kHz}"],
        ["After, PM", T("$\\beta = k_pA_m$ stays 3:"), "\\cT{B_T} = 2(3 + 1) \\times 8 = \\cT{64}\\ \\text{kHz}"],
        ["After, FM", T("$\\Delta f = 3 \\times 4 = 12$ kHz would stay:"), "\\cT{B_T} = 2(12 + 8) = \\cT{40}\\ \\text{kHz}"],
        ["ans", T("From 32 to 64 kHz. FM needs only 40 kHz.")],
      ], plot({ h: 300, x: [0, 10], y: [0, 88], xaxis: "bottom", xticks: [0, 4, 8], yticks: [32, 40, 64], xlabel: "$f_m$ (kHz)", ylabel: "$B_T$ (kHz)", pad: { l: 52, r: 112, t: 34, b: 42 }, curves: [{ f: (x) => 8 * x, cls: "s4" }, { f: (x) => 2 * (12 + x), cls: "s1" }], dots: [[4, 32, "f0 s0"], [8, 64, "f4 s4"], [8, 40, "f1 s1"]], labels: [[7.4, 66, "PM", "br", "c4"], [10, 40, "FM", "tr", "c1"]] }), { gap: 8, show: [[0, 5]] }),

      practice(P3, "Practice: new narrow radio channels", "The two-way radios of an electricity company use $\\Delta f = 5$ kHz, and speech goes up to 3 kHz. The authority now divides the old channels of 25 kHz into channels of 12.5 kHz. Show that the old radios do not fit. The new signal may be 11 kHz wide. Which $\\Delta f$ is allowed? By how many decibels must the message voltage at the modulator fall?", [
        ["Equation", "\\cT{B_T} = 2(\\cT{\\Delta f} + \\cT{f_m}) \\;\\Rightarrow\\; \\cT{\\Delta f} = \\dfrac{\\cT{B_T}}{2} - \\cT{f_m}"],
        ["Old signal", "\\cT{B_T} = 2(5 + 3) = \\cT{16}\\ \\text{kHz} > 12.5\\ \\text{kHz}"],
        ["New signal", "\\cT{\\Delta f} = \\dfrac{11}{2} - 3 = \\cT{2.5}\\ \\text{kHz}"],
        ["Voltage", T("$\\Delta f = k_fA_m$, so $A_m$ falls to 2.5/5 = 0.5:"), "20\\log_{10} 0.5 = \\cH{-6}\\ \\text{dB}"],
        ["ans", T("$\\Delta f = 2.5$ kHz: 6 dB less voltage")],
      ], plot({ h: 250, x: [-14, 14], y: [0, 1.5], xaxis: "bottom", yticks: [], grid: false, yaxisLine: false, xticks: [[-12.5, blue("−12.5")], [0, blue("$f_c$")], [12.5, blue("+12.5")]], xlabel: "kHz", pad: { l: 20, r: 66, t: 30, b: 42 }, curves: [{ f: () => 1, x: [-12.5, 12.5], n: 2, cls: "none", fill: "f1" }, { f: (x) => (x > 0 ? 1 : 0), x: [0, 1e-6], n: 2, cls: "s1 pl-dash" }], spans: [[-12.5, 12.5, 1.15, 1, "old: 25 kHz"]], labels: [[-6.25, 0.5, "new", "c", "c1"], [6.25, 0.5, "new", "c", "c1"]] }), { labelw: 136, gap: 10 }),

      practice(P3, "Practice: a measured bandwidth", "An engineer sends a tone of 5 kHz through an FM transmitter. A spectrum analyser shows that the signal is 70 kHz wide. Find $\\Delta f$ and $\\beta$. The tone changes to 10 kHz with the same voltage. How wide is the signal now? How wide would it be if the transmitter used PM?", [
        ["Equation", "\\cT{B_T} = 2(\\cT{\\Delta f} + \\cT{f_m}) \\;\\Rightarrow\\; \\cT{\\Delta f} = \\dfrac{\\cT{B_T}}{2} - \\cT{f_m}"],
        ["Calculate", "\\cT{\\Delta f} = \\dfrac{70}{2} - 5 = \\cT{30}\\ \\text{kHz}, \\quad \\cS{\\beta} = \\dfrac{30}{5} = \\cS{6}"],
        ["FM", T("Same voltage: $\\Delta f$ stays 30 kHz."), "\\cT{B_T} = 2(30 + 10) = \\cT{80}\\ \\text{kHz}"],
        ["PM", T("Same voltage: $\\beta$ stays 6."), "\\cT{B_T} = 2(6 + 1) \\times 10 = \\cT{140}\\ \\text{kHz}"],
        ["ans", T("FM: 80 kHz. PM: 140 kHz")],
      ], plot({ h: 230, x: [-42, 42], y: [0, 1.5], xaxis: "bottom", yticks: [], grid: false, yaxisLine: false, xticks: [[-35, blue("−35")], [0, blue("$f_c$")], [35, blue("+35")]], xlabel: "kHz", pad: { l: 20, r: 66, t: 20, b: 42 }, curves: [{ f: () => 1, x: [-35, 35], n: 2, cls: "none", fill: "f1" }], spans: [[-35, 35, 1.12, 1, "70 kHz"]] }), { gap: 11 }),

      practice(P3, "Practice: choose narrowband or wideband FM", "(a) A provincial electricity company needs 60 speech channels, and it has a band of 1 MHz.<br>(b) A concert hall needs wireless microphones for music up to 15 kHz. The sound must have little noise, and a free channel is 200 kHz wide. Choose narrowband or wideband FM for each one. Show with numbers that the signals fit.", [
        ["", T("<b>Narrowband.</b> With $\\Delta f = 2.5$ kHz and speech up to 3 kHz, $B_T = 2(2.5 + 3) = 11$ kHz fits into 12.5 kHz. 60 × 12.5 = 750 kHz, less than 1 MHz. With wideband channels of 200 kHz, only 5 fit.")],
        ["", T("<b>Wideband.</b> A large $\\Delta f$ gives little noise. The largest one is $\\Delta f = 200/2 - 15 = 85$ kHz. With 75 kHz, $B_T = 2(75 + 15) = 180$ kHz fits.")],
      ], [
        W("fmUse", { kind: "crew", w: FW, h: 150, label: "60 channels" }),
        plot({ h: 170, x: [0, 220], y: [0, 1.5], xaxis: "bottom", yticks: [], grid: false, yaxisLine: false, xticks: [[0, "0"], [200, blue("200")]], xlabel: "kHz", pad: { l: 20, r: 66, t: 8, b: 42 }, curves: [{ f: () => 1, x: [0, 200], n: 2, cls: "none", fill: "f1" }], labels: [[100, 0.5, "free channel", "c", "c1"]] }),
      ], { labelw: 0, letters: true, gap: 20 }),

      selfStudy(concept(P3, "The heights of the FM lines", [
        KEY("\\text{line } n \\text{ at } \\cT{f_c + nf_m}\\text{:} \\quad \\text{height } \\cH{A_c}\\,|J_n(\\cS{\\beta})|"),
        T("$n = 0, \\pm 1, \\pm 2, \\dots$ is the number of the line. $J_n(\\beta)$ is a <b>Bessel function</b>. Its values come from a table or a calculator program:"),
        TB(["$\\beta$", "$J_0$", "$J_1$", "$J_2$", "$J_3$", "$J_4$", "$J_5$"], [
          ["0.25", "0.98", "0.12", "0.01", "0", "0", "0"],
          ["1", "0.77", "0.44", "0.11", "0.02", "0", "0"],
          ["2", "0.22", "0.58", "0.35", "0.13", "0.03", "0.01"],
          ["2.4", "0", "0.52", "0.43", "0.20", "0.06", "0.02"],
          ["5", "−0.18", "−0.33", "0.05", "0.36", "0.39", "0.26"],
        ], { full: true, center: [0, 1, 2, 3, 4, 5, 6] }),
        T("A minus sign means the phase 180°. The square $J_n^2$ is the part of the power in one line."),
      ], [
        lines(2, { h: 210, n: 3, t: 44, b: 42, ticks: [[-2, blue("$-2f_m$")], [0, blue("$f_c$")], [2, blue("$2f_m$")]], more: { labels: [[0, 0.224, "0.22", "b", "c2"], [1, 0.577, "0.58", "b", "c2"], [2, 0.353, "0.35", "b", "c2"], [3, 0.129, "0.13", "b", "c2"], [-3.6, 0.75, "$\\beta = 2$", "tl"]] } }),
        lines(2.4, { h: 190, n: 3, t: 44, b: 42, ticks: [[-2, blue("$-2f_m$")], [0, blue("$f_c$")], [2, blue("$2f_m$")]], more: { labels: [[-3.6, 0.68, "$\\beta = 2.4$", "tl"]] } }),
        T("At $\\beta = 2.4$ the carrier line is 0. Technicians use this to measure $\\Delta f$."),
      ])),

      selfStudy(example(P3, "Example: the power inside Carson's band", "FM with <b class='c2'>10 V</b>, $\\beta =$ <b class='c4'>1</b> and $f_m =$ <b class='c1'>5 kHz</b> is sent into <b>50 Ω</b>. $J_0(1) = 0.765$, $J_1(1) = 0.440$, $J_2(1) = 0.115$.", "the lines, and the power in $B_T$", [
        ["Bandwidth", T("$B_T = 2(1 + 1) \\times 5 = 20$ kHz: $\\pm 10$ kHz, the lines up to $n = 2$")],
        ["Lines", "10 \\times 0.765 = \\cH{7.65}\\ \\text{V}, \\quad \\cH{4.40}\\ \\text{V}, \\quad \\cH{1.15}\\ \\text{V}"],
        ["Total", "P = \\dfrac{\\cH{A_c}^2}{2R} = \\dfrac{10^2}{2 \\times 50} = 1\\ \\text{W}"],
        ["Part", T("The carrier once, each other line two times:"), "0.765^2 + 2 \\times 0.440^2 + 2 \\times 0.115^2 = \\cR{0.999}"],
        ["ans", T("0.999 W of 1 W is inside the band.")],
      ], lines(1, { h: 280, n: 3, t: 50, b: 42, carson: true, ticks: [[-2, blue("−10")], [-1, blue("−5")], [0, blue("$f_c$")], [1, blue("5")], [2, blue("10")]], more: { xlabel: "kHz", pad: { l: 10, r: 60, t: 50, b: 42 }, labels: [[0, 0.765, "7.65 V", "b", "c2"], [1.1, 0.44, "4.40", "b", "c2"], [2.1, 0.13, "1.15", "b", "c2"]] } }), { gap: 12, show: [[0, 2]] })),

      /* ---------------- 4. Transmitters and receivers ---------------- */
      divider(P4, { y: [-1.3, 1.3], curves: [{ f: (t) => (0.62 + 0.36 * tone(t)) * fm(tone, 9, 5.5, 0, 2)(t), cls: "s1", n: N }, { f: (t) => 0.62 + 0.36 * tone(t), cls: "s2 pl-dash" }, { f: (t) => -0.62 - 0.36 * tone(t), cls: "s2 pl-dash" }] }),

      concept(P4, "A voltage-controlled oscillator makes FM", DEF([
        ["1", 1, "The oscillator", "A coil $L$ and a capacitance $C$ in resonance set its frequency: $f = 1/(2\\pi\\surd(LC))$."],
        ["2", 0, "A varactor diode is the capacitance", "A higher reverse voltage makes $C$ smaller, so the frequency rises."],
        ["3", 2, "The message moves the voltage", "The voltage is a fixed value plus $m(t)$, so the frequency is $f_c + k_fm(t)$. This is FM."],
        ["4", 0, "The weak point is drift", "$L$ and $C$ change with the temperature, so $f_c$ moves slowly away from its value."],
      ], { gap: 12 }), [
        W("vcoCircuit", { w: FW, h: 196 }),
        plot({ h: 236, x: [0, 8], y: [0, 6], xaxis: "bottom", xticks: [[4, "fixed value"]], yticks: [[3, blue("$f_c$")]], xlabel: "V", ylabel: "$f$", pad: { l: 52, r: 44, t: 34, b: 42 }, curves: [{ f: (v) => 6.2 * (1 - Math.exp(-(v + 0.6) / 6.95)), cls: "s1" }], vlines: [[4, "sd pl-dash"]], hlines: [[3, "sd pl-dash"]], dots: [[4, 3, "f1 s1"]], labels: [[4.4, 2.75, "slope: $k_f$", "tl", "c1"]] }),
      ], { top: [T("A <b>voltage-controlled oscillator</b> (VCO) is an oscillator whose frequency follows a voltage.")] }),

      concept(P4, "What a phase-locked loop does", [
        FL([
          ["Compare", T("The phase detector measures the phase difference between the input and the VCO.")],
          ["Smooth", T("The loop filter turns it into a slow control voltage $v$.")],
          ["Follow", T("$v$ moves the VCO until it runs like the input. The loop is then <b>locked</b>.")],
        ], { labelw: 112, frag: false, gap: 10 }),
        DEF([
          ["1", 1, "In a transmitter", "The input is a crystal. The VCO cannot drift."],
          ["2", 1, "In a receiver", "The input is the FM signal, so $v$ is the message."],
          ["3", 0, "In a solar inverter", "Input: the grid voltage. The inverter follows it."],
        ], { gap: 8 }),
      ], [
        W("pllLoop", { w: FW, h: 216 }),
        mini(140, { y: [-1.3, 2.3], curves: [{ f: tone, cls: "s1", n: 600 }], labels: [[0.06, 2.5, "$f_i$ of the input and of the VCO", "tl", "c1"]] }),
        mini(120, { y: [-1.3, 2.3], curves: [{ f: tone, cls: "s2" }], labels: [[0.06, 2.5, "control voltage $v$", "tl", "c2"]] }),
      ]),

      (() => {
        const s = fm(tone, 7, 4, 0, 2), a = (t) => 0.95 + 0.3 * noise(t, 30), env = (t) => 0.6 + 0.34 * tone(t);
        return concept(P4, "The FM receiver, step by step", DEF([
          ["1", 1, "Mixer and filter", "They move the station to a fixed frequency, 10.7 MHz in FM radio. $\\Delta f$ does not change."],
          ["2", 1, "Limiter", "It cuts the height to a constant value. The noise in the height is gone."],
          ["3", 2, "Slope circuit", "Its gain grows with the frequency. Now the height follows $f_i(t)$."],
          ["4", 3, "Envelope detector", "It reads the height, as in AM. A capacitor removes the constant part and leaves $m(t)$."],
        ], { rowh: 114, gap: 10 }), [
          mini(114, { x: [0, 10], y: [0, 1.3], xaxis: "bottom", xlabel: "$f$", pad: { l: 10, r: 40, t: 14, b: 32 }, xticks: [[1.8, blue("10.7")], [8, blue("101.5 MHz")]], curves: [{ f: () => 1, x: [1.1, 2.5], n: 2, cls: "s1", fill: "f1" }, { f: () => 1, x: [7.3, 8.7], n: 2, cls: "sd", fill: "fd" }], arrows: [[7, 0.55, 2.8, 0.55, 1]] }),
          mini(114, { curves: [{ f: (t) => a(t) * s(t), cls: "sd pl-thin", n: N }, { f: (t) => clip(3 * a(t) * s(t), 0.62), cls: "s1", n: N }] }),
          mini(114, { curves: [{ f: (t) => -env(t) * sin(TAU * (7 * t + 4 * sin(TAU * t) / TAU)), cls: "s1 pl-thin", n: N }, { f: env, cls: "s2" }] }),
          mini(114, { curves: [{ f: tone, cls: "s3" }] }),
        ], { bottom: [T("The slope circuit and the envelope detector together are called a <b>discriminator</b>.")] });
      })(),

      (() => {
        const env = (t) => 0.6 + 0.34 * tone(t);
        return concept(P4, "Why the discriminator gives the message", [
          FL([
            ["Input", T("After the limiter, the height is constant:"), "\\cH{A_c}\\cos\\cS{\\theta(t)}"],
            ["Slope", rule("\\text{the slope of } \\cos\\theta \\text{ is } -\\sin\\theta \\cdot \\dfrac{d\\theta}{dt}"), T("The slope of the angle is $2\\pi f_i(t)$:"), "-\\cH{A_c}\\,2\\pi\\cT{f_i(t)}\\,\\sin\\cS{\\theta(t)}"],
            ["Height", T("The new height follows the frequency:"), "\\cH{2\\pi A_c}\\,\\big[\\cT{f_c} + k_f\\,m(t)\\big]"],
            ["Message", T("The capacitor removes the constant part with $f_c$, and $m(t)$ is left.")],
          ], { labelw: 118, frag: false, gap: 9 }),
          KEY("\\cR{\\text{output}} = k_d\\,(\\cT{f_i} - \\cT{f_c}), \\quad k_d\\text{: sensitivity in V/Hz}", { tone: "ans" }),
        ], [
          mini(136, { y: [-1.3, 2.4], curves: [{ f: fm(tone, 9, 5.5, 0, 2), cls: "s1", n: N }], labels: [[0.06, 2.6, "after the limiter", "tl", "c1"]] }),
          mini(136, { y: [-1.3, 2.4], curves: [{ f: (t) => -env(t) * sin(TAU * (9 * t + 5.5 * sin(TAU * t) / TAU)), cls: "s1", n: N }, { f: env, cls: "s2" }], labels: [[0.06, 2.6, "after the slope circuit", "tl", "c2"]] }),
          mini(136, { y: [-1.3, 2.4], curves: [{ f: tone, cls: "s3" }], labels: [[0.06, 2.6, "output", "tl", "c3"]] }),
        ]);
      })(),

      { kind: "concept", part: P4, title: "Choose the FM demodulator",
        blocks: [
          TB(["", "Discriminator", "Phase-locked loop"], [
            ["Principle", "A slope circuit and an envelope detector", "A VCO follows the signal"],
            ["Strengths", "Simple and cheap. It needs no locking.", "It works with weaker signals. There is no tuned circuit to adjust."],
            ["Limits", "It needs a good limiter. Its tuned circuit must be adjusted.", "It must stay locked. It fails when the frequency changes too fast."],
            ["Typical use", "Simple FM radios", "Receiver chips, links with weak signals, data"],
          ], { full: true, widths: [170, null, null] }),
          T("Choose a discriminator for a simple receiver with a strong signal."),
          T("Choose a phase-locked loop when the signal is weak, or when the whole receiver is one integrated circuit."),
        ] },

      example(P4, "Example: the VCO of an FM transmitter", "A VCO gives <b class='c1'>97.9 MHz</b> at <b class='c2'>3 V</b> and <b class='c1'>98.3 MHz</b> at <b class='c2'>5 V</b>. The station has $f_c =$ <b class='c1'>98.1 MHz</b> and $\\Delta f =$ <b class='c1'>75 kHz</b>.", "$k_f$, the fixed voltage and $A_m$", [
        ["Variables", T("Between the two points, the line is straight.")],
        ["Slope", "k_f = \\dfrac{\\cT{98.3 - 97.9}}{\\cH{5 - 3}} = \\dfrac{\\cT{0.4}}{\\cH{2}} = 0.2\\ \\text{MHz/V}"],
        ["Voltage", T("98.1 MHz is 0.2 MHz above 97.9 MHz:"), "\\cH{3} + \\dfrac{\\cT{0.2}}{0.2} = \\cH{4}\\ \\text{V}"],
        ["Message", "\\cH{A_m} = \\dfrac{\\cT{\\Delta f}}{k_f} = \\dfrac{\\cT{75\\ \\text{kHz}}}{200\\ \\text{kHz/V}} = \\cH{0.375}\\ \\text{V}"],
        ["ans", T("200 kHz/V, 4 V and 0.375 V")],
      ], plot({ h: 300, x: [2, 6], y: [97.7, 98.6], xaxis: "bottom", xticks: [3, 4, 5], yticks: [[97.9, "97.9"], [98.1, "98.1"], [98.3, "98.3"]], xlabel: "V", ylabel: "$f$ (MHz)", pad: { l: 68, r: 48, t: 34, b: 42 }, curves: [{ f: (v) => 97.9 + 0.2 * (v - 3), cls: "s1" }], dots: [[3, 97.9, "f0 s0"], [5, 98.3, "f0 s0"], [4, 98.1, "f1 s1"]] }), { gap: 12, show: [[0, 2]] }),

      example(P4, "Example: the output of a phase-locked loop", "The loop of a receiver works at <b class='c1'>10.7 MHz</b>. Its VCO has <b class='c1'>50 kHz/V</b>. The station has $\\Delta f =$ <b class='c1'>75 kHz</b>.", "$v$ at 10.73 MHz, and the peak of $v$", [
        ["Variables", T("$f_c = 10.7$ MHz. The VCO of the receiver has the sensitivity $k_v = 50$ kHz/V.")],
        ["Equation", T("The loop is locked: the VCO runs at $f_i$."), "\\cT{f_i} = \\cT{f_c} + k_v\\cH{v} \\;\\Rightarrow\\; \\cH{v} = \\dfrac{\\cT{f_i} - \\cT{f_c}}{k_v}"],
        ["10.73 MHz", "\\cH{v} = \\dfrac{10\\,730 - 10\\,700}{50} = \\dfrac{30}{50} = \\cH{0.6}\\ \\text{V}"],
        ["Peak", "\\cH{v} = \\dfrac{\\cT{\\Delta f}}{k_v} = \\dfrac{75}{50} = \\cH{1.5}\\ \\text{V}"],
        ["ans", T("0.6 V, and a peak of 1.5 V")],
      ], [
        W("pllLoop", { w: FW, h: 206 }),
        plot({ h: 192, x: [10.6, 10.8], y: [-2, 2.6], xticks: [[10.7, "10.7"], [10.775, "10.775"]], yticks: [[1.5, "1.5"]], xlabel: "MHz", ylabel: "$v$ (V)", pad: { l: 52, r: 74, t: 30, b: 42 }, curves: [{ f: (x) => (x - 10.7) * 20, cls: "s2" }], dots: [[10.73, 0.6, "f2 s2"], [10.775, 1.5, "f2 s2"]] }),
      ], { gap: 12, show: [[1, 4]] }),

      practice(P4, "Practice: the level at the output of a receiver", "The discriminator of a receiver gives 5 mV for each kilohertz of frequency change. A technician sends a test tone of 3 kHz, and a voltmeter at the output shows 150 mV RMS. Find the peak frequency deviation, $\\beta$ and the bandwidth of the FM signal. The filter in front of the limiter passes 100 kHz. Does the signal fit?", [
        ["Peak", "\\sqrt{2} \\times 150 = \\cH{212}\\ \\text{mV}"],
        ["Deviation", "\\cT{\\Delta f} = \\dfrac{212\\ \\text{mV}}{5\\ \\text{mV/kHz}} = \\cT{42.4}\\ \\text{kHz}"],
        ["Index", "\\cS{\\beta} = \\dfrac{\\cT{\\Delta f}}{\\cT{f_m}} = \\dfrac{42.4}{3} = \\cS{14.1}"],
        ["Bandwidth", "\\cT{B_T} = 2(\\cT{\\Delta f} + \\cT{f_m})", "\\cT{B_T} = 2(42.4 + 3) = \\cT{90.8}\\ \\text{kHz}"],
        ["ans", T("Yes: 90.8 kHz is less than 100 kHz.")],
      ], [
        W("chain", { w: FW, h: 90, blocks: [["Filter, limiter", "", ""], ["Discriminator", "", ""]] }),
        mini(150, { y: [-1.3, 2.3], curves: [{ f: (t) => tone(1.5 * t), cls: "s2" }], labels: [[0.06, 2.5, "output voltage", "tl", "c2"]] }),
      ], { gap: 12 }),

      practice(P4, "Practice: a transmitter that drifts", "A radio in an electricity meter sends at 433 MHz with a VCO. In the sun, its frequency moves by 0.02%. The signal is 16 kHz wide, and its channel is 25 kHz wide. Does the signal stay in the channel? A crystal oscillator moves by only 5 parts per million. Which circuit must the engineer add, and is it good enough?", [
        ["Margin", "\\dfrac{25 - 16}{2} = \\cT{4.5}\\ \\text{kHz on each side}"],
        ["VCO", "433 \\times 10^6 \\times \\dfrac{0.02}{100} = 86\\,600\\ \\text{Hz} = \\cT{86.6}\\ \\text{kHz}"],
        ["Crystal", "433 \\times 10^6 \\times \\dfrac{5}{10^6} = 2165\\ \\text{Hz} = \\cT{2.2}\\ \\text{kHz}"],
        ["ans", T("The VCO alone leaves the channel. A phase-locked loop with a crystal is good enough: 2.2 kHz is less than 4.5 kHz.")],
      ], plot({ h: 230, x: [-16, 16], y: [0, 1.5], xaxis: "bottom", yticks: [], grid: false, yaxisLine: false, xticks: [[-12.5, blue("−12.5")], [0, blue("433 MHz")], [12.5, blue("+12.5")]], xlabel: "kHz", pad: { l: 20, r: 66, t: 20, b: 42 }, curves: [{ f: () => 1, x: [-12.5, 12.5], n: 2, cls: "none", fill: "f1" }, { f: () => 0.7, x: [-8, 8], n: 2, cls: "s1", fill: "f1" }], labels: [[0, 0.36, "signal", "c", "c1"], [0, 1.03, "channel", "b", "c1"]] }), { gap: 11 }),

      (() => {
        const s = fm(tone, 7, 4, 0, 2), a = (t) => 0.8 + 0.5 * noise(t, 14);
        const lab = (k, t, c) => [[0.06, 2.6, t, "tl", c]];
        return practice(P4, "Practice: noise in the radio of a crane", "A crane driver has an FM radio. Each time a welding machine starts, the driver hears loud noise. A technician measures the signal in front of the limiter and behind it, and both signals look like the figure. Which part does not work? Draw the signal that should be there. Explain why the noise reaches the loudspeaker now.", [
          ["Fault", T("The limiter. Behind it, the height must be constant.")],
          ["Drawing", T("The same zero crossings, but one constant height. The message stays.")],
          ["Noise", T("The slope circuit gives the height $2\\pi A_cf_i(t)$. Noise in $A_c$ passes the envelope detector and is heard.")],
          ["ans", T("The limiter must be repaired.")],
        ], [
          mini(170, { y: [-1.4, 2.4], curves: [{ f: (t) => a(t) * s(t), cls: "s1", n: N }], labels: lab(0, "measured", "c1") }),
          DRAW(mini(170, { y: [-1.4, 2.4], labels: lab(0, "correct signal", "c3") }), mini(170, { y: [-1.4, 2.4], curves: [{ f: (t) => clip(4 * a(t) * s(t), 0.8), cls: "s3", n: N }], labels: lab(0, "correct signal", "c3") }), { step: 2 }),
        ], { labelw: 132, gap: 12 });
      })(),

      selfStudy({ kind: "concept", part: P4, title: "The Armstrong transmitter",
        blocks: [
          T("Edwin Armstrong developed wideband FM in the 1930s. A crystal is stable, but it allows only a very small $\\Delta f$. His transmitter multiplies this small $\\Delta f$ afterwards."),
          W("chain", { w: App.BW, h: 142, blocks: [["Phase modulator", blue("$f_c$ = 100 kHz"), "$\\Delta f$ = 15 Hz"], ["× 50", blue("5 MHz"), "750 Hz"], ["Mixer: − 4 MHz", blue("1 MHz"), "750 Hz"], ["× 100", blue("100 MHz"), "75 kHz"]] }),
          DEF([
            ["1", 1, "Phase modulator with a crystal", "The integral of $m(t)$ moves the phase, so the frequency follows $m(t)$. This is FM."],
            ["2", 1, "Frequency multiplier × $n$", "A nonlinear circuit gives $\\cos(n\\theta)$: the angle is $n$ times as large, and so are $f_c$ and $\\Delta f$."],
            ["3", 1, "Mixer", "It subtracts 4 MHz from every frequency: 5 − 4 = 1 MHz. The distance $\\Delta f$ stays the same."],
          ], { gap: 10 }),
          T("Together: 15 Hz × 50 × 100 = 75 000 Hz = 75 kHz, the $\\Delta f$ of FM radio."),
        ] }),

      /* ---------------- 5. FM in practice ---------------- */
      divider(P5, { y: [-1.5, 1.5], curves: [{ f: (t) => 0.3 * noise(t, 60), cls: "sd pl-thin", n: N }, { f: (t) => 1.25 * tone(t), cls: "s3" }] }),

      concept(P5, "What noise does to FM", DEF([
        ["1", 3, "Strong signal: little noise", "The limiter removes the noise in the height. Only a small noise in the phase is left in the sound."],
        ["2", 2, "Weak signal: clicks", "Below an SNR of about 10 dB at the receiver input (measured), the phase jumps and the sound is full of clicks. This limit is the <b>threshold</b>."],
        ["3", 1, "Two stations on one frequency", "The receiver gives only the stronger one. This is the <b>capture effect</b>. In AM, both are heard."],
      ], { rowh: 144, gap: 14 }), [
        mini(144, { curves: [{ f: (t) => tone(t) + 0.07 * noise(t, 60), cls: "s3", n: 1600 }] }),
        mini(144, { y: [-2.1, 2.1], curves: [{ f: (t) => tone(t) + 0.16 * noise(t, 60) + [[0.31, 2.4], [0.72, -1.9], [1.18, -2.6], [1.52, 2.2]].reduce((s, [c, h]) => s + h * Math.exp(-(((t - c) / 0.013) ** 2)), 0), cls: "s2", n: 2400 }] }),
        mini(144, { y: [-1.3, 2.3], curves: [{ f: (t) => 0.55 * cos(TAU * 2.3 * t + 1), cls: "sd pl-dash" }, { f: tone, cls: "s1" }], labels: [[0.06, 2.5, "strong station", "tl", "c1"], [1.98, 2.5, "weak station", "tr", "dim"]] }),
      ], { top: [T("The <b>signal-to-noise ratio</b> (SNR) is the signal power divided by the noise power, in decibels.")] }),

      concept(P5, "A larger deviation gives less noise", [
        FL([
          ["Signal", T("The output voltage of the receiver follows the frequency, so its peak is proportional to $\\Delta f$.")],
          ["Noise", T("With the same received power, the noise at the output does not change.")],
          ["Ratio", T("So their ratio grows with $\\Delta f$. For voltages, decibels are $20\\log_{10}$ of the ratio:")],
        ], { labelw: 104, frag: false, gap: 12 }),
        KEY("\\cH{\\text{gain of the output SNR}} = 20\\log_{10}\\dfrac{\\cT{\\Delta f_2}}{\\cT{\\Delta f_1}} \\quad \\text{dB}", { tone: "ans" }),
        T("The price is bandwidth, $B_T = 2(\\Delta f + f_m)$. A wider band also lets more noise into the receiver, so clicks start sooner when the signal becomes weak."),
      ], [
        mini(196, { y: [-1.3, 2.1], curves: [{ f: (t) => 0.33 * tone(t) + 0.14 * noise(t, 45), cls: "s2", n: 1600 }], labels: [[0.06, 2.2, "output with $\\Delta f$ = 25 kHz", "tl"]] }),
        mini(196, { y: [-1.3, 2.1], curves: [{ f: (t) => 0.99 * tone(t) + 0.14 * noise(t, 45), cls: "s2", n: 1600 }], labels: [[0.06, 2.2, "output with $\\Delta f$ = 75 kHz", "tl"]] }),
        T("The noise is the same in both graphs."),
      ]),

      example(P5, "Example: bandwidth against noise", "FM, sound up to <b class='c1'>15 kHz</b>. Output SNR <b class='c2'>35 dB</b> with $\\Delta f =$ <b class='c1'>25 kHz</b>. Now $\\Delta f$ becomes <b class='c1'>75 kHz</b>.", "the new SNR and $B_T$", [
        ["Variables", T("$\\Delta f_1 = 25$, $\\Delta f_2 = 75$, $f_m = 15$ kHz")],
        ["Equation", "\\text{gain} = 20\\log_{10}\\dfrac{\\cT{\\Delta f_2}}{\\cT{\\Delta f_1}}, \\;\\; \\cT{B_T} = 2(\\cT{\\Delta f} + \\cT{f_m})"],
        ["SNR", "20\\log_{10}\\dfrac{75}{25} = 20\\log_{10}3 = 9.5\\ \\text{dB}", "35 + 9.5 = \\cH{44.5}\\ \\text{dB}"],
        ["Bandwidth", "\\text{old: } 2(25 + 15) = \\cT{80}\\ \\text{kHz}", "\\text{new: } 2(75 + 15) = \\cT{180}\\ \\text{kHz}"],
        ["ans", T("44.5 dB, but 180/80 = 2.25 times the bandwidth")],
      ], plot({ h: 300, x: [0, 100], y: [30, 50], xaxis: "bottom", xticks: [[25, "25"], [75, "75"]], yticks: [[35, "35"], [44.5, "44.5"]], xlabel: "$\\Delta f$ (kHz)", ylabel: "SNR (dB)", pad: { l: 68, r: 124, t: 34, b: 42 }, curves: [{ f: (x) => 35 + 20 * Math.log10(x / 25), x: [15, 100], cls: "s2" }], dots: [[25, 35, "f0 s0"], [75, 44.5, "f2 s2"]] }), { gap: 9, show: [[0, 3]] }),

      practice(P5, "Practice: a better sound for the control room", "The control room of a dam talks to its boats by FM with $\\Delta f = 2.5$ kHz and speech up to 3 kHz. The SNR at the output of the receiver is 32 dB, but the recorder needs 44 dB. Which $\\Delta f$ gives this SNR? The channel is 25 kHz wide. Does the new signal fit? The transmitter sends 5 W. Which power would give 44 dB with the old $\\Delta f$?", [
        ["Equation", "20\\log_{10}\\dfrac{\\cT{\\Delta f_2}}{\\cT{\\Delta f_1}} = 44 - 32 = 12\\ \\text{dB}"],
        ["Deviation", "\\cT{\\Delta f_2} = 2.5 \\times 10^{\\,12/20} = \\cT{9.95}\\ \\text{kHz}"],
        ["Bandwidth", "\\cT{B_T} = 2(9.95 + 3) = \\cT{25.9}\\ \\text{kHz} > 25\\ \\text{kHz}"],
        ["Power", T("The signal power must grow by 12 dB:"), "P = 5 \\times 10^{\\,12/10} = 5 \\times 15.8 = \\cH{79}\\ \\text{W}"],
        ["ans", T("9.95 kHz is too wide for the channel. The old $\\Delta f$ needs 79 W.")],
      ], plot({ h: 260, x: [0, 14], y: [28, 48], xaxis: "bottom", xticks: [[2.5, "2.5"]], yticks: [[32, "32"], [44, "44"]], xlabel: "$\\Delta f$ (kHz)", ylabel: "SNR (dB)", pad: { l: 58, r: 124, t: 34, b: 42 }, hlines: [[44, "s3 pl-dash"]], dots: [[2.5, 32, "f0 s0"]] }), { gap: 9 }),

      concept(P5, "Pre-emphasis and de-emphasis", DEF([
        ["1", 2, "High sounds have the most noise", "A phase error of $\\beta$ rad that changes at the frequency $f$ moves the carrier by $\\beta f$. So the noise grows with $f$."],
        ["2", 1, "Pre-emphasis in the transmitter", "A filter raises the high frequencies of the message before the modulator."],
        ["3", 3, "De-emphasis in the receiver", "An $RC$ low-pass filter lowers them again. The message is as before, and the noise is smaller."],
      ], { rowh: 126, gap: 10 }), (() => {
        const f1 = 3.183, H = (f) => 1 / Math.sqrt(1 + (f / f1) ** 2), ax = { x: [0, 15], xaxis: "bottom", xlabel: "$f$", pad: { l: 10, r: 40, t: 14, b: 6 } };
        return [
          mini(126, Object.assign({ y: [0, 1.5], curves: [{ f: (f) => f / 15, cls: "s2", fill: "f2" }], labels: [[0.4, 1.55, "noise voltage", "tl", "c2"]] }, ax)),
          mini(126, Object.assign({ y: [0, 6.4], curves: [{ f: (f) => 1 / H(f), cls: "s1" }], labels: [[0.4, 6.6, "gain in the transmitter", "tl", "c1"]] }, ax)),
          mini(126, Object.assign({ y: [0, 1.5], curves: [{ f: (f) => f / 15, cls: "sd pl-dash" }, { f: (f) => f / 15 * H(f), cls: "s3", fill: "f3" }], labels: [[0.4, 1.55, "noise after the filter", "tl", "c3"]] }, ax)),
        ];
      })(), { bottom: [T("The filters start to work at $f_1 = 1/(2\\pi\\tau)$, with the time constant $\\tau = RC$. At this frequency the reactance of $C$ is equal to $R$. FM radio uses 50 µs in Thailand and Europe, and 75 µs in the United States. With 50 µs, the noise power up to 15 kHz falls by about 10 dB (calculated).")] }),

      example(P5, "Example: a de-emphasis filter", "An FM radio for Thailand needs $\\tau =$ <b class='c1'>50 µs</b>. Its filter has $R =$ <b>10 kΩ</b>.", "$C$, $f_1$, and the gain at 10 kHz", [
        ["Variables", T("$\\tau = RC = 50$ µs, $R = 10$ kΩ")],
        ["Capacitor", "C = \\dfrac{\\cT{\\tau}}{R} = \\dfrac{50 \\times 10^{-6}}{10 \\times 10^3} = 5 \\times 10^{-9}\\ \\text{F}"],
        ["Corner", "\\cT{f_1} = \\dfrac{1}{2\\pi\\cT{\\tau}} = \\dfrac{1}{2\\pi \\times 50 \\times 10^{-6}} = \\cT{3.18}\\ \\text{kHz}"],
        ["Gain", rule("|H(f)| = 1/\\sqrt{1 + (f/f_1)^2}"), "\\dfrac{1}{\\sqrt{1 + (10/3.18)^2}} = \\cH{0.303}", "20\\log_{10}0.303 = \\cH{-10.4}\\ \\text{dB}"],
        ["ans", T("5 nF, 3.18 kHz and −10.4 dB")],
      ], [
        W("rcLow", { w: FW, h: 160 }),
        plot({ h: 220, x: [0, 15], y: [0, 1.25], xaxis: "bottom", xticks: [[3.18, "3.18"], [10, "10"]], yticks: [[0.303, "0.303"], [1, "1"]], xlabel: "$f$ (kHz)", ylabel: "$|H|$", pad: { l: 78, r: 100, t: 34, b: 42 }, curves: [{ f: (f) => 1 / Math.sqrt(1 + (f / 3.183) ** 2), cls: "s3" }], dots: [[3.183, 0.707, "f1 s1"], [10, 0.303, "f2 s2"]], labels: [[3.7, 0.74, "0.707", "l", "c1"]] }),
      ], { gap: 9, show: [[1, 4]] }),

      practice(P5, "Practice: a radio from the United States", "A tourist brings an FM radio from the United States to Thailand. Its de-emphasis filter has $R = 15$ kΩ and $C = 5$ nF, but Thai stations use pre-emphasis with 50 µs. How many decibels is a sound at 10 kHz too weak or too loud? Which capacitor makes the radio right for Thailand?", [
        ["Radio", "\\tau = RC = 15 \\times 10^3 \\times 5 \\times 10^{-9} = \\cT{75}\\ \\text{µs}", "f_1 = 1/(2\\pi\\tau) = \\cT{2.12}\\ \\text{kHz}"],
        ["Station", "\\tau = \\cT{50}\\ \\text{µs}, \\quad f_1 = 1/(2\\pi\\tau) = \\cT{3.18}\\ \\text{kHz}"],
        ["At 10 kHz", "\\text{raised: } \\sqrt{1 + (10/3.18)^2} = 3.30", "\\text{lowered: } \\sqrt{1 + (10/2.12)^2} = 4.82", "20\\log_{10}(3.30/4.82) = \\cH{-3.3}\\ \\text{dB}"],
        ["Capacitor", "C = \\tau/R = 50\\ \\text{µs}/15\\ \\text{kΩ} = 3.3\\ \\text{nF}"],
        ["ans", T("3.3 dB too weak. It needs 3.3 nF.")],
      ], W("rcLow", { w: FW, h: 190 }), { gap: 9 }),

      selfStudy(concept(P5, "FM stereo", DEF([
        ["1", 1, "Left + right, up to 15 kHz", "A radio with one loudspeaker uses only this part and gives both sides together."],
        ["2", 2, "The pilot tone, 19 kHz", "It tells the receiver that the station sends stereo. The receiver doubles it to 38 kHz."],
        ["3", 3, "Left − right, around 38 kHz", "The difference is multiplied by a carrier of 38 kHz, so it lies at 38 ± 15 kHz, from 23 to 53 kHz."],
        ["=", 0, "The receiver adds and subtracts", "(L + R) + (L − R) = 2L, the left side.<br>(L + R) − (L − R) = 2R, the right side."],
      ], { gap: 12 }), [
        plot({ h: 290, x: [0, 60], y: [0, 1.3], xaxis: "bottom", yticks: [], grid: false, yaxisLine: false, xticks: [[0, "0"], [15, "15"], [38, "38"], [53, "53"]], xlabel: "kHz", pad: { l: 14, r: 62, t: 30, b: 42 }, curves: [{ f: (f) => 1 - 0.4 * f / 15, x: [0.03, 15], fill: "f1", cls: "s1" }, { f: (f) => 0.6 * (1 - 0.4 * abs(f - 38) / 15), x: [23, 53], fill: "f3", cls: "s3" }], stems: [{ x: [19], y: [0.45], cls: "2", arrow: true }],
          labels: [[7.5, 0.42, "L + R", "c", "c1"], [20, 0.47, "19", "b", "c2"], [38, 0.25, "L − R", "c", "c3"]] }),
        T("This sum of three parts is the message $m(t)$ of the FM transmitter."),
      ])),

      concept(P5, "FM in an electricity company", DEF([
        ["1", 1, "Speech: two-way radio", "Narrowband FM in channels of 12.5 kHz. It works without the mobile network, also in a blackout."],
        ["2", 1, "Data: frequency-shift keying (FSK)", "The message has two levels, so the signal has two frequencies, one for 0 and one for 1. Radio links read meters and switches in this way."],
        ["3", 0, "Protection: guard and trip", "The guard tone is always on. A fault changes it to the trip tone. When both tones are missing, the link has failed."],
      ], { rowh: 144, gap: 14 }), [
        W("fmUse", { kind: "crew", w: FW, h: 144 }),
        W("fnplot", { w: FW, h: 144, x: [0, 5], y: [-3.6, 2.4], xticks: [], yticks: [], grid: false, xaxis: "bottom", yaxisLine: false, xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 4, b: 6 }, curves: [{ f: (t) => 0.7 + 1.3 * [1, 0, 1, 1, 0][Math.min(4, Math.floor(t))], cls: "s0", n: N }, { f: ((w) => (t) => -1.8 + 1.1 * w(t))(fm((x) => 2 * [1, 0, 1, 1, 0][Math.min(4, Math.floor(x))] - 1, 4.5, 2, 0, 5)), cls: "s1", n: N }] }),
        plot({ h: 144, x: [0, 4], y: [-1.6, 2.2], xaxis: "bottom", xticks: [], yticks: [[-1, blue("trip")], [1, blue("guard")]], xlabel: "$t$", ylabel: "$f_i$", pad: { l: 78, r: 40, t: 28, b: 8 }, curves: [{ f: (t) => (t < 2.4 ? 1 : -1), cls: "s1", n: N }], vlines: [[2.4, "s2 pl-dash"]], labels: [[2.5, 1.7, "fault", "l", "c2"]] }),
      ], { bottom: [T("Switching in a substation makes short voltage pulses. They change mostly the height, and the limiter removes them.")] }),

      /* ---------------- 6. Choosing AM, FM or PM ---------------- */
      divider(P6, { y: [-6.2, 6.2], xaxis: "bottom", curves: [{ f: (t) => 4 + 1.5 * (0.6 + 0.4 * tone(t)) * cos(TAU * 9 * t), cls: "s2", n: N }, { f: ((w) => (t) => 1.4 * w(t))(fm(tone, 9, 5.5, 0, 2)), cls: "s1", n: N }, { f: (t) => -4 + 1.4 * pm(tone, 9, 5.5)(t), cls: "s4", n: N }] }),

      { kind: "concept", part: P6, title: "Strengths and limits of AM, FM and PM",
        blocks: [
          TB(["", "AM", "FM", "PM"], [
            ["Strengths", "Narrow band, $2f_m$. A very simple receiver. Two stations at the same time are both heard.", "Little noise. Constant height, so the power amplifier is efficient. $\\Delta f$ does not grow with $f_m$.", "Constant height, as in FM. A phase step is exact and fast, which is good for data."],
            ["Limits", "Noise in the height is heard. The carrier takes most of the power. The amplifier must be linear.", "Wide band. Below the threshold the sound fails suddenly. A weak station disappears.", "The band grows with $f_m$. The receiver needs a carrier with the correct phase."],
            ["Bandwidth", "$2f_m$", "$2(\\Delta f + f_m)$", "$2(k_pA_m + 1)f_m$"],
            ["Uses", "Medium-wave radio, aircraft radio", "FM radio, two-way radio, wireless microphones", "Data on Wi-Fi and satellite links (phase-shift keying)"],
          ], { full: true, widths: [142, 326, 326, null] }),
        ] },

      concept(P6, "When to choose AM, FM or PM", DEF([
        ["AM", 2, "Choose AM when the band is narrow", "Also when the receivers must be cheap, or when a weak station must not disappear. Two pilots who speak at once are both heard."],
        ["FM", 1, "Choose FM when the sound must be good", "Also near machines that make noise, and in portable radios, because the efficient amplifier saves the battery."],
        ["PM", 4, "Choose PM for digital data", "The phase takes a few exact values, and the receiver only decides between them. For speech, FM is better."],
      ], { rowh: 158, gap: 14 }), [
        mini(158, { x: [0, 10], y: [0, 1.6], xaxis: "bottom", xlabel: "$f$", curves: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => ({ f: () => 1, x: [0.6 + k, 1.35 + k], n: 2, cls: "none", fill: k === 3 ? "f2" : "fd" })), labels: [[0.6, 1.5, "many narrow channels", "tl", "c2"]] }),
        mini(158, { y: [-1.3, 2.2], curves: [{ f: (t) => clip(3 * (1 + 0.4 * noise(t, 40)) * fm(tone, 7, 4, 0, 2)(t), 1), cls: "s1", n: 1500 }], labels: [[0.06, 2.4, "constant height", "tl", "c1"]] }),
        mini(158, { x: [0, 4], y: [-1.3, 2.2], curves: [{ f: (t) => cos(TAU * 3 * t + PI * [0, 1, 1, 0][Math.min(3, Math.floor(t))]), cls: "s4", n: N }], vlines: [[1, "sd pl-dash"], [2, "sd pl-dash"], [3, "sd pl-dash"]], labels: [0, 1, 1, 0].map((b, k) => [k + 0.5, 2.3, b ? "180°" : "0°", "t", "c4"]) }),
      ]),

      example(P6, "Example: speech in an underground mine", "Large electric motors, radios with small batteries, speech up to <b class='c1'>3 kHz</b>, channels of <b class='c1'>25 kHz</b>.", "the method, two reasons, $\\Delta f$", [
        ["AM", T("The motors disturb the height, so their noise is heard.")],
        ["PM", T("The band grows with the tone.")],
        ["FM", T("Reason 1: the limiter removes the noise in the height. Reason 2: the efficient amplifier saves the battery.")],
        ["Band", T("With $\\Delta f = 5$ kHz it is"), "\\cT{B_T} = 2(5 + 3) = \\cT{16}\\ \\text{kHz} < 25\\ \\text{kHz}"],
        ["ans", T("FM with $\\Delta f = 5$ kHz")],
      ], [
        mini(150, { y: [-1.9, 2.6], curves: [{ f: (t) => (0.8 + 0.4 * tone(t) + 0.45 * noise(t, 40)) * cos(TAU * 12 * t), cls: "s2 pl-thin", n: N }], labels: [[0.06, 2.8, "AM near a motor", "tl", "c2"]] }),
        mini(150, { y: [-1.9, 2.6], curves: [{ f: (t) => clip(3 * (1 + 0.45 * noise(t, 40)) * fm(tone, 7, 4, 0, 2)(t), 1), cls: "s1", n: 1500 }], labels: [[0.06, 2.8, "FM after the limiter", "tl", "c1"]] }),
      ], { gap: 12, show: [[0, 1], [1, 3]] }),

      practice(P6, "Practice: three radio systems", "Choose AM, FM or PM for each system, and give two reasons.<br>(a) An airport controller must notice when two pilots speak at once. The channels are narrow.<br>(b) A guide in a loud factory has a small battery transmitter and a channel of 100 kHz.<br>(c) A satellite sends digital pictures. Its small amplifier works at its limit.", [
        ["", T("<b>AM.</b> Both pilots are heard, but FM gives only the stronger one. $B_T = 2f_m$ is small: 6 kHz for speech up to 3 kHz.")],
        ["", T("<b>FM.</b> The limiter removes the noise of the machines. The constant height allows an efficient amplifier, so the battery lasts longer.")],
        ["", T("<b>PM.</b> A few exact phases carry the bits, and the constant height suits an amplifier at its limit.")],
      ], [
        W("fmUse", { kind: "airport", w: FW, h: 112 }),
        W("fmUse", { kind: "crew", w: FW, h: 112, label: "100 kHz" }),
        W("fmUse", { kind: "satellite", w: FW, h: 112 }),
      ], { labelw: 0, letters: true, gap: 12 }),

      practice(P6, "Practice: how many stations?", "A region has 1080 kHz of free spectrum in the medium-wave band, and 80 small towns want their own station for news. An AM station has sound up to 4.5 kHz. An FM station has sound up to 15 kHz and $\\Delta f = 75$ kHz. How many stations of each kind fit? Which method do you choose, and what does the listener lose?", [
        ["AM", "\\cT{B_T} = 2\\cT{f_m} = 2 \\times 4.5 = \\cT{9}\\ \\text{kHz}", "1080/9 = \\cR{120}\\ \\text{stations}"],
        ["FM", "\\cT{B_T} = 2(\\cT{\\Delta f} + \\cT{f_m}) = 2(75 + 15) = \\cT{180}", "1080/180 = \\cR{6}\\ \\text{stations}"],
        ["Choose", T("Only AM has enough channels for 80 towns. AM receivers are also cheap.")],
        ["ans", T("AM. The listener loses the sounds above 4.5 kHz.")],
      ], plot({ h: 220, x: [0, 1080], y: [0, 1.6], xaxis: "bottom", yticks: [], grid: false, yaxisLine: false, xticks: [[0, "0"], [1080, blue("1080")]], xlabel: "kHz", pad: { l: 20, r: 70, t: 14, b: 42 }, curves: [{ f: () => 1, x: [0, 1080], n: 2, cls: "none", fill: "f1" }], labels: [[540, 0.5, "free spectrum", "c", "c1"]] }), { gap: 9 }),

      practice(P6, "Practice: FM or PM for a pump sensor", "A vibration sensor on a pump gives tones from 100 Hz to 5 kHz, all with an amplitude of 1 V. The radio channel is 25 kHz wide. The company can buy a PM modulator with $k_p = 2$ rad/V or an FM modulator with $k_f = 7$ kHz/V. Which modulator fits into the channel for all tones? Which $k_p$ makes PM fit, and which disadvantage does it have at 100 Hz?", [
        ["PM, 5 kHz", "2(\\cS{\\beta} + 1)\\cT{f_m} = 2(2 + 1) \\times 5 = \\cT{30}\\ \\text{kHz}"],
        ["FM, 5 kHz", "2(\\cT{\\Delta f} + \\cT{f_m}) = 2(7 + 5) = \\cT{24}\\ \\text{kHz}"],
        ["PM that fits", "\\cS{\\beta} = \\dfrac{\\cT{B_T}}{2\\cT{f_m}} - 1 = \\dfrac{25}{10} - 1 = \\cS{1.5}\\ \\text{rad}"],
        ["At 100 Hz", T("PM: $\\Delta f = 1.5 \\times 0.1 = 0.15$ kHz. FM keeps 7 kHz: less noise.")],
        ["ans", T("FM. PM needs 1.5 rad/V or less.")],
      ], (() => {
        const o = { h: 270, x: [0, 6], y: [0, 40], xaxis: "bottom", xticks: [[0, "0"], [5, "5"]], yticks: [[25, "25"]], xlabel: "$f_m$ (kHz)", ylabel: "$B_T$ (kHz)", pad: { l: 52, r: 116, t: 34, b: 42 }, hlines: [[25, "s3 pl-dash"]] }, lab = [0.2, 26, "channel", "bl", "c3"];
        return DRAW(plot(Object.assign({ labels: [lab] }, o)), plot(Object.assign({ labels: [lab, [5.3, 33, "PM", "br", "c4"], [6, 21, "FM", "tr", "c1"]], curves: [{ f: (x) => 6 * x, cls: "s4" }, { f: (x) => 2 * (7 + x), cls: "s1" }] }, o)), { step: 2 });
      })(), { labelw: 136, gap: 12 }),

      /* ---------------- 7. Chapter review ---------------- */
      divider(P7, { y: [-1.4, 3.8], xaxis: "bottom", curves: [{ f: (t) => 2.7 + 0.8 * sin(TAU * t), cls: "s4" }, { f: fm(tone, 9, 5.5, 0, 2), cls: "s1", n: N }] }),

      { kind: "summary", part: P7, title: "Summary",
        cols: [[
          DEF([
            ["1", 1, "Angle modulation", "The frequency is the slope of the angle, divided by $2\\pi$. In FM it follows $m(t)$. In PM the phase follows $m(t)$."],
            ["2", 4, "The modulation index", "$\\beta$ is the largest change of the phase. $\\Delta f = \\beta f_m$ in FM and in PM."],
            ["3", 1, "Bandwidth", "Carson's rule: $B_T = 2(\\Delta f + f_m)$. Narrowband FM is like AM."],
          ], { gap: 14 }),
        ], [
          DEF([
            ["4", 0, "Transmitters and receivers", "A VCO makes FM. A limiter and a discriminator, or a phase-locked loop, recover the message."],
            ["5", 3, "FM in practice", "Two times $\\Delta f$ gives 6 dB more SNR. A filter in the receiver lowers the noise of high sounds."],
            ["6", 2, "The choice", "AM: narrow band. FM: little noise. PM: digital data."],
          ], { gap: 14 }),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas",
        cols: [[
          KEY("\\cT{f_i(t)} = \\dfrac{1}{2\\pi}\\,\\dfrac{d\\cS{\\theta}}{dt} = \\cT{f_c} + \\dfrac{1}{2\\pi}\\,\\dfrac{d\\cS{\\phi}}{dt}"),
          KEY("\\text{FM: } \\cT{f_i} = \\cT{f_c} + k_f\\cH{m(t)}, \\quad \\cT{\\Delta f} = k_f\\cH{A_m}"),
          KEY("\\text{PM: } \\cS{\\phi} = k_p\\cH{m(t)}, \\quad \\cS{\\beta} = k_p\\cH{A_m}"),
          KEY("s_{\\text{FM}} = \\cH{A_c}\\cos[2\\pi\\cT{f_c}t + \\cS{\\beta}\\sin(2\\pi\\cT{f_m}t)]"),
          KEY("s_{\\text{PM}} = \\cH{A_c}\\cos[2\\pi\\cT{f_c}t + \\cS{\\beta}\\cos(2\\pi\\cT{f_m}t)]"),
        ], [
          KEY("\\cS{\\beta} = \\dfrac{\\cT{\\Delta f}}{\\cT{f_m}} \\quad \\text{(FM and PM)}"),
          KEY("\\cT{B_T} = 2(\\cT{\\Delta f} + \\cT{f_m}) = 2(\\cS{\\beta} + 1)\\cT{f_m}"),
          KEY("P = \\dfrac{\\cH{A_c}^2}{2R}, \\qquad \\cT{f} = \\dfrac{\\omega}{2\\pi}"),
          KEY("\\text{output SNR gain} = 20\\log_{10}\\dfrac{\\cT{\\Delta f_2}}{\\cT{\\Delta f_1}} \\ \\text{dB}"),
          KEY("\\cT{\\tau} = RC, \\qquad \\cT{f_1} = \\dfrac{1}{2\\pi\\cT{\\tau}}"),
        ]] },

      { kind: "terms", part: P7, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["angle modulation", "FM and PM: the message changes the angle of the carrier"],
          ["instantaneous frequency $f_i(t)$", "the frequency at one moment: the slope of the angle ÷ $2\\pi$"],
          ["peak frequency deviation $\\Delta f$", "the largest distance of $f_i$ from $f_c$"],
          ["frequency sensitivity $k_f$", "the change of the frequency for 1 V of message, in Hz/V"],
          ["phase sensitivity $k_p$", "the change of the phase for 1 V of message, in rad/V"],
          ["modulation index $\\beta$", "the largest change of the phase, in rad"],
          ["Carson's rule", "$B_T = 2(\\Delta f + f_m)$, the band with about 98% of the power"],
          ["narrowband and wideband FM", "FM with a small $\\beta$ (one pair of lines), and with a large $\\beta$ (many lines)"],
        ], { full: true, widths: [420, null] })] },

      { kind: "terms", part: P7, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["voltage-controlled oscillator (VCO)", "an oscillator whose frequency follows a voltage"],
          ["phase-locked loop", "a circuit that makes a VCO follow the phase of its input"],
          ["limiter", "a circuit that cuts the signal to a constant height"],
          ["discriminator", "a circuit whose output voltage follows the frequency"],
          ["threshold", "the input SNR of about 10 dB, below which FM fails suddenly"],
          ["capture effect", "of two FM stations, only the stronger one is heard"],
          ["pre-emphasis and de-emphasis", "high sounds are raised before the modulator and lowered in the receiver"],
          ["frequency-shift keying (FSK)", "FM with a digital message: one frequency for each bit value"],
        ], { full: true, widths: [450, null] })] },

      { kind: "review", part: P7, title: "Review questions",
        blocks: [L([
          "The message is at its peak. Is the frequency at its highest value in FM, and in PM? Explain.",
          "The tone at an FM transmitter doubles its frequency. What happens to $\\Delta f$, $\\beta$ and $B_T$?",
          "Why does the power of an FM transmitter not change when nobody speaks?",
          "Why can an FM receiver cut the height of the signal, and an AM receiver cannot?",
          "A station wants less noise without more power. What can it change, and what is the price?",
          "Why do aircraft radios use AM, although FM has less noise?",
        ], { ordered: true })],
        answer: [L([
          "FM: yes, $f_i$ follows $m(t)$. PM: no, $f_i$ follows the slope, which is 0 at the peak.",
          "$\\Delta f = k_fA_m$ stays, $\\beta = \\Delta f/f_m$ becomes half, $B_T = 2(\\Delta f + f_m)$ grows, but not to double.",
          "The amplitude is always $A_c$, so the power is always $A_c^2/(2R)$.",
          "In FM the message is in the frequency. In AM the height is the message.",
          "A larger $\\Delta f$. The signal needs more bandwidth.",
          "Two pilots at the same time are both heard. FM would give only the stronger one.",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (1)",
        blocks: [L([
          "A two-way radio sends $s(t) = 15\\cos\\big(2\\pi \\cdot 162 \\times 10^6\\,t + 3\\sin(2\\pi \\cdot 800\\,t)\\big)$ V into 50 Ω. The test tone has the amplitude 0.6 V. Find $f_c$, $f_m$, $\\Delta f$, $k_f$, the bandwidth and the transmitted power.",
          "The phase of the voltage at a wind farm falls by 27° in 1.5 s against a 50 Hz reference. Find the frequency at the wind farm. After how many seconds has the phase fallen by one full cycle?",
        ], { ordered: true, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "162 MHz, 800 Hz. $\\Delta f = \\beta f_m = 3 \\times 800 = 2.4$ kHz, $k_f = 2.4/0.6 = 4$ kHz/V. $B_T = 2(2.4 + 0.8) = 6.4$ kHz. $P = 15^2/(2 \\times 50) = 2.25$ W.",
          "The slope is $-27°/1.5 = -18°$ per second, and $-18/360 = -0.05$ Hz: $f = 49.95$ Hz. One cycle: $360/18 = 20$ s.",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (2)",
        blocks: [L([
          "A level sensor at a dam sends a tone by PM: $s(t) = 6\\cos\\big(140\\,000\\pi t + 1.8\\cos(4000\\pi t)\\big)$ V. The tone has the amplitude 1.2 V. Find $f_c$, $f_m$, $k_p$, $\\Delta f$ and the bandwidth. How large may the tone become when the channel is 16 kHz wide?",
          "A concert hall has a free band of 8 MHz. Each wireless microphone uses FM with $\\Delta f = 45$ kHz for sound up to 15 kHz. A gap of 50 kHz must stay free between two microphones. How many microphones can work at the same time?",
        ], { ordered: true, start: 3, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "70 kHz, 2 kHz, $k_p = 1.8/1.2 = 1.5$ rad/V, $\\Delta f = 1.8 \\times 2 = 3.6$ kHz, $B_T = 2(3.6 + 2) = 11.2$ kHz. For 16 kHz: $\\beta = 16/(2 \\times 2) - 1 = 3$ rad, so $A_m = 3/1.5 = 2$ V.",
          "$B_T = 2(45 + 15) = 120$ kHz. $n$ microphones need $120n + 50(n - 1) \\le 8000$ kHz, so $n \\le 8050/170 = 47.4$: 47 microphones.",
        ], { ordered: true, start: 3 })] },

      { kind: "homework", part: P7, title: "Homework (3)",
        blocks: [L([
          "The VCO of a transmitter gives 88.6 MHz at 2 V and 89.0 MHz at 6 V. Which fixed voltage gives $f_c = 88.9$ MHz? Which message amplitude gives $\\Delta f = 60$ kHz? How wide is the signal for music up to 15 kHz?",
          "A repair team uses FM with $\\Delta f = 2.5$ kHz and speech up to 3 kHz. The SNR at the receiver output is 30 dB. Which SNR does $\\Delta f = 5$ kHz give? Does the new signal fit into a channel of 12.5 kHz? The team moves to a hill, and the received power grows by 8 dB. Which SNR does the old signal now have?",
        ], { ordered: true, start: 5, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$k_f = 0.4/4 = 0.1$ MHz/V. Fixed voltage: $2 + 0.3/0.1 = 5$ V. $A_m = 60/100 = 0.6$ V. $B_T = 2(60 + 15) = 150$ kHz.",
          "$20\\log_{10}(5/2.5) = 6$ dB, so 36 dB. $B_T = 2(5 + 3) = 16$ kHz does not fit. With 8 dB more power: 30 + 8 = 38 dB, and the band stays 11 kHz.",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P7, title: "Homework (4)",
        blocks: [L([
          "A modulator gives $\\Delta f = 4$ kHz for a tone of 0.5 V at 1 kHz, and also for a tone of 0.5 V at 2 kHz. Is it FM or PM? Find its sensitivity, and the bandwidth for both tones. What would the other method give for the second tone?",
          "A port needs radio for 30 crane drivers. The cranes have large motors, the radios run on batteries, and the port has 500 kHz of spectrum. Choose AM, FM or PM, give two reasons, and show with numbers that 30 channels fit. Why is wideband FM with $\\Delta f = 75$ kHz not possible?",
        ], { ordered: true, start: 7, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "FM: $\\Delta f$ does not change with $f_m$. $k_f = 4/0.5 = 8$ kHz/V. $B_T = 2(4 + 1) = 10$ kHz and $2(4 + 2) = 12$ kHz. PM keeps $\\beta = 4$: $B_T = 2(4 + 1) \\times 2 = 20$ kHz.",
          "Narrowband FM: the limiter removes the noise of the motors, and the constant height saves the battery. 30 × 12.5 = 375 kHz fits. Wideband, with sound up to 15 kHz: $B_T = 180$ kHz, so only 2 channels fit.",
        ], { ordered: true, start: 7 })] },
    ],
  });
})();
