/* Chapter 11 - Transmission Lines and Microwave Links */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Transmission lines", P2 = "Microwave links", P3 = "Chapter review";

  App.registerChapter({
    id: "11", week: 12, title: "Transmission Lines and Microwave Links",
    slides: [
      /* ---------------- 1. Transmission lines ---------------- */
      { kind: "concept", part: P1, title: "Transmission lines",
        blocks: [L([
          "A <b>transmission line</b> is a pair of conductors, or a metal pipe, that guides an electrical signal from one point to another, for example from a transmitter to its antenna.",
          "When a line is longer than about one tenth of the wavelength, the voltage is not the same along the line. It must then be treated as a transmission line, not as a simple wire.",
          "The wave travels along the line at the speed $v$, which is lower than $c$, and it loses power on the way.",
          "If the line does not match its load, part of the wave is reflected back toward the source.",
        ])] },

      { kind: "concept", part: P1, title: "Types of transmission lines",
        blocks: [
          TB(["Line", "Construction", "$Z_0$", "Typical use"], [
            ["Twisted pair", "two insulated wires twisted together", "about 100 Ω", "telephone lines, Ethernet cables"],
            ["Coaxial cable", "a centre wire inside a round metal shield", "50 Ω or 75 Ω", "antenna feeds, test equipment, cable TV"],
            ["Microstrip", "a copper strip above a ground plane on a circuit board", "often 50 Ω", "RF circuits on boards"],
            ["Waveguide", "a hollow metal pipe with no centre conductor", "–", "radar, powerful microwave transmitters"],
          ], { widths: [220, 370, 190, null], full: true }),
          L(["$Z_0$ is the characteristic impedance (next slide). The twists of a pair and the shield of a coaxial cable keep out interference."]),
        ] },

      { kind: "concept", part: P1, title: "Characteristic impedance and velocity factor",
        blocks: [
          T("A lossless line has the inductance $L$ and the capacitance $C$ per metre. The wave sees the <b>characteristic impedance</b> $Z_0$ and travels at the speed $v$:"),
          M("Z_0 = \\sqrt{\\frac{L}{C}}, \\qquad v = \\frac{1}{\\sqrt{LC}} = \\frac{c}{\\sqrt{\\varepsilon_r}}, \\qquad \\text{VF} = \\frac{v}{c}, \\qquad \\lambda = \\frac{v}{f}"),
          L([
            "$Z_0$ is in ohms. It depends on the shape and the insulation of the line, not on its length.",
            "$\\varepsilon_r$ is the relative permittivity of the insulation. The <b>velocity factor</b> VF is 0.66 for solid polyethylene and about 0.85 for foam.",
            "So the wavelength $\\lambda$ on a line is VF times the wavelength in free space.",
          ]),
        ] },

      { kind: "example", part: P1, title: "Example: a coaxial cable",
        top: [T("A coaxial cable has $L = 250$ nH/m and $C = 100$ pF/m. Find $Z_0$, the speed of the wave, the velocity factor, and the wavelength on the cable at 100 MHz.")],
        blocks: [EX([
          ["Given", "$L = 250\\times10^{-9}$ H/m, $C = 100\\times10^{-12}$ F/m, $f = 100\\MHz$"],
          ["Find", "$Z_0$, $v$, VF and $\\lambda$"],
          ["Model", "$Z_0 = \\surd(L/C)$, $v = 1/\\surd(LC)$, $\\text{VF} = v/c$ and $\\lambda = v/f$"],
          ["Solve", M(["Z_0 = \\sqrt{\\frac{250\\times10^{-9}}{100\\times10^{-12}}} = \\sqrt{2500} = 50\\ \\Omega, \\qquad v = \\frac{1}{\\sqrt{2.5\\times10^{-17}}} = 2.0\\times10^8\\ \\text{m/s}",
            "\\text{VF} = \\frac{2.0\\times10^8}{3\\times10^8} = 0.67, \\qquad \\lambda = \\frac{2.0\\times10^8}{100\\times10^6} = 2.0\\m"])],
          ["Check", "VF = 0.67 gives $\\varepsilon_r = 1/0.67^2 = 2.25$, the value of solid polyethylene. In free space the wavelength at 100 MHz is 3 m."],
        ])] },

      { kind: "concept", part: P1, title: "Loss in a line",
        blocks: [
          T("A real line loses power in the resistance of its conductors and in its insulation. The <b>attenuation</b> $\\alpha$ is given in dB per 100 m:"),
          M("L_{\\text{line}} = \\alpha\\,\\frac{\\ell}{100} \\ \\ (\\text{dB}), \\qquad P_{\\text{out}} = P_{\\text{in}} - L_{\\text{line}} \\ \\ (\\text{dBm})"),
          L([
            "$\\ell$ is the length of the line in metres. The loss in dB is proportional to the length.",
            "The loss rises with the frequency: about as $\\surd f$ from the skin effect in the conductors, and as $f$ from the insulation.",
            "At 2.4 GHz, a coaxial cable 10 mm thick loses about 22 dB per 100 m. So a microwave transmitter is placed close to its antenna.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Power along a cable",
        blocks: [
          T("A transmitter gives 10 W (40 dBm) into a coaxial cable 10 mm thick. In dBm, the power falls along a straight line; the loss rises with the frequency."),
          W("lineLoss", { f: 2400, len: 30 }),
        ] },

      { kind: "example", part: P1, title: "Example: loss of an antenna cable",
        top: [T("A 2.4 GHz transmitter gives 10 W into a coaxial cable 30 m long with $\\alpha = 22$ dB/100 m. Find the cable loss, the power at the antenna, and the fraction of the power that arrives.")],
        blocks: [EX([
          ["Given", "$P_{\\text{in}} = 10$ W, $\\ell = 30$ m, $\\alpha = 22$ dB/100 m"],
          ["Find", "$L_{\\text{line}}$, $P_{\\text{out}}$ in dBm and in watts, and $P_{\\text{out}}/P_{\\text{in}}$"],
          ["Model", "$L_{\\text{line}} = \\alpha\\ell/100$ and $P_{\\text{out}} = P_{\\text{in}} - L_{\\text{line}}$ in dBm"],
          ["Solve", M(["P_{\\text{in}} = 10\\log_{10}\\frac{10\\W}{1\\ \\text{mW}} = 40\\dBm, \\qquad L_{\\text{line}} = 22 \\times \\frac{30}{100} = 6.6\\dB",
            "P_{\\text{out}} = 40 - 6.6 = 33.4\\dBm = 2.19\\W, \\qquad \\frac{P_{\\text{out}}}{P_{\\text{in}}} = \\frac{2.19}{10} = 0.22"])],
          ["Check", "Only 22 % of the power reaches the antenna; the rest heats the cable. With the transmitter at the mast and 3 m of cable, the loss is only 0.66 dB."],
        ])] },

      { kind: "concept", part: P1, title: "Reflection and the standing wave ratio",
        blocks: [
          T("A line that ends in a load $Z_L$ different from $Z_0$ reflects part of the wave. The <b>reflection coefficient</b> $\\Gamma$ is the reflected voltage divided by the incident voltage:"),
          M("\\Gamma = \\frac{Z_L - Z_0}{Z_L + Z_0}, \\qquad \\text{VSWR} = \\frac{1 + |\\Gamma|}{1 - |\\Gamma|}, \\qquad \\text{RL} = -20\\log_{10}|\\Gamma| \\ \\ (\\text{dB})"),
          L([
            "The fraction $|\\Gamma|^2$ of the power is reflected. A <b>matched</b> load, $Z_L = Z_0$, gives $\\Gamma = 0$: no reflection.",
            "The two waves add to a <b>standing wave</b>. The <b>VSWR</b> is its largest voltage divided by its smallest voltage, 1 on a matched line.",
            "A good match has a large <b>return loss</b> RL. An antenna is usually accepted with VSWR up to 1.5, a return loss of 14 dB.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Standing waves on a line",
        blocks: [
          T("The size of the voltage along a 50 Ω line that ends in the load $R_L$. A matched load gives a flat line; a mismatch gives a standing wave with its peaks $\\lambda/2$ apart."),
          W("standingWave", { R: 75 }),
        ] },

      { kind: "example", part: P1, title: "Example: a 75 Ω antenna on a 50 Ω cable",
        top: [T("A 50 Ω cable feeds an antenna with the impedance 75 Ω. Find the reflection coefficient, the VSWR, the return loss, and the fraction of the power that is reflected.")],
        blocks: [EX([
          ["Given", "$Z_0 = 50$ Ω, $Z_L = 75$ Ω"],
          ["Find", "$\\Gamma$, VSWR, RL and $|\\Gamma|^2$"],
          ["Model", "$\\Gamma = (Z_L - Z_0)/(Z_L + Z_0)$, $\\text{VSWR} = (1 + |\\Gamma|)/(1 - |\\Gamma|)$ and $\\text{RL} = -20\\log_{10}|\\Gamma|$"],
          ["Solve", M(["\\Gamma = \\frac{75 - 50}{75 + 50} = 0.2, \\qquad \\text{VSWR} = \\frac{1 + 0.2}{1 - 0.2} = 1.5",
            "\\text{RL} = -20\\log_{10}0.2 = 14.0\\dB, \\qquad |\\Gamma|^2 = 0.04"])],
          ["Check", "4 % of the power is reflected and 96 % reaches the antenna, a loss of only 0.18 dB. The VSWR is at the usual limit of 1.5."],
        ])] },

      { kind: "concept", part: P1, title: "Waveguides",
        blocks: [
          T("A <b>waveguide</b> is a hollow metal pipe, usually rectangular. The wave travels inside it by reflection from the walls. A guide with the wide side $a$ carries waves only above the <b>cutoff frequency</b> $f_c$:"),
          M("f_c = \\frac{c}{2a}"),
          L([
            "Below $f_c$ the wave dies out within a short distance. A guide is used from about $1.25f_c$ to $1.9f_c$, where only one mode travels.",
            "At microwave frequencies a waveguide has less loss than a coaxial cable, and it carries a much higher power.",
            "It is rigid and costly. For 1 GHz its wide side would be about 19 cm, so it is used mostly above a few GHz: radar, high-power transmitters and dish feeds.",
          ]),
        ] },

      { kind: "example", part: P1, title: "Example: cutoff of a waveguide",
        top: [T("A WR-90 waveguide has the wide side $a = 22.86$ mm. Find its cutoff frequency, and find whether it carries a 10 GHz radar signal and a 5.8 GHz signal.")],
        blocks: [EX([
          ["Given", "$a = 22.86$ mm = 0.02286 m, $c = 3\\times10^8$ m/s"],
          ["Find", "$f_c$, and whether 10 GHz and 5.8 GHz pass"],
          ["Model", "$f_c = c/(2a)$. A wave travels in the guide only if $f > f_c$."],
          ["Solve", M(["f_c = \\frac{3\\times10^8}{2 \\times 0.02286} = 6.56\\times10^9\\Hz = 6.56\\GHz",
            "10\\GHz > 6.56\\GHz: \\text{it passes}, \\qquad 5.8\\GHz < 6.56\\GHz: \\text{it does not pass}"])],
          ["Check", "The guide is used from $1.25f_c = 8.2$ GHz to $1.9f_c = 12.5$ GHz. This is the X band, so WR-90 suits a 10 GHz radar."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: transmission lines",
        blocks: [L([
          "A twisted pair has $L = 0.5$ µH/m and $C = 50$ pF/m. Find $Z_0$ and the speed of the wave.",
          "A 900 MHz base station gives 20 W into 50 m of cable with $\\alpha = 13$ dB/100 m. Find the power at the antenna in dBm and in watts.",
          "A 50 Ω cable ends in a 100 Ω load. Find $\\Gamma$, the VSWR, the return loss and the reflected power in percent.",
          "Find the cutoff frequency of a waveguide with $a = 47.55$ mm. Does it carry 4 GHz?",
        ], { ordered: true })],
        answer: [L([
          "$Z_0 = \\surd(10^4) = 100$ Ω; $v = 1/\\surd(2.5\\times10^{-17}) = 2\\times10^8$ m/s",
          "20 W = 43.0 dBm; loss 6.5 dB; $P_{\\text{out}} = 36.5$ dBm = 4.48 W",
          "$\\Gamma = 50/150 = 0.333$, VSWR = 2.0, RL = 9.5 dB, 11.1 % reflected",
          "$f_c = 3\\times10^8/0.0951 = 3.15$ GHz; yes, 4 GHz is above $f_c$",
        ], { ordered: true })] },

      /* ---------------- 2. Microwave links ---------------- */
      { kind: "concept", part: P2, title: "Microwave links",
        blocks: [L([
          "<b>Microwaves</b> are radio waves from about 1 GHz to 30 GHz. Waves above 30 GHz are called <b>millimetre waves</b>.",
          "A <b>microwave link</b> joins two fixed stations with dish antennas on towers. It needs a clear line of sight (Chapter 10).",
          "The short wavelength allows small antennas with a high gain and a narrow beam, and the wide bands carry high data rates.",
          "Links carry mobile phone traffic between base stations (backhaul), TV signals, and connections between buildings.",
          "A long route is a chain of <b>hops</b>, each a few kilometres to about 50 km long, with a repeater station at each joint.",
        ])] },

      { kind: "concept", part: P2, title: "Microwave bands",
        blocks: [
          TB(["Band", "Frequency", "Wavelength", "Typical use"], [
            ["L", "1 to 2 GHz", "30 to 15 cm", "GNSS, mobile phones"],
            ["S", "2 to 4 GHz", "15 to 7.5 cm", "Wi-Fi at 2.4 GHz, weather radar"],
            ["C", "4 to 8 GHz", "7.5 to 3.75 cm", "long microwave hops, satellite TV"],
            ["X", "8 to 12 GHz", "3.75 to 2.5 cm", "radar, space probes"],
            ["Ku", "12 to 18 GHz", "2.5 to 1.67 cm", "satellite TV, VSAT"],
            ["Ka", "27 to 40 GHz", "1.11 to 0.75 cm", "satellite internet, 5G"],
          ], { widths: [130, 230, 250, null], full: true }),
          L(["The letter names come from radar. A higher band has more bandwidth, but a larger loss in rain."]),
        ] },

      { kind: "concept", part: P2, title: "The parabolic dish antenna",
        blocks: [
          T("A <b>parabolic dish</b> reflects the wave from a feed at its focus into a narrow beam. For a dish with the diameter $D$:"),
          M("G = \\eta\\left(\\frac{\\pi D}{\\lambda}\\right)^2, \\qquad \\theta_{3\\text{dB}} \\approx 70\\,\\frac{\\lambda}{D} \\ \\ (\\text{degrees})"),
          L([
            "$\\eta$ is the <b>aperture efficiency</b>, usually 0.5 to 0.7. $\\theta_{3\\text{dB}}$ is the half-power beamwidth.",
            "Twice the diameter or twice the frequency gives four times the gain (6 dB more) and half the beamwidth.",
            "A pointing error $e$ costs about $12(e/\\theta_{3\\text{dB}})^2$ dB, so a narrow beam must be aligned with care.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Dish gain and beamwidth",
        blocks: [
          T("The main lobe of a dish with $\\eta = 0.6$. A larger $D$ or a higher $f$ gives a higher and narrower beam. The green dot is the other station, $e$ degrees off the axis."),
          W("dish", { D: 0.6, f: 18, e: 0.5 }),
        ] },

      { kind: "example", part: P2, title: "Example: gain of a dish",
        top: [T("An 18 GHz link uses a dish 0.6 m across with $\\eta = 0.6$. Find the gain in dBi, the beamwidth, and the loss for a pointing error of 0.5°.")],
        blocks: [EX([
          ["Given", "$f = 18$ GHz, $D = 0.6$ m, $\\eta = 0.6$, $e = 0.5^\\circ$"],
          ["Find", "$G$, $\\theta_{3\\text{dB}}$ and the pointing loss"],
          ["Model", "$G = \\eta(\\pi D/\\lambda)^2$, $\\theta_{3\\text{dB}} = 70\\lambda/D$, and the pointing loss $12(e/\\theta_{3\\text{dB}})^2$ dB"],
          ["Solve", M(["\\lambda = \\frac{3\\times10^8}{18\\times10^9} = 0.0167\\m",
            "G = 0.6\\left(\\frac{\\pi \\times 0.6}{0.0167}\\right)^2 = 0.6 \\times 113.1^2 = 7675 = 38.9\\ \\text{dBi}",
            "\\theta_{3\\text{dB}} = 70 \\times \\frac{0.0167}{0.6} = 1.94^\\circ, \\qquad 12\\left(\\frac{0.5}{1.94}\\right)^2 = 0.8\\dB"])],
          ["Check", "A beam 1.94° wide is about 1 km wide at 30 km. The towers must not sway by more than a fraction of a degree."],
        ])] },

      { kind: "concept", part: P2, title: "Line-of-sight hops",
        blocks: [
          T("A hop needs a clear first Fresnel zone above the curved earth. At a point $d_1$ km and $d_2$ km from the two ends, with $k = 4/3$:"),
          M("h_b = \\frac{d_1d_2}{17} \\ \\ (\\text{m}), \\qquad h \\ge h_b + h_o + 0.6\\,r_1"),
          L([
            "$h_b$ is the <b>earth bulge</b>: the height of the curved earth above the straight line between the two ends.",
            "$h_o$ is the height of the obstacles, such as trees and buildings, and $0.6r_1$ is the Fresnel clearance (Chapter 10).",
            "The line of sight must stay at least $h$ above the ground at every point of the path.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Profile of a hop",
        blocks: [
          T("A 30 km hop over trees 10 m high, with the earth bulge. The shaded region is the first Fresnel zone, and the dashed lines mark 60 % of it."),
          W("hop", { h: 33.5, f: 8 }),
        ] },

      { kind: "example", part: P2, title: "Example: tower heights for a hop",
        top: [T("An 8 GHz hop is 30 km long over flat ground with trees 10 m high. Both towers have the same height. Find the height needed at the middle of the path.")],
        blocks: [EX([
          ["Given", "$f = 8$ GHz, $d_1 = d_2 = 15$ km, $d = 30$ km, $h_o = 10$ m"],
          ["Find", "the height $h$ of the line of sight"],
          ["Model", "$h = h_b + h_o + 0.6r_1$, with $h_b = d_1d_2/17$ and $r_1 = 17.32\\surd(d_1d_2/(fd))$"],
          ["Solve", M(["h_b = \\frac{15 \\times 15}{17} = 13.2\\m, \\qquad r_1 = 17.32\\sqrt{\\frac{15 \\times 15}{8 \\times 30}} = 16.8\\m, \\qquad 0.6r_1 = 10.1\\m",
            "h = 13.2 + 10 + 10.1 = 33.3\\m"])],
          ["Check", "With equal heights the line of sight is level, so both towers must be 33.3 m high. Their radio horizon, $4.12 \\times 2\\surd33.3 = 47.5$ km, is longer than the hop."],
        ])] },

      { kind: "concept", part: P2, title: "Rain and gas absorption",
        blocks: [L([
          "Raindrops absorb and scatter microwaves. The loss is small below about 10 GHz, but it rises quickly above it.",
          "In very heavy rain, a link at 20 GHz or more can lose about 10 dB per kilometre. Tropical countries such as Thailand have such rain.",
          "Water vapour absorbs near 22 GHz, and oxygen absorbs strongly near 60 GHz, about 15 dB/km.",
          "So the high bands are used for short hops, and long hops use the lower bands, such as 6 GHz or 8 GHz.",
          "A link keeps a large fade margin, or it changes to a slower modulation in rain (adaptive modulation, Chapter 9).",
        ])] },

      { kind: "example", part: P2, title: "Example: a 23 GHz hop in rain",
        top: [T("A 23 GHz hop is 5 km long: $P_t = 18$ dBm, 1 dB of cable loss at each end, two 38 dBi dishes and $S_{\\min} = -70$ dBm. Heavy rain adds 5 dB/km. Find the margin in clear air and in the rain.")],
        blocks: [EX([
          ["Given", "$f = 23\\,000$ MHz, $d = 5$ km, $P_t = 18$ dBm, $L_t = L_r = 1$ dB, $G_t = G_r = 38$ dBi, $S_{\\min} = -70$ dBm; rain loss 5 dB/km"],
          ["Find", "the margin $M$ in clear air and in the rain"],
          ["Model", "The link budget of Chapter 10. The rain adds $5 \\times 5 = 25$ dB."],
          ["Solve", M(["L_{fs} = 32.44 + 87.23 + 13.98 = 133.65\\dB",
            "P_r = 18 - 1 + 38 - 133.65 + 38 - 1 = -41.7\\dBm",
            "M = -41.7 + 70 = 28.3\\dB, \\qquad \\text{in the rain: } 28.3 - 25 = 3.3\\dB"])],
          ["Check", "The link still works in this rain, with 3.3 dB to spare. A hop of 10 km would fail: 6 dB more path loss and 25 dB more rain loss."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: microwave links",
        blocks: [L([
          "A 6 GHz dish is 1.2 m across, with $\\eta = 0.55$. Find its gain in dBi and its beamwidth.",
          "The dish of question 1 is pointed 1° away from the other station. Find the pointing loss.",
          "Find the earth bulge 10 km from one end of a 40 km hop.",
        ], { ordered: true })],
        answer: [L([
          "$\\lambda = 0.05$ m, $G = 0.55 \\times 75.4^2 = 3127 = 35.0$ dBi; $\\theta_{3\\text{dB}} = 2.9^\\circ$",
          "$12(1/2.92)^2 = 1.4$ dB",
          "$h_b = 10 \\times 30/17 = 17.6$ m",
        ], { ordered: true })] },

      /* ---------------- Chapter review (copied from the old Chapter 12: keep only the items about this chapter) ---------------- */
      { kind: "summary", part: P3, title: "Summary (1)",
        blocks: [L([
          "A transmission line guides a wave with the characteristic impedance $Z_0 = \\surd(L/C)$ at the speed $v = c/\\surd\\varepsilon_r$.",
          "Twisted pairs (about 100 Ω) and coaxial cables (50 Ω or 75 Ω) are the common lines. A waveguide carries microwaves above $f_c = c/(2a)$.",
          "A line loses $\\alpha\\ell/100$ dB. The loss rises with the frequency.",
          "$\\Gamma = (Z_L - Z_0)/(Z_L + Z_0)$: a load reflects the fraction $|\\Gamma|^2$ of the power.",
          "The VSWR and the return loss measure the match of the load to the line.",
        ])] },

      { kind: "summary", part: P3, title: "Summary (2)",
        blocks: [L([
          "Microwave links use dishes with $G = \\eta(\\pi D/\\lambda)^2$ and a beamwidth of about $70\\lambda/D$ degrees on a clear line of sight.",
          "Each hop must clear the earth bulge $d_1d_2/17$ m, the obstacles and 60 % of the first Fresnel zone. Rain limits the high bands to short hops.",
          "A satellite relays an uplink to a downlink on another frequency. GEO satellites stay still in the sky, but add about 250 ms per hop.",
          "LEO constellations give a low delay but need many satellites. The period is $T = 2\\pi\\surd(r^3/\\mu)$.",
          "A satellite downlink is judged by $C/N_0 = \\text{EIRP} - L_p - L_a + G/T + 228.6$ dB-Hz.",
        ])] },

      { kind: "summary", part: P3, title: "Summary (3)",
        blocks: [L([
          "A fibre guides light by total internal reflection in a core with a higher index than the cladding. $\\text{NA} = \\surd(n_1^2 - n_2^2)$.",
          "Modal dispersion limits multimode fibre. Single-mode fibre is limited by chromatic dispersion $DL\\Delta\\lambda$.",
          "The loss is lowest near 1550 nm, about 0.2 dB/km. EDFAs amplify many WDM channels at once.",
          "An optical power budget subtracts the fibre, connector and splice losses. The margin above $S_{\\min}$ must cover the required margin.",
          "The medium is chosen by distance, terrain, data rate, mobility, delay, cost and the time to build.",
        ])] },

      { kind: "formulas", part: P3, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Lossless line", "$Z_0 = \\surd(L/C)$, $v = 1/\\surd(LC) = c/\\surd\\varepsilon_r$, $\\text{VF} = v/c$"],
          ["Line loss", "$L_{\\text{line}} = \\alpha\\ell/100$ dB, $P_{\\text{out}} = P_{\\text{in}} - L_{\\text{line}}$ in dBm"],
          ["Reflection coefficient", "$\\Gamma = (Z_L - Z_0)/(Z_L + Z_0)$, reflected power $|\\Gamma|^2$"],
          ["VSWR, return loss", "$\\text{VSWR} = (1 + |\\Gamma|)/(1 - |\\Gamma|)$, $\\text{RL} = -20\\log_{10}|\\Gamma|$"],
          ["Waveguide cutoff", "$f_c = c/(2a)$"],
        ], { widths: [380, null], full: true })] },

      { kind: "formulas", part: P3, title: "Key formulas (2)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Dish antenna", "$G = \\eta(\\pi D/\\lambda)^2$, $\\theta_{3\\text{dB}} \\approx 70\\lambda/D$ degrees"],
          ["Pointing loss", "$12(e/\\theta_{3\\text{dB}})^2$ dB"],
          ["Earth bulge, $k = 4/3$", "$h_b = d_1d_2/17$ m, with $d_1$ and $d_2$ in km"],
          ["Orbital period", "$T = 2\\pi\\surd(r^3/\\mu)$, $\\mu = 3.986\\times10^{14}$ m³/s²"],
          ["Delay", "$\\tau = d/c$"],
          ["Satellite downlink", "$C/N_0 = \\text{EIRP} - L_p - L_a + G/T + 228.6$ dB-Hz"],
        ], { widths: [380, null], full: true })] },

      { kind: "formulas", part: P3, title: "Key formulas (3)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Snell's law, critical angle", "$n_1\\sin\\theta_1 = n_2\\sin\\theta_2$, $\\theta_c = \\sin^{-1}(n_2/n_1)$"],
          ["Numerical aperture", "$\\text{NA} = \\sin\\theta_{\\max} = \\surd(n_1^2 - n_2^2)$"],
          ["Modal dispersion", "$\\Delta t = Ln_1\\Delta/c$ (step), $Ln_1\\Delta^2/(8c)$ (graded)"],
          ["Chromatic dispersion", "$\\Delta t = DL\\Delta\\lambda$, and $R_b < 1/(2\\Delta t)$"],
          ["Fibre loss", "$P(L) = P(0) - \\alpha L$ in dBm"],
          ["Power budget", "$P_r = P_t - \\alpha L - n_cL_c - n_sL_s$, $M = P_r - S_{\\min}$"],
        ], { widths: [380, null], full: true })] },

      { kind: "terms", part: P3, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Transmission line", "a pair of conductors or a pipe that guides a wave"],
          ["Characteristic impedance", "the ratio of voltage to current of a wave on a line"],
          ["Velocity factor", "the speed on a line divided by the speed of light"],
          ["Reflection coefficient", "the ratio of the reflected to the incident voltage"],
          ["VSWR", "the ratio of the largest to the smallest voltage"],
          ["Return loss", "the ratio of incident to reflected power, in dB"],
          ["Waveguide", "a metal pipe that carries microwaves above $f_c$"],
        ], { widths: [360, null], full: true })] },

      { kind: "terms", part: P3, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["Microwave link", "a point-to-point radio link between dishes on a line of sight"],
          ["Earth bulge", "the height of the curved earth above the straight line of a hop"],
          ["Transponder", "the receiver, frequency shifter and amplifier of a satellite"],
          ["Geostationary orbit", "an orbit 35 786 km above the equator with a period of one day"],
          ["LEO constellation", "many satellites in low orbits that hand the users over to each other"],
          ["Figure of merit $G/T$", "the antenna gain of a station compared with its noise temperature"],
        ], { widths: [360, null], full: true })] },

      { kind: "terms", part: P3, title: "Key terms (3)",
        blocks: [TB(["Term", "Meaning"], [
          ["Total internal reflection", "the reflection of all the light at a boundary, beyond the critical angle"],
          ["Numerical aperture", "the sine of the largest angle at which a fibre accepts light"],
          ["Single-mode fibre", "a fibre with a small core that carries one mode"],
          ["Modal dispersion", "the spreading of a pulse because its modes travel different paths"],
          ["Chromatic dispersion", "the spreading of a pulse because its colours travel at different speeds"],
          ["EDFA", "an optical amplifier for the 1550 nm band"],
          ["System margin", "the received optical power minus the receiver sensitivity"],
        ], { widths: [360, null], full: true })] },

      { kind: "review", part: P3, title: "Review questions (1)",
        blocks: [
          Q("1. The gain of a dish antenna rises when", ["the diameter falls", "the frequency rises", "the efficiency falls", "the wavelength rises"], 1),
          Q("2. A geostationary satellite goes around the earth once in", ["95 minutes", "12 hours", "about 24 hours", "30 days"], 2),
        ] },

      { kind: "review", part: P3, title: "Review questions (2)",
        blocks: [
          Q("3. Light is guided in the core of a fibre because of", ["absorption in the cladding", "total internal reflection", "reflection by the coating", "Rayleigh scattering"], 1),
          Q("4. The lowest loss of silica fibre is near", ["850 nm", "1310 nm", "1383 nm", "1550 nm"], 3),
        ] },

      { kind: "review", part: P3, title: "Review questions (3)",
        blocks: [L([
          "Explain why a satellite downlink uses a lower frequency than the uplink.",
          "Find the gain of a dish 1 m across at 10 GHz, with $\\eta = 0.6$.",
          "Find the NA of a fibre with $n_1 = 1.46$ and $n_2 = 1.45$.",
          "A 50 Ω cable ends in a 25 Ω load. Find $\\Gamma$ and the VSWR.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "The power on the satellite is limited, and a lower frequency has a smaller rain loss. The earth station can make up for the higher uplink loss with more power.",
          "$\\lambda = 0.03$ m, $G = 0.6 \\times 104.7^2 = 6580 = 38.2$ dBi",
          "$\\text{NA} = \\surd(1.46^2 - 1.45^2) = \\surd0.0291 = 0.171$",
          "$\\Gamma = (25 - 50)/(25 + 50) = -0.333$, $\\text{VSWR} = 1.333/0.667 = 2.0$",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P3, title: "Homework (1)",
        blocks: [L([
          "A 38 GHz link uses dishes 0.3 m across with $\\eta = 0.6$. Find the gain and the beamwidth.",
          "An earth station sees a GEO satellite at an elevation of 30°, 38 612 km away. Find the delay from the station to the satellite, and the delay of one hop between two such stations.",
          "Find the period of an O3b satellite 8062 km above the earth, with $R = 6370$ km.",
        ], { ordered: true })],
        answer: [L([
          "$\\lambda = 7.89$ mm, $G = 0.6 \\times 119.4^2 = 8551 = 39.3$ dBi; $\\theta_{3\\text{dB}} = 1.84^\\circ$",
          "128.7 ms; one hop 257 ms",
          "$r = 14\\,432$ km, $T = 17\\,254$ s = 4.79 h",
        ], { ordered: true })] },

      { kind: "homework", part: P3, title: "Homework (2)",
        blocks: [L([
          "A step-index fibre has $n_1 = 1.472$ and $n_2 = 1.465$. Find $\\theta_c$, NA and $\\theta_{\\max}$.",
          "A 1550 nm link has $P_t = 2$ dBm, $S_{\\min} = -26$ dBm, a required margin of 4 dB, 2 connectors of 0.5 dB, 12 splices of 0.08 dB and $\\alpha = 0.22$ dB/km. Find the longest fibre.",
          "A TV crew at a concert 3 km from the TV station must send live HD video to the station. There is a line of sight. Choose the medium and give two reasons.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$\\theta_c = 84.4^\\circ$, $\\text{NA} = 0.143$, $\\theta_{\\max} = 8.2^\\circ$",
          "$L_{\\max} = (2 + 26 - 4 - 1 - 0.96)/0.22 = 22.04/0.22 = 100$ km",
          "Microwave link: it is set up in hours on the line of sight, and it carries the high rate of HD video with a short delay.",
        ], { ordered: true, start: 4 })] },

      { kind: "homework", part: P3, title: "Homework (3)",
        blocks: [L([
          "A 75 Ω coaxial cable has $C = 67$ pF/m. Find $L$, the speed of the wave and the velocity factor.",
          "A 5.8 GHz transmitter gives 1 W into 20 m of cable with $\\alpha = 35$ dB/100 m. The antenna has VSWR 1.5. Find the power at the antenna end of the cable, and the power that the antenna accepts.",
          "Find the cutoff frequency of a WR-28 waveguide with $a = 7.112$ mm. Does it carry 38 GHz?",
        ], { ordered: true, start: 7 })],
        answer: [L([
          "$L = Z_0^2C = 377$ nH/m; $v = 1/(Z_0C) = 1.99\\times10^8$ m/s; VF = 0.66",
          "30 − 7 = 23 dBm = 200 mW; $|\\Gamma| = 0.2$, so $0.96 \\times 200 = 192$ mW (22.8 dBm) is accepted",
          "$f_c = 3\\times10^8/0.01422 = 21.1$ GHz; yes, 38 GHz is above $f_c$",
        ], { ordered: true, start: 7 })] },
    ],
  });
})();
