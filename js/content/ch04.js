/* Chapter 4 - Amplitude Modulation
   The look of Chapters 1 to 3: content 16 pt, text 60 : figure 40 on every slide with a figure
   (the power line carrier link has the picture in the wide column; the figures with sliders are full width).
   Colours: orange = height (voltage, power), blue = time, frequency and bandwidth, purple = phase, green = result.
   In the graphs: black = message, blue = AM signal, orange = envelope and spectral lines, green = output of the receiver.
   One letter, one meaning: A_c, A_m = peak voltages, A = constant of a multiplier, W = highest message frequency,
   B_T = bandwidth of the transmitted signal, eta = power efficiency.
   Example: the problem band with a Find box, then numbered steps. Practice: a word problem only;
   the steps are the instructor's answer. */
(function () {
  const { T, L, M, TB, W, G, F, IMG, SRC, PB, FL, KEY, DEF, DRAW, PARTS, QUICK } = App.B;
  const P1 = "The AM signal", P2 = "Spectrum and bandwidth", P3 = "Power", P4 = "The envelope detector", P5 = "The superheterodyne receiver",
    P6 = "AM without the carrier", P7 = "Choosing an AM method", P8 = "Chapter review", P9 = "Examples to review at home";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, abs = Math.abs, sqrt = Math.sqrt, log10 = Math.log10, tri = App.dsp.tri;
  const { am, env, detected } = App.ch04;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  // show: [[k, n]] = the figure k (from 0) appears with the step n, because it shows a result
  const example = (part, title, given, find, rows, fig, { show = [], ...o } = {}) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b, k) => { const at = show.find((x) => x[0] === k); return at ? F(at[1], b) : b; }), { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });
  // a word problem with visible steps, in class or for reading at home: a figure to draw is shown finished
  const solved = (part, title, problem, rows, fig, o) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b) => (b.type === "draw" ? b.done : b)), { top: [PB(problem)] });
  // Part 9: examples to read at home. They use only what the lecture part teaches. The kicker names the topic
  const home = (topic, hard, x) => Object.assign(x, { part: P9, kicker: "Review at home · " + topic.replace(/^The /, "the ") + (hard ? " · harder" : "") });
  // a practice in class: session n, problem i of m. The steps are the instructor's answer
  const inClass = (n, i, m, x) => Object.assign(x, { kicker: "Practice in class " + n + " · problem " + i + " of " + m });
  // homework: slide n, the first problem has the number start. At most 6 problems in a chapter, about 55 minutes
  const homework = (n, start, problems, answers) => ({ kind: "homework", part: P8, title: "Homework (" + n + ")",
    blocks: [L(problems, { ordered: true, start, style: { display: "flex", flexDirection: "column", gap: "14px" } })], answer: [L(answers, { ordered: true, start })] });
  // a part that disappears is struck out in red, with the reason beside it
  const zero = (tex, note) => "\\,\\textcolor{e03131}{\\cancel{\\textcolor{556270}{" + tex + "}}^{\\;\\text{" + (note || "average = 0") + "}}}";
  // a rule that a step uses, in grey
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 2], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
  const blue = (v) => "<span class='c1'>" + String(v).replace("-", "−") + "</span>";
  const num = (v) => String(Math.round(v * 100) / 100).replace("-", "−");
  const comb = (ls, cls) => ls.map(([f, y]) => ({ f: (x) => (x > f ? y : 0), x: [f, f + 1e-6], n: 2, cls: (cls || "s2") + (ls.length > 9 ? " pl-thin" : "") }));
  // spectral lines [f, height, label] with their values; o.ticks: [f | [f, label]]
  const lineFig = (ls, o) => {
    o = Object.assign({ h: 216, unit: "kHz", name: "Amplitude", cls: "2", t: 72 }, o);
    const m = o.max || Math.max(...ls.map((l) => l[1])), k = m / (o.h - o.t - 40), big = ls.filter((l) => l[1] > 20 * k);
    return W("fnplot", Object.assign({ w: FW, h: o.h, x: o.x, y: [0, m], xaxis: "bottom", yticks: [], grid: false, yaxisLine: false, xlabel: o.unit ? "$f$ (" + o.unit + ")" : "$f$", xlabelAnchor: "bl",
      pad: { l: 24, r: o.unit === "Hz" ? 88 : o.unit ? 100 : 60, t: o.t, b: 40 },
      xticks: (o.ticks || ls.map((l) => l[0])).map((v) => (Array.isArray(v) ? [v[0], blue(v[1])] : [v, blue(v)])),
      stems: [{ x: big.map((l) => l[0]), y: big.map((l) => l[1]), cls: o.cls, arrow: true }],
      curves: comb(ls.filter((l) => !big.includes(l)), "s" + o.cls),
      labels: [[o.x[0], m + o.t * k, o.name, "tl", "c" + o.cls]].concat(ls.map((l) => [l[0], l[1], l[2] != null ? l[2] : num(l[1]), "b", "c" + o.cls])) }, o.more));
  };

  /* ---- signals: one period of the tone is 1 ---- */
  const FC = 16;
  const envLines = (mu, k) => [{ f: (t) => (k || 1) * env(mu)(t), cls: "s2 pl-dash" }, { f: (t) => -(k || 1) * env(mu)(t), cls: "s2 pl-dash" }];
  const amLines = (mu, k, fc) => [{ f: (t) => (k || 1) * am(mu, fc || FC)(t), cls: "s1 pl-thin", n: 3000 }].concat(envLines(mu, k));
  // the spectrum of a voice, u = f/W from 0 to 1; from: the lowest frequency
  const voice = (u, from) => (u < (from || 0) || u > 1 ? 0 : (1 - 0.5 * u) * Math.min(1, (1 - u) / 0.12) * (from ? Math.min(1, (u - from) / 0.05) : 1));
  const band = (f0, w, k, side, from) => (f) => (side && (f - f0) * side < 0 ? 0 : k * voice(abs(f - f0) / w, from));
  // the spectrum of a radio station: a flat block with steep sides
  const station = (f0, w) => (f) => Math.max(0, Math.min(1, (w - abs(f - f0)) / (0.16 * w)));
  // a message with two tones, and its largest value 1
  const m2 = (t) => 0.62 * sin(TAU * t) + 0.38 * sin(2 * TAU * t + 0.8);
  const spec = (h, o) => mini(h, Object.assign({ x: [0, 10], y: [0, 1.25], xlabel: "$f$" }, o));

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7, P8, P9];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part), { style: { gap: "13px" } }), W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 2], y: [-1.7, 1.7], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "04", week: 4, title: "Amplitude Modulation", pt: 16,
    slides: [
      /* ---------------- 1. The AM signal ---------------- */
      divider(P1, { curves: amLines(0.55, 1, 12) }),

      concept(P1, "What amplitude modulation is", DEF([
        ["1", 0, "The message", "A voice, or the value of a sensor. It is slow: at 3 kHz, a good antenna would be 25 km long."],
        ["2", 1, "The carrier", "A fast sine with a constant height. At 1 MHz, the antenna is only 75 m long."],
        ["3", 2, "The AM signal", "The carrier travels through the air, and its height follows the message. The receiver reads the height."],
      ], { rowh: 132, gap: 12 }), [
        mini(136, { curves: [{ f: m2, cls: "s0" }] }),
        mini(136, { curves: [{ f: (t) => cos(TAU * FC * t), cls: "s1 pl-thin", n: 2400 }] }),
        mini(136, { y: [-1.8, 1.8], curves: [{ f: (t) => (1 + 0.65 * m2(t)) * cos(TAU * FC * t), cls: "s1 pl-thin", n: 3000 }, { f: (t) => 1 + 0.65 * m2(t), cls: "s2 pl-dash" }] }),
      ], { top: [T("<b>Amplitude modulation</b> (AM) puts a slow message on a fast carrier.")],
        bottom: [T("A good antenna is a quarter of a wavelength long: $c/(4f) = 3 \\times 10^8/(4 \\times 3000) = 25\\,000$ m for 3 kHz, and $3 \\times 10^8/(4 \\times 10^6) = 75$ m for 1 MHz.")] }),

      concept(P1, "Where AM is used", DEF([
        ["1", 0, "Radio stations", "One strong transmitter serves very many cheap radios. The medium-wave stations in Thailand use 531 to 1602 kHz."],
        ["2", 0, "Aircraft radio", "Pilots and control towers speak on 118 to 137 MHz, everywhere in the world."],
        ["3", 0, "Power companies: power line carrier", "The high-voltage line itself carries speech and protection signals at about 30 to 500 kHz, with a form of AM that saves power and bandwidth."],
      ], { rowh: 158, gap: 14 }), [
        W("amScene", { kind: "broadcast", w: FW, h: 164 }),
        W("amScene", { kind: "aircraft", w: FW, h: 164 }),
        W("amScene", { kind: "line", w: FW, h: 164 }),
      ]),

      concept(P1, "Strengths and limits of AM", DEF([
        ["+", 3, "The receiver is simple", "A diode, a capacitor and a resistor read the height, so the radio is cheap."],
        ["+", 3, "Two signals at once are both heard", "When two pilots speak at the same time, the control tower notices it."],
        ["−", 0, "Noise changes the height", "Lightning and switches are heard in the loudspeaker."],
        ["−", 0, "Much power carries no message", "At least two thirds of the power is in the carrier itself."],
      ], { rowh: 118, gap: 12 }), [
        W("envCircuit", { w: FW, h: 122, c2: false, in: "in", out: "out" }),
        mini(122, { curves: [{ f: (t) => 0.95 * m2(t), cls: "s0" }, { f: (t) => 0.8 * sin(TAU * 1.7 * t + 2), cls: "s4" }] }),
        (() => {
          const hit = (t, c, k) => (t > c && t < c + 0.16 ? k * sin((t - c) * 190) * Math.exp(-(t - c) * 26) : 0);
          const v = (t) => 0.55 * m2(t) + 0.05 * sin(97 * t) + 0.05 * sin(151 * t + 1) + hit(t, 0.52, 1.5) + hit(t, 1.32, 1.3);
          return mini(122, { curves: [{ f: v, cls: "s0 pl-thin", n: 1600 }, { f: (t) => 0.55 * m2(t), cls: "s2 pl-dash" }] });
        })(),
        W("fnplot", { w: FW, h: 122, x: [0, 3], y: [0, 1], xticks: [], yticks: [], grid: false, yaxisLine: false, xaxis: "bottom", pad: { l: 10, r: 40, t: 34, b: 24 },
          curves: [{ f: () => 0.9, x: [0, 2], cls: "s2", fill: "f2", n: 2 }, { f: () => 0.9, x: [2, 3], cls: "s3", fill: "f3", n: 2 }], labels: [[1, 0.45, "carrier, 2/3", "c", "c2"], [2.5, 0.45, "message", "c", "c3"]] }),
      ]),

      concept(P1, "The equation of an AM signal", [
        KEY("s(t) = \\cH{[A_c + m(t)]}\\cos(2\\pi\\cT{f_c}t)"),
        DEF([
          ["$A_c$", 2, "Carrier amplitude, in V", "The height of the carrier without a message"],
          ["$m(t)$", 0, "Message, in V", "It is added to the height $A_c$."],
          ["$f_c$", 1, "Carrier frequency, in Hz", "Much higher than all frequencies of the message"],
          ["- - -", 2, "Envelope: $A_c + m(t)$, in V", "Through the peaks, with the shape of the message"],
        ], { gap: 14 }),
      ], [
        mini(134, { y: [-1.2, 1.9], curves: [{ f: (t) => 0.65 * m2(t), cls: "s0" }], labels: [[0.05, 1.95, "$m(t)$", "tl"]] }),
        mini(134, { y: [-0.4, 2.5], curves: [{ f: (t) => 1 + 0.65 * m2(t), cls: "s2" }, { f: () => 1, n: 2, cls: "sd pl-dash" }], labels: [[0.05, 2.55, "$A_c + m(t)$", "tl", "c2"], [2.03, 1.1, "$A_c$", "l", "c2"]] }),
        mini(134, { y: [-1.75, 3], curves: [{ f: (t) => (1 + 0.65 * m2(t)) * cos(TAU * FC * t), cls: "s1 pl-thin", n: 3000 }, { f: (t) => 1 + 0.65 * m2(t), cls: "s2 pl-dash" }], labels: [[0.05, 3.15, "$s(t)$ and its <span class='c2'>envelope</span>", "tl", "c1"]] }),
        T("This is <b>standard AM</b>, or <b>DSB-LC</b> (double sideband, large carrier)."),
      ], { top: [T("The carrier alone is $A_c\\cos(2\\pi f_ct)$, with a constant height. AM adds the message to this height:")] }),

      concept(P1, "The modulation index", [
        T("The test message is one <b>tone</b>: $m(t) = A_m\\cos(2\\pi f_mt)$, with the peak value $A_m$. The <b>modulation index</b> $\\mu$ compares it with the carrier:"),
        KEY("\\cH{\\mu} = \\dfrac{A_m}{A_c} \\qquad \\text{so } A_m = \\cH{\\mu}A_c"),
        FL([
          ["Signal", "s(t) = [A_c + A_m\\cos(2\\pi\\cT{f_m}t)]\\cos(2\\pi\\cT{f_c}t)"],
          ["Replace", T("Write $\\mu A_c$ for $A_m$:"), "s(t) = [A_c + \\cH{\\mu}A_c\\cos(2\\pi\\cT{f_m}t)]\\cos(2\\pi\\cT{f_c}t)"],
          ["Take out", T("$A_c$ is in both terms of the bracket:")],
        ], { labelw: 108, gap: 12, frag: false }),
        KEY("s(t) = \\cH{A_c}[1 + \\cH{\\mu}\\cos(2\\pi\\cT{f_m}t)]\\cos(2\\pi\\cT{f_c}t)", { tone: "ans" }),
      ], [
        plot({ h: 310, y: [-1.7, 1.95], x: [0, 3.1], xticks: [], yticks: [], grid: false, xlabel: "$t$", ylabel: "$s(t)$", pad: { l: 14, r: 40, t: 24, b: 10 },
          curves: amLines(0.5, 1, 12).map((c) => Object.assign(c, { x: [0, 2] })).concat([{ f: () => 1, n: 2, cls: "sd pl-dash" }, { f: () => 1.5, x: [2, 3.1], n: 2, cls: "sd pl-dash pl-thin" }]), rises: [[2.35, 0, 1, 2, ""], [2.35, 1, 1.5, 0, ""]],
          labels: [[2.45, 0.5, "$A_c$", "l", "c2"], [2.45, 1.25, "$A_m$", "l"]] }),
        T("Here $A_m$ is half of $A_c$: $\\mu = 0.5$, or 50% modulation. For any other message, $\\mu$ is the largest value of $|m(t)|$ divided by $A_c$."),
      ]),

      concept(P1, "Read the index from the envelope", [
        T("On an oscilloscope, you see the envelope $A_c + A_m\\cos(2\\pi f_mt)$. A cosine moves between 1 and −1. Here $A_c = 10$ V and $A_m = 5$ V."),
        FL([
          ["Highest", T("The cosine is 1:"), "\\cH{A_{\\max}} = A_c + A_m = 10 + 5 = \\cH{15}\\ \\text{V}"],
          ["Lowest", T("The cosine is −1:"), "\\cH{A_{\\min}} = A_c - A_m = 10 - 5 = \\cH{5}\\ \\text{V}"],
          ["Add", T("$A_m$ cancels:"), "\\cH{A_{\\max} + A_{\\min}} = 2A_c: \\quad 15 + 5 = 2 \\times 10"],
          ["Subtract", T("$A_c$ cancels:"), "\\cH{A_{\\max} - A_{\\min}} = 2A_m: \\quad 15 - 5 = 2 \\times 5"],
        ], { labelw: 108, gap: 11, frag: false }),
        KEY("\\cH{\\mu} = \\dfrac{A_m}{A_c} = \\dfrac{2A_m}{2A_c} = \\dfrac{\\cH{A_{\\max} - A_{\\min}}}{\\cH{A_{\\max} + A_{\\min}}}", { tone: "ans" }),
      ], [
        plot({ h: 330, y: [-1.7, 1.95], x: [0, 3.35], xticks: [], yticks: [], grid: false, xlabel: "$t$", ylabel: "$s(t)$", pad: { l: 14, r: 40, t: 24, b: 10 },
          curves: amLines(0.5, 1, 12).map((c) => Object.assign(c, { x: [0, 2] })).concat([{ f: () => 1.5, x: [2, 3.35], n: 2, cls: "sd pl-dash pl-thin" }, { f: () => 0.5, x: [1.5, 3.35], n: 2, cls: "sd pl-dash pl-thin" }]), rises: [[2.35, 0, 1.5, 2, ""], [2.95, 0, 0.5, 2, ""]],
          labels: [[2.35, -0.05, "$A_{\\max}$", "t", "c2"], [2.95, -0.05, "$A_{\\min}$", "t", "c2"]] }),
        T("Read both peaks from the screen. The index needs nothing else: $(15 - 5)/(15 + 5) = 10/20 = 0.5$."),
      ]),

      concept(P1, "Three sizes of the message", DEF([
        ["0.5", 3, "Undermodulation: $\\mu < 1$", "The envelope goes from 5 V to 15 V. It has the shape of the message."],
        ["1", 3, "Full modulation: $\\mu = 1$", "The envelope just touches 0 V. This is the largest message without distortion."],
        ["1.5", 2, "Overmodulation: $\\mu > 1$", "$A_c + m(t)$ falls to −5 V, but a height is never negative. The envelope folds up: this is distortion."],
      ], { rowh: 116, gap: 10 }), [0.5, 1, 1.5].map((mu) => mini(118, { y: [-2.7, 2.7], curves: [{ f: am(mu, FC), cls: "s1 pl-thin", n: 3000 }, { f: (t) => abs(env(mu)(t)), cls: "s2 pl-dash", n: 1200 }] })),
        { top: [T("The carrier has 10 V. The tone has 5 V, 10 V and 15 V. The tabs show $\\mu$; dashed: the envelope.")],
          bottom: [T("Many transmitters send nothing while $A_c + m(t)$ is negative. The sharp corners add new frequencies, which disturb the next stations. A <b>limiter</b> in front of the transmitter therefore cuts the loudest peaks.")] }),

      example(P1, "Example: write the equation of an AM signal", "A carrier of <b class='c2'>30 V</b> at <b class='c1'>900 kHz</b>, and a tone of <b class='c2'>18 V</b> at <b class='c1'>2 kHz</b>", "the equation. Is it distorted?", [
        ["Variables", T("$A_c = 30$ V, $f_c = 900$ kHz<br>$A_m = 18$ V, $f_m = 2$ kHz")],
        ["Equation", "\\cH{\\mu} = \\dfrac{A_m}{A_c}", "s(t) = \\cH{A_c}[1 + \\cH{\\mu}\\cos(2\\pi\\cT{f_m}t)]\\cos(2\\pi\\cT{f_c}t)"],
        ["Substitute", "\\cH{\\mu} = \\dfrac{18}{30}, \\;\\; 2\\pi \\times \\cT{2000}, \\;\\; 2\\pi \\times \\cT{900\\,000}"],
        ["Calculate", "\\cH{\\mu = 0.6}, \\;\\; \\cT{4000\\pi}, \\;\\; \\cT{1\\,800\\,000\\pi}\\ \\text{rad/s}"],
        ["ans", T("$s(t) = 30[1 + 0.6\\cos(4000\\pi t)]$<br>$\\times \\cos(1\\,800\\,000\\pi t)$ V<br>Not distorted, because $\\mu < 1$")],
      ], [plot({ h: 300, x: [0, 1], y: [-54, 62], xticks: [0, 0.5, 1], yticks: [[-48, "−48"], [-12, "−12"], [12, "12"], [48, "48"]], xlabel: "$t$ (ms)", ylabel: "$s(t)$ (V)", grid: false,
        curves: [{ f: (t) => 30 * am(0.6, 14)(2 * t), cls: "s1 pl-thin", n: 3000 }, { f: (t) => 30 * env(0.6)(2 * t), cls: "s2 pl-dash" }, { f: (t) => -30 * env(0.6)(2 * t), cls: "s2 pl-dash" }] }),
      T("The peaks are 30 + 18 = 48 V<br>and 30 − 18 = 12 V.")], { gap: 16, show: [[0, 5], [1, 5]] }),

      example(P1, "Example: read an oscilloscope", "The screen shows peak-to-peak voltages: at most <b class='c2'>36 V</b>, at least <b class='c2'>12 V</b>.", "$\\mu$, $A_c$ and $A_m$", [
        ["Variables", T("A peak is half of the peak-to-peak value:<br>$A_{\\max} = 18$ V, $A_{\\min} = 6$ V")],
        ["Equation", "\\cH{\\mu} = \\dfrac{A_{\\max} - A_{\\min}}{A_{\\max} + A_{\\min}}, \\quad \\cH{A_c} = \\dfrac{A_{\\max} + A_{\\min}}{2}"],
        ["Substitute", "\\cH{\\mu} = \\dfrac{18 - 6}{18 + 6}, \\qquad \\cH{A_c} = \\dfrac{18 + 6}{2}"],
        ["Calculate", "\\cH{\\mu = 0.5}, \\quad \\cH{A_c = 12}\\ \\text{V}, \\quad \\cH{A_m} = \\cH{\\mu A_c = 6}\\ \\text{V}"],
        ["ans", T("$\\mu = 0.5$, $A_c = 12$ V, $A_m = 6$ V")],
      ], [plot({ h: 310, y: [-20, 24], x: [0, 3.2], xticks: [], yticks: [], grid: false, xlabel: "$t$", ylabel: "$s(t)$", pad: { l: 14, r: 40, t: 24, b: 10 },
        curves: amLines(0.5, 12, 12).map((c) => Object.assign(c, { x: [0, 2] })).concat([18, -18, 6, -6].map((v) => ({ f: () => v, x: [abs(v) > 9 ? 2 : 1.5, 3.2], n: 2, cls: "sd pl-dash pl-thin" }))), rises: [[2.35, -18, 18, 2, ""], [2.95, -6, 6, 2, ""]], labels: [[2.35, 18.6, "36 V", "b", "c2"], [2.95, 6.6, "12 V", "b", "c2"]] }),
      T("The peak-to-peak values give the same index: (36 − 12)/(36 + 12) = 0.5.")], { gap: 16 }),

      solved(P1, "Example: three sensors on one carrier (1): the peak", "Two sensors of a pump station share one AM transmitter. They give the tones $6\\cos(800\\pi t)$ V and $3\\cos(2400\\pi t)$ V. A third sensor would add $5\\cos(4000\\pi t)$ V. What is the largest value of $|m(t)|$ with two sensors, and with three?", [
        ["At 1.25 ms", T("In the figure, all three tones are lowest here:<br>$800\\pi \\times 0.00125 = \\pi$<br>$2400\\pi \\times 0.00125 = 3\\pi$<br>$4000\\pi \\times 0.00125 = 5\\pi$")],
        ["Cosines", "\\cos\\pi = -1, \\quad \\cos 3\\pi = -1, \\quad \\cos 5\\pi = -1", T("The three peaks come together, so they add.")],
        ["Two", "m = -6 - 3 = -9\\ \\text{V}, \\qquad |m| = \\cH{9}\\ \\text{V}"],
        ["Three", "m = -6 - 3 - 5 = -14\\ \\text{V}, \\qquad |m| = \\cH{14}\\ \\text{V}"],
        ["ans", T("9 V with two sensors, 14 V with three")],
      ], [[6, 1, "sensor 1: 6 V"], [3, 3, "sensor 2: 3 V"], [5, 5, "sensor 3: 5 V"]].map(([a, k, name], j) => plot({ h: j < 2 ? 112 : 154, x: [0, 2], y: [-7, 14], xticks: j < 2 ? [] : [[0.5, "1.25"]], yticks: [], grid: false, xaxis: j < 2 ? "zero" : "bottom", xlabel: j < 2 ? "" : "$t$ (ms)", ylabel: "", pad: { l: 14, r: 88, t: 26, b: j < 2 ? 4 : 42 }, curves: [{ f: (t) => a * cos(k * TAU * t), cls: "s0", n: 1000 }], vlines: [[0.5, "s2 pl-dash"]], dots: [[0.5, -a, "f2 s2"]], labels: [[0.62, 15.5, name, "tl"]] })), { gap: 9 }),

      solved(P1, "Example: three sensors on one carrier (2): the index", "The transmitter of the pump station has a carrier of 12 V. The largest value of $|m(t)|$ is 9 V with two sensors, and 14 V with three. Is the signal distorted with two sensors, and with three? Which carrier amplitude do three sensors need?", [
        ["Equation", "\\cH{\\mu} = \\dfrac{\\text{largest } |m(t)|}{A_c}"],
        ["Two", "\\cH{\\mu} = \\dfrac{9}{12} = \\cH{0.75} < 1: \\;\\text{ not distorted}"],
        ["Three", "\\cH{\\mu} = \\dfrac{14}{12} = \\cH{1.17} > 1: \\;\\text{ overmodulated}"],
        ["Carrier", T("Without distortion, $\\mu$ is at most 1:"), "\\dfrac{14}{A_c} \\le 1 \\;\\;\\Rightarrow\\;\\; A_c \\ge 14\\ \\text{V}"],
        ["ans", T("Two sensors: no distortion. Three sensors need 14 V.")],
      ], [[9, "two sensors: $12 + m(t)$", (t) => 12 + 6 * cos(TAU * t) + 3 * cos(3 * TAU * t)], [14, "three sensors: $12 + m(t)$", (t) => 12 + 6 * cos(TAU * t) + 3 * cos(3 * TAU * t) + 5 * cos(5 * TAU * t)]].map(([v, name, f]) => plot({ h: 188, x: [0, 2], y: [-4, 34], xticks: [], yticks: [[12 - v, String(12 - v).replace("-", "−")]], grid: false, xaxis: "zero", xlabel: "$t$", ylabel: name, pad: { l: 44, r: 50, t: 30, b: 6 }, curves: [{ f, cls: "s2", n: 1200 }], dots: [[0.5, 12 - v, "f2 s2"]] })), { gap: 14 }),

      /* ---------------- 2. Spectrum and bandwidth ---------------- */
      divider(P2, { x: [0, 10], y: [0, 1.4], curves: [{ f: band(5.5, 3, 0.6), cls: "s2", fill: "f2", n: 1600 }], stems: [{ x: [5.5], y: [1.15], cls: "1", arrow: true }] }),

      concept(P2, "Where the sidebands come from", [
        T("The message is one tone at $f_m$. Which frequencies are in the AM signal? The figure has a carrier of 10 V at 20 kHz and a tone of 6 V at 2 kHz."),
        FL([
          ["Signal", "s(t) = [A_c + A_m\\cos(2\\pi\\cT{f_m}t)]\\cos(2\\pi\\cT{f_c}t)"],
          ["Expand", "= A_c\\cos(2\\pi\\cT{f_c}t) + A_m\\cos(2\\pi\\cT{f_m}t)\\cos(2\\pi\\cT{f_c}t)"],
          ["Rule", "\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"],
          ["Put in", T("With $a = 2\\pi f_ct$ and $b = 2\\pi f_mt$, the second term is"), "\\cH{\\tfrac{A_m}{2}}\\cos(2\\pi\\cT{(f_c - f_m)}t) + \\cH{\\tfrac{A_m}{2}}\\cos(2\\pi\\cT{(f_c + f_m)}t)"],
        ], { labelw: 90, gap: 18, frag: false }),
        KEY("\\text{three waves: at } \\cT{f_c}, \\text{ at } \\cT{f_c - f_m} \\text{ and at } \\cT{f_c + f_m}", { tone: "ans" }),
      ], [
        mini(116, { y: [-1.15, 2], curves: [{ f: (t) => cos(TAU * FC * t), cls: "s1 pl-thin", n: 2400 }], labels: [[0.05, 2.2, "$A_c = 10$ V at $f_c = 20$ kHz", "tl"]] }),
        mini(116, { y: [-1.15, 2], curves: [{ f: (t) => 0.3 * cos(TAU * (FC - 1) * t), cls: "s1 pl-thin", n: 2400 }], labels: [[0.05, 2.2, "$A_m/2 = 3$ V at $20 - 2 = 18$ kHz", "tl"]] }),
        mini(116, { y: [-1.15, 2], curves: [{ f: (t) => 0.3 * cos(TAU * (FC + 1) * t), cls: "s1 pl-thin", n: 2400 }], labels: [[0.05, 2.2, "$A_m/2 = 3$ V at $20 + 2 = 22$ kHz", "tl"]] }),
        mini(140, { y: [-1.75, 2.9], curves: amLines(0.6), labels: [[0.05, 3.1, "their sum: the AM signal", "tl"]] }),
      ]),

      concept(P2, "The three lines of an AM signal", [
        DEF([
          ["$A_c$", 2, "Carrier line at $f_c$", "It has the full height $A_c$, with and without a message."],
          ["$\\tfrac{A_m}{2}$", 2, "Two side lines at $f_c - f_m$ and $f_c + f_m$", "Each one has half of the message. With $A_m = \\mu A_c$, the height is $\\mu A_c/2$."],
          ["$2f_m$", 1, "Bandwidth", "From the lowest to the highest line: $(f_c + f_m) - (f_c - f_m) = 2f_m$"],
        ], { gap: 16 }),
        T("The figure shows a carrier of 10 V and a tone of 6 V. Each side line is $6/2 = 3$ V high."),
        T("The carrier line does not change when somebody speaks. Only the side lines carry the message."),
      ], plot({ h: 400, x: [6.6, 13.2], y: [0, 12.6], xaxis: "bottom", yaxisLine: false, xticks: [[8, "$f_c - f_m$"], [10, "$f_c$"], [12, "$f_c + f_m$"]], yticks: [], grid: false, xlabel: "$f$", pad: { l: 14, r: 50, t: 20, b: 42 }, stems: [{ x: [8, 10, 12], y: [3, 10, 3], cls: "2", arrow: true }], spans: [[8, 12, 1.4, 1, ""]],
          labels: [[6.6, 13, "one-sided spectrum (V)", "tl"], [8, 3.2, "3", "b", "c2"], [10, 10.2, "10", "b", "c2"], [12, 3.2, "3", "b", "c2"], [10.15, 1.6, "$2f_m$", "bl", "c1"]] })),

      concept(P2, "The bandwidth of an AM signal", [
        T("A voice has many tones, up to the highest frequency $W$. Their side lines form two <b>sidebands</b>."),
        DEF([
          ["USB", 2, "Upper sideband: $f_c$ to $f_c + W$", "The spectrum of the message, moved up by $f_c$"],
          ["LSB", 2, "Lower sideband: $f_c - W$ to $f_c$", "The same message, in mirror image"],
          ["$B_T$", 1, "Bandwidth of the transmitted signal", "From the lowest to the highest frequency"],
        ], { gap: 14 }),
        KEY("\\cT{B_T} = \\cT{(f_c + W)} - \\cT{(f_c - W)} = \\cT{2W}"),
        T("A medium-wave station has a channel of 9 kHz. Its audio must therefore stop at $W = 9/2 = 4.5$ kHz."),
      ], [
        plot({ h: 236, x: [0, 10], y: [0, 1.4], xaxis: "bottom", xticks: [[0, "0"], [2.6, "$W$"]], yticks: [], grid: false, xlabel: "$f$", ylabel: "the message", pad: { l: 14, r: 44, t: 24, b: 42 }, curves: [{ f: band(0, 2.6, 1), cls: "s0", fill: "f0", n: 1600 }] }),
        plot({ h: 270, x: [0, 10], y: [-0.25, 1.75], xaxis: "zero", xticks: [[3.4, "$f_c - W$"], [8.6, "$f_c + W$"]], yticks: [], grid: false, xlabel: "$f$", ylabel: "the AM signal", pad: { l: 14, r: 44, t: 24, b: 42 }, curves: [{ f: band(6, 2.6, 0.7), cls: "s2", fill: "f2", n: 1600 }], stems: [{ x: [6], y: [1.3], cls: "2", arrow: true }],
          spans: [[3.4, 8.6, -0.14, 1, ""]], labels: [[6.35, 1.2, "carrier", "l", "c2"], [4.1, 0.66, "LSB", "br", "c2"], [7.9, 0.66, "USB", "bl", "c2"]] }),
      ]),

      { kind: "visual", part: P2, title: "AM in time and in frequency",
        blocks: [
          T("Carrier 10 V at 20 kHz, tone 2 kHz, $\\mu = 0.6$: each side line is $0.6 \\times 10/2 = 3$ V high. On the website, sliders change $\\mu$ (the side lines grow) and $f_m$ (they move apart)."),
          W("amSpec", { mu: 0.6, fm: 2 }),
        ] },

      example(P2, "Example: from the equation to the spectrum", "$s(t) = 50[1 + 0.6\\cos(6000\\pi t)]\\cos(1\\,620\\,000\\pi t)$ V", "the lines and $B_T$", [
        ["Variables", T("$A_c = 50$ V and $\\mu = 0.6$. The number in front of $t$ is $2\\pi f$. Divide it by $2\\pi$:"), "\\cT{f_m} = 6000\\pi/2\\pi = \\cT{3}\\ \\text{kHz}", "\\cT{f_c} = 1\\,620\\,000\\pi/2\\pi = \\cT{810}\\ \\text{kHz}"],
        ["Equation", "\\text{side lines: } \\cH{\\mu A_c/2} \\;\\text{at}\\; \\cT{f_c \\pm f_m}, \\quad \\cT{B_T = 2f_m}"],
        ["Substitute", "\\cH{0.6 \\times 50/2} \\;\\text{at}\\; \\cT{810 \\pm 3}, \\quad \\cT{B_T} = 2 \\times \\cT{3}"],
        ["Calculate", "\\cH{15}\\ \\text{V at}\\ \\cT{807} \\text{ and } \\cT{813}\\ \\text{kHz}"],
        ["ans", T("50 V at 810 kHz, and 15 V at 807 and 813 kHz. $B_T = 6$ kHz")],
      ], lineFig([[807, 15], [810, 50], [813, 15]], { h: 310, x: [805, 815], name: "Amplitude (V)" }), { gap: 12, show: [[0, 4]] }),

      solved(P2, "Example: music on medium wave", "A medium-wave station sends on 702 kHz. The next stations are on 693 and 711 kHz, with audio up to 4.5 kHz. The manager wants to send music with frequencies up to 7 kHz. Draw the band of the station between its neighbours. How many kilohertz overlap on each side? What must the engineer do?", [
        ["Equation", T("The band goes from $f_c - W$ to $f_c + W$.")],
        ["Music", "\\cT{702 - 7 = 695}\\ \\text{kHz} \\;\\text{ to }\\; \\cT{702 + 7 = 709}\\ \\text{kHz}"],
        ["Others", T("The lower station ends at $693 + 4.5 = 697.5$ kHz.<br>The upper station starts at $711 - 4.5 = 706.5$ kHz.")],
        ["Overlap", "697.5 - 695 = \\cR{2.5}, \\quad 709 - 706.5 = \\cR{2.5}"],
        ["ans", T("2.5 kHz on each side. A filter must stop the audio at 4.5 kHz.")],
      ], (() => {
        const ax = { h: 270, x: [686, 718], y: [0, 1.5], xaxis: "bottom", xticks: [693, 702, 711].map((v) => [v, blue(v)]), yticks: [], grid: false, yaxisLine: false, xlabel: "kHz", pad: { l: 14, r: 62, t: 24, b: 42 } };
        const others = [693, 711].map((f0) => ({ f: station(f0, 4.5), cls: "sd", fill: "fd", n: 1200 }));
        return F(4, plot(Object.assign({ curves: others.concat([{ f: (f) => 0.8 * station(702, 7)(f), cls: "s2", fill: "f2", n: 1200 }]), spans: [[706.5, 709, 1.15, 5, ""], [695, 697.5, 1.15, 5, ""]], labels: [[707.75, 1.2, "2.5", "b", "c5"], [696.25, 1.2, "2.5", "b", "c5"]] }, ax)));
      })(), { gap: 15 }),

      QUICK(P2, "read an AM signal", [
        ["$s(t) = 20[1 + 0.5\\cos(4000\\pi t)]\\cos(200\\,000\\pi t)$ V. Find $f_c$, $f_m$ and $\\mu$.", "\\cT{f_c} = \\dfrac{200\\,000\\pi}{2\\pi} = 100\\,000\\ \\text{Hz} = \\cT{100}\\ \\text{kHz}", "\\cT{f_m} = \\dfrac{4000\\pi}{2\\pi} = \\cT{2}\\ \\text{kHz}, \\qquad \\cH{\\mu} = \\cH{0.5}"],
        ["Find the side lines and the bandwidth of the same signal.", "\\text{size: } \\; \\dfrac{\\cH{\\mu A_c}}{2} = \\dfrac{0.5 \\times 20}{2} = \\cH{5}\\ \\text{V}", "\\text{at } \\; \\cT{100 \\pm 2} = \\cT{98}\\ \\text{and}\\ \\cT{102}\\ \\text{kHz}", "\\cT{B_T} = \\cT{2f_m} = 2 \\times 2 = \\cT{4}\\ \\text{kHz}"],
        ["The envelope moves between 4 V and 16 V. Find $\\mu$, $A_c$ and $A_m$.", "\\cH{\\mu} = \\dfrac{16 - 4}{16 + 4} = \\dfrac{12}{20} = \\cH{0.6}", "A_c = \\dfrac{16 + 4}{2} = \\cH{10}\\ \\text{V}", "A_m = \\cH{\\mu}A_c = 0.6 \\times 10 = \\cH{6}\\ \\text{V}"],
        ["A carrier of 10 V gets a tone of 12 V. Is the signal distorted?", "\\cH{\\mu} = \\dfrac{A_m}{A_c} = \\dfrac{12}{10} = \\cH{1.2}", T("Yes. The index is larger than 1: overmodulation.")],
      ]),

      inClass(1, 1, 2, practice(P2, "Practice: the test of an aircraft transmitter", "A technician tests the 121.5 MHz radio of an aircraft with a tone. On the oscilloscope, each square is 10 V high and 0.1 ms wide. The fast carrier looks like a filled area. Write the equation of the signal. The test asks for 80% modulation: which tone amplitude does the radio need?", [
        ["Read", T("$A_{\\max} = 50$ V, $A_{\\min} = 10$ V, one period of the tone: 5 squares $= 0.5$ ms")],
        ["Index", "\\cH{\\mu} = \\dfrac{A_{\\max} - A_{\\min}}{A_{\\max} + A_{\\min}} = \\dfrac{50 - 10}{50 + 10} = \\cH{0.667}"],
        ["Carrier", "\\cH{A_c} = \\dfrac{A_{\\max} + A_{\\min}}{2} = \\dfrac{50 + 10}{2} = \\cH{30}\\ \\text{V}"],
        ["Tone", "\\cT{f_m} = 1/(0.5\\ \\text{ms}) = \\cT{2}\\ \\text{kHz}, \\quad 2\\pi\\cT{f_m} = \\cT{4000\\pi}"],
        ["Needed", "\\cH{A_m} = \\mu A_c = 0.8 \\times 30 = \\cH{24}\\ \\text{V}"],
        ["ans", T("$30[1 + 0.667\\cos(4000\\pi t)]$<br>$\\times \\cos(243 \\times 10^6\\pi t)$ V. Needed: 24 V")],
      ], plot({ h: 330, x: [0, 1], y: [-60, 60], xticks: Array.from({ length: 11 }, (_, k) => [k / 10, ""]), yticks: Array.from({ length: 13 }, (_, k) => [10 * k - 60, ""]), xlabel: "$t$", pad: { l: 14, r: 42, t: 20, b: 14 },
        curves: [{ f: (t) => 30 + 20 * cos(2 * TAU * t), cls: "s1", fill: "f1" }, { f: (t) => -30 - 20 * cos(2 * TAU * t), cls: "s1", fill: "f1" }] }), { gap: 11 })),

      inClass(1, 2, 2, practice(P2, "Practice: an unknown station", "An inspector measures the signal of a radio station near a border. The spectrum analyser shows the three lines in the figure. The licence allows frequencies up to 4.5 kHz away from the carrier. Find the modulation index and the bandwidth, and write the equation. Does the station keep to its licence?", [
        ["Read", T("$A_c = 40$ V at 1206 kHz<br>Side lines: 14 V at 1201 and 1211 kHz")],
        ["Index", "\\cH{\\dfrac{\\mu A_c}{2} = 14} \\;\\Rightarrow\\; \\cH{\\mu} = \\dfrac{2 \\times 14}{40} = \\cH{0.7}"],
        ["Tone", "\\cT{f_m} = 1211 - 1206 = \\cT{5}\\ \\text{kHz}, \\;\\; \\cT{B_T} = 2f_m"],
        ["ans", T("$40[1 + 0.7\\cos(10\\,000\\pi t)]$<br>$\\times \\cos(2\\,412\\,000\\pi t)$ V, $B_T = 10$ kHz<br>No: the side lines are 5 kHz away.")],
      ], lineFig([[1201, 14], [1206, 40], [1211, 14]], { h: 300, x: [1197, 1215], name: "Amplitude (V)" }), { gap: 14 })),

      /* ---------------- 3. Power ---------------- */
      divider(P3, { x: [0.4, 3.6], y: [0, 1.3], curves: [[1, 0.25], [2, 1], [3, 0.25]].map(([x, v]) => ({ f: () => v, x: [x - 0.32, x + 0.32], cls: "s2", fill: "f2", n: 2 })) }),

      concept(P3, "The power of each line", [
        T("Each line is a sinusoid with a peak value $V$. The RMS value gives its power in a resistance $R$:"),
        FL([
          ["One line", "V_{\\text{rms}} = \\dfrac{V}{\\sqrt{2}}, \\qquad \\cH{P} = \\dfrac{V_{\\text{rms}}^2}{R} = \\dfrac{V^2}{2R}"],
          ["Carrier", T("Put in $V = A_c$:"), "\\cH{P_c} = \\dfrac{A_c^2}{2R}"],
          ["Side line", T("Put in $V = \\mu A_c/2$, and square it:"), "\\dfrac{(\\mu A_c/2)^2}{2R} = \\dfrac{\\mu^2A_c^2}{4 \\times 2R} = \\dfrac{\\mu^2}{4} \\times \\dfrac{A_c^2}{2R}"],
        ], { labelw: 108, gap: 14, frag: false }),
        KEY("\\text{one side line: } \\dfrac{\\cH{\\mu^2}}{4}\\cH{P_c}", { tone: "ans" }),
      ], [
        plot({ h: 380, x: [0.3, 3.7], y: [0, 1.32], xticks: [[1, "LSB"], [2, "carrier"], [3, "USB"]], yticks: [], grid: false, ylabel: "Power at $\\mu = 1$", xaxis: "bottom", pad: { l: 20, r: 40, t: 46, b: 42 },
          curves: [[1, 0.25], [2, 1], [3, 0.25]].map(([x, v]) => ({ f: () => v, x: [x - 0.32, x + 0.32], cls: "s2", fill: "f2", n: 2 })), labels: [[1, 0.26, "$\\tfrac{1}{4}P_c$", "b", "c2"], [2, 1.01, "$P_c$", "b", "c2"], [3, 0.26, "$\\tfrac{1}{4}P_c$", "b", "c2"]] }),
        T("At $\\mu = 1$, one side line has $1^2/4$ of the carrier power."),
      ]),

      concept(P3, "The total power", [
        T("The frequencies differ, so the powers add."),
        FL([
          ["Both", "2 \\times \\dfrac{\\cH{\\mu^2}}{4}\\cH{P_c} = \\dfrac{\\cH{\\mu^2}}{2}\\cH{P_c}"],
          ["Add", "\\cR{P_T} = \\cH{P_c} + \\dfrac{\\cH{\\mu^2}}{2}\\cH{P_c}"],
          ["Take out", T("$P_c$ is in both terms:")],
        ], { labelw: 120, gap: 16, frag: false }),
        KEY("\\cR{P_T} = \\cH{P_c}\\left(1 + \\dfrac{\\cH{\\mu^2}}{2}\\right)", { tone: "ans" }),
        T("The carrier power $P_c$ is the same for every $\\mu$. A larger message adds power only to the sidebands."),
        T("At $\\mu = 1$, the total is $1 + 1^2/2 = 1.5$ times the carrier power."),
      ], plot({ h: 420, x: [0.42, 3.58], y: [0, 1.75], xticks: [[1, "$\\mu = 0$"], [2, "$\\mu = 0.5$"], [3, "$\\mu = 1$"]], yticks: [], grid: false, ylabel: "Total power", xaxis: "bottom", pad: { l: 20, r: 40, t: 40, b: 42 },
          curves: [1, 2, 3].map((x) => ({ f: () => 1, x: [x - 0.45, x + 0.45], cls: "s2", fill: "f2", n: 2 })).concat([[2, 1.125], [3, 1.5]].map(([x, v]) => ({ f: () => v, base: 1, x: [x - 0.45, x + 0.45], cls: "s3", fill: "f3", n: 2 }))),
          labels: [[1, 0.5, "carrier", "c", "c2"], [2, 0.5, "carrier", "c", "c2"], [3, 0.5, "carrier", "c", "c2"], [3, 1.25, "sidebands", "c", "c3"], [1, 1.01, "$P_c$", "b"], [2, 1.14, "$1.125P_c$", "b"], [3, 1.51, "$1.5P_c$", "b"]] })),

      concept(P3, "Power efficiency", [
        T("Only the two sidebands carry the message. The <b>power efficiency</b> $\\eta$ is their part of the total power."),
        FL([
          ["Divide", "\\cR{\\eta} = \\dfrac{\\text{sidebands}}{\\text{total}} = \\dfrac{(\\mu^2/2)\\,\\cancel{P_c}}{\\cancel{P_c}\\,(1 + \\mu^2/2)}"],
          ["Times 2", T("Multiply the top and the bottom by 2:")],
        ], { labelw: 96, gap: 12, frag: false }),
        KEY("\\cR{\\eta} = \\dfrac{\\cH{\\mu^2}}{2 + \\cH{\\mu^2}}", { tone: "ans" }),
        DEF([
          ["1", 2, "Full modulation: $\\eta = 1/(2 + 1) = 33$%", "Two thirds of the power is in the carrier."],
          ["0.3", 2, "Speech: $\\eta = 0.3^2/(2 + 0.3^2) = 4$%", "Speech is loud only for short moments, so its average $\\mu$ is small, for example 0.3."],
        ], { gap: 10 }),
      ], [plot({ h: 380, x: [0, 1.05], y: [0, 40], xticks: [0, [0.3, "0.3"], 1], yticks: [0, 10, 20, 30], xlabel: "$\\mu$", ylabel: "$\\eta$ (%)", pad: { l: 58, r: 48, t: 34, b: 42 },
        curves: [{ f: (u) => 100 * u * u / (2 + u * u), cls: "s3" }], dots: [[1, 33.33, "f3 s3"], [0.3, 4.31, "f3 s3"]], labels: [[0.96, 34.4, "33%", "br", "c3"], [0.29, 6, "4%", "b", "c3"]] }),
        T("A radio station accepts this loss: one large carrier makes very many receivers simple.")]),

      example(P3, "Example: the power in an antenna", "A carrier of <b class='c2'>60 V</b> and a tone of <b class='c2'>45 V</b>, in an antenna of <b>50 Ω</b>", "$P_T$ and $\\eta$", [
        ["Variables", T("$A_c = 60$ V, $A_m = 45$ V, $R = 50$ Ω")],
        ["Index", "\\cH{\\mu} = \\dfrac{A_m}{A_c} = \\dfrac{45}{60} = \\cH{0.75}, \\qquad \\cH{\\mu^2} = 0.5625"],
        ["Carrier", "\\cH{P_c} = \\dfrac{A_c^2}{2R} = \\dfrac{60^2}{2 \\times 50} = \\dfrac{3600}{100} = \\cH{36}\\ \\text{W}"],
        ["Total", "\\cR{P_T} = \\cH{P_c}\\left(1 + \\dfrac{\\cH{\\mu^2}}{2}\\right) = 36\\left(1 + \\dfrac{0.5625}{2}\\right)", "\\cR{P_T} = 36 \\times 1.281 = \\cR{46.1}\\ \\text{W}"],
        ["Efficiency", "\\cR{\\eta} = \\dfrac{\\cH{\\mu^2}}{2 + \\cH{\\mu^2}} = \\dfrac{0.5625}{2 + 0.5625} = \\dfrac{0.5625}{2.5625} = \\cR{0.22}"],
        ["ans", T("46.1 W, but only $46.1 - 36 = 10.1$ W (22%) carries the message.")],
      ], plot({ h: 320, x: [0.3, 3.7], y: [0, 43], xticks: [[1, "LSB"], [2, "carrier"], [3, "USB"]], yticks: [], grid: false, ylabel: "Power (W)", xaxis: "bottom", pad: { l: 20, r: 40, t: 46, b: 42 },
        curves: [[1, 5.0625], [2, 36], [3, 5.0625]].map(([x, v]) => ({ f: () => v, x: [x - 0.32, x + 0.32], cls: "s2", fill: "f2", n: 2 })), labels: [[1, 5.6, "5.06", "b", "c2"], [2, 36.4, "36", "b", "c2"], [3, 5.6, "5.06", "b", "c2"]] }), { gap: 12, show: [[0, 4]] }),

      example(P3, "Example: the largest message for a power limit", "A carrier of <b class='c2'>40 V</b> in <b>50 Ω</b>. The amplifier gives at most <b class='c2'>19 W</b>.", "the largest $\\mu$ and $A_m$", [
        ["Carrier", "\\cH{P_c} = \\dfrac{A_c^2}{2R} = \\dfrac{40^2}{2 \\times 50} = \\cH{16}\\ \\text{W}"],
        ["Total", "\\cR{P_T} = \\cH{P_c}\\left(1 + \\dfrac{\\cH{\\mu^2}}{2}\\right): \\quad \\cR{19} = \\cH{16}\\left(1 + \\dfrac{\\cH{\\mu^2}}{2}\\right)"],
        ["Divide", "19/16 = 1.1875 = 1 + \\dfrac{\\cH{\\mu^2}}{2}"],
        ["Subtract", "0.1875 = \\dfrac{\\cH{\\mu^2}}{2} \\;\\to\\; \\cH{\\mu^2} = 0.375"],
        ["Root", "\\cH{\\mu} = \\sqrt{0.375} = \\cH{0.612}"],
        ["Message", "\\cH{A_m} = \\cH{\\mu}A_c = 0.612 \\times 40 = \\cH{24.5}\\ \\text{V}"],
        ["ans", T("$\\mu = 0.612$ and $A_m = 24.5$ V, at most")],
      ], plot({ h: 320, x: [0, 1.05], y: [14, 25.5], xticks: [0, [0.612, "0.612"], 1], yticks: [[16, "16"], [19, "19"], [24, "24"]], xaxis: "bottom", xlabel: "$\\mu$", ylabel: "$P_T$ (W)", pad: { l: 58, r: 48, t: 34, b: 42 },
        curves: [{ f: (u) => 16 * (1 + u * u / 2), cls: "s2" }, { f: () => 19, n: 2, cls: "s3 pl-dash" }], dots: [[0.6124, 19, "f2 s2"]], labels: [[0.05, 19.2, "limit", "bl", "c3"]] }), { labelw: 112, gap: 16, show: [[0, 5]] }),

      QUICK(P3, "the power of an AM signal", [
        ["A carrier has 100 V in 50 Ω. Find its power.", "\\cH{P_c} = \\dfrac{A_c^2}{2R} = \\dfrac{100^2}{2 \\times 50} = \\cH{100}\\ \\text{W}"],
        ["$P_c = 100$ W and $\\mu = 0.6$. Find the total power.", "\\cR{P_T} = \\cH{P_c}\\Big(1 + \\dfrac{\\cH{\\mu^2}}{2}\\Big) = 100\\Big(1 + \\dfrac{0.36}{2}\\Big)", "= 100 \\times 1.18 = \\cR{118}\\ \\text{W}"],
        ["Find the power of one sideband, in W and in dBm.", "\\dfrac{\\cH{\\mu^2}}{4}\\cH{P_c} = \\dfrac{0.36}{4} \\times 100 = \\cH{9}\\ \\text{W} = 9000\\ \\text{mW}", "10\\log_{10}9000 = 10 \\times 3.95 = \\cH{39.5}\\ \\text{dBm}"],
        ["Find the power efficiency for $\\mu = 0.6$.", "\\cR{\\eta} = \\dfrac{\\cH{\\mu^2}}{2 + \\cH{\\mu^2}} = \\dfrac{0.36}{2.36} = 0.153", "\\cR{\\eta} = \\cR{15.3\\%}"],
      ]),

      inClass(2, 1, 3, practice(P3, "Practice: the ammeter at the antenna (1): the index", "The antenna of a radio station has 50 Ω. Its ammeter shows 14.0 A RMS without a message and 15.4 A RMS with a test tone. Find the modulation index and the power in the sidebands.", [
        ["Variables", T("$I_c = 14.0$ A: carrier. $I_T = 15.4$ A: with tone")],
        ["Equation", T("Use $P = I^2R$ for the total and for the carrier:"), "\\dfrac{\\cR{P_T}}{\\cH{P_c}} = \\dfrac{I_T^2\\,\\cancel{R}}{I_c^2\\,\\cancel{R}} = 1 + \\dfrac{\\cH{\\mu^2}}{2}"],
        ["Ratio", "15.4^2/14.0^2 = 237.2/196 = 1.21"],
        ["Index", "\\cH{\\mu^2}/2 = 1.21 - 1 = 0.21, \\;\\; \\cH{\\mu} = \\sqrt{2 \\times 0.21} = \\cH{0.648}"],
        ["Carrier", "\\cH{P_c} = I_c^2R = 14.0^2 \\times 50 = \\cH{9800}\\ \\text{W}"],
        ["Sidebands", "\\cH{\\mu^2}/2 \\times \\cH{P_c} = 0.21 \\times 9800 = \\cH{2060}\\ \\text{W}"],
        ["ans", T("$\\mu = 0.648$, and 2.06 kW in the sidebands")],
      ], W("amScene", { kind: "station", meter: "A", label: "50 Ω", w: FW, h: 230 }), { labelw: 112, gap: 9 })),

      inClass(2, 2, 3, practice(P3, "Practice: the ammeter at the antenna (2): the limit", "The ammeter of the same radio station shows 14.0 A RMS without a message. The engineer wants to raise the tone until the meter shows 17.5 A. Is this possible without distortion?", [
        ["Limit", T("The largest $\\mu$ without distortion is 1:"), "\\dfrac{I_T^2}{I_c^2} = 1 + \\dfrac{\\cH{\\mu^2}}{2} = 1 + \\dfrac{1^2}{2} = 1.5"],
        ["Multiply", "I_T^2 = 1.5 \\times I_c^2 = 1.5 \\times 14.0^2 = 1.5 \\times 196 = 294"],
        ["Root", "I_T = \\sqrt{294} = \\cH{17.1}\\ \\text{A}"],
        ["At 17.5 A", "17.5^2/14.0^2 = 306.3/196 = 1.56", "\\cH{\\mu^2}/2 = 1.56 - 1 = 0.56, \\quad \\cH{\\mu} = \\sqrt{2 \\times 0.56} = \\cH{1.06}"],
        ["ans", T("No. The limit is 17.1 A. At 17.5 A, $\\mu$ is 1.06, and the signal is distorted.")],
      ], (() => {
        const ax = (o) => plot(Object.assign({ h: 320, x: [0, 1.25], y: [13, 19.4], xaxis: "bottom", xticks: [0, 0.5, 1], yticks: [[14, "14.0"], [17.5, "17.5"]], xlabel: "$\\mu$", ylabel: "$I_T$ (A)", pad: { l: 62, r: 48, t: 34, b: 42 }, curves: [{ f: () => 17.5, n: 2, cls: "s3 pl-dash" }], labels: [[0.04, 17.6, "wanted", "bl", "c3"]] }, o));
        return DRAW(ax({}), ax({ curves: [{ f: () => 17.5, n: 2, cls: "s3 pl-dash" }, { f: (u) => 14 * sqrt(1 + u * u / 2), cls: "s2" }], vlines: [[1, "s1 pl-dash"]], dots: [[1, 17.146, "f2 s2"]], labels: [[0.04, 17.6, "wanted", "bl", "c3"], [1.02, 17, "17.1", "tl", "c2"]] }), { step: 3 });
      })(), { labelw: 112, gap: 14 })),

      inClass(2, 3, 3, practice(P3, "Practice: the electricity of a radio station", "A medium-wave station has a carrier of 50 kW and sends 24 hours a day. The average index of its speech is 0.3. The transmitter turns 80% of its electrical power into radio power. How much energy does it take from the grid in one day? Which part of the radio power carries the message? Suggest one way to save energy.", [
        ["Radio", "\\cR{P_T} = P_c(1 + \\mu^2/2)", "= 50(1 + 0.3^2/2) = 50 \\times 1.045 = \\cR{52.3}\\ \\text{kW}"],
        ["Grid", T("80% of the electrical power is radio power:"), "52.3/0.8 = 65.4\\ \\text{kW}, \\quad 65.4 \\times 24\\ \\text{h} = \\cR{1570}\\ \\text{kWh}"],
        ["Message", "\\cR{\\eta} = \\dfrac{\\mu^2}{2 + \\mu^2} = \\dfrac{0.09}{2.09} = \\cR{0.043}"],
        ["ans", T("1570 kWh per day, and only 4.3% carries the message. Lower the carrier while the speech is quiet.")],
      ], W("chain", { w: FW, h: 110, blocks: [["Transmitter", "80%"], ["Antenna", "24 h a day"]] }), { labelw: 104, gap: 16 })),

      /* ---------------- 4. The envelope detector ---------------- */
      divider(P4, { y: [-0.2, 1.7], curves: [{ f: (t) => Math.max(0, am(0.5, 14)(t)), cls: "s1 pl-thin", n: 2400 }, { f: detected(0.5, 14, 0.4, 2), cls: "s3", n: 1200 }] }),

      concept(P4, "The circuit of an envelope detector", [
        DEF([
          ["$D$", 0, "Diode", "It conducts only near the positive peaks, when $s(t)$ is higher than the voltage of $C$."],
          ["$C$", 0, "Capacitor", "It charges to the peak, and keeps the voltage until the next peak."],
          ["$R$", 0, "Resistor", "It discharges $C$ slowly, so that the voltage can also fall."],
          ["$C_2$", 0, "Series capacitor", "It stops the DC value $A_c$, and passes $m(t)$."],
        ], { gap: 12 }),
      ], [W("envCircuit", { w: FW, h: 290 }), T("The voltage of $C$ follows the envelope $A_c + m(t)$.")],
        { top: [T("An <b>envelope detector</b> takes the message out of an AM signal. It needs no carrier of its own.")],
          bottom: [T("It works when $\\mu \\le 1$, and when $f_c$ is much higher than the message frequencies.")] }),

      concept(P4, "From the AM signal to the message", FL([
        ["Input", T("The positive and the negative half-cycles are equal, so the average is 0. A filter alone finds no message.")],
        ["Diode", T("Only the positive half-cycles pass. Now the average follows the message.")],
        ["$C$, $R$", T("$C$ charges to each peak and falls a little until the next one. Its voltage is the envelope $A_c + m(t)$ with a small <b>ripple</b>.")],
        ["$C_2$", T("The DC value $A_c$ stays on $C_2$. The output is the message $m(t)$.")],
      ], { labelw: 96, rowh: 120, gap: 9, frag: false }), (() => {
        const v = detected(0.5, FC, 0.35, 2), s = am(0.5, FC), y = [-1.7, 1.9];
        return [
          mini(121, { y, curves: [{ f: s, cls: "s1 pl-thin", n: 2400 }], labels: [[2.03, 1.5, "", "l"]] }),
          mini(121, { y, curves: [{ f: (t) => Math.max(0, s(t)), cls: "s1 pl-thin", n: 2400 }] }),
          mini(121, { y, curves: [{ f: v, cls: "s3", n: 1600 }, { f: env(0.5), cls: "s2 pl-dash" }] }),
          mini(121, { y: [-1.7, 1.9], curves: [{ f: (t) => v(t) - 0.96, cls: "s3", n: 1600 }] }),
        ];
      })()),

      solved(P4, "Example: a radio without a battery", "A hundred years ago, many people heard AM stations with a radio that had no battery. The antenna gave all the power. Behind the tuning coil there were only a diode, a capacitor and headphones. Explain with a circuit diagram how the voice comes out. Draw the voltage in front of the diode, behind it, and on the capacitor.", [
        ["Circuit", W("envCircuit", { w: 430, h: 118, c2: false, load: "phones", out: "" })],
        ["Diode", T("It passes only the positive half-cycles.")],
        ["Capacitor", T("It keeps each peak, and discharges through the headphones, which are the resistor.")],
        ["ans", T("$C$ follows the envelope: the voice")],
      ], (() => {
        const s = am(0.6, FC), v = detected(0.6, FC, 0.3, 2), y = [-1.7, 3.3], lab = (t) => ({ labels: [[0.05, 3.9, t, "tl"]] });
        return [["in front of the diode", [{ f: s, cls: "s1 pl-thin", n: 2400 }]], ["behind the diode, without $C$", [{ f: (t) => Math.max(0, s(t)), cls: "s1 pl-thin", n: 2400 }]], ["on the capacitor", [{ f: v, cls: "s3", n: 1600 }]]]
          .map(([name, curves], k) => F(k + 1, mini(112, Object.assign({ y, curves }, lab(name)))));
      })(), { gap: 8 }),

      concept(P4, "The time constant RC", DEF([
        ["1", 2, "Too small: $RC = 0.02$ ms, one carrier period", "$t/RC = 0.02/0.02 = 1$, so $C$ loses $1 - e^{-1} = 63$% of its voltage before the next peak. The output has a large ripple."],
        ["10", 3, "Right: $RC = 0.2$ ms, ten carrier periods", "$t/RC = 0.02/0.2 = 0.1$, so $C$ loses only $1 - e^{-0.1} = 10$% between two peaks. The output follows the envelope."],
        ["50", 2, "Too large: $RC = 1$ ms, 50 carrier periods", "$C$ cannot fall as fast as the envelope. The output misses the low parts: <b>diagonal clipping</b>."],
      ], { rowh: 134, gap: 10 }), [0.02, 0.2, 1].map((RC) => mini(136, { x: [0, 1], y: [-0.15, 1.85], curves: [{ f: (t) => Math.max(0, am(0.5, 50)(t)), cls: "s1 pl-thin", n: 3000 }, { f: env(0.5), cls: "s2 pl-dash" }, { f: detected(0.5, 50, RC, 1), cls: "s3", n: 2000 }] })),
        { top: [T("Between two peaks, the voltage of $C$ falls as $e^{-t/RC}$. $RC$ is the <b>time constant</b>, in seconds. Here the carrier has 50 kHz, so one period is 0.02 ms, and the tone has 1 kHz.")] }),

      concept(P4, "The lower limit of RC: the ripple", [
        FL([
          ["Fall", T("From one peak to the next, $C$ discharges for one carrier period, $t = 1/f_c$. $V$ falls to"), "V e^{-t/RC} = V e^{-1/(\\cT{f_c}RC)}"],
          ["Small $x$", T("$e^{-x} \\approx 1 - x$. For example, $e^{-0.1} = 0.905$."), "V e^{-1/(\\cT{f_c}RC)} \\approx V\\left(1 - \\dfrac{1}{\\cT{f_c}RC}\\right) = V - \\dfrac{V}{\\cT{f_c}RC}"],
          ["Ripple", T("The lost part of $V$ is $1/(f_cRC)$.")],
          ["Choose", T("A usual choice is a ripple of at most 10%:"), "\\dfrac{1}{\\cT{f_c}RC} \\le 0.1 \\;\\to\\; \\cT{f_c}RC \\ge 10"],
        ], { labelw: 104, gap: 11, frag: false }),
        KEY("RC \\ge \\dfrac{10}{\\cT{f_c}}", { tone: "ans" }),
      ], [plot({ h: 370, x: [0, 3.3], y: [0, 1.35], xticks: [[0, ""], [1, ""], [2, ""], [3, ""]], yticks: [[1, "$V$"]], xlabel: "$t$", grid: false, xaxis: "bottom", pad: { l: 40, r: 40, t: 24, b: 30 },
        curves: [{ f: (t) => Math.max(0, cos(TAU * t)), cls: "s1 pl-thin", n: 1200 }, { f: (t) => Math.max(cos(TAU * t), Math.exp(-(t - Math.floor(t)) / 10)), cls: "s3", n: 1600 }, { f: () => 1, n: 2, cls: "sd pl-dash pl-thin" }], spans: [[1, 2, 1.12, 1, "$1/f_c$"]] }),
      T("Blue: the half-cycles behind the diode. Green: the voltage of $C$ for $RC = 10/f_c$.")]),

      concept(P4, "The upper limit of RC (1): two slopes", [
        T("When the envelope falls, $C$ must be able to fall faster. Compare the two slopes, in volts per second."),
        FL([
          ["$C$ falls", T("The current $V/R$ empties $C$. A capacitor has the current $C \\times$ slope, so"), "\\text{slope of } C = \\dfrac{V}{R} \\div C = \\dfrac{V}{RC}"],
          ["Envelope", "V = A_c + \\cH{\\mu}A_c\\cos(2\\pi\\cT{f_m}t)"],
          ["Derivative", rule("(\\cos kt)' = -k\\sin kt, \\; k = 2\\pi f_m"), "V' = -2\\pi\\cT{f_m} \\times \\cH{\\mu}A_c\\sin(2\\pi\\cT{f_m}t)"],
          ["Compare", T("$C$ must fall faster than the envelope:")],
        ], { labelw: 124, gap: 12, frag: false }),
        KEY("\\dfrac{V}{RC} \\ge 2\\pi\\cT{f_m} \\times \\cH{\\mu}A_c\\sin(2\\pi\\cT{f_m}t)"),
      ], [plot({ h: 360, x: [0, 1], y: [0, 1.95], xticks: [], yticks: [], grid: false, xlabel: "$t$", xaxis: "bottom", ylabel: "the falling envelope", pad: { l: 14, r: 40, t: 34, b: 12 },
        curves: [{ f: env(0.6), cls: "s2 pl-dash" }, { f: (t) => Math.exp(-(t - 0.25) / 0.2), x: [0.25, 0.56], cls: "s3" }, { f: (t) => Math.exp(-(t - 0.25) / 0.8), x: [0.25, 0.64], cls: "s5" }], dots: [[0.25, 1, "f2 s2"]],
        labels: [[0.36, 1.02, "large $RC$", "bl", "c5"], [0.06, 0.32, "small $RC$", "l", "c3"]] }),
      T("From the dot on, the green $C$ can follow the envelope. The red one is too slow and misses the low part.")]),

      concept(P4, "The upper limit of RC (2): the worst moment", [
        FL([
          ["Put in $V$", T("Use the angle $\\theta = 2\\pi f_mt$. $A_c$ cancels:"), "\\dfrac{\\cancel{A_c}(1 + \\cH{\\mu}\\cos\\theta)}{RC} \\ge 2\\pi\\cT{f_m}\\,\\cH{\\mu}\\cancel{A_c}\\sin\\theta"],
          ["Divide", T("Divide both sides by $1 + \\mu\\cos\\theta$:"), "\\dfrac{1}{RC} \\ge 2\\pi\\cT{f_m} \\times \\dfrac{\\cH{\\mu}\\sin\\theta}{1 + \\cH{\\mu}\\cos\\theta}"],
          ["Worst $\\theta$", T("The last fraction changes with the angle. $C$ must be fast enough at every angle, so take the largest value. The graph has it at 127° for $\\mu = 0.6$, and $\\cos 127^\\circ = -0.6$. For $\\mu = 0.8$, it is at 143°, and $\\cos 143^\\circ = -0.8$. Both times, the cosine is $-\\mu$:")],
        ], { labelw: 118, gap: 18, frag: false }),
        KEY("\\text{largest at } \\; \\cos\\theta = -\\cH{\\mu}", { tone: "ans" }),
      ], [plot({ h: 330, x: [0, 180], y: [0, 1.68], xticks: [[0, "0"], [90, "90°"], [180, "180°"]], yticks: [[0.75, "0.75"], [1.333, "1.33"]], xlabel: "$\\theta$", ylabel: "the last fraction", xaxis: "bottom", pad: { l: 62, r: 44, t: 40, b: 42 },
        curves: [[0.6, "s2"], [0.8, "s1"]].map(([u, cls]) => ({ f: (d) => u * sin(d * PI / 180) / (1 + u * cos(d * PI / 180)), cls })), dots: [[126.87, 0.75, "f2 s2"], [143.13, 1.3333, "f1 s1"]],
        labels: [[126, 0.7, "127°", "t", "c2"], [142, 1.38, "143°", "b", "c1"], [58, 0.42, "$\\mu = 0.6$", "tl", "c2"], [78, 0.72, "$\\mu = 0.8$", "br", "c1"]] }),
      T("For $\\mu = 0.6$, with $\\sin 127^\\circ = 0.8$, the largest value is"),
      M("\\dfrac{0.6 \\times 0.8}{1 - 0.6 \\times 0.6} = \\dfrac{0.48}{0.64} = 0.75", { style: { paddingLeft: "0", paddingBottom: "6px" } })]),

      concept(P4, "The upper limit of RC (3): the result", [
        FL([
          ["Sine", T("Use $\\sin^2\\theta + \\cos^2\\theta = 1$ with $\\cos\\theta = -\\mu$:"), "\\sin^2\\theta = 1 - \\cH{\\mu^2}, \\qquad \\sin\\theta = \\sqrt{1 - \\cH{\\mu^2}}"],
          ["Put in", "\\dfrac{\\cH{\\mu}\\sin\\theta}{1 + \\cH{\\mu}\\cos\\theta} = \\dfrac{\\cH{\\mu}\\sqrt{1 - \\cH{\\mu^2}}}{1 - \\cH{\\mu^2}}"],
          ["Cancel", T("$1 - \\mu^2$ is root × root, so one root cancels:"), "\\dfrac{\\cH{\\mu}\\,\\cancel{\\sqrt{1 - \\cH{\\mu^2}}}}{\\cancel{\\sqrt{1 - \\cH{\\mu^2}}}\\,\\sqrt{1 - \\cH{\\mu^2}}} = \\dfrac{\\cH{\\mu}}{\\sqrt{1 - \\cH{\\mu^2}}}"],
          ["Limit", "\\dfrac{1}{RC} \\ge \\dfrac{2\\pi\\cT{f_m}\\cH{\\mu}}{\\sqrt{1 - \\cH{\\mu^2}}}"],
          ["Turn over", T("Turn both fractions over. Then ≥ becomes ≤, as in $\\tfrac{1}{2} \\ge \\tfrac{1}{4}$ and $2 \\le 4$:")],
        ], { labelw: 104, gap: 11, frag: false }),
        KEY("RC \\le \\dfrac{\\sqrt{1 - \\cH{\\mu^2}}}{2\\pi\\cT{f_m}\\cH{\\mu}}", { tone: "ans" }),
      ], [plot({ h: 300, x: [-1.42, 1.42], y: [-0.5, 1.28], xticks: [], yticks: [], yaxis: "zero", grid: false, xlabel: "", ylabel: "", pad: { l: 14, r: 14, t: 24, b: 24 },
        curves: [{ f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), x: [-1, 1], cls: "sd pl-dash", n: 900 }], arrows: [[0, 0, -0.6, 0.8, 0]], vlines: [], spans: [[-0.6, 0, -0.34, 2, "−0.6"]], rises: [[-0.6, 0, 0.8, "1", ""]],
        labels: [[-0.64, 0.36, "0.8", "r", "c1"], [-0.22, 0.5, "1", "l"], [0.12, 0.12, "$\\theta = 127^\\circ$", "bl"]] }),
      T("For $\\mu = 0.6$: $\\cos\\theta = -0.6$ (orange), and $\\sin\\theta = \\sqrt{1 - 0.36} = 0.8$ (blue). Then $0.6/0.8 = 0.75$, as in the graph before."),
      T("Use the highest $f_m$ and the largest $\\mu$.")]),

      { kind: "visual", part: P4, title: "The output of the detector",
        blocks: [
          T("The tone has 1 kHz, the carrier has 50 kHz, and $\\mu = 0.5$. The lower limit is $10/f_c = 0.2$ ms, and the upper limit is $\\surd(1 - 0.5^2)/(2\\pi \\times 1 \\times 0.5) = 0.28$ ms. On the website, sliders change $RC$ and $\\mu$. A large $\\mu$ leaves less room between the limits."),
          W("envRC", { rc: 0.2, mu: 0.5 }),
        ] },

      example(P4, "Example: choose R and C", "Carrier <b class='c1'>455 kHz</b>, tones up to <b class='c1'>4 kHz</b>, $\\mu$ up to <b class='c2'>0.8</b>, $R$ = <b>10 kΩ</b>", "the range of $RC$, and $C$", [
        ["Variables", T("$f_c = 455$ kHz, $f_m = 4$ kHz, $\\mu = 0.8$")],
        ["Equation", T("At most 10% ripple, and no clipping:"), "\\dfrac{10}{\\cT{f_c}} \\le RC \\le \\dfrac{\\sqrt{1 - \\cH{\\mu^2}}}{2\\pi\\cT{f_m}\\cH{\\mu}}"],
        ["Substitute", "\\dfrac{10}{455\\,000} \\le RC \\le \\dfrac{\\sqrt{1 - 0.64}}{2\\pi \\times 4000 \\times 0.8}"],
        ["Calculate", "\\cT{22.0}\\ \\text{µs} \\le RC \\le \\cT{29.8}\\ \\text{µs}", "\\text{divide by } 10\\ \\text{kΩ}: \\;\\; 2.20 \\text{ to } 2.98\\ \\text{nF}"],
        ["ans", T("$C = 2.7$ nF, with $RC = 27$ µs")],
      ], plot({ h: 260, x: [0, 52], y: [0, 1.4], xaxis: "bottom", xticks: [0, [21, "22"], [30.8, "29.8"]], yticks: [], grid: false, yaxisLine: false, xlabel: "$RC$ (µs)", pad: { l: 14, r: 106, t: 30, b: 42 },
        curves: [{ f: () => 0.7, x: [0, 22], cls: "s2", fill: "f2", n: 2 }, { f: () => 1, x: [22, 29.8], cls: "s3", fill: "f3", n: 2 }, { f: () => 0.7, x: [29.8, 52], cls: "s2", fill: "f2", n: 2 }], labels: [[11, 0.35, "ripple", "c", "c2"], [25.9, 1.05, "right", "b", "c3"], [41, 0.35, "clipping", "c", "c2"]] }), { gap: 16, show: [[0, 4]] }),

      solved(P4, "Example: a distorted loudspeaker (1): find the fault", "The AM radio of a patrol boat works at 455 kHz, for voices up to 5 kHz and an index up to 0.7. Low voices are clear, but high voices are distorted. The detector has $R = 22$ kΩ and $C = 4.7$ nF. Explain the fault with numbers.", [
        ["Now", "RC = 22\\,000 \\times 4.7 \\times 10^{-9}\\ \\text{s} = \\cT{103}\\ \\text{µs}"],
        ["Equation", T("The largest $RC$ without diagonal clipping:"), "RC \\le \\dfrac{\\sqrt{1 - \\cH{\\mu^2}}}{2\\pi\\cT{f_m}\\cH{\\mu}}"],
        ["5 kHz", "\\dfrac{\\sqrt{1 - 0.7^2}}{2\\pi \\times 5000 \\times 0.7} = \\dfrac{\\sqrt{0.51}}{21\\,991} = \\dfrac{0.714}{21\\,991} = \\cT{32.5}\\ \\text{µs}"],
        ["500 Hz", T("$f_m$ is ten times lower, so the limit is ten times higher: 325 µs.")],
        ["ans", T("103 µs is right for 500 Hz, but too long for 5 kHz: diagonal clipping.")],
      ], F(4, [mini(230, { y: [-0.1, 2], curves: [{ f: detected(0.7, 91, 0.517, 2), cls: "s0", n: 2400 }] }), T("The voltage of $C$ for a tone of 5 kHz: it falls too slowly and misses the low parts.")]), { gap: 12 }),

      solved(P4, "Example: a distorted loudspeaker (2): choose the resistor", "The radio works at 455 kHz, and its capacitor has 4.7 nF. For voices up to 5 kHz, $RC$ may be at most 32.5 µs. In the workshop there are resistors of 1, 5.6 and 10 kΩ. Which one repairs the radio?", [
        ["Lowest", T("At most 10% ripple needs ten carrier periods:"), "RC \\ge \\dfrac{10}{\\cT{f_c}} = \\dfrac{10}{455\\,000} = \\cT{22}\\ \\text{µs}"],
        ["1 kΩ", T("$RC = 1000 \\times 4.7$ nF = 4.7 µs. This is below 22 µs: too much ripple.")],
        ["5.6 kΩ", T("$RC = 5600 \\times 4.7$ nF = 26.3 µs. This is between 22 and 32.5 µs: right.")],
        ["10 kΩ", T("$RC = 10\\,000 \\times 4.7$ nF = 47 µs. This is above 32.5 µs: clipping.")],
        ["ans", T("The resistor of 5.6 kΩ")],
      ], plot({ h: 270, x: [0, 56], y: [0, 1.5], xaxis: "bottom", xticks: [[0, "0"], [21, "22"], [33.5, "32.5"]], yticks: [], grid: false, yaxisLine: false, xlabel: "$RC$ (µs)", pad: { l: 14, r: 106, t: 30, b: 42 },
        curves: [{ f: () => 0.7, x: [0, 22], cls: "s2", fill: "f2", n: 2 }, { f: () => 1, x: [22, 32.5], cls: "s3", fill: "f3", n: 2 }, { f: () => 0.7, x: [32.5, 56], cls: "s2", fill: "f2", n: 2 }],
        dots: [[4.7, 0.2, "f0 s0"], [26.3, 0.2, "f0 s0"], [47, 0.2, "f0 s0"]], labels: [[4.7, 0.27, "1", "b"], [26.3, 0.27, "5.6", "b"], [47, 0.27, "10 kΩ", "b"], [11, 0.74, "ripple", "b", "c2"], [27.2, 1.05, "right", "b", "c3"], [44, 0.74, "clipping", "b", "c2"]] }), { gap: 16 }),

      /* ---------------- 5. The superheterodyne receiver ---------------- */
      divider(P5, { x: [0, 10], y: [0, 1.4], curves: [{ f: station(2, 0.55), cls: "s3", fill: "f3", n: 1600 }, { f: station(6.4, 0.55), cls: "s2", fill: "f2", n: 1600 }, { f: (f) => (abs(f - 2) < 0.85 ? 1.18 : 0), cls: "sd pl-dash", n: 2400 }], arrows: [[5.6, 0.6, 2.9, 0.6, 1]] }),

      concept(P5, "Why a radio needs one fixed frequency", DEF([
        ["$Q$", 0, "A coil and a capacitor pass one band", "Its width is $f/Q$. The quality factor $Q$ of this circuit is 59, almost the same for every $f$."],
        ["531", 1, "Tuned to 531 kHz", "Width: 531/59 = 9 kHz. The filter passes one station."],
        ["1602", 1, "Tuned to 1602 kHz with the same coil", "Width: 1602/59 = 27 kHz. The radio plays three stations at once."],
        ["IF", 3, "The superheterodyne receiver", "It moves every station to one <b>intermediate frequency</b> (IF). One good filter is enough."],
      ], { rowh: 118, gap: 12 }), (() => {
        const lc = (b) => (f) => 1.12 / Math.hypot(1, 2 * f / b), ax = { x: [-30, 30], y: [0, 1.3], xlabel: "$f$", pad: { l: 10, r: 40, t: 12, b: 38 } };
        const st = (list) => list.map((k) => ({ f: (f) => 0.85 * station(9 * k, 4.2)(f), cls: "s2", fill: "f2", n: 1600 }));
        return [
          spec(121, Object.assign({}, ax, { xticks: [], curves: [{ f: lc(16), cls: "s0" }], spans: [[-8, 8, 0.79, 1, ""]], labels: [[9.5, 0.86, "$f/Q$", "l", "c1"]] })),
          spec(121, Object.assign({}, ax, { xticks: [[-9, ""], [0, "531"], [9, "540"]], curves: st([0, 1]).concat([{ f: lc(9), cls: "sd pl-dash" }]) })),
          spec(121, Object.assign({}, ax, { xticks: [[-9, ""], [0, "1602"], [9, ""]], curves: st([-1, 0, 1]).concat([{ f: lc(27), cls: "sd pl-dash" }]) })),
          spec(121, Object.assign({}, ax, { xticks: [[0, "455 kHz"]], curves: [{ f: (f) => 0.85 * station(0, 4.2)(f), cls: "s3", fill: "f3", n: 1600 }, { f: (f) => (abs(f) < 5 ? 1.1 : 0), cls: "sd pl-dash", n: 2400 }] })),
        ];
      })()),

      concept(P5, "The mixer moves the station", [
        T("The receiver has its own <b>local oscillator</b> (LO). A mixer multiplies the station by it. RF is the radio frequency of the station."),
        FL([
          ["Rule", "\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"],
          ["Two copies", T("The station comes out at two places:"), "\\cT{f_{\\text{LO}} - f_{\\text{RF}}} \\quad \\text{and} \\quad \\cT{f_{\\text{LO}} + f_{\\text{RF}}}"],
          ["Filter", T("The IF filter keeps only the difference:"), "\\cT{f_{\\text{LO}} - f_{\\text{RF}}} = \\cR{f_{\\text{IF}}}"],
        ], { labelw: 122, gap: 14, frag: false }),
        KEY("\\cT{f_{\\text{LO}}} = \\cT{f_{\\text{RF}}} + \\cR{f_{\\text{IF}}}", { tone: "ans" }),
        T("Another station needs only another $f_{\\text{LO}}$. The filter and the amplifier never change."),
      ], [
        W("mixer", { w: FW, h: 116, in: "RF", lo: "local oscillator", lpf: "IF filter", out: "IF" }),
        plot({ h: 180, x: [0, 2900], y: [0, 1.9], xaxis: "bottom", xticks: [1080, 1535].map((v) => [v, ""]), yticks: [], grid: false, yaxisLine: false, xlabel: "kHz", ylabel: "in front of the mixer", pad: { l: 14, r: 62, t: 14, b: 40 }, stems: [{ x: [1080], y: [1], cls: "1", arrow: true }, { x: [1535], y: [1], cls: "4", arrow: true }], labels: [[1000, 0.7, "RF: 1080", "r", "c1"], [1615, 0.7, "LO: 1535", "l", "c4"]] }),
        plot({ h: 180, x: [0, 2900], y: [0, 1.9], xaxis: "bottom", xticks: [[455, "455"], [2615, "2615"]], yticks: [], grid: false, yaxisLine: false, xlabel: "kHz", ylabel: "behind the mixer", pad: { l: 14, r: 62, t: 14, b: 40 }, stems: [{ x: [455], y: [0.8], cls: "3", arrow: true }, { x: [2615], y: [0.8], cls: "d", arrow: true }], labels: [[455, 0.82, "1535 − 1080", "b", "c3"], [2500, 0.82, "1535 + 1080", "b"]] }),
      ]),

      { kind: "visual", part: P5, title: "Tune the radio",
        blocks: [
          T("AM radios use $f_{\\text{IF}} = 455$ kHz. For the station on 1080 kHz, the oscillator works at 1080 + 455 = 1535 kHz. The image, a second station at 1990 kHz, also gives 455 kHz. On the website, a slider tunes the radio."),
          W("superhet", { f: 1080 }),
        ] },

      concept(P5, "The image frequency", [
        FL([
          ["Wanted", "\\cT{f_{\\text{LO}}} - \\cT{f_{\\text{RF}}} = \\cR{f_{\\text{IF}}}"],
          ["Image", "\\cT{f_{\\text{image}}} - \\cT{f_{\\text{LO}}} = \\cR{f_{\\text{IF}}}"],
          ["Add", T("$f_{\\text{LO}}$ cancels: $\\;\\cT{f_{\\text{image}}} - \\cT{f_{\\text{RF}}} = 2\\cR{f_{\\text{IF}}}$")],
        ], { labelw: 104, gap: 10, frag: false }),
        KEY("\\cT{f_{\\text{image}}} = \\cT{f_{\\text{RF}}} + 2\\cR{f_{\\text{IF}}}"),
        DEF([
          ["1", 0, "The IF filter cannot help", "Both stations are now at $f_{\\text{IF}}$. The RF filter in front of the mixer must stop the image."],
          ["2", 0, "A higher IF moves the image farther away", "But a filter of 9 kHz needs $Q = 455/9 = 51$ at 455 kHz, and $10\\,700/9 = 1189$ at 10.7 MHz."],
        ], { gap: 12 }),
      ], [
        plot({ h: 200, x: [0, 10], y: [0, 1.7], xaxis: "bottom", xticks: [[4, "$f_{\\text{RF}}$"], [6.2, "$f_{\\text{LO}}$"], [8.4, "image"]], yticks: [], grid: false, xlabel: "$f$", ylabel: "in front of the mixer", pad: { l: 14, r: 44, t: 24, b: 42 }, curves: [{ f: station(4, 0.42), cls: "s2", fill: "f2", n: 1600 }, { f: station(8.4, 0.42), cls: "s5", fill: "f5", n: 1600 }],
          stems: [{ x: [6.2], y: [1.15], cls: "4", arrow: true }], spans: [[4.45, 6.1, 0.45, 1, "$f_{\\text{IF}}$"], [6.3, 7.95, 0.45, 1, "$f_{\\text{IF}}$"]] }),
        plot({ h: 200, x: [0, 10], y: [0, 1.7], xaxis: "bottom", xticks: [[2.2, "$f_{\\text{IF}}$"]], yticks: [], grid: false, xlabel: "$f$", ylabel: "behind the mixer: both at the IF", pad: { l: 14, r: 44, t: 24, b: 42 }, curves: [{ f: station(2.16, 0.42), cls: "s2", fill: "f2", n: 1600 }, { f: (f) => 0.8 * station(2.26, 0.42)(f), cls: "s5", fill: "f5", n: 1600 }, { f: (f) => (abs(f - 2.2) < 0.6 ? 1.15 : 0), cls: "s3 pl-dash pl-thin", n: 2400 }] }),
        T("Example: the station on 1080 kHz has its image at $1080 + 2 \\times 455 = 1990$ kHz."),
      ], { top: [T("A second station, as far above the oscillator, gives the same difference: the <b>image</b>.")] }),

      example(P5, "Example: tune a radio", "A radio for <b class='c1'>531 to 1602 kHz</b> is tuned to <b class='c1'>864 kHz</b>. Its IF is <b class='c3'>455 kHz</b>, and the oscillator is above the station.", "$f_{\\text{LO}}$ and $f_{\\text{image}}$. Is the image a problem?", [
        ["Variables", T("$f_{\\text{RF}} = 864$ kHz, $f_{\\text{IF}} = 455$ kHz")],
        ["Equation", "\\cT{f_{\\text{LO}}} = f_{\\text{RF}} + f_{\\text{IF}}, \\qquad \\cT{f_{\\text{image}}} = f_{\\text{LO}} + f_{\\text{IF}}", T("The image is one $f_{\\text{IF}}$ above the oscillator, and the station is one $f_{\\text{IF}}$ below it. So this is the same as $f_{\\text{RF}} + 2f_{\\text{IF}}$.")],
        ["Substitute", "\\cT{f_{\\text{LO}}} = 864 + 455, \\qquad \\cT{f_{\\text{image}}} = 1319 + 455"],
        ["Calculate", "\\cT{f_{\\text{LO}} = 1319}\\ \\text{kHz}, \\qquad \\cT{f_{\\text{image}} = 1774}\\ \\text{kHz}"],
        ["ans", T("1319 kHz and 1774 kHz. No problem: medium wave ends at 1602 kHz.")],
      ], plot({ h: 290, x: [200, 1950], y: [0, 1.5], xaxis: "bottom", xticks: [[864, "864"], [1319, "1319"], [1774, "1774"]], yticks: [], grid: false, yaxisLine: false, xlabel: "kHz", pad: { l: 14, r: 62, t: 24, b: 42 },
        curves: [{ f: () => 1.2, x: [531, 1602], cls: "sd pl-thin", fill: "fd", n: 2 }], stems: [{ x: [864], y: [1], cls: "1", arrow: true }, { x: [1319], y: [0.8], cls: "4", arrow: true }, { x: [1774], y: [0.8], cls: "5", arrow: true }],
        labels: [[1066, 1.22, "the medium-wave band", "b"], [1774, 0.82, "image", "b", "c5"], [1319, 0.82, "LO", "b", "c4"]] }), { gap: 16, show: [[0, 4]] }),

      inClass(3, 1, 2, practice(P5, "Practice: three records of one detector", "A detector for a carrier of 100 kHz has a capacitor of 10 nF. A technician tests it with a tone of 2 kHz and an index of 0.5, first with 1 kΩ, then with 10 kΩ and with 47 kΩ. The figure shows the voltage of the capacitor. Which record belongs to which resistor, and which resistor is the best? Give reasons.", [
        ["Limits", "\\dfrac{10}{\\cT{f_c}} = \\cT{100}\\ \\text{µs}, \\;\\; \\dfrac{\\sqrt{1 - 0.5^2}}{2\\pi \\times 2000 \\times 0.5} = \\cT{138}\\ \\text{µs}"],
        ["(a)", T("47 kΩ: $RC = 470$ µs. $C$ falls too slowly, along straight lines: diagonal clipping.")],
        ["(b)", T("1 kΩ: $RC = 10$ µs, only one carrier period. The ripple is large.")],
        ["(c)", T("10 kΩ: $RC = 100$ µs, between the limits")],
        ["ans", T("10 kΩ: its output is the tone.")],
      ], [[0.94, "(a)"], [0.02, "(b)"], [0.2, "(c)"]].map(([RC, name]) => mini(108, { y: [-0.15, 1.9], curves: [{ f: detected(0.5, 50, RC, 2), cls: "s0 pl-thin", n: 2400 }], labels: [[2.03, 1.2, name, "l"]] })), { gap: 11 })),

      inClass(3, 2, 2, practice(P5, "Practice: a second station and a whistle", "A radio is tuned to 666 kHz. Its intermediate frequency is 455 kHz, and its oscillator is above the station. At night, the listener also hears a strong foreign station on 1575 kHz, and a whistle. Show with numbers why, and find the frequency of the whistle. Which part of the radio is too weak?", [
        ["Oscillator", "\\cT{f_{\\text{LO}}} = f_{\\text{RF}} + f_{\\text{IF}} = 666 + 455 = \\cT{1121}\\ \\text{kHz}"],
        ["Wanted", "1121 - 666 = \\cR{455}\\ \\text{kHz}"],
        ["Foreign", "1575 - 1121 = \\cR{454}\\ \\text{kHz}"],
        ["Whistle", T("The IF filter passes both carriers. The detector gives their difference, 1 kHz.")],
        ["ans", T("1575 kHz is close to the image, 1576 kHz. The whistle has 1 kHz. The RF filter is too weak.")],
      ], plot({ h: 250, x: [350, 1750], y: [0, 1.5], xaxis: "bottom", xticks: [[666, "666"], [1575, "1575"]], yticks: [], grid: false, yaxisLine: false, xlabel: "kHz", pad: { l: 14, r: 62, t: 24, b: 42 }, stems: [{ x: [666, 1575], y: [0.7, 1.15], cls: "1", arrow: true }] }), { gap: 16 })),

      /* ---------------- 6. AM without the carrier ---------------- */
      divider(P6, { y: [-1.2, 1.2], curves: [{ f: (t) => m2(t) * cos(TAU * 14 * t), cls: "s1 pl-thin", n: 2400 }, { f: m2, cls: "s2 pl-dash" }, { f: (t) => -m2(t), cls: "s2 pl-dash" }] }),

      concept(P6, "DSB-SC: AM without the carrier", [
        KEY("s(t) = \\cH{A}\\,m(t)\\cos(2\\pi\\cT{f_c}t)"),
        DEF([
          ["$A$", 2, "Constant of the multiplier", "It sets the height of the signal."],
          ["$2W$", 1, "Bandwidth: the same as standard AM", "Both sidebands are sent, but no line at $f_c$."],
          ["$\\eta$", 3, "All the power carries the message", "$\\eta = 100$%"],
          ["$|m|$", 2, "The envelope is not the message", "Where $m(t)$ is negative, the carrier is upside down (180°). The envelope is $A|m(t)|$, so an envelope detector gives the wrong signal."],
        ], { gap: 10 }),
      ], [
        mini(146, { y: [-1.1, 1.9], curves: [{ f: (t) => m2(t) * cos(TAU * FC * t), cls: "s1 pl-thin", n: 3000 }, { f: m2, cls: "s2 pl-dash" }, { f: (t) => -m2(t), cls: "s2 pl-dash" }], labels: [[0.05, 2.15, "$s(t)$, dashed: $\\pm A\\,m(t)$", "tl"]] }),
        spec(146, { y: [0, 1.5], pad: { l: 10, r: 40, t: 18, b: 40 }, xticks: [[6, "$f_c$"]], curves: [{ f: band(6, 2.6, 1), cls: "s2", fill: "f2", n: 1600 }], labels: [[0.2, 1.7, "its spectrum", "tl"]] }),
        mini(146, { y: [-1.1, 1.9], curves: [{ f: (t) => abs(m2(t)), cls: "s3", n: 1200 }, { f: m2, cls: "s0 pl-dash pl-thin" }], labels: [[0.05, 2.15, "its envelope, dashed: $m(t)$", "tl"]] }),
      ], { top: [T("The carrier carries no message. <b>DSB-SC</b> (double sideband, suppressed carrier) leaves it out:")] }),

      concept(P6, "The coherent detector", [
        T("The envelope does not help here. A <b>coherent detector</b> multiplies $s(t)$ by its own copy of the carrier."),
        FL([
          ["Multiply", "s(t) \\times \\cos(2\\pi\\cT{f_c}t) = \\cH{A}\\,m(t)\\cos^2(2\\pi\\cT{f_c}t)"],
          ["Rule", "\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"],
          ["Put in", "\\tfrac{\\cH{A}}{2}m(t) + \\tfrac{\\cH{A}}{2}m(t)\\cos(2\\pi \\times \\cT{2f_c}\\,t)"],
          ["Filter", T("The second part lies around $2f_c$. The filter stops it:"), "\\cR{y(t)} = \\tfrac{\\cH{A}}{2}m(t) +" + zero("\\tfrac{A}{2}m(t)\\cos(2\\pi \\times 2f_ct)", "filter")],
        ], { labelw: 104, gap: 16, frag: false }),
        KEY("\\cR{y(t)} = \\dfrac{\\cH{A}}{2}\\,m(t): \\text{ the message, also where it is negative}", { tone: "ans" }),
      ], [
        W("mixer", { w: FW, h: 116, in: "$s(t)$", lo: "$\\cos(2\\pi f_c t)$", lpf: "Filter", out: "$y(t)$" }),
        spec(180, { y: [0, 1.7], pad: { l: 10, r: 40, t: 18, b: 40 }, xticks: [[0, "0"], [7, "$2f_c$"]], curves: [{ f: band(0, 2, 1), cls: "s3", fill: "f3", n: 1600 }, { f: band(7, 2, 0.5), cls: "s2", fill: "f2", n: 1600 }, { f: (f) => (f < 2.6 ? 1.2 : 0), cls: "sd pl-dash", n: 2400 }], labels: [[2.8, 1.25, "low-pass filter", "l"], [0.2, 1.85, "behind the multiplier", "tl"]] }),
        mini(150, { y: [-1.2, 2], curves: [{ f: m2, cls: "s3" }], labels: [[0.05, 2.2, "the output $y(t)$", "tl"]] }),
      ]),

      concept(P6, "The carrier in the receiver must be exact", [
        T("The carrier in the receiver may have a phase error $\\phi$:"),
        FL([
          ["Multiply", "\\cH{A}\\,m(t)\\cos(2\\pi\\cT{f_c}t)\\cos(2\\pi\\cT{f_c}t + \\cS{\\phi})"],
          ["Rule", "\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"],
          ["Filter", T("$a - b = -\\phi$, and $\\cos(-\\phi) = \\cos\\phi$. The sum $a + b$ lies around $2f_c$, and the filter stops it:"), "\\cR{y(t)} = \\tfrac{\\cH{A}}{2}\\,m(t)\\cos\\cS{\\phi}"],
        ], { labelw: 96, gap: 12, frag: false }),
        DEF([
          ["$\\phi$", 4, "Phase error", "60°: half the output, $\\cos 60^\\circ = 0.5$. 90°: nothing"],
          ["$\\Delta f$", 1, "Frequency error", "$\\phi$ makes $\\Delta f$ turns per second, and $\\cos\\phi$ is 0 two times per turn: the sound comes and goes."],
        ], { gap: 10 }),
      ], [["$\\phi = 60^\\circ$", () => 0.5, "c4"], ["$\\phi = 90^\\circ$", () => 0, "c4"], ["frequency error $\\Delta f$", (t) => cos(TAU * 0.75 * t), "c1"]].map(([name, k, c]) =>
          mini(128, { y: [-1.15, 2.4], curves: [{ f: (t) => cos(4 * TAU * t), cls: "sd pl-dash pl-thin", n: 1200 }, { f: (t) => k(t) * cos(4 * TAU * t), cls: "s3", n: 1200 }], labels: [[0.05, 2.7, name, "tl", c]] })).concat([T("Dashed: the message. Green: the output. A weak <b>pilot carrier</b> can show the exact carrier.")])),

      concept(P6, "SSB: one sideband is enough", DEF([
        ["AM", 0, "Standard AM: $B_T = 2W$", "The carrier takes most of the power."],
        ["DSB", 0, "DSB-SC: $B_T = 2W$", "The lower sideband is the mirror image of the upper one: the same message is sent two times."],
        ["SSB", 3, "SSB (single sideband): $B_T = W$", "A filter stops one sideband. All the power is in the other one, and the band is half as wide."],
      ], { rowh: 124, gap: 10 }), [[0.62, 1, null], [0.8, 0, null], [0.8, 0, 1]].map(([k, c, side]) => spec(126, { y: [0, 1.2], pad: { l: 10, r: 40, t: 12, b: 41 }, xticks: [[6, "$f_c$"]], curves: [{ f: band(6, 2.6, k, side, 0.09), cls: "s2", fill: "f2", n: 1600 }].concat(side ? [{ f: (f) => (f > 6 && f < 9 ? 1.02 : 0), cls: "s3 pl-dash pl-thin", n: 2400 }] : []), stems: c ? [{ x: [6], y: [1.15], cls: "2", arrow: true }] : [] })),
        { top: [T("The same voice with three methods. Dashed: the filter in the transmitter.")],
          bottom: [T("The receiver is a coherent detector. A small frequency error only moves each tone by $\\Delta f$, so the pitch of a voice changes a little.")] }),

      concept(P6, "VSB: for messages that start near 0 Hz", [
        DEF([
          ["1", 0, "A voice starts at 300 Hz", "Between the sidebands there is a gap of 600 Hz. A filter can separate them: SSB."],
          ["2", 0, "A video signal starts near 0 Hz", "There is no gap, and a real filter cannot cut so sharply at the carrier frequency."],
          ["3", 3, "VSB (vestigial sideband)", "The filter keeps one sideband and a small part of the other, the <b>vestige</b>. Its width is $f_v$."],
        ], { rowh: 114, gap: 12 }),
        KEY("\\cT{B_T = W + f_v}"),
        T("Analog TV in Thailand had $W = 5$ MHz and $f_v = 0.75$ MHz: $B_T = 5.75$ MHz, and not $2W = 10$ MHz."),
      ], [
        spec(118, { y: [0, 1.2], pad: { l: 10, r: 40, t: 12, b: 36 }, xticks: [[5, "$f_c$"]], curves: [{ f: band(5, 3.6, 0.85, 0, 0.12), cls: "s2", fill: "f2", n: 1600 }, { f: (f) => Math.max(0, Math.min(1.02, (f - 4.75) / 0.5)), x: [4, 9.4], cls: "s3 pl-dash pl-thin", n: 900 }] }),
        spec(118, { y: [0, 1.2], pad: { l: 10, r: 40, t: 12, b: 36 }, xticks: [[5, "$f_c$"]], curves: [{ f: band(5, 3.6, 0.85), cls: "s2", fill: "f2", n: 1600 }] }),
        spec(118, { y: [0, 1.2], pad: { l: 10, r: 40, t: 12, b: 36 }, xticks: [[5, "$f_c$"]], curves: (() => { const H = (f) => Math.max(0, Math.min(1, (f - 4.1) / 1.8)); return [{ f: (f) => band(5, 3.6, 0.85)(f) * H(f), cls: "s2", fill: "f2", n: 1600 }, { f: (f) => 1.02 * H(f), x: [3.4, 9.4], cls: "s3 pl-dash pl-thin", n: 900 }]; })() }),
        T("Dashed: the filter in the transmitter"),
      ]),

      example(P6, "Example: from AM to SSB", "AM: $P_c$ = <b class='c2'>100 W</b>, $\\mu$ = <b class='c2'>0.8</b>, carrier <b class='c1'>7100 kHz</b>, voice <b class='c1'>300 to 2700 Hz</b>. SSB: only the lower sideband of it", "the band of SSB, and the power saved", [
        ["Band", "\\cT{7100 - 2.7 = 7097.3}, \\;\\; \\cT{7100 - 0.3 = 7099.7}", "\\cT{B_T} = 7099.7 - 7097.3 = \\cT{2.4}\\ \\text{kHz}"],
        ["AM", "\\cR{P_T} = 100(1 + 0.8^2/2) = \\cR{132}\\ \\text{W}"],
        ["SSB", "\\dfrac{\\mu^2}{4}P_c = \\dfrac{0.8^2}{4} \\times 100 = \\cH{16}\\ \\text{W}"],
        ["Saved", "10\\log_{10}(132/16) = 10\\log_{10}8.25 = \\cR{9.2}\\ \\text{dB}"],
        ["ans", T("7097.3 to 7099.7 kHz: 2.4 kHz, and not $2W = 5.4$ kHz. SSB saves 9.2 dB.")],
      ], (() => {
        const ax = { x: [7095.6, 7104.4], y: [0, 1.75], xaxis: "bottom", yticks: [], grid: false, yaxisLine: false, xlabel: "kHz", pad: { l: 14, r: 62, t: 20, b: 40 } }, v = (side) => band(7100, 2.7, 0.8, side, 0.111);
        return [
          plot(Object.assign({ h: 170, xticks: [[7097.3, "7097.3"], [7102.7, "7102.7"]], curves: [{ f: v(0), cls: "s2", fill: "f2", n: 1600 }], stems: [{ x: [7100], y: [1.35], cls: "2", arrow: true }], labels: [[7095.6, 1.8, "AM", "tl"]] }, ax)),
          plot(Object.assign({ h: 170, xticks: [[7097.3, "7097.3"], [7100, "7100"]], curves: [{ f: v(-1), cls: "s2", fill: "f2", n: 1600 }], labels: [[7095.6, 1.8, "SSB", "tl"]] }, ax)),
        ];
      })(), { labelw: 112, gap: 11, show: [[1, 1]] }),

      QUICK(P6, "detectors, receivers and SSB", [
        ["An envelope detector works at 500 kHz. Find the smallest $RC$.", "RC \\ge \\dfrac{10}{\\cT{f_c}} = \\dfrac{10}{500\\,000} = \\cT{20}\\ \\text{µs}"],
        ["Its tones go up to 4 kHz, with $\\mu$ up to 0.6. Find the largest $RC$.", "RC \\le \\dfrac{\\sqrt{1 - \\cH{\\mu^2}}}{2\\pi\\cT{f_m}\\cH{\\mu}} = \\dfrac{\\sqrt{1 - 0.36}}{2\\pi \\times 4000 \\times 0.6}", "= \\dfrac{0.8}{15\\,080} = \\cT{53}\\ \\text{µs}"],
        ["A radio is tuned to 900 kHz, with an IF of 455 kHz. Find the oscillator and the image frequency.", "\\cT{f_{\\text{LO}}} = 900 + 455 = \\cT{1355}\\ \\text{kHz}", "\\cT{f_{\\text{image}}} = 900 + 2 \\times 455 = \\cT{1810}\\ \\text{kHz}"],
        ["Speech from 0.3 to 3 kHz has a carrier of 100 kHz. Find the band of the upper sideband.", "100 + 0.3 = \\cT{100.3}\\ \\text{kHz}", "100 + 3 = \\cT{103}\\ \\text{kHz}"],
      ]),

      solved(P6, "Example: an emergency radio on a battery", "A rescue team has an AM radio with a carrier of 40 W. It takes two times its radio power from a battery of 12 V and 60 Ah. A new SSB radio sends the power of one AM sideband, with the same losses. How many hours can each one send a tone with an index of 0.8? How many decibels lower is the SSB power?", [
        ["Battery", "12\\ \\text{V} \\times 60\\ \\text{Ah} = 720\\ \\text{Wh}"],
        ["AM", "\\cR{P_T} = P_c(1 + \\mu^2/2) = 40(1 + 0.8^2/2) = \\cR{52.8}\\ \\text{W}", T("$2 \\times 52.8 = 105.6$ W, and $720/105.6 = 6.8$ h")],
        ["SSB", "\\text{one sideband: } \\dfrac{\\mu^2}{4}P_c = \\dfrac{0.8^2}{4} \\times 40 = \\cH{6.4}\\ \\text{W}", T("$2 \\times 6.4 = 12.8$ W, and $720/12.8 = 56$ h")],
        ["Decibels", "10\\log_{10}(52.8/6.4) = 10\\log_{10}8.25 = \\cR{9.2}\\ \\text{dB}"],
        ["ans", T("AM: 6.8 h. SSB: 56 h, 9.2 dB lower")],
      ], W("chain", { w: FW, h: 110, blocks: [["Battery", "12 V, 60 Ah"], ["Radio", "50% loss"]] }), { gap: 12 }),

      /* ---------------- 7. Choosing an AM method ---------------- */
      divider(P7, { x: [0, 10], y: [0, 4.6], yaxisLine: false, xaxis: "bottom", curves: [[3.3, 0, 0], [1.7, 0, 0], [0.1, 1, 0]].map(([y0, side]) => ({ f: (f) => y0 + band(5, 3, 0.8, side, 0.09)(f), cls: "s2", n: 1600, fill: "f2", base: y0 })), arrows: [[5, 3.3, 5, 4.5, 1]] }),

      { kind: "concept", part: P7, title: "Four AM methods compared",
        blocks: [TB(["Method", "$B_T$", "Strengths", "Limits", "Typical use"], [
          ["Standard AM", "$2W$", "A cheap receiver with an envelope detector", "At least 2/3 of the power is in the carrier.", "Medium-wave radio, aircraft radio"],
          ["DSB-SC", "$2W$", "All the power carries the message.", "A coherent detector with the exact carrier", "The stereo signal inside FM radio"],
          ["SSB", "$W$", "Half the band, and all the power in one sideband", "A coherent detector and a sharp filter", "Ship radio, power line carrier"],
          ["VSB", "$W + f_v$", "Little more band than SSB, also for video", "A coherent detector and a special filter", "Analog TV pictures"],
        ], { full: true, widths: [184, 104, 296, 296, 240] }),
          T("Choose <b>standard AM</b> when one transmitter serves many cheap receivers, and <b>SSB</b> when the band is crowded or the power is small. Choose <b>VSB</b> for video, and <b>DSB-SC</b> when the receiver has a pilot carrier and the band is wide enough.")] },

      { kind: "concept", part: P7, title: "Power line carrier", colw: [FW, 652],
        top: [T("The line carries 50 Hz power and also signals at about 30 to 500 kHz: speech, data, and <b>protection signals</b>, which tell the relay at the other end to open its breaker.")],
        cols: [[DEF([
          ["1", 0, "Line trap: a coil", "It passes 50 Hz and blocks the carrier, which stays on the line."],
          ["2", 0, "Coupling capacitor", "It passes the carrier, and blocks the high voltage of 50 Hz."],
          ["3", 1, "Terminal", "It sends and receives with SSB, 4 kHz per channel. Many links share the band."],
        ], { rowh: 134, gap: 14 })], [W("plcLink", { w: 652, h: 366 })]] },

      { kind: "visual", part: P7, title: "Line traps on a 110 kV line", colw: COLW,
        cols: [[DEF([
          ["1", 0, "Three coils hang on the tower", "There is one line trap in each of the three phases."],
          ["2", 0, "The full current of the line flows through them", "So each coil has a thick conductor, and it is large and heavy."],
          ["3", 0, "A tuning unit is inside the coil", "It makes the trap block one band of carrier frequencies."],
        ], { rowh: 124, gap: 16 }), T("The coupling capacitors and the terminals stand in the substation next to the tower.")],
        [IMG("img/ch04/plc-line-traps.jpg", { w: 340, h: 453, alt: "Three line traps hanging in the phase conductors of a 110 kV pylon" })]],
        src: [SRC("https://commons.wikimedia.org/wiki/File:Electricity_pylon_with_line_traps_and_optical_fiber_cable.jpg", "Den Siaopin, CC BY-SA 3.0")] },

      example(P7, "Example: the line trap and the coupling capacitor", "Trap <b>1 mH</b>, capacitor <b>5 nF</b>, carrier <b class='c1'>200 kHz</b>. For the carrier, the line is like <b>400 Ω</b>.", "the reactances at 50 Hz and at 200 kHz", [
        ["Equation", "\\cH{X_L} = 2\\pi\\cT{f}L, \\qquad \\cH{X_C} = 1/(2\\pi\\cT{f}C)"],
        ["50 Hz", "\\cH{X_L} = 2\\pi \\times 50 \\times 0.001 = \\cH{0.314}\\ \\text{Ω}", "\\cH{X_C} = \\dfrac{1}{2\\pi \\times 50 \\times 5 \\times 10^{-9}} = \\cH{637}\\ \\text{kΩ}"],
        ["200 kHz", T("The frequency is $200\\,000/50 = 4000$ times higher. $X_L$ rises and $X_C$ falls by this factor:"), "\\cH{X_L} = 0.314 \\times 4000 = \\cH{1257}\\ \\text{Ω} > 400\\ \\text{Ω}", "\\cH{X_C} = 637\\,000/4000 = \\cH{159}\\ \\text{Ω} < 400\\ \\text{Ω}"],
        ["ans", T("50 Hz takes the trap. The carrier takes the line and the capacitor.")],
      ], plot({ h: 330, x: [1.3, 6], y: [-1.2, 6.6], xaxis: "bottom", xticks: [[log10(50), "50 Hz"], [log10(200000), "200 kHz"]], yticks: [[0, "1 Ω"], [3, "1 kΩ"], [6, "1 MΩ"]], xlabel: "$f$", pad: { l: 74, r: 40, t: 24, b: 42 },
        curves: [{ f: (x) => log10(TAU * Math.pow(10, x) * 0.001), cls: "s2" }, { f: (x) => -log10(TAU * Math.pow(10, x) * 5e-9), cls: "s1" }, { f: () => log10(400), n: 2, cls: "sd pl-dash" }],
        dots: [[log10(50), log10(0.314), "f2 s2"], [log10(2e5), log10(1257), "f2 s2"], [log10(50), log10(636600), "f1 s1"], [log10(2e5), log10(159), "f1 s1"]], labels: [[2.6, 0.2, "trap $X_L$", "tl", "c2"], [2.5, 5.4, "capacitor $X_C$", "l", "c1"], [2.0, 2.65, "line", "b"]] }), { gap: 16, show: [[0, 4]] }),

      solved(P7, "Example: channels on a power line", "A power company may use 40 to 500 kHz on its lines, but it must keep 280 to 320 kHz free for the radio beacons of ships. An SSB channel is 4 kHz wide. Each link needs one channel in each direction. How many links are possible with SSB, and how many with DSB-SC? Why does the company use SSB?", [
        ["Bands", T("Below the ships: $280 - 40 = 240$ kHz<br>Above the ships: $500 - 320 = 180$ kHz")],
        ["SSB", T("$240/4 = 60$ and $180/4 = 45$: 105 channels<br>A link needs two: $105/2 = 52.5$, so 52 links")],
        ["DSB-SC", T("Two sidebands: $2 \\times 4 = 8$ kHz per channel<br>$240/8 = 30$, and $180/8 = 22.5$, so 22<br>$30 + 22 = 52$ channels, so $52/2 = 26$ links")],
        ["ans", T("SSB: 52 links, two times as many as DSB-SC")],
      ], plot({ h: 230, x: [0, 540], y: [0, 1.6], xaxis: "bottom", xticks: [[40, "40"], [280, "280"], [500, "500"]], yticks: [], grid: false, yaxisLine: false, xlabel: "kHz", pad: { l: 14, r: 62, t: 24, b: 42 },
        curves: [[40, 280, 1, "1"], [320, 500, 1, "1"], [280, 320, 0.6, "d"]].map(([a, b, v, c]) => ({ f: () => v, x: [a, b], cls: "s" + c, fill: "f" + c, n: 2 })), labels: [[300, 1.05, "ships", "b"]] }), { gap: 12 }),

      inClass(4, 1, 2, practice(P7, "Practice: a protection signal in bad weather", "A relay signal must cross a 230 kV line. In bad weather, the line loses 45 dB. The transmitter gives 40 W in total. The receiver needs at least −3 dBm of power that carries the message. Is the link safe with standard AM at full modulation, and with SSB? Choose one method, with two reasons.", [
        ["Total", "10\\log_{10}(40\\,000\\ \\text{mW}/1\\ \\text{mW}) = \\cH{46.0}\\ \\text{dBm}"],
        ["AM", "\\cR{\\eta} = \\dfrac{\\mu^2}{2 + \\mu^2} = \\dfrac{1^2}{2 + 1^2} = \\dfrac{1}{3}", "10\\log_{10}(1/3) = -4.8\\ \\text{dB}", "46.0 - 4.8 - 45 = \\cH{-3.8}\\ \\text{dBm}"],
        ["SSB", "\\cR{\\eta} = 1: \\quad 46.0 - 45 = \\cH{+1.0}\\ \\text{dBm}"],
        ["ans", T("AM fails. Choose SSB: all the power is in the message (4 dB to spare), and it needs half the band.")],
      ], W("amScene", { kind: "line", w: FW, h: 190, label: "45 dB" }), { gap: 10 })),

      inClass(4, 2, 2, practice(P7, "Practice: choose the method", "Choose standard AM, SSB or VSB for each system, with two reasons: (a) a school in the mountains sends lessons to 300 homes, and each family builds its own receiver from a small kit, (b) speech links between twelve substations over the same high-voltage lines, and (c) a camera signal from almost 0 Hz to 4 MHz for a channel of 5 MHz.", [
        ["", T("<b>Standard AM</b>: the envelope detector needs only a diode, $C$ and $R$, and no exact carrier. Only one transmitter pays for the carrier.")],
        ["", T("<b>SSB</b>: many links share one narrow band, and all the power carries the message.")],
        ["", T("<b>VSB</b>: two sidebands need 8 MHz, too much. SSB needs a gap at 0 Hz for its filter.")],
      ], [
        W("amScene", { kind: "broadcast", w: FW, h: 106 }), W("amScene", { kind: "line", w: FW, h: 106 }),
        spec(106, { x: [0, 5.6], y: [0, 1.4], pad: { l: 10, r: 68, t: 12, b: 36 }, xlabel: "MHz", xticks: [[0, "0"], [4, "4"]], curves: [{ f: (f) => voice(f / 4), cls: "s0", fill: "f0", n: 1600 }] }),
      ], { labelw: 0, letters: true, rowh: 106, gap: 8 })),

      /* ---------------- 8. Chapter review and homework ---------------- */
      divider(P8, { y: [-1.7, 1.7], curves: amLines(0.7, 0.95, 10) }),

      { kind: "summary", part: P8, title: "Summary",
        cols: [[
          DEF([
            ["1", 2, "The AM signal", "The height of the carrier follows the message. No distortion for $\\mu \\le 1$."],
            ["2", 1, "Spectrum", "A carrier line and two sidebands, $B_T = 2W$. Each side line has the height $\\mu A_c/2$."],
            ["3", 2, "Power", "$P_T = P_c(1 + \\mu^2/2)$. At most one third of it carries the message."],
            ["4", 3, "Envelope detector", "Diode, $C$ and $R$. $RC$ too small: ripple. $RC$ too large: diagonal clipping."],
          ], { gap: 12 }),
        ], [
          DEF([
            ["5", 1, "Superheterodyne receiver", "Every station moves to one IF. The RF filter must stop the image, $2f_{\\text{IF}}$ higher."],
            ["6", 0, "AM without the carrier", "DSB-SC, SSB and VSB save power, but need a coherent detector. SSB: $B_T = W$"],
            ["7", 0, "Choosing", "AM for cheap receivers, SSB for a crowded band or a small power, VSB for video"],
          ], { gap: 12 }),
        ]] },

      { kind: "formulas", part: P8, title: "Key formulas (1): signal, spectrum, power",
        cols: [[
          KEY("s(t) = \\cH{[A_c + m(t)]}\\cos(2\\pi\\cT{f_c}t)"),
          KEY("\\text{one tone: } \\cH{A_c}[1 + \\cH{\\mu}\\cos(2\\pi\\cT{f_m}t)]\\cos(2\\pi\\cT{f_c}t)"),
          KEY("\\cH{\\mu} = \\dfrac{A_m}{A_c} = \\dfrac{A_{\\max} - A_{\\min}}{A_{\\max} + A_{\\min}}"),
          KEY("\\text{side lines: } \\cH{\\mu A_c/2} \\;\\text{at}\\; \\cT{f_c \\pm f_m}"),
        ], [
          KEY("\\cH{P_c} = \\dfrac{A_c^2}{2R}, \\qquad \\text{one sideband: } \\dfrac{\\cH{\\mu^2}}{4}\\cH{P_c}"),
          KEY("\\cR{P_T} = \\cH{P_c}\\left(1 + \\dfrac{\\cH{\\mu^2}}{2}\\right)"),
          KEY("\\cR{\\eta} = \\dfrac{\\cH{\\mu^2}}{2 + \\cH{\\mu^2}}"),
          KEY("\\dfrac{V_2}{V_1} = 10^{\\text{dB}/20}, \\qquad \\dfrac{P_2}{P_1} = 10^{\\text{dB}/10}"),
        ]] },

      { kind: "formulas", part: P8, title: "Key formulas (2): detectors, bandwidth, receiver",
        cols: [[
          KEY("\\dfrac{10}{\\cT{f_c}} \\le RC \\le \\dfrac{\\sqrt{1 - \\cH{\\mu^2}}}{2\\pi\\cT{f_m}\\cH{\\mu}}"),
          KEY("\\text{DSB-SC: } s(t) = \\cH{A}\\,m(t)\\cos(2\\pi\\cT{f_c}t)"),
          KEY("\\text{coherent detector: } \\cR{y(t)} = \\tfrac{\\cH{A}}{2}\\,m(t)\\cos\\cS{\\phi}"),
        ], [
          KEY("\\text{AM and DSB-SC: } \\cT{B_T = 2W}"),
          KEY("\\text{SSB: } \\cT{B_T = W}, \\qquad \\text{VSB: } \\cT{B_T = W + f_v}"),
          KEY("\\cT{f_{\\text{LO}}} = \\cT{f_{\\text{RF}}} + \\cR{f_{\\text{IF}}}"),
          KEY("\\cT{f_{\\text{image}}} = \\cT{f_{\\text{RF}}} + 2\\cR{f_{\\text{IF}}}"),
        ]] },

      { kind: "terms", part: P8, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["envelope", "the line through the positive peaks, $A_c + m(t)$"],
          ["modulation index $\\mu$", "the amplitude of the message divided by the amplitude of the carrier"],
          ["standard AM, DSB-LC", "double sideband, large carrier: the carrier and both sidebands"],
          ["sidebands", "the spectrum of the message above $f_c$ (USB) and below $f_c$ (LSB)"],
          ["power efficiency $\\eta$", "the part of the total power that is in the sidebands"],
          ["envelope detector", "a diode with $C$ and $R$ that follows the envelope"],
          ["diagonal clipping", "$RC$ is too large, and the output cannot fall as fast as the envelope"],
          ["coherent detector", "a multiplier with the exact carrier, and a low-pass filter"],
          ["power line carrier", "signals at 30 to 500 kHz on a high-voltage line"],
          ["intermediate frequency (IF)", "the fixed frequency to which the receiver moves every station"],
          ["image frequency", "a second frequency that the mixer also moves to the IF"],
        ], { full: true, widths: [350, null] })] },

      { kind: "review", part: P8, title: "Review questions",
        blocks: [L([
          "A station changes $\\mu$ from 0.5 to 1. How does the sideband power change, and why?",
          "The carrier carries no message. Why does a radio station still send it?",
          "The output of an envelope detector falls along straight lines. What do you change?",
          "Why does an envelope detector fail for DSB-SC?",
          "Why does power line carrier use SSB, and not standard AM?",
          "A better IF filter does not remove the image. Why not?",
        ], { ordered: true })],
        answer: [L([
          "It becomes four times larger, because the sideband power is $\\mu^2P_c/2$.",
          "Then $A_c + m(t)$ stays positive, and a cheap envelope detector can read the message.",
          "$RC$ is too large. Take a smaller $R$ or a smaller $C$.",
          "The envelope is $A|m(t)|$. The sign of $m(t)$ is only in the phase of the carrier.",
          "Half the band gives twice as many links, and all the power carries the message.",
          "Behind the mixer, both stations have the same frequency. Only the RF filter can help.",
        ], { ordered: true })] },

      homework(1, 1, [
          "A transmitter has a carrier of 24 V at 603 kHz. The message is a tone of 15 V at 4 kHz. Write the equation of the AM signal, draw its one-sided spectrum, and find the bandwidth. Up to which amplitude may the tone rise before the signal is distorted?",
          "The envelope of an AM signal in 75 Ω moves between 30 V and 90 V. Find the modulation index, the carrier power and the total power. Which part of the total power carries the message?",
        ], [
          "$\\mu = 15/24 = 0.625$, so $s(t) = 24[1 + 0.625\\cos(8000\\pi t)]\\cos(1\\,206\\,000\\pi t)$ V.<br>Lines: 24 V at 603 kHz, and $15/2 = 7.5$ V at $603 \\pm 4 = 599$ and 607 kHz. $B_T = 2 \\times 4 = 8$ kHz.<br>The tone may rise up to 24 V, because then $\\mu = 24/24 = 1$.",
          "$\\mu = (90 - 30)/(90 + 30) = 0.5$ and $A_c = (90 + 30)/2 = 60$ V.<br>$P_c = 60^2/(2 \\times 75) = 24$ W. $P_T = 24(1 + 0.5^2/2) = 27$ W.<br>The sidebands have $27 - 24 = 3$ W: $3/27 = 11$%.",
        ]),

      homework(2, 3, [
          "Listeners say that the voice of a radio station is too quiet. The manager wants to double the power of the carrier, and to leave the message as it is. Does the voice become louder? Explain with the spectrum, and suggest a better way.",
          "The detector of a 455 kHz receiver has $R = 15$ kΩ. The voice goes up to 3 kHz, with an index of at most 0.8. Find the range of $RC$, and choose $C$ from 1, 2.2 and 4.7 nF. By mistake, a technician puts in 22 nF. Draw the voltage of $C$ for a tone of 3 kHz, and explain what is wrong.",
        ], [
          "No. The side lines have the height $A_m/2$, and $A_m$ does not change. Only the carrier line grows, so $\\mu = A_m/A_c$ becomes even smaller. Better: a larger message, as long as $\\mu \\le 1$. A limiter cuts the loudest peaks.",
          "The limits are $10/455\\,000 = 22.0$ µs and $\\surd(1 - 0.8^2)/(2\\pi \\times 3000 \\times 0.8) = 39.8$ µs.<br>Divide by 15 kΩ: $22.0/15 = 1.47$ nF to $39.8/15 = 2.65$ nF, so 2.2 nF.<br>With 22 nF, $RC = 15 \\times 22 = 330$ µs: $C$ falls too slowly and misses the low parts of the tone (diagonal clipping).",
        ]),

      homework(3, 5, [
          "A short-wave radio is tuned to 9.5 MHz. Its RF filter passes 9.0 to 10.5 MHz, and its oscillator works above the station. Find the oscillator frequency and the image for an IF of 455 kHz, and for an IF of 1.6 MHz. Which IF is better, and why?",
          "An old power line carrier terminal uses standard AM with a carrier of 20 W and an index of 0.6. A new terminal sends only one of the two sidebands, with the same power in it. Find the power of both terminals. Give two reasons for the new terminal, and say what its receiver needs.",
        ], [
          "IF 455 kHz: $f_{\\text{LO}} = 9.5 + 0.455 = 9.955$ MHz, image $9.5 + 2 \\times 0.455 = 10.41$ MHz.<br>IF 1.6 MHz: $f_{\\text{LO}} = 9.5 + 1.6 = 11.1$ MHz, image $9.5 + 2 \\times 1.6 = 12.7$ MHz.<br>Choose 1.6 MHz: the RF filter stops 12.7 MHz, but it passes 10.41 MHz.",
          "Old: $20(1 + 0.6^2/2) = 23.6$ W. New: $(0.6^2/4) \\times 20 = 1.8$ W.<br>Reasons: it needs far less power, and only half of the band, so two times as many links fit on the line. Its receiver needs a coherent detector with the exact carrier.",
        ]),

      /* ---------------- 9. Examples to review at home: only what the lecture part teaches ---------------- */
      divider(P9, { y: [-1.7, 1.9], curves: amLines(0.4, 1, 9).concat([{ f: detected(0.4, 9, 0.6, 2), cls: "s3", n: 1200 }]) }),

      home(P1, true, solved(P1, "Example: the microphone of a control room", "A sine as loud as a normal voice gives 8.5 V RMS at the output of the microphone amplifier. The carrier of the transmitter has a peak value of 30 V. In an emergency, the operator speaks 12 dB louder. Find the modulation index for both voices. By how many decibels must a limiter reduce the loud voice?", [
        ["Peak", "\\cH{A_m} = \\sqrt{2}\\,V_{\\text{rms}} = 1.414 \\times 8.5 = \\cH{12.0}\\ \\text{V}"],
        ["Normal", "\\cH{\\mu} = \\dfrac{A_m}{A_c} = \\dfrac{12.0}{30} = \\cH{0.40}"],
        ["Loud", rule("\\text{voltage ratio} = 10^{\\text{dB}/20}"), "\\cH{\\mu} = 0.40 \\times 10^{12/20} = 0.40 \\times 3.98 = \\cH{1.59}"],
        ["Limiter", "\\text{from 1.59 to 1: } 20\\log_{10}1.59 = \\cR{4.0}\\ \\text{dB}"],
        ["ans", T("0.40, and 1.59: overmodulated. The limiter takes away 4 dB.")],
      ], mini(240, { x: [0, 4], y: [-1.6, 2], curves: [{ f: (t) => (t < 2 ? 0.35 : 1.35) * sin(3 * TAU * t), cls: "s0", n: 1600 }], labels: [[0.1, 0.9, "normal voice", "l"], [2.05, 1.95, "loud voice", "l"]] }), { gap: 12 })),

      home(P2, true, example(P2, "Example: the index from a spectrum analyser", "Carrier line <b class='c2'>30 dBm</b>, each side line <b class='c2'>20 dBm</b>", "the modulation index $\\mu$", [
        ["Variables", T("The side line is $30 - 20 = 10$ dB below the carrier line.")],
        ["Equation", "\\dfrac{\\text{side line}}{\\text{carrier line}} = \\dfrac{\\cH{\\mu A_c/2}}{\\cH{A_c}} = \\dfrac{\\cH{\\mu}}{2}", rule("\\text{voltage ratio} = 10^{\\text{dB}/20}")],
        ["Substitute", "\\dfrac{\\cH{\\mu}}{2} = 10^{-10/20} = 0.316"],
        ["Calculate", "\\cH{\\mu} = 2 \\times 0.316 = \\cH{0.632}"],
        ["ans", T("$\\mu = 0.63$: 63% modulation")],
      ], [plot({ h: 270, x: [-5, 5], y: [0, 36], xticks: [[-3, "$f_c - f_m$"], [3, "$f_c + f_m$"]], yticks: [0, 10, 20, 30], ylabel: "dBm", xlabel: "$f$", xaxis: "bottom", pad: { l: 58, r: 50, t: 34, b: 42 },
        stems: [{ x: [-3, 0, 3], y: [20, 30, 20], cls: "2", arrow: true }] }), T("An analyser shows each line in dBm, the power compared with 1 mW.")], { gap: 16 })),

      home(P3, false, solved(P3, "Example: the voltage of the antenna cable", "A 50 Ω cable brings the 10 kW carrier of a radio station to the antenna. The cable holds a peak voltage of 1.8 kV. Is the cable safe at full modulation? Which index is the largest that is safe, and how much sideband power does the station lose compared with full modulation?", [
        ["Carrier", "\\cH{P_c} = \\dfrac{A_c^2}{2R}: \\; \\cH{A_c} = \\sqrt{2 \\times 50 \\times 10^4} = \\cH{1000}\\ \\text{V}"],
        ["Peak", "\\cH{A_{\\max}} = A_c(1 + \\mu) = 1000 \\times 2 = \\cH{2000}\\ \\text{V}"],
        ["Safe", "1000(1 + \\cH{\\mu}) = 1800 \\;\\Rightarrow\\; \\cH{\\mu = 0.8}"],
        ["Sidebands", "\\dfrac{\\cH{\\mu^2}}{2}\\cH{P_c}: \\; \\dfrac{1}{2} \\times 10 = \\cH{5}, \\; \\dfrac{0.64}{2} \\times 10 = \\cH{3.2}\\ \\text{kW}"],
        ["ans", T("Not safe: 2 kV. At most $\\mu = 0.8$, with 1.8 kW less in the sidebands.")],
      ], W("amScene", { kind: "station", label: "50 Ω cable", w: FW, h: 230 }), { labelw: 124, gap: 16 })),

      home(P3, true, solved(P3, "Example: a power meter behind an attenuator", "The radio of a repair team is too strong for a power meter, so an attenuator of 30 dB stands in front of the meter. The meter shows 13.0 dBm without a message and 14.2 dBm with a tone. Find the carrier power of the radio in watts, the modulation index, and the power of one sideband in dBm.", [
        ["Carrier", "13.0 + 30 = 43\\ \\text{dBm}", "\\cH{P_c} = 10^{43/10}\\ \\text{mW} = \\cH{20.0}\\ \\text{W}"],
        ["Ratio", "\\dfrac{\\cR{P_T}}{\\cH{P_c}} = 10^{(14.2 - 13.0)/10} = 1.318 = 1 + \\dfrac{\\cH{\\mu^2}}{2}"],
        ["Index", "\\cH{\\mu^2} = 2 \\times 0.318 = 0.637, \\quad \\cH{\\mu = 0.80}"],
        ["Sideband", "\\dfrac{\\cH{\\mu^2}}{4}\\cH{P_c} = \\dfrac{0.637}{4} \\times 20.0 = \\cH{3.18}\\ \\text{W}", "10\\log_{10}3180 = \\cH{35.0}\\ \\text{dBm}"],
        ["ans", T("20 W, $\\mu = 0.80$, and 35 dBm")],
      ], W("chain", { w: FW, h: 110, blocks: [["Attenuator", "−30 dB"], ["Meter", "in dBm"]] }), { gap: 16 })),

      home(P5, true, solved(P5, "Example: choose the intermediate frequency", "A company designs a receiver for the aircraft band, 118 to 137 MHz. One fixed filter in front of the mixer passes the whole band. The oscillator is above the station. The intermediate frequency can be 455 kHz or 10.7 MHz. Where are the images in each case? Which one is right, and which range must the oscillator cover?", [
        ["Equation", "\\cT{f_{\\text{image}}} = f_{\\text{RF}} + 2f_{\\text{IF}}, \\;\\; \\cT{f_{\\text{LO}}} = f_{\\text{RF}} + f_{\\text{IF}}"],
        ["455 kHz", T("Images 0.91 MHz higher: 118.91 to 137.91 MHz. Most are inside the band.")],
        ["10.7 MHz", T("Images 21.4 MHz higher: 139.4 to 158.4 MHz. All are outside the band."), "118 + 10.7 = \\cT{128.7}, \\;\\; 137 + 10.7 = \\cT{147.7}"],
        ["ans", T("10.7 MHz: no image passes the filter. $f_{\\text{LO}}$: 128.7 to 147.7 MHz")],
      ], (() => {
        const ax = { h: 250, x: [112, 163], y: [0, 1.6], xaxis: "bottom", xticks: [[118, "118"], [137, "137"]], yticks: [], grid: false, yaxisLine: false, xlabel: "MHz", pad: { l: 14, r: 72, t: 24, b: 42 } }, b = { f: () => 1, x: [118, 137], cls: "s1", fill: "f1", n: 2 }, lab = [127.5, 0.5, "aircraft", "c", "c1"];
        return DRAW(plot(Object.assign({ curves: [b], labels: [lab] }, ax)), plot(Object.assign({}, ax, { xticks: [[118, "118"], [137, ""], [158.4, "158.4"]], curves: [b, { f: () => 0.75, x: [139.4, 158.4], cls: "s5", fill: "f5", n: 2 }], labels: [lab, [148.9, 0.38, "images", "c", "c5"]] })), { step: 3 });
      })(), { gap: 16 })),

      home(P6, false, solved(P6, "Example: the constants of a multiplier", "A laboratory tests a multiplier chip with a known message $m(t)$. The output is $s(t) = A\\,m(t)\\cos(Bt)$. The figure shows both spectra against $\\omega$ in rad/s. Find $A$ and $B$. Which carrier frequency does the chip use, and how wide is the band of the output, both in kHz?", [
        ["Read", T("$M(\\omega)$: height 4, up to $2000\\pi$ rad/s<br>$S(\\omega)$: height 10, around ±$60\\,000\\pi$ rad/s")],
        ["Height", T("Each of the two copies has $A/2$ of the height: $(A/2) \\times 4 = 10$, so $A = 5$.")],
        ["Carrier", "\\cT{B = 2\\pi f_c}: \\;\\; \\cT{f_c} = 60\\,000\\pi/2\\pi = \\cT{30}\\ \\text{kHz}"],
        ["Band", "\\cT{W} = 2000\\pi/2\\pi = 1\\ \\text{kHz}, \\;\\; \\cT{B_T = 2W}"],
        ["ans", T("$A = 5$, $B = 60\\,000\\pi$ rad/s,<br>$f_c = 30$ kHz, $B_T = 2$ kHz")],
      ], [
        plot({ h: 166, x: [-80, 80], y: [0, 13], yaxis: "zero", xaxis: "bottom", xticks: [[0, ""], [8, "$2000\\pi$"]], yticks: [], grid: false, xlabel: "$\\omega$", ylabel: "$M(\\omega)$", pad: { l: 14, r: 44, t: 24, b: 42 }, curves: [{ f: (f) => 4 * tri(f / 8), cls: "s0", fill: "f0", n: 2400 }], labels: [[-6, 4.2, "4", "br"]] }),
        plot({ h: 196, x: [-80, 80], y: [0, 13], yaxis: "zero", xaxis: "bottom", xticks: [[-60, "$-60\\,000\\pi$"], [60, "$60\\,000\\pi$"]], yticks: [], grid: false, xlabel: "$\\omega$", ylabel: "$S(\\omega)$", pad: { l: 14, r: 44, t: 24, b: 42 }, curves: [{ f: (f) => 10 * tri((abs(f) - 60) / 8), cls: "s0", fill: "f0", n: 2400 }], labels: [[60, 10.2, "10", "b"], [-60, 10.2, "10", "b"]] }),
      ], { gap: 9 })),

      home(P6, true, solved(P6, "Example: a carrier that drifts", "A fishing boat receives a coast station on 8 MHz. In the heat, the oscillator of its radio is wrong by 3 parts per million. The station sends a test tone of 1 kHz, first with DSB-SC and then with SSB. What does the crew hear each time? Which method is better for this radio, and why?", [
        ["Error", "\\cT{\\Delta f} = 8 \\times 10^6 \\times 3 \\times 10^{-6} = \\cT{24}\\ \\text{Hz}"],
        ["DSB-SC", T("The tone is multiplied by $\\cos(2\\pi\\Delta f\\,t)$. This is 0 two times per period: $2 \\times 24 = 48$ times per second.")],
        ["SSB", T("Only one side line, so only one tone:"), "1000 - 24 = \\cT{976} \\;\\text{ or }\\; 1000 + 24 = \\cT{1024}\\ \\text{Hz}"],
        ["ans", T("DSB-SC: the tone comes and goes. SSB is better: only the pitch changes.")],
      ], [["DSB-SC", (t) => cos(TAU * 0.75 * t) * cos(8 * TAU * t)], ["SSB", (t) => cos(8.2 * TAU * t)]].map(([name, f], k) => {
        const ax = { y: [-1.15, 2], labels: [[0.05, 2.15, name + ": the output", "tl"]] };
        return DRAW(mini(166, ax), mini(166, Object.assign({ curves: [{ f, cls: "s3", n: 1600 }] }, ax)), { step: k + 2 });
      }), { gap: 16 })),
    ],
  });
})();
