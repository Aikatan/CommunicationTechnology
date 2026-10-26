/* Chapter 6 - Amplitude Modulation */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "The AM signal", P2 = "Spectrum and bandwidth", P3 = "Power", P4 = "Envelope detection",
    P5 = "DSB-SC", P6 = "SSB and VSB", P7 = "Superheterodyne receiver", P8 = "Chapter review";

  App.registerChapter({
    id: "06", week: 6, title: "Amplitude Modulation",
    slides: [
      /* ---------------- 1. The AM signal ---------------- */
      { kind: "concept", part: P1, title: "Amplitude modulation",
        blocks: [
          T("The carrier is a sinusoid $A_c\\cos(2\\pi f_c t)$ with the amplitude $A_c$ and the carrier frequency $f_c$. In <b>amplitude modulation</b> (AM), the amplitude of the carrier changes with the message $m(t)$:"),
          M("s(t) = \\big[A_c + m(t)\\big]\\cos(2\\pi f_c t) = A_c\\cos(2\\pi f_c t) + m(t)\\cos(2\\pi f_c t)"),
          L([
            "The <b>envelope</b> of $s(t)$ is $A_c + m(t)$. It has the shape of the message.",
            "$f_c$ is much higher than the highest message frequency $W$.",
            "$s(t)$ is the carrier plus the output of a product modulator (Chapter 4).",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Message, carrier and AM signal",
        blocks: [
          T("The three signals of an AM transmitter, shown one at a time."),
          W("amParts"),
        ] },

      { kind: "concept", part: P1, title: "Tone modulation and the modulation index",
        blocks: [
          T("For one tone $m(t) = A_m\\cos(2\\pi f_m t)$, the AM signal is"),
          M("s(t) = A_c\\big[1 + \\mu\\cos(2\\pi f_m t)\\big]\\cos(2\\pi f_c t), \\qquad \\mu = \\frac{A_m}{A_c}"),
          L([
            "$\\mu$ is the <b>modulation index</b>. It is often given in percent: $\\mu = 0.5$ is 50 % modulation.",
            "The envelope goes from $A_c(1 - \\mu)$ to $A_c(1 + \\mu)$.",
            "For any message, $\\mu$ is the largest value of $|m(t)|$ divided by $A_c$.",
          ]),
        ] },

      { kind: "concept", part: P1, title: "The modulation index from the envelope",
        blocks: [
          T("On an oscilloscope, measure the largest value $A_{\\max}$ and the smallest value $A_{\\min}$ of the envelope. Then"),
          M("A_{\\max} = A_c(1 + \\mu), \\quad A_{\\min} = A_c(1 - \\mu) \\quad\\Rightarrow\\quad \\mu = \\frac{A_{\\max} - A_{\\min}}{A_{\\max} + A_{\\min}}"),
          L([
            "The carrier amplitude is the average: $A_c = (A_{\\max} + A_{\\min})/2$.",
            "The message amplitude is half the difference: $A_m = (A_{\\max} - A_{\\min})/2$.",
            "Peak-to-peak values give the same $\\mu$, because the factor 2 cancels.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Under-, full and overmodulation",
        blocks: [
          T("An AM signal with $A_c$ = 10 V, $f_m$ = 1 kHz and $f_c$ = 16 kHz. Dashed: $A_c + m(t)$ and $-[A_c + m(t)]$. The slider sets $\\mu$."),
          W("amIndex", { mu: 0.5 }),
        ] },

      { kind: "concept", part: P1, title: "Overmodulation",
        blocks: [L([
          "<b>Undermodulation</b>, $\\mu < 1$: the envelope stays above zero and has the shape of the message.",
          "<b>Full modulation</b>, $\\mu = 1$: the envelope just reaches zero.",
          "<b>Overmodulation</b>, $\\mu > 1$: $A_c + m(t)$ becomes negative. The envelope $|A_c + m(t)|$ is then not the message, so the receiver output is distorted.",
          "Overmodulation also adds frequencies outside the AM band. They interfere with the stations in the next channels, so transmitters keep $\\mu \\le 1$.",
        ])] },

      { kind: "example", part: P1, title: "Example: the AM equation",
        top: [T("A carrier with $A_c = 12$ V and $f_c = 500\\kHz$ is amplitude modulated by the tone $9\\cos(2\\pi \\cdot 2000t)$ V. Find $\\mu$, write $s(t)$, and write it as a sum of three cosines.")],
        blocks: [EX([
          ["Given", "$A_c = 12$ V, $f_c = 500\\kHz$, $A_m = 9$ V, $f_m = 2\\kHz$"],
          ["Find", "$\\mu$, $s(t)$, and the three cosines"],
          ["Model", "$\\mu = A_m/A_c$. The product rule $\\cos A\\cos B = [\\cos(A - B) + \\cos(A + B)]/2$ gives each side frequency the amplitude $\\mu A_c/2$."],
          ["Solve", M(["\\mu = \\frac{9}{12} = 0.75, \\qquad s(t) = 12\\big[1 + 0.75\\cos(2\\pi \\cdot 2000t)\\big]\\cos(2\\pi \\cdot 500\\,000t)",
            "s(t) = 12\\cos(2\\pi \\cdot 500\\,000t) + 4.5\\cos(2\\pi \\cdot 498\\,000t) + 4.5\\cos(2\\pi \\cdot 502\\,000t)"])],
          ["Check", "The envelope goes from $12 \\times 0.25 = 3$ V to $12 \\times 1.75 = 21$ V. $\\mu < 1$, so this is undermodulation."],
        ])] },

      { kind: "example", part: P1, title: "Example: the modulation index from the envelope",
        top: [T("On an oscilloscope, the envelope of an AM signal goes from 5 V to 15 V. Find $\\mu$, $A_c$ and $A_m$.")],
        blocks: [EX([
          ["Given", "$A_{\\max} = 15$ V, $A_{\\min} = 5$ V"],
          ["Find", "the modulation index $\\mu$, the carrier amplitude $A_c$ and the message amplitude $A_m$"],
          ["Model", "$A_{\\max} = A_c(1 + \\mu)$ and $A_{\\min} = A_c(1 - \\mu)$"],
          ["Solve", M("\\mu = \\frac{15 - 5}{15 + 5} = 0.5, \\qquad A_c = \\frac{15 + 5}{2} = 10\\V, \\qquad A_m = \\frac{15 - 5}{2} = 5\\V")],
          ["Check", "$A_m/A_c = 5/10 = 0.5$, the same $\\mu$. The modulation is 50 %."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: modulation index",
        blocks: [L([
          "A carrier with the amplitude 15 V is modulated by a tone with the amplitude 6 V. Find $\\mu$ and the type of modulation.",
          "The envelope of an AM signal goes from 2 V to 18 V. Find $\\mu$, $A_c$ and $A_m$.",
          "$A_c = 10$ V and $A_m = 12$ V. Find $\\mu$ and the smallest value of $A_c + m(t)$. What happens to the envelope?",
        ], { ordered: true })],
        answer: [L([
          "$\\mu = 6/15 = 0.4$: undermodulation",
          "$\\mu = 16/20 = 0.8$, $A_c = 10$ V, $A_m = 8$ V",
          "$\\mu = 1.2$: overmodulation. $A_c + m(t)$ goes down to $-2$ V, so the envelope $|A_c + m(t)|$ is distorted.",
        ], { ordered: true })] },

      /* ---------------- 2. Spectrum and bandwidth ---------------- */
      { kind: "concept", part: P2, title: "The spectrum of tone modulation",
        blocks: [
          T("Expanding the product gives three sinusoids:"),
          M("s(t) = A_c\\cos(2\\pi f_c t) + \\frac{\\mu A_c}{2}\\cos\\big(2\\pi (f_c - f_m)t\\big) + \\frac{\\mu A_c}{2}\\cos\\big(2\\pi (f_c + f_m)t\\big)"),
          L([
            "The <b>carrier</b> at $f_c$ with the amplitude $A_c$. It does not depend on the message.",
            "The <b>lower side frequency</b> $f_c - f_m$ and the <b>upper side frequency</b> $f_c + f_m$, each with the amplitude $\\mu A_c/2$.",
            "The bandwidth is $(f_c + f_m) - (f_c - f_m) = 2f_m$.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "The spectrum of AM",
        blocks: [
          T("For a message $m(t)$ with the spectrum $M(f)$ and the bandwidth $W$, the modulation theorem (Chapter 4) gives"),
          M("S(f) = \\frac{A_c}{2}\\big[\\delta(f - f_c) + \\delta(f + f_c)\\big] + \\frac{1}{2}\\big[M(f - f_c) + M(f + f_c)\\big]"),
          L([
            "The impulses are the carrier. The copies of $M(f)$ at $\\pm f_c$ are the sidebands.",
            "The <b>upper sideband</b> (USB) is from $f_c$ to $f_c + W$. The <b>lower sideband</b> (LSB) is from $f_c - W$ to $f_c$. The LSB is the mirror image of the USB.",
            "The transmission bandwidth is $B_T = 2W$.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "AM in time and frequency",
        blocks: [
          T("Top: $s(t)$ with $A_c$ = 10 V and $f_c$ = 20 kHz. Bottom: its one-sided amplitude spectrum. The sliders set $\\mu$ and $f_m$."),
          W("amSpec", { mu: 0.6, fm: 2 }),
        ] },

      { kind: "example", part: P2, title: "Example: lines and bandwidth",
        top: [T("Find the one-sided amplitude spectrum and the bandwidth of $s(t) = 50[1 + 0.6\\cos(2\\pi \\cdot 3000t)]\\cos(2\\pi \\cdot 900\\,000t)$ V.")],
        blocks: [EX([
          ["Given", "$A_c = 50$ V, $\\mu = 0.6$, $f_m = 3\\kHz$, $f_c = 900\\kHz$"],
          ["Find", "the frequencies and the amplitudes of the lines, and the bandwidth $B_T$"],
          ["Model", "The carrier $A_c$ is at $f_c$, and $\\mu A_c/2$ is at $f_c - f_m$ and at $f_c + f_m$. $B_T = 2f_m$."],
          ["Solve", M(["\\frac{\\mu A_c}{2} = \\frac{0.6 \\times 50}{2} = 15\\V, \\qquad B_T = 2 \\times 3 = 6\\kHz",
            "\\text{lines: } 50\\V \\text{ at } 900\\kHz, \\quad 15\\V \\text{ at } 897\\kHz \\text{ and at } 903\\kHz"])],
          ["Check", "$903 - 897 = 6\\kHz$. Each side frequency is at most half the carrier amplitude, because $\\mu \\le 1$."],
        ])] },

      { kind: "concept", part: P2, title: "Where AM is used",
        blocks: [L([
          "<b>Medium-wave (MW) broadcasting</b>: the band 526.5 kHz to 1606.5 kHz (Chapter 1). In Thailand (ITU Region 3), the carriers are from 531 kHz to 1602 kHz, every 9 kHz.",
          "<b>Short-wave broadcasting</b> in the HF band, for long distances.",
          "<b>Aircraft voice radio</b> in the VHF band, from 118 MHz to 137 MHz.",
          "The receiver can use a simple envelope detector (Section 4), so AM radios are cheap.",
          "AM uses much power for the carrier (Section 3). DSB-SC, SSB and VSB use less power or less bandwidth (Sections 5 and 6).",
        ])] },

      { kind: "example", part: P2, title: "Example: an AM broadcast channel",
        top: [T("An MW station has the carrier $f_c = 1008\\kHz$. It sends audio from 50 Hz to 4.5 kHz. Find the ranges of the two sidebands and the bandwidth.")],
        blocks: [EX([
          ["Given", "$f_c = 1008\\kHz$; the message is from 0.05 kHz to $W = 4.5\\kHz$"],
          ["Find", "the ranges of the LSB and the USB, and $B_T$"],
          ["Model", "The USB is from $f_c + 0.05$ to $f_c + W$. The LSB is from $f_c - W$ to $f_c - 0.05$ (in kHz). $B_T = 2W$."],
          ["Solve", M(["\\text{USB: } 1008.05 \\text{ to } 1012.5\\kHz, \\qquad \\text{LSB: } 1003.5 \\text{ to } 1007.95\\kHz",
            "B_T = 2 \\times 4.5 = 9\\kHz"])],
          ["Check", "$B_T$ is equal to the channel spacing of 9 kHz, so the signal does not overlap the stations at 999 kHz and 1017 kHz."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: read an AM spectrum",
        blocks: [
          T("The one-sided amplitude spectrum of a tone-modulated AM signal. Find $A_c$, $\\mu$, $f_m$ and the bandwidth."),
          W("specFig", { xlabel: "$f$ (kHz)", plots: [
            { name: "amplitudes (V)", w: 1120, h: 330, x: [984, 1016], ticks: [985, 990, 995, 1000, 1005, 1010, 1015], ymax: 46, lines: [[995, 8], [1000, 40], [1005, 8]], cls: "1" },
          ] }),
        ],
        answer: [T("$A_c = 40$ V. $\\mu A_c/2 = 8$ V, so $\\mu = 0.4$. $f_m = 1005 - 1000 = 5\\kHz$, and $B_T = 10\\kHz$.")] },

      { kind: "practice", part: P2, title: "Practice: spectrum and bandwidth",
        blocks: [L([
          "An AM station at $f_c = 702\\kHz$ sends audio from 100 Hz to 4 kHz. Find the ranges of the LSB and the USB, and $B_T$.",
          "Find the lines of the one-sided amplitude spectrum of $s(t) = 20[1 + 0.8\\cos(2\\pi \\cdot 5000t)]\\cos(2\\pi \\cdot 600\\,000t)$ V.",
          "The MW carriers in Region 3 are from 531 kHz to 1602 kHz, every 9 kHz. How many carriers are there?",
        ], { ordered: true })],
        answer: [L([
          "LSB: 698 kHz to 701.9 kHz; USB: 702.1 kHz to 706 kHz; $B_T = 8\\kHz$",
          "20 V at 600 kHz; 8 V at 595 kHz and at 605 kHz",
          "$(1602 - 531)/9 + 1 = 120$ carriers",
        ], { ordered: true })] },

      /* ---------------- 3. Power ---------------- */
      { kind: "concept", part: P3, title: "Power in the carrier and the sidebands",
        blocks: [
          T("Each line is a sinusoid. A sinusoid with the amplitude $A$ gives the power $A^2/(2R)$ in a resistance $R$. For tone modulation:"),
          M("P_c = \\frac{A_c^2}{2R}, \\qquad P_{\\text{USB}} = P_{\\text{LSB}} = \\frac{(\\mu A_c/2)^2}{2R} = \\frac{\\mu^2}{4}P_c, \\qquad P_T = P_c\\Big(1 + \\frac{\\mu^2}{2}\\Big)"),
          L([
            "$P_c$ is the <b>carrier power</b>, $P_{\\text{USB}}$ and $P_{\\text{LSB}}$ are the sideband powers, and $P_T$ is the <b>total power</b>.",
            "The carrier power does not change with $\\mu$. The modulation adds the sideband power.",
            "The antenna current $I$ grows in the same way, because the power is proportional to $I^2$: $I_T^2 = I_c^2(1 + \\mu^2/2)$.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Power efficiency",
        blocks: [
          T("Only the sidebands carry the message. The <b>power efficiency</b> $\\eta$ is the fraction of the total power in the sidebands:"),
          M("\\eta = \\frac{P_{\\text{USB}} + P_{\\text{LSB}}}{P_T} = \\frac{\\mu^2}{2 + \\mu^2}"),
          L([
            "At $\\mu = 1$, $\\eta = 1/3$: at least two thirds of the power is in the carrier.",
            "At $\\mu = 0.5$, $\\eta = 0.25/2.25 = 11.1$ %.",
            "Speech has a small average $\\mu$, so an AM broadcast transmitter uses most of its power for the carrier.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "Carrier and sideband power",
        blocks: [
          T("Left: the powers for $A_c$ = 10 V in $R$ = 50 Ω, so $P_c$ = 1 W. Right: the efficiency $\\eta$ against $\\mu$."),
          W("amPower", { mu: 0.5 }),
        ] },

      { kind: "example", part: P3, title: "Example: AM power",
        top: [T("An AM transmitter gives $A_c = 40$ V across an antenna resistance of 50 Ω, with $\\mu = 0.8$. Find $P_c$, the power of each sideband, $P_T$ and $\\eta$.")],
        blocks: [EX([
          ["Given", "$A_c = 40$ V, $R = 50$ Ω, $\\mu = 0.8$"],
          ["Find", "$P_c$, $P_{\\text{USB}} = P_{\\text{LSB}}$, $P_T$ and $\\eta$"],
          ["Model", "$P_c = A_c^2/(2R)$, each sideband $\\mu^2 P_c/4$, and $P_T = P_c(1 + \\mu^2/2)$"],
          ["Solve", M(["P_c = \\frac{40^2}{2 \\times 50} = 16\\W, \\qquad P_{\\text{USB}} = P_{\\text{LSB}} = \\frac{0.8^2}{4} \\times 16 = 2.56\\W",
            "P_T = 16 + 2 \\times 2.56 = 21.12\\W, \\qquad \\eta = \\frac{5.12}{21.12} = 24.2\\,\\%"])],
          ["Check", "$P_c(1 + \\mu^2/2) = 16 \\times 1.32 = 21.12$ W, the same total. Only 24 % of the power carries the message."],
        ])] },

      { kind: "example", part: P3, title: "Example: modulation index from the power",
        top: [T("A broadcast transmitter radiates 10 kW without modulation. With a tone, it radiates 11.8 kW. Find $\\mu$ and the power in each sideband.")],
        blocks: [EX([
          ["Given", "$P_c = 10$ kW, $P_T = 11.8$ kW"],
          ["Find", "$\\mu$, and $P_{\\text{USB}} = P_{\\text{LSB}}$"],
          ["Model", "The power without modulation is the carrier power. $P_T = P_c(1 + \\mu^2/2)$."],
          ["Solve", M(["1 + \\frac{\\mu^2}{2} = \\frac{11.8}{10} = 1.18 \\;\\Rightarrow\\; \\mu^2 = 0.36 \\;\\Rightarrow\\; \\mu = 0.6",
            "P_{\\text{USB}} = P_{\\text{LSB}} = \\frac{11.8 - 10}{2} = 0.9\\,\\text{kW}"])],
          ["Check", "$\\mu^2 P_c/4 = 0.36 \\times 10/4 = 0.9$ kW, the same value."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: power",
        blocks: [L([
          "$A_c = 30$ V, $R = 75$ Ω and $\\mu = 0.5$. Find $P_c$, the power of each sideband and $P_T$.",
          "A transmitter has a carrier power of 50 kW. Find $P_T$ and $\\eta$ for $\\mu = 0.9$.",
          "The antenna current is 10 A without modulation and 11.2 A with a tone. Find $\\mu$.",
        ], { ordered: true })],
        answer: [L([
          "$P_c = 900/150 = 6$ W; 0.375 W in each sideband; $P_T = 6.75$ W",
          "$P_T = 50 \\times 1.405 = 70.25$ kW; $\\eta = 20.25/70.25 = 28.8$ %",
          "$(11.2/10)^2 = 1.254 = 1 + \\mu^2/2$, so $\\mu^2 = 0.509$ and $\\mu = 0.71$",
        ], { ordered: true })] },

      /* ---------------- 4. Envelope detection ---------------- */
      { kind: "concept", part: P4, title: "The envelope detector",
        blocks: [L([
          "An <b>envelope detector</b> recovers the envelope $A_c + m(t)$ of an AM signal. It is a diode, a capacitor $C$ and a resistor $R$.",
          "The diode charges $C$ to the positive peaks of the carrier. Between the peaks, $C$ discharges slowly through $R$.",
          "A series capacitor removes the DC value $A_c$. The output is the message $m(t)$.",
          "The receiver needs no carrier of its own. The detector works only if $\\mu \\le 1$ and $f_c \\gg W$.",
        ])] },

      { kind: "visual", part: P4, title: "How the envelope detector works",
        blocks: [
          T("Left: the circuit. Right: the voltages in the circuit, for $\\mu$ = 0.5, $f_m$ = 1 kHz and $f_c$ = 40 kHz."),
          W("envSteps"),
        ] },

      { kind: "concept", part: P4, title: "Choosing the time constant",
        blocks: [
          T("The time constant $RC$ must be long compared with the carrier period, and short enough for the message:"),
          M("\\frac{1}{f_c} \\ll RC \\le \\frac{\\sqrt{1 - \\mu^2}}{2\\pi f_m \\mu}"),
          L([
            "If $RC$ is too small, $C$ discharges between the carrier peaks. The output has a large <b>ripple</b> at $f_c$.",
            "If $RC$ is too large, the voltage on $C$ cannot fall as fast as the envelope. The output is cut off on the falling slopes: this is <b>diagonal clipping</b>.",
            "Use the highest message frequency $f_m = W$ and the largest $\\mu$ in the limit.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Ripple and diagonal clipping",
        blocks: [
          T("Thin: the AM signal with $f_c$ = 50 kHz and $f_m$ = 1 kHz. Dashed: the envelope. Solid: the detector output. The sliders set $RC$ and $\\mu$."),
          W("envRC", { rc: 0.2, mu: 0.5 }),
        ] },

      { kind: "example", part: P4, title: "Example: choosing R and C",
        top: [T("An envelope detector works at $f_c = 455\\kHz$. The message has $W = 5\\kHz$, and $\\mu$ is at most 0.8. Find the largest $RC$, and choose $C$ for $R = 10$ kΩ.")],
        blocks: [EX([
          ["Given", "$f_c = 455\\kHz$, $f_m = W = 5\\kHz$, $\\mu = 0.8$, $R = 10$ kΩ"],
          ["Find", "the range of $RC$, and a value of $C$"],
          ["Model", "The condition for the time constant, with $f_m = W$ and the largest $\\mu$"],
          ["Solve", M(["RC \\le \\frac{\\sqrt{1 - 0.8^2}}{2\\pi \\times 5000 \\times 0.8} = \\frac{0.6}{25\\,130} = 23.9\\us, \\qquad \\frac{1}{f_c} = 2.2\\us",
            "C \\le \\frac{23.9\\us}{10\\,\\text{k}\\Omega} = 2.39\\,\\text{nF} \\;\\Rightarrow\\; C = 2.2\\,\\text{nF}, \\quad RC = 22\\us"])],
          ["Check", "$RC = 22\\us$ is 10 carrier periods, and it is below the limit of 23.9 µs."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: envelope detection",
        blocks: [L([
          "$s(t) = 4[1 + 0.75\\cos(2\\pi \\cdot 3000t)]\\cos(2\\pi f_c t)$ V. Find the voltage on $C$ of an ideal detector, and the output after the series capacitor.",
          "A detector at $f_c = 455\\kHz$ must handle $W = 4.5\\kHz$ and $\\mu$ up to 0.9. Find the range of $RC$.",
          "Explain why an envelope detector cannot recover the message of an overmodulated AM signal.",
        ], { ordered: true })],
        answer: [L([
          "On $C$: $4 + 3\\cos(2\\pi \\cdot 3000t)$ V. Output: $3\\cos(2\\pi \\cdot 3000t)$ V",
          "$2.2\\us \\ll RC \\le 0.436/25\\,450 = 17.1\\us$",
          "The detector gives $|A_c + m(t)|$. Where $A_c + m(t) < 0$, this is not $A_c + m(t)$, so the output is distorted.",
        ], { ordered: true })] },

      /* ---------------- 5. DSB-SC ---------------- */
      { kind: "concept", part: P5, title: "Double sideband, suppressed carrier",
        blocks: [
          T("<b>DSB-SC</b> sends the output of the product modulator of Chapter 4, without the carrier:"),
          M("s(t) = A_c\\,m(t)\\cos(2\\pi f_c t) \\;\\leftrightarrow\\; S(f) = \\frac{A_c}{2}\\big[M(f - f_c) + M(f + f_c)\\big]"),
          L([
            "Both sidebands are sent, so $B_T = 2W$, as in AM. There is no line at $f_c$.",
            "All the power is in the sidebands: $\\eta = 100$ %.",
            "The envelope is $|A_c\\,m(t)|$, not $m(t)$. Where $m(t)$ changes sign, the carrier phase changes by 180°. An envelope detector cannot be used.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "AM and DSB-SC",
        blocks: [
          T("The message $m(t) = 0.5\\cos(2\\pi \\cdot 1000t) + 0.3\\cos(2\\pi \\cdot 2000t)$ and $f_c$ = 20 kHz. Dots: the phase reversals of DSB-SC."),
          W("amModes", { modes: ["am", "dsb"], start: "dsb" }),
        ] },

      { kind: "concept", part: P5, title: "Coherent detection and carrier errors",
        blocks: [
          T("The receiver multiplies $s(t)$ by a local carrier $\\cos(2\\pi f_c t + \\phi)$ and uses a low-pass filter. The output is"),
          M("y(t) = \\frac{A_c}{2}\\,m(t)\\cos\\phi"),
          L([
            "With $\\phi = 0$, the output is $A_c m(t)/2$, as in Chapter 4. A phase error makes the output smaller. At $\\phi = 90^\\circ$, the output is zero.",
            "A frequency error $\\Delta f$ gives $y(t) = (A_c/2)\\,m(t)\\cos(2\\pi \\Delta f\\,t)$. The output rises and falls $2\\Delta f$ times per second.",
            "So the local carrier must match the transmitter carrier. A <b>pilot carrier</b> or a phase-locked loop (Chapter 7) provides it.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "Phase and frequency errors",
        blocks: [
          T("Dashed: the message. Solid: the detector output, scaled so that it is equal to the message when $\\phi = 0$ and $\\Delta f = 0$."),
          W("cohErr", { phi: 60, df: 0 }),
        ] },

      { kind: "example", part: P5, title: "Example: a phase error",
        top: [T("$s(t) = 4\\cos(2\\pi \\cdot 1000t)\\cos(2\\pi f_c t)$ is multiplied by the local carrier $2\\cos(2\\pi f_c t + \\phi)$ and passed through a low-pass filter. Find the output for $\\phi$ = 0°, 60° and 90°.")],
        blocks: [EX([
          ["Given", "$A_c m(t) = 4\\cos(2\\pi \\cdot 1000t)$; the local carrier has the amplitude 2; $\\phi$ = 0°, 60°, 90°"],
          ["Find", "the output $y(t)$ of the low-pass filter"],
          ["Model", "$\\cos A\\cos B = [\\cos(A - B) + \\cos(A + B)]/2$. The filter removes the part at $2f_c$."],
          ["Solve", M(["v(t) = 4\\cos(2\\pi \\cdot 1000t)\\big[\\cos\\phi + \\cos(4\\pi f_c t + \\phi)\\big], \\quad y(t) = 4\\cos\\phi\\,\\cos(2\\pi \\cdot 1000t)",
            "\\phi = 0^\\circ:\\ 4\\V, \\qquad \\phi = 60^\\circ:\\ 2\\V \\;(-6\\dB), \\qquad \\phi = 90^\\circ:\\ 0\\V"])],
          ["Check", "The amplitude is multiplied by $\\cos\\phi$. At 60°, the output power is 1/4 of the power at 0°."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: DSB-SC",
        blocks: [L([
          "A message with $W = 6\\kHz$ is sent by DSB-SC at $f_c = 120\\kHz$. Find the band of $s(t)$ and $B_T$. Is there a line at 120 kHz?",
          "A coherent detector has a phase error of 30°. By how much does the output amplitude fall, in percent and in dB?",
          "The local carrier is 20 Hz above $f_c$, and the message is a 1 kHz tone. Find the frequencies in the output.",
        ], { ordered: true })],
        answer: [L([
          "114 kHz to 126 kHz; $B_T = 12\\kHz$; no line at 120 kHz",
          "$\\cos 30^\\circ = 0.866$: 13.4 % lower, which is $-1.25\\dB$",
          "$\\cos(2\\pi \\cdot 1000t)\\cos(2\\pi \\cdot 20t)$ gives 980 Hz and 1020 Hz",
        ], { ordered: true })] },

      /* ---------------- 6. SSB and VSB ---------------- */
      { kind: "concept", part: P6, title: "Single sideband",
        blocks: [L([
          "The two sidebands carry the same information: the LSB is the mirror image of the USB.",
          "<b>Single sideband</b> (SSB) sends only one of them, the USB or the LSB. The carrier is also suppressed.",
          "$B_T = W$, half of AM and DSB-SC. All the power is in the one sideband.",
          "For a tone, the USB is one sinusoid at $f_c + f_m$, and the LSB is one sinusoid at $f_c - f_m$.",
          "SSB is used for voice in the HF band: ships, aircraft over the oceans, military and amateur radio.",
        ])] },

      { kind: "concept", part: P6, title: "Generating SSB",
        blocks: [
          L([
            "<b>Filter method</b>: make DSB-SC, then remove one sideband with a band-pass filter. Speech has no components below 300 Hz, so there is a gap of 600 Hz between the sidebands for the filter edge.",
            "<b>Phase method</b>: two product modulators and a $-90^\\circ$ phase shifter give",
          ]),
          M("s(t) = \\frac{A_c}{2}\\big[m(t)\\cos(2\\pi f_c t) \\mp \\hat{m}(t)\\sin(2\\pi f_c t)\\big]"),
          L([
            "$\\hat{m}(t)$ is $m(t)$ with every component shifted by $-90^\\circ$ (the <b>Hilbert transform</b>). The minus sign gives the USB, and the plus sign gives the LSB.",
          ]),
        ] },

      { kind: "visual", part: P6, title: "AM, DSB-SC, SSB and VSB",
        blocks: [
          T("One message in each method. Top: the waveform, scaled to the same height. Bottom: the spectrum; dashed: the sideband filter."),
          W("amModes", { start: "usb" }),
        ] },

      { kind: "concept", part: P6, title: "Vestigial sideband",
        blocks: [L([
          "A video signal has important components near $f = 0$. There is no gap between its sidebands for an SSB filter.",
          "<b>Vestigial sideband</b> (VSB) sends one sideband and a small part of the other, the <b>vestige</b>. The filter gain changes gradually around $f_c$.",
          "$B_T = W + f_v$, where $f_v$ is the width of the vestige.",
          "The filter gain satisfies $H(f_c - f) + H(f_c + f) = 1$ near $f_c$. Then a coherent detector gives the message without distortion.",
          "Analog TV used VSB for the picture: $W = 4.2\\MHz$ and $f_v = 1.25\\MHz$ in a 6 MHz channel (NTSC).",
        ])] },

      { kind: "example", part: P6, title: "Example: SSB of a two-tone message",
        top: [T("$m(t) = 2\\cos(2\\pi \\cdot 1000t) + \\cos(2\\pi \\cdot 3000t)$ is multiplied by $10\\cos(2\\pi \\cdot 50\\,000t)$, and a filter keeps the USB. Find the DSB-SC lines, $s_{\\text{USB}}(t)$, and the power of each signal in 1 Ω.")],
        blocks: [EX([
          ["Given", "the tones 2 V at 1 kHz and 1 V at 3 kHz; $A_c = 10$, $f_c = 50\\kHz$"],
          ["Find", "the DSB-SC lines, the USB signal, and the two powers"],
          ["Model", "A tone $a\\cos(2\\pi f_m t)$ gives the amplitude $A_c a/2$ at $f_c - f_m$ and at $f_c + f_m$. The USB keeps $f_c + f_m$."],
          ["Solve", M(["\\text{DSB-SC: } 10\\V \\text{ at } 49 \\text{ and } 51\\kHz, \\quad 5\\V \\text{ at } 47 \\text{ and } 53\\kHz",
            "s_{\\text{USB}}(t) = 10\\cos(2\\pi \\cdot 51\\,000t) + 5\\cos(2\\pi \\cdot 53\\,000t)",
            "P_{\\text{DSB}} = \\frac{2 \\times 10^2 + 2 \\times 5^2}{2} = 125\\W, \\qquad P_{\\text{USB}} = \\frac{10^2 + 5^2}{2} = 62.5\\W"])],
          ["Check", "The USB uses 50 kHz to 53 kHz, a bandwidth of 3 kHz $= W$. It has half the power of the DSB-SC signal."],
        ])] },

      { kind: "concept", part: P6, title: "Comparison of the AM methods",
        blocks: [
          TB(["Method", "Bandwidth", "Detector", "Used in"], [
            ["AM", "$2W$", "envelope", "MW and SW broadcasting, aircraft radio"],
            ["DSB-SC", "$2W$", "coherent", "FM stereo (the L \u2212 R signal)"],
            ["SSB", "$W$", "coherent", "HF voice radio"],
            ["VSB", "$W + f_v$", "coherent", "analog TV picture"],
          ], { widths: [180, 200, 210, null], full: true }),
          T("AM spends at least two thirds of its power on the carrier. DSB-SC and SSB put all of the power in the sidebands."),
        ] },

      { kind: "practice", part: P6, title: "Practice: SSB and VSB",
        blocks: [L([
          "Speech from 300 Hz to 3400 Hz is sent by SSB at $f_c = 1\\MHz$. Find the band of the USB signal and of the LSB signal, and $B_T$.",
          "A message has $W = 5\\kHz$. Find $B_T$ for AM, DSB-SC, SSB, and VSB with $f_v = 1\\kHz$.",
          "Analog TV video has $W = 4.2\\MHz$. How much bandwidth does VSB with $f_v = 1.25\\MHz$ save, compared with DSB?",
        ], { ordered: true })],
        answer: [L([
          "USB: 1000.3 kHz to 1003.4 kHz; LSB: 996.6 kHz to 999.7 kHz; $B_T = 3.1\\kHz$",
          "10 kHz, 10 kHz, 5 kHz and 6 kHz",
          "DSB needs 8.4 MHz and VSB needs 5.45 MHz: VSB saves 2.95 MHz",
        ], { ordered: true })] },

      /* ---------------- 7. Superheterodyne receiver ---------------- */
      { kind: "concept", part: P7, title: "The superheterodyne receiver",
        blocks: [L([
          "A <b>superheterodyne receiver</b> moves every station to one fixed <b>intermediate frequency</b> (IF) before the detector.",
          "The <b>mixer</b> multiplies the RF signal by a <b>local oscillator</b> (LO). Its output has the frequencies $f_{\\text{LO}} - f_{\\text{RF}}$ and $f_{\\text{LO}} + f_{\\text{RF}}$.",
          "Tuning sets $f_{\\text{LO}} = f_{\\text{RF}} + f_{\\text{IF}}$. The IF filter keeps only $f_{\\text{LO}} - f_{\\text{RF}} = f_{\\text{IF}}$.",
          "Most of the gain and the selectivity are in the IF amplifier, which is never retuned.",
          "Common values: $f_{\\text{IF}} = 455\\kHz$ for AM radio and $10.7\\MHz$ for FM radio.",
        ])] },

      { kind: "visual", part: P7, title: "Frequencies in a superheterodyne receiver",
        blocks: [
          T("Top: the blocks of an AM receiver with $f_{\\text{IF}}$ = 455 kHz. Bottom: the frequencies. Shaded: the MW band. Dashed: the RF filter."),
          W("superhet", { f: 1080 }),
        ] },

      { kind: "concept", part: P7, title: "The image frequency",
        blocks: [
          T("A second RF frequency also gives $f_{\\text{IF}}$ at the mixer output. It is the <b>image frequency</b>:"),
          M("f_{\\text{image}} = f_{\\text{LO}} + f_{\\text{IF}} = f_{\\text{RF}} + 2f_{\\text{IF}}, \\qquad f_{\\text{image}} - f_{\\text{LO}} = f_{\\text{IF}}"),
          L([
            "A station at the image frequency passes the IF filter, and it is heard together with the wanted station.",
            "The RF filter before the mixer must remove the image, which is $2f_{\\text{IF}}$ above the wanted station.",
            "A higher IF moves the image further away, so it is easier to remove.",
          ]),
        ] },

      { kind: "example", part: P7, title: "Example: LO and image frequency",
        top: [T("An AM receiver with $f_{\\text{IF}} = 455\\kHz$ and the LO above the RF is tuned to a station at 1080 kHz. Find $f_{\\text{LO}}$ and the image frequency.")],
        blocks: [EX([
          ["Given", "$f_{\\text{RF}} = 1080\\kHz$, $f_{\\text{IF}} = 455\\kHz$, the LO above the RF"],
          ["Find", "$f_{\\text{LO}}$ and $f_{\\text{image}}$"],
          ["Model", "$f_{\\text{LO}} = f_{\\text{RF}} + f_{\\text{IF}}$ and $f_{\\text{image}} = f_{\\text{RF}} + 2f_{\\text{IF}}$"],
          ["Solve", M(["f_{\\text{LO}} = 1080 + 455 = 1535\\kHz",
            "f_{\\text{image}} = 1080 + 2 \\times 455 = 1990\\kHz"])],
          ["Check", "$1535 - 1080 = 455$ and $1990 - 1535 = 455$: both stations give the IF. This image is above the MW band."],
        ])] },

      { kind: "example", part: P7, title: "Example: tuning range of the LO",
        top: [T("An AM receiver with $f_{\\text{IF}} = 455\\kHz$ covers 531 kHz to 1602 kHz. Compare the LO ranges for an LO above the RF and for an LO below the RF.")],
        blocks: [EX([
          ["Given", "$f_{\\text{RF}}$ from 531 kHz to 1602 kHz, $f_{\\text{IF}} = 455\\kHz$"],
          ["Find", "the LO range, and its ratio $f_{\\max}/f_{\\min}$, in both cases"],
          ["Model", "$f_{\\text{LO}} = f_{\\text{RF}} + f_{\\text{IF}}$ or $f_{\\text{RF}} - f_{\\text{IF}}$. An LC oscillator has $f^2$ proportional to $1/C$, so the capacitance ratio is the square of the frequency ratio."],
          ["Solve", M(["\\text{LO above: } 986 \\text{ to } 2057\\kHz, \\qquad 2057/986 = 2.09, \\qquad 2.09^2 = 4.35",
            "\\text{LO below: } 76 \\text{ to } 1147\\kHz, \\qquad 1147/76 = 15.1, \\qquad 15.1^2 = 228"])],
          ["Check", "The RF filter already needs the ratio $3.02^2 = 9.1$. The ratio 4.35 is easy, but 228 is not practical, so the LO is placed above the RF."],
        ])] },

      { kind: "practice", part: P7, title: "Practice: superheterodyne receiver",
        blocks: [L([
          "An FM receiver with $f_{\\text{IF}} = 10.7\\MHz$ and the LO above the RF is tuned to 98.5 MHz. Find $f_{\\text{LO}}$ and the image frequency.",
          "An AM receiver with $f_{\\text{IF}} = 455\\kHz$ is tuned to 603 kHz. Find the image frequency. Is it inside the MW band?",
          "The RF input is 1 MHz and the LO is 1.455 MHz. Find the frequencies at the mixer output.",
        ], { ordered: true })],
        answer: [L([
          "$f_{\\text{LO}} = 109.2\\MHz$; the image is 119.9 MHz",
          "$603 + 910 = 1513\\kHz$. It is inside the MW band, so the RF filter must remove the stations near 1513 kHz.",
          "$1.455 - 1 = 0.455\\MHz$ (the IF) and $1.455 + 1 = 2.455\\MHz$",
        ], { ordered: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P8, title: "Summary (1)",
        blocks: [L([
          "AM: $s(t) = [A_c + m(t)]\\cos(2\\pi f_c t)$. The envelope $A_c + m(t)$ has the shape of the message.",
          "The modulation index is $\\mu = A_m/A_c$. Overmodulation, $\\mu > 1$, distorts the envelope.",
          "The spectrum has the carrier at $f_c$ and two sidebands. $B_T = 2W$.",
          "$P_T = P_c(1 + \\mu^2/2)$. At most one third of the power is in the sidebands.",
          "An envelope detector recovers the message. $RC$ must be much longer than $1/f_c$ and short enough to avoid diagonal clipping.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (2)",
        blocks: [L([
          "DSB-SC suppresses the carrier: $B_T = 2W$, $\\eta = 100$ %, and a coherent detector is needed.",
          "A phase error $\\phi$ multiplies the output of a coherent detector by $\\cos\\phi$.",
          "SSB sends one sideband: $B_T = W$. VSB sends one sideband and a vestige: $B_T = W + f_v$.",
          "A superheterodyne receiver moves every station to a fixed IF, with $f_{\\text{LO}} = f_{\\text{RF}} + f_{\\text{IF}}$.",
          "The RF filter must remove the image frequency $f_{\\text{RF}} + 2f_{\\text{IF}}$.",
        ])] },

      { kind: "formulas", part: P8, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["AM signal", "$s(t) = [A_c + m(t)]\\cos(2\\pi f_c t)$"],
          ["Tone modulation", "$s(t) = A_c[1 + \\mu\\cos(2\\pi f_m t)]\\cos(2\\pi f_c t)$"],
          ["Modulation index", "$\\mu = A_m/A_c = (A_{\\max} - A_{\\min})/(A_{\\max} + A_{\\min})$"],
          ["Side frequencies", "$f_c - f_m$ and $f_c + f_m$, each with the amplitude $\\mu A_c/2$"],
          ["Bandwidth", "AM and DSB-SC: $2W$; SSB: $W$; VSB: $W + f_v$"],
        ], { widths: [320, null], full: true })] },

      { kind: "formulas", part: P8, title: "Key formulas (2)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Carrier power", "$P_c = A_c^2/(2R)$"],
          ["Sideband power", "$P_{\\text{USB}} = P_{\\text{LSB}} = \\mu^2 P_c/4$"],
          ["Total power", "$P_T = P_c(1 + \\mu^2/2)$"],
          ["Efficiency", "$\\eta = \\mu^2/(2 + \\mu^2)$"],
          ["Coherent detector", "$y(t) = (A_c/2)\\,m(t)\\cos\\phi$"],
          ["Superheterodyne", "$f_{\\text{LO}} = f_{\\text{RF}} + f_{\\text{IF}}$; image $f_{\\text{RF}} + 2f_{\\text{IF}}$"],
        ], { widths: [320, null], full: true })] },

      { kind: "terms", part: P8, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["Envelope", "the curve through the peaks of the carrier; $A_c + m(t)$ in AM"],
          ["Modulation index", "$\\mu$, the amplitude change compared with $A_c$"],
          ["Sideband", "the copy of the message spectrum above (USB) or below (LSB) $f_c$"],
          ["Envelope detector", "a diode and an RC circuit that recover the envelope"],
          ["Coherent detector", "a multiplier with a local carrier, and a low-pass filter"],
          ["Intermediate frequency", "the fixed frequency of the IF amplifier"],
          ["Image frequency", "the second RF frequency that also gives the IF"],
        ], { widths: [360, null], full: true })] },

      { kind: "review", part: P8, title: "Review questions (1)",
        blocks: [
          Q("1. An AM signal has $\\mu = 1$. Which fraction of the total power is in the sidebands?", ["1/4", "1/3", "1/2", "2/3"], 1),
          Q("2. Which method needs the smallest bandwidth?", ["AM", "DSB-SC", "SSB", "VSB"], 2),
        ] },

      { kind: "review", part: P8, title: "Review questions (2)",
        blocks: [
          Q("3. A receiver with $f_{\\text{IF}} = 455\\kHz$ and the LO above the RF is tuned to 700 kHz. The image frequency is", ["245 kHz", "1155 kHz", "1610 kHz", "1855 kHz"], 2),
          Q("4. Which signal can be demodulated with an envelope detector?", ["AM with $\\mu = 0.8$", "AM with $\\mu = 1.3$", "DSB-SC", "SSB"], 0),
        ] },

      { kind: "review", part: P8, title: "Review questions (3)",
        blocks: [L([
          "Explain why the carrier of an AM signal carries no information.",
          "Explain what happens to the output of an envelope detector when $RC$ is too large.",
          "$A_c = 20$ V, $\\mu = 0.5$, $f_m = 2\\kHz$, $f_c = 600\\kHz$ and $R = 50$ Ω. Find the lines of the spectrum, $B_T$ and $P_T$.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "Its amplitude and its frequency do not depend on $m(t)$. The message is only in the sidebands.",
          "The capacitor voltage cannot fall as fast as the envelope, so the output is cut off on the falling slopes (diagonal clipping).",
          "20 V at 600 kHz; 5 V at 598 kHz and at 602 kHz; $B_T = 4\\kHz$; $P_c = 4$ W and $P_T = 4 \\times 1.125 = 4.5$ W",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P8, title: "Homework (1)",
        blocks: [L([
          "An AM signal has $f_c = 1.2\\MHz$ and a message from 50 Hz to 5 kHz. Find the ranges of the two sidebands and $B_T$.",
          "Write $s(t)$ for $A_c = 8$ V, $\\mu = 0.6$, $f_m = 12\\kHz$ and $f_c = 600\\kHz$. Find its one-sided amplitude spectrum.",
          "The envelope of an AM signal goes from 6 V to 24 V. Find $\\mu$, $A_c$ and $A_m$.",
        ], { ordered: true })],
        answer: [L([
          "LSB: 1195 kHz to 1199.95 kHz; USB: 1200.05 kHz to 1205 kHz; $B_T = 10\\kHz$",
          "$s(t) = 8[1 + 0.6\\cos(2\\pi \\cdot 12\\,000t)]\\cos(2\\pi \\cdot 600\\,000t)$ V: 8 V at 600 kHz, 2.4 V at 588 kHz and at 612 kHz",
          "$\\mu = 18/30 = 0.6$, $A_c = 15$ V, $A_m = 9$ V",
        ], { ordered: true })] },

      { kind: "homework", part: P8, title: "Homework (2)",
        blocks: [L([
          "$A_c = 25$ V, $R = 50$ Ω and $\\mu = 0.7$. Find $P_c$, the power of each sideband, $P_T$ and $\\eta$.",
          "An SSB transmitter sends the USB of speech from 300 Hz to 2700 Hz at $f_c = 7.1\\MHz$. Find the band of the signal and $B_T$.",
          "A receiver with $f_{\\text{IF}} = 455\\kHz$ and the LO above the RF is tuned to 1215 kHz. Find $f_{\\text{LO}}$ and the image frequency.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$P_c = 6.25$ W; 0.766 W in each sideband; $P_T = 7.78$ W; $\\eta = 19.7$ %",
          "7100.3 kHz to 7102.7 kHz; $B_T = 2.4\\kHz$",
          "$f_{\\text{LO}} = 1670\\kHz$; the image is 2125 kHz",
        ], { ordered: true, start: 4 })] },
    ],
  });
})();
