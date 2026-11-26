/* Chapter 2 - Signal and System Analysis */
(function () {
  const { T, L, N, TB, M, W, EX, Q } = App.B;
  const P1 = "Signals", P2 = "Sinusoids", P3 = "Phasors", PS = "Line spectra", P4 = "Energy and power", P5 = "Special signals",
    P6 = "Systems", P7 = "Frequency response", P8 = "Chapter review";
  // x(t) of the line-spectrum examples: 5 + 8 cos(2 pi 30 t - 150) + 6 cos(2 pi 50 t - 90)
  const EXS = [[0, 5, 0], [30, 8, -150], [50, 6, -90]];

  App.registerChapter({
    id: "02", week: 2, title: "Signal and System Analysis",
    slides: [
      /* ---------------- 1. Signals ---------------- */
      { kind: "concept", part: P1, title: "Classes of signals",
        blocks: [L([
          "A <b>continuous-time</b> signal $x(t)$ has a value at every instant $t$. A <b>discrete-time</b> signal $x[n]$ has values only at separate instants, the samples, where $n$ is an integer.",
          "A <b>periodic</b> signal repeats itself: $x(t) = x(t + T_0)$ for every $t$. The smallest such $T_0$ is the <b>fundamental period</b>. An <b>aperiodic</b> signal does not repeat.",
          "A <b>deterministic</b> signal is known exactly at every instant, for example $5\\cos(2\\pi \\cdot 50t)$. A <b>random</b> signal is described only by its statistics, for example noise.",
          "An <b>energy signal</b> has a finite energy. A <b>power signal</b> has a finite average power. Section 5 defines both.",
        ])] },

      { kind: "visual", part: P1, title: "Examples of the signal classes",
        blocks: [
          T("Each pair shows one signal of each class. The buttons choose the pair."),
          W("sigClasses", { start: "ct" }),
        ] },

      { kind: "concept", part: P1, title: "Time shift, time reversal and time scaling",
        blocks: [L([
          "<b>Time shift</b>: $x(t - t_0)$ is $x(t)$ delayed by $t_0$ seconds when $t_0 > 0$, and advanced when $t_0 < 0$.",
          "<b>Time reversal</b>: $x(-t)$ is $x(t)$ reflected about $t = 0$.",
          "<b>Time scaling</b>: $x(at)$ is $x(t)$ compressed in time when $a > 1$, and expanded when $0 < a < 1$.",
          "Each operation changes only the time variable. For example, $x(2t - 4) = x(2(t - 2))$: compress $x(t)$ by 2, then delay the result by 2 s.",
          "Convolution in Section 7 uses the shift and the reversal.",
        ])] },

      { kind: "visual", part: P1, title: "Time operations on a pulse",
        blocks: [
          T("Dashed: the pulse $x(t)$. Solid: the new signal $y(t)$."),
          W("timeOps", { start: "shift" }),
        ] },

      { kind: "practice", part: P1, title: "Practice: classes of signals",
        top: [T("For each signal, say whether it is continuous-time or discrete-time, periodic or aperiodic, and deterministic or random.")],
        cols: [
          [TB(["Signal"], [
            ["$5\\cos(2\\pi \\cdot 50t)$"],
            ["the noise voltage of a resistor"],
            ["one rectangular pulse of 1 ms"],
            ["the rainfall of each day, $x[n]$"],
          ], { full: true })],
          [],
        ], colw: [1, 1], answerCol: 1,
        answer: [TB(["Time", "Repeats", "Known"], [
          ["continuous", "periodic", "deterministic"],
          ["continuous", "aperiodic", "random"],
          ["continuous", "aperiodic", "deterministic"],
          ["discrete", "aperiodic", "random"],
        ], { full: true })] },

      { kind: "practice", part: P1, title: "Practice: time operations",
        blocks: [
          T("Describe how each signal is made from $x(t)$. Give the operation and the amount."),
          L(["$x(t - 3)$", "$x(-t)$", "$x(t/2)$", "$x(3t + 6)$"], { ordered: true }),
        ],
        answer: [L([
          "$x(t)$ delayed by 3 s.",
          "$x(t)$ reflected about $t = 0$.",
          "$x(t)$ expanded in time by 2.",
          "$x(3(t + 2))$: compressed by 3, then advanced by 2 s.",
        ], { ordered: true })] },

      /* ---------------- 2. Sinusoids ---------------- */
      { kind: "concept", part: P2, title: "The sinusoid",
        blocks: [
          T("The sinusoid is the basic signal of communication. Every carrier is a sinusoid:"),
          M("x(t) = A\\cos(2\\pi f t + \\phi) = A\\cos(\\omega t + \\phi)"),
          L([
            "$A$ is the amplitude, for example in volts, with $A > 0$.",
            "$f$ is the frequency in hertz (Hz), the number of cycles in one second. $\\omega = 2\\pi f$ is the angular frequency in rad/s.",
            "$T = 1/f$ is the period in seconds.",
            "$\\phi$ is the phase in degrees or radians, with $-180^\\circ < \\phi \\le 180^\\circ$.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Amplitude, frequency and phase",
        blocks: [
          T("Solid: $x(t) = A\\cos(2\\pi f t + \\phi)$. Dashed: $A\\cos(2\\pi f t)$. A negative phase moves the peaks to the right, that is, later in time."),
          W("sinusoid", { A: 1.5, f: 1, ph: -60 }),
        ] },

      { kind: "concept", part: P2, title: "Phase, time shift and the cosine form",
        blocks: [
          L([
            "A delay of $t_0$ seconds gives the phase $\\phi = -2\\pi f t_0$ rad, which is $\\phi = -360^\\circ f t_0$.",
            "Write every sinusoid as a cosine with $A > 0$. These identities change a sine or a negative sign into a cosine:",
          ]),
          M(["\\sin\\theta = \\cos(\\theta - 90^\\circ)", "-\\sin\\theta = \\cos(\\theta + 90^\\circ), \\qquad -\\cos\\theta = \\cos(\\theta \\pm 180^\\circ)"]),
          T("Choose the sign of the $180^\\circ$ that keeps the phase between $-180^\\circ$ and $180^\\circ$."),
        ] },

      { kind: "example", part: P2, title: "Example: sine to cosine form",
        top: [T("Write $x(t) = 5\\sin(2\\pi \\cdot 200t + 30^\\circ)$ in cosine form. Find the time of the first peak after $t = 0$.")],
        blocks: [EX([
          ["Given", "$x(t) = 5\\sin(2\\pi \\cdot 200t + 30^\\circ)$"],
          ["Find", "the cosine form, $A$, $f$, $T$, $\\phi$, and the time $t_0$ of the first peak"],
          ["Model", "$\\sin\\theta = \\cos(\\theta - 90^\\circ)$, $T = 1/f$, and $\\phi = -360^\\circ f t_0$"],
          ["Solve", M(["x(t) = 5\\cos(2\\pi \\cdot 200t + 30^\\circ - 90^\\circ) = 5\\cos(2\\pi \\cdot 200t - 60^\\circ)", "A = 5, \\quad f = 200\\Hz, \\quad T = 5\\ms, \\quad t_0 = \\frac{60^\\circ}{360^\\circ \\times 200} = 0.833\\ms"])],
          ["Check", "The phase $-60^\\circ$ is between $-180^\\circ$ and $180^\\circ$. The peak comes one sixth of a period after $t = 0$."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: sinusoids",
        blocks: [
          T("Write each signal in cosine form with $A > 0$ and $-180^\\circ < \\phi \\le 180^\\circ$. Give $f$ and $T$."),
          L([
            "$x_1(t) = -3\\cos(2\\pi \\cdot 50t + 20^\\circ)$",
            "$x_2(t) = 4\\sin(1000\\pi t - 45^\\circ)$",
            "A 1 kHz sinusoid is delayed by 0.125 ms. Find the change of its phase in degrees.",
          ], { ordered: true }),
        ],
        answer: [L([
          "$x_1(t) = 3\\cos(2\\pi \\cdot 50t - 160^\\circ)$, $f = 50\\Hz$, $T = 20\\ms$",
          "$x_2(t) = 4\\cos(1000\\pi t - 135^\\circ)$, $f = 500\\Hz$, $T = 2\\ms$",
          "$\\phi = -360^\\circ \\times 1000 \\times 0.125\\times10^{-3} = -45^\\circ$",
        ], { ordered: true })] },

      /* ---------------- 3. Phasors ---------------- */
      { kind: "concept", part: P3, title: "Euler's formula",
        blocks: [
          T("Euler's formula connects the complex exponential with the cosine and the sine:"),
          M("e^{j\\theta} = \\cos\\theta + j\\sin\\theta"),
          L([
            "$j$ is the imaginary unit, $j^2 = -1$. The number $e^{j\\theta}$ has the magnitude 1 and the angle $\\theta$.",
            "The sum and the difference of $e^{j\\theta}$ and $e^{-j\\theta}$ give the cosine and the sine:",
          ]),
          M("\\cos\\theta = \\frac{e^{j\\theta} + e^{-j\\theta}}{2}, \\qquad \\sin\\theta = \\frac{e^{j\\theta} - e^{-j\\theta}}{2j}"),
          T("A cosine is the sum of two complex exponentials that turn in opposite directions. Section 4 uses this to draw two-sided spectra."),
        ] },

      { kind: "concept", part: P3, title: "Phasors",
        blocks: [
          T("A sinusoid is the real part of a turning complex number:"),
          M("A\\cos(2\\pi f t + \\phi) = \\operatorname{Re}\\left\\{A e^{j\\phi} \\, e^{j2\\pi f t}\\right\\}"),
          L([
            "The <b>phasor</b> $X = Ae^{j\\phi}$, also written $A\\angle\\phi$, holds the amplitude and the phase.",
            "The factor $e^{j2\\pi f t}$ turns the phasor $f$ times in one second around the origin.",
            "Polar to rectangular form: $A\\angle\\phi = A\\cos\\phi + jA\\sin\\phi$.",
            "Rectangular to polar form: $a + jb = A\\angle\\phi$, with $A^2 = a^2 + b^2$ and $\\tan\\phi = b/a$. Take $\\phi$ in the quadrant of the point $(a, b)$.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "The turning phasor",
        blocks: [
          T("The phasor turns counter-clockwise. Its projection on the real axis is $A\\cos(2\\pi f t + \\phi)$. Two half phasors that turn in opposite directions give the same cosine."),
          W("phasor", { ph: 30 }),
        ] },

      { kind: "example", part: P3, title: "Example: adding two sinusoids",
        top: [T("Write $x(t) = 3\\cos(\\omega t) + 4\\sin(\\omega t)$ as one sinusoid.")],
        blocks: [EX([
          ["Given", "$x_1(t) = 3\\cos(\\omega t)$ and $x_2(t) = 4\\sin(\\omega t) = 4\\cos(\\omega t - 90^\\circ)$"],
          ["Find", "$A$ and $\\phi$ of $x(t) = A\\cos(\\omega t + \\phi)$"],
          ["Model", "Sinusoids with the same frequency add as phasors: $X = X_1 + X_2$."],
          ["Solve", M(["X = 3\\angle 0^\\circ + 4\\angle{-}90^\\circ = 3 - j4", "A = \\sqrt{3^2 + 4^2} = 5, \\qquad \\phi = \\tan^{-1}\\frac{-4}{3} = -53.1^\\circ"])],
          ["Check", "$x(t) = 5\\cos(\\omega t - 53.1^\\circ)$. At $t = 0$ it gives $5\\cos(-53.1^\\circ) = 3$, the same value as $3 + 0$."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: phasors",
        blocks: [
          T("Write each sum as one sinusoid $A\\cos(\\omega t + \\phi)$."),
          L([
            "$2\\cos(\\omega t + 60^\\circ) + 2\\cos(\\omega t - 60^\\circ)$",
            "$10\\cos(\\omega t + 30^\\circ) + 10\\cos(\\omega t + 150^\\circ)$",
            "Write $\\cos(2\\pi \\cdot 100t + 45^\\circ)$ as a sum of two complex exponentials.",
          ], { ordered: true }),
        ],
        answer: [L([
          "$2\\angle 60^\\circ + 2\\angle{-}60^\\circ = 2$, so the sum is $2\\cos(\\omega t)$.",
          "$10\\angle 30^\\circ + 10\\angle 150^\\circ = j10 = 10\\angle 90^\\circ$, so the sum is $10\\cos(\\omega t + 90^\\circ)$.",
          "$0.5e^{j45^\\circ}e^{j2\\pi \\cdot 100t} + 0.5e^{-j45^\\circ}e^{-j2\\pi \\cdot 100t}$",
        ], { ordered: true })] },

      /* ---------------- 4. Line spectra ---------------- */
      { kind: "concept", part: PS, title: "Time domain and frequency domain",
        blocks: [L([
          "The <b>time domain</b> shows the value of a signal at each instant: $x(t)$ against $t$. An oscilloscope shows this view.",
          "The <b>frequency domain</b> shows which sinusoids make up the signal: the amplitude and the phase of each frequency component. A spectrum analyzer shows this view.",
          "The plot of the components against frequency is the <b>spectrum</b> of the signal.",
          "Both views describe the same signal. Filters, modulation and bandwidth are easier to study in the frequency domain.",
        ])] },

      { kind: "visual", part: PS, title: "A signal and its spectrum",
        blocks: [
          T("Left: the sum of three sinusoids in the time domain. Right: the amplitude spectrum, with one line for each sinusoid. The buttons add or remove a sinusoid."),
          W("timeFreq"),
        ] },

      { kind: "concept", part: PS, title: "The one-sided line spectrum",
        blocks: [
          T("Write each sinusoid in the cosine form $A\\cos(2\\pi f t + \\phi)$, with $A > 0$ and $-180^\\circ < \\phi \\le 180^\\circ$. Then:"),
          L([
            "The <b>amplitude spectrum</b> has a vertical line with the height $A$ at the frequency $f$.",
            "The <b>phase spectrum</b> has a point at the height $\\phi$ at the same frequency $f$.",
            "A DC term $A_0$ is a line at $f = 0$. A negative DC term $-A_0$ has the amplitude $A_0$ and the phase $180^\\circ$.",
            "This spectrum uses only $f \\ge 0$, so it is called <b>one-sided</b>.",
          ]),
        ] },

      { kind: "visual", part: PS, title: "The spectrum of one sinusoid",
        blocks: [
          T("The sliders set $A$, $f$ and $\\phi$ of $x(t) = A\\cos(2\\pi f t + \\phi)$. Right: its amplitude and phase spectra."),
          W("specBuilder", { A: 1.5, f: 2, ph: -60 }),
        ] },

      { kind: "example", part: PS, title: "Example: one-sided spectrum",
        top: [T("Find the one-sided spectrum of $x(t) = 5 - 8\\cos(60\\pi t + 30^\\circ) + 6\\sin(100\\pi t)$.")],
        blocks: [EX([
          ["Given", "$x(t) = 5 - 8\\cos(60\\pi t + 30^\\circ) + 6\\sin(100\\pi t)$"],
          ["Find", "the frequency, the amplitude and the phase of each component"],
          ["Model", "$-\\cos\\theta = \\cos(\\theta - 180^\\circ)$, $\\sin\\theta = \\cos(\\theta - 90^\\circ)$, and $f = \\omega/2\\pi$"],
          ["Solve", M("x(t) = 5 + 8\\cos(2\\pi \\cdot 30t - 150^\\circ) + 6\\cos(2\\pi \\cdot 50t - 90^\\circ)"),
            TB(["$f$ (Hz)", "0", "30", "50"], [["amplitude $A$", "5", "8", "6"], ["phase $\\phi$", "0°", "\u2212150°", "\u221290°"]], { center: [1, 2, 3], widths: [260, 130, 130, 130] })],
          ["Check", "Every amplitude is positive, and every phase is between $-180^\\circ$ and $180^\\circ$."],
        ])] },

      { kind: "concept", part: PS, title: "The two-sided line spectrum",
        blocks: [
          T("Euler's formula splits each sinusoid into two phasors that turn in opposite directions:"),
          M("A\\cos(2\\pi f t + \\phi) = \\frac{A}{2}e^{j\\phi}e^{j2\\pi f t} + \\frac{A}{2}e^{-j\\phi}e^{-j2\\pi f t}"),
          L([
            "Each sinusoid gives two lines with the height $A/2$: the phase $\\phi$ at $+f$, and the phase $-\\phi$ at $-f$.",
            "A DC term stays as one line at $f = 0$, with its full value.",
            "The amplitude spectrum is <b>even</b>, symmetric about $f = 0$. The phase spectrum is <b>odd</b>.",
            "A negative frequency is a part of the model. It is not a second physical signal.",
          ]),
        ] },

      { kind: "visual", part: PS, title: "One-sided and two-sided spectra",
        blocks: [
          T("The signal $x(t)$ of the example. The buttons switch between the one-sided and the two-sided spectrum."),
          W("lineSpec", { comps: EXS, fmax: 60, two: true, toggle: true }),
        ] },

      { kind: "example", part: PS, title: "Example: two-sided spectrum",
        top: [T("Find the two-sided spectrum of $x(t) = 5 + 8\\cos(2\\pi \\cdot 30t - 150^\\circ) + 6\\cos(2\\pi \\cdot 50t - 90^\\circ)$.")],
        blocks: [EX([
          ["Given", "one-sided amplitudes 5, 8, 6 at 0, 30, 50 Hz, with the phases 0°, $-150^\\circ$, $-90^\\circ$"],
          ["Find", "the height and the phase of every line from $-50$ Hz to 50 Hz"],
          ["Model", "Each sinusoid gives $A/2$ at $\\pm f$, with the phases $\\pm\\phi$. The DC line keeps its value."],
          ["Solve", TB(["$f$ (Hz)", "\u221250", "\u221230", "0", "30", "50"], [["amplitude", "3", "4", "5", "4", "3"], ["phase", "90°", "150°", "0°", "\u2212150°", "\u221290°"]], { center: [1, 2, 3, 4, 5], widths: [200, 120, 120, 120, 120, 120] })],
          ["Check", "The amplitude spectrum is even and the phase spectrum is odd. The two lines at $\\pm30$ Hz add up to 8, the one-sided amplitude."],
        ])] },

      { kind: "practice", part: PS, title: "Practice: line spectra",
        blocks: [
          T("Write each signal in cosine form. Give its one-sided and its two-sided spectra."),
          L([
            "$y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\sin(200\\pi t - 30^\\circ)$",
            "$z(t) = -6 + 10\\sin(40\\pi t + 120^\\circ)$",
          ], { ordered: true }),
        ],
        answer: [L([
          "$y(t) = 3 + 4\\cos(2\\pi \\cdot 40t + 45^\\circ) + 2\\cos(2\\pi \\cdot 100t + 60^\\circ)$. One-sided: 3, 4, 2 at 0, 40, 100 Hz with 0°, 45°, 60°. Two-sided: 1, 2, 3, 2, 1 at $-100$, $-40$, 0, 40, 100 Hz with $-60^\\circ$, $-45^\\circ$, 0°, 45°, 60°.",
          "$z(t) = -6 + 10\\cos(2\\pi \\cdot 20t + 30^\\circ)$. One-sided: 6 with 180° at 0 Hz, 10 with 30° at 20 Hz. Two-sided: 6 with 180° at 0 Hz, and 5 at $\\pm20$ Hz with $\\pm30^\\circ$.",
        ], { ordered: true })] },

      /* ---------------- 5. Energy and power ---------------- */
      { kind: "concept", part: P4, title: "Energy and average power",
        blocks: [
          T("Let $x(t)$ be a voltage across a 1 Ω resistor. Then $|x(t)|^2$ is the power at the instant $t$, and"),
          M(["E = \\int_{-\\infty}^{\\infty} |x(t)|^2 \\, dt \\quad \\text{(J)}, \\qquad P = \\lim_{T \\to \\infty} \\frac{1}{T}\\int_{-T/2}^{T/2} |x(t)|^2 \\, dt \\quad \\text{(W)}"]),
          L([
            "An <b>energy signal</b> has $0 < E < \\infty$, so its average power is $P = 0$. Example: a single pulse.",
            "A <b>power signal</b> has $0 < P < \\infty$, so its energy is infinite. Example: a sinusoid that lasts for all time.",
            "These values are the <b>normalized</b> energy and power. For a resistor $R$, divide them by $R$.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Energy and power as areas",
        blocks: [
          T("Dashed: $x(t)$. Solid: $|x(t)|^2$. The shaded area is the energy in the window of width $T$. The area divided by $T$ is the average power."),
          W("energyArea", { start: "pulse", T: 4 }),
        ] },

      { kind: "concept", part: P4, title: "Power of DC and sinusoids",
        blocks: [
          L([
            "A DC signal $x(t) = A_0$ has the power $P = A_0^2$.",
            "A sinusoid $A\\cos(2\\pi f t + \\phi)$ has the power $P = A^2/2$ for every $f$ and every $\\phi$. Its rms value is $0.707A$.",
            "For a sum of DC and sinusoids with different frequencies, the powers add:",
          ]),
          M("P = A_0^2 + \\sum_k \\frac{A_k^2}{2}"),
          N("This rule holds only when the frequencies are different. Two sinusoids with the same frequency first add as phasors.", "key"),
        ] },

      { kind: "concept", part: P4, title: "Decibels: dB and dBm",
        blocks: [
          L([
            "A power ratio in decibels: $G_{\\mathrm{dB}} = 10\\log_{10}(P_2/P_1)$.",
            "A power in dBm is the power compared with 1 mW: $P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\,\\mathrm{mW})$.",
            "Gains in dB add. An amplifier of 20 dB followed by a cable loss of 6 dB gives a total gain of 14 dB.",
          ]),
          TB(["Ratio or power", "2", "10", "100", "0.5", "1 mW", "1 W"],
            [["In dB or dBm", "3 dB", "10 dB", "20 dB", "\u22123 dB", "0 dBm", "30 dBm"]],
            { center: [1, 2, 3, 4, 5, 6], full: true, widths: [250, null, null, null, null, null, null] }),
        ] },

      { kind: "example", part: P4, title: "Example: energy of an exponential pulse",
        top: [T("Find the energy of the signal $x(t) = 5e^{-100t}$ V for $t \\ge 0$, with $x(t) = 0$ for $t < 0$.")],
        blocks: [EX([
          ["Given", "$x(t) = 5e^{-100t}$ V for $t \\ge 0$, and 0 before; a 1 Ω resistor"],
          ["Find", "the energy $E$ in joules"],
          ["Model", "$E$ is the integral of $|x(t)|^2$ over all time."],
          ["Solve", M("E = \\int_0^{\\infty} 25e^{-200t} \\, dt = 25\\left[\\frac{e^{-200t}}{-200}\\right]_0^{\\infty} = \\frac{25}{200} = 0.125 \\ \\text{J}")],
          ["Check", "The energy is finite, so $x(t)$ is an energy signal and its average power is 0."],
        ])] },

      { kind: "example", part: P4, title: "Example: power of a sum of sinusoids",
        top: [T("Find the average power of $x(t) = 2 + 6\\cos(2\\pi \\cdot 50t) + 4\\sin(2\\pi \\cdot 120t)$ V in watts and in dBm.")],
        blocks: [EX([
          ["Given", "DC $A_0 = 2$ V; sinusoids $A_1 = 6$ V at 50 Hz and $A_2 = 4$ V at 120 Hz"],
          ["Find", "the average power $P$ in W and in dBm"],
          ["Model", "The frequencies are different, so the powers add: $P = A_0^2 + A_1^2/2 + A_2^2/2$."],
          ["Solve", M(["P = 2^2 + \\frac{6^2}{2} + \\frac{4^2}{2} = 4 + 18 + 8 = 30\\W", "P_{\\mathrm{dBm}} = 10\\log_{10}\\frac{30}{10^{-3}} = 44.8\\dBm"])],
          ["Check", "A sine and a cosine have the same power $A^2/2$. The answer is 30 W, which is 44.8 dBm."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: energy and power",
        blocks: [L([
          "Find the energy of $x(t) = 2e^{-3|t|}$ V.",
          "Find the average power of $x(t) = 10\\cos(2\\pi \\cdot 1000t + 30^\\circ) + 5\\cos(2\\pi \\cdot 3000t)$ V in W and in dBm.",
          "An amplifier has an input of 0.5 mW and an output of 2 W. Find the gain in dB and the output in dBm.",
        ], { ordered: true })],
        answer: [M([
          "E = 2\\int_0^{\\infty} 4e^{-6t}\\,dt = \\frac{8}{6} = 1.33 \\ \\text{J}",
          "P = \\frac{10^2}{2} + \\frac{5^2}{2} = 62.5\\W = 48.0\\dBm",
          "G = 10\\log_{10}\\frac{2}{0.5\\times10^{-3}} = 36.0\\dB, \\qquad P_{\\text{out}} = 33.0\\dBm",
        ])] },

      /* ---------------- 6. Special signals ---------------- */
      { kind: "concept", part: P5, title: "The unit step and the rectangular pulse",
        cols: [
          [T("<b>Unit step</b>: $u(t) = 1$ for $t \\ge 0$, and $u(t) = 0$ for $t < 0$. It switches a signal on at $t = 0$."),
            W("fnplot", { w: 542, h: 250, x: [-2, 2], y: [-0.2, 1.4], xticks: [-2, -1, 0, 1, 2], yticks: [0, 1], xlabel: "$t$", ylabel: "$u(t)$", pad: { l: 50, r: 30, t: 44, b: 44 }, curves: [{ f: (t) => (t >= 0 ? 1 : 0), cls: "s1" }] })],
          [T("<b>Rectangular pulse</b>: $\\rect(t/\\tau) = 1$ for $|t| < \\tau/2$, and 0 outside. Its width is $\\tau$."),
            W("fnplot", { w: 542, h: 250, x: [-1.5, 1.5], y: [-0.2, 1.4], xticks: [[-0.5, "$-\\tau/2$"], [0.5, "$\\tau/2$"]], yticks: [0, 1], xlabel: "$t$", ylabel: "$\\rect(t/\\tau)$", pad: { l: 50, r: 30, t: 44, b: 44 }, curves: [{ f: (t) => (Math.abs(t) < 0.5 ? 1 : 0), cls: "s2" }] })],
        ],
        bottom: [T("A pulse is the difference of two steps: $\\rect(t/\\tau) = u(t + \\tau/2) - u(t - \\tau/2)$.")] },

      { kind: "concept", part: P5, title: "The unit impulse",
        blocks: [
          T("The <b>unit impulse</b> $\\delta(t)$ is zero at every $t \\ne 0$, and its area is 1:"),
          M("\\delta(t) = 0 \\ \\text{for} \\ t \\ne 0, \\qquad \\int_{-\\infty}^{\\infty} \\delta(t)\\,dt = 1"),
          L([
            "$\\delta(t)$ is the limit of a rectangular pulse with the width $\\epsilon$ and the height $1/\\epsilon$ as $\\epsilon \\to 0$. The area stays 1.",
            "A plot shows $\\delta(t)$ as an arrow at $t = 0$. The number next to the arrow is the area.",
            "$K\\delta(t - t_0)$ is an impulse with the area $K$ at the instant $t = t_0$.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "A narrow pulse becomes an impulse",
        blocks: [
          T("The pulse at $t_0$ has the width $\\epsilon$ and the height $1/\\epsilon$, so its area is 1. The integral of $x(t)$ times the pulse goes to $x(t_0)$ as $\\epsilon \\to 0$."),
          W("deltaLimit", { eps: 0.5 }),
        ] },

      { kind: "concept", part: P5, title: "Properties of the impulse",
        blocks: [
          T("<b>Sampling</b>: a product with an impulse keeps one value of $x(t)$:"),
          M("x(t)\\,\\delta(t - t_0) = x(t_0)\\,\\delta(t - t_0)"),
          T("<b>Sifting</b>: the integral picks out the value of $x(t)$ at $t_0$:"),
          M("\\int_{-\\infty}^{\\infty} x(t)\\,\\delta(t - t_0)\\,dt = x(t_0)"),
          T("<b>Scaling</b>: $\\delta(at) = \\delta(t)/|a|$ for $a \\ne 0$. The sifting integral is 0 when $t_0$ is outside the limits of the integral."),
        ] },

      { kind: "example", part: P5, title: "Example: integrals with the impulse",
        blocks: [EX([
          ["Given", M(["I_1 = \\int_{-\\infty}^{\\infty}(t^2 + 3t)\\,\\delta(t - 2)\\,dt, \\qquad I_2 = \\int_{-1}^{1} e^{-2t}\\,\\delta(t - 3)\\,dt", "I_3 = \\int_{-\\infty}^{\\infty}(t + 1)\\,\\delta(2t - 4)\\,dt"])],
          ["Find", "the value of each integral"],
          ["Model", "Sifting gives $x(t_0)$ when $t_0$ is inside the limits. Scaling: $\\delta(2t - 4) = \\delta(t - 2)/2$."],
          ["Solve", M("I_1 = 2^2 + 3 \\times 2 = 10, \\qquad I_2 = 0, \\qquad I_3 = \\frac{2 + 1}{2} = 1.5")],
          ["Check", "$I_2 = 0$ because the impulse at $t = 3$ is outside the interval from $-1$ to 1. The scaling rule halves $I_3$."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: the impulse",
        blocks: [
          T("Evaluate the four integrals."),
          M(["\\text{(a)} \\int_{-\\infty}^{\\infty} e^{-t}\\,\\delta(t + 1)\\,dt \\qquad\\qquad \\text{(b)} \\int_{0}^{5} t^3\\,\\delta(t - 2)\\,dt",
            "\\text{(c)} \\int_{-\\infty}^{\\infty} \\cos(2\\pi t)\\,\\delta\\!\\left(t - \\tfrac{1}{6}\\right)dt \\qquad \\text{(d)} \\int_{-\\infty}^{\\infty} (t^2 + 1)\\,\\delta(3t - 6)\\,dt"]),
        ],
        answer: [T("(a) $e^{1} = 2.72$ \u2003 (b) $2^3 = 8$ \u2003 (c) $\\cos(60^\\circ) = 0.5$ \u2003 (d) $5/3 = 1.67$")] },

      /* ---------------- 7. Systems ---------------- */
      { kind: "concept", part: P6, title: "Systems",
        blocks: [
          T("A <b>system</b> changes an input signal $x(t)$ into an output signal $y(t)$. We write $x(t) \\to y(t)$."),
          W("sysBlock"),
          L([
            "An amplifier: $y(t) = Kx(t)$.",
            "A cable or a radio path: $y(t) = a\\,x(t - t_d)$, with the gain $a$ and the delay $t_d$.",
            "Filters, modulators, receivers, and the whole channel are also systems.",
          ]),
        ] },

      { kind: "concept", part: P6, title: "Linear and time-invariant systems",
        blocks: [L([
          "<b>Linear</b>: the system obeys superposition. If $x_1 \\to y_1$ and $x_2 \\to y_2$, then $a_1x_1 + a_2x_2 \\to a_1y_1 + a_2y_2$ for all constants $a_1$ and $a_2$.",
          "<b>Time-invariant</b>: a delayed input gives the same output, delayed by the same time. If $x(t) \\to y(t)$, then $x(t - t_0) \\to y(t - t_0)$.",
          "A system with both properties is an <b>LTI system</b>. Amplifiers, filters, cables and radio paths are LTI systems to a good approximation.",
          "A modulator, $y(t) = x(t)\\cos(2\\pi f_c t)$, is linear but not time-invariant. A square law, $y(t) = x^2(t)$, is not linear.",
        ])] },

      { kind: "concept", part: P6, title: "Impulse response and convolution",
        blocks: [
          L([
            "The <b>impulse response</b> $h(t)$ is the output of a system when the input is $\\delta(t)$.",
            "For an LTI system, $h(t)$ gives the output for every input. The output is the <b>convolution</b> of $x(t)$ and $h(t)$:",
          ]),
          M("y(t) = x(t) * h(t) = \\int_{-\\infty}^{\\infty} x(\\tau)\\,h(t - \\tau)\\,d\\tau"),
          L([
            "Flip $h(\\tau)$ to get $h(-\\tau)$. Shift it by $t$ to get $h(t - \\tau)$.",
            "Multiply it by $x(\\tau)$. The area of the product is $y(t)$.",
            "Repeat for every value of $t$.",
          ], { ordered: true }),
        ] },

      { kind: "visual", part: P6, title: "Convolution: flip and slide",
        blocks: [
          T("Top: $x(\\tau)$ and the flipped, shifted $h(t - \\tau)$, with $h(t) = 2e^{-2t}u(t)$. The shaded area is $y(t)$. Bottom: $y(t)$ up to the chosen $t$."),
          W("conv", { start: "step", t: 0.5 }),
        ] },

      { kind: "example", part: P6, title: "Example: step response of an RC circuit",
        top: [T("An RC circuit has the impulse response $h(t) = 2e^{-2t}u(t)$. The input is the unit step $x(t) = u(t)$. Find the output $y(t)$.")],
        blocks: [EX([
          ["Given", "$x(t) = u(t)$, $h(t) = 2e^{-2t}u(t)$ (an RC low-pass circuit with $RC = 0.5$ s)"],
          ["Find", "the output $y(t)$ and its value at $t = 0.5$ s"],
          ["Model", "Convolution. For $t \\ge 0$ the product $x(\\tau)h(t - \\tau)$ is not zero only for $0 \\le \\tau \\le t$."],
          ["Solve", M(["y(t) = \\int_0^{t} 2e^{-2(t - \\tau)}\\,d\\tau = 1 - e^{-2t} \\ \\text{for} \\ t \\ge 0, \\qquad y(t) = 0 \\ \\text{for} \\ t < 0", "y(0.5) = 1 - e^{-1} = 0.632"])],
          ["Check", "The output rises from 0 to 1, the charging curve of a capacitor. At $t = RC$ it reaches 63.2 % of the final value."],
        ])] },

      { kind: "concept", part: P6, title: "A multipath channel",
        blocks: [
          T("A radio or sound signal often reaches the receiver along two or more paths. Path $i$ has the gain $a_i$ and the delay $\\tau_i = d_i/v$, where $d_i$ is the length of the path and $v$ is the speed of the wave."),
          M("h(t) = a_1\\,\\delta(t - \\tau_1) + a_2\\,\\delta(t - \\tau_2) \\quad\\Longrightarrow\\quad y(t) = a_1\\,x(t - \\tau_1) + a_2\\,x(t - \\tau_2)"),
          L([
            "A convolution with $\\delta(t - \\tau)$ delays a signal by $\\tau$.",
            "For a sinusoid, the two received sinusoids add as phasors.",
            "They add <b>constructively</b> when the path difference is a whole number of wavelengths, and <b>destructively</b> when it is an odd number of half wavelengths.",
          ]),
        ] },

      { kind: "visual", part: P6, title: "Two paths: constructive and destructive",
        blocks: [
          T("Path 1 has the gain 0.6 and path 2 the gain 0.4. The slider sets the path difference $\\Delta d$ in wavelengths."),
          W("multipath", { dd: 0.5 }),
        ] },

      { kind: "example", part: P6, title: "Example: a two-path sound channel",
        top: [T("A tone $x(t) = \\cos(2\\pi \\cdot 170t)$ reaches a microphone along two paths. Find the received signal $y(t)$.")],
        blocks: [EX([
          ["Given", "$f = 170\\Hz$, $v = 340$ m/s; $a_1 = 0.6$, $d_1 = 34$ m; $a_2 = 0.4$, $d_2 = 35$ m"],
          ["Find", "$y(t)$, and whether the interference is constructive or destructive"],
          ["Model", "$\\tau_i = d_i/v$ and $y(t) = a_1x(t - \\tau_1) + a_2x(t - \\tau_2)$. The phase of path $i$ is $-360^\\circ f\\tau_i$."],
          ["Solve", M(["\\tau_1 = 100\\ms, \\quad \\tau_2 = 102.94\\ms, \\quad 360^\\circ f\\tau_1 = 17 \\times 360^\\circ, \\quad 360^\\circ f\\tau_2 = 17.5 \\times 360^\\circ", "y(t) = 0.6\\cos(2\\pi \\cdot 170t) - 0.4\\cos(2\\pi \\cdot 170t) = 0.2\\cos(2\\pi \\cdot 170t)"])],
          ["Check", "The path difference is 1 m, half of the wavelength $\\lambda = v/f = 2$ m. The interference is destructive."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: multipath",
        blocks: [
          T("A tone $x(t) = \\cos(2\\pi \\cdot 340t)$ travels along two paths, with $v = 340$ m/s. Path 1: $a_1 = 0.6$, $d_1 = 10$ m. Path 2: $a_2 = 0.4$, $d_2 = 10.25$ m."),
          L([
            "Find the delays $\\tau_1$ and $\\tau_2$, and the phase difference of the two paths.",
            "Write $y(t)$ as one sinusoid.",
            "Find the shortest $d_2$, longer than 10 m, that gives constructive interference.",
          ], { ordered: true }),
        ],
        answer: [L([
          "$\\tau_1 = 29.41\\ms$, $\\tau_2 = 30.15\\ms$; phase difference $= 360^\\circ \\times 340 \\times 0.735\\ms = 90^\\circ$",
          "$0.6\\angle 0^\\circ + 0.4\\angle{-}90^\\circ = 0.721\\angle{-}33.7^\\circ$, so $y(t) = 0.721\\cos(2\\pi \\cdot 340t - 33.7^\\circ)$",
          "$\\lambda = 1$ m, so $d_2 = 11$ m. The amplitude is then $0.6 + 0.4 = 1$.",
        ], { ordered: true })] },

      /* ---------------- 8. Frequency response ---------------- */
      { kind: "concept", part: P7, title: "Frequency response",
        blocks: [
          T("When the input of an LTI system is a sinusoid, the output is a sinusoid with the same frequency. Only the amplitude and the phase change:"),
          M("A\\cos(2\\pi f t + \\phi) \\;\\longrightarrow\\; A\\,|H(f)|\\cos\\big(2\\pi f t + \\phi + \\theta(f)\\big)"),
          L([
            "$H(f) = |H(f)|\\,e^{j\\theta(f)}$ is the <b>frequency response</b> of the system.",
            "$|H(f)|$ is the <b>amplitude response</b>, the gain at the frequency $f$. $\\theta(f)$ is the <b>phase response</b>.",
            "$H(f)$ is the Fourier transform of the impulse response $h(t)$. Chapter 3 explains the Fourier transform.",
          ]),
        ] },

      { kind: "concept", part: P7, title: "The RC low-pass filter",
        top: [T("A series resistor $R$ and a capacitor $C$, with the output across $C$, form a low-pass filter.")],
        cols: [
          [M(["H(f) = \\frac{1}{1 + jf/f_c}, \\qquad f_c = \\frac{1}{2\\pi RC}", "|H(f)| = \\frac{1}{\\sqrt{1 + (f/f_c)^2}}, \\qquad \\theta(f) = -\\tan^{-1}\\frac{f}{f_c}"]),
            L([
              "At $f = f_c$: $|H| = 0.707$, which is $-3\\dB$, and $\\theta = -45^\\circ$. $f_c$ is the <b>3 dB cutoff frequency</b>.",
              "Above $f_c$ the gain falls by about 20 dB for each decade of frequency.",
            ])],
          [W("rcCircuit")],
        ], colw: [3, 2] },

      { kind: "visual", part: P7, title: "Response of the RC low-pass filter",
        blocks: [
          T("Top: the amplitude response $|H(f)|$. Bottom: the input (dashed) and the output (solid) at the chosen frequency."),
          W("rcFilter", { r: 0.628 }),
        ] },

      { kind: "example", part: P7, title: "Example: a sinusoid through an RC filter",
        top: [T("A low-pass filter has $R = 1$ kΩ and $C = 0.1\\,\\mu$F. The input is $x(t) = 2\\cos(2\\pi \\cdot 1000t)$ V. Find the output.")],
        blocks: [EX([
          ["Given", "$R = 1000$ Ω, $C = 0.1\\times10^{-6}$ F, $A = 2$ V, $f = 1000\\Hz$"],
          ["Find", "the output $y(t)$"],
          ["Model", "$f_c = 1/(2\\pi RC)$ and $y(t) = A|H(f)|\\cos(2\\pi f t + \\theta(f))$"],
          ["Solve", M(["f_c = \\frac{1}{2\\pi \\times 1000 \\times 0.1\\times10^{-6}} = 1592\\Hz, \\qquad \\frac{f}{f_c} = 0.628", "|H| = \\frac{1}{\\sqrt{1 + 0.628^2}} = 0.847, \\qquad \\theta = -\\tan^{-1}(0.628) = -32.1^\\circ", "y(t) = 2 \\times 0.847\\cos(2\\pi \\cdot 1000t - 32.1^\\circ) = 1.69\\cos(2\\pi \\cdot 1000t - 32.1^\\circ) \\ \\text{V}"])],
          ["Check", "$f < f_c$, so the gain is close to 1 and the phase lag is less than $45^\\circ$."],
        ])] },

      { kind: "concept", part: P7, title: "Ideal filters",
        blocks: [
          TB(["Filter", "Passes", "Stops", "Use"], [
            ["Low-pass (LPF)", "$f < f_c$", "$f > f_c$", "removes high-frequency noise"],
            ["High-pass (HPF)", "$f > f_c$", "$f < f_c$", "removes DC and low-frequency hum"],
            ["Band-pass (BPF)", "$f_1 < f < f_2$", "the rest", "selects one radio channel"],
            ["Band-stop (BSF)", "the rest", "$f_1 < f < f_2$", "removes one interfering tone"],
          ], { widths: [250, 190, 190, null], full: true }),
          L([
            "The <b>passband</b> is the range of frequencies that pass. An ideal filter has the gain 1 in the passband and 0 in the <b>stopband</b>.",
            "The bandwidth of a band-pass filter is $B = f_2 - f_1$.",
          ]),
        ] },

      { kind: "visual", part: P7, title: "Filters acting on three tones",
        blocks: [
          T("The input has three tones: 1 kHz, 3 kHz and 5 kHz. Top: the tones and the filter (dashed). Bottom: the input (dashed) and the output (solid)."),
          W("filter3", { start: "lpf" }),
        ] },

      { kind: "concept", part: P7, title: "Distortionless transmission",
        blocks: [
          T("A channel is <b>distortionless</b> when the output has the same shape as the input. Only the size and the position in time change:"),
          M("y(t) = K\\,x(t - t_d) \\quad\\Longleftrightarrow\\quad H(f) = K\\,e^{-j2\\pi f t_d}"),
          L([
            "The amplitude response is constant, $|H(f)| = K$, over the band of the signal.",
            "The phase response is a straight line through the origin, $\\theta(f) = -2\\pi f t_d$. Every frequency is delayed by the same time $t_d$.",
            "A gain that changes with $f$ causes <b>amplitude distortion</b>. A phase that is not a straight line causes <b>phase distortion</b>.",
          ]),
        ] },

      { kind: "visual", part: P7, title: "Amplitude distortion and phase distortion",
        blocks: [
          T("Dashed: the input, a sum of three harmonics. Solid: the output of the channel. Only the distortionless channel keeps the shape."),
          W("distort", { start: "phase" }),
        ] },

      { kind: "practice", part: P7, title: "Practice: filters and distortion",
        blocks: [L([
          "An RC low-pass filter has $R = 10$ kΩ. Find $C$ for the cutoff frequency 3.4 kHz.",
          "Find the gain $|H|$ of this filter at 10 kHz, as a ratio and in dB.",
          "A channel has $H(f) = 0.5e^{-j2\\pi f \\times 0.002}$. Is the channel distortionless? Find the output for the input $x(t)$.",
        ], { ordered: true })],
        answer: [L([
          "$C = 1/(2\\pi \\times 10^4 \\times 3400) = 4.68$ nF",
          "$|H| = 1/(1 + (10/3.4)^2)^{1/2} = 0.322$, which is $-9.8\\dB$",
          "Yes: the gain 0.5 is constant and the phase is linear. $y(t) = 0.5x(t - 2\\ms)$",
        ], { ordered: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P8, title: "Summary (1)",
        blocks: [L([
          "Signals are continuous-time or discrete-time, periodic or aperiodic, deterministic or random, energy signals or power signals.",
          "A sinusoid $A\\cos(2\\pi f t + \\phi)$ has an amplitude, a frequency and a phase. A delay $t_0$ gives the phase $-360^\\circ f t_0$.",
          "Euler's formula, $e^{j\\theta} = \\cos\\theta + j\\sin\\theta$, gives the phasor $A\\angle\\phi$. Sinusoids with the same frequency add as phasors.",
          "The one-sided spectrum has a line $A$ at $f$, with the phase $\\phi$. Write each term as a cosine with $A > 0$ first.",
          "The two-sided spectrum has two lines $A/2$ at $\\pm f$, with the phases $\\pm\\phi$. The amplitude spectrum is even, and the phase spectrum is odd.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (2)",
        blocks: [L([
          "The energy is the integral of $|x(t)|^2$. The power is its average over time. A sinusoid has $P = A^2/2$.",
          "A power in dBm is $10\\log_{10}(P/1\\,\\mathrm{mW})$. Gains in dB add.",
          "The unit step, the rectangular pulse and the unit impulse are the basic test signals.",
          "Sifting: the integral of $x(t)\\,\\delta(t - t_0)$ is $x(t_0)$.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (3)",
        blocks: [L([
          "An LTI system is described by its impulse response $h(t)$. The output is the convolution $y = x * h$.",
          "A multipath channel adds delayed copies of the signal. The copies add constructively or destructively.",
          "An LTI system multiplies a sinusoid by $|H(f)|$ and shifts its phase by $\\theta(f)$. A distortionless channel has a constant gain and a linear phase.",
        ])] },

      { kind: "formulas", part: P8, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Sinusoid", "$x(t) = A\\cos(2\\pi f t + \\phi)$, $T = 1/f$, $\\omega = 2\\pi f$"],
          ["Phase of a delay $t_0$", "$\\phi = -360^\\circ f t_0$"],
          ["Euler's formula", "$e^{j\\theta} = \\cos\\theta + j\\sin\\theta$"],
          ["Two-sided lines", "height $A/2$ at $\\pm f$, phases $\\pm\\phi$; DC: one line $A_0$"],
          ["Power of DC and sinusoids", "$P = A_0^2 + A_1^2/2 + A_2^2/2 + \\dots$ (different frequencies)"],
          ["Power in dBm", "$P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\,\\mathrm{mW})$"],
          ["Multipath delay", "$\\tau_i = d_i/v$"],
        ], { widths: [400, null], full: true })] },

      { kind: "formulas", part: P8, title: "Key formulas (2)",
        blocks: [
          T("<b>Energy and power</b> (1 Ω):"),
          M("E = \\int_{-\\infty}^{\\infty} |x(t)|^2\\,dt, \\qquad P = \\lim_{T\\to\\infty} \\frac{1}{T}\\int_{-T/2}^{T/2} |x(t)|^2\\,dt"),
          T("<b>Sifting</b> and <b>convolution</b>:"),
          M("\\int_{-\\infty}^{\\infty} x(t)\\,\\delta(t - t_0)\\,dt = x(t_0), \\qquad y(t) = \\int_{-\\infty}^{\\infty} x(\\tau)\\,h(t - \\tau)\\,d\\tau"),
          T("<b>RC low-pass filter</b> and <b>distortionless channel</b>:"),
          M("H(f) = \\frac{1}{1 + jf/f_c}, \\quad f_c = \\frac{1}{2\\pi RC}; \\qquad H(f) = K\\,e^{-j2\\pi f t_d}"),
        ] },

      { kind: "terms", part: P8, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Periodic signal", "a signal with $x(t) = x(t + T_0)$ for every $t$"],
          ["Fundamental period", "the smallest $T_0$ after which a periodic signal repeats"],
          ["Phase", "the angle $\\phi$ of a sinusoid at $t = 0$"],
          ["Phasor", "the complex number $A\\angle\\phi$ of a sinusoid"],
          ["Spectrum", "the amplitudes and phases of the sinusoids in a signal, against frequency"],
          ["Two-sided spectrum", "a spectrum with lines at negative and positive frequencies"],
          ["Energy signal", "a signal with finite energy and zero average power"],
          ["Power signal", "a signal with finite average power and infinite energy"],
        ], { widths: [320, null], full: true })] },

      { kind: "terms", part: P8, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["Unit impulse", "a signal of zero width and area 1 at $t = 0$"],
          ["Linear system", "a system that obeys superposition"],
          ["Time-invariant", "a delay of the input delays the output by the same time"],
          ["Impulse response", "the output of a system for the input $\\delta(t)$"],
          ["Convolution", "the integral that gives the output of an LTI system"],
          ["Multipath", "the arrival of one signal along two or more paths"],
          ["Frequency response", "the gain and the phase shift of a system at each frequency"],
          ["Distortionless", "a channel that only scales and delays the signal"],
        ], { widths: [320, null], full: true })] },

      { kind: "review", part: P8, title: "Review questions (1)",
        blocks: [
          Q("1. Which cosine is equal to $4\\sin(\\omega t)$?", ["$4\\cos(\\omega t + 90^\\circ)$", "$4\\cos(\\omega t - 90^\\circ)$", "$-4\\cos(\\omega t)$", "$4\\cos(\\omega t + 180^\\circ)$"], 1),
          Q("2. In the two-sided spectrum of $6\\cos(2\\pi \\cdot 100t + 40^\\circ)$, what is the line at $-100$ Hz?", ["3, with the phase $40^\\circ$", "3, with the phase $-40^\\circ$", "6, with the phase $-40^\\circ$", "6, with the phase $40^\\circ$"], 1),
        ] },

      { kind: "review", part: P8, title: "Review questions (2)",
        blocks: [
          Q("3. What is the integral of $(t^2 + 1)\\,\\delta(t - 3)$ over all $t$?", ["1", "3", "9", "10"], 3),
          Q("4. Which system is linear and time-invariant?", ["$y(t) = x^2(t)$", "$y(t) = 2x(t - 1)$", "$y(t) = t\\,x(t)$", "$y(t) = x(t) + 1$"], 1),
        ] },

      { kind: "review", part: P8, title: "Review questions (3)",
        blocks: [L([
          "Explain the difference between an energy signal and a power signal. Give one example of each.",
          "Explain why two paths of one radio signal can cancel each other.",
          "Write $x(t) = 4 + 5\\cos(2\\pi \\cdot 50t + 20^\\circ) + 5\\cos(2\\pi \\cdot 50t - 100^\\circ)$ as a DC term and one sinusoid. Give its two-sided spectra.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "An energy signal has finite energy and zero power, for example one pulse. A power signal has finite power and infinite energy, for example a sinusoid.",
          "The two copies have different delays. When the path difference is an odd number of half wavelengths, the copies have opposite phases and their sum is small.",
          "$5\\angle 20^\\circ + 5\\angle{-}100^\\circ = 5\\angle{-}40^\\circ$, so $x(t) = 4 + 5\\cos(2\\pi \\cdot 50t - 40^\\circ)$: 4 at 0 Hz; 2.5 at 50 Hz with $-40^\\circ$, and 2.5 at $-50$ Hz with $40^\\circ$.",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P8, title: "Homework (1)",
        blocks: [L([
          "Write $x(t) = -6\\sin(2\\pi \\cdot 400t + 50^\\circ)$ in cosine form. Find $f$, $T$ and the time of the first peak after $t = 0$.",
          "Find the energy of $x(t) = 4\\rect(t/0.01)$ V. Find the power of $x(t) = 3 + 4\\cos(2\\pi \\cdot 60t)$ V in dBm.",
          "Find the integral over all $t$ of $e^{-2t}\\,\\delta(t - 0.5)$, and of $t^2\\,\\delta(2t - 1)$.",
        ], { ordered: true })],
        answer: [L([
          "$6\\cos(2\\pi \\cdot 400t + 140^\\circ)$, $f = 400\\Hz$, $T = 2.5\\ms$, first peak at $t = 1.53\\ms$",
          "$E = 4^2 \\times 0.01 = 0.16$ J; $P = 9 + 8 = 17\\W = 42.3\\dBm$",
          "$e^{-1} = 0.368$; $0.5 \\times 0.5^2 = 0.125$",
        ], { ordered: true })] },

      { kind: "homework", part: P8, title: "Homework (2)",
        blocks: [L([
          "Find the output of an RC low-pass filter with $R = 2.2$ kΩ and $C = 47$ nF for the input $x(t) = 5\\cos(2\\pi \\cdot 3000t)$ V.",
          "A 680 Hz tone reaches a listener along two paths, with $v = 340$ m/s: $a_1 = 1$, $d_1 = 20$ m, and $a_2 = 0.5$, $d_2 = 20.25$ m. Find $y(t)$.",
          "Find the convolution of $x(t) = u(t)$ with $h(t) = 5e^{-5t}u(t)$, and the output at $t = 0.2$ s.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$f_c = 1539\\Hz$, $|H| = 0.456$, $\\theta = -62.8^\\circ$: $y(t) = 2.28\\cos(2\\pi \\cdot 3000t - 62.8^\\circ)$ V",
          "$\\lambda = 0.5$ m and $\\Delta d = \\lambda/2$: $y(t) = 0.5\\cos(2\\pi \\cdot 680t)$ (destructive)",
          "$y(t) = (1 - e^{-5t})u(t)$, $y(0.2) = 0.632$",
        ], { ordered: true, start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (3)",
        blocks: [L([
          "Give the one-sided and the two-sided spectra of $x(t) = 2 - 6\\cos(2\\pi \\cdot 200t - 20^\\circ) + 3\\sin(2\\pi \\cdot 600t + 45^\\circ)$.",
          "Find the average power of $x(t)$ in problem 7 from its one-sided spectrum.",
        ], { ordered: true, start: 7 })],
        answer: [L([
          "One-sided: 2 at 0 Hz; 6 with $160^\\circ$ at 200 Hz; 3 with $-45^\\circ$ at 600 Hz. Two-sided: 2 at 0 Hz; 3 at $\\pm200$ Hz with $\\pm160^\\circ$; 1.5 at $\\pm600$ Hz with $\\mp45^\\circ$.",
          "$P = 2^2 + 6^2/2 + 3^2/2 = 26.5\\W$",
        ], { ordered: true, start: 7 })] },
    ],
  });
})();
