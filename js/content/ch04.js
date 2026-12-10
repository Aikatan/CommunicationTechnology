/* Chapter 4 - Amplitude Modulation */
(function () {
  const { T, L, TB, M, W, EX, Q, IMG, SRC } = App.B;
  const P1 = "The AM signal", P2 = "Spectrum and bandwidth", P3 = "Power", P4 = "Envelope detection",
    P5 = "DSB-SC and coherent detection", P6 = "SSB and VSB", P7 = "Choosing an AM method",
    P8 = "Superheterodyne receiver", P9 = "Chapter review";

  App.registerChapter({
    id: "04", week: 4, title: "Amplitude Modulation",
    slides: [
      /* ---------------- 1. The AM signal ---------------- */
      { kind: "concept", part: P1, title: "Amplitude modulation",
        blocks: [
          T("The carrier is a sinusoid $A_c\\cos(2\\pi f_c t)$ with the amplitude $A_c$ and the carrier frequency $f_c$. In <b>amplitude modulation</b> (AM), the amplitude of the carrier changes with the message $m(t)$:"),
          M("s(t) = \\big[A_c + m(t)\\big]\\cos(2\\pi f_c t) = A_c\\cos(2\\pi f_c t) + m(t)\\cos(2\\pi f_c t)"),
          L([
            "The <b>envelope</b> of $s(t)$ is $A_c + m(t)$. It has the shape of the message.",
            "$f_c$ is much higher than the highest message frequency $W$.",
            "$s(t)$ is the carrier plus the output of a product modulator (Chapter 3).",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Message, carrier and AM signal",
        blocks: [
          T("The three signals of an AM transmitter: the message, the carrier and the AM signal."),
          W("amParts"),
        ] },

      { kind: "concept", part: P1, title: "Tone modulation and the modulation index",
        blocks: [
          T("For one tone $m(t) = A_m\\cos(2\\pi f_m t)$, the AM signal is"),
          M("s(t) = A_c\\big[1 + \\mu\\cos(2\\pi f_m t)\\big]\\cos(2\\pi f_c t), \\qquad \\mu = \\frac{A_m}{A_c}"),
          L([
            "$\\mu$ is the <b>modulation index</b>. It is often given in percent: $\\mu = 0.5$ is 50 % modulation.",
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

      { kind: "visual", part: P1, title: "Undermodulation",
        blocks: [
          T("$A_c$ = 10 V, $f_m$ = 1 kHz, $f_c$ = 16 kHz and $\\mu$ = 0.5. Dashed: $A_c + m(t)$ and $-[A_c + m(t)]$. The envelope goes from 5 V to 15 V and has the shape of the message."),
          W("amIndex", { mu: 0.5, fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "Full modulation",
        blocks: [
          T("The same signal with $\\mu$ = 1. The envelope goes from 0 V to 20 V. It just reaches zero once in each period of the message."),
          W("amIndex", { mu: 1, fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "Overmodulation",
        blocks: [
          T("With $\\mu$ = 1.3, $A_c + m(t)$ (dashed) becomes negative. The real envelope $|A_c + m(t)|$ (solid) folds up, so it no longer has the shape of the message."),
          W("amIndex", { mu: 1.3, fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "Three modulation indices together",
        blocks: [
          T("The same carrier and message with $\\mu$ = 0.5, 1 and 1.3."),
          W("amIndex", { all: [0.5, 1, 1.3] }),
        ] },

      { kind: "concept", part: P1, title: "Keeping the modulation index at or below 1",
        blocks: [L([
          "<b>Undermodulation</b>, $\\mu < 1$: the envelope stays above zero and has the shape of the message.",
          "<b>Full modulation</b>, $\\mu = 1$: the envelope just reaches zero.",
          "<b>Overmodulation</b>, $\\mu > 1$: the envelope $|A_c + m(t)|$ is not the message, so the receiver output is distorted.",
          "Overmodulation also adds frequencies outside the channel. They interfere with the stations in the next channels.",
          "A transmitter therefore limits the peaks of the audio, so that $\\mu$ stays at or below 1.",
        ])] },

      { kind: "example", part: P1, title: "Example: the modulation index from the envelope",
        top: [T("On an oscilloscope, the envelope of an AM signal goes from 5 V to 15 V. Find $\\mu$, $A_c$ and $A_m$.")],
        blocks: [EX([
          ["Given", "$A_{\\max} = 15$ V, $A_{\\min} = 5$ V"],
          ["Find", "the modulation index $\\mu$, the carrier amplitude $A_c$ and the message amplitude $A_m$"],
          ["Model", "$A_{\\max} = A_c(1 + \\mu)$ and $A_{\\min} = A_c(1 - \\mu)$"],
          ["Solve", M("\\mu = \\frac{15 - 5}{15 + 5} = 0.5, \\qquad A_c = \\frac{15 + 5}{2} = 10\\V, \\qquad A_m = \\frac{15 - 5}{2} = 5\\V")],
          ["Check", "$A_m/A_c = 5/10 = 0.5$, the same $\\mu$. The modulation is 50 %."],
        ])] },

      { kind: "example", part: P1, title: "More examples: the modulation index",
        blocks: [EX([
          ["(a)", "A carrier of 15 V is modulated by a tone of 6 V. $\\mu = 6/15 = 0.4$: undermodulation, 40 %."],
          ["(b)", "The envelope reaches 18 V at most, and $\\mu = 0.8$. $A_c = 18/(1 + 0.8) = 10$ V, and the smallest value is $10 \\times (1 - 0.8) = 2$ V."],
          ["(c)", "A station runs at $\\mu = 0.4$. The audio is raised by 6 dB, so $A_m$ is $10^{6/20} = 2.0$ times larger and $\\mu = 0.80$. Raised by 10 dB instead: $\\mu = 0.4 \\times 3.16 = 1.26$, overmodulation."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P1, title: "Practice: the modulation index from an oscilloscope",
        top: [T("On an oscilloscope, the envelope of an AM signal goes from 4 V to 16 V. Find $\\mu$, $A_c$ and $A_m$, and the type of modulation.")],
        answer: [EX([
          ["Given", "$A_{\\max} = 16$ V, $A_{\\min} = 4$ V"],
          ["Find", "$\\mu$, $A_c$, $A_m$ and the type of modulation"],
          ["Model", "$\\mu = (A_{\\max} - A_{\\min})/(A_{\\max} + A_{\\min})$, $A_c = (A_{\\max} + A_{\\min})/2$, $A_m = (A_{\\max} - A_{\\min})/2$"],
          ["Solve", "$\\mu = 12/20 = 0.6$, $A_c = 20/2 = 10$ V, $A_m = 12/2 = 6$ V"],
          ["Check", "$A_m/A_c = 6/10 = 0.6$, the same value. $\\mu < 1$, so this is undermodulation (60 %)."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: how much louder?",
        top: [T("A transmitter runs at $\\mu = 0.5$. By how many decibels can the audio level be raised before the signal is overmodulated?")],
        answer: [EX([
          ["Given", "$\\mu = 0.5$ now; the limit is $\\mu = 1$"],
          ["Find", "the largest rise of the audio level, in dB"],
          ["Model", "$\\mu = A_m/A_c$, so $\\mu$ grows in proportion to $A_m$. A voltage ratio $r$ is $20\\log_{10}r$ dB."],
          ["Solve", "$r = 1/0.5 = 2$, and $20\\log_{10}2 = 6.02\\dB$"],
          ["Check", "A rise of 6 dB doubles the amplitude, so $\\mu$ goes from 0.5 to 1, full modulation. Any larger rise overmodulates."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: setting the audio level",
        blocks: [
          Q("An engineer sees that the envelope of a station falls to zero and folds up on the loudest peaks of the speech. What should be changed?", [
            "lower the audio level, or limit its peaks", "raise the carrier frequency", "raise the audio level", "use a longer antenna",
          ], 0),
          Q("Which is NOT a result of overmodulation?", [
            "a distorted envelope", "frequencies outside the channel", "interference in the next channels", "a narrower bandwidth",
          ], 3),
        ] },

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
          T("For a message $m(t)$ with the spectrum $M(f)$ and the bandwidth $W$, the modulation theorem (Chapter 3) gives"),
          M("S(f) = \\frac{A_c}{2}\\big[\\delta(f - f_c) + \\delta(f + f_c)\\big] + \\frac{1}{2}\\big[M(f - f_c) + M(f + f_c)\\big]"),
          L([
            "The impulses are the carrier. The copies of $M(f)$ at $\\pm f_c$ are the sidebands.",
            "The <b>upper sideband</b> (USB) is from $f_c$ to $f_c + W$. The <b>lower sideband</b> (LSB) is from $f_c - W$ to $f_c$. The LSB is the mirror image of the USB.",
            "The transmission bandwidth is $B_T = 2W$.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "AM in time and frequency",
        blocks: [
          T("Top: $s(t)$ with $A_c$ = 10 V and $f_c$ = 20 kHz. Bottom: its one-sided amplitude spectrum. Each side frequency has the amplitude $\\mu A_c/2$."),
          W("amSpec", { mu: 0.6, fm: 2 }),
        ] },

      { kind: "example", part: P2, title: "Example: lines and bandwidth",
        top: [T("Find the one-sided amplitude spectrum and the bandwidth of $s(t) = 50[1 + 0.6\\cos(2\\pi \\cdot 3000t)]\\cos(2\\pi \\cdot 900\\,000t)$ V.")],
        blocks: [EX([
          ["Given", "$A_c = 50$ V, $\\mu = 0.6$, $f_m = 3\\kHz$, $f_c = 900\\kHz$"],
          ["Find", "the frequencies and the amplitudes of the lines, and the bandwidth $B_T$"],
          ["Model", "The carrier $A_c$ is at $f_c$, and $\\mu A_c/2$ is at $f_c - f_m$ and at $f_c + f_m$. $B_T = 2f_m$."],
          ["Solve", M(["\\frac{\\mu A_c}{2} = \\frac{0.6 \\times 50}{2} = 15\\V, \\qquad B_T = 2 \\times 3 = 6\\kHz",
            "\\text{lines: } 50\\V \\text{ at } 900\\kHz, \\quad 15\\V \\text{ at } 897\\kHz \\text{ and at } 903\\kHz"])],
          ["Check", "$903 - 897 = 6\\kHz$. Each side frequency is at most half the carrier amplitude, because $\\mu \\le 1$."],
        ])] },

      { kind: "example", part: P2, title: "More examples: spectrum and bandwidth",
        blocks: [EX([
          ["(a)", "$A_c = 12$ V, $A_m = 9$ V, $f_m = 2\\kHz$, $f_c = 500\\kHz$. $\\mu = 0.75$, so the side lines are $0.75 \\times 12/2 = 4.5$ V at 498 kHz and 502 kHz."],
          ["(b)", "A medium-wave station at 1008 kHz sends audio up to $W = 4.5\\kHz$. $B_T = 2 \\times 4.5 = 9\\kHz$, from 1003.5 kHz to 1012.5 kHz."],
          ["(c)", "A spectrum analyser shows the carrier at 30 dBm and each side line at 20 dBm. 10 dB is a voltage ratio of $10^{10/20} = 3.16$, so $\\mu/2 = 1/3.16$ and $\\mu = 0.632$."],
        ], { labelw: 60 })] },

      { kind: "concept", part: P2, title: "Where AM is used",
        blocks: [L([
          "<b>Medium-wave (MW) broadcasting</b>. In Thailand the carriers are from 531 kHz to 1602 kHz, every 9 kHz, so each station has a channel 9 kHz wide.",
          "<b>Short-wave broadcasting</b> in the HF (high frequency) band, for very long distances.",
          "<b>Aircraft voice radio</b> in the VHF (very high frequency) band, 118 MHz to 137 MHz. When two pilots talk at once, both are heard, so the conflict is noticed.",
          "The receiver needs only a simple envelope detector (Section 4), so AM radios are cheap.",
          "AM spends most of its power on the carrier (Section 3). DSB-SC, SSB and VSB save power or bandwidth (Sections 5 to 7).",
        ])] },

      { kind: "practice", part: P2, title: "Practice: read an AM spectrum",
        top: [T("A spectrum analyser shows three lines of a tone-modulated AM signal: 40 V at 1000 kHz, and 8 V at 995 kHz and at 1005 kHz. Find $A_c$, $\\mu$, $f_m$ and the bandwidth $B_T$.")],
        answer: [EX([
          ["Given", "the carrier line 40 V at 1000 kHz; the side lines 8 V at 995 kHz and 1005 kHz"],
          ["Find", "$A_c$, $\\mu$, $f_m$ and $B_T$"],
          ["Model", "The carrier line is $A_c$. Each side line is $\\mu A_c/2$, at $f_c - f_m$ and $f_c + f_m$. $B_T = 2f_m$."],
          ["Solve", "$A_c = 40$ V, $\\mu = 2 \\times 8/40 = 0.4$, $f_m = 1005 - 1000 = 5\\kHz$, $B_T = 2 \\times 5 = 10\\kHz$"],
          ["Check", "$1005 - 995 = 10\\kHz$, the same bandwidth. $\\mu < 1$, so each side line is less than half the carrier."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: an AM broadcast channel",
        top: [T("An AM station at $f_c = 702\\kHz$ sends audio from 100 Hz to 4 kHz. Find the ranges of the lower and the upper sideband, and the bandwidth $B_T$.")],
        answer: [EX([
          ["Given", "$f_c = 702\\kHz$; the message is from 0.1 kHz to $W = 4\\kHz$"],
          ["Find", "the ranges of the LSB (lower sideband) and the USB (upper sideband), and $B_T$"],
          ["Model", "USB: $f_c + 0.1$ to $f_c + W$. LSB: $f_c - W$ to $f_c - 0.1$ (in kHz). $B_T = 2W$."],
          ["Solve", "USB: 702.1 kHz to 706 kHz; LSB: 698 kHz to 701.9 kHz; $B_T = 2 \\times 4 = 8\\kHz$"],
          ["Check", "$706 - 698 = 8\\kHz$. This is less than the channel spacing of 9 kHz, so the station does not overlap its neighbours."],
        ])] },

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
            "Speech is loud only for short moments, so its average $\\mu$ is small and almost all the power is in the carrier.",
            "A broadcast transmitter of 100 kW therefore turns most of its electrical input into a carrier with no message. Some stations lower the carrier when the audio is quiet, to save electricity.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "Carrier and sideband power",
        blocks: [
          T("Left: the powers for $A_c$ = 10 V in $R$ = 50 Ω, so $P_c$ = 1 W, at full modulation. Right: the efficiency $\\eta$ against $\\mu$."),
          W("amPower", { mu: 1 }),
        ] },

      { kind: "example", part: P3, title: "Example: power of a broadcast transmitter",
        top: [T("A broadcast transmitter has a carrier power of 10 kW and is modulated with $\\mu = 0.8$. Find the power in each sideband, the total power $P_T$ and the efficiency $\\eta$.")],
        blocks: [EX([
          ["Given", "$P_c = 10$ kW, $\\mu = 0.8$"],
          ["Find", "$P_{\\text{USB}} = P_{\\text{LSB}}$, $P_T$ and $\\eta$"],
          ["Model", "Each sideband $\\mu^2 P_c/4$, $P_T = P_c(1 + \\mu^2/2)$, and $\\eta = (P_{\\text{USB}} + P_{\\text{LSB}})/P_T$"],
          ["Solve", M(["P_{\\text{USB}} = P_{\\text{LSB}} = \\frac{0.8^2}{4} \\times 10 = 1.6\\,\\text{kW}, \\qquad P_T = 10 \\times 1.32 = 13.2\\,\\text{kW}",
            "\\eta = \\frac{2 \\times 1.6}{13.2} = 24.2\\,\\%"])],
          ["Check", "$10 + 2 \\times 1.6 = 13.2$ kW, the same total. Only about one quarter of the power carries the message."],
        ])] },

      { kind: "example", part: P3, title: "More examples: AM power",
        blocks: [EX([
          ["(a)", "$A_c = 40$ V across 50 Ω: $P_c = 40^2/(2 \\times 50) = 16$ W. With $\\mu = 0.8$, $P_T = 16 \\times 1.32 = 21.12$ W."],
          ["(b)", "The power rises from 10 kW to 11.8 kW with a tone. $1 + \\mu^2/2 = 1.18$, so $\\mu^2 = 0.36$ and $\\mu = 0.6$. Each sideband has $(11.8 - 10)/2 = 0.9$ kW."],
          ["(c)", "The antenna current is 10 A without modulation and 11.2 A with a tone. $(11.2/10)^2 = 1.254 = 1 + \\mu^2/2$, so $\\mu^2 = 0.509$ and $\\mu = 0.713$."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P3, title: "Practice: power of a transmitter",
        top: [T("A transmitter has a carrier power of 50 kW and is modulated with $\\mu = 0.9$. Find the power in each sideband, $P_T$ and $\\eta$.")],
        answer: [EX([
          ["Given", "$P_c = 50$ kW, $\\mu = 0.9$"],
          ["Find", "$P_{\\text{USB}} = P_{\\text{LSB}}$, $P_T$ and $\\eta$"],
          ["Model", "Each sideband $\\mu^2 P_c/4$, $P_T = P_c(1 + \\mu^2/2)$, $\\eta = (P_{\\text{USB}} + P_{\\text{LSB}})/P_T$"],
          ["Solve", "$P_{\\text{USB}} = P_{\\text{LSB}} = 0.81 \\times 50/4 = 10.1$ kW, $P_T = 50 \\times 1.405 = 70.25$ kW, $\\eta = 20.25/70.25 = 28.8$ %"],
          ["Check", "$50 + 2 \\times 10.125 = 70.25$ kW. Even at $\\mu = 0.9$, more than 70 % of the power is in the carrier."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: the modulation index from a power meter",
        top: [T("A power meter at the antenna reads 47 dBm without modulation and 48 dBm with a tone. Find the modulation index $\\mu$.")],
        answer: [EX([
          ["Given", "$P_c = 47$ dBm, $P_T = 48$ dBm"],
          ["Find", "the modulation index $\\mu$"],
          ["Model", "A difference of $d$ dB is the power ratio $10^{d/10}$. $P_T/P_c = 1 + \\mu^2/2$."],
          ["Solve", "$P_T/P_c = 10^{1/10} = 1.259$, so $\\mu^2/2 = 0.259$, $\\mu^2 = 0.518$ and $\\mu = 0.720$"],
          ["Check", "$P_c = 10^{4.7}$ mW $= 50.1$ W and $P_T = 50.1 \\times 1.259 = 63.1$ W. The modulation adds 1 dB, which is 26 % more power."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: carrier power and electricity",
        blocks: [
          Q("A medium-wave station wants to use less electricity. Its listeners have ordinary AM radios with envelope detectors. Which change can it make?", [
            "switch to SSB", "switch to DSB-SC", "lower the carrier in quiet passages", "raise $\\mu$ above 1",
          ], 2),
          Q("A station raises its carrier power from 10 kW to 20 kW and keeps the same $\\mu$. What happens to the power in the sidebands?", [
            "it doubles", "it stays the same", "it halves", "it becomes four times larger",
          ], 0),
        ] },

      /* ---------------- 4. Envelope detection ---------------- */
      { kind: "concept", part: P4, title: "The envelope detector",
        blocks: [L([
          "An <b>envelope detector</b> recovers the envelope $A_c + m(t)$ of an AM signal. It is a diode, a capacitor $C$ and a resistor $R$.",
          "The diode charges $C$ to the positive peaks of the carrier. Between the peaks, $C$ discharges slowly through $R$.",
          "A series capacitor removes the DC value $A_c$. The output is the message $m(t)$.",
          "The receiver needs no carrier of its own. The detector works only if $\\mu \\le 1$ and $f_c \\gg W$.",
        ])] },

      { kind: "visual", part: P4, title: "The detector, step 1: the diode",
        blocks: [
          T("Left: the circuit. Right: the AM signal with $\\mu$ = 0.5, $f_m$ = 1 kHz and $f_c$ = 40 kHz. The diode D conducts only in the positive half-cycles, so the negative half-cycles are removed."),
          W("envSteps", { start: 1, fixed: true }),
        ] },

      { kind: "visual", part: P4, title: "The detector, step 2: the capacitor",
        blocks: [
          T("C charges to each positive peak and discharges slowly through R between the peaks. Its voltage follows the envelope $A_c + m(t)$, with a small ripple."),
          W("envSteps", { start: 2, fixed: true }),
        ] },

      { kind: "visual", part: P4, title: "The detector, step 3: remove the DC",
        blocks: [
          T("The series capacitor $C_2$ removes the DC value $A_c$. The output is the message $m(t)$ (dashed), with a small ripple at $f_c$."),
          W("envSteps", { start: 3, fixed: true }),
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

      { kind: "visual", part: P4, title: "Time constant too small: ripple",
        blocks: [
          T("Thin: an AM signal with $f_c$ = 50 kHz, $f_m$ = 1 kHz, $\\mu$ = 0.5. Dashed: its envelope. Solid: the output for $RC$ = 0.02 ms, one carrier period. The ripple is large."),
          W("envRC", { rc: 0.02, mu: 0.5, fixed: true }),
        ] },

      { kind: "visual", part: P4, title: "Time constant about right",
        blocks: [
          T("The output for $RC$ = 0.2 ms, ten carrier periods. This is below the limit of 0.28 ms for this signal, so the output follows the envelope."),
          W("envRC", { rc: 0.2, mu: 0.5, fixed: true }),
        ] },

      { kind: "visual", part: P4, title: "Time constant too large: diagonal clipping",
        blocks: [
          T("The output for $RC$ = 1 ms. C cannot discharge as fast as the envelope falls, so the output is cut off on the falling slopes."),
          W("envRC", { rc: 1, mu: 0.5, fixed: true }),
        ] },

      { kind: "visual", part: P4, title: "Three time constants together",
        blocks: [
          T("The same AM signal through detectors with three time constants."),
          W("envRC", { all: [0.02, 0.2, 1], mu: 0.5 }),
        ] },

      { kind: "example", part: P4, title: "Example: choosing R and C",
        top: [T("An envelope detector works at $f_c = 455\\kHz$. The message has $W = 5\\kHz$, and $\\mu$ is at most 0.8. Find the largest $RC$, and choose $C$ for $R = 10$ kΩ.")],
        blocks: [EX([
          ["Given", "$f_c = 455\\kHz$, $f_m = W = 5\\kHz$, $\\mu = 0.8$, $R = 10$ kΩ"],
          ["Find", "the range of $RC$, and a value of $C$"],
          ["Model", "The condition for the time constant, with $f_m = W$ and the largest $\\mu$"],
          ["Solve", M(["RC \\le \\frac{\\sqrt{1 - 0.8^2}}{2\\pi \\times 5000 \\times 0.8} = \\frac{0.6}{25\\,130} = 23.9\\us, \\qquad \\frac{1}{f_c} = 2.2\\us",
            "C \\le \\frac{23.9\\us}{10\\,\\text{k}\\Omega} = 2.39\\,\\text{nF} \\;\\Rightarrow\\; C = 2.2\\,\\text{nF}, \\quad RC = 22\\us"])],
          ["Check", "$RC = 22\\us$ is 10 carrier periods, and it is below the limit of 23.9 µs."],
        ])] },

      { kind: "example", part: P4, title: "More examples: the time constant",
        blocks: [EX([
          ["(a)", "$f_c = 1\\MHz$, $W = 5\\kHz$, $\\mu = 0.5$: $RC \\le 0.866/(2\\pi \\times 5000 \\times 0.5) = 55.1\\us$, and $1/f_c = 1\\us$."],
          ["(b)", "A detector for $W = 5\\kHz$ and $\\mu = 0.8$ uses $R = 10$ kΩ and $C = 10$ nF, so $RC = 100\\us$. This is above 23.9 µs: the output shows diagonal clipping."],
          ["(c)", "A detector at 455 kHz uses $RC = 1\\us$. This is shorter than one carrier period, 2.2 µs, so C discharges between the peaks and the ripple is large."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P4, title: "Practice: the range of RC",
        top: [T("An envelope detector works at $f_c = 455\\kHz$. The message has $W = 4.5\\kHz$, and $\\mu$ is at most 0.9. Find the range of $RC$, and choose $C$ for $R = 4.7$ kΩ.")],
        answer: [EX([
          ["Given", "$f_c = 455\\kHz$, $f_m = W = 4.5\\kHz$, $\\mu = 0.9$, $R = 4.7$ kΩ"],
          ["Find", "the range of $RC$, and a value of $C$"],
          ["Model", M("\\frac{1}{f_c} \\ll RC \\le \\frac{\\sqrt{1 - \\mu^2}}{2\\pi W \\mu}")],
          ["Solve", "$RC \\le 0.436/25\\,450 = 17.1\\us$; $C \\le 17.1\\us/4.7$ kΩ $= 3.64$ nF, so $C = 3.3$ nF and $RC = 15.5\\us$"],
          ["Check", "$RC = 15.5\\us$ is about 7 carrier periods of 2.2 µs, and it is below the limit of 17.1 µs."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: choose the time constant",
        top: [T("A detector works at $f_c = 455\\kHz$. The message has $W = 5\\kHz$, and $\\mu$ is at most 0.8. Which time constant suits it: 1 µs, 20 µs or 500 µs? Give the reason for each.")],
        answer: [EX([
          ["Given", "$f_c = 455\\kHz$, $W = 5\\kHz$, $\\mu = 0.8$; $RC$ = 1 µs, 20 µs or 500 µs"],
          ["Find", "the suitable $RC$, and why the other two fail"],
          ["Model", "$RC$ must be much longer than the carrier period $1/f_c$, and below the limit set by the message: 23.9 µs for these values (Example)."],
          ["Solve", "$1/f_c = 2.2\\us$. 1 µs is shorter than one period: large ripple. 20 µs is 9 periods and below 23.9 µs: suitable. 500 µs is far above 23.9 µs: diagonal clipping."],
          ["Check", "Only 20 µs lies between the carrier period and the limit of the message, so only 20 µs gives the message without ripple or clipping."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: what is wrong with the detector?",
        blocks: [
          Q("The output of an envelope detector follows the rising slopes of the message, but falls along straight lines on the falling slopes. What should be changed?", [
            "make $RC$ smaller", "make $RC$ larger", "raise $\\mu$", "use a faster diode",
          ], 0),
          Q("The output of an envelope detector has a strong component at the carrier frequency. What should be changed?", [
            "make $RC$ larger, below the limit", "make $RC$ smaller", "lower the carrier frequency", "remove the series capacitor",
          ], 0),
        ] },

      /* ---------------- 5. DSB-SC and coherent detection ---------------- */
      { kind: "concept", part: P5, title: "Double sideband, suppressed carrier",
        blocks: [
          T("<b>DSB-SC</b> (double sideband, suppressed carrier) sends the output of the product modulator of Chapter 3, without the carrier:"),
          M("s(t) = A_c\\,m(t)\\cos(2\\pi f_c t) \\;\\leftrightarrow\\; S(f) = \\frac{A_c}{2}\\big[M(f - f_c) + M(f + f_c)\\big]"),
          L([
            "Both sidebands are sent, so $B_T = 2W$, as in AM. There is no line at $f_c$.",
            "All the power is in the sidebands: $\\eta = 100$ %.",
            "The envelope is $|A_c\\,m(t)|$, not $m(t)$. Where $m(t)$ changes sign, the carrier phase changes by 180°. An envelope detector cannot be used.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "DSB-SC in time and frequency",
        blocks: [
          T("The message $m(t) = 0.5\\cos(2\\pi \\cdot 1000t) + 0.3\\cos(2\\pi \\cdot 2000t)$ on $f_c$ = 20 kHz. Dots: the phase reversals. There is no line at $f_c$."),
          W("amModes", { start: "dsb", fixed: true }),
        ] },

      { kind: "concept", part: P5, title: "Coherent detection and carrier errors",
        blocks: [
          T("The receiver multiplies $s(t)$ by a local carrier $\\cos(2\\pi f_c t + \\phi)$ and uses a low-pass filter. The output is"),
          M("y(t) = \\frac{A_c}{2}\\,m(t)\\cos\\phi"),
          L([
            "With $\\phi = 0$, the output is $A_c m(t)/2$, as in Chapter 3. A phase error makes the output smaller. At $\\phi = 90^\\circ$, the output is zero.",
            "A frequency error $\\Delta f$ gives $y(t) = (A_c/2)\\,m(t)\\cos(2\\pi \\Delta f\\,t)$. The output rises and falls $2\\Delta f$ times per second.",
            "So the local carrier must match the transmitter carrier. A <b>pilot carrier</b> or a phase-locked loop (PLL, Chapter 5) provides it.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "A phase error in the local carrier",
        blocks: [
          T("Dashed: the message. Solid: the detector output for a phase error $\\phi$ = 60°, scaled so that it equals the message when $\\phi$ = 0. The output is half as large."),
          W("cohErr", { phi: 60, fixed: true }),
        ] },

      { kind: "visual", part: P5, title: "A frequency error in the local carrier",
        blocks: [
          T("Solid: the detector output for a frequency error $\\Delta f$ = 25 Hz. The output rises and falls 50 times per second, which is $2\\Delta f$, so the sound fades in and out."),
          W("cohErr", { df: 25, fixed: true }),
        ] },

      { kind: "visual", part: P5, title: "Carrier errors together",
        blocks: [
          T("Dashed: the message. Solid: the output of a coherent detector for three phase errors and one frequency error."),
          W("cohErr", { all: [[0, 0], [60, 0], [90, 0], [0, 25]] }),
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

      { kind: "example", part: P5, title: "More examples: carrier errors",
        blocks: [EX([
          ["(a)", "$\\phi = 30^\\circ$: $\\cos 30^\\circ = 0.866$. The output amplitude is 13.4 % lower, which is $-1.25\\dB$."],
          ["(b)", "The output must stay within 1 dB of its largest value. $\\cos\\phi \\ge 10^{-1/20} = 0.891$, so the phase error must be at most $\\phi = 27.0^\\circ$."],
          ["(c)", "The local carrier is 20 Hz too high, and the message is a 1 kHz tone. The output $\\cos(2\\pi \\cdot 1000t)\\cos(2\\pi \\cdot 20t)$ contains 980 Hz and 1020 Hz."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P5, title: "Practice: a DSB-SC signal",
        top: [T("A message with $W = 6\\kHz$ is sent by DSB-SC at $f_c = 120\\kHz$. Find the band of $s(t)$ and $B_T$, and say whether the spectrum has a line at 120 kHz.")],
        answer: [EX([
          ["Given", "$W = 6\\kHz$, $f_c = 120\\kHz$, DSB-SC"],
          ["Find", "the band of $s(t)$, $B_T$, and the line at $f_c$"],
          ["Model", "The LSB is from $f_c - W$ to $f_c$, the USB from $f_c$ to $f_c + W$, and there is no carrier. $B_T = 2W$."],
          ["Solve", "Band: $120 - 6 = 114\\kHz$ to $120 + 6 = 126\\kHz$; $B_T = 2 \\times 6 = 12\\kHz$"],
          ["Check", "The bandwidth is the same as for AM. There is no line at 120 kHz, because the carrier is suppressed."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: how large a phase error?",
        top: [T("The local carrier of a coherent detector has a phase error of 40°. By how many decibels does the output fall? What is the largest phase error for a fall of at most 3 dB?")],
        answer: [EX([
          ["Given", "$\\phi = 40^\\circ$; the largest allowed fall is 3 dB"],
          ["Find", "the fall at 40° in dB, and the largest $\\phi$ for 3 dB"],
          ["Model", "The output amplitude is multiplied by $\\cos\\phi$. In decibels the change is $20\\log_{10}\\cos\\phi$."],
          ["Solve", "$\\cos 40^\\circ = 0.766$ and $20\\log_{10}0.766 = -2.31\\dB$; $\\cos\\phi \\ge 10^{-3/20} = 0.708$, so $\\phi \\le 44.9^\\circ$"],
          ["Check", "40° is inside the 3 dB limit. At about 45° the output power is half of its largest value."],
        ])] },

      { kind: "concept", part: P5, title: "Envelope or coherent detection?",
        blocks: [
          TB(["Detector", "Strengths", "Limits", "Used in"], [
            ["Envelope detector", "a diode, R and C; very cheap", "needs a full carrier and $\\mu \\le 1$", "broadcast and aircraft radios"],
            ["Coherent detector", "works for DSB-SC, SSB and VSB too", "needs an exact local carrier", "SSB radios, power line carrier"],
          ], { widths: [250, 300, 300, null], full: true }),
          T("Choose envelope detection when one transmitter serves many cheap receivers. Choose coherent detection when transmitter power or bandwidth must be saved, as with DSB-SC and SSB, or when the signal is weak."),
        ] },

      { kind: "practice", part: P5, title: "Practice: choose the detector",
        blocks: [
          Q("A cheap pocket radio must receive medium-wave broadcast stations. Which detector suits it?", [
            "an envelope detector", "a coherent detector with a PLL", "a coherent detector for each station", "no detector is needed",
          ], 0),
          Q("A receiver gets a DSB-SC signal but uses an envelope detector. What is the output?", [
            "$|m(t)|$, which is distorted", "the message without distortion", "zero", "only the carrier",
          ], 0),
        ] },

      /* ---------------- 6. SSB and VSB ---------------- */
      { kind: "concept", part: P6, title: "Single sideband",
        blocks: [L([
          "The two sidebands carry the same information: the LSB (lower sideband) is the mirror image of the USB (upper sideband).",
          "<b>Single sideband</b> (SSB) sends only one of them, the USB or the LSB. The carrier is also suppressed.",
          "$B_T = W$, half of AM and DSB-SC. All the power is in the one sideband.",
          "A filter removes one sideband from a DSB-SC signal. A coherent detector recovers the message; a small frequency error, such as 20 Hz, only shifts the pitch of a voice.",
          "SSB is used for voice in the HF (high frequency) band by ships, aircraft over the oceans and radio amateurs, and on power line carrier links (Section 7).",
        ])] },

      { kind: "visual", part: P6, title: "SSB in time and frequency",
        blocks: [
          T("The same message sent as the USB. Bottom: the spectrum; dashed: the sideband filter. The bandwidth is $W$ = 2 kHz, half of DSB-SC."),
          W("amModes", { start: "usb", fixed: true }),
        ] },

      { kind: "concept", part: P6, title: "Vestigial sideband",
        blocks: [L([
          "A video signal has important components near $f = 0$. There is no gap between its sidebands, so an SSB filter cannot separate them.",
          "<b>Vestigial sideband</b> (VSB) sends one sideband and a small part of the other, the <b>vestige</b>. The filter gain changes gradually around $f_c$.",
          "$B_T = W + f_v$, where $f_v$ is the width of the vestige.",
          "Analog TV used VSB for the picture: its bandwidth is a little more than SSB and much less than DSB.",
        ])] },

      { kind: "visual", part: P6, title: "AM, DSB-SC, SSB and VSB together",
        blocks: [
          T("One message sent with the four methods. Left: the waveform, scaled to the same height. Right: the spectrum."),
          W("amModes", { all: ["am", "dsb", "usb", "vsb"] }),
        ] },

      { kind: "example", part: P6, title: "Example: SSB of a two-tone message",
        top: [T("$m(t) = 2\\cos(2\\pi \\cdot 1000t) + \\cos(2\\pi \\cdot 3000t)$ is multiplied by $10\\cos(2\\pi \\cdot 50\\,000t)$, and a filter keeps the USB. Find the DSB-SC lines, $s_{\\text{USB}}(t)$ and its bandwidth.")],
        blocks: [EX([
          ["Given", "the tones 2 V at 1 kHz and 1 V at 3 kHz; $A_c = 10$, $f_c = 50\\kHz$"],
          ["Find", "the DSB-SC lines, the USB signal and $B_T$"],
          ["Model", "A tone $a\\cos(2\\pi f_m t)$ gives the amplitude $A_c a/2$ at $f_c - f_m$ and at $f_c + f_m$. The USB keeps $f_c + f_m$."],
          ["Solve", M(["\\text{DSB-SC: } 10\\V \\text{ at } 49 \\text{ and } 51\\kHz, \\quad 5\\V \\text{ at } 47 \\text{ and } 53\\kHz",
            "s_{\\text{USB}}(t) = 10\\cos(2\\pi \\cdot 51\\,000t) + 5\\cos(2\\pi \\cdot 53\\,000t), \\qquad B_T = 53 - 50 = 3\\kHz"])],
          ["Check", "The USB is from 50 kHz to 53 kHz, a bandwidth of $W = 3\\kHz$, half of the 6 kHz of DSB-SC."],
        ])] },

      { kind: "example", part: P6, title: "More examples: SSB and VSB bandwidth",
        blocks: [EX([
          ["(a)", "Speech from 300 Hz to 3400 Hz as the USB at 1 MHz: the signal is from 1000.3 kHz to 1003.4 kHz, so $B_T = 3.1\\kHz$."],
          ["(b)", "A message with $W = 5\\kHz$: AM and DSB-SC need 10 kHz, SSB needs 5 kHz, and VSB with $f_v = 1\\kHz$ needs 6 kHz."],
          ["(c)", "For the same power in one sideband, AM with $\\mu = 1$ sends $P_c + 2 \\times 0.25P_c = 1.5P_c$, but SSB sends only $0.25P_c$. The ratio is 6, which is $10\\log_{10}6 = 7.78\\dB$."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P6, title: "Practice: an SSB signal",
        top: [T("A radio amateur sends speech from 300 Hz to 2700 Hz as the LSB at $f_c = 3650\\kHz$. Find the band of the signal and $B_T$.")],
        answer: [EX([
          ["Given", "speech from 0.3 kHz to 2.7 kHz; the LSB; $f_c = 3650\\kHz$"],
          ["Find", "the band of the signal and $B_T$"],
          ["Model", "The LSB is the mirror image of the message below $f_c$: from $f_c - 2.7$ to $f_c - 0.3$ (in kHz)."],
          ["Solve", "$3650 - 2.7 = 3647.3\\kHz$ to $3650 - 0.3 = 3649.7\\kHz$; $B_T = 3649.7 - 3647.3 = 2.4\\kHz$"],
          ["Check", "The signal is all below $f_c$, and it is as wide as the speech band. DSB-SC would need 5.4 kHz."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: power saved by SSB",
        top: [T("An AM transmitter has $P_c = 100$ W and $\\mu = 0.8$. An SSB transmitter sends the same power as one AM sideband. Find the SSB power, and the power saved, in dB.")],
        answer: [EX([
          ["Given", "AM: $P_c = 100$ W, $\\mu = 0.8$; SSB with the power of one AM sideband"],
          ["Find", "the SSB power $P_{\\text{SSB}}$, and $P_T/P_{\\text{SSB}}$ in dB"],
          ["Model", "$P_{\\text{USB}} = \\mu^2 P_c/4$, $P_T = P_c(1 + \\mu^2/2)$, and a power ratio $r$ is $10\\log_{10}r$ dB"],
          ["Solve", "$P_{\\text{SSB}} = 0.64 \\times 100/4 = 16$ W; $P_T = 100 \\times 1.32 = 132$ W; $10\\log_{10}(132/16) = 10\\log_{10}8.25 = 9.16\\dB$"],
          ["Check", "The SSB transmitter needs about one eighth of the AM power for the same sideband power, and half the bandwidth."],
        ])] },

      /* ---------------- 7. Choosing an AM method ---------------- */
      { kind: "concept", part: P7, title: "Comparison of the AM methods",
        blocks: [
          TB(["Method", "Bandwidth", "Power", "Receiver", "Typical use"], [
            ["AM", "$2W$", "2/3 or more in the carrier", "envelope detector, cheap", "broadcasting, aircraft radio"],
            ["DSB-SC", "$2W$", "all in the sidebands", "coherent detector", "FM stereo ($L - R$ signal)"],
            ["SSB", "$W$", "all in one sideband", "coherent detector", "HF voice radio, power line carrier"],
            ["VSB", "$W + f_v$", "nearly all in the sidebands", "coherent detector", "analog TV picture"],
          ], { widths: [150, 170, 260, 260, null], full: true }),
          T("$W$ is the bandwidth of the message, and $f_v$ is the width of the vestige."),
        ] },

      { kind: "concept", part: P7, title: "Choosing an AM method",
        blocks: [L([
          "Choose <b>AM</b> when one transmitter serves very many cheap receivers, as in broadcasting. The extra carrier power is paid only at the transmitter.",
          "Choose <b>DSB-SC</b> when the carrier power must be saved but the bandwidth is not a problem, for example inside another system such as FM stereo.",
          "Choose <b>SSB</b> when both bandwidth and power are scarce, as on long-distance HF voice links and power line carrier links.",
          "Choose <b>VSB</b> when the message has important components near 0 Hz, such as video, and the bandwidth must still be small.",
        ])] },

      { kind: "concept", part: P7, title: "Power line carrier: SSB on the high-voltage line",
        blocks: [L([
          "<b>Power line carrier</b> (PLC) sends signals between substations over the high-voltage line itself, at about 30 kHz to 500 kHz.",
          "It carries speech, SCADA (supervisory control and data acquisition) data, and <b>teleprotection</b> signals between the protection relays at the two ends of a line.",
          "Analog PLC terminals use SSB in channels of 4 kHz or 2.5 kHz. Many links share the narrow band, so half the bandwidth gives twice as many channels.",
          "The line is noisy because of corona and switching, so all the transmitter power goes into the one sideband.",
        ])] },

      { kind: "visual", part: P7, title: "A power line carrier link",
        blocks: [
          T("A line trap blocks the carrier but passes the 50 Hz current. The coupling capacitor passes the carrier but keeps the 50 Hz high voltage away from the terminal."),
          W("plcLink"),
        ] },

      { kind: "visual", part: P7, title: "Line traps on a 110 kV line",
        cols: [
          [IMG("img/ch04/plc-line-traps.jpg", { w: 330, h: 440, alt: "Three line traps hanging in the phase conductors of a 110 kV pylon" })],
          [L([
            "Three line traps hang in the phase conductors of a 110 kV line, next to a substation.",
            "Each trap is a large coil that carries the full line current. A tuning unit inside it sets the band that it blocks.",
            "The coupling capacitors and the PLC terminals are in the switchyard of the substation.",
          ])],
        ], colw: [2, 3],
        src: [SRC("https://commons.wikimedia.org/wiki/File:Electricity_pylon_with_line_traps_and_optical_fiber_cable.jpg", "Den Siaopin, CC BY-SA 3.0")] },

      { kind: "example", part: P7, title: "Example: channels on a power line",
        top: [T("A utility may use 40 kHz to 500 kHz on its lines for power line carrier. How many channels of 4 kHz fit with SSB, and how many with DSB?")],
        blocks: [EX([
          ["Given", "the band from 40 kHz to 500 kHz; an SSB channel is 4 kHz wide"],
          ["Find", "the number of SSB channels and the number of DSB channels"],
          ["Model", "number of channels = width of the band / width of one channel. A DSB channel is twice as wide: 8 kHz."],
          ["Solve", "Band: $500 - 40 = 460\\kHz$. SSB: $460/4 = 115$ channels. DSB: $460/8 = 57.5$, so 57 channels."],
          ["Check", "SSB gives twice as many channels on the same line. This is the main reason that power line carrier uses SSB."],
        ])] },

      { kind: "example", part: P7, title: "More examples: channels on a power line",
        blocks: [EX([
          ["(a)", "With channels of 2.5 kHz in the same band: $460/2.5 = 184$ SSB channels, or $460/5 = 92$ DSB channels."],
          ["(b)", "Each link needs one channel in each direction. With 4 kHz SSB channels, $115/2 = 57.5$, so 57 two-way links fit."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P7, title: "Practice: channels on a power line",
        top: [T("A power line carrier band runs from 100 kHz to 500 kHz. How many SSB channels of 4 kHz fit, and how many DSB channels? How many two-way SSB links is this?")],
        answer: [EX([
          ["Given", "the band from 100 kHz to 500 kHz; SSB channel 4 kHz, DSB channel 8 kHz"],
          ["Find", "the numbers of SSB and DSB channels, and of two-way SSB links"],
          ["Model", "number of channels = width of the band / width of one channel; a two-way link needs two channels"],
          ["Solve", "$500 - 100 = 400\\kHz$; SSB: $400/4 = 100$ channels; DSB: $400/8 = 50$ channels; links: $100/2 = 50$"],
          ["Check", "SSB gives two times the channels of DSB. With SSB, 50 two-way links fit, as many as there are DSB channels."],
        ])] },

      { kind: "practice", part: P7, title: "Practice: choose the method (1)",
        blocks: [
          Q("A coast station talks with ships 2000 km away in the HF band. The ships have small transmitters, and the band is crowded. Which method suits the link?", [
            "AM", "DSB-SC", "SSB", "VSB",
          ], 2),
          Q("Which is NOT a reason that power line carrier uses SSB?", [
            "more channels fit in the band", "all the power is in one sideband", "a simple envelope detector", "less noise enters the narrow band",
          ], 2),
        ] },

      { kind: "practice", part: P7, title: "Practice: choose the method (2)",
        blocks: [
          Q("A utility must send teleprotection signals over its 230 kV line. Many other links already use the band from 30 kHz to 500 kHz. Which method suits it?", [
            "AM", "DSB-SC", "SSB", "VSB",
          ], 2),
          Q("A video signal has components from almost 0 Hz up to 4 MHz, and it must fit into a channel narrower than 8 MHz. Which method suits it?", [
            "AM", "DSB-SC", "SSB", "VSB",
          ], 3),
        ] },

      /* ---------------- 8. Superheterodyne receiver ---------------- */
      { kind: "concept", part: P8, title: "The superheterodyne receiver",
        blocks: [L([
          "A <b>superheterodyne receiver</b> moves every station to one fixed <b>intermediate frequency</b> (IF) before the detector.",
          "The <b>mixer</b> multiplies the RF (radio frequency) signal by a <b>local oscillator</b> (LO). Its output has the frequencies $f_{\\text{LO}} - f_{\\text{RF}}$ and $f_{\\text{LO}} + f_{\\text{RF}}$.",
          "Tuning sets $f_{\\text{LO}} = f_{\\text{RF}} + f_{\\text{IF}}$. The IF filter keeps only $f_{\\text{LO}} - f_{\\text{RF}} = f_{\\text{IF}}$.",
          "Most of the gain and the selectivity are in the IF amplifier, which is never retuned.",
          "Common values: $f_{\\text{IF}} = 455\\kHz$ for AM radio and $10.7\\MHz$ for FM radio.",
        ])] },

      { kind: "visual", part: P8, title: "Frequencies in a superheterodyne receiver",
        blocks: [
          T("Top: the blocks of an AM receiver with $f_{\\text{IF}}$ = 455 kHz. Bottom: the frequencies when it is tuned to 1080 kHz. Shaded: the MW (medium-wave) band. Dashed: the RF filter."),
          W("superhet", { f: 1080 }),
        ] },

      { kind: "concept", part: P8, title: "The image frequency",
        blocks: [
          T("A second RF frequency also gives $f_{\\text{IF}}$ at the mixer output. It is the <b>image frequency</b>:"),
          M("f_{\\text{image}} = f_{\\text{LO}} + f_{\\text{IF}} = f_{\\text{RF}} + 2f_{\\text{IF}}, \\qquad f_{\\text{image}} - f_{\\text{LO}} = f_{\\text{IF}}"),
          L([
            "A station at the image frequency passes the IF filter, and it is heard together with the wanted station.",
            "The RF filter before the mixer must remove the image, which is $2f_{\\text{IF}}$ above the wanted station.",
            "A higher IF moves the image further away, so it is easier to remove.",
          ]),
        ] },

      { kind: "example", part: P8, title: "Example: LO and image frequency",
        top: [T("An AM receiver with $f_{\\text{IF}} = 455\\kHz$ and the LO above the RF is tuned to a station at 1080 kHz. Find $f_{\\text{LO}}$ and the image frequency.")],
        blocks: [EX([
          ["Given", "$f_{\\text{RF}} = 1080\\kHz$, $f_{\\text{IF}} = 455\\kHz$, the LO above the RF"],
          ["Find", "$f_{\\text{LO}}$ and $f_{\\text{image}}$"],
          ["Model", "$f_{\\text{LO}} = f_{\\text{RF}} + f_{\\text{IF}}$ and $f_{\\text{image}} = f_{\\text{RF}} + 2f_{\\text{IF}}$"],
          ["Solve", M(["f_{\\text{LO}} = 1080 + 455 = 1535\\kHz",
            "f_{\\text{image}} = 1080 + 2 \\times 455 = 1990\\kHz"])],
          ["Check", "$1535 - 1080 = 455$ and $1990 - 1535 = 455$: both stations give the IF. This image is above the MW band."],
        ])] },

      { kind: "example", part: P8, title: "More examples: LO and image frequency",
        blocks: [EX([
          ["(a)", "FM, $f_{\\text{IF}} = 10.7\\MHz$, tuned to 98.5 MHz: $f_{\\text{LO}} = 109.2\\MHz$, and the image is $98.5 + 21.4 = 119.9\\MHz$, in the aircraft band."],
          ["(b)", "AM, $f_{\\text{IF}} = 455\\kHz$, LO above: a station at 1500 kHz is heard as an image. The receiver is tuned to $1500 - 910 = 590\\kHz$, with $f_{\\text{LO}} = 1045\\kHz$."],
          ["(c)", "With an IF of 10.7 MHz, a station at 1000 kHz would have its image at $1000 + 21\\,400 = 22\\,400\\kHz$, easy to remove. But a filter 9 kHz wide at 10.7 MHz needs $Q = 10\\,700/9 = 1190$, at 455 kHz only $Q = 51$. So AM radios use 455 kHz."],
        ], { labelw: 60 })] },

      { kind: "concept", part: P8, title: "Why broadcast receivers are superheterodyne",
        blocks: [
          TB(["Receiver", "Strengths", "Limits", "Used in"], [
            ["TRF (tuned radio frequency)", "no mixer, no image", "bandwidth changes with tuning", "early radios"],
            ["Superheterodyne", "same IF filter for every station", "image frequency", "broadcast radios, TV sets"],
          ], { widths: [250, 300, 300, null], full: true }),
          T("A TRF receiver tunes several LC filters together. An LC filter with a fixed Q that is 9 kHz wide at 531 kHz is 27 kHz wide at 1602 kHz. Choose a superheterodyne receiver when one receiver must tune many stations with the same selectivity."),
        ] },

      { kind: "practice", part: P8, title: "Practice: the image frequency",
        top: [T("An AM receiver with $f_{\\text{IF}} = 455\\kHz$ and the LO above the RF is tuned to 621 kHz. Find $f_{\\text{LO}}$ and the image frequency. Is the image inside the MW band?")],
        answer: [EX([
          ["Given", "$f_{\\text{RF}} = 621\\kHz$, $f_{\\text{IF}} = 455\\kHz$, the LO above the RF"],
          ["Find", "$f_{\\text{LO}}$, $f_{\\text{image}}$, and whether the image is between 531 kHz and 1602 kHz"],
          ["Model", "$f_{\\text{LO}} = f_{\\text{RF}} + f_{\\text{IF}}$ and $f_{\\text{image}} = f_{\\text{RF}} + 2f_{\\text{IF}}$"],
          ["Solve", "$f_{\\text{LO}} = 621 + 455 = 1076\\kHz$; $f_{\\text{image}} = 621 + 2 \\times 455 = 1531\\kHz$"],
          ["Check", "$1531 - 1076 = 455\\kHz$. The image is inside the MW band, so the RF filter must remove any station near 1531 kHz."],
        ])] },

      { kind: "practice", part: P8, title: "Practice: images of an FM receiver",
        top: [T("An FM receiver with $f_{\\text{IF}} = 10.7\\MHz$ and the LO above the RF covers 88 MHz to 108 MHz. Find the range of the LO and the range of the image frequencies. Can another FM station be an image?")],
        answer: [EX([
          ["Given", "$f_{\\text{RF}}$ from 88 MHz to 108 MHz, $f_{\\text{IF}} = 10.7\\MHz$, the LO above the RF"],
          ["Find", "the LO range, the image range, and whether an FM station can be an image"],
          ["Model", "$f_{\\text{LO}} = f_{\\text{RF}} + f_{\\text{IF}}$ and $f_{\\text{image}} = f_{\\text{RF}} + 2f_{\\text{IF}}$"],
          ["Solve", "LO: $88 + 10.7 = 98.7$ MHz to $108 + 10.7 = 118.7$ MHz; image: $88 + 21.4 = 109.4$ MHz to $108 + 21.4 = 129.4$ MHz"],
          ["Check", "Every image is above 108 MHz, so no FM station can be an image. Aircraft stations above 118 MHz can be, so the RF filter must remove them."],
        ])] },

      { kind: "practice", part: P8, title: "Practice: the IF and the image",
        blocks: [
          Q("FM receivers use an IF of 10.7 MHz, not 455 kHz. What is the main gain?", [
            "the image is 21.4 MHz away", "the LO needs no tuning", "it allows an envelope detector", "there is no image frequency",
          ], 0),
          Q("Which is NOT an advantage of a superheterodyne receiver?", [
            "the same selectivity for every station", "most gain at a fixed IF", "one tuning control", "no image frequency",
          ], 3),
        ] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P9, title: "Summary (1)",
        blocks: [L([
          "AM: $s(t) = [A_c + m(t)]\\cos(2\\pi f_c t)$. The envelope $A_c + m(t)$ has the shape of the message.",
          "The modulation index is $\\mu = A_m/A_c$. Transmitters keep $\\mu \\le 1$: overmodulation distorts the envelope and disturbs the next channels.",
          "The spectrum has the carrier at $f_c$ and two sidebands. $B_T = 2W$.",
          "$P_T = P_c(1 + \\mu^2/2)$. At most one third of the power is in the sidebands.",
          "An envelope detector is a diode with $R$ and $C$. $RC$ must be much longer than $1/f_c$ and short enough to avoid diagonal clipping.",
        ])] },

      { kind: "summary", part: P9, title: "Summary (2)",
        blocks: [L([
          "DSB-SC suppresses the carrier: $B_T = 2W$, all the power is in the sidebands, and a coherent detector is needed.",
          "A phase error $\\phi$ multiplies the output of a coherent detector by $\\cos\\phi$. A frequency error makes the output rise and fall.",
          "SSB sends one sideband: $B_T = W$. VSB sends one sideband and a vestige: $B_T = W + f_v$.",
          "Broadcasting uses AM for cheap receivers. HF voice links and power line carrier use SSB to save bandwidth and power.",
          "A superheterodyne receiver moves every station to a fixed IF. The RF filter must remove the image $f_{\\text{RF}} + 2f_{\\text{IF}}$.",
        ])] },

      { kind: "formulas", part: P9, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["AM signal", "$s(t) = [A_c + m(t)]\\cos(2\\pi f_c t)$"],
          ["Tone modulation", "$s(t) = A_c[1 + \\mu\\cos(2\\pi f_m t)]\\cos(2\\pi f_c t)$"],
          ["Modulation index", "$\\mu = A_m/A_c = (A_{\\max} - A_{\\min})/(A_{\\max} + A_{\\min})$"],
          ["Side frequencies", "$f_c - f_m$ and $f_c + f_m$, each with the amplitude $\\mu A_c/2$"],
          ["Bandwidth", "AM and DSB-SC: $2W$; SSB: $W$; VSB: $W + f_v$"],
        ], { widths: [320, null], full: true })] },

      { kind: "formulas", part: P9, title: "Key formulas (2)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Carrier power", "$P_c = A_c^2/(2R)$"],
          ["Sideband power", "$P_{\\text{USB}} = P_{\\text{LSB}} = \\mu^2 P_c/4$"],
          ["Total power", "$P_T = P_c(1 + \\mu^2/2)$; antenna current $I_T^2 = I_c^2(1 + \\mu^2/2)$"],
          ["Efficiency", "$\\eta = \\mu^2/(2 + \\mu^2)$"],
          ["Coherent detector", "$y(t) = (A_c/2)\\,m(t)\\cos\\phi$"],
          ["Superheterodyne", "$f_{\\text{LO}} = f_{\\text{RF}} + f_{\\text{IF}}$; image $f_{\\text{RF}} + 2f_{\\text{IF}}$"],
        ], { widths: [320, null], full: true })] },

      { kind: "terms", part: P9, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Envelope", "the curve through the peaks of the carrier; $A_c + m(t)$ in AM"],
          ["Modulation index", "$\\mu$, the amplitude change compared with $A_c$"],
          ["Sideband (USB, LSB)", "the copy of the message spectrum above (upper) or below (lower) $f_c$"],
          ["Envelope detector", "a diode and an RC circuit that recover the envelope"],
          ["Coherent detector", "a multiplier with a local carrier, and a low-pass filter"],
          ["DSB-SC", "double sideband, suppressed carrier: both sidebands, no carrier"],
          ["SSB", "single sideband: one sideband, no carrier"],
        ], { widths: [360, null], full: true })] },

      { kind: "terms", part: P9, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["VSB", "vestigial sideband: one sideband and part of the other"],
          ["Power line carrier (PLC)", "signals sent between substations over the high-voltage line"],
          ["Line trap", "a coil in the line that blocks the carrier and passes the 50 Hz current"],
          ["Local oscillator (LO)", "the oscillator that the mixer multiplies with the RF signal"],
          ["Intermediate frequency (IF)", "the fixed frequency of the IF amplifier"],
          ["Image frequency", "the second RF frequency that also gives the IF"],
        ], { widths: [400, null], full: true })] },

      { kind: "review", part: P9, title: "Review questions (1)",
        blocks: [
          Q("1. A station raises $\\mu$ from 0.5 to 1 and keeps the carrier power. What happens to the sideband power?", ["it doubles", "it becomes four times larger", "it stays the same", "it halves"], 1),
          Q("2. Which is NOT an advantage of SSB over AM?", ["half the bandwidth", "no power spent on a carrier", "a simpler and cheaper receiver", "less noise in a narrower band"], 2),
        ] },

      { kind: "review", part: P9, title: "Review questions (2)",
        blocks: [
          Q("3. A receiver with $f_{\\text{IF}} = 455\\kHz$ and the LO above the RF is tuned to 700 kHz. A second station is heard at the same time. Its frequency is most likely", ["245 kHz", "1155 kHz", "1610 kHz", "1855 kHz"], 2),
          Q("4. Which signal can be demodulated with an envelope detector?", ["AM with $\\mu = 0.8$", "AM with $\\mu = 1.3$", "DSB-SC", "SSB"], 0),
        ] },

      { kind: "review", part: P9, title: "Review questions (3)",
        blocks: [L([
          "Explain why the carrier of an AM signal carries no information, and why broadcasting still sends it.",
          "Explain what happens to the output of an envelope detector when $RC$ is too large, and how to correct it.",
          "$A_c = 20$ V, $\\mu = 0.5$, $f_m = 2\\kHz$, $f_c = 600\\kHz$, $R = 50$ Ω. Find the side lines, $B_T$, $P_T$, and the power of one side line in dBm.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "Its amplitude and frequency do not depend on $m(t)$. It lets every receiver use a cheap envelope detector.",
          "The output is cut off on the falling slopes (diagonal clipping). Make $R$ or $C$ smaller.",
          "$0.5 \\times 20/2 = 5$ V at 598 kHz and 602 kHz; $B_T = 4\\kHz$; $P_c = 400/100 = 4$ W, $P_T = 4.5$ W; one line $0.25$ W $= 24.0$ dBm",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P9, title: "Homework (1)",
        blocks: [L([
          "An AM signal has $f_c = 1.2\\MHz$ and a message from 50 Hz to 5 kHz. Find the ranges of the two sidebands and $B_T$.",
          "The envelope of an AM signal goes from 6 V to 24 V. Find $\\mu$, $A_c$ and $A_m$.",
          "$A_c = 25$ V, $R = 50$ Ω and $\\mu = 0.7$. Find $P_c$, the power of each sideband, $P_T$ and $\\eta$.",
        ], { ordered: true })],
        answer: [L([
          "LSB: $1200 - 5 = 1195$ kHz to 1199.95 kHz; USB: 1200.05 kHz to 1205 kHz; $B_T = 2W = 10\\kHz$",
          "$\\mu = 18/30 = 0.6$, $A_c = 30/2 = 15$ V, $A_m = 18/2 = 9$ V",
          "$P_c = 25^2/100 = 6.25$ W; each sideband $0.49 \\times 6.25/4 = 0.766$ W; $P_T = 7.78$ W; $\\eta = 1.53/7.78 = 19.7$ %",
        ], { ordered: true })] },

      { kind: "homework", part: P9, title: "Homework (2)",
        blocks: [L([
          "An SSB transmitter sends the USB of speech from 300 Hz to 2700 Hz at $f_c = 7.1\\MHz$. Find the band of the signal and $B_T$.",
          "A receiver with $f_{\\text{IF}} = 455\\kHz$ and the LO above the RF is tuned to 1215 kHz. Find $f_{\\text{LO}}$ and the image frequency.",
          "A utility plans a teleprotection link over a 115 kV line. Explain which AM method it should use, and why it needs line traps.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$7100 + 0.3 = 7100.3$ kHz to $7100 + 2.7 = 7102.7$ kHz; $B_T = 2.4\\kHz$",
          "$f_{\\text{LO}} = 1215 + 455 = 1670\\kHz$; image $1215 + 910 = 2125\\kHz$",
          "SSB: half the bandwidth, so more links fit, and all the power is in one sideband. Line traps keep the carrier out of the substation bus.",
        ], { ordered: true, start: 4 })] },

      { kind: "homework", part: P9, title: "Homework (3)",
        blocks: [L([
          "An AM transmitter has a carrier power of 40 dBm and $\\mu = 1$. Find the total power and the power of each sideband, in dBm.",
          "A coherent detector may lose at most 2 dB of output. Find the largest phase error of the local carrier.",
          "A DSB-SC signal carries the tones 300 Hz and 1 kHz. The local carrier of the receiver is 50 Hz too high. Find the frequencies at the detector output.",
        ], { ordered: true, start: 7 })],
        answer: [L([
          "$P_c = 10$ W; $P_T = 10 \\times 1.5 = 15$ W, which is 41.8 dBm; each sideband $10/4 = 2.5$ W, which is 34.0 dBm",
          "$\\cos\\phi \\ge 10^{-2/20} = 0.794$, so $\\phi \\le 37.4^\\circ$",
          "300 Hz gives $300 \\pm 50$: 250 Hz and 350 Hz; 1 kHz gives 950 Hz and 1050 Hz",
        ], { ordered: true, start: 7 })] },
    ],
  });
})();
