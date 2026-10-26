/* Chapter 4 - Fourier Transform and Applications */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "The Fourier transform", P2 = "Transform pairs", P3 = "Properties", P4 = "Modulation",
    P5 = "Applications", P6 = "Energy spectrum", P7 = "Chapter review";

  App.registerChapter({
    id: "04", week: 4, title: "Fourier Transform and Applications",
    slides: [
      /* ---------------- 1. The Fourier transform ---------------- */
      { kind: "concept", part: P1, title: "From the Fourier series to the transform",
        blocks: [L([
          "A periodic signal has spectral lines at the harmonics $nf_0$. The lines are $f_0 = 1/T_0$ apart.",
          "Keep one pulse the same and make the period $T_0$ longer. The lines come closer together, and each line becomes smaller.",
          "When $T_0 \\to \\infty$, only one pulse is left. The lines merge into a continuous curve.",
          "This curve is the spectrum of a non-periodic signal. The <b>Fourier transform</b> gives this spectrum.",
        ])] },

      { kind: "visual", part: P1, title: "From lines to a continuous spectrum",
        blocks: [
          T("Top: pulses with the width $\\tau = 1\\ms$ and the period $T_0$. Bottom: the lines $T_0 c_n$ and the curve $\\tau\\sinc(f\\tau)$ (dashed), in mV/Hz."),
          W("ftLimit", { T0: "2" }),
        ] },

      { kind: "concept", part: P1, title: "The Fourier transform",
        blocks: [
          T("The Fourier transform $X(f)$ of a signal $x(t)$, and the inverse transform, are"),
          M("X(f) = \\int_{-\\infty}^{\\infty} x(t)\\,e^{-j2\\pi f t}\\,dt, \\qquad x(t) = \\int_{-\\infty}^{\\infty} X(f)\\,e^{j2\\pi f t}\\,df"),
          L([
            "$X(f)$ is the spectrum of $x(t)$, and $f$ is the frequency in Hz. The pair is written $x(t) \\leftrightarrow X(f)$.",
            "$X(f)$ is complex. $|X(f)|$ is the amplitude spectrum, and the angle of $X(f)$ is the phase spectrum.",
            "If $x(t)$ is in volts, $X(f)$ is in V/Hz. It is a <b>spectral density</b>: an amplitude per hertz.",
          ]),
        ] },

      { kind: "concept", part: P1, title: "Reading a Fourier transform",
        blocks: [L([
          "The value at $f = 0$ is the area under $x(t)$, because $e^{0} = 1$ in the definition.",
          "For a real signal, $|X(-f)| = |X(f)|$, and the phase at $-f$ is the negative of the phase at $f$, as in Chapter 3.",
          "A pulse, or any other non-periodic signal, has a continuous spectrum. A periodic signal has lines.",
          "A signal that changes fast has a wide spectrum. A signal that changes slowly has a narrow spectrum.",
          "Every signal with finite energy has a Fourier transform.",
        ])] },

      { kind: "example", part: P1, title: "Example: transform of a rectangular pulse",
        top: [T("Find the Fourier transform of the pulse $x(t) = A\\rect(t/\\tau)$: the value $A$ for $|t| < \\tau/2$, and 0 outside.")],
        blocks: [EX([
          ["Given", "$x(t) = A$ for $-\\tau/2 < t < \\tau/2$, and $x(t) = 0$ outside"],
          ["Find", "$X(f)$"],
          ["Model", "the definition of $X(f)$, and $e^{j\\theta} - e^{-j\\theta} = 2j\\sin\\theta$"],
          ["Solve", M(["X(f) = \\int_{-\\tau/2}^{\\tau/2} A\\,e^{-j2\\pi f t}\\,dt = A\\,\\frac{e^{-j\\pi f \\tau} - e^{j\\pi f \\tau}}{-j2\\pi f}",
            "\\qquad = \\frac{A\\sin(\\pi f \\tau)}{\\pi f} = A\\tau\\sinc(f\\tau)"])],
          ["Check", "$X(0) = A\\tau$, the area of the pulse. $X(f) = 0$ at $f = \\pm1/\\tau$, $\\pm2/\\tau$ and so on."],
        ])] },

      { kind: "example", part: P1, title: "Example: a pulse of 2 V and 0.5 ms",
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

      { kind: "example", part: P1, title: "Example: transform of a decaying exponential",
        top: [T("Find the Fourier transform of $x(t) = 5e^{-100t}u(t)$ V, the signal of the energy example in Chapter 2.")],
        blocks: [EX([
          ["Given", "$x(t) = 5e^{-100t}$ V for $t \\ge 0$, and 0 for $t < 0$"],
          ["Find", "$X(f)$, and $|X(f)|$ and the phase at $f = 0$ and at $f = 15.9$ Hz"],
          ["Model", "the definition of $X(f)$, with the integral from 0 to $\\infty$"],
          ["Solve", M(["X(f) = \\int_0^{\\infty} 5e^{-100t}e^{-j2\\pi f t}\\,dt = \\frac{5}{100 + j2\\pi f}, \\qquad X(0) = 0.05\\ \\text{V/Hz}",
            "f = 15.9\\Hz:\\ 2\\pi f = 100, \\quad X = \\frac{5}{100 + j100} = 0.0354\\angle{-}45^\\circ\\ \\text{V/Hz}"])],
          ["Check", "At 15.9 Hz the amplitude is 0.707 times $X(0)$. For large $f$, $|X(f)|$ falls as $1/f$."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: Fourier transforms",
        blocks: [L([
          "Find $X(f)$ of the pulse $x(t) = 3\\rect(t/2\\ms)$ V. Give $X(0)$ and the first zero.",
          "Find $X(f)$ of $x(t) = 4e^{-200t}u(t)$ V. Give $|X(f)|$ and the phase at $f = 0$ and at $f = 31.8$ Hz.",
        ], { ordered: true })],
        answer: [L([
          "$X(f) = 6\\times10^{-3}\\sinc(0.002f)$ V/Hz; $X(0) = 6\\times10^{-3}$ V/Hz; the first zero is at 500 Hz",
          "$X(f) = 4/(200 + j2\\pi f)$; $X(0) = 0.02$ V/Hz with the phase 0; at 31.8 Hz, $|X| = 0.0141$ V/Hz with the phase $-45^\\circ$",
        ], { ordered: true })] },

      /* ---------------- 2. Transform pairs ---------------- */
      { kind: "concept", part: P2, title: "Pulse width and spectrum width",
        blocks: [
          T("The rectangular pulse and the sinc function are a transform pair:"),
          M("A\\rect(t/\\tau) \\;\\leftrightarrow\\; A\\tau\\sinc(f\\tau)"),
          L([
            "Most of the spectrum is between $-1/\\tau$ and $1/\\tau$, inside the first zeros.",
            "A narrow pulse has a wide spectrum. A wide pulse has a narrow spectrum. The width $\\tau$ times the first-null bandwidth $1/\\tau$ is always 1.",
            "Chapter 3 found the same envelope $\\sinc(f\\tau)$ for the lines of a pulse train.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Pulse width and spectrum width",
        blocks: [
          T("Top: a pulse of 1 V with the width $\\tau$. Bottom: its transform $X(f) = \\tau\\sinc(f\\tau)$. The shaded part is between the first zeros."),
          W("rectSinc", { tau: 1 }),
        ] },

      { kind: "concept", part: P2, title: "Impulses and sinusoids",
        blocks: [
          M(["\\delta(t) \\;\\leftrightarrow\\; 1, \\qquad 1 \\;\\leftrightarrow\\; \\delta(f), \\qquad e^{j2\\pi f_0 t} \\;\\leftrightarrow\\; \\delta(f - f_0)",
            "A\\cos(2\\pi f_0 t) \\;\\leftrightarrow\\; \\frac{A}{2}\\,\\delta(f - f_0) + \\frac{A}{2}\\,\\delta(f + f_0)"]),
          L([
            "An impulse in time has a flat spectrum: it contains all frequencies with the same size.",
            "A constant (DC) has all of its spectrum at $f = 0$: an impulse in frequency.",
            "A sinusoid gives two impulses at $\\pm f_0$, each with the area $A/2$. These are the lines of the two-sided spectrum in Chapter 3.",
            "So the transform of a periodic signal is a set of impulses at $nf_0$ with the areas $c_n$.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "A gallery of transform pairs",
        blocks: [
          T("Left: a signal $x(t)$. Right: its Fourier transform $X(f)$. The buttons choose the pair."),
          W("ftPairs", { start: "rect" }),
        ] },

      { kind: "concept", part: P2, title: "Fourier transform pairs",
        blocks: [TB(["Signal $x(t)$", "Transform $X(f)$"], [
          ["$A\\rect(t/\\tau)$", "$A\\tau\\sinc(f\\tau)$"],
          ["$\\sinc(2Wt)$", "$\\rect(f/2W)/(2W)$"],
          ["$e^{-at}u(t)$, with $a > 0$", "$1/(a + j2\\pi f)$"],
          ["$\\delta(t)$", "$1$"],
          ["$1$", "$\\delta(f)$"],
          ["$\\cos(2\\pi f_0 t)$", "$[\\delta(f - f_0) + \\delta(f + f_0)]/2$"],
          ["$\\sin(2\\pi f_0 t)$", "$[\\delta(f - f_0) - \\delta(f + f_0)]/(2j)$"],
        ], { widths: [460, null], full: true })] },

      { kind: "example", part: P2, title: "Example: transform of a sum of sinusoids",
        top: [T("Find the Fourier transform of $x(t) = 4 + 6\\cos(2\\pi \\cdot 50t) - 2\\sin(2\\pi \\cdot 200t)$.")],
        blocks: [EX([
          ["Given", "a DC term 4, a cosine of 6 at 50 Hz, and a sine of $-2$ at 200 Hz"],
          ["Find", "$X(f)$"],
          ["Model", "linearity, with the pairs for 1, cos and sin from the table"],
          ["Solve", M(["X(f) = 4\\,\\delta(f) + 3\\,\\delta(f - 50) + 3\\,\\delta(f + 50) - \\frac{2}{2j}\\big[\\delta(f - 200) - \\delta(f + 200)\\big]",
            "\\qquad = 4\\,\\delta(f) + 3\\,\\delta(f - 50) + 3\\,\\delta(f + 50) + j\\,\\delta(f - 200) - j\\,\\delta(f + 200)"])],
          ["Check", "$-2\\sin\\theta = 2\\cos(\\theta + 90^\\circ)$: the impulses at $\\pm200$ Hz have the size 1 and the phases $\\pm90^\\circ$, as in a two-sided spectrum."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: transform pairs",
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

      /* ---------------- 3. Properties ---------------- */
      { kind: "concept", part: P3, title: "Linearity and time shift",
        blocks: [L([
          "<b>Linearity</b>: $a\\,x_1(t) + b\\,x_2(t) \\leftrightarrow a\\,X_1(f) + b\\,X_2(f)$. The transform of a sum is the sum of the transforms.",
          "<b>Time shift</b>: $x(t - t_0) \\leftrightarrow X(f)\\,e^{-j2\\pi f t_0}$, for a delay $t_0$.",
          "A delay does not change the amplitude spectrum, because $|e^{-j2\\pi f t_0}| = 1$.",
          "A delay adds the phase $-2\\pi f t_0$ radians, or $-360^\\circ f t_0$. This phase grows linearly with the frequency.",
        ])] },

      { kind: "visual", part: P3, title: "A delay changes only the phase",
        blocks: [
          T("Left: a pulse of 1 ms, delayed by $t_0$ (dashed: no delay). Right: the amplitude and the phase of its transform."),
          W("timeShift", { t0: 0.5 }),
        ] },

      { kind: "concept", part: P3, title: "Time scaling and duality",
        blocks: [L([
          "<b>Time scaling</b>: $x(at) \\leftrightarrow X(f/a)/|a|$.",
          "With $a > 1$ the signal is compressed in time. Its spectrum becomes wider by the factor $a$ and lower by the factor $a$.",
          "A recording played at twice the speed has all its frequencies doubled.",
          "<b>Duality</b>: if $x(t) \\leftrightarrow X(f)$, then $X(t) \\leftrightarrow x(-f)$. So a sinc pulse in time has a rectangular spectrum.",
        ])] },

      { kind: "concept", part: P3, title: "Frequency shift and convolution",
        blocks: [L([
          "<b>Frequency shift</b>: $x(t)\\,e^{j2\\pi f_0 t} \\leftrightarrow X(f - f_0)$. Multiplication by a complex exponential moves the spectrum by $f_0$.",
          "<b>Convolution</b>: $x(t) * h(t) \\leftrightarrow X(f)\\,H(f)$. Convolution in time is multiplication in frequency.",
          "<b>Multiplication</b>: $x(t)\\,y(t) \\leftrightarrow X(f) * Y(f)$. Multiplication in time is convolution in frequency.",
          "Section 4 uses the frequency shift for modulation. Section 5 uses the convolution property for filters.",
        ])] },

      { kind: "concept", part: P3, title: "Fourier transform properties",
        blocks: [TB(["Property", "Signal", "Transform"], [
          ["Linearity", "$a\\,x_1(t) + b\\,x_2(t)$", "$a\\,X_1(f) + b\\,X_2(f)$"],
          ["Time shift", "$x(t - t_0)$", "$X(f)\\,e^{-j2\\pi f t_0}$"],
          ["Time scaling", "$x(at)$", "$X(f/a)/|a|$"],
          ["Duality", "$X(t)$", "$x(-f)$"],
          ["Frequency shift", "$x(t)\\,e^{j2\\pi f_0 t}$", "$X(f - f_0)$"],
          ["Convolution", "$x(t) * h(t)$", "$X(f)\\,H(f)$"],
          ["Multiplication", "$x(t)\\,y(t)$", "$X(f) * Y(f)$"],
        ], { widths: [300, 400, null], full: true })] },

      { kind: "example", part: P3, title: "Example: a delayed pulse",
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

      { kind: "example", part: P3, title: "Example: time scaling",
        top: [T("$x(t) = e^{-t}u(t)$ has $X(f) = 1/(1 + j2\\pi f)$. Use the scaling property to find the transform of $y(t) = e^{-4t}u(t)$.")],
        blocks: [EX([
          ["Given", "$x(t) \\leftrightarrow 1/(1 + j2\\pi f)$, and $y(t) = x(4t)$"],
          ["Find", "$Y(f)$"],
          ["Model", "$x(at) \\leftrightarrow X(f/a)/|a|$ with $a = 4$"],
          ["Solve", M("Y(f) = \\frac{1}{4} \\cdot \\frac{1}{1 + j2\\pi f/4} = \\frac{1}{4 + j2\\pi f}")],
          ["Check", "This is the pair $1/(a + j2\\pi f)$ with $a = 4$. The phase $-45^\\circ$ moves from 0.159 Hz to 0.637 Hz: the spectrum is 4 times wider."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: properties",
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

      /* ---------------- 4. Modulation ---------------- */
      { kind: "concept", part: P4, title: "The modulation theorem",
        blocks: [
          T("A cosine is the sum of two complex exponentials at $+f_c$ and $-f_c$. The frequency shift property then gives the <b>modulation theorem</b>:"),
          M("x(t)\\cos(2\\pi f_c t) \\;\\leftrightarrow\\; \\frac{1}{2}X(f - f_c) + \\frac{1}{2}X(f + f_c)"),
          L([
            "A <b>baseband</b> signal has its spectrum around $f = 0$. The multiplication by the carrier moves the spectrum to $\\pm f_c$: the result is a <b>bandpass</b> signal.",
            "Each copy has half the height of $X(f)$.",
            "A message with the bandwidth $W$ gives a bandpass signal from $f_c - W$ to $f_c + W$. The bandwidth becomes $2W$.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Moving a spectrum to the carrier frequency",
        blocks: [
          T("Top: $x(t) = m(t)\\cos(2\\pi f_c t)$. Bottom: $M(f)$ (dashed) and $X(f)$."),
          W("modShift", { fc: 5, W: 1 }),
        ] },

      { kind: "example", part: P4, title: "Example: product of two cosines",
        top: [T("Find the two-sided spectrum of $x(t) = 4\\cos(2\\pi \\cdot 100t)\\cos(2\\pi \\cdot 1000t)$.")],
        blocks: [EX([
          ["Given", "the message $4\\cos(2\\pi \\cdot 100t)$ and the carrier $\\cos(2\\pi \\cdot 1000t)$"],
          ["Find", "the frequencies and the heights of the lines of $X(f)$"],
          ["Model", "The message has the lines 2 at $\\pm100$ Hz. The modulation theorem moves them to $\\pm1000$ Hz with half the height."],
          ["Solve", M(["X(f) = \\delta(f - 900) + \\delta(f - 1100) + \\delta(f + 900) + \\delta(f + 1100)",
            "x(t) = 2\\cos(2\\pi \\cdot 900t) + 2\\cos(2\\pi \\cdot 1100t)"])],
          ["Check", "$\\cos A\\cos B = [\\cos(A - B) + \\cos(A + B)]/2$ gives the same result. The power is half the message power: $8/2 = 4\\W$."],
        ])] },

      { kind: "example", part: P4, title: "Example: a squared cosine times a cosine",
        top: [T("Find the two-sided spectrum of $x(t) = \\cos^2(2\\pi \\cdot 50t)\\cos(2\\pi \\cdot 400t)$.")],
        blocks: [EX([
          ["Given", "$\\cos^2(2\\pi \\cdot 50t)$ times the carrier $\\cos(2\\pi \\cdot 400t)$"],
          ["Find", "the frequencies and the heights of the lines"],
          ["Model", "$\\cos^2\\theta = 1/2 + \\cos(2\\theta)/2$, then the modulation theorem"],
          ["Solve", M(["\\cos^2(2\\pi \\cdot 50t) = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos(2\\pi \\cdot 100t):\\ \\text{lines } \\tfrac{1}{2} \\text{ at } 0 \\text{ and } \\tfrac{1}{4} \\text{ at } {\\pm}100\\Hz",
            "X(f):\\ \\tfrac{1}{4} \\text{ at } {\\pm}400\\Hz, \\quad \\tfrac{1}{8} \\text{ at } {\\pm}300\\Hz \\text{ and } {\\pm}500\\Hz"])],
          ["Check", "$x(t) = 0.5\\cos(2\\pi \\cdot 400t) + 0.25\\cos(2\\pi \\cdot 300t) + 0.25\\cos(2\\pi \\cdot 500t)$. The line at $f_c$ comes from the DC term."],
        ])] },

      { kind: "concept", part: P4, title: "The product modulator",
        blocks: [
          T("A product modulator multiplies the message $m(t)$ by the carrier $A\\cos(2\\pi f_c t)$:"),
          M("x(t) = A\\,m(t)\\cos(2\\pi f_c t) \\;\\leftrightarrow\\; X(f) = \\frac{A}{2}\\big[M(f - f_c) + M(f + f_c)\\big]"),
          L([
            "A line of $M(f)$ at $f_m$ appears at $f_c + f_m$ and $f_c - f_m$, and also at $-f_c + f_m$ and $-f_c - f_m$.",
            "The height of each line is multiplied by $A/2$.",
            "The lines above $f_c$ form the <b>upper sideband</b>. The lines below $f_c$ form the <b>lower sideband</b>. Chapter 6 uses these terms for AM.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "The spectrum of a product modulator",
        blocks: [
          T("Top: the spectrum $M(f)$ of $m(t) = 4\\cos(2\\pi \\cdot 10t) + 2\\cos(2\\pi \\cdot 25t)$. Bottom: $X(f)$. The sliders set $A$ and $f_c$."),
          W("lineMod", { A: 3, fc: 100 }),
        ] },

      { kind: "example", part: P4, title: "Example: lines after a product modulator",
        top: [T("$m(t) = 4\\cos(2\\pi \\cdot 10t) + 2\\cos(2\\pi \\cdot 25t)$ is multiplied by the carrier $3\\cos(2\\pi \\cdot 100t)$. Find $X(f)$.")],
        blocks: [EX([
          ["Given", "$M(f)$: the lines 2 at $\\pm10$ Hz and 1 at $\\pm25$ Hz; $A = 3$, $f_c = 100$ Hz"],
          ["Find", "the frequencies and the heights of the lines of $X(f)$"],
          ["Model", "$X(f) = (A/2)[M(f - f_c) + M(f + f_c)]$, with $A/2 = 1.5$"],
          ["Solve", TB(["$f$ (Hz)", "\u00b175", "\u00b190", "\u00b1110", "\u00b1125"], [["height", "1.5", "3", "3", "1.5"]], { center: [1, 2, 3, 4], widths: [200, 140, 140, 140, 140] })],
          ["Check", "The lines at 90 and 110 Hz come from the line at 10 Hz. In time, $x(t)$ has the amplitudes 3, 6, 6 and 3 at 75, 90, 110 and 125 Hz."],
        ])] },

      { kind: "example", part: P4, title: "Example: find the carrier from the spectra",
        top: [T("$M(f)$ has the lines 4 at $\\pm5\\kHz$. $X(f)$ of $x(t) = A\\,m(t)\\cos(2\\pi f_c t)$ has the lines 6 at $\\pm45\\kHz$ and $\\pm55\\kHz$. Find $A$ and $f_c$.")],
        blocks: [EX([
          ["Given", "$M(f)$: 4 at $\\pm5\\kHz$; $X(f)$: 6 at $\\pm45\\kHz$ and $\\pm55\\kHz$"],
          ["Find", "the carrier amplitude $A$ and the carrier frequency $f_c$"],
          ["Model", "The lines of $X(f)$ are at $\\pm f_c \\pm f_m$, with the height $(A/2) \\times 4$."],
          ["Solve", M("f_c = \\frac{45 + 55}{2} = 50\\kHz, \\qquad \\frac{A}{2} \\times 4 = 6 \\;\\Rightarrow\\; A = 3")],
          ["Check", "$f_c \\pm f_m = 50 \\pm 5$ gives 45 kHz and 55 kHz, and $1.5 \\times 4 = 6$."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: find the carrier",
        blocks: [
          T("Left: the two-sided spectrum of $m(t)$. Right: the positive-frequency part of the spectrum of $x(t) = A\\,m(t)\\cos(2\\pi f_c t)$. Find $A$, $f_c$ and the bandwidth of $x(t)$."),
          W("specFig", { xlabel: "$f$ (kHz)", plots: [
            { name: "$M(f)$", w: 420, h: 270, x: [-4.4, 4.4], ticks: [-3, -1, 0, 1, 3], ymax: 2.7, lines: [[-3, 1], [-1, 2], [1, 2], [3, 1]], cls: "1" },
            { name: "$X(f)$, $f > 0$", w: 660, h: 270, x: [15, 25], ticks: [15, 17, 19, 21, 23, 25], ymax: 6.5, lines: [[17, 2.5], [19, 5], [21, 5], [23, 2.5]], cls: "2" },
          ] }),
        ],
        answer: [T("$f_c = 20\\kHz$, the centre of the lines. $(A/2) \\times 2 = 5$, so $A = 5$. $x(t)$ uses 17 to 23 kHz: the bandwidth is 6 kHz.")] },

      { kind: "practice", part: P4, title: "Practice: product spectra",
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

      /* ---------------- 5. Applications ---------------- */
      { kind: "concept", part: P5, title: "Filtering in the frequency domain",
        blocks: [L([
          "An LTI system gives $y(t) = x(t) * h(t)$. The convolution property gives $Y(f) = H(f)\\,X(f)$.",
          "$H(f)$, the Fourier transform of the impulse response $h(t)$, is the frequency response of Chapter 2.",
          "The output spectrum is the input spectrum times $H(f)$: the amplitudes multiply, and the phases add.",
          "An <b>ideal low-pass filter</b> has $H(f) = 1$ for $|f| < B$, and $H(f) = 0$ outside. It keeps the part of the spectrum below the cutoff $B$ and removes the rest.",
        ])] },

      { kind: "concept", part: P5, title: "Coherent demodulation",
        blocks: [
          T("The receiver multiplies $x(t) = m(t)\\cos(2\\pi f_c t)$ by the same carrier:"),
          M(["v(t) = m(t)\\cos^2(2\\pi f_c t) = \\frac{1}{2}m(t) + \\frac{1}{2}m(t)\\cos(2\\pi\\, 2f_c t)",
            "V(f) = \\frac{1}{2}M(f) + \\frac{1}{4}M(f - 2f_c) + \\frac{1}{4}M(f + 2f_c)"]),
          L([
            "A low-pass filter with a cutoff between $W$ and $2f_c - W$ keeps only the part at $f = 0$. Its output is $m(t)/2$.",
            "The receiver carrier must have the same frequency and phase as the transmitter carrier. Chapter 6 shows what happens when it does not.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "Modulation and demodulation, step by step",
        blocks: [
          T("The spectra at four points of the system, with $W = 1\\kHz$ and $f_c = 5\\kHz$. The frequency axes are in kHz."),
          W("demod"),
        ] },

      { kind: "example", part: P5, title: "Example: coherent demodulation",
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

      { kind: "concept", part: P5, title: "The frequency response of a multipath channel",
        blocks: [
          T("A two-path channel gives $y(t) = a_1 x(t - \\tau_1) + a_2 x(t - \\tau_2)$ (Chapter 2). The time shift property gives"),
          M("H(f) = a_1 e^{-j2\\pi f \\tau_1} + a_2 e^{-j2\\pi f \\tau_2}"),
          L([
            "$|H(f)|$ changes with the frequency. It is largest where the two paths add in phase, and smallest where they are in opposite phase.",
            "With $\\tau_1 = 0$ and $\\Delta\\tau = \\tau_2$: $|H| = a_1 + a_2$ at $f = 0$, $1/\\Delta\\tau$, $2/\\Delta\\tau$, and $|a_1 - a_2|$ halfway between.",
            "This is <b>frequency-selective fading</b>: some frequencies of a signal arrive well, and others are almost lost.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "Frequency-selective fading",
        blocks: [
          T("$|H(f)|$ of a two-path channel with $a_1 = 1$ and $\\tau_1 = 0$. The sliders set the gain $a_2$ and the delay difference $\\Delta\\tau$."),
          W("multipathH", { b2: 0.6, dt: 0.5 }),
        ] },

      { kind: "example", part: P5, title: "Example: a two-path channel",
        top: [T("A channel has $a_1 = 1$, $\\tau_1 = 0$, $a_2 = 0.6$ and $\\tau_2 = 0.5\\ms$. Find $|H(f)|$ at 1 kHz and at 2 kHz, and the frequencies of the minima.")],
        blocks: [EX([
          ["Given", "$a_1 = 1$, $\\tau_1 = 0$, $a_2 = 0.6$, $\\tau_2 = 0.5\\ms$"],
          ["Find", "$|H(f)|$ at 1 kHz and at 2 kHz, and the minima of $|H(f)|$"],
          ["Model", "$H(f) = 1 + 0.6e^{-j2\\pi f \\tau_2}$, with $e^{-j\\pi} = -1$ and $e^{-j2\\pi} = 1$"],
          ["Solve", M(["H(1\\kHz) = 1 + 0.6e^{-j2\\pi \\times 1000 \\times 0.0005} = 1 + 0.6e^{-j\\pi} = 0.4",
            "H(2\\kHz) = 1 + 0.6e^{-j2\\pi} = 1.6",
            "\\text{minima at } 1, 3, 5\\kHz, \\dots \\ \\text{(every } 1/\\tau_2 = 2\\kHz)"])],
          ["Check", "A tone at 1 kHz arrives with 0.4 times its amplitude, and a tone at 2 kHz with 1.6 times its amplitude."],
        ])] },

      { kind: "concept", part: P5, title: "Computing a spectrum: the FFT",
        blocks: [L([
          "A computer takes $N$ samples of a signal and computes the <b>discrete Fourier transform</b> (DFT): $N$ samples of the spectrum.",
          "The <b>fast Fourier transform</b> (FFT) is a fast method for the DFT. It needs about $N\\log_2 N$ operations instead of $N^2$.",
          "A digital spectrum analyzer shows the FFT of the sampled input signal.",
          "Wi-Fi, 4G and 5G use the FFT in every transmitter and receiver (OFDM, Chapter 9). Audio and image compression also use it.",
        ])] },

      { kind: "practice", part: P5, title: "Practice: applications",
        blocks: [L([
          "A signal has the two-sided lines 2 at $\\pm1\\kHz$ and 1 at $\\pm4\\kHz$. It passes an ideal low-pass filter with the gain 3 and the cutoff 2.5 kHz. Give the output spectrum.",
          "A channel has $a_1 = 1$, $\\tau_1 = 0$, $a_2 = 0.5$, $\\tau_2 = 0.25\\ms$. Find the largest and the smallest $|H(f)|$, and the first two minima.",
          "Coherent demodulation uses $f_c = 100\\kHz$ for a message with $W = 5\\kHz$. Which cutoff frequencies of the low-pass filter work?",
        ], { ordered: true })],
        answer: [L([
          "The lines 6 at $\\pm1\\kHz$; the lines at $\\pm4\\kHz$ are removed",
          "Largest 1.5, smallest 0.5; the minima are at 2 kHz and 6 kHz",
          "Any cutoff $B$ with $5\\kHz < B < 195\\kHz$",
        ], { ordered: true })] },

      /* ---------------- 6. Energy spectrum ---------------- */
      { kind: "concept", part: P6, title: "Energy spectral density",
        blocks: [
          T("The energy of a signal is the same in the time domain and in the frequency domain (<b>Parseval's theorem</b>):"),
          M("E = \\int_{-\\infty}^{\\infty} |x(t)|^2\\,dt = \\int_{-\\infty}^{\\infty} |X(f)|^2\\,df"),
          L([
            "$|X(f)|^2$ is the <b>energy spectral density</b> (ESD), in J/Hz. It shows how the energy is spread over the frequencies.",
            "The energy in the band $|f| < B$ is the area under $|X(f)|^2$ from $-B$ to $B$.",
            "The <b>essential bandwidth</b> is the $B$ that holds a chosen part of the energy, for example 90 % or 99 %.",
          ]),
        ] },

      { kind: "visual", part: P6, title: "Energy inside a band",
        blocks: [
          T("The energy spectral density of a pulse or of an exponential pulse. The shaded band $|f| < B$ holds the part of the energy in the read-out."),
          W("esd", { start: "rect" }),
        ] },

      { kind: "example", part: P6, title: "Example: energy bandwidth of an exponential pulse",
        top: [T("Find the energy of $x(t) = 5e^{-100t}u(t)$ V, and the bandwidth $B$ that holds 90 % of it.")],
        blocks: [EX([
          ["Given", "$x(t) = 5e^{-100t}u(t)$ V, so $X(f) = 5/(100 + j2\\pi f)$"],
          ["Find", "the energy $E$, and the bandwidth $B$ that holds 90 % of $E$"],
          ["Model", "$|X(f)|^2 = 25/(100^2 + (2\\pi f)^2)$, and the area of $1/(a^2 + u^2)$ is $\\tan^{-1}(u/a)/a$"],
          ["Solve", M(["E = \\int_0^{\\infty} 25e^{-200t}\\,dt = \\frac{25}{200} = 0.125\\ \\text{J}, \\qquad \\frac{E_B}{E} = \\frac{2}{\\pi}\\tan^{-1}\\frac{2\\pi B}{100}",
            "\\frac{2}{\\pi}\\tan^{-1}\\frac{2\\pi B}{100} = 0.9 \\;\\Rightarrow\\; \\frac{2\\pi B}{100} = \\tan 81^\\circ = 6.31 \\;\\Rightarrow\\; B = 100.5\\Hz"])],
          ["Check", "The energy, 0.125 J, is the same as in the time-domain example of Chapter 2. The widget shows 90 % at $B = 100$ Hz."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: energy spectrum",
        blocks: [L([
          "Find the energy of $x(t) = 2e^{-50t}u(t)$ V, and the bandwidth that holds 90 % of it.",
          "The pulse $3\\rect(t/1\\ms)$ V has 90.3 % of its energy below its first zero. Find its energy, its first-null bandwidth, and the energy in that band.",
        ], { ordered: true })],
        answer: [L([
          "$E = 4/100 = 0.04$ J; $B = 6.31 \\times 50/(2\\pi) = 50.2$ Hz",
          "$E = 3^2 \\times 10^{-3} = 9$ mJ; $B = 1/\\tau = 1\\kHz$; in the band: $0.903 \\times 9 = 8.13$ mJ",
        ], { ordered: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P7, title: "Summary (1)",
        blocks: [L([
          "The Fourier transform $X(f)$ gives the spectrum of a non-periodic signal. It is a continuous function of $f$, in V/Hz.",
          "$|X(f)|$ is the amplitude spectrum, and the angle of $X(f)$ is the phase spectrum. For a real signal, $|X(f)|$ is even.",
          "$A\\rect(t/\\tau) \\leftrightarrow A\\tau\\sinc(f\\tau)$: a narrow pulse has a wide spectrum.",
          "A sinusoid has two impulses of the area $A/2$ at $\\pm f_0$. An impulse has a flat spectrum.",
        ])] },

      { kind: "summary", part: P7, title: "Summary (2)",
        blocks: [L([
          "A delay changes only the phase, by $-360^\\circ f t_0$. Compression in time makes the spectrum wider.",
          "Modulation moves the spectrum to $\\pm f_c$ with half the height. The bandwidth becomes $2W$.",
          "A filter multiplies the spectrum: $Y(f) = H(f)X(f)$. Coherent demodulation with a low-pass filter gives $m(t)/2$.",
          "A two-path channel has a gain $|H(f)|$ that changes with $f$: frequency-selective fading.",
          "The energy is the area under $|X(f)|^2$. The essential bandwidth holds a chosen part of it.",
        ])] },

      { kind: "formulas", part: P7, title: "Key formulas (1)",
        blocks: [
          T("<b>Fourier transform</b> and <b>inverse transform</b>:"),
          M("X(f) = \\int_{-\\infty}^{\\infty} x(t)\\,e^{-j2\\pi f t}\\,dt, \\qquad x(t) = \\int_{-\\infty}^{\\infty} X(f)\\,e^{j2\\pi f t}\\,df"),
          T("<b>Modulation theorem</b> and <b>filtering</b>:"),
          M("x(t)\\cos(2\\pi f_c t) \\leftrightarrow \\frac{1}{2}X(f - f_c) + \\frac{1}{2}X(f + f_c), \\qquad Y(f) = H(f)\\,X(f)"),
          T("<b>Energy</b> (Parseval) and the <b>two-path channel</b>:"),
          M("E = \\int_{-\\infty}^{\\infty} |X(f)|^2\\,df, \\qquad H(f) = a_1 e^{-j2\\pi f \\tau_1} + a_2 e^{-j2\\pi f \\tau_2}"),
        ] },

      { kind: "formulas", part: P7, title: "Key formulas (2)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Rectangular pulse", "$A\\rect(t/\\tau) \\leftrightarrow A\\tau\\sinc(f\\tau)$"],
          ["Exponential pulse", "$e^{-at}u(t) \\leftrightarrow 1/(a + j2\\pi f)$"],
          ["Cosine", "$A\\cos(2\\pi f_0 t) \\leftrightarrow (A/2)[\\delta(f - f_0) + \\delta(f + f_0)]$"],
          ["Time shift", "$x(t - t_0) \\leftrightarrow X(f)\\,e^{-j2\\pi f t_0}$"],
          ["Time scaling", "$x(at) \\leftrightarrow X(f/a)/|a|$"],
          ["Product modulator", "$A\\,m(t)\\cos(2\\pi f_c t) \\leftrightarrow (A/2)[M(f - f_c) + M(f + f_c)]$"],
        ], { widths: [330, null], full: true })] },

      { kind: "terms", part: P7, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["Fourier transform", "the spectrum $X(f)$ of a signal, a function of frequency"],
          ["Baseband signal", "a signal with its spectrum around $f = 0$"],
          ["Bandpass signal", "a signal with its spectrum around $\\pm f_c$"],
          ["Sideband", "the part of a modulated spectrum above or below $f_c$"],
          ["Coherent demodulation", "multiplication by the carrier, then a low-pass filter"],
          ["Frequency-selective fading", "a channel gain that changes with frequency"],
          ["Energy spectral density", "$|X(f)|^2$, the energy per hertz, in J/Hz"],
        ], { widths: [400, null], full: true })] },

      { kind: "review", part: P7, title: "Review questions (1)",
        blocks: [
          Q("1. A pulse is made narrower. What happens to the first zero of its spectrum?", ["It moves to a lower frequency.", "It moves to a higher frequency.", "It does not move.", "It moves to $f = 0$."], 1),
          Q("2. A signal is delayed by $t_0$. What changes in its spectrum?", ["only the amplitude spectrum", "only the phase spectrum", "both spectra", "nothing"], 1),
        ] },

      { kind: "review", part: P7, title: "Review questions (2)",
        blocks: [
          Q("3. A message with the bandwidth 4 kHz is multiplied by $\\cos(2\\pi \\cdot 100000t)$. Which band does the result use?", ["0 to 4 kHz", "96 to 100 kHz", "96 to 104 kHz", "100 to 104 kHz"], 2),
          Q("4. What is the Fourier transform of $\\delta(t)$?", ["$\\delta(f)$", "1 for every $f$", "0 for every $f$", "$\\sinc(f)$"], 1),
        ] },

      { kind: "review", part: P7, title: "Review questions (3)",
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

      { kind: "homework", part: P7, title: "Homework (1)",
        blocks: [L([
          "Find the Fourier transform of $x(t) = 5\\rect(t/4\\ms)$ V. Give $X(0)$, the first zero, and $X(f)$ at 125 Hz.",
          "Find the Fourier transform of the pulse in problem 1 delayed by 2 ms. Give its phase at 125 Hz.",
          "Find the Fourier transform of $x(t) = 2 + 8\\cos(2\\pi \\cdot 60t) + 6\\sin(2\\pi \\cdot 150t)$.",
        ], { ordered: true })],
        answer: [L([
          "$X(f) = 0.02\\sinc(0.004f)$ V/Hz; $X(0) = 0.02$ V/Hz; the first zero is at 250 Hz; $X(125\\Hz) = 0.0127$ V/Hz",
          "$0.02\\sinc(0.004f)\\,e^{-j2\\pi f \\times 0.002}$; the phase at 125 Hz is $-90^\\circ$",
          "$2\\delta(f) + 4\\delta(f - 60) + 4\\delta(f + 60) - 3j\\,\\delta(f - 150) + 3j\\,\\delta(f + 150)$",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (2)",
        blocks: [L([
          "$m(t) = 2\\cos(2\\pi \\cdot 2000t) + \\cos(2\\pi \\cdot 4000t)$ is multiplied by $4\\cos(2\\pi \\cdot 30000t)$. Sketch $M(f)$ and $X(f)$, and give the bandwidth.",
          "A channel has $a_1 = 0.8$, $\\tau_1 = 0$, $a_2 = 0.4$, $\\tau_2 = 1\\ms$. Find $|H(f)|$ at 500 Hz and at 1 kHz.",
          "Find the energy of $x(t) = 3e^{-20t}u(t)$ V, and the bandwidth that holds 90 % of it.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$M(f)$: 1 at $\\pm2\\kHz$, 0.5 at $\\pm4\\kHz$. $X(f)$: 2 at $\\pm28$ and $\\pm32\\kHz$, 1 at $\\pm26$ and $\\pm34\\kHz$. Bandwidth 8 kHz.",
          "$|H(500\\Hz)| = 0.8 - 0.4 = 0.4$; $|H(1\\kHz)| = 0.8 + 0.4 = 1.2$",
          "$E = 9/40 = 0.225$ J; $B = 6.31 \\times 20/(2\\pi) = 20.1$ Hz",
        ], { ordered: true, start: 4 })] },
    ],
  });
})();
