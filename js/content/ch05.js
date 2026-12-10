/* Chapter 5 - Angle Modulation */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Angle modulation", P2 = "Modulation index", P3 = "Spectrum and bandwidth", P4 = "FM transmitters",
    P5 = "FM receivers", P6 = "FM in practice", P7 = "Chapter review";

  App.registerChapter({
    id: "05", week: 5, title: "Angle Modulation",
    slides: [
      /* ---------------- 1. Angle modulation ---------------- */
      { kind: "concept", part: P1, title: "Angle modulation",
        blocks: [
          T("In <b>angle modulation</b>, the message $m(t)$ changes the angle of the carrier. The amplitude $A_c$ stays constant:"),
          M("s(t) = A_c\\cos\\big[2\\pi f_c t + \\phi(t)\\big]"),
          L([
            "$f_c$ is the carrier frequency in Hz. $\\phi(t)$ is the <b>phase</b> in rad: the part of the angle that the message changes.",
            "In <b>phase modulation</b> (PM), the phase $\\phi(t)$ follows $m(t)$.",
            "In <b>frequency modulation</b> (FM), the frequency follows $m(t)$.",
            "AM (amplitude modulation, Chapter 4) changes the amplitude instead.",
          ]),
        ] },

      { kind: "concept", part: P1, title: "Instantaneous frequency",
        blocks: [
          T("The <b>instantaneous frequency</b> $f_i(t)$ in Hz is the rate of change of the angle, divided by $2\\pi$:"),
          M("f_i(t) = f_c + \\frac{1}{2\\pi}\\frac{d\\phi(t)}{dt}"),
          L([
            "For a constant phase, $f_i(t) = f_c$: the plain carrier.",
            "A phase that grows with time raises the frequency. A phase that falls lowers the frequency.",
            "A PMU (phasor measurement unit) in a substation finds the grid frequency in the same way: from how fast the phase angle of the voltage phasor changes.",
          ]),
        ] },

      { kind: "concept", part: P1, title: "Phase modulation (PM)",
        blocks: [
          T("In PM, the phase is proportional to the message:"),
          M("s_{\\text{PM}}(t) = A_c\\cos\\big[2\\pi f_c t + k_p\\,m(t)\\big]"),
          L([
            "$k_p$ is the <b>phase sensitivity</b> in rad/V.",
            "The <b>peak phase deviation</b> is $\\Delta\\phi = k_p|m(t)|_{\\max}$ in rad.",
            "The frequency of PM is highest where $m(t)$ rises fastest, because there the phase grows fastest.",
          ]),
        ] },

      { kind: "concept", part: P1, title: "Frequency modulation (FM)",
        blocks: [
          T("In FM, the instantaneous frequency is the carrier frequency plus a part proportional to the message:"),
          M("f_i(t) = f_c + k_f\\,m(t)"),
          L([
            "$k_f$ is the <b>frequency sensitivity</b> in Hz/V.",
            "The <b>peak frequency deviation</b> is $\\Delta f = k_f|m(t)|_{\\max}$ in Hz. The frequency swings between $f_c - \\Delta f$ and $f_c + \\Delta f$.",
            "The frequency of FM is highest where $m(t)$ is largest.",
            "The amplitude $A_c$ does not change, so the transmitted power does not depend on the message.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "FM and PM of a tone",
        blocks: [
          T("The carrier is at 12 kHz. FM: $f_i$ is highest at the peaks of $m(t)$. PM: $f_i$ is highest where $m(t)$ rises fastest."),
          W("fmpm", { start: "tone", fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "FM and PM of a triangle wave",
        blocks: [
          T("FM: $f_i$ rises and falls with $m(t)$. PM: the phase changes at a constant rate on each slope, so there is one frequency on the rising slope and another on the falling slope."),
          W("fmpm", { start: "tri", fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "FM and PM of a square wave",
        blocks: [
          T("FM: one frequency for each level, as in FSK (frequency-shift keying). PM: the phase jumps by 180° at each step (red dots), as in PSK (phase-shift keying)."),
          W("fmpm", { start: "sq", fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "FM and PM of three messages",
        blocks: [
          T("One period of each message, with its FM signal and its PM signal on the same 12 kHz carrier."),
          W("fmpm", { all: true }),
        ] },

      { kind: "concept", part: P1, title: "FM and PM are related",
        blocks: [L([
          "The frequency is the rate of change of the phase. So FM of a message is PM of its integral, and PM of a message is FM of its derivative.",
          "An integrator before a phase modulator therefore makes FM. A differentiator before a frequency modulator makes PM.",
          "The modulated signal alone does not show whether it is FM or PM. The message must be known.",
          "FM and PM have the same rules for the spectrum and the bandwidth. Most of this chapter uses FM.",
        ])] },

      { kind: "example", part: P1, title: "Example: frequency deviation",
        top: [T("An FM transmitter has $f_c = 98.5\\MHz$ and $k_f = 15$ kHz/V. The message is $m(t) = 5\\cos(2\\pi \\cdot 1000t)$ V. Find $\\Delta f$ and the range of $f_i(t)$.")],
        blocks: [EX([
          ["Given", "$f_c = 98.5\\MHz$, $k_f = 15$ kHz/V, $|m(t)|_{\\max} = 5$ V"],
          ["Find", "the peak frequency deviation $\\Delta f$ and the range of $f_i(t)$"],
          ["Model", "$\\Delta f = k_f|m(t)|_{\\max}$, and $f_i$ swings from $f_c - \\Delta f$ to $f_c + \\Delta f$"],
          ["Solve", "$\\Delta f = 15 \\times 5 = 75\\kHz$. $f_i$ goes from $98.5 - 0.075 = 98.425\\MHz$ to $98.5 + 0.075 = 98.575\\MHz$."],
          ["Check", "75 kHz is the largest deviation used in FM broadcasting. It is less than 0.1 % of $f_c$."],
        ])] },

      { kind: "example", part: P1, title: "More examples: frequency deviation",
        blocks: [EX([
          ["(a)", "A square wave between −1 V and +1 V, $k_f = 25$ kHz/V and $f_c = 100\\MHz$: $\\Delta f = 25 \\times 1 = 25\\kHz$, so the two frequencies are 99.975 MHz and 100.025 MHz."],
          ["(b)", "A two-way radio needs $\\Delta f = 2.5\\kHz$, and $k_f = 5$ kHz/V. The peak message voltage is $2.5/5 = 0.5$ V."],
          ["(c)", "A PM transmitter has $k_p = 2$ rad/V and a peak message of 1.5 V: $\\Delta\\phi = 2 \\times 1.5 = 3$ rad, which is 172°."],
          ["(d)", "A PMU (phasor measurement unit) sees the phase angle of the grid voltage grow by 36° each second, which is 0.1 cycle per second. The frequency is $50 + 0.1 = 50.1\\Hz$."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P1, title: "Practice: frequency deviation",
        top: [T("An FM transmitter has $f_c = 10\\MHz$ and $k_f = 4$ kHz/V. The message is $m(t) = 3\\cos(2\\pi \\cdot 500t)$ V. Find $\\Delta f$ and the range of $f_i(t)$.")],
        answer: [EX([
          ["Given", "$f_c = 10\\MHz$, $k_f = 4$ kHz/V, $|m(t)|_{\\max} = 3$ V"],
          ["Find", "$\\Delta f$ and the range of $f_i(t)$"],
          ["Model", "$\\Delta f = k_f|m(t)|_{\\max}$; $f_i$ goes from $f_c - \\Delta f$ to $f_c + \\Delta f$"],
          ["Solve", "$\\Delta f = 4 \\times 3 = 12\\kHz$; $f_i$ goes from 9.988 MHz to 10.012 MHz"],
          ["Check", "The unit is hertz. In FM, the tone frequency, 500 Hz, does not change $\\Delta f$."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: frequency sensitivity",
        top: [T("A tone with a peak of 2 V makes an FM signal swing from 99.97 MHz to 100.03 MHz. Find $k_f$, and the deviation when the tone peak is 1.5 V.")],
        answer: [EX([
          ["Given", "$f_i$ from 99.97 MHz to 100.03 MHz at $A_m = 2$ V; the new $A_m = 1.5$ V"],
          ["Find", "$k_f$, and $\\Delta f$ at 1.5 V"],
          ["Model", "$\\Delta f$ is half the swing; $k_f = \\Delta f/A_m$; then $\\Delta f = k_f A_m$ for the new tone"],
          ["Solve", "$\\Delta f = (100.03 - 99.97)/2 = 0.03\\MHz = 30\\kHz$; $k_f = 30/2 = 15$ kHz/V; at 1.5 V, $\\Delta f = 15 \\times 1.5 = 22.5\\kHz$"],
          ["Check", "The unit of $k_f$ is kHz/V. A smaller message gives a smaller deviation around the same $f_c = 100\\MHz$."],
        ])] },

      /* ---------------- 2. Modulation index ---------------- */
      { kind: "concept", part: P2, title: "FM with one tone",
        blocks: [
          T("For the tone $m(t) = A_m\\cos(2\\pi f_m t)$, FM gives $\\Delta f = k_f A_m$ and the signal"),
          M("s(t) = A_c\\cos\\big[2\\pi f_c t + \\beta\\sin(2\\pi f_m t)\\big], \\qquad \\beta = \\frac{\\Delta f}{f_m}"),
          L([
            "$\\beta$ is the <b>modulation index</b>. It is the peak phase deviation in rad, and it has no unit.",
            "$\\Delta f$ depends only on the tone amplitude $A_m$. $\\beta$ depends on $A_m$ and on the tone frequency $f_m$.",
            "A large $\\beta$ means that the frequency swings far compared with the tone frequency.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "PM with one tone",
        blocks: [
          T("For the same tone, PM gives the phase $k_p A_m\\cos(2\\pi f_m t)$:"),
          M("s(t) = A_c\\cos\\big[2\\pi f_c t + \\beta\\cos(2\\pi f_m t)\\big], \\qquad \\beta = k_p A_m"),
          L([
            "In PM, $\\beta$ does not depend on the tone frequency $f_m$.",
            "In FM and in PM, the peak frequency deviation is $\\Delta f = \\beta f_m$.",
            "So in PM, a higher tone frequency gives a larger $\\Delta f$.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Tone FM: a 1 kHz tone",
        blocks: [
          T("Top: the instantaneous frequency swings 4 kHz above and below $f_c$ = 16 kHz, once each millisecond. Bottom: the FM signal."),
          W("fmTone", { df: 4, fm: 1, fixed: true }),
        ] },

      { kind: "visual", part: P2, title: "Tone FM: a 2 kHz tone",
        blocks: [
          T("The same deviation with a tone twice as fast. The frequency swings as far, but twice as often, so $\\beta$ is half as large."),
          W("fmTone", { df: 4, fm: 2, fixed: true }),
        ] },

      { kind: "visual", part: P2, title: "Two tones with the same deviation",
        blocks: [
          T("Orange: $f_i(t)$ for the 1 kHz tone, $\\beta = 4$. Purple: for the 2 kHz tone, $\\beta = 2$. Both swing between 12 kHz and 20 kHz."),
          W("fmTone", { df: 4, all: [1, 2] }),
        ] },

      { kind: "example", part: P2, title: "Example: the FM equation",
        top: [T("Write the FM signal for $A_c = 10$ V, $f_c = 90\\MHz$, a tone with $f_m = 3\\kHz$, and $\\Delta f = 15\\kHz$.")],
        blocks: [EX([
          ["Given", "$A_c = 10$ V, $f_c = 90\\MHz$, $f_m = 3\\kHz$, $\\Delta f = 15\\kHz$"],
          ["Find", "the modulation index $\\beta$ and $s(t)$"],
          ["Model", "$\\beta = \\Delta f/f_m$ and $s(t) = A_c\\cos[2\\pi f_c t + \\beta\\sin(2\\pi f_m t)]$"],
          ["Solve", M(["\\beta = \\frac{15}{3} = 5",
            "s(t) = 10\\cos\\big[2\\pi \\cdot 90 \\times 10^6\\, t + 5\\sin(2\\pi \\cdot 3000t)\\big]\\V"])],
          ["Check", "$\\beta$ has no unit. The frequency of $s(t)$ goes from 89.985 MHz to 90.015 MHz."],
        ])] },

      { kind: "example", part: P2, title: "More examples: modulation index",
        blocks: [EX([
          ["(a)", "FM broadcasting uses $\\Delta f = 75\\kHz$. For a 15 kHz tone, $\\beta = 75/15 = 5$. For a 1 kHz tone, $\\beta = 75$."],
          ["(b)", "$s(t) = 8\\cos[2\\pi \\cdot 10^8 t + 3\\sin(2\\pi \\cdot 2000t)]$ V is FM with $A_c = 8$ V, $f_c = 100\\MHz$, $\\beta = 3$ and $f_m = 2\\kHz$, so $\\Delta f = 3 \\times 2 = 6\\kHz$."],
          ["(c)", "PM with $k_p = 2.5$ rad/V and a tone of 2 V at 1.5 kHz: $\\beta = 2.5 \\times 2 = 5$ rad, and $\\Delta f = 5 \\times 1.5 = 7.5\\kHz$."],
          ["(d)", "A two-way radio with $\\Delta f = 2.5\\kHz$ and a 1 kHz tone has $\\beta = 2.5/1 = 2.5$."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P2, title: "Practice: modulation index",
        top: [T("The message $m(t) = 3\\cos(2\\pi \\cdot 5000t)$ V drives an FM transmitter with $k_f = 10$ kHz/V, $A_c = 4$ V and $f_c = 100\\MHz$. Find $\\beta$ and write $s(t)$.")],
        answer: [EX([
          ["Given", "$A_m = 3$ V, $f_m = 5\\kHz$, $k_f = 10$ kHz/V, $A_c = 4$ V, $f_c = 100\\MHz$"],
          ["Find", "$\\beta$ and $s(t)$"],
          ["Model", "$\\Delta f = k_f A_m$, $\\beta = \\Delta f/f_m$ and $s(t) = A_c\\cos[2\\pi f_c t + \\beta\\sin(2\\pi f_m t)]$"],
          ["Solve", "$\\Delta f = 10 \\times 3 = 30\\kHz$, $\\beta = 30/5 = 6$, $s(t) = 4\\cos[2\\pi \\cdot 10^8 t + 6\\sin(2\\pi \\cdot 5000t)]$ V"],
          ["Check", "$\\beta$ has no unit. The frequency swings from 99.97 MHz to 100.03 MHz."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: reading an FM signal",
        top: [T("An FM signal is $s(t) = 5\\cos[2\\pi \\cdot 1.2 \\times 10^8 t + 4\\sin(2\\pi \\cdot 2500t)]$ V. The message tone has a peak of 2 V. Find $\\Delta f$, $k_f$ and the range of $f_i(t)$.")],
        answer: [EX([
          ["Given", "$A_c = 5$ V, $f_c = 120\\MHz$, $\\beta = 4$, $f_m = 2.5\\kHz$, $A_m = 2$ V"],
          ["Find", "$\\Delta f$, $k_f$ and the range of $f_i(t)$"],
          ["Model", "$\\Delta f = \\beta f_m$, $k_f = \\Delta f/A_m$, and $f_i$ goes from $f_c - \\Delta f$ to $f_c + \\Delta f$"],
          ["Solve", "$\\Delta f = 4 \\times 2.5 = 10\\kHz$; $k_f = 10/2 = 5$ kHz/V; $f_i$ goes from 119.99 MHz to 120.01 MHz"],
          ["Check", "$\\beta$ is the number in front of the sine. It has no unit, so $\\beta f_m$ is in hertz."],
        ])] },

      { kind: "concept", part: P2, title: "FM and PM: the effect of the tone",
        blocks: [
          T("A change of the tone amplitude $A_m$ or of the tone frequency $f_m$ has a different effect in FM and in PM:"),
          TB(["", "FM", "PM"], [
            ["$\\Delta f$", "$k_f A_m$", "$k_p A_m f_m$"],
            ["$\\beta$", "$k_f A_m/f_m$", "$k_p A_m$"],
            ["$A_m$ doubles", "$\\Delta f$ and $\\beta$ double", "$\\Delta f$ and $\\beta$ double"],
            ["$f_m$ doubles", "$\\Delta f$ stays, $\\beta$ halves", "$\\Delta f$ doubles, $\\beta$ stays"],
          ], { widths: [260, null, null], full: true }),
        ] },

      { kind: "concept", part: P2, title: "Choosing FM or PM",
        blocks: [
          TB(["", "FM", "PM"], [
            ["The message sets", "the frequency", "the phase"],
            ["$\\Delta f$ for a faster tone", "stays the same", "grows with $f_m$"],
            ["Bandwidth for high tones", "about the same", "wider"],
            ["Digital form", "FSK (frequency-shift keying)", "PSK (phase-shift keying)"],
            ["Typical use", "FM broadcasting, two-way radio", "PSK for data: Wi-Fi, satellites"],
          ], { widths: [330, null, null], full: true }),
          T("Choose FM for analog speech and music, because its bandwidth does not grow with the message frequency. Choose PM mainly in its digital form, PSK, for data (Chapter 9)."),
        ] },

      { kind: "practice", part: P2, title: "Practice: choose FM or PM",
        blocks: [
          Q("A message has tones from 300 Hz to 3 kHz, all with the same amplitude. A PM transmitter gives $\\beta = 2$ for every tone. Which tone gives the largest $\\Delta f$?", [
            "300 Hz", "1 kHz", "3 kHz", "all the same",
          ], 2),
          Q("An FM and a PM transmitter both give $\\Delta f = 4\\kHz$ for a 1 kHz tone. The tone changes to 4 kHz with the same amplitude. Which signal now has $\\Delta f = 16\\kHz$?", [
            "the FM signal", "the PM signal", "both signals", "neither signal",
          ], 1),
        ] },

      /* ---------------- 3. Spectrum and bandwidth ---------------- */
      { kind: "concept", part: P3, title: "Narrowband FM",
        blocks: [L([
          "When $\\beta$ is small, below about 0.3, tone FM has only a carrier and one pair of side frequencies, at $f_c - f_m$ and $f_c + f_m$.",
          "Each side frequency has the amplitude $\\beta A_c/2$. This is <b>narrowband FM</b> (NBFM).",
          "The spectrum looks like AM, and the bandwidth is the same: $B_T = 2f_m$.",
          "The difference is the phase of the side frequencies. In AM they change the length of the carrier phasor. In NBFM they turn it.",
        ])] },

      { kind: "visual", part: P3, title: "AM phasors",
        blocks: [
          T("Purple: the carrier. Green: the two side-frequency phasors, which turn in opposite directions. Blue: their sum. In AM, the sum stays on the carrier line, so the amplitude changes."),
          W("nbfmPhasor", { mode: "am", fixed: true }),
        ] },

      { kind: "visual", part: P3, title: "Narrowband FM phasors",
        blocks: [
          T("In NBFM (narrowband FM), one side frequency has the opposite sign. The sum of the two is at 90° to the carrier, so the phase changes and the amplitude stays almost constant."),
          W("nbfmPhasor", { mode: "fm", fixed: true }),
        ] },

      { kind: "visual", part: P3, title: "AM and narrowband FM phasors together",
        blocks: [
          T("The same side frequencies in both. Left: in AM, the sum moves along the carrier line. Right: in NBFM, it moves at 90° to the carrier line."),
          W("nbfmPhasor", { all: true }),
        ] },

      { kind: "concept", part: P3, title: "Wideband FM",
        blocks: [L([
          "When $\\beta$ is larger than about 1, tone FM has many side frequencies, at $f_c \\pm f_m$, $f_c \\pm 2f_m$, $f_c \\pm 3f_m$ and so on. This is <b>wideband FM</b> (WBFM).",
          "The line at $f_c + nf_m$ has the amplitude $A_c|J_n(\\beta)|$. $J_n(\\beta)$ is a <b>Bessel function</b>: read its value from a table.",
          "The lines at $f_c + nf_m$ and $f_c - nf_m$ have the same amplitude.",
          "The lines with $n$ larger than $\\beta + 1$ are very small.",
        ])] },

      { kind: "concept", part: P3, title: "Carson's rule",
        blocks: [
          T("<b>Carson's rule</b> gives the bandwidth that holds about 98 % of the power of an FM signal:"),
          M("B_T \\approx 2(\\Delta f + f_m) = 2f_m(\\beta + 1)"),
          L([
            "For a message with the highest frequency $W$, $B_T \\approx 2(\\Delta f + W)$. The ratio $D = \\Delta f/W$ is the <b>deviation ratio</b>.",
            "NBFM (narrowband FM), $\\beta \\ll 1$: $B_T \\approx 2f_m$, the same as AM.",
            "WBFM (wideband FM), $\\beta \\gg 1$: $B_T \\approx 2\\Delta f$. The deviation sets the bandwidth.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "The spectrum of narrowband FM",
        blocks: [
          T("Tone FM with $\\beta = 0.25$. Line $n$ is at $f_c + nf_m$, and its height is $|J_n(\\beta)|$. Green: Carson's bandwidth. Only the carrier and one pair of lines are visible."),
          W("besselSpec", { beta: 0.25, fixed: true }),
        ] },

      { kind: "visual", part: P3, title: "The carrier null",
        blocks: [
          T("With $\\beta = 2.405$, the carrier line is zero, and all the power is in the side frequencies. This <b>carrier null</b> is used to measure $\\Delta f$."),
          W("besselSpec", { beta: 2.405, fixed: true }),
        ] },

      { kind: "visual", part: P3, title: "The spectrum of wideband FM",
        blocks: [
          T("With $\\beta = 5$, large lines reach $n = \\pm 6$. Some lines inside the band, such as $n = \\pm 2$, are small: the power moves between the lines as $\\beta$ changes."),
          W("besselSpec", { beta: 5, fixed: true }),
        ] },

      { kind: "visual", part: P3, title: "Narrowband and wideband FM together",
        blocks: [
          T("The same tone frequency with three values of $\\beta$. A larger $\\beta$ spreads the power over more lines and a wider band."),
          W("besselSpec", { all: [0.25, 2.405, 5] }),
        ] },

      { kind: "concept", part: P3, title: "Table of Bessel functions",
        blocks: [
          T("Values of $J_n(\\beta)$. A negative value means that the line has the phase 180°."),
          TB(["$\\beta$", "$J_0$", "$J_1$", "$J_2$", "$J_3$", "$J_4$", "$J_5$"], [
            ["0.25", "0.984", "0.124", "0.008", "0.000", "0.000", "0.000"],
            ["0.5", "0.938", "0.242", "0.031", "0.003", "0.000", "0.000"],
            ["1", "0.765", "0.440", "0.115", "0.020", "0.002", "0.000"],
            ["2", "0.224", "0.577", "0.353", "0.129", "0.034", "0.007"],
            ["2.405", "0", "0.519", "0.432", "0.199", "0.065", "0.016"],
            ["3", "−0.260", "0.339", "0.486", "0.309", "0.132", "0.043"],
            ["5", "−0.178", "−0.328", "0.047", "0.365", "0.391", "0.261"],
          ], { center: [0, 1, 2, 3, 4, 5, 6], full: true }),
        ] },

      { kind: "concept", part: P3, title: "Power of an FM signal",
        blocks: [
          T("The amplitude of an FM signal is always $A_c$, so its power in a resistance $R$ does not depend on the message:"),
          M("P_T = \\frac{A_c^2}{2R}"),
          L([
            "The modulation only moves power from the carrier to the side frequencies.",
            "The line $n$ has the power $J_n^2(\\beta)\\,P_T$.",
            "At the carrier null, $\\beta = 2.405$, all the power is in the side frequencies.",
          ]),
        ] },

      { kind: "example", part: P3, title: "Example: the lines of an FM spectrum",
        top: [T("Tone FM with $A_c = 10$ V, $\\beta = 2$ and $f_m = 5\\kHz$ is sent into $R = 50$ Ω. Find the amplitudes of the carrier and of the first three pairs of side frequencies, and the power in the carrier and in the side frequencies.")],
        blocks: [EX([
          ["Given", "$A_c = 10$ V, $\\beta = 2$, $f_m = 5\\kHz$, $R = 50$ Ω"],
          ["Find", "the line amplitudes for $n$ = 0 to 3, the carrier power and the side-frequency power"],
          ["Model", "Row $\\beta = 2$ of the Bessel table: 0.224, 0.577, 0.353, 0.129, times $A_c$. $P_T = A_c^2/(2R)$; the carrier has $J_0^2 P_T$, and the side frequencies have the rest."],
          ["Solve", "2.24 V at $f_c$; 5.77 V at $\\pm 5\\kHz$; 3.53 V at $\\pm 10\\kHz$; 1.29 V at $\\pm 15\\kHz$. $P_T = 10^2/100 = 1$ W; carrier $0.224^2 \\times 1 = 0.05$ W; side frequencies $1 - 0.05 = 0.95$ W."],
          ["Check", "95 % of the power is in the side frequencies, which carry the message. The total stays 1 W for every $\\beta$."],
        ])] },

      { kind: "example", part: P3, title: "More examples: the Bessel table",
        blocks: [EX([
          ["(a)", "$A_c = 10$ V and $\\beta = 0.5$: the carrier is $10 \\times 0.938 = 9.38$ V, the first pair 2.42 V, the second pair only 0.31 V. This is almost NBFM."],
          ["(b)", "A 2 kHz tone is raised until the carrier line disappears for the first time. Then $\\beta = 2.405$, so $\\Delta f = 2.405 \\times 2 = 4.81\\kHz$."],
          ["(c)", "$A_c = 20$ V into $R = 50$ Ω: $P_T = 20^2/(2 \\times 50) = 4$ W for every $\\beta$. At $\\beta = 2$, the carrier has $0.224^2 \\times 4 = 0.20$ W."],
          ["(d)", "$A_c = 20$ V and $\\beta = 1$: 15.3 V, 8.80 V, 2.30 V and 0.39 V for $n$ = 0 to 3."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P3, title: "Practice: the lines of an FM spectrum",
        top: [T("Tone FM with $A_c = 8$ V and $\\beta = 3$ is sent into $R = 50$ Ω. Find the amplitudes of the carrier and of the first two pairs of side frequencies, and the share of the power in the carrier.")],
        answer: [EX([
          ["Given", "$A_c = 8$ V, $\\beta = 3$, $R = 50$ Ω"],
          ["Find", "$A_c|J_n(3)|$ for $n$ = 0, 1 and 2, and the carrier power as a share of $P_T$"],
          ["Model", "Row $\\beta = 3$: $J_0 = -0.260$, $J_1 = 0.339$, $J_2 = 0.486$. $P_T = A_c^2/(2R)$, carrier $J_0^2 P_T$."],
          ["Solve", "2.08 V, 2.71 V, 3.89 V; $P_T = 8^2/100 = 0.64$ W; carrier $0.260^2 \\times 0.64 = 0.043$ W, which is 6.8 %"],
          ["Check", "$J_0$ is negative, so the carrier line has the phase 180°. More than 93 % of the power is in the side frequencies."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: the carrier null",
        top: [T("A 3 kHz tone drives an FM transmitter. As the tone is raised, the carrier line disappears for the first time at a peak of 1.2 V. Find $\\Delta f$ and $k_f$, and $\\beta$ for a peak of 2 V.")],
        answer: [EX([
          ["Given", "$f_m = 3\\kHz$; the first carrier null at $A_m = 1.2$ V; the new $A_m = 2$ V"],
          ["Find", "$\\Delta f$ and $k_f$ at the null, and $\\beta$ at 2 V"],
          ["Model", "At the first null, $\\beta = 2.405$, so $\\Delta f = 2.405 f_m$. Then $k_f = \\Delta f/A_m$ and $\\beta = k_f A_m/f_m$."],
          ["Solve", "$\\Delta f = 2.405 \\times 3 = 7.22\\kHz$; $k_f = 7.22/1.2 = 6.01$ kHz/V; at 2 V, $\\Delta f = 12.0\\kHz$ and $\\beta = 12.0/3 = 4.0$"],
          ["Check", "In FM, $\\beta$ grows in proportion to $A_m$: $2.405 \\times 2/1.2 = 4.0$."],
        ])] },

      { kind: "example", part: P3, title: "Example: Carson's rule",
        top: [T("An FM broadcasting transmitter has $k_f = 25$ kHz/V. The audio has a peak of 3 V and frequencies up to $W = 15\\kHz$. Find $\\Delta f$, the deviation ratio $D$ and the bandwidth $B_T$.")],
        blocks: [EX([
          ["Given", "$k_f = 25$ kHz/V, $|m(t)|_{\\max} = 3$ V, $W = 15\\kHz$"],
          ["Find", "$\\Delta f$, $D$ and $B_T$"],
          ["Model", "$\\Delta f = k_f|m(t)|_{\\max}$, $D = \\Delta f/W$ and Carson's rule $B_T \\approx 2(\\Delta f + W)$"],
          ["Solve", "$\\Delta f = 25 \\times 3 = 75\\kHz$; $D = 75/15 = 5$; $B_T = 2(75 + 15) = 180\\kHz$"],
          ["Check", "This is wideband FM. One station needs about 200 kHz, the space of about 20 AM stations of 9 kHz."],
        ])] },

      { kind: "example", part: P3, title: "More examples: Carson's rule",
        blocks: [EX([
          ["(a)", "$\\Delta f = 30\\kHz$ and $f_m = 10\\kHz$: $\\beta = 3$ and $B_T = 2(30 + 10) = 80\\kHz$."],
          ["(b)", "An older two-way radio in 25 kHz channels uses $\\Delta f = 5\\kHz$ and $W = 3\\kHz$: $B_T = 2(5 + 3) = 16\\kHz$."],
          ["(c)", "NBFM with $\\Delta f = 0.5\\kHz$ and $W = 3\\kHz$: $B_T = 2(0.5 + 3) = 7\\kHz$, close to $2W = 6\\kHz$."],
          ["(d)", "Analog TV sound in the United States used $\\Delta f = 25\\kHz$ and $W = 15\\kHz$: $B_T = 2(25 + 15) = 80\\kHz$."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P3, title: "Practice: a two-way radio channel",
        top: [T("The field crews of a power utility use two-way radios with $\\Delta f = 2.5\\kHz$ and speech up to 3 kHz. Each channel is 12.5 kHz wide. Does the FM signal fit in the channel?")],
        answer: [EX([
          ["Given", "$\\Delta f = 2.5\\kHz$, $W = 3\\kHz$, a channel 12.5 kHz wide"],
          ["Find", "$B_T$, and compare it with 12.5 kHz"],
          ["Model", "Carson's rule $B_T \\approx 2(\\Delta f + W)$"],
          ["Solve", "$B_T = 2(2.5 + 3) = 11\\kHz$, and 11 kHz < 12.5 kHz"],
          ["Check", "The signal fits. The 1.5 kHz left over is a guard band between neighbouring channels."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: the largest message for a channel",
        top: [T("An FM transmitter has $k_f = 5$ kHz/V and audio up to $W = 15\\kHz$. Its signal must fit in a channel 200 kHz wide. Find the largest peak message voltage.")],
        answer: [EX([
          ["Given", "$k_f = 5$ kHz/V, $W = 15\\kHz$, $B_T \\le 200\\kHz$"],
          ["Find", "the largest $|m(t)|_{\\max}$"],
          ["Model", "Carson's rule $B_T \\approx 2(\\Delta f + W)$ gives the largest $\\Delta f$; then $|m(t)|_{\\max} = \\Delta f/k_f$"],
          ["Solve", "$\\Delta f = 200/2 - 15 = 85\\kHz$; $|m(t)|_{\\max} = 85/5 = 17$ V"],
          ["Check", "With 17 V, $B_T = 2(85 + 15) = 200\\kHz$, exactly the channel. A larger message would spill into the next channel."],
        ])] },

      { kind: "concept", part: P3, title: "Narrowband or wideband FM?",
        blocks: [
          TB(["", "Narrowband FM", "Wideband FM"], [
            ["$\\beta$ or $D$", "below about 1", "well above 1, such as 5"],
            ["Bandwidth", "about $2W$: 11 kHz for speech", "about $2\\Delta f$: 180 kHz for music"],
            ["Noise", "somewhat better than AM", "much better than AM"],
            ["Channels in 1 MHz", "80 channels of 12.5 kHz", "5 stations of 200 kHz"],
            ["Typical use", "two-way radio, utility data radio", "FM broadcasting, wireless microphones"],
          ], { widths: [300, null, null], full: true }),
          T("Choose narrowband FM when many users must share a band and speech quality is enough. Choose wideband FM when sound quality matters and the band has room."),
        ] },

      { kind: "practice", part: P3, title: "Practice: choose NBFM or WBFM",
        blocks: [
          Q("A utility needs 40 voice channels for its field crews, and it has 0.5 MHz of spectrum. Which kind of FM suits it?", [
            "narrowband FM in 12.5 kHz channels", "wideband FM with $\\Delta f = 75\\kHz$", "wideband FM with $\\Delta f = 25\\kHz$", "no kind of FM",
          ], 0),
          Q("A concert hall needs wireless microphones for music, and the band has room for channels 200 kHz wide. Which kind of FM suits it?", [
            "narrowband FM", "wideband FM", "either: the sound is the same", "no kind of FM",
          ], 1),
        ] },

      /* ---------------- 4. FM transmitters ---------------- */
      { kind: "concept", part: P4, title: "Direct FM: the VCO",
        blocks: [L([
          "A <b>voltage-controlled oscillator</b> (VCO) makes FM directly: the message voltage sets its frequency.",
          "In an LC oscillator, a <b>varactor diode</b> forms part of the capacitance. Its capacitance changes with the voltage across it, so the frequency follows $m(t)$.",
          "A large $\\Delta f$ is easy to get, but an LC oscillator drifts with temperature.",
          "A <b>phase-locked loop</b> (PLL) therefore compares the average frequency with a crystal oscillator and corrects it slowly. It does not follow the fast message.",
        ])] },

      { kind: "concept", part: P4, title: "Indirect FM: the Armstrong method",
        blocks: [L([
          "A crystal oscillator gives a very stable carrier, but its frequency can be changed only a little.",
          "The <b>Armstrong method</b> first makes narrowband FM (NBFM) with an integrator and a phase modulator, driven by a crystal oscillator.",
          "<b>Frequency multipliers</b> then raise $\\Delta f$: a multiplier $\\times n$ changes $f_c$ to $nf_c$ and $\\Delta f$ to $n\\Delta f$.",
          "A <b>mixer</b> with a local oscillator (LO) moves $f_c$ to $f_c - f_{\\text{LO}}$ and does not change $\\Delta f$. It sets the final carrier frequency.",
        ])] },

      { kind: "visual", part: P4, title: "The Armstrong FM transmitter",
        blocks: [
          T("NB PM: the narrowband phase modulator. The values give $f_c$ and $\\Delta f$ at the points A to D: the multipliers raise both, and the mixer changes only $f_c$."),
          W("armstrong"),
        ] },

      { kind: "example", part: P4, title: "Example: an Armstrong transmitter",
        top: [T("An Armstrong transmitter makes NBFM at 100 kHz with $\\Delta f = 15\\Hz$. It has a multiplier ×50, a mixer and a multiplier ×100. Find the LO frequency for $f_c = 96\\MHz$, and the final $\\Delta f$.")],
        blocks: [EX([
          ["Given", "NBFM at 100 kHz with $\\Delta f = 15\\Hz$; multipliers ×50 and ×100; the final $f_c = 96\\MHz$"],
          ["Find", "$f_{\\text{LO}}$ (the mixer gives the difference frequency) and the final $\\Delta f$"],
          ["Model", "Work backwards: the mixer output is $96/100\\MHz$ and the mixer input is $50 \\times 100\\kHz$. $\\Delta f$ is multiplied by $50 \\times 100$."],
          ["Solve", M(["5\\MHz - f_{\\text{LO}} = \\frac{96}{100}\\MHz = 0.96\\MHz \\quad\\Rightarrow\\quad f_{\\text{LO}} = 4.04\\MHz",
            "\\Delta f = 15 \\times 50 \\times 100 = 75\\,000\\Hz = 75\\kHz"])],
          ["Check", "Only the LO sets the final carrier. The mixer does not change $\\Delta f$, so $\\Delta f$ stays 75 kHz."],
        ])] },

      { kind: "example", part: P4, title: "More examples: multipliers and mixers",
        blocks: [EX([
          ["(a)", "15 MHz with $\\Delta f = 2\\kHz$ through a tripler and a doubler, $\\times 6$ in total: 90 MHz with $\\Delta f = 12\\kHz$."],
          ["(b)", "5 MHz with $\\Delta f = 500\\Hz$ through $\\times 20$: 100 MHz and 10 kHz. A mixer with $f_{\\text{LO}} = 92\\MHz$ then gives 8 MHz, still with 10 kHz."],
          ["(c)", "NBFM with $\\Delta f = 25\\Hz$ must reach 75 kHz. The total multiplication is $75\\,000/25 = 3000$."],
          ["(d)", "A receiver mixes a station at 98 MHz down to 10.7 MHz. Its $\\Delta f$ stays 75 kHz."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P4, title: "Practice: an Armstrong transmitter",
        top: [T("An Armstrong transmitter makes NBFM at 200 kHz with $\\Delta f = 12.5\\Hz$. It has a multiplier ×75, then a mixer with $f_{\\text{LO}} = 13.8\\MHz$ (difference frequency), then a multiplier ×80. Find $f_c$ and $\\Delta f$ at the output.")],
        answer: [EX([
          ["Given", "200 kHz with $\\Delta f = 12.5\\Hz$; ×75; $f_{\\text{LO}} = 13.8\\MHz$; ×80"],
          ["Find", "$f_c$ and $\\Delta f$ at the output"],
          ["Model", "A multiplier ×n multiplies $f_c$ and $\\Delta f$. The mixer subtracts $f_{\\text{LO}}$ from $f_c$ only."],
          ["Solve", "After ×75: 15 MHz and 937.5 Hz. After the mixer: $15 - 13.8 = 1.2\\MHz$. After ×80: $f_c = 96\\MHz$, $\\Delta f = 75\\kHz$."],
          ["Check", "$\\Delta f = 12.5 \\times 75 \\times 80 = 75\\,000\\Hz$, the deviation of FM broadcasting."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: design an Armstrong transmitter",
        top: [T("NBFM at 200 kHz with $\\Delta f = 25\\Hz$ goes through a multiplier ×60, a mixer (difference frequency) and a second multiplier. The output must be at 98 MHz with $\\Delta f = 75\\kHz$. Find the second multiplier and $f_{\\text{LO}}$.")],
        answer: [EX([
          ["Given", "200 kHz with $\\Delta f = 25\\Hz$; ×60; the output at 98 MHz with 75 kHz"],
          ["Find", "the second multiplier $n_2$ and $f_{\\text{LO}}$"],
          ["Model", "Only the multipliers change $\\Delta f$: $60 \\times n_2 = 75\\,000/25$. Work backwards for the mixer: output $98\\MHz/n_2$, input $60 \\times 200\\kHz$."],
          ["Solve", "$60 \\times n_2 = 3000$, so $n_2 = 50$. The mixer output is $98/50 = 1.96\\MHz$ and its input 12 MHz, so $f_{\\text{LO}} = 12 - 1.96 = 10.04\\MHz$."],
          ["Check", "$25 \\times 60 \\times 50 = 75\\,000\\Hz$, and $1.96 \\times 50 = 98\\MHz$."],
        ])] },

      { kind: "concept", part: P4, title: "Direct or indirect FM?",
        blocks: [
          TB(["", "Direct FM (VCO)", "Indirect FM (Armstrong)"], [
            ["Carrier stability", "drifts, unless a PLL locks it to a crystal", "as stable as the crystal"],
            ["Large $\\Delta f$", "easy", "needs a multiplication of about 3000"],
            ["Circuit", "one oscillator and a PLL", "many multiplier and mixer stages"],
            ["Typical use", "most FM transmitters today", "older broadcasting transmitters"],
          ], { widths: [250, null, null], full: true }),
          T("Choose direct FM with a PLL (phase-locked loop) for a new design: it has few stages, and the PLL holds the carrier to a crystal."),
        ] },

      { kind: "practice", part: P4, title: "Practice: choose the FM transmitter",
        blocks: [
          Q("The VCO of a transmitter drifts by 2 kHz as it warms up. What keeps its carrier frequency stable?", [
            "a PLL that compares it with a crystal", "a frequency multiplier", "a limiter", "a larger $\\Delta f$",
          ], 0),
          Q("Why does the Armstrong method make NBFM first and then multiply, instead of making $\\Delta f = 75\\kHz$ at once?", [
            "NBFM needs less power", "the multipliers remove noise", "a crystal can swing only a little", "a mixer cannot pass wideband FM",
          ], 2),
        ] },

      /* ---------------- 5. FM receivers ---------------- */
      { kind: "concept", part: P5, title: "The FM receiver",
        blocks: [L([
          "An FM receiver is a superheterodyne receiver (Chapter 4). Its mixer moves every station to the intermediate frequency (IF), 10.7 MHz for FM broadcasting. $\\Delta f$ does not change.",
          "A <b>limiter</b> clips the IF signal to a constant amplitude. It removes the amplitude changes caused by noise and fading.",
          "The <b>demodulator</b> gives an output proportional to $f_i(t) - f_c = k_f m(t)$: the message.",
          "Three demodulators are common: the <b>discriminator</b>, the <b>zero-crossing detector</b> and the <b>phase-locked loop</b> (PLL).",
        ])] },

      { kind: "visual", part: P5, title: "Discriminator, step 1: the limiter",
        blocks: [
          T("Top: the received FM signal. Noise and fading change its amplitude. Bottom: after the limiter and a band-pass filter, the amplitude is constant, and the frequency is unchanged."),
          W("discrim", { step: "lim" }),
        ] },

      { kind: "visual", part: P5, title: "Discriminator, step 2: the differentiator",
        blocks: [
          T("The differentiator multiplies the amplitude by $2\\pi f_i(t)$. Its output is an AM signal: the envelope (dashed) follows $f_i(t)$."),
          W("discrim", { step: "diff" }),
        ] },

      { kind: "visual", part: P5, title: "Discriminator, step 3: the envelope detector",
        blocks: [
          T("An envelope detector recovers the envelope, and a capacitor removes its DC part. The output is the message $m(t)$."),
          W("discrim", { step: "env" }),
        ] },

      { kind: "visual", part: P5, title: "The zero-crossing detector",
        blocks: [
          T("Top: a dot marks each upward zero crossing, one in each cycle. Bottom: a pulse of fixed width starts at each crossing, and their average (green) follows $f_i(t)$ (dashed)."),
          W("zeroCross"),
        ] },

      { kind: "concept", part: P5, title: "The phase-locked loop",
        blocks: [
          T("A phase-locked loop (PLL) is a feedback loop with three parts:"),
          L([
            "The <b>phase detector</b> gives a voltage that depends on the phase difference between the input and the VCO (voltage-controlled oscillator).",
            "The <b>loop filter</b> removes the high frequencies and gives the control voltage $v(t)$.",
            "The <b>VCO</b> changes its frequency with $v(t)$. When the loop is <b>locked</b>, the VCO frequency equals $f_i(t)$, so $v(t)$ follows the message.",
            "A grid-tied inverter for solar panels or batteries uses a PLL in the same way, to follow the phase and the frequency of the grid voltage.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "The PLL demodulator",
        blocks: [
          T("Dashed: the frequency change of the input, $f_i(t) - f_c$, for $\\Delta f$ = 2 kHz. Green: the frequency change of the VCO, set by $v(t)$. The loop is locked, so the two curves overlap."),
          W("pllTrack", { K: 10, fixed: true }),
        ] },

      { kind: "example", part: P5, title: "Example: the PLL demodulator",
        top: [T("An FM receiver has the intermediate frequency $f_{\\text{IF}} = 10.7\\MHz$. Its PLL has $f_0 = 10.7\\MHz$ and $k_v = 50$ kHz/V. Find the peak control voltage for $\\Delta f = 75\\kHz$, and $v$ when the input is at 10.73 MHz.")],
        blocks: [EX([
          ["Given", "$f_0 = 10.7\\MHz$, $k_v = 50$ kHz/V, $\\Delta f = 75\\kHz$"],
          ["Find", "the peak of $v(t)$, and $v$ at $f_i = 10.73\\MHz$"],
          ["Model", "$k_v$ is the gain of the VCO in kHz/V. When the loop is locked, $f_0 + k_v v = f_i$, so $v = (f_i - f_0)/k_v$."],
          ["Solve", "$v_{\\max} = 75/50 = 1.5$ V. At 10.73 MHz, $f_i - f_0 = 30\\kHz$, so $v = 30/50 = 0.6$ V."],
          ["Check", "The output is 20 mV for each kHz of frequency change, as long as the loop stays locked."],
        ])] },

      { kind: "example", part: P5, title: "More examples: demodulator output",
        blocks: [EX([
          ["(a)", "A discriminator gives 10 mV for each kHz of frequency change. For $\\Delta f = 75\\kHz$, the peak output is $75 \\times 10 = 750$ mV."],
          ["(b)", "The same discriminator gives a peak of 0.3 V, so $\\Delta f = 300/10 = 30\\kHz$."],
          ["(c)", "A locked PLL has $f_0 = 455\\kHz$ and $k_v = 20$ kHz/V. A control voltage of 0.4 V means $f_i = 455 + 20 \\times 0.4 = 463\\kHz$."],
          ["(d)", "A PLL with $k_v = 25$ kHz/V follows $\\Delta f = 75\\kHz$, so its control voltage swings between −3 V and +3 V."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P5, title: "Practice: the discriminator output",
        top: [T("A discriminator gives 8 mV for each kHz of frequency change. Its output is a 2 kHz tone with a peak of 0.4 V. Find $\\Delta f$, $\\beta$ and $B_T$.")],
        answer: [EX([
          ["Given", "8 mV per kHz, a peak output of 0.4 V, $f_m = 2\\kHz$"],
          ["Find", "$\\Delta f$, $\\beta$ and $B_T$"],
          ["Model", "$\\Delta f$ = peak output / sensitivity; $\\beta = \\Delta f/f_m$; Carson's rule $B_T \\approx 2(\\Delta f + f_m)$"],
          ["Solve", "$\\Delta f = 400/8 = 50\\kHz$; $\\beta = 50/2 = 25$; $B_T = 2(50 + 2) = 104\\kHz$"],
          ["Check", "$\\beta = 25$ is wideband FM, so $B_T$ is close to $2\\Delta f = 100\\kHz$."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: the PLL output",
        top: [T("The control voltage of a locked PLL demodulator has a peak of 1.2 V, and $k_v = 50$ kHz/V. The audio reaches 15 kHz. Find $\\Delta f$ and the bandwidth of the FM signal.")],
        answer: [EX([
          ["Given", "$v_{\\max} = 1.2$ V, $k_v = 50$ kHz/V, $W = 15\\kHz$"],
          ["Find", "$\\Delta f$ and $B_T$"],
          ["Model", "$\\Delta f = k_v v_{\\max}$; Carson's rule $B_T \\approx 2(\\Delta f + W)$"],
          ["Solve", "$\\Delta f = 50 \\times 1.2 = 60\\kHz$; $B_T = 2(60 + 15) = 150\\kHz$"],
          ["Check", "60 kHz is less than the 75 kHz limit of FM broadcasting, so the signal fits in a broadcasting channel."],
        ])] },

      { kind: "concept", part: P5, title: "Choosing the FM demodulator",
        blocks: [
          TB(["Demodulator", "Strengths", "Limits", "Used in"], [
            ["Discriminator", "simple, low cost", "needs a good limiter; its tuned circuit drifts", "low-cost broadcast receivers"],
            ["Zero-crossing detector", "very linear; no tuned circuit", "needs a low carrier frequency or IF", "frequency meters, grid frequency relays"],
            ["PLL", "works with weaker signals; one IC (integrated circuit)", "must stay locked", "receivers for weak signals"],
          ], { widths: [230, 290, 300, null], full: true }),
          T("Choose a discriminator for a simple receiver, a PLL for weak signals, and a zero-crossing detector for the measurement of frequency."),
        ] },

      { kind: "practice", part: P5, title: "Practice: FM receivers",
        blocks: [
          Q("A car drives under a bridge. The FM signal becomes 6 dB weaker for a moment, but it stays strong enough for good reception. What does the listener hear?", [
            "no change: the limiter removes it", "the sound becomes 6 dB quieter", "the pitch of the sound falls", "a short silence",
          ], 0),
          Q("A receiver must demodulate very weak FM signals from a satellite. Which demodulator suits it best?", [
            "a slope detector", "a zero-crossing detector", "a PLL", "an envelope detector",
          ], 2),
        ] },

      /* ---------------- 6. FM in practice ---------------- */
      { kind: "concept", part: P6, title: "FM and noise",
        blocks: [L([
          "Noise adds amplitude changes and small phase changes to the received FM signal. The limiter removes the amplitude changes.",
          "When the signal is strong, the phase changes are small, so the output noise is small.",
          "Above a <b>threshold</b>, the output signal-to-noise ratio (SNR) grows with $\\beta^2$: doubling $\\Delta f$ gives about 6 dB more SNR, but needs about twice the bandwidth.",
          "Below the threshold, a carrier-to-noise ratio (CNR) of about 10 dB, clicks appear and the output SNR falls quickly.",
          "<b>Capture effect</b>: of two FM signals on one frequency, the receiver gives only the stronger one.",
        ])] },

      { kind: "concept", part: P6, title: "Trading bandwidth for SNR",
        blocks: [
          T("Above the threshold, with the same received power, noise and audio bandwidth $W$, the output SNR grows with the square of the deviation:"),
          M("\\frac{\\text{SNR}_2}{\\text{SNR}_1} = \\left(\\frac{\\Delta f_2}{\\Delta f_1}\\right)^2, \\qquad \\text{gain in dB} = 20\\log_{10}\\frac{\\Delta f_2}{\\Delta f_1}"),
          L([
            "Doubling $\\Delta f$ gives $20\\log_{10}2 = 6$ dB more SNR.",
            "The price is bandwidth: Carson's rule gives $B_T \\approx 2(\\Delta f + W)$.",
            "A wider band also lets in more noise, so the carrier-to-noise ratio falls and the signal reaches the threshold sooner.",
          ]),
        ] },

      { kind: "example", part: P6, title: "Example: trading bandwidth for SNR",
        top: [T("An FM link with audio up to $W = 15\\kHz$ has an output SNR of 35 dB with $\\Delta f = 25\\kHz$. The deviation is raised to 75 kHz with the same received power. Find the new SNR and both bandwidths.")],
        blocks: [EX([
          ["Given", "$W = 15\\kHz$; 35 dB at $\\Delta f_1 = 25\\kHz$; $\\Delta f_2 = 75\\kHz$"],
          ["Find", "the new output SNR, and $B_T$ before and after"],
          ["Model", "gain $= 20\\log_{10}(\\Delta f_2/\\Delta f_1)$ dB; Carson's rule $B_T \\approx 2(\\Delta f + W)$"],
          ["Solve", "gain $= 20\\log_{10}3 = 9.5$ dB, so the SNR is $35 + 9.5 = 44.5$ dB. $B_T$ grows from $2(25 + 15) = 80\\kHz$ to $2(75 + 15) = 180\\kHz$."],
          ["Check", "9.5 dB more SNR costs 2.25 times the bandwidth. This trade is why FM broadcasting uses $\\Delta f = 75\\kHz$."],
        ])] },

      { kind: "example", part: P6, title: "More examples: bandwidth and SNR",
        blocks: [EX([
          ["(a)", "A two-way radio with $W = 3\\kHz$ raises $\\Delta f$ from 2.5 kHz to 5 kHz: 6.0 dB more SNR, and $B_T$ grows from 11 kHz to 16 kHz."],
          ["(b)", "A utility moves its radios from 25 kHz to 12.5 kHz channels and halves $\\Delta f$ from 5 kHz to 2.5 kHz. The SNR falls by $20\\log_{10}2 = 6.0$ dB."],
          ["(c)", "An SNR gain of 12 dB needs $\\Delta f_2/\\Delta f_1 = 10^{12/20} = 3.98$, about four times the deviation."],
          ["(d)", "An SNR of 30 dB is the power ratio $10^{30/10} = 1000$. Doubling $\\Delta f$ multiplies it by 4, to 4000, which is 36 dB."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P6, title: "Practice: a wider deviation",
        top: [T("An FM link with audio up to $W = 15\\kHz$ has an output SNR of 40 dB with $\\Delta f = 25\\kHz$. The deviation is raised to 50 kHz with the same received power. Find the new SNR and the new $B_T$.")],
        answer: [EX([
          ["Given", "$W = 15\\kHz$; 40 dB at $\\Delta f_1 = 25\\kHz$; $\\Delta f_2 = 50\\kHz$"],
          ["Find", "the new output SNR and $B_T$"],
          ["Model", "gain $= 20\\log_{10}(\\Delta f_2/\\Delta f_1)$ dB; $B_T \\approx 2(\\Delta f + W)$"],
          ["Solve", "gain $= 20\\log_{10}2 = 6.0$ dB, so the SNR is 46.0 dB; $B_T$ grows from 80 kHz to $2(50 + 15) = 130\\kHz$"],
          ["Check", "Twice the deviation gives four times the SNR power ratio, but needs 1.6 times the bandwidth."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: the deviation for a target SNR",
        top: [T("A two-way radio with $\\Delta f = 5\\kHz$ and speech up to $W = 3\\kHz$ needs 12 dB more output SNR. Find the new $\\Delta f$ and $B_T$. Does the signal still fit in a 25 kHz channel?")],
        answer: [EX([
          ["Given", "$\\Delta f_1 = 5\\kHz$, $W = 3\\kHz$, a gain of 12 dB, a channel 25 kHz wide"],
          ["Find", "$\\Delta f_2$ and $B_T$, and compare $B_T$ with 25 kHz"],
          ["Model", "$\\Delta f_2/\\Delta f_1 = 10^{\\text{gain}/20}$; Carson's rule $B_T \\approx 2(\\Delta f + W)$"],
          ["Solve", "$\\Delta f_2 = 5 \\times 10^{12/20} = 5 \\times 3.98 = 19.9\\kHz$; $B_T = 2(19.9 + 3) = 45.8\\kHz$"],
          ["Check", "45.8 kHz is wider than the 25 kHz channel. The radio needs a better antenna or more power instead."],
        ])] },

      { kind: "concept", part: P6, title: "Noise at the discriminator output",
        blocks: [
          T("The discriminator output follows the frequency. A small noise phase changes the frequency more when it changes fast, so the output noise is larger at high audio frequencies:"),
          M("\\text{output noise power density} \\propto f^2, \\qquad 0 \\le f \\le W"),
          L([
            "The high audio frequencies, the treble, get the most noise.",
            "Speech and music have little power at high frequencies, so their SNR is poorest there.",
          ]),
        ] },

      { kind: "concept", part: P6, title: "Why FM broadcasting uses pre-emphasis",
        blocks: [L([
          "<b>Pre-emphasis</b>: before the modulator, a filter raises the high message frequencies above the corner frequency $f_1 = 1/(2\\pi\\tau)$.",
          "<b>De-emphasis</b>: after the demodulator, an RC low-pass filter with the same time constant $\\tau = RC$ lowers them again.",
          "The message comes out unchanged, but the de-emphasis filter also lowers the noise in the treble, where it is largest.",
          "The SNR improves by about 10 dB, with the same bandwidth and the same transmitter power.",
          "FM broadcasting uses $\\tau = 50\\us$ in Thailand and Europe, and $\\tau = 75\\us$ in the United States and South Korea.",
        ])] },

      { kind: "visual", part: P6, title: "De-emphasis with a 50 µs time constant",
        blocks: [
          T("Dashed: the noise power density at the discriminator output, for audio up to 15 kHz. Green: the de-emphasis filter. Red: the noise after the filter."),
          W("preEmph", { tau: 50, fixed: true }),
        ] },

      { kind: "visual", part: P6, title: "50 µs and 75 µs compared",
        blocks: [
          T("Green: 50 µs. Purple: 75 µs. A longer time constant removes more noise, but loud high notes then reach the deviation limit of the transmitter sooner."),
          W("preEmph", { all: true }),
        ] },

      { kind: "example", part: P6, title: "Example: a de-emphasis filter",
        top: [T("A de-emphasis filter for $\\tau = 50\\us$ uses $R = 10$ kΩ. Find $C$ and the corner frequency $f_1$.")],
        blocks: [EX([
          ["Given", "$\\tau = 50\\us$, $R = 10$ kΩ"],
          ["Find", "$C$ and $f_1$"],
          ["Model", "$\\tau = RC$, so $C = \\tau/R$; and $f_1 = 1/(2\\pi\\tau)$"],
          ["Solve", "$C = 50 \\times 10^{-6}/10^4 = 5$ nF; $f_1 = 1/(2\\pi \\times 50 \\times 10^{-6}) = 3.18\\kHz$"],
          ["Check", "Above 3.18 kHz, the filter lowers the treble and its noise. The pre-emphasis raised the treble by the same amount."],
        ])] },

      { kind: "example", part: P6, title: "More examples: de-emphasis filters",
        blocks: [EX([
          ["(a)", "$\\tau = 75\\us$: $f_1 = 1/(2\\pi \\times 75 \\times 10^{-6}) = 2.12\\kHz$."],
          ["(b)", "$R = 7.5$ kΩ and $C = 10$ nF: $\\tau = RC = 75\\us$, the value used in the United States."],
          ["(c)", "$\\tau = 75\\us$ with $C = 5$ nF: $R = \\tau/C = 15$ kΩ."],
          ["(d)", "$R = 5$ kΩ and $C = 10$ nF: $\\tau = RC = 50\\us$, the value used in Thailand."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P6, title: "Practice: a de-emphasis filter",
        top: [T("An FM receiver for Thailand uses a de-emphasis capacitor $C = 2.2$ nF. Find $R$ and $f_1$.")],
        answer: [EX([
          ["Given", "$\\tau = 50\\us$ (Thailand), $C = 2.2$ nF"],
          ["Find", "$R$ and $f_1$"],
          ["Model", "$\\tau = RC$, so $R = \\tau/C$; and $f_1 = 1/(2\\pi\\tau)$"],
          ["Solve", "$R = 50 \\times 10^{-6}/(2.2 \\times 10^{-9}) = 22.7$ kΩ; $f_1 = 3.18\\kHz$"],
          ["Check", "The unit is ohms. A standard 22 kΩ resistor gives $\\tau = 48\\us$, which is close enough."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: check a de-emphasis filter",
        top: [T("A de-emphasis filter has $R = 3.3$ kΩ and $C = 22$ nF. Find $\\tau$ and $f_1$, and say whether the filter suits FM receivers in Thailand.")],
        answer: [EX([
          ["Given", "$R = 3.3$ kΩ, $C = 22$ nF"],
          ["Find", "$\\tau$ and $f_1$, and the country that the filter suits"],
          ["Model", "$\\tau = RC$ and $f_1 = 1/(2\\pi\\tau)$. Thailand uses 50 µs; the United States uses 75 µs."],
          ["Solve", "$\\tau = 3300 \\times 22 \\times 10^{-9} = 72.6\\us$; $f_1 = 1/(2\\pi \\times 72.6 \\times 10^{-6}) = 2.19\\kHz$"],
          ["Check", "72.6 µs is close to 75 µs, so the filter suits the United States. In Thailand the treble would be about 3 dB too weak."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: pre-emphasis",
        blocks: [
          Q("A radio made for the United States, with de-emphasis of 75 µs, receives a Thai station with pre-emphasis of 50 µs. What does the listener hear?", [
            "normal sound", "the treble about 3 dB too weak", "the treble about 3 dB too strong", "no sound",
          ], 1),
          Q("A broadcaster wants less noise in the treble, with no more bandwidth and no more power. What can it do?", [
            "use pre-emphasis and de-emphasis", "lower $\\Delta f$", "change to AM", "remove the limiter",
          ], 0),
        ] },

      { kind: "concept", part: P6, title: "FM stereo",
        blocks: [L([
          "A stereo station sends a left signal $L$ and a right signal $R$. A mono receiver must still give $L + R$.",
          "The baseband has $L + R$ from 30 Hz to 15 kHz, a <b>pilot</b> tone at 19 kHz, and $L - R$ as DSB-SC (double-sideband suppressed-carrier) on a 38 kHz subcarrier.",
          "The receiver doubles the pilot to get 38 kHz, and recovers $L - R$ with a coherent detector (Chapter 4).",
          "$(L + R) + (L - R) = 2L$ and $(L + R) - (L - R) = 2R$.",
        ])] },

      { kind: "visual", part: P6, title: "The FM stereo baseband",
        blocks: [
          T("The spectrum of the stereo baseband signal that modulates the FM carrier. LSB and USB: the lower and the upper sideband. The 38 kHz subcarrier itself is not sent."),
          W("fnplot", { w: App.BW, h: 380, x: [0, 60], y: [0, 1.25], xticks: [0, 15, 19, 23, 38, 53], yticks: [], yaxisLine: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 30, r: 110, t: 50, b: 44 },
            curves: [{ f: (f) => 1 - 0.4 * f / 15, x: [0.03, 15], fill: "f1", cls: "s1" },
              { f: (f) => 0.5 * (1 - 0.4 * (38 - f) / 15), x: [23, 38], fill: "f3", cls: "s3" },
              { f: (f) => 0.5 * (1 - 0.4 * (f - 38) / 15), x: [38, 53], fill: "f3", cls: "s3" }],
            stems: [{ x: [19], y: [0.3], cls: "2", arrow: true }],
            labels: [[7.5, 0.4, "$L + R$", "c", "c1"], [19, 0.3, "pilot", "b", "c2"], [30.5, 0.2, "LSB", "c", "c3"], [45.5, 0.2, "USB", "c", "c3"], [38, 0.56, "$L - R$ (DSB-SC)", "b", "c3"]] }),
        ] },

      { kind: "practice", part: P6, title: "Practice: FM stereo",
        blocks: [
          Q("A mono FM receiver receives a stereo station. What does it give?", [
            "only $L$", "$L + R$: both channels mixed", "only $L - R$", "no sound",
          ], 1),
          Q("A car radio changes a weak station from stereo to mono, and the noise falls. Why?", [
            "the noisy $L - R$ part is not used", "the station uses less bandwidth", "the pilot tone stops", "the capture effect starts",
          ], 0),
        ] },

      { kind: "concept", part: P6, title: "AM and FM compared",
        blocks: [
          T("AM: amplitude modulation. FM: frequency modulation. MW: the medium-wave band."),
          TB(["", "AM", "FM"], [
            ["Bandwidth", "$2W$: 9 kHz in MW", "$2(\\Delta f + W)$: about 200 kHz"],
            ["Noise", "adds directly to the output", "much less, above the threshold"],
            ["Power amplifier", "linear, less efficient", "nonlinear (class C), efficient"],
            ["Interference", "both stations are heard", "only the stronger is heard (capture effect)"],
            ["Receiver", "a simple envelope detector", "a limiter and a discriminator"],
            ["Typical use", "MW broadcasting, aircraft radio", "FM broadcasting, two-way radio"],
          ], { widths: [270, null, null], full: true }),
        ] },

      { kind: "concept", part: P6, title: "Choosing AM or FM",
        blocks: [L([
          "Choose FM when sound quality and resistance to noise matter, and the band has room for wide channels: FM broadcasting, two-way radio, wireless microphones.",
          "Choose AM when the band is narrow. The MW (medium-wave) band, about 1 MHz wide, holds about 120 AM stations, but only 5 FM broadcasting stations.",
          "Aircraft radio keeps AM on purpose. If two pilots transmit at once, the controller hears both as a whistle. With FM, the capture effect would hide the weaker pilot.",
          "FM allows an efficient nonlinear power amplifier, which saves the battery of a portable radio.",
        ])] },

      { kind: "concept", part: P6, title: "FM and FSK in power utilities",
        blocks: [L([
          "Field crews of a power utility talk over two-way radios with narrowband FM in 12.5 kHz channels. Newer digital radios, such as DMR (Digital Mobile Radio), send data with FSK (frequency-shift keying).",
          "SCADA (supervisory control and data acquisition) radios link the RTUs (remote terminal units) at substations and pole-top switches to the control centre. Many use FSK in narrow channels.",
          "Power line carrier (PLC) for teleprotection sends FSK at about 40 kHz to 500 kHz over the high-voltage line: one frequency means guard, a shifted frequency means trip.",
          "These links use FM or FSK because the constant amplitude passes fading and noisy paths, and a limiter removes the amplitude noise.",
        ])] },

      { kind: "practice", part: P6, title: "Practice: choose AM or FM",
        blocks: [
          Q("An airport ground radio must let the controller notice when two vehicles transmit at the same time. Which modulation suits it?", [
            "AM", "wideband FM", "narrowband FM", "PM",
          ], 0),
          Q("A portable radio must use an efficient nonlinear power amplifier to save its battery. Which modulation can it use?", [
            "AM", "FM", "SSB (single sideband)", "any of them",
          ], 1),
        ] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P7, title: "Summary (1)",
        blocks: [L([
          "Angle modulation keeps the amplitude $A_c$ constant and puts the message in the angle of the carrier.",
          "PM: the phase follows $m(t)$. FM: the frequency follows $m(t)$, with $f_i(t) = f_c + k_f m(t)$ and $\\Delta f = k_f|m(t)|_{\\max}$.",
          "For a tone, $\\beta = \\Delta f/f_m$ in FM and $\\beta = k_p A_m$ in PM. In both, $\\Delta f = \\beta f_m$.",
          "FM suits analog speech and music. PM is used mainly as PSK (phase-shift keying) for data.",
        ])] },

      { kind: "summary", part: P7, title: "Summary (2)",
        blocks: [L([
          "Narrowband FM ($\\beta$ below about 0.3) has a carrier and one pair of side frequencies, like AM, but the side frequencies turn the phase.",
          "Wideband FM has lines at $f_c + nf_m$. Their amplitudes $A_c|J_n(\\beta)|$ come from the Bessel table. The power $A_c^2/(2R)$ does not depend on $\\beta$.",
          "Carson's rule: $B_T \\approx 2(\\Delta f + W)$.",
          "Narrowband FM saves spectrum for speech and data. Wideband FM gives better sound and less noise.",
        ])] },

      { kind: "summary", part: P7, title: "Summary (3)",
        blocks: [L([
          "Direct FM uses a voltage-controlled oscillator (VCO) held by a phase-locked loop (PLL). The Armstrong method uses NBFM from a crystal oscillator, multipliers and a mixer.",
          "A multiplier $\\times n$ multiplies $f_c$ and $\\Delta f$ by $n$. A mixer changes only $f_c$.",
          "A receiver uses a limiter and a discriminator, a zero-crossing detector or a PLL.",
          "Above the threshold, FM has much less noise than AM. Pre-emphasis and de-emphasis with $\\tau = 50\\us$ lower the noise in the treble.",
          "FM needs much more bandwidth than AM. AM is kept where the band is narrow, or where the capture effect must be avoided.",
        ])] },

      { kind: "formulas", part: P7, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["FM", "$f_i(t) = f_c + k_f m(t)$, $\\Delta f = k_f|m(t)|_{\\max}$"],
          ["PM", "$\\phi(t) = k_p m(t)$, $\\Delta\\phi = k_p|m(t)|_{\\max}$"],
          ["Modulation index", "FM: $\\beta = \\Delta f/f_m$; PM: $\\beta = k_p A_m$"],
          ["Tone FM", "$s(t) = A_c\\cos[2\\pi f_c t + \\beta\\sin(2\\pi f_m t)]$"],
          ["Spectrum lines", "amplitude $A_c|J_n(\\beta)|$ at $f_c + nf_m$"],
        ], { widths: [340, null], full: true })] },

      { kind: "formulas", part: P7, title: "Key formulas (2)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Power", "$P_T = A_c^2/(2R)$ for every $\\beta$"],
          ["Carson's rule", "$B_T \\approx 2(\\Delta f + W)$"],
          ["Frequency multiplier", "$f_c \\to nf_c$, $\\Delta f \\to n\\Delta f$"],
          ["Mixer", "$f_c \\to f_c - f_{\\text{LO}}$, $\\Delta f$ unchanged"],
          ["De-emphasis", "$\\tau = RC$, $f_1 = 1/(2\\pi\\tau)$"],
          ["PLL output", "$v = (f_i - f_0)/k_v$"],
          ["SNR and deviation", "gain $= 20\\log_{10}(\\Delta f_2/\\Delta f_1)$ dB"],
        ], { widths: [340, null], full: true })] },

      { kind: "terms", part: P7, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Instantaneous frequency", "the rate of change of the angle, divided by $2\\pi$"],
          ["Frequency deviation", "$\\Delta f$, the largest change of $f_i(t)$ from $f_c$"],
          ["Modulation index", "$\\beta$, the peak phase deviation in rad"],
          ["Narrowband FM", "FM with a small $\\beta$: a carrier and two side frequencies"],
          ["Wideband FM", "FM with $\\beta$ above about 1: many side frequencies"],
          ["Carson's rule", "the bandwidth that holds about 98 % of the power"],
          ["Carrier null", "$\\beta = 2.405$, where the carrier line is zero"],
        ], { widths: [360, null], full: true })] },

      { kind: "terms", part: P7, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["VCO (voltage-controlled oscillator)", "an oscillator whose frequency follows a voltage"],
          ["PLL (phase-locked loop)", "a loop that locks a VCO to the input"],
          ["Limiter", "a circuit that removes the amplitude changes"],
          ["Discriminator", "a circuit whose output follows the frequency"],
          ["Threshold", "the carrier-to-noise ratio below which FM fails quickly"],
          ["Capture effect", "the receiver gives only the stronger of two FM signals"],
          ["Pre-emphasis", "raising the treble before the modulator"],
        ], { widths: [460, null], full: true })] },

      { kind: "review", part: P7, title: "Review questions (1)",
        blocks: [
          Q("1. An FM signal with $f_c = 30\\MHz$ and $\\Delta f = 5\\kHz$ goes through a frequency multiplier ×3. What comes out?", ["90 MHz with 5 kHz", "90 MHz with 15 kHz", "30 MHz with 15 kHz", "10 MHz with 5 kHz"], 1),
          Q("2. Tone FM has $\\Delta f = 50\\kHz$ and $f_m = 10\\kHz$. What bandwidth does Carson's rule give?", ["20 kHz", "100 kHz", "120 kHz", "140 kHz"], 2),
        ] },

      { kind: "review", part: P7, title: "Review questions (2)",
        blocks: [
          Q("3. The tone amplitude of an FM transmitter is doubled. Which statement is true?", ["the power doubles", "$\\Delta f$ grows, the power stays", "$f_c$ doubles", "nothing changes"], 1),
          Q("4. A 1 kHz tone is raised until the carrier line of the FM signal disappears for the first time. What is $\\Delta f$?", ["1 kHz", "2.405 kHz", "5.52 kHz", "0 Hz"], 1),
        ] },

      { kind: "review", part: P7, title: "Review questions (3)",
        blocks: [L([
          "Explain why FM broadcasting has less noise than AM broadcasting, and what it pays for this.",
          "Explain why FM broadcasting uses pre-emphasis and de-emphasis.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "The limiter removes the amplitude noise, and above the threshold the output SNR grows with $\\beta^2$. The price is bandwidth: about 200 kHz for one FM station, against 9 kHz for one AM station.",
          "The discriminator output noise grows with $f^2$, but music has little power in the treble. Pre-emphasis raises the treble before the modulator; de-emphasis lowers it again, together with the noise.",
        ], { ordered: true, start: 5 })] },

      { kind: "review", part: P7, title: "Review questions (4)",
        top: [T("7. The message $m(t) = 2\\cos(2\\pi \\cdot 4000t)$ V drives an FM transmitter with $k_f = 10$ kHz/V. Find $\\Delta f$, $\\beta$ and $B_T$.")],
        answer: [EX([
          ["Given", "$A_m = 2$ V, $f_m = 4\\kHz$, $k_f = 10$ kHz/V"],
          ["Find", "$\\Delta f$, $\\beta$ and $B_T$"],
          ["Model", "$\\Delta f = k_f A_m$, $\\beta = \\Delta f/f_m$, and Carson's rule $B_T \\approx 2(\\Delta f + f_m)$"],
          ["Solve", "$\\Delta f = 10 \\times 2 = 20\\kHz$; $\\beta = 20/4 = 5$; $B_T = 2(20 + 4) = 48\\kHz$"],
          ["Check", "$\\beta = 5$ is wideband FM, so $B_T$ is a little more than $2\\Delta f = 40\\kHz$."],
        ])] },

      { kind: "review", part: P7, title: "Review questions (5)",
        blocks: [
          Q("8. Which is NOT an advantage of FM over AM?", ["less noise above the threshold", "an efficient nonlinear power amplifier", "less bandwidth", "the capture effect"], 2),
          Q("9. A frequency multiplier ×n acts on an FM signal. Which quantity does NOT change?", ["$f_c$", "$\\Delta f$", "$\\beta$", "the message frequency $f_m$"], 3),
        ] },

      { kind: "homework", part: P7, title: "Homework (1)",
        blocks: [L([
          "An FM transmitter has $f_c = 92.5\\MHz$ and $k_f = 20$ kHz/V. The message is $m(t) = 2.5\\cos(2\\pi \\cdot 4000t)$ V. Find $\\Delta f$, $\\beta$, the range of $f_i(t)$ and $B_T$.",
          "Tone FM has $A_c = 8$ V, $\\beta = 1$, $f_m = 5\\kHz$ and $f_c = 10\\MHz$. Use the Bessel table to find the amplitude of each line up to $n = 3$.",
          "A utility needs a radio link for data from 50 pole-top switches, in one channel 12.5 kHz wide. Choose narrowband or wideband FM, and explain why.",
        ], { ordered: true })],
        answer: [L([
          "$\\Delta f = k_f A_m = 50\\kHz$; $\\beta = \\Delta f/f_m = 12.5$; $f_i$ from 92.45 MHz to 92.55 MHz; $B_T = 2(50 + 4) = 108\\kHz$.",
          "$A_c|J_n(1)|$: 6.12 V at $f_c$; 3.52 V at $\\pm 5\\kHz$; 0.92 V at $\\pm 10\\kHz$; 0.16 V at $\\pm 15\\kHz$.",
          "Narrowband FM or FSK: wideband FM needs about 200 kHz. Switch data needs a low rate, so 12.5 kHz is enough.",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (2)",
        blocks: [L([
          "An Armstrong transmitter makes NBFM at 100 kHz with $\\Delta f = 25\\Hz$. It has a multiplier ×30, a mixer with $f_{\\text{LO}} = 2.02\\MHz$ (difference frequency) and a multiplier ×100. Find $f_c$ and $\\Delta f$ at the output.",
          "A de-emphasis filter for $\\tau = 75\\us$ uses $C = 1$ nF. Find $R$ and $f_1$.",
          "Explain why aircraft radio uses AM, although FM gives less noise.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "After ×30: 3 MHz and 750 Hz. After the mixer: $3 - 2.02 = 0.98\\MHz$. After ×100: $f_c = 98\\MHz$, $\\Delta f = 75\\kHz$.",
          "$R = \\tau/C = 75 \\times 10^{-6}/10^{-9} = 75$ kΩ; $f_1 = 1/(2\\pi\\tau) = 2.12\\kHz$.",
          "With FM, the capture effect would hide a weaker pilot who talks at the same time. With AM, both are heard as a whistle, so the controller knows that a message was lost.",
        ], { ordered: true, start: 4 })] },

      { kind: "homework", part: P7, title: "Homework (3)",
        blocks: [L([
          "Tone FM with $A_c = 20$ V and $\\beta = 1$ is sent into $R = 50$ Ω. Find the total power, the carrier power and the side-frequency power.",
          "A PMU (phasor measurement unit) sees the phase angle of the grid voltage fall by 18° each second, against a 50 Hz reference. Find the grid frequency.",
          "An FM link has an SNR of 32 dB with $\\Delta f = 10\\kHz$ and $W = 5\\kHz$. Find the SNR and $B_T$ for $\\Delta f = 30\\kHz$.",
        ], { ordered: true, start: 7 })],
        answer: [L([
          "$P_T = 20^2/100 = 4$ W; carrier $0.765^2 \\times 4 = 2.34$ W; side frequencies $4 - 2.34 = 1.66$ W.",
          "$18/360 = 0.05$ cycle per second, falling, so $f = 50 - 0.05 = 49.95\\Hz$.",
          "Gain $= 20\\log_{10}3 = 9.5$ dB, so 41.5 dB; $B_T$ from $2(10 + 5) = 30\\kHz$ to $2(30 + 5) = 70\\kHz$.",
        ], { ordered: true, start: 7 })] },
    ],
  });
})();
