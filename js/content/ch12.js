/* Chapter 12 - Microwave, Satellite and Fibre-Optic Communication */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P0 = "Transmission lines", P1 = "Microwave links", P2 = "Satellite communication", P3 = "Optical fibre",
    P4 = "Fibre-optic systems", P5 = "Choosing a transmission medium", P6 = "Chapter review";

  App.registerChapter({
    id: "12", week: 13, title: "Microwave, Satellite and Fibre-Optic Communication",
    slides: [
      /* ---------------- 1. Transmission lines ---------------- */
      { kind: "concept", part: P0, title: "Transmission lines",
        blocks: [L([
          "A <b>transmission line</b> is a pair of conductors, or a metal pipe, that guides an electrical signal from one point to another, for example from a transmitter to its antenna.",
          "When a line is longer than about one tenth of the wavelength, the voltage is not the same along the line. It must then be treated as a transmission line, not as a simple wire.",
          "The wave travels along the line at the speed $v$, which is lower than $c$, and it loses power on the way.",
          "If the line does not match its load, part of the wave is reflected back toward the source.",
        ])] },

      { kind: "concept", part: P0, title: "Types of transmission lines",
        blocks: [
          TB(["Line", "Construction", "$Z_0$", "Typical use"], [
            ["Twisted pair", "two insulated wires twisted together", "about 100 Ω", "telephone lines, Ethernet cables"],
            ["Coaxial cable", "a centre wire inside a round metal shield", "50 Ω or 75 Ω", "antenna feeds, test equipment, cable TV"],
            ["Microstrip", "a copper strip above a ground plane on a circuit board", "often 50 Ω", "RF circuits on boards"],
            ["Waveguide", "a hollow metal pipe with no centre conductor", "–", "radar, powerful microwave transmitters"],
          ], { widths: [220, 370, 190, null], full: true }),
          L(["$Z_0$ is the characteristic impedance (next slide). The twists of a pair and the shield of a coaxial cable keep out interference."]),
        ] },

      { kind: "concept", part: P0, title: "Characteristic impedance and velocity factor",
        blocks: [
          T("A lossless line has the inductance $L$ and the capacitance $C$ per metre. The wave sees the <b>characteristic impedance</b> $Z_0$ and travels at the speed $v$:"),
          M("Z_0 = \\sqrt{\\frac{L}{C}}, \\qquad v = \\frac{1}{\\sqrt{LC}} = \\frac{c}{\\sqrt{\\varepsilon_r}}, \\qquad \\text{VF} = \\frac{v}{c}, \\qquad \\lambda = \\frac{v}{f}"),
          L([
            "$Z_0$ is in ohms. It depends on the shape and the insulation of the line, not on its length.",
            "$\\varepsilon_r$ is the relative permittivity of the insulation. The <b>velocity factor</b> VF is 0.66 for solid polyethylene and about 0.85 for foam.",
            "So the wavelength $\\lambda$ on a line is VF times the wavelength in free space.",
          ]),
        ] },

      { kind: "example", part: P0, title: "Example: a coaxial cable",
        top: [T("A coaxial cable has $L = 250$ nH/m and $C = 100$ pF/m. Find $Z_0$, the speed of the wave, the velocity factor, and the wavelength on the cable at 100 MHz.")],
        blocks: [EX([
          ["Given", "$L = 250\\times10^{-9}$ H/m, $C = 100\\times10^{-12}$ F/m, $f = 100\\MHz$"],
          ["Find", "$Z_0$, $v$, VF and $\\lambda$"],
          ["Model", "$Z_0 = \\surd(L/C)$, $v = 1/\\surd(LC)$, $\\text{VF} = v/c$ and $\\lambda = v/f$"],
          ["Solve", M(["Z_0 = \\sqrt{\\frac{250\\times10^{-9}}{100\\times10^{-12}}} = \\sqrt{2500} = 50\\ \\Omega, \\qquad v = \\frac{1}{\\sqrt{2.5\\times10^{-17}}} = 2.0\\times10^8\\ \\text{m/s}",
            "\\text{VF} = \\frac{2.0\\times10^8}{3\\times10^8} = 0.67, \\qquad \\lambda = \\frac{2.0\\times10^8}{100\\times10^6} = 2.0\\m"])],
          ["Check", "VF = 0.67 gives $\\varepsilon_r = 1/0.67^2 = 2.25$, the value of solid polyethylene. In free space the wavelength at 100 MHz is 3 m."],
        ])] },

      { kind: "concept", part: P0, title: "Loss in a line",
        blocks: [
          T("A real line loses power in the resistance of its conductors and in its insulation. The <b>attenuation</b> $\\alpha$ is given in dB per 100 m:"),
          M("L_{\\text{line}} = \\alpha\\,\\frac{\\ell}{100} \\ \\ (\\text{dB}), \\qquad P_{\\text{out}} = P_{\\text{in}} - L_{\\text{line}} \\ \\ (\\text{dBm})"),
          L([
            "$\\ell$ is the length of the line in metres. The loss in dB is proportional to the length.",
            "The loss rises with the frequency: about as $\\surd f$ from the skin effect in the conductors, and as $f$ from the insulation.",
            "At 2.4 GHz, a coaxial cable 10 mm thick loses about 22 dB per 100 m. So a microwave transmitter is placed close to its antenna.",
          ]),
        ] },

      { kind: "visual", part: P0, title: "Power along a cable",
        blocks: [
          T("A transmitter gives 10 W (40 dBm) into a coaxial cable 10 mm thick. In dBm, the power falls along a straight line; the loss rises with the frequency."),
          W("lineLoss", { f: 2400, len: 30 }),
        ] },

      { kind: "example", part: P0, title: "Example: loss of an antenna cable",
        top: [T("A 2.4 GHz transmitter gives 10 W into a coaxial cable 30 m long with $\\alpha = 22$ dB/100 m. Find the cable loss, the power at the antenna, and the fraction of the power that arrives.")],
        blocks: [EX([
          ["Given", "$P_{\\text{in}} = 10$ W, $\\ell = 30$ m, $\\alpha = 22$ dB/100 m"],
          ["Find", "$L_{\\text{line}}$, $P_{\\text{out}}$ in dBm and in watts, and $P_{\\text{out}}/P_{\\text{in}}$"],
          ["Model", "$L_{\\text{line}} = \\alpha\\ell/100$ and $P_{\\text{out}} = P_{\\text{in}} - L_{\\text{line}}$ in dBm"],
          ["Solve", M(["P_{\\text{in}} = 10\\log_{10}\\frac{10\\W}{1\\ \\text{mW}} = 40\\dBm, \\qquad L_{\\text{line}} = 22 \\times \\frac{30}{100} = 6.6\\dB",
            "P_{\\text{out}} = 40 - 6.6 = 33.4\\dBm = 2.19\\W, \\qquad \\frac{P_{\\text{out}}}{P_{\\text{in}}} = \\frac{2.19}{10} = 0.22"])],
          ["Check", "Only 22 % of the power reaches the antenna; the rest heats the cable. With the transmitter at the mast and 3 m of cable, the loss is only 0.66 dB."],
        ])] },

      { kind: "concept", part: P0, title: "Reflection and the standing wave ratio",
        blocks: [
          T("A line that ends in a load $Z_L$ different from $Z_0$ reflects part of the wave. The <b>reflection coefficient</b> $\\Gamma$ is the reflected voltage divided by the incident voltage:"),
          M("\\Gamma = \\frac{Z_L - Z_0}{Z_L + Z_0}, \\qquad \\text{VSWR} = \\frac{1 + |\\Gamma|}{1 - |\\Gamma|}, \\qquad \\text{RL} = -20\\log_{10}|\\Gamma| \\ \\ (\\text{dB})"),
          L([
            "The fraction $|\\Gamma|^2$ of the power is reflected. A <b>matched</b> load, $Z_L = Z_0$, gives $\\Gamma = 0$: no reflection.",
            "The two waves add to a <b>standing wave</b>. The <b>VSWR</b> is its largest voltage divided by its smallest voltage, 1 on a matched line.",
            "A good match has a large <b>return loss</b> RL. An antenna is usually accepted with VSWR up to 1.5, a return loss of 14 dB.",
          ]),
        ] },

      { kind: "visual", part: P0, title: "Standing waves on a line",
        blocks: [
          T("The size of the voltage along a 50 Ω line that ends in the load $R_L$. A matched load gives a flat line; a mismatch gives a standing wave with its peaks $\\lambda/2$ apart."),
          W("standingWave", { R: 75 }),
        ] },

      { kind: "example", part: P0, title: "Example: a 75 Ω antenna on a 50 Ω cable",
        top: [T("A 50 Ω cable feeds an antenna with the impedance 75 Ω. Find the reflection coefficient, the VSWR, the return loss, and the fraction of the power that is reflected.")],
        blocks: [EX([
          ["Given", "$Z_0 = 50$ Ω, $Z_L = 75$ Ω"],
          ["Find", "$\\Gamma$, VSWR, RL and $|\\Gamma|^2$"],
          ["Model", "$\\Gamma = (Z_L - Z_0)/(Z_L + Z_0)$, $\\text{VSWR} = (1 + |\\Gamma|)/(1 - |\\Gamma|)$ and $\\text{RL} = -20\\log_{10}|\\Gamma|$"],
          ["Solve", M(["\\Gamma = \\frac{75 - 50}{75 + 50} = 0.2, \\qquad \\text{VSWR} = \\frac{1 + 0.2}{1 - 0.2} = 1.5",
            "\\text{RL} = -20\\log_{10}0.2 = 14.0\\dB, \\qquad |\\Gamma|^2 = 0.04"])],
          ["Check", "4 % of the power is reflected and 96 % reaches the antenna, a loss of only 0.18 dB. The VSWR is at the usual limit of 1.5."],
        ])] },

      { kind: "concept", part: P0, title: "Waveguides",
        blocks: [
          T("A <b>waveguide</b> is a hollow metal pipe, usually rectangular. The wave travels inside it by reflection from the walls. A guide with the wide side $a$ carries waves only above the <b>cutoff frequency</b> $f_c$:"),
          M("f_c = \\frac{c}{2a}"),
          L([
            "Below $f_c$ the wave dies out within a short distance. A guide is used from about $1.25f_c$ to $1.9f_c$, where only one mode travels.",
            "At microwave frequencies a waveguide has less loss than a coaxial cable, and it carries a much higher power.",
            "It is rigid and costly. For 1 GHz its wide side would be about 19 cm, so it is used mostly above a few GHz: radar, high-power transmitters and dish feeds.",
          ]),
        ] },

      { kind: "example", part: P0, title: "Example: cutoff of a waveguide",
        top: [T("A WR-90 waveguide has the wide side $a = 22.86$ mm. Find its cutoff frequency, and find whether it carries a 10 GHz radar signal and a 5.8 GHz signal.")],
        blocks: [EX([
          ["Given", "$a = 22.86$ mm = 0.02286 m, $c = 3\\times10^8$ m/s"],
          ["Find", "$f_c$, and whether 10 GHz and 5.8 GHz pass"],
          ["Model", "$f_c = c/(2a)$. A wave travels in the guide only if $f > f_c$."],
          ["Solve", M(["f_c = \\frac{3\\times10^8}{2 \\times 0.02286} = 6.56\\times10^9\\Hz = 6.56\\GHz",
            "10\\GHz > 6.56\\GHz: \\text{it passes}, \\qquad 5.8\\GHz < 6.56\\GHz: \\text{it does not pass}"])],
          ["Check", "The guide is used from $1.25f_c = 8.2$ GHz to $1.9f_c = 12.5$ GHz. This is the X band, so WR-90 suits a 10 GHz radar."],
        ])] },

      { kind: "practice", part: P0, title: "Practice: transmission lines",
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
      { kind: "concept", part: P1, title: "Microwave links",
        blocks: [L([
          "<b>Microwaves</b> are radio waves from about 1 GHz to 30 GHz. Waves above 30 GHz are called <b>millimetre waves</b>.",
          "A <b>microwave link</b> joins two fixed stations with dish antennas on towers. It needs a clear line of sight (Chapter 11).",
          "The short wavelength allows small antennas with a high gain and a narrow beam, and the wide bands carry high data rates.",
          "Links carry mobile phone traffic between base stations (backhaul), TV signals, and connections between buildings.",
          "A long route is a chain of <b>hops</b>, each a few kilometres to about 50 km long, with a repeater station at each joint.",
        ])] },

      { kind: "concept", part: P1, title: "Microwave bands",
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

      { kind: "concept", part: P1, title: "The parabolic dish antenna",
        blocks: [
          T("A <b>parabolic dish</b> reflects the wave from a feed at its focus into a narrow beam. For a dish with the diameter $D$:"),
          M("G = \\eta\\left(\\frac{\\pi D}{\\lambda}\\right)^2, \\qquad \\theta_{3\\text{dB}} \\approx 70\\,\\frac{\\lambda}{D} \\ \\ (\\text{degrees})"),
          L([
            "$\\eta$ is the <b>aperture efficiency</b>, usually 0.5 to 0.7. $\\theta_{3\\text{dB}}$ is the half-power beamwidth.",
            "Twice the diameter or twice the frequency gives four times the gain (6 dB more) and half the beamwidth.",
            "A pointing error $e$ costs about $12(e/\\theta_{3\\text{dB}})^2$ dB, so a narrow beam must be aligned with care.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Dish gain and beamwidth",
        blocks: [
          T("The main lobe of a dish with $\\eta = 0.6$. A larger $D$ or a higher $f$ gives a higher and narrower beam. The green dot is the other station, $e$ degrees off the axis."),
          W("dish", { D: 0.6, f: 18, e: 0.5 }),
        ] },

      { kind: "example", part: P1, title: "Example: gain of a dish",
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

      { kind: "concept", part: P1, title: "Line-of-sight hops",
        blocks: [
          T("A hop needs a clear first Fresnel zone above the curved earth. At a point $d_1$ km and $d_2$ km from the two ends, with $k = 4/3$:"),
          M("h_b = \\frac{d_1d_2}{17} \\ \\ (\\text{m}), \\qquad h \\ge h_b + h_o + 0.6\\,r_1"),
          L([
            "$h_b$ is the <b>earth bulge</b>: the height of the curved earth above the straight line between the two ends.",
            "$h_o$ is the height of the obstacles, such as trees and buildings, and $0.6r_1$ is the Fresnel clearance (Chapter 11).",
            "The line of sight must stay at least $h$ above the ground at every point of the path.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Profile of a hop",
        blocks: [
          T("A 30 km hop over trees 10 m high, with the earth bulge. The shaded region is the first Fresnel zone, and the dashed lines mark 60 % of it."),
          W("hop", { h: 33.5, f: 8 }),
        ] },

      { kind: "example", part: P1, title: "Example: tower heights for a hop",
        top: [T("An 8 GHz hop is 30 km long over flat ground with trees 10 m high. Both towers have the same height. Find the height needed at the middle of the path.")],
        blocks: [EX([
          ["Given", "$f = 8$ GHz, $d_1 = d_2 = 15$ km, $d = 30$ km, $h_o = 10$ m"],
          ["Find", "the height $h$ of the line of sight"],
          ["Model", "$h = h_b + h_o + 0.6r_1$, with $h_b = d_1d_2/17$ and $r_1 = 17.32\\surd(d_1d_2/(fd))$"],
          ["Solve", M(["h_b = \\frac{15 \\times 15}{17} = 13.2\\m, \\qquad r_1 = 17.32\\sqrt{\\frac{15 \\times 15}{8 \\times 30}} = 16.8\\m, \\qquad 0.6r_1 = 10.1\\m",
            "h = 13.2 + 10 + 10.1 = 33.3\\m"])],
          ["Check", "With equal heights the line of sight is level, so both towers must be 33.3 m high. Their radio horizon, $4.12 \\times 2\\surd33.3 = 47.5$ km, is longer than the hop."],
        ])] },

      { kind: "concept", part: P1, title: "Rain and gas absorption",
        blocks: [L([
          "Raindrops absorb and scatter microwaves. The loss is small below about 10 GHz, but it rises quickly above it.",
          "In very heavy rain, a link at 20 GHz or more can lose about 10 dB per kilometre. Tropical countries such as Thailand have such rain.",
          "Water vapour absorbs near 22 GHz, and oxygen absorbs strongly near 60 GHz, about 15 dB/km.",
          "So the high bands are used for short hops, and long hops use the lower bands, such as 6 GHz or 8 GHz.",
          "A link keeps a large fade margin, or it changes to a slower modulation in rain (adaptive modulation, Chapter 10).",
        ])] },

      { kind: "example", part: P1, title: "Example: a 23 GHz hop in rain",
        top: [T("A 23 GHz hop is 5 km long: $P_t = 18$ dBm, 1 dB of cable loss at each end, two 38 dBi dishes and $S_{\\min} = -70$ dBm. Heavy rain adds 5 dB/km. Find the margin in clear air and in the rain.")],
        blocks: [EX([
          ["Given", "$f = 23\\,000$ MHz, $d = 5$ km, $P_t = 18$ dBm, $L_t = L_r = 1$ dB, $G_t = G_r = 38$ dBi, $S_{\\min} = -70$ dBm; rain loss 5 dB/km"],
          ["Find", "the margin $M$ in clear air and in the rain"],
          ["Model", "The link budget of Chapter 11. The rain adds $5 \\times 5 = 25$ dB."],
          ["Solve", M(["L_{fs} = 32.44 + 87.23 + 13.98 = 133.65\\dB",
            "P_r = 18 - 1 + 38 - 133.65 + 38 - 1 = -41.7\\dBm",
            "M = -41.7 + 70 = 28.3\\dB, \\qquad \\text{in the rain: } 28.3 - 25 = 3.3\\dB"])],
          ["Check", "The link still works in this rain, with 3.3 dB to spare. A hop of 10 km would fail: 6 dB more path loss and 25 dB more rain loss."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: microwave links",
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

      /* ---------------- 3. Satellite communication ---------------- */
      { kind: "concept", part: P2, title: "Satellite communication",
        blocks: [L([
          "A <b>communication satellite</b> is a radio relay in orbit. An earth station sends the <b>uplink</b> to the satellite, and the satellite sends the <b>downlink</b> back to the earth.",
          "A <b>transponder</b> on the satellite receives the uplink, shifts it to the downlink frequency, amplifies it and sends it again.",
          "One satellite can see a large part of the earth, including oceans, mountains and remote islands.",
          "Satellites carry TV broadcasting, internet for remote places, ships and aircraft, backhaul, and navigation signals (GNSS).",
        ])] },

      { kind: "concept", part: P2, title: "Satellite orbits",
        blocks: [
          TB(["Orbit", "Height", "Period", "Examples"], [
            ["LEO (low earth orbit)", "500 to 2000 km", "95 to 130 min", "Starlink, OneWeb"],
            ["MEO (medium earth orbit)", "2000 to 35 786 km", "a few hours", "GPS, Galileo"],
            ["GEO (geostationary orbit)", "35 786 km", "23 h 56 min", "Thaicom"],
          ], { widths: [360, 270, 210, null], full: true }),
          L([
            "A GEO satellite is above the equator and turns with the earth, so it stays at one point in the sky. A fixed dish can point at it.",
            "A LEO satellite crosses the sky in a few minutes. So a LEO system needs a constellation of many satellites, and handover between them.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "Orbital period and delay",
        blocks: [
          T("A satellite at the distance $r = R + h$ from the centre of the earth goes around it once in the period $T$. A radio wave needs the time $\\tau$ to cover the distance $d$:"),
          M("T = 2\\pi\\sqrt{\\frac{r^3}{\\mu}}, \\quad \\mu = 3.986\\times10^{14}\\ \\text{m}^3/\\text{s}^2, \\qquad \\tau = \\frac{d}{c}"),
          L([
            "$R$ is the radius of the earth and $h$ the height of the satellite. A higher orbit has a longer period.",
            "At $r = 42\\,164$ km the period is one day: this is the geostationary orbit.",
            "A GEO satellite is 35 786 km to 41 679 km from an earth station, so one hop up and down takes 240 ms to 280 ms.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Satellite orbits",
        blocks: [
          T("A satellite and the earth drawn to scale, moving with their true periods, sped up. The thick arc is the part of the earth that the satellite can see."),
          W("orbits", { orbit: "leo" }),
        ] },

      { kind: "example", part: P2, title: "Example: delay through a GEO satellite",
        top: [T("Two earth stations talk through a GEO satellite. Each station is 37 000 km from the satellite. Find the delay of one hop and the time from a question to its answer.")],
        blocks: [EX([
          ["Given", "37 000 km up and 37 000 km down; $c = 3\\times10^5$ km/s"],
          ["Find", "the delay of one hop, and the time from a question to its answer"],
          ["Model", "$\\tau = d/c$. A hop goes up and down, and the answer needs a second hop back."],
          ["Solve", M(["\\tau_{\\text{hop}} = \\frac{2 \\times 37\\,000}{3\\times10^5} = 0.247\\ \\text{s} = 247\\ms",
            "\\text{question and answer: } 2 \\times 247 = 493\\ms"])],
          ["Check", "A pause of half a second is easy to hear in a phone call. A LEO satellite 550 km above both stations gives a hop of only 3.7 ms."],
        ])] },

      { kind: "example", part: P2, title: "Example: period of a LEO satellite",
        top: [T("Find the period and the speed of a satellite 550 km above the earth, with $R = 6370$ km.")],
        blocks: [EX([
          ["Given", "$h = 550$ km, $R = 6370$ km, $\\mu = 3.986\\times10^{14}$ m³/s²"],
          ["Find", "the period $T$ and the speed $v$"],
          ["Model", "$T = 2\\pi\\surd(r^3/\\mu)$ with $r = R + h$ in metres; $v = 2\\pi r/T$"],
          ["Solve", M(["r = 6920\\km, \\qquad T = 2\\pi\\sqrt{\\frac{(6.92\\times10^6)^3}{3.986\\times10^{14}}} = 5729\\ \\text{s} = 95.5\\ \\text{min}",
            "v = \\frac{2\\pi \\times 6.92\\times10^6}{5729} = 7590\\ \\text{m/s} = 7.59\\ \\text{km/s}"])],
          ["Check", "The satellite goes around the earth about 15 times a day. The same formula gives $T = 23.93$ h for $r = 42\\,164$ km, one day."],
        ])] },

      { kind: "concept", part: P2, title: "Frequency bands and the transponder",
        blocks: [
          TB(["Band", "Uplink", "Downlink", "Use"], [
            ["C", "6 GHz", "4 GHz", "TV distribution, links in rainy regions"],
            ["Ku", "14 GHz", "11 to 12 GHz", "satellite TV to homes, VSAT"],
            ["Ka", "30 GHz", "20 GHz", "satellite internet"],
          ], { widths: [130, 200, 260, null], full: true }),
          L([
            "The uplink and the downlink use different frequencies, so the strong transmitted signal does not block the weak received one.",
            "The transponder mixes the uplink with a local oscillator (Chapter 5). In C band, $f_{\\text{LO}} = 2225$ MHz shifts 5925 MHz to 3700 MHz.",
            "The downlink uses the lower frequency, because the power on the satellite is limited and the rain loss is smaller there.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "The satellite link budget",
        blocks: [
          T("The path loss of a satellite link is about 200 dB. The quality of the downlink is given by the <b>carrier-to-noise density ratio</b>:"),
          M("\\frac{C}{N_0} = \\text{EIRP} - L_p - L_a + \\frac{G}{T} - 10\\log_{10}k \\quad (\\text{dB-Hz}), \\qquad \\frac{C}{N} = \\frac{C}{N_0} - 10\\log_{10}B"),
          L([
            "EIRP is in dBW. $L_p$ is the free-space path loss, $L_a$ the loss in the air and in rain, and $10\\log_{10}k = -228.6$ dBW/(K·Hz).",
            "$G/T$ is the <b>figure of merit</b> of the receiving station: its antenna gain in dB minus $10\\log_{10}T_{\\text{sys}}$ (Chapter 9).",
          ]),
        ] },

      { kind: "example", part: P2, title: "Example: a satellite TV downlink",
        top: [T("A satellite sends 52 dBW EIRP at 12 GHz to a home 37 500 km away. The dish is 0.6 m across with $\\eta = 0.6$, $T_{\\text{sys}} = 150$ K, and the air loss is 1 dB. Find $C/N$ in 27 MHz.")],
        blocks: [EX([
          ["Given", "EIRP = 52 dBW, $f = 12\\,000$ MHz, $d = 37\\,500$ km, $D = 0.6$ m, $\\eta = 0.6$, $T_{\\text{sys}} = 150$ K, $L_a = 1$ dB, $B = 27$ MHz"],
          ["Find", "$G/T$, $C/N_0$ and $C/N$"],
          ["Model", "$L_p$ in dB (Chapter 11), $G = \\eta(\\pi D/\\lambda)^2$, and the formula for $C/N_0$"],
          ["Solve", M(["L_p = 32.44 + 81.58 + 91.48 = 205.5\\dB",
            "G = 3411 = 35.3\\ \\text{dBi}, \\qquad G/T = 35.3 - 21.8 = 13.5\\ \\text{dB/K}",
            "C/N_0 = 52 - 205.5 - 1 + 13.5 + 228.6 = 87.6\\ \\text{dB-Hz}",
            "C/N = 87.6 - 74.3 = 13.3\\dB"])],
          ["Check", "DVB-S2 with 8-PSK needs about 6 dB to 11 dB, depending on the code rate. The rest is the margin for rain."],
        ])] },

      { kind: "concept", part: P2, title: "Earth stations and multiple access",
        blocks: [L([
          "A receiving dish has an <b>LNB</b> at its focus: a low-noise amplifier and a downconverter to a lower frequency (Chapter 9).",
          "A transmitting station has a <b>BUC</b> (block upconverter) and a power amplifier at the dish.",
          "A <b>VSAT</b> (very small aperture terminal) is a station with a dish of 0.75 m to 2.4 m, used for internet, banks and shops in remote places.",
          "Many stations share one transponder by FDMA, TDMA or CDMA, or by OFDMA in new systems (Chapter 8).",
        ])] },

      { kind: "concept", part: P2, title: "LEO constellations and GNSS",
        blocks: [L([
          "A LEO constellation uses hundreds or thousands of satellites, so that one is always in view. Starlink orbits at about 550 km.",
          "The low height gives a smaller path loss and a delay through the network of about 20 ms to 40 ms, close to that of a cable.",
          "The user terminal has a flat phased-array antenna. It steers its beam electronically to follow each satellite.",
          "<b>GNSS</b> satellites (GPS, Galileo, BeiDou) orbit at about 20 000 km and send timing signals near 1575 MHz.",
          "A receiver measures the arrival times from at least four satellites. It solves for its three coordinates and its clock error.",
        ])] },

      { kind: "practice", part: P2, title: "Practice: satellite communication",
        blocks: [L([
          "Find the delay of one hop (up and down) through a LEO satellite 1200 km directly above both stations.",
          "GPS satellites have $r = 26\\,560$ km. Find their period.",
          "A Ku-band transponder receives 14.25 GHz and has $f_{\\text{LO}} = 2.3$ GHz. Find the downlink frequency.",
        ], { ordered: true })],
        answer: [L([
          "$2 \\times 1200/(3\\times10^5) = 8$ ms",
          "$T = 43\\,078$ s = 11.97 h, half a day",
          "$14.25 - 2.3 = 11.95$ GHz",
        ], { ordered: true })] },

      /* ---------------- 4. Optical fibre ---------------- */
      { kind: "concept", part: P3, title: "Optical fibre communication",
        blocks: [L([
          "An <b>optical fibre</b> is a thin strand of glass that guides light. A transmitter turns the bits into light, and a receiver turns the light back into a current.",
          "The light is near infrared, at 850 nm, 1310 nm or 1550 nm. At 1550 nm its frequency is $c/\\lambda = 193.5$ THz.",
          "Even a small fraction of this carrier frequency is a huge bandwidth. One fibre can carry many terabits per second.",
          "The loss is as low as 0.2 dB/km, and the fibre is not affected by electromagnetic interference or lightning.",
        ])] },

      { kind: "concept", part: P3, title: "Structure of a fibre",
        blocks: [L([
          "The <b>core</b> carries the light. The <b>cladding</b> around it has a slightly lower refractive index. A plastic <b>coating</b> protects both.",
          "The <b>refractive index</b> $n = c/v$ compares the speed of light in vacuum with its speed $v$ in the material. Glass has $n \\approx 1.47$, so $v \\approx 2.04\\times10^8$ m/s.",
          "<b>Single-mode fibre</b> (SMF) has a core 8 µm to 10 µm across. <b>Multimode fibre</b> (MMF) has a core of 50 µm or 62.5 µm.",
          "Both have a cladding 125 µm across.",
        ])] },

      { kind: "concept", part: P3, title: "Total internal reflection",
        blocks: [
          T("At a boundary between two materials, a ray changes its direction by <b>Snell's law</b>. The angles are measured from the normal to the boundary:"),
          M("n_1\\sin\\theta_1 = n_2\\sin\\theta_2, \\qquad \\theta_c = \\sin^{-1}\\frac{n_2}{n_1}"),
          L([
            "Going from the core ($n_1$) into the cladding ($n_2 < n_1$), the ray bends away from the normal.",
            "A ray that meets the boundary at more than the <b>critical angle</b> $\\theta_c$ cannot leave the core. It is reflected with no loss: <b>total internal reflection</b>.",
            "So the core guides every ray that stays close enough to the axis of the fibre.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Numerical aperture",
        blocks: [
          T("A ray that enters the end of the fibre from air is guided only if its angle to the axis is at most $\\theta_{\\max}$. The <b>numerical aperture</b> (NA) gives this angle:"),
          M("\\text{NA} = \\sin\\theta_{\\max} = \\sqrt{n_1^2 - n_2^2} \\approx n_1\\sqrt{2\\Delta}, \\qquad \\Delta = \\frac{n_1 - n_2}{n_1}"),
          L([
            "The guided rays form the <b>acceptance cone</b>, with the half-angle $\\theta_{\\max}$.",
            "A large NA collects the light of an LED easily. Single-mode fibres have a small NA, which gives fewer modes.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "Light in a fibre",
        blocks: [
          T("A ray enters the core from air at the angle $\\theta$. Inside the acceptance cone (green) it stays in the core; outside it, light leaks out at each reflection."),
          W("fibreRay", { th: 10 }),
        ] },

      { kind: "example", part: P3, title: "Example: critical angle and NA",
        top: [T("A step-index fibre has $n_1 = 1.470$ and $n_2 = 1.455$. Find the critical angle, the NA and the acceptance angle in air.")],
        blocks: [EX([
          ["Given", "$n_1 = 1.470$, $n_2 = 1.455$"],
          ["Find", "$\\theta_c$, NA and $\\theta_{\\max}$"],
          ["Model", "$\\theta_c = \\sin^{-1}(n_2/n_1)$, $\\text{NA} = \\surd(n_1^2 - n_2^2)$ and $\\theta_{\\max} = \\sin^{-1}\\text{NA}$"],
          ["Solve", M(["\\theta_c = \\sin^{-1}\\frac{1.455}{1.470} = 81.8^\\circ, \\qquad \\text{NA} = \\sqrt{1.470^2 - 1.455^2} = \\sqrt{0.0439} = 0.209",
            "\\theta_{\\max} = \\sin^{-1}0.209 = 12.1^\\circ"])],
          ["Check", "$\\Delta = 0.0102$ and $n_1\\surd(2\\Delta) = 0.210$, almost the same NA. A cone of ±12° is narrow, so an LED loses much of its light at the entry."],
        ])] },

      { kind: "concept", part: P3, title: "Modes and dispersion",
        blocks: [L([
          "In a multimode fibre, light travels along many paths, called <b>modes</b>. A steep ray travels farther than a ray along the axis.",
          "So a short pulse arrives spread out in time. This <b>modal dispersion</b> is $\\Delta t \\approx Ln_1\\Delta/c$ in a step-index fibre.",
          "A <b>graded-index</b> fibre has a core index that falls from the centre outward. The long paths are faster, and the spread is $\\Delta/8$ times smaller.",
          "A single-mode fibre has no modal dispersion. Its pulses spread because the colours of the source travel at different speeds: <b>chromatic dispersion</b> $\\Delta t = DL\\Delta\\lambda$.",
          "Spread pulses overlap (ISI, Chapter 10). The bit rate must stay below about $1/(2\\Delta t)$.",
        ])] },

      { kind: "visual", part: P3, title: "Pulse spreading",
        blocks: [
          T("The pulses of the bits 1011 after a length $L$ of fibre. The pulses spread, and they overlap when the spread approaches the bit time."),
          W("dispersion", { mode: "step", L: 1, R: 5 }),
        ] },

      { kind: "example", part: P3, title: "Example: modal dispersion",
        top: [T("A step-index multimode fibre has $n_1 = 1.48$ and $n_2 = 1.46$. Find the pulse spread over 1 km and the highest bit rate. Compare it with a graded-index fibre.")],
        blocks: [EX([
          ["Given", "$n_1 = 1.48$, $n_2 = 1.46$, $L = 1$ km"],
          ["Find", "the spread $\\Delta t$ and the highest bit rate"],
          ["Model", "$\\Delta = (n_1 - n_2)/n_1$; step index $\\Delta t = Ln_1\\Delta/c$, graded index $\\Delta t = Ln_1\\Delta^2/(8c)$; $R_b < 1/(2\\Delta t)$"],
          ["Solve", M(["\\Delta = \\frac{0.02}{1.48} = 0.0135, \\qquad \\Delta t = \\frac{1000 \\times 1.48 \\times 0.0135}{3\\times10^8} = 66.7\\ \\text{ns}",
            "R_b < \\frac{1}{2 \\times 66.7\\ \\text{ns}} = 7.5\\ \\text{Mbit/s}",
            "\\text{graded index: } \\Delta t = \\frac{1000 \\times 1.48 \\times 0.0135^2}{8 \\times 3\\times10^8} = 0.113\\ \\text{ns}, \\qquad R_b < 4.4\\ \\text{Gbit/s}"])],
          ["Check", "The graded index reduces the spread about 600 times. Over 2 km the spread doubles, so the highest bit rate halves."],
        ])] },

      { kind: "example", part: P3, title: "Example: chromatic dispersion",
        top: [T("A 1550 nm laser with a spectral width of 0.1 nm sends over 80 km of single-mode fibre with $D = 17$ ps/(nm·km). Find the pulse spread and the highest bit rate.")],
        blocks: [EX([
          ["Given", "$D = 17$ ps/(nm·km), $\\Delta\\lambda = 0.1$ nm, $L = 80$ km"],
          ["Find", "the spread $\\Delta t$ and the highest bit rate"],
          ["Model", "$\\Delta t = DL\\Delta\\lambda$ and $R_b < 1/(2\\Delta t)$"],
          ["Solve", M("\\Delta t = 17 \\times 80 \\times 0.1 = 136\\ \\text{ps}, \\qquad R_b < \\frac{1}{2 \\times 136\\times10^{-12}} = 3.7\\ \\text{Gbit/s}")],
          ["Check", "An LED with a width of 50 nm would spread the pulse 500 times more. Links at 10 Gbit/s and above use narrow lasers and dispersion compensation."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: optical fibre",
        blocks: [L([
          "A fibre has $n_1 = 1.465$ and $n_2 = 1.460$. Find the critical angle, the NA and $\\theta_{\\max}$.",
          "Light travels in a fibre with $n_1 = 1.47$. Find the delay of 100 km of fibre.",
          "A step-index fibre has $n_1 = 1.50$ and $n_2 = 1.48$. Find the modal spread over 2 km and the highest bit rate.",
        ], { ordered: true })],
        answer: [L([
          "$\\theta_c = 85.3^\\circ$, $\\text{NA} = 0.121$, $\\theta_{\\max} = 6.9^\\circ$",
          "$v = 3\\times10^8/1.47 = 2.04\\times10^8$ m/s; $\\tau = 10^5/(2.04\\times10^8) = 0.49$ ms",
          "$\\Delta = 0.0133$, $\\Delta t = 133$ ns, $R_b < 3.75$ Mbit/s",
        ], { ordered: true })] },

      /* ---------------- 5. Fibre-optic systems ---------------- */
      { kind: "concept", part: P4, title: "Loss in a fibre",
        blocks: [
          T("The power falls along the fibre by the <b>attenuation</b> $\\alpha$, in dB/km:"),
          M("P(L) = P(0) - \\alpha L \\ \\ (\\text{dBm}), \\qquad P(L) = P(0) \\times 10^{-\\alpha L/10} \\ \\ (\\text{W})"),
          L([
            "<b>Rayleigh scattering</b> by tiny changes in the glass falls with $1/\\lambda^4$, so longer wavelengths have less loss.",
            "Water (OH) in the glass adds a loss peak near 1383 nm, and absorption by the glass itself rises above 1600 nm.",
            "Bends tighter than a few centimetres let light escape. Connectors and splices add fixed losses.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Loss against wavelength",
        blocks: [
          T("A typical loss curve of silica fibre. The shaded bands near 850 nm, 1310 nm and 1550 nm are the ones used for communication."),
          W("lossSpectrum", { lam: 1550 }),
        ] },

      { kind: "concept", part: P4, title: "The three wavelength bands",
        blocks: [
          TB(["Band", "Loss", "Used for"], [
            ["850 nm", "about 2 dB/km", "short multimode links in buildings and data centres (VCSEL lasers)"],
            ["1310 nm", "about 0.35 dB/km", "single-mode links with almost no chromatic dispersion"],
            ["1550 nm", "about 0.2 dB/km", "long single-mode links, WDM with optical amplifiers"],
          ], { widths: [190, 300, null], full: true }),
          L(["The 1550 nm band has the lowest loss. Its dispersion, about 17 ps/(nm·km), is handled with narrow lasers or with compensation."]),
        ] },

      { kind: "concept", part: P4, title: "Optical sources and detectors",
        blocks: [L([
          "An <b>LED</b> is cheap, but it gives little power and a wide spectrum, 30 nm to 60 nm. It suits short multimode links at low rates.",
          "A <b>laser diode</b> gives more power and a narrow spectrum, and it can be switched at many Gbit/s. A <b>VCSEL</b> is a cheap laser used at 850 nm.",
          "The simplest modulation switches the light on and off (OOK, Chapter 10). Long fast links use QPSK or QAM on the phase and amplitude of the light.",
          "A <b>PIN photodiode</b> gives the current $I = \\mathcal{R}P$, where the <b>responsivity</b> $\\mathcal{R}$ is about 0.9 A/W at 1550 nm.",
          "An <b>APD</b> (avalanche photodiode) multiplies the current 10 to 100 times. It gives a better sensitivity, but needs a high bias voltage.",
        ])] },

      { kind: "concept", part: P4, title: "Optical power budget",
        blocks: [
          T("The received power is the transmitted power minus all losses. The <b>system margin</b> is the amount by which it is above the receiver sensitivity:"),
          M("P_r = P_t - \\alpha L - n_cL_c - n_sL_s \\ \\ (\\text{dBm}), \\qquad M = P_r - S_{\\min} \\ge M_{\\text{req}}"),
          L([
            "$n_c$ connectors lose $L_c$ each, about 0.5 dB, and $n_s$ splices lose $L_s$ each, about 0.1 dB.",
            "The required margin $M_{\\text{req}}$, often 3 dB to 6 dB, covers ageing, repairs and temperature. It is not a loss in the fibre.",
            "The longest fibre is $L_{\\max} = (P_t - S_{\\min} - M_{\\text{req}} - n_cL_c - n_sL_s)/\\alpha$.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "An optical power budget",
        blocks: [
          T("The losses of a link with 2 connectors and 9 splices, against the receiver sensitivity. The green part of the last bar is the system margin."),
          W("opticalBudget", { L: 50 }),
        ] },

      { kind: "example", part: P4, title: "Example: optical power budget",
        top: [T("A 1550 nm link is 50 km long: $P_t = 0$ dBm, $\\alpha = 0.22$ dB/km, 2 connectors of 0.5 dB, 9 splices of 0.1 dB and $S_{\\min} = -28$ dBm. A margin of 3 dB is required. Does the link work?")],
        blocks: [EX([
          ["Given", "$P_t = 0$ dBm, $\\alpha = 0.22$ dB/km, $L = 50$ km, $n_c = 2$, $L_c = 0.5$ dB, $n_s = 9$, $L_s = 0.1$ dB, $S_{\\min} = -28$ dBm, $M_{\\text{req}} = 3$ dB"],
          ["Find", "$P_r$ and the margin $M$"],
          ["Model", "$P_r = P_t - \\alpha L - n_cL_c - n_sL_s$ and $M = P_r - S_{\\min}$"],
          ["Solve", M(["\\alpha L = 0.22 \\times 50 = 11.0\\dB, \\qquad n_cL_c = 1.0\\dB, \\qquad n_sL_s = 0.9\\dB",
            "P_r = 0 - 11.0 - 1.0 - 0.9 = -12.9\\dBm, \\qquad M = -12.9 + 28 = 15.1\\dB \\ge 3\\dB"])],
          ["Check", "The link works, with 12.1 dB more than required. The margin is compared with the sensitivity; it is not subtracted from $P_r$."],
        ])] },

      { kind: "example", part: P4, title: "Example: longest fibre",
        top: [T("A 1310 nm link has $P_t = -3$ dBm, $S_{\\min} = -30$ dBm and a required margin of 5 dB. It has 2 connectors of 0.75 dB, 8 splices of 0.1 dB, and $\\alpha = 0.35$ dB/km. Find the longest fibre.")],
        blocks: [EX([
          ["Given", "$P_t = -3$ dBm, $S_{\\min} = -30$ dBm, $M_{\\text{req}} = 5$ dB, $n_cL_c = 1.5$ dB, $n_sL_s = 0.8$ dB, $\\alpha = 0.35$ dB/km"],
          ["Find", "$L_{\\max}$"],
          ["Model", "$L_{\\max} = (P_t - S_{\\min} - M_{\\text{req}} - n_cL_c - n_sL_s)/\\alpha$"],
          ["Solve", M("L_{\\max} = \\frac{-3 + 30 - 5 - 1.5 - 0.8}{0.35} = \\frac{19.7}{0.35} = 56.3\\km")],
          ["Check", "At 1550 nm, with 0.2 dB/km, the same budget allows 98.5 km. The loss per kilometre sets the length of long links."],
        ])] },

      { kind: "concept", part: P4, title: "WDM and optical amplifiers",
        blocks: [L([
          "<b>WDM</b> sends many wavelengths through one fibre, each with its own data (Chapter 8). The band from 1530 nm to 1565 nm holds about 88 channels 50 GHz apart.",
          "An <b>EDFA</b> (erbium-doped fibre amplifier) amplifies all these channels at once, by 20 dB to 30 dB, without turning the light into an electrical signal.",
          "Long links put an EDFA every 80 km to 100 km. Undersea cables cross the oceans in this way.",
          "One fibre can then carry tens of terabits per second.",
        ])] },

      { kind: "practice", part: P4, title: "Practice: fibre-optic systems",
        blocks: [L([
          "A photodiode with $\\mathcal{R} = 0.9$ A/W receives −20 dBm. Find the current.",
          "A link has $P_t = 3$ dBm, 20 km of fibre with 0.4 dB/km, 4 connectors of 0.5 dB, 10 splices of 0.1 dB and $S_{\\min} = -25$ dBm. Find $P_r$ and the margin.",
          "Find the power ratio between the two ends of 50 km of fibre with 0.2 dB/km.",
        ], { ordered: true })],
        answer: [L([
          "−20 dBm = 10 µW; $I = 0.9 \\times 10 = 9$ µA",
          "$P_r = 3 - 8 - 2 - 1 = -8$ dBm; $M = 17$ dB",
          "10 dB, so one tenth of the power arrives",
        ], { ordered: true })] },

      /* ---------------- 6. Choosing a transmission medium ---------------- */
      { kind: "concept", part: P5, title: "Strengths and limitations (1)",
        blocks: [TB(["", "Twisted pair", "Coaxial cable"], [
          ["Strengths", "cheap and easy to install; already in most buildings; up to 10 Gbit/s over 100 m", "shielded against interference; less loss than a pair; carries up to a few GHz"],
          ["Limitations", "the loss rises quickly with frequency; links of about 100 m; picks up interference", "the loss rises with frequency and length; long runs need amplifiers"],
          ["Example uses", "telephone lines, Ethernet networks, DSL internet", "antenna feeds, cable TV, CCTV cameras"],
        ], { widths: [220, 450, null], full: true })] },

      { kind: "concept", part: P5, title: "Strengths and limitations (2)",
        blocks: [TB(["", "Radio wave", "Microwave link"], [
          ["Strengths", "covers a wide area; reaches moving users; no cable to build", "high data rate; quick to build; no cable or land rights needed"],
          ["Limitations", "shared spectrum and interference; fading and noise; little bandwidth", "needs a line of sight; rain loss above 10 GHz; hops of tens of km"],
          ["Example uses", "FM and TV broadcasting, mobile phones, Wi-Fi", "mobile backhaul, links between buildings"],
        ], { widths: [220, 450, null], full: true })] },

      { kind: "concept", part: P5, title: "Strengths and limitations (3)",
        blocks: [TB(["", "Satellite", "Optical fibre"], [
          ["Strengths", "covers oceans and remote areas; one uplink reaches millions of homes; quick to set up", "very large bandwidth; low loss; no electromagnetic interference"],
          ["Limitations", "long delay through GEO; high path loss and rain fade; costly to launch", "the cable must be laid; it can be cut; costly for short, slow links"],
          ["Example uses", "satellite TV, ships and aircraft, remote villages", "internet backbone, undersea cables, fibre to the home"],
        ], { widths: [220, 450, null], full: true })] },

      { kind: "concept", part: P5, title: "Choosing a transmission medium",
        blocks: [L([
          "<b>Distance and terrain</b>: is there a line of sight, a route for a cable, or an ocean in between?",
          "<b>Data rate</b>: fibre carries the most. Copper cables carry a high rate only over a short distance. Satellite and radio share their bandwidth among the users.",
          "<b>Mobility</b>: users who move need radio or satellite.",
          "<b>Delay</b>: a GEO satellite adds about 0.25 s per hop, which disturbs calls and games.",
          "<b>Cost and time</b>: a radio or satellite link can be set up in days. A cable takes months, but it lasts for decades.",
        ])] },

      { kind: "example", part: P5, title: "Example: a link between two factories",
        top: [T("Two factories 8 km apart need a 1 Gbit/s connection within a week. There is a clear line of sight between their roofs, but no route for a cable.")],
        blocks: [EX([
          ["Given", "8 km, 1 Gbit/s, a clear line of sight, one week, no cable route"],
          ["Find", "the best medium, with two reasons"],
          ["Model", "Compare the distance, the data rate, the line of sight and the time to build."],
          ["Solve", "<b>Microwave link</b>: it carries 1 Gbit/s over 8 km on the line of sight, and two dishes can be installed in a few days without digging."],
          ["Check", "Fibre needs a cable route; a satellite gives a lower rate per user and a longer delay; broadcast radio cannot carry 1 Gbit/s."],
        ])] },

      { kind: "example", part: P5, title: "Example: a school on a remote island",
        top: [T("A school on a remote island, far from any cable, needs internet access for teaching and video calls.")],
        blocks: [EX([
          ["Given", "a remote island, no cable, internet with video calls"],
          ["Find", "the best medium, with two reasons"],
          ["Model", "Compare the distance, the terrain, the delay and the time to build."],
          ["Solve", "<b>Satellite</b>, preferably LEO: it covers the island with no cable or towers, and a small terminal can be installed quickly. A LEO system has a low delay for video calls."],
          ["Check", "A microwave route would need towers across the sea; fibre would need an undersea cable."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: choosing a medium (1)",
        blocks: [
          T("Choose a copper cable, a radio wave, a microwave link, a satellite or a fibre, and give two reasons."),
          L([
            "Two data centres 60 km apart need 400 Gbit/s, and a cable duct already joins them.",
            "A province needs a music radio service for listeners in cars and at home.",
          ], { ordered: true }),
        ],
        answer: [L([
          "Fibre: it carries a very high rate with a low loss over 60 km, and the duct makes the cable easy to lay.",
          "Radio wave (FM broadcasting): one transmitter covers the province, and receivers in cars work while they move.",
        ], { ordered: true })] },

      { kind: "practice", part: P5, title: "Practice: choosing a medium (2)",
        blocks: [
          T("Choose a copper cable, a radio wave, a microwave link, a satellite or a fibre, and give two reasons."),
          L([
            "A ship crossing the Pacific Ocean needs telephone and e-mail.",
            "An office needs a 1 Gbit/s network between computers on one floor, at most 80 m apart.",
          ], { ordered: true, start: 3 }),
        ],
        answer: [L([
          "Satellite: it covers the open ocean, where no other medium reaches, and a terminal on the ship can track it.",
          "Twisted pair (Ethernet): it carries 1 Gbit/s up to 100 m, and it is cheap and quick to install inside a building.",
        ], { ordered: true, start: 3 })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P6, title: "Summary (1)",
        blocks: [L([
          "A transmission line guides a wave with the characteristic impedance $Z_0 = \\surd(L/C)$ at the speed $v = c/\\surd\\varepsilon_r$.",
          "Twisted pairs (about 100 Ω) and coaxial cables (50 Ω or 75 Ω) are the common lines. A waveguide carries microwaves above $f_c = c/(2a)$.",
          "A line loses $\\alpha\\ell/100$ dB. The loss rises with the frequency.",
          "$\\Gamma = (Z_L - Z_0)/(Z_L + Z_0)$: a load reflects the fraction $|\\Gamma|^2$ of the power.",
          "The VSWR and the return loss measure the match of the load to the line.",
        ])] },

      { kind: "summary", part: P6, title: "Summary (2)",
        blocks: [L([
          "Microwave links use dishes with $G = \\eta(\\pi D/\\lambda)^2$ and a beamwidth of about $70\\lambda/D$ degrees on a clear line of sight.",
          "Each hop must clear the earth bulge $d_1d_2/17$ m, the obstacles and 60 % of the first Fresnel zone. Rain limits the high bands to short hops.",
          "A satellite relays an uplink to a downlink on another frequency. GEO satellites stay still in the sky, but add about 250 ms per hop.",
          "LEO constellations give a low delay but need many satellites. The period is $T = 2\\pi\\surd(r^3/\\mu)$.",
          "A satellite downlink is judged by $C/N_0 = \\text{EIRP} - L_p - L_a + G/T + 228.6$ dB-Hz.",
        ])] },

      { kind: "summary", part: P6, title: "Summary (3)",
        blocks: [L([
          "A fibre guides light by total internal reflection in a core with a higher index than the cladding. $\\text{NA} = \\surd(n_1^2 - n_2^2)$.",
          "Modal dispersion limits multimode fibre. Single-mode fibre is limited by chromatic dispersion $DL\\Delta\\lambda$.",
          "The loss is lowest near 1550 nm, about 0.2 dB/km. EDFAs amplify many WDM channels at once.",
          "An optical power budget subtracts the fibre, connector and splice losses. The margin above $S_{\\min}$ must cover the required margin.",
          "The medium is chosen by distance, terrain, data rate, mobility, delay, cost and the time to build.",
        ])] },

      { kind: "formulas", part: P6, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Lossless line", "$Z_0 = \\surd(L/C)$, $v = 1/\\surd(LC) = c/\\surd\\varepsilon_r$, $\\text{VF} = v/c$"],
          ["Line loss", "$L_{\\text{line}} = \\alpha\\ell/100$ dB, $P_{\\text{out}} = P_{\\text{in}} - L_{\\text{line}}$ in dBm"],
          ["Reflection coefficient", "$\\Gamma = (Z_L - Z_0)/(Z_L + Z_0)$, reflected power $|\\Gamma|^2$"],
          ["VSWR, return loss", "$\\text{VSWR} = (1 + |\\Gamma|)/(1 - |\\Gamma|)$, $\\text{RL} = -20\\log_{10}|\\Gamma|$"],
          ["Waveguide cutoff", "$f_c = c/(2a)$"],
        ], { widths: [380, null], full: true })] },

      { kind: "formulas", part: P6, title: "Key formulas (2)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Dish antenna", "$G = \\eta(\\pi D/\\lambda)^2$, $\\theta_{3\\text{dB}} \\approx 70\\lambda/D$ degrees"],
          ["Pointing loss", "$12(e/\\theta_{3\\text{dB}})^2$ dB"],
          ["Earth bulge, $k = 4/3$", "$h_b = d_1d_2/17$ m, with $d_1$ and $d_2$ in km"],
          ["Orbital period", "$T = 2\\pi\\surd(r^3/\\mu)$, $\\mu = 3.986\\times10^{14}$ m³/s²"],
          ["Delay", "$\\tau = d/c$"],
          ["Satellite downlink", "$C/N_0 = \\text{EIRP} - L_p - L_a + G/T + 228.6$ dB-Hz"],
        ], { widths: [380, null], full: true })] },

      { kind: "formulas", part: P6, title: "Key formulas (3)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Snell's law, critical angle", "$n_1\\sin\\theta_1 = n_2\\sin\\theta_2$, $\\theta_c = \\sin^{-1}(n_2/n_1)$"],
          ["Numerical aperture", "$\\text{NA} = \\sin\\theta_{\\max} = \\surd(n_1^2 - n_2^2)$"],
          ["Modal dispersion", "$\\Delta t = Ln_1\\Delta/c$ (step), $Ln_1\\Delta^2/(8c)$ (graded)"],
          ["Chromatic dispersion", "$\\Delta t = DL\\Delta\\lambda$, and $R_b < 1/(2\\Delta t)$"],
          ["Fibre loss", "$P(L) = P(0) - \\alpha L$ in dBm"],
          ["Power budget", "$P_r = P_t - \\alpha L - n_cL_c - n_sL_s$, $M = P_r - S_{\\min}$"],
        ], { widths: [380, null], full: true })] },

      { kind: "terms", part: P6, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Transmission line", "a pair of conductors or a pipe that guides a wave"],
          ["Characteristic impedance", "the ratio of voltage to current of a wave on a line"],
          ["Velocity factor", "the speed on a line divided by the speed of light"],
          ["Reflection coefficient", "the ratio of the reflected to the incident voltage"],
          ["VSWR", "the ratio of the largest to the smallest voltage"],
          ["Return loss", "the ratio of incident to reflected power, in dB"],
          ["Waveguide", "a metal pipe that carries microwaves above $f_c$"],
        ], { widths: [360, null], full: true })] },

      { kind: "terms", part: P6, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["Microwave link", "a point-to-point radio link between dishes on a line of sight"],
          ["Earth bulge", "the height of the curved earth above the straight line of a hop"],
          ["Transponder", "the receiver, frequency shifter and amplifier of a satellite"],
          ["Geostationary orbit", "an orbit 35 786 km above the equator with a period of one day"],
          ["LEO constellation", "many satellites in low orbits that hand the users over to each other"],
          ["Figure of merit $G/T$", "the antenna gain of a station compared with its noise temperature"],
        ], { widths: [360, null], full: true })] },

      { kind: "terms", part: P6, title: "Key terms (3)",
        blocks: [TB(["Term", "Meaning"], [
          ["Total internal reflection", "the reflection of all the light at a boundary, beyond the critical angle"],
          ["Numerical aperture", "the sine of the largest angle at which a fibre accepts light"],
          ["Single-mode fibre", "a fibre with a small core that carries one mode"],
          ["Modal dispersion", "the spreading of a pulse because its modes travel different paths"],
          ["Chromatic dispersion", "the spreading of a pulse because its colours travel at different speeds"],
          ["EDFA", "an optical amplifier for the 1550 nm band"],
          ["System margin", "the received optical power minus the receiver sensitivity"],
        ], { widths: [360, null], full: true })] },

      { kind: "review", part: P6, title: "Review questions (1)",
        blocks: [
          Q("1. The gain of a dish antenna rises when", ["the diameter falls", "the frequency rises", "the efficiency falls", "the wavelength rises"], 1),
          Q("2. A geostationary satellite goes around the earth once in", ["95 minutes", "12 hours", "about 24 hours", "30 days"], 2),
        ] },

      { kind: "review", part: P6, title: "Review questions (2)",
        blocks: [
          Q("3. Light is guided in the core of a fibre because of", ["absorption in the cladding", "total internal reflection", "reflection by the coating", "Rayleigh scattering"], 1),
          Q("4. The lowest loss of silica fibre is near", ["850 nm", "1310 nm", "1383 nm", "1550 nm"], 3),
        ] },

      { kind: "review", part: P6, title: "Review questions (3)",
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

      { kind: "homework", part: P6, title: "Homework (1)",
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

      { kind: "homework", part: P6, title: "Homework (2)",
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

      { kind: "homework", part: P6, title: "Homework (3)",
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
