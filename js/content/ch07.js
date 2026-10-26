/* Chapter 7 - Angle Modulation */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Angle modulation", P2 = "Tone modulation", P3 = "Spectrum and bandwidth", P4 = "FM generation",
    P5 = "FM demodulation", P6 = "FM in practice", P7 = "Chapter review";
  const J = (n) => (x) => App.dsp.besselJ(n, x);

  App.registerChapter({
    id: "07", week: 7, title: "Angle Modulation",
    slides: [
      /* ---------------- 1. Angle modulation ---------------- */
      { kind: "concept", part: P1, title: "Angle modulation",
        blocks: [
          T("In <b>angle modulation</b>, the message $m(t)$ changes the angle of the carrier. The amplitude $A_c$ stays constant:"),
          M("s(t) = A_c\\cos\\big[\\theta(t)\\big] = A_c\\cos\\big[2\\pi f_c t + \\phi(t)\\big]"),
          L([
            "$\\theta(t)$ is the <b>angle</b> in rad. $\\phi(t)$ is the <b>phase</b>: the part of the angle that the message changes.",
            "In <b>phase modulation</b> (PM), the phase $\\phi(t)$ follows $m(t)$.",
            "In <b>frequency modulation</b> (FM), the frequency follows $m(t)$.",
          ]),
        ] },

      { kind: "concept", part: P1, title: "Instantaneous frequency",
        blocks: [
          T("The frequency of a signal with a changing angle is the rate of change of the angle, divided by $2\\pi$. It is the <b>instantaneous frequency</b> $f_i(t)$ in Hz:"),
          M("f_i(t) = \\frac{1}{2\\pi}\\frac{d\\theta(t)}{dt} = f_c + \\frac{1}{2\\pi}\\frac{d\\phi(t)}{dt}, \\qquad \\theta(t) = 2\\pi\\int_0^t f_i(\\tau)\\,d\\tau"),
          L([
            "For a constant phase, $f_i(t) = f_c$: the plain carrier.",
            "A phase that grows with time raises the frequency. A phase that falls lowers the frequency.",
            "The angle is $2\\pi$ times the integral of the frequency, so a change of the frequency also changes the phase.",
          ]),
        ] },

      { kind: "concept", part: P1, title: "Phase modulation (PM)",
        blocks: [
          T("In PM, the phase is proportional to the message:"),
          M("\\phi(t) = k_p\\,m(t), \\qquad s_{\\text{PM}}(t) = A_c\\cos\\big[2\\pi f_c t + k_p\\,m(t)\\big]"),
          L([
            "$k_p$ is the <b>phase sensitivity</b> in rad/V.",
            "The <b>peak phase deviation</b> is $\\Delta\\phi = k_p|m(t)|_{\\max}$ in rad.",
            "The instantaneous frequency is $f_i(t) = f_c + (k_p/2\\pi)\\,dm/dt$. It follows the slope of the message, not the message.",
          ]),
        ] },

      { kind: "concept", part: P1, title: "Frequency modulation (FM)",
        blocks: [
          T("In FM, the instantaneous frequency is the carrier frequency plus a part proportional to the message:"),
          M("f_i(t) = f_c + k_f\\,m(t), \\qquad s_{\\text{FM}}(t) = A_c\\cos\\Big[2\\pi f_c t + 2\\pi k_f\\int_0^t m(\\tau)\\,d\\tau\\Big]"),
          L([
            "$k_f$ is the <b>frequency sensitivity</b> in Hz/V.",
            "The <b>peak frequency deviation</b> is $\\Delta f = k_f|m(t)|_{\\max}$ in Hz.",
            "The phase $\\phi(t)$ is $2\\pi k_f$ times the integral of $m(t)$, because the angle is the integral of the frequency.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "FM and PM of the same message",
        blocks: [
          T("One message with its FM signal and its PM signal ($f_c$ = 12 kHz)."),
          W("fmpm", { start: "tri" }),
        ] },

      { kind: "concept", part: P1, title: "FM and PM are related",
        blocks: [
          T("FM of a message is PM of the integral of the message. PM of a message is FM of its derivative:"),
          M("\\text{FM of } m(t) = \\text{PM of } \\int_0^t m(\\tau)\\,d\\tau, \\qquad \\text{PM of } m(t) = \\text{FM of } \\frac{dm(t)}{dt}"),
          L([
            "An integrator before a phase modulator makes FM. A differentiator before a frequency modulator makes PM.",
            "The modulated signal alone does not show whether it is FM or PM. The message must be known.",
            "FM and PM have the same spectrum and bandwidth rules. Most of this chapter uses FM.",
          ]),
        ] },

      { kind: "example", part: P1, title: "Example: instantaneous frequency of FM",
        top: [T("An FM transmitter has $f_c = 98.5\\MHz$ and $k_f = 15$ kHz/V. The message is $m(t) = 5\\cos(2\\pi \\cdot 1000t)$ V. Find $\\Delta f$ and the range of $f_i(t)$.")],
        blocks: [EX([
          ["Given", "$f_c = 98.5\\MHz$, $k_f = 15$ kHz/V, $|m(t)|_{\\max} = 5$ V"],
          ["Find", "the peak frequency deviation $\\Delta f$ and the range of $f_i(t)$"],
          ["Model", "$f_i(t) = f_c + k_f m(t)$, so $f_i$ goes from $f_c - \\Delta f$ to $f_c + \\Delta f$ with $\\Delta f = k_f|m(t)|_{\\max}$."],
          ["Solve", M(["\\Delta f = 15 \\times 5 = 75\\kHz",
            "f_{\\min} = 98.5 - 0.075 = 98.425\\MHz, \\qquad f_{\\max} = 98.5 + 0.075 = 98.575\\MHz"])],
          ["Check", "75 kHz is the largest deviation used in FM broadcasting. It is less than 0.1 % of $f_c$."],
        ])] },

      { kind: "example", part: P1, title: "Example: phase and frequency deviation of PM",
        top: [T("A PM transmitter has $k_p = 2$ rad/V. The message is $m(t) = 1.5\\cos(2\\pi \\cdot 2000t)$ V. Find the peak phase deviation and the peak frequency deviation.")],
        blocks: [EX([
          ["Given", "$k_p = 2$ rad/V, $A_m = 1.5$ V, $f_m = 2\\kHz$"],
          ["Find", "$\\Delta\\phi$ and $\\Delta f$"],
          ["Model", "$\\Delta\\phi = k_p A_m$. $f_i(t) = f_c + (k_p/2\\pi)\\,dm/dt$, and the slope of $A_m\\cos(2\\pi f_m t)$ is at most $2\\pi f_m A_m$."],
          ["Solve", M(["\\Delta\\phi = 2 \\times 1.5 = 3\\ \\text{rad} = 172^\\circ",
            "\\Delta f = \\frac{k_p}{2\\pi} \\cdot 2\\pi f_m A_m = k_p A_m f_m = 3 \\times 2\\kHz = 6\\kHz"])],
          ["Check", "$\\Delta f = \\Delta\\phi \\times f_m$. In PM, a higher tone frequency gives a larger $\\Delta f$."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: PM and FM",
        blocks: [L([
          "An FM transmitter has $f_c = 10\\MHz$ and $k_f = 4$ kHz/V. The message is $m(t) = 3\\cos(2\\pi \\cdot 500t)$ V. Find $\\Delta f$ and the range of $f_i(t)$.",
          "The message is a square wave between $-1$ V and $+1$ V, $k_f = 25$ kHz/V and $f_c = 100\\MHz$. Find the two frequencies of the FM signal.",
          "A PM transmitter has $k_p = \\pi/4$ rad/V and $m(t) = 2\\cos(2\\pi \\cdot 1000t)$ V. Find $\\Delta\\phi$ in rad and in degrees, and $\\Delta f$.",
        ], { ordered: true })],
        answer: [L([
          "$\\Delta f = 12\\kHz$; $f_i$ from 9.988 MHz to 10.012 MHz",
          "99.975 MHz and 100.025 MHz",
          "$\\Delta\\phi = \\pi/2$ rad = 90°; $\\Delta f = 1.57\\kHz$",
        ], { ordered: true })] },

      /* ---------------- 2. Tone modulation ---------------- */
      { kind: "concept", part: P2, title: "FM with one tone",
        blocks: [
          T("For the tone $m(t) = A_m\\cos(2\\pi f_m t)$, the instantaneous frequency is $f_i(t) = f_c + \\Delta f\\cos(2\\pi f_m t)$ with $\\Delta f = k_f A_m$. The integral gives"),
          M("s(t) = A_c\\cos\\big[2\\pi f_c t + \\beta\\sin(2\\pi f_m t)\\big], \\qquad \\beta = \\frac{\\Delta f}{f_m}"),
          L([
            "$\\beta$ is the <b>modulation index</b>. It is the peak phase deviation in rad.",
            "$\\Delta f$ depends only on the tone amplitude. $\\beta$ depends on the amplitude and on $f_m$.",
            "$\\beta$ has no unit, because $\\Delta f$ and $f_m$ are both in Hz.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "PM with one tone",
        blocks: [
          T("For the same tone, PM gives the phase $\\phi(t) = k_p A_m\\cos(2\\pi f_m t)$:"),
          M("s(t) = A_c\\cos\\big[2\\pi f_c t + \\beta\\cos(2\\pi f_m t)\\big], \\qquad \\beta = k_p A_m"),
          L([
            "$\\beta$ is again the peak phase deviation in rad. In PM, it does not depend on $f_m$.",
            "$f_i(t) = f_c - \\beta f_m\\sin(2\\pi f_m t)$, so the peak frequency deviation is $\\Delta f = \\beta f_m$.",
            "In FM and in PM, $\\Delta f = \\beta f_m$.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Frequency deviation and modulation index",
        blocks: [
          T("Top: the instantaneous frequency of tone FM with $f_c$ = 16 kHz. Bottom: the FM signal. The sliders set $\\Delta f$ and $f_m$."),
          W("fmTone", { df: 4, fm: 1 }),
        ] },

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

      { kind: "example", part: P2, title: "Example: the FM equation",
        top: [T("Write the FM signal for $A_c = 10$ V, $f_c = 90\\MHz$, a tone with $f_m = 3\\kHz$, and $\\Delta f = 15\\kHz$.")],
        blocks: [EX([
          ["Given", "$A_c = 10$ V, $f_c = 90\\MHz$, $f_m = 3\\kHz$, $\\Delta f = 15\\kHz$"],
          ["Find", "the modulation index $\\beta$ and $s(t)$"],
          ["Model", "$\\beta = \\Delta f/f_m$ and $s(t) = A_c\\cos[2\\pi f_c t + \\beta\\sin(2\\pi f_m t)]$"],
          ["Solve", M(["\\beta = \\frac{15}{3} = 5",
            "s(t) = 10\\cos\\big[2\\pi \\cdot 90 \\times 10^6\\, t + 5\\sin(2\\pi \\cdot 3000t)\\big]\\V"])],
          ["Check", "$\\beta$ has no unit. The frequency of $s(t)$ goes from 89.985 MHz to 90.015 MHz."],
        ])] },

      { kind: "example", part: P2, title: "Example: the PM equation",
        top: [T("A PM transmitter has $A_c = 6$ V, $f_c = 50\\MHz$ and $k_p = 2.5$ rad/V. The message is $m(t) = 2\\cos(2\\pi \\cdot 1500t)$ V. Write $s(t)$ and find $\\Delta f$.")],
        blocks: [EX([
          ["Given", "$A_c = 6$ V, $f_c = 50\\MHz$, $k_p = 2.5$ rad/V, $A_m = 2$ V, $f_m = 1.5\\kHz$"],
          ["Find", "$\\beta$, $s(t)$ and $\\Delta f$"],
          ["Model", "$\\beta = k_p A_m$, $s(t) = A_c\\cos[2\\pi f_c t + \\beta\\cos(2\\pi f_m t)]$ and $\\Delta f = \\beta f_m$"],
          ["Solve", M(["\\beta = 2.5 \\times 2 = 5\\ \\text{rad}, \\qquad \\Delta f = 5 \\times 1.5 = 7.5\\kHz",
            "s(t) = 6\\cos\\big[2\\pi \\cdot 50 \\times 10^6\\, t + 5\\cos(2\\pi \\cdot 1500t)\\big]\\V"])],
          ["Check", "PM has $\\cos$ inside the bracket, because the phase follows $m(t)$ itself."],
        ])] },

      { kind: "example", part: P2, title: "Example: FM and PM when the tone changes",
        top: [T("An FM transmitter and a PM transmitter both have $\\beta = 4$ for a 1 kHz tone. The tone frequency changes to 4 kHz with the same amplitude. Find the new $\\Delta f$ and $\\beta$ of each.")],
        blocks: [EX([
          ["Given", "$\\beta = 4$ at $f_m = 1\\kHz$; the new $f_m = 4\\kHz$; the same $A_m$"],
          ["Find", "$\\Delta f$ and $\\beta$ for FM and for PM"],
          ["Model", "FM: $\\Delta f = k_f A_m$ stays, and $\\beta = \\Delta f/f_m$. PM: $\\beta = k_p A_m$ stays, and $\\Delta f = \\beta f_m$."],
          ["Solve", M(["\\text{FM: } \\Delta f = 4 \\times 1 = 4\\kHz, \\qquad \\beta = 4/4 = 1",
            "\\text{PM: } \\beta = 4, \\qquad \\Delta f = 4 \\times 4 = 16\\kHz"])],
          ["Check", "In PM, $\\Delta f$ grows with the tone frequency, so PM needs more bandwidth for high message frequencies."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: tone modulation",
        blocks: [L([
          "An FM signal has $\\Delta f = 60\\kHz$ and $f_m = 12\\kHz$. Find $\\beta$.",
          "$s(t) = 8\\cos[2\\pi \\cdot 10^8 t + 3\\sin(2\\pi \\cdot 2000t)]$ V is an FM signal. Find $A_c$, $f_c$, $\\beta$, $f_m$ and $\\Delta f$.",
          "A PM transmitter has $k_p = 3$ rad/V. The message is $0.5\\cos(2\\pi \\cdot 4000t)$ V. Find $\\beta$ and $\\Delta f$.",
        ], { ordered: true })],
        answer: [L([
          "$\\beta = 60/12 = 5$",
          "$A_c = 8$ V, $f_c = 100\\MHz$, $\\beta = 3$, $f_m = 2\\kHz$, $\\Delta f = 6\\kHz$",
          "$\\beta = 1.5$ rad; $\\Delta f = 1.5 \\times 4 = 6\\kHz$",
        ], { ordered: true })] },

      /* ---------------- 3. Spectrum and bandwidth ---------------- */
      { kind: "concept", part: P3, title: "Narrowband FM",
        blocks: [
          T("When $\\beta$ is small ($\\beta < 0.3$), $\\cos(\\beta\\sin x) \\approx 1$ and $\\sin(\\beta\\sin x) \\approx \\beta\\sin x$. Tone FM is then"),
          M("s(t) \\approx A_c\\cos(2\\pi f_c t) - \\frac{\\beta A_c}{2}\\cos\\big(2\\pi(f_c - f_m)t\\big) + \\frac{\\beta A_c}{2}\\cos\\big(2\\pi(f_c + f_m)t\\big)"),
          L([
            "This is <b>narrowband FM</b> (NBFM): a carrier and two side frequencies, as in AM. $B_T = 2f_m$.",
            "The lower side frequency has a minus sign. The two side frequencies change the phase of the carrier, not its amplitude.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "AM and narrowband FM phasors",
        blocks: [
          T("The carrier phasor (purple) and the two side-frequency phasors (green), in a frame that turns with the carrier. Blue: their sum."),
          W("nbfmPhasor", { mode: "fm" }),
        ] },

      { kind: "concept", part: P3, title: "Wideband FM: Bessel functions",
        blocks: [
          T("For any $\\beta$, tone FM is a sum of lines at the frequencies $f_c + nf_m$:"),
          M("s(t) = A_c\\sum_{n=-\\infty}^{\\infty} J_n(\\beta)\\cos\\big(2\\pi(f_c + nf_m)t\\big)"),
          L([
            "$J_n(\\beta)$ is the <b>Bessel function</b> of the first kind of order $n$. The line at $f_c + nf_m$ has the amplitude $A_c|J_n(\\beta)|$.",
            "$J_{-n}(\\beta) = (-1)^n J_n(\\beta)$, so the lines at $f_c + nf_m$ and $f_c - nf_m$ have the same amplitude.",
            "The lines with $|n| > \\beta + 1$ are very small. FM with $\\beta > 1$ is <b>wideband FM</b> (WBFM).",
          ]),
        ] },

      { kind: "visual", part: P3, title: "Bessel functions",
        blocks: [
          T("$J_0$ to $J_3$ against $\\beta$. The carrier amplitude $A_c|J_0(\\beta)|$ is zero at $\\beta$ = 2.405, 5.520 and 8.654."),
          W("fnplot", { w: App.BW, h: 400, x: [0, 10], y: [-0.5, 1.1], xticks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], yticks: [-0.4, 0, 0.5, 1], xlabel: "$\\beta$", xlabelAnchor: "bl", xaxis: "zero", grid: false, pad: { l: 72, r: 60, t: 20, b: 44 },
            curves: [{ f: J(0), cls: "s1", n: 600 }, { f: J(1), cls: "s2", n: 600 }, { f: J(2), cls: "s3", n: 600 }, { f: J(3), cls: "s4", n: 600 }],
            dots: [[2.405, 0, "f5 s5"], [5.520, 0, "f5 s5"], [8.654, 0, "f5 s5"]],
            labels: [[1.2, 0.88, "$J_0$", "l", "c1"], [1.84, 0.582, "$J_1$", "b", "c2"], [3.05, 0.486, "$J_2$", "b", "c3"], [4.2, 0.434, "$J_3$", "b", "c4"], [2.38, -0.02, "2.405", "tr", "c5"]] }),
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
          ], { center: [0, 1, 2, 3, 4, 5, 6], full: true }),
        ] },

      { kind: "concept", part: P3, title: "Power of an FM signal",
        blocks: [
          T("The amplitude of an FM signal is always $A_c$, so its power in a resistance $R$ does not depend on the message:"),
          M("P_T = \\frac{A_c^2}{2R} = \\frac{A_c^2}{2R}\\sum_{n=-\\infty}^{\\infty} J_n^2(\\beta), \\qquad \\sum_{n=-\\infty}^{\\infty} J_n^2(\\beta) = 1"),
          L([
            "The modulation moves power from the carrier to the side frequencies. The total power stays the same.",
            "The line $n$ has the power $J_n^2(\\beta)\\,P_T$.",
            "At $\\beta$ = 2.405 the carrier is zero and all the power is in the side frequencies. This <b>carrier null</b> is used to measure $\\Delta f$.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Carson's rule",
        blocks: [
          T("<b>Carson's rule</b> gives the bandwidth that contains about 98 % of the power of an FM signal:"),
          M("B_T \\approx 2(\\Delta f + f_m) = 2f_m(\\beta + 1)"),
          L([
            "For a message with the bandwidth $W$, $B_T \\approx 2(\\Delta f + W)$. The ratio $D = \\Delta f/W$ is the <b>deviation ratio</b>.",
            "NBFM, $\\beta \\ll 1$: $B_T \\approx 2f_m$, the same as AM.",
            "WBFM, $\\beta \\gg 1$: $B_T \\approx 2\\Delta f$. The deviation sets the bandwidth.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "The spectrum of tone FM",
        blocks: [
          T("Line $n$ is at $f_c + nf_m$ with the amplitude $A_c|J_n(\\beta)|$. Green: Carson's bandwidth. The slider sets $\\beta$."),
          W("besselSpec", { beta: 2 }),
        ] },

      { kind: "example", part: P3, title: "Example: the lines of an FM spectrum",
        top: [T("Tone FM has $A_c = 10$ V, $\\beta = 2$, $f_m = 5\\kHz$ and $f_c = 100\\MHz$. Find the amplitudes of the lines, Carson's bandwidth, and the fraction of the power inside it.")],
        blocks: [EX([
          ["Given", "$A_c = 10$ V, $\\beta = 2$, $f_m = 5\\kHz$"],
          ["Find", "the line amplitudes $A_c|J_n(2)|$, $B_T$, and the power inside $B_T$"],
          ["Model", "Use the row $\\beta = 2$ of the Bessel table. Carson: $B_T = 2f_m(\\beta + 1)$, which holds the lines with $|n| \\le 3$."],
          ["Solve", M(["\\text{carrier } 2.24\\V; \\qquad n = \\pm 1, \\pm 2, \\pm 3: \\ 5.77\\V, \\ 3.53\\V, \\ 1.29\\V",
            "B_T = 2 \\times 5 \\times 3 = 30\\kHz, \\qquad J_0^2 + 2(J_1^2 + J_2^2 + J_3^2) = 0.998"])],
          ["Check", "99.8 % of the power is inside $B_T$. The next lines, at $f_c \\pm 20\\kHz$, are only 0.34 V."],
        ])] },

      { kind: "example", part: P3, title: "Example: Carson's rule",
        top: [T("FM broadcasting uses $\\Delta f = 75\\kHz$ and audio up to $W = 15\\kHz$. Two-way radio uses $\\Delta f = 2.5\\kHz$ and $W = 3\\kHz$. Find $D$ and $B_T$ for each.")],
        blocks: [EX([
          ["Given", "broadcasting: $\\Delta f = 75\\kHz$, $W = 15\\kHz$; two-way radio: $\\Delta f = 2.5\\kHz$, $W = 3\\kHz$"],
          ["Find", "the deviation ratio $D$ and the bandwidth $B_T$"],
          ["Model", "$D = \\Delta f/W$ and Carson's rule $B_T = 2(\\Delta f + W)$"],
          ["Solve", M(["\\text{broadcasting: } D = \\frac{75}{15} = 5, \\qquad B_T = 2(75 + 15) = 180\\kHz",
            "\\text{two-way radio: } D = \\frac{2.5}{3} = 0.83, \\qquad B_T = 2(2.5 + 3) = 11\\kHz"])],
          ["Check", "A broadcasting station needs about 200 kHz. The two-way radio signal fits in a 12.5 kHz channel."],
        ])] },

      { kind: "example", part: P3, title: "Example: the carrier null",
        top: [T("A 2 kHz tone drives an FM transmitter, and its amplitude is raised from zero. On a spectrum analyzer, the carrier line disappears for the first time at 1.6 V. Find $\\Delta f$ and $k_f$.")],
        blocks: [EX([
          ["Given", "$f_m = 2\\kHz$; the first carrier null at $A_m = 1.6$ V"],
          ["Find", "$\\Delta f$ and the frequency sensitivity $k_f$"],
          ["Model", "The first zero of $J_0(\\beta)$ is at $\\beta$ = 2.405. Then $\\Delta f = \\beta f_m$ and $k_f = \\Delta f/A_m$."],
          ["Solve", M("\\Delta f = 2.405 \\times 2 = 4.81\\kHz, \\qquad k_f = \\frac{4.81}{1.6} = 3.0\\ \\text{kHz/V}")],
          ["Check", "The method needs only a frequency and a voltage that are easy to measure, not $\\Delta f$ itself."],
        ])] },

      { kind: "concept", part: P3, title: "Where FM and PM are used",
        blocks: [L([
          "<b>FM broadcasting</b>: 88 MHz to 108 MHz, $\\Delta f = 75\\kHz$, audio up to 15 kHz. Each station needs about 200 kHz.",
          "<b>Two-way radio</b> (police, taxis, amateur radio): NBFM with $\\Delta f$ = 2.5 kHz or 5 kHz.",
          "<b>Analog TV sound</b> and wireless microphones also use FM.",
          "<b>PM</b> is rarely used for analog messages. It is the basis of phase-shift keying (PSK) for digital data (Chapter 11).",
        ])] },

      { kind: "practice", part: P3, title: "Practice: spectrum and bandwidth",
        blocks: [L([
          "An FM signal has $\\Delta f = 30\\kHz$ and $f_m = 10\\kHz$. Find $\\beta$ and $B_T$ by Carson's rule.",
          "Tone FM has $A_c = 10$ V and $\\beta = 0.5$. Find the amplitudes of the carrier and of the first two pairs of side frequencies.",
          "For tone FM with $f_m = 5\\kHz$, the carrier disappears for the first time. Find $\\Delta f$.",
          "An FM signal with $A_c = 20$ V is sent into $R = 50$ Ω. Find $P_T$ for $\\beta = 1$ and for $\\beta = 5$.",
        ], { ordered: true })],
        answer: [L([
          "$\\beta = 3$; $B_T = 2(30 + 10) = 80\\kHz$",
          "9.38 V; 2.42 V; 0.31 V",
          "$\\Delta f = 2.405 \\times 5 = 12.0\\kHz$",
          "$P_T = 20^2/(2 \\times 50) = 4$ W in both cases",
        ], { ordered: true })] },

      /* ---------------- 4. FM generation ---------------- */
      { kind: "concept", part: P4, title: "Direct FM: the VCO",
        blocks: [
          T("A <b>voltage-controlled oscillator</b> (VCO) produces FM directly. Its frequency changes with the input voltage $v(t)$:"),
          M("f_i(t) = f_0 + k_v\\,v(t), \\qquad f_0 = \\frac{1}{2\\pi\\sqrt{LC_0}}, \\qquad \\frac{\\Delta f}{f_0} \\approx -\\frac{\\Delta C}{2C_0}"),
          L([
            "$k_v$ is the VCO gain in Hz/V. In an LC oscillator, a <b>varactor diode</b> gives the capacitance; it changes with the voltage across the diode.",
            "A small change $\\Delta C$ of the capacitance $C_0$ gives the frequency change $\\Delta f$.",
            "An LC oscillator drifts with temperature, so a feedback loop must hold $f_0$ to a crystal reference.",
          ]),
        ] },

      { kind: "example", part: P4, title: "Example: the varactor of a VCO",
        top: [T("A VCO has $f_0 = 100\\MHz$ with $C_0 = 20$ pF. Find the inductance $L$ and the capacitance change for $\\Delta f = 75\\kHz$.")],
        blocks: [EX([
          ["Given", "$f_0 = 100\\MHz$, $C_0 = 20$ pF, $\\Delta f = 75\\kHz$"],
          ["Find", "$L$ and $|\\Delta C|$"],
          ["Model", "From $(2\\pi f_0)^2 = 1/(LC_0)$: $L = 1/[(2\\pi f_0)^2 C_0]$. For a small change, $|\\Delta C| = 2C_0\\,\\Delta f/f_0$."],
          ["Solve", M(["L = \\frac{1}{(2\\pi \\times 10^8)^2 \\times 20 \\times 10^{-12}} = 0.127\\,\\mu\\text{H}",
            "|\\Delta C| = 2 \\times 20\\ \\text{pF} \\times \\frac{75 \\times 10^3}{100 \\times 10^6} = 0.03\\ \\text{pF}"])],
          ["Check", "With $C = 19.97$ pF, the exact formula gives 100.075 MHz, so the small-change formula is accurate."],
        ])] },

      { kind: "concept", part: P4, title: "Indirect FM: the Armstrong method",
        blocks: [L([
          "A crystal oscillator gives a very stable carrier, but its frequency can be changed only a little.",
          "The <b>Armstrong method</b> first makes NBFM with an integrator and a narrowband phase modulator, driven by a crystal oscillator.",
          "<b>Frequency multipliers</b> then raise $\\Delta f$: a multiplier $\\times n$ changes $f_c$ to $nf_c$ and $\\Delta f$ to $n\\Delta f$.",
          "A <b>mixer</b> moves $f_c$ to $f_c - f_{\\text{LO}}$ and does not change $\\Delta f$. It sets the final carrier frequency.",
        ])] },

      { kind: "concept", part: P4, title: "The narrowband phase modulator",
        blocks: [
          T("For a small phase, $\\cos(x + \\phi) \\approx \\cos x - \\phi\\sin x$. PM with a small $k_p m(t)$ is therefore"),
          M("s(t) \\approx A_c\\cos(2\\pi f_c t) - A_c k_p\\,m(t)\\sin(2\\pi f_c t)"),
          L([
            "A 90° phase shifter turns the carrier $\\cos(2\\pi f_c t)$ into $\\sin(2\\pi f_c t)$.",
            "A product modulator multiplies it by $m(t)$, as in DSB-SC (Chapter 6).",
            "The product is subtracted from the carrier. The result is NBPM. When $m(t)$ is integrated first, the result is NBFM.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "The Armstrong FM transmitter",
        blocks: [
          T("The carrier frequency $f_c$ and the frequency deviation $\\Delta f$ at the points A to D of an Armstrong transmitter."),
          W("armstrong"),
        ] },

      { kind: "example", part: P4, title: "Example: an Armstrong transmitter",
        top: [T("An Armstrong transmitter makes NBFM at 100 kHz with $\\Delta f = 15\\Hz$. It has a multiplier ×50, a mixer and a multiplier ×100. Find the LO frequency for $f_c = 96\\MHz$, and the final $\\Delta f$.")],
        blocks: [EX([
          ["Given", "NBFM at 100 kHz with $\\Delta f = 15\\Hz$; multipliers ×50 and ×100; the final $f_c = 96\\MHz$"],
          ["Find", "$f_{\\text{LO}}$ (the difference frequency is used) and the final $\\Delta f$"],
          ["Model", "Work backwards: the mixer output is $96/100\\MHz$ and the mixer input is $50 \\times 100\\kHz$. $\\Delta f$ is multiplied by $50 \\times 100$."],
          ["Solve", M(["5\\MHz - f_{\\text{LO}} = \\frac{96}{100}\\MHz = 0.96\\MHz \\quad\\Rightarrow\\quad f_{\\text{LO}} = 4.04\\MHz",
            "\\Delta f = 15 \\times 50 \\times 100 = 75\\,000\\Hz = 75\\kHz"])],
          ["Check", "Only the LO changes. The mixer does not change $\\Delta f$, so $\\Delta f$ stays 75 kHz."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: FM generation",
        blocks: [L([
          "An NBFM signal with $f_c = 5\\MHz$ and $\\Delta f = 500\\Hz$ goes through a multiplier ×20 and then a mixer with $f_{\\text{LO}} = 92\\MHz$ (difference frequency). Find $f_c$ and $\\Delta f$ at the output.",
          "An FM signal with $f_c = 15\\MHz$ and $\\Delta f = 2\\kHz$ goes through a tripler and then a doubler. Find $f_c$ and $\\Delta f$.",
          "Explain why the Armstrong method uses a crystal oscillator and not a VCO.",
        ], { ordered: true })],
        answer: [L([
          "After ×20: 100 MHz and 10 kHz. After the mixer: $f_c = 8\\MHz$, $\\Delta f = 10\\kHz$.",
          "$f_c = 90\\MHz$, $\\Delta f = 12\\kHz$",
          "The crystal oscillator keeps $f_c$ stable. A VCO drifts, and the multipliers would multiply the drift too.",
        ], { ordered: true })] },

      /* ---------------- 5. FM demodulation ---------------- */
      { kind: "concept", part: P5, title: "FM demodulation",
        blocks: [
          T("An FM demodulator gives an output proportional to $f_i(t) - f_c = k_f m(t)$. Three common methods:"),
          L([
            "The <b>discriminator</b>: a differentiator and an envelope detector.",
            "The <b>zero-crossing detector</b>: it counts the cycles of the signal.",
            "The <b>phase-locked loop</b> (PLL): a VCO follows the frequency of the signal.",
            "A <b>limiter</b> before the demodulator clips the signal. It removes the amplitude changes caused by noise and fading.",
          ]),
        ] },

      { kind: "concept", part: P5, title: "The discriminator",
        blocks: [
          T("The derivative of an FM signal has an amplitude proportional to $f_i(t)$:"),
          M("\\frac{ds(t)}{dt} = -2\\pi A_c\\big[f_c + k_f m(t)\\big]\\sin\\Big[2\\pi f_c t + 2\\pi k_f\\int_0^t m(\\tau)\\,d\\tau\\Big]"),
          L([
            "This is an AM signal with the envelope $2\\pi A_c[f_c + k_f m(t)]$. An envelope detector recovers it, and a capacitor removes the DC.",
            "A change of $A_c$ would also appear at the output, so the limiter must keep $A_c$ constant.",
            "In practice, a tuned circuit used on the slope of its response does the differentiation (<b>slope detector</b>).",
          ]),
        ] },

      { kind: "visual", part: P5, title: "The discriminator step by step",
        blocks: [
          T("An FM signal with $f_c$ = 20 kHz, $\\Delta f$ = 8 kHz and $f_m$ = 1 kHz goes through the discriminator."),
          W("discrim"),
        ] },

      { kind: "visual", part: P5, title: "The zero-crossing detector",
        blocks: [
          T("The zero-crossing detector counts the cycles. The number of cycles per second is $f_i(t)$."),
          W("zeroCross"),
        ] },

      { kind: "concept", part: P5, title: "The phase-locked loop",
        blocks: [
          T("A PLL is a feedback loop with three parts:"),
          L([
            "The <b>phase detector</b> gives a voltage that depends on the phase difference between the input and the VCO.",
            "The <b>loop filter</b> removes the high frequencies and gives the control voltage $v(t)$.",
            "The <b>VCO</b> has the frequency $f_0 + k_v v(t)$. When the loop is <b>locked</b>, this equals $f_i(t)$, so $v(t) = [f_i(t) - f_0]/k_v$.",
            "With $f_0 = f_c$: $v(t) = (k_f/k_v)\\,m(t)$. The control voltage is the message.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "The PLL demodulator",
        blocks: [
          T("Dashed: $f_i(t) - f_c$ for $\\Delta f$ = 2 kHz. Green: $k_v v(t)$, the frequency change of the VCO. The VCO can move at most $K$ away from $f_c$."),
          W("pllTrack", { K: 10 }),
        ] },

      { kind: "concept", part: P5, title: "PM demodulation",
        blocks: [L([
          "The phase of a PM signal is $k_p m(t)$, so its instantaneous frequency is $f_c + (k_p/2\\pi)\\,dm/dt$.",
          "An FM demodulator therefore gives $dm/dt$. An <b>integrator</b> after it recovers $m(t)$.",
          "A PLL with a slow loop follows only the carrier. Its phase detector output is then proportional to $k_p m(t)$.",
        ])] },

      { kind: "example", part: P5, title: "Example: the PLL demodulator",
        top: [T("An FM receiver has $f_{\\text{IF}} = 10.7\\MHz$. Its PLL has $f_0 = 10.7\\MHz$ and $k_v = 50$ kHz/V. Find the peak control voltage for $\\Delta f = 75\\kHz$, and $v$ when the input is at 10.73 MHz.")],
        blocks: [EX([
          ["Given", "$f_0 = 10.7\\MHz$, $k_v = 50$ kHz/V, $\\Delta f = 75\\kHz$"],
          ["Find", "the peak of $v(t)$, and $v$ at $f_i = 10.73\\MHz$"],
          ["Model", "When the loop is locked, $f_0 + k_v v = f_i$, so $v = (f_i - f_0)/k_v$."],
          ["Solve", M(["v_{\\max} = \\frac{75\\kHz}{50\\ \\text{kHz/V}} = 1.5\\V",
            "v = \\frac{10.73\\MHz - 10.7\\MHz}{50\\ \\text{kHz/V}} = \\frac{30}{50} = 0.6\\V"])],
          ["Check", "The output is 20 mV for each kHz of frequency change, for every input frequency at which the loop stays locked."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: FM demodulation",
        blocks: [L([
          "A discriminator gives 10 mV for each kHz of frequency change. The input has $\\Delta f = 75\\kHz$. Find the peak output voltage.",
          "Explain why a limiter is placed before a discriminator.",
          "A locked PLL has $f_0 = 455\\kHz$, $k_v = 20$ kHz/V and the control voltage 0.4 V. Find the input frequency.",
        ], { ordered: true })],
        answer: [L([
          "$75 \\times 10$ mV = 0.75 V",
          "Noise and fading change the amplitude. The discriminator output is proportional to the amplitude too, so these changes would appear at the output.",
          "$455 + 20 \\times 0.4 = 463\\kHz$",
        ], { ordered: true })] },

      /* ---------------- 6. FM in practice ---------------- */
      { kind: "concept", part: P6, title: "FM and noise",
        blocks: [L([
          "Noise adds amplitude changes and small phase changes to the received FM signal. The limiter removes the amplitude changes.",
          "When the signal is strong, the phase changes are small, so the output noise is small.",
          "Above a <b>threshold</b>, the output signal-to-noise ratio (SNR) grows with $\\beta^2$: doubling $\\Delta f$ gives about 6 dB more SNR.",
          "Below the threshold (a carrier-to-noise ratio of about 10 dB), clicks appear and the output SNR falls quickly.",
          "<b>Capture effect</b>: of two FM signals on one frequency, the receiver gives only the stronger one.",
        ])] },

      { kind: "concept", part: P6, title: "Noise at the discriminator output",
        blocks: [
          T("The discriminator output follows the frequency. A small noise phase $\\phi_n(t)$ gives the frequency noise $(1/2\\pi)\\,d\\phi_n/dt$, which is larger at high frequencies:"),
          M("S_{\\text{out}}(f) \\propto f^2, \\qquad |f| \\le W"),
          L([
            "The noise power density at the output grows with $f^2$. The high audio frequencies get the most noise (Chapter 10).",
            "Speech and music have little power at high frequencies, so their SNR there is poor.",
          ]),
        ] },

      { kind: "concept", part: P6, title: "Pre-emphasis and de-emphasis",
        blocks: [L([
          "<b>Pre-emphasis</b>: before the modulator, a filter raises the high message frequencies. Its gain rises above the corner frequency $f_1 = 1/(2\\pi\\tau)$.",
          "<b>De-emphasis</b>: after the demodulator, an RC low-pass filter with the same time constant $\\tau = RC$ lowers them again.",
          "The message comes out unchanged, but the de-emphasis filter also lowers the noise at the high frequencies.",
          "FM broadcasting uses $\\tau = 50\\us$ (Thailand, Europe) or $\\tau = 75\\us$ (USA, Korea).",
        ])] },

      { kind: "visual", part: P6, title: "The effect of de-emphasis",
        blocks: [
          T("The de-emphasis filter (green), the noise power density at the discriminator output for audio up to 15 kHz (dashed), and the noise after the filter (red)."),
          W("preEmph", { tau: 50 }),
        ] },

      { kind: "example", part: P6, title: "Example: a de-emphasis filter",
        top: [T("A de-emphasis filter for $\\tau = 50\\us$ uses $R = 10$ kΩ. Find $C$, the corner frequency $f_1$, and the gain of the filter at 15 kHz.")],
        blocks: [EX([
          ["Given", "$\\tau = 50\\us$, $R = 10$ kΩ, $f = 15\\kHz$"],
          ["Find", "$C$, $f_1$, and $|H|$ at 15 kHz"],
          ["Model", "$\\tau = RC$ and $f_1 = 1/(2\\pi\\tau)$. The gain of the RC low-pass filter is $|H(f)|$ from Chapter 2."],
          ["Solve", M(["C = \\frac{\\tau}{R} = \\frac{50 \\times 10^{-6}}{10^4} = 5\\ \\text{nF}, \\qquad f_1 = \\frac{1}{2\\pi \\times 50 \\times 10^{-6}} = 3.18\\kHz",
            "|H| = \\frac{1}{\\sqrt{1 + (15/3.18)^2}} = 0.208 = -13.7\\dB"])],
          ["Check", "The noise at 15 kHz falls by 13.7 dB. The pre-emphasis filter raised the message at 15 kHz by the same amount, so the message is unchanged."],
        ])] },

      { kind: "concept", part: P6, title: "FM stereo",
        blocks: [L([
          "A stereo station sends a left signal $L$ and a right signal $R$. A mono receiver must still give $L + R$.",
          "The baseband has $L + R$ from 30 Hz to 15 kHz, a <b>pilot</b> tone at 19 kHz, and $L - R$ as DSB-SC on a 38 kHz subcarrier.",
          "The receiver doubles the pilot to get 38 kHz, and recovers $L - R$ with a coherent detector (Chapter 6).",
          "$(L + R) + (L - R) = 2L$ and $(L + R) - (L - R) = 2R$.",
        ])] },

      { kind: "visual", part: P6, title: "The FM stereo baseband",
        blocks: [
          T("The spectrum of the stereo baseband signal that modulates the FM carrier. The 38 kHz subcarrier itself is not sent."),
          W("fnplot", { w: App.BW, h: 380, x: [0, 60], y: [0, 1.25], xticks: [0, 15, 19, 23, 38, 53], yticks: [], yaxisLine: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 30, r: 110, t: 50, b: 44 },
            curves: [{ f: (f) => 1 - 0.4 * f / 15, x: [0.03, 15], fill: "f1", cls: "s1" },
              { f: (f) => 0.5 * (1 - 0.4 * (38 - f) / 15), x: [23, 38], fill: "f3", cls: "s3" },
              { f: (f) => 0.5 * (1 - 0.4 * (f - 38) / 15), x: [38, 53], fill: "f3", cls: "s3" }],
            stems: [{ x: [19], y: [0.3], cls: "2", arrow: true }],
            labels: [[7.5, 0.4, "$L + R$", "c", "c1"], [19, 0.3, "pilot", "b", "c2"], [30.5, 0.2, "LSB", "c", "c3"], [45.5, 0.2, "USB", "c", "c3"], [38, 0.56, "$L - R$ (DSB-SC)", "b", "c3"]] }),
        ] },

      { kind: "concept", part: P6, title: "AM, FM and PM compared",
        blocks: [TB(["", "AM", "FM", "PM"], [
          ["Message in", "amplitude", "frequency", "phase"],
          ["Amplitude", "changes", "constant", "constant"],
          ["Bandwidth", "$2W$", "$2(\\Delta f + W)$", "$2(\\Delta f + W)$"],
          ["Noise", "poor", "good above the threshold", "good above the threshold"],
          ["Power amplifier", "linear", "nonlinear is allowed", "nonlinear is allowed"],
          ["Use", "MW broadcasting, aircraft radio", "FM broadcasting, two-way radio", "PSK for digital data"],
        ], { widths: [250, null, null, null], full: true })] },

      { kind: "concept", part: P6, title: "Advantages and disadvantages of FM",
        blocks: [L([
          "Above the threshold, FM gives a better output SNR than AM.",
          "The constant amplitude allows efficient nonlinear power amplifiers, and the limiter removes amplitude noise.",
          "The capture effect suppresses a weaker station on the same frequency.",
          "FM needs much more bandwidth than AM: 180 kHz for FM broadcasting, 9 kHz for MW AM.",
          "Below the threshold, the output of FM becomes worse than that of AM.",
        ])] },

      { kind: "practice", part: P6, title: "Practice: FM in practice",
        blocks: [L([
          "A de-emphasis filter has $R = 7.5$ kΩ and $C = 10$ nF. Find $\\tau$ and $f_1$.",
          "In FM stereo, the pilot is at 19 kHz. Find the subcarrier frequency of $L - R$ and the band that $L - R$ occupies.",
          "Two FM stations on the same frequency reach a receiver. One is 10 dB stronger. Explain what the listener hears.",
        ], { ordered: true })],
        answer: [L([
          "$\\tau = 75\\us$, $f_1 = 2.12\\kHz$",
          "38 kHz; 23 kHz to 53 kHz",
          "Only the stronger station (capture effect). The weaker station is suppressed.",
        ], { ordered: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P7, title: "Summary (1)",
        blocks: [L([
          "Angle modulation keeps the amplitude $A_c$ constant and puts the message in the angle $2\\pi f_c t + \\phi(t)$.",
          "PM: $\\phi(t) = k_p m(t)$. FM: $f_i(t) = f_c + k_f m(t)$, so $\\phi(t)$ is $2\\pi k_f$ times the integral of $m(t)$.",
          "For a tone, $\\Delta f = \\beta f_m$. In FM, $\\beta = \\Delta f/f_m$; in PM, $\\beta = k_p A_m$.",
          "Tone FM has lines at $f_c + nf_m$ with the amplitudes $A_c|J_n(\\beta)|$. The power $A_c^2/(2R)$ does not depend on $\\beta$.",
          "Carson's rule: $B_T \\approx 2(\\Delta f + W)$. NBFM needs $2W$, like AM.",
        ])] },

      { kind: "summary", part: P7, title: "Summary (2)",
        blocks: [L([
          "Direct FM uses a VCO. The Armstrong method uses NBFM from a crystal oscillator, frequency multipliers and a mixer.",
          "A multiplier $\\times n$ multiplies $f_c$ and $\\Delta f$ by $n$. A mixer changes only $f_c$.",
          "FM demodulators: the discriminator, the zero-crossing detector and the PLL, each after a limiter.",
          "Above the threshold, FM gives a better SNR than AM, and the SNR grows with $\\beta^2$.",
          "Pre-emphasis and de-emphasis ($\\tau = 50\\us$) lower the noise at the high audio frequencies.",
        ])] },

      { kind: "formulas", part: P7, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Angle modulation", "$s(t) = A_c\\cos[2\\pi f_c t + \\phi(t)]$"],
          ["Instantaneous frequency", "$f_i(t) = f_c + (1/2\\pi)\\,d\\phi/dt$"],
          ["PM", "$\\phi(t) = k_p m(t)$, $\\Delta\\phi = k_p|m(t)|_{\\max}$"],
          ["FM", "$f_i(t) = f_c + k_f m(t)$, $\\Delta f = k_f|m(t)|_{\\max}$"],
          ["Tone FM", "$s(t) = A_c\\cos[2\\pi f_c t + \\beta\\sin(2\\pi f_m t)]$, $\\beta = \\Delta f/f_m$"],
          ["Tone PM", "$s(t) = A_c\\cos[2\\pi f_c t + \\beta\\cos(2\\pi f_m t)]$, $\\beta = k_p A_m$"],
        ], { widths: [340, null], full: true })] },

      { kind: "formulas", part: P7, title: "Key formulas (2)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Bessel lines", "amplitude $A_c|J_n(\\beta)|$ at $f_c + nf_m$"],
          ["Power", "$P_T = A_c^2/(2R)$ for every $\\beta$"],
          ["Carson's rule", "$B_T \\approx 2(\\Delta f + W) = 2W(D + 1)$"],
          ["Frequency multiplier", "$f_c \\to nf_c$, $\\Delta f \\to n\\Delta f$"],
          ["PLL output", "$v(t) = [f_i(t) - f_0]/k_v$"],
          ["De-emphasis", "$\\tau = RC$, $f_1 = 1/(2\\pi\\tau)$"],
        ], { widths: [340, null], full: true })] },

      { kind: "terms", part: P7, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["Instantaneous frequency", "the rate of change of the angle, divided by $2\\pi$"],
          ["Frequency deviation", "$\\Delta f$, the largest change of $f_i(t)$ from $f_c$"],
          ["Modulation index", "$\\beta$, the peak phase deviation in rad"],
          ["Narrowband FM", "FM with a small $\\beta$: a carrier and two side frequencies"],
          ["Carson's rule", "the bandwidth that holds about 98 % of the power"],
          ["Limiter", "a circuit that removes the amplitude changes"],
          ["Capture effect", "the receiver gives only the stronger of two FM signals"],
        ], { widths: [360, null], full: true })] },

      { kind: "review", part: P7, title: "Review questions (1)",
        blocks: [
          Q("1. In FM, the amplitude of the modulated signal", ["follows $m(t)$", "is constant", "is zero at $\\beta$ = 2.405", "grows with $\\Delta f$"], 1),
          Q("2. Tone FM has $\\Delta f = 50\\kHz$ and $f_m = 10\\kHz$. Carson's rule gives the bandwidth", ["20 kHz", "100 kHz", "120 kHz", "140 kHz"], 2),
        ] },

      { kind: "review", part: P7, title: "Review questions (2)",
        blocks: [
          Q("3. The carrier line of tone FM disappears for the first time at $\\beta$ =", ["0.5", "1", "2.405", "10"], 2),
          Q("4. Which circuit removes the amplitude changes before an FM discriminator?", ["a limiter", "a mixer", "an envelope detector", "an integrator"], 0),
        ] },

      { kind: "review", part: P7, title: "Review questions (3)",
        blocks: [L([
          "Explain why the bandwidth of PM grows with the message frequency, but the bandwidth of FM grows only a little.",
          "Explain how pre-emphasis and de-emphasis improve the SNR of FM broadcasting.",
          "$m(t) = 3\\cos(2\\pi \\cdot 5000t)$ V, $k_f = 10$ kHz/V, $A_c = 4$ V and $f_c = 100\\MHz$. Find $\\Delta f$, $\\beta$, $s(t)$ and $B_T$.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "In PM, $\\Delta f = k_p A_m f_m$ grows with $f_m$. In FM, $\\Delta f = k_f A_m$ does not depend on $f_m$; only the part $2f_m$ of $B_T$ grows.",
          "Pre-emphasis raises the high message frequencies before the modulator. De-emphasis lowers them again after the demodulator, and lowers the noise there too.",
          "$\\Delta f = 30\\kHz$, $\\beta = 6$, $s(t) = 4\\cos[2\\pi \\cdot 10^8 t + 6\\sin(2\\pi \\cdot 5000t)]$ V, $B_T = 70\\kHz$",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P7, title: "Homework (1)",
        blocks: [L([
          "An FM transmitter has $f_c = 92.5\\MHz$ and $k_f = 20$ kHz/V. The message is $m(t) = 2.5\\cos(2\\pi \\cdot 4000t)$ V. Find $\\Delta f$, $\\beta$, the range of $f_i(t)$ and $B_T$.",
          "A PM transmitter has $A_c = 5$ V, $f_c = 20\\MHz$ and $k_p = 1.5$ rad/V. The message is $m(t) = 2\\cos(2\\pi \\cdot 3000t)$ V. Write $s(t)$ and find $\\beta$, $\\Delta f$ and $B_T$.",
          "Tone FM has $A_c = 20$ V, $\\beta = 1$, $f_m = 10\\kHz$ and $f_c = 1\\MHz$. Find the lines up to $n = 3$ from the Bessel table, and the fraction of the power inside Carson's bandwidth.",
        ], { ordered: true })],
        answer: [L([
          "$\\Delta f = 50\\kHz$, $\\beta = 12.5$, $f_i$ from 92.45 MHz to 92.55 MHz, $B_T = 108\\kHz$",
          "$s(t) = 5\\cos[2\\pi \\cdot 2 \\times 10^7 t + 3\\cos(2\\pi \\cdot 3000t)]$ V; $\\beta = 3$ rad, $\\Delta f = 9\\kHz$, $B_T = 24\\kHz$",
          "15.3 V at 1 MHz; 8.80 V at 0.99 and 1.01 MHz; 2.30 V at 0.98 and 1.02 MHz; 0.39 V at 0.97 and 1.03 MHz. $B_T = 40\\kHz$ holds 99.9 % of the power.",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (2)",
        blocks: [L([
          "Two-way radio uses $\\Delta f = 4\\kHz$ and audio up to 3 kHz. Find $D$ and $B_T$.",
          "An Armstrong transmitter makes NBFM at 200 kHz with $\\Delta f = 12.5\\Hz$. It has a multiplier ×75, a mixer with $f_{\\text{LO}} = 13.8\\MHz$ (difference frequency) and a multiplier ×80. Find $f_c$ and $\\Delta f$ at the output.",
          "A de-emphasis filter for $\\tau = 75\\us$ uses $C = 5$ nF. Find $R$ and $f_1$.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$D = 1.33$; $B_T = 2(4 + 3) = 14\\kHz$",
          "After ×75: 15 MHz and 937.5 Hz. After the mixer: 1.2 MHz. After ×80: $f_c = 96\\MHz$, $\\Delta f = 75\\kHz$.",
          "$R = 15$ kΩ; $f_1 = 2.12\\kHz$",
        ], { ordered: true, start: 4 })] },
    ],
  });
})();
