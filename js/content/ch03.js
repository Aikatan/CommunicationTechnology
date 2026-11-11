/* Chapter 3 - Signal Spectrum */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Time and frequency", P2 = "One-sided spectra", P3 = "Two-sided spectra", P4 = "Fourier series",
    P5 = "Power spectrum", P6 = "Bandwidth", P7 = "Chapter review";
  // x(t) of the examples: 5 + 8 cos(2 pi 30 t - 150) + 6 cos(2 pi 50 t - 90)
  const EXS = [[0, 5, 0], [30, 8, -150], [50, 6, -90]];

  App.registerChapter({
    id: "03", week: 3, title: "Signal Spectrum",
    slides: [
      /* ---------------- 1. Time and frequency ---------------- */
      { kind: "concept", part: P1, title: "Time domain and frequency domain",
        blocks: [L([
          "The <b>time domain</b> shows the value of a signal at each instant: $x(t)$ against $t$. An oscilloscope shows this view.",
          "The <b>frequency domain</b> shows which sinusoids make up the signal: the amplitude and the phase of each frequency component. A spectrum analyzer shows this view.",
          "The plot of the components against frequency is the <b>spectrum</b> of the signal.",
          "Both views describe the same signal. Filters, modulation and bandwidth are easier to study in the frequency domain.",
        ])] },

      { kind: "visual", part: P1, title: "A signal and its spectrum",
        blocks: [
          T("Left: the sum of three sinusoids in the time domain. Right: the amplitude spectrum, with one line for each sinusoid. The buttons add or remove a sinusoid."),
          W("timeFreq"),
        ] },

      { kind: "practice", part: P1, title: "Practice: time domain and frequency domain",
        blocks: [
          Q("Which instrument shows a signal in the frequency domain?", [
            "an oscilloscope", "a spectrum analyzer", "a voltmeter", "a signal generator",
          ], 1),
          Q("How many lines does the amplitude spectrum of $2\\cos(2\\pi \\cdot 100t) + \\cos(2\\pi \\cdot 300t)$ have?", [
            "one line, at 200 Hz", "two lines, at 100 Hz and 300 Hz",
            "three lines", "two lines, at 1 Hz and 2 Hz",
          ], 1),
        ] },

      /* ---------------- 2. One-sided spectra ---------------- */
      { kind: "concept", part: P2, title: "The one-sided line spectrum",
        blocks: [
          T("Write each sinusoid in the cosine form $A\\cos(2\\pi f t + \\phi)$, with $A > 0$ and $-180^\\circ < \\phi \\le 180^\\circ$. Then:"),
          L([
            "The <b>amplitude spectrum</b> has a vertical line with the height $A$ at the frequency $f$.",
            "The <b>phase spectrum</b> has a point at the height $\\phi$ at the same frequency $f$.",
            "A DC term $A_0$ is a line at $f = 0$. A negative DC term $-A_0$ has the amplitude $A_0$ and the phase $180^\\circ$.",
            "This spectrum uses only $f \\ge 0$, so it is called <b>one-sided</b>.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "The spectrum of one sinusoid",
        blocks: [
          T("The sliders set $A$, $f$ and $\\phi$ of $x(t) = A\\cos(2\\pi f t + \\phi)$. Right: its amplitude and phase spectra."),
          W("specBuilder", { A: 1.5, f: 2, ph: -60 }),
        ] },

      { kind: "example", part: P2, title: "Example: one-sided spectrum",
        top: [T("Find the one-sided spectrum of $x(t) = 5 - 8\\cos(60\\pi t + 30^\\circ) + 6\\sin(100\\pi t)$.")],
        blocks: [EX([
          ["Given", "$x(t) = 5 - 8\\cos(60\\pi t + 30^\\circ) + 6\\sin(100\\pi t)$"],
          ["Find", "the frequency, the amplitude and the phase of each component"],
          ["Model", "$-\\cos\\theta = \\cos(\\theta - 180^\\circ)$, $\\sin\\theta = \\cos(\\theta - 90^\\circ)$, and $f = \\omega/2\\pi$"],
          ["Solve", M("x(t) = 5 + 8\\cos(2\\pi \\cdot 30t - 150^\\circ) + 6\\cos(2\\pi \\cdot 50t - 90^\\circ)"),
            TB(["$f$ (Hz)", "0", "30", "50"], [["amplitude $A$", "5", "8", "6"], ["phase $\\phi$", "0°", "\u2212150°", "\u221290°"]], { center: [1, 2, 3], widths: [260, 130, 130, 130] })],
          ["Check", "Every amplitude is positive, and every phase is between $-180^\\circ$ and $180^\\circ$."],
        ])] },

      { kind: "visual", part: P2, title: "The spectrum of the example",
        blocks: [
          T("Top: the one-sided amplitude spectrum of $x(t)$. Bottom: the one-sided phase spectrum."),
          W("lineSpec", { comps: EXS, fmax: 60, two: false }),
        ] },

      { kind: "practice", part: P2, title: "Practice: one-sided spectra",
        blocks: [
          T("Write each signal in cosine form, and give its one-sided amplitude and phase spectra."),
          L([
            "$y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\sin(200\\pi t - 30^\\circ)$",
            "$z(t) = -6 + 10\\sin(40\\pi t + 120^\\circ)$",
          ], { ordered: true }),
        ],
        answer: [L([
          "$y(t) = 3 + 4\\cos(2\\pi \\cdot 40t + 45^\\circ) + 2\\cos(2\\pi \\cdot 100t + 60^\\circ)$: amplitudes 3, 4, 2 at 0, 40, 100 Hz; phases 0°, 45°, 60°",
          "$z(t) = -6 + 10\\cos(2\\pi \\cdot 20t + 30^\\circ)$: amplitude 6 with phase 180° at 0 Hz; amplitude 10 with phase 30° at 20 Hz",
        ], { ordered: true })] },

      /* ---------------- 3. Two-sided spectra ---------------- */
      { kind: "concept", part: P3, title: "Positive and negative frequencies",
        blocks: [
          T("Euler's formula splits a sinusoid into two phasors that turn in opposite directions:"),
          M("A\\cos(2\\pi f t + \\phi) = \\frac{A}{2}e^{j\\phi}e^{j2\\pi f t} + \\frac{A}{2}e^{-j\\phi}e^{-j2\\pi f t}"),
          L([
            "The first phasor turns counter-clockwise: a positive frequency $+f$. The second phasor turns clockwise: a negative frequency $-f$.",
            "The two phasors are <b>complex conjugates</b>, so their sum is always real.",
            "A negative frequency is a part of the mathematical model. It is not a second physical signal.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "The two-sided line spectrum",
        blocks: [L([
          "Each sinusoid gives two lines, at $+f$ and at $-f$. Each line has the height $A/2$.",
          "The line at $+f$ has the phase $\\phi$. The line at $-f$ has the phase $-\\phi$.",
          "A DC term stays as one line at $f = 0$, with its full value.",
          "The amplitude spectrum is <b>even</b>: it is symmetric about $f = 0$. The phase spectrum is <b>odd</b>: the phase at $-f$ is the negative of the phase at $+f$.",
          "The Fourier transform in Chapter 4 always gives a two-sided spectrum.",
        ])] },

      { kind: "visual", part: P3, title: "One-sided and two-sided spectra",
        blocks: [
          T("The same signal $x(t)$ as in the example. The buttons switch between the one-sided and the two-sided spectrum."),
          W("lineSpec", { comps: EXS, fmax: 60, two: true, toggle: true }),
        ] },

      { kind: "example", part: P3, title: "Example: two-sided spectrum",
        top: [T("Find the two-sided spectrum of $x(t) = 5 + 8\\cos(2\\pi \\cdot 30t - 150^\\circ) + 6\\cos(2\\pi \\cdot 50t - 90^\\circ)$.")],
        blocks: [EX([
          ["Given", "one-sided amplitudes 5, 8, 6 at 0, 30, 50 Hz, with the phases 0°, $-150^\\circ$, $-90^\\circ$"],
          ["Find", "the height and the phase of every line from $-50$ Hz to 50 Hz"],
          ["Model", "Each sinusoid gives $A/2$ at $\\pm f$, with the phases $\\pm\\phi$. The DC line keeps its value."],
          ["Solve", TB(["$f$ (Hz)", "\u221250", "\u221230", "0", "30", "50"], [["amplitude", "3", "4", "5", "4", "3"], ["phase", "90°", "150°", "0°", "\u2212150°", "\u221290°"]], { center: [1, 2, 3, 4, 5], widths: [200, 120, 120, 120, 120, 120] })],
          ["Check", "The amplitude spectrum is even and the phase spectrum is odd. The two lines at $\\pm30$ Hz add up to 8, the one-sided amplitude."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: two-sided spectra",
        blocks: [
          T("Give the two-sided amplitude and phase spectra of:"),
          L([
            "$y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\sin(200\\pi t - 30^\\circ)$ (the previous practice)",
            "$w(t) = 12\\cos(2\\pi \\cdot 1000t + 60^\\circ) + 4\\sin(2\\pi \\cdot 3000t)$",
          ], { ordered: true }),
        ],
        answer: [L([
          "Lines 1, 2, 3, 2, 1 at $-100$, $-40$, 0, 40, 100 Hz; phases $-60^\\circ$, $-45^\\circ$, 0°, 45°, 60°",
          "Lines 2, 6, 6, 2 at $-3$, $-1$, 1, 3 kHz; phases 90°, $-60^\\circ$, 60°, $-90^\\circ$",
        ], { ordered: true })] },

      /* ---------------- 4. Fourier series ---------------- */
      { kind: "concept", part: P4, title: "Periodic signals and harmonics",
        blocks: [L([
          "A periodic signal with the period $T_0$ repeats $f_0 = 1/T_0$ times in one second. $f_0$ is the <b>fundamental frequency</b>.",
          "Every practical periodic signal is a sum of a DC term and sinusoids at the frequencies $f_0$, $2f_0$, $3f_0$ and so on.",
          "The sinusoid at the frequency $nf_0$ is the <b>harmonic</b> number $n$. The first harmonic is the fundamental.",
          "The spectrum of a periodic signal has lines only at the harmonic frequencies $nf_0$.",
        ])] },

      { kind: "concept", part: P4, title: "The Fourier series",
        blocks: [
          T("A periodic signal $x(t)$ with the fundamental frequency $f_0$ is a <b>Fourier series</b>:"),
          M(["x(t) = A_0 + \\sum_{n=1}^{\\infty} A_n\\cos(2\\pi n f_0 t + \\phi_n) = \\sum_{n=-\\infty}^{\\infty} c_n\\, e^{j2\\pi n f_0 t}",
            "c_n = \\frac{1}{T_0}\\int_{T_0} x(t)\\, e^{-j2\\pi n f_0 t}\\, dt"]),
          L([
            "$c_n$ is the line of the two-sided spectrum at $nf_0$. $c_0 = A_0$ is the DC value, the average of $x(t)$ over one period.",
            "For $n \\ge 1$, the magnitude of $c_n$ is $A_n/2$, and the angle of $c_n$ is $\\phi_n$.",
          ]),
        ] },

      { kind: "concept", part: P4, title: "Fourier series of a square wave",
        blocks: [
          T("A square wave switches between $+A$ and $-A$. It is $+A$ in the first half of each period. Its Fourier series is"),
          M("x(t) = \\frac{4A}{\\pi}\\left[\\sin(2\\pi f_0 t) + \\frac{1}{3}\\sin(2\\pi\\, 3f_0 t) + \\frac{1}{5}\\sin(2\\pi\\, 5f_0 t) + \\dots\\right]"),
          L([
            "Only the odd harmonics are present. The DC value is 0.",
            "The amplitude of the harmonic $n$ is $A_n = 4A/(n\\pi)$. It falls as $1/n$.",
            "A sum of a few harmonics already looks like a square wave. More harmonics give sharper edges.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Building a square wave from harmonics",
        blocks: [
          T("Dashed: the square wave with $A = 1$. Solid: the sum of the harmonics up to $n = N$. Bottom: the one-sided amplitude spectrum."),
          W("harmonics", { N: 5 }),
        ] },

      { kind: "example", part: P4, title: "Example: harmonics of a square wave",
        top: [T("A square wave switches between +5 V and \u22125 V at $f_0 = 1\\kHz$. Find its first three nonzero harmonics.")],
        blocks: [EX([
          ["Given", "$A = 5$ V, $f_0 = 1\\kHz$"],
          ["Find", "the amplitude, the frequency and the phase of the harmonics 1, 3 and 5"],
          ["Model", "$A_n = 4A/(n\\pi)$ for odd $n$, and $\\sin\\theta = \\cos(\\theta - 90^\\circ)$"],
          ["Solve", M(["A_1 = \\frac{20}{\\pi} = 6.37\\V, \\quad A_3 = \\frac{20}{3\\pi} = 2.12\\V, \\quad A_5 = \\frac{20}{5\\pi} = 1.27\\V",
            "x(t) \\approx 6.37\\cos(2\\pi \\cdot 1000t - 90^\\circ) + 2.12\\cos(2\\pi \\cdot 3000t - 90^\\circ)",
            "\\qquad\\quad + \\ 1.27\\cos(2\\pi \\cdot 5000t - 90^\\circ) \\ \\text{V}"])],
          ["Check", "The lines are at 1, 3 and 5 kHz, all with the phase $-90^\\circ$. The fundamental, 6.37 V, is larger than the peak of the square wave."],
        ])] },

      { kind: "concept", part: P4, title: "The rectangular pulse train",
        blocks: [
          T("A pulse train has the height $A$, the pulse width $\\tau$ and the period $T_0$. The <b>duty cycle</b> is $d = \\tau/T_0$. With a pulse centred at $t = 0$:"),
          M("c_n = A\\,d\\,\\sinc(nd), \\qquad c_0 = A\\,d"),
          L([
            "The lines are at $nf_0$. Their heights follow the envelope $A\\,d\\,\\sinc(f\\tau)$.",
            "The envelope is zero at $f = 1/\\tau$, $2/\\tau$ and so on. A negative $c_n$ means the phase $180^\\circ$.",
            "A narrower pulse moves the first zero, $1/\\tau$, to a higher frequency.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Pulse train: duty cycle and spectrum",
        blocks: [
          T("Top: the pulse train with $A = 1$ and $T_0 = 1\\ms$. Bottom: the two-sided lines $c_n$ and the envelope $A\\,d\\,\\sinc(f\\tau)$ (dashed)."),
          W("pulseTrain", { d: 0.25 }),
        ] },

      { kind: "example", part: P4, title: "Example: spectrum of a pulse train",
        top: [T("A pulse train has $A = 4$ V, $\\tau = 0.25\\ms$ and $T_0 = 1\\ms$. Find $c_0$ to $c_4$ and the first zero of the envelope.")],
        blocks: [EX([
          ["Given", "$A = 4$ V, $\\tau = 0.25\\ms$, $T_0 = 1\\ms$"],
          ["Find", "the lines $c_0$ to $c_4$, and the frequency of the first zero"],
          ["Model", "$d = \\tau/T_0$, $f_0 = 1/T_0$, and $c_n = A\\,d\\,\\sinc(nd)$"],
          ["Solve", M(["d = 0.25, \\quad f_0 = 1\\kHz, \\quad A\\,d = 1\\V",
            "c_0 = 1\\V, \\quad c_1 = \\sinc(0.25) = 0.900\\V, \\quad c_2 = 0.637\\V, \\quad c_3 = 0.300\\V, \\quad c_4 = 0",
            "\\text{first zero at } 1/\\tau = 4\\kHz"])],
          ["Check", "The line at 4 kHz is zero, because 4 kHz is $1/\\tau$. The one-sided amplitudes $A_n = 2c_n$ are 1.80 V, 1.27 V and 0.60 V."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: pulse train",
        blocks: [
          T("A pulse train has $A = 10$ V, $\\tau = 0.2\\ms$ and $T_0 = 1\\ms$."),
          L([
            "Find the duty cycle, the DC value and $f_0$.",
            "Find the lines $c_1$, $c_2$ and $c_3$.",
            "Find the frequency of the first zero of the envelope. How many harmonics are below it?",
          ], { ordered: true }),
        ],
        answer: [L([
          "$d = 0.2$, $c_0 = 2$ V, $f_0 = 1\\kHz$",
          "$c_1 = 2\\sinc(0.2) = 1.87$ V, $c_2 = 1.51$ V, $c_3 = 1.01$ V",
          "$1/\\tau = 5\\kHz$. Four harmonics, at 1, 2, 3 and 4 kHz, are below it.",
        ], { ordered: true })] },

      /* ---------------- 5. Power spectrum ---------------- */
      { kind: "concept", part: P5, title: "Parseval's theorem",
        blocks: [
          T("The average power of a periodic signal is the sum of the powers of its spectral lines:"),
          M("P = \\frac{1}{T_0}\\int_{T_0} |x(t)|^2\\,dt = \\sum_{n=-\\infty}^{\\infty} |c_n|^2 = A_0^2 + \\sum_{n=1}^{\\infty} \\frac{A_n^2}{2}"),
          L([
            "Each line carries the power $|c_n|^2$. The two lines at $\\pm nf_0$ together carry $A_n^2/2$.",
            "The power can be found in the time domain or in the frequency domain. Both give the same value.",
            "The <b>power spectrum</b> shows $|c_n|^2$ against frequency. It shows where the power of the signal is.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "Power in each harmonic",
        blocks: [
          T("Each bar is the power of one harmonic as a percent of the total power. The slider adds the harmonics from $n = 0$ up to $n = N$."),
          W("parseval", { start: "square", N: 5 }),
        ] },

      { kind: "example", part: P5, title: "Example: power of a square wave",
        top: [T("Find the power of the \u00b15 V square wave, and the power in its harmonics 1, 3 and 5.")],
        blocks: [EX([
          ["Given", "$A = 5$ V; $A_n = 4A/(n\\pi)$ for odd $n$"],
          ["Find", "the total power $P$, and the power in the harmonics 1, 3 and 5"],
          ["Model", "Time domain: $|x(t)|^2 = A^2$ at every instant. Frequency domain: $P_n = A_n^2/2 = 8A^2/(n\\pi)^2$."],
          ["Solve", M(["P = A^2 = 25\\W",
            "P_1 = \\frac{8 \\times 25}{\\pi^2} = 20.26\\W, \\quad P_3 = \\frac{20.26}{9} = 2.25\\W, \\quad P_5 = \\frac{20.26}{25} = 0.81\\W"])],
          ["Check", "The three harmonics carry 23.3 W, which is 93.3 % of the power. The fundamental alone carries 81.1 %."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: power and Parseval",
        blocks: [L([
          "Find the power of $x(t) = 5 + 8\\cos(2\\pi \\cdot 30t - 150^\\circ) + 6\\cos(2\\pi \\cdot 50t - 90^\\circ)$ from its two-sided spectrum.",
          "A pulse train has $A = 4$ V and $d = 0.25$. Find the total power, the DC power, and the part of the power in the DC term and the fundamental.",
        ], { ordered: true })],
        answer: [L([
          "$P = 3^2 + 4^2 + 5^2 + 4^2 + 3^2 = 75\\W$, the same as $25 + 32 + 18$",
          "$P = A^2 d = 4\\W$; DC: $c_0^2 = 1\\W$; DC and fundamental: $1 + 2 \\times 0.900^2 = 2.62\\W$, which is 65.5 %",
        ], { ordered: true })] },

      /* ---------------- 6. Bandwidth ---------------- */
      { kind: "concept", part: P6, title: "Bandwidth of a signal",
        blocks: [L([
          "The <b>bandwidth</b> of a signal is the width of the band of frequencies that holds most of its power.",
          "For a pulse train, most of the power is below the first zero of the envelope. The <b>first-null bandwidth</b> is $B \\approx 1/\\tau$.",
          "Narrow pulses need a wide bandwidth: half the pulse width needs twice the bandwidth.",
          "A channel with a smaller bandwidth removes the high harmonics. The pulses then lose their sharp edges, as Chapter 1 showed.",
        ])] },

      { kind: "example", part: P6, title: "Example: bandwidth of a pulse train",
        top: [T("A pulse train has $\\tau = 50\\us$ and $T_0 = 200\\us$. Find the first-null bandwidth and the lines inside it.")],
        blocks: [EX([
          ["Given", "$\\tau = 50\\us$, $T_0 = 200\\us$"],
          ["Find", "the bandwidth $B$, and the frequencies of the lines below $B$"],
          ["Model", "$B \\approx 1/\\tau$ and $f_0 = 1/T_0$"],
          ["Solve", "$B = 1/(50\\times10^{-6}) = 20\\kHz$ and $f_0 = 5\\kHz$. The lines are at 0, 5, 10 and 15 kHz. The line at 20 kHz is zero."],
          ["Check", "$d = 0.25$, so every fourth harmonic is zero. A channel for this signal needs a bandwidth of about 20 kHz."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: bandwidth",
        blocks: [L([
          "Data pulses have the width $\\tau = 1\\us$. Find the first-null bandwidth.",
          "A \u00b15 V square wave at 2 kHz passes through an ideal low-pass channel with the cutoff 11 kHz. Which harmonics pass? What part of the power passes?",
        ], { ordered: true })],
        answer: [L([
          "$B \\approx 1/\\tau = 1\\MHz$",
          "The harmonics at 2, 6 and 10 kHz pass; 14 kHz is stopped. They carry 23.3 W of 25 W, which is 93.3 % of the power.",
        ], { ordered: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P7, title: "Summary (1)",
        blocks: [L([
          "The time domain shows $x(t)$ against $t$. The frequency domain shows the amplitude and the phase of each sinusoid in the signal.",
          "For a line spectrum, write each term as $A\\cos(2\\pi f t + \\phi)$ with $A > 0$ and $-180^\\circ < \\phi \\le 180^\\circ$.",
          "The one-sided spectrum has a line $A$ at $f$. The two-sided spectrum has two lines $A/2$ at $\\pm f$, with the phases $\\pm\\phi$.",
          "The two-sided amplitude spectrum is even, and the phase spectrum is odd.",
        ])] },

      { kind: "summary", part: P7, title: "Summary (2)",
        blocks: [L([
          "A periodic signal has lines only at the harmonics $nf_0$, where $f_0 = 1/T_0$. The Fourier series gives the lines $c_n$.",
          "A square wave has only odd harmonics, with $A_n = 4A/(n\\pi)$.",
          "A pulse train has $c_n = A\\,d\\,\\sinc(nd)$. The envelope is zero at $f = 1/\\tau$, $2/\\tau$ and so on.",
          "Parseval's theorem: the power is the sum of the powers of the lines.",
          "The first-null bandwidth of a pulse train is $B \\approx 1/\\tau$: narrow pulses need a wide bandwidth.",
        ])] },

      { kind: "formulas", part: P7, title: "Key formulas",
        blocks: [TB(["Quantity", "Formula"], [
          ["One-sided line", "height $A$ at $f$, phase $\\phi$"],
          ["Two-sided lines", "height $A/2$ at $\\pm f$, phases $\\pm\\phi$"],
          ["Harmonics", "$f_0 = 1/T_0$; lines at $nf_0$"],
          ["Square wave $\\pm A$", "$A_n = 4A/(n\\pi)$ for odd $n$"],
          ["Pulse train", "$c_n = A\\,d\\,\\sinc(nd)$, $d = \\tau/T_0$"],
          ["Parseval", "$P = \\sum |c_n|^2 = A_0^2 + \\sum A_n^2/2$"],
          ["First-null bandwidth", "$B \\approx 1/\\tau$"],
        ], { widths: [360, null], full: true })] },

      { kind: "terms", part: P7, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["Spectrum", "the amplitudes and phases of the sinusoids in a signal, against frequency"],
          ["Amplitude spectrum", "the height of each line against frequency"],
          ["Phase spectrum", "the phase of each line against frequency"],
          ["Two-sided spectrum", "a spectrum with lines at negative and positive frequencies"],
          ["Harmonic", "a component at an integer multiple $nf_0$ of the fundamental"],
          ["Fourier series", "a periodic signal written as a sum of harmonics"],
          ["Duty cycle", "the pulse width divided by the period, $\\tau/T_0$"],
          ["Bandwidth", "the band of frequencies that holds most of the power"],
        ], { widths: [320, null], full: true })] },

      { kind: "review", part: P7, title: "Review questions (1)",
        blocks: [
          Q("1. In the two-sided spectrum of $6\\cos(2\\pi \\cdot 100t + 40^\\circ)$, what is the line at $-100$ Hz?", ["3, with the phase $40^\\circ$", "3, with the phase $-40^\\circ$", "6, with the phase $-40^\\circ$", "6, with the phase $40^\\circ$"], 1),
          Q("2. Which harmonics does a square wave contain?", ["only even harmonics", "only odd harmonics", "all harmonics", "only the fundamental"], 1),
        ] },

      { kind: "review", part: P7, title: "Review questions (2)",
        blocks: [
          Q("3. A pulse train has $\\tau = 0.1\\ms$. Where is the first zero of its envelope?", ["1 kHz", "5 kHz", "10 kHz", "100 kHz"], 2),
          Q("4. A signal has the two-sided lines 2 V, 3 V and 2 V at $-1$, 0 and 1 kHz. What is its average power?", ["7 W", "13 W", "17 W", "49 W"], 2),
        ] },

      { kind: "review", part: P7, title: "Review questions (3)",
        blocks: [L([
          "Explain why the two-sided amplitude spectrum of a real signal is symmetric about $f = 0$.",
          "Explain why narrow pulses need a wide bandwidth.",
          "Write $v(t) = -4 + 6\\sin(2\\pi \\cdot 500t + 30^\\circ)$ in cosine form, and give its one-sided spectra.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "A real signal has conjugate pairs: the line at $-f$ has the same height as the line at $+f$, and the opposite phase.",
          "The envelope is zero first at $f = 1/\\tau$. A smaller $\\tau$ moves this zero, and most of the power, to higher frequencies.",
          "$v(t) = -4 + 6\\cos(2\\pi \\cdot 500t - 60^\\circ)$: amplitude 4 with phase 180° at 0 Hz; amplitude 6 with phase $-60^\\circ$ at 500 Hz.",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P7, title: "Homework (1)",
        blocks: [L([
          "Give the one-sided and the two-sided spectra of $x(t) = 2 - 6\\cos(2\\pi \\cdot 200t - 20^\\circ) + 3\\sin(2\\pi \\cdot 600t + 45^\\circ)$.",
          "Find the average power of $x(t)$ in problem 1 from its spectrum.",
          "A \u00b13 V square wave has $f_0 = 500$ Hz. Find the amplitudes and the frequencies of its first four nonzero harmonics.",
        ], { ordered: true })],
        answer: [L([
          "One-sided: 2 at 0 Hz; 6 with $160^\\circ$ at 200 Hz; 3 with $-45^\\circ$ at 600 Hz. Two-sided: 2 at 0; 3 with $\\pm160^\\circ$ at $\\pm200$ Hz; 1.5 with $\\mp45^\\circ$ at $\\pm600$ Hz.",
          "$P = 2^2 + 6^2/2 + 3^2/2 = 26.5\\W$",
          "3.82 V at 0.5 kHz, 1.27 V at 1.5 kHz, 0.76 V at 2.5 kHz, 0.55 V at 3.5 kHz",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (2)",
        blocks: [L([
          "A pulse train has $A = 5$ V, $\\tau = 0.1\\ms$ and $T_0 = 0.5\\ms$. Find $d$, $f_0$, $c_0$, $c_1$, $c_2$ and the first-null bandwidth.",
          "For the pulse train in problem 4, find the total power and the DC power.",
          "A channel passes 0 to 3.4 kHz. Which harmonics of a 1 kHz square wave pass? What part of the power passes?",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$d = 0.2$, $f_0 = 2\\kHz$, $c_0 = 1$ V, $c_1 = 0.935$ V, $c_2 = 0.757$ V, $B \\approx 10\\kHz$",
          "$P = A^2 d = 5\\W$; DC power $c_0^2 = 1\\W$",
          "The harmonics at 1 and 3 kHz pass. They carry $(8/\\pi^2)(1 + 1/9) = 90.1$ % of the power.",
        ], { ordered: true, start: 4 })] },
    ],
  });
})();
