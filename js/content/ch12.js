/* Chapter 12 - Satellite and Fibre-Optic Communication
   The look of Chapters 1 to 3: content 16 pt, text 60 : figure 40 on every slide with a figure.
   Colours: orange = power, gain, loss and noise, blue = time, frequency, length and data rate, purple = angle, green = result.
   One letter, one meaning: R = radius of the earth (6378 km), h = height, r = R + h, v = speed of a satellite, T = period,
   mu = gravitational constant x mass of the earth, d = distance to the satellite, tau = delay of one hop,
   P_t, P_r = sent and received power, P_min = sensitivity, L_fs = path loss, L_o = other losses, G_r = gain of the dish, D = its diameter,
   T_s = noise temperature of the station, N = noise power, B = bandwidth, L_c, L_s = losses of all connectors and splices, M = margin, l (ell) = length of a fibre, alpha = loss in dB/km,
   n_1, n_2 = refractive indices of core and cladding, theta_c = critical angle, NA = numerical aperture,
   delta t = spread of a pulse, D_c = chromatic dispersion, delta lambda = width of the source, R_b = bit rate, T_b = time of a bit.
   The speed of light in glass is always written c/n.
   Since 2026-12-27 this is a reserve chapter: the main version of the course is ch11-12.js.
   A step that uses a ready-made formula shows it in the step: rule(tex). */
(function () {
  const { T, L, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS, SRC, SP, QUICK } = App.B;
  const P1 = "Satellite communication", P2 = "Satellite orbits", P3 = "The satellite link budget", P4 = "Light in a fibre",
    P5 = "Dispersion", P6 = "Planning a fibre link", P7 = "Choosing a medium", P8 = "Chapter review", P9 = "Examples to review at home";
  const TAU = 2 * Math.PI, sin = Math.sin, exp = Math.exp, abs = Math.abs, { period } = App.ch12;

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
  const home = (topic, hard, x) => Object.assign(x, { part: P9, kicker: "Review at home · " + topic + (hard ? " · harder" : "") });
  // a practice in class: session n, problem i of m. The steps are the instructor's answer
  const inClass = (n, i, m, x) => Object.assign(x, { kicker: "Practice in class " + n + " · problem " + i + " of " + m });
  // homework: slide n, the first problem has the number start. At most 6 problems in a chapter, about 55 minutes
  const homework = (n, start, problems, answers) => ({ kind: "homework", part: P8, title: "Homework (" + n + ")",
    blocks: [L(problems, { ordered: true, start, style: { display: "flex", flexDirection: "column", gap: "14px" } })], answer: [L(answers, { ordered: true, start })] });
  // a rule that a step uses, in grey (never only a code)
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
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

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7, P8, P9];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part), { style: { gap: "13px" } }), body.type ? body : W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "12", reserve: true, title: "Satellite and Fibre-Optic Communication", pt: 16,
    slides: [

      /* ---------------- 1. Satellite communication ---------------- */
      divider(P1, sky(320, { ss: 1.2, s: 1.3 })),

      concept(P1, "Long distances need a satellite or a fibre", DEF([
        ["1", 0, "Masts: one hop after another", "A mast of 60 m reaches 30 km, so two of them bridge 60 km. For 3000 km, 50 hops are necessary, and no mast stands in the open sea."],
        ["2", 1, "A satellite: one relay far above the earth", "It sees up to 42% of the earth. One hop is enough for every distance inside this area."],
        ["3", 2, "An optical fibre: light in a thin glass", "After 15 km, half of the light is still there. With an amplifier every 80 km, a cable crosses the ocean."],
      ], { rowh: 146, gap: 12 }), [
        W("wavePath", { kind: "sight", w: FW, h: 146 }),
        sky(146, { ss: 0.8, s: 0.8 }),
        place(146, "undersea", "thousands of kilometres"),
      ], { top: [T("This chapter covers the two media that connect places thousands of kilometres apart.")] }),

      { kind: "concept", part: P1, title: "Where satellites and fibres are used",
        cols: [[
          W("satScene", { w: 540, h: 158, kind: "tv" }),
          DEF([
            ["1", 1, "Television for a whole country", "One signal from the satellite reaches every house."],
            ["2", 1, "Ships, aircraft, remote villages", "There is no cable and no mast near them."],
            ["3", 1, "The clocks of substations", "Satellites give the same exact time everywhere."],
          ], { gap: 12 }),
        ], [
          W("medium", { w: 540, h: 158, kind: "undersea", label: "a cable in the sea" }),
          DEF([
            ["4", 2, "Internet between the continents", "Cables in the sea carry almost all of this traffic."],
            ["5", 2, "Homes and mobile networks", "The fibre ends in the house or at the base station."],
            ["6", 2, "Protection of high-voltage lines", "The fibres lie inside the earth wire of the line."],
          ], { gap: 12 }),
        ]] },

      concept(P1, "What a communication satellite does", DEF([
        ["1", 0, "Earth station", "A dish on the ground that sends or receives"],
        ["2", 1, "Uplink", "The wave from the earth to the satellite"],
        ["3", 0, "Transponder", "It receives, changes the frequency, amplifies and sends. The satellite Thaicom 8 has 24 of them."],
        ["4", 2, "Downlink", "The wave from the satellite to the earth"],
      ], { gap: 14 }), sky(360, { up: "uplink", dn: "downlink", left: "earth station", right: "earth station", s: 1.2, ss: 1.2 }),
        { top: [T("A <b>communication satellite</b> is a relay in space. It passes a signal from one place to other places.")],
          bottom: [T("Television needs only one direction. For telephone and internet, each station sends and receives.")] }),

      concept(P1, "The transponder changes the frequency", [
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

      { kind: "concept", part: P1, title: "The frequency bands of satellites",
        blocks: [T("The first number is the uplink, the second one the downlink. Higher bands have more bandwidth and smaller antennas, but rain weakens them more."),
          TB(["Band", "Frequencies", "Strength", "Limit", "Typical use"], [
            ["L", "1.5 to 1.6 GHz", "no pointing, passes heavy rain", "very little bandwidth", "GPS, satellite telephones"],
            ["C", "6 / 4 GHz", "rain takes almost nothing", "a dish of about 2 m", "television for cable networks"],
            ["Ku", "14 / 12 GHz", "a small dish of about 0.6 m", "rain takes some decibels", "television at home, banks"],
            ["Ka", "30 / 20 GHz", "much bandwidth", "heavy rain can stop the link", "fast internet"],
          ], { full: true, widths: [76, 188, 306, 270, 280] }),
          T("Choose <b>L</b> when the user cannot point an antenna. Choose <b>C</b> when the link must also work in tropical rain. Choose <b>Ku</b> for a small and cheap dish, and <b>Ka</b> for a high data rate.")] },

      concept(P1, "The earth station", [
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

      example(P1, "Example: from the studio to the television", "A studio sends at <b class='c1'>14.25 GHz</b>. $f_{\\text{LO}}$ is <b class='c1'>1.75 GHz</b> in the satellite and <b class='c1'>11.3 GHz</b> in the LNB. The cable is <b class='c1'>30 m</b> long.", "the new frequencies, and the saving", [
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

      inClass(1, 1, 2, practice(P1, "Practice: the television of a hotel", "A studio sends its programme at 6.105 GHz to a satellite of the C band. The transponder has an oscillator of 2.225 GHz. The LNB at a hotel has an oscillator of 5.15 GHz, which is higher than the downlink, and gives the difference of both frequencies. The receiver can tune from 950 to 2150 MHz. Which frequency does the technician set for this programme? Which downlinks can the receiver get at all?", [
        ["Equation", "\\cT{f_{\\text{out}}} = \\text{difference of } \\cT{f_{\\text{in}}} \\text{ and } \\cT{f_{\\text{LO}}}"],
        ["Downlink", "\\cT{f_{\\text{down}}} = \\cT{6.105} - \\cT{2.225} = \\cT{3.88}\\ \\text{GHz}"],
        ["Cable", "\\cT{f_{\\text{cable}}} = \\cT{5.15} - \\cT{3.88} = \\cT{1.27}\\ \\text{GHz}"],
        ["Limits", "\\cT{f_{\\text{down}}} = \\cT{5.15} - \\cT{f_{\\text{cable}}}", "\\cT{5.15} - \\cT{2.15} = \\cT{3.0}, \\; \\cT{5.15} - \\cT{0.95} = \\cT{4.2}\\ \\text{GHz}"],
        ["ans", T("1270 MHz. The receiver gets all downlinks from 3.0 to 4.2 GHz.")],
      ], sky(280, { left: "studio", right: "hotel" }), { gap: 5, labelw: 112 })),

      inClass(1, 2, 2, practice(P1, "Practice: choose the band", "Choose the L, C, Ku or Ka band for each system, and give two reasons. (a) A network feeds 300 cable-television companies in a country with heavy rain, and must never stop. (b) A company follows its trucks. The antenna on the roof cannot turn. (c) A family wants television in its caravan, with a dish that fits into a box. (d) An airline offers fast internet to its passengers.", [
        ["", T("C: rain takes almost nothing, and each company has room for a dish of 2 m.")],
        ["", T("L: the antenna needs no pointing, and a position is a very short message.")],
        ["", T("Ku: a dish of 0.6 m is enough, and a short pause in heavy rain is acceptable.")],
        ["", T("Ka: much bandwidth for many passengers, and an aircraft flies above the rain.")],
      ], sky(280, { kind: "tv", ss: 1.1 }), { labelw: 0, letters: true, gap: 13 })),

      /* ---------------- 2. Satellite orbits ---------------- */
      divider(P2, orb(360, { kind: "scale" })),

      concept(P2, "Why a satellite does not fall down", [
        T("Gravity pulls the satellite down all the time. But it also moves sideways with the speed $v$, and the earth curves away under it."),
        FL([
          ["Gravity", T("The earth pulls a satellite of the mass $m$ with"), "F = m\\,\\dfrac{\\mu}{\\cT{r}^2}"],
          ["Circle", T("To stay on a circle, it needs the force"), "F = m\\,\\dfrac{v^2}{\\cT{r}}"],
          ["Equal", "m\\,\\dfrac{v^2}{\\cT{r}} = m\\,\\dfrac{\\mu}{\\cT{r}^2}"],
          ["Cancel $m$", "\\dfrac{v^2}{\\cT{r}} = \\dfrac{\\mu}{\\cT{r}^2}"],
          ["Times $r$", "v^2 = \\dfrac{\\mu}{\\cT{r}}"],
        ], { labelw: 116, gap: 6, frag: false }),
        KEY("v = \\sqrt{\\dfrac{\\mu}{\\cT{r}}}, \\qquad \\cT{r} = \\cT{R + h}", { tone: "ans" }),
      ], [
        orb(290, { kind: "throw", Re: 76 }),
        T("<b class='c2'>1</b> Too slow: it hits the ground.<br><b class='c3'>2</b> The right speed: a circle.<br><b class='c1'>3</b> Too fast: it leaves the earth."),
        T("$\\mu = 3.986 \\times 10^{14}$ m³/s² is the gravitational constant times the mass of the earth. $r$ is measured from the centre: the radius $R$ = 6378 km plus the height $h$."),
      ]),

      concept(P2, "The period of an orbit", [
        T("The <b>period</b> $T$ is the time for one full round."),
        FL([
          ["Path", T("The circle has the length $2\\pi r$. Time is path divided by speed:"), "\\cT{T} = \\dfrac{2\\pi\\cT{r}}{v}"],
          ["Square", "\\cT{T}^2 = \\dfrac{4\\pi^2\\cT{r}^2}{v^2}"],
          ["Insert", T("The last slide gave $v^2 = \\mu/r$. Dividing by it is the same as multiplying by $r/\\mu$:"), "\\cT{T}^2 = 4\\pi^2\\cT{r}^2 \\cdot \\dfrac{\\cT{r}}{\\mu} = \\dfrac{4\\pi^2\\cT{r}^3}{\\mu}"],
        ], { labelw: 96, gap: 12, frag: false }),
        KEY("\\cT{T} = 2\\pi\\sqrt{\\dfrac{\\cT{r}^3}{\\mu}}", { tone: "ans" }),
      ], [
        plot({ h: 360, x: [0, 40], y: [0, 28], xaxis: "bottom", xticks: [0, 10, 20, 30, 40], yticks: [0, 6, 12, 18, 24], xlabel: "$h$", ylabel: "$T$ (hours)", pad: { l: 44, r: 44, t: 34, b: 42 },
          curves: [{ f: (x) => period(x * 1000) / 3600, cls: "s1" }], dots: [[0.55, 1.594, "f2 s2"], [20.2, 11.98, "f4 s4"], [35.786, 23.93, "f1 s1"]],
          labels: [[6, 0.1, "LEO: 96 min", "bl", "c2"], [21.4, 11.2, "GPS: 12 h", "l", "c4"], [34.4, 24.6, "GEO: 23.9 h", "br", "c1"]] }),
        T("The height $h$ is in thousands of kilometres. A higher satellite has a longer path, and it is also slower. So its period is longer."),
      ]),

      concept(P2, "A geostationary satellite stands still", DEF([
        ["1", 1, "It turns with the earth", "In the <b>geostationary earth orbit</b> (GEO), one round takes exactly as long as one turn of the earth. The satellite stays above the same point."],
        ["2", 0, "Only above the equator", "It must fly to the east, above the equator. On any other path, it would move north and south in the sky."],
        ["3", 3, "A fixed dish is enough", "The dish on a roof points to one place in the sky. It needs no motor."],
        ["4", 2, "One ring for all countries", "All GEO satellites share this ring. The ITU (International Telecommunication Union) coordinates the positions and frequencies."],
      ], { gap: 14 }), [
        orb(400, { kind: "turn" }),
        T("The earth from above the North Pole. The satellite and the point below it turn together."),
      ]),

      concept(P2, "Why GEO satellites are 35 786 km high", [
        T("The period is known: one turn of the earth. From it follows the height."),
        FL([
          ["Period", T("One turn takes 23 h 56 min 4 s:"), "\\cT{T} = \\cT{86\\,164}\\ \\text{s}"],
          ["Equation", "\\cT{T}^2 = \\dfrac{4\\pi^2\\cT{r}^3}{\\mu} \\;\\;\\Rightarrow\\;\\; \\cT{r}^3 = \\dfrac{\\mu\\,\\cT{T}^2}{4\\pi^2}"],
          ["Numbers", "\\cT{r}^3 = \\dfrac{3.986 \\times 10^{14} \\times \\cT{86\\,164}^2}{4\\pi^2} = 7.496 \\times 10^{22}\\ \\text{m}^3"],
          ["Cube root", "\\cT{r} = \\sqrt[3]{7.496 \\times 10^{22}} = 42\\,164\\,000\\ \\text{m} = \\cT{42\\,164}\\ \\text{km}"],
          ["Height", "\\cT{h} = \\cT{r} - \\cT{R} = 42\\,164 - 6378"],
        ], { labelw: 116, gap: 12, frag: false }),
        KEY("\\cT{h} = \\cT{35\\,786}\\ \\text{km}", { tone: "ans" }),
      ], [
        orb(230, { kind: "cap", Re: 50, hk: 35786, big: true, cx: 60, dist: ["", "$h$", "$R$"] }),
        T("There is only one such height. A lower satellite is faster than the earth, and a higher one is slower."),
        T("From noon to noon, it is 24 h: 4 minutes more than one turn, because the earth also moves around the sun."),
      ]),

      concept(P2, "LEO, MEO and GEO", DEF([
        ["LEO", 2, "Low earth orbit: up to 2000 km", "At 550 km, one round takes 96 minutes.<br>Starlink (about 500 km) and OneWeb (1200 km) for internet, satellites that photograph the earth"],
        ["MEO", 4, "Medium earth orbit: 2000 to 35 786 km", "At 20 200 km, one round takes 12 hours.<br>GPS for position and time, O3b (8000 km) for ships and islands"],
        ["GEO", 1, "Geostationary earth orbit: 35 786 km", "One round takes one turn of the earth.<br>Thaicom for television, weather satellites"],
      ], { gap: 14 }), orb(434, { kind: "scale" }),
        { bottom: [T("The drawing is to scale. A LEO satellite flies just above the ground, but a GEO satellite is 5.6 earth radii away.")] }),

      { kind: "visual", part: P2, title: "What each satellite sees",
        blocks: [T("Orange: the part of the earth that the satellite sees. The dark dot is a city. Two hours ago, all three satellites were above it. Only the GEO satellite still is. On the website, they move."),
          W("orbits", {})] },

      example(P2, "Example: a satellite at 550 km", "A satellite flies <b class='c1'>550 km</b> above the ground. $R = 6378$ km and $\\mu = 3.986 \\times 10^{14}$ m³/s².", "$v$, $T$ and the rounds per day", [
        ["Variables", "\\cT{r} = \\cT{6378 + 550} = \\cT{6928}\\ \\text{km} = \\cT{6.928 \\times 10^6}\\,\\text{m}"],
        ["Equation", "v = \\sqrt{\\dfrac{\\mu}{\\cT{r}}}, \\qquad \\cT{T} = \\dfrac{2\\pi\\cT{r}}{v}"],
        ["Speed", "v = \\sqrt{\\dfrac{3.986 \\times 10^{14}}{\\cT{6.928 \\times 10^6}}} = 7585\\ \\text{m/s}"],
        ["Period", "\\cT{T} = \\dfrac{2\\pi \\times \\cT{6.928 \\times 10^6}}{7585} = \\cT{5739}\\ \\text{s} = \\cT{95.6}\\ \\text{min}"],
        ["ans", T("7.59 km/s, 95.6 min and $1440/95.6 = 15$ rounds per day")],
      ], [
        orb(210, { kind: "cap", Re: 100, hk: 550, cx: 170 }),
        T("Put $r$ in metres into the equation, because $\\mu$ has the unit m³/s²."),
        T("7.59 km/s is 27 300 km/h: about 30 times as fast as an airliner."),
      ], { gap: 12, labelw: 108 }),

      concept(P2, "How much of the earth a satellite sees", [
        T("The part of the earth that a satellite sees is a round cap. $\\psi$ is the angle from its middle to its edge."),
        FL([
          ["Edge", T("The line of sight touches the earth:"), "\\cos\\cS{\\psi} = \\dfrac{\\cT{R}}{\\cT{r}}"],
          ["Height", T("The cap has the height $R - R\\cos\\psi$:"), "\\cT{R} - \\cT{R}\\,\\dfrac{\\cT{R}}{\\cT{r}} = \\cT{R}\\,\\dfrac{\\cT{r} - \\cT{R}}{\\cT{r}} = \\cT{R}\\,\\dfrac{\\cT{h}}{\\cT{r}}"],
          ["Area", rule("\\text{area of a cap} = 2\\pi R \\times \\text{its height}"), "2\\pi\\cT{R}^2\\,\\dfrac{\\cT{h}}{\\cT{r}}"],
          ["Share", T("Divide by the area $4\\pi R^2$ of the whole earth.")],
        ], { labelw: 96, gap: 8, frag: false }),
        KEY("\\cR{\\text{share}} = \\dfrac{\\cT{h}}{2\\cT{r}}", { tone: "ans" }),
      ], [
        orb(230, { kind: "cap", Re: 50, hk: 35786, big: true, cx: 60, dist: ["", "$h$", "$R$"] }),
        T("GEO: $35\\,786/(2 \\times 42\\,164)$ = 0.42, so 42% of the earth."),
        T("550 km: $r = 6928$ km, and $550/(2 \\times 6928)$ = 0.04, so 4%."),
      ]),

      concept(P2, "A few high satellites or many low ones", DEF([
        ["42%", 1, "One GEO satellite sees 42% of the earth", "Three satellites cover everything except the regions near the poles. They always see the same area."],
        ["4%", 2, "One LEO satellite at 550 km sees 4%", "It also flies on. It crosses the sky in about 12 minutes and then sets."],
        ["+", 0, "A constellation", "So a service with LEO satellites needs hundreds or thousands of them, a <b>constellation</b>. One of them is always above the user."],
        ["→", 0, "A handover", "Every few minutes, the antenna changes to the next satellite. This change is the <b>handover</b>."],
      ], { gap: 14 }), [
        orb(200, { kind: "cap", Re: 50, hk: 35786, big: true, cx: 60 }),
        orb(180, { kind: "cap", Re: 84, hk: 550, cx: 90, name: "550 km", at: [196, 90] }),
        T("Orange: the area that the satellite sees. At its real edge, hills and trees are in the way."),
      ]),

      concept(P2, "The delay of one hop", [
        T("One <b>hop</b> goes up to the satellite, over the distance $d$, and down again to the other station. The wave moves with $c = 3 \\times 10^5$ km/s."),
        KEY("\\cT{\\tau} = \\dfrac{2\\cT{d}}{c}"),
        T("If the satellite is straight above, $d$ is its height:"),
        TB(["Orbit", "$2d/c$", "Delay"], [
          ["GEO, 35 786 km", "$2 \\times 35\\,786/(3 \\times 10^5)$", "<b class='c1'>239 ms</b>"],
          ["MEO, 8000 km", "$2 \\times 8000/(3 \\times 10^5)$", "<b class='c1'>53 ms</b>"],
          ["LEO, 550 km", "$2 \\times 550/(3 \\times 10^5)$", "<b class='c1'>3.7 ms</b>"],
        ], { widths: [222, 300, 130] }),
        T("The computers on the way add their own time. A question and its answer need two hops: with GEO, about half a second."),
      ], [
        sky(300, { left: "sender", right: "receiver", up: "$d$", dn: "$d$", s: 1.2, ss: 1.2 }),
        T("A GEO satellite is 65 times as far away as a satellite at 550 km. So its delay is 65 times as long."),
      ]),

      concept(P2, "The longest delay", [
        T("The satellite is farthest away when it stands at the horizon. The distance $d$, the radius $R$ and $r = R + h$ then form a right triangle."),
        FL([
          ["Pythagoras", "\\cT{r}^2 = \\cT{R}^2 + \\cT{d}^2"],
          ["Distance", "\\cT{d} = \\sqrt{\\cT{r}^2 - \\cT{R}^2}"],
          ["GEO", "\\cT{d} = \\sqrt{42\\,164^2 - 6378^2} = \\cT{41\\,679}\\ \\text{km}"],
          ["Delay", "\\cT{\\tau} = \\dfrac{2 \\times 41\\,679}{3 \\times 10^5} = \\cT{0.278}\\ \\text{s}"],
        ], { labelw: 124, gap: 14, frag: false }),
        TB(["Orbit", "Overhead", "At the horizon"], [
          ["GEO, 35 786 km", "239 ms", "41 679 km: <b class='c1'>278 ms</b>"],
          ["MEO, 8000 km", "53 ms", "12 886 km: <b class='c1'>86 ms</b>"],
          ["LEO, 550 km", "3.7 ms", "2705 km: <b class='c1'>18 ms</b>"],
        ], { widths: [222, 130, 300] }),
      ], [
        orb(240, { kind: "cap", Re: 50, hk: 35786, big: true, cx: 60, dist: ["$d$, longest", "$h$", "$R$"] }),
        T("The delay of a GEO satellite changes little, because it is far away from every place. The delay of a LEO satellite changes from 4 to 18 ms while it crosses the sky."),
      ]),

      example(P2, "Example: a telephone call over a satellite", "Two telephones are each <b class='c1'>37 000 km</b> from a GEO satellite. A MEO satellite is <b class='c1'>10 000 km</b> away.", "the pause before the answer", [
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

      { kind: "concept", part: P2, title: "Choose the orbit: GEO, MEO or LEO",
        blocks: [TB(["", "GEO, 35 786 km", "MEO, 8000 km", "LEO, 550 km"], [
          ["One hop", "239 to 278 ms", "53 to 86 ms", "4 to 18 ms"],
          ["Strengths", "a fixed, cheap dish; one satellite covers 42% of the earth", "less delay than GEO; about 10 satellites are enough", "short delay, small antenna, also near the poles"],
          ["Limits", "long delay, weak signal, no service near the poles", "the dish must move; a second one catches the next satellite", "hundreds of satellites, a handover every few minutes"],
          ["Uses", "television, weather, links to fixed places", "GPS (at 20 200 km), internet for ships", "fast internet, telephones, pictures of the ground"],
          ["Choose it when", "<b>one signal goes to many fixed users</b>", "<b>a wide area needs less delay, with few satellites</b>", "<b>the delay must be short or the antenna small</b>"],
        ], { full: true, widths: [130, 325, 330, 335] })] },

      concept(P2, "Position and time from satellites", [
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

      concept(P2, "When a country depends on satellites of others", DEF([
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

      example(P2, "Example: choose the orbit for two services", "(a) A broadcaster sends <b>200 programmes</b> to all houses of a country. (b) The crew of a <b>platform at sea</b> makes video calls and controls machines on land.", "the orbit, with two reasons", [
        ["", T("<b class='c1'>GEO.</b> One satellite reaches every house, and a cheap dish on the roof never moves. The long delay disturbs no viewer. With LEO, each house would need an antenna that follows the satellites.")],
        ["", T("<b class='c2'>LEO.</b> A hop takes only some milliseconds, so a machine reacts at once. The flat antenna also works on a platform that moves. With GEO, a command and its answer need half a second.")],
      ], [
        sky(168, { kind: "tv" }),
        place(126, "sea"),
        T("Each reason joins a strength of the orbit with a need of the service."),
      ], { labelw: 0, letters: true, gap: 26 }),

      inClass(2, 1, 2, practice(P2, "Practice: choose the orbit for three systems", "Choose GEO, MEO or LEO for each system, and give two reasons. (a) The weather service wants a picture of the same side of the earth every ten minutes. (b) A rescue team in the mountains wants to speak with a small telephone in the hand. (c) A ship with 3000 guests needs fast internet. It has room for two dishes that turn, but it must not need a large constellation.", [
        ["", T("GEO: one satellite always sees the same side of the earth. A delay does not matter for a picture.")],
        ["", T("LEO: the satellite is near, so little power and a small antenna are enough. The delay is short.")],
        ["", T("MEO: about ten satellites are enough, with less delay than GEO. The second dish catches the next satellite before the first one sets.")],
      ], [
        place(96, "sky"),
        place(84, "hills"),
        place(104, "sea"),
      ], { labelw: 0, letters: true, gap: 14 })),

      inClass(2, 2, 2, practice(P2, "Practice: thirty dams on one satellite", "A control centre asks 30 small dams for their water level. It sends a question, waits for the answer, and then asks the next dam. Each message takes 20 ms to send. All values must be new every 10 s. Is a GEO satellite fast enough, 37 500 km from all stations? Is a LEO satellite, 1200 km away? Find a method that also works over GEO.", [
        ["One hop", "\\text{GEO: } 2 \\times 37\\,500/(3 \\times 10^5) = \\cT{250}\\ \\text{ms}", "\\text{LEO: } 2 \\times 1200/(3 \\times 10^5) = \\cT{8}\\ \\text{ms}"],
        ["One dam", T("Question and answer, 2 messages:"), "2 \\times (250 + 20) = \\cT{540}\\ \\text{ms}, \\;\\; 2 \\times (8 + 20) = \\cT{56}\\ \\text{ms}"],
        ["30 dams", "30 \\times \\cT{540} = \\cT{16.2}\\ \\text{s}, \\;\\; 30 \\times \\cT{56} = \\cT{1.7}\\ \\text{s}"],
        ["Method", T("Each dam sends in its own time slot:"), "30 \\times \\cT{20} + \\cT{250} = \\cT{850}\\ \\text{ms (GEO)}"],
        ["ans", T("LEO: yes. GEO: only with time slots, in 0.85 s")],
      ], [
        sky(230, { kind: "both", left: "centre", right: "dam" }),
      ], { labelw: 116, gap: 7 })),

      /* ---------------- 3. The satellite link budget ---------------- */
      divider(P3, { x: [0, 4], y: [-150, 100], xaxis: "bottom", curves: [flat(82, 0, 1, "s2"), flat(-124.9, 1, 2.6, "s2"), flat(-89.2, 2.6, 4, "s2")], rises: [[1, 82, -124.9, 2, ""], [2.6, -124.9, -89.2, 3, ""]], hlines: [[-102, "sd pl-dash"]] }),

      concept(P3, "From the satellite to the dish", [
        T("In decibels, the gains and losses add up:"),
        KEY("\\cH{P_r} = \\cH{\\text{EIRP}} - \\cH{L_{fs}} - \\cH{L_o} + \\cH{G_r}"),
        DEF([
          ["+82", 2, "EIRP: transmitter power times antenna gain", "The data sheet says 52 dBW: decibels above 1 W. 1 W is 30 dBm, so this is 82 dBm."],
          ["−206", 2, "$L_{fs}$: free-space path loss, in dB", "The formula of Chapter 10: $32.44 + 20\\log_{10}d_{\\text{km}} + 20\\log_{10}f_{\\text{MHz}}$. The example shows the calculation."],
          ["−1", 2, "$L_o$: other losses, in dB", "The air, and a dish that points a little wrong"],
          ["+36", 3, "$G_r$: gain of the dish, in dBi", "$\\eta(\\pi D/\\lambda)^2$, diameter $D$, efficiency $\\eta$"],
        ], { gap: 4 }),
      ], [
        plot({ h: 400, x: [0, 4], y: [-168, 140], xaxis: "bottom", xticks: [[0.5, "sent"], [3.4, "received"]], yticks: [[-100, "−100"], [-50, "−50"], [0, "0"], [50, "50"]], grid: true, ylabel: "dBm", pad: { l: 62, r: 30, t: 34, b: 42 },
          curves: [flat(82, 0, 1, "s2"), flat(-124.9, 1, 2.6, "s2"), flat(-89.2, 2.6, 4, "s2")], rises: [[1, 82, -124.9, 2, "$L_{fs}$ and $L_o$"], [2.6, -124.9, -89.2, 3, ""]],
          labels: [[0.5, 86, "82", "b", "c2"], [1.8, -127, "−124.9", "t", "c2"], [3.4, -86, "−89.2", "b", "c2"], [2.74, -110, "$G_r$", "l", "c3"]] }),
        T("37 500 km, 12.5 GHz, dish of 0.6 m. The power $P_r$ of −89.2 dBm is only 1.2 pW."),
      ]),

      concept(P3, "A dish looks at the cold sky", DEF([
        ["290 K", 2, "Warm ground", "Everything warm sends noise. An antenna that looks at the ground (290 K, or 17 °C) receives −174 dBm in each hertz."],
        ["cold", 1, "The sky", "The sky is much colder than the ground, so it sends much less noise. This makes the weak signal of a satellite readable."],
        ["$T_s$", 0, "Noise temperature of the station", "Sky, LNB and cable together are as noisy as a conductor with this temperature. For a television dish: about 150 K."],
        ["rain", 4, "Rain is warm", "Clouds and rain hide the cold sky. They add up to 3 dB of noise."],
      ], { gap: 11 }), [
        place(300, "warm"),
        T("Left: a dish for a satellite. Right: a dish of a microwave link, which looks along the warm ground."),
      ]),

      concept(P3, "The noise of an earth station", [
        T("Noise is proportional to the temperature. So start with the known value for 290 K and correct it."),
        FL([
          ["Temperature", T("150 K instead of 290 K:"), "10\\log_{10}\\dfrac{\\cH{150}}{290} = \\cH{-2.9}\\ \\text{dB}"],
          ["One hertz", "-174 - 2.9 = \\cH{-176.9}\\ \\text{dBm}"],
          ["Bandwidth", T("A television channel has 30 MHz. The noise of all these hertz adds up:"), "10\\log_{10}(30 \\times 10^6) = \\cT{74.8}\\ \\text{dB}"],
          ["Noise", "\\cH{N} = -176.9 + 74.8 = \\cH{-102.1}\\ \\text{dBm}"],
        ], { labelw: 138, gap: 12, frag: false }),
        KEY("\\cH{N} = -174 + 10\\log_{10}\\dfrac{\\cH{T_s}}{290} + 10\\log_{10}\\cT{B}", { tone: "ans" }),
      ], [
        plot({ h: 260, x: [0, 3], y: [-190, -80], xaxis: "bottom", xticks: [[0.5, "1 Hz"], [1.5, "1 MHz"], [2.5, "30 MHz"]], yticks: [], grid: false, ylabel: "noise in dBm", pad: { l: 20, r: 30, t: 34, b: 42 },
          curves: [block(-190, -176.9, 0.15, 0.85, 2), block(-190, -116.9, 1.15, 1.85, 2), block(-190, -102.1, 2.15, 2.85, 2)], labels: [[0.5, -175, "−176.9", "b", "c2"], [1.5, -115, "−116.9", "b", "c2"], [2.5, -100, "−102.1", "b", "c2"]] }),
        T("The signal-to-noise ratio decides about the quality:"),
        KEY("\\cR{\\SNR} = \\cH{P_r} - \\cH{N}"),
        T("Both powers are in dBm, so the SNR is in dB."),
      ]),

      example(P3, "Example: the power from a television satellite", "EIRP <b class='c2'>52 dBW</b> at <b class='c1'>12.5 GHz</b>, distance <b class='c1'>37 500 km</b>, $L_o$ = <b class='c2'>1 dB</b>. Dish: <b class='c1'>0.6 m</b>, $\\eta = 0.6$.", "the received power $P_r$", [
        ["Sent", T("1 W is 30 dBm, so $52 + 30$ = 82 dBm.")],
        ["Path", "\\cH{L_{fs}} = 32.44 + 20\\log_{10}37\\,500 + 20\\log_{10}12\\,500", "\\cH{L_{fs}} = 32.44 + 91.48 + 81.94 = \\cH{205.9}\\ \\text{dB}"],
        ["Dish", "\\cT{\\lambda} = \\dfrac{3 \\times 10^8}{12.5 \\times 10^9} = \\cT{0.024}\\ \\text{m}", "\\cH{G_r} = \\eta\\Big(\\dfrac{\\pi\\cT{D}}{\\cT{\\lambda}}\\Big)^2 = 0.6\\Big(\\dfrac{\\pi \\times 0.6}{0.024}\\Big)^2 = 3701", "10\\log_{10}3701 = \\cH{35.7}\\ \\text{dBi}"],
        ["Received", "\\cH{P_r} = 82 - 205.9 - 1 + 35.7 = \\cH{-89.2}\\ \\text{dBm}"],
        ["ans", T("−89.2 dBm. This is only 1.2 pW.")],
      ], [
        plot({ h: 330, x: [0, 4], y: [-168, 140], xaxis: "bottom", xticks: [[0.5, "sent"], [3.4, "received"]], yticks: [[-100, "−100"], [-50, "−50"], [0, "0"], [50, "50"]], grid: true, ylabel: "dBm", pad: { l: 62, r: 30, t: 34, b: 42 },
          curves: [flat(82, 0, 1, "s2"), flat(-124.9, 1, 2.6, "s2"), flat(-89.2, 2.6, 4, "s2")], rises: [[1, 82, -124.9, 2, "$L_{fs}$ and $L_o$"], [2.6, -124.9, -89.2, 3, ""]],
          labels: [[0.5, 86, "82", "b", "c2"], [3.4, -86, "−89.2", "b", "c2"], [2.74, -110, "$G_r$", "l", "c3"]] }),
        T("$10^{-89.2/10}$ mW $= 1.2 \\times 10^{-9}$ mW"),
      ], { labelw: 118, gap: 8, show: [[0, 4], [1, 5]] }),

      example(P3, "Example: the margin of a television dish", "$P_r$ = <b class='c2'>−89.2 dBm</b> at a dish with $T_s$ = <b class='c2'>150 K</b>. $B$ = <b class='c1'>30 MHz</b>. The receiver needs an SNR of <b class='c3'>7.9 dB</b>.", "the noise, the SNR and the margin", [
        ["Equation", "\\cH{N} = -174 + 10\\log_{10}\\dfrac{\\cH{T_s}}{290} + 10\\log_{10}\\cT{B}"],
        ["Substitute", "\\cH{N} = -174 + 10\\log_{10}\\dfrac{150}{290} + 10\\log_{10}(30 \\times 10^6)"],
        ["Calculate", "\\cH{N} = -174 - 2.9 + 74.8 = \\cH{-102.1}\\ \\text{dBm}"],
        ["SNR", "\\cR{\\SNR} = \\cH{P_r} - \\cH{N} = -89.2 - (-102.1) = \\cR{12.9}\\ \\text{dB}"],
        ["Margin", "\\cR{M} = 12.9 - 7.9 = \\cR{5.0}\\ \\text{dB}"],
        ["ans", T("The picture is good, and 5 dB are left for bad weather.")],
      ], [
        plot({ h: 250, x: [0, 3], y: [-112, -78], xaxis: "bottom", xticks: [], yticks: [], grid: false, ylabel: "dBm", pad: { l: 20, r: 30, t: 34, b: 14 },
          curves: [flat(-89.2, 0.2, 2.8, "s2"), block(-112, -102.1, 0.2, 2.8, "d"), flat(-94.2, 0.2, 2.8, "s3 pl-dash")], rises: [[1.8, -102.1, -89.2, 3, ""]],
          labels: [[0.25, -88.6, "signal, −89.2", "bl", "c2"], [0.25, -107, "noise, −102.1", "l"], [0.25, -94.6, "needed", "tl", "c3"], [1.86, -98.4, "12.9 dB", "l", "c3"]] }),
        T("The value of 7.9 dB is from the television standard DVB-S2: 8-PSK, when 3 of 4 bits are data."),
      ], { gap: 14, show: [[0, 4]] }),

      QUICK(P3, "a satellite link", [
        ["A satellite is 36 000 km away. Find the delay of one hop, up and down.", "\\cT{\\tau} = \\dfrac{2\\cT{d}}{c} = \\dfrac{2 \\times 36 \\times 10^6}{3 \\times 10^8} = \\cT{0.24}\\ \\text{s}"],
        ["A satellite has an EIRP of 50 dBW. $L_{fs} = 205$ dB, $L_o = 1$ dB, and the dish has 36 dBi. Find $P_r$.", "\\text{EIRP} = 50 + 30 = \\cH{80}\\ \\text{dBm}", "\\cH{P_r} = 80 - 205 - 1 + 36 = \\cH{-90}\\ \\text{dBm}"],
        ["The earth station has $T_s = 145$ K and $B = 10$ MHz. Find its noise power.", "10\\log_{10}\\dfrac{145}{290} = -3, \\qquad 10\\log_{10}\\cT{10^7} = 70", "\\cH{N} = -174 - 3 + 70 = \\cH{-107}\\ \\text{dBm}"],
        ["Find the SNR. The receiver needs 10 dB. How many decibels are left?", "\\cR{\\SNR} = -90 - (-107) = \\cR{17}\\ \\text{dB}", "17 - 10 = \\cR{7}\\ \\text{dB}"],
      ]),

      concept(P3, "Rain takes away the margin", [
        T("Rain in Bangkok exceeds the loss in the figure only 0.2% of the time: $0.002 \\times 8760$ h = 17.5 h per year. At 12 GHz, 4 dB of loss and 3 dB more noise need a margin of 7 dB. The dish of 0.6 m has only 5 dB. This helps:"),
        DEF([
          ["1", 2, "A larger dish", "Double diameter, 4 times the area: +6 dB"],
          ["2", 1, "A lower band", "At 4 GHz (C band), rain takes almost nothing."],
          ["3", 0, "Fewer bits per symbol", "QPSK needs less SNR than 8-PSK. The link becomes slower, but it does not stop."],
          ["4", 0, "A second earth station", "Heavy rain is local. 30 km away, it is often dry."],
        ], { gap: 8 }),
      ], [
        plot({ h: 400, x: [0, 34], y: [0, 31], xaxis: "bottom", xticks: [[12.2, "12.2"], [20, "20"], [29.5, "29.5"]], yticks: [0, 10, 20, 30], xlabel: "GHz", ylabel: "rain loss (dB)", pad: { l: 48, r: 66, t: 34, b: 42 },
          curves: [{ f: (x) => (x < 20 ? 4 + 9 * (x - 12.2) / 7.8 : 13 + 14 * (x - 20) / 9.5), x: [12.2, 29.5], n: 300, cls: "sd pl-dash pl-thin" }, { f: () => 5, x: [0, 34], n: 2, cls: "s3 pl-dash" }], dots: [[12.2, 4, "f2 s2"], [20, 13, "f2 s2"], [29.5, 27, "f2 s2"]],
          labels: [[12.2, 3, "4 dB", "t", "c2"], [20.6, 12.4, "13 dB", "tl", "c2"], [28.6, 27.4, "27 dB", "r", "c2"], [34, 5.2, "margin 5 dB", "br", "c3"]] }),
      ], { src: [SRC("https://www.itu.int/dms_pub/itu-r/md/12/iturka.band/c/R12-ITURKA.BAND-C-0017!!PDF-E.pdf", "Thaicom, ITU workshop 2012")] }),

      solved(P3, "Example: a larger dish for a hotel", "A hotel receives television at 12.5 GHz with a dish of 0.6 m. In dry weather, the SNR is 12.9 dB, and the receiver needs 7.9 dB. Heavy rain takes 4 dB from the signal and also raises the noise by 3 dB. Does the picture stay in this rain? Which diameter must the dish have at least? How large is the margin in the rain with a dish of 0.9 m?", [
        ["In rain", "\\cR{\\SNR} = \\cH{12.9 - 4 - 3} = \\cR{5.9}\\ \\text{dB}"],
        ["Missing", "7.9 - 5.9 = \\cH{2}\\ \\text{dB more gain}"],
        ["Dish", T("The gain grows with $D^2$, so $2 = 20\\log_{10}(D/0.6)$:"), "\\cT{D} = 0.6 \\times 10^{\\,2/20} = 0.6 \\times 1.26 = \\cT{0.76}\\ \\text{m}"],
        ["0.9 m", "20\\log_{10}(0.9/0.6) = \\cH{3.5}\\ \\text{dB more}", "\\cR{M} = 5.9 + 3.5 - 7.9 = \\cR{1.5}\\ \\text{dB}"],
        ["ans", T("No. At least 0.76 m. With 0.9 m, 1.5 dB are left in the rain.")],
      ], plot({ h: 280, x: [0, 3], y: [0, 18], xaxis: "bottom", xticks: [[0.7, "dry"], [2.1, "rain"]], yticks: [0, 5, 10, 15], ylabel: "SNR (dB)", pad: { l: 48, r: 30, t: 34, b: 42 },
        curves: [block(0, 12.9, 0.3, 1.1, 2), flat(7.9, 0, 3, "s3 pl-dash")], labels: [[0.7, 13.1, "12.9", "b", "c2"], [2.95, 8.1, "needed: 7.9", "br", "c3"], [2.1, 3, "?", "c"]] }), { labelw: 104, gap: 12 }),

      /* ---------------- 4. Light in a fibre ---------------- */
      divider(P4, light(280, { kind: "modes", m: "step", k: 2 })),

      (() => {
        const b = [1, 0, 1, 1, 0, 1], v = (t) => b[Math.max(0, Math.min(5, Math.floor(t)))], X = [0, 6.4];
        const soft = (t) => b.reduce((s, x, k) => s + x * (1 / (1 + exp(-(t - k) / 0.09)) - 1 / (1 + exp(-(t - k - 1) / 0.09))), 0);
        return concept(P4, "What a fibre-optic link does", DEF([
          ["1", 1, "Transmitter: a laser or an LED", "The bits switch the light on and off. An LED is a light-emitting diode."],
          ["2", 2, "Fibre", "A thin glass guides the light. On the way, the pulses become weaker and wider."],
          ["3", 3, "Receiver: a photodiode", "It turns the light into a current. A circuit decides for each bit: 0 or 1."],
        ], { rowh: 128, gap: 14 }), [
          mini(130, { x: X, y: [-0.15, 1.5], curves: [{ f: v, x: [0, 5.999], n: 1800, cls: "s1" }], labels: b.map((x, k) => [k + 0.5, 1.02, String(x), "b", "c1"]) }),
          mini(130, { x: X, y: [-1.2, 1.4], curves: [{ f: (t) => v(t) * sin(TAU * 9 * t), x: [0, 5.999], n: 3000, cls: "s2 pl-thin" }] }),
          mini(130, { x: X, y: [-0.15, 1.5], curves: [{ f: (t) => 0.5 * soft(t), n: 900, cls: "s3" }, { f: () => 0.25, n: 2, cls: "sd pl-dash pl-thin" }] }),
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

      concept(P4, "The critical angle", [
        T("<b>Snell's law</b> connects the two angles at a boundary. $n_1$ is the index of the glass with the ray, and $n_2$ the index on the other side:"),
        KEY("n_1\\sin\\cS{\\theta_1} = n_2\\sin\\cS{\\theta_2}"),
        FL([
          ["Limit", T("At the critical angle, the light outside goes along the boundary: $\\theta_2 = 90^\\circ$, and $\\sin 90^\\circ = 1$."), "n_1\\sin\\cS{\\theta_c} = n_2"],
          ["Divide", "\\sin\\cS{\\theta_c} = \\dfrac{n_2}{n_1}"],
          ["Glass, air", "\\sin\\cS{\\theta_c} = \\dfrac{1}{1.5} = 0.667 \\;\\Rightarrow\\; \\cS{\\theta_c} = \\cS{41.8^\\circ}"],
          ["A fibre", "\\sin\\cS{\\theta_c} = \\dfrac{1.460}{1.475} = 0.990 \\;\\Rightarrow\\; \\cS{\\theta_c} = \\cS{81.8^\\circ}"],
        ], { labelw: 116, gap: 10, frag: false }),
      ], [
        light(170, { kind: "bounce", n1: 1.5, n2: 1, th: 41.81, lab: "41.8°", L: 100, y: 76 }),
        T("Glass and air: the light goes along the boundary."),
        light(170, { kind: "bounce", n1: 1.475, n2: 1.46, th: 83, lab: "&nbsp;", up: "cladding", down: "core", L: 100, y: 76 }),
        T("Core and cladding: 83° is more than 81.8°, so all the light comes back into the core."),
      ]),

      concept(P4, "The numerical aperture", [
        T("Light enters the fibre from the air. The steepest ray that stays inside gives the limit."),
        FL([
          ["Inside", T("The ray must meet the cladding at $\\theta_c$ or more. So its angle to the axis is at most $90^\\circ - \\theta_c$.")],
          ["Entrance", T("Snell's law from air ($n = 1$) into the core:"), "\\sin\\cS{\\theta_{\\max}} = n_1\\sin(\\cS{90^\\circ - \\theta_c}) = n_1\\cos\\cS{\\theta_c}"],
          ["Cosine", rule("\\cos\\theta = \\sqrt{1 - \\sin^2\\theta}"), "\\sin\\cS{\\theta_{\\max}} = n_1\\sqrt{1 - \\sin^2\\cS{\\theta_c}}"],
          ["Insert", "\\sin\\cS{\\theta_{\\max}} = n_1\\sqrt{1 - \\dfrac{n_2^2}{n_1^2}} = \\sqrt{n_1^2 - n_2^2}"],
        ], { labelw: 104, gap: 8, frag: false }),
        KEY("\\text{NA} = \\sin\\cS{\\theta_{\\max}} = \\sqrt{n_1^2 - n_2^2}", { tone: "ans" }),
      ], [
        light(330, { kind: "na" }),
        T("The <b>numerical aperture</b> NA describes the cone of light that the fibre accepts. The light of an LED goes in all directions, so it needs a large NA."),
      ]),

      { kind: "visual", part: P4, title: "A ray in a fibre",
        blocks: [T("The green cone shows the angles that the fibre accepts. This ray enters at 10° and is reflected without loss. On the website, change the angle: outside the cone, light leaves the core at each reflection (red)."),
          W("fibreRay", { th: 10 })] },

      example(P4, "Example: the largest angle of a fibre", "The core has $n_1 = 1.475$ and the cladding $n_2 = 1.460$. A lamp sends light into the fibre at <b class='c4'>15°</b> to the axis.", "$\\theta_c$, NA, and whether this light stays", [
        ["Critical", "\\sin\\cS{\\theta_c} = \\dfrac{n_2}{n_1} = \\dfrac{1.460}{1.475} = 0.9898 \\;\\Rightarrow\\; \\cS{\\theta_c} = \\cS{81.8^\\circ}"],
        ["Equation", "\\text{NA} = \\sin\\cS{\\theta_{\\max}} = \\sqrt{n_1^2 - n_2^2}"],
        ["Substitute", "\\text{NA} = \\sqrt{1.475^2 - 1.460^2} = \\sqrt{2.1756 - 2.1316}"],
        ["Calculate", "\\text{NA} = \\sqrt{0.0440} = 0.210", "\\cS{\\theta_{\\max}} = \\sin^{-1}0.210 = \\cS{12.1^\\circ}"],
        ["ans", T("15° is more than 12.1°, so this light leaves the core.")],
      ], [
        light(250, { kind: "na" }),
        T("The indices differ by only 1%. So the ray stays close to the axis: inside, its angle is at most 90° − 81.8° = 8.2°."),
      ], { gap: 13 }),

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

      solved(P4, "Example: a broken earth wire", "A storm breaks the earth wire of a power line, and with it the fibres inside. At substation A, a technician sends a short pulse of light into a fibre with the index 1.468. The echo from the break comes back after 318 µs. The towers stand 350 m apart, and tower 1 is 350 m from A. Between which towers is the break? The error of the time is 0.1 µs. How large is the error of the distance?", [
        ["Equation", T("The light goes there and back:"), "2\\cT{\\ell} = \\dfrac{c}{n}\\,\\cT{t} \\;\\Rightarrow\\; \\cT{\\ell} = \\dfrac{c\\,\\cT{t}}{2n}"],
        ["Distance", "\\cT{\\ell} = \\dfrac{3 \\times 10^8 \\times \\cT{318 \\times 10^{-6}}}{2 \\times 1.468} = \\cT{32\\,490}\\ \\text{m}"],
        ["Tower", "\\cT{32\\,490}/\\cT{350} = 92.8: \\;\\text{after tower 92}"],
        ["Error", "\\dfrac{3 \\times 10^8 \\times \\cT{0.1 \\times 10^{-6}}}{2 \\times 1.468} = \\cT{10}\\ \\text{m}"],
        ["ans", T("Between the towers 92 and 93. The error is 10 m.")],
      ], [
        place(150, "grid"),
        mini(130, { x: [0, 10], y: [0, 1.4], xaxis: "bottom", pad: { l: 10, r: 40, t: 14, b: 10 }, curves: [[1, 1], [8, 0.35]].map(([c, a]) => ({ f: (t) => a * exp(-Math.pow((t - c) / 0.18, 2)), x: [c - 0.8, c + 0.8], n: 200, cls: "s2", fill: "f2" })), labels: [[1.5, 0.75, "sent", "l"], [8, 0.42, "echo", "b"]] }),
      ], { labelw: 108, gap: 6 }),

      /* ---------------- 5. Dispersion ---------------- */
      divider(P5, { x: [0, 4], y: [-0.1, 1.3], xaxis: "bottom", curves: [1, 2.6].map((c) => ({ f: (t) => (abs(t - c) < 0.4 ? 1 : 0), n: 2400, cls: "sd pl-dash" })).concat({ f: (t) => [1, 2.6].reduce((s, c) => s + 0.8 * exp(-Math.pow((t - c) / 0.55, 2)), 0), cls: "s2" }) }),

      { kind: "visual", part: P5, title: "Pulses spread in a fibre",
        blocks: [T("Each pulse becomes wider on its way: this is <b>dispersion</b>. When the bits overlap, the receiver makes errors. This is a step-index fibre. On the website, change the fibre, the length and the bit rate."),
          W("dispersion", { mode: "step", L: 2, R: 4 }),
          KEY("\\cT{\\Delta t} \\le \\dfrac{\\cT{T_b}}{2} \\;\\;\\text{(at most half of a bit)}, \\quad \\cT{T_b} = \\dfrac{1}{\\cT{R_b}} \\;\\;\\Rightarrow\\;\\; \\cT{R_b} \\le \\dfrac{1}{2\\,\\cT{\\Delta t}}"),
          T("$\\Delta t$ is the spread of a pulse, $T_b$ the time of one bit, and $R_b$ the bit rate.")] },

      concept(P5, "Modal dispersion: with numbers", [
        T("In a step-index fibre, the light takes many paths. Take 1 km of fibre with $n_1 = 1.480$ and $n_2 = 1.460$."),
        FL([
          ["Shortest", T("The light along the axis has a path of 1000 m.")],
          ["Longest", T("The steepest ray meets the cladding at $\\theta_c$. Its path is longer by the factor $n_1/n_2$:"), "1000 \\times \\dfrac{1.480}{1.460} = \\cT{1013.7}\\ \\text{m}"],
          ["Speed", "\\dfrac{c}{n_1} = \\dfrac{3 \\times 10^8}{1.480} = 2.027 \\times 10^8\\ \\text{m/s}"],
          ["Spread", T("The last light has 13.7 m more to go:"), "\\cT{\\Delta t} = \\dfrac{13.7}{2.027 \\times 10^8} = \\cT{67.6}\\ \\text{ns}"],
        ], { labelw: 104, gap: 12, frag: false }),
        T("A very short pulse becomes 67.6 ns long. At 10 Mb/s, one bit has only 100 ns."),
      ], [
        light(340, { kind: "modal" }),
        T("In a graded-index fibre, the light is faster near the edge. The long paths are then faster too, and the spread is about 200 times smaller."),
      ]),

      concept(P5, "Modal dispersion: the formula", [
        T("The same steps with letters. $\\ell$ is the length of the fibre."),
        FL([
          ["Factor", T("At $\\theta_c$, each part $x$ of the axis becomes $x/\\sin\\theta_c$, and $\\sin\\theta_c = n_2/n_1$. So the path is"), "\\cT{\\ell} \\times \\dfrac{n_1}{n_2}"],
          ["Extra", T("It is longer than the axis by"), "\\cT{\\ell}\\,\\dfrac{n_1}{n_2} - \\cT{\\ell} = \\cT{\\ell}\\,\\dfrac{n_1 - n_2}{n_2}"],
          ["Time", T("Divide by the speed $c/n_1$. This is the same as multiplying by $n_1/c$.")],
        ], { labelw: 96, gap: 12, frag: false }),
        KEY("\\cT{\\Delta t} = \\dfrac{\\cT{\\ell}\\,n_1}{c} \\cdot \\dfrac{n_1 - n_2}{n_2}", { tone: "ans" }),
      ], [
        light(340, { kind: "modal" }),
        T("Check with 1 km:"),
        M("\\dfrac{1000 \\times 1.480}{3 \\times 10^8} \\cdot \\dfrac{0.020}{1.460} = 67.6\\ \\text{ns}"),
      ]),

      (() => {
        const Dc = (l) => 0.0225 * (l - Math.pow(1312, 4) / Math.pow(l, 3));
        return concept(P5, "Chromatic dispersion: each wavelength has its speed", [
          T("A single-mode fibre has only one path. But each source sends a small range of wavelengths, and each wavelength has its own speed in glass."),
          KEY("\\cT{\\Delta t} = \\cT{D_c}\\,\\cT{\\ell}\\,\\cT{\\Delta\\lambda}", { tone: "ans" }),
          DEF([
            ["$D_c$", 1, "Dispersion of the fibre, in ps/(nm·km)", "At 1550 nm, it is 17: waves with 1 nm between them arrive 17 ps apart after each km. The value is measured, and the data sheet gives it."],
            ["$\\Delta\\lambda$", 1, "Width of the source, in nm", "An LED has about 50 nm, a good laser 0.1 nm."],
            ["$\\ell$", 1, "Length of the fibre, in km", "Double length, double spread"],
          ], { gap: 9 }),
        ], [
          plot({ h: 258, x: [1260, 1610], y: [-6, 25], xaxis: "zero", xticks: [[1310, "1310"], [1550, "1550"]], yticks: [[0, "0"], [17, "17"]], xlabel: "nm", ylabel: "$D_c$", pad: { l: 40, r: 54, t: 34, b: 42 }, curves: [{ f: Dc, cls: "s1" }], dots: [[1550, 17, "f2 s2"], [1312, 0, "f3 s3"]] }),
          mini(190, { x: [1450, 1650], y: [0, 1.3], xaxis: "bottom", xlabel: "$\\lambda$", pad: { l: 14, r: 40, t: 14, b: 12 }, curves: [{ f: (l) => 0.5 * exp(-Math.pow((l - 1550) / 30, 2)), cls: "s2", fill: "f2" }, { f: (l) => 1.15 * exp(-Math.pow((l - 1550) / 1.2, 2)), n: 1600, cls: "s1" }], labels: [[1556, 1, "laser", "l", "c1"], [1590, 0.36, "LED", "l", "c2"]] }),
        ]);
      })(),

      example(P5, "Example: an old step-index fibre", "A step-index fibre of <b class='c1'>2 km</b> has $n_1 = 1.480$ and $n_2 = 1.460$.", "$\\Delta t$, the highest $R_b$, and the longest link for 10 Mb/s", [
        ["Equation", "\\cT{\\Delta t} = \\dfrac{\\cT{\\ell}\\,n_1}{c} \\cdot \\dfrac{n_1 - n_2}{n_2}, \\qquad \\cT{R_b} \\le \\dfrac{1}{2\\,\\cT{\\Delta t}}"],
        ["Spread", "\\cT{\\Delta t} = \\dfrac{2000 \\times 1.480}{3 \\times 10^8} \\cdot \\dfrac{1.480 - 1.460}{1.460} = \\cT{135}\\ \\text{ns}"],
        ["Bit rate", "\\cT{R_b} \\le \\dfrac{1}{2 \\times \\cT{135 \\times 10^{-9}}} = \\cT{3.7 \\times 10^6}\\ \\text{b/s}"],
        ["10 Mb/s", T("Half of a bit is 50 ns, and 1 km brings 67.6 ns:"), "\\cT{\\ell} \\le \\cT{50}/\\cT{67.6} = \\cT{0.74}\\ \\text{km}"],
        ["ans", T("135 ns, 3.7 Mb/s, and 740 m for 10 Mb/s")],
      ], [
        light(130, { kind: "modes", m: "step" }),
        T("The bit rate times the length is constant: 3.7 Mb/s × 2 km = 7.4 Mb/s × 1 km. This product describes how good a multimode fibre is."),
      ], { gap: 10 }),

      example(P5, "Example: a laser over 80 km", "A laser at 1550 nm has the width <b class='c1'>0.1 nm</b>. The single-mode fibre is <b class='c1'>80 km</b> long, with $D_c$ = <b class='c1'>17 ps/(nm·km)</b>.", "$\\Delta t$, $R_b$, and $\\ell$ for 10 Gb/s", [
        ["Equation", "\\cT{\\Delta t} = \\cT{D_c}\\,\\cT{\\ell}\\,\\cT{\\Delta\\lambda}, \\qquad \\cT{R_b} \\le \\dfrac{1}{2\\,\\cT{\\Delta t}}"],
        ["Spread", "\\cT{\\Delta t} = \\cT{17} \\times \\cT{80} \\times \\cT{0.1} = \\cT{136}\\ \\text{ps}"],
        ["Bit rate", "\\cT{R_b} \\le \\dfrac{1}{2 \\times \\cT{136 \\times 10^{-12}}} = \\cT{3.7 \\times 10^9}\\ \\text{b/s}"],
        ["10 Gb/s", T("Half of a bit is 50 ps:"), "\\cT{\\ell} \\le \\dfrac{\\cT{\\Delta t}}{\\cT{D_c}\\,\\cT{\\Delta\\lambda}} = \\dfrac{\\cT{50}}{\\cT{17} \\times \\cT{0.1}} = \\cT{29}\\ \\text{km}"],
        ["ans", T("136 ps, 3.7 Gb/s, and 29 km for 10 Gb/s")],
      ], [
        light(130, { kind: "modes", m: "single" }),
        T("1000 times faster than the step-index fibre, over 40 times the length. A faster link needs a laser with a smaller width, or a second fibre that takes the spread back."),
      ], { gap: 11 }),

      /* ---------------- 6. Planning a fibre link ---------------- */
      divider(P6, { x: [0, 5], y: [-32, 6], xaxis: "bottom", curves: [block(-32, 0, 0.1, 0.9, 1), block(-11, 0, 1.1, 1.9, 2), block(-14, -11, 2.1, 2.9, 2), block(-32, -14, 3.1, 3.9, 1), flat(-24, 0, 5, "s3 pl-dash")] }),

      { kind: "visual", part: P6, title: "Loss against wavelength",
        blocks: [T("The <b>attenuation</b> $\\alpha$ is the loss of the fibre in dB/km. Links use the three blue wavelengths. The loss has its minimum near 1550 nm. On the website, move the green line."),
          W("lossSpectrum", { lam: 1550, h: 330 }),
          T("Scattering falls with $1/\\lambda^4$. Above 1600 nm, the glass itself absorbs the light. This is a single-mode fibre. At 850 nm, a multimode fibre loses a little more: about 2.5 dB/km.")] },

      { kind: "concept", part: P6, title: "Choose the wavelength",
        blocks: [TB(["", "850 nm", "1310 nm", "1550 nm"], [
          ["Loss", "about 2.5 dB/km", "about 0.35 dB/km", "about 0.20 dB/km"],
          ["Fibre", "multimode", "single-mode", "single-mode"],
          ["Dispersion", "modal", "almost none", "17 ps/(nm·km)"],
          ["Strengths", "cheap lasers and connectors", "the pulses stay short, simple lasers", "the lowest loss, and optical amplifiers exist"],
          ["Limits", "short links only", "no simple optical amplifier", "a fast link needs a laser with a small width"],
          ["Typical use", "inside a building or a substation", "between the substations of a city", "long lines, cables in the sea"],
          ["Choose it when", "<b>the link has less than about 2 km</b>", "<b>it has up to about 40 km</b>", "<b>it is longer, or carries many lasers</b>"],
        ], { full: true, widths: [160, 300, 320, 340] })] },

      { kind: "concept", part: P6, title: "Choose the light source and the detector",
        blocks: [TB(["", "Strengths", "Limits", "Choose it when"], [
          ["LED", "cheap, simple, lives long", "little power, wide spectrum (about 50 nm), up to about 100 Mb/s", "the link is short and slow, with multimode fibre"],
          ["Laser diode", "1 mW and more, narrow spectrum, many Gb/s", "costs more, sensitive to temperature", "the link is long or fast"],
          ["PIN photodiode", "simple, works with a low voltage", "needs more light", "enough light arrives"],
          ["APD (avalanche photodiode)", "multiplies the current: 5 to 10 dB more sensitive", "needs a high voltage, adds noise", "every decibel counts, on the longest links"],
        ], { full: true, widths: [210, 310, 320, 280] }),
          T("LED and laser are the sources, PIN photodiode and APD the detectors. A photodiode gives about 0.9 A for each watt of light at 1550 nm: 10 µW become a current of 9 µA.")] },

      concept(P6, "The power budget", [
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

      example(P6, "Example: a link of 50 km", "$P_t$ = <b class='c2'>0 dBm</b>, 1550 nm, <b class='c2'>0.22 dB/km</b>, <b class='c1'>50 km</b>, 2 connectors of 0.5 dB, 9 splices of 0.1 dB, $P_{\\min}$ = <b class='c2'>−28 dBm</b>. A margin of 3 dB is required.", "$P_r$ and $M$", [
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

      example(P6, "Example: the longest link without an amplifier", "$P_t$ = <b class='c2'>−3 dBm</b>, $P_{\\min}$ = <b class='c2'>−30 dBm</b>, $M$ = <b class='c2'>5 dB</b>, 2 connectors of 0.75 dB. One splice of 0.1 dB for every 5 km.", "$\\ell$ at 1310 nm and at 1550 nm", [
        ["Allowed", "\\text{loss} = \\cH{P_t} - \\cH{P_{\\min}} - \\cR{M} - \\cH{L_c}", "\\text{loss} = -3 - (-30) - 5 - 1.5 = \\cH{20.5}\\ \\text{dB}"],
        ["Per km", T("Fibre and splices together, in dB/km:"), "0.35 + \\dfrac{0.1}{5} = \\cH{0.37}, \\qquad 0.20 + \\dfrac{0.1}{5} = \\cH{0.22}"],
        ["1310 nm", "\\cT{\\ell} = \\dfrac{20.5}{0.37} = \\cT{55}\\ \\text{km}"],
        ["1550 nm", "\\cT{\\ell} = \\dfrac{20.5}{0.22} = \\cT{93}\\ \\text{km}"],
        ["ans", T("At most 55 km, or 93 km at 1550 nm")],
      ], [
        plot({ h: 270, x: [0, 100], y: [-34, 4], xaxis: "bottom", xticks: [0, [55, "55"], [93, "93"]], yticks: [[-25, "−25"], [-3, "−3"]], xlabel: "km", ylabel: "dBm", grid: true, pad: { l: 58, r: 58, t: 34, b: 42 },
          curves: [{ f: (x) => -4.5 - 0.37 * x, x: [0, 55.4], n: 2, cls: "s2" }, { f: (x) => -4.5 - 0.22 * x, x: [0, 93.2], n: 2, cls: "s1" }, flat(-25, 0, 100, "s3 pl-dash")], labels: [[50, -25.4, "1310 nm", "t", "c2"], [102, -25.4, "1550 nm", "tr", "c1"], [2, -25.4, "limit", "tl", "c3"]] }),
        T("The limit is −30 + 5 = −25 dBm. The connectors take 1.5 dB at the start."),
      ], { gap: 9, show: [[0, 4], [1, 4]] }),

      QUICK(P6, "a fibre link", [
        ["A fibre has $n_1 = 1.50$ and $n_2 = 1.47$. Find the numerical aperture and the largest angle.", "\\text{NA} = \\sqrt{1.50^2 - 1.47^2} = \\sqrt{0.0891} = 0.298", "\\cS{\\theta_{\\max}} = \\sin^{-1}(0.298) = \\cS{17.4^\\circ}"],
        ["A laser of 0.1 nm sends over 100 km, with $D_c = 17$ ps/(nm·km). Find the highest bit rate.", "\\cT{\\Delta t} = \\cT{D_c}\\,\\cT{\\ell}\\,\\cT{\\Delta\\lambda} = 17 \\times 100 \\times 0.1 = 170\\ \\text{ps}", "\\cT{R_b} \\le \\dfrac{1}{2\\,\\cT{\\Delta t}} = \\dfrac{1}{340 \\times 10^{-12}} = \\cT{2.9}\\ \\text{Gb/s}"],
        ["A fibre link has 40 km with 0.25 dB per km. $P_t = 0$ dBm, the connectors lose 1 dB and the splices 0.5 dB. Find $P_r$.", "\\cH{\\alpha}\\cT{\\ell} = 0.25 \\times 40 = 10\\ \\text{dB}", "\\cH{P_r} = 0 - 10 - 1 - 0.5 = \\cH{-11.5}\\ \\text{dBm}"],
        ["The fibre may lose 22 dB in total, with 0.25 dB per km. How long can it be?", "\\cT{\\ell} = \\dfrac{22}{0.25} = \\cT{88}\\ \\text{km}"],
      ]),

      concept(P6, "Many lasers and optical amplifiers", [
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

      solved(P6, "Example: 210 km between two power stations", "Two power stations are 210 km apart, with a substation 100 km from the first one. The OPGW between them loses 0.25 dB/km with its splices. The laser sends +3 dBm at 1550 nm, and the receiver needs −28 dBm. The margin must be at least 3 dB. Show that the link does not work without help. Then put an optical amplifier of 25 dB into the substation. Which power arrives there, which power arrives at the end, and is the margin good enough?", [
        ["Without", "\\cH{P_r} = 3 - 0.25 \\times 210 = \\cH{-49.5}\\ \\text{dBm}: \\;\\text{too little}"],
        ["Amplifier", "\\text{in: } \\cH{3} - \\cH{0.25} \\times \\cT{100} = \\cH{-22}\\ \\text{dBm}", "\\text{out: } \\cH{-22} + \\cH{25} = \\cH{3}\\ \\text{dBm}"],
        ["End", "\\cH{P_r} = \\cH{3} - \\cH{0.25} \\times \\cT{110} = \\cH{-24.5}\\ \\text{dBm}"],
        ["Margin", "\\cR{M} = \\cH{-24.5} - (\\cH{-28}) = \\cR{3.5}\\ \\text{dB}"],
        ["ans", T("With the amplifier, it works: 3.5 dB is more than 3 dB.")],
      ], [
        place(122, "grid"),
        plot({ h: 176, x: [0, 210], y: [-56, 22], xaxis: "bottom", xticks: [[0, "0"], [100, "100"], [210, "210"]], yticks: [[-28, "−28"], [3, "3"]], xlabel: "km", ylabel: "dBm", grid: true, pad: { l: 54, r: 58, t: 34, b: 42 }, curves: [flat(-28, 0, 210, "s3 pl-dash"), { f: (x) => (x < 100 ? 3 - 0.25 * x : 3 - 0.25 * (x - 100)), x: [0, 210], n: 1600, cls: "s2" }], dots: [[0, 3, "f2 s2"], [210, -24.5, "f3 s3"]] }),
      ], { labelw: 112, gap: 6 }),

      concept(P6, "Fibres in the earth wire of a power line", [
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

      solved(P6, "Example: three links of a solar farm", "A company builds a solar farm. Choose the fibre, the wavelength and the light source for each link, and give the reasons. (a) 80 inverters send 1 Mb/s each to a control room, at most 900 m away. The price counts. (b) The control room sends 1 Gb/s to a substation 28 km away. (c) The substation is connected with the national control centre, 140 km away, and later many companies will rent capacity in this fibre.", [
        ["", T("Multimode, 850 nm, LED: the links are short and slow, and these parts are the cheapest.")],
        ["", T("Single-mode, 1310 nm, laser: about 10 dB of loss is no problem, and there is almost no dispersion.")],
        ["", T("Single-mode, 1550 nm, laser with a small width: the lowest loss. An EDFA and more lasers (WDM) can be added later.")],
      ], [
        place(96, "town", "900 m"),
        place(96, "cable", "28 km"),
        place(110, "grid", "140 km"),
      ], { labelw: 0, letters: true, gap: 16 }),

      inClass(3, 1, 2, practice(P6, "Practice: choose the laser for 60 km", "Two control centres are 60 km apart and need 10 Gb/s over a single-mode fibre. The link may lose 22 dB in the fibre. Laser A sends at 1550 nm (0.20 dB/km, 17 ps/(nm·km)), and laser B at 1310 nm (0.35 dB/km, 1 ps/(nm·km)). Both have a width of 0.1 nm. Which laser works? Laser A also exists with a smaller width. Which width is necessary, and what is then the advantage of A?", [
        ["Allowed", "\\cT{\\Delta t} \\le \\dfrac{\\cT{T_b}}{2} = \\cT{50}\\ \\text{ps}, \\qquad \\text{loss} \\le \\cH{22}\\ \\text{dB}"],
        ["Laser A", "\\cT{17 \\times 60 \\times 0.1} = \\cT{102}\\ \\text{ps}, \\;\\; \\cH{0.20} \\times \\cT{60} = \\cH{12}"],
        ["Laser B", "\\cT{1 \\times 60 \\times 0.1} = \\cT{6}\\ \\text{ps}, \\;\\; \\cH{0.35} \\times \\cT{60} = \\cH{21}"],
        ["Width", "\\cT{\\Delta\\lambda} \\le \\dfrac{\\cT{50}}{\\cT{17} \\times \\cT{60}} = \\cT{0.049}\\ \\text{nm}"],
        ["ans", T("Laser B works, with 1 dB to spare. Laser A needs 0.049 nm. It then has 10 dB to spare.")],
      ], [
        place(110, "cable", "60 km"),
        light(120, { kind: "modes", m: "single" }),
      ], { labelw: 104, gap: 8 })),

      inClass(3, 2, 2, practice(P6, "Practice: less light than calculated", "A new link of 24 km connects a dam with its control centre. The laser sends −3 dBm. The fibre loses 0.35 dB/km, and the link has 4 connectors of 0.5 dB and 6 splices of 0.1 dB. A technician measures only −19.5 dBm at the end. The receiver needs −23 dBm, and the company requires a margin of 6 dB. How much extra loss does the link have? Which part of the light passes through this bad place? Must it be repaired?", [
        ["Planned", "\\cH{P_r} = \\cH{P_t} - \\cH{\\alpha}\\cT{\\ell} - \\cH{L_c} - \\cH{L_s}", "\\cH{-3} - \\cH{8.4} - \\cH{2.0} - \\cH{0.6} = \\cH{-14.0}\\ \\text{dBm}"],
        ["Extra", "\\cH{-14.0} - (\\cH{-19.5}) = \\cH{5.5}\\ \\text{dB}, \\quad 10^{-\\cH{5.5}/10} = 0.28"],
        ["Margin", "\\cR{M} = \\cH{-19.5} - (\\cH{-23}) = \\cR{3.5}\\ \\text{dB}"],
        ["ans", T("Only 28% passes, perhaps a dirty connector. Yes: 3.5 dB is less than 6 dB.")],
      ], [
        W("chain", { w: FW, h: 108, blocks: [["Laser", "−3 dBm", ""], ["Fibre", "24 km", ""], ["Meter", "−19.5", ""]] }),
        light(150, { kind: "modes", m: "single" }),
      ], { labelw: 92, gap: 10 })),

      /* ---------------- 7. Choosing a medium ---------------- */
      divider(P7, reach(340, false)),

      concept(P7, "Five questions before the choice", DEF([
        ["1", 1, "Distance and ground", "Is there a line of sight, a way for a cable, or only an ocean between the places?"],
        ["2", 2, "Data rate", "A fibre carries the most. On radio, all users share one band."],
        ["3", 0, "Movement", "Only radio and satellites reach users who move."],
        ["4", 1, "Delay", "Each hop over a GEO satellite needs 0.25 s."],
        ["5", 0, "Cost and time", "A dish is ready in days. A cable needs months, but it then works for decades."],
      ], { gap: 10 }), [
        reach(430, true),
        T("Typical values for one link"),
      ]),

      { kind: "concept", part: P7, title: "Strengths and limits of four media",
        blocks: [TB(["", "Strengths", "Limits", "Uses"], [
          ["Radio wave", "covers a wide area, reaches users who move, needs no cable", "shared and narrow bands, interference, fading behind houses and hills", "mobile phones, FM radio, Wi-Fi, meters"],
          ["Microwave link", "up to 10 Gb/s, ready in days, no trench and no land in between", "needs a line of sight, about 50 km for each hop, heavy rain weakens it", "base stations, links between buildings"],
          ["Satellite", "reaches oceans and remote places, one signal for a whole country", "long delay (GEO), rain, shared capacity, often an operator abroad", "television, ships, villages, GPS"],
          ["Optical fibre", "the highest data rate, 0.2 dB/km, no interference from high voltage", "needs a route and months of work, a digger can cut it, no moving users", "internet, cables in the sea, OPGW"],
        ], { full: true, widths: [150, 345, 355, 270] })] },

      concept(P7, "When to choose which medium", DEF([
        ["1", 4, "Radio wave", "Choose it when the users move, or when many small stations lie around one centre."],
        ["2", 3, "Microwave link", "Choose it when two fixed places see each other, and a cable is too slow to build."],
        ["3", 1, "Satellite", "Choose it far away from cables and masts, or when one signal goes to a whole country."],
        ["4", 2, "Optical fibre", "Choose it when the data rate is high or will grow, when the link is long, or beside high voltage."],
      ], { rowh: 122, gap: 10 }), [place(120, "radio"), place(120, "hop"), place(120, "sea"), place(120, "undersea")]),

      example(P7, "Example: a wind farm in the sea", "A wind farm is built <b class='c1'>40 km</b> from the coast. Its turbines send <b class='c1'>2 Gb/s</b> of measurements and pictures. A power cable to the coast is laid at the same time.", "the medium, with two reasons", [
        ["Radio", T("Too slow: all users share the band.")],
        ["Satellite", T("2 Gb/s are too much for one user.")],
        ["Microwave", T("40 km over the sea need high masts, and the water reflects the beam.")],
        ["Fibre", T("It lies inside the power cable: no work of its own. 2 Gb/s are easy.")],
        ["ans", T("Optical fibre: a very high data rate, and the way for it exists already")],
      ], [
        place(190, "wind", "40 km"),
        T("A complete answer names the medium, two reasons that fit this case, and the limit that remains. Here, an anchor can break the cable, and the repair takes weeks."),
      ], { gap: 6 }),

      inClass(4, 1, 2, practice(P7, "Practice: four links of an electricity company", "Choose the medium for each link, and give two reasons. (a) A new 500 kV line of 240 km gets relays that compare the currents at both ends. (b) 70 switches on poles, in a district with a radius of 20 km, send some bytes per hour. (c) After a storm, an island has no masts and no cables. The repair team needs internet today. (d) The control centre moves for three months into a building 9 km away, in sight. It needs 1 Gb/s.", [
        ["", T("Fibre in the earth wire: a delay of about 1 ms, and the field of the line does not disturb it.")],
        ["", T("Radio: one mast reaches all the switches, and each new one needs only a small antenna.")],
        ["", T("Satellite (LEO): it needs nothing on the island, and a flat antenna works after minutes.")],
        ["", T("Microwave link: 1 Gb/s over a clear path, and the dishes can be used again later.")],
      ], [
        answer(1, 70, "grid", "", { opgw: true }), answer(2, 70, "points", "", { waves: true }), answer(3, 74, "island"), answer(4, 70, "roofs"),
      ], { labelw: 0, letters: true, gap: 8 })),

      inClass(4, 2, 2, practice(P7, "Practice: a second path for a dam", "A buried fibre connects a dam with its control centre. Diggers cut it three times a year, and each repair takes 12 hours. The company wants a second path. Offer A is another fibre in the same trench. Offer B is a microwave link over the valley, which fails for 5 hours per year in heavy rain. For how long per year is the fibre broken? For how long do both paths fail together with offer B, if the faults are independent? Which offer is better, and why?", [
        ["Fibre", "3 \\times \\cT{12} = \\cT{36}\\ \\text{h per year}, \\quad \\dfrac{\\cT{36}}{\\cT{8760}} = 0.0041"],
        ["Offer B", T("In 0.41% of the 5 h, the fibre is broken too:"), "\\cT{5}\\ \\text{h} \\times 0.0041 = \\cT{0.021}\\ \\text{h} = \\cT{74}\\ \\text{s per year}"],
        ["Offer A", T("The same digger cuts both fibres: 36 h.")],
        ["ans", T("Offer B: 74 s, not 36 h. The two paths must not have the same faults.")],
      ], [
        place(150, "hills"),
        place(130, "hop"),
      ], { labelw: 96, gap: 10 })),

      /* ---------------- 8. Chapter review and homework ---------------- */
      divider(P8, sky(320, { ss: 1.2, s: 1.3, kind: "both" })),

      { kind: "summary", part: P8, title: "Summary",
        cols: [[
          DEF([
            ["1", 1, "A satellite is a relay in space", "Uplink and downlink have different frequencies. Rain weakens the high bands."],
            ["2", 1, "GEO, MEO or LEO", "A high orbit sees more of the earth, but it has a longer period and a longer delay."],
            ["3", 2, "The link budget", "The path takes about 206 dB. The dish and the cold sky make the signal readable."],
          ], { gap: 14 }),
        ], [
          DEF([
            ["4", 1, "Light stays in the core", "Beyond the critical angle, it is reflected without loss."],
            ["5", 1, "Dispersion limits the bit rate", "Pulses spread by at most half of a bit. Single-mode fibre is best."],
            ["6", 2, "Loss limits the length", "0.2 dB/km at 1550 nm. Plan 3 to 6 dB of margin, or add an optical amplifier."],
          ], { gap: 14 }),
        ]],
        bottom: [T("Choose a medium by distance, data rate, movement, delay, cost and time. Give an important link a second path of another kind.")] },

      { kind: "formulas", part: P8, title: "Key formulas (1): satellites",
        cols: [[
          KEY("v = \\sqrt{\\dfrac{\\mu}{\\cT{r}}}, \\qquad \\cT{T} = 2\\pi\\sqrt{\\dfrac{\\cT{r}^3}{\\mu}}, \\qquad \\cT{r} = \\cT{R + h}"),
          KEY("\\mu = 3.986 \\times 10^{14}\\ \\text{m}^3/\\text{s}^2, \\quad \\cT{R} = \\cT{6378}\\ \\text{km}"),
          KEY("\\cR{\\text{share}} = \\dfrac{\\cT{h}}{2\\cT{r}}, \\qquad \\cT{\\tau} = \\dfrac{2\\cT{d}}{c}"),
          KEY("\\cT{h} \\le \\cT{d} \\le \\sqrt{\\cT{r}^2 - \\cT{R}^2}"),
          KEY("\\cH{G_r} = 10\\log_{10}\\Big(\\eta\\Big(\\dfrac{\\pi\\cT{D}}{\\cT{\\lambda}}\\Big)^2\\Big)"),
        ], [
          KEY("\\cT{f_{\\text{down}}} = \\cT{f_{\\text{up}}} - \\cT{f_{\\text{LO}}}"),
          KEY("\\cH{P_r} = \\cH{\\text{EIRP}} - \\cH{L_{fs}} - \\cH{L_o} + \\cH{G_r}"),
          KEY("\\cH{L_{fs}} = 32.44 + 20\\log_{10}d_{\\text{km}} + 20\\log_{10}f_{\\text{MHz}}"),
          KEY("\\cH{N} = -174 + 10\\log_{10}\\dfrac{\\cH{T_s}}{290} + 10\\log_{10}\\cT{B}"),
          KEY("\\cR{\\SNR} = \\cH{P_r} - \\cH{N}"),
        ]] },

      { kind: "formulas", part: P8, title: "Key formulas (2): optical fibre",
        cols: [[
          KEY("\\text{speed} = \\dfrac{c}{n}, \\qquad \\cT{\\tau} = \\dfrac{\\cT{\\ell}\\,n}{c}"),
          KEY("\\sin\\cS{\\theta_c} = \\dfrac{n_2}{n_1}"),
          KEY("\\text{NA} = \\sin\\cS{\\theta_{\\max}} = \\sqrt{n_1^2 - n_2^2}"),
          KEY("\\cH{P_r} = \\cH{P_t} - \\cH{\\alpha}\\cT{\\ell} - \\cH{L_c} - \\cH{L_s}"),
          KEY("\\cR{M} = \\cH{P_r} - \\cH{P_{\\min}}"),
        ], [
          KEY("\\text{modal: } \\cT{\\Delta t} = \\dfrac{\\cT{\\ell}\\,n_1}{c} \\cdot \\dfrac{n_1 - n_2}{n_2}"),
          KEY("\\text{chromatic: } \\cT{\\Delta t} = \\cT{D_c}\\,\\cT{\\ell}\\,\\cT{\\Delta\\lambda}"),
          KEY("\\cT{R_b} \\le \\dfrac{1}{2\\,\\cT{\\Delta t}}"),
          KEY("\\cT{\\ell} = \\dfrac{\\cH{\\text{allowed loss}}}{\\cH{\\text{loss per km}}}"),
        ]] },

      { kind: "terms", part: P8, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["uplink and downlink", "the wave to the satellite, and the wave from the satellite"],
          ["transponder", "the part of a satellite that receives, shifts, amplifies and sends"],
          ["LNB and BUC", "low-noise block (receives) and block upconverter (sends) at a dish"],
          ["GEO, MEO, LEO", "geostationary, medium and low earth orbit"],
          ["constellation, handover", "a group of satellites, and the change from one to the next"],
          ["GNSS", "global navigation satellite system: position and time, such as GPS"],
          ["gateway", "the earth station that connects a satellite with the internet"],
          ["noise temperature", "the temperature of a conductor that gives the same noise"],
        ], { full: true, widths: [330, null] })] },

      { kind: "terms", part: P8, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["core and cladding", "the glass that carries the light, and the glass around it"],
          ["total internal reflection", "all light comes back at a boundary beyond the critical angle"],
          ["numerical aperture (NA)", "the sine of the largest angle at which a fibre accepts light"],
          ["multimode, single-mode", "a fibre with many paths, and a fibre with one path"],
          ["dispersion", "pulses spread: different paths (modal) or wavelengths (chromatic)"],
          ["splice", "two fibres that are melted together"],
          ["WDM and EDFA", "many lasers in one fibre, and the amplifier for all of them"],
          ["OPGW", "optical ground wire: the earth wire of a line, with fibres inside"],
        ], { full: true, widths: [330, null] })] },

      { kind: "review", part: P8, title: "Review questions",
        blocks: [L([
          "A heavy and a light satellite fly at the same height. Why do they have the same speed?",
          "Why can no satellite stand still in the sky exactly above Bangkok?",
          "A village gets its internet from a GEO satellite. Films run well, but video calls are bad. Why?",
          "A bare glass rod in air also guides light. Why does a fibre still need a cladding?",
          "A link of 90 km works at 1 Gb/s. At 10 Gb/s it makes errors, although enough light arrives. Why?",
          "Why is a satellite a good second path for a control centre that uses a fibre?",
        ], { ordered: true })],
        answer: [L([
          "The mass stands on both sides of the equation and cancels: $v = \\surd(\\mu/r)$.",
          "Only an orbit above the equator stays over one point of the earth.",
          "A question and its answer need 0.5 s. A film goes only in one direction.",
          "Dust, water or a holder on the glass would let the light out.",
          "Dispersion: the spread is the same, but a bit is ten times shorter.",
          "It has other faults: no digger and no broken tower stops both paths together.",
        ], { ordered: true })] },

      homework(1, 1, [
          "A company plans a telephone service with 66 satellites at 780 km. Find the period and the part of the earth that one satellite sees. How many satellites would be enough if their areas did not overlap? Give two reasons why the company uses many more. For how many minutes is a satellite above the horizon at most, if the turn of the earth is ignored?",
          "A bank machine receives its data from a GEO satellite 38 000 km away: EIRP 50 dBW at 12 GHz, a dish of 1.2 m with $\\eta = 0.6$, $T_s$ = 150 K, a bandwidth of 2 MHz and 1 dB of loss in the air. Find the received power, the noise and the SNR. The receiver needs 6 dB. In heavy rain, the signal loses 4 dB, and the noise rises by 3 dB. How large is the margin now? Would a dish of 0.6 m be enough?",
        ], [
          "$r = 7158$ km, $T$ = 100 min. Share: $780/(2 \\times 7158)$ = 5.4%, so 19 without overlap. Round areas must overlap, and near the horizon hills are in the way. $\\cos\\psi = 6378/7158$, $\\psi = 27.0^\\circ$: $2 \\times 27.0/360 \\times 100$ = 15 min.",
          "$L_{fs}$ = 205.6 dB, $G_r$ = 41.3 dBi. $P_r = 80 - 205.6 - 1 + 41.3 = -85.3$ dBm. $N = -174 - 2.9 + 63.0 = -113.9$ dBm. SNR = 28.6 dB. In rain: $28.6 - 7 - 6$ = 15.6 dB of margin. With 0.6 m, 6 dB less: 9.6 dB, enough.",
        ]),

      homework(2, 3, [
          "A substation takes its time from GPS. Without the signal, its own clock drifts by 0.4 µs per hour. The grid allows an error of 0.1° for the phase of the 50 Hz voltage. How large may the error of the clock be, and for how many hours can the substation work without GPS? Name two ways to depend less on GPS.",
          "A machine uses a plastic fibre of 40 m with $n_1 = 1.492$ and $n_2 = 1.402$. Find the numerical aperture and the largest angle in air. Find the spread of a pulse and the highest bit rate. The fibre loses 0.2 dB/m, the LED sends −6 dBm, two connectors lose 1.5 dB each, and the receiver needs −22 dBm. Is a link of 10 Mb/s possible, and how large is the margin?",
        ], [
          "$0.1/360 \\times 20$ ms = 5.6 µs, and $5.6/0.4$ = 14 h. Receive Galileo too, or use a better clock.",
          "NA = 0.510, $\\theta_{\\max} = 30.7^\\circ$. $\\Delta t$ = 12.8 ns, $R_b \\le 39$ Mb/s. $P_r = -6 - 8 - 3 = -17$ dBm, $M$ = 5 dB. Yes: dispersion and power both allow it.",
        ]),

      homework(3, 5, [
          "A cable of 120 km connects an island with the coast, without an amplifier. The laser at 1550 nm sends +4 dBm. The fibre loses 0.20 dB/km, with 11 splices of 0.1 dB and two connectors of 0.5 dB, and the receiver needs −29 dBm. Find the margin. The link carries 2.5 Gb/s, and $D_c$ is 17 ps/(nm·km). Which width may the laser have at most? What limits a change to 10 Gb/s?",
          "A school in a valley, 25 km from the nearest fibre, needs 100 Mb/s for lessons and video calls. Three offers: a fibre in 14 months for 5 million baht, two microwave hops over a hill in 6 weeks for 1.6 million baht, or a LEO terminal in one week for 40 000 baht and 5000 baht per month. Compare the costs for five years. Which offer do you choose, and why? When would another offer be better?",
        ], [
          "$P_r = 4 - 24 - 1.1 - 1 = -22.1$ dBm, $M$ = 6.9 dB. $\\Delta t \\le 200$ ps, so $\\Delta\\lambda \\le 200/(17 \\times 120)$ = 0.098 nm. At 10 Gb/s, only 50 ps are allowed: 0.025 nm. Dispersion is the limit, not the loss.",
          "LEO: $40\\,000 + 60 \\times 5000$ = 340 000 baht. It is the cheapest, ready in a week, with a short delay. When the whole valley needs internet, a microwave link or a fibre is better.",
        ]),

      /* ---------------- 9. Examples to review at home: only what the lecture part teaches ---------------- */
      divider(P9, orb(320, { kind: "turn" })),

      home(P2, true, solved(P2, "Example: pictures of the trees under a line", "An electricity company buys pictures of the trees under its lines. The satellite with the camera flies around the earth 14.8 times per day. How high does it fly, and how fast? The camera shows details of 0.5 m from this height. How large would the smallest details be if the same camera flew on a GEO satellite?", [
        ["Period", "\\cT{T} = \\dfrac{\\cT{86\\,400}}{14.8} = \\cT{5838}\\ \\text{s}"],
        ["Radius", "\\cT{r}^3 = \\dfrac{\\mu\\cT{T}^2}{4\\pi^2} \\;\\Rightarrow\\; \\cT{r} = \\sqrt[3]{3.441 \\times 10^{20}} = \\cT{7007}\\ \\text{km}"],
        ["Height", "\\cT{h} = 7007 - 6378 = \\cT{629}\\ \\text{km}"],
        ["Speed", "v = \\sqrt{\\mu/\\cT{r}} = 7542\\ \\text{m/s}"],
        ["GEO", "\\cT{0.5} \\times \\dfrac{\\cT{35\\,786}}{\\cT{629}} = \\cT{28}\\ \\text{m}"],
        ["ans", T("629 km and 7.54 km/s. From GEO: 28 m, so no tree is visible.")],
      ], [
        orb(150, { kind: "cap", Re: 70, hk: 629, cx: 180 }),
        place(120, "grid"),
      ], { labelw: 88, gap: 7 })),

      home(P3, true, solved(P3, "Example: an emergency telephone", "An emergency telephone on a mountain sends 2 W at 1620 MHz. Its antenna has a gain of 0 dBi. A LEO satellite 1600 km away has an antenna of 24 dBi, and a GEO satellite 38 000 km away has one of 41 dBi. Both receivers need at least −112 dBm. Which satellite receives the call? How many times larger must the diameter of the other antenna be?", [
        ["Sent", "\\cH{\\text{EIRP}} = 10\\log_{10}2000 + 0 = \\cH{33.0}\\ \\text{dBm}"],
        ["Path", "\\cH{L_{fs}} = 32.44 + 20\\log_{10}d_{\\text{km}} + 20\\log_{10}f_{\\text{MHz}}", "\\text{LEO: } 32.44 + 64.08 + 64.19 = \\cH{160.7}\\ \\text{dB}", "\\text{GEO: } 32.44 + 91.60 + 64.19 = \\cH{188.2}\\ \\text{dB}"],
        ["LEO", "\\cH{P_r} = \\cH{33 - 160.7 + 24} = \\cH{-103.7}\\ \\text{dBm}"],
        ["GEO", "\\cH{P_r} = 33 - 188.2 + 41 = \\cH{-114.2}\\ \\text{dBm}", "\\text{2.2 dB too low: } 10^{\\,2.2/20} = 1.3"],
        ["ans", T("Only LEO. GEO needs 1.3 times the diameter.")],
      ], place(260, "call"), { labelw: 88, gap: 3 })),

      home(P4, false, solved(P4, "Example: the oil level of a transformer", "A sensor watches the oil in a transformer. It is a glass rod with the index 1.46 and a tip cut at 45°. Light goes down the rod and meets the surface of the tip at 45° from the normal. A photodiode at the top measures the light that comes back. What does it see when air (index 1.00) is around the tip, and when oil (index 1.47) covers it? Would the sensor also work in water (index 1.33)?", [
        ["Equation", "\\sin\\cS{\\theta_c} = \\dfrac{n_2}{n_1}, \\qquad \\text{reflected if } \\cS{45^\\circ} > \\cS{\\theta_c}"],
        ["Air", "\\sin\\cS{\\theta_c} = \\dfrac{1.00}{1.46} \\;\\Rightarrow\\; \\cS{\\theta_c} = \\cS{43.2^\\circ} < \\cS{45^\\circ}"],
        ["Oil", T("$n_2 > n_1$: no critical angle, the light leaves.")],
        ["Water", "\\sin\\cS{\\theta_c} = \\dfrac{1.33}{1.46} \\;\\Rightarrow\\; \\cS{\\theta_c} = \\cS{65.6^\\circ} > \\cS{45^\\circ}"],
        ["ans", T("In air, all the light comes back. In oil and in water, it leaves: dark.")],
      ], G([
        DRAW(W("rayPic", { kind: "tip", w: 209, h: 270, name: "" }), W("rayPic", { kind: "tip", w: 209, h: 270, done: true }), { step: 2 }),
        DRAW(W("rayPic", { kind: "tip", w: 209, h: 270, oil: true }), W("rayPic", { kind: "tip", w: 209, h: 270, oil: true, done: true }), { step: 3 }),
      ], { gap: 16 }), { labelw: 100, gap: 8 })),

      home(P5, false, solved(P5, "Example: an old cable in a factory", "A step-index fibre with $n_1 = 1.480$ and $n_2 = 1.460$ joins two halls that are 600 m apart. Until now, it carried 1 Mb/s for the machines. New cameras need 100 Mb/s. Can the old fibre carry them? A graded-index fibre has a spread of 0.3 ns per kilometre. Is it good enough, and which bit rate is its limit? At which length would the old fibre still carry 100 Mb/s?", [
        ["Allowed", "\\cT{\\Delta t} \\le \\dfrac{\\cT{T_b}}{2} = \\dfrac{1}{2 \\times \\cT{100 \\times 10^6}} = \\cT{5}\\ \\text{ns}"],
        ["Old", "\\cT{\\Delta t} = \\dfrac{\\cT{\\ell}\\,n_1}{c} \\cdot \\dfrac{n_1 - n_2}{n_2}", "\\cT{\\Delta t} = \\dfrac{600 \\times 1.480}{3 \\times 10^8} \\cdot \\dfrac{0.020}{1.460} = \\cT{40.5}\\ \\text{ns}\\text{: no}"],
        ["New", "\\cT{\\Delta t} = 0.3 \\times 0.6 = \\cT{0.18}\\ \\text{ns}", "\\cT{R_b} \\le 1/(2 \\times 0.18 \\times 10^{-9}) = \\cT{2.8}\\ \\text{Gb/s}"],
        ["Length", "\\cT{\\ell} \\le 600 \\times 5/40.5 = \\cT{74}\\ \\text{m}"],
        ["ans", T("Only the new fibre works, up to 2.8 Gb/s. The old one: up to 74 m.")],
      ], [
        place(120, "town", "600 m"),
        light(120, { kind: "modes", m: "step" }),
      ], { labelw: 96, gap: 3 })),

      home(P6, false, solved(P6, "Example: a cable that is cut again and again", "A buried fibre cable of 40 km passes through a city. On the first day, −24.3 dBm arrive, and the receiver needs −28 dBm. The laser will lose 1 dB until it is replaced after 15 years. At least 1 dB of margin must always stay. Diggers cut the cable about once every two years. Each repair adds a short piece of new cable with two splices of 0.1 dB. How many repairs are possible? Is this enough for 15 years?", [
        ["First day", "\\cR{M} = \\cH{P_r} - \\cH{P_{\\min}} = -24.3 - (-28) = \\cR{3.7}\\ \\text{dB}"],
        ["Free", "\\cR{3.7} - \\cH{1} - \\cR{1} = \\cR{1.7}\\ \\text{dB for repairs}"],
        ["Repairs", "\\dfrac{\\cR{1.7}}{2 \\times \\cH{0.1}} = 8.5 \\;\\Rightarrow\\; 8\\ \\text{repairs}"],
        ["Needed", "\\cT{15}/\\cT{2} = 7.5 \\;\\Rightarrow\\; 8\\ \\text{repairs}"],
        ["ans", T("8 repairs: just enough. One more cut, and the margin is too small.")],
      ], [
        place(120, "town", "40 km"),
        plot({ h: 172, x: [0, 4], y: [-29, -23], xaxis: "bottom", xticks: [], yticks: [[-28, "−28"], [-24.3, "−24.3"]], grid: false, ylabel: "dBm", pad: { l: 76, r: 30, t: 34, b: 14 }, curves: [flat(-24.3, 0, 4, "s2"), flat(-28, 0, 4, "s3 pl-dash")], labels: [[3.9, -24.5, "first day", "tr", "c2"], [3.9, -27.9, "needed", "br", "c3"]] }),
      ], { labelw: 112, gap: 8 })),

      home(P7, false, solved(P7, "Example: four customers of a telecom company", "Choose the medium for each customer, and give two reasons. (a) Fishing boats, 300 km from the coast, need calls and weather maps. (b) Two data centres, 45 km apart, copy 2 Tb/s day and night. (c) A province wants to warn all people before a flood, also in cars and in houses without electricity. (d) A film festival on a hill needs 300 Mb/s for five days. The tower of the telecom company is 14 km away and in sight.", [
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
