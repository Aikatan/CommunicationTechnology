/* Chapter 3 - Fourier Series and Fourier Transform */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Fourier series", P2 = "Power and bandwidth", P3 = "The Fourier transform", P4 = "Transform pairs",
    P5 = "Properties", P6 = "Modulation", P7 = "Applications", P8 = "Chapter review";

  App.registerChapter({
    id: "03", week: 3, title: "Fourier Series and Fourier Transform",
    slides: [
      /* ---------------- 1. Fourier series ---------------- */
      { kind: "concept", part: P1, title: "Periodic signals and the Fourier series",
        blocks: [
          T("A periodic signal with the period $T_0$ has the <b>fundamental frequency</b> $f_0 = 1/T_0$. It is a <b>Fourier series</b>: a DC term plus sinusoids at the <b>harmonics</b> $nf_0$."),
          M(["x(t) = A_0 + \\sum_{n=1}^{\\infty} A_n\\cos(2\\pi n f_0 t + \\phi_n) = \\sum_{n=-\\infty}^{\\infty} c_n\\, e^{j2\\pi n f_0 t}",
            "c_n = \\frac{1}{T_0}\\int_{T_0} x(t)\\, e^{-j2\\pi n f_0 t}\\, dt"]),
          L([
            "The spectrum has lines only at the harmonics. The first harmonic, at $f_0$, is the fundamental.",
            "$c_n$ is the line of the two-sided spectrum at $nf_0$. $c_0 = A_0$ is the DC value, the average of $x(t)$ over one period.",
            "For $n \\ge 1$, the magnitude of $c_n$ is $A_n/2$, and the angle of $c_n$ is $\\phi_n$.",
          ]),
        ] },

      { kind: "concept", part: P1, title: "Fourier series of a square wave",
        blocks: [
          T("A square wave switches between $+A$ and $-A$. It is $+A$ in the first half of each period. Its Fourier series is"),
          M("x(t) = \\frac{4A}{\\pi}\\left[\\sin(2\\pi f_0 t) + \\frac{1}{3}\\sin(2\\pi\\, 3f_0 t) + \\frac{1}{5}\\sin(2\\pi\\, 5f_0 t) + \\dots\\right]"),
          L([
            "Only the odd harmonics are present. The DC value is 0.",
            "The amplitude of the harmonic $n$ is $A_n = 4A/(n\\pi)$. It falls as $1/n$.",
            "A sum of a few harmonics already looks like a square wave. More harmonics give sharper edges.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Building a square wave from harmonics",
        blocks: [
          T("Dashed: the square wave with $A = 1$. Solid: the sum of the harmonics up to $n = N$. Bottom: the one-sided amplitude spectrum."),
          W("harmonics", { N: 5 }),
        ] },

      { kind: "example", part: P1, title: "Example: harmonics of a square wave",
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

      { kind: "concept", part: P1, title: "The sinc function",
        blocks: [
          M("\\sinc(x) = \\frac{\\sin(\\pi x)}{\\pi x}, \\qquad \\sinc(0) = 1"),
          W("fnplot", { w: App.BW, h: 270, x: [-5, 5], y: [-0.4, 1.2], xticks: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], yticks: [0, 1], xlabel: "$x$", ylabel: "$\\sinc(x)$", xaxis: "zero", pad: { l: 64, r: 30, t: 44, b: 44 }, curves: [{ f: (x) => App.dsp.sinc(x), cls: "s1", n: 800 }] }),
          L([
            "$\\sinc(x) = 0$ at $x = \\pm1, \\pm2, \\pm3$ and so on. The peaks become smaller as $|x|$ grows.",
            "The lines of a pulse train follow a sinc function. Section 3 shows that the spectrum of one pulse is a sinc function too.",
          ]),
        ] },

      { kind: "concept", part: P1, title: "The rectangular pulse train",
        blocks: [
          T("A pulse train has the height $A$, the pulse width $\\tau$ and the period $T_0$. The <b>duty cycle</b> is $d = \\tau/T_0$. With a pulse centred at $t = 0$:"),
          M("c_n = A\\,d\\,\\sinc(nd), \\qquad c_0 = A\\,d"),
          L([
            "The lines are at $nf_0$. Their heights follow the envelope $A\\,d\\,\\sinc(f\\tau)$.",
            "The envelope is zero at $f = 1/\\tau$, $2/\\tau$ and so on. A negative $c_n$ means the phase $180^\\circ$.",
            "A narrower pulse moves the first zero, $1/\\tau$, to a higher frequency.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Pulse train: duty cycle and spectrum",
        blocks: [
          T("Top: the pulse train with $A = 1$ and $T_0 = 1\\ms$. Bottom: the two-sided lines $c_n$ and the envelope $A\\,d\\,\\sinc(f\\tau)$ (dashed)."),
          W("pulseTrain", { d: 0.25 }),
        ] },

      { kind: "example", part: P1, title: "Example: spectrum of a pulse train",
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

      { kind: "practice", part: P1, title: "Practice: pulse train",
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

      /* ---------------- 2. Power and bandwidth ---------------- */
      { kind: "concept", part: P2, title: "Parseval's theorem",
        blocks: [
          T("The average power of a periodic signal is the sum of the powers of its spectral lines:"),
          M("P = \\frac{1}{T_0}\\int_{T_0} |x(t)|^2\\,dt = \\sum_{n=-\\infty}^{\\infty} |c_n|^2 = A_0^2 + \\sum_{n=1}^{\\infty} \\frac{A_n^2}{2}"),
          L([
            "Each line carries the power $|c_n|^2$. The two lines at $\\pm nf_0$ together carry $A_n^2/2$.",
            "The power can be found in the time domain or in the frequency domain. Both give the same value.",
            "The <b>power spectrum</b> shows $|c_n|^2$ against frequency. It shows where the power of the signal is.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Power in each harmonic",
        blocks: [
          T("Each bar is the power of one harmonic as a percent of the total power. The slider adds the harmonics from $n = 0$ up to $n = N$."),
          W("parseval", { start: "square", N: 5 }),
        ] },

      { kind: "example", part: P2, title: "Example: power of a square wave",
        top: [T("Find the power of the \u00b15 V square wave, and the power in its harmonics 1, 3 and 5.")],
        blocks: [EX([
          ["Given", "$A = 5$ V; $A_n = 4A/(n\\pi)$ for odd $n$"],
          ["Find", "the total power $P$, and the power in the harmonics 1, 3 and 5"],
          ["Model", "Time domain: $|x(t)|^2 = A^2$ at every instant. Frequency domain: $P_n = A_n^2/2 = 8A^2/(n\\pi)^2$."],
          ["Solve", M(["P = A^2 = 25\\W",
            "P_1 = \\frac{8 \\times 25}{\\pi^2} = 20.26\\W, \\quad P_3 = \\frac{20.26}{9} = 2.25\\W, \\quad P_5 = \\frac{20.26}{25} = 0.81\\W"])],
          ["Check", "The three harmonics carry 23.3 W, which is 93.3 % of the power. The fundamental alone carries 81.1 %."],
        ])] },

      { kind: "concept", part: P2, title: "Bandwidth of a signal",
        blocks: [L([
          "The <b>bandwidth</b> of a signal is the width of the band of frequencies that holds most of its power.",
          "For a pulse train, most of the power is below the first zero of the envelope at $1/\\tau$. This is the <b>first-null bandwidth</b>, $B \\approx 1/\\tau$.",
          "Narrow pulses need a wide bandwidth: half the pulse width needs twice the bandwidth. Pulses with $\\tau = 50\\us$ need about 20 kHz.",
          "A channel with a smaller bandwidth removes the high harmonics. The pulses then lose their sharp edges, as Chapter 1 showed.",
        ])] },

      { kind: "practice", part: P2, title: "Practice: power and bandwidth",
        blocks: [L([
          "Use the two-sided spectrum to find the power of $x(t) = 5 + 8\\cos(2\\pi \\cdot 30t - 150^\\circ) + 6\\cos(2\\pi \\cdot 50t - 90^\\circ)$.",
          "A pulse train has $A = 4$ V and $d = 0.25$. Find the total power, the DC power, and the part of the power in the DC term and the fundamental.",
          "A \u00b15 V square wave at 2 kHz passes through an ideal low-pass channel with the cutoff 11 kHz. Which harmonics pass? What part of the power passes?",
        ], { ordered: true })],
        answer: [L([
          "$P = 3^2 + 4^2 + 5^2 + 4^2 + 3^2 = 75\\W$, the same as $25 + 32 + 18$",
          "$P = A^2 d = 4\\W$; DC: $c_0^2 = 1\\W$; DC and fundamental: $1 + 2 \\times 0.900^2 = 2.62\\W$, which is 65.5 %",
          "The harmonics at 2, 6 and 10 kHz pass; 14 kHz is stopped. They carry 23.3 W of 25 W, which is 93.3 % of the power.",
        ], { ordered: true })] },

      /* ---------------- 3. The Fourier transform ---------------- */
      { kind: "concept", part: P3, title: "From the Fourier series to the transform",
        blocks: [L([
          "A periodic signal has spectral lines at the harmonics $nf_0$. The lines are $f_0 = 1/T_0$ apart.",
          "Keep one pulse the same and make the period $T_0$ longer. The lines come closer together, and each line becomes smaller.",
          "When $T_0 \\to \\infty$, only one pulse is left. The lines merge into a continuous curve.",
          "This curve is the spectrum of a non-periodic signal. The <b>Fourier transform</b> gives this spectrum.",
        ])] },

      { kind: "visual", part: P3, title: "From lines to a continuous spectrum",
        blocks: [
          T("Top: pulses with the width $\\tau = 1\\ms$ and the period $T_0$. Bottom: the lines $T_0 c_n$ and the curve $\\tau\\sinc(f\\tau)$ (dashed), in mV/Hz."),
          W("ftLimit", { T0: "2" }),
        ] },

      { kind: "concept", part: P3, title: "The Fourier transform",
        blocks: [
          T("The Fourier transform $X(f)$ of a signal $x(t)$, and the inverse transform, are"),
          M("X(f) = \\int_{-\\infty}^{\\infty} x(t)\\,e^{-j2\\pi f t}\\,dt, \\qquad x(t) = \\int_{-\\infty}^{\\infty} X(f)\\,e^{j2\\pi f t}\\,df"),
          L([
            "$X(f)$ is the spectrum of $x(t)$, and $f$ is the frequency in Hz. The pair is written $x(t) \\leftrightarrow X(f)$.",
            "$X(f)$ is complex. $|X(f)|$ is the amplitude spectrum, and the angle of $X(f)$ is the phase spectrum.",
            "If $x(t)$ is in volts, $X(f)$ is in V/Hz. It is a <b>spectral density</b>: an amplitude per hertz.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Reading a Fourier transform",
        blocks: [L([
          "The value at $f = 0$ is the area under $x(t)$, because $e^{0} = 1$ in the definition.",
          "For a real signal, $|X(-f)| = |X(f)|$, and the phase at $-f$ is the negative of the phase at $f$, as in Chapter 2.",
          "A pulse, or any other non-periodic signal, has a continuous spectrum. A periodic signal has lines.",
          "A signal that changes fast has a wide spectrum. A signal that changes slowly has a narrow spectrum.",
          "Every signal with finite energy has a Fourier transform.",
        ])] },

      { kind: "example", part: P3, title: "Example: transform of a rectangular pulse",
        top: [T("Find the Fourier transform of the pulse $x(t) = A\\rect(t/\\tau)$: the value $A$ for $|t| < \\tau/2$, and 0 outside.")],
        blocks: [EX([
          ["Given", "$x(t) = A$ for $-\\tau/2 < t < \\tau/2$, and $x(t) = 0$ outside"],
          ["Find", "$X(f)$"],
          ["Model", "the definition of $X(f)$, and $e^{j\\theta} - e^{-j\\theta} = 2j\\sin\\theta$"],
          ["Solve", M(["X(f) = \\int_{-\\tau/2}^{\\tau/2} A\\,e^{-j2\\pi f t}\\,dt = A\\,\\frac{e^{-j\\pi f \\tau} - e^{j\\pi f \\tau}}{-j2\\pi f}",
            "\\qquad = \\frac{A\\sin(\\pi f \\tau)}{\\pi f} = A\\tau\\sinc(f\\tau)"])],
          ["Check", "$X(0) = A\\tau$, the area of the pulse. $X(f) = 0$ at $f = \\pm1/\\tau$, $\\pm2/\\tau$ and so on."],
        ])] },

      { kind: "example", part: P3, title: "Example: a pulse of 2 V and 0.5 ms",
        top: [T("A pulse has the height 2 V and the width 0.5 ms. Find $X(0)$, the zeros of $X(f)$, and $X(f)$ at 1 kHz.")],
        blocks: [EX([
          ["Given", "$A = 2$ V, $\\tau = 0.5\\ms$"],
          ["Find", "$X(0)$, the zeros of $X(f)$, and $X(f)$ at $f = 1\\kHz$"],
          ["Model", "$X(f) = A\\tau\\sinc(f\\tau)$, with $\\sinc(x) = 0$ at $x = \\pm1, \\pm2, \\dots$"],
          ["Solve", M(["X(0) = A\\tau = 2 \\times 0.5\\times10^{-3} = 10^{-3}\\ \\text{V/Hz}",
            "\\text{zeros at } f = \\pm1/\\tau = \\pm2\\kHz,\\ \\pm4\\kHz,\\ \\dots",
            "X(1\\kHz) = 10^{-3}\\sinc(0.5) = 0.637\\times10^{-3}\\ \\text{V/Hz}"])],
          ["Check", "The unit of $X(f)$ is V/Hz. At 1 kHz, halfway to the first zero, $X(f)$ is 63.7 % of $X(0)$."],
        ])] },

      { kind: "example", part: P3, title: "Example: transform of a decaying exponential",
        top: [T("Find the Fourier transform of $x(t) = 5e^{-100t}u(t)$ V, the signal of the energy example in Chapter 2.")],
        blocks: [EX([
          ["Given", "$x(t) = 5e^{-100t}$ V for $t \\ge 0$, and 0 for $t < 0$"],
          ["Find", "$X(f)$, and $|X(f)|$ and the phase at $f = 0$ and at $f = 15.9$ Hz"],
          ["Model", "the definition of $X(f)$, with the integral from 0 to $\\infty$"],
          ["Solve", M(["X(f) = \\int_0^{\\infty} 5e^{-100t}e^{-j2\\pi f t}\\,dt = \\frac{5}{100 + j2\\pi f}, \\qquad X(0) = 0.05\\ \\text{V/Hz}",
            "f = 15.9\\Hz:\\ 2\\pi f = 100, \\quad X = \\frac{5}{100 + j100} = 0.0354\\angle{-}45^\\circ\\ \\text{V/Hz}"])],
          ["Check", "At 15.9 Hz the amplitude is 0.707 times $X(0)$. For large $f$, $|X(f)|$ falls as $1/f$."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: Fourier transforms",
        blocks: [L([
          "Find $X(f)$ of the pulse $x(t) = 3\\rect(t/2\\ms)$ V. Give $X(0)$ and the first zero.",
          "Find $X(f)$ of $x(t) = 4e^{-200t}u(t)$ V. Give $|X(f)|$ and the phase at $f = 0$ and at $f = 31.8$ Hz.",
        ], { ordered: true })],
        answer: [L([
          "$X(f) = 6\\times10^{-3}\\sinc(0.002f)$ V/Hz; $X(0) = 6\\times10^{-3}$ V/Hz; the first zero is at 500 Hz",
          "$X(f) = 4/(200 + j2\\pi f)$; $X(0) = 0.02$ V/Hz with the phase 0; at 31.8 Hz, $|X| = 0.0141$ V/Hz with the phase $-45^\\circ$",
        ], { ordered: true })] },

      /* ---------------- 4. Transform pairs ---------------- */
      { kind: "concept", part: P4, title: "Pulse width and spectrum width",
        blocks: [
          T("The rectangular pulse and the sinc function are a transform pair:"),
          M("A\\rect(t/\\tau) \\;\\leftrightarrow\\; A\\tau\\sinc(f\\tau)"),
          L([
            "Most of the spectrum is between $-1/\\tau$ and $1/\\tau$, inside the first zeros.",
            "A narrow pulse has a wide spectrum. A wide pulse has a narrow spectrum. The width $\\tau$ times the first-null bandwidth $1/\\tau$ is always 1.",
            "Section 1 found the same envelope $\\sinc(f\\tau)$ for the lines of a pulse train.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Pulse width and spectrum width",
        blocks: [
          T("Top: a pulse of 1 V with the width $\\tau$. Bottom: its transform $X(f) = \\tau\\sinc(f\\tau)$. The shaded part is between the first zeros."),
          W("rectSinc", { tau: 1 }),
        ] },

      { kind: "concept", part: P4, title: "Impulses and sinusoids",
        blocks: [
          M(["\\delta(t) \\;\\leftrightarrow\\; 1, \\qquad 1 \\;\\leftrightarrow\\; \\delta(f), \\qquad e^{j2\\pi f_0 t} \\;\\leftrightarrow\\; \\delta(f - f_0)",
            "A\\cos(2\\pi f_0 t) \\;\\leftrightarrow\\; \\frac{A}{2}\\,\\delta(f - f_0) + \\frac{A}{2}\\,\\delta(f + f_0)"]),
          L([
            "An impulse in time has a flat spectrum: it contains all frequencies with the same size.",
            "A constant (DC) has all of its spectrum at $f = 0$: an impulse in frequency.",
            "A sinusoid gives two impulses at $\\pm f_0$, each with the area $A/2$. These are the lines of the two-sided spectrum in Chapter 2.",
            "So the transform of a periodic signal is a set of impulses at $nf_0$ with the areas $c_n$.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "A gallery of transform pairs",
        blocks: [
          T("Left: a signal $x(t)$. Right: its Fourier transform $X(f)$. The buttons choose the pair."),
          W("ftPairs", { start: "rect" }),
        ] },

      { kind: "concept", part: P4, title: "Fourier transform pairs",
        blocks: [TB(["Signal $x(t)$", "Transform $X(f)$"], [
          ["$A\\rect(t/\\tau)$", "$A\\tau\\sinc(f\\tau)$"],
          ["$\\sinc(2Wt)$", "$\\rect(f/2W)/(2W)$"],
          ["$e^{-at}u(t)$, with $a > 0$", "$1/(a + j2\\pi f)$"],
          ["$\\delta(t)$", "$1$"],
          ["$1$", "$\\delta(f)$"],
          ["$\\cos(2\\pi f_0 t)$", "$[\\delta(f - f_0) + \\delta(f + f_0)]/2$"],
          ["$\\sin(2\\pi f_0 t)$", "$[\\delta(f - f_0) - \\delta(f + f_0)]/(2j)$"],
        ], { widths: [460, null], full: true })] },

      { kind: "example", part: P4, title: "Example: transform of a sum of sinusoids",
        top: [T("Find the Fourier transform of $x(t) = 4 + 6\\cos(2\\pi \\cdot 50t) - 2\\sin(2\\pi \\cdot 200t)$.")],
        blocks: [EX([
          ["Given", "a DC term 4, a cosine of 6 at 50 Hz, and a sine of $-2$ at 200 Hz"],
          ["Find", "$X(f)$"],
          ["Model", "linearity, with the pairs for 1, cos and sin from the table"],
          ["Solve", M(["X(f) = 4\\,\\delta(f) + 3\\,\\delta(f - 50) + 3\\,\\delta(f + 50) - \\frac{2}{2j}\\big[\\delta(f - 200) - \\delta(f + 200)\\big]",
            "\\qquad = 4\\,\\delta(f) + 3\\,\\delta(f - 50) + 3\\,\\delta(f + 50) + j\\,\\delta(f - 200) - j\\,\\delta(f + 200)"])],
          ["Check", "$-2\\sin\\theta = 2\\cos(\\theta + 90^\\circ)$: the impulses at $\\pm200$ Hz have the size 1 and the phases $\\pm90^\\circ$, as in a two-sided spectrum."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: transform pairs",
        blocks: [
          T("Find the Fourier transform of each signal."),
          L([
            "$x(t) = 3 + 10\\cos(2\\pi \\cdot 400t)$",
            "$y(t) = 4\\sin(2\\pi \\cdot 50t)$",
            "$z(t) = 6\\sinc(2000t)$ V. Give the height and the width of $Z(f)$.",
          ], { ordered: true }),
        ],
        answer: [L([
          "$X(f) = 3\\delta(f) + 5\\delta(f - 400) + 5\\delta(f + 400)$",
          "$Y(f) = -2j\\,\\delta(f - 50) + 2j\\,\\delta(f + 50)$",
          "$2W = 2000$, so $W = 1\\kHz$: $Z(f) = 3\\times10^{-3}\\rect(f/2000)$, the height $3\\times10^{-3}$ V/Hz for $|f| < 1\\kHz$",
        ], { ordered: true })] },

      /* ---------------- 5. Properties ---------------- */
      { kind: "concept", part: P5, title: "Linearity and time shift",
        blocks: [L([
          "<b>Linearity</b>: $a\\,x_1(t) + b\\,x_2(t) \\leftrightarrow a\\,X_1(f) + b\\,X_2(f)$. The transform of a sum is the sum of the transforms.",
          "<b>Time shift</b>: $x(t - t_0) \\leftrightarrow X(f)\\,e^{-j2\\pi f t_0}$, for a delay $t_0$.",
          "A delay does not change the amplitude spectrum, because $|e^{-j2\\pi f t_0}| = 1$.",
          "A delay adds the phase $-2\\pi f t_0$ radians, or $-360^\\circ f t_0$. This phase grows linearly with the frequency.",
        ])] },

      { kind: "visual", part: P5, title: "A delay changes only the phase",
        blocks: [
          T("Left: a pulse of 1 ms, delayed by $t_0$ (dashed: no delay). Right: the amplitude and the phase of its transform."),
          W("timeShift", { t0: 0.5 }),
        ] },

      { kind: "concept", part: P5, title: "Time scaling and duality",
        blocks: [L([
          "<b>Time scaling</b>: $x(at) \\leftrightarrow X(f/a)/|a|$.",
          "With $a > 1$ the signal is compressed in time. Its spectrum becomes wider by the factor $a$ and lower by the factor $a$.",
          "A recording played at twice the speed has all its frequencies doubled.",
          "<b>Duality</b>: if $x(t) \\leftrightarrow X(f)$, then $X(t) \\leftrightarrow x(-f)$. So a sinc pulse in time has a rectangular spectrum.",
        ])] },

      { kind: "concept", part: P5, title: "Frequency shift and convolution",
        blocks: [L([
          "<b>Frequency shift</b>: $x(t)\\,e^{j2\\pi f_0 t} \\leftrightarrow X(f - f_0)$. Multiplication by a complex exponential moves the spectrum by $f_0$.",
          "<b>Convolution</b>: $x(t) * h(t) \\leftrightarrow X(f)\\,H(f)$. Convolution in time is multiplication in frequency.",
          "<b>Multiplication</b>: $x(t)\\,y(t) \\leftrightarrow X(f) * Y(f)$. Multiplication in time is convolution in frequency.",
          "Section 6 uses the frequency shift for modulation. Section 7 uses the convolution property for filters.",
        ])] },

      { kind: "concept", part: P5, title: "Fourier transform properties",
        blocks: [TB(["Property", "Signal", "Transform"], [
          ["Linearity", "$a\\,x_1(t) + b\\,x_2(t)$", "$a\\,X_1(f) + b\\,X_2(f)$"],
          ["Time shift", "$x(t - t_0)$", "$X(f)\\,e^{-j2\\pi f t_0}$"],
          ["Time scaling", "$x(at)$", "$X(f/a)/|a|$"],
          ["Duality", "$X(t)$", "$x(-f)$"],
          ["Frequency shift", "$x(t)\\,e^{j2\\pi f_0 t}$", "$X(f - f_0)$"],
          ["Convolution", "$x(t) * h(t)$", "$X(f)\\,H(f)$"],
          ["Multiplication", "$x(t)\\,y(t)$", "$X(f) * Y(f)$"],
        ], { widths: [300, 400, null], full: true })] },

      { kind: "example", part: P5, title: "Example: a delayed pulse",
        top: [T("A pulse of 4 V lasts from $t = 0$ to $t = 2\\ms$. Find $X(f)$, and its amplitude and phase at 250 Hz.")],
        blocks: [EX([
          ["Given", "$A = 4$ V, $\\tau = 2\\ms$; the centre of the pulse is at $t_0 = 1\\ms$"],
          ["Find", "$X(f)$, and $|X(f)|$ and the phase at 250 Hz"],
          ["Model", "the pulse $4\\rect(t/\\tau)$ delayed by $t_0$: the rect pair and the time shift"],
          ["Solve", M(["X(f) = A\\tau\\sinc(f\\tau)\\,e^{-j2\\pi f t_0} = 8\\times10^{-3}\\sinc(0.002f)\\,e^{-j2\\pi f \\times 0.001}",
            "|X(250)| = 8\\times10^{-3} \\times \\sinc(0.5) = 5.09\\times10^{-3}\\ \\text{V/Hz}",
            "\\text{phase} = -360^\\circ \\times 250 \\times 0.001 = -90^\\circ"])],
          ["Check", "$|X(f)|$ is the same as for the pulse centred at $t = 0$. Only the phase changed."],
        ])] },

      { kind: "example", part: P5, title: "Example: time scaling",
        top: [T("$x(t) = e^{-t}u(t)$ has $X(f) = 1/(1 + j2\\pi f)$. Use the scaling property to find the transform of $y(t) = e^{-4t}u(t)$.")],
        blocks: [EX([
          ["Given", "$x(t) \\leftrightarrow 1/(1 + j2\\pi f)$, and $y(t) = x(4t)$"],
          ["Find", "$Y(f)$"],
          ["Model", "$x(at) \\leftrightarrow X(f/a)/|a|$ with $a = 4$"],
          ["Solve", M("Y(f) = \\frac{1}{4} \\cdot \\frac{1}{1 + j2\\pi f/4} = \\frac{1}{4 + j2\\pi f}")],
          ["Check", "This is the pair $1/(a + j2\\pi f)$ with $a = 4$. The phase $-45^\\circ$ moves from 0.159 Hz to 0.637 Hz: the spectrum is 4 times wider."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: properties",
        blocks: [
          T("The pulse $x(t) = \\rect(t/\\tau)$ with $\\tau = 1\\ms$ has $X(f) = 10^{-3}\\sinc(10^{-3}f)$."),
          L([
            "Find the transform of $x(t - 3\\ms)$, and its phase at 100 Hz.",
            "Find the transform of $x(2t)$. Where is its first zero?",
            "Find the transform of $3e^{-2(t - 1)}u(t - 1)$.",
          ], { ordered: true }),
        ],
        answer: [L([
          "$10^{-3}\\sinc(10^{-3}f)\\,e^{-j2\\pi f \\times 0.003}$; the phase at 100 Hz is $-108^\\circ$",
          "$0.5\\times10^{-3}\\sinc(0.5\\times10^{-3}f)$; the first zero is at 2 kHz",
          "$3e^{-j2\\pi f}/(2 + j2\\pi f)$: the pair with $a = 2$, times 3, delayed by 1 s",
        ], { ordered: true })] },

      /* ---------------- 6. Modulation ---------------- */
      { kind: "concept", part: P6, title: "The modulation theorem",
        blocks: [
          T("A cosine is the sum of two complex exponentials at $+f_c$ and $-f_c$. The frequency shift property then gives the <b>modulation theorem</b>:"),
          M("x(t)\\cos(2\\pi f_c t) \\;\\leftrightarrow\\; \\frac{1}{2}X(f - f_c) + \\frac{1}{2}X(f + f_c)"),
          L([
            "A <b>baseband</b> signal has its spectrum around $f = 0$. The multiplication by the carrier moves the spectrum to $\\pm f_c$: the result is a <b>bandpass</b> signal.",
            "Each copy has half the height of $X(f)$.",
            "A message with the bandwidth $W$ gives a bandpass signal from $f_c - W$ to $f_c + W$. The bandwidth becomes $2W$.",
          ]),
        ] },

      { kind: "visual", part: P6, title: "Moving a spectrum to the carrier frequency",
        blocks: [
          T("Top: $x(t) = m(t)\\cos(2\\pi f_c t)$. Bottom: $M(f)$ (dashed) and $X(f)$."),
          W("modShift", { fc: 5, W: 1 }),
        ] },

      { kind: "example", part: P6, title: "Example: a squared cosine times a cosine",
        top: [T("Find the two-sided spectrum of $x(t) = \\cos^2(2\\pi \\cdot 50t)\\cos(2\\pi \\cdot 400t)$.")],
        blocks: [EX([
          ["Given", "$\\cos^2(2\\pi \\cdot 50t)$ times the carrier $\\cos(2\\pi \\cdot 400t)$"],
          ["Find", "the frequencies and the heights of the lines"],
          ["Model", "$\\cos^2\\theta = 1/2 + \\cos(2\\theta)/2$, then the modulation theorem"],
          ["Solve", M(["\\cos^2(2\\pi \\cdot 50t) = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos(2\\pi \\cdot 100t):\\ \\text{lines } \\tfrac{1}{2} \\text{ at } 0 \\text{ and } \\tfrac{1}{4} \\text{ at } {\\pm}100\\Hz",
            "X(f):\\ \\tfrac{1}{4} \\text{ at } {\\pm}400\\Hz, \\quad \\tfrac{1}{8} \\text{ at } {\\pm}300\\Hz \\text{ and } {\\pm}500\\Hz"])],
          ["Check", "$x(t) = 0.5\\cos(2\\pi \\cdot 400t) + 0.25\\cos(2\\pi \\cdot 300t) + 0.25\\cos(2\\pi \\cdot 500t)$. The line at $f_c$ comes from the DC term."],
        ])] },

      { kind: "concept", part: P6, title: "The product modulator",
        blocks: [
          T("A product modulator multiplies the message $m(t)$ by the carrier $A\\cos(2\\pi f_c t)$:"),
          M("x(t) = A\\,m(t)\\cos(2\\pi f_c t) \\;\\leftrightarrow\\; X(f) = \\frac{A}{2}\\big[M(f - f_c) + M(f + f_c)\\big]"),
          L([
            "A line of $M(f)$ at $f_m$ appears at $f_c + f_m$ and $f_c - f_m$, and also at $-f_c + f_m$ and $-f_c - f_m$.",
            "The height of each line is multiplied by $A/2$.",
            "The lines above $f_c$ form the <b>upper sideband</b>. The lines below $f_c$ form the <b>lower sideband</b>. Chapter 5 uses these terms for AM.",
          ]),
        ] },

      { kind: "visual", part: P6, title: "The spectrum of a product modulator",
        blocks: [
          T("Top: the spectrum $M(f)$ of $m(t) = 4\\cos(2\\pi \\cdot 10t) + 2\\cos(2\\pi \\cdot 25t)$. Bottom: $X(f)$. The sliders set $A$ and $f_c$."),
          W("lineMod", { A: 3, fc: 100 }),
        ] },

      { kind: "example", part: P6, title: "Example: lines after a product modulator",
        top: [T("$m(t) = 4\\cos(2\\pi \\cdot 10t) + 2\\cos(2\\pi \\cdot 25t)$ is multiplied by the carrier $3\\cos(2\\pi \\cdot 100t)$. Find $X(f)$.")],
        blocks: [EX([
          ["Given", "$M(f)$: the lines 2 at $\\pm10$ Hz and 1 at $\\pm25$ Hz; $A = 3$, $f_c = 100$ Hz"],
          ["Find", "the frequencies and the heights of the lines of $X(f)$"],
          ["Model", "$X(f) = (A/2)[M(f - f_c) + M(f + f_c)]$, with $A/2 = 1.5$"],
          ["Solve", TB(["$f$ (Hz)", "\u00b175", "\u00b190", "\u00b1110", "\u00b1125"], [["height", "1.5", "3", "3", "1.5"]], { center: [1, 2, 3, 4], widths: [200, 140, 140, 140, 140] })],
          ["Check", "The lines at 90 and 110 Hz come from the line at 10 Hz. In time, $x(t)$ has the amplitudes 3, 6, 6 and 3 at 75, 90, 110 and 125 Hz."],
        ])] },

      { kind: "example", part: P6, title: "Example: find the carrier from the spectra",
        top: [T("$M(f)$ has the lines 4 at $\\pm5\\kHz$. $X(f)$ of $x(t) = A\\,m(t)\\cos(2\\pi f_c t)$ has the lines 6 at $\\pm45\\kHz$ and $\\pm55\\kHz$. Find $A$ and $f_c$.")],
        blocks: [EX([
          ["Given", "$M(f)$: 4 at $\\pm5\\kHz$; $X(f)$: 6 at $\\pm45\\kHz$ and $\\pm55\\kHz$"],
          ["Find", "the carrier amplitude $A$ and the carrier frequency $f_c$"],
          ["Model", "The lines of $X(f)$ are at $\\pm f_c \\pm f_m$, with the height $(A/2) \\times 4$."],
          ["Solve", M("f_c = \\frac{45 + 55}{2} = 50\\kHz, \\qquad \\frac{A}{2} \\times 4 = 6 \\;\\Rightarrow\\; A = 3")],
          ["Check", "$f_c \\pm f_m = 50 \\pm 5$ gives 45 kHz and 55 kHz, and $1.5 \\times 4 = 6$."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: find the carrier",
        blocks: [
          T("Left: the two-sided spectrum of $m(t)$. Right: the positive-frequency part of the spectrum of $x(t) = A\\,m(t)\\cos(2\\pi f_c t)$. Find $A$, $f_c$ and the bandwidth of $x(t)$."),
          W("specFig", { xlabel: "$f$ (kHz)", plots: [
            { name: "$M(f)$", w: 420, h: 270, x: [-4.4, 4.4], ticks: [-3, -1, 0, 1, 3], ymax: 2.7, lines: [[-3, 1], [-1, 2], [1, 2], [3, 1]], cls: "1" },
            { name: "$X(f)$, $f > 0$", w: 660, h: 270, x: [15, 25], ticks: [15, 17, 19, 21, 23, 25], ymax: 6.5, lines: [[17, 2.5], [19, 5], [21, 5], [23, 2.5]], cls: "2" },
          ] }),
        ],
        answer: [T("$f_c = 20\\kHz$, the centre of the lines. $(A/2) \\times 2 = 5$, so $A = 5$. $x(t)$ uses 17 to 23 kHz: the bandwidth is 6 kHz.")] },

      { kind: "practice", part: P6, title: "Practice: product spectra",
        blocks: [
          T("Find the two-sided spectrum (the frequencies and the heights of the lines) of each signal."),
          L([
            "$x_1(t) = 2\\cos(2\\pi \\cdot 30t)\\cos(2\\pi \\cdot 200t)$",
            "$x_2(t) = 2m(t)\\cos(2\\pi \\cdot 50000t)$, with $m(t) = 6\\cos(2\\pi \\cdot 3000t) + 2\\cos(2\\pi \\cdot 5000t)$. Give also the bandwidth.",
            "$x_3(t) = \\cos^2(2\\pi \\cdot 100t)\\cos(2\\pi \\cdot 2000t)$",
          ], { ordered: true }),
        ],
        answer: [L([
          "0.5 at $\\pm170$ Hz and $\\pm230$ Hz",
          "3 at $\\pm47\\kHz$ and $\\pm53\\kHz$; 1 at $\\pm45\\kHz$ and $\\pm55\\kHz$; the bandwidth is 10 kHz",
          "0.25 at $\\pm2000$ Hz; 0.125 at $\\pm1800$ Hz and $\\pm2200$ Hz",
        ], { ordered: true })] },

      /* ---------------- 7. Applications ---------------- */
      { kind: "concept", part: P7, title: "Filtering in the frequency domain",
        blocks: [L([
          "An LTI system gives $y(t) = x(t) * h(t)$. The convolution property gives $Y(f) = H(f)\\,X(f)$.",
          "$H(f)$, the Fourier transform of the impulse response $h(t)$, is the frequency response of Chapter 2.",
          "The output spectrum is the input spectrum times $H(f)$: the amplitudes multiply, and the phases add.",
          "An <b>ideal low-pass filter</b> has $H(f) = 1$ for $|f| < B$, and $H(f) = 0$ outside. It keeps the part of the spectrum below the cutoff $B$ and removes the rest.",
        ])] },

      { kind: "concept", part: P7, title: "Coherent demodulation",
        blocks: [
          T("The receiver multiplies $x(t) = m(t)\\cos(2\\pi f_c t)$ by the same carrier:"),
          M(["v(t) = m(t)\\cos^2(2\\pi f_c t) = \\frac{1}{2}m(t) + \\frac{1}{2}m(t)\\cos(2\\pi\\, 2f_c t)",
            "V(f) = \\frac{1}{2}M(f) + \\frac{1}{4}M(f - 2f_c) + \\frac{1}{4}M(f + 2f_c)"]),
          L([
            "A low-pass filter with a cutoff between $W$ and $2f_c - W$ keeps only the part at $f = 0$. Its output is $m(t)/2$.",
            "The receiver carrier must have the same frequency and phase as the transmitter carrier. Chapter 5 shows what happens when it does not.",
          ]),
        ] },

      { kind: "visual", part: P7, title: "Modulation and demodulation, step by step",
        blocks: [
          T("The spectra at four points of the system, with $W = 1\\kHz$ and $f_c = 5\\kHz$. The frequency axes are in kHz."),
          W("demod"),
        ] },

      { kind: "example", part: P7, title: "Example: coherent demodulation",
        top: [T("$m(t) = 2\\cos(2\\pi \\cdot 1000t)$ is sent as $x(t) = m(t)\\cos(2\\pi \\cdot 20000t)$. The receiver multiplies by the same carrier and uses an ideal low-pass filter.")],
        blocks: [EX([
          ["Given", "$m(t) = 2\\cos(2\\pi \\cdot 1000t)$, $f_c = 20\\kHz$, the cutoff $B = 5\\kHz$"],
          ["Find", "the lines of $V(f)$, and the output $y(t)$"],
          ["Model", "$v(t) = m(t)/2 + (m(t)/2)\\cos(2\\pi\\, 2f_c t)$, then the low-pass filter"],
          ["Solve", M(["v(t) = \\cos(2\\pi \\cdot 1000t) + 0.5\\cos(2\\pi \\cdot 39000t) + 0.5\\cos(2\\pi \\cdot 41000t)",
            "V(f):\\ 0.5 \\text{ at } {\\pm}1\\kHz, \\quad 0.25 \\text{ at } {\\pm}39\\kHz \\text{ and } {\\pm}41\\kHz",
            "y(t) = \\cos(2\\pi \\cdot 1000t)"])],
          ["Check", "$y(t) = m(t)/2$. The lines at 39 kHz and 41 kHz are far above the cutoff of 5 kHz."],
        ])] },

      { kind: "practice", part: P7, title: "Practice: applications",
        blocks: [L([
          "A signal has the two-sided lines 2 at $\\pm1\\kHz$ and 1 at $\\pm4\\kHz$. It passes an ideal low-pass filter with the gain 3 and the cutoff 2.5 kHz. Give the output spectrum.",
          "Coherent demodulation uses $f_c = 100\\kHz$ for a message with $W = 5\\kHz$. Which cutoff frequencies of the low-pass filter work?",
        ], { ordered: true })],
        answer: [L([
          "The lines 6 at $\\pm1\\kHz$; the lines at $\\pm4\\kHz$ are removed",
          "Any cutoff $B$ with $5\\kHz < B < 195\\kHz$",
        ], { ordered: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P8, title: "Summary (1)",
        blocks: [L([
          "A periodic signal has lines only at the harmonics $nf_0$, where $f_0 = 1/T_0$. The Fourier series gives the lines $c_n$.",
          "A square wave has only odd harmonics, with $A_n = 4A/(n\\pi)$.",
          "A pulse train has $c_n = A\\,d\\,\\sinc(nd)$. The envelope is zero at $f = 1/\\tau$, $2/\\tau$ and so on.",
          "Parseval's theorem: the power is the sum of the powers of the lines.",
          "The first-null bandwidth of a pulse train is $B \\approx 1/\\tau$: narrow pulses need a wide bandwidth.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (2)",
        blocks: [L([
          "The Fourier transform $X(f)$ gives the spectrum of a non-periodic signal. It is a continuous function of $f$, in V/Hz.",
          "$|X(f)|$ is the amplitude spectrum, and the angle of $X(f)$ is the phase spectrum. For a real signal, $|X(f)|$ is even.",
          "$A\\rect(t/\\tau) \\leftrightarrow A\\tau\\sinc(f\\tau)$: a narrow pulse has a wide spectrum.",
          "A sinusoid has two impulses of the area $A/2$ at $\\pm f_0$. An impulse has a flat spectrum.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (3)",
        blocks: [L([
          "A delay changes only the phase, by $-360^\\circ f t_0$. Compression in time makes the spectrum wider.",
          "Modulation moves the spectrum to $\\pm f_c$ with half the height. The bandwidth becomes $2W$.",
          "A filter multiplies the spectrum: $Y(f) = H(f)X(f)$. Coherent demodulation with a low-pass filter gives $m(t)/2$.",
        ])] },

      { kind: "formulas", part: P8, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Harmonics", "$f_0 = 1/T_0$; lines at $nf_0$"],
          ["Square wave $\\pm A$", "$A_n = 4A/(n\\pi)$ for odd $n$"],
          ["Pulse train", "$c_n = A\\,d\\,\\sinc(nd)$, $d = \\tau/T_0$"],
          ["Parseval", "$P = \\sum |c_n|^2 = A_0^2 + \\sum A_n^2/2$"],
          ["First-null bandwidth", "$B \\approx 1/\\tau$"],
        ], { widths: [360, null], full: true })] },

      { kind: "formulas", part: P8, title: "Key formulas (2)",
        blocks: [
          T("<b>Fourier transform</b> and <b>inverse transform</b>:"),
          M("X(f) = \\int_{-\\infty}^{\\infty} x(t)\\,e^{-j2\\pi f t}\\,dt, \\qquad x(t) = \\int_{-\\infty}^{\\infty} X(f)\\,e^{j2\\pi f t}\\,df"),
          T("<b>Modulation theorem</b> and <b>filtering</b>:"),
          M("x(t)\\cos(2\\pi f_c t) \\leftrightarrow \\frac{1}{2}X(f - f_c) + \\frac{1}{2}X(f + f_c), \\qquad Y(f) = H(f)\\,X(f)"),
        ] },

      { kind: "formulas", part: P8, title: "Key formulas (3)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Rectangular pulse", "$A\\rect(t/\\tau) \\leftrightarrow A\\tau\\sinc(f\\tau)$"],
          ["Exponential pulse", "$e^{-at}u(t) \\leftrightarrow 1/(a + j2\\pi f)$"],
          ["Cosine", "$A\\cos(2\\pi f_0 t) \\leftrightarrow (A/2)[\\delta(f - f_0) + \\delta(f + f_0)]$"],
          ["Time shift", "$x(t - t_0) \\leftrightarrow X(f)\\,e^{-j2\\pi f t_0}$"],
          ["Time scaling", "$x(at) \\leftrightarrow X(f/a)/|a|$"],
          ["Product modulator", "$A\\,m(t)\\cos(2\\pi f_c t) \\leftrightarrow (A/2)[M(f - f_c) + M(f + f_c)]$"],
        ], { widths: [330, null], full: true })] },

      { kind: "terms", part: P8, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Harmonic", "a component at an integer multiple $nf_0$ of the fundamental"],
          ["Fourier series", "a periodic signal written as a sum of harmonics"],
          ["Duty cycle", "the pulse width divided by the period, $\\tau/T_0$"],
          ["Power spectrum", "the power $|c_n|^2$ of each line against frequency"],
          ["Bandwidth", "the band of frequencies that holds most of the power"],
        ], { widths: [320, null], full: true })] },

      { kind: "terms", part: P8, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["Fourier transform", "the spectrum $X(f)$ of a signal, a function of frequency"],
          ["Baseband signal", "a signal with its spectrum around $f = 0$"],
          ["Bandpass signal", "a signal with its spectrum around $\\pm f_c$"],
          ["Sideband", "the part of a modulated spectrum above or below $f_c$"],
          ["Coherent demodulation", "multiplication by the carrier, then a low-pass filter"],
        ], { widths: [400, null], full: true })] },

      { kind: "review", part: P8, title: "Review questions (1)",
        blocks: [
          Q("1. Which harmonics does a square wave contain?", ["only even harmonics", "only odd harmonics", "all harmonics", "only the fundamental"], 1),
          Q("2. A signal has the two-sided lines 2 V, 3 V and 2 V at $-1$, 0 and 1 kHz. What is its average power?", ["7 W", "13 W", "17 W", "49 W"], 2),
        ] },

      { kind: "review", part: P8, title: "Review questions (2)",
        blocks: [
          Q("3. A signal is delayed by $t_0$. What changes in its spectrum?", ["only the amplitude spectrum", "only the phase spectrum", "both spectra", "nothing"], 1),
          Q("4. A message with the bandwidth 4 kHz is multiplied by $\\cos(2\\pi \\cdot 100000t)$. Which band does the result use?", ["0 to 4 kHz", "96 to 100 kHz", "96 to 104 kHz", "100 to 104 kHz"], 2),
        ] },

      { kind: "review", part: P8, title: "Review questions (3)",
        blocks: [L([
          "Explain why a short pulse needs a wide bandwidth. Use $\\rect(t/\\tau) \\leftrightarrow \\tau\\sinc(f\\tau)$.",
          "Explain how coherent demodulation recovers the message. Sketch the spectra.",
          "Find the two-sided spectrum of $3\\cos(2\\pi \\cdot 200t)\\cos(2\\pi \\cdot 5000t)$.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "The first zero is at $1/\\tau$. A smaller $\\tau$ moves the zero, and most of the energy, to a higher frequency.",
          "A second multiplication by the carrier gives copies at 0 and at $\\pm2f_c$. A low-pass filter keeps the copy at 0, which is $m(t)/2$.",
          "0.75 at $\\pm4800$ Hz and $\\pm5200$ Hz",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P8, title: "Homework (1)",
        blocks: [L([
          "A \u00b13 V square wave has $f_0 = 500$ Hz. Find the amplitudes and the frequencies of its first four nonzero harmonics.",
          "A pulse train has $A = 5$ V, $\\tau = 0.1\\ms$ and $T_0 = 0.5\\ms$. Find $d$, $f_0$, $c_0$, $c_1$, $c_2$, and the bandwidth up to the first zero.",
          "For the pulse train in problem 2, find the total power and the DC power.",
        ], { ordered: true })],
        answer: [L([
          "3.82 V at 0.5 kHz, 1.27 V at 1.5 kHz, 0.76 V at 2.5 kHz, 0.55 V at 3.5 kHz",
          "$d = 0.2$, $f_0 = 2\\kHz$, $c_0 = 1$ V, $c_1 = 0.935$ V, $c_2 = 0.757$ V, $B \\approx 10\\kHz$",
          "$P = A^2 d = 5\\W$; DC power $c_0^2 = 1\\W$",
        ], { ordered: true })] },

      { kind: "homework", part: P8, title: "Homework (2)",
        blocks: [L([
          "A channel passes 0 to 3.4 kHz. Which harmonics of a 1 kHz square wave pass? What part of the power passes?",
          "Find the Fourier transform of $x(t) = 5\\rect(t/4\\ms)$ V. Give $X(0)$, the first zero, and $X(f)$ at 125 Hz.",
          "Find the Fourier transform of the pulse in problem 5 delayed by 2 ms. Give its phase at 125 Hz.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "The harmonics at 1 and 3 kHz pass. They carry $(8/\\pi^2)(1 + 1/9) = 90.1$ % of the power.",
          "$X(f) = 0.02\\sinc(0.004f)$ V/Hz; $X(0) = 0.02$ V/Hz; the first zero is at 250 Hz; $X(125\\Hz) = 0.0127$ V/Hz",
          "$0.02\\sinc(0.004f)\\,e^{-j2\\pi f \\times 0.002}$; the phase at 125 Hz is $-90^\\circ$",
        ], { ordered: true, start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (3)",
        blocks: [L([
          "Find the Fourier transform of $x(t) = 2 + 8\\cos(2\\pi \\cdot 60t) + 6\\sin(2\\pi \\cdot 150t)$.",
          "$m(t) = 2\\cos(2\\pi \\cdot 2000t) + \\cos(2\\pi \\cdot 4000t)$ is multiplied by $4\\cos(2\\pi \\cdot 30000t)$. Sketch $M(f)$ and $X(f)$, and give the bandwidth.",
        ], { ordered: true, start: 7 })],
        answer: [L([
          "$2\\delta(f) + 4\\delta(f - 60) + 4\\delta(f + 60) - 3j\\,\\delta(f - 150) + 3j\\,\\delta(f + 150)$",
          "$M(f)$: 1 at $\\pm2\\kHz$, 0.5 at $\\pm4\\kHz$. $X(f)$: 2 at $\\pm28$ and $\\pm32\\kHz$, 1 at $\\pm26$ and $\\pm34\\kHz$. Bandwidth 8 kHz.",
        ], { ordered: true, start: 7 })] },
    ],
  });
})();
