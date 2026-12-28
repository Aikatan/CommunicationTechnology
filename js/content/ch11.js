/* Chapter 11 - Transmission Lines and Microwave Links
   The look of Chapters 1 to 3: content 16 pt, text 60 : figure 40 on every slide with a figure.
   Colours: orange = voltage, power, gain, loss, and the radius of the Fresnel zone; blue = frequency, wavelength,
   length, distance, height above the ground (as in Chapter 10);
   purple = the reflected wave; green = the load, a result.
   One letter, one meaning: L', C' = inductance and capacitance per metre, L with a word = a loss in dB,
   l = length of a line, d = length of a hop, D = diameter of a dish, h = a height.
   Taught in Chapter 10 and only used here: the link budget, P_min and M, the straight ray over an earth of 8493 km, the Fresnel zone.
   alpha is the attenuation of a cable here and the roll-off factor in Chapter 9; eta is the efficiency of a dish here and the spectral efficiency there.
   Since 2026-12-27 this is a reserve chapter: the main version of the course is ch11-12.js.
   A step that uses a ready-made formula shows it in the step: rule(tex). */
(function () {
  const { T, L, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS, SP, QUICK } = App.B;
  const P1 = "Transmission lines", P2 = "Reflection and matching", P3 = "Loss and waveguides", P4 = "Microwave links and dishes",
    P5 = "Planning a microwave hop", P6 = "Choosing the medium", P7 = "Chapter review", P8 = "Examples to review at home";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, exp = Math.exp, abs = Math.abs, sqrt = Math.sqrt, log10 = Math.log10, rain = App.ch11.rain;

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
  const home = (topic, hard, x) => Object.assign(x, { part: P8, kicker: "Review at home · " + topic + (hard ? " · harder" : "") });
  // a practice in class: session n, problem i of m. The steps are the instructor's answer
  const inClass = (n, i, m, x) => Object.assign(x, { kicker: "Practice in class " + n + " · problem " + i + " of " + m });
  // homework: slide n, the first problem has the number start. At most 6 problems in a chapter, about 55 minutes
  const homework = (n, start, problems, answers) => ({ kind: "homework", part: P7, title: "Homework (" + n + ")",
    blocks: [L(problems, { ordered: true, start, style: { display: "flex", flexDirection: "column", gap: "14px" } })], answer: [L(answers, { ordered: true, start })] });
  // a rule that a step uses, in grey (never only a code)
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });
  const table = (part, title, head, rows, widths, text, o) => Object.assign({ kind: "concept", part, title, blocks: [TB(head, rows, Object.assign({ full: true, widths }, o)), T(text)] });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
  const pair = (h, a, b) => G([mini(h, Object.assign({ w: 209, pad: { l: 6, r: 24, t: 18, b: 4 } }, a)), mini(h, Object.assign({ w: 209, pad: { l: 6, r: 24, t: 18, b: 4 } }, b))], { gap: 16 });
  const scene = (kind, h, o) => W("radioScene", Object.assign({ kind, w: FW, h }, o));
  const line = (h, o) => W("lineLoad", Object.assign({ w: FW, h }, o));
  const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, k) => a + k * d);
  const dashed = (f, o) => Object.assign({ f, cls: "sd pl-dash pl-thin", n: 2 }, o);

  /* ---- signals ---- */
  const bell = (c, w, a) => (x) => (a == null ? 1 : a) * exp(-Math.pow((x - c) / w, 2));
  // the voltage on a line at the distance x (in wavelengths, the load at 0, the line at x < 0) and its largest value
  const snap = (g, ph) => (x) => cos(TAU * x - ph) + g * cos(TAU * x + ph);
  const env = (g) => (x) => sqrt(1 + g * g + 2 * g * cos(2 * TAU * x));
  // the power along a cable in dBm
  const fall = (p0, a, x) => ({ f: (l) => p0 - a * l / 100, x });
  const lobe = (g0, th) => (a) => Math.max(0, g0 - 12 * Math.pow(a / th, 2));

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7, P8];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part), { style: { gap: "16px" } }), W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "11", reserve: true, title: "Transmission Lines and Microwave Links", pt: 16,
    slides: [

      /* ---------------- 1. Transmission lines ---------------- */
      divider(P1, { x: [0, 2], curves: [{ f: (x) => cos(TAU * x), cls: "s2", n: 900 }, { f: (x) => cos(TAU * x - 0.9), cls: "s2 pl-thin pl-dash", n: 900 }], spans: [[0, 1, -1.2, 1, ""]] }),

      concept(P1, "A line guides a wave, a link sends it through the air", DEF([
        ["1", 1, "Transmission line", "Two conductors, or a metal pipe, guide the wave from the radio to the antenna. The wave loses power in the metal and in the insulation."],
        ["2", 2, "Microwave link", "Two dish antennas on towers send the wave through the air in a narrow beam. No cable is needed between the towers, but the path must be clear."],
      ], { rowh: 200, gap: 20 }), [scene("feeder", 200), scene("hop", 200)],
      { bottom: [T("Most microwave links need both: a short line at each end, and the air between them.")] }),

      concept(P1, "Where lines and links are used", DEF([
        ["1", 0, "Data networks", "Twisted pairs connect computers in an office, and meters and relays in a substation."],
        ["2", 0, "Mobile phones", "Coaxial cables feed the antennas. A microwave link connects a station that has no fibre."],
        ["3", 0, "Power companies", "A microwave link carries measured values and protection signals from a remote substation."],
        ["4", 0, "Radar", "The transmitter sends strong pulses. A metal pipe, the waveguide, carries them to the antenna."],
      ], { rowh: 122, gap: 12 }), [W("site", { kind: "office", w: FW, h: 122 }), scene("base", 122), scene("power", 122), scene("radar", 122)]),

      concept(P1, "When a wire is a transmission line", DEF([
        ["1", 0, "The length is much shorter than $\\lambda$", "With $\\lambda/100$, only 360°/100 = 3.6° of the wave lie on the wire. The voltage is almost the same everywhere: a simple wire."],
        ["2", 1, "The length is $\\lambda/10$", "The wire holds 360°/10 = 36° of the wave. When one end is at the peak, the other end has only $\\cos 36^\\circ = 0.81$ of it."],
        ["3", 2, "The length is $\\lambda$", "Every value of the voltage stands somewhere on the wire at the same time."],
      ], { rowh: 128, gap: 12 }), [[0.01, "$\\lambda/100$"], [0.1, "$\\lambda/10$"], [1, "$\\lambda$"]].map(([k, name], i) =>
        mini(128, { x: [0, 1], y: [-1.25, 1.25], pad: { l: 14, r: 84, t: 14, b: 4 }, curves: [{ f: (x) => cos(TAU * k * x), cls: "s2", n: 400 }], vlines: [[1, "sd pl-dash"]], labels: [[1.06, 0.62, name, "l", "c1"]] })),
      { top: [T("The voltage travels along a wire as a wave with the speed $v$ and the frequency $f$. One period of 360° fills one wavelength, $\\lambda = v/f$. Each graph shows the voltage along one wire at one moment.")],
        bottom: [T("A wire longer than about $\\lambda/10$ is a <b>transmission line</b>. The limit is a rule of experience.")] }),

      concept(P1, "A long power line is a transmission line too", DEF([
        ["50", 1, "The wavelength at 50 Hz", "On an overhead line the wave is almost as fast as light: $\\lambda = 3\\times10^8/50$ m = 6000 km. One tenth of it is 600 km."],
        ["18°", 1, "A line of 300 km", "It holds 300/6000 × 360° = 18° of the wave. Power engineers need a small error, so they use the long-line model already above about 250 km."],
        ["µs", 2, "A lightning surge", "It rises in about 1.2 µs. In this time it moves $3\\times10^8 \\times 1.2\\times10^{-6}$ = 360 m. For the surge, even a line of 4 km is a transmission line."],
      ], { rowh: 158, gap: 14 }), [
        plot({ h: 250, x: [0, 6000], y: [-1.2, 1.7], xticks: [[600, "600"], [3000, "3000"], [6000, "6000"]], yticks: [], grid: false, xlabel: "km", ylabel: "voltage at 50 Hz", pad: { l: 20, r: 62, t: 36, b: 40 }, curves: [{ f: (x) => cos(TAU * x / 6000), cls: "s2" }, { f: (x) => cos(TAU * x / 6000), x: [0, 600], cls: "s1", fill: "f1" }] }),
        plot({ h: 240, x: [0, 4], y: [0, 1.25], xticks: [[0, "0"], [2, "2"], [4, "4"]], yticks: [], grid: false, xlabel: "km", ylabel: "voltage of a surge", pad: { l: 20, r: 62, t: 36, b: 40 }, curves: [{ f: (x) => (x < 2.64 ? exp((x - 2.64) / 21) : x < 3 ? (3 - x) / 0.36 : 0), cls: "s2", fill: "f2", n: 900 }], arrows: [[3.08, 0.62, 3.75, 0.62, 2]], vlines: [[2.64, "s1 pl-dash"], [3, "s1 pl-dash"]], labels: [[2.6, 0.22, "360 m", "r", "c1"]] }),
      ]),

      concept(P1, "Four kinds of line", DEF([
        ["1", 0, "Twisted pair", "The wires change places at each turn, so the voltages from an outside field cancel."],
        ["2", 0, "Coaxial cable", "The round shield keeps the field of the signal inside, and other fields outside."],
        ["3", 0, "Microstrip", "A copper strip on a circuit board, above a metal plane. It is made together with the board."],
        ["4", 0, "Waveguide", "It has no inner conductor and no insulation. The wave travels in the air inside the pipe."],
      ], { rowh: 114, gap: 12 }), ["pair", "coax", "strip", "guide"].map((kind) => W("lineCross", { kind, w: FW, h: 114 })),
      { top: [T("The figures show the cross-section of each line. The orange lines are the <span class='c2'>electric field</span> of the signal.")] }),

      table(P1, "Choose the line", ["Line", "Strengths", "Limits", "Typical use"], [
        ["Twisted pair", "Low cost, easy to install", "High loss above 100 MHz", "Office networks, meters"],
        ["Coaxial cable", "A shield, all frequencies up to several GHz", "The loss rises with the frequency. Low loss needs a thick cable.", "Antennas, cable TV, test equipment"],
        ["Microstrip", "No extra part, small, exact size", "High loss, so only for some centimetres", "Inside radios and phones"],
        ["Waveguide", "The lowest loss at microwave frequencies, very high power", "Stiff, expensive, only for a limited band", "Radar, large dish antennas"],
      ], [180, 330, 330, 280], "Choose a twisted pair for data over short distances, a coaxial cable between a radio and its antenna, and a microstrip on a circuit board. Choose a waveguide for high power, or where a cable would lose too much."),

      concept(P1, "A wave starts on a line: first with numbers", [
        T("A source switches 10 V onto a long cable. Each metre of the cable has $C' = 100$ pF and $L' = 250$ nH. The wave moves with $2\\times10^8$ m/s. Look at the first 1 µs."),
        FL([
          ["Length", "2\\times10^8 \\times 10^{-6} = \\cT{200}\\ \\text{m of the cable have } \\cH{10}\\ \\text{V}"],
          ["Charge", T("These 200 m are a capacitor. The source must charge it:"), "C = 200 \\times 100\\ \\text{pF} = 20\\ \\text{nF}", "Q = C\\,V = 20\\ \\text{nF} \\times 10\\ \\text{V} = 200\\ \\text{nC}"],
          ["Current", T("The charge flows during 1 µs:"), "I = \\dfrac{Q}{t} = \\dfrac{200\\ \\text{nC}}{1\\ \\text{µs}} = 0.2\\ \\text{A}"],
          ["Ratio", "\\dfrac{V}{I} = \\dfrac{10}{0.2} = \\cR{50}\\ \\Omega"],
        ], { labelw: 104, frag: false, gap: 10 }),
        SP(10),
      ], [
        W("ladder", { w: FW, h: 150 }),
        plot({ h: 160, x: [0, 4], y: [0, 1.4], xticks: [], yticks: [], grid: false, xlabel: "place", ylabel: "voltage after 1 µs", pad: { l: 14, r: 76, t: 34, b: 10 }, curves: [{ f: (x) => (x < 2.4 ? 1 : 0), cls: "s2", fill: "f2", n: 1600 }], arrows: [[2.5, 0.6, 3.4, 0.6, 2]], spans: [[0, 2.4, 0.35, 1, "200 m"]], labels: [[2.5, 1.02, "10 V", "l", "c2"]] }),
        T("After 2 µs, there is two times the charge, but it needed two times the time. So the current stays 0.2 A, and the ratio stays 50 Ω."),
      ]),

      concept(P1, "The current and the voltage of the wave", [
        T("Now with letters. In the time $t$, the wave with the speed $v$ covers the length $vt$ of the line."),
        FL([
          ["Charge", T("The length $vt$ has the capacitance $C'vt$:"), "Q = \\cH{C'}\\cT{v\\,t}\\,V"],
          ["Current", T("Divide the charge by the time. $t$ cancels:"), "I = \\dfrac{Q}{t} = \\cH{C'}\\cT{v}\\,V"],
          ["Voltage", T("The length $vt$ has the inductance $L'vt$. In the time $t$, its current rises from 0 to $I$. This needs the voltage"), "V = \\cT{L'v\\,t} \\cdot \\dfrac{I}{t}"],
          ["Cancel", T("$t$ cancels here too:"), "V = \\cT{L'v}\\,I"],
        ], { labelw: 104, frag: false, gap: 14 }),
      ], [
        W("ladder", { w: FW, h: 150 }),
        plot({ h: 170, x: [0, 4], y: [0, 1.4], xticks: [], yticks: [], grid: false, xlabel: "place", ylabel: "voltage", pad: { l: 14, r: 76, t: 34, b: 10 }, curves: [{ f: (x) => (x < 2.4 ? 1 : 0), cls: "s2", fill: "f2", n: 1600 }], arrows: [[2.5, 0.6, 3.4, 0.6, 2]], spans: [[0, 2.4, 0.35, 1, "$vt$"]], labels: [[2.5, 1.02, "$V$", "l", "c2"]] }),
        T("$C'$ and $L'$ are the capacitance and the inductance of <b>one metre</b> of the line."),
      ]),

      concept(P1, "The impedance and the speed of a line", [
        T("The two results are $I = C'v\\,V$ and $V = L'v\\,I$."),
        FL([
          ["Divide", T("The second one by the first one. $v$ cancels:"), "\\dfrac{V}{I} = \\dfrac{\\cT{L'}\\,I}{\\cH{C'}\\,V}"],
          ["Times $V/I$", "\\Big(\\dfrac{V}{I}\\Big)^2 = \\dfrac{\\cT{L'}}{\\cH{C'}}"],
          ["Multiply", T("Now multiply the two results:"), "V\\,I = \\cT{L'}\\cH{C'}\\cT{v}^2\\;V\\,I"],
          ["Cancel $VI$", "1 = \\cT{L'}\\cH{C'}\\cT{v}^2"],
        ], { labelw: 116, frag: false, gap: 12 }),
        T("Take the square root of both results:"),
        KEY("Z_0 = \\dfrac{V}{I} = \\sqrt{\\dfrac{\\cT{L'}}{\\cH{C'}}}, \\qquad \\cT{v} = \\dfrac{1}{\\sqrt{\\cT{L'}\\cH{C'}}}", { tone: "ans" }),
      ], [
        DEF([
          ["$Z_0$", 3, "Characteristic impedance, in ohms", "The ratio of voltage and current in the wave. It is not the resistance of the copper."],
          ["$\\ell$", 1, "The length has no effect", "10 m and 10 km of the same cable have the same $Z_0$."],
          ["Ω", 0, "Typical values", "Network cables 100 Ω, coaxial cables 50 Ω or 75 Ω, overhead power lines 300 to 400 Ω"],
        ], { gap: 14 }),
      ]),

      concept(P1, "The speed and the wavelength in a cable", [
        KEY("\\cT{v} = \\dfrac{c}{\\sqrt{\\varepsilon_r}}, \\qquad \\text{VF} = \\dfrac{\\cT{v}}{c}, \\qquad \\cT{\\lambda} = \\dfrac{\\cT{v}}{\\cT{f}}"),
        DEF([
          ["$c$", 1, "Speed in air", "Between conductors in air, a wave moves with the speed of light, $c = 3\\times10^8$ m/s."],
          ["$\\varepsilon_r$", 0, "Relative permittivity of the insulation", "The insulation makes $C'$ larger by the factor $\\varepsilon_r$. The speed $1/\\surd(L'C')$ becomes $1/\\surd(L'\\varepsilon_rC')$, so it is smaller by the factor $\\surd\\varepsilon_r$."],
          ["VF", 1, "Velocity factor", "Solid polyethylene: $\\varepsilon_r = 2.25$, VF = 1/1.5 = 0.67<br>Foam: $\\varepsilon_r$ about 1.5, VF = 1/1.22 = 0.82"],
        ], { gap: 12 }),
      ], [
        mini(200, { x: [0, 6.2], y: [-1.3, 1.7], xlabel: "m", pad: { l: 10, r: 40, t: 34, b: 4 }, curves: [{ f: (x) => cos(TAU * x / 3), cls: "s2", n: 900 }], spans: [[0, 3, 1.3, 1, "$\\lambda = 3$ m"]], labels: [[6.2, 1.9, "air", "tr"]] }),
        mini(200, { x: [0, 6.2], y: [-1.3, 1.7], xlabel: "m", pad: { l: 10, r: 40, t: 34, b: 4 }, curves: [{ f: (x) => cos(TAU * x / 2), cls: "s2", n: 900 }], spans: [[0, 2, 1.3, 1, "$\\lambda = 2$ m"]], labels: [[6.2, 1.9, "cable", "tr"]] }),
        T("Both waves have 100 MHz. In the cable with VF = 0.67, $\\lambda = 2\\times10^8/10^8 = 2$ m."),
      ]),

      example(P1, "Example: the data sheet of a coaxial cable", "$L' =$ <b class='c1'>250 nH/m</b> and $C' =$ <b class='c2'>100 pF/m</b>. The signal has <b class='c1'>10 MHz</b>.", "$Z_0$, VF, and the longest simple wire", [
        ["Variables", T("$L' = 250$ nH/m, $C' = 100$ pF/m")],
        ["Impedance", "Z_0 = \\sqrt{\\dfrac{\\cT{L'}}{\\cH{C'}}} = \\sqrt{\\dfrac{250\\times10^{-9}}{100\\times10^{-12}}} = \\cR{50}\\ \\Omega"],
        ["Product", "\\cT{L'}\\cH{C'} = 250\\times10^{-9} \\times 100\\times10^{-12} = 25\\times10^{-18}"],
        ["Speed", "\\cT{v} = \\dfrac{1}{\\sqrt{25\\times10^{-18}}} = \\dfrac{1}{5\\times10^{-9}} = \\cT{2\\times10^8}\\ \\text{m/s}"],
        ["Factor", "\\text{VF} = \\cT{v}/c = (2\\times10^8)/(3\\times10^8) = \\cR{0.67}"],
        ["Length", "\\cT{\\lambda} = \\dfrac{\\cT{v}}{\\cT{f}} = \\dfrac{2\\times10^8}{10\\times10^6} = 20\\ \\text{m}, \\quad \\dfrac{\\cT{\\lambda}}{10} = \\cR{2}\\ \\text{m}"],
        ["ans", T("50 Ω, VF = 0.67, at most 2 m")],
      ], plot({ h: 270, x: [0, 20], y: [-1.2, 1.35], xticks: [2, 10, 20], yticks: [], grid: false, xlabel: "m", ylabel: "voltage in the cable, 10 MHz", pad: { l: 20, r: 46, t: 40, b: 42 }, curves: [{ f: (x) => cos(TAU * x / 20), cls: "s2" }, { f: (x) => cos(TAU * x / 20), x: [0, 2], cls: "s3", fill: "f3" }], labels: [[2.4, 1.08, "", "l", "c3"]] }), { gap: 8, show: [[0, 6]] }),

      inClass(1, 1, 2, practice(P1, "Practice: three signals on conductors", "A 115 kV line of 40 km carries (a) the power at 50 Hz and (b) a carrier signal at 150 kHz, both with $3\\times10^8$ m/s. (c) On a circuit board, a copper strip of 25 mm connects a 2.4 GHz radio to its antenna, with $1.7\\times10^8$ m/s. For which of the three signals is the conductor a transmission line? Show it with numbers.", [
        ["Equation", "\\cT{\\lambda} = \\cT{v}/\\cT{f}, \\qquad \\text{limit: } 0.1\\,\\cT{\\lambda}"],
        ["(a) 50 Hz", "\\cT{\\lambda} = \\dfrac{3\\times10^8}{50} = 6000\\ \\text{km}, \\;\\; \\dfrac{40}{6000} = \\cR{0.007}"],
        ["(b) 150 kHz", "\\cT{\\lambda} = \\dfrac{3\\times10^8}{150\\times10^3} = 2\\ \\text{km}, \\quad \\dfrac{40}{2} = \\cR{20}"],
        ["(c) 2.4 GHz", "\\cT{\\lambda} = \\dfrac{1.7\\times10^8}{2.4\\times10^9} = 71\\ \\text{mm}, \\quad \\dfrac{25}{71} = \\cR{0.35}"],
        ["ans", T("(b) and (c): their lengths are more than 0.1 wavelengths.")],
      ], [W("site", { kind: "line", w: FW, h: 130, label: "40 km" }), W("lineCross", { kind: "strip", w: FW, h: 110 })], { gap: 10, labelw: 136 })),

      inClass(1, 2, 2, practice(P1, "Practice: a cable without a label", "A technician finds 40 m of coaxial cable without a label. With the far end open, a meter shows 2.16 nF. With a short circuit at the far end, it shows 12.15 µH. Is it a 50 Ω or a 75 Ω cable? How long does a pulse need for the 40 m? Is the insulation solid ($\\varepsilon_r$ = 2.25) or foam ($\\varepsilon_r$ about 1.5)?", [
        ["Variables", T("$L = 12.15$ µH and $C = 2.16$ nF for 40 m")],
        ["Impedance", "Z_0 = \\sqrt{\\dfrac{40\\cT{L'}}{40\\cH{C'}}} = \\sqrt{\\dfrac{12.15\\times10^{-6}}{2.16\\times10^{-9}}} = \\cR{75}\\ \\Omega"],
        ["Time", "\\cT{t} = \\dfrac{40}{\\cT{v}} = 40\\sqrt{\\cT{L'}\\cH{C'}} = \\sqrt{40\\cT{L'} \\times 40\\cH{C'}}", "\\cT{t} = \\sqrt{12.15\\times10^{-6} \\times 2.16\\times10^{-9}} = \\cT{162}\\ \\text{ns}"],
        ["Speed", "\\cT{v} = 40/(162\\times10^{-9}) = \\cT{2.47\\times10^8}\\ \\text{m/s}"],
        ["Insulation", "\\varepsilon_r = (c/\\cT{v})^2 = (3/2.47)^2 = \\cR{1.48}"],
        ["ans", T("75 Ω with foam, and 162 ns")],
      ], [line(120, { src: "meter", load: "open", z0: "40 m" }), line(120, { src: "meter", load: "short", z0: "40 m" })], { gap: 10, labelw: 132 })),

      /* ---------------- 2. Reflection and matching ---------------- */
      divider(P2, { x: [-1.5, 0], y: [-1.7, 1.7], curves: range(0, 5, 1).map((k) => ({ f: snap(0.5, k * PI / 6), cls: "s2 pl-thin", n: 500 })).concat([{ f: env(0.5), cls: "s4", n: 500 }, { f: (x) => -env(0.5)(x), cls: "s4", n: 500 }]) }),

      concept(P2, "What happens at the end of a line", DEF([
        ["$=$", 3, "Matched load: a resistance $R = Z_0$", "It takes exactly the current that the wave brings. All of the power goes into the load, and nothing comes back."],
        ["$\\infty$", 4, "Open end", "The current must be 0. A reflected wave with the same voltage cancels the current of the forward wave."],
        ["0", 4, "Short circuit", "The voltage at the end must be 0. So the pulse comes back upside down: both together give 0."],
      ], { rowh: 132, gap: 10 }), (() => {
        const y = [-1.3, 1.5], wall = { vlines: [[4, "s0"]] }, fwd = Object.assign({ y, curves: [{ f: bell(1.2, 0.42), cls: "s2", fill: "f2" }], arrows: [[1.9, 0.5, 2.9, 0.5, 2]] }, wall);
        const back = (a) => Object.assign({ y, curves: [{ f: bell(2.6, 0.42, a), cls: "s4", fill: "f4" }], arrows: [[1.9, a / 2, 0.9, a / 2, 4]] }, wall);
        return [pair(132, Object.assign({ labels: [[0.1, 1.75, "before", "tl"]] }, fwd), Object.assign({ y, labels: [[0.1, 1.75, "after", "tl"], [2, 0.35, "nothing", "c", "c3"]] }, wall)), pair(132, fwd, back(1)), pair(132, fwd, back(-1))];
      })(), { top: [T("A pulse travels along a line with the characteristic impedance $Z_0$. The <span class='c2'><b>forward wave</b></span> moves to the load. A <span class='c4'><b>reflected wave</b></span> can come back.")],
        bottom: [T("At the end of the line, the voltage is the sum of the two waves.")] }),

      concept(P2, "Why a wave comes back: with numbers", [
        T("A wave of 10 V moves on a line of 50 Ω to a load of 150 Ω."),
        FL([
          ["Wave", T("The wave brings the current $10/50 = 0.2$ A.")],
          ["Load", T("At 10 V, the load takes only $10/150 = 0.067$ A.")],
          ["Problem", T("The wave brings more current than the load takes. So a second wave starts at the load and goes back.")],
          ["Sum", T("The voltages of the two waves add. The currents subtract, because the second current flows back.")],
          ["Result", T("A reflected wave of 5 V fits the load:"), "V = 10 + 5 = 15\\ \\text{V}, \\qquad I = \\dfrac{10}{50} - \\dfrac{5}{50} = 0.1\\ \\text{A}", "V/I = 15/0.1 = \\cR{150}\\ \\Omega"],
        ], { labelw: 112, frag: false, gap: 14 }),
      ], [
        line(160, { load: "150 Ω", z0: "50 Ω", fwd: "10 V", ref: "5 V" }),
        TB(["Reflected", "$V$", "$I$", "$V/I$"], [
          ["0 V", "10 V", "0.2 A", "50 Ω"],
          ["2 V", "12 V", "0.16 A", "75 Ω"],
          ["<b class='c4'>5 V</b>", "15 V", "0.1 A", "<b class='c3'>150 Ω</b>"],
          ["10 V", "20 V", "0 A", "open end"],
        ], { widths: [112, 86, 104, 132], center: [1, 2, 3] }),
        T("Only one value fits this load. The next slide finds it for every load."),
      ]),

      concept(P2, "The reflection coefficient", [
        T("The <b>reflection coefficient</b> $\\Gamma$ is the reflected voltage $V_{\\text{ref}}$ divided by the forward voltage $V_{\\text{fwd}}$. At the load $Z_L$, the voltages add and the currents subtract."),
        FL([
          ["Load", "\\cR{Z_L} = \\dfrac{V}{I} = \\dfrac{\\cH{V_{\\text{fwd}}} + \\cS{V_{\\text{ref}}}}{(\\cH{V_{\\text{fwd}}} - \\cS{V_{\\text{ref}}})/Z_0} = Z_0\\,\\dfrac{\\cH{V_{\\text{fwd}}} + \\cS{V_{\\text{ref}}}}{\\cH{V_{\\text{fwd}}} - \\cS{V_{\\text{ref}}}}"],
          ["Multiply", "\\cR{Z_L}(\\cH{V_{\\text{fwd}}} - \\cS{V_{\\text{ref}}}) = Z_0(\\cH{V_{\\text{fwd}}} + \\cS{V_{\\text{ref}}})"],
          ["Open", "\\cR{Z_L}\\cH{V_{\\text{fwd}}} - \\cR{Z_L}\\cS{V_{\\text{ref}}} = Z_0\\cH{V_{\\text{fwd}}} + Z_0\\cS{V_{\\text{ref}}}"],
          ["Collect", "\\cR{Z_L}\\cH{V_{\\text{fwd}}} - Z_0\\cH{V_{\\text{fwd}}} = \\cR{Z_L}\\cS{V_{\\text{ref}}} + Z_0\\cS{V_{\\text{ref}}}"],
          ["Factor", "\\cH{V_{\\text{fwd}}}(\\cR{Z_L} - Z_0) = \\cS{V_{\\text{ref}}}(\\cR{Z_L} + Z_0)"],
        ], { labelw: 104, frag: false, gap: 10 }),
        KEY("\\cS{\\Gamma} = \\dfrac{\\cS{V_{\\text{ref}}}}{\\cH{V_{\\text{fwd}}}} = \\dfrac{\\cR{Z_L} - Z_0}{\\cR{Z_L} + Z_0}", { tone: "ans" }),
      ], [
        plot({ h: 262, x: [0, 5], y: [-1.15, 1.2], xticks: [0, 1, 3, 5], yticks: [[-1, "−1"], 0, [0.5, "0.5"], 1], xlabel: "$Z_L/Z_0$", ylabel: "$\\Gamma$", pad: { l: 52, r: 88, t: 34, b: 42 }, curves: [{ f: (x) => (x - 1) / (x + 1), cls: "s4" }], dots: [[0, -1, "f4 s4"], [1, 0, "f3 s3"], [3, 0.5, "f4 s4"]] }),
        T("With 150 Ω on a 50 Ω line: $\\Gamma = 100/200 = 0.5$. This is the 5 V of the last slide, out of 10 V."),
        T("Short circuit, $Z_L = 0$: $\\Gamma = -1$. Matched load: $\\Gamma = 0$. Open end: $Z_L$ is much larger than $Z_0$, so $\\Gamma = 1$."),
      ]),

      concept(P2, "Reflected power and return loss", [
        T("Both waves travel on the same line, so both have $P = V^2/Z_0$."),
        FL([
          ["Ratio", T("$Z_0$ stands in both powers and cancels:"), "\\dfrac{\\cS{P_{\\text{ref}}}}{\\cH{P_{\\text{fwd}}}} = \\dfrac{\\cS{V_{\\text{ref}}}^2}{\\cH{V_{\\text{fwd}}}^2} = \\cS{\\Gamma}^2"],
          ["Load", T("The rest of the power goes into the load:"), "\\cR{P_L} = \\cH{P_{\\text{fwd}}} - \\cS{P_{\\text{ref}}} = (1 - \\cS{\\Gamma}^2)\\,\\cH{P_{\\text{fwd}}}"],
          ["In dB", T("The <b>return loss</b> RL compares the two waves:"), "\\text{RL} = 10\\log_{10}\\dfrac{\\cH{P_{\\text{fwd}}}}{\\cS{P_{\\text{ref}}}} = 10\\log_{10}\\dfrac{1}{\\cS{\\Gamma}^2}"],
        ], { labelw: 104, frag: false, gap: 14 }),
        KEY("\\dfrac{\\cS{P_{\\text{ref}}}}{\\cH{P_{\\text{fwd}}}} = \\cS{\\Gamma}^2, \\qquad \\text{RL} = -20\\log_{10}|\\cS{\\Gamma}|", { tone: "ans" }),
      ], [plot({ h: 330, x: [0, 4], y: [0, 1.0], xaxis: "bottom", yticks: [[0, "0%"], [0.5, "50%"], [1, "100%"]], xticks: [0.1, 0.3, 0.5, 0.7].map((g, i) => [i + 0.5, String(g)]), xlabel: "$|\\Gamma|$", ylabel: "", pad: { l: 78, r: 50, t: 24, b: 42 },
        curves: [0.1, 0.3, 0.5, 0.7].flatMap((g, i) => [{ f: () => 1, x: [i + 0.14, i + 0.86], n: 2, cls: "s3 pl-thin", fill: "f3", base: g * g }, { f: () => g * g, x: [i + 0.14, i + 0.86], n: 2, cls: "s4", fill: "f4" }]),
        labels: [0.1, 0.3, 0.5, 0.7].map((g, i) => [i + 0.5, g * g + 0.01, Math.round(g * g * 100) + "%", "b", "c4"]).concat([[2, 0.86, "into the load", "c", "c3"]]) }),
        T("Purple is the part that comes back. If 1% comes back, RL is $10\\log_{10}100 = 20$ dB. A <b>large</b> return loss is good.")]),

      concept(P2, "The standing wave", [
        T("A forward wave of 1 V and a reflected wave of $\\Gamma$ volts move in opposite directions. Their sum depends on the place."),
        DEF([
          ["$V_{\\max}$", 2, "Both waves have the same phase", "The voltages add: $1 + |\\Gamma|$. With $\\Gamma = 0.5$: 1.5 V"],
          ["$V_{\\min}$", 4, "The waves have opposite phases", "The voltages subtract: $1 - |\\Gamma|$. With $\\Gamma = 0.5$: 0.5 V"],
          ["$\\lambda/4$", 1, "From a maximum to the next minimum", "Go $\\lambda/4$ farther. One wave is then 90° later and the other 90° earlier. This is 180° in all, so the phases are opposite."],
          ["$\\lambda/2$", 1, "From a maximum to the next maximum", "Two times $\\lambda/4$. A voltmeter that moves along the line finds the wavelength in this way."],
        ], { gap: 14 }),
      ], [
        plot({ h: 290, x: [-1.25, 0], y: [-1.6, 2.4], xticks: [[-1, "$\\lambda$"], [-0.5, "$\\lambda/2$"], [0, "0"]], yticks: [], grid: false, ylabel: "$\\Gamma = 0.5$", pad: { l: 14, r: 72, t: 36, b: 42 },
          curves: range(0, 5, 1).map((k) => ({ f: snap(0.5, k * PI / 6), cls: "sd pl-thin", n: 500 })).concat([{ f: env(0.5), cls: "s2", n: 500 }]), hlines: [[0.5, "s4 pl-dash"]], spans: [[-1, -0.5, 1.78, 1, ""]], labels: [[0.03, 1.5, "$V_{\\max}$", "l", "c2"], [0.03, 0.55, "$V_{\\min}$", "l", "c4"]] }),
        plot({ h: 160, x: [-1.25, 0], y: [-1.2, 1.9], xticks: [], yticks: [], grid: false, ylabel: "$\\Gamma = 0$: the same everywhere", pad: { l: 14, r: 72, t: 30, b: 8 },
          curves: range(0, 5, 1).map((k) => ({ f: snap(0, k * PI / 6), cls: "sd pl-thin", n: 500 })).concat([{ f: env(0), cls: "s2", n: 2 }]) }),
        T("The orange line is the largest voltage at each place."),
      ]),

      concept(P2, "The voltage standing wave ratio", [
        T("The <b>VSWR</b> is the largest voltage on the line divided by the smallest one. Data sheets of antennas give it, so the way back to $|\\Gamma|$ is necessary too. Here, $s$ is the VSWR and $g$ is $|\\Gamma|$."),
        KEY("s = \\dfrac{\\cH{V_{\\max}}}{\\cS{V_{\\min}}} = \\dfrac{1 + \\cS{g}}{1 - \\cS{g}}"),
        FL([
          ["Multiply", "s\\,(1 - \\cS{g}) = 1 + \\cS{g}"],
          ["Open", "s - s\\,\\cS{g} = 1 + \\cS{g}"],
          ["Collect", "s - 1 = \\cS{g} + s\\,\\cS{g}"],
          ["Factor", "s - 1 = \\cS{g}\\,(1 + s)"],
        ], { labelw: 104, frag: false, gap: 12 }),
        KEY("|\\cS{\\Gamma}| = \\dfrac{\\text{VSWR} - 1}{\\text{VSWR} + 1}", { tone: "ans" }),
      ], [
        plot({ h: 290, x: [0, 0.8], y: [1, 6], xaxis: "bottom", xticks: [[0.2, "0.2"], [0.5, "0.5"]], yticks: [1, [1.5, "1.5"], 3, 5], xlabel: "$|\\Gamma|$", ylabel: "VSWR", pad: { l: 58, r: 60, t: 34, b: 42 }, curves: [{ f: (g) => (1 + g) / (1 - g), x: [0, 0.714], cls: "s4" }], dots: [[0.2, 1.5, "f3 s3"], [0.5, 3, "f4 s4"]] }),
        TB(["VSWR", "$|\\Gamma|$", "Power that comes back"], [
          ["1", "0", "0%"], ["1.5", "0.5/2.5 = 0.2", "$0.2^2$ = 4%"], ["3", "2/4 = 0.5", "$0.5^2$ = 25%"],
        ], { widths: [84, 160, 190], center: [0, 1, 2] }),
      ]),

      { kind: "visual", part: P2, title: "The standing wave for different loads",
        blocks: [T("A 50 Ω line ends in a resistance $R_L$. The curve shows the largest voltage at each distance from the load. With $R_L$ = 150 Ω, $\\Gamma$ = (150 − 50)/(150 + 50) = 0.5. On the website, the slider changes $R_L$: above 50 Ω, the maximum stands at the load, and below 50 Ω, the minimum."),
          W("standingWave", { R: 150 })] },

      example(P2, "Example: a dipole on a 50 Ω cable", "A transmitter sends <b class='c2'>100 W</b> into a <b>50 Ω</b> cable. The antenna is a dipole of <b class='c3'>73 Ω</b>. The cable has no loss.", "VSWR, RL, antenna power", [
        ["Variables", T("$Z_0 = 50$ Ω, $Z_L = 73$ Ω, $P_{\\text{fwd}} = 100$ W")],
        ["$\\Gamma$", "\\cS{\\Gamma} = \\dfrac{\\cR{Z_L} - Z_0}{\\cR{Z_L} + Z_0} = \\dfrac{73 - 50}{73 + 50} = \\cS{0.187}"],
        ["VSWR", "\\text{VSWR} = \\dfrac{1 + |\\cS{\\Gamma}|}{1 - |\\cS{\\Gamma}|} = \\dfrac{1 + 0.187}{1 - 0.187} = \\dfrac{1.187}{0.813} = \\cR{1.46}"],
        ["RL", "\\text{RL} = -20\\log_{10}|\\cS{\\Gamma}| = -20\\log_{10}0.187 = \\cR{14.6}\\ \\text{dB}"],
        ["Power", "\\cS{P_{\\text{ref}}} = \\cS{\\Gamma}^2\\,\\cH{P_{\\text{fwd}}} = 0.187^2 \\times 100 = \\cS{3.5}\\ \\text{W}", "\\cR{P_L} = 100 - 3.5 = \\cR{96.5}\\ \\text{W}"],
        ["ans", T("1.46, 14.6 dB, and 96.5 W. The antenna needs no matching.")],
      ], [line(150, { load: "73 Ω", z0: "50 Ω", fwd: "100 W" }),
        plot({ h: 190, x: [0, 4], y: [0, 100], xaxis: "bottom", yaxisLine: false, xticks: [], yticks: [], grid: false, pad: { l: 10, r: 10, t: 40, b: 40 }, curves: [{ f: () => 100, x: [0.1, 3.72], n: 2, cls: "s3", fill: "f3" }, { f: () => 100, x: [3.72, 3.86], n: 2, cls: "s4", fill: "f4" }], labels: [[1.9, 50, "96.5 W into the antenna", "c", "c3"], [3.86, 103, "3.5 W back", "br", "c4"]] })], { gap: 10, labelw: 112, show: [[1, 5]] }),

      example(P2, "Example: read a wattmeter", "A meter at the antenna shows <b class='c2'>50 W</b> forward and <b class='c4'>4.5 W</b> reflected. The data sheet allows a <b>VSWR of 1.5</b>.", "the VSWR: is it allowed?", [
        ["Variables", T("$P_{\\text{fwd}} = 50$ W, $P_{\\text{ref}} = 4.5$ W")],
        ["Equation", "\\dfrac{\\cS{P_{\\text{ref}}}}{\\cH{P_{\\text{fwd}}}} = \\cS{\\Gamma}^2, \\qquad \\text{VSWR} = \\dfrac{1 + |\\cS{\\Gamma}|}{1 - |\\cS{\\Gamma}|}"],
        ["Substitute", "\\cS{\\Gamma}^2 = \\dfrac{4.5}{50} = 0.09, \\qquad |\\cS{\\Gamma}| = \\sqrt{0.09} = \\cS{0.3}"],
        ["Calculate", "\\text{VSWR} = \\dfrac{1 + 0.3}{1 - 0.3} = \\dfrac{1.3}{0.7} = \\cR{1.86}"],
        ["Limit", "|\\cS{\\Gamma}| = \\dfrac{\\text{VSWR} - 1}{\\text{VSWR} + 1} = \\dfrac{0.5}{2.5} = 0.2", "\\cS{P_{\\text{ref}}} = \\cS{\\Gamma}^2\\,\\cH{P_{\\text{fwd}}} = 0.2^2 \\times 50 = \\cS{2}\\ \\text{W}"],
        ["ans", T("No: 1.86, and only 2 W may come back. The antenna needs a check.")],
      ], plot({ h: 320, x: [0, 5], y: [1, 3.2], xaxis: "bottom", xticks: [0, 2, 4.5], yticks: [1, 1.5, 2, 3], xlabel: "W", ylabel: "VSWR", pad: { l: 58, r: 48, t: 34, b: 42 }, curves: [{ f: (p) => (1 + sqrt(p / 50)) / (1 - sqrt(p / 50)), cls: "s4" }], hlines: [[1.5, "s3 pl-dash"]], dots: [[2, 1.5, "f3 s3"], [4.5, 1.3 / 0.7, "f4 s4"]] }), { gap: 8 }),

      concept(P2, "What a mismatch does", DEF([
        ["1", 4, "Less power reaches the load", "With $\\Gamma = 0.5$, $0.5^2$ = 25% of the power comes back. It heats the cable or the transmitter."],
        ["2", 2, "High voltage at some places", "The largest voltage is up to two times the forward voltage. To protect their transistors, many transmitters lower the power at a high VSWR."],
        ["3", 1, "Echoes in data", "A reflected pulse arrives later and falls into the time of other bits. The receiver can read them wrong."],
      ], { rowh: 158, gap: 14 }), [
        plot({ h: 158, x: [0, 4], y: [0, 1], xaxis: "bottom", yaxisLine: false, xticks: [], yticks: [], grid: false, pad: { l: 10, r: 10, t: 50, b: 34 }, curves: [{ f: () => 1, x: [0.1, 2.92], n: 2, cls: "s3", fill: "f3" }, { f: () => 1, x: [2.96, 3.9], n: 2, cls: "s4", fill: "f4" }], labels: [[1.5, 0.5, "75% to the load", "c", "c3"], [3.43, 0.5, "25%", "c", "c4"]] }),
        mini(158, { x: [-1.5, 0], y: [0, 2.4], xaxis: "bottom", pad: { l: 10, r: 60, t: 18, b: 6 }, curves: [{ f: env(0.92), cls: "s2", fill: "f2", n: 700 }], hlines: [[1, "sd pl-dash"], [2, "sd pl-dash"]], labels: [[0.03, 1, "1", "l"], [0.03, 2, "2", "l", "c2"]] }),
        (() => { const b = [1, 0, 0, 1, 1, 0, 0, 0], v = (t) => (t < 0 || t >= 8 ? 0 : b[Math.floor(t)]); return mini(158, { x: [0, 8], y: [-0.5, 1.7], pad: { l: 10, r: 40, t: 18, b: 6 }, xlabel: "$t$", curves: [{ f: (t) => 0.4 * v(t - 2.4), cls: "s4 pl-thin", fill: "f4", n: 1600 }, { f: v, cls: "s2 pl-thin pl-dash", n: 1600 }, { f: (t) => v(t) + 0.4 * v(t - 2.4), cls: "s0", n: 1600 }] }); })(),
      ]),

      table(P2, "Choose the matching", ["Method", "What it does", "Strengths", "Limits", "Typical use"], [
        ["Resistor $R = Z_0$", "It takes the whole wave", "Simple, all frequencies", "All power becomes heat", "Data cables"],
        ["Transformer", "The turns ratio $n$ changes the impedance by $n^2$", "A wide band, little loss", "The core limits the power", "300 Ω antenna, 75 Ω cable"],
        ["Coils, capacitors", "They change the load to $Z_0$ at one frequency", "Adjustable, little loss", "A narrow band", "Transmitters, power line carrier"],
        ["$\\lambda/4$ of another line", "Its two reflections cancel", "No extra parts", "One frequency", "Antennas, microstrip"],
      ], [200, 270, 210, 210, 230], "<b>Matching</b> makes the load look like $Z_0$, so that no wave comes back. Choose a resistor where the power is small, and a transformer or a network of coils and capacitors where the power must reach the load."),

      solved(P2, "Example: find the fault in an underground cable", "An underground power cable is 3.2 km long and has a fault. Its sheath and conductor form a line of 40 Ω, and pulses travel with $1.6\\times10^8$ m/s. A test set sends a pulse of 10 V into the cable. After 22.5 µs, an echo of −6 V arrives. Where is the fault? Is the conductor broken, or does it touch the sheath? How large is the impedance at the fault? Ignore the loss.", [
        ["Distance", T("There and back, with $v$ = 160 m/µs:"), "\\cT{\\ell} = \\dfrac{\\cT{vt}}{2} = \\dfrac{160 \\times 22.5}{2} = \\cT{1800}\\ \\text{m}"],
        ["Coefficient", "\\cS{\\Gamma} = \\dfrac{\\cS{V_{\\text{ref}}}}{\\cH{V_{\\text{fwd}}}} = \\dfrac{-6}{10} = \\cS{-0.6}"],
        ["Impedance", "\\cR{Z_L} = Z_0\\dfrac{\\cH{V_{\\text{fwd}}} + \\cS{V_{\\text{ref}}}}{\\cH{V_{\\text{fwd}}} - \\cS{V_{\\text{ref}}}} = 40 \\times \\dfrac{10 - 6}{10 + 6} = \\cR{10}\\ \\Omega"],
        ["ans", T("The fault is 1.8 km away. $\\Gamma$ is negative, so the impedance is lower than 40 Ω: the conductor touches the sheath.")],
      ], plot({ h: 280, x: [0, 40], y: [-8, 13], xticks: [0, 10, 22.5, 40], yticks: [[-6, "−6"], 0, [10, "10"]], grid: false, xlabel: "µs", ylabel: "V, at the start of the cable", pad: { l: 52, r: 58, t: 34, b: 42 }, curves: [{ f: (t) => 10 * bell(0.9, 0.55)(t), x: [0, 3], cls: "s2", fill: "f2", n: 300 }, { f: (t) => -6 * bell(23.2, 0.6)(t), x: [21, 25.5], cls: "s4", fill: "f4", n: 300 }] }), { gap: 12, labelw: 136 }),

      QUICK(P2, "waves on a cable", [
        ["A cable has VF = 0.8. Find the wavelength at 60 MHz.", "\\cT{v} = 0.8 \\times 3 \\times 10^8 = 2.4 \\times 10^8\\ \\text{m/s}", "\\cT{\\lambda} = \\dfrac{\\cT{v}}{\\cT{f}} = \\dfrac{2.4 \\times 10^8}{60 \\times 10^6} = \\cT{4}\\ \\text{m}"],
        ["A cable of 50 Ω ends in a load of 150 Ω. Find the reflection coefficient.", "\\cS{\\Gamma} = \\dfrac{\\cR{Z_L} - Z_0}{\\cR{Z_L} + Z_0} = \\dfrac{150 - 50}{150 + 50} = \\dfrac{100}{200} = \\cS{0.5}"],
        ["40 W travel to this load. Find the reflected power and the power in the load.", "\\cS{P_{\\text{ref}}} = \\cS{\\Gamma}^2\\,\\cH{P_{\\text{fwd}}} = 0.5^2 \\times 40 = \\cS{10}\\ \\text{W}", "\\cR{P_L} = 40 - 10 = \\cR{30}\\ \\text{W}"],
        ["A pulse travels with $2 \\times 10^8$ m/s. Its echo comes back after 10 µs. How far away is the fault?", "\\cT{\\ell} = \\dfrac{\\cT{v\\,t}}{2} = \\dfrac{2 \\times 10^8 \\times 10 \\times 10^{-6}}{2}", "= \\dfrac{2000}{2} = \\cT{1000}\\ \\text{m}"],
      ]),

      inClass(2, 1, 2, practice(P2, "Practice: a data cable with one resistor too many", "A data cable with $Z_0$ = 120 Ω connects meters over 250 m. By mistake, two resistors of 120 Ω stand in parallel at the far end. A pulse of 3 V starts with $2\\times10^8$ m/s. Which voltage does the last meter see? How large is the echo, and when is it back? At 500 kb/s, does it fall into the same bit or into the next one?", [
        ["Load", "\\cR{Z_L} = 120/2 = \\cR{60}\\ \\Omega \\;\\;\\text{(two equal parts)}"],
        ["Coefficient", "\\cS{\\Gamma} = \\dfrac{\\cR{Z_L} - Z_0}{\\cR{Z_L} + Z_0} = \\dfrac{60 - 120}{60 + 120} = \\cS{-\\tfrac{1}{3}}"],
        ["Voltages", "\\cS{V_{\\text{ref}}} = -\\tfrac{1}{3} \\times 3 = \\cS{-1}\\ \\text{V}, \\;\\; V = 3 - 1 = \\cR{2}\\ \\text{V}"],
        ["Echo", "\\cT{t} = 2\\cT{\\ell}/\\cT{v} = 500/(2\\times10^8) = \\cT{2.5}\\ \\text{µs}"],
        ["One bit", "1/(500\\times10^3) = \\cT{2}\\ \\text{µs}"],
        ["ans", T("2 V, and −1 V in the next bit")],
      ], [line(150, { src: "start", load: "2 × 120", z0: "120 Ω", lw: 108 }), (() => { const c = { h: 190, x: [0, 6], y: [-1.4, 3.9], grid: false, ylabel: "V, at the start", pad: { l: 52, r: 60, t: 34, b: 42 } }, p = { f: (t) => (t > 0.05 && t < 2 ? 3 : 0), x: [0, 2.05], cls: "s2", fill: "f2", n: 900 };
        return DRAW(plot(Object.assign({ xticks: [], yticks: [0, 3], xlabel: "$t$", curves: [p] }, c)), plot(Object.assign({ xticks: [0, 2, [2.5, ""], 4], yticks: [[-1, "−1"], 0, 3], xlabel: "µs", curves: [p, { f: (t) => (t > 2.5 && t < 4.5 ? -1 : 0), x: [2.45, 4.55], cls: "s4", fill: "f4", n: 900 }], labels: [[2.5, 0.05, "2.5: echo", "bl", "c4"]] }, c))); })()], { gap: 8, labelw: 136 })),

      inClass(2, 2, 2, practice(P2, "Practice: the load without a reflection", "A 230 kV line has 1.3 mH/km and 9.0 nF/km. For which load in megawatts does no wave come back from the end? At night the load is only 40 MW. Is the voltage at the end then higher or lower than without a reflection?", [
        ["Impedance", "Z_0 = \\sqrt{\\dfrac{\\cT{L'}}{\\cH{C'}}} = \\sqrt{\\dfrac{1.3\\times10^{-3}}{9.0\\times10^{-9}}} = \\cR{380}\\ \\Omega"],
        ["Matched", T("With the line voltage, all three phases:"), "\\cH{P} = V^2/Z_0 = 230^2/380 = \\cH{139}\\ \\text{MW}"],
        ["Night", "\\cR{Z_L} = V^2/\\cH{P} = 230^2/40 = 1323\\ \\Omega"],
        ["Coefficient", "\\cS{\\Gamma} = \\dfrac{\\cR{Z_L} - Z_0}{\\cR{Z_L} + Z_0} = \\dfrac{1323 - 380}{1323 + 380} = \\cS{+0.55}"],
        ["ans", T("139 MW, the natural load. At night $\\Gamma > 0$: the voltage is higher.")],
      ], [W("site", { kind: "line", w: FW, h: 130 }), line(140, { src: "grid", load: "load", z0: "230 kV" })], { gap: 8, labelw: 136 })),

      /* ---------------- 3. Loss and waveguides ---------------- */
      divider(P3, { x: [0, 100], y: [0, 46], xaxis: "bottom", curves: [fall(40, 4, [0, 100]), fall(40, 13, [0, 100]), fall(40, 35, [0, 100])].map((c, i) => Object.assign(c, { cls: ["s1", "s2", "s4"][i], n: 2 })) }),

      concept(P3, "The loss of a cable", [
        DEF([
          ["1", 2, "The copper becomes warm", "The current flows only in the skin, 9.3 mm deep at 50 Hz. The depth falls with $\\surd f$: at 1 GHz it is $\\surd(10^9/50)$ = 4500 times smaller, 2 µm. So the resistance rises with $\\surd f$."],
          ["2", 2, "The insulation becomes warm", "The changing field heats it. This loss rises with $f$."],
        ], { gap: 14 }),
        T("Each metre takes the same part of the power, so each metre costs the same number of decibels:"),
        KEY("\\cH{L_c} = \\cH{\\alpha}\\,\\dfrac{\\cT{\\ell}}{100}\\ \\ (\\text{dB})"),
        T("$L_c$ is the loss of $\\ell$ metres of cable. The data sheet gives the <b>attenuation</b> $\\alpha$, the loss of 100 m in dB."),
      ], [
        plot({ h: 380, x: [0, 100], y: [0, 44], xaxis: "bottom", xticks: [0, 50, 100], yticks: [0, 10, 20, 30, 40], xlabel: "m", ylabel: "power in dBm", pad: { l: 58, r: 104, t: 34, b: 42 }, curves: [fall(40, 4, [0, 100]), fall(40, 13, [0, 100]), fall(40, 35, [0, 100])].map((c) => Object.assign(c, { cls: "s2", n: 2 })), labels: [[101, 36.6, "100 MHz", "l", "c1"], [101, 27.6, "900 MHz", "l", "c1"], [101, 7.4, "5.8 GHz", "l", "c1"]] }),
        T("40 dBm (10 W) goes into a 10 mm cable. $\\alpha$ is 4, 13 and 35 dB per 100 m."),
      ]),

      example(P3, "Example: the radio at the bottom or at the top", "A radio gives $P_t$ = <b class='c2'>23 dBm</b> at 5.8 GHz. The mast is <b class='c1'>45 m</b> high. The cable has <b class='c2'>35 dB per 100 m</b>.", "$P_{\\text{ant}}$ at the antenna, for both", [
        ["Equation", "\\cH{L_c} = \\cH{\\alpha}\\,\\dfrac{\\cT{\\ell}}{100}, \\qquad \\cH{P_{\\text{ant}}} = \\cH{P_t} - \\cH{L_c}"],
        ["Bottom", "\\cH{L_c} = 35 \\times 45/100 = 15.75\\ \\text{dB}", "\\cH{P_{\\text{ant}}} = 23 - 15.75 = 7.25\\ \\text{dBm}", "10^{\\,7.25/10} = \\cR{5.3}\\ \\text{mW}"],
        ["Top", T("Only 1 m of cable is left:"), "\\cH{L_c} = 35 \\times 1/100 = 0.35\\ \\text{dB}", "\\cH{P_{\\text{ant}}} = 23 - 0.35 = 22.65\\ \\text{dBm}", "10^{\\,22.65/10} = \\cR{184}\\ \\text{mW}"],
        ["ans", T("5.3 mW or 184 mW: at several GHz, the radio stands beside its antenna.")],
      ], [plot({ h: 330, x: [0, 45], y: [0, 29], xaxis: "bottom", xticks: [1, 45], yticks: [[7.25, "7.25"], [23, "23"]], xlabel: "m", ylabel: "dBm", pad: { l: 70, r: 50, t: 34, b: 42 }, curves: [fall(23, 35, [0, 45])].map((c) => Object.assign(c, { cls: "s2", n: 2 })), dots: [[1, 22.65, "f3 s3"], [45, 7.25, "f3 s3"]], labels: [[3, 23.4, "at the top", "bl", "c3"], [43, 5.6, "at the bottom", "tr", "c3"]] })], { gap: 10 }),

      concept(P3, "A waveguide needs no inner conductor", [
        DEF([
          ["1", 2, "The field across the pipe", "The side walls are metal, so the electric field is 0 there. Half a wave must fit into the width $a$."],
          ["2", 1, "The lowest frequency", "$a = \\lambda/2$, so $\\lambda = 2a$, and $f_c = c/\\lambda = c/(2a)$. Below this <b>cutoff frequency</b> $f_c$, no wave passes."],
          ["3", 4, "The highest frequency", "At $2f_c$ a whole wave fits too. Two patterns then travel with different speeds and disturb each other."],
        ], { gap: 14 }),
        KEY("\\cT{f_c} = \\dfrac{c}{2\\cT{a}}, \\qquad \\text{used range: about } 1.25\\cT{f_c} \\text{ to } 1.9\\cT{f_c}"),
      ], [W("guideWave", { w: FW, h: 158, m: 1, a: true, text: "half a wave" }), W("guideWave", { w: FW, h: 116, m: 0.62, cls: "sd pl-dash", text: "too low: not 0<br>at the wall" }), W("guideWave", { w: FW, h: 116, m: 2, cls: "s4", text: "$2f_c$: a second<br>pattern", tcls: "c4" })]),

      example(P3, "Example: a waveguide for a radar", "The pipe WR-90 has the wide side <b class='c1'>a = 22.86 mm</b>. A radar works at <b class='c1'>10 GHz</b>, and a radio at <b class='c1'>5.8 GHz</b>.", "$f_c$: which signal passes?", [
        ["Variables", T("$a = 0.02286$ m, $c = 3\\times10^8$ m/s")],
        ["Equation", "\\cT{f_c} = \\dfrac{c}{2\\cT{a}}"],
        ["Substitute", "\\cT{f_c} = \\dfrac{3\\times10^8}{2 \\times 0.02286}"],
        ["Calculate", "\\cT{f_c} = 6.56\\times10^9\\ \\text{Hz} = \\cT{6.56}\\ \\text{GHz}"],
        ["Range", "1.25\\cT{f_c} = \\cR{8.2}\\ \\text{GHz}, \\qquad 1.9\\cT{f_c} = \\cR{12.5}\\ \\text{GHz}"],
        ["ans", T("The radar passes. 5.8 GHz is below the cutoff frequency.")],
      ], plot({ h: 250, x: [4, 14], y: [0, 1.5], xaxis: "bottom", yaxisLine: false, xticks: [[5.8, "5.8"], [8.2, "8.2"], [10, "10"], [12.5, "12.5"]], yticks: [], grid: false, xlabel: "GHz", pad: { l: 10, r: 74, t: 24, b: 42 }, curves: [{ f: () => 1, x: [8.2, 12.5], n: 2, cls: "s3 pl-thin", fill: "f3" }], vlines: [[6.56, "s1 pl-dash"]], stems: [{ x: [5.8], y: [0.75], cls: "2", arrow: true }, { x: [10], y: [0.75], cls: "2", arrow: true }], labels: [[6.65, 1.42, "$f_c$", "tl", "c1"], [10.35, 1.02, "used range", "b", "c3"]] }), { gap: 13 }),

      { kind: "concept", part: P3, title: "Choose the feeder of an antenna",
        blocks: [TB(["", "450 MHz", "900 MHz", "2.4 GHz", "5.8 GHz", "Strengths and limits"], [
          ["5 mm cable", "26", "37", "62", "98", "Cheap, easy to bend, for a few metres"],
          ["10 mm cable", "9", "13", "22", "35", "For a mast, up to about 1 GHz"],
          ["28 mm cable", "2.7", "3.9", "6.8", "–", "Low loss, but stiff and expensive, up to 5 GHz"],
          ["Waveguide", "–", "–", "–", "4.6", "The lowest loss, but only for one band (here about 5 to 7 GHz)"],
          ["Radio at the top", "0", "0", "0", "0", "Almost no loss, but repair means a climb"],
        ], { full: true, widths: [190, 118, 118, 118, 118, 458], center: [1, 2, 3, 4] }),
        T("The <b>feeder</b> is the line between a radio and its antenna. The numbers are typical losses in <span class='c2'><b>dB per 100 m</b></span>."),
        T("Choose the thinnest cable whose loss is small enough. At several GHz, choose a waveguide, or put the radio beside the antenna.")] },

      solved(P3, "Example: the cable of a control radio", "The radio of a substation gives 5 W at 450 MHz. The cable to its antenna is 60 m long, and at least 3 W must arrive. A shop sells cables of 5, 10 and 28 mm with 26, 9 and 2.7 dB per 100 m. The thin ones are cheaper. Which one do you buy, and how many watts arrive?", [
        ["Allowed", "10\\log_{10}\\dfrac{\\cH{P_t}}{\\cH{P_{\\text{ant}}}} = 10\\log_{10}\\dfrac{5}{3} = \\cH{2.22}\\ \\text{dB}"],
        ["Largest", "\\cH{L_c} = \\cH{\\alpha}\\,\\dfrac{\\cT{\\ell}}{100} \\;\\Rightarrow\\; \\cH{\\alpha} = 2.22 \\times \\dfrac{100}{60} = \\cR{3.7}\\ \\text{dB}"],
        ["28 mm", "\\cH{L_c} = 2.7 \\times 60/100 = 1.62\\ \\text{dB}", "\\cH{P_{\\text{ant}}} = 5 \\times 10^{-1.62/10} = 5 \\times 0.69 = \\cR{3.4}\\ \\text{W}"],
        ["ans", T("The 28 mm cable is the only one below 3.7 dB per 100 m.")],
      ], scene("feeder", 270), { gap: 14 }),

      /* ---------------- 4. Microwave links and dishes ---------------- */
      divider(P4, { x: [-4, 4], y: [0, 46], xaxis: "bottom", curves: [{ f: lobe(42, 1.7), cls: "s2", fill: "f2", n: 900 }, { f: lobe(27, 4.2), cls: "s1 pl-dash", n: 900 }] }),

      { kind: "concept", part: P4, title: "The parts of a microwave link", colw: [FW, 652],
        cols: [[DEF([
          ["1", 0, "Radio", "It sends and receives."],
          ["2", 1, "Feeder", "A cable or a waveguide"],
          ["3", 2, "Dish antenna", "It makes a narrow beam."],
          ["4", 2, "Hop", "One path through the air, up to about 50 km"],
          ["5", 0, "Repeater station", "It receives the signal, makes it strong and sends it again."],
        ], { gap: 12 })], [
          W("radioScene", { kind: "chain", w: 652, h: 330 }),
          T("A long route is a chain of hops. The repeater sends on another frequency than it receives, because its own transmitter would disturb its receiver. For the same reason, the two directions of a hop have different frequencies."),
        ]] },

      concept(P4, "What microwaves make possible", DEF([
        ["1", 2, "A narrow beam from a small dish", "At 10 GHz, $\\lambda = 3\\times10^8/10^{10}$ m = 3 cm. A dish of 1 m is 33 wavelengths wide."],
        ["2", 1, "High bit rates", "A channel of 56 MHz with 7 bits per second in each hertz carries 7 × 56 = 392 Mb/s."],
        ["3", 1, "One frequency for many links", "Narrow beams in different directions do not disturb each other."],
        ["4", 0, "The limit: a clear path", "Hills, buildings and trees stop the wave, and heavy rain makes it weaker."],
      ], { rowh: 112, gap: 12 }), [
        W("beamView", { kind: "narrow", w: FW, h: 112, label: "1 m, 10 GHz" }),
        mini(112, { x: [0, 10], y: [0, 1.5], xaxis: "bottom", yaxisLine: false, xlabel: "$f$", pad: { l: 10, r: 40, t: 26, b: 8 }, curves: [2.2, 5, 7.8].map((c, i) => ({ f: () => 1, x: [c - 1.2, c + 1.2], n: 2, cls: i === 1 ? "s1" : "sd", fill: i === 1 ? "f1" : "fd" })), labels: [[5, 0.5, "56 MHz", "c", "c1"]] }),
        W("beamView", { kind: "reuse", w: FW, h: 112 }), W("beamView", { kind: "block", w: FW, h: 112 }),
      ], { top: [T("<b>Microwaves</b> are radio waves of about 1 to 30 GHz. <b>Millimetre waves</b> have more than 30 GHz.")] }),

      concept(P4, "The dish makes a narrow beam", DEF([
        ["1", 2, "The feed", "A small antenna at the focus of the dish sends the wave against the metal."],
        ["2", 0, "The dish", "It has the shape of a parabola. All paths from the feed over the dish to the dashed line are equally long."],
        ["3", 1, "The beam", "So all parts of the wave are in phase on this line. They move on together, in one direction."],
        ["4", 3, "Receiving", "The same way backwards: the dish collects the wave of the other station at its feed."],
      ], { gap: 14 }), W("dishRays", { w: FW, h: 400 })),

      concept(P4, "The gain of a dish: with numbers", [
        T("A dish has the diameter $D = 1.2$ m. It works at 6 GHz, so $\\lambda = 3\\times10^8/(6\\times10^9) = 0.05$ m."),
        FL([
          ["Area", T("The dish is a circle with the radius $D/2 = 0.6$ m:"), "\\pi \\times 0.6^2 = 1.13\\ \\text{m}^2"],
          ["Used part", T("The feed gives less power to the edge. Only the part $\\eta = 0.6$ of the area works. This is the <b>efficiency</b>."), "\\cT{A_e} = 0.6 \\times 1.13 = \\cT{0.68}\\ \\text{m}^2"],
          ["Gain", rule("G = \\dfrac{4\\pi A_e}{\\lambda^2} \\text{ for every antenna}"), "\\cH{G} = \\dfrac{4\\pi \\times 0.68}{0.05^2} = 3418"],
          ["In dBi", "10\\log_{10}3418 = \\cH{35.3}\\ \\text{dBi}"],
        ], { labelw: 118, frag: false, gap: 14 }),
      ], [
        W("dishRays", { w: FW, h: 300 }),
        T("The dish sends 3418 times as much power in its direction as an antenna that sends equally in all directions."),
        T("The efficiency $\\eta$ of real dishes is 0.5 to 0.7."),
      ]),

      concept(P4, "The gain of a dish", [
        T("The same steps with letters give one formula for every dish."),
        FL([
          ["Area", T("The circle has the radius $D/2$:"), "\\pi\\Big(\\dfrac{\\cT{D}}{2}\\Big)^2 = \\dfrac{\\pi\\cT{D}^2}{4}"],
          ["Used part", "\\cT{A_e} = \\eta\\,\\dfrac{\\pi\\cT{D}^2}{4}"],
          ["Gain", rule("G = 4\\pi A_e/\\lambda^2"), "\\cH{G} = \\dfrac{4\\pi}{\\cT{\\lambda}^2} \\cdot \\eta\\,\\dfrac{\\pi\\cT{D}^2}{4}"],
          ["Cancel 4", "\\cH{G} = \\eta\\,\\dfrac{\\pi^2\\cT{D}^2}{\\cT{\\lambda}^2}"],
        ], { labelw: 118, frag: false, gap: 12 }),
        KEY("\\cH{G} = \\eta\\,\\Big(\\dfrac{\\pi\\cT{D}}{\\cT{\\lambda}}\\Big)^2", { tone: "ans" }),
      ], [plot({ h: 350, x: [0, 3], y: [20, 60], xaxis: "bottom", xticks: [0.6, 1.2, 1.8, 2.4, 3], yticks: [20, 30, 40, 50, 60], xlabel: "$D$ (m)", ylabel: "$G$ in dBi", pad: { l: 58, r: 84, t: 34, b: 42 },
        curves: [6, 18, 38].map((f) => ({ f: (D) => 10 * log10(0.6 * Math.pow(PI * D * f / 0.3, 2)), x: [Math.max(0.1, 0.3 / (PI * f) * sqrt(100 / 0.6)), 3], cls: "s2", n: 300 })), dots: [[1.2, 35.3, "f3 s3"]], labels: [[2.42, 41, "6 GHz", "tl", "c1"], [2.0, 48.6, "18 GHz", "tl", "c1"], [1.1, 51.2, "38 GHz", "br", "c1"]] }),
        T("The curves have $\\eta = 0.6$. The green point is the dish of the last slide."),
        T("Two times $D$, or two times $f$: $2^2 = 4$ times the gain. This is 6 dB more.")]),

      concept(P4, "The beamwidth", [
        T("The <b>beamwidth</b> $\\theta$ is the angle between the two directions with half of the power (−3 dB)."),
        FL([
          ["Straight on", T("All parts of the dish have the same distance to the receiver. All waves add.")],
          ["Beside it", T("At a small angle, the path from one edge is longer than the path from the other edge.")],
          ["Edge of the beam", T("At about $\\lambda/D$ (in radians), this difference is one wavelength. The waves of one half of the dish then cancel those of the other half.")],
          ["Width", T("A larger $D$ or a shorter $\\lambda$ makes this angle smaller. So $\\theta$ goes with $\\lambda/D$. Measurements on usual dishes give the factor 70°.")],
        ], { labelw: 118, frag: false, gap: 12 }),
        KEY("\\cT{\\theta} \\approx 70^\\circ\\,\\dfrac{\\cT{\\lambda}}{\\cT{D}}", { tone: "ans" }),
      ], [W("edgePath", { w: FW, h: 246 }),
        TB(["$D$", "$f$", "$\\lambda$", "$\\theta$"], [
          ["1.2 m", "6 GHz", "5 cm", "2.9°"], ["2.4 m", "6 GHz", "5 cm", "1.5°"], ["1.2 m", "18 GHz", "1.67 cm", "0.97°"],
        ], { widths: [104, 110, 112, 108], center: [0, 1, 2, 3] }),
        T("Example: $70^\\circ \\times 0.05/1.2 = 2.9^\\circ$. The full moon has 0.5°."),
      ]),

      concept(P4, "The pointing error", [
        T("Wind turns a dish by the small angle $e$ away from the other station. This <b>pointing error</b> costs power."),
        FL([
          ["Shape", T("Near the axis, the loss in dB grows with the square of the angle:"), "\\cH{L_e} = k\\,\\Big(\\dfrac{\\cT{e}}{\\cT{\\theta}}\\Big)^2"],
          ["Known point", T("At the edge of the beamwidth, $e = \\theta/2$, half of the power is left. The loss is 3 dB:"), "3 = k\\,\\Big(\\dfrac{1}{2}\\Big)^2 = \\dfrac{k}{4}"],
          ["Factor", "k = 4 \\times 3 = 12"],
        ], { labelw: 118, frag: false, gap: 14 }),
        KEY("\\cH{L_e} = 12\\,\\Big(\\dfrac{\\cT{e}}{\\cT{\\theta}}\\Big)^2\\ \\text{dB}", { tone: "ans" }),
        T("The narrower the beam, the stiffer the tower must be."),
      ], [plot({ h: 320, x: [-1.05, 1.05], y: [-12.5, 2.5], xaxis: "bottom", xticks: [[-0.5, "$-\\theta/2$"], [0, "0"], [0.5, "$\\theta/2$"]], yticks: [[-12, "−12"], [-3, "−3"], 0], ylabel: "dB below the axis", pad: { l: 58, r: 40, t: 34, b: 42 }, curves: [{ f: (u) => -12 * u * u, x: [-1, 1], cls: "s2" }], spans: [[-0.5, 0.5, -3, 1, ""]] }),
        T("At $e = \\theta/2$ the loss is $12 \\times (1/2)^2 = 3$ dB. At $e = \\theta$ it is already 12 dB.")]),

      { kind: "visual", part: P4, title: "Gain and beamwidth of a dish",
        blocks: [T("The curve is the beam of a dish with $\\eta$ = 0.6. The green line is the direction of the other station, $e$ degrees beside the axis. A larger dish and a higher frequency both make the beam stronger and narrower, so the dish needs a stiffer tower. On the website, the sliders change $D$, $f$ and $e$."),
          W("dish", { D: 1.2, f: 7, e: 1 })] },

      example(P4, "Example: the dishes of a hop of 40 km", "Frequency <b class='c1'>7.5 GHz</b>, dishes with <b class='c1'>D&nbsp;=&nbsp;1.8 m</b> and $\\eta = 0.6$, hop of <b class='c1'>40 km</b>", "$G$, $\\theta$, and the width of the beam after 40 km", [
        ["Wavelength", "\\cT{\\lambda} = \\dfrac{c}{\\cT{f}} = \\dfrac{3\\times10^8}{7.5\\times10^9} = \\cT{0.04}\\ \\text{m}"],
        ["Gain", "\\cH{G} = \\eta\\Big(\\dfrac{\\pi\\cT{D}}{\\cT{\\lambda}}\\Big)^2 = 0.6\\Big(\\dfrac{\\pi \\times 1.8}{0.04}\\Big)^2 = 11\\,990", "10\\log_{10}11\\,990 = \\cH{40.8}\\ \\text{dBi}"],
        ["Beamwidth", "\\cT{\\theta} = 70^\\circ\\,\\dfrac{\\cT{\\lambda}}{\\cT{D}} = 70^\\circ \\times \\dfrac{0.04}{1.8} = \\cT{1.56^\\circ}"],
        ["Width", rule("\\text{width} = \\text{distance} \\times \\text{angle (rad)}"), "40 \\times 1.56 \\times \\pi/180 = \\cR{1.09}\\ \\text{km}"],
        ["ans", T("40.8 dBi and 1.56°. The beam is 1.1 km wide.")],
      ], [scene("hop", 170, { label: "40 km" }), plot({ h: 220, x: [-1.6, 1.6], y: [31, 43.5], xaxis: "bottom", xticks: [[-0.78, "−0.78°"], [0.78, "0.78°"]], yticks: [[37.8, "37.8"], [40.8, "40.8"]], ylabel: "gain (dBi)", pad: { l: 72, r: 30, t: 34, b: 42 }, curves: [{ f: (a) => Math.max(31, 40.8 - 12 * Math.pow(a / 1.556, 2)), cls: "s2", n: 700 }], spans: [[-0.78, 0.78, 37.8, 1, ""]] })], { gap: 10, labelw: 138, show: [[1, 3]] }),

      solved(P4, "Example: a storm turns the tower", "A 15 GHz link has dishes of 1.2 m. A storm turns one tower, and its dish now points 0.8° beside the other station. Before the storm, the link had a margin of 8 dB. Does it still work? A colleague says that a dish of 0.6 m with its wide beam would have been the better choice. Is this right?", [
        ["Beam", T("$\\lambda = 3\\times10^8/(15\\times10^9)$ = 0.02 m"), "\\cT{\\theta} = 70^\\circ \\times \\dfrac{0.02}{1.2} = \\cT{1.17^\\circ}"],
        ["Loss", "\\cH{L_e} = 12\\Big(\\dfrac{\\cT{e}}{\\cT{\\theta}}\\Big)^2 = 12\\Big(\\dfrac{0.8}{1.17}\\Big)^2 = \\cH{5.6}\\ \\text{dB}"],
        ["0.6 m", T("Half of $D$: 6 dB less gain, and $\\theta = 2 \\times 1.17^\\circ = 2.33^\\circ$."), "\\cH{L_e} = 12\\Big(\\dfrac{0.8}{2.33}\\Big)^2 = 1.4\\ \\text{dB}, \\quad 6 + 1.4 = \\cH{7.4}\\ \\text{dB}"],
        ["ans", T("It works: $8 - 5.6$ = 2.4 dB are left. No, the small dish would lose more.")],
      ], scene("hop", 230, { label: "15 GHz" }), { gap: 8 }),

      /* ---------------- 5. Planning a microwave hop ---------------- */
      divider(P5, { x: [0, 30], y: [0, 66], xaxis: "bottom", curves: [{ f: (x) => x * (30 - x) / 17, cls: "sd", fill: "fd" }, { f: (x) => 40 + 15 * sqrt(Math.max(0, x * (30 - x))) / 15, cls: "s1 pl-thin", n: 700 }, { f: (x) => 40 - 15 * sqrt(Math.max(0, x * (30 - x))) / 15, cls: "s1 pl-thin", n: 700 }, { f: () => 40, cls: "s1", n: 2 }], dots: [[0, 40, "f2 s2"], [30, 40, "f2 s2"]] }),

      concept(P5, "The earth bulge", [
        T("The curved earth stands above the straight line between the feet of two towers. This height is the <b>earth bulge</b> $h_b$. The two distances to the towers are $d_1$ and $d_2$."),
        FL([
          ["Two lines", T("Draw two lines through a circle: the line between the towers, and the line through the centre of the earth.")],
          ["Rule", T("When two such lines cross, the two parts of each line have the same product:"), "\\cT{d_1} \\times \\cT{d_2} = \\cT{h_b} \\times (2R - \\cT{h_b})"],
          ["Simplify", T("$h_b$ is some metres, and $2R$ is thousands of kilometres. So $2R - h_b$ is almost $2R$:"), "\\cT{d_1}\\,\\cT{d_2} = \\cT{h_b} \\times 2R"],
        ], { labelw: 104, frag: false, gap: 12 }),
        KEY("\\cT{h_b} = \\dfrac{\\cT{d_1}\\,\\cT{d_2}}{2R}", { tone: "ans" }),
      ], [
        plot({ h: 384, x: [-1.18, 1.18], y: [-1.12, 1.12], xaxis: "none", yaxisLine: false, xticks: [], yticks: [], grid: false, pad: { l: 14, r: 14, t: 10, b: 10 },
          curves: [{ f: (x) => sqrt(Math.max(0, 1 - x * x)), x: [-1, 1], cls: "s0", n: 1200 }, { f: (x) => -sqrt(Math.max(0, 1 - x * x)), x: [-1, 1], cls: "s0", n: 1200 }, { f: () => 0.7, x: [-0.714, 0], n: 2, cls: "s1" }, { f: () => 0.7, x: [0, 0.714], n: 2, cls: "s1" }],
          rises: [[0, 0.7, 1, 2, ""], [0, -1, 0.7, 0, ""]], labels: [[-0.36, 0.67, "$d_1$", "t", "c1"], [0.36, 0.67, "$d_2$", "t", "c1"], [0.05, 0.86, "$h_b$", "l", "c2"], [0.05, -0.2, "$2R - h_b$", "l"]] }),
        T("The bulge is drawn much too large. $R$ is the radius of the earth."),
      ]),

      concept(P5, "The earth bulge in metres", [
        T("The air bends the wave a little downward. So we use a straight line and an earth with $\\tfrac{4}{3}$ of the real radius: $\\tfrac{4}{3} \\times 6370 = 8493$ km."),
        FL([
          ["Radius", "2R = 2 \\times 8493 = 16\\,986\\ \\text{km}"],
          ["Units", T("With $d_1$ and $d_2$ in km, the result is in km. Multiply by 1000 for metres:"), "\\cT{h_b} = 1000 \\times \\dfrac{\\cT{d_1}\\,\\cT{d_2}}{16\\,986}\\ \\text{m}"],
          ["Divide", "\\dfrac{16\\,986}{1000} = 17"],
        ], { labelw: 104, frag: false, gap: 14 }),
        KEY("\\cT{h_b} = \\dfrac{\\cT{d_1}\\,\\cT{d_2}}{17}\\ \\text{m}, \\qquad \\cT{d_1}, \\cT{d_2}\\text{: km to the two towers}", { tone: "ans" }),
        T("In the middle of a hop of 30 km: $15 \\times 15/17 = 13.2$ m. At 5 km from one tower: $5 \\times 25/17 = 7.4$ m."),
      ], [
        plot({ h: 270, x: [-25, 25], y: [0, 47], xaxis: "bottom", yaxisLine: false, xticks: [], yticks: [], grid: false, pad: { l: 30, r: 30, t: 14, b: 10 },
          curves: [50, 30, 10].map((d) => ({ f: (x) => Math.max(0, (d / 2 - x) * (d / 2 + x) / 17), x: [-d / 2, d / 2], cls: "s1", fill: "fd", n: 300 })), labels: [[0, 37.4, "50 km: <b>36.8 m</b>", "b", "c1"], [0, 13.8, "30 km: <b>13.2 m</b>", "b", "c1"], [0, 2, "10 km: <b>1.5 m</b>", "b", "c1"]] }),
        T("The curves are the ground of three hops. The bulge is largest in the middle and grows with the square of the length."),
      ]),

      concept(P5, "The height of the antennas", [
        T("The straight line between the dishes needs free space around it. At every place of the hop, its height must be at least:"),
        KEY("\\cT{h} \\ge \\cT{h_b} + \\cT{h_o} + 0.6\\,\\cH{r_1}"),
        DEF([
          ["$h_b$", 1, "Earth bulge", "The ground itself is higher in the middle of the hop."],
          ["$h_o$", 1, "Obstacles", "The height of the trees and buildings on this ground"],
          ["$r_1$", 2, "Radius of the first Fresnel zone", "Most of the power travels in this zone around the line. If 60% of $r_1$ is free, the loss is almost 0."],
        ], { gap: 14 }),
        T("Check the place with the highest obstacle and the middle of the hop. The place that needs more height decides."),
      ], [W("hopProfile", { w: FW, h: 340, d: 30, f: 8, ha: 42, hb: 42, tree: 10, ymax: 66, xticks: [[0, "0"], [15, "15"], [30, "30"]], pad: { l: 30, r: 60 }, rises: [[15, 0, 13.2, 1, "$h_b$"], [15, 13.6, 23.2, 1, "$h_o$"], [15, 23.6, 42, 2, ""]], labels: [[15.8, 37.4, "free", "l", "c2"], [15, 52, "Fresnel zone", "c", "c1"]] }),
        T("A hop of 30 km over trees of 10 m. The three heights stand one above the other.")]),

      concept(P5, "The Fresnel radius with km and GHz", [
        T("Chapter 10 found the radius in metres and hertz. In planning, distances are in km and frequencies in GHz. So we put the units into the formula once."),
        FL([
          ["Formula", "\\cH{r_1} = \\sqrt{\\dfrac{\\cT{\\lambda}\\,\\cT{d_1}\\,\\cT{d_2}}{\\cT{d}}}"],
          ["Wavelength", "\\cT{\\lambda} = \\dfrac{3\\times10^8}{\\cT{f} \\times 10^9} = \\dfrac{0.3}{\\cT{f}}\\ \\text{m}"],
          ["Distances", "\\dfrac{1000\\,\\cT{d_1} \\times 1000\\,\\cT{d_2}}{1000\\,\\cT{d}} = 1000 \\times \\dfrac{\\cT{d_1}\\cT{d_2}}{\\cT{d}}\\ \\text{m}"],
          ["Together", "\\sqrt{0.3 \\times 1000} = \\sqrt{300} = 17.32"],
        ], { labelw: 134, frag: false, gap: 14 }),
        KEY("\\cH{r_1} = 17.32\\sqrt{\\dfrac{\\cT{d_1}\\,\\cT{d_2}}{\\cT{f}\\,\\cT{d}}}\\ \\text{m}, \\qquad \\cT{f}\\text{ in GHz, distances in km}", { tone: "ans" }),
      ], [
        plot({ h: 270, x: [0, 30], y: [-21, 21], xaxis: "zero", xticks: [], yticks: [], grid: false, yaxisLine: false, pad: { l: 20, r: 20, t: 14, b: 14 }, curves: [{ f: (x) => 17.32 * sqrt(x * (30 - x) / 240), cls: "s2", n: 900 }, { f: (x) => -17.32 * sqrt(x * (30 - x) / 240), cls: "s2", n: 900 }], rises: [[15, 0, 16.8, 2, "16.8 m", "r"]], labels: [[7.5, 0.6, "15 km", "b", "c1"], [22.5, 0.6, "15 km", "b", "c1"]] }),
        T("Example: 8 GHz, in the middle of 30 km."),
        M("17.32\\sqrt{\\dfrac{15 \\times 15}{8 \\times 30}} = 16.8\\ \\text{m}"),
        T("60% of it is $0.6 \\times 16.8 = 10.1$ m."),
      ]),

      { kind: "visual", part: P5, title: "The profile of a hop",
        blocks: [T("A hop of 30 km over trees of 10 m. The blue zone is the first Fresnel zone, and the dashed line marks 60% of its radius. The link is good when the dashed line stays above the trees. On the website, the buttons change the frequency, and the slider changes the height of both antennas."),
          W("hop", { h: 33.5, f: 8 })] },

      example(P5, "Example: the towers of a hop of 36 km", "Frequency <b class='c1'>7.5 GHz</b>, hop of <b class='c1'>36 km</b> over flat land with trees of <b class='c1'>15 m</b>. Both towers have the same height.", "the smallest height", [
        ["Variables", T("$d_1 = d_2 = 18$ km, $h_o = 15$ m")],
        ["Bulge", "\\cT{h_b} = \\dfrac{\\cT{d_1d_2}}{17} = \\dfrac{18 \\times 18}{17} = \\cT{19.1}\\ \\text{m}"],
        ["Zone", "\\cH{r_1} = 17.32\\sqrt{\\cT{d_1d_2}/(\\cT{f\\,d})}", "\\cH{r_1} = 17.32\\sqrt{18 \\times 18/(7.5 \\times 36)} = \\cH{19.0}\\ \\text{m}"],
        ["Height", "\\cT{h} = \\cT{h_b} + \\cT{h_o} + 0.6\\,\\cH{r_1}", "\\cT{h} = 19.1 + 15 + 11.4 = \\cR{45.5}\\ \\text{m}"],
        ["ans", T("45.5 m. The bulge needs more height than the trees.")],
      ], W("hopProfile", { w: FW, h: 330, d: 36, f: 7.5, ha: 45.5, hb: 45.5, tree: 15, ymax: 72, xticks: [[0, "0"], [18, "18"], [36, "36"]], yticks: [[45.5, "45.5"]], pad: { l: 62 }, rises: [[18, 0, 19.1, 1, "19.1"], [18, 19.5, 34.1, 1, "15"], [18, 34.5, 45.5, 2, "11.4"]] }), { gap: 13 }),

      solved(P5, "Example: how many repeaters does the route need?", "A power company needs an 8 GHz route of 90 km over a plain with trees of 12 m. A tower may be 60 m high at most. Show with one number that a single hop is impossible. Is one repeater station in the middle enough? How high must the three towers be?", [
        ["One hop", "\\cT{h_b} = \\dfrac{\\cT{d_1d_2}}{17} = \\dfrac{45 \\times 45}{17} = \\cT{119}\\ \\text{m} > 60\\ \\text{m}"],
        ["Two hops", T("45 km each, with $d_1 = d_2 = 22.5$ km:"), "\\cT{h_b} = 22.5^2/17 = \\cT{29.8}\\ \\text{m}"],
        ["Zone", "0.6\\,\\cH{r_1} = 0.6 \\times 17.32\\sqrt{\\dfrac{22.5^2}{8 \\times 45}} = \\cH{12.3}\\ \\text{m}"],
        ["Height", "\\cT{h} = 29.8 + 12 + 12.3 = \\cR{54.1}\\ \\text{m}"],
        ["ans", T("One is enough: towers of 55 m")],
      ], scene("hop", 240, { label: "90 km", obj: true }), { gap: 11 }),

      concept(P5, "Rain takes power from the wave", DEF([
        ["1", 1, "Why the frequency matters", "A raindrop is some millimetres wide. The closer $\\lambda$ is to this size, the more power is absorbed and scattered."],
        ["2", 0, "Heavy rain in the tropics", "In Bangkok, 100 mm per hour or more falls in about 0.01% of the year. This is $0.0001 \\times 8760$ h, or 53 min."],
        ["$\\gamma$", 2, "The loss of one kilometre", "At 100 mm per hour, $\\gamma$ is 1.8 dB/km at 7 GHz, 7.9 at 15 GHz, 14.2 at 23 GHz and 31 at 80 GHz."],
        ["3", 0, "The size of a storm", "The heaviest rain covers only some kilometres: $L_{\\text{rain}} = \\gamma$ × kilometres in the rain."],
      ], { gap: 6 }), [plot({ h: 380, x: [1, 40], y: [0, 26], xaxis: "bottom", xticks: [10, 20, 30, 40], yticks: [0, 5, 10, 15, 20, 25], xlabel: "GHz", ylabel: "$\\gamma$ (dB/km)", pad: { l: 52, r: 66, t: 34, b: 42 }, curves: [100, 50, 25].map((R) => ({ f: (f) => rain(f, R), cls: "s2", n: 300 })), labels: [[29, 21, "100 mm/h", "br", "c1"], [33.6, 8.3, "50 mm/h", "c", "c1"], [39.6, 5, "25 mm/h", "tr", "c1"]] }),
        T("The curves are the model of the International Telecommunication Union (ITU).")]),

      concept(P5, "The fade margin of a hop", [
        T("The link budget of a hop has the loss of the cable $L_c$ and the gain of the dish on both sides:"),
        KEY("\\cH{P_r} = \\cH{P_t} - \\cH{L_c} + \\cH{G_t} - \\cH{L_{fs}} + \\cH{G_r} - \\cH{L_c}"),
        KEY("\\cH{L_{fs}} = 32.44 + 20\\log_{10}\\cT{f_{\\text{MHz}}} + 20\\log_{10}\\cT{d_{\\text{km}}}"),
        DEF([
          ["$M$", 3, "Fade margin", "The received power minus the sensitivity: $M = P_r - P_{\\min}$"],
          ["$L_{\\text{rain}}$", 1, "Loss in rain", "The loss of one kilometre times the kilometres in the rain"],
        ], { gap: 12 }),
        T("The link works in a storm if $L_{\\text{rain}}$ is smaller than $M$."),
        SP(4),
      ], (() => {
        const lv = [20, 19, 62.3, -75.2, -31.9, -32.9], at = (v) => (x) => { const i = Math.min(4, Math.floor(x)); return v[i] + (v[i + 1] - v[i]) * (x - i); }, wet = lv.map((v, i) => (i > 2 ? v - 31.6 : v));
        return [plot({ h: 322, x: [0, 5], y: [-112, 78], xaxis: "bottom", xticks: [[0, ""], [1, ""], [2, ""], [3, ""], [4, ""], [5, ""]], yticks: [], grid: false, ylabel: "dBm", pad: { l: 14, r: 84, t: 34, b: 14 }, curves: [{ f: at(wet), x: [2, 5], cls: "s1 pl-dash", n: 601 }, { f: at(lv), cls: "s2", n: 1001 }], hlines: [[-70, "s3 pl-dash"]], rises: [[4.45, -70, -32.4, 3, "$M$", "r"]],
          dots: [[0, 20, "f2 s2"], [5, -32.9, "f2 s2"], [5, -64.5, "f1 s1"]], labels: [[0.1, 14, "$P_t$", "tl", "c2"], [2.15, 66, "dish", "bl", "c2"], [2.72, 0, "path", "l", "c2"], [5.12, -31, "$P_r$", "l", "c2"], [5.12, -54, "in rain", "l", "c1"], [0.1, -71, "$P_{\\min}$", "tl", "c3"]] }),
          T("Orange: clear air. Blue: the same hop with rain on a part of the path. The blue point is still above $P_{\\min}$.")];
      })()),

      example(P5, "Example: a 15 GHz hop in heavy rain", "$\\lambda$ = <b class='c1'>0.02 m</b>, <b class='c1'>12 km</b>, <b class='c2'>20 dBm</b>, two dishes of <b class='c1'>1.2 m</b> with $\\eta$ = 0.6, <b class='c2'>1 dB</b> of cable at each end, $P_{\\min}$ = <b class='c3'>−70 dBm</b>. A storm covers <b class='c1'>4 km</b> with <b class='c2'>7.9 dB/km</b>.", "the margin", [
        ["Gain", "\\cH{G} = \\eta\\Big(\\dfrac{\\pi\\cT{D}}{\\cT{\\lambda}}\\Big)^2 = 0.6\\Big(\\dfrac{\\pi \\times 1.2}{0.02}\\Big)^2 = \\cH{43.3}\\ \\text{dBi}"],
        ["Path", "32.44 + 20\\log_{10}15\\,000 + 20\\log_{10}12", "32.44 + 83.52 + 21.58 = \\cH{137.5}\\ \\text{dB}"],
        ["Received", "\\cH{P_r} = \\cH{P_t} - 2\\cH{L_c} + 2\\cH{G} - \\cH{L_{fs}}", "\\cH{P_r} = 20 - 2 + 86.6 - 137.5 = \\cH{-32.9}\\ \\text{dBm}"],
        ["Margin", "\\cR{M} = \\cH{P_r} - P_{\\min} = -32.9 + 70 = \\cR{37.1}\\ \\text{dB}"],
        ["Rain", "4 \\times 7.9 = \\cH{31.6}\\ \\text{dB}, \\qquad 37.1 - 31.6 = \\cR{5.5}\\ \\text{dB}"],
        ["ans", T("37.1 dB in clear air. In the storm, 5.5 dB are left: it works.")],
      ], [scene("hop", 180, { label: "12 km" }), plot({ h: 200, x: [0, 40], y: [0, 2], xaxis: "bottom", xticks: [[0, "0"], [31.6, "31.6"], [37.1, ""]], yticks: [], yaxisLine: false, grid: false, xlabel: "dB", pad: { l: 14, r: 60, t: 34, b: 42 }, curves: [{ f: () => 0.9, x: [0, 31.6], n: 2, cls: "s1", fill: "f1" }, { f: () => 0.9, x: [31.6, 37.1], n: 2, cls: "s3", fill: "f3" }], labels: [[15.8, 0.45, "rain", "c", "c1"], [37.1, 1, "5.5 left", "br", "c3"]], spans: [[0, 37.1, 1.75, 3, "", "b"]] })], { gap: 6, labelw: 104, show: [[1, 5]] }),

      QUICK(P5, "planning a microwave hop", [
        ["A dish of 1.5 m works at 10 GHz. Find its beamwidth.", "\\cT{\\lambda} = \\dfrac{3 \\times 10^8}{10 \\times 10^9} = 0.03\\ \\text{m}", "\\cT{\\theta} \\approx 70^\\circ\\,\\dfrac{\\cT{\\lambda}}{\\cT{D}} = 70^\\circ \\times \\dfrac{0.03}{1.5} = \\cT{1.4^\\circ}"],
        ["A hop is 20 km long. Find the earth bulge in the middle.", "\\cT{d_1 = d_2 = 10}\\ \\text{km}", "\\cT{h_b} = \\dfrac{\\cT{d_1d_2}}{17} = \\dfrac{10 \\times 10}{17} = \\cT{5.9}\\ \\text{m}"],
        ["This hop works at 15 GHz, over trees of 12 m. How high must the line be in the middle?", "\\cH{r_1} = 17.32\\sqrt{\\dfrac{10 \\times 10}{15 \\times 20}} = 17.32 \\times 0.577 = \\cH{10}\\ \\text{m}", "\\cT{h} \\ge 5.9 + 12 + 0.6 \\times 10 = \\cT{23.9}\\ \\text{m}"],
        ["A hop has a margin of 35 dB in clear air. Rain falls on 4 km of it and takes 6 dB per km. Find the margin in the rain.", "\\cH{L_{\\text{rain}}} = \\cH{\\gamma} \\times 4 = 6 \\times 4 = 24\\ \\text{dB}", "\\cR{M} - \\cH{L_{\\text{rain}}} = 35 - 24 = \\cR{11}\\ \\text{dB}"],
      ]),

      table(P5, "Ways to a larger margin", ["Measure", "What it gives", "What it costs"], [
        ["Two dishes of twice the diameter", "6 dB for each dish: 12 dB", "More wind force, half the beamwidth"],
        ["Half the length of the hop", "6 dB, and less rain on the way", "One more station"],
        ["23 GHz becomes 11 GHz", "4.7 instead of 14.2 dB/km in heavy rain", "6 dB less in clear air with the same dishes"],
        ["Two times the power", "3 dB", "More interference to other links"],
        ["4 instead of 256 symbols while it rains", "19 dB: 256-QAM needs an SNR of 32.5 dB, QPSK only 13.5 dB", "2 instead of 8 bits per symbol: a quarter of the bit rate"],
      ], [350, 400, 370], "From 23 to 11 GHz, each of the two dishes loses 6 dB of gain, but the path loss is also 6 dB smaller. Together, 6 dB less arrive in clear air. Choose a lower band or a shorter hop where heavy rain is frequent, because rain takes a loss on every kilometre. Choose fewer symbols when a low bit rate is acceptable for some minutes."),

      solved(P5, "Example: a hop that fails in every storm", "A 23 GHz hop of 8 km has dishes of 0.6 m and a margin of 30 dB in clear air. In a storm, 3 km of the path lose 14.2 dB per km, and the link fails. Plan A puts dishes of 1.2 m on both towers. Plan B keeps the dishes and uses 11 GHz radios with the same power. The rain then takes 4.7 dB per km. Which plan works? Show both margins.", [
        ["Now", "30 - 3 \\times 14.2 = 30 - 42.6 = \\cH{-12.6}\\ \\text{dB}"],
        ["Plan A", T("Twice the diameter: 6 dB for each dish."), "30 + 2 \\times 6 - 42.6 = \\cH{-0.6}\\ \\text{dB}"],
        ["Plan B", T("At 11 GHz, each gain is smaller by"), "20\\log_{10}(23/11) = 6.4\\ \\text{dB}", T("The path loss is smaller by 6.4 dB too:"), "30 - 2 \\times 6.4 + 6.4 - 3 \\times 4.7 = \\cR{9.5}\\ \\text{dB}"],
        ["ans", T("Plan B works. Plan A still lacks 0.6 dB.")],
      ], scene("hop", 230, { label: "8 km, 23 GHz" }), { gap: 9 }),

      inClass(3, 1, 2, practice(P5, "Practice: from 6 GHz to 18 GHz", "A company replaces the 6 GHz radios of a hop with 18 GHz radios of the same power. The dishes of 1.2 m stay. By how many decibels does the received power change in clear air? How does the beamwidth change? Give two reasons why the new link can still fail more often.", [
        ["Gain", T("$G$ rises with $f^2$, so for each dish:"), "10\\log_{10}(18/6)^2 = 20\\log_{10}3 = \\cH{9.5}\\ \\text{dB}"],
        ["Path loss", T("It also rises with $20\\log_{10}f$: 9.5 dB more.")],
        ["Together", "2 \\times 9.5 - 9.5 = \\cR{+9.5}\\ \\text{dB}"],
        ["Beam", "\\cT{\\theta} = 70^\\circ\\cT{\\lambda}/\\cT{D} = 70^\\circ \\times 0.05/1.2 = 2.9^\\circ", "\\text{Three times } \\cT{f}\\text{: } 2.9^\\circ/3 = \\cT{0.97^\\circ}"],
        ["ans", T("9.5 dB more. But rain and pointing errors cost more.")],
      ], DRAW(scene("hop", 290, { label: "dishes of 1.2 m" }), plot({ h: 290, x: [-4, 4], y: [10, 52], xaxis: "bottom", xticks: [-2, 0, 2].map((v) => [v, String(v).replace("-", "−") + "°"]), yticks: [[35.3, "35.3"], [44.9, "44.9"]], ylabel: "gain (dBi)", pad: { l: 72, r: 40, t: 34, b: 42 }, curves: [{ f: (a) => Math.max(10, 35.3 - 12 * Math.pow(a / 2.92, 2)), cls: "s1", n: 900 }, { f: (a) => Math.max(10, 44.9 - 12 * Math.pow(a / 0.972, 2)), cls: "s2", n: 900 }], labels: [[2.4, 29, "6 GHz", "bl", "c1"], [0.8, 42, "18 GHz", "l", "c2"]] })), { gap: 8 })),

      inClass(3, 2, 2, practice(P5, "Practice: a new building under the beam", "An 11 GHz hop is 24 km long over flat land. The antenna of station A is 45 m high, and that of station B 75 m. A company wants to build a hotel of 30 m, 8 km from A. Does the hop keep 60% of the first Fresnel zone free above the hotel? How high may the hotel be at most?", [
        ["Line", T("8 km from A, on the straight line from 45 to 75 m:"), "45 + (75 - 45) \\times 8/24 = \\cT{55}\\ \\text{m}"],
        ["Bulge", "\\cT{h_b} = \\cT{d_1d_2}/17 = 8 \\times 16/17 = \\cT{7.5}\\ \\text{m}"],
        ["Zone", "0.6\\,\\cH{r_1} = 0.6 \\times 17.32\\sqrt{\\dfrac{8 \\times 16}{11 \\times 24}} = \\cH{7.2}\\ \\text{m}"],
        ["Limit", "\\cT{h_o} = 55 - 7.5 - 7.2 = \\cR{40.3}\\ \\text{m}"],
        ["ans", T("Yes. The hotel may be 40 m high.")],
      ], (() => { const c = { w: FW, h: 320, d: 24, f: 11, ha: 45, hb: 75, ymax: 92, xticks: [[0, "A"], [8, "8"], [24, "B"]], yticks: [[45, "45"], [75, "75"]] };
        return DRAW(W("hopProfile", Object.assign({ zone: false, los: false, obst: [[8, 30]] }, c)), W("hopProfile", Object.assign({ obst: [[8, 30]] }, c))); })(), { gap: 13 })),

      /* ---------------- 6. Choosing the medium ---------------- */
      divider(P6, { x: [0, 14], y: [0, 7], xaxis: "bottom", curves: [{ f: (d) => 0.2 + 0.52 * d, cls: "s3", n: 2 }, { f: () => 4, cls: "s2", n: 2 }], dots: [[7.31, 4, "fb s0"]] }),

      table(P6, "Microwave link, fibre or copper cable", ["Medium", "Strengths", "Limits", "Typical use"], [
        ["Microwave link", "Ready in some weeks. It crosses rivers, valleys and the sea.", "It needs a clear line of sight and a licence. Rain weakens it. The bit rate is lower than in a fibre.", "Islands and hills, base stations"],
        ["Optical fibre", "The highest bit rate, low loss, no effect of rain or of strong electric fields", "Digging and permits take months, and each kilometre costs money. A digging machine can cut it.", "Between cities, on power lines, data centres"],
        ["Copper cable", "Cheap, simple connectors, it can also carry the power for the device", "High loss: fast data only over about 100 m", "Inside buildings, from a radio to its antenna"],
      ], [170, 340, 350, 260], "Choose a microwave link for a clear path of up to about 50 km where a cable is slow or impossible to build. Choose a fibre for the highest bit rates, and copper inside a building."),

      { kind: "concept", part: P6, title: "Choose the frequency of a hop",
        blocks: [TB(["Frequency", "Band", "Usual hop", "One channel", "Loss in rain", "Typical use"], [
          ["7, 8 GHz", "C, X", "20 to 50 km", "28 to 56 MHz", "1.8 to 2.5 dB/km", "Long routes, power companies"],
          ["13, 15 GHz", "Ku", "10 to 25 km", "28 to 56 MHz", "6.3 to 7.9 dB/km", "Between towns"],
          ["18, 23 GHz", "K", "3 to 15 km", "28 to 112 MHz", "10 to 14 dB/km", "Base stations"],
          ["38 GHz", "Ka", "1 to 4 km", "28 to 112 MHz", "23 dB/km", "Short hops in a city"],
          ["80 GHz", "E", "up to 2 km", "over 250 MHz", "31 dB/km", "Several Gb/s between buildings"],
        ], { full: true, widths: [145, 80, 172, 205, 235, 283], center: [1] }),
        T("The hops and channels are typical values. The loss is for rain of 100 mm per hour. A band letter is a short name for a range of frequencies, for example C for 4 to 8 GHz and Ku for 12 to 18 GHz."),
        T("Choose the highest frequency that survives the rain on this distance, because it has wide channels and small dishes. For a long hop, choose 7 or 8 GHz.")] },

      example(P6, "Example: a factory on both sides of a river", "Two halves of a factory, <b class='c1'>9 km</b> apart across a river, with a clear view, need <b class='c1'>300 Mb/s</b> in <b>two months</b>.", "the medium and the band", [
        ["Copper", T("Even the 28 mm cable loses 3.9 dB per 100 m. For 9000 m: $90 \\times 3.9$ = 351 dB")],
        ["Fibre", T("It must cross the river. Permits and work take longer than two months.")],
        ["Microwave", T("No cable in the river, and two towers are ready in some weeks.")],
        ["Channel", T("With 7 b/s in each hertz: 300/7 = 43 MHz")],
        ["Rain, 4 km", T("15 GHz: $4 \\times 7.9$ = 32 dB<br>23 GHz: $4 \\times 14.2$ = 57 dB<br>A usual margin is 40 dB: only 15 GHz fits.")],
        ["ans", T("A microwave link at 15 GHz")],
      ], scene("river", 230, { label: "9 km" }), { gap: 6, labelw: 136 }),

      inClass(4, 1, 2, practice(P6, "Practice: three connections", "Choose a microwave link, a fibre or a copper cable for each connection, and give two reasons. (a) A camera in a power plant sends 20 Mb/s to a room 70 m away and has no power supply. (b) Two data centres in one city are 6 km apart and exchange 400 Gb/s. (c) A weather station on an island, 28 km from the coast and visible from there, sends 200 Mb/s.", [
        ["", T("Copper: 70 m is below 100 m, and the same cable can carry the power for the camera.")],
        ["", T("Fibre: no radio carries 400 Gb/s over 6 km, and rain has no effect on light in a fibre.")],
        ["", T("Microwave link: no cable in the sea, and a clear view. At 7 GHz, 28 km is a usual hop, and rain takes little.")],
      ], [["room", "camera", "70 m"], ["A", "B", "6 km"], ["coast", "island", "28 km", true]].map(([a, b, label, water]) => scene("sites", 102, { a, b, label, water })), { labelw: 0, letters: true, rowh: 108, gap: 8 })),

      inClass(4, 2, 2, practice(P6, "Practice: choose the frequency", "A company needs two hops: (a) 2 Gb/s over 1 km between two offices and (b) 150 Mb/s over 42 km to a dam. It can buy radios for 7 GHz (channel 28 MHz), 23 GHz (56 MHz) and 80 GHz (500 MHz). All carry 7 bits per second in each hertz and have a margin of 40 dB. A storm covers up to 4 km with 1.8, 14.2 or 31 dB per km. Which radio suits each hop?", [
        ["(a) Channel", "2000/7 = \\cT{286}\\ \\text{MHz: only } \\cR{80\\ \\text{GHz}}"],
        ["(a) Rain", "1 \\times 31 = \\cH{31}\\ \\text{dB} < 40\\ \\text{dB}"],
        ["(b) Channel", "150/7 = \\cT{21}\\ \\text{MHz: all three}"],
        ["(b) Rain", "4 \\times 14.2 = \\cH{57}\\ \\text{dB} > 40\\ \\text{dB: not 23 GHz}", "4 \\times 1.8 = \\cH{7}\\ \\text{dB} < 40\\ \\text{dB: } \\cR{7\\ \\text{GHz}}"],
        ["ans", T("(a) 80 GHz and (b) 7 GHz")],
      ], [scene("hop", 130, { label: "1 km" }), scene("hop", 130, { label: "42 km" })], { gap: 12, labelw: 140 })),

      /* ---------------- 7. Chapter review and homework ---------------- */
      divider(P7, { x: [-1.5, 0], y: [-1.7, 1.7], curves: [{ f: env(0.5), cls: "s4", n: 500 }, { f: snap(0.5, 0.6), cls: "s2", n: 500 }, { f: (x) => -env(0.5)(x), cls: "s4", n: 500 }] }),

      { kind: "summary", part: P7, title: "Summary",
        cols: [[
          DEF([
            ["1", 1, "Transmission lines", "A wire longer than $\\lambda/10$ is a line with the impedance $Z_0 = \\surd(L'/C')$ and the speed $v = c/\\surd\\varepsilon_r$."],
            ["2", 4, "Reflection and matching", "A load with $Z_L \\ne Z_0$ sends the part $\\Gamma^2$ of the power back. VSWR and RL measure this."],
            ["3", 2, "Loss and waveguides", "The loss in dB rises with the length and with $f$. A waveguide loses little, but only above $f_c = c/(2a)$."],
          ], { gap: 14 }),
        ], [
          DEF([
            ["4", 2, "Dishes", "Two times $D$ or $f$: 6 dB more gain, and half the beamwidth"],
            ["5", 1, "Planning a hop", "The height covers the bulge, the obstacles and 60% of $r_1$. The margin must be larger than the loss in rain."],
            ["6", 3, "Choosing", "Microwave: a clear path, quickly built. Fibre: the highest bit rate. Copper: about 100 m. A long hop needs a low frequency."],
          ], { gap: 14 }),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (1): lines",
        cols: [[
          KEY("Z_0 = \\sqrt{\\dfrac{\\cT{L'}}{\\cH{C'}}}, \\qquad \\cT{v} = \\dfrac{1}{\\sqrt{\\cT{L'}\\cH{C'}}} = \\dfrac{c}{\\sqrt{\\varepsilon_r}}"),
          KEY("\\text{VF} = \\dfrac{\\cT{v}}{c}, \\qquad \\cT{\\lambda} = \\dfrac{\\cT{v}}{\\cT{f}}"),
          KEY("\\cH{L_c} = \\cH{\\alpha}\\,\\dfrac{\\cT{\\ell}}{100}, \\qquad \\text{echo: } \\cT{t} = \\dfrac{2\\cT{\\ell}}{\\cT{v}}"),
          KEY("\\text{waveguide: } \\cT{f_c} = \\dfrac{c}{2\\cT{a}}"),
        ], [
          KEY("\\cS{\\Gamma} = \\dfrac{\\cS{V_{\\text{ref}}}}{\\cH{V_{\\text{fwd}}}} = \\dfrac{\\cR{Z_L} - Z_0}{\\cR{Z_L} + Z_0}"),
          KEY("\\dfrac{\\cS{P_{\\text{ref}}}}{\\cH{P_{\\text{fwd}}}} = \\cS{\\Gamma}^2, \\qquad \\text{RL} = -20\\log_{10}|\\cS{\\Gamma}|"),
          KEY("\\text{VSWR} = \\dfrac{1 + |\\cS{\\Gamma}|}{1 - |\\cS{\\Gamma}|}"),
          KEY("|\\cS{\\Gamma}| = \\dfrac{\\text{VSWR} - 1}{\\text{VSWR} + 1}"),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (2): microwave links",
        cols: [[
          KEY("\\cH{G} = \\eta\\Big(\\dfrac{\\pi\\cT{D}}{\\cT{\\lambda}}\\Big)^2, \\qquad \\cT{\\theta} \\approx 70^\\circ\\,\\dfrac{\\cT{\\lambda}}{\\cT{D}}"),
          KEY("\\cH{L_e} = 12\\Big(\\dfrac{\\cT{e}}{\\cT{\\theta}}\\Big)^2\\ \\text{dB}"),
          KEY("\\cT{h_b} = \\dfrac{\\cT{d_1d_2}}{17}, \\qquad \\cH{r_1} = 17.32\\sqrt{\\dfrac{\\cT{d_1d_2}}{\\cT{f\\,d}}}"),
        ], [
          KEY("\\cT{h} \\ge \\cT{h_b} + \\cT{h_o} + 0.6\\,\\cH{r_1}"),
          KEY("\\cH{P_r} = \\cH{P_t} - \\cH{L_c} + \\cH{G_t} - \\cH{L_{fs}} + \\cH{G_r} - \\cH{L_c}"),
          KEY("\\cH{L_{fs}} = 32.44 + 20\\log_{10}\\cT{f_{\\text{MHz}}} + 20\\log_{10}\\cT{d_{\\text{km}}}"),
          KEY("\\cR{M} = \\cH{P_r} - P_{\\min}, \\qquad \\text{in rain: } \\cR{M} - \\cH{L_{\\text{rain}}}"),
        ]], bottom: [T("$h_b$ and $r_1$ are in metres, with $d$ in km and $f$ in GHz. The free-space path loss takes $f$ in MHz.")] },

      { kind: "terms", part: P7, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["transmission line", "a wire or pipe longer than about one tenth of the wavelength, so that the voltage depends on the place"],
          ["characteristic impedance $Z_0$", "the ratio of voltage and current in one wave on a line"],
          ["velocity factor VF", "the speed on the line divided by the speed of light"],
          ["reflection coefficient $\\Gamma$", "the voltage of the reflected wave divided by that of the forward wave"],
          ["VSWR", "the largest voltage on a line divided by the smallest"],
          ["return loss RL", "how many decibels the reflected power lies below the forward power"],
          ["matching", "making a load look like $Z_0$, so that nothing is reflected"],
          ["cutoff frequency $f_c$", "the lowest frequency that passes through a waveguide"],
        ], { full: true, widths: [360, null] })] },

      { kind: "terms", part: P7, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["feeder", "the cable or waveguide between the radio and the antenna"],
          ["hop", "one path through the air between two stations"],
          ["repeater station", "it receives a signal, makes it strong and sends it again"],
          ["beamwidth $\\theta$", "the angle between the two directions with half of the power"],
          ["earth bulge $h_b$", "the height of the curved earth between the feet of two towers"],
          ["first Fresnel zone", "the space around the straight line with most of the power"],
          ["fade margin $M$", "the received power minus the sensitivity, in dB"],
          ["band letter", "a short name for a range of frequencies: C is 4 to 8 GHz"],
        ], { full: true, widths: [360, null] })] },

      { kind: "review", part: P7, title: "Review questions",
        blocks: [L([
          "A cable of 1 m connects two devices. At 1 MHz it is a simple wire, at 1 GHz it is not. Why?",
          "An ohmmeter shows an open circuit at a 50 Ω cable. What does the 50 Ω mean?",
          "Why is a large return loss good, but a large loss in the cable bad?",
          "Why does a radio for 18 GHz stand beside its dish, and not at the foot of the tower?",
          "A dish becomes two times larger. What becomes better, and what becomes more difficult?",
          "Why can a link at 23 GHz fail in a storm that a link at 7 GHz does not notice?",
        ], { ordered: true })],
        answer: [L([
          "With $2\\times10^8$ m/s, $\\lambda$ is 200 m at 1 MHz, but only 0.2 m at 1 GHz.",
          "It is the ratio of voltage and current in a wave on the cable.",
          "A large return loss means a small echo. The loss of the cable takes power from the antenna.",
          "The loss of a cable rises with $f$. A cable down the tower takes almost all the power.",
          "6 dB more gain. The beam is half as wide, and the wind force is about 4 times larger.",
          "In heavy rain, each kilometre takes about 14 dB at 23 GHz, but only 2 dB at 7 GHz.",
        ], { ordered: true })] },

      homework(1, 1, [
          "A technician sends a pulse of 5 V into an unused cable. Its far end is open, and VF is 0.85. After 0.8 µs an echo of +2.5 V is back. How long is the cable? How many decibels does it lose per 100 m? What would the echo look like if the far end were short-circuited?",
          "A power line carrier transmitter gives 10 W into a 75 Ω cable. The power line looks like 300 Ω. Find $\\Gamma$, the VSWR and the power that enters the line. How many decibels are lost? A matching transformer changes the impedance by $n^2$. Which turns ratio $n$ must it have?",
        ], [
          "$v = 0.85 \\times 3\\times10^8 = 2.55\\times10^8$ m/s, and $\\ell = vt/2 = 2.55\\times10^8 \\times 0.8\\times10^{-6}/2$ = 102 m. The open end reflects all, so the loss there and back is $20\\log_{10}(5/2.5)$ = 6.0 dB. One way 3.0 dB for 102 m: 2.95 dB per 100 m. Short circuit: −2.5 V at the same time.",
          "$\\Gamma = (300 - 75)/(300 + 75)$ = 0.6, VSWR = 1.6/0.4 = 4. $\\Gamma^2$ = 36% comes back, so 6.4 W enters: $10\\log_{10}(10/6.4)$ = 1.9 dB are lost. $n = \\surd(300/75)$ = 2.",
        ]),

      homework(2, 3, [
          "A 900 MHz base station gives 20 W into 50 m of cable with 13 dB per 100 m. Find the power at the antenna in dBm and in watts. A new cable has 3.9 dB per 100 m. How many times more power arrives? The antenna has a VSWR of 1.5. How many percent of the arriving power does it send back?",
          "A 13 GHz hop needs dishes with 38 dBi and $\\eta$ = 0.6. Find the smallest diameter. The shop sells 0.8 m. Find the beamwidth of this dish, the width of its beam after 15 km, and the loss when the wind turns it by 0.5°.",
        ], [
          "20 W = 43.0 dBm. The loss is $13 \\times 50/100$ = 6.5 dB: 36.5 dBm = 4.5 W. New: 1.95 dB, 41.1 dBm = 12.8 W, and 12.8/4.48 = 2.9 times more. $|\\Gamma|$ = 0.5/2.5 = 0.2: $0.2^2$ = 4% comes back.",
          "$\\lambda = c/f$ = 23.1 mm, and $D = (\\lambda/\\pi)\\surd(10^{3.8}/0.6)$ = 0.75 m. For 0.8 m: $\\theta = 70^\\circ \\times 0.0231/0.8$ = 2.02°. Width: $15 \\times 2.02 \\times \\pi/180$ = 0.53 km. Loss: $12(0.5/2.02)^2$ = 0.7 dB.",
        ]),

      homework(3, 5, [
          "A 6.5 GHz hop is 28 km long. A hill of 35 m stands 10 km from station A, and trees of 12 m grow on the rest of the flat land. Both antennas have the same height. How high must they be? Compare the hill with the middle of the hop.",
          "An 18 GHz hop of 7 km has 20 dBm, dishes of 0.6 m with $\\eta$ = 0.6, 1 dB of cable at each end, and a sensitivity of −72 dBm. Find the margin. A storm takes 10.3 dB per km. How many kilometres of rain does the link survive? Are dishes of 1.2 m enough for a storm of 4.5 km?",
        ], [
          "Hill: $h_b = 10 \\times 18/17$ = 10.6 m, $r_1 = 17.32\\surd(180/(6.5 \\times 28))$ = 17.2 m, so $10.6 + 35 + 10.3$ = 55.9 m. Middle: $11.5 + 12 + 10.8$ = 34.3 m. The hill decides: 56 m.",
          "$\\lambda$ = 16.7 mm, $G$ = 38.9 dBi, $L_{fs}$ = 32.44 + 85.11 + 16.90 = 134.4 dB. $P_r = 20 - 1 + 38.9 - 134.4 + 38.9 - 1$ = −38.6 dBm, $M$ = 33.4 dB. 33.4/10.3 = 3.2 km. With 1.2 m: 33.4 + 12 = 45.4 dB, or 4.4 km: not quite enough.",
        ]),

      /* ---------------- 8. Examples to review at home: only what the lecture part teaches ---------------- */
      divider(P8, { x: [0, 5], y: [0, 1.2], curves: [{ f: (x) => (x < 2.4 ? 0.8 : x < 4 ? 0.8 - 0.35 * (x - 2.4) : 0.24), x: [0, 5], cls: "s2", n: 900 }], hlines: [[0.12, "s3 pl-dash"]] }),

      home(P3, true, solved(P3, "Example: a bad antenna behind a long cable", "At the bottom of a mast, a technician measures a return loss of 17.8 dB. The cable to the antenna is 30 m long and has 13 dB per 100 m at this frequency. A VSWR of 1.5 is allowed. Find the VSWR at the bottom and the VSWR of the antenna itself. Is the antenna in order?", [
        ["Bottom", "|\\cS{\\Gamma}| = 10^{-\\text{RL}/20} = 10^{-17.8/20} = 0.129", "\\text{VSWR} = \\dfrac{1 + |\\cS{\\Gamma}|}{1 - |\\cS{\\Gamma}|} = \\dfrac{1.129}{0.871} = \\cR{1.30}"],
        ["Cable", T("Up with the wave, down with the echo:"), "2 \\times 13 \\times 30/100 = \\cH{7.8}\\ \\text{dB}"],
        ["Antenna", "\\text{RL} = 17.8 - 7.8 = \\cR{10}\\ \\text{dB}", "|\\cS{\\Gamma}| = 10^{-10/20} = 0.316", "\\text{VSWR} = 1.316/0.684 = \\cR{1.92}"],
        ["ans", T("No: 1.92 at the antenna. The loss of the cable hides the fault.")],
      ], scene("feeder", 270), { gap: 10 })),

      home(P3, false, solved(P3, "Example: three pipes in the store", "A workshop connects a 7.5 GHz radio to its dish. The store has three waveguides with wide sides of 22.9 mm, 34.8 mm and 47.5 mm. A waveguide is used from 1.25 to 1.9 times its cutoff frequency. Which one is right? What is wrong with each of the other two?", [
        ["Equation", "\\cT{f_c} = \\dfrac{c}{2\\cT{a}} = \\dfrac{300\\ \\text{GHz} \\times \\text{mm}}{2\\cT{a}} = \\dfrac{150}{\\cT{a}}\\ \\text{GHz}"],
        ["22.9 mm", "\\cT{f_c} = \\cT{6.55}, \\qquad \\text{used from } 8.2 \\text{ to } 12.4\\ \\text{GHz}"],
        ["34.8 mm", "\\cT{f_c} = \\cT{4.31}, \\qquad \\text{used from } 5.4 \\text{ to } \\cR{8.2}\\ \\text{GHz}"],
        ["47.5 mm", "\\cT{f_c} = \\cT{3.16}, \\qquad \\text{used from } 3.9 \\text{ to } 6.0\\ \\text{GHz}"],
        ["ans", T("34.8 mm. The small pipe is too close to its cutoff. In the large one, 7.5 GHz is above $2f_c$: two patterns.")],
      ], [22.9, 34.8, 47.5].map((a) => W("guideWave", { w: FW, h: 26 + a * 1.9, gw: a * 4.4, m: 0, cls: "none", text: a + " mm" })), { gap: 10 })),

      home(P5, true, solved(P5, "Example: the smallest dish for a control centre", "A 7.5 GHz link connects a substation to the control centre, 45 km away. The radio gives 27 dBm, and the cables lose 2 dB at each end. The receiver needs −70 dBm. The margin must be at least 35 dB. A shop sells dishes of 1.2, 1.8, 2.4 and 3.0 m with $\\eta$ = 0.6. Which is the smallest dish, if both ends have the same one?", [
        ["Path", "32.44 + 77.50 + 33.06 = \\cH{143}\\ \\text{dB}"],
        ["Needed", "\\cH{P_r} = -70 + 35 = \\cH{-35}\\ \\text{dBm}"],
        ["Gain", "-35 = 27 - 2 + \\cH{G} - 143 + \\cH{G} - 2", "2\\cH{G} = -35 + 120 = 85, \\qquad \\cH{G} = \\cH{42.5}\\ \\text{dBi}"],
        ["Diameter", T("$G = \\eta(\\pi D/\\lambda)^2$ gives $\\pi D/\\lambda = \\surd(G/\\eta)$:"), "\\cT{D} = \\dfrac{\\cT{\\lambda}}{\\pi}\\sqrt{\\dfrac{\\cH{G}}{\\eta}} = \\dfrac{0.04}{\\pi}\\sqrt{\\dfrac{10^{4.25}}{0.6}} = \\cT{2.19}\\ \\text{m}"],
        ["ans", T("2.4 m, the next larger size")],
      ], scene("power", 200), { gap: 6, labelw: 104 })),

      home(P6, false, solved(P6, "Example: compare the costs", "A new substation is 9 km from the control centre. A fibre follows the road, which is 1.4 times as long, and costs 450 000 baht per km and 20 000 baht per year. A microwave link costs 3.2 million baht with its towers and 60 000 baht per year. Which is cheaper over 15 years? At which direct distance do both cost the same? Give one reason to choose the fibre anyway.", [
        ["Fibre", "0.45 \\times 1.4 \\times 9 + 15 \\times 0.02 = \\cH{5.97}\\ \\text{million}"],
        ["Microwave", "3.2 + 15 \\times 0.06 = \\cH{4.1}\\ \\text{million}"],
        ["Equal", "0.45 \\times 1.4\\,\\cT{d} + 0.3 = 4.1", "\\cT{d} = \\dfrac{3.8}{0.63} = \\cT{6.0}\\ \\text{km}"],
        ["ans", T("The microwave link. The fibre is cheaper below 6 km, and rain has no effect on it.")],
      ], (() => { const c = { h: 270, x: [0, 12], y: [0, 7], xaxis: "bottom", xticks: [0, 3, 6, 9, 12], yticks: [0, 2, 4, 6], xlabel: "km", ylabel: "million baht", pad: { l: 40, r: 60, t: 34, b: 42 } };
        return DRAW(plot(c), plot(Object.assign({ curves: [{ f: (d) => 0.3 + 0.63 * d, x: [0, 10.4], n: 2, cls: "s1" }, { f: () => 4.1, n: 2, cls: "s2" }], dots: [[6.03, 4.1, "f3 s3"]], labels: [[8.2, 6.2, "fibre", "r", "c1"], [0.3, 4.2, "microwave", "bl", "c2"]] }, c))); })(), { gap: 13, labelw: 136 })),

    ],
  });
})();
