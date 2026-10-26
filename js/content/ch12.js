/* Chapter 12 - Radio Wave Propagation */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Antennas and radiated power", P2 = "Free-space propagation", P3 = "The link budget",
    P4 = "Ground wave and sky wave", P5 = "Line-of-sight propagation", P6 = "Fresnel zones", P7 = "Chapter review";

  App.registerChapter({
    id: "12", week: 13, title: "Radio Wave Propagation",
    slides: [
      /* ---------------- 1. Antennas and radiated power ---------------- */
      { kind: "concept", part: P1, title: "Radio links",
        blocks: [L([
          "A <b>radio link</b> sends a modulated carrier through space, from a transmitting antenna to a receiving antenna.",
          "The wave travels at $c = 3\\times10^8$ m/s and has the wavelength $\\lambda = c/f$ (Chapter 1).",
          "On the way, the power spreads over a larger and larger area. The received power is very small, often below 1 nW.",
          "The ground, the air, the ionosphere and obstacles also reflect, bend, scatter or absorb the wave.",
          "The received power sets the SNR (Chapter 10), and the SNR sets the bit error rate (Chapter 11).",
        ])] },

      { kind: "concept", part: P1, title: "Antennas",
        blocks: [L([
          "An <b>antenna</b> changes a current in a conductor into an electromagnetic wave, and a wave back into a current.",
          "An antenna has the same pattern and gain when it transmits and when it receives. This property is called <b>reciprocity</b>.",
          "A <b>half-wave dipole</b> is two wires, each $\\lambda/4$ long, fed at the centre. A <b>monopole</b> is one wire $\\lambda/4$ long above a metal ground plane.",
          "The <b>radiation pattern</b> shows the power that the antenna sends in each direction.",
          "The <b>polarization</b> is the direction of the electric field of the wave. A vertical dipole antenna sends a vertically polarized wave.",
        ])] },

      { kind: "concept", part: P1, title: "The isotropic antenna and antenna gain",
        blocks: [
          T("An <b>isotropic antenna</b> sends the same power in every direction. It cannot be built, but it is the reference for all antennas. At the distance $d$, its power $P$ spreads over a sphere of area $4\\pi d^2$:"),
          M("S = \\frac{P}{4\\pi d^2} \\quad (\\text{W/m}^2), \\qquad G = \\frac{S \\text{ in the strongest direction}}{S \\text{ of an isotropic antenna}}, \\qquad G_{\\text{dBi}} = 10\\log_{10}G"),
          L([
            "$S$ is the <b>power density</b>. The <b>gain</b> $G$ compares an antenna with an isotropic antenna that has the same input power. Its unit in decibels is dBi.",
            "An antenna does not add power. A gain above 1 means that the antenna sends more power in some directions and less in others.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Radiation patterns",
        blocks: [
          T("The power sent in each direction, on a linear scale. The dashed circle is an isotropic antenna with the same input power. A higher gain gives a narrower beam."),
          W("pattern", { mode: "dipole", g: 15 }),
        ] },

      { kind: "concept", part: P1, title: "Common antennas",
        blocks: [
          TB(["Antenna", "Gain", "Typical use"], [
            ["Half-wave dipole", "2.15 dBi", "FM and TV, the reference antenna"],
            ["Quarter-wave monopole", "about 5 dBi", "vehicles and handheld radios"],
            ["Patch", "6 to 9 dBi", "Wi-Fi access points, GNSS receivers"],
            ["Yagi-Uda", "7 to 15 dBi", "TV reception, point-to-point links"],
            ["Horn", "10 to 25 dBi", "feeds of dishes, measurements"],
            ["Parabolic dish", "25 to 45 dBi", "microwave and satellite links (Chapter 13)"],
          ], { widths: [340, 220, null], full: true }),
          L(["A higher gain gives a narrower beam, so a high-gain antenna must be pointed at the other station."]),
        ] },

      { kind: "concept", part: P1, title: "Polarization",
        blocks: [L([
          "A <b>linearly polarized</b> wave has its electric field in one direction: vertical or horizontal.",
          "A <b>circularly polarized</b> wave has a field that turns once in every cycle. Satellites and GNSS use circular polarization, because the orientation of the receiver is not known.",
          "The receiving antenna must match the polarization of the wave. With an angle $\\psi$ between them, the received power falls by the factor $\\cos^2\\psi$.",
          "At $\\psi = 90^\\circ$ (<b>cross polarization</b>) almost no power is received: in practice 20 dB to 30 dB less.",
          "So a link can send two signals on the same frequency, one with vertical and one with horizontal polarization.",
        ])] },

      { kind: "concept", part: P1, title: "Effective isotropic radiated power",
        blocks: [
          T("The <b>effective isotropic radiated power</b> (EIRP) is the power that an isotropic antenna would need to give the same power density as the real antenna in its strongest direction:"),
          M("\\text{EIRP} = \\frac{P_tG_t}{L_t}, \\qquad \\text{EIRP (dBm)} = P_t\\ (\\text{dBm}) - L_t\\ (\\text{dB}) + G_t\\ (\\text{dBi})"),
          L([
            "$P_t$ is the transmitter power, $L_t$ the loss of the cable and connectors between the transmitter and the antenna, and $G_t$ the gain of the transmitting antenna.",
            "Regulators limit the EIRP of each service. A common limit for 2.4 GHz Wi-Fi is 100 mW, that is, 20 dBm.",
          ]),
        ] },

      { kind: "example", part: P1, title: "Example: EIRP of an access point",
        top: [T("A Wi-Fi access point gives 17 dBm to a cable with a loss of 1.5 dB and an 8 dBi antenna. Find the EIRP. If it is above a limit of 20 dBm, find the largest allowed transmitter power.")],
        blocks: [EX([
          ["Given", "$P_t = 17$ dBm, $L_t = 1.5$ dB, $G_t = 8$ dBi; the limit is 20 dBm"],
          ["Find", "the EIRP, and the largest $P_t$ for an EIRP of 20 dBm"],
          ["Model", "$\\text{EIRP} = P_t - L_t + G_t$ in dBm; the same equation solved for $P_t$"],
          ["Solve", M(["\\text{EIRP} = 17 - 1.5 + 8 = 23.5\\dBm = 224\\ \\text{mW} > 20\\dBm",
            "P_{t,\\max} = 20 + 1.5 - 8 = 13.5\\dBm = 22.4\\ \\text{mW}"])],
          ["Check", "The antenna and the cable together add 6.5 dB, so the transmitter must be set 6.5 dB below the limit."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: antennas and EIRP",
        blocks: [L([
          "A transmitter gives 5 W to a cable with a loss of 2 dB and a 12 dBi Yagi antenna. Find the EIRP in dBm and in watts.",
          "An antenna has a gain of 15 dBi. Find the ratio of its power density in the strongest direction to that of an isotropic antenna.",
          "A vertical antenna receives a wave whose electric field is tilted by 45°. Find the polarization loss in dB.",
        ], { ordered: true })],
        answer: [L([
          "5 W = 37.0 dBm; $\\text{EIRP} = 37.0 - 2 + 12 = 47.0$ dBm = 50 W",
          "$10^{1.5} = 31.6$",
          "$\\cos^2 45^\\circ = 0.5$, a loss of 3.0 dB",
        ], { ordered: true })] },

      /* ---------------- 2. Free-space propagation ---------------- */
      { kind: "concept", part: P2, title: "Spreading of power in free space",
        blocks: [
          T("In free space nothing absorbs the wave. The power only spreads. At the distance $d$ from a transmitter, the power density is:"),
          M("S = \\frac{\\text{EIRP}}{4\\pi d^2} \\quad (\\text{W/m}^2)"),
          L([
            "This is the <b>inverse square law</b>: $S$ falls with $1/d^2$.",
            "Twice the distance gives a quarter of the power density, 6 dB less. Ten times the distance gives 20 dB less.",
            "The same law holds for light and sound from a small source.",
          ]),
        ] },

      { kind: "example", part: P2, title: "Example: power density near a base station",
        top: [T("A base station antenna has an EIRP of 1000 W. Find the power density in its main beam at 100 m and at 1 km.")],
        blocks: [EX([
          ["Given", "EIRP = 1000 W; $d = 100$ m and $d = 1000$ m"],
          ["Find", "the power density $S$ at each distance"],
          ["Model", "$S = \\text{EIRP}/(4\\pi d^2)$, with $d$ in metres"],
          ["Solve", M(["S_{100\\,\\text{m}} = \\frac{1000}{4\\pi\\,(100)^2} = 7.96\\times10^{-3}\\ \\text{W/m}^2",
            "S_{1\\,\\text{km}} = \\frac{1000}{4\\pi\\,(1000)^2} = 7.96\\times10^{-5}\\ \\text{W/m}^2"])],
          ["Check", "Ten times the distance gives one hundredth of the power density, which is 20 dB less."],
        ])] },

      { kind: "concept", part: P2, title: "Effective area of a receiving antenna",
        blocks: [
          T("A receiving antenna collects the power that falls on its <b>effective area</b> $A_e$:"),
          M("P_r = S\\,A_e, \\qquad A_e = \\frac{G\\lambda^2}{4\\pi} \\quad (\\text{m}^2)"),
          L([
            "$G$ is the gain of the receiving antenna and $\\lambda$ the wavelength.",
            "An isotropic antenna has $A_e = \\lambda^2/(4\\pi)$: 88 cm² at 900 MHz, but only 12 cm² at 2.4 GHz.",
            "So an antenna with a given gain collects less power at a higher frequency. A large dish has both a large area and a high gain.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "The Friis transmission equation",
        blocks: [
          T("With $S = P_tG_t/(4\\pi d^2)$ and $A_e = G_r\\lambda^2/(4\\pi)$, the received power is:"),
          M("P_r = P_tG_tG_r\\left(\\frac{\\lambda}{4\\pi d}\\right)^2, \\qquad L_{fs} = \\left(\\frac{4\\pi d}{\\lambda}\\right)^2"),
          L([
            "This is the <b>Friis transmission equation</b>. $G_t$ and $G_r$ are the gains of the two antennas.",
            "$L_{fs}$ is the <b>free-space path loss</b>: the ratio $P_t/P_r$ between two isotropic antennas.",
            "The equation holds for a clear path in free space, with the antennas many wavelengths apart.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "Free-space path loss in decibels",
        blocks: [
          T("In decibels, with $f$ in MHz and $d$ in km:"),
          M("L_{fs} = 20\\log_{10}\\frac{4\\pi d f}{c} = 32.44 + 20\\log_{10}f_{\\text{MHz}} + 20\\log_{10}d_{\\text{km}} \\quad (\\text{dB})"),
          L([
            "The constant is $20\\log_{10}(4\\pi\\times10^9/c) = 32.44$ dB, because 1 MHz × 1 km is $10^9$ Hz·m.",
            "Twice the distance or twice the frequency adds 6 dB. Ten times the distance or the frequency adds 20 dB.",
            "The received power in dBm is $P_r = \\text{EIRP} - L_{fs} + G_r - L_r$, where $L_r$ is the cable loss at the receiver.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Free-space path loss",
        blocks: [
          T("The free-space path loss against the distance, on a logarithmic distance scale. Each line rises by 20 dB for ten times the distance."),
          W("fspl", { f: 2400, d: 5 }),
        ] },

      { kind: "example", part: P2, title: "Example: free-space path loss",
        top: [T("An 1800 MHz base station serves a phone 2 km away. Find the free-space path loss.")],
        blocks: [EX([
          ["Given", "$f = 1800$ MHz, $d = 2$ km"],
          ["Find", "$L_{fs}$ in dB"],
          ["Model", "$L_{fs} = 32.44 + 20\\log_{10}f_{\\text{MHz}} + 20\\log_{10}d_{\\text{km}}$"],
          ["Solve", M(["20\\log_{10}1800 = 65.11\\dB, \\qquad 20\\log_{10}2 = 6.02\\dB",
            "L_{fs} = 32.44 + 65.11 + 6.02 = 103.6\\dB"])],
          ["Check", "Between isotropic antennas $P_r/P_t = 10^{-10.36}$. A real path between buildings has a larger loss."],
        ])] },

      { kind: "example", part: P2, title: "Example: received power",
        top: [T("A 2.4 GHz link is 400 m long. The transmitter gives 20 dBm, each cable loses 1 dB, and the antennas have 6 dBi and 3 dBi. Find the received power in dBm and in watts.")],
        blocks: [EX([
          ["Given", "$f = 2400$ MHz, $d = 0.4$ km, $P_t = 20$ dBm, $L_t = L_r = 1$ dB, $G_t = 6$ dBi, $G_r = 3$ dBi"],
          ["Find", "$P_r$ in dBm and in W"],
          ["Model", "$P_r = P_t - L_t + G_t - L_{fs} + G_r - L_r$, with $L_{fs}$ in dB"],
          ["Solve", M(["L_{fs} = 32.44 + 67.60 - 7.96 = 92.09\\dB",
            "P_r = 20 - 1 + 6 - 92.09 + 3 - 1 = -65.1\\dBm = 3.1\\times10^{-10}\\W"])],
          ["Check", "The Friis equation with linear values gives the same result, $P_r = 0.31$ nW."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: free-space propagation",
        blocks: [L([
          "Find the free-space path loss over 1 km at 2.4 GHz and at 5.8 GHz, and the difference between them.",
          "A receiver measures −60 dBm at 2 km from a transmitter in free space. Find the received power at 8 km.",
          "Find the effective area of a 20 dBi antenna at 10 GHz.",
        ], { ordered: true })],
        answer: [L([
          "100.0 dB and 107.7 dB; the difference is $20\\log_{10}(5.8/2.4) = 7.7$ dB",
          "Four times the distance adds 12 dB: $P_r = -72$ dBm",
          "$\\lambda = 0.03$ m; $A_e = 100 \\times 0.03^2/(4\\pi) = 7.16\\times10^{-3}$ m² = 71.6 cm²",
        ], { ordered: true })] },

      /* ---------------- 3. The link budget ---------------- */
      { kind: "concept", part: P3, title: "The link budget",
        blocks: [
          T("A <b>link budget</b> adds all gains and subtracts all losses from the transmitter to the receiver, in dB:"),
          M("P_r = P_t - L_t + G_t - L_p - L_o + G_r - L_r \\quad (\\text{dBm})"),
          L([
            "$L_p$ is the path loss: $L_{fs}$ for a clear path, or a larger value from a model of the terrain.",
            "$L_o$ collects the other losses: walls, trees, rain, the body of the user and a polarization mismatch.",
            "Each line of the budget can be checked on its own, and the effect of a change is easy to see.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Link margin",
        blocks: [
          T("The receiver needs at least its sensitivity $S_{\\min}$ (Chapter 10). The <b>link margin</b> is the amount by which the received power is above it:"),
          M("M = P_r - S_{\\min} \\quad (\\text{dB})"),
          L([
            "A positive margin means that the link works. A negative margin means that the SNR is too low and the bit error rate too high.",
            "The received power changes with fading, rain and moving obstacles. The <b>fade margin</b> is the margin kept for these changes.",
            "A link that may fail for only a few minutes per year needs a larger margin than a link that may fail for a few hours.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "A link budget",
        blocks: [
          T("The bars add the gains and subtract the losses of a 5.8 GHz point-to-point link. The link works while $P_r$ stays above the sensitivity line."),
          W("linkBudget", { d: 12 }),
        ] },

      { kind: "example", part: P3, title: "Example: link budget and margin",
        top: [T("A 5.8 GHz link is 12 km long: $P_t = 20$ dBm, a cable loss of 2 dB at each end, two 25 dBi antennas, and a receiver sensitivity of −80 dBm. Find the path loss, the received power and the link margin.")],
        blocks: [EX([
          ["Given", "$f = 5800$ MHz, $d = 12$ km, $P_t = 20$ dBm, $L_t = L_r = 2$ dB, $G_t = G_r = 25$ dBi, $S_{\\min} = -80$ dBm"],
          ["Find", "$L_{fs}$, $P_r$ and $M$"],
          ["Model", "$L_{fs}$ in dB; $P_r = P_t - L_t + G_t - L_{fs} + G_r - L_r$; $M = P_r - S_{\\min}$"],
          ["Solve", M(["L_{fs} = 32.44 + 75.27 + 21.58 = 129.3\\dB",
            "P_r = 20 - 2 + 25 - 129.3 + 25 - 2 = -63.3\\dBm", "M = -63.3 - (-80) = 16.7\\dB"])],
          ["Check", "The EIRP is 43 dBm. Without the 50 dB of antenna gain, the margin would be negative."],
        ])] },

      { kind: "example", part: P3, title: "Example: maximum range",
        top: [T("The link of the last example must keep a margin of 15 dB. Find the longest distance in free space.")],
        blocks: [EX([
          ["Given", "the same link, with $M = 15$ dB"],
          ["Find", "the largest distance $d$"],
          ["Model", "The largest path loss is $L_{\\max} = P_t - L_t + G_t + G_r - L_r - S_{\\min} - M$. Then solve the $L_{fs}$ formula for $d$."],
          ["Solve", M(["L_{\\max} = 20 - 2 + 25 + 25 - 2 + 80 - 15 = 131\\dB",
            "20\\log_{10}d_{\\text{km}} = 131 - 32.44 - 75.27 = 23.29, \\qquad d = 10^{23.29/20} = 14.6\\km"])],
          ["Check", "The margin was 16.7 dB at 12 km. 1.7 dB less margin allows $10^{1.7/20} = 1.22$ times the distance, 14.6 km."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: link budget",
        blocks: [L([
          "A 900 MHz link is 10 km long: $P_t = 30$ dBm, $L_t = 2$ dB, $G_t = 10$ dBi, $G_r = 2$ dBi, and no receiver cable. The sensitivity is −100 dBm. Find $P_r$ and the margin.",
          "A 433 MHz sensor sends 10 dBm over 2 km. Both antennas have 2 dBi, and a wall adds 10 dB of loss. The sensitivity is −110 dBm. Find the margin.",
          "By how many dB does the margin of a free-space link change when the distance doubles?",
        ], { ordered: true })],
        answer: [L([
          "$L_{fs} = 111.5$ dB; $P_r = 30 - 2 + 10 - 111.5 + 2 = -71.5$ dBm; $M = 28.5$ dB",
          "$L_{fs} = 91.2$ dB; $P_r = 10 + 2 - 91.2 - 10 + 2 = -87.2$ dBm; $M = 22.8$ dB",
          "It falls by 6 dB.",
        ], { ordered: true })] },

      /* ---------------- 4. Ground wave and sky wave ---------------- */
      { kind: "concept", part: P4, title: "Three propagation modes",
        blocks: [L([
          "The <b>ground wave</b> travels along the surface of the earth. It is the main mode below about 3 MHz.",
          "The <b>sky wave</b> goes up to the ionosphere, a layer of charged gas 60 km to 500 km high, which bends it back to the earth. It is the main mode from 3 MHz to 30 MHz.",
          "The <b>space wave</b> travels in a straight line from antenna to antenna, often with a reflection from the ground. It is the main mode above 30 MHz.",
          "The frequency decides which modes are possible, so each band suits different services.",
        ])] },

      { kind: "visual", part: P4, title: "Ground wave, sky wave and space wave",
        blocks: [
          T("The three ways in which a radio wave reaches a receiver: along the surface of the earth, by the ionosphere, or in a straight line."),
          W("modes", {}),
        ] },

      { kind: "concept", part: P4, title: "The ground wave",
        blocks: [L([
          "The ground wave follows the curve of the earth. The wave induces currents in the ground, which guide it.",
          "The ground absorbs part of the wave. The loss rises with frequency and is smallest over sea water, which conducts well.",
          "The ground short-circuits a horizontal electric field. So ground wave stations use vertical polarization and tall vertical masts.",
          "Medium-wave AM stations (531 kHz to 1602 kHz) cover a few hundred kilometres by ground wave.",
          "VLF waves reach thousands of kilometres and enter sea water a few metres deep, so navies use them to reach submarines.",
        ])] },

      { kind: "concept", part: P4, title: "The ionosphere",
        blocks: [L([
          "Ultraviolet light and X-rays from the sun remove electrons from gas molecules in the upper atmosphere. The free electrons form the <b>ionosphere</b>.",
          "The <b>D layer</b> (60 km to 90 km) exists only in the daytime. It absorbs MF and low HF waves.",
          "The <b>E layer</b> (90 km to 150 km) is weak at night. The <b>F layer</b> (150 km to 500 km) has the most electrons and returns HF waves to the earth.",
          "At night the D layer disappears, and an MF wave can reach the F layer and return. So distant AM stations can be heard at night.",
          "The number of electrons changes with the time of day, the season and the 11-year cycle of the sun.",
        ])] },

      { kind: "concept", part: P4, title: "Critical frequency and maximum usable frequency",
        blocks: [
          T("The free electrons bend a wave back to the earth only up to a certain frequency. For a wave sent straight up, this is the <b>critical frequency</b>:"),
          M("f_c = 9\\sqrt{N_{\\max}} \\quad (\\text{Hz}), \\qquad \\text{MUF} = \\frac{f_c}{\\cos\\theta_i}"),
          L([
            "$N_{\\max}$ is the largest electron density of the layer, in electrons per m³. A wave above $f_c$ passes through the layer into space.",
            "A wave that meets the layer at the angle of incidence $\\theta_i$ (from the vertical) returns up to the <b>maximum usable frequency</b> (MUF). This is the <b>secant law</b>.",
            "Operators use about 85 % of the MUF, the <b>optimum working frequency</b>, because the MUF changes from hour to hour.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Sky wave and the skip distance",
        blocks: [
          T("Rays leave the transmitter at different angles and meet a layer 300 km high. Steep rays pass through it. The orange arc is the skip distance."),
          W("skyWave", { f: 14, fc: 7 }),
        ] },

      { kind: "concept", part: P4, title: "Skip distance",
        blocks: [
          T("The steepest ray that still returns lands at the <b>skip distance</b>. For a layer at the height $h$ above a flat earth:"),
          M("d_{\\text{skip}} = 2h\\sqrt{\\left(\\frac{f}{f_c}\\right)^2 - 1}"),
          L([
            "Closer than $d_{\\text{skip}}$, no sky wave arrives. Where the ground wave also does not reach, there is no signal: this region is the <b>skip zone</b>.",
            "A higher frequency gives a longer skip distance. Below $f_c$ every ray returns, and there is no skip zone.",
            "On the curved earth the skip distance is a little longer: 1127 km instead of 1039 km for $f = 2f_c$ and $h = 300$ km.",
          ]),
        ] },

      { kind: "example", part: P4, title: "Example: MUF and skip distance",
        top: [T("The F layer has $N_{\\max} = 1.0\\times10^{12}$ electrons per m³ at a height of 300 km. Find $f_c$, the MUF for $\\theta_i = 60^\\circ$, and the skip distance at that frequency.")],
        blocks: [EX([
          ["Given", "$N_{\\max} = 1.0\\times10^{12}$ m⁻³, $h = 300$ km, $\\theta_i = 60^\\circ$"],
          ["Find", "$f_c$, the MUF and $d_{\\text{skip}}$"],
          ["Model", "$f_c = 9\\surd N_{\\max}$, $\\text{MUF} = f_c/\\cos\\theta_i$ and the flat-earth formula for $d_{\\text{skip}}$"],
          ["Solve", M(["f_c = 9\\sqrt{10^{12}} = 9\\times10^6\\Hz = 9\\MHz, \\qquad \\text{MUF} = \\frac{9}{\\cos60^\\circ} = 18\\MHz",
            "d_{\\text{skip}} = 2(300)\\sqrt{(18/9)^2 - 1} = 600\\sqrt{3} = 1039\\km"])],
          ["Check", "At the MUF the skip ray meets the layer at 60°: half of the skip distance divided by the height is $519.6/300 = \\tan60^\\circ$."],
        ])] },

      { kind: "concept", part: P4, title: "Propagation in each frequency band",
        blocks: [TB(["Band", "Main propagation", "Typical use"], [
          ["VLF, LF: below 300 kHz", "ground wave over thousands of km", "navigation, time signals, submarines"],
          ["MF: 0.3 MHz to 3 MHz", "ground wave, and sky wave at night", "AM broadcasting"],
          ["HF: 3 MHz to 30 MHz", "sky wave, around the world", "shortwave radio, ships and aircraft"],
          ["VHF, UHF: 30 MHz to 3 GHz", "space wave; diffraction over hills", "Wi-Fi, phones, FM, TV"],
          ["SHF, EHF: above 3 GHz", "space wave; rain loss", "satellites, radar and microwave links"],
        ], { widths: [410, 340, null], full: true })] },

      { kind: "practice", part: P4, title: "Practice: ground wave and sky wave",
        blocks: [L([
          "The F layer has $N_{\\max} = 2.0\\times10^{12}$ electrons per m³. Find the critical frequency.",
          "A layer has $f_c = 6$ MHz. Find the MUF for an angle of incidence of 70°.",
          "Explain why an AM station 1000 km away can be heard at night but not in the daytime.",
        ], { ordered: true })],
        answer: [L([
          "$f_c = 9 \\times 1.414\\times10^6 = 12.7$ MHz",
          "$\\text{MUF} = 6/\\cos70^\\circ = 6/0.342 = 17.5$ MHz",
          "In the daytime the D layer absorbs MF waves. At night it disappears, and the sky wave returns from the F layer.",
        ], { ordered: true })] },

      /* ---------------- 5. Line-of-sight propagation ---------------- */
      { kind: "concept", part: P5, title: "The space wave and the radio horizon",
        blocks: [
          T("Above 30 MHz the ionosphere does not return the wave, and the wave travels in nearly straight lines. The curve of the earth limits the range to the <b>radio horizon</b>:"),
          M("d = \\sqrt{2kRh}, \\qquad d_{\\text{km}} = 4.12\\left(\\sqrt{h_1} + \\sqrt{h_2}\\right) \\quad (h \\text{ in m})"),
          L([
            "$R = 6370$ km is the radius of the earth, and $h_1$ and $h_2$ are the heights of the two antennas.",
            "The air bends radio waves slightly downward. This is modelled by an earth with a larger radius $kR$, where $k = 4/3$.",
            "So the radio horizon is about 15 % farther than the visible horizon $3.57\\surd h$ km.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "The radio horizon",
        blocks: [
          T("Two antennas can just see each other when the straight line between them touches the earth. The heights are drawn much larger than the distances."),
          W("horizon", { h1: 100, h2: 10 }),
        ] },

      { kind: "example", part: P5, title: "Example: range of a TV transmitter",
        top: [T("A TV transmitting antenna is 250 m above the ground. Find the range to receiving antennas on roofs 10 m high.")],
        blocks: [EX([
          ["Given", "$h_1 = 250$ m, $h_2 = 10$ m"],
          ["Find", "the radio horizon distance $d$"],
          ["Model", "$d_{\\text{km}} = 4.12(\\surd h_1 + \\surd h_2)$, with the heights in metres"],
          ["Solve", M("d = 4.12\\left(\\sqrt{250} + \\sqrt{10}\\right) = 4.12\\,(15.81 + 3.16) = 65.1 + 13.0 = 78.2\\km")],
          ["Check", "The tall tower gives 65 km of the range. A higher antenna on the roof adds only a little."],
        ])] },

      { kind: "example", part: P5, title: "Example: antenna heights for a link",
        top: [T("A 50 km link over flat ground uses two towers of the same height. Find the smallest height that gives a line of sight.")],
        blocks: [EX([
          ["Given", "$d = 50$ km, $h_1 = h_2 = h$"],
          ["Find", "the height $h$"],
          ["Model", "$d = 4.12 \\times 2\\surd h$, so $\\surd h = d/8.24$"],
          ["Solve", M("\\sqrt{h} = \\frac{50}{8.24} = 6.07, \\qquad h = 6.07^2 = 36.8\\m")],
          ["Check", "Each tower sees 25 km to the horizon point in the middle: $4.12\\surd36.8 = 25.0$ km. Real towers must be higher, to clear the Fresnel zone (Section 6)."],
        ])] },

      { kind: "concept", part: P5, title: "Reflection, diffraction and scattering",
        blocks: [L([
          "<b>Reflection</b>: a wave meets a surface much larger than $\\lambda$, such as the ground, a wall or the sea, and bounces off it.",
          "<b>Diffraction</b>: a wave bends around the edge of an obstacle such as a hill or a roof. It gives a weaker signal behind the obstacle. Low frequencies diffract more.",
          "<b>Scattering</b>: a wave meets objects about as small as $\\lambda$ or smaller, such as leaves, rain drops or a rough surface, and spreads in many directions.",
          "<b>Absorption</b>: walls, trees, rain and the human body turn part of the wave into heat. The loss rises with frequency.",
          "In a city a phone often has no line of sight. It receives the sum of many reflected, diffracted and scattered waves.",
        ])] },

      { kind: "concept", part: P5, title: "Ground reflection: the two-ray model",
        blocks: [
          T("Over flat ground the receiver gets a direct wave and a wave reflected from the ground. At a small angle the ground reflects with the factor −1, so the two waves nearly cancel when their paths are almost equal:"),
          M("\\Delta d \\approx \\frac{2h_1h_2}{d}, \\qquad P_r \\approx P_tG_tG_r\\frac{h_1^2h_2^2}{d^4} \\quad \\text{for } d > d_b = \\frac{4h_1h_2}{\\lambda}"),
          L([
            "$\\Delta d$ is the path difference. Beyond the <b>breakpoint distance</b> $d_b$, the power falls with $1/d^4$: 40 dB for ten times the distance instead of 20 dB.",
            "In this region the power does not depend on the frequency, and higher antennas give more power.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "The two-ray model",
        blocks: [
          T("A 900 MHz link with an EIRP of 30 dBm and a receiving antenna 1.5 m high. The arrows add the direct and the reflected wave at the chosen distance."),
          W("twoRay", { d: 2, h1: 30 }),
        ] },

      { kind: "example", part: P5, title: "Example: the two-ray model",
        top: [T("A 900 MHz base station antenna is 30 m high. A phone 1.5 m high is 5 km away over flat ground. Find the breakpoint distance and the path loss, and compare the loss with free space.")],
        blocks: [EX([
          ["Given", "$f = 900$ MHz, $\\lambda = 0.333$ m, $h_1 = 30$ m, $h_2 = 1.5$ m, $d = 5$ km"],
          ["Find", "$d_b$, the two-ray path loss $L$, and $L_{fs}$"],
          ["Model", "$d_b = 4h_1h_2/\\lambda$; between isotropic antennas $P_t/P_r = d^4/(h_1h_2)^2$"],
          ["Solve", M(["d_b = \\frac{4(30)(1.5)}{0.333} = 540\\m, \\qquad L_{fs} = 105.5\\dB",
            "L = 40\\log_{10}5000 - 20\\log_{10}(30\\times1.5) = 147.96 - 33.06 = 114.9\\dB"])],
          ["Check", "5 km is far beyond 540 m, so the formula holds. The ground reflection adds 9.4 dB of loss compared with free space."],
        ])] },

      { kind: "concept", part: P5, title: "Multipath fading",
        blocks: [L([
          "A mobile receiver gets many waves with different path lengths. Their phases change as the receiver moves.",
          "The waves add or cancel. The level falls by 20 dB to 30 dB in deep <b>fades</b>, which come about every half wavelength.",
          "Each wave is shifted in frequency by the <b>Doppler shift</b> $f_D = (v/\\lambda)\\cos\\alpha$, where $v$ is the speed of the receiver and $\\alpha$ the angle between its motion and the wave. The largest shift is $v/\\lambda$.",
          "The different delays also spread each symbol in time. This <b>delay spread</b> causes ISI at high symbol rates.",
        ])] },

      { kind: "visual", part: P5, title: "Multipath fading",
        blocks: [
          T("The received level relative to its average, as a receiver moves through the sum of many waves. Two antennas half a wavelength apart rarely fade at the same place."),
          W("fading", { mode: "many", div: false }),
        ] },

      { kind: "concept", part: P5, title: "Countering multipath fading",
        blocks: [L([
          "<b>Fade margin</b>: send enough power that most fades stay above the sensitivity.",
          "<b>Diversity</b>: receive with two antennas at least $\\lambda/2$ apart, or on two frequencies, and use the stronger signal.",
          "<b>OFDM</b> with a cyclic prefix (Chapter 9) makes each symbol longer than the delay spread, so the ISI stays small.",
          "<b>Error-correcting codes</b> with interleaving spread the bits of one block over time, so a fade damages only a few bits of each block.",
          "<b>MIMO</b> uses several antennas at both ends and sends several data streams over the different paths.",
        ])] },

      { kind: "example", part: P5, title: "Example: Doppler shift and fades",
        top: [T("A car drives at 108 km/h and receives a 2.1 GHz signal. Find the largest Doppler shift and the time between fades.")],
        blocks: [EX([
          ["Given", "$v = 108$ km/h = 30 m/s, $f = 2.1$ GHz"],
          ["Find", "$f_D$ and the time between fades"],
          ["Model", "$\\lambda = c/f$ and $f_D = v/\\lambda$; fades are about $\\lambda/2$ apart, so the time between fades is $\\lambda/(2v)$."],
          ["Solve", M(["\\lambda = \\frac{3\\times10^8}{2.1\\times10^9} = 0.143\\m, \\qquad f_D = \\frac{30}{0.143} = 210\\Hz",
            "\\frac{\\lambda}{2} = 7.1\\ \\text{cm}, \\qquad \\frac{\\lambda}{2v} = \\frac{0.0714}{30} = 2.4\\ms"])],
          ["Check", "This is about 420 fades per second. A symbol much shorter than 2.4 ms sees an almost constant channel."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: line-of-sight propagation",
        blocks: [L([
          "A base station antenna is 40 m high, and a phone is held at 1.5 m. Find the radio horizon distance.",
          "Find the breakpoint distance for $h_1 = 20$ m and $h_2 = 2$ m at 2.4 GHz. Beyond it, by how many dB does $P_r$ fall from 2 km to 4 km?",
          "A train at 300 km/h uses a 2.6 GHz LTE band. Find the largest Doppler shift.",
        ], { ordered: true })],
        answer: [L([
          "$d = 4.12(6.32 + 1.22) = 31.1$ km",
          "$d_b = 4(20)(2)/0.125 = 1280$ m; $40\\log_{10}2 = 12$ dB",
          "$\\lambda = 0.115$ m, $v = 83.3$ m/s, $f_D = 722$ Hz",
        ], { ordered: true })] },

      /* ---------------- 6. Fresnel zones ---------------- */
      { kind: "concept", part: P6, title: "Fresnel zones",
        blocks: [
          T("A radio wave does not travel along a thin line. The power flows through a region around the line of sight. The <b>first Fresnel zone</b> contains the points through which the path is at most $\\lambda/2$ longer than the direct path:"),
          M("r_n = \\sqrt{\\frac{n\\lambda d_1d_2}{d_1 + d_2}}, \\qquad r_1 = 17.32\\sqrt{\\frac{d_1d_2}{f\\,d}} \\quad (r_1 \\text{ in m}, \\ d \\text{ in km}, \\ f \\text{ in GHz})"),
          L([
            "$r_n$ is the radius of zone $n$ at a point $d_1$ from one antenna and $d_2$ from the other, with $d = d_1 + d_2$.",
            "The first zone is the widest at the middle of the path, where $r_1 = \\surd(\\lambda d)/2$.",
          ]),
        ] },

      { kind: "concept", part: P6, title: "Fresnel zone clearance",
        blocks: [L([
          "Most of the received power passes through the first Fresnel zone. An obstacle inside it causes a <b>diffraction loss</b>.",
          "The rule for fixed links: keep at least 60 % of the first Fresnel zone free of obstacles, that is, a clearance of $0.6r_1$ below the line of sight.",
          "With this clearance the loss is close to 0 dB. An obstacle that just touches the line of sight causes about 6 dB of loss, and more if it blocks the line.",
          "So the heights of the antennas must allow for the Fresnel zone, the obstacles and the curve of the earth.",
        ])] },

      { kind: "visual", part: P6, title: "Fresnel zone and an obstacle",
        blocks: [
          T("A 4 km link between two 30 m masts. The shaded region is the first Fresnel zone, and the dashed lines mark 60 % of it. The loss comes from the knife-edge diffraction model."),
          W("fresnel", { f: 2400, h: 22, x: 1 }),
        ] },

      { kind: "example", part: P6, title: "Example: Fresnel zone of a 5.8 GHz link",
        top: [T("Find the radius of the first Fresnel zone at the middle of a 10 km link at 5.8 GHz, and the clearance that the 60 % rule asks for.")],
        blocks: [EX([
          ["Given", "$f = 5.8$ GHz, $d_1 = d_2 = 5$ km"],
          ["Find", "$r_1$ and $0.6r_1$"],
          ["Model", "$\\lambda = c/f$ and $r_1 = \\surd(\\lambda d_1d_2/d)$, with all lengths in metres"],
          ["Solve", M(["\\lambda = \\frac{3\\times10^8}{5.8\\times10^9} = 0.0517\\m, \\qquad r_1 = \\sqrt{\\frac{0.0517 \\times 5000 \\times 5000}{10\\,000}} = 11.4\\m",
            "0.6r_1 = 6.8\\m"])],
          ["Check", "The practical formula gives the same: $17.32\\surd(25/58) = 11.4$ m."],
        ])] },

      { kind: "example", part: P6, title: "Example: clearance over a building",
        top: [T("A 2.4 GHz link joins two 30 m masts 4 km apart over flat ground. A building 22 m high stands 1 km from one mast. Check the 60 % rule.")],
        blocks: [EX([
          ["Given", "$\\lambda = 0.125$ m, $d_1 = 1$ km, $d_2 = 3$ km; the line of sight at 30 m, the building at 22 m"],
          ["Find", "$r_1$ at the building, and the clearance compared with $0.6r_1$"],
          ["Model", "$r_1 = \\surd(\\lambda d_1d_2/d)$; the clearance is the height of the line of sight minus the height of the building."],
          ["Solve", M(["r_1 = \\sqrt{\\frac{0.125 \\times 1000 \\times 3000}{4000}} = 9.68\\m, \\qquad 0.6r_1 = 5.81\\m",
            "\\text{clearance} = 30 - 22 = 8\\m = 0.83r_1 > 0.6r_1"])],
          ["Check", "The rule is met. A building 26 m high would leave only 4 m, which is $0.41r_1$ and too little."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: Fresnel zones",
        blocks: [L([
          "Find $r_1$ at the middle of a 2 km link at 5 GHz, and the clearance for the 60 % rule.",
          "Find $r_1$ at the middle of an 8 km link at 700 MHz. Explain why a link at a lower frequency needs a wider clear region.",
          "In the 2.4 GHz link of the last example, a tree 25 m high stands at the middle of the path. Is the 60 % rule met?",
        ], { ordered: true })],
        answer: [L([
          "$\\lambda = 0.06$ m, $r_1 = 5.48$ m, $0.6r_1 = 3.29$ m",
          "$\\lambda = 0.429$ m, $r_1 = 29.3$ m. The radius grows with $\\surd\\lambda$, so a longer wavelength needs a wider region.",
          "$r_1 = 11.2$ m and $0.6r_1 = 6.71$ m, but the clearance is only 5 m: the rule is not met.",
        ], { ordered: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P7, title: "Summary (1)",
        blocks: [L([
          "An antenna with the gain $G$ sends more power in some directions. Gains are given in dBi, against an isotropic antenna.",
          "$\\text{EIRP} = P_t - L_t + G_t$ in dBm. In free space the power density is $S = \\text{EIRP}/(4\\pi d^2)$.",
          "The free-space path loss $L_{fs} = 32.44 + 20\\log_{10}f_{\\text{MHz}} + 20\\log_{10}d_{\\text{km}}$ rises by 6 dB when $d$ or $f$ doubles.",
          "A link budget adds the gains and subtracts the losses. The link margin is $M = P_r - S_{\\min}$.",
        ])] },

      { kind: "summary", part: P7, title: "Summary (2)",
        blocks: [L([
          "Below about 3 MHz the ground wave carries the signal. From 3 MHz to 30 MHz the ionosphere returns the sky wave, up to $\\text{MUF} = f_c/\\cos\\theta_i$.",
          "Above 30 MHz the space wave travels in straight lines, up to the radio horizon $d = 4.12(\\surd h_1 + \\surd h_2)$ km.",
          "A ground reflection makes the power fall with $1/d^4$ beyond the breakpoint $d_b = 4h_1h_2/\\lambda$.",
          "Multipath causes fades about every $\\lambda/2$ and Doppler shifts up to $v/\\lambda$. Diversity, OFDM and coding reduce their effect.",
          "Fixed links keep 60 % of the first Fresnel zone, $r_1 = \\surd(\\lambda d_1d_2/d)$, free of obstacles.",
        ])] },

      { kind: "formulas", part: P7, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Power density", "$S = \\text{EIRP}/(4\\pi d^2)$"],
          ["Gain and EIRP", "$G_{\\text{dBi}} = 10\\log_{10}G$, $\\text{EIRP} = P_t - L_t + G_t$"],
          ["Effective area", "$A_e = G\\lambda^2/(4\\pi)$"],
          ["Friis equation", "$P_r = P_tG_tG_r(\\lambda/(4\\pi d))^2$"],
          ["Free-space path loss", "$L_{fs} = 32.44 + 20\\log_{10}f_{\\text{MHz}} + 20\\log_{10}d_{\\text{km}}$"],
          ["Link budget", "$P_r = P_t - L_t + G_t - L_p - L_o + G_r - L_r$"],
          ["Link margin", "$M = P_r - S_{\\min}$"],
        ], { widths: [340, null], full: true })] },

      { kind: "formulas", part: P7, title: "Key formulas (2)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Critical frequency", "$f_c = 9\\surd N_{\\max}$"],
          ["Maximum usable frequency", "$\\text{MUF} = f_c/\\cos\\theta_i$"],
          ["Skip distance, flat earth", "$d_{\\text{skip}} = 2h\\surd((f/f_c)^2 - 1)$"],
          ["Radio horizon", "$d_{\\text{km}} = 4.12(\\surd h_1 + \\surd h_2)$"],
          ["Two-ray model", "$P_r = P_tG_tG_rh_1^2h_2^2/d^4$ for $d > 4h_1h_2/\\lambda$"],
          ["Doppler shift", "$f_D = (v/\\lambda)\\cos\\alpha$"],
          ["Fresnel zone", "$r_n = \\surd(n\\lambda d_1d_2/(d_1 + d_2))$"],
        ], { widths: [400, null], full: true })] },

      { kind: "terms", part: P7, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Isotropic antenna", "a reference antenna that sends the same power in every direction"],
          ["Gain (dBi)", "the power density in the strongest direction, compared with an isotropic antenna"],
          ["Polarization", "the direction of the electric field of a wave"],
          ["EIRP", "the transmitter power times the antenna gain, less the cable loss"],
          ["Free-space path loss", "the ratio $P_t/P_r$ between two isotropic antennas in free space"],
          ["Link margin", "the received power minus the receiver sensitivity, in dB"],
        ], { widths: [340, null], full: true })] },

      { kind: "terms", part: P7, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["Ground wave", "a wave that follows the surface of the earth"],
          ["Sky wave", "a wave returned to the earth by the ionosphere"],
          ["Critical frequency", "the highest frequency that a layer returns when the wave is sent straight up"],
          ["Skip zone", "the region between the end of the ground wave and the first return of the sky wave"],
          ["Radio horizon", "the longest straight path over the curved earth, with $k = 4/3$"],
          ["Multipath fading", "changes of the received level caused by waves that add and cancel"],
          ["Fresnel zone", "the region around the line of sight that carries most of the power"],
        ], { widths: [340, null], full: true })] },

      { kind: "review", part: P7, title: "Review questions (1)",
        blocks: [
          Q("1. In free space, twice the distance changes the path loss by", ["+3 dB", "+6 dB", "+12 dB", "+20 dB"], 1),
          Q("2. An antenna gain of 20 dBi means that the power density in the main beam, compared with an isotropic antenna, is", ["2 times", "20 times", "100 times", "1000 times"], 2),
        ] },

      { kind: "review", part: P7, title: "Review questions (2)",
        blocks: [
          Q("3. A 50 MHz wave sent up to the ionosphere usually", ["returns at the skip distance", "passes through into space", "follows the ground", "is reflected by the D layer"], 1),
          Q("4. Beyond the breakpoint distance of the two-ray model, ten times the distance reduces the received power by", ["10 dB", "20 dB", "30 dB", "40 dB"], 3),
        ] },

      { kind: "review", part: P7, title: "Review questions (3)",
        blocks: [L([
          "Explain why the free-space path loss rises by 6 dB when the distance doubles.",
          "Find the free-space path loss at 3.5 GHz over 500 m.",
          "Find the radius of the first Fresnel zone at the middle of a 3 km link at 2.4 GHz.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "The power spreads over a sphere of area $4\\pi d^2$. Twice the distance gives four times the area, so a quarter of the power density: $10\\log_{10}4 = 6$ dB.",
          "$L_{fs} = 32.44 + 70.88 - 6.02 = 97.3$ dB",
          "$r_1 = \\surd(0.125 \\times 1500 \\times 1500/3000) = 9.68$ m",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P7, title: "Homework (1)",
        blocks: [L([
          "A transmitter gives 2 W to a cable with a loss of 3 dB and a 14 dBi antenna. Find the EIRP in dBm and in watts, and the power density at 1 km.",
          "Two links are 3 km long, one at 868 MHz and one at 2.4 GHz. Find the free-space path loss of each and the difference.",
          "A 2.4 GHz link is 8 km long: $P_t = 23$ dBm, $L_t = L_r = 1.5$ dB, $G_t = G_r = 18$ dBi and $S_{\\min} = -88$ dBm. Find $L_{fs}$, $P_r$ and the link margin.",
        ], { ordered: true })],
        answer: [L([
          "2 W = 33.0 dBm; $\\text{EIRP} = 44.0$ dBm = 25.2 W; $S = 2.0\\times10^{-6}$ W/m²",
          "100.8 dB and 109.6 dB; the difference is 8.8 dB",
          "$L_{fs} = 118.1$ dB; $P_r = -62.1$ dBm; $M = 25.9$ dB",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (2)",
        blocks: [L([
          "A layer 300 km high has $f_c = 7$ MHz. Find the angle of incidence and the skip distance (flat earth) at 21 MHz.",
          "Find the longest line-of-sight path between two antennas 60 m and 20 m high.",
          "A 1.5 GHz link is 6 km long. Find $r_1$ at 2 km from one end, and the clearance for the 60 % rule.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$\\cos\\theta_i = 7/21$, $\\theta_i = 70.5^\\circ$; $d_{\\text{skip}} = 600\\surd8 = 1697$ km",
          "$d = 4.12(7.75 + 4.47) = 50.3$ km",
          "$\\lambda = 0.2$ m, $r_1 = 16.3$ m, $0.6r_1 = 9.8$ m",
        ], { ordered: true, start: 4 })] },
    ],
  });
})();
