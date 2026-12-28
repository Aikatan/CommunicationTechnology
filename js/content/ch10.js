/* Chapter 10 - Radio Wave Propagation
   The look of Chapters 1 to 3: content 16 pt, text 60 : figure 40 on every slide with a figure.
   Colours: orange = power and gain, blue = distance, height above ground, wavelength and frequency (and the direct wave),
   purple = phase and shift (and the reflected wave), green = result (and the sum of the waves).
   One letter, one meaning: S = power density, P_min = sensitivity of the receiver, M = link margin, L = a loss in dB,
   R = radius of the earth or of a planet, h = height of an antenna, d = distance between the stations,
   d_1 and d_2 = the two parts of this distance, delta l = path difference, r_1 = radius of the first Fresnel zone,
   f_crit = critical frequency of the ionosphere (f_c is not used).
   S is a signal power in Chapter 9 and a power density here; the sensitivity is S_min there and P_min here and in Chapters 11 and 12: the slides say so.
   The sum of two waves is taught in Chapter 2, Part 5. Part 6 uses it and does not teach it again.
   Example: the problem band with a Find box, then numbered steps. Practice: a word problem only; the steps are the instructor's answer.
   A step that uses a ready-made formula shows it in the step: rule(tex). */
(function () {
  const { T, L, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS, SP, QUICK } = App.B;
  const P1 = "Antennas and radiated power", P2 = "Free space", P3 = "The link budget", P4 = "Ground wave and sky wave",
    P5 = "Line of sight", P6 = "Several paths", P7 = "Fresnel zone", P8 = "Chapter review", P9 = "Examples to review at home";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, exp = Math.exp, abs = Math.abs, log10 = Math.log10, sqrt = Math.sqrt;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  // show: [[k, n]] = the figure k (from 0) appears with the step n, because it shows a result
  const example = (part, title, given, find, rows, fig, { show = [], ...o } = {}) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b, k) => { const at = show.find((x) => x[0] === k); return at ? F(at[1], b) : b; }), { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });
  // a rule that a step uses, in grey (never only a code)
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });
  // a part that disappears is struck out in red, with the reason beside it
  const zero = (tex, note) => "\\,\\textcolor{e03131}{\\cancel{\\textcolor{556270}{" + tex + "}}^{\\;\\text{" + (note || "average = 0") + "}}}";
  // a word problem with visible steps, in class or for reading at home: a figure to draw is shown finished
  const solved = (part, title, problem, rows, fig, o) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b) => (b.type === "draw" ? b.done : b)), { top: [PB(problem)] });
  // Part 9: examples to read at home. They use only what the lecture part teaches. The kicker names the topic
  const home = (topic, hard, x) => Object.assign(x, { part: P9, kicker: "Review at home · " + topic + (hard ? " · harder" : "") });
  // a practice in class: session n, problem i of m. The steps are the instructor's answer
  const inClass = (n, i, m, x) => Object.assign(x, { kicker: "Practice in class " + n + " · problem " + i + " of " + m });
  // homework: slide n, the first problem has the number start. At most 6 problems in a chapter, about 55 minutes
  const homework = (n, start, problems, answers) => ({ kind: "homework", part: P8, title: "Homework (" + n + ")",
    blocks: [L(problems, { ordered: true, start, style: { display: "flex", flexDirection: "column", gap: "14px" } })], answer: [L(answers, { ordered: true, start })] });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
  const scene = (kind, h) => W("propScene", { kind, w: FW, h });
  // the rows of a link budget; min = sensitivity; blank = only the names and the given values
  const budget = (rows, o) => W("budgetRows", Object.assign({ w: FW, rows }, o));
  const flat = (y, a, b, cls) => ({ f: () => y, x: [a, b], n: 2, cls });
  // a vertical line at x from y0 to y1
  const pole = (x, y0, y1, cls) => ({ f: (u) => (u > x ? y1 : y0), x: [x, x + 1e-6], n: 2, cls });
  const minus = (v) => String(v).replace("-", "−");
  // the free-space path loss in dB, f in MHz and d in km
  const fspl = (f, d) => 32.44 + 20 * log10(f) + 20 * log10(d);

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7, P8, P9];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part), { style: { gap: "13px" } }), W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "10", week: 11, title: "Radio Wave Propagation", pt: 16,
    slides: [

      /* ---------------- 1. Antennas and radiated power ---------------- */
      divider(P1, { x: [0, 6], y: [-1.15, 1.15], curves: [{ f: (x) => exp(-x / 2.2) * cos(TAU * 1.5 * x), cls: "s1", n: 900 }, { f: (x) => exp(-x / 2.2), cls: "s2 pl-dash" }, { f: (x) => -exp(-x / 2.2), cls: "s2 pl-dash" }] }),

      concept(P1, "From the transmitter to the receiver", DEF([
        ["1", 2, "Transmitter", "It puts the message on a strong carrier."],
        ["2", 1, "Cable", "It loses a part of the power as heat."],
        ["3", 2, "Transmitting antenna", "It turns the current into a radio wave."],
        ["4", 1, "The path through the air", "The wave spreads and becomes weaker."],
        ["5", 3, "Receiving antenna and receiver", "It collects a very small part of the wave."],
      ], { gap: 11, rowh: 80 }), [scene("link", 330), T("Example: 10 km at 450 MHz, with trees on the way. 5 W are sent, and only 0.35 nW arrive. Part 3 calculates this.")],
      { top: [T("A <b>radio link</b> carries a message through the air, without a wire.")] }),

      concept(P1, "Three conditions for a radio link", DEF([
        ["1", 2, "Enough power arrives", "The receiver needs a smallest power. Distance, frequency and antennas decide how much arrives."],
        ["2", 1, "The path is free", "The curve of the earth, a hill or a building can stand in the way."],
        ["3", 4, "No reflection cancels the wave", "The wave also arrives by way of the ground and the walls. The waves add, or they cancel."],
      ], { rowh: 148, gap: 14 }), [scene("enough", 150), scene("free", 150), scene("reflect", 150)],
      { top: [T("<b>Propagation</b> is the way of a wave from one antenna to the other. Three conditions must be true:")] }),

      concept(P1, "Radio links of a power company", DEF([
        ["1", 0, "Remote switches on a 22 kV line", "The control centre opens and closes them by radio, often near 450 MHz."],
        ["2", 0, "Smart meters", "One gateway on a pole collects the readings of many houses, for example at 920 MHz."],
        ["3", 0, "Repair teams", "Their radios also work when a blackout stops the mobile network."],
      ], { rowh: 146, gap: 14 }), [scene("switch", 148), scene("meters", 148), scene("team", 148)],
      { top: [T("Mobile phones, Wi-Fi, FM radio and TV use radio links. A power company uses them where it has no cable or fibre, for example in SCADA (supervisory control and data acquisition).")] }),

      concept(P1, "An isotropic antenna", [
        T("An <b>isotropic antenna</b> sends the same power in every direction. Nobody can build it, but all real antennas are compared with it."),
        FL([
          ["Sphere", T("At the distance $d$, the power is spread over a sphere. Its area is $4\\pi d^2$.")],
          ["Divide", T("Each square metre gets the same part:")],
        ], { labelw: 100, frag: false, gap: 14 }),
        KEY("\\cH{S} = \\dfrac{\\cH{P}}{4\\pi \\cT{d}^2}", { tone: "ans" }),
        DEF([
          ["$S$", 2, "Power density, in W/m²", "The power that passes through one square metre. (In Chapter 9, $S$ was the power of a signal.)"],
          ["$P$", 2, "Power of the antenna, in W", "All of it passes through the sphere."],
        ], { gap: 12 }),
      ], [W("isoSphere", { w: FW, h: 290 }), T("1 W at 100 m: the area is"), M("4\\pi \\times 100^2 = 125\\,700\\ \\text{m}^2", { style: { paddingLeft: "0" } }), T("and each square metre gets"), M("\\cH{S} = \\dfrac{1}{125\\,700} = \\cH{8.0}\\ \\text{µW/m}^2", { style: { paddingLeft: "0" } })]),

      concept(P1, "Antenna gain", [
        T("A real antenna sends more power in one direction and less in the others. It adds no power."),
        KEY("\\cH{G} = \\dfrac{\\cH{S}\\ \\text{in the strongest direction}}{\\cH{S}\\ \\text{of an isotropic antenna}}"),
        DEF([
          ["$G$", 2, "Gain, a ratio", "For the same power and the same distance"],
          ["dBi", 2, "Gain in decibels: $10\\log_{10}G$", "i: compared with an isotropic antenna"],
          ["dBd", 2, "Gain compared with a $\\lambda/2$ dipole", "The best direction of a dipole gets 1.64 times the average over the sphere, and $10\\log_{10}1.64 = 2.15$ dBi. So dBi = dBd + 2.15."],
        ], { gap: 12 }),
      ], [
        W("gainBeam", { w: FW, h: 206, g: 1, lines: ["the whole sphere", "$G = 1$", "$10\\log_{10}1 = 0$ dBi"] }),
        W("gainBeam", { w: FW, h: 206, g: 10, lines: ["1/10 of the sphere", "$G = 10$", "$10\\log_{10}10 = 10$ dBi"] }),
        T("The same power on a smaller area gives a stronger wave."),
      ]),

      example(P1, "Example: read the data sheet of an antenna", "A Yagi antenna of a remote switch has a gain of <b class='c2'>9 dBd</b>. The radio sends <b class='c2'>2 W</b>.", "the gain in dBi and as a ratio, and $S$ at 1 km", [
        ["In dBi", T("The dipole itself has 2.15 dBi:"), "\\cH{G} = 9 + 2.15 = \\cH{11.15}\\ \\text{dBi}"],
        ["Ratio", "\\cH{G} = 10^{\\,11.15/10} = 10^{\\,1.115} = \\cH{13.0}"],
        ["Isotropic", T("An isotropic antenna with 2 W, at 1000 m:"), "\\cH{S} = \\dfrac{\\cH{P}}{4\\pi\\cT{d}^2} = \\dfrac{2}{4\\pi \\times 1000^2} = 1.6 \\times 10^{-7}\\ \\text{W/m}^2", "\\cH{S} = \\cH{0.16}\\ \\text{µW/m}^2"],
        ["Yagi", "\\cH{S} = 13.0 \\times 0.16 = \\cR{2.1}\\ \\text{µW/m}^2"],
        ["ans", T("11.15 dBi, or 13 times. So the same 2 W give 13 times the power density.")],
      ], [
        W("gainBeam", { w: FW, h: 186, g: 1, lines: ["isotropic", "$G = 1$", "0.16 µW/m²"] }),
        W("gainBeam", { w: FW, h: 186, g: 13, lines: ["Yagi", "$G = 13$", "2.1 µW/m²"] }),
      ], { gap: 10, show: [[1, 4]] }),

      { kind: "visual", part: P1, title: "More gain, a narrower beam",
        blocks: [
          T("The orange curve shows how much power the antenna sends in each direction. The <b>beamwidth</b> is the angle between the two directions with half of the largest power. On the website, the buttons choose the antenna, and the slider changes the gain."),
          W("pattern", { mode: "dir", g: 10 }),
        ] },

      concept(P1, "Polarization", DEF([
        ["0°", 2, "Same direction: all of the power", "A vertical antenna sends a vertical field. The receiving antenna must stand in the same direction."],
        ["45°", 2, "Turned by $\\psi$: a part of the power", "Only $E\\cos\\psi$ acts along the rod. Power goes with the square: $\\cos^2 45^\\circ = 0.5$, or −3 dB."],
        ["90°", 2, "Crossed: almost no power", "$\\cos^2 90^\\circ = 0$. In practice, 20 to 30 dB are lost, because no antenna is perfect."],
      ], { rowh: 144, gap: 14 }), [[0, "all"], [45, "half"], [90, "almost 0"]].map(([deg, text]) => W("polarRod", { w: FW, h: 146, deg, text })),
      { top: [T("The <b>polarization</b> of a wave is the direction of its electric field $E$. The rod is the receiving antenna.")] }),

      { kind: "concept", part: P1, title: "Choose the antenna for a link",
        blocks: [TB(["Antenna", "Gain", "Strengths", "Limits", "Typical use"], [
          ["Vertical rod (dipole)", "2 to 9 dBi", "It serves all sides, and nobody has to point it.", "Little gain. It also receives disturbances from all sides.", "Base station, vehicle, smart meter"],
          ["Flat panel", "6 to 18 dBi", "It is flat and fits on a wall.", "It serves only the side in front of it.", "Mobile base station, Wi-Fi"],
          ["Yagi: rods on one bar", "7 to 15 dBi", "High gain at low cost, light", "It must point at the other station.", "Remote switch, TV on a roof"],
          ["Dish", "20 to 45 dBi", "Very high gain, few disturbances", "Heavy, catches the wind, exact pointing", "Microwave and satellite links"],
        ], { full: true, widths: [200, 140, 270, 280, 230] }),
        T("Choose a rod when the other stations stand on all sides or move. Choose a panel for one side. Choose a Yagi for one fixed station below about 3 GHz, and a dish for one fixed station at higher frequencies.")] },

      concept(P1, "Effective isotropic radiated power", [
        T("The <b>effective isotropic radiated power</b> (EIRP) is the power that an isotropic antenna would need for the same wave in the main direction."),
        T("Example: $P_t = 1$ W, cable loss $L_t = 2$ dB, gain $G_t = 10$ dBi"),
        FL([
          ["Cable", T("2 dB are the factor $10^{0.2} = 1.58$:"), "1\\ \\text{W} \\div 1.58 = 0.63\\ \\text{W at the antenna}"],
          ["Antenna", T("10 dBi are the factor 10:"), "\\text{EIRP} = 0.63 \\times 10 = \\cR{6.3}\\ \\text{W}"],
          ["In dBm", T("1 W is 30 dBm. Subtract the loss, add the gain:"), "\\text{EIRP} = 30 - 2 + 10 = \\cR{38}\\ \\text{dBm}"],
        ], { labelw: 92, gap: 10, frag: false }),
        KEY("\\text{EIRP}_{\\text{dBm}} = \\cH{P_t} - \\cH{L_t} + \\cH{G_t}", { tone: "ans" }),
      ], [budget([["$P_t$", 30], ["$L_t$", -2], ["$G_t$", 10]], { x: [0, 45], ticks: [0, 10, 20, 30, 40], end: { name: "EIRP" }, d: 0, rowh: 50, lw: 84, rw: 78 }),
        T("Both ways give the same EIRP:"), M("10^{\\,38/10}\\ \\text{mW} = 6310\\ \\text{mW} = \\cR{6.3}\\ \\text{W}", { style: { paddingLeft: "0" } }),
        T("$L_t$ also counts the plugs and a filter."),
        T("Each country limits the EIRP, because it decides how much a transmitter disturbs others.")]),

      example(P1, "Example: the EIRP of a substation radio", "A radio gives <b class='c2'>5 W</b> to <b class='c1'>30 m</b> of cable with <b>0.1 dB per metre</b>. The data sheet of the antenna says <b class='c2'>6 dBd</b>.", "the EIRP in dBm and in W", [
        ["Variables", "\\cH{P_t} = 10\\log_{10}5000 = \\cH{37.0}\\ \\text{dBm}", "\\cH{L_t} = 30 \\times 0.1 = \\cH{3.0}\\ \\text{dB}", "\\cH{G_t} = 6 + 2.15 = \\cH{8.15}\\ \\text{dBi}"],
        ["Equation", "\\text{EIRP} = \\cH{P_t} - \\cH{L_t} + \\cH{G_t}"],
        ["Substitute", "\\text{EIRP} = 37.0 - 3.0 + 8.15"],
        ["Calculate", "\\text{EIRP} = \\cR{42.1}\\ \\text{dBm}", "10^{\\,42.1/10}\\ \\text{mW} = 16\\,200\\ \\text{mW} = \\cR{16}\\ \\text{W}"],
        ["ans", T("42.1 dBm, or 16 W: the antenna gives more than the cable loses.")],
      ], [budget([["$P_t$", 37], ["$L_t$", -3], ["$G_t$", 8.15, "+8.15"]], { x: [0, 45], ticks: [0, 20, 40], end: { name: "EIRP" }, rowh: 48, lw: 84, rw: 84 })], { gap: 9, show: [[0, 4]] }),

      inClass(1, 1, 2, practice(P1, "Practice: a better antenna for a Wi-Fi link", "A Wi-Fi link at 2.4 GHz connects two workshops. An engineer replaces both antennas of 2 dBi by antennas of 9 dBi. Each cable loses 1.5 dB. The transmitters have steps of 1 dB, and the EIRP must not be above 100 mW. Which setting was allowed before, and which one is allowed now? Does the link still become better?", [
        ["Limit", "10\\log_{10}100 = \\cH{20}\\ \\text{dBm}"],
        ["Equation", "\\cH{P_t} - \\cH{L_t} + \\cH{G_t} \\le 20 \\;\\Rightarrow\\; \\cH{P_t} \\le 20 + \\cH{L_t} - \\cH{G_t}"],
        ["Before", "\\cH{P_t} \\le 20 + 1.5 - 2 = \\cH{19.5}: \\; \\text{set } 19\\ \\text{dBm}"],
        ["Now", "\\cH{P_t} \\le 20 + 1.5 - 9 = \\cH{12.5}: \\; \\text{set } 12\\ \\text{dBm}"],
        ["Receiver", T("The EIRP is about the same, but the receiving antenna has $9 - 2 = 7$ dB more.")],
        ["ans", T("19 dBm before, 12 dBm now. Each receiver gets about 7 dB more.")],
      ], W("twoRoofs", { w: FW, h: 210, a: "workshop A", b: "workshop B" }), { gap: 9 })),

      inClass(1, 2, 2, practice(P1, "Practice: antennas for three radio stations", "Choose an antenna for each station, and give two reasons. (a) The radio of a substation talks to 40 switches around it. (b) One of these switches stands 25 km away, and its signal is weak. (c) A camera on a roof sends video at 5.8 GHz to a tower 9 km away. The antenna in (a) is a vertical rod. In which direction must the rods of antenna (b) stand?", [
        ["", T("<b>A vertical rod.</b> The switches stand on all sides, and no antenna must be pointed.")],
        ["", T("<b>A Yagi.</b> It has a high gain for the weak signal and points at one fixed station. Its rods must be vertical: a horizontal antenna loses 20 to 30 dB.")],
        ["", T("<b>A dish.</b> At 5.8 GHz a small dish has a high gain, and it receives few disturbances from other sides.")],
      ], [W("site", { kind: "province", w: FW, h: 110 }), W("twoRoofs", { w: FW, h: 110, kind: "far", d: "25 km" }), W("twoRoofs", { w: FW, h: 110, kind: "tower", d: "9 km" })], { labelw: 0, letters: true, rowh: 110, gap: 8 })),

      /* ---------------- 2. Free space ---------------- */
      divider(P2, { x: [0, 4], y: [0, 1.15], xaxis: "bottom", curves: [{ f: (x) => 1 / Math.pow(1 + 0.9 * x, 2), cls: "s2", fill: "f2", n: 500 }], dots: [0, 1, 2, 3].map((x) => [x, 1 / Math.pow(1 + 0.9 * x, 2), "f1 s1"]) }),

      concept(P2, "The power density falls quickly", [
        T("In <b>free space</b>, nothing absorbs the wave. The same power only passes through a larger and larger area:"),
        KEY("\\cH{S} = \\dfrac{\\text{EIRP}}{4\\pi\\cT{d}^2}"),
        DEF([
          ["$2d$", 1, "$2 \\times 2 = 4$ squares", "Each gets 1/4: $10\\log_{10}(1/4) = -6$ dB."],
          ["$3d$", 1, "$3 \\times 3 = 9$ squares", "Each gets 1/9: $10\\log_{10}(1/9) = -9.5$ dB."],
          ["$10d$", 1, "$10 \\times 10 = 100$ squares", "Each gets 1/100: $10\\log_{10}(1/100) = -20$ dB."],
        ], { gap: 12 }),
        T("Two times the distance always costs 6 dB, and ten times the distance always costs 20 dB."),
      ], [W("spreadSquares", { w: FW, h: 300 }), T("The four lines are the edges of one part of the wave. The orange numbers count equal squares.")]),

      example(P2, "Example: a safe distance from an antenna", "A mobile base station at <b class='c1'>900 MHz</b> has an EIRP of <b class='c2'>1000 W</b>. The limit for the public is <b class='c2'>4.5 W/m²</b> (ICNIRP).", "$S$ at 10 m, limit distance", [
        ["Variables", T("EIRP = 1000 W, limit 4.5 W/m²")],
        ["At 10 m", "\\cH{S} = \\dfrac{\\text{EIRP}}{4\\pi\\cT{d}^2} = \\dfrac{1000}{4\\pi \\times 10^2} = \\cH{0.80}\\ \\text{W/m}^2"],
        ["Turn", T("Multiply by $d^2$, and divide by $S$:"), "\\cT{d}^2 = \\dfrac{\\text{EIRP}}{4\\pi\\cH{S}} = \\dfrac{1000}{4\\pi \\times 4.5} = 17.7\\ \\text{m}^2"],
        ["Limit", "\\cT{d} = \\sqrt{17.7} = \\cT{4.2}\\ \\text{m}"],
        ["ans", T("0.80 W/m² at 10 m. People must stay 4.2 m away.")],
      ], [plot({ h: 290, x: [2, 12], y: [0, 10], xaxis: "bottom", xticks: [[4.205, "4.2"], [10, "10"]], yticks: [[4.5, "4.5"]], xlabel: "$d$ (m)", ylabel: "$S$ (W/m²)", pad: { l: 58, r: 80, t: 34, b: 42 }, curves: [{ f: (x) => 1000 / (4 * PI * x * x), x: [3.2, 12], cls: "s2" }], hlines: [[4.5, "s5 pl-dash"]], dots: [[4.205, 4.5, "f3 s3"], [10, 0.796, "f2 s2"]], labels: [[7.2, 4.7, "limit", "bl", "c5"]] }),
        T("ICNIRP: International Commission on Non-Ionizing Radiation Protection")], { gap: 9, show: [[0, 4]] }),

      concept(P2, "The receiving antenna collects a small area", [
        KEY("\\cH{P_r} = \\cH{S}\\,\\cT{A_e}, \\qquad \\cT{A_e} = \\cH{G_r}\\,\\dfrac{\\cT{\\lambda}^2}{4\\pi}"),
        DEF([
          ["$P_r$", 2, "Received power, in W", "The power density times the area"],
          ["$A_e$", 1, "Effective area, in m²", "The area of the wave that the antenna collects"],
          ["$G_r$", 2, "Gain of the receiving antenna, a ratio", "It is the same for sending and for receiving."],
        ], { gap: 12 }),
        T("The value $\\lambda^2/(4\\pi)$ comes from antenna theory. It is the area of a circle whose circumference is one wavelength."),
        T("A higher frequency has a shorter wave, so an antenna with the same gain is smaller and collects less."),
      ], [W("effAreas", { w: FW, h: 270, items: [[450e6, "450 MHz"], [900e6, "900 MHz"], [2.4e9, "2.4 GHz"]] }), T("$A_e$ of an isotropic antenna, to scale. With the speed of light $c$, for 900 MHz:"), M(["\\cT{\\lambda} = \\dfrac{c}{\\cT{f}} = \\dfrac{3 \\times 10^8}{9 \\times 10^8} = 0.333\\ \\text{m}", "\\dfrac{33.3^2}{4\\pi} = \\cT{88}\\ \\text{cm}^2"], { style: { paddingLeft: "0" } })]),

      concept(P2, "The received power, step by step", [
        T("Example: an isotropic antenna sends 1 W at 900 MHz. An isotropic antenna 1 km away receives."),
        FL([
          ["Spread", "\\cH{S} = \\dfrac{\\cH{P_tG_t}}{4\\pi\\cT{d}^2} = \\dfrac{1 \\times 1}{4\\pi \\times 1000^2} = 7.96 \\times 10^{-8}\\ \\text{W/m}^2"],
          ["Area", "\\cT{A_e} = \\cH{G_r}\\,\\dfrac{\\cT{\\lambda}^2}{4\\pi} = 1 \\times \\dfrac{0.333^2}{4\\pi} = 8.84 \\times 10^{-3}\\ \\text{m}^2"],
          ["Collect", "\\cR{P_r} = \\cH{S}\\,\\cT{A_e} = 7.96 \\times 10^{-8} \\times 8.84 \\times 10^{-3}", "\\cR{P_r} = \\cR{7.04 \\times 10^{-10}}\\ \\text{W}"],
          ["In dBm", "10\\log_{10}(7.04 \\times 10^{-7}\\ \\text{mW}) = \\cR{-61.5}\\ \\text{dBm}"],
        ], { labelw: 92, gap: 8, frag: false }),
        T("With letters, the first three steps give the <b>Friis equation</b>:"),
        KEY("\\cR{P_r} = \\dfrac{\\cH{P_tG_t}}{4\\pi\\cT{d}^2} \\cdot \\cH{G_r}\\,\\dfrac{\\cT{\\lambda}^2}{4\\pi} = \\cH{P_t\\,G_t\\,G_r}\\left(\\dfrac{\\cT{\\lambda}}{4\\pi\\cT{d}}\\right)^2", { tone: "ans" }),
      ], [scene("enough", 170),
        T("Of 1 W, only 0.7 nW arrive. The rest is not lost as heat. It passes the receiving antenna."),
        T("The wavelength is $\\lambda = c/f$. For 900 MHz:"),
        M("\\dfrac{3 \\times 10^8}{9 \\times 10^8} = 0.333\\ \\text{m}", { style: { paddingLeft: "0" } }),
      ]),

      concept(P2, "The free-space path loss", [
        T("The <b>free-space path loss</b> $L_{fs}$ is the sent power divided by the received power of two isotropic antennas."),
        FL([
          ["Ratio", T("In the Friis equation, put $G_t = G_r = 1$:"), "L_{fs} = \\dfrac{\\cH{P_t}}{\\cR{P_r}} = \\left(\\dfrac{4\\pi\\cT{d}}{\\cT{\\lambda}}\\right)^2"],
          ["Numbers", "\\dfrac{4\\pi\\cT{d}}{\\cT{\\lambda}} = \\dfrac{4\\pi \\times 1000}{0.333} = 37\\,700", "L_{fs} = 37\\,700^2 = 1.42 \\times 10^9"],
          ["In dB", "10\\log_{10}(1.42 \\times 10^9) = \\cR{91.5}\\ \\text{dB}"],
        ], { labelw: 92, gap: 10, frag: false }),
        T("Two changes make the loss larger:"),
        DEF([
          ["$d$", 1, "Two times the distance", "The bracket doubles: four times the loss, or +6 dB"],
          ["$f$", 1, "Two times the frequency", "$\\lambda$ is one half, so the bracket doubles too: +6 dB"],
        ], { gap: 8 }),
      ], [
        plot({ h: 380, x: [0, 2], y: [-84, 46], xaxis: "bottom", xticks: [[0.5, "sent"], [1.5, "received"]], yticks: [[30, "30"], [-61.5, "−61.5"]], grid: false, ylabel: "dBm", pad: { l: 70, r: 60, t: 34, b: 42 },
          curves: [flat(30, 0.1, 0.9, "s2"), flat(30, 0.9, 1.9, "sd pl-dash pl-thin"), flat(-61.5, 1.1, 1.9, "s3")], rises: [[1.5, 30, -61.5, 1, "91.5 dB"]] }),
        T("1 W is 30 dBm: $30 - 91.5 = -61.5$ dBm, as on the slide before."),
      ]),

      concept(P2, "The path loss in decibels (1): the logarithm", [
        FL([
          ["Frequency", T("Data sheets give $f$, not $\\lambda$. Put $\\lambda = c/f$ into the ratio:"), "L_{fs} = \\left(\\dfrac{4\\pi\\cT{d}}{\\cT{\\lambda}}\\right)^2 = \\left(\\dfrac{4\\pi\\cT{d}\\cT{f}}{c}\\right)^2"],
          ["Decibels", "L_{fs} = 10\\log_{10}\\left(\\dfrac{4\\pi\\cT{d}\\cT{f}}{c}\\right)^2"],
          ["Square", T("The logarithm of a square is two times the logarithm:"), "L_{fs} = 20\\log_{10}\\dfrac{4\\pi\\cT{d}\\cT{f}}{c}"],
          ["Product", T("The logarithm of a product is a sum:"), "L_{fs} = 20\\log_{10}\\cT{d} + 20\\log_{10}\\cT{f} + 20\\log_{10}\\dfrac{4\\pi}{c}"],
        ], { labelw: 116, gap: 14, frag: false }),
        T("$d$ is in metres, and $f$ in hertz. The last part is a constant number. The next slide calculates it for kilometres and megahertz."),
      ], [plot({ h: 320, x: [0, 2.15], y: [60, 145], xaxis: "bottom", xticks: [[0, "1"], [1, "10"], [2, "100"]], yticks: [80, 100, 120, 140], xlabel: "$d$ (km)", ylabel: "$L_{fs}$ (dB), 920 MHz", pad: { l: 62, r: 90, t: 34, b: 42 }, curves: [{ f: (x) => fspl(920, Math.pow(10, x)), cls: "s2" }, flat(fspl(920, 1), 0, 1, "sd pl-dash pl-thin")], dots: [0, 1, 2].map((x) => [x, fspl(920, Math.pow(10, x)), "f2 s2"]), rises: [[1, fspl(920, 1), fspl(920, 10), "x", "+20 dB", "l"]] }),
        DEF([
          ["× 2", 1, "in $d$ or in $f$", "$20\\log_{10}2 = +6$ dB"],
          ["× 10", 1, "in $d$ or in $f$", "$20\\log_{10}10 = +20$ dB"],
        ], { gap: 10 })]),

      concept(P2, "The path loss in decibels (2): the number 32.44", [
        FL([
          ["Units", T("1 km is $10^3$ m, and 1 MHz is $10^6$ Hz. These factors go into the constant part:"), "20\\log_{10}\\dfrac{4\\pi \\times 10^3 \\times 10^6}{c}"],
          ["Inside", "\\dfrac{4\\pi \\times 10^9}{3 \\times 10^8} = 41.9"],
          ["Logarithm", "20\\log_{10}41.9 = 20 \\times 1.622 = 32.44"],
        ], { labelw: 116, gap: 12, frag: false }),
        KEY("L_{fs} = 32.44 + 20\\log_{10}\\cT{f_{\\text{MHz}}} + 20\\log_{10}\\cT{d_{\\text{km}}}", { tone: "ans" }),
        FL([
          ["Example", T("900 MHz and 1 km, as before:"), "20\\log_{10}900 = 59.08, \\qquad 20\\log_{10}1 = 0", "L_{fs} = 32.44 + 59.08 + 0 = \\cR{91.5}\\ \\text{dB}"],
        ], { labelw: 116, gap: 12, num: 4, frag: false }),
        T("This is the same loss as with the ratio. Put $f$ in MHz and $d$ in km into the equation, and nothing else."),
      ], [
        TB(["km", "450 MHz", "920 MHz", "5.8 GHz"], [["1", "85.5", "91.7", "107.7"], ["2", "91.5", "97.7", "113.7"], ["4", "97.5", "103.8", "119.7"], ["10", "105.5", "111.7", "127.7"], ["20", "111.5", "117.7", "133.7"]], { full: true, center: [0, 1, 2, 3] }),
        T("Path loss in dB. Read down: two times the distance costs 6 dB, and ten times the distance costs 20 dB."),
      ]),

      { kind: "visual", part: P2, title: "Path loss against distance",
        blocks: [
          T("Each line rises by 20 dB when the distance becomes ten times as long. The full dot is the chosen distance, and the empty dot is two times this distance. On the website, choose the frequency and move the distance."),
          W("fspl", { f: 2400, d: 10 }),
        ] },

      example(P2, "Example: the signal of a smart meter", "A smart meter sends <b class='c2'>25 mW</b> at <b class='c1'>920 MHz</b> with a <b class='c2'>2 dBi</b> antenna. The gateway has <b class='c2'>5 dBi</b> and is <b class='c1'>1.5 km</b> away. The path is clear.", "$L_{fs}$ and $P_r$", [
        ["Variables", "\\cH{P_t} = 10\\log_{10}25 = \\cH{14.0}\\ \\text{dBm}, \\;\\; \\cT{d} = 1.5\\ \\text{km}"],
        ["Equation", "L_{fs} = 32.44 + 20\\log_{10}\\cT{f} + 20\\log_{10}\\cT{d}", "\\cR{P_r} = \\cH{P_t} + \\cH{G_t} - L_{fs} + \\cH{G_r}"],
        ["Path loss", "20\\log_{10}\\cT{920} = 59.28, \\;\\; 20\\log_{10}\\cT{1.5} = 3.52", "L_{fs} = 32.44 + 59.28 + 3.52 = 95.2\\ \\text{dB}"],
        ["Power", "\\cR{P_r} = 14.0 + 2 - 95.2 + 5 = \\cR{-74.2}\\ \\text{dBm}", "10^{-7.42}\\ \\text{mW} = 3.8 \\times 10^{-8}\\ \\text{mW} = 38\\ \\text{pW}"],
        ["ans", T("95.2 dB, and −74.2 dBm or 38 pW")],
      ], [budget([["$P_t$", 14], ["$G_t$", 2], ["$L_{fs}$", -95.2], ["$G_r$", 5]], { x: [-110, 30], ticks: [-100, -50, 0], rowh: 48, lw: 64, rw: 84, minRow: 0 })], { gap: 13, show: [[0, 4]] }),

      solved(P2, "Example: the gateway moves", "A sensor at a dam sends at 433 MHz. The gateway is 3 km away and receives −88 dBm. The company moves the gateway to a place 12 km from the dam and changes to 920 MHz. The power of the transmitter and the gains stay the same, but nobody knows their values. Which power arrives now? The gateway needs −110 dBm. Does the link still work?", [
        ["Change", T("Only the path loss changes. 32.44 is in the new and in the old loss, so it disappears.")],
        ["Distance", "20\\log_{10}12 - 20\\log_{10}3 = 20\\log_{10}\\tfrac{12}{3} = \\cT{12.04}\\ \\text{dB}"],
        ["Frequency", "20\\log_{10}\\tfrac{920}{433} = 20\\log_{10}2.125 = \\cT{6.55}\\ \\text{dB}"],
        ["Power", "12.04 + 6.55 = 18.6\\ \\text{dB more loss}", "\\cR{P_r} = -88 - 18.6 = \\cR{-106.6}\\ \\text{dBm}"],
        ["ans", T("−106.6 dBm is more than −110 dBm: the link still works.")],
      ], plot({ h: 250, x: [-0.4, 13], y: [0, 2.4], xaxis: "bottom", xticks: [[0, "0"], [3, "3"], [12, "12"]], yticks: [], grid: false, yaxisLine: false, xlabel: "", pad: { l: 20, r: 26, t: 20, b: 42 }, dots: [[0, 1.2, "f0 s0"], [3, 1.2, "f2 s2"], [12, 1.2, "f1 s1"]], labels: [[0, 1.4, "dam", "b"], [3, 1.4, "−88 dBm", "b", "c2"], [12.6, 1.4, "new place", "br", "c1"], [13, 0.12, "km", "br", "dim"]] }), { gap: 8 }),

      /* ---------------- 3. The link budget ---------------- */
      divider(P3, { x: [0, 7], y: [0, 10], xaxis: "bottom", curves: [flat(8, 0, 1, "s2"), flat(7.4, 1, 2, "s2"), flat(9.4, 2, 3, "s2"), { f: (x) => 9.4 - 7.4 * (x - 3), x: [3, 4], n: 2, cls: "s2" }, flat(2, 4, 5, "s2"), flat(4, 5, 6, "s2"), flat(3.6, 6, 7, "s3")], hlines: [[1.2, "s5 pl-dash"]] }),

      concept(P3, "One sum from the transmitter to the receiver", [
        T("A <b>link budget</b> adds the gains and subtracts the losses:"),
        KEY("\\cR{P_r} = \\cH{P_t} - \\cH{L_t} + \\cH{G_t} - L_{fs} - L_o + \\cH{G_r} - \\cH{L_r}"),
        DEF([
          ["+", 2, "What makes the signal stronger", "The transmitter power $P_t$ in dBm, the antenna gains $G_t$ and $G_r$ in dBi"],
          ["−", 0, "What makes it weaker", "The cables $L_t$ and $L_r$, the free-space path loss $L_{fs}$, and other losses $L_o$: trees, walls, rain, a wrong polarization"],
          ["=", 3, "The received power $P_r$ in dBm", "When one term changes by 3 dB, the result changes by 3 dB."],
        ], { gap: 12 }),
      ], [budget([["$P_t$", 37], ["$L_t$", -2], ["$G_t$", 10], ["$L_{fs}$", -105.5], ["$L_o$", -12], ["$G_r$", 10], ["$L_r$", -2]], { x: [-90, 50], ticks: [-80, -40, 0, 40], rowh: 40, lw: 64, rw: 96 }), T("10 km at 450 MHz, with trees:"), M(["L_{fs} = 32.44 + 53.06 + 20 = 105.5\\ \\text{dB}", "37 - 2 + 10 - 105.5 - 12 + 10 - 2 = \\cR{-64.5}"], { style: { paddingLeft: "0" } })]),

      concept(P3, "Sensitivity and link margin", [
        KEY("\\cR{M} = \\cH{P_r} - \\cH{P_{\\min}}"),
        DEF([
          ["$P_{\\min}$", 2, "Sensitivity of the receiver, in dBm", "The smallest power that gives a good signal, for example −107 dBm. The data sheet gives it. Chapter 9 calculates it from the noise and calls it $S_{\\min}$."],
          ["$M$", 3, "Link margin, in dB", "The link works while $M$ is above 0."],
          ["why", 0, "The received power changes all the time", "Rain, wet leaves and moving vehicles cost some decibels for seconds or hours."],
        ], { gap: 14 }),
        T("Engineers plan a <b>fade margin</b> for these changes. An important link needs a larger one."),
      ], [plot({ h: 330, x: [0, 24], y: [-112, -58], xaxis: "bottom", xticks: [0, 12, 24], yticks: [[-107, "−107"], [-75, "−75"]], grid: false, xlabel: "hour", ylabel: "$P_r$ (dBm)", pad: { l: 74, r: 76, t: 34, b: 42 },
        curves: [{ f: (t) => -75 + 1.6 * sin(1.1 * t) + 1.1 * sin(2.7 * t + 1) - 19 * exp(-Math.pow((t - 16) / 1.5, 2)), cls: "s2", n: 700 }], hlines: [[-107, "s5 pl-dash"]], rises: [[4, -107, -75.5, 3, "$M$"]], labels: [[17.3, -90, "heavy rain", "l", "dim"], [21.6, -106.4, "$P_{\\min}$", "b", "c5"]] }), T("One day of a link:"), M("\\cR{M} = -75 - (-107) = \\cR{32}\\ \\text{dB}", { style: { paddingLeft: "0" } })]),

      { kind: "visual", part: P3, title: "Change one term of the budget",
        blocks: [
          T("The dashed line is the sensitivity, −90 dBm. The dark green bar is the margin. On the website, change the distance, the gain of both antennas and the frequency until the link fails."),
          W("linkBudget", { d: 20, g: 10, f: 450 }),
        ] },

      example(P3, "Example: the radio of a remote switch", "A substation sends <b class='c2'>5 W</b> at <b class='c1'>450 MHz</b> to a switch <b class='c1'>18 km</b> away. Substation: cable <b>3 dB</b>, antenna <b class='c2'>8 dBi</b>. Switch: antenna <b class='c2'>10 dBi</b>, cable <b>1 dB</b>. Trees cost <b>12 dB</b>, and $P_{\\min}$ = <b>−107 dBm</b>.", "$P_r$ and $M$", [
        ["Variables", "\\cH{P_t} = 10\\log_{10}5000 = \\cH{37}\\ \\text{dBm}"],
        ["Path loss", "L_{fs} = 32.44 + 20\\log_{10}\\cT{f} + 20\\log_{10}\\cT{d}", "L_{fs} = 32.44 + 53.06 + 25.11 = 110.6\\ \\text{dB}"],
        ["Equation", "\\cR{P_r} = \\cH{P_t} - \\cH{L_t} + \\cH{G_t} - L_{fs} - L_o + \\cH{G_r} - \\cH{L_r}"],
        ["Substitute", "\\cR{P_r} = 37 - 3 + 8 - 110.6 - 12 + 10 - 1"],
        ["Calculate", "\\cR{P_r} = \\cR{-71.6}\\ \\text{dBm}", "\\cR{M} = -71.6 - (-107) = \\cR{35.4}\\ \\text{dB}"],
        ["ans", T("−71.6 dBm, with 35.4 dB of margin")],
      ], [budget([["$P_t$", 37], ["$L_t$", -3], ["$G_t$", 8], ["$L_{fs}$", -110.6], ["$L_o$", -12], ["$G_r$", 10], ["$L_r$", -1]], { x: [-125, 50], ticks: [-100, -50, 0], rowh: 41, lw: 64, rw: 96, min: -107, minAt: "r", minRow: 2 })], { gap: 6, show: [[0, 5]] }),

      concept(P3, "From the margin to the largest path loss", [
        T("The link of the slide before must have a margin of 20 dB. How large may the path loss be?"),
        FL([
          ["Needed", "\\cR{P_r} = \\cH{P_{\\min}} + \\cR{M} = -107 + 20 = \\cR{-87}\\ \\text{dBm}"],
          ["Budget", "\\cR{P_r} = \\cH{P_t} - \\cH{L_t} + \\cH{G_t} - L_{fs} - L_o + \\cH{G_r} - \\cH{L_r}"],
          ["Add $L_{fs}$", T("Add it on both sides. It leaves the right side:"), "\\cR{P_r} + L_{fs} = \\cH{P_t} - \\cH{L_t} + \\cH{G_t} - L_o + \\cH{G_r} - \\cH{L_r}"],
          ["Subtract $P_r$", T("Now $L_{fs}$ stands alone. This is the largest path loss:"), "L_{\\max} = \\cH{P_t} - \\cH{L_t} + \\cH{G_t} - L_o + \\cH{G_r} - \\cH{L_r} - \\cR{P_r}"],
          ["Insert", "37 - 3 + 8 - 12 + 10 - 1 = 39\\ \\text{dBm}", "L_{\\max} = 39 - (-87) = 39 + 87 = 126\\ \\text{dB}"],
        ], { labelw: 124, gap: 11, frag: false }), SP(3),
      ], [plot({ h: 380, x: [0, 2], y: [-134, 84], xaxis: "bottom", xticks: [], yticks: [[-107, "−107"], [-87, "−87"], [39, "39"]], grid: false, ylabel: "dBm", pad: { l: 62, r: 20, t: 34, b: 14 }, curves: [flat(39, 0, 2, "s2"), flat(-87, 0, 2, "s3"), flat(-107, 0, 2, "s5 pl-dash")], rises: [[0.95, -87, 39, 0, "$L_{\\max}$ = 126 dB"], [1.5, -107, -87, 3, "20 dB"]], labels: [[0.1, 42, "without the path loss", "bl", "c2"], [0.1, -84, "needed", "bl", "c3"], [0.1, -110, "$P_{\\min}$", "tl", "c5"]] }),
        T("Between 39 dBm and −87 dBm, the path may take 126 dB.")]),

      concept(P3, "From the path loss to the longest distance", [
        T("The path loss may be 126 dB at 450 MHz. How far away may the switch be?"),
        FL([
          ["Equation", "L_{fs} = 32.44 + 20\\log_{10}\\cT{d} + 20\\log_{10}\\cT{f}"],
          ["Turn", T("Only $d$ is unknown. Subtract the two other terms:"), "20\\log_{10}\\cT{d} = L_{\\max} - 32.44 - 20\\log_{10}\\cT{f}"],
          ["Insert", T("$20\\log_{10}450 = 53.06$:"), "20\\log_{10}\\cT{d} = 126 - 32.44 - 53.06 = 40.5"],
          ["Divide", "\\log_{10}\\cT{d} = 40.5/20 = 2.025"],
          ["Distance", T("The opposite of $\\log_{10}$ is a power of 10:"), "\\cT{d} = 10^{\\,2.025} = \\cT{106}\\ \\text{km}"],
        ], { labelw: 104, gap: 14, frag: false }),
      ], [plot({ h: 330, x: [0, 2.6], y: [80, 140], xaxis: "bottom", xticks: [[0, "1"], [1, "10"], [2, "100"]], yticks: [100, [126, "126"]], xlabel: "$d$ (km)", ylabel: "$L_{fs}$ (dB), 450 MHz", pad: { l: 62, r: 90, t: 34, b: 42 }, curves: [{ f: (x) => fspl(450, Math.pow(10, x)), cls: "s2" }], hlines: [[126, "s5 pl-dash"]], dots: [[2.025, 126, "f3 s3"]], labels: [[2.0, 128, "106 km", "br", "c3"]] }),
        T("The power is enough for 106 km. But the curve of the earth ends most links earlier. Part 5 calculates this limit.")]),

      example(P3, "Example: the longest distance of a camera link", "A camera of a solar farm sends at <b class='c1'>5.8 GHz</b> with <b class='c2'>15 dBm</b>. Both antennas have <b class='c2'>16 dBi</b>, and each cable loses <b>1 dB</b>. $P_{\\min}$ = <b>−85 dBm</b>, and the margin must be <b>20 dB</b>.", "the longest $d$", [
        ["Needed", "\\cR{P_r} = \\cH{P_{\\min}} + \\cR{M} = -85 + 20 = \\cR{-65}\\ \\text{dBm}"],
        ["Loss", "L_{\\max} = \\cH{P_t} - \\cH{L_t} + \\cH{G_t} + \\cH{G_r} - \\cH{L_r} - \\cR{P_r}", "L_{\\max} = 15 - 1 + 16 + 16 - 1 + 65 = 110\\ \\text{dB}"],
        ["Path loss", "20\\log_{10}\\cT{d} = L_{\\max} - 32.44 - 20\\log_{10}\\cT{f}", "20\\log_{10}\\cT{d} = 110 - 32.44 - 75.27 = 2.29"],
        ["Distance", "\\cT{d} = 10^{\\,2.29/20} = 10^{\\,0.1145} = \\cT{1.30}\\ \\text{km}"],
        ["ans", T("1.30 km with these antennas")],
      ], [plot({ h: 300, x: [0, 2], y: [90, 116], xaxis: "bottom", xticks: [[1.3, "1.3"], [2, "2"]], yticks: [[110, "110"]], xlabel: "$d$ (km)", ylabel: "$L_{fs}$ (dB), 5.8 GHz", pad: { l: 62, r: 92, t: 34, b: 42 }, curves: [{ f: (x) => fspl(5800, x), x: [0.14, 2], cls: "s2" }], hlines: [[110, "s5 pl-dash"]], dots: [[1.302, 110, "f3 s3"]] })], { gap: 8, show: [[0, 4]] }),

      QUICK(P3, "a link budget", [
        ["A radio sends 20 dBm. The cable loses 2 dB, and the antenna has 12 dBi. Find the EIRP.", "\\text{EIRP} = \\cH{P_t} - \\cH{L_t} + \\cH{G_t} = 20 - 2 + 12", "= \\cH{30}\\ \\text{dBm}"],
        ["Find the free-space path loss for 900 MHz and 10 km.", "20\\log_{10}900 = 59.1, \\qquad 20\\log_{10}10 = 20", "L_{fs} = 32.44 + 59.1 + 20 = \\cT{111.5}\\ \\text{dB}"],
        ["The receiver has an antenna of 8 dBi and 1 dB of cable loss. Find the received power.", "\\cR{P_r} = \\text{EIRP} - L_{fs} + \\cH{G_r} - \\cH{L_r}", "= 30 - 111.5 + 8 - 1 = \\cR{-74.5}\\ \\text{dBm}"],
        ["The receiver needs −95 dBm. Find the margin.", "\\cR{M} = \\cH{P_r} - \\cH{P_{\\min}} = -74.5 - (-95)", "= \\cR{20.5}\\ \\text{dB}"],
      ]),

      { kind: "concept", part: P3, title: "Choose a way to improve a weak link",
        blocks: [TB(["Change", "Effect", "Strengths", "Limits"], [
          ["Double power", "$10\\log_{10}2$ = +3 dB", "Only one setting changes.", "One direction only, more energy"],
          ["Antenna with more gain", "12 dBi for 2 dBi: +10 dB", "Both directions, no energy", "It must point at one station, and the EIRP limit still holds."],
          ["Shorter or better cable", "A few decibels", "Both directions, no energy", "Small effect"],
          ["Half the frequency", "$20\\log_{10}2$ = +6 dB", "Trees also cost less.", "Larger antennas, less bandwidth, a new licence"],
          ["Repeater in the middle", "$20\\log_{10}2$ = +6 dB", "It also goes around a hill.", "One more station needs power and repair."],
        ], { full: true, widths: [250, 250, 280, 340] }),
        T("Choose a better antenna when the stations are fixed. Choose more power when an antenna must serve all sides and has mains power. Choose a repeater when an obstacle blocks the path.")] },

      solved(P3, "Example: the water level of a dam", "A sensor at a dam sends 20 mW at 433 MHz with an antenna of 2 dBi. A concrete wall costs 15 dB. The control room, 7 km away, has an antenna of 8 dBi, 2 dB of cable loss and a receiver that needs −118 dBm. Find the received power and the margin. Is the margin still 15 dB at 28 km?", [
        ["Variables", "\\cH{P_t} = 10\\log_{10}20 = \\cH{13.0}\\ \\text{dBm}"],
        ["Path loss", "L_{fs} = 32.44 + 52.73 + 16.90 = 102.1\\ \\text{dB}"],
        ["Received", "\\cR{P_r} = \\cH{P_t} + \\cH{G_t} - L_{fs} - L_o + \\cH{G_r} - \\cH{L_r}", "\\cR{P_r} = 13 + 2 - 102.1 - 15 + 8 - 2 = \\cR{-96.1}"],
        ["Margin", "\\cR{M} = -96.1 - (-118) = \\cR{21.9}\\ \\text{dB}"],
        ["28 km", T("4 times the distance costs $20\\log_{10}4 = 12$ dB:"), "\\cR{M} = 21.9 - 12 = \\cR{9.9}\\ \\text{dB}, \\;\\text{less than 15 dB}"],
        ["ans", T("−96.1 dBm and 21.9 dB. At 28 km: no.")],
      ], DRAW(W("twoRoofs", { w: FW, h: 341, kind: "far", d: "7 km", n1: "dam", n2: "control room" }),
        budget([["$P_t$", 13], ["$G_t$", 2], ["$L_{fs}$", -102.1], ["$L_o$", -15], ["$G_r$", 8], ["$L_r$", -2]], { x: [-130, 40], ticks: [-100, -50, 0], rowh: 43, lw: 64, rw: 96, min: -118, minAt: "r", minRow: 1 }), { step: 4 }), { gap: 7 }),

      inClass(2, 1, 2, practice(P3, "Practice: a drone near a power station", "The pilot of a drone near a power station sends 100 mW at 2.4 GHz with an antenna of 0 dBi. A security receiver with an antenna of 12 dBi points at the pilot and measures −70 dBm. The path is clear. How far away is the pilot? What would the receiver measure from 5 km?", [
        ["Variables", "\\cH{P_t} = 10\\log_{10}100 = 20\\ \\text{dBm}"],
        ["Path loss", "L_{fs} = \\cH{P_t} + \\cH{G_t} + \\cH{G_r} - \\cH{P_r}", "L_{fs} = 20 + 0 + 12 - (-70) = 102\\ \\text{dB}"],
        ["Distance", "20\\log_{10}\\cT{d} = L_{fs} - 32.44 - 20\\log_{10}\\cT{f}", "20\\log_{10}\\cT{d} = 102 - 32.44 - 67.60 = 1.96", "\\cT{d} = 10^{\\,1.96/20} = \\cT{1.25}\\ \\text{km}"],
        ["At 5 km", T("5 km is 2 × 2 × 1.25 km, so 6 dB two times:"), "-70 - 6 - 6 = \\cR{-82}\\ \\text{dBm}"],
        ["ans", T("1.25 km. From 5 km: −82 dBm")],
      ], W("twoRoofs", { w: FW, h: 180, kind: "far", d: "?", n1: "receiver", n2: "pilot", note: "−70 dBm" }), { gap: 6 })),

      inClass(2, 2, 2, practice(P3, "Practice: a remote switch that fails in the rain", "The radio of a remote switch has a margin of 4 dB, but it needs 15 dB. It runs on a battery and has a rod antenna with 2 dBi. An engineer can (a) send four times the power, (b) use a Yagi with 12 dBi, or (c) remove 3 dB of cable loss. Choose, and give reasons.", [
        ["Needed", "15 - 4 = 11\\ \\text{dB more}"],
        ["(a)", T("$10\\log_{10}4 = 6$ dB, in one direction, and it empties the battery")],
        ["(b)", T("$12 - 2 = 10$ dB, in both directions")],
        ["(c)", T("3 dB, in both directions")],
        ["Margin", T("(b) and (c) together:"), "4 + 10 + 3 = \\cR{17}\\ \\text{dB}, \\;\\text{more than 15 dB}"],
        ["ans", T("(b) and (c): 17 dB in both directions, without more energy")],
      ], W("propScene", { kind: "switch", w: FW, h: 170, rod: true }), { gap: 9 })),

      /* ---------------- 4. Ground wave and sky wave ---------------- */
      divider(P4, { x: [0, 10], y: [0, 6.4], xaxis: "bottom", yaxisLine: false, curves: [{ f: (x) => 1.3 - 0.052 * (x - 5) ** 2, cls: "sd", fill: "fd", n: 200 }, { f: () => 6, cls: "s4 pl-thin", fill: "f4", base: 5.2, n: 2 }, { f: (x) => 5.2 - 1.09 * abs(x - 5), x: [1, 9], cls: "s2", n: 401 }, { f: (x) => 1.65 - 0.052 * (x - 5) ** 2 + 0.1 * sin(9 * x), x: [1.2, 4.6], cls: "s1 pl-thin", n: 400 }] }),

      concept(P4, "The ground wave", DEF([
        ["1", 0, "The ground guides the wave", "The wave makes currents in the ground. They hold it near the surface, so it follows the curve of the earth."],
        ["2", 1, "Low frequencies reach farthest", "At a higher frequency, the ground takes more of the power. Above about 3 MHz, the wave fades after a short distance."],
        ["3", 1, "The sea is better than dry land", "Salt water conducts well and takes little power. The antenna is vertical, because the ground short-circuits a horizontal field."],
      ], { rowh: 142, gap: 12 }), [W("wavePath", { kind: "ground", w: FW, h: 142 }),
        mini(142, { x: [0, 4], y: [0, 1.25], xaxis: "bottom", xlabel: "$d$", curves: [{ f: (x) => exp(-0.13 * x), cls: "s1" }, { f: (x) => exp(-1.5 * x), cls: "s1 pl-dash" }], labels: [[2, 0.82, "low frequency", "bl", "c1"], [1.15, 0.22, "high frequency", "bl", "c1"]] }),
        mini(142, { x: [0, 4], y: [0, 1.25], xaxis: "bottom", xlabel: "$d$", curves: [{ f: (x) => exp(-0.2 * x), cls: "s1" }, { f: (x) => exp(-1.2 * x), cls: "s1 pl-dash" }], labels: [[2.6, 0.7, "sea", "bl", "c1"], [1.2, 0.3, "dry land", "bl", "c1"]] })],
      { top: [T("An AM station near 1 MHz covers some hundred kilometres. The German time signal DCF77 at 77.5 kHz reaches about 2000 km. The graphs show the strength of the wave against the distance.")] }),

      concept(P4, "The ionosphere by day and by night", DEF([
        ["D", 2, "60 to 90 km high, only by day", "It takes the power of medium waves."],
        ["E", 4, "90 to 150 km high", "It is weak at night."],
        ["F", 4, "150 to 500 km high, by day and by night", "It sends waves of about 3 to 30 MHz back to the earth."],
        ["AM", 0, "Medium waves at night", "The D layer is gone. The wave returns from the F layer, and a station 1000 km away can be heard."],
      ], { gap: 14 }), [T("<b>By day</b>"), W("iono", { kind: "day", w: FW, h: 188 }), T("<b>By night</b>"), W("iono", { kind: "night", w: FW, h: 188 })],
      { top: [T("The <b>ionosphere</b> is a gas high above the earth. The light of the sun frees electrons from it.")] }),

      concept(P4, "Steep rays pass, flat rays return", [
        T("The electrons turn the wave a little on every kilometre. A flat ray needs a small turn to come back, a steep ray a large one."),
        DEF([
          ["$f_{\\text{crit}}$", 1, "Critical frequency", "The highest frequency that returns when it is sent straight up. It is measured with pulses."],
          ["1", 0, "Steep ray, with $f$ above $f_{\\text{crit}}$", "It passes into space."],
          ["2", 2, "The steepest ray that returns", "It lands at the <b>skip distance</b>."],
          ["3", 1, "Flat rays", "They return and land farther away."],
        ], { gap: 12 }),
        T("A higher frequency turns less, so fewer rays return."),
      ], [W("skipRays", { w: FW, h: 330 }), T("Green: the ground wave. Between its end and the skip distance, nothing arrives. This is the <b>skip zone</b>.")]),

      { kind: "visual", part: P4, title: "The skip distance grows with the frequency",
        blocks: [
          T("Rays leave the transmitter at many angles, over the true curve of the earth. The dashed rays pass into space. On the website, raise $f$ step by step: first all rays return, then a skip zone opens, and in the end no ray returns."),
          W("skyWave", { f: 14, fc: 7 }),
        ] },

      { kind: "concept", part: P4, title: "Choose the path of the wave",
        blocks: [TB(["", "Ground wave", "Sky wave", "Line of sight"], [
          ["Frequency", "Below about 3 MHz", "About 3 to 30 MHz", "Above about 30 MHz"],
          ["Distance", "Hundreds of kilometres", "Thousands of kilometres", "To the horizon, tens of kilometres"],
          ["Strengths", "Steady day and night, passes hills", "It needs no station on the way.", "Much bandwidth, small antennas, a steady signal"],
          ["Limits", "Tall masts, high power, little bandwidth", "It changes with the hour, the season and the sun. It has a skip zone.", "Hills, buildings and the curve of the earth stop it."],
          ["Use", "AM radio, time signals", "Ships, aircraft over the sea, shortwave radio", "Mobile phones, Wi-Fi, TV, SCADA, satellites"],
        ], { full: true, widths: [130, 310, 340, 340] }),
        T("Choose line of sight whenever a clear path or a repeater is possible. Choose the ground wave for one station that covers a whole region with speech. Choose the sky wave for a far station when no satellite and no cable can be used.")] },

      solved(P4, "Example: an AM station in the night", "An AM station at 1 MHz is heard well at a farm 60 km away, at any hour. A listener 900 km away hears it only at night. In the same nights, a village 250 km away hears a voice that becomes strong and weak every few minutes. Explain each of the three cases.", [
        ["60 km", T("The ground wave follows the earth. It does not depend on the sun, so it arrives at any hour.")],
        ["900 km", T("The ground wave is too weak. By day, the D layer takes the power of the sky wave. At night, this layer is gone, and the wave returns from the F layer.")],
        ["250 km", T("At night, both waves arrive. The F layer moves, so they sometimes add and sometimes cancel.")],
        ["ans", T("60 km: ground wave. 900 km: sky wave at night. 250 km: both")],
      ], plot({ h: 220, x: [-60, 1000], y: [0, 2.6], xaxis: "bottom", xticks: [[60, "60"], [250, "250"], [900, "900"]], yticks: [], grid: false, yaxisLine: false, xlabel: "km", pad: { l: 14, r: 56, t: 20, b: 42 }, dots: [[0, 0.45, "f2 s2"], [60, 0.45, "f1 s1"], [250, 0.45, "f1 s1"], [900, 0.45, "f1 s1"]], labels: [[-30, 0.75, "station", "bl", "c2"]] }), { gap: 6, labelw: 92 }),

      /* ---------------- 5. Line of sight ---------------- */
      divider(P5, { x: [0, 10], y: [0, 6], xaxis: "bottom", yaxisLine: false, curves: [{ f: (x) => 3 - 0.11 * (x - 6.2) ** 2, cls: "sd", fill: "fd", n: 300 }, { f: () => 3, x: [0.8, 9.2], cls: "s1", n: 2 }].concat([pole(0.8, 0.05, 3, "s2"), pole(9.2, 2.01, 3, "s2")]), dots: [[0.8, 3, "f2 s2"], [9.2, 3, "f2 s2"]] }),

      concept(P5, "The distance to the horizon", [
        T("Above about 30 MHz, a wave travels almost in a straight line. The curve of the earth ends the path at the <b>horizon</b>."),
        FL([
          ["Triangle", T("The line touches the earth, so the angle there is 90°.")],
          ["Pythagoras", "(R + \\cT{h})^2 = R^2 + \\cT{d}^2"],
          ["Expand", "R^2 + 2R\\cT{h} + \\cT{h}^2 = R^2 + \\cT{d}^2"],
          ["Subtract", "2R\\cT{h} + \\cT{h}^2 = \\cT{d}^2"],
          ["Leave out", T("For $h = 50$ m, $2Rh$ is $6 \\times 10^8$ m², but $h^2$ is only 2500 m². So leave out $h^2$.")],
        ], { labelw: 124, frag: false, gap: 9 }),
        KEY("\\cT{d} = \\sqrt{2R\\cT{h}}", { tone: "ans" }),
        T("The radius of the earth is $R = 6370$ km."),
      ], W("sightTriangle", { w: FW, h: 430 })),

      concept(P5, "The horizon in kilometres", [
        T("The equation $d = \\surd(2Rh)$ needs the same unit everywhere. Engineers want $d$ in km, but $h$ in metres."),
        FL([
          ["Height", T("$h$ metres are $h/1000$ kilometres.")],
          ["Insert", "\\cT{d} = \\sqrt{2 \\times 6370 \\times \\dfrac{\\cT{h}}{1000}} = \\sqrt{12.74\\,\\cT{h}}"],
          ["Root", "\\sqrt{12.74} = 3.57"],
        ], { labelw: 104, gap: 12, frag: false }),
        KEY("\\cT{d} = 3.57\\sqrt{\\cT{h}}\\ \\text{km}, \\qquad \\cT{h}\\ \\text{in m} \\qquad \\text{(straight line)}"),
        FL([
          ["100 m", "\\cT{d} = 3.57 \\times \\sqrt{100} = 3.57 \\times 10 = \\cT{35.7}\\ \\text{km}"],
          ["400 m", "\\cT{d} = 3.57 \\times \\sqrt{400} = 3.57 \\times 20 = \\cT{71.4}\\ \\text{km}"],
        ], { labelw: 104, gap: 12, num: 4, frag: false }),
        T("Four times the height gives only two times the distance. This is the horizon for light, which goes almost straight."),
      ], plot({ h: 400, x: [0, 450], y: [0, 84], xaxis: "bottom", xticks: [[0, "0"], [100, "100"], [400, "400"]], yticks: [[35.7, "35.7"], [71.4, "71.4"]], xlabel: "$h$ (m)", ylabel: "$d$ (km)", pad: { l: 66, r: 84, t: 34, b: 42 }, curves: [{ f: (x) => 3.57 * sqrt(x), cls: "s1", n: 600 }], dots: [[100, 35.7, "f1 s1"], [400, 71.4, "f1 s1"]] })),

      concept(P5, "The air bends the radio wave (1): the ray falls too", [
        T("The air near the ground is dense, and a wave is a little slower there. So the ray bends down and reaches farther than light. Example: a path of 100 km"),
        FL([
          ["Ground", T("From $d^2 = 2Rh$, the earth falls by"), "\\cT{h} = \\dfrac{\\cT{d}^2}{2R} = \\dfrac{100^2}{2 \\times 6370} = 0.785\\ \\text{km} = \\cT{785}\\ \\text{m}"],
          ["Ray", T("In normal air, the ray has 4 times the radius of the earth. So it falls by only one quarter of this:"), "785/4 = \\cT{196}\\ \\text{m}"],
          ["Between", T("The ground falls away from the ray by"), "785 - 196 = \\cT{589}\\ \\text{m}"],
        ], { labelw: 98, gap: 12, frag: false }),
        T("For a straight ray, the difference would be the full 785 m. So a bent ray can follow the earth for longer."),
      ], [W("bend", { kind: "real", w: FW, h: 210 }), T("The bending is drawn much larger than it is: 196 m on a path of 100 km.")]),

      concept(P5, "The air bends the radio wave (2): a larger earth", [
        T("Straight rays are easier to draw and to calculate. So keep the ray straight, and choose a larger earth that falls by the same 589 m."),
        FL([
          ["Radius", T("From $h = d^2/(2R)$, turned to $R$, with $h = 0.589$ km:"), "R = \\dfrac{\\cT{d}^2}{2\\cT{h}} = \\dfrac{100^2}{2 \\times 0.589} = 8490\\ \\text{km}"],
          ["Compare", T("With the real radius:"), "8490/6370 = 1.33 = \\tfrac{4}{3}"],
          ["Horizon", T("$h$ in metres, and $\\tfrac{4}{3} \\times 6370 = 8493$ km:"), "\\cT{d} = \\sqrt{2 \\times 8493 \\times \\cT{h}/1000} = \\sqrt{16.99\\,\\cT{h}}"],
        ], { labelw: 98, gap: 10, frag: false }),
        KEY("\\cT{d} = 4.12\\sqrt{\\cT{h}}\\ \\text{km}, \\qquad \\cT{h}\\ \\text{in m} \\qquad \\text{(radio)}", { tone: "ans" }),
        T("A mast of 100 m: $4.12 \\times 10 = 41.2$ km for radio, but only 35.7 km for light."),
      ], [W("bend", { kind: "real", w: FW, h: 196 }), W("bend", { kind: "model", w: FW, h: 172 }), T("The height of the ray above the ground is the same in both figures.")]),

      { kind: "visual", part: P5, title: "Two antennas see farther",
        blocks: [
          T("Each antenna has its own horizon. Two antennas can just see each other when the line between them touches the ground. The heights are drawn much larger than the distances. On the website, change both heights."),
          KEY("\\cT{d} = \\cT{d_1} + \\cT{d_2} = 4.12\\left(\\sqrt{\\cT{h_1}} + \\sqrt{\\cT{h_2}}\\right)\\ \\text{km}, \\qquad \\cT{h}\\ \\text{in m}"),
          W("horizon", { h1: 100, h2: 25, h: 230 }),
        ] },

      example(P5, "Example: the range of a TV station", "The antenna of a TV station stands <b class='c1'>320 m</b> above flat land. The antennas on the houses are <b class='c1'>8 m</b> high.", "the longest distance $d$", [
        ["Variables", "\\cT{h_1} = 320\\ \\text{m}, \\qquad \\cT{h_2} = 8\\ \\text{m}"],
        ["Equation", "\\cT{d} = 4.12\\left(\\sqrt{\\cT{h_1}} + \\sqrt{\\cT{h_2}}\\right)"],
        ["Substitute", "\\cT{d} = 4.12\\left(\\sqrt{320} + \\sqrt{8}\\right)"],
        ["Calculate", "\\cT{d} = 4.12\\,(17.89 + 2.83)", "\\cT{d} = 73.7 + 11.7 = \\cT{85.4}\\ \\text{km}"],
        ["ans", T("85.4 km. The small antenna on the house adds 11.7 km.")],
      ], W("horizonTowers", { w: FW, h: 230, ha: 120, hb: 34, x0: 88, x1: 60, top: 60, a: "320 m", b: "8 m", d1: "73.7 km", d2: "11.7 km" })),

      example(P5, "Example: is the mast high enough?", "The mast of a substation is <b class='c1'>36 m</b> high. A remote switch <b class='c1'>42 km</b> away has its antenna at <b class='c1'>10 m</b>. The land is flat.", "is it enough? If not, $h_1$", [
        ["Equation", "\\cT{d} = 4.12\\left(\\sqrt{\\cT{h_1}} + \\sqrt{\\cT{h_2}}\\right)"],
        ["Now", "\\sqrt{36} = 6, \\qquad \\sqrt{10} = 3.16", "\\cT{d} = 4.12\\,(6 + 3.16) = 37.7\\ \\text{km}, \\;\\text{less than 42 km}"],
        ["Turn", T("Divide by 4.12, and subtract $\\surd h_2$:"), "\\sqrt{\\cT{h_1}} = \\dfrac{\\cT{d}}{4.12} - \\sqrt{\\cT{h_2}} = \\dfrac{42}{4.12} - 3.16 = 7.03"],
        ["Square", "\\cT{h_1} = 7.03^2 = \\cT{49.4}\\ \\text{m}"],
        ["ans", T("36 m is too low. The mast must be at least 49.4 m high.")],
      ], [plot({ h: 310, x: [0, 70], y: [20, 52], xaxis: "bottom", xticks: [[36, "36"], [49.4, "49.4"]], yticks: [[37.7, "37.7"], [42, "42"]], xlabel: "$h_1$ (m)", ylabel: "$d$ (km)", pad: { l: 66, r: 92, t: 34, b: 42 }, curves: [{ f: (x) => 4.12 * (sqrt(x) + sqrt(10)), x: [3, 70], cls: "s1" }], dots: [[36, 37.75, "f1 s1"], [49.4, 42, "f3 s3"]] })], { gap: 12, show: [[0, 4]] }),

      example(P5, "Example: the power or the horizon? (1): a drone", "A drone at a height of <b class='c1'>120 m</b> sends video to a pilot at <b class='c1'>2 m</b>. The path loss may be <b>102 dB</b> at <b class='c1'>2.4 GHz</b>.", "what ends the range?", [
        ["Equation", "20\\log_{10}\\cT{d} = L_{\\max} - 32.44 - 20\\log_{10}\\cT{f}"],
        ["Power", "20\\log_{10}\\cT{d} = 102 - 32.44 - 67.60 = 1.96", "\\log_{10}\\cT{d} = 1.96/20 = 0.098", "\\cT{d} = 10^{\\,0.098} = \\cT{1.25}\\ \\text{km}"],
        ["Horizon", "\\cT{d} = 4.12\\,(\\surd120 + \\surd2) = 4.12\\,(10.95 + 1.41)", "\\cT{d} = \\cT{51}\\ \\text{km}"],
        ["ans", T("The power, at 1.25 km. An antenna with more gain helps. A higher flight does not.")],
      ], [W("horizonTowers", { w: FW, h: 190, ha: 110, hb: 16, x0: 84, x1: 60, top: 50, a: "120 m", b: "2 m" }), T("The smaller one of the two distances ends the range.")], { gap: 13 }),

      example(P5, "Example: the power or the horizon? (2): a remote switch", "A substation with an antenna at <b class='c1'>40 m</b> talks to a remote switch with an antenna at <b class='c1'>10 m</b>. The path loss may be <b>134 dB</b> at <b class='c1'>450 MHz</b>.", "what ends the range?", [
        ["Equation", "20\\log_{10}\\cT{d} = L_{\\max} - 32.44 - 20\\log_{10}\\cT{f}"],
        ["Power", "20\\log_{10}\\cT{d} = 134 - 32.44 - 53.06 = 48.5", "\\log_{10}\\cT{d} = 48.5/20 = 2.425", "\\cT{d} = 10^{\\,2.425} = \\cT{266}\\ \\text{km}"],
        ["Horizon", "\\cT{d} = 4.12\\,(\\surd40 + \\surd10) = 4.12\\,(6.32 + 3.16)", "\\cT{d} = \\cT{39}\\ \\text{km}"],
        ["ans", T("The horizon, at 39 km. A higher mast helps. More power does not.")],
      ], [W("horizonTowers", { w: FW, h: 190, ha: 90, hb: 40, x0: 84, x1: 70, top: 50, a: "40 m", b: "10 m" }), T("Low frequencies lose less on the path. So here the earth is the limit, not the power.")], { gap: 13 }),

      inClass(3, 1, 2, practice(P5, "Practice: a radio channel for two ships", "A coast station measures the ionosphere. It sends a pulse of 5 MHz straight up, and the echo comes back after 2 ms. A pulse of 7 MHz does not come back. How high is the layer? The station has channels at 4 MHz and at 12 MHz. Which channel suits a ship 100 km away, and which one suits a ship 2000 km away? The ground wave reaches neither ship.", [
        ["Height", T("The pulse goes up and down, so divide by 2:"), "h = \\dfrac{c\\,t}{2} = \\dfrac{3 \\times 10^8 \\times 0.002}{2} = \\cT{300}\\ \\text{km}"],
        ["Limit", T("$f_{\\text{crit}}$ lies between 5 and 7 MHz.")],
        ["100 km", T("A steep ray: 12 MHz passes into space, but 4 MHz returns.")],
        ["2000 km", T("A flat ray: 12 MHz returns. The D layer takes less of it than of 4 MHz.")],
        ["ans", T("300 km. Near: 4 MHz. Far: 12 MHz.")],
      ], plot({ h: 250, x: [0, 2200], y: [0, 420], xaxis: "bottom", xticks: [[100, "100"], [2000, "2000"]], yticks: [], grid: false, yaxisLine: false, xlabel: "km", pad: { l: 20, r: 56, t: 20, b: 42 }, curves: [{ f: () => 400, cls: "s4 pl-thin", fill: "f4", base: 330, n: 2 }], dots: [[0, 14, "f2 s2"], [100, 14, "f1 s1"], [2000, 14, "f1 s1"]], labels: [[1100, 365, "layer at ? km", "c", "c4"], [2060, 40, "ship", "br", "c1"], [150, 40, "ship", "bl", "c1"]] }), { gap: 8 })),

      inClass(3, 2, 2, practice(P5, "Practice: a repeater on a hill", "Two substations are 95 km apart on flat land. Each one has a mast of 25 m. Can they see each other? A company wants to put a repeater on a hill exactly in the middle. The hill is 30 m higher than the land. How high must the mast on the hill be?", [
        ["Equation", "\\cT{d} = 4.12\\left(\\sqrt{\\cT{h_1}} + \\sqrt{\\cT{h_2}}\\right)"],
        ["Direct", "\\cT{d} = 4.12\\,(5 + 5) = 41.2\\ \\text{km} < 95\\ \\text{km}"],
        ["One half", T("The repeater must reach $95/2 = 47.5$ km:"), "\\sqrt{\\cT{h_2}} = \\dfrac{47.5}{4.12} - \\sqrt{25} = 11.53 - 5 = 6.53"],
        ["Height", "\\cT{h_2} = 6.53^2 = 42.6\\ \\text{m above the land}"],
        ["Mast", "42.6 - 30 = \\cT{12.6}\\ \\text{m}"],
        ["ans", T("No. The mast on the hill needs at least 12.6 m.")],
      ], plot({ h: 230, x: [0, 95], y: [0, 70], xaxis: "bottom", xticks: [[0, "0"], [95, "95"]], yticks: [], grid: false, yaxisLine: false, xlabel: "km", pad: { l: 26, r: 56, t: 20, b: 42 }, curves: [{ f: (x) => 30 * exp(-Math.pow((x - 47.5) / 9, 2)), cls: "s3 pl-thin", fill: "f3", n: 300 }], stems: [{ x: [0, 95], y: [25, 25], cls: "2" }], labels: [[2, 27, "25 m", "bl", "c1"], [94, 27, "25 m", "br", "c1"], [47.5, 33, "30 m", "b", "c1"]] }), { gap: 10 })),

      /* ---------------- 6. Several paths ---------------- */
      divider(P6, { x: [0, 3], y: [-4.4, 1.6], xaxis: "bottom", yaxisLine: false, curves: [{ f: (t) => cos(TAU * t), cls: "s1" }, { f: (t) => 0.8 * cos(TAU * (t - 0.42)), cls: "s4" }, { f: (t) => -3 + cos(TAU * t) + 0.8 * cos(TAU * (t - 0.42)), cls: "s3" }] }),

      concept(P6, "Four effects of obstacles", DEF([
        ["1", 0, "Reflection", "A large surface, such as the ground, a wall or water, sends the wave back at the same angle."],
        ["2", 0, "Diffraction", "The wave bends around the edge of a hill or a roof. A low frequency bends more."],
        ["3", 0, "Scattering", "Leaves, rain drops and rough surfaces send small parts of the wave in all directions."],
        ["4", 0, "Absorption", "Walls, trees and rain turn a part of the wave into heat. They take more at a high frequency."],
      ], { rowh: 114, gap: 12 }), ["reflect", "diffract", "scatter", "absorb"].map((kind) => W("waveEffects", { kind, w: FW, h: 116 }))),

      (() => {
        const row = (x, name) => mini(130, { x: [0, 2.4], y: [-2.1, 2.9], curves: [{ f: (t) => cos(TAU * t), cls: "s1 pl-thin" }, { f: (t) => 0.8 * cos(TAU * (t - x)), cls: "s4 pl-thin" }, { f: (t) => cos(TAU * t) + 0.8 * cos(TAU * (t - x)), cls: "s3" }], labels: name ? [[0.05, 3.05, name, "tl"]] : [] });
        return concept(P6, "A second path brings a second wave", DEF([
          ["$\\lambda$", 4, "33 cm longer, one wavelength: they add", "One full turn. A peak meets a peak: $1 + 0.8 = 1.8$<br>(constructive interference)."],
          ["$\\lambda/4$", 4, "8 cm longer, a quarter: in between", "A quarter of a turn is a right angle: $\\surd(1^2 + 0.8^2) = 1.28$."],
          ["$\\lambda/2$", 4, "17 cm longer, half a wavelength: they cancel", "Half a turn. A peak meets a valley: $1 - 0.8 = 0.2$<br>(destructive interference)."],
        ], { rowh: 118, gap: 12 }), [row(1, "<span class='c1'>direct</span>, <span class='c4'>second</span>, <span class='c3'>sum</span>"), row(0.25), row(0.5)],
        { top: [T("A second wave comes over a wall, the ground or water. The <b>path difference</b> $\\Delta\\ell$ decides what it does. Example: 900 MHz, so $\\lambda = 3 \\times 10^8/(9 \\times 10^8) = 0.333$ m. The second wave has 80% of the amplitude.")],
          bottom: [T("Each wavelength of path difference is one full turn: $\\Delta\\phi = 360^\\circ \\times \\Delta\\ell/\\lambda$.")] });
      })(),

      concept(P6, "A reflection turns the wave upside down", [
        DEF([
          ["1", 0, "Metal allows no electric field along its surface", "Metal is a conductor. A field along it moves the electrons, until their own field cancels it."],
          ["2", 4, "So the reflected wave has the opposite sign", "Only then is the sum at the surface zero: $+1 - 1 = 0$."],
          ["3", 3, "The opposite sign is half a turn more", "Water and flat ground do the same when the wave arrives at a small angle."],
        ], { gap: 12 }),
        T("So a reflected wave gets half a turn at the wall, before the path difference is counted."),
      ], [
        plot({ h: 330, x: [-2, 0.3], y: [-2, 2.2], xaxis: "zero", xticks: [], yticks: [], yaxisLine: false, grid: false, xlabel: "", pad: { l: 10, r: 20, t: 14, b: 14 },
          curves: [{ f: () => 1.8, x: [0, 0.16], n: 2, cls: "sd pl-thin", fill: "fd", base: -1.8 }, { f: (x) => cos(TAU * x - 1.05), x: [-2, 0], cls: "s1", n: 500 }, { f: (x) => -cos(TAU * x + 1.05), x: [-2, 0], cls: "s4", n: 500 }, { f: (x) => cos(TAU * x - 1.05) - cos(TAU * x + 1.05), x: [-2, 0], cls: "s3 pl-dash", n: 500 }], dots: [[0, 0.5, "f1 s1"], [0, -0.5, "f4 s4"], [0, 0, "f3 s3"]], labels: [[0.08, 1.85, "metal", "b", "dim"]] }),
        T("One moment in time: <span class='c1'>the wave to the wall</span>, <span class='c4'>the reflected wave</span> and <span class='c3'>their sum</span>. At the wall, the sum is always 0."),
      ]),

      (() => {
        const row = (x, name) => mini(168, { x: [0, 2.4], y: [-2.1, 3.1], curves: [{ f: (t) => cos(TAU * t), cls: "s1 pl-thin" }, { f: (t) => -0.8 * cos(TAU * (t - x)), cls: "s4 pl-thin" }, { f: (t) => cos(TAU * t) - 0.8 * cos(TAU * (t - x)), cls: "s3" }], labels: [[0.05, 3.25, name, "tl"]] });
        return concept(P6, "Count the turns after a reflection", [
          T("Each wavelength of path difference is one turn. A reflection on metal, water or flat ground adds half a turn:"),
          KEY("\\text{turns} = \\dfrac{\\Delta\\ell}{\\cT{\\lambda}} + 0.5", { tone: "ans" }),
          T("900 MHz with $\\lambda = 33.3$ cm, as on the slides before, but now over a metal wall:"),
          FL([
            ["33.3 cm", T("One wavelength more. Half a turn is left over:"), "33.3/33.3 + 0.5 = 1.5\\ \\text{turns}", "1 - 0.8 = 0.2, \\;\\text{the waves cancel}"],
            ["16.7 cm", T("Half a wavelength more. Nothing is left over:"), "16.7/33.3 + 0.5 = 1\\ \\text{turn}", "1 + 0.8 = 1.8, \\;\\text{the waves add}"],
          ], { labelw: 104, gap: 12, frag: false }),
          T("Full turns do not count. The metal wall exchanges the two cases."),
        ], [
          row(1, "33.3 cm: <span class='c1'>direct</span>, <span class='c4'>reflected</span>, <span class='c3'>sum</span>"), row(0.5, "16.7 cm: <span class='c1'>direct</span>, <span class='c4'>reflected</span>, <span class='c3'>sum</span>"),
        ]);
      })(),

      { kind: "visual", part: P6, title: "The sum against the path difference",
        blocks: [
          T("Left: the direct wave has the amplitude 1. Right: the amplitude of the sum for every path difference. It is largest at whole wavelengths and smallest halfway between them. The half turn of a metal wall is not in this figure. On the website, change $\\Delta\\ell$ and the amplitude $a_2$ of the second wave."),
          W("twoPath", { x: 0.4, a: 0.8 }),
        ] },

      example(P6, "Example: a smart meter beside a metal wall", "A gateway gets the wave of a meter at <b class='c1'>900 MHz</b> directly over <b class='c1'>40.0 m</b>, and over a metal wall after <b class='c4'>41.5 m</b>. The second wave has <b class='c4'>70%</b> of the amplitude.", "do they add?", [
        ["Variables", "\\Delta\\ell = 41.5 - 40.0 = 1.5\\ \\text{m}", "\\cT{\\lambda} = \\dfrac{3 \\times 10^8}{9 \\times 10^8} = \\cT{0.333}\\ \\text{m}"],
        ["Turns", T("The metal wall adds half a turn:"), "\\dfrac{\\Delta\\ell}{\\cT{\\lambda}} + 0.5 = \\dfrac{1.5}{0.333} + 0.5 = 4.5 + 0.5 = \\cS{5}"],
        ["Amplitude", T("Five full turns: the waves add."), "\\cR{A} = 1 + 0.7 = \\cR{1.7}"],
        ["In dB", "20\\log_{10}1.7 = \\cR{4.6}\\ \\text{dB}"],
        ["ans", T("They add: +4.6 dB")],
      ], [W("twoPaths", { w: FW, h: 210, wall: "metal wall", l1: "40.0 m", l2: "41.5 m", dx: 78 }), T("When $\\Delta\\ell$ changes by $\\lambda/2 = 17$ cm, the waves cancel: $20\\log_{10}(1 - 0.7) = -10.5$ dB.")], { gap: 9 }),

      { kind: "visual", part: P6, title: "Fading: the power changes with the place",
        blocks: [
          T("In a city or a building, waves arrive from all sides. A receiver that moves goes through strong and weak places. This is <b>fading</b>. The figure shows the power along a path of five wavelengths. The weak places are only a part of a wavelength apart. On the website, choose the waves and a second antenna."),
          W("fading", { mode: "many", div: false }),
        ] },

      solved(P6, "Example: eight centimetres", "A smart meter with a metal cabinet behind it sends at 920 MHz. The gateway receives −98 dBm, but it needs −95 dBm. The wave that comes back from the cabinet has 80% of the amplitude of the direct wave, and at this place the two cancel. A technician moves the meter 8 cm towards the cabinet, and the link works. Explain why. How strong can the signal become?", [
        ["Variables", "\\cT{\\lambda} = \\dfrac{3 \\times 10^8}{920 \\times 10^6} = 0.326\\ \\text{m}, \\quad \\dfrac{\\cT{\\lambda}}{4} = \\cT{8.2}\\ \\text{cm}"],
        ["Path", T("The path over the cabinet is 8 cm shorter, and the direct path 8 cm longer. So $\\Delta\\ell$ changes by 16 cm, about $\\lambda/2$.")],
        ["Amplitude", T("Before: $1 - 0.8 = 0.2$. Now: $1 + 0.8 = 1.8$")],
        ["Power", "20\\log_{10}\\dfrac{1.8}{0.2} = 20\\log_{10}9 = 19.1\\ \\text{dB more}", "-98 + 19.1 = \\cR{-78.9}\\ \\text{dBm}"],
        ["ans", T("Now the waves add: up to −78.9 dBm.")],
      ], W("twoPaths", { kind: "behind", w: FW, h: 200 }), { gap: 7 }),

      concept(P6, "The margin that fading needs", [
        T("Many reflected waves arrive with random phases, without a direct wave. Statistics give the part $p$ of the time in which the power is more than $M$ decibels below its average:"),
        KEY("p \\approx \\dfrac{1}{10^{\\,\\cR{M}/10}}"),
        DEF([
          ["10", 3, "10 dB: the link fails 10% of the time", "$1/10^{\\,10/10} = 1/10$, or 144 minutes per day"],
          ["20", 3, "20 dB: the link fails 1% of the time", "$1/10^{\\,20/10} = 1/100$, or 14 minutes per day"],
          ["30", 3, "30 dB: the link fails 0.1% of the time", "$1/10^{\\,30/10} = 1/1000$, or 1.4 minutes per day"],
        ], { gap: 10 }),
        T("A link with a clear direct path fades much less."),
      ], [plot({ h: 330, x: [0, 34], y: [-3.4, 0.2], xaxis: "bottom", xticks: [0, 10, 20, 30], yticks: [[0, "100%"], [-1, "10%"], [-2, "1%"], [-3, "0.1%"]], xlabel: "$M$ (dB)", ylabel: "time below $P_{\\min}$", pad: { l: 80, r: 104, t: 40, b: 42 }, curves: [{ f: (x) => log10(1 - exp(-Math.pow(10, -x / 10))), cls: "s3" }], dots: [10, 20, 30].map((x) => [x, log10(1 - exp(-Math.pow(10, -x / 10))), "f3 s3"]) }), T("One day has $24 \\times 60 = 1440$ minutes.")]),

      { kind: "concept", part: P6, title: "Choose a remedy against fading",
        blocks: [TB(["Remedy", "Strengths", "Limits", "Typical use"], [
          ["More margin: gain or power", "Simple. It also helps in rain.", "20 to 30 dB more are expensive.", "Fixed SCADA links"],
          ["Two antennas, $\\lambda/2$ apart: the receiver takes the stronger signal", "They are rarely weak at the same time.", "Space, a second receiver", "Base stations, cars, Wi-Fi"],
          ["Another frequency: another $\\lambda$ moves the weak place", "No second antenna", "A second channel must be free.", "Bluetooth, microwave links"],
          ["OFDM: many narrow carriers, and only a few of them are weak", "High bit rates over many paths", "A complex receiver", "Wi-Fi, 4G and 5G, digital TV"],
        ], { full: true, widths: [400, 270, 230, 220] }),
        T("OFDM is orthogonal frequency-division multiplexing. Choose more margin for two fixed stations with a low bit rate. Choose two antennas or another frequency when a station moves. Choose OFDM for a high bit rate over many paths.")] },

      /* ---------------- 7. Fresnel zone ---------------- */
      divider(P7, { x: [0, 10], y: [-4, 2.6], xaxis: "bottom", yaxisLine: false, curves: [{ f: (x) => 1.4 * sqrt(Math.max(0, 1 - ((x - 5) / 4.2) ** 2)), x: [0.8, 9.2], cls: "s1 pl-thin", fill: "f1", n: 500 }, { f: (x) => -1.4 * sqrt(Math.max(0, 1 - ((x - 5) / 4.2) ** 2)), x: [0.8, 9.2], cls: "s1 pl-thin", fill: "f1", n: 500 }, { f: () => 0, x: [0.8, 9.2], cls: "s1", n: 2 }, pole(0.8, -4, 0, "s2"), pole(9.2, -4, 0, "s2"), { f: (x) => -4 + 2.9 * exp(-Math.pow((x - 4.2) / 0.9, 2)), cls: "s3", fill: "f3", base: -4, n: 300 }], dots: [[0.8, 0, "f2 s2"], [9.2, 0, "f2 s2"]] }),

      concept(P7, "A wave needs space around the line", DEF([
        ["$d$", 1, "The direct path", "The line of sight from one antenna to the other: $d = d_1 + d_2$"],
        ["+", 4, "A path beside the line", "Waves over a point near the line also reach the receiver. This way is a little longer."],
        ["$\\lambda/2$", 1, "The first Fresnel zone", "All points for which the way is at most $\\lambda/2$ longer. The waves through this zone help the direct wave."],
        ["$r_1$", 2, "Its radius", "It is 0 at the antennas and largest in the middle."],
      ], { gap: 14 }), [W("fresnelZone", { w: FW, h: 260, b: 88, at: 0.36, top: "way = $d + \\lambda/2$" }), T("The height of the zone is drawn much larger than its length."), T("An object in the zone takes away a part of these waves, even when it does not touch the line of sight.")],
      { top: [T("The power does not travel along a thin line. It needs a wide region around the line.")] }),

      concept(P7, "How much longer is the way beside the line?", [
        T("Take a point at the height $r_1$ above the line. First look only at the left side, from the antenna to this point."),
        FL([
          ["Triangle", T("The way is a little longer than $d_1$. Call the extra length $\\delta$, and use Pythagoras:"), "(\\cT{d_1} + \\delta)^2 = \\cT{d_1}^2 + \\cH{r_1}^2"],
          ["Expand", "\\cT{d_1}^2 + 2\\cT{d_1}\\delta + \\delta^2 = \\cT{d_1}^2 + \\cH{r_1}^2"],
          ["Subtract", T("$d_1^2$ stands on both sides:"), "2\\cT{d_1}\\delta + \\delta^2 = \\cH{r_1}^2"],
          ["Leave out", T("$\\delta$ is some centimetres, so $\\delta^2$ is very small:"), "2\\cT{d_1}\\delta = \\cH{r_1}^2"],
          ["Divide", "\\delta = \\dfrac{\\cH{r_1}^2}{2\\cT{d_1}}"],
        ], { labelw: 122, gap: 10, frag: false }),
        T("The right side gives the same with $d_2$."),
      ], [W("fresnelZone", { w: FW, h: 200, b: 74, at: 0.5 }),
        T("Example: $d_1 = 5000$ m and $r_1 = 17.7$ m"),
        M(["\\delta = \\dfrac{17.7^2}{2 \\times 5000} = 0.031\\ \\text{m}", "\\delta^2 = 0.001\\ \\text{m}^2, \\;\\text{but } 2d_1\\delta = 313\\ \\text{m}^2"], { style: { paddingLeft: "0" } }),
        T("A way over a point 17.7 m above the line is only 3 cm longer."),
      ]),

      concept(P7, "The radius of the first Fresnel zone", [
        FL([
          ["Two sides", T("Both sides together are $\\lambda/2$ longer:"), "\\dfrac{\\cH{r_1}^2}{2\\cT{d_1}} + \\dfrac{\\cH{r_1}^2}{2\\cT{d_2}} = \\dfrac{\\cT{\\lambda}}{2}"],
          ["Times 2", "\\dfrac{\\cH{r_1}^2}{\\cT{d_1}} + \\dfrac{\\cH{r_1}^2}{\\cT{d_2}} = \\cT{\\lambda}"],
          ["Join", "\\cH{r_1}^2 \\cdot \\dfrac{\\cT{d_1} + \\cT{d_2}}{\\cT{d_1}\\cT{d_2}} = \\cT{\\lambda}"],
          ["Root", T("Multiply by $d_1d_2$, divide by $d_1 + d_2$, and take the root:")],
        ], { labelw: 128, frag: false, gap: 12 }),
        KEY("\\cH{r_1} = \\sqrt{\\dfrac{\\cT{\\lambda}\\,\\cT{d_1}\\,\\cT{d_2}}{\\cT{d_1} + \\cT{d_2}}}", { tone: "ans" }),
        T("All lengths are in metres. With $f$ in GHz, $\\lambda = 3 \\times 10^8/(f \\times 10^9) = 0.3/f$. A lower frequency has a longer wave and needs a wider zone."),
      ], [T("In the middle of a link of 10 km:"), M("\\dfrac{\\cT{d_1d_2}}{\\cT{d_1 + d_2}} = \\dfrac{5000 \\times 5000}{10\\,000} = 2500\\ \\text{m}", { style: { paddingLeft: "0" } }),
        DEF([
          ["0.45", 1, "GHz, $\\lambda = 0.3/0.45 = 0.667$ m", "$r_1 = \\surd(0.667 \\times 2500) = 41$ m"],
          ["2.4", 1, "GHz, $\\lambda = 0.3/2.4 = 0.125$ m", "$r_1 = \\surd(0.125 \\times 2500) = 17.7$ m"],
          ["5.8", 1, "GHz, $\\lambda = 0.3/5.8 = 0.0517$ m", "$r_1 = \\surd(0.0517 \\times 2500) = 11$ m"],
        ], { gap: 10 }), W("fresnelZone", { w: FW, h: 170, b: 66, at: 0.5 })]),

      concept(P7, "Keep 60% of the zone free", DEF([
        ["60%", 3, "The clearance is $0.6\\,r_1$ or more", "Almost nothing is lost. This is the rule for every fixed link."],
        ["0", 2, "The obstacle touches the line", "It takes away half of the wave: half of the amplitude, a quarter of the power. The loss is $10\\log_{10}4 = 6$ dB."],
        ["$-r_1$", 2, "The obstacle is $r_1$ above the line", "Only the bent wave arrives. The loss is about 16 dB."],
      ], { rowh: 132, gap: 12 }), [[0.6, "loss 0 dB"], [0, "loss 6 dB"], [-1, "loss 16 dB"]].map(([q, text]) => W("fresnelRow", { w: FW, h: 136, q, text, b: 40, at: q < 0 ? 0.56 : 0.42 })),
      { top: [T("The <b>clearance</b> is the height of the line above the obstacle. The dashed curve is at $0.6\\,r_1$.")],
        bottom: [T("The losses are calculated for an obstacle with a sharp upper edge.")] }),

      { kind: "visual", part: P7, title: "An obstacle under a link",
        blocks: [
          T("Two masts of 30 m stand 4 km apart. The orange line is the clearance. On the website, raise the obstacle, move it, and change the frequency: the zone of 450 MHz is wide, and the zone of 5.8 GHz is narrow."),
          W("fresnel", { f: 2400, h: 22, x: 1 }),
        ] },

      example(P7, "Example: a water tank under a link", "Two antennas at <b class='c1'>28 m</b> are <b class='c1'>6 km</b> apart. A water tank of <b class='c1'>21 m</b> stands <b class='c1'>2 km</b> from one of them. The link can use <b class='c1'>5.8 GHz</b> or <b class='c1'>2.4 GHz</b>.", "is the 60% rule met?", [
        ["Variables", T("Clearance: $28 - 21 = 7$ m"), "\\cT{\\lambda} = 0.3/5.8 = 0.0517\\ \\text{m}, \\quad 0.3/2.4 = 0.125\\ \\text{m}", "\\cT{d_1d_2} = 2000 \\times 4000 = 8 \\times 10^6\\ \\text{m}^2"],
        ["Equation", "\\cH{r_1} = \\sqrt{\\dfrac{\\cT{\\lambda}\\cT{d_1}\\cT{d_2}}{\\cT{d_1} + \\cT{d_2}}}, \\qquad \\text{clearance} \\ge 0.6\\,\\cH{r_1}"],
        ["5.8 GHz", "\\cH{r_1} = \\surd(0.0517 \\times 8 \\times 10^6/6000) = 8.3\\ \\text{m}", "0.6 \\times 8.3 = \\cH{5.0}\\ \\text{m} < 7\\ \\text{m}"],
        ["2.4 GHz", "\\cH{r_1} = \\surd(0.125 \\times 8 \\times 10^6/6000) = 12.9\\ \\text{m}", "0.6 \\times 12.9 = \\cH{7.7}\\ \\text{m} > 7\\ \\text{m}"],
        ["ans", T("Yes at 5.8 GHz, but no at 2.4 GHz")],
      ], [plot({ h: 300, x: [0, 6], y: [0, 52], xaxis: "bottom", xticks: [0, 2, 6], yticks: [[21, "21"], [28, "28"]], xlabel: "km", ylabel: "height (m)", pad: { l: 52, r: 62, t: 34, b: 42 },
        curves: [1, -1].flatMap((s) => [[2.4e9, "s4 pl-thin"], [5.8e9, "s1 pl-thin"]].map(([f, cls]) => ({ f: (x) => 28 + s * sqrt(3e8 / f * x * (6 - x) * 1000 / 6), cls, n: 500 }))).concat([flat(28, 0, 6, "s0"), { f: () => 21, x: [1.82, 2.18], n: 2, cls: "s0", fill: "fd", base: 0 }]), dots: [[0, 28, "f2 s2"], [6, 28, "f2 s2"]] }),
        T("The zones: <span class='c4'>2.4 GHz</span> and <span class='c1'>5.8 GHz</span>")], { gap: 7, show: [[0, 3], [1, 3]] }),

      QUICK(P7, "horizon, Fresnel zone and second path", [
        ["Two antennas stand 49 m and 16 m above flat land. Find the longest line of sight.", "\\cT{d} = 4.12\\big(\\sqrt{49} + \\sqrt{16}\\big) = 4.12(7 + 4)", "= 4.12 \\times 11 = \\cT{45.3}\\ \\text{km}"],
        ["A link of 4 km works at 3 GHz. Find the radius of the first Fresnel zone in the middle.", "\\cT{\\lambda} = \\dfrac{3 \\times 10^8}{3 \\times 10^9} = 0.1\\ \\text{m}, \\quad \\cT{d_1 = d_2 = 2000}\\ \\text{m}", "\\cH{r_1} = \\sqrt{\\dfrac{0.1 \\times 2000 \\times 2000}{4000}} = \\sqrt{100} = \\cH{10}\\ \\text{m}"],
        ["A tree in the middle of this link ends 7 m below the line. Is this enough?", "0.6\\,\\cH{r_1} = 0.6 \\times 10 = \\cH{6}\\ \\text{m}", T("Yes, 7 m is more than 6 m.")],
        ["At 1 GHz, a metal wall gives a second path that is 0.9 m longer. Do the waves add or cancel?", "\\cT{\\lambda} = 0.3\\ \\text{m}, \\qquad \\dfrac{0.9}{0.3} = 3\\ \\text{turns}", T("The metal adds half a turn: $3 + 0.5 = 3.5$ turns. They cancel.")],
      ]),

      inClass(4, 1, 2, practice(P7, "Practice: three links with fading", "Choose a remedy for each link, and give reasons. (a) A radio on a pole reports the current of a feeder. When the rice fields around it are under water, its power falls by 12 dB for some weeks. (b) A radio in the car of a repair team loses single words while the car moves. (c) A camera in a steel workshop sends 100 Mb/s, and many reflections arrive with different delays.", [
        ["", T("<b>More margin</b>, for example a Yagi. Both stations stand still, the loss is known, and the bit rate is low.")],
        ["", T("<b>Two antennas</b> on the roof, at least $\\lambda/2$ apart. The car drives through weak places, and both antennas are rarely in one.")],
        ["", T("<b>OFDM.</b> It carries a high bit rate, and only a few of its narrow carriers are weak.")],
      ], [scene("reflect", 114), scene("team", 118), W("waveEffects", { kind: "scatter", w: FW, h: 104 })], { labelw: 0, letters: true, rowh: 108, gap: 8 })),

      inClass(4, 2, 2, practice(P7, "Practice: a tree that grows", "A 5.8 GHz link connects a control building with a switchyard 3 km away. Both antennas are 20 m above flat ground. A tree stands 1 km from the building. It is 13 m high now and grows 0.8 m per year. For how many years does the link keep 60% of the first Fresnel zone free?", [
        ["Variables", "\\cT{\\lambda} = \\dfrac{c}{\\cT{f}} = \\dfrac{3 \\times 10^8}{5.8 \\times 10^9} = 0.0517\\ \\text{m}", "\\cT{d_1d_2} = 1000 \\times 2000 = 2 \\times 10^6\\ \\text{m}^2"],
        ["Equation", "\\cH{r_1} = \\sqrt{\\dfrac{\\cT{\\lambda}\\cT{d_1}\\cT{d_2}}{\\cT{d_1} + \\cT{d_2}}}"],
        ["Substitute", "\\cH{r_1} = \\surd(0.0517 \\times 2 \\times 10^6/3000) = 5.87\\ \\text{m}"],
        ["Limit", "\\text{tree} \\le 20 - 0.6 \\times 5.87 = \\cT{16.5}\\ \\text{m}"],
        ["Time", "(16.5 - 13)/0.8 = \\cT{4.4}\\ \\text{years}"],
        ["ans", T("About 4 years. Then cut the tree.")],
      ], plot({ h: 260, x: [0, 3], y: [0, 26], xaxis: "bottom", xticks: [0, 1, 3], yticks: [[13, "13"], [20, "20"]], xlabel: "km", ylabel: "height (m)", pad: { l: 52, r: 62, t: 34, b: 42 }, curves: [flat(20, 0, 3, "s1"), { f: (x) => 13 * sqrt(Math.max(0, 1 - ((x - 1) / 0.13) ** 2)), x: [0.87, 1.13], n: 200, cls: "s3 pl-thin", fill: "f3" }], dots: [[0, 20, "f2 s2"], [3, 20, "f2 s2"]] }), { gap: 10 })),

      /* ---------------- 8. Chapter review and homework ---------------- */
      divider(P8, { x: [0, 10], y: [0, 6], xaxis: "bottom", yaxisLine: false, curves: [{ f: (x) => 2.4 - 0.07 * (x - 5) ** 2, cls: "sd", fill: "fd", n: 300 }, pole(1, 1.28, 3.6, "s2"), pole(9, 1.28, 3.6, "s2"), { f: () => 3.6, x: [1, 9], cls: "s1", n: 2 }, { f: (x) => 3.6 - 1.2 * (1 - abs(x - 5) / 4), x: [1, 9], cls: "s4 pl-dash", n: 401 }, { f: () => 5.8, cls: "s4 pl-thin", fill: "f4", base: 5.1, n: 2 }], dots: [[1, 3.6, "f2 s2"], [9, 3.6, "f2 s2"]] }),

      { kind: "summary", part: P8, title: "Summary",
        cols: [[
          DEF([
            ["1", 2, "Antennas and radiated power", "Gain sends more power in one direction. $\\text{EIRP} = P_t - L_t + G_t$."],
            ["2", 1, "Free space", "Double distance or frequency: 6 dB more loss. Ten times: 20 dB more."],
            ["3", 3, "The link budget", "Gains minus losses give $P_r$. The margin is $P_r - P_{\\min}$."],
            ["4", 0, "Ground wave and sky wave", "Below 3 MHz along the ground, 3 to 30 MHz back from the ionosphere"],
          ], { gap: 14 }),
        ], [
          DEF([
            ["5", 1, "Line of sight", "$\\surd(2Rh)$ to the horizon. With the air of the earth, $4.12\\surd h$ km."],
            ["6", 4, "Several paths", "Whole wavelengths of path difference add, half wavelengths cancel. Metal and water add half a turn. This causes fading."],
            ["7", 1, "Fresnel zone", "60% of the radius $r_1$ must be free of obstacles."],
          ], { gap: 14 }),
        ]] },

      { kind: "formulas", part: P8, title: "Key formulas (1): power",
        cols: [[
          KEY("\\cH{S} = \\dfrac{\\text{EIRP}}{4\\pi\\cT{d}^2}, \\qquad \\cH{P_r} = \\cH{S}\\,\\cT{A_e}"),
          KEY("\\cT{A_e} = \\cH{G_r}\\,\\dfrac{\\cT{\\lambda}^2}{4\\pi}"),
          KEY("\\cR{P_r} = \\cH{P_tG_tG_r}\\left(\\dfrac{\\cT{\\lambda}}{4\\pi\\cT{d}}\\right)^2"),
          KEY("\\cH{G}_{\\text{dBi}} = 10\\log_{10}\\cH{G} = \\cH{G}_{\\text{dBd}} + 2.15"),
        ], [
          KEY("\\text{EIRP} = \\cH{P_t} - \\cH{L_t} + \\cH{G_t}"),
          KEY("L_{fs} = 32.44 + 20\\log_{10}\\cT{f_{\\text{MHz}}} + 20\\log_{10}\\cT{d_{\\text{km}}}"),
          KEY("\\cR{P_r} = \\text{EIRP} - L_{fs} - L_o + \\cH{G_r} - \\cH{L_r}"),
          KEY("\\cR{M} = \\cH{P_r} - \\cH{P_{\\min}}"),
          KEY("20\\log_{10}\\cT{d_{\\text{km}}} = L_{\\max} - 32.44 - 20\\log_{10}\\cT{f_{\\text{MHz}}}"),
        ]] },

      { kind: "formulas", part: P8, title: "Key formulas (2): the path",
        cols: [[
          KEY("\\text{any planet: } \\cT{d} = \\sqrt{2R\\cT{h}} \\;\\;\\text{(all in m)}"),
          KEY("\\text{earth: } \\cT{d_{\\text{km}}} = 4.12\\left(\\sqrt{\\cT{h_1}} + \\sqrt{\\cT{h_2}}\\right)"),
          KEY("\\cH{r_1} = \\sqrt{\\dfrac{\\cT{\\lambda}\\cT{d_1}\\cT{d_2}}{\\cT{d_1} + \\cT{d_2}}}"),
          KEY("\\text{clearance} \\ge 0.6\\,\\cH{r_1}"),
        ], [
          KEY("\\cS{\\Delta\\phi} = 360^\\circ \\times \\dfrac{\\Delta\\ell}{\\cT{\\lambda}}, \\qquad \\cT{\\lambda} = \\dfrac{c}{\\cT{f}}"),
          KEY("\\text{metal, water: } \\; \\text{turns} = \\dfrac{\\Delta\\ell}{\\cT{\\lambda}} + 0.5"),
          KEY("\\text{whole turns: add}, \\qquad \\text{half a turn: cancel}"),
          KEY("\\text{fading: } p \\approx 1/10^{\\,\\cR{M}/10}"),
        ]] },

      { kind: "terms", part: P8, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["isotropic antenna", "an ideal antenna that sends the same power in every direction"],
          ["gain, in dBi", "the strongest power density, compared with an isotropic antenna"],
          ["beamwidth", "the angle between the two directions with half of the largest power"],
          ["polarization", "the direction of the electric field of a wave"],
          ["EIRP", "the power that an isotropic antenna would need for the same wave"],
          ["effective area", "the area of the wave whose power a receiving antenna collects"],
          ["free-space path loss", "the loss between two isotropic antennas with a clear path"],
          ["sensitivity $P_{\\min}$", "the smallest power that gives a receiver a good signal"],
          ["link margin", "the received power minus the sensitivity, in dB"],
        ], { full: true, widths: [340, null] })] },

      { kind: "terms", part: P8, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["ground wave", "a wave that follows the surface of the earth, below about 3 MHz"],
          ["sky wave", "a wave that returns from the ionosphere, about 3 to 30 MHz"],
          ["critical frequency", "the highest frequency that returns when it is sent straight up"],
          ["skip zone", "the region between the ground wave and the first sky wave"],
          ["radio horizon", "the longest line of sight over the curve of the earth"],
          ["path difference", "the length of the second path minus the length of the first one"],
          ["interference of two waves", "constructive: they add; destructive: they cancel"],
          ["fading", "changes of the received power with the place or with time"],
          ["first Fresnel zone", "all points whose way is at most $\\lambda/2$ longer than the direct path"],
        ], { full: true, widths: [340, null] })] },

      { kind: "review", part: P8, title: "Review questions",
        blocks: [L([
          "The air takes almost no power at 900 MHz. Why does the path loss still grow with the frequency?",
          "Why is a better antenna at a battery radio often a better choice than more power?",
          "Why is a far AM station heard at night, but not at noon?",
          "Why do two antennas on the earth reach farther than two of the same height on the moon?",
          "A receiver at 450 MHz moves by 17 cm, and a weak signal becomes strong. Why?",
          "A tree stands 3 m below the line of sight and still weakens the link. Why?",
        ], { ordered: true })],
        answer: [L([
          "An antenna with the same gain has the area $G\\lambda^2/(4\\pi)$. A shorter wave gives a smaller area.",
          "It helps in both directions and needs no energy.",
          "At noon the D layer takes the sky wave. At night, the wave returns from the F layer.",
          "The radius of the earth is larger, and its air bends the wave down.",
          "It moved by $\\lambda/4$. The path difference changed by about $\\lambda/2$, so the waves add.",
          "It stands in the Fresnel zone and takes away a part of the wave.",
        ], { ordered: true })] },

      homework(1, 1, [
          "A radio gives 10 W to 40 m of cable with 0.05 dB per metre. The antenna has 9 dBd. Find the EIRP in dBm and in watts, and the power density at a distance of 2 km. A storm then turns the receiving antenna by 60° around the direction of the wave. How many decibels are lost?",
          "A wind farm sends its data at 5.8 GHz to a control room 9 km away. The transmitter gives 23 dBm, both antennas have 23 dBi, and each cable loses 1.5 dB. Rain costs 4 dB, and the receiver needs −79 dBm. Find the path loss, the received power and the margin. The company wants 20 dB. Which gain must two equal new antennas have?",
        ], [
          "$40 - 2 + 9 + 2.15 = 49.15$ dBm, or 82 W. $S = 82.2/(4\\pi \\times 2000^2) = 1.6 \\times 10^{-6}$ W/m². $\\cos^2 60^\\circ = 0.25$: a loss of 6 dB.",
          "$L_{fs} = 32.44 + 75.27 + 19.08 = 126.8$ dB. $P_r = 23 - 1.5 + 23 - 126.8 - 4 + 23 - 1.5 = -64.8$ dBm, $M = 14.2$ dB. $20 - 14.2 = 5.8$ dB more, 2.9 dB for each antenna: 26 dBi.",
        ]),

      homework(2, 3, [
          "A repair team has a hand-held radio with 5 W at 160 MHz and an antenna of 0 dBi at 1.5 m. The base station has 6 dBi at a height of 30 m and needs −116 dBm. Trees cost 25 dB, and the margin must be 15 dB. Does the power or the horizon end the range? What helps?",
          "A shortwave station sends at 15 MHz. A flat ray returns from a layer 300 km high. How far away does it land at most? Use the distance from the layer to the horizon, two times, with $R = 6370$ km. How many such jumps are needed for 9500 km? The critical frequency is 7 MHz. Why does a listener 300 km from the station hear nothing?",
        ], [
          "$L_{\\max} = 37 + 0 + 6 + 116 - 25 - 15 = 119$ dB. $20\\log_{10}d = 119 - 32.44 - 44.08 = 42.5$: 133 km. Horizon: $4.12(\\surd30 + \\surd1.5) = 27.6$ km. The horizon ends the range, so a higher base antenna or a repeater on a hill helps.",
          "$2\\surd(2 \\times 6370 \\times 300) = 2 \\times 1955 = 3910$ km. $9500/3910 = 2.4$: 3 jumps. The listener is in the skip zone: the ground wave of 15 MHz does not reach so far, and at 15 MHz, above 7 MHz, steep rays pass into space.",
        ]),

      homework(3, 5, [
          "A drone over a lake sends at 2.4 GHz to a boat. The direct path is 500.00 m long, and the path over the water is 500.50 m long. The water turns the wave upside down, and its amplitude is 90% of the direct one. Do the waves add or cancel? How many decibels is this, compared with the direct wave alone? By how much must the path difference change at least for the best signal?",
          "A 2.4 GHz link of 5 km connects a mast of 35 m with a mast of 15 m on flat ground. A hall of 16 m stands 1.5 km from the lower mast. Is the 60% rule met? Would 5.8 GHz solve the problem, and what does the change cost?",
        ], [
          "$\\lambda = 0.125$ m, $0.50/0.125 + 0.5 = 4.5$ turns: they cancel. $A = 1 - 0.9 = 0.1$: −20 dB. It must change by $\\lambda/2 = 6.25$ cm: then $A = 1.9$, or +5.6 dB.",
          "Line at the hall: $15 + 20 \\times 1.5/5 = 21$ m, clearance 5 m. $r_1 = \\surd(0.125 \\times 1500 \\times 3500/5000) = 11.5$ m, $0.6r_1 = 6.9$ m: no. At 5.8 GHz, $0.6 \\times 7.4 = 4.4$ m: yes. The path loss grows by $20\\log_{10}(5.8/2.4) = 7.7$ dB.",
        ]),

      /* ---------------- 9. Examples to review at home: only what the lecture part teaches ---------------- */
      divider(P9, { x: [0, 7], y: [0, 10], xaxis: "bottom", curves: [flat(8, 0, 1, "s2"), flat(7.4, 1, 2, "s2"), flat(9.4, 2, 3, "s2"), { f: (x) => 9.4 - 7.4 * (x - 3), x: [3, 4], n: 2, cls: "s2" }, flat(2, 4, 5, "s2"), flat(4, 5, 6, "s2"), flat(3.6, 6, 7, "s3")], hlines: [[1.2, "s5 pl-dash"]] }),

      home(P2, true, solved(P2, "Example: a sensor without a battery", "A temperature sensor gets its energy from the radio waves of a mobile base station with an EIRP of 1000 W at 900 MHz, 200 m away. The antenna of the sensor has a gain of 6 dBi, and its rectifier turns 40% of the received power into DC. The sensor needs 50 µW. Is this enough? If not, how near must the sensor be?", [
        ["Variables", "\\cH{G_r} = 10^{\\,6/10} = 3.98, \\qquad \\cT{\\lambda} = \\tfrac{1}{3}\\ \\text{m}"],
        ["Density", "\\cH{S} = \\dfrac{\\text{EIRP}}{4\\pi\\cT{d}^2} = \\dfrac{1000}{4\\pi \\times 200^2} = 1.99\\ \\text{mW/m}^2"],
        ["Area", "\\cT{A_e} = \\cH{G_r}\\,\\dfrac{\\cT{\\lambda}^2}{4\\pi} = \\dfrac{3.98}{4\\pi \\times 9} = 0.0352\\ \\text{m}^2"],
        ["DC power", "1.99 \\times 0.0352 = 0.070\\ \\text{mW} = 70\\ \\text{µW}", "0.4 \\times 70 = 28\\ \\text{µW}"],
        ["Distance", T("It needs $50/28 = 1.79$ times as much. The power goes with $1/d^2$, so divide 200 m by $\\surd1.79 = 1.34$: 150 m")],
        ["ans", T("No. It must be within 150 m.")],
      ], W("twoRoofs", { w: FW, h: 200, kind: "tower", d: "200 m", name: "sensor" }), { gap: 8 })),

      home(P3, false, solved(P3, "Example: two radios for a farm", "Radio A is slow: 433 MHz, 10 dBm, antennas of 0 dBi, sensitivity −120 dBm. Radio B can carry video: 2.4 GHz, 20 dBm, antennas of 8 dBi, sensitivity −95 dBm. Both need a margin of 15 dB. How far does each one reach in free space? Choose for a soil sensor 12 km away and for a camera 4 km away.", [
        ["Equation", "L_{\\max} = \\cH{P_t} + \\cH{G_t} + \\cH{G_r} - \\cH{P_{\\min}} - \\cR{M}"],
        ["Radio A", "L_{\\max} = 10 + 0 + 0 + 120 - 15 = 115\\ \\text{dB}", "20\\log_{10}\\cT{d} = 115 - 32.44 - 52.73 = 29.83", "\\cT{d} = 10^{\\,29.83/20} = \\cT{31}\\ \\text{km}"],
        ["Radio B", "L_{\\max} = 20 + 8 + 8 + 95 - 15 = 116\\ \\text{dB}", "20\\log_{10}\\cT{d} = 116 - 32.44 - 67.60 = 15.96", "\\cT{d} = 10^{\\,15.96/20} = \\cT{6.3}\\ \\text{km}"],
        ["ans", T("Sensor: A, for the 12 km. Camera: B, for the video.")],
      ], plot({ h: 230, x: [-1, 14], y: [0, 2.6], xaxis: "bottom", xticks: [[0, "0"], [4, "4"], [12, "12"]], yticks: [], grid: false, yaxisLine: false, xlabel: "km", pad: { l: 14, r: 56, t: 20, b: 42 }, dots: [[0, 1.2, "f2 s2"], [4, 1.2, "f1 s1"], [12, 1.2, "f1 s1"]], labels: [[0, 1.5, "farm", "b"], [4, 1.5, "camera", "b"], [12, 1.5, "sensor", "b"]] }), { gap: 8 })),

      home(P3, true, solved(P3, "Example: the smallest antenna for a mine", "A mine and a substation are 11 km apart. The radios send up to 1 W at 900 MHz, and each cable loses 1.5 dB. The receivers need −92 dBm, with a margin of 25 dB. Equal antennas of 3, 6, 9 or 12 dBi are for sale. Which is the smallest one that is enough? Which power is allowed for an EIRP of 36 dBm?", [
        ["Path loss", "L_{fs} = 32.44 + 59.08 + 20.83 = 112.4\\ \\text{dB}"],
        ["Needed", "\\cH{P_r} = -92 + 25 = -67\\ \\text{dBm}"],
        ["Gain", T("The gain counts two times:"), "-67 = 30 - 1.5 + 2\\cH{G} - 112.4 - 1.5", "2\\cH{G} = 18.4, \\quad \\cH{G} = \\cH{9.2}\\ \\text{dBi}: \\;\\text{take 12 dBi}"],
        ["EIRP", "\\cH{P_t} - 1.5 + 12 \\le 36 \\;\\Rightarrow\\; \\cH{P_t} \\le \\cH{25.5}\\ \\text{dBm}"],
        ["Result", "\\cR{P_r} = 25.5 - 3 + 2 \\times 12 - 112.4 = \\cR{-65.9}\\ \\text{dBm}"],
        ["ans", T("12 dBi, with at most 25.5 dBm")],
      ], [W("twoRoofs", { w: FW, h: 180, kind: "far", d: "11 km", n1: "mine", n2: "substation" }), T("The transmitters send 1 W, and this is 30 dBm.")], { gap: 7 })),

      home(P5, false, example(P5, "Example: a radio on the moon", "A base on the moon has an antenna <b class='c1'>30 m</b> high. An astronaut carries one at <b class='c1'>2 m</b>. The moon has the radius <b class='c1'>1737 km</b> and no air.", "the longest distance $d$", [
        ["Variables", T("$R = 1.737 \\times 10^6$ m. Without air, the ray is straight: use $R$, not $\\tfrac{4}{3}R$.")],
        ["Equation", "\\cT{d} = \\cT{d_1} + \\cT{d_2} = \\sqrt{2R\\cT{h_1}} + \\sqrt{2R\\cT{h_2}}"],
        ["Substitute", "\\cT{d_1} = \\sqrt{2 \\times 1.737 \\times 10^6 \\times 30} = 10\\,210\\ \\text{m}", "\\cT{d_2} = \\sqrt{2 \\times 1.737 \\times 10^6 \\times 2} = 2640\\ \\text{m}"],
        ["Calculate", "\\cT{d} = 10\\,210 + 2640 = 12\\,850\\ \\text{m}"],
        ["ans", T("12.8 km. On the earth: 28.4 km")],
      ], [W("horizonTowers", { w: FW, h: 240, ha: 110, hb: 40, x0: 70, x1: 60, top: 60, a: "30 m", b: "2 m", note: "$R$ = 1737 km" }), T("On the earth, with the air:"), M("4.12\\left(\\sqrt{30} + \\sqrt{2}\\right) = 28.4\\ \\text{km}", { style: { paddingLeft: "0" } })], { gap: 13 })),

      home(P6, true, solved(P6, "Example: change the channel", "A SCADA radio works at 475 MHz, and its signal is much too weak. A second wave comes from the metal front of a hall. Its path is 12 m longer, it has 90% of the amplitude of the direct wave, and the metal turns it upside down. The licence also allows 470 MHz and 462.5 MHz. Explain the weak signal. Which channel is the best, and how many decibels does it bring?", [
        ["Equation", "\\text{turns} = \\dfrac{\\Delta\\ell}{\\cT{\\lambda}} + 0.5 = \\dfrac{\\cT{f}\\,\\Delta\\ell}{c} + 0.5"],
        ["475 MHz", "\\dfrac{475 \\times 10^6 \\times 12}{3 \\times 10^8} + 0.5 = \\cS{19.5}", T("Half a turn is left: they cancel, $1 - 0.9 = 0.1$.")],
        ["470 MHz", T("$18.8 + 0.5 = 19.3$ turns: in between")],
        ["462.5 MHz", T("$18.5 + 0.5 = 19$ turns: they add, $1 + 0.9 = 1.9$.")],
        ["Gain", "20\\log_{10}(1.9/0.1) = \\cR{25.6}\\ \\text{dB}"],
        ["ans", T("462.5 MHz: 25.6 dB more than now")],
      ], W("twoPaths", { w: FW, h: 210, wall: "metal front", l1: "direct", l2: "+12 m", dx: 78 }), { gap: 7 })),

      home(P7, true, solved(P7, "Example: a low pole behind a wood", "A substation (antenna at 40 m) talks at 450 MHz to a remote switch 8 km away (antenna at 10 m). Trees of 12 m stand 2 km from the switch. Is the 60% rule met? If not, how high must the pole of the switch be? Without the trees, the margin is 25 dB, and 15 dB are needed. Is the higher pole necessary?", [
        ["Line", "\\text{at the trees: } 10 + (40 - 10) \\times 2/8 = 17.5\\ \\text{m}", "\\text{clearance} = 17.5 - 12 = \\cH{5.5}\\ \\text{m}"],
        ["Radius", "\\cH{r_1} = \\surd(0.667 \\times 12 \\times 10^6/8000) = 31.6\\ \\text{m}", "0.6 \\times 31.6 = \\cH{19}\\ \\text{m}, \\;\\text{more than 5.5 m: not met}"],
        ["Pole", "12 + 19 = 31\\ \\text{m: } \\cT{h} + (40 - \\cT{h}) \\times 0.25 = 31", "0.75\\,\\cT{h} = 21, \\qquad \\cT{h} = \\cT{28}\\ \\text{m}"],
        ["Margin", T("Trees below the line take less than 6 dB. So more than $25 - 6 = 19$ dB are left.")],
        ["ans", T("Not met, but 10 m is enough here.")],
      ], plot({ h: 250, x: [0, 8], y: [0, 48], xaxis: "bottom", xticks: [0, 2, 8], yticks: [[12, "12"]], xlabel: "km", ylabel: "height (m)", pad: { l: 52, r: 62, t: 34, b: 42 }, curves: [{ f: (x) => 10 + 30 * x / 8, n: 2, cls: "s1" }, { f: (x) => 12, x: [1.6, 2.4], n: 2, cls: "s3 pl-thin", fill: "f3" }], dots: [[0, 10, "f2 s2"], [8, 40, "f2 s2"]], labels: [[0.15, 16, "10 m", "bl", "c1"], [7.7, 40, "40 m", "br", "c1"]] }), { gap: 6 })),

    ],
  });
})();
