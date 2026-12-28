/* Chapter 11-12 - Transmission Lines, Microwave, Satellite and Fibre
   The main version of the course since 2026-12-27: Chapters 11 and 12 in one week. The two separate chapters (ch11.js, ch12.js)
   stay as reserve chapters. Rule of the merge: the descriptions stay, and only six calculations are taught here:
   (1) is a wire longer than lambda/10, (2) reflection and the place of a fault, (3) loss of a cable, (4) margin of a hop in rain,
   (5) delay over a satellite or a fibre, (6) power budget of a fibre link. No topic of the reserve chapters is asked here without teaching it.
   Colours: orange = voltage, power, gain, loss; blue = frequency, wavelength, time, length, height; purple = the reflected wave, an angle; green = the load, a result.
   One letter, one meaning: L with a word = a loss in dB, l (ell) = length of a line or a fibre, d = length of a hop or distance to a satellite, D = diameter of a dish,
   h = a height, tau = a delay, alpha = loss per 100 m (cable) or per km (fibre), M = margin, P_min = sensitivity, n = refractive index.
   A step that uses a ready-made formula shows it in the step: rule(tex). */
(function () {
  const { T, L, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS, SRC, SP, QUICK } = App.B;
  const P1 = "Transmission lines", P2 = "Microwave links", P3 = "Satellites", P4 = "Optical fibre",
    P5 = "Choosing the medium", P6 = "Chapter review", P7 = "Examples to review at home";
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
  // Part 7: examples to read at home. They use only what the lecture part teaches. The kicker names the topic
  const home = (topic, hard, x) => Object.assign(x, { part: P7, kicker: "Review at home · " + topic + (hard ? " · harder" : "") });
  // a practice in class: session n, problem i of m. The steps are the instructor's answer
  const inClass = (n, i, m, x) => Object.assign(x, { kicker: "Practice in class " + n + " · problem " + i + " of " + m });
  // homework: slide n, the first problem has the number start. At most 6 problems in a chapter, about 55 minutes
  const homework = (n, start, problems, answers) => ({ kind: "homework", part: P6, title: "Homework (" + n + ")",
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
  const sky = (h, o) => W("satScene", Object.assign({ w: FW, h }, o));
  const orb = (h, o) => W("orbitPic", Object.assign({ w: FW, h }, o));
  const light = (h, o) => W("rayPic", Object.assign({ w: FW, h }, o));
  const place = (h, kind, label, o) => W("medium", Object.assign({ w: FW, h, kind, label }, o));
  // the place for the student, the medium in the answer
  const answer = (step, h, kind, label, o) => DRAW(place(h, kind, label, { bare: true }), place(h, kind, label, o), { step });
  // a horizontal line, a filled block from y0 to y1
  const flat = (y, a, b, cls) => ({ f: () => y, x: [a, b], n: 2, cls });
  const block = (y0, y1, a, b, k) => ({ f: () => y1, x: [a, b], n: 2, base: y0, cls: "s" + k, fill: "f" + k });

  // the distances and data rates of the media: one bar for each, distance on a logarithmic axis (km)
  const reach = (h, names) => plot({ h, x: [-2, 4.3], y: [0, 5], xaxis: "bottom", xticks: names ? [[-2, "10 m"], [0, "1 km"], [2, "100"], [4, "10 000"]] : [], yticks: [], yaxisLine: false, grid: names, pad: { l: 28, r: 40, t: 10, b: names ? 42 : 10 },
    curves: [[4, -2, -1, "d"], [3, -2, 1.5, 4], [2, 0, 1.7, 3], [1, 2.7, 4.3, 1], [0, -2, 4.1, 2]].map(([y, a, b, k]) => block(y + 0.12, y + (names ? 0.42 : 0.72), a, b, k)),
    labels: names ? [[-2, 4.5, "copper cable: 10 Gb/s", "bl"], [-2, 3.5, "radio wave: up to 1 Gb/s, shared", "bl", "c4"], [-2, 2.5, "microwave link: up to 10 Gb/s", "bl", "c3"], [4.3, 1.5, "satellite: about 200 Mb/s for a user", "br", "c1"], [-2, 0.5, "optical fibre: many Tb/s", "bl", "c2"]] : [] });

  /* ---- signals ---- */
  const bell = (c, w, a) => (x) => (a == null ? 1 : a) * exp(-Math.pow((x - c) / w, 2));
  // the largest voltage on a line at the distance x (in wavelengths) from the load
  const env = (g) => (x) => sqrt(1 + g * g + 2 * g * cos(2 * TAU * x));
  const lobe = (g0, th) => (a) => Math.max(0, g0 - 12 * Math.pow(a / th, 2));
  // the power along a cable in dBm
  const fall = (p0, a, x) => ({ f: (l) => p0 - a * l / 100, x });

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part), { style: { gap: "20px" } }), body.type ? body : W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "11-12", week: 12, title: "Transmission Lines, Microwave, Satellite and Fibre", pt: 16,
    slides: [

      /* ---------------- 1. Transmission lines (calculations 1, 2 and 3) ---------------- */
      divider(P1, { x: [0, 2], curves: [{ f: (x) => cos(TAU * x), cls: "s2", n: 900 }, { f: (x) => cos(TAU * x - 0.9), cls: "s2 pl-thin pl-dash", n: 900 }], spans: [[0, 1, -1.2, 1, ""]] }),

      concept(P1, "Four ways to carry a signal", DEF([
        ["1", 1, "Transmission line", "Two conductors, or a metal pipe, guide the wave from a radio to its antenna, or from one device to the next."],
        ["2", 2, "Microwave link", "Two dish antennas on towers send the wave through the air in a narrow beam."],
        ["3", 4, "Satellite", "A relay in space passes the signal on. It reaches places without cables and towers."],
        ["4", 3, "Optical fibre", "A thin glass guides light. It carries by far the most data."],
      ], { rowh: 114, gap: 10 }), [line(114, { load: "antenna", z0: "cable", lw: 96 }), scene("hop", 114), sky(114, { ss: 0.65, s: 0.65 }), place(114, "undersea")],
      { bottom: [T("This chapter covers these four media and the choice between them.")] }),

      concept(P1, "When a wire is a transmission line", DEF([
        ["1", 0, "The length is much shorter than $\\lambda$", "With $\\lambda/100$, only 360°/100 = 3.6° of the wave lie on the wire. The voltage is almost the same everywhere: a simple wire."],
        ["2", 1, "The length is $\\lambda/10$", "The wire holds 360°/10 = 36° of the wave. When one end is at the peak, the other end has only $\\cos 36^\\circ = 0.81$ of it."],
        ["3", 2, "The length is $\\lambda$", "Every value of the voltage stands somewhere on the wire at the same time."],
      ], { rowh: 128, gap: 12 }), [[0.01, "$\\lambda/100$"], [0.1, "$\\lambda/10$"], [1, "$\\lambda$"]].map(([k, name], i) =>
        mini(128, { x: [0, 1], y: [-1.25, 1.25], pad: { l: 14, r: 84, t: 14, b: 4 }, curves: [{ f: (x) => cos(TAU * k * x), cls: "s2", n: 400 }], vlines: [[1, "sd pl-dash"]], labels: [[1.06, 0.62, name, "l", "c1"]] })),
      { top: [T("The voltage travels along a wire as a wave with the speed $v$ and the frequency $f$. One period of 360° fills one wavelength, $\\lambda = v/f$. Each graph shows the voltage along one wire at one moment.")],
        bottom: [T("A wire longer than about $\\lambda/10$ is a <b>transmission line</b>. The limit is a rule of experience.")] }),

      concept(P1, "The speed and the wavelength in a cable", [
        KEY("\\cT{v} = \\text{VF} \\times c, \\qquad \\cT{\\lambda} = \\dfrac{\\cT{v}}{\\cT{f}}"),
        DEF([
          ["$c$", 1, "Speed in air", "Between conductors in air, a wave moves with the speed of light, $c = 3\\times10^8$ m/s."],
          ["VF", 2, "Velocity factor", "The insulation between the conductors slows the wave. The data sheet gives the factor: 0.67 for solid polyethylene, about 0.8 for foam."],
          ["$\\lambda$", 1, "Shorter waves in the cable", "The frequency does not change. With a lower speed, the wavelength is shorter."],
        ], { gap: 14 }),
      ], [
        mini(190, { x: [0, 6.2], y: [-1.3, 1.7], xlabel: "m", pad: { l: 10, r: 40, t: 34, b: 4 }, curves: [{ f: (x) => cos(TAU * x / 3), cls: "s2", n: 900 }], spans: [[0, 3, 1.3, 1, "$\\lambda = 3$ m"]], labels: [[6.2, 1.9, "air", "tr"]] }),
        mini(190, { x: [0, 6.2], y: [-1.3, 1.7], xlabel: "m", pad: { l: 10, r: 40, t: 34, b: 4 }, curves: [{ f: (x) => cos(TAU * x / 2), cls: "s2", n: 900 }], spans: [[0, 2, 1.3, 1, "$\\lambda = 2$ m"]], labels: [[6.2, 1.9, "cable", "tr"]] }),
        T("Both waves have 100 MHz. In air, $\\lambda = 3\\times10^8/10^8 = 3$ m. In the cable with VF = 0.67, $v = 2\\times10^8$ m/s, so $\\lambda = 2\\times10^8/10^8 = 2$ m."),
      ]),

      example(P1, "Example: one cable for two signals", "A coaxial cable is <b class='c1'>5 m</b> long and has <b>VF = 0.67</b>. It carries a signal of <b class='c1'>1 MHz</b>, and later one of <b class='c1'>100 MHz</b>.", "for which signal it is a transmission line", [
        ["Speed", "\\cT{v} = \\text{VF} \\times c = 0.67 \\times 3\\times10^8 = \\cT{2\\times10^8}\\ \\text{m/s}"],
        ["1 MHz", "\\cT{\\lambda} = \\dfrac{\\cT{v}}{\\cT{f}} = \\dfrac{2\\times10^8}{1\\times10^6} = \\cT{200}\\ \\text{m}, \\qquad \\dfrac{\\cT{\\lambda}}{10} = 20\\ \\text{m}", T("5 m is less than 20 m: a simple wire.")],
        ["100 MHz", "\\cT{\\lambda} = \\dfrac{2\\times10^8}{100\\times10^6} = \\cT{2}\\ \\text{m}, \\qquad \\dfrac{\\cT{\\lambda}}{10} = 0.2\\ \\text{m}", T("5 m is more than 0.2 m: a transmission line.")],
        ["ans", T("Only for 100 MHz. The same cable is a simple wire at 1 MHz.")],
      ], [
        plot({ h: 180, x: [0, 5], y: [-1.2, 1.3], xticks: [[0, ""], [5, "5"]], yticks: [], grid: false, xlabel: "m", ylabel: "1 MHz", pad: { l: 20, r: 50, t: 34, b: 34 }, curves: [{ f: (x) => cos(TAU * x / 200), cls: "s2", n: 300 }] }),
        plot({ h: 180, x: [0, 5], y: [-1.2, 1.3], xticks: [[0, ""], [5, "5"]], yticks: [], grid: false, xlabel: "m", ylabel: "100 MHz", pad: { l: 20, r: 50, t: 34, b: 34 }, curves: [{ f: (x) => cos(TAU * x / 2), cls: "s2", n: 600 }] }),
      ], { gap: 14, show: [[0, 2], [1, 3]] }),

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
        T("A source switches 10 V onto a long cable. Each metre of the cable has a capacitance of 100 pF. The wave moves with $2\\times10^8$ m/s. Look at the first 1 µs."),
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
        T("The current flows although the wave has not reached the far end. After 2 µs, there is two times the charge, but it needed two times the time. So the current stays 0.2 A, and the ratio stays 50 Ω."),
      ]),

      concept(P1, "The characteristic impedance", [
        T("The last slide had a wave of 10 V with a current of 0.2 A. Each cable has its own ratio of these two values:"),
        KEY("Z_0 = \\dfrac{V}{I} = \\dfrac{10\\ \\text{V}}{0.2\\ \\text{A}} = \\cR{50}\\ \\Omega"),
        DEF([
          ["$Z_0$", 3, "Characteristic impedance", "The ratio of voltage and current in the wave, in ohms"],
          ["≠", 2, "Not the resistance of the copper", "An ohmmeter at a cable with an open end shows no connection."],
          ["$\\ell$", 1, "The length has no effect", "The shape of the conductors and the insulation decide the value. 10 m and 10 km of the same cable have the same $Z_0$."],
        ], { gap: 12 }),
      ], [
        W("lineCross", { kind: "coax", w: FW, h: 130 }),
        W("lineCross", { kind: "pair", w: FW, h: 130 }),
        TB(["Line", "Usual $Z_0$"], [["coaxial cable", "50 Ω or 75 Ω"], ["network cable", "100 Ω"], ["overhead power line", "300 to 400 Ω"]], { widths: [264, 170] }),
      ]),

      concept(P1, "What happens at the end of a line", DEF([
        ["$=$", 3, "Matched load: a resistance $R = Z_0$", "It takes exactly the current that the wave brings. All of the power goes into the load, and nothing comes back."],
        ["$\\infty$", 4, "Open end", "The current must be 0. A reflected wave with the same voltage cancels the current of the forward wave."],
        ["0", 4, "Short circuit", "The voltage at the end must be 0. So the pulse comes back upside down: both together give 0."],
      ], { rowh: 132, gap: 10 }), (() => {
        const y = [-1.3, 1.5], wall = { vlines: [[4, "s0"]] }, fwd = Object.assign({ y, curves: [{ f: bell(1.2, 0.42), cls: "s2", fill: "f2" }], arrows: [[1.9, 0.5, 2.9, 0.5, 2]] }, wall);
        const back = (a) => Object.assign({ y, curves: [{ f: bell(2.6, 0.42, a), cls: "s4", fill: "f4" }], arrows: [[1.9, a / 2, 0.9, a / 2, 4]] }, wall);
        return [pair(132, Object.assign({ labels: [[0.1, 1.75, "before", "tl"]] }, fwd), Object.assign({ y, labels: [[0.1, 1.75, "after", "tl"], [2, 0.35, "nothing", "c", "c3"]] }, wall)), pair(132, fwd, back(1)), pair(132, fwd, back(-1))];
      })(), { top: [T("A pulse travels along a line with the characteristic impedance $Z_0$. The <span class='c2'><b>forward wave</b></span> moves to the load. A <span class='c4'><b>reflected wave</b></span> can come back.")],
        bottom: [T("At the end of the line, the voltage is the sum of the two waves.")] }),

      concept(P1, "Why a wave comes back: with numbers", [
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

      concept(P1, "The reflection coefficient", [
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

      concept(P1, "The reflected power", [
        T("Both waves travel on the same line, so both have $P = V^2/Z_0$."),
        FL([
          ["Ratio", T("$Z_0$ stands in both powers and cancels:"), "\\dfrac{\\cS{P_{\\text{ref}}}}{\\cH{P_{\\text{fwd}}}} = \\dfrac{\\cS{V_{\\text{ref}}}^2}{\\cH{V_{\\text{fwd}}}^2} = \\cS{\\Gamma}^2"],
          ["Load", T("The rest of the power goes into the load:"), "\\cR{P_L} = \\cH{P_{\\text{fwd}}} - \\cS{P_{\\text{ref}}}"],
          ["Numbers", T("150 Ω at a 50 Ω line: $\\Gamma = 0.5$, and $0.5^2 = 0.25$. So 25% of the power comes back, and 75% goes into the load.")],
        ], { labelw: 116, frag: false, gap: 16 }),
        KEY("\\cS{P_{\\text{ref}}} = \\cS{\\Gamma}^2\\,\\cH{P_{\\text{fwd}}}, \\qquad \\cR{P_L} = (1 - \\cS{\\Gamma}^2)\\,\\cH{P_{\\text{fwd}}}", { tone: "ans" }),
      ], [plot({ h: 330, x: [0, 4], y: [0, 1.0], xaxis: "bottom", yticks: [[0, "0%"], [0.5, "50%"], [1, "100%"]], xticks: [0.1, 0.3, 0.5, 0.7].map((g, i) => [i + 0.5, String(g)]), xlabel: "$|\\Gamma|$", ylabel: "", pad: { l: 78, r: 50, t: 24, b: 42 },
        curves: [0.1, 0.3, 0.5, 0.7].flatMap((g, i) => [{ f: () => 1, x: [i + 0.14, i + 0.86], n: 2, cls: "s3 pl-thin", fill: "f3", base: g * g }, { f: () => g * g, x: [i + 0.14, i + 0.86], n: 2, cls: "s4", fill: "f4" }]),
        labels: [0.1, 0.3, 0.5, 0.7].map((g, i) => [i + 0.5, g * g + 0.01, Math.round(g * g * 100) + "%", "b", "c4"]).concat([[2, 0.86, "into the load", "c", "c3"]]) }),
        T("Purple is the part that comes back. A small $\\Gamma$ of 0.1 sends back only 1% of the power.")]),

      example(P1, "Example: a dipole on a 50 Ω cable", "A transmitter sends <b class='c2'>100 W</b> into a <b>50 Ω</b> cable. The antenna is a dipole of <b class='c3'>73 Ω</b>. The cable has no loss.", "the power into the antenna", [
        ["Variables", T("$Z_0 = 50$ Ω, $Z_L = 73$ Ω, $P_{\\text{fwd}} = 100$ W")],
        ["Equation", "\\cS{\\Gamma} = \\dfrac{\\cR{Z_L} - Z_0}{\\cR{Z_L} + Z_0}, \\qquad \\cS{P_{\\text{ref}}} = \\cS{\\Gamma}^2\\,\\cH{P_{\\text{fwd}}}"],
        ["Substitute", "\\cS{\\Gamma} = \\dfrac{73 - 50}{73 + 50} = \\dfrac{23}{123} = \\cS{0.187}"],
        ["Calculate", "\\cS{P_{\\text{ref}}} = 0.187^2 \\times 100 = \\cS{3.5}\\ \\text{W}", "\\cR{P_L} = 100 - 3.5 = \\cR{96.5}\\ \\text{W}"],
        ["ans", T("96.5 W go into the antenna. No matching is necessary.")],
      ], [line(150, { load: "73 Ω", z0: "50 Ω", fwd: "100 W" }),
        plot({ h: 190, x: [0, 4], y: [0, 100], xaxis: "bottom", yaxisLine: false, xticks: [], yticks: [], grid: false, pad: { l: 10, r: 10, t: 40, b: 40 }, curves: [{ f: () => 100, x: [0.1, 3.72], n: 2, cls: "s3", fill: "f3" }, { f: () => 100, x: [3.72, 3.86], n: 2, cls: "s4", fill: "f4" }], labels: [[1.9, 50, "96.5 W into the antenna", "c", "c3"], [3.86, 103, "3.5 W back", "br", "c4"]] })], { gap: 16, show: [[1, 4]] }),

      concept(P1, "What a mismatch does", DEF([
        ["1", 4, "Less power reaches the load", "With $\\Gamma = 0.5$, $0.5^2$ = 25% of the power comes back. It heats the cable or the transmitter."],
        ["2", 2, "High voltage at some places", "The two waves add at some places and cancel at others. So the voltage can be two times the forward voltage. Many transmitters then lower their power."],
        ["3", 1, "Echoes in data", "A reflected pulse (purple) arrives later and falls into the time of other bits. The receiver gets the sum (black) and can read a bit wrong."],
      ], { rowh: 158, gap: 14 }), [
        plot({ h: 158, x: [0, 4], y: [0, 1], xaxis: "bottom", yaxisLine: false, xticks: [], yticks: [], grid: false, pad: { l: 10, r: 10, t: 50, b: 34 }, curves: [{ f: () => 1, x: [0.1, 2.92], n: 2, cls: "s3", fill: "f3" }, { f: () => 1, x: [2.96, 3.9], n: 2, cls: "s4", fill: "f4" }], labels: [[1.5, 0.5, "75% to the load", "c", "c3"], [3.43, 0.5, "25%", "c", "c4"]] }),
        mini(158, { x: [-1.5, 0], y: [0, 2.7], xaxis: "bottom", ylabel: "voltage along the line", pad: { l: 10, r: 60, t: 40, b: 6 }, curves: [{ f: env(0.92), cls: "s2", fill: "f2", n: 700 }], hlines: [[1, "sd pl-dash"], [2, "sd pl-dash"]], labels: [[0.03, 1, "1", "l"], [0.03, 2, "2", "l", "c2"]] }),
        (() => { const b = [1, 0, 0, 1, 1, 0, 0, 0], v = (t) => (t < 0 || t >= 8 ? 0 : b[Math.floor(t)]); return mini(158, { x: [0, 8], y: [-0.5, 1.7], pad: { l: 10, r: 40, t: 18, b: 6 }, xlabel: "$t$", curves: [{ f: (t) => 0.4 * v(t - 2.4), cls: "s4 pl-thin", fill: "f4", n: 1600 }, { f: v, cls: "s2 pl-thin pl-dash", n: 1600 }, { f: (t) => v(t) + 0.4 * v(t - 2.4), cls: "s0", n: 1600 }] }); })(),
      ]),

      table(P1, "Choose the matching", ["Method", "What it does", "Strengths", "Limits", "Typical use"], [
        ["Resistor $R = Z_0$", "It takes the whole wave", "Simple, all frequencies", "All power becomes heat", "Data cables"],
        ["Transformer", "The turns ratio $n$ changes the impedance by $n^2$", "A wide band, little loss", "The core limits the power", "300 Ω antenna, 75 Ω cable"],
        ["Coils, capacitors", "They change the load to $Z_0$ at one frequency", "Adjustable, little loss", "A narrow band", "Transmitters, power line carrier"],
        ["$\\lambda/4$ of another line", "Its two reflections cancel", "No extra parts", "One frequency", "Antennas, microstrip"],
      ], [200, 270, 210, 210, 230], "<b>Matching</b> makes the load look like $Z_0$, so that no wave comes back. Choose a resistor where the power is small, and a transformer or a network of coils and capacitors where the power must reach the load."),

      example(P1, "Example: a transformer between cable and antenna", "A shortwave radio with a <b>50 Ω</b> cable feeds a long wire antenna of <b class='c3'>450 Ω</b>. A transformer stands between them.", "its turns ratio $n$", [
        ["Without", "\\cS{\\Gamma} = \\dfrac{450 - 50}{450 + 50} = \\cS{0.8}, \\quad 0.8^2 = 0.64 = 64\\%"],
        ["Idea", T("The transformer makes the voltage $n$ times larger for the antenna, and the current $n$ times smaller.")],
        ["Equation", T("The cable sees $V/I$ divided by $n \\times n$:"), "\\cR{Z} = \\dfrac{450}{n^2}"],
        ["Matched", "\\dfrac{450}{n^2} = 50 \\;\\Rightarrow\\; n^2 = \\dfrac{450}{50} = 9, \\quad \\cR{n = 3}"],
        ["ans", T("1 : 3. Nothing comes back. Without the transformer, 64% of the power would.")],
      ], [
        W("chain", { w: FW, h: 108, blocks: [["Cable", "50 Ω", ""], ["1 : 3", "transformer", ""], ["Antenna", "450 Ω", ""]] }),
        TB(["", "Cable side", "Antenna side"], [["Voltage", "10 V", "30 V"], ["Current", "0.2 A", "0.067 A"], ["$V/I$", "50 Ω", "450 Ω"], ["Power", "2 W", "2 W"]], { widths: [104, 150, 180], center: [1, 2] }),
        T("A wave of 10 V: the transformer changes voltage and current, but not the power."),
      ], { gap: 12 }),

      solved(P1, "Example: find the fault in an underground cable", "An underground power cable is 3.2 km long and has a fault. Its sheath and conductor form a line of 40 Ω, and pulses travel with $1.6\\times10^8$ m/s. A test set sends a pulse of 10 V into the cable. After 22.5 µs, an echo of −6 V arrives. Where is the fault? Is the conductor broken, or does it touch the sheath? How large is the impedance at the fault? Ignore the loss.", [
        ["Distance", T("There and back, with $v$ = 160 m/µs:"), "\\cT{\\ell} = \\dfrac{\\cT{vt}}{2} = \\dfrac{160 \\times 22.5}{2} = \\cT{1800}\\ \\text{m}"],
        ["Coefficient", "\\cS{\\Gamma} = \\dfrac{\\cS{V_{\\text{ref}}}}{\\cH{V_{\\text{fwd}}}} = \\dfrac{-6}{10} = \\cS{-0.6}"],
        ["Impedance", "\\cR{Z_L} = Z_0\\dfrac{\\cH{V_{\\text{fwd}}} + \\cS{V_{\\text{ref}}}}{\\cH{V_{\\text{fwd}}} - \\cS{V_{\\text{ref}}}} = 40 \\times \\dfrac{10 - 6}{10 + 6} = \\cR{10}\\ \\Omega"],
        ["ans", T("The fault is 1.8 km away. $\\Gamma$ is negative, so the impedance is lower than 40 Ω: the conductor touches the sheath.")],
      ], plot({ h: 280, x: [0, 40], y: [-8, 13], xticks: [0, 10, 22.5, 40], yticks: [[-6, "−6"], 0, [10, "10"]], grid: false, xlabel: "µs", ylabel: "V, at the start of the cable", pad: { l: 52, r: 58, t: 34, b: 42 }, curves: [{ f: (t) => 10 * bell(0.9, 0.55)(t), x: [0, 3], cls: "s2", fill: "f2", n: 300 }, { f: (t) => -6 * bell(23.2, 0.6)(t), x: [21, 25.5], cls: "s4", fill: "f4", n: 300 }] }), { gap: 12, labelw: 136 }),

      QUICK(P1, "waves on a cable", [
        ["A cable has VF = 0.8. Find the wavelength at 60 MHz.", "\\cT{v} = 0.8 \\times 3 \\times 10^8 = 2.4 \\times 10^8\\ \\text{m/s}", "\\cT{\\lambda} = \\dfrac{\\cT{v}}{\\cT{f}} = \\dfrac{2.4 \\times 10^8}{60 \\times 10^6} = \\cT{4}\\ \\text{m}"],
        ["A cable of 50 Ω ends in a load of 150 Ω. Find the reflection coefficient.", "\\cS{\\Gamma} = \\dfrac{\\cR{Z_L} - Z_0}{\\cR{Z_L} + Z_0} = \\dfrac{150 - 50}{150 + 50} = \\dfrac{100}{200} = \\cS{0.5}"],
        ["40 W travel to this load. Find the reflected power and the power in the load.", "\\cS{P_{\\text{ref}}} = \\cS{\\Gamma}^2\\,\\cH{P_{\\text{fwd}}} = 0.5^2 \\times 40 = \\cS{10}\\ \\text{W}", "\\cR{P_L} = 40 - 10 = \\cR{30}\\ \\text{W}"],
        ["A pulse travels with $2 \\times 10^8$ m/s. Its echo comes back after 10 µs. How far away is the fault?", "\\cT{\\ell} = \\dfrac{\\cT{v\\,t}}{2} = \\dfrac{2 \\times 10^8 \\times 10 \\times 10^{-6}}{2}", "= \\dfrac{2000}{2} = \\cT{1000}\\ \\text{m}"],
      ]),

      concept(P1, "The loss of a cable", [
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

      example(P1, "Example: the radio at the bottom or at the top", "A radio gives $P_t$ = <b class='c2'>23 dBm</b> at 5.8 GHz. The mast is <b class='c1'>45 m</b> high. The cable has <b class='c2'>35 dB per 100 m</b>.", "$P_{\\text{ant}}$ at the antenna, for both", [
        ["Equation", "\\cH{L_c} = \\cH{\\alpha}\\,\\dfrac{\\cT{\\ell}}{100}, \\qquad \\cH{P_{\\text{ant}}} = \\cH{P_t} - \\cH{L_c}"],
        ["Bottom", "\\cH{L_c} = 35 \\times 45/100 = 15.75\\ \\text{dB}", "\\cH{P_{\\text{ant}}} = 23 - 15.75 = 7.25\\ \\text{dBm}", "10^{\\,7.25/10} = \\cR{5.3}\\ \\text{mW}"],
        ["Top", T("Only 1 m of cable is left:"), "\\cH{L_c} = 35 \\times 1/100 = 0.35\\ \\text{dB}", "\\cH{P_{\\text{ant}}} = 23 - 0.35 = 22.65\\ \\text{dBm}", "10^{\\,22.65/10} = \\cR{184}\\ \\text{mW}"],
        ["ans", T("5.3 mW or 184 mW: at several GHz, the radio stands beside its antenna.")],
      ], [plot({ h: 330, x: [0, 45], y: [0, 29], xaxis: "bottom", xticks: [1, 45], yticks: [[7.25, "7.25"], [23, "23"]], xlabel: "m", ylabel: "dBm", pad: { l: 70, r: 50, t: 34, b: 42 }, curves: [fall(23, 35, [0, 45])].map((c) => Object.assign(c, { cls: "s2", n: 2 })), dots: [[1, 22.65, "f3 s3"], [45, 7.25, "f3 s3"]], labels: [[3, 23.4, "at the top", "bl", "c3"], [43, 5.6, "at the bottom", "tr", "c3"]] })], { gap: 10 }),

      concept(P1, "A waveguide needs no inner conductor", DEF([
        ["1", 2, "A metal pipe with air inside", "There is no inner conductor that becomes warm, and no insulation. So the loss is very small, also at high power."],
        ["2", 1, "The pipe must fit the wave", "The electric field is 0 at the metal walls. So half a wave must fit across the width of the pipe."],
        ["3", 0, "Only one band for each size", "At a lower frequency, the wave is too long and cannot pass. A pipe of 23 mm works for about 8 to 12 GHz."],
        ["4", 3, "Typical use", "Radar, large dish antennas, high power. It is stiff and expensive, so the pipe is short."],
      ], { gap: 16 }), [W("guideWave", { w: FW, h: 158, m: 1, a: true, text: "half a wave" }), W("guideWave", { w: FW, h: 116, m: 0.62, cls: "sd pl-dash", text: "too low: not 0<br>at the wall" }), T("Top: half a wave fits across the pipe. Below: the frequency is too low, and no wave passes.")]),

      { kind: "concept", part: P1, title: "Choose the feeder of an antenna",
        blocks: [TB(["", "450 MHz", "900 MHz", "2.4 GHz", "5.8 GHz", "Strengths and limits"], [
          ["5 mm cable", "26", "37", "62", "98", "Cheap, easy to bend, for a few metres"],
          ["10 mm cable", "9", "13", "22", "35", "For a mast, up to about 1 GHz"],
          ["28 mm cable", "2.7", "3.9", "6.8", "–", "Low loss, but stiff and expensive, up to 5 GHz"],
          ["Waveguide", "–", "–", "–", "4.6", "The lowest loss, but only for one band (here about 5 to 7 GHz)"],
          ["Radio at the top", "0", "0", "0", "0", "Almost no loss, but repair means a climb"],
        ], { full: true, widths: [190, 118, 118, 118, 118, 458], center: [1, 2, 3, 4] }),
        T("The <b>feeder</b> is the line between a radio and its antenna. The numbers are typical losses in <span class='c2'><b>dB per 100 m</b></span>."),
        T("Choose the thinnest cable whose loss is small enough. At several GHz, choose a waveguide, or put the radio beside the antenna.")] },

      inClass(1, 1, 2, practice(P1, "Practice: three signals on conductors", "A 115 kV line of 40 km carries (a) the power at 50 Hz and (b) a carrier signal at 150 kHz, both with $3\\times10^8$ m/s. (c) On a circuit board, a copper strip of 25 mm connects a 2.4 GHz radio to its antenna, with $1.7\\times10^8$ m/s. For which of the three signals is the conductor a transmission line? Show it with numbers.", [
        ["Equation", "\\cT{\\lambda} = \\cT{v}/\\cT{f}, \\qquad \\text{limit: } 0.1\\,\\cT{\\lambda}"],
        ["(a) 50 Hz", "\\cT{\\lambda} = \\dfrac{3\\times10^8}{50} = 6000\\ \\text{km}, \\;\\; \\dfrac{40}{6000} = \\cR{0.007}"],
        ["(b) 150 kHz", "\\cT{\\lambda} = \\dfrac{3\\times10^8}{150\\times10^3} = 2\\ \\text{km}, \\quad \\dfrac{40}{2} = \\cR{20}"],
        ["(c) 2.4 GHz", "\\cT{\\lambda} = \\dfrac{1.7\\times10^8}{2.4\\times10^9} = 71\\ \\text{mm}, \\quad \\dfrac{25}{71} = \\cR{0.35}"],
        ["ans", T("(b) and (c): their lengths are more than 0.1 wavelengths.")],
      ], [W("site", { kind: "line", w: FW, h: 130, label: "40 km" }), W("lineCross", { kind: "strip", w: FW, h: 110 })], { gap: 10, labelw: 136 })),

      inClass(1, 2, 2, practice(P1, "Practice: a data cable with one resistor too many", "A data cable with $Z_0$ = 120 Ω connects meters over 250 m. By mistake, two resistors of 120 Ω stand in parallel at the far end. A pulse of 3 V starts with $2\\times10^8$ m/s. Which voltage does the last meter see? How large is the echo, and when is it back? At 500 kb/s, does it fall into the same bit or into the next one?", [
        ["Load", "\\cR{Z_L} = 120/2 = \\cR{60}\\ \\Omega \\;\\;\\text{(two equal parts)}"],
        ["Coefficient", "\\cS{\\Gamma} = \\dfrac{\\cR{Z_L} - Z_0}{\\cR{Z_L} + Z_0} = \\dfrac{60 - 120}{60 + 120} = \\cS{-\\tfrac{1}{3}}"],
        ["Voltages", "\\cS{V_{\\text{ref}}} = -\\tfrac{1}{3} \\times 3 = \\cS{-1}\\ \\text{V}, \\;\\; V = 3 - 1 = \\cR{2}\\ \\text{V}"],
        ["Echo", "\\cT{t} = 2\\cT{\\ell}/\\cT{v} = 500/(2\\times10^8) = \\cT{2.5}\\ \\text{µs}"],
        ["One bit", "1/(500\\times10^3) = \\cT{2}\\ \\text{µs}"],
        ["ans", T("2 V, and −1 V in the next bit")],
      ], [line(150, { src: "start", load: "2 × 120", z0: "120 Ω", lw: 108 }), (() => { const c = { h: 190, x: [0, 6], y: [-1.4, 3.9], grid: false, ylabel: "V, at the start", pad: { l: 52, r: 60, t: 34, b: 42 } }, p = { f: (t) => (t > 0.05 && t < 2 ? 3 : 0), x: [0, 2.05], cls: "s2", fill: "f2", n: 900 };
        return DRAW(plot(Object.assign({ xticks: [], yticks: [0, 3], xlabel: "$t$", curves: [p] }, c)), plot(Object.assign({ xticks: [0, 2, [2.5, ""], 4], yticks: [[-1, "−1"], 0, 3], xlabel: "µs", curves: [p, { f: (t) => (t > 2.5 && t < 4.5 ? -1 : 0), x: [2.45, 4.55], cls: "s4", fill: "f4", n: 900 }], labels: [[2.5, 0.05, "2.5: echo", "bl", "c4"]] }, c))); })()], { gap: 8, labelw: 136 })),

      /* ---------------- 2. Microwave links (calculation 4) ---------------- */
      divider(P2, { x: [-4, 4], y: [0, 46], xaxis: "bottom", curves: [{ f: lobe(42, 1.7), cls: "s2", fill: "f2", n: 900 }, { f: lobe(27, 4.2), cls: "s1 pl-dash", n: 900 }] }),

      { kind: "concept", part: P2, title: "The parts of a microwave link", colw: [FW, 652],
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

      concept(P2, "What microwaves make possible", DEF([
        ["1", 2, "A narrow beam from a small dish", "At 10 GHz, $\\lambda = 3\\times10^8/10^{10}$ m = 3 cm. A dish of 1 m is 33 wavelengths wide."],
        ["2", 1, "High bit rates", "A channel of 56 MHz with 7 bits per second in each hertz carries 7 × 56 = 392 Mb/s."],
        ["3", 1, "One frequency for many links", "Narrow beams in different directions do not disturb each other."],
        ["4", 0, "The limit: a clear path", "Hills, buildings and trees stop the wave, and heavy rain makes it weaker."],
      ], { rowh: 112, gap: 12 }), [
        W("beamView", { kind: "narrow", w: FW, h: 112, label: "1 m, 10 GHz" }),
        mini(112, { x: [0, 10], y: [0, 1.5], xaxis: "bottom", yaxisLine: false, xlabel: "$f$", pad: { l: 10, r: 40, t: 26, b: 8 }, curves: [2.2, 5, 7.8].map((c, i) => ({ f: () => 1, x: [c - 1.2, c + 1.2], n: 2, cls: i === 1 ? "s1" : "sd", fill: i === 1 ? "f1" : "fd" })), labels: [[5, 0.5, "56 MHz", "c", "c1"]] }),
        W("beamView", { kind: "reuse", w: FW, h: 112 }), W("beamView", { kind: "block", w: FW, h: 112 }),
      ], { top: [T("<b>Microwaves</b> are radio waves of about 1 to 30 GHz. <b>Millimetre waves</b> have more than 30 GHz.")] }),

      concept(P2, "The dish makes a narrow beam", DEF([
        ["1", 2, "The feed", "A small antenna at the focus of the dish sends the wave against the metal."],
        ["2", 0, "The dish", "It has the shape of a parabola. All paths from the feed over the dish to the dashed line are equally long."],
        ["3", 1, "The beam", "So all parts of the wave are in phase on this line. They move on together, in one direction."],
        ["4", 3, "Receiving", "The same way backwards: the dish collects the wave of the other station at its feed."],
      ], { gap: 14 }), W("dishRays", { w: FW, h: 400 })),

      concept(P2, "A larger dish has more gain", [
        DEF([
          ["×2", 2, "Two times the diameter: 6 dB more", "The area of a circle grows with $D^2$. So the dish collects $2^2 = 4$ times the power, and $10\\log_{10}4 = 6$ dB."],
          ["$f$", 1, "Two times the frequency: also 6 dB more", "The gain depends on the diameter measured in wavelengths. A wave of half the length has the same effect as a dish of twice the size."],
          ["θ", 0, "The beam becomes narrower", "The same power goes into a smaller angle. With twice the diameter, the beam is half as wide."],
          ["!", 4, "The tower must be stiff", "When wind turns a dish with a narrow beam, the beam passes beside the other station."],
        ], { gap: 14 }),
      ], [
        TB(["Diameter", "Gain", "Beamwidth"], [
          ["0.6 m", "29 dBi", "5.8°"], ["1.2 m", "35 dBi", "2.9°"], ["2.4 m", "41 dBi", "1.5°"],
        ], { widths: [124, 110, 200], center: [1, 2] }),
        plot({ h: 260, x: [-4, 4], y: [10, 46], xaxis: "bottom", xticks: [-2, 0, 2].map((v) => [v, String(v).replace("-", "−") + "°"]), yticks: [[29.3, "29"], [35.3, "35"], [41.3, "41"]], ylabel: "gain (dBi)", pad: { l: 58, r: 40, t: 34, b: 42 }, curves: [{ f: (a) => Math.max(10, 29.3 - 12 * Math.pow(a / 5.83, 2)), cls: "s1", n: 900 }, { f: (a) => Math.max(10, 35.3 - 12 * Math.pow(a / 2.92, 2)), cls: "s2", n: 900 }, { f: (a) => Math.max(10, 41.3 - 12 * Math.pow(a / 1.46, 2)), cls: "s3", n: 900 }] }),
        T("Usual values at 6 GHz. The <b>beamwidth</b> is the angle between the two directions with half of the power."),
      ]),

      concept(P2, "The earth bulge", [
        T("The curved earth stands above the straight line between the feet of two towers. This height is the <b>earth bulge</b> $h_b$. It is largest in the middle of the hop."),
        FL([
          ["Rule", T("Chapter 10: over the distance $x$, the earth falls by (all in km)"), "h = \\dfrac{x^2}{2 \\times 8493}"],
          ["30 km", T("From the middle, each tower is 15 km away:"), "\\cT{h_b} = \\dfrac{15^2}{2 \\times 8493} = 0.013\\ \\text{km} = \\cT{13}\\ \\text{m}"],
          ["50 km", T("Now each tower is 25 km away:"), "\\cT{h_b} = \\dfrac{25^2}{2 \\times 8493} = 0.037\\ \\text{km} = \\cT{37}\\ \\text{m}"],
        ], { labelw: 104, frag: false, gap: 16 }),
        T("The bulge grows with the square of the length. This is one reason why a hop is seldom longer than 50 km."),
      ], [
        plot({ h: 270, x: [-25, 25], y: [0, 47], xaxis: "bottom", yaxisLine: false, xticks: [], yticks: [], grid: false, pad: { l: 30, r: 30, t: 14, b: 10 },
          curves: [50, 30, 10].map((d) => ({ f: (x) => Math.max(0, (d / 2 - x) * (d / 2 + x) / 17), x: [-d / 2, d / 2], cls: "s1", fill: "fd", n: 300 })), labels: [[0, 37.4, "50 km: <b>37 m</b>", "b", "c1"], [0, 13.8, "30 km: <b>13 m</b>", "b", "c1"], [0, 2, "10 km: <b>1.5 m</b>", "b", "c1"]] }),
        T("The curves are the ground of three hops. 8493 km is the radius of the earth times $\\tfrac{4}{3}$, because the air bends the wave a little downward."),
      ]),

      concept(P2, "What the towers must clear", [
        T("The line between the dishes needs free space. In the middle of a hop of 30 km, three heights stand one above the other:"),
        DEF([
          ["$h_b$", 1, "The earth bulge", "13 m, from the last slide"],
          ["$h_o$", 0, "The obstacles", "Trees and buildings on this ground, here 10 m"],
          ["$0.6\\,r_1$", 2, "60% of the first Fresnel zone", "Most of the power travels in this zone. If 60% of its radius is free, the loss is almost 0."],
        ], { gap: 8 }),
        FL([
          ["Radius", "\\cH{r_1} = \\sqrt{\\dfrac{\\lambda\\,d_1 d_2}{d_1 + d_2}} = \\sqrt{\\dfrac{0.0375 \\times 15\\,000^2}{30\\,000}} = 16.8\\ \\text{m}"],
          ["60%", "0.6 \\times 16.8 = \\cH{10}\\ \\text{m}"],
          ["Height", "13 + 10 + 10 = \\cR{33}\\ \\text{m for both antennas}"],
        ], { labelw: 104, frag: false, gap: 8 }),
      ], [W("hopProfile", { w: FW, h: 350, d: 30, f: 8, ha: 33.5, hb: 33.5, tree: 10, ymax: 54, xticks: [[0, "0"], [15, "15"], [30, "30"]], pad: { l: 30, r: 60 }, rises: [[15, 0, 13.2, 1, "$h_b$"], [15, 13.5, 23.2, 1, "$h_o$"], [15, 23.5, 33.5, 2, ""]], labels: [[15.8, 28.5, "$0.6\\,r_1$", "l", "c2"], [15, 43, "Fresnel zone", "c", "c1"]] }),
        T("The radius $r_1$ is the formula of Chapter 10. At 8 GHz, $\\lambda = 0.0375$ m. The dashed line marks 60% of it: it just touches the trees.")]),

      { kind: "visual", part: P2, title: "The profile of a hop",
        blocks: [T("A hop of 30 km over trees of 10 m. The blue zone is the first Fresnel zone, and the dashed line marks 60% of its radius. The link is good when the dashed line stays above the trees. On the website, the buttons change the frequency, and the slider changes the height of both antennas."),
          W("hop", { h: 33.5, f: 8 })] },

      concept(P2, "Rain takes power from the wave", DEF([
        ["1", 1, "Why the frequency matters", "A raindrop is some millimetres wide. The closer $\\lambda$ is to this size, the more power is absorbed and scattered."],
        ["2", 0, "Heavy rain in the tropics", "In Bangkok, 100 mm per hour or more falls in about 0.01% of the year. This is $0.0001 \\times 8760$ h, or 53 min."],
        ["$\\gamma$", 2, "The loss of one kilometre", "At 100 mm per hour, $\\gamma$ is 1.8 dB/km at 7 GHz, 7.9 at 15 GHz, 14.2 at 23 GHz and 31 at 80 GHz."],
        ["3", 0, "The size of a storm", "The heaviest rain covers only some kilometres: $L_{\\text{rain}} = \\gamma$ × kilometres in the rain."],
      ], { gap: 6 }), [plot({ h: 380, x: [1, 40], y: [0, 26], xaxis: "bottom", xticks: [10, 20, 30, 40], yticks: [0, 5, 10, 15, 20, 25], xlabel: "GHz", ylabel: "$\\gamma$ (dB/km)", pad: { l: 52, r: 66, t: 34, b: 42 }, curves: [100, 50, 25].map((R) => ({ f: (f) => rain(f, R), cls: "s2", n: 300 })), labels: [[29, 21, "100 mm/h", "br", "c1"], [33.6, 8.3, "50 mm/h", "c", "c1"], [39.6, 5, "25 mm/h", "tr", "c1"]] }),
        T("The curves are the model of the International Telecommunication Union (ITU).")]),

      concept(P2, "The margin in clear air", [
        T("The link budget of Chapter 10 for a hop in clear air:"),
        KEY("\\cH{P_r} = \\cH{P_t} - \\cH{L_c} + \\cH{G_t} - \\cH{L_{fs}} + \\cH{G_r} - \\cH{L_c}"),
        DEF([
          ["$L_c$", 2, "Loss of the cable", "At each end, a short cable or waveguide joins the radio and the dish."],
          ["$L_{fs}$", 2, "Free-space path loss", "The wave spreads on its way. This is the largest loss."],
          ["$P_{\\min}$", 0, "Sensitivity", "The weakest signal that the receiver can still read"],
          ["$M$", 3, "Margin", "$M = P_r - P_{\\min}$: how many decibels the signal lies above this limit"],
        ], { gap: 12 }),
      ], (() => {
        const lv = [20, 19, 62.3, -75.2, -31.9, -32.9], at = (v) => (x) => { const i = Math.min(4, Math.floor(x)); return v[i] + (v[i + 1] - v[i]) * (x - i); };
        return [plot({ h: 370, x: [0, 5], y: [-112, 78], xaxis: "bottom", xticks: [[0, ""], [1, ""], [2, ""], [3, ""], [4, ""], [5, ""]], yticks: [], grid: false, ylabel: "dBm", pad: { l: 14, r: 84, t: 34, b: 14 }, curves: [{ f: at(lv), cls: "s2", n: 1001 }], hlines: [[-70, "s3 pl-dash"]], rises: [[4.6, -70, -32.6, 3, "$M$", "r"]],
          dots: [[0, 20, "f2 s2"], [5, -32.9, "f2 s2"]], labels: [[0.1, 14, "$P_t$", "tl", "c2"], [2.15, 66, "dish, $G_t$", "bl", "c2"], [2.72, 0, "path, $L_{fs}$", "l", "c2"], [3.5, -36, "$G_r$", "r", "c2"], [5.12, -31, "$P_r$", "l", "c2"], [0.1, -71, "$P_{\\min}$", "tl", "c3"]] }),
          T("The power on its way from the transmitter (left) to the receiver (right)")];
      })()),

      concept(P2, "The margin in rain", [
        T("A storm covers a part of the hop. It takes the same number of decibels from each kilometre:"),
        KEY("\\cT{L_{\\text{rain}}} = \\cH{\\gamma} \\times \\text{kilometres in the rain}"),
        FL([
          ["Example", T("At 23 GHz, heavy rain takes $\\gamma = 14.2$ dB per km. The storm covers 2 km:"), "\\cT{L_{\\text{rain}}} = 14.2 \\times 2 = \\cT{28.4}\\ \\text{dB}"],
          ["Compare", T("A hop with a margin of 35 dB in clear air still works:"), "\\cR{M} - \\cT{L_{\\text{rain}}} = 35 - 28.4 = \\cR{6.6}\\ \\text{dB are left}"],
          ["Limit", T("With 3 km of rain, the loss is $14.2 \\times 3 = 42.6$ dB. This is more than 35 dB, and the link stops.")],
        ], { labelw: 116, frag: false, gap: 16 }),
      ], (() => {
        const lv = [20, 19, 62.3, -75.2, -31.9, -32.9], at = (v) => (x) => { const i = Math.min(4, Math.floor(x)); return v[i] + (v[i + 1] - v[i]) * (x - i); }, wet = lv.map((v, i) => (i > 2 ? v - 31.6 : v));
        return [plot({ h: 370, x: [0, 5], y: [-112, 78], xaxis: "bottom", xticks: [[0, ""], [1, ""], [2, ""], [3, ""], [4, ""], [5, ""]], yticks: [], grid: false, ylabel: "dBm", pad: { l: 14, r: 84, t: 34, b: 14 }, curves: [{ f: at(wet), x: [2, 5], cls: "s1 pl-dash", n: 601 }, { f: at(lv), cls: "s2", n: 1001 }], hlines: [[-70, "s3 pl-dash"]], rises: [[4.6, -64.2, -32.6, 1, "", "r"]],
          dots: [[5, -32.9, "f2 s2"], [5, -64.5, "f1 s1"]], labels: [[0.1, 14, "$P_t$", "tl", "c2"], [5.12, -31, "clear", "l", "c2"], [5.12, -58, "in rain", "l", "c1"], [0.1, -71, "$P_{\\min}$", "tl", "c3"]] }),
          T("Orange: clear air. Blue: the same hop in the storm. The blue point is still above $P_{\\min}$. The margin is the reserve for such storms.")];
      })()),

      example(P2, "Example: a 15 GHz hop in heavy rain", "<b class='c1'>12 km</b> at <b class='c1'>15 GHz</b>, $P_t$ = <b class='c2'>20 dBm</b>, two dishes of <b class='c2'>43.3 dBi</b>, <b class='c2'>1 dB</b> of cable at each end, $P_{\\min}$ = <b class='c3'>−70 dBm</b>. A storm covers <b class='c1'>4 km</b> with <b class='c2'>7.9 dB/km</b>.", "the margin", [
        ["Path", rule("L_{fs} = 32.44 + 20\\log_{10}f_{\\text{MHz}} + 20\\log_{10}d_{\\text{km}}"), "32.44 + 20\\log_{10}15\\,000 + 20\\log_{10}12", "32.44 + 83.52 + 21.58 = \\cH{137.5}\\ \\text{dB}"],
        ["Received", "\\cH{P_r} = 20 - 1 + 43.3 - 137.5 + 43.3 - 1", "\\cH{P_r} = \\cH{-32.9}\\ \\text{dBm}"],
        ["Margin", "\\cR{M} = \\cH{P_r} - P_{\\min} = -32.9 - (-70) = \\cR{37.1}\\ \\text{dB}"],
        ["Rain", "4 \\times 7.9 = \\cT{31.6}\\ \\text{dB}, \\qquad 37.1 - 31.6 = \\cR{5.5}\\ \\text{dB}"],
        ["ans", T("37.1 dB in clear air. In the storm, 5.5 dB are left: it works.")],
      ], [scene("hop", 180, { label: "12 km" }), plot({ h: 200, x: [0, 40], y: [0, 2], xaxis: "bottom", xticks: [[0, "0"], [31.6, "31.6"], [37.1, ""]], yticks: [], yaxisLine: false, grid: false, xlabel: "dB", pad: { l: 14, r: 60, t: 34, b: 42 }, curves: [{ f: () => 0.9, x: [0, 31.6], n: 2, cls: "s1", fill: "f1" }, { f: () => 0.9, x: [31.6, 37.1], n: 2, cls: "s3", fill: "f3" }], labels: [[15.8, 0.45, "rain", "c", "c1"], [37.1, 1, "5.5 left", "br", "c3"]], spans: [[0, 37.1, 1.75, 3, "", "b"]] })], { gap: 10, labelw: 112, show: [[1, 4]] }),

      table(P2, "Ways to a larger margin", ["Measure", "What it gives", "What it costs"], [
        ["Two dishes of twice the diameter", "6 dB for each dish: 12 dB", "More wind force, half the beamwidth"],
        ["Half the length of the hop", "6 dB, and less rain on the way", "One more station"],
        ["23 GHz becomes 11 GHz", "4.7 instead of 14.2 dB/km in heavy rain", "6 dB less in clear air with the same dishes"],
        ["Two times the power", "3 dB", "More interference to other links"],
        ["4 instead of 256 symbols while it rains", "19 dB: 256-QAM needs an SNR of 32.5 dB, QPSK only 13.5 dB", "2 instead of 8 bits per symbol: a quarter of the bit rate"],
      ], [350, 400, 370], "From 23 to 11 GHz, each of the two dishes loses 6 dB of gain, but the path loss is also 6 dB smaller. Together, 6 dB less arrive in clear air. Choose a lower band or a shorter hop where heavy rain is frequent, because rain takes a loss on every kilometre. Choose fewer symbols when a low bit rate is acceptable for some minutes."),

      solved(P2, "Example: a hop that fails in every storm", "A 23 GHz hop of 8 km has dishes of 0.6 m and a margin of 30 dB in clear air. In a storm, 3 km of the path lose 14.2 dB per km, and the link fails. Plan A puts dishes of 1.2 m on both towers. Plan B keeps the dishes and uses 11 GHz radios. The margin in clear air is then 24 dB, and the rain takes 4.7 dB per km. Which plan works? Show both margins.", [
        ["Now", "3 \\times 14.2 = 42.6\\ \\text{dB}, \\qquad 30 - 42.6 = \\cH{-12.6}\\ \\text{dB}"],
        ["Plan A", T("Twice the diameter gives 6 dB more for each dish:"), "30 + 2 \\times 6 - 42.6 = \\cH{-0.6}\\ \\text{dB}"],
        ["Plan B", T("Less margin in clear air, but much less loss in the rain:"), "24 - 3 \\times 4.7 = 24 - 14.1 = \\cR{9.9}\\ \\text{dB}"],
        ["ans", T("Plan B works. Plan A still lacks 0.6 dB.")],
      ], scene("hop", 230, { label: "8 km, 23 GHz" }), { gap: 14 }),

      { kind: "concept", part: P2, title: "Choose the frequency of a hop",
        blocks: [TB(["Frequency", "Band", "Usual hop", "One channel", "Loss in rain", "Typical use"], [
          ["7, 8 GHz", "C, X", "20 to 50 km", "28 to 56 MHz", "1.8 to 2.5 dB/km", "Long routes, power companies"],
          ["13, 15 GHz", "Ku", "10 to 25 km", "28 to 56 MHz", "6.3 to 7.9 dB/km", "Between towns"],
          ["18, 23 GHz", "K", "3 to 15 km", "28 to 112 MHz", "10 to 14 dB/km", "Base stations"],
          ["38 GHz", "Ka", "1 to 4 km", "28 to 112 MHz", "23 dB/km", "Short hops in a city"],
          ["80 GHz", "E", "up to 2 km", "over 250 MHz", "31 dB/km", "Several Gb/s between buildings"],
        ], { full: true, widths: [145, 80, 172, 205, 235, 283], center: [1] }),
        T("The hops and channels are typical values. The loss is for rain of 100 mm per hour. A band letter is a short name for a range of frequencies, for example C for 4 to 8 GHz and Ku for 12 to 18 GHz."),
        T("Choose the highest frequency that survives the rain on this distance, because it has wide channels and small dishes. For a long hop, choose 7 or 8 GHz.")] },

      example(P2, "Example: a factory on both sides of a river", "Two halves of a factory, <b class='c1'>9 km</b> apart across a river, with a clear view, need <b class='c1'>300 Mb/s</b> in <b>two months</b>.", "the medium and the band", [
        ["Copper", T("Even the 28 mm cable loses 3.9 dB per 100 m. For 9000 m: $90 \\times 3.9$ = 351 dB")],
        ["Fibre", T("It must cross the river. Permits and work take longer than two months.")],
        ["Microwave", T("No cable in the river, and two towers are ready in some weeks.")],
        ["Channel", T("With 7 b/s in each hertz: 300/7 = 43 MHz")],
        ["Rain, 4 km", T("15 GHz: $4 \\times 7.9$ = 32 dB<br>23 GHz: $4 \\times 14.2$ = 57 dB<br>A usual margin is 40 dB: only 15 GHz fits.")],
        ["ans", T("A microwave link at 15 GHz")],
      ], scene("river", 230, { label: "9 km" }), { gap: 6, labelw: 136 }),

      inClass(2, 1, 2, practice(P2, "Practice: how much rain does the link survive?", "An 18 GHz hop of 7 km connects a dam with the control centre. In clear air, −38.6 dBm arrive, and the receiver needs −72 dBm. A storm takes 10.3 dB per kilometre. How many kilometres of rain does the link survive? The company wants to survive 4.5 km and plans dishes of 1.2 m instead of 0.6 m at both ends. Is this enough? What else can help?", [
        ["Margin", "\\cR{M} = \\cH{P_r} - P_{\\min} = -38.6 - (-72) = \\cR{33.4}\\ \\text{dB}"],
        ["Rain", "33.4/10.3 = \\cT{3.2}\\ \\text{km}"],
        ["New dishes", T("6 dB more for each dish:"), "33.4 + 12 = \\cR{45.4}\\ \\text{dB}, \\qquad 45.4/10.3 = \\cT{4.4}\\ \\text{km}"],
        ["Needed", "4.5 \\times 10.3 = 46.4\\ \\text{dB: } \\;\\text{1 dB is missing}"],
        ["ans", T("3.2 km now, 4.4 km with the new dishes: not enough. Twice the power would give 3 dB more.")],
      ], scene("power", 230), { gap: 10, labelw: 142 })),

      inClass(2, 2, 2, practice(P2, "Practice: choose the frequency", "A company needs two hops: (a) 2 Gb/s over 1 km between two offices and (b) 150 Mb/s over 42 km to a dam. It can buy radios for 7 GHz (channel 28 MHz), 23 GHz (56 MHz) and 80 GHz (500 MHz). All carry 7 bits per second in each hertz and have a margin of 40 dB. A storm covers up to 4 km with 1.8, 14.2 or 31 dB per km. Which radio suits each hop?", [
        ["(a) Channel", "2000/7 = \\cT{286}\\ \\text{MHz: only } \\cR{80\\ \\text{GHz}}"],
        ["(a) Rain", "1 \\times 31 = \\cH{31}\\ \\text{dB} < 40\\ \\text{dB}"],
        ["(b) Channel", "150/7 = \\cT{21}\\ \\text{MHz: all three}"],
        ["(b) Rain", "4 \\times 14.2 = \\cH{57}\\ \\text{dB} > 40\\ \\text{dB: not 23 GHz}", "4 \\times 1.8 = \\cH{7}\\ \\text{dB} < 40\\ \\text{dB: } \\cR{7\\ \\text{GHz}}"],
        ["ans", T("(a) 80 GHz and (b) 7 GHz")],
      ], [scene("hop", 130, { label: "1 km" }), scene("hop", 130, { label: "42 km" })], { gap: 12, labelw: 140 })),

      /* ---------------- 3. Satellites (calculation 5) ---------------- */
      divider(P3, sky(320, { ss: 1.2, s: 1.3 })),

      concept(P3, "What a communication satellite does", DEF([
        ["1", 0, "Earth station", "A dish on the ground that sends or receives"],
        ["2", 1, "Uplink", "The wave from the earth to the satellite"],
        ["3", 0, "Transponder", "It receives, changes the frequency, amplifies and sends. The satellite Thaicom 8 has 24 of them."],
        ["4", 2, "Downlink", "The wave from the satellite to the earth"],
      ], { gap: 14 }), sky(360, { up: "uplink", dn: "downlink", left: "earth station", right: "earth station", s: 1.2, ss: 1.2 }),
        { top: [T("A <b>communication satellite</b> is a relay in space. It passes a signal from one place to other places.")],
          bottom: [T("Television needs only one direction. For telephone and internet, each station sends and receives.")] }),

      concept(P3, "The transponder changes the frequency", [
        T("A mixer multiplies the uplink by a sine of the frequency $f_{\\text{LO}}$ (LO: local oscillator). A filter then keeps only the difference of the two frequencies:"),
        KEY("\\cT{f_{\\text{down}}} = \\cT{f_{\\text{up}}} - \\cT{f_{\\text{LO}}}, \\qquad \\cT{14.25} - \\cT{1.75} = \\cT{12.5}\\ \\text{GHz}"),
        DEF([
          ["1", 2, "Why two frequencies are necessary", "A satellite receives about −80 dBm and sends 50 dBm (100 W): 130 dB more. On one frequency, it would only receive its own signal."],
          ["2", 1, "Why the lower one goes down", "It loses less in space and in rain. Solar panels give a satellite little power, but an earth station can send more."],
        ], { gap: 14 }),
      ], [
        W("chain", { w: FW, h: 108, blocks: [["LNA", "14.25", ""], ["Mixer", "−1.75", ""], ["Amplifier", "12.5 GHz", ""]] }),
        plot({ h: 310, x: [11.6, 15.2], y: [-110, 104], xaxis: "bottom", xticks: [[12.5, "12.5"], [14.25, "14.25"]], yticks: [], grid: false, xlabel: "GHz", ylabel: "dBm", pad: { l: 24, r: 66, t: 34, b: 42 },
          curves: [block(-110, 50, 12.3, 12.7, 2), block(-110, -80, 14.05, 14.45, 1)], rises: [[13.4, -80, 50, 0, ""]], hlines: [[-80, "sd pl-dash"], [50, "sd pl-dash"]],
          labels: [[12.5, 52, "+50, sent", "b", "c2"], [14.25, -78, "−80", "b", "c1"], [13.5, -15, "130 dB", "l"]] }),
        T("LNA: low-noise amplifier"),
      ]),

      { kind: "concept", part: P3, title: "The frequency bands of satellites",
        blocks: [T("The first number is the uplink, the second one the downlink. Higher bands have more bandwidth and smaller antennas, but rain weakens them more."),
          TB(["Band", "Frequencies", "Strength", "Limit", "Typical use"], [
            ["L", "1.5 to 1.6 GHz", "no pointing, passes heavy rain", "very little bandwidth", "GPS, satellite telephones"],
            ["C", "6 / 4 GHz", "rain takes almost nothing", "a dish of about 2 m", "television for cable networks"],
            ["Ku", "14 / 12 GHz", "a small dish of about 0.6 m", "rain takes some decibels", "television at home, banks"],
            ["Ka", "30 / 20 GHz", "much bandwidth", "heavy rain can stop the link", "fast internet"],
          ], { full: true, widths: [76, 188, 306, 270, 280] }),
          T("Choose <b>L</b> when the user cannot point an antenna. Choose <b>C</b> when the link must also work in tropical rain. Choose <b>Ku</b> for a small and cheap dish, and <b>Ka</b> for a high data rate.")] },

      concept(P3, "The earth station", [
        DEF([
          ["1", 0, "Dish", "It reflects the weak wave to one point."],
          ["2", 1, "LNB: low-noise block", "An amplifier and a mixer at this point. The mixer moves the signal to a lower frequency."],
          ["3", 1, "Cable to the receiver", "A coaxial cable loses much less at 1.2 GHz than at 12.5 GHz."],
          ["4", 2, "To send: BUC, block upconverter", "A mixer and a power amplifier at the dish"],
        ], { gap: 12 }),
        T("Terminals for low satellites have a flat antenna. It turns its beam electronically and follows each satellite."),
      ], [
        W("dishStation", { w: FW, h: 340 }),
        T("A station with a dish of about 1 m that also sends is a <b>VSAT</b> (very small aperture terminal)."),
      ]),

      example(P3, "Example: from the studio to the television", "A studio sends at <b class='c1'>14.25 GHz</b>. $f_{\\text{LO}}$ is <b class='c1'>1.75 GHz</b> in the satellite and <b class='c1'>11.3 GHz</b> in the LNB. The cable is <b class='c1'>30 m</b> long.", "the new frequencies, and the saving", [
        ["Equation", "\\cT{f_{\\text{out}}} = \\cT{f_{\\text{in}}} - \\cT{f_{\\text{LO}}}"],
        ["Satellite", "\\cT{f_{\\text{down}}} = \\cT{14.25} - \\cT{1.75} = \\cT{12.5}\\ \\text{GHz}"],
        ["LNB", "\\cT{f_{\\text{cable}}} = \\cT{12.5} - \\cT{11.3} = \\cT{1.2}\\ \\text{GHz}"],
        ["Cable", T("Data sheet: 0.8 dB/m at 12.5 GHz and 0.22 dB/m at 1.2 GHz"), "\\cT{30} \\times \\cH{0.8} = \\cH{24}\\ \\text{dB}, \\qquad \\cT{30} \\times \\cH{0.22} = \\cH{6.6}\\ \\text{dB}"],
        ["ans", T("12.5 GHz, 1.2 GHz. The LNB saves 24 − 6.6 = 17.4 dB.")],
      ], [
        plot({ h: 250, x: [0, 16], y: [0, 2.2], xaxis: "bottom", xticks: [[1.6, "1.2"], [8.6, "12.5"], [14.4, "14.25"]], yticks: [], yaxisLine: false, grid: false, xlabel: "GHz", pad: { l: 24, r: 66, t: 14, b: 42 },
          stems: [{ x: [1.6, 8.6, 14.4], y: [1, 1, 1], cls: "1", arrow: true }], arrows: [[14.4, 1.35, 8.8, 1.35, 0], [8.4, 1.35, 1.8, 1.35, 0]], labels: [[11.6, 1.42, "satellite", "b"], [5.1, 1.42, "LNB", "b"]] }),
        T("A mixer changes only the frequency, not the message. (The axis is not to scale.)"),
      ], { gap: 12, show: [[0, 3]] }),

      concept(P3, "Why a satellite does not fall down", [
        T("Gravity pulls the satellite down all the time. But it also moves sideways, and the earth curves away under it. So it falls around the earth and never reaches the ground."),
        DEF([
          ["1", 2, "Too slow", "The satellite falls back to the ground."],
          ["2", 3, "The right speed", "The path is a circle, and the height stays the same. No motor is necessary, because there is almost no air."],
          ["3", 1, "Too fast", "The satellite moves away from the earth."],
        ], { gap: 9 }),
        T("The mass has no effect: a heavy and a light satellite need the same speed at the same height."),
      ], [
        orb(380, { kind: "throw", Re: 100 }),
        T("The three paths start at the same place, with three different speeds $v$."),
      ]),

      concept(P3, "A low satellite is faster", [
        T("Near the earth, gravity is stronger. So a low satellite must fly faster to stay on its circle, and its circle is also shorter. The path is one full round, and its time is the <b>period</b>."),
        TB(["Height", "Path", "Speed", "Period"], [
          ["550 km", "43 530 km", "7.59 km/s", "<b class='c2'>96 minutes</b>"],
          ["20 200 km (GPS)", "167 000 km", "3.87 km/s", "<b class='c4'>12 hours</b>"],
          ["35 786 km", "264 900 km", "3.07 km/s", "<b class='c1'>23 h 56 min</b>"],
        ], { widths: [202, 150, 130, 170] }),
        FL([
          ["Path", "2\\pi \\times (6378 + 550) = 2\\pi \\times 6928 = \\cT{43\\,530}\\ \\text{km}"],
          ["Period", T("Time is path divided by speed:"), "\\dfrac{43\\,530}{7.59} = 5735\\ \\text{s} = \\cT{96}\\ \\text{minutes}"],
        ], { labelw: 104, frag: false, gap: 12 }),
        SP(8),
      ], [
        plot({ h: 350, x: [0, 40], y: [0, 28], xaxis: "bottom", xticks: [0, 10, 20, 30, 40], yticks: [0, 6, 12, 18, 24], xlabel: "$h$", ylabel: "period (hours)", pad: { l: 44, r: 44, t: 34, b: 42 },
          curves: [{ f: (x) => App.ch12.period(x * 1000) / 3600, cls: "s1" }], dots: [[0.55, 1.594, "f2 s2"], [20.2, 11.98, "f4 s4"], [35.786, 23.93, "f1 s1"]],
          labels: [[6, 0.1, "96 min", "bl", "c2"], [21.4, 11.2, "GPS: 12 h", "l", "c4"], [34.4, 24.6, "23 h 56 min", "br", "c1"]] }),
        T("The height $h$ is in thousands of kilometres. 7.59 km/s is about 30 times as fast as an airliner."),
      ]),

      concept(P3, "A geostationary satellite stands still", DEF([
        ["1", 1, "It turns with the earth", "In the <b>geostationary earth orbit</b> (GEO), one round takes exactly as long as one turn of the earth. The satellite stays above the same point."],
        ["2", 0, "Only above the equator", "It must fly to the east, above the equator. On any other path, it would move north and south in the sky."],
        ["3", 3, "A fixed dish is enough", "The dish on a roof points to one place in the sky. It needs no motor."],
        ["4", 2, "One ring for all countries", "All GEO satellites share this ring. The ITU (International Telecommunication Union) coordinates the positions and frequencies."],
      ], { gap: 14 }), [
        orb(400, { kind: "turn" }),
        T("The earth from above the North Pole. The satellite and the point below it turn together."),
      ]),

      concept(P3, "LEO, MEO and GEO", DEF([
        ["LEO", 2, "Low earth orbit: up to 2000 km", "At 550 km, one round takes 96 minutes.<br>Starlink (about 500 km) and OneWeb (1200 km) for internet, satellites that photograph the earth"],
        ["MEO", 4, "Medium earth orbit: 2000 to 35 786 km", "At 20 200 km, one round takes 12 hours.<br>GPS for position and time, O3b (8000 km) for ships and islands"],
        ["GEO", 1, "Geostationary earth orbit: 35 786 km", "One round takes one turn of the earth.<br>Thaicom for television, weather satellites"],
      ], { gap: 14 }), orb(434, { kind: "scale" }),
        { bottom: [T("The drawing is to scale. A LEO satellite flies just above the ground, but a GEO satellite is 5.6 earth radii away.")] }),

      { kind: "visual", part: P3, title: "What each satellite sees",
        blocks: [T("Orange: the part of the earth that the satellite sees. The dark dot is a city. Two hours ago, all three satellites were above it. Only the GEO satellite still is. On the website, they move."),
          W("orbits", {})] },

      concept(P3, "A few high satellites or many low ones", DEF([
        ["42%", 1, "One GEO satellite sees 42% of the earth", "Three satellites cover everything except the regions near the poles. They always see the same area."],
        ["4%", 2, "One LEO satellite at 550 km sees 4%", "It also flies on. A user sees it for about one eighth of its round of 96 minutes: 12 minutes. Then it sets."],
        ["+", 0, "A constellation", "So a service with LEO satellites needs hundreds or thousands of them, a <b>constellation</b>. One of them is always above the user."],
        ["→", 0, "A handover", "Every few minutes, the antenna changes to the next satellite. This change is the <b>handover</b>."],
      ], { gap: 14 }), [
        orb(150, { kind: "cap", Re: 50, hk: 35786, big: true, cx: 60 }),
        orb(150, { kind: "cap", Re: 68, hk: 550, cx: 78, name: "550 km", at: [170, 75] }),
        T("Orange: the area that the satellite sees."),
        rule("\\text{share of the earth} = \\dfrac{h}{2(6378 + h)}"),
        T("GEO: $35\\,786/(2 \\times 42\\,164)$ = 0.42<br>LEO: $550/(2 \\times 6928)$ = 0.04"),
      ]),

      concept(P3, "The delay of one hop", [
        T("One <b>hop</b> goes up to the satellite, over the distance $d$, and down again to the other station. The wave moves with $c = 3 \\times 10^5$ km/s."),
        KEY("\\cT{\\tau} = \\dfrac{2\\cT{d}}{c}"),
        T("If the satellite is straight above, $d$ is its height. Near the horizon it is farther away, so the delay is longer (last column):"),
        TB(["Orbit", "$2d/c$", "Delay", "Horizon"], [
          ["GEO, 35 786 km", "$2 \\times 35\\,786/(3 \\times 10^5)$", "<b class='c1'>239 ms</b>", "278 ms"],
          ["MEO, 8000 km", "$2 \\times 8000/(3 \\times 10^5)$", "<b class='c1'>53 ms</b>", "86 ms"],
          ["LEO, 550 km", "$2 \\times 550/(3 \\times 10^5)$", "<b class='c1'>3.7 ms</b>", "18 ms"],
        ], { widths: [222, 232, 92, 106] }),
        T("The computers on the way add their own time. A question and its answer need two hops: with GEO, about half a second."),
      ], [
        sky(300, { left: "sender", right: "receiver", up: "$d$", dn: "$d$", s: 1.2, ss: 1.2 }),
        T("A GEO satellite is 65 times as far away as a satellite at 550 km. So its delay is 65 times as long."),
      ]),

      example(P3, "Example: a telephone call over a satellite", "Two telephones are each <b class='c1'>37 000 km</b> from a GEO satellite. A MEO satellite is <b class='c1'>10 000 km</b> away.", "the pause before the answer", [
        ["Variables", T("$d$ = 37 000 km or 10 000 km<br>$c = 3 \\times 10^5$ km/s")],
        ["Equation", T("One hop for each direction:"), "\\cT{\\text{pause}} = 2\\cT{\\tau} = \\dfrac{4\\cT{d}}{c}"],
        ["GEO", "\\dfrac{4 \\times \\cT{37\\,000}}{3 \\times 10^5} = \\cT{0.493}\\ \\text{s}"],
        ["MEO", "\\dfrac{4 \\times \\cT{10\\,000}}{3 \\times 10^5} = \\cT{0.133}\\ \\text{s}"],
        ["ans", T("0.49 s (GEO) and 0.13 s (MEO)")],
      ], [
        W("slotBar", { w: FW, h: 190, T: 1170, lw: 30, r: 10, rows: [
          { y: 6, h: 46, name: "A", axis: true, slots: [[0, 320, 1, "question", 0.3], [813, 320, 2, "answer", 0.3]], spans: [[320, 813, "0.49 s", 3]] },
          { y: 122, h: 46, name: "B", axis: true, slots: [[247, 320, 1, "question", 0.3], [567, 320, 2, "answer", 0.3]] },
        ], labels: [] }),
        T("The ITU (International Telecommunication Union) recommends less than 0.15 s in one direction, and at most 0.4 s. GEO needs 0.25 s."),
      ], { gap: 12, labelw: 118, show: [[0, 3]] }),

      { kind: "concept", part: P3, title: "Choose the orbit: GEO, MEO or LEO",
        blocks: [TB(["", "GEO, 35 786 km", "MEO, 8000 km", "LEO, 550 km"], [
          ["One hop", "239 to 278 ms", "53 to 86 ms", "4 to 18 ms"],
          ["Strengths", "a fixed, cheap dish; one satellite covers 42% of the earth", "less delay than GEO; about 10 satellites are enough", "short delay, small antenna, also near the poles"],
          ["Limits", "long delay, weak signal, no service near the poles", "the dish must move; a second one catches the next satellite", "hundreds of satellites, a handover every few minutes"],
          ["Uses", "television, weather, links to fixed places", "GPS (at 20 200 km), internet for ships", "fast internet, telephones, pictures of the ground"],
          ["Choose it when", "<b>one signal goes to many fixed users</b>", "<b>a wide area needs less delay, with few satellites</b>", "<b>the delay must be short or the antenna small</b>"],
        ], { full: true, widths: [130, 325, 330, 335] })] },

      concept(P3, "Position and time from satellites", [
        T("The MEO satellites of a <b>GNSS</b> (global navigation satellite system), such as GPS, send the exact time."),
        KEY("\\cT{d} = c \\times (\\cT{t_{\\text{received}} - t_{\\text{sent}}})"),
        DEF([
          ["4", 0, "Why four satellites are necessary", "Three distances give the position. The fourth one shows the error of the clock in the receiver."],
          ["1 µs", 1, "A small error of the clock", "$3 \\times 10^8 \\times 10^{-6}$ = 300 m of error in the distance"],
          ["50", 2, "Why a power grid of 50 Hz needs it", "It compares the phase of the voltage in distant substations, so their clocks must agree. An error of 1 µs is $360^\\circ \\times 50 \\times 10^{-6} = 0.018^\\circ$."],
        ], { gap: 12 }),
      ], [
        sky(340, { kind: "gnss" }),
        T("In a tunnel, or beside a strong transmitter on the same frequency, the signal is lost. An important clock must then run on its own for some hours."),
      ]),

      concept(P3, "When a country depends on satellites of others", DEF([
        ["2022", 2, "An attack stopped the KA-SAT modems", "In Germany, about 5800 wind turbines lost their remote control."],
        ["2025", 2, "A software fault stopped Starlink", "It lasted about 2.5 hours, in the whole world. The users could do nothing."],
        ["2026", 2, "Thaicom 4 was too old, Thaicom 9 too late", "The Thai regulator approved a Korean satellite, Koreasat 7, for the users."],
        ["+", 3, "What helps", "Own satellites, two operators, and a second path on the ground for important services"],
      ], { gap: 7 }), [
        sky(250, { kind: "foreign", left: "gateway", right: "user", up: "", dn: "" }),
        T("The operator controls the satellite and the <b>gateway</b>, the earth station that connects it with the internet. If both are abroad, a country can repair nothing. It can only allow or refuse the service."),
      ], { src: [
        SRC("https://news.viasat.com/blog/corporate/ka-sat-network-cyber-attack-overview", "Viasat, 2022", { lab: "2022" }),
        SRC("https://www.ispreview.co.uk/index.php/2025/07/starlink-says-global-broadband-outage-caused-by-internal-software-failure.html", "ISPreview", { lab: "2025" }),
        SRC("https://www.nationthailand.com/business/tech/40066758", "The Nation, 2026", { lab: "2026" }),
      ] }),

      example(P3, "Example: choose the orbit for two services", "(a) A broadcaster sends <b>200 programmes</b> to all houses of a country. (b) The crew of a <b>platform at sea</b> makes video calls and controls machines on land.", "the orbit, with two reasons", [
        ["", T("<b class='c1'>GEO.</b> One satellite reaches every house, and a cheap dish on the roof never moves. The long delay disturbs no viewer. With LEO, each house would need an antenna that follows the satellites.")],
        ["", T("<b class='c2'>LEO.</b> A hop takes only some milliseconds, so a machine reacts at once. The flat antenna also works on a platform that moves. With GEO, a command and its answer need half a second.")],
      ], [
        sky(168, { kind: "tv" }),
        place(126, "sea"),
        T("Each reason joins a strength of the orbit with a need of the service."),
      ], { labelw: 0, letters: true, gap: 26 }),

      concept(P3, "Rain and the satellite link", [
        T("Rain takes power from the wave of a satellite too. The figure shows the loss in Bangkok that the rain exceeds only 0.2% of the time."),
        DEF([
          ["0.2%", 0, "Some hours per year", "A year has 8760 hours: $0.002 \\times 8760$ = 17.5 hours."],
          ["−4 dB", 2, "The signal becomes weaker", "At 12 GHz (Ku band), the rain takes 4 dB."],
          ["+3 dB", 4, "The noise becomes stronger", "The sky is cold and sends little noise. Rain is warm and sends more: up to 3 dB."],
          ["7 dB", 3, "The margin that is necessary", "4 + 3 = 7 dB. A television dish of 0.6 m usually has only about 5 dB, so the picture stops in the heaviest rain."],
        ], { gap: 14 }),
      ], [
        plot({ h: 370, x: [0, 34], y: [0, 31], xaxis: "bottom", xticks: [[12.2, "12.2"], [20, "20"], [29.5, "29.5"]], yticks: [0, 10, 20, 30], xlabel: "GHz", ylabel: "rain loss (dB)", pad: { l: 48, r: 66, t: 34, b: 42 },
          curves: [{ f: (x) => (x < 20 ? 4 + 9 * (x - 12.2) / 7.8 : 13 + 14 * (x - 20) / 9.5), x: [12.2, 29.5], n: 300, cls: "sd pl-dash pl-thin" }], dots: [[12.2, 4, "f2 s2"], [20, 13, "f2 s2"], [29.5, 27, "f2 s2"]],
          labels: [[12.2, 3, "4 dB", "t", "c2"], [20.6, 12.4, "13 dB", "tl", "c2"], [28.6, 27.4, "27 dB", "r", "c2"]] }),
        T("At 20 and 30 GHz (Ka band), the loss is much larger. No usual dish has a margin of 27 dB."),
      ], { src: [SRC("https://www.itu.int/dms_pub/itu-r/md/12/iturka.band/c/R12-ITURKA.BAND-C-0017!!PDF-E.pdf", "Thaicom, ITU workshop 2012")] }),

      concept(P3, "What helps against the rain", DEF([
        ["1", 2, "A larger dish", "Twice the diameter gives four times the area: 6 dB more. The margin of 5 dB becomes 11 dB, and this is more than 7 dB."],
        ["2", 1, "A lower band", "At 4 GHz (C band), rain takes almost nothing. But the dish needs a diameter of about 2 m."],
        ["3", 0, "Fewer bits per symbol", "QPSK needs less SNR than 8-PSK. The link becomes slower while it rains, but it does not stop."],
        ["4", 4, "A second earth station", "Heavy rain is local. 30 km away, it is often dry, so the operator changes to the other station."],
      ], { gap: 16 }), [
        plot({ h: 330, x: [0, 2], y: [0, 13], xaxis: "bottom", xticks: [[0.5, "0.6 m"], [1.5, "1.2 m"]], yticks: [0, 5, 10], grid: false, ylabel: "margin (dB)", pad: { l: 48, r: 40, t: 34, b: 42 },
          curves: [block(0, 5, 0.2, 0.8, 2), block(0, 11, 1.2, 1.8, 3), flat(7, 0, 2, "s1 pl-dash")], labels: [[0.5, 5.2, "5 dB", "b", "c2"], [1.5, 11.2, "11 dB", "b", "c3"], [0.02, 7.2, "needed: 7 dB", "bl", "c1"]] }),
        T("A television dish of 0.6 m and one of 1.2 m at 12 GHz. Only the larger one keeps the picture in the rain."),
      ]),

      inClass(3, 1, 2, practice(P3, "Practice: choose the orbit for three systems", "Choose GEO, MEO or LEO for each system, and give two reasons. (a) The weather service wants a picture of the same side of the earth every ten minutes. (b) A rescue team in the mountains wants to speak with a small telephone in the hand. (c) A ship with 3000 guests needs fast internet. It has room for two dishes that turn, but it must not need a large constellation.", [
        ["", T("GEO: one satellite always sees the same side of the earth. A delay does not matter for a picture.")],
        ["", T("LEO: the satellite is near, so little power and a small antenna are enough. The delay is short.")],
        ["", T("MEO: about ten satellites are enough, with less delay than GEO. The second dish catches the next satellite before the first one sets.")],
      ], [
        place(96, "sky"),
        place(84, "hills"),
        place(104, "sea"),
      ], { labelw: 0, letters: true, gap: 14 })),

      inClass(3, 2, 2, practice(P3, "Practice: thirty dams on one satellite", "A control centre asks 30 small dams for their water level. It sends a question, waits for the answer, and then asks the next dam. Each message takes 20 ms to send. All values must be new every 10 s. Is a GEO satellite fast enough, 37 500 km from all stations? Is a LEO satellite, 1200 km away? Find a method that also works over GEO.", [
        ["One hop", "\\text{GEO: } 2 \\times 37\\,500/(3 \\times 10^5) = \\cT{250}\\ \\text{ms}", "\\text{LEO: } 2 \\times 1200/(3 \\times 10^5) = \\cT{8}\\ \\text{ms}"],
        ["One dam", T("Question and answer, 2 messages:"), "2 \\times (250 + 20) = \\cT{540}\\ \\text{ms}, \\;\\; 2 \\times (8 + 20) = \\cT{56}\\ \\text{ms}"],
        ["30 dams", "30 \\times \\cT{540} = \\cT{16.2}\\ \\text{s}, \\;\\; 30 \\times \\cT{56} = \\cT{1.7}\\ \\text{s}"],
        ["Method", T("Each dam sends in its own time slot:"), "30 \\times \\cT{20} + \\cT{250} = \\cT{850}\\ \\text{ms (GEO)}"],
        ["ans", T("LEO: yes. GEO: only with time slots, in 0.85 s")],
      ], [
        sky(230, { kind: "both", left: "centre", right: "dam" }),
      ], { labelw: 116, gap: 7 })),

      /* ---------------- 4. Optical fibre (calculations 5 and 6) ---------------- */
      divider(P4, light(280, { kind: "modes", m: "step", k: 2 })),

      (() => {
        const b = [1, 0, 1, 1, 0, 1], v = (t) => b[Math.max(0, Math.min(5, Math.floor(t)))], X = [0, 6.4];
        const soft = (t) => b.reduce((s, x, k) => s + x * (1 / (1 + exp(-(t - k) / 0.09)) - 1 / (1 + exp(-(t - k - 1) / 0.09))), 0);
        return concept(P4, "What a fibre-optic link does", DEF([
          ["1", 1, "Transmitter: a laser or an LED", "The bits switch the light on and off. An LED is a light-emitting diode."],
          ["2", 2, "Fibre", "A thin glass guides the light. On the way, the pulses become weaker and wider."],
          ["3", 3, "Receiver: a photodiode", "It turns the light into a current. A circuit decides for each bit: 0 or 1."],
        ], { rowh: 128, gap: 14 }), [
          mini(130, { x: X, xlabel: "$t$", y: [-0.15, 1.5], curves: [{ f: v, x: [0, 5.999], n: 1800, cls: "s1" }], labels: b.map((x, k) => [k + 0.5, 1.02, String(x), "b", "c1"]) }),
          mini(130, { x: X, xlabel: "$t$", y: [-1.2, 1.4], curves: [{ f: (t) => v(t) * sin(TAU * 9 * t), x: [0, 5.999], n: 3000, cls: "s2 pl-thin" }] }),
          mini(130, { x: X, xlabel: "$t$", y: [-0.15, 1.5], curves: [{ f: (t) => 0.5 * soft(t), n: 900, cls: "s3" }, { f: () => 0.25, n: 2, cls: "sd pl-dash pl-thin" }] }),
        ], { top: [T("A <b>fibre-optic link</b> sends the bits as pulses of light through a glass.")],
          bottom: [T("The light is infrared, with a wavelength of 850, 1310 or 1550 nm. The eye cannot see it, but the light of a laser can still harm the eye.")] });
      })(),

      concept(P4, "Why light in a glass", DEF([
        ["$f$", 1, "A very high carrier frequency", "At 1550 nm, $f = c/\\lambda$ = 193.5 THz. A bandwidth of only 1% is already 1.9 THz."],
        ["$\\alpha$", 2, "A very low loss", "Half of the power is lost after 15 m of coaxial cable (0.2 dB/m at 1 GHz), but after 15 km of fibre (0.2 dB/km)."],
        ["0 A", 0, "No electric current", "Glass does not conduct. The field of a high-voltage line and a lightning current do not disturb the light, and both ends stay insulated."],
      ], { rowh: 152, gap: 14 }), [
        mini(150, { x: [0, 210], y: [0, 1.4], xaxis: "bottom", xlabel: "THz", xticks: [], pad: { l: 14, r: 68, t: 14, b: 14 }, curves: [block(0, 1, 191, 195, 1), block(0, 1, 0, 2, 2)], labels: [[188, 0.6, "light", "r", "c1"], [6, 0.6, "radio", "l", "c2"]] }),
        plot({ h: 162, x: [0, 5.2], y: [0, 1.12], xaxis: "bottom", xticks: [[0, "1 m"], [1.176, "15 m"], [3, "1 km"], [4.176, "15 km"]], yticks: [[0.5, "½"], [1, "1"]], xlabel: "", pad: { l: 34, r: 20, t: 14, b: 40 }, curves: [{ f: (x) => Math.pow(10, -0.02 * Math.pow(10, x)), cls: "s0", n: 500 }, { f: (x) => Math.pow(10, -0.02 * Math.pow(10, x - 3)), cls: "s2", n: 500 }], labels: [[1.6, 0.85, "coaxial", "l"], [4.5, 0.85, "fibre", "l", "c2"]] }),
        place(140, "grid"),
      ]),

      concept(P4, "The parts of a fibre", [
        DEF([
          ["1", 1, "Core", "The light travels here. Its refractive index $n_1$ is about 1.47."],
          ["2", 0, "Cladding", "Glass with a slightly smaller index $n_2$. It keeps the light in the core. Its diameter is 125 µm."],
          ["3", 2, "Coating", "Plastic, 250 µm in diameter. It protects the glass."],
        ], { gap: 12 }),
        T("The <b>refractive index</b> $n$ says how many times slower the light is than in a vacuum:"),
        KEY("\\dfrac{c}{n} = \\dfrac{3 \\times 10^8}{1.47} = 2.04 \\times 10^8\\ \\text{m/s}, \\quad \\text{or } \\cT{4.9}\\ \\text{µs for each km}"),
      ], [
        light(250, { kind: "cross" }),
        T("Both fibres are drawn to scale. A hair is about 70 µm thick: thicker than each core."),
      ]),

      concept(P4, "Total internal reflection", DEF([
        ["1", 0, "Small angle: the light leaves the glass", "Light is faster in air, so it bends away from the normal (the dashed line)."],
        ["2", 4, "The critical angle $\\theta_c$", "The light goes along the boundary. For glass and air, this happens at 41.8°."],
        ["3", 3, "Larger angle: all the light comes back", "This is <b>total internal reflection</b>. It loses nothing, also after a million reflections."],
      ], { rowh: 128, gap: 10 }), [30, 41.81, 60].map((th) => light(128, { kind: "bounce", n1: 1.5, n2: 1, th, lab: (th === 41.81 ? "41.8" : th) + "°", L: 78, y: 54 })),
        { top: [T("A ray of light in glass meets the surface. The angle is measured from the normal, the line at a right angle to the surface.")],
          bottom: [T("A fibre uses case 3. Its core and its cladding are both glass with almost the same index. So only light that travels nearly along the fibre meets the cladding at an angle that is large enough.")] }),

      { kind: "visual", part: P4, title: "A ray in a fibre",
        blocks: [T("Between glass and air, the critical angle was 41.8°. Here, core and cladding have almost the same index, so it is 81.8°: only light that is nearly parallel to the fibre stays inside. The green cone shows the angles that the fibre accepts, up to 12.1°. This ray enters at 10° and stays. On the website, change the angle: outside the cone, light leaves the core at each reflection (red)."),
          W("fibreRay", { th: 10 })] },

      concept(P4, "Three kinds of fibre", DEF([
        ["1", 2, "Multimode, step-index", "Each path of the light is a <b>mode</b>. The long paths arrive later than the short ones."],
        ["2", 1, "Multimode, graded-index", "The index falls towards the edge: light is faster there. All paths arrive almost together."],
        ["3", 3, "Single-mode", "The core is only 9 µm wide: one single path. The pulses stay short over many kilometres."],
      ], { rowh: 128, gap: 14 }), ["step", "graded", "single"].map((m) => light(128, { kind: "modes", m })),
        { bottom: [T("Left in the figures: the refractive index from edge to edge. Choose graded-index multimode inside buildings, up to about 2 km: its light sources and connectors are cheap. Choose single-mode for longer or very fast links.")] }),

      example(P4, "Example: the delay of a protection channel", "Two relays compare the currents at the ends of a line of <b class='c1'>180 km</b>. The fibre has $n$ = 1.47. A relay allows a delay of <b class='c1'>10 ms</b>.", "the delay, also over a GEO satellite", [
        ["Variables", T("$\\ell = 180\\,000$ m, $c = 3 \\times 10^8$ m/s, $n = 1.47$")],
        ["Equation", T("Time is length divided by the speed $c/n$:"), "\\cT{\\tau} = \\dfrac{\\cT{\\ell}}{c/n} = \\dfrac{\\cT{\\ell}\\,n}{c}"],
        ["Fibre", "\\cT{\\tau} = \\dfrac{\\cT{180\\,000} \\times 1.47}{3 \\times 10^8} = \\cT{0.88}\\ \\text{ms}"],
        ["GEO", "\\cT{\\tau} = \\dfrac{2\\cT{d}}{c} = \\dfrac{2 \\times 37\\,500}{3 \\times 10^5} = \\cT{0.25}\\ \\text{s} = \\cT{250}\\ \\text{ms}"],
        ["ans", T("0.88 ms in the fibre. A GEO satellite is 25 times too slow.")],
      ], [
        place(190, "grid", "180 km"),
        T("In 10 ms, half a period of the 50 Hz current passes. The relay must open the line within a few periods."),
      ], { gap: 10 }),

      { kind: "visual", part: P4, title: "Pulses spread in a fibre",
        blocks: [T("Each pulse becomes wider on its way: this is <b>dispersion</b>. When the bits overlap, the receiver makes errors. This is a step-index fibre. On the website, change the fibre, the length and the bit rate."),
          W("dispersion", { mode: "step", L: 2, R: 4 }),
          T("The spread $\\Delta t$ should be at most half as long as one bit. A longer fibre spreads the pulses more, and a faster link has shorter bits. So dispersion limits the bit rate on a long fibre. The next two slides show the two causes.")] },

      concept(P4, "First cause: paths of different length", [
        T("In a step-index fibre, the light takes many paths. This is <b>modal dispersion</b>. In a fibre of 1 km, the light along the axis moves 1000 m."),
        DEF([
          ["1", 2, "The longest path", "The steepest light moves in a zigzag. The ratio of the indices, 1.480/1.460 = 1.014, says how much longer it is: 14 m. At $2\\times10^8$ m/s, this takes 70 ns."],
          ["2", 0, "The result", "A very short pulse becomes 70 ns long. At 10 Mb/s, one bit has 100 ns. The spread is more than half of a bit, so the fibre is too slow."],
          ["+", 3, "What helps", "Graded-index: the light is faster near the edge, so all paths arrive almost together. Single-mode: there is only one path."],
        ], { gap: 10 }),
      ], [
        mini(150, { x: [0, 4], y: [-1.5, 2.2], xaxis: "none", yaxisLine: false, pad: { l: 6, r: 6, t: 6, b: 6 }, curves: [{ f: () => 1, n: 2, cls: "s1 pl-thin", fill: "f1", base: -1 }, { f: () => -1, n: 2, cls: "s1 pl-thin" }, { f: () => 0, n: 2, cls: "s1" }, { f: (x) => { const u = (x + 0.5) % 2; return u < 1 ? 2 * u - 1 : 3 - 2 * u; }, n: 1601, cls: "s2" }], labels: [[0.05, 1.1, "short: 1000 m", "bl", "c1"], [3.95, 1.1, "long: 1014 m", "br", "c2"]] }),
        T("The zigzag is drawn much too steep."),
        plot({ h: 200, x: [0, 130], y: [0, 1.5], xaxis: "bottom", xticks: [[0, "0"], [70, "70"], [100, "100"]], yticks: [], yaxisLine: false, grid: false, xlabel: "ns", ylabel: "", pad: { l: 14, r: 50, t: 12, b: 42 }, curves: [block(0, 0.55, 0, 70, 2)], vlines: [[100, "s0 pl-dash"]], spans: [[0, 100, 1.1, 1, "one bit"]], labels: [[35, 0.28, "light arrives", "c", "c2"]] }),
        T("After 1 km: the light of one short pulse, beside the time of one bit at 10 Mb/s."),
      ]),

      (() => {
        const Dc = (l) => 0.0225 * (l - Math.pow(1312, 4) / Math.pow(l, 3));
        return concept(P4, "Second cause: each wavelength has its speed", [
          T("A single-mode fibre has only one path. But each source sends a small range of wavelengths, and each wavelength has its own speed in glass. This is <b>chromatic dispersion</b>."),
          DEF([
            ["1550", 2, "At 1550 nm: a small spread", "Two waves with 1 nm between them arrive 17 ps apart after each kilometre."],
            ["1310", 3, "At 1310 nm: almost no spread", "Here, neighbouring wavelengths have the same speed."],
            ["LED", 0, "An LED is a wide source", "Its light has a range of about 50 nm. It is only good for short and slow links."],
            ["laser", 1, "A good laser has only 0.1 nm", "So its pulses stay short over many kilometres. This is why every long link uses a laser."],
          ], { gap: 12 }),
        ], [
          plot({ h: 258, x: [1260, 1610], y: [-6, 25], xaxis: "zero", xticks: [[1310, "1310"], [1550, "1550"]], yticks: [[0, "0"], [17, "17"]], xlabel: "nm", ylabel: "ps for 1 nm and 1 km", pad: { l: 40, r: 54, t: 34, b: 42 }, curves: [{ f: Dc, cls: "s1" }], dots: [[1550, 17, "f2 s2"], [1312, 0, "f3 s3"]] }),
          mini(190, { x: [1450, 1650], y: [0, 1.3], xaxis: "bottom", xlabel: "$\\lambda$", pad: { l: 14, r: 40, t: 14, b: 12 }, curves: [{ f: (l) => 0.5 * exp(-Math.pow((l - 1550) / 30, 2)), cls: "s2", fill: "f2" }, { f: (l) => 1.15 * exp(-Math.pow((l - 1550) / 1.2, 2)), n: 1600, cls: "s1" }], labels: [[1556, 1, "laser", "l", "c1"], [1590, 0.36, "LED", "l", "c2"]] }),
        ]);
      })(),

      { kind: "visual", part: P4, title: "Loss against wavelength",
        blocks: [T("The <b>attenuation</b> $\\alpha$ is the loss of the fibre in dB/km. Links use the three blue wavelengths. The loss has its minimum near 1550 nm. On the website, move the green line."),
          W("lossSpectrum", { lam: 1550, h: 330 }),
          T("Scattering falls with $1/\\lambda^4$. Above 1600 nm, the glass itself absorbs the light. This is a single-mode fibre. At 850 nm, a multimode fibre loses a little more: about 2.5 dB/km.")] },

      { kind: "concept", part: P4, title: "Choose the wavelength",
        blocks: [TB(["", "850 nm", "1310 nm", "1550 nm"], [
          ["Loss", "about 2.5 dB/km", "about 0.35 dB/km", "about 0.20 dB/km"],
          ["Fibre", "multimode", "single-mode", "single-mode"],
          ["Dispersion", "paths of different length", "almost none", "17 ps for 1 nm and 1 km"],
          ["Strengths", "cheap lasers and connectors", "the pulses stay short, simple lasers", "the lowest loss, and optical amplifiers exist"],
          ["Limits", "short links only", "no simple optical amplifier", "a fast link needs a laser with a small width"],
          ["Typical use", "inside a building or a substation", "between the substations of a city", "long lines, cables in the sea"],
          ["Choose it when", "<b>the link has less than about 2 km</b>", "<b>it has up to about 40 km</b>", "<b>it is longer, or carries many lasers</b>"],
        ], { full: true, widths: [160, 300, 320, 340] })] },

      { kind: "concept", part: P4, title: "Choose the light source and the detector",
        blocks: [TB(["", "Strengths", "Limits", "Choose it when"], [
          ["LED", "cheap, simple, lives long", "little power, wide spectrum (about 50 nm), up to about 100 Mb/s", "the link is short and slow, with multimode fibre"],
          ["Laser diode", "1 mW and more, narrow spectrum, many Gb/s", "costs more, sensitive to temperature", "the link is long or fast"],
          ["PIN photodiode", "simple, works with a low voltage", "needs more light", "enough light arrives"],
          ["APD (avalanche photodiode)", "multiplies the current: 5 to 10 dB more sensitive", "needs a high voltage, adds noise", "every decibel counts, on the longest links"],
        ], { full: true, widths: [210, 310, 320, 280] }),
          T("LED and laser are the sources, PIN photodiode and APD the detectors. A photodiode gives about 0.9 A for each watt of light at 1550 nm: 10 µW become a current of 9 µA.")] },

      concept(P4, "The power budget", [
        T("The light starts with $P_t$. All losses are subtracted:"),
        KEY("\\cH{P_r} = \\cH{P_t} - \\cH{\\alpha}\\cT{\\ell} - \\cH{L_c} - \\cH{L_s}, \\qquad \\cR{M} = \\cH{P_r} - \\cH{P_{\\min}}"),
        DEF([
          ["$\\alpha\\ell$", 2, "Loss of the fibre", "The loss per kilometre times the length $\\ell$"],
          ["$L_c$", 2, "Loss of all connectors", "A connector can be opened: about 0.5 dB each."],
          ["$L_s$", 2, "Loss of all splices", "Two fibres melted together: about 0.1 dB each"],
          ["$M$", 3, "Margin above the sensitivity $P_{\\min}$", "Plan 3 to 6 dB: the laser becomes old, and each repair adds two splices."],
        ], { gap: 9 }),
      ], [
        plot({ h: 440, x: [0, 5], y: [-34, 7], xaxis: "bottom", xticks: [[0.5, "$P_t$"], [1.5, "$\\alpha\\ell$"], [2.5, "$L_c$"], [3.5, "$L_s$"], [4.5, "$P_r$"]], yticks: [], grid: false, ylabel: "dBm", pad: { l: 20, r: 20, t: 34, b: 42 },
          curves: [block(-34, 0, 0.1, 0.9, 1), block(-13, 0, 1.1, 1.9, 2), block(-16, -13, 2.1, 2.9, 2), block(-18, -16, 3.1, 3.9, 2), block(-34, -18, 4.1, 4.9, 1), flat(-27, 0, 5, "s3 pl-dash")],
          rises: [[4.5, -27, -18, 3, ""]], labels: [[0.1, -27.4, "$P_{\\min}$", "tl", "c3"], [4.4, -22.5, "$M$", "r", "c3"]] }),
      ]),

      example(P4, "Example: a link of 50 km", "$P_t$ = <b class='c2'>0 dBm</b>, 1550 nm, <b class='c2'>0.22 dB/km</b>, <b class='c1'>50 km</b>, 2 connectors of 0.5 dB, 9 splices of 0.1 dB, $P_{\\min}$ = <b class='c2'>−28 dBm</b>. A margin of 3 dB is required.", "$P_r$ and $M$", [
        ["Variables", "\\cH{\\alpha}\\cT{\\ell} = \\cH{0.22} \\times \\cT{50} = \\cH{11.0}\\ \\text{dB}", "\\cH{L_c} = 2 \\times 0.5 = \\cH{1.0}, \\quad \\cH{L_s} = 9 \\times 0.1 = \\cH{0.9}"],
        ["Equation", "\\cH{P_r} = \\cH{P_t} - \\cH{\\alpha}\\cT{\\ell} - \\cH{L_c} - \\cH{L_s}, \\;\\; \\cR{M} = \\cH{P_r} - \\cH{P_{\\min}}"],
        ["Substitute", "\\cH{P_r} = \\cH{0} - \\cH{11.0} - \\cH{1.0} - \\cH{0.9}"],
        ["Calculate", "\\cH{P_r} = \\cH{-12.9}\\ \\text{dBm}", "\\cR{M} = -12.9 - (-28) = \\cR{15.1}\\ \\text{dB}"],
        ["ans", T("The link works: 15.1 dB is much more than 3 dB.")],
      ], [
        plot({ h: 250, x: [0, 50], y: [-31, 5], xaxis: "bottom", xticks: [0, 25, 50], yticks: [[-28, "−28"], [-12.9, "−12.9"], [0, "0"]], grid: false, xlabel: "km", ylabel: "dBm", pad: { l: 66, r: 58, t: 34, b: 42 },
          curves: [{ f: (x) => (x <= 0 ? 0 : -0.5 - 0.22 * x - 0.1 * Math.floor(Math.min(x, 49.9) / 5) - (x >= 50 ? 0.5 : 0)), cls: "s2", n: 1001 }, flat(-28, 0, 50, "s3 pl-dash")], rises: [[50, -28, -12.9, 3, "", ""]], labels: [[48, -20.5, "15.1 dB", "r", "c3"]] }),
        T("The cable comes in pieces of 5 km. So 50 km have 10 pieces and 9 splices."),
      ], { labelw: 118, gap: 9, show: [[0, 4]] }),

      QUICK(P4, "rain, delay and light", [
        ["A hop has a margin of 35 dB in clear air. Rain falls on 4 km of it and takes 6 dB per km. Find the margin in the rain.", "\\cT{L_{\\text{rain}}} = \\cH{\\gamma} \\times 4 = 6 \\times 4 = 24\\ \\text{dB}", "\\cR{M} - \\cT{L_{\\text{rain}}} = 35 - 24 = \\cR{11}\\ \\text{dB}"],
        ["A satellite is 36 000 km away. Find the delay of one hop, up and down.", "\\cT{\\tau} = \\dfrac{2\\cT{d}}{c} = \\dfrac{2 \\times 36 \\times 10^6}{3 \\times 10^8} = \\cT{0.24}\\ \\text{s}"],
        ["A fibre of 100 km has $n = 1.5$. Find the delay.", "\\cT{\\tau} = \\dfrac{\\cT{\\ell}\\,n}{c} = \\dfrac{100\\,000 \\times 1.5}{3 \\times 10^8} = 0.0005\\ \\text{s}", "= \\cT{0.5}\\ \\text{ms}"],
        ["A fibre link has 40 km with 0.25 dB per km. $P_t = 0$ dBm, the connectors lose 1 dB and the splices 0.5 dB. Find $P_r$.", "\\cH{\\alpha}\\cT{\\ell} = 0.25 \\times 40 = 10\\ \\text{dB}", "\\cH{P_r} = 0 - 10 - 1 - 0.5 = \\cH{-11.5}\\ \\text{dBm}"],
      ]),

      concept(P4, "Many lasers and optical amplifiers", [
        DEF([
          ["1", 1, "WDM: wavelength-division multiplexing", "Each laser has its own wavelength and its own data. 40 lasers with 100 Gb/s: 4 Tb/s."],
          ["2", 3, "EDFA: erbium-doped fibre amplifier", "A special fibre amplifies all lasers near 1550 nm together, by about 20 dB. The light is not changed into a current."],
          ["3", 2, "Its limits", "Each amplifier adds noise, and the dispersion grows with the length."],
        ], { gap: 12 }),
        T("Cables in the sea have an amplifier every 60 to 100 km. A copper tube around the fibres brings the current for them."),
      ], [
        plot({ h: 270, x: [0, 320], y: [-24, 8], xaxis: "bottom", xticks: [[0, "0"], [80, "80"], [160, "160"], [240, "240"], [320, "320"]], yticks: [[-20, "−20"], [0, "0"]], xlabel: "km", ylabel: "dBm for each laser", pad: { l: 58, r: 58, t: 34, b: 42 },
          curves: [{ f: (x) => -(x % 80) * 0.25, x: [0, 319.9], n: 1600, cls: "s2" }], rises: [[80, -20, 0, 3, ""], [160, -20, 0, 3, ""], [240, -20, 0, 3, ""]] }),
        T("Fibre and splices lose 0.25 dB/km. After 80 km, 20 dB are lost, and an EDFA gives them back."),
      ]),

      concept(P4, "Fibres in the earth wire of a power line", [
        T("The <b>optical ground wire</b> (OPGW) is the highest wire of the line. It protects the line from lightning and has a tube with fibres inside."),
        DEF([
          ["+", 3, "Strengths", "No trench is necessary, and no digger can cut it. Current and lightning do not disturb the light."],
          ["−", 2, "Limits", "A repair needs a team on the towers. If a tower falls, power and data are lost together."],
          ["1", 0, "Uses", "Protection relays, remote control, cameras. A company can also rent free fibres to others."],
        ], { gap: 10 }),
      ], [
        light(300, { kind: "opgw" }),
        T("Left: the orange wire is the OPGW. Right: its section. The wires around the tube carry the lightning current."),
      ]),

      /* ---------------- 5. Choosing the medium ---------------- */
      divider(P5, reach(340, false)),

      concept(P5, "Five questions before the choice", DEF([
        ["1", 1, "Distance and ground", "Is there a line of sight, a way for a cable, or only an ocean between the places?"],
        ["2", 2, "Data rate", "A fibre carries the most. On radio, all users share one band."],
        ["3", 0, "Movement", "Only radio and satellites reach users who move."],
        ["4", 1, "Delay", "Each hop over a GEO satellite needs 0.25 s."],
        ["5", 0, "Cost and time", "A dish is ready in days. A cable needs months, but it then works for decades."],
      ], { gap: 10 }), [
        reach(430, true),
        T("Typical values for one link"),
      ]),

      { kind: "concept", part: P5, title: "Strengths and limits of the media",
        blocks: [TB(["", "Strengths", "Limits", "Uses"], [
          ["Copper cable", "cheap, simple connectors, also carries the power for a device", "high loss: fast data only over about 100 m", "inside buildings, from a radio to its antenna"],
          ["Radio wave", "covers a wide area, reaches users who move, needs no cable", "shared and narrow bands, interference, fading behind houses and hills", "mobile phones, FM radio, Wi-Fi, meters"],
          ["Microwave link", "up to 10 Gb/s, ready in weeks, no trench and no land in between", "needs a line of sight, about 50 km for each hop, heavy rain weakens it", "base stations, links between buildings"],
          ["Satellite", "reaches oceans and remote places, one signal for a whole country", "long delay (GEO), rain, shared capacity, often an operator abroad", "television, ships, villages, GPS"],
          ["Optical fibre", "the highest data rate, 0.2 dB/km, no interference from high voltage", "needs a route and months of work, a digger can cut it, no moving users", "internet, cables in the sea, OPGW"],
        ], { full: true, widths: [150, 345, 355, 270] })] },

      concept(P5, "When to choose which medium", DEF([
        ["1", 0, "Copper cable", "Choose it inside a building, up to about 100 m, or when the device also needs power."],
        ["2", 4, "Radio wave", "Choose it when the users move, or when many small stations lie around one centre."],
        ["3", 3, "Microwave link", "Choose it when two fixed places see each other, and a cable is too slow to build."],
        ["4", 1, "Satellite", "Choose it far away from cables and masts, or when one signal goes to a whole country."],
        ["5", 2, "Optical fibre", "Choose it when the data rate is high or will grow, when the link is long, or beside high voltage."],
      ], { rowh: 98, gap: 10 }), [W("site", { kind: "office", w: FW, h: 98 }), place(98, "radio"), place(98, "hop"), place(98, "sea"), place(98, "undersea")]),

      example(P5, "Example: a wind farm in the sea", "A wind farm is built <b class='c1'>40 km</b> from the coast. Its turbines send <b class='c1'>2 Gb/s</b> of measurements and pictures. A power cable to the coast is laid at the same time.", "the medium, with two reasons", [
        ["Radio", T("Too slow: all users share the band.")],
        ["Satellite", T("2 Gb/s are too much for one user.")],
        ["Microwave", T("40 km over the sea need high masts, and the water reflects the beam.")],
        ["Fibre", T("It lies inside the power cable: no work of its own. 2 Gb/s are easy.")],
        ["ans", T("Optical fibre: a very high data rate, and the way for it exists already")],
      ], [
        place(190, "wind", "40 km"),
        T("A complete answer names the medium, two reasons that fit this case, and the limit that remains. Here, an anchor can break the cable, and the repair takes weeks."),
      ], { gap: 6 }),

      inClass(4, 1, 2, practice(P5, "Practice: less light than calculated", "A new link of 24 km connects a dam with its control centre. The laser sends −3 dBm. The fibre loses 0.35 dB/km, and the link has 4 connectors of 0.5 dB and 6 splices of 0.1 dB. A technician measures only −19.5 dBm at the end. The receiver needs −23 dBm, and the company requires a margin of 6 dB. How much extra loss does the link have? Which part of the light passes through this bad place? Must it be repaired?", [
        ["Planned", "\\cH{P_r} = \\cH{P_t} - \\cH{\\alpha}\\cT{\\ell} - \\cH{L_c} - \\cH{L_s}", "\\cH{-3} - \\cH{8.4} - \\cH{2.0} - \\cH{0.6} = \\cH{-14.0}\\ \\text{dBm}"],
        ["Extra", "\\cH{-14.0} - (\\cH{-19.5}) = \\cH{5.5}\\ \\text{dB}, \\quad 10^{-\\cH{5.5}/10} = 0.28"],
        ["Margin", "\\cR{M} = \\cH{-19.5} - (\\cH{-23}) = \\cR{3.5}\\ \\text{dB}"],
        ["ans", T("Only 28% passes, perhaps a dirty connector. Yes: 3.5 dB is less than 6 dB.")],
      ], [
        W("chain", { w: FW, h: 108, blocks: [["Laser", "−3 dBm", ""], ["Fibre", "24 km", ""], ["Meter", "−19.5", ""]] }),
        light(150, { kind: "modes", m: "single" }),
      ], { labelw: 92, gap: 10 })),

      inClass(4, 2, 2, practice(P5, "Practice: four links of an electricity company", "Choose the medium for each link, and give two reasons. (a) A new 500 kV line of 240 km gets relays that compare the currents at both ends. (b) 70 switches on poles, in a district with a radius of 20 km, send some bytes per hour. (c) After a storm, an island has no masts and no cables. The repair team needs internet today. (d) The control centre moves for three months into a building 9 km away, in sight. It needs 1 Gb/s.", [
        ["", T("Fibre in the earth wire: a delay of about 1 ms, and the field of the line does not disturb it.")],
        ["", T("Radio: one mast reaches all the switches, and each new one needs only a small antenna.")],
        ["", T("Satellite (LEO): it needs nothing on the island, and a flat antenna works after minutes.")],
        ["", T("Microwave link: 1 Gb/s over a clear path, and the dishes can be used again later.")],
      ], [
        answer(1, 70, "grid", "", { opgw: true }), answer(2, 70, "points", "", { waves: true }), answer(3, 74, "island"), answer(4, 70, "roofs"),
      ], { labelw: 0, letters: true, gap: 8 })),

      /* ---------------- 6. Chapter review and homework ---------------- */
      divider(P6, sky(320, { ss: 1.2, s: 1.3, kind: "both" })),

      { kind: "summary", part: P6, title: "Summary",
        cols: [[
          DEF([
            ["1", 1, "Transmission lines", "A wire longer than $\\lambda/10$ is a line with the impedance $Z_0$. Its loss in dB rises with the length and the frequency."],
            ["2", 4, "Reflection", "A load with $Z_L \\ne Z_0$ sends the part $\\Gamma^2$ of the power back. An echo shows the place of a fault."],
            ["3", 2, "Microwave links", "They need a clear path. The margin must be larger than the loss in rain. A long hop needs a low frequency."],
          ], { gap: 14 }),
        ], [
          DEF([
            ["4", 1, "Satellites", "A high orbit sees more of the earth, but the delay is longer: GEO about 250 ms, LEO some milliseconds."],
            ["5", 2, "Optical fibre", "Light stays in the core by total internal reflection. Loss limits the length, dispersion limits the bit rate."],
            ["6", 3, "Choosing", "Look at distance, data rate, movement, delay, cost and time. Give an important link a second path of another kind."],
          ], { gap: 14 }),
        ]] },

      { kind: "formulas", part: P6, title: "Key formulas",
        cols: [[
          KEY("\\cT{v} = \\text{VF} \\times c, \\qquad \\cT{\\lambda} = \\dfrac{\\cT{v}}{\\cT{f}}, \\qquad \\text{limit: } \\dfrac{\\cT{\\lambda}}{10}"),
          KEY("\\cS{\\Gamma} = \\dfrac{\\cS{V_{\\text{ref}}}}{\\cH{V_{\\text{fwd}}}} = \\dfrac{\\cR{Z_L} - Z_0}{\\cR{Z_L} + Z_0}"),
          KEY("\\cS{P_{\\text{ref}}} = \\cS{\\Gamma}^2\\,\\cH{P_{\\text{fwd}}}, \\quad \\cR{P_L} = \\cH{P_{\\text{fwd}}} - \\cS{P_{\\text{ref}}}"),
          KEY("\\text{place of a fault: } \\cT{\\ell} = \\dfrac{\\cT{v\\,t}}{2}"),
          KEY("\\text{cable: } \\cH{L_c} = \\cH{\\alpha}\\,\\dfrac{\\cT{\\ell}}{100}"),
        ], [
          KEY("\\cR{M} = \\cH{P_r} - P_{\\min}, \\qquad \\text{in rain: } \\cR{M} - \\cT{L_{\\text{rain}}}"),
          KEY("\\cT{L_{\\text{rain}}} = \\cH{\\gamma} \\times \\text{kilometres in the rain}"),
          KEY("\\text{satellite: } \\cT{\\tau} = \\dfrac{2\\cT{d}}{c}, \\qquad \\text{fibre: } \\cT{\\tau} = \\dfrac{\\cT{\\ell}\\,n}{c}"),
          KEY("\\text{fibre: } \\cH{P_r} = \\cH{P_t} - \\cH{\\alpha}\\cT{\\ell} - \\cH{L_c} - \\cH{L_s}"),
          KEY("\\text{twice the diameter of a dish: } +6\\ \\text{dB}"),
          KEY("\\text{matching with a transformer: } \\cR{Z} = \\dfrac{\\cR{Z_L}}{n^2}"),
        ]] },

      { kind: "terms", part: P6, title: "Key terms (1): lines and microwave links",
        blocks: [TB(["Term", "Meaning"], [
          ["transmission line", "a wire or pipe longer than about one tenth of the wavelength, so that the voltage depends on the place"],
          ["characteristic impedance $Z_0$", "the ratio of voltage and current in one wave on a line"],
          ["reflection coefficient $\\Gamma$", "the voltage of the reflected wave divided by that of the forward wave"],
          ["matching", "making a load look like $Z_0$, so that nothing is reflected"],
          ["feeder", "the cable or waveguide between a radio and its antenna"],
          ["hop", "one path through the air between two stations"],
          ["repeater station", "it receives a signal, makes it strong and sends it again"],
          ["earth bulge", "the height of the curved earth between the feet of two towers"],
          ["margin $M$", "the received power minus the sensitivity, in dB"],
        ], { full: true, widths: [360, null] })] },

      { kind: "terms", part: P6, title: "Key terms (2): satellites and fibres",
        blocks: [TB(["Term", "Meaning"], [
          ["uplink and downlink", "the wave to the satellite, and the wave from the satellite"],
          ["transponder", "the part of a satellite that receives, shifts, amplifies and sends"],
          ["GEO, MEO, LEO", "geostationary, medium and low earth orbit"],
          ["constellation, handover", "a group of satellites, and the change from one to the next"],
          ["gateway", "the earth station that connects a satellite with the internet"],
          ["core and cladding", "the glass that carries the light, and the glass around it"],
          ["dispersion", "pulses spread, because paths or wavelengths have different times"],
          ["splice", "two fibres that are melted together"],
          ["WDM and EDFA", "many lasers in one fibre, and the amplifier for all of them"],
          ["OPGW", "optical ground wire: the earth wire of a line, with fibres inside"],
        ], { full: true, widths: [360, null] })] },

      { kind: "review", part: P6, title: "Review questions",
        blocks: [L([
          "A cable of 1 m connects two devices. At 1 MHz it is a simple wire, at 1 GHz it is not. Why?",
          "An ohmmeter shows an open circuit at a 50 Ω cable. What does the 50 Ω mean?",
          "Why can a link at 23 GHz fail in a storm that a link at 7 GHz does not notice?",
          "A village gets its internet from a GEO satellite. Films run well, but video calls are bad. Why?",
          "A bare glass rod in air also guides light. Why does a fibre still need a cladding?",
          "Why is a satellite a good second path for a control centre that uses a fibre?",
        ], { ordered: true })],
        answer: [L([
          "With $2\\times10^8$ m/s, $\\lambda$ is 200 m at 1 MHz, but only 0.2 m at 1 GHz.",
          "It is the ratio of voltage and current in a wave on the cable.",
          "In heavy rain, each kilometre takes about 14 dB at 23 GHz, but only 2 dB at 7 GHz.",
          "A question and its answer need 0.5 s. A film goes only in one direction.",
          "Dust, water or a holder on the glass would let the light out.",
          "It has other faults: no digger and no broken tower stops both paths together.",
        ], { ordered: true })] },

      homework(1, 1, [
          "A technician sends a pulse of 5 V into an unused cable. Its far end is open, and VF is 0.85. After 0.8 µs an echo of +2.5 V is back. How long is the cable? The open end reflects everything. How many decibels does the wave lose there and back, and how many per 100 m? What would the echo look like if the far end were short-circuited?",
          "A power line carrier transmitter gives 10 W into a 75 Ω cable. The power line looks like 300 Ω. Find $\\Gamma$ and the power that enters the line. How many decibels are lost? A matching transformer changes the impedance by $n^2$. Which turns ratio $n$ must it have?",
        ], [
          "$v = 0.85 \\times 3\\times10^8 = 2.55\\times10^8$ m/s, and $\\ell = vt/2 = 2.55\\times10^8 \\times 0.8\\times10^{-6}/2$ = 102 m. Half of the voltage is a quarter of the power: $10\\log_{10}4$ = 6 dB there and back. One way 3 dB for 102 m: 2.95 dB per 100 m. Short circuit: −2.5 V at the same time.",
          "$\\Gamma = (300 - 75)/(300 + 75)$ = 0.6. $\\Gamma^2$ = 36% comes back, so 6.4 W enters: $10\\log_{10}(10/6.4)$ = 1.9 dB are lost. $n = \\surd(300/75)$ = 2.",
        ]),

      homework(2, 3, [
          "A 900 MHz base station gives 20 W into 50 m of cable with 13 dB per 100 m. Find the power at the antenna in dBm and in watts. A new cable has 3.9 dB per 100 m. How many times more power arrives? Where would you put the radio at 5.8 GHz, and why?",
          "A 15 GHz hop receives −34 dBm in clear air and needs −71 dBm. A storm covers up to 5 km and takes 7.9 dB per km. Does the link work in the storm? At least 5 dB must be left. The company can buy dishes with twice the diameter for both ends, or radios that change from 256 to 4 symbols while it rains (19 dB). Which offer is enough, and what does each one cost?",
        ], [
          "20 W = 43.0 dBm. The loss is $13 \\times 50/100$ = 6.5 dB: 36.5 dBm = 4.5 W. New: 1.95 dB, 41.1 dBm = 12.8 W, and 12.8/4.48 = 2.9 times more. At 5.8 GHz beside the antenna, because the loss of a long cable is too large.",
          "$M = -34 + 71$ = 37 dB. Rain: $5 \\times 7.9$ = 39.5 dB, so 2.5 dB are missing. Dishes: $37 + 12 - 39.5$ = 9.5 dB, enough, but more wind force and a narrower beam. Symbols: $37 + 19 - 39.5$ = 16.5 dB, enough, but only a quarter of the bit rate while it rains.",
        ]),

      homework(3, 5, [
          "A fibre cable of 120 km connects an island with the coast. The laser at 1550 nm sends +4 dBm. The fibre loses 0.20 dB/km, with 11 splices of 0.1 dB and 2 connectors of 0.5 dB, and the receiver needs −29 dBm. Find the margin. Each repair adds 2 splices. After how many repairs is the margin still at least 3 dB? A machine on the island must react within 20 ms. Compare the delay in the fibre ($n$ = 1.47) with a GEO satellite 37 500 km away.",
          "A school in a valley, 25 km from the nearest fibre, needs 100 Mb/s for lessons and video calls. Three offers: a fibre in 14 months for 5 million baht, two microwave hops over a hill in 6 weeks for 1.6 million baht, or a LEO terminal in one week for 40 000 baht and 5000 baht per month. Compare the costs for five years. Which offer do you choose, and why? When would another offer be better?",
        ], [
          "$P_r = 4 - 24 - 1.1 - 1 = -22.1$ dBm, $M$ = 6.9 dB. $(6.9 - 3)/0.2$ = 19.5, so 19 repairs. Fibre: $120\\,000 \\times 1.47/(3\\times10^8)$ = 0.59 ms. GEO: $2 \\times 37\\,500/(3\\times10^5)$ = 250 ms, too slow for the machine.",
          "LEO: $40\\,000 + 60 \\times 5000$ = 340 000 baht. It is the cheapest, ready in a week, with a short delay. When the whole valley needs internet, a microwave link or a fibre is better.",
        ]),

      /* ---------------- 7. Examples to review at home: only what the lecture part teaches ---------------- */
      divider(P7, orb(320, { kind: "turn" })),

      home(P1, false, solved(P1, "Example: the cable of a control radio", "The radio of a substation gives 5 W at 450 MHz. The cable to its antenna is 60 m long, and at least 3 W must arrive. A shop sells cables of 5, 10 and 28 mm with 26, 9 and 2.7 dB per 100 m. The thin ones are cheaper. Which one do you buy, and how many watts arrive?", [
        ["Allowed", "10\\log_{10}\\dfrac{\\cH{P_t}}{\\cH{P_{\\text{ant}}}} = 10\\log_{10}\\dfrac{5}{3} = \\cH{2.22}\\ \\text{dB}"],
        ["Largest", "\\cH{L_c} = \\cH{\\alpha}\\,\\dfrac{\\cT{\\ell}}{100} \\;\\Rightarrow\\; \\cH{\\alpha} = 2.22 \\times \\dfrac{100}{60} = \\cR{3.7}\\ \\text{dB}"],
        ["28 mm", "\\cH{L_c} = 2.7 \\times 60/100 = 1.62\\ \\text{dB}", "\\cH{P_{\\text{ant}}} = 5 \\times 10^{-1.62/10} = 5 \\times 0.69 = \\cR{3.4}\\ \\text{W}"],
        ["ans", T("The 28 mm cable is the only one below 3.7 dB per 100 m.")],
      ], scene("feeder", 270), { gap: 14 })),

      home(P3, false, solved(P3, "Example: choose the band", "Choose the L, C, Ku or Ka band for each system, and give two reasons. (a) A network feeds 300 cable-television companies in a country with heavy rain, and must never stop. (b) A company follows its trucks. The antenna on the roof cannot turn. (c) A family wants television in its caravan, with a dish that fits into a box. (d) An airline offers fast internet to its passengers.", [
        ["", T("C: rain takes almost nothing, and each company has room for a dish of 2 m.")],
        ["", T("L: the antenna needs no pointing, and a position is a very short message.")],
        ["", T("Ku: a dish of 0.6 m is enough, and a short pause in heavy rain is acceptable.")],
        ["", T("Ka: much bandwidth for many passengers, and an aircraft flies above the rain.")],
      ], sky(280, { kind: "tv", ss: 1.1 }), { labelw: 0, letters: true, gap: 13 })),

      home(P4, true, solved(P4, "Example: a broken earth wire", "A storm breaks the earth wire of a power line, and with it the fibres inside. At substation A, a technician sends a short pulse of light into a fibre with the index 1.468. The echo from the break comes back after 318 µs. The towers stand 350 m apart, and tower 1 is 350 m from A. Between which towers is the break? The error of the time is 0.1 µs. How large is the error of the distance?", [
        ["Equation", T("The light goes there and back:"), "2\\cT{\\ell} = \\dfrac{c}{n}\\,\\cT{t} \\;\\Rightarrow\\; \\cT{\\ell} = \\dfrac{c\\,\\cT{t}}{2n}"],
        ["Distance", "\\cT{\\ell} = \\dfrac{3 \\times 10^8 \\times \\cT{318 \\times 10^{-6}}}{2 \\times 1.468} = \\cT{32\\,490}\\ \\text{m}"],
        ["Tower", "\\cT{32\\,490}/\\cT{350} = 92.8: \\;\\text{after tower 92}"],
        ["Error", "\\dfrac{3 \\times 10^8 \\times \\cT{0.1 \\times 10^{-6}}}{2 \\times 1.468} = \\cT{10}\\ \\text{m}"],
        ["ans", T("Between the towers 92 and 93. The error is 10 m.")],
      ], [
        place(150, "grid"),
        mini(130, { x: [0, 10], y: [0, 1.4], xaxis: "bottom", pad: { l: 10, r: 40, t: 14, b: 10 }, curves: [[1, 1], [8, 0.35]].map(([c, a]) => ({ f: (t) => a * exp(-Math.pow((t - c) / 0.18, 2)), x: [c - 0.8, c + 0.8], n: 200, cls: "s2", fill: "f2" })), labels: [[1.5, 0.75, "sent", "l"], [8, 0.42, "echo", "b"]] }),
      ], { labelw: 108, gap: 6 })),

      home(P4, false, solved(P4, "Example: a cable that is cut again and again", "A buried fibre cable of 40 km passes through a city. On the first day, −24.3 dBm arrive, and the receiver needs −28 dBm. The laser will lose 1 dB until it is replaced after 15 years. At least 1 dB of margin must always stay. Diggers cut the cable about once every two years. Each repair adds a short piece of new cable with two splices of 0.1 dB. How many repairs are possible? Is this enough for 15 years?", [
        ["First day", "\\cR{M} = \\cH{P_r} - \\cH{P_{\\min}} = -24.3 - (-28) = \\cR{3.7}\\ \\text{dB}"],
        ["Free", "\\cR{3.7} - \\cH{1} - \\cR{1} = \\cR{1.7}\\ \\text{dB for repairs}"],
        ["Repairs", "\\dfrac{\\cR{1.7}}{2 \\times \\cH{0.1}} = 8.5 \\;\\Rightarrow\\; 8\\ \\text{repairs}"],
        ["Needed", "\\cT{15}/\\cT{2} = 7.5 \\;\\Rightarrow\\; 8\\ \\text{repairs}"],
        ["ans", T("8 repairs: just enough. One more cut, and the margin is too small.")],
      ], [
        place(120, "town", "40 km"),
        plot({ h: 172, x: [0, 4], y: [-29, -23], xaxis: "bottom", xticks: [], yticks: [[-28, "−28"], [-24.3, "−24.3"]], grid: false, ylabel: "dBm", pad: { l: 76, r: 30, t: 34, b: 14 }, curves: [flat(-24.3, 0, 4, "s2"), flat(-28, 0, 4, "s3 pl-dash")], labels: [[3.9, -24.5, "first day", "tr", "c2"], [3.9, -27.9, "needed", "br", "c3"]] }),
      ], { labelw: 112, gap: 8 })),

      home(P5, false, solved(P5, "Example: compare the costs", "A new substation is 9 km from the control centre. A fibre follows the road, which is 1.4 times as long, and costs 450 000 baht per km and 20 000 baht per year. A microwave link costs 3.2 million baht with its towers and 60 000 baht per year. Which is cheaper over 15 years? At which direct distance do both cost the same? Give one reason to choose the fibre anyway.", [
        ["Fibre", "0.45 \\times 1.4 \\times 9 + 15 \\times 0.02 = \\cH{5.97}\\ \\text{million}"],
        ["Microwave", "3.2 + 15 \\times 0.06 = \\cH{4.1}\\ \\text{million}"],
        ["Equal", "0.45 \\times 1.4\\,\\cT{d} + 0.3 = 4.1", "\\cT{d} = \\dfrac{3.8}{0.63} = \\cT{6.0}\\ \\text{km}"],
        ["ans", T("The microwave link. The fibre is cheaper below 6 km, and rain has no effect on it.")],
      ], (() => { const c = { h: 270, x: [0, 12], y: [0, 7], xaxis: "bottom", xticks: [0, 3, 6, 9, 12], yticks: [0, 2, 4, 6], xlabel: "km", ylabel: "million baht", pad: { l: 40, r: 60, t: 34, b: 42 } };
        return DRAW(plot(c), plot(Object.assign({ curves: [{ f: (d) => 0.3 + 0.63 * d, x: [0, 10.4], n: 2, cls: "s1" }, { f: () => 4.1, n: 2, cls: "s2" }], dots: [[6.03, 4.1, "f3 s3"]], labels: [[8.2, 6.2, "fibre", "r", "c1"], [0.3, 4.2, "microwave", "bl", "c2"]] }, c))); })(), { gap: 13, labelw: 136 })),

      home(P5, true, solved(P5, "Example: a second path for a dam", "A buried fibre connects a dam with its control centre. Diggers cut it three times a year, and each repair takes 12 hours. The company wants a second path. Offer A is another fibre in the same trench. Offer B is a microwave link over the valley, which fails for 5 hours per year in heavy rain. For how long per year is the fibre broken? For how long do both paths fail together with offer B, if the faults are independent? Which offer is better, and why?", [
        ["Fibre", "3 \\times \\cT{12} = \\cT{36}\\ \\text{h per year}, \\quad \\dfrac{\\cT{36}}{\\cT{8760}} = 0.0041"],
        ["Offer B", T("In 0.41% of the 5 h, the fibre is broken too:"), "\\cT{5}\\ \\text{h} \\times 0.0041 = \\cT{0.021}\\ \\text{h} = \\cT{74}\\ \\text{s per year}"],
        ["Offer A", T("The same digger cuts both fibres: 36 h.")],
        ["ans", T("Offer B: 74 s, not 36 h. The two paths must not have the same faults.")],
      ], [
        place(150, "hills"),
        place(130, "hop"),
      ], { labelw: 96, gap: 10 })),

      home(P5, false, solved(P5, "Example: four customers of a telecom company", "Choose the medium for each customer, and give two reasons. (a) Fishing boats, 300 km from the coast, need calls and weather maps. (b) Two data centres, 45 km apart, copy 2 Tb/s day and night. (c) A province wants to warn all people before a flood, also in cars and in houses without electricity. (d) A film festival on a hill needs 300 Mb/s for five days. The tower of the telecom company is 14 km away and in sight.", [
        ["", T("Satellite: no mast reaches 300 km over the sea, and the boats move.")],
        ["", T("Fibre: only light carries 2 Tb/s (20 lasers with 100 Gb/s), and 45 km need no amplifier.")],
        ["", T("Radio wave (FM): one transmitter reaches everybody at once, and a small radio works with a battery.")],
        ["", T("Microwave link: a cable for five days is too expensive, and the path of 14 km is clear.")],
      ], [
        answer(1, 74, "sea"), answer(2, 66, "cable", "45 km"), answer(3, 78, "radio"), answer(4, 66, "roofs"),
      ], { labelw: 0, letters: true, gap: 8 })),

    ],
  });
})();
