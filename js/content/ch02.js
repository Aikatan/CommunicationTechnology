/* Chapter 2 - Signal and System Analysis */
(function () {
  const { T, L, N, TB, M, W, EX, Q } = App.B;
  const P1 = "Signals", P2 = "Sinusoids and phasors", PS = "Line spectra", P4 = "Energy and power", P5 = "Special signals",
    P6 = "Systems", P7 = "Frequency response", P8 = "Chapter review";
  // x(t) of the line-spectrum examples: 5 + 8 cos(2 pi 30 t - 150) + 6 cos(2 pi 50 t - 90)
  const EXS = [[0, 5, 0], [30, 8, -150], [50, 6, -90]];

  App.registerChapter({
    id: "02", week: 2, title: "Signal and System Analysis",
    slides: [
      /* ---------------- 1. Signals ---------------- */
      { kind: "concept", part: P1, title: "Classes of signals",
        blocks: [L([
          "A <b>continuous-time</b> signal $x(t)$ has a value at every instant $t$, for example the voltage of a busbar. A <b>discrete-time</b> signal $x[n]$ has values only at separate instants, the samples. A digital relay or a smart meter works with samples.",
          "A <b>periodic</b> signal repeats itself: $x(t) = x(t + T_0)$ for every $t$. The smallest such $T_0$ is the <b>fundamental period</b>. The 50\u00a0Hz mains voltage is periodic with $T_0 = 20\\ms$.",
          "A <b>deterministic</b> signal is known exactly at every instant, for example $5\\cos(2\\pi \\cdot 50t)$. A <b>random</b> signal is described only by its statistics, for example noise.",
          "An <b>energy signal</b> has a finite energy. A <b>power signal</b> has a finite average power. Section 4 defines both.",
        ])] },

      { kind: "visual", part: P1, title: "Continuous-time and discrete-time signals",
        blocks: [
          T("Left: a continuous-time signal has a value at every instant. Right: the same signal sampled every 0.25\u00a0s, as a digital meter stores it."),
          W("sigClasses", { start: "ct", fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "Periodic and aperiodic signals",
        blocks: [
          T("Left: a periodic signal repeats every $T_0 = 1$\u00a0s, as the mains voltage repeats every 20\u00a0ms. Right: one pulse does not repeat, as one lightning surge on a line."),
          W("sigClasses", { start: "per", fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "Deterministic and random signals",
        blocks: [
          T("Left: a cosine is known exactly at every instant. Right: noise cannot be predicted; only its statistics, such as its average power, are known."),
          W("sigClasses", { start: "det", fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "The three pairs of signal classes",
        blocks: [
          T("Each row shows one pair of classes. Left: continuous-time, periodic, deterministic. Right: discrete-time, aperiodic, random."),
          W("sigClasses", { all: true }),
        ] },

      { kind: "concept", part: P1, title: "The period of a sinusoid",
        blocks: [L([
          "A continuous-time sinusoid $\\cos(\\omega t)$ is always periodic, with the period $T = 2\\pi/\\omega = 1/f$.",
          "A discrete-time sinusoid $\\cos(\\Omega n)$ repeats after $N$ samples only when $\\Omega N = 2\\pi k$ for whole numbers $N$ and $k$. Its period is the smallest whole $N = 2\\pi k/\\Omega$.",
          "So $\\cos(\\Omega n)$ is periodic only when $\\Omega/\\pi$ is a ratio of whole numbers. For example, $\\cos(n)$ is not periodic.",
          "A sum of periodic signals repeats after the least common multiple of their periods. The mains with its 3rd harmonic repeats every 20\u00a0ms.",
        ])] },

      { kind: "example", part: P1, title: "Example: the period of a sinusoid",
        top: [T("Find the period of $x(t) = \\cos(8\\pi t/15)$. Then decide whether $x[n] = \\cos(8n/15)$ is periodic.")],
        blocks: [EX([
          ["Given", "$x(t)$: $\\omega = 8\\pi/15$ rad/s; $x[n]$: $\\Omega = 8/15$\u00a0rad for each sample"],
          ["Find", "the period $T$ of $x(t)$, and the period $N$ of $x[n]$ if it exists"],
          ["Model", "$T = 2\\pi/\\omega$; $x[n]$ is periodic when $N = 2\\pi k/\\Omega$ is a whole number for some whole $k$."],
          ["Solve", "$T = 2\\pi/(8\\pi/15) = 15/4 = 3.75$\u00a0s. $N = 2\\pi k/(8/15) = 15\\pi k/4$ contains $\\pi$, so it is never a whole number."],
          ["Check", "$x(t)$ repeats every 3.75\u00a0s; its frequency is $4/15 = 0.267$\u00a0Hz, which is not the period. $x[n]$ is not periodic."],
        ])] },

      { kind: "example", part: P1, title: "More examples: the period",
        blocks: [EX([
          ["(a)", "$\\cos(100\\pi t) + 0.2\\cos(300\\pi t)$: the periods are 20\u00a0ms and 6.67\u00a0ms. The sum repeats every 20\u00a0ms, the least common multiple."],
          ["(b)", "$\\cos(\\pi n/4)$: $N = 2\\pi k/(\\pi/4) = 8k$, so the period is $N = 8$ samples."],
          ["(c)", "$\\cos(3\\pi n/5)$: $N = 2\\pi k/(3\\pi/5) = 10k/3$, a whole number first for $k = 3$, so $N = 10$ samples."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P1, title: "Practice: classes of signals",
        top: [T("For each signal, say whether it is continuous-time or discrete-time, periodic or aperiodic, and deterministic or random.")],
        cols: [
          [TB(["Signal"], [
            ["the mains voltage $325\\cos(2\\pi \\cdot 50t)$ V"],
            ["the noise voltage of a resistor"],
            ["one rectangular pulse of 1\u00a0ms"],
            ["the energy reading of a meter each day, $x[n]$"],
          ], { full: true })],
          [],
        ], colw: [1, 1], answerCol: 1,
        answer: [TB(["Time", "Repeats", "Known"], [
          ["continuous", "periodic", "deterministic"],
          ["continuous", "aperiodic", "random"],
          ["continuous", "aperiodic", "deterministic"],
          ["discrete", "aperiodic", "random"],
        ], { full: true })] },

      { kind: "practice", part: P1, title: "Practice: periodic or not?",
        top: [T("Decide whether $x_1[n] = \\cos(0.3\\pi n)$ and $x_2[n] = \\cos(0.3n)$ are periodic. Give the period of each periodic signal.")],
        answer: [EX([
          ["Given", "$\\Omega_1 = 0.3\\pi$ and $\\Omega_2 = 0.3$\u00a0rad for each sample"],
          ["Find", "whether each signal repeats, and its period $N$"],
          ["Model", "$N = 2\\pi k/\\Omega$ must be a whole number for some whole $k$."],
          ["Solve", "$x_1$: $N = 2\\pi k/0.3\\pi = 20k/3$, whole for $k = 3$, so $N = 20$. $x_2$: $N = 2\\pi k/0.3$ contains $\\pi$, never whole."],
          ["Check", "$x_1[n]$ repeats every 20 samples. $x_2[n]$ is not periodic, although $\\cos(0.3t)$ in continuous time is."],
        ])] },

      { kind: "visual", part: P1, title: "Time shift",
        blocks: [
          T("Dashed: the pulse $x(t)$. Solid: $x(t - 1.5)$, the pulse delayed by 1.5\u00a0s. In $x(t - t_0)$, a positive $t_0$ is a delay and a negative $t_0$ is an advance."),
          W("timeOps", { start: "shift", fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "Time reversal",
        blocks: [
          T("Solid: $x(-t)$, the pulse reflected about $t = 0$. What $x(t)$ does at $t = 1$\u00a0s, $x(-t)$ does at $t = -1$\u00a0s."),
          W("timeOps", { start: "rev", fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "Time scaling",
        blocks: [
          T("Solid: $x(2t)$, the pulse compressed by 2, as a recording played at two times the speed. In $x(at)$, $a > 1$ compresses the signal and $0 < a < 1$ expands it."),
          W("timeOps", { start: "scale", fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "Shift, reversal and scaling together",
        blocks: [
          T("Dashed: $x(t)$ in each plot. Solid, from the top: a delay of 1.5\u00a0s, a reflection about $t = 0$, and a compression by 2."),
          W("timeOps", { all: true }),
        ] },

      { kind: "visual", part: P1, title: "The signal of the next example",
        blocks: [
          T("The signal $x(t)$ rises from 0 at $t = -1$\u00a0s to 1 at $t = 0$, stays at 1 until $t = 1$\u00a0s, falls to $-1$ at $t = 2$\u00a0s, and returns to 0 at $t = 3$\u00a0s."),
          W("timeOps", { sig: "ex1", only: true }),
        ] },

      { kind: "example", part: P1, title: "Example: a compressed and shifted signal",
        top: [T("The signal $x(t)$ of the last slide has breakpoints at $t = -1$, 0, 1, 2 and 3\u00a0s. Find the breakpoints of $y(t) = x(2t + 1)$.")],
        blocks: [EX([
          ["Given", "breakpoints $\\tau = -1$, 0, 1, 2, 3\u00a0s with the values 0, 1, 1, $-1$, 0; $y(t) = x(at + b)$ with $a = 2$, $b = 1$"],
          ["Find", "the breakpoints of $y(t)$ and the values there"],
          ["Model", "$y(t) = x(\\tau)$ where $2t + 1 = \\tau$, so each breakpoint moves to $t = (\\tau - 1)/2$. The values do not change."],
          ["Solve", "$t = (-1 - 1)/2 = -1$, $(0 - 1)/2 = -0.5$, $(1 - 1)/2 = 0$, $(2 - 1)/2 = 0.5$ and $(3 - 1)/2 = 1$\u00a0s, with the values 0, 1, 1, $-1$, 0."],
          ["Check", "$y(t)$ lasts 2\u00a0s instead of 4\u00a0s, so it is compressed by 2. Its height is unchanged, so a graph with the height 2 is wrong."],
        ])] },

      { kind: "visual", part: P1, title: "The answer: the graph of x(2t + 1)",
        blocks: [
          T("Dashed: $x(t)$. Solid: $y(t) = x(2t + 1)$, with its breakpoints at $-1$, $-0.5$, 0, 0.5 and 1\u00a0s and the same heights as $x(t)$."),
          W("timeOps", { sig: "ex1", a: 2, b: 1 }),
        ] },

      { kind: "example", part: P1, title: "More examples: time operations",
        blocks: [EX([
          ["(a)", "The pulse $x(t)$ lies from 0 to 2\u00a0s. $x(t - 3)$: $t = \\tau + 3$, so the pulse moves to 3\u00a0s to 5\u00a0s, a delay of 3\u00a0s."],
          ["(b)", "$x(-t + 2)$: $t = 2 - \\tau$, so $\\tau = 0$ moves to $t = 2$\u00a0s and $\\tau = 2$ to $t = 0$. The pulse is reflected and rises from 0 to 1 between 0 and 2\u00a0s."],
          ["(c)", "Find $a$ when $x(at)$ lasts from 0 to 8\u00a0s: the end $\\tau = 2$ moves to $t = 2/a = 8$, so $a = 0.25$, an expansion by 4."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P1, title: "Practice: an expanded and shifted signal",
        top: [T("The signal $y(t)$ below has breakpoints at $t = -2$, $-1$, 0, 1 and 2\u00a0s. Find the breakpoints of $z(t) = y(t/2 + 1)$.")],
        cols: [
          [W("timeOps", { sig: "ex2", only: true, w: 540, h: 330, x: [-3, 3] })],
          [],
        ], colw: [1, 1], answerCol: 1,
        answer: [EX([
          ["Given", "$a = 1/2$, $b = 1$; $\\tau = -2$, $-1$, 0, 1, 2\u00a0s"],
          ["Find", "the breakpoints of $z(t)$"],
          ["Model", "$t = (\\tau - b)/a = 2(\\tau - 1)$"],
          ["Solve", "$t = -6$, $-4$, $-2$, 0 and 2\u00a0s"],
          ["Check", "8\u00a0s long instead of 4\u00a0s: expanded by 2. The heights do not change."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: choose the time operation",
        blocks: [
          Q("A fault recorder plays back a record of $x(t)$ at two times the recording speed. Which expression gives the played signal?", [
            "$x(2t)$", "$x(t/2)$", "$x(t - 2)$", "$2x(t)$",
          ], 0),
          Q("A surge $x(t)$ travels 300\u00a0km along a line at $3\\times10^{8}$ m/s, with no loss. Which expression gives the surge at the far end?", [
            "$x(t + 1\\ms)$", "$x(t - 1\\ms)$", "$x(t/1000)$", "$x(-t)$",
          ], 1),
        ] },

      /* ---------------- 2. Sinusoids and phasors ---------------- */
      { kind: "concept", part: P2, title: "The sinusoid",
        blocks: [
          T("The sinusoid is the basic signal of communication and of power systems. Every carrier and the mains voltage are sinusoids:"),
          M("x(t) = A\\cos(2\\pi f t + \\phi) = A\\cos(\\omega t + \\phi)"),
          L([
            "$A$ is the amplitude, the peak value, for example in volts, with $A > 0$.",
            "$f$ is the frequency in hertz (Hz). $\\omega = 2\\pi f$ is the angular frequency in rad/s, so $f = \\omega/2\\pi$.",
            "$T = 1/f$ is the period in seconds.",
            "$\\phi$ is the phase in degrees or radians, with $-180^\\circ < \\phi \\le 180^\\circ$. One radian is $180^\\circ/\\pi$, so $\\pi/2$\u00a0rad is $90^\\circ$.",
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
            "A delay of $t_0$ seconds gives the phase $\\phi = -2\\pi f t_0$\u00a0rad, which is $\\phi = -360^\\circ f t_0$.",
            "Write every sinusoid as a cosine with $A > 0$. These identities change a sine or a negative sign into a cosine:",
          ]),
          M(["\\sin\\theta = \\cos(\\theta - 90^\\circ)", "-\\sin\\theta = \\cos(\\theta + 90^\\circ), \\qquad -\\cos\\theta = \\cos(\\theta \\pm 180^\\circ)"]),
          T("Choose the sign of the $180^\\circ$ that keeps the phase between $-180^\\circ$ and $180^\\circ$."),
        ] },

      { kind: "example", part: P2, title: "Example: reading a sinusoid",
        top: [T("A signal is $x(t) = 20\\cos(2000\\pi t + \\pi/2)$ V. Find its amplitude, frequency, period and phase in degrees.")],
        blocks: [EX([
          ["Given", "$x(t) = 20\\cos(2000\\pi t + \\pi/2)$ V"],
          ["Find", "$A$, $f$, $T$, and $\\phi$ in degrees"],
          ["Model", "Compare with $A\\cos(\\omega t + \\phi)$: $f = \\omega/2\\pi$, $T = 1/f$, and $\\pi$ rad $= 180^\\circ$."],
          ["Solve", "$A = 20$\u00a0V; $\\omega = 2000\\pi$ rad/s, so $f = 2000\\pi/2\\pi = 1000\\Hz$ and $T = 1\\ms$; $\\phi = \\pi/2$\u00a0rad $= 90^\\circ$."],
          ["Check", "The frequency is 1000\u00a0Hz, not 2000\u00a0Hz: the factor $2\\pi$ of $\\omega = 2\\pi f$ must be removed, not only the $\\pi$."],
        ])] },

      { kind: "example", part: P2, title: "More examples: reading a sinusoid",
        blocks: [EX([
          ["(a)", "$\\cos(1000\\pi t + \\pi/2)$: $f = 1000\\pi/2\\pi = 500$\u00a0Hz, not 1000\u00a0Hz; $T = 2$\u00a0ms; $\\phi = 90^\\circ$."],
          ["(b)", "$10\\cos(2000\\pi t + \\pi)$: $A = 10$, $f = 1000$\u00a0Hz, and $\\phi = \\pi$ rad $= 180^\\circ$."],
          ["(c)", "Write the 230\u00a0V rms, 50\u00a0Hz voltage whose first peak is at $t = 5$\u00a0ms: $A = 230/0.707 = 325$\u00a0V, $\\phi = -360^\\circ \\times 50 \\times 0.005 = -90^\\circ$, so $v(t) = 325\\cos(100\\pi t - 90^\\circ)$ V."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P2, title: "Practice: the mains voltage",
        top: [T("The mains voltage is $v(t) = 325\\cos(100\\pi t - 30^\\circ)$ V. Find $f$, $T$, the rms value, and the time of the first peak after $t = 0$.")],
        answer: [EX([
          ["Given", "$A = 325$\u00a0V, $\\omega = 100\\pi$ rad/s, $\\phi = -30^\\circ$"],
          ["Find", "$f$, $T$, the rms value $V_{\\mathrm{rms}}$, and the first peak $t_0$"],
          ["Model", "$f = \\omega/2\\pi$, $T = 1/f$, $V_{\\mathrm{rms}} = 0.707A$, and $\\phi = -360^\\circ f t_0$"],
          ["Solve", "$f = 100\\pi/2\\pi = 50\\Hz$, $T = 20\\ms$, $V_{\\mathrm{rms}} = 0.707 \\times 325 = 230$\u00a0V, $t_0 = 30^\\circ/(360^\\circ \\times 50) = 1.67\\ms$"],
          ["Check", "This is the 230\u00a0V, 50\u00a0Hz mains. The first peak comes one twelfth of a period after $t = 0$."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: frequency and phase",
        blocks: [
          Q("Which signal has the frequency 500 Hz?", [
            "$\\cos(500t)$", "$\\cos(1000\\pi t)$", "$\\cos(500\\pi t)$", "$\\cos(1000t)$",
          ], 1),
          Q("Two 50\u00a0Hz voltages are measured. The peak of $v_1$ comes 5\u00a0ms before the peak of $v_2$. What is their phase difference?", [
            "$v_1$ leads $v_2$ by $90^\\circ$", "$v_1$ lags $v_2$ by $90^\\circ$", "$v_1$ leads $v_2$ by $5^\\circ$", "$v_1$ leads $v_2$ by $180^\\circ$",
          ], 0),
        ] },

      { kind: "concept", part: P2, title: "Phasors, as in AC circuits",
        blocks: [
          T("A sinusoid is the real part of a turning complex number:"),
          M("A\\cos(2\\pi f t + \\phi) = \\operatorname{Re}\\left\\{A e^{j\\phi} \\, e^{j2\\pi f t}\\right\\}"),
          L([
            "The <b>phasor</b> $X = A\\angle\\phi$ holds the amplitude and the phase. It is the same tool as $V = 230\\angle 0^\\circ$ V in AC circuit analysis, where the length is often the rms value.",
            "The factor $e^{j2\\pi f t}$ turns the phasor $f$ times each second. Phasors of one frequency turn together, so a diagram can show them at rest.",
            "Polar to rectangular form: $A\\angle\\phi = A\\cos\\phi + jA\\sin\\phi$. Back: $A^2 = a^2 + b^2$ and $\\tan\\phi = b/a$, with $\\phi$ in the quadrant of the point $(a, b)$.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "The turning phasor",
        blocks: [
          T("The phasor turns counter-clockwise, one turn in each period. Its projection on the real axis is $A\\cos(2\\pi f t + \\phi)$."),
          W("phasor", { ph: 30, fixed: true }),
        ] },

      { kind: "example", part: P2, title: "Example: adding two sinusoids",
        top: [T("Write $x(t) = 3\\cos(\\omega t) + 4\\sin(\\omega t)$ as one sinusoid.")],
        blocks: [EX([
          ["Given", "$x_1(t) = 3\\cos(\\omega t)$ and $x_2(t) = 4\\sin(\\omega t) = 4\\cos(\\omega t - 90^\\circ)$"],
          ["Find", "$A$ and $\\phi$ of $x(t) = A\\cos(\\omega t + \\phi)$"],
          ["Model", "Sinusoids with the same frequency add as phasors: $X = X_1 + X_2$."],
          ["Solve", M(["X = 3\\angle 0^\\circ + 4\\angle{-}90^\\circ = 3 - j4", "A = \\sqrt{3^2 + 4^2} = 5, \\qquad \\phi = \\tan^{-1}\\frac{-4}{3} = -53.1^\\circ"])],
          ["Check", "$x(t) = 5\\cos(\\omega t - 53.1^\\circ)$. At $t = 0$ it gives $5\\cos(-53.1^\\circ) = 3$, the same value as $3 + 0$."],
        ])] },

      { kind: "example", part: P2, title: "More examples: adding phasors",
        blocks: [EX([
          ["(a)", "$2\\angle 60^\\circ + 2\\angle{-}60^\\circ = (1 + j1.73) + (1 - j1.73) = 2\\angle 0^\\circ$, so the sum is $2\\cos(\\omega t)$."],
          ["(b)", "A line voltage of a three-phase system: $230\\angle 0^\\circ - 230\\angle{-}120^\\circ = 345 + j199 = 398\\angle 30^\\circ$ V, which is $1.73 \\times 230$\u00a0V."],
          ["(c)", "Balanced three-phase currents: $10\\angle 0^\\circ + 10\\angle{-}120^\\circ + 10\\angle 120^\\circ = 0$, so the neutral current is zero."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P2, title: "Practice: two currents into a node",
        top: [T("Two branch currents meet at a node: $i_1(t) = 10\\cos(100\\pi t)$ A and $i_2(t) = 10\\sin(100\\pi t)$ A. Find the total current $i(t) = i_1(t) + i_2(t)$.")],
        answer: [EX([
          ["Given", "$I_1 = 10\\angle 0^\\circ$ A; $i_2 = 10\\cos(100\\pi t - 90^\\circ)$, so $I_2 = 10\\angle{-}90^\\circ$ A"],
          ["Find", "$i(t) = A\\cos(100\\pi t + \\phi)$"],
          ["Model", "Kirchhoff's current law with phasors, $I = I_1 + I_2$, because both currents are at 50\u00a0Hz"],
          ["Solve", M(["I = 10 - j10", "A = \\sqrt{10^2 + 10^2} = 14.1\\ \\text{A}, \\qquad \\phi = \\tan^{-1}\\frac{-10}{10} = -45^\\circ"])],
          ["Check", "$i(t) = 14.1\\cos(100\\pi t - 45^\\circ)$ A. At $t = 0$: $14.1\\cos(-45^\\circ) = 10$\u00a0A, equal to $i_1(0) + i_2(0) = 10 + 0$."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: the current in the other branch",
        top: [T("The total current into a node is $i(t) = 20\\cos(100\\pi t - 30^\\circ)$ A. One branch takes $i_1(t) = 10\\cos(100\\pi t)$ A. Find the current $i_2(t)$ of the other branch.")],
        answer: [EX([
          ["Given", "$I = 20\\angle{-}30^\\circ$ A and $I_1 = 10\\angle 0^\\circ$ A, both at 50\u00a0Hz"],
          ["Find", "$i_2(t) = A\\cos(100\\pi t + \\phi)$"],
          ["Model", "Kirchhoff's current law with phasors: $I_2 = I - I_1$"],
          ["Solve", M(["I_2 = (17.32 - j10) - 10 = 7.32 - j10", "A = \\sqrt{7.32^2 + 10^2} = 12.4\\ \\text{A}, \\qquad \\phi = \\tan^{-1}\\frac{-10}{7.32} = -53.8^\\circ"])],
          ["Check", "$i_2(t) = 12.4\\cos(100\\pi t - 53.8^\\circ)$ A. At $t = 0$: $10 + 12.4\\cos(-53.8^\\circ) = 17.3$\u00a0A $= 20\\cos(-30^\\circ)$."],
        ])] },

      /* ---------------- 3. Line spectra ---------------- */
      { kind: "concept", part: PS, title: "Time domain and frequency domain",
        blocks: [L([
          "The <b>time domain</b> shows the value of a signal at each instant: $x(t)$ against $t$. An oscilloscope shows this view.",
          "The <b>frequency domain</b> shows which sinusoids make up the signal: the amplitude and the phase of each frequency component. A spectrum analyser shows this view.",
          "The plot of the components against frequency is the <b>spectrum</b> of the signal. A power quality analyser shows the harmonics of a current in this way.",
          "Both views describe the same signal. Filters, modulation, harmonics and bandwidth are easier to study in the frequency domain.",
        ])] },

      { kind: "visual", part: PS, title: "A signal and its spectrum",
        blocks: [
          T("Left: the sum of three sinusoids, 1, 2 and 4\u00a0kHz, in the time domain. Right: the amplitude spectrum, with one line for each sinusoid."),
          W("timeFreq"),
        ] },

      { kind: "visual", part: PS, title: "Harmonics of a rectifier current",
        blocks: [
          T("Left: the current of a six-pulse rectifier on the 50\u00a0Hz mains. Right: its spectrum. The lines at 250, 350, 550 and 650\u00a0Hz are the harmonics 5, 7, 11 and 13."),
          W("rectHarmonics"),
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
          T("Left: $x(t) = 1.5\\cos(2\\pi f t - 60^\\circ)$ with $f = 2$\u00a0kHz. Right: its amplitude spectrum, one line of 1.5 at 2\u00a0kHz, and its phase spectrum, one point at $-60^\\circ$."),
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

      { kind: "visual", part: PS, title: "One-sided spectrum of the example",
        blocks: [
          T("The signal $x(t)$ of the example: lines of 5, 8 and 6 at 0, 30 and 50\u00a0Hz, with the phases 0°, $-150^\\circ$ and $-90^\\circ$."),
          W("lineSpec", { comps: EXS, fmax: 60, two: false, fixed: true }),
        ] },

      { kind: "concept", part: PS, title: "The two-sided line spectrum",
        blocks: [
          T("Euler's formula, $e^{j\\theta} = \\cos\\theta + j\\sin\\theta$, splits each cosine into two phasors that turn in opposite directions:"),
          M("A\\cos(2\\pi f t + \\phi) = \\frac{A}{2}e^{j\\phi}e^{j2\\pi f t} + \\frac{A}{2}e^{-j\\phi}e^{-j2\\pi f t}"),
          L([
            "Each sinusoid gives two lines with the height $A/2$: the phase $\\phi$ at $+f$, and the phase $-\\phi$ at $-f$.",
            "A DC term stays as one line at $f = 0$, with its full value.",
            "The amplitude spectrum is <b>even</b>, symmetric about $f = 0$. The phase spectrum is <b>odd</b>.",
          ]),
        ] },

      { kind: "visual", part: PS, title: "Two half phasors make one cosine",
        blocks: [
          T("Two phasors of the length $A/2$ turn in opposite directions. Their sum stays on the real axis: it is the cosine. The clockwise phasor is the line at $-f$, a part of the model."),
          W("phasor", { ph: 30, mode: "two", fixed: true }),
        ] },

      { kind: "visual", part: PS, title: "Two-sided spectrum of the example",
        blocks: [
          T("The same signal. Each line of the one-sided spectrum splits into two lines of half the height at $\\pm f$. The phase at $-f$ is the negative of the phase at $+f$."),
          W("lineSpec", { comps: EXS, fmax: 60, two: true, fixed: true }),
        ] },

      { kind: "visual", part: PS, title: "One-sided and two-sided spectra together",
        blocks: [
          T("Top: the one-sided amplitude spectrum. Bottom: the two-sided amplitude spectrum of the same signal. The DC line keeps its full value."),
          W("lineSpec", { comps: EXS, fmax: 60, all: true }),
        ] },

      { kind: "concept", part: PS, title: "Choosing a description of a signal",
        blocks: [
          TB(["Description", "Strengths", "Limits", "Used for"], [
            ["Time function $x(t)$", "shows the shape and the timing", "hides the frequencies", "fault records, pulses"],
            ["Phasor $A\\angle\\phi$", "adds sinusoids with complex numbers", "one frequency only", "AC circuits at 50\u00a0Hz"],
            ["One-sided spectrum", "shows each frequency and its size", "hides the timing", "harmonics, filters"],
            ["Two-sided spectrum", "fits the Fourier transform", "lines of half height at $-f$", "Chapters 3 and 4"],
          ], { widths: [270, 310, 250, null], full: true }),
          T("Choose the time function for pulses and transients, phasors for one frequency, and a spectrum when several frequencies are present."),
        ] },

      { kind: "example", part: PS, title: "More examples: line spectra",
        blocks: [EX([
          ["(a)", "$6\\cos(60\\pi t - 20^\\circ)$: $f = 30$\u00a0Hz. One-sided: 6 at 30\u00a0Hz with $-20^\\circ$. Two-sided: 3 at $\\pm30$\u00a0Hz with $\\mp20^\\circ$."],
          ["(b)", "$-6 + 10\\sin(40\\pi t + 120^\\circ)$: a line of 6 at 0\u00a0Hz with $180^\\circ$, and 10 at 20\u00a0Hz with $30^\\circ$, because $\\sin\\theta = \\cos(\\theta - 90^\\circ)$."],
          ["(c)", "An analyser shows 100\u00a0A at 50\u00a0Hz with 0° and 19\u00a0A at 250\u00a0Hz with $180^\\circ$: the current is $i(t) = 100\\cos(2\\pi \\cdot 50t) - 19\\cos(2\\pi \\cdot 250t)$ A."],
        ], { labelw: 60 })] },

      { kind: "practice", part: PS, title: "Practice: one-sided spectrum",
        top: [T("Find the one-sided spectrum of $y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\sin(200\\pi t - 30^\\circ)$.")],
        answer: [EX([
          ["Given", "$y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\sin(200\\pi t - 30^\\circ)$"],
          ["Find", "the frequency, the amplitude and the phase of each line"],
          ["Model", "$f = \\omega/2\\pi$ and $-\\sin\\theta = \\cos(\\theta + 90^\\circ)$"],
          ["Solve", M("y(t) = 3 + 4\\cos(2\\pi \\cdot 40t + 45^\\circ) + 2\\cos(2\\pi \\cdot 100t + 60^\\circ)"),
            TB(["$f$ (Hz)", "0", "40", "100"], [["amplitude $A$", "3", "4", "2"], ["phase $\\phi$", "0°", "45°", "60°"]], { center: [1, 2, 3], widths: [260, 130, 130, 130] })],
          ["Check", "Two-sided: 3 at 0\u00a0Hz, 2 at $\\pm40$\u00a0Hz and 1 at $\\pm100$\u00a0Hz."],
        ])] },

      { kind: "practice", part: PS, title: "Practice: read a spectrum",
        blocks: [
          Q("A power quality analyser shows lines at 50\u00a0Hz, 150\u00a0Hz and 250\u00a0Hz in the current of a load. What do the lines at 150\u00a0Hz and 250\u00a0Hz show?", [
            "the 3rd and the 5th harmonics", "power from two other supplies", "a change of the mains frequency", "random noise",
          ], 0),
          Q("In the two-sided spectrum of $6\\cos(2\\pi \\cdot 100t + 40^\\circ)$, what is the line at $-100$\u00a0Hz?", [
            "3, with the phase $40^\\circ$", "3, with the phase $-40^\\circ$", "6, with the phase $-40^\\circ$", "6, with the phase $40^\\circ$",
          ], 1),
        ] },

      /* ---------------- 4. Energy and power ---------------- */
      { kind: "concept", part: P4, title: "Energy and average power",
        blocks: [
          T("Let $x(t)$ be a voltage across a 1\u00a0Ω resistor. Then $|x(t)|^2$ is the power at the instant $t$, and"),
          M(["E = \\int_{-\\infty}^{\\infty} |x(t)|^2 \\, dt \\quad \\text{(J)}, \\qquad P = \\lim_{T \\to \\infty} \\frac{1}{T}\\int_{-T/2}^{T/2} |x(t)|^2 \\, dt \\quad \\text{(W)}"]),
          L([
            "An <b>energy signal</b> has $0 < E < \\infty$, so its average power is $P = 0$. Example: a single pulse.",
            "A <b>power signal</b> has $0 < P < \\infty$, so its energy is infinite. Example: a sinusoid that lasts for all time.",
            "For a voltage across a resistor $R$, divide by $R$. For the mains this gives the familiar $P = V_{\\mathrm{rms}}^2/R$.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "An energy signal: one pulse",
        blocks: [
          T("Dashed: a pulse of 2\u00a0V for 1\u00a0s. Solid: $|x(t)|^2$. The shaded area in the window of 4\u00a0s is the energy, 4\u00a0J. A wider window adds no energy, so the average power goes to 0."),
          W("energyArea", { start: "pulse", T: 4, fixed: true }),
        ] },

      { kind: "visual", part: P4, title: "A power signal: a sinusoid",
        blocks: [
          T("Dashed: $2\\cos(2\\pi \\cdot 0.5t)$. Solid: $|x(t)|^2$. In the window of 4\u00a0s the energy is 8\u00a0J. A wider window adds energy without limit, but the average power stays $A^2/2 = 2$\u00a0W."),
          W("energyArea", { start: "sin", T: 4, fixed: true }),
        ] },

      { kind: "visual", part: P4, title: "Energy signal and power signal together",
        blocks: [
          T("The same window of 4\u00a0s on both signals. The energy of the pulse is all inside the window. The energy of the sinusoid grows with the window."),
          W("energyArea", { all: true, T: 4 }),
        ] },

      { kind: "concept", part: P4, title: "Power of DC and sinusoids",
        blocks: [
          L([
            "A DC signal $x(t) = A_0$ has the power $P = A_0^2$.",
            "A sinusoid $A\\cos(2\\pi f t + \\phi)$ has the power $P = A^2/2$ for every $f$ and every $\\phi$. Its rms (root mean square) value is $0.707A$, so 325\u00a0V peak is 230\u00a0V rms.",
            "For a sum of DC and sinusoids with different frequencies, the powers add:",
          ]),
          M("P = A_0^2 + \\sum_k \\frac{A_k^2}{2}"),
          N("This rule gives the rms value of a current with harmonics: $I_{\\mathrm{rms}}^2 = I_1^2/2 + I_5^2/2 + \\dots$ Two sinusoids with the same frequency first add as phasors.", "key"),
        ] },

      { kind: "concept", part: P4, title: "Decibels: dB and dBm",
        blocks: [
          L([
            "A power ratio in decibels: $G_{\\mathrm{dB}} = 10\\log_{10}(P_2/P_1)$.",
            "A power in dBm is the power compared with 1\u00a0mW: $P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\,\\mathrm{mW})$.",
            "Gains in dB add. An amplifier of 20\u00a0dB followed by a cable loss of 6\u00a0dB gives a total gain of 14\u00a0dB.",
          ]),
          TB(["Ratio or power", "2", "10", "100", "0.5", "1\u00a0mW", "1\u00a0W"],
            [["In dB or dBm", "3\u00a0dB", "10\u00a0dB", "20\u00a0dB", "\u22123 dB", "0\u00a0dBm", "30\u00a0dBm"]],
            { center: [1, 2, 3, 4, 5, 6], full: true, widths: [250, null, null, null, null, null, null] }),
        ] },

      { kind: "example", part: P4, title: "Example: power of a sum of sinusoids",
        top: [T("Find the average power of $x(t) = 2 + 6\\cos(2\\pi \\cdot 50t) + 4\\sin(2\\pi \\cdot 120t)$ V in watts and in dBm.")],
        blocks: [EX([
          ["Given", "DC $A_0 = 2$\u00a0V; sinusoids $A_1 = 6$\u00a0V at 50\u00a0Hz and $A_2 = 4$\u00a0V at 120\u00a0Hz"],
          ["Find", "the average power $P$ in W and in dBm"],
          ["Model", "The frequencies are different, so the powers add: $P = A_0^2 + A_1^2/2 + A_2^2/2$."],
          ["Solve", M(["P = 2^2 + \\frac{6^2}{2} + \\frac{4^2}{2} = 4 + 18 + 8 = 30\\W", "P_{\\mathrm{dBm}} = 10\\log_{10}\\frac{30}{10^{-3}} = 44.8\\dBm"])],
          ["Check", "A sine and a cosine have the same power $A^2/2$. The answer is 30\u00a0W, which is 44.8\u00a0dBm."],
        ])] },

      { kind: "example", part: P4, title: "More examples: energy and power",
        blocks: [EX([
          ["(a)", "$x(t) = \\cos(2\\pi f_c t)$ V: $P = 1^2/2 = 0.5$\u00a0W. It lasts for all time, so its energy is infinite."],
          ["(b)", "A pulse of 4\u00a0V for 10\u00a0ms: $E = 4^2 \\times 0.01 = 0.16$\u00a0J. The pulse $5e^{-100t}$ V for $t \\ge 0$: $E = 25/200 = 0.125$\u00a0J, since the area under $Ke^{-at}$ is $K/a$."],
          ["(c)", "A current has 10\u00a0A peak at 50\u00a0Hz and $I_{\\mathrm{rms}} = 7.21$\u00a0A. Its 5th harmonic: $I_5^2/2 = 7.21^2 - 10^2/2 = 1.98$, so $I_5 = 1.99$\u00a0A, about 2\u00a0A peak."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P4, title: "Practice: power in watts and dBm",
        top: [T("Find the average power of $x(t) = 10\\cos(2\\pi \\cdot 1000t + 30^\\circ) + 5\\cos(2\\pi \\cdot 3000t)$ V in W and in dBm.")],
        answer: [EX([
          ["Given", "$A_1 = 10$\u00a0V at 1\u00a0kHz, $A_2 = 5$\u00a0V at 3\u00a0kHz; no DC term"],
          ["Find", "the average power $P$ in W and in dBm"],
          ["Model", "Different frequencies, so $P = A_1^2/2 + A_2^2/2$; then $P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\,\\mathrm{mW})$"],
          ["Solve", "$P = 10^2/2 + 5^2/2 = 50 + 12.5 = 62.5$\u00a0W, and $10\\log_{10}(62.5/10^{-3}) = 48.0$\u00a0dBm"],
          ["Check", "The phase $30^\\circ$ does not change the power. 62.5\u00a0W is 48.0\u00a0dBm."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: energy signal or power signal?",
        blocks: [
          Q("Which signal is an energy signal?", [
            "the 50\u00a0Hz mains voltage", "one lightning surge on a line", "the DC voltage of a battery bank", "the carrier of an FM station",
          ], 1),
          Q("Which statement is NOT true for $x(t) = 3\\cos(2\\pi \\cdot 50t)$ V across 1\u00a0Ω?", [
            "its average power is 4.5\u00a0W", "its rms value is 2.12\u00a0V", "its energy is 4.5\u00a0J", "it is a power signal",
          ], 2),
        ] },

      /* ---------------- 5. Special signals ---------------- */
      { kind: "concept", part: P5, title: "The unit step and the rectangular pulse",
        cols: [
          [T("<b>Unit step</b>: $u(t) = 1$ for $t \\ge 0$, and $u(t) = 0$ for $t < 0$. It models a switch that closes at $t = 0$."),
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
            "$K\\delta(t - t_0)$ is an impulse with the area $K$ at $t = t_0$. A plot shows it as an arrow, with the area next to it.",
            "A product with an impulse keeps one value: $x(t)\\,\\delta(t - t_0) = x(t_0)\\,\\delta(t - t_0)$. Chapter 6 uses this for sampling.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "A narrow pulse becomes an impulse",
        blocks: [
          T("Three pulses at $t_0 = 1.5$\u00a0s, each with the area 1. As the width goes to 0, the height grows without limit and the pulse becomes the impulse $\\delta(t - t_0)$."),
          W("deltaLimit"),
        ] },

      { kind: "example", part: P5, title: "Example: a pulse made of two steps",
        top: [T("A switch connects 10\u00a0V to a circuit at $t = 1$\u00a0s and disconnects it at $t = 3$\u00a0s. Write the voltage with unit steps.")],
        blocks: [EX([
          ["Given", "10\u00a0V from $t = 1$\u00a0s to $t = 3$\u00a0s, and 0 at all other times"],
          ["Find", "$x(t)$ as a sum of unit steps"],
          ["Model", "$Ku(t - t_1)$ switches $K$ on at $t_1$; $-Ku(t - t_2)$ switches it off at $t_2$."],
          ["Solve", "$x(t) = 10u(t - 1) - 10u(t - 3)$ V, which is also $10\\rect((t - 2)/2)$ V."],
          ["Check", "At $t = 2$\u00a0s: $10 \\times 1 - 10 \\times 0 = 10$\u00a0V. At $t = 4$\u00a0s: $10 - 10 = 0$. The pulse is 2\u00a0s wide, centred at $t = 2$\u00a0s."],
        ])] },

      { kind: "example", part: P5, title: "More examples: steps, pulses and impulses",
        blocks: [EX([
          ["(a)", "A staircase: 1\u00a0V from 0 to 1\u00a0s, then 2\u00a0V from 1\u00a0s to 2\u00a0s, then 0. $x(t) = u(t) + u(t - 1) - 2u(t - 2)$."],
          ["(b)", "$\\rect(t/4)$ is 1 from $t = -2$ to 2: $\\rect(t/4) = u(t + 2) - u(t - 2)$."],
          ["(c)", "A surge with the area 3\u00a0V·s at $t = 2$\u00a0s, much shorter than the response of the circuit, is modelled as $3\\delta(t - 2)$."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P5, title: "Practice: write a pulse with steps",
        top: [T("A 24\u00a0V supply is switched on at $t = 2$\u00a0ms and off at $t = 7$\u00a0ms. Write $x(t)$ with unit steps, and give the width and the centre of the pulse.")],
        answer: [EX([
          ["Given", "24\u00a0V from 2\u00a0ms to 7\u00a0ms, with $t$ in ms"],
          ["Find", "$x(t)$, the width and the centre of the pulse"],
          ["Model", "on: $+Ku(t - t_1)$; off: $-Ku(t - t_2)$; the width is $t_2 - t_1$ and the centre is $(t_1 + t_2)/2$"],
          ["Solve", "$x(t) = 24u(t - 2) - 24u(t - 7)$; width $7 - 2 = 5$\u00a0ms; centre $(2 + 7)/2 = 4.5$\u00a0ms"],
          ["Check", "This is $24\\rect((t - 4.5)/5)$. At $t = 4.5$\u00a0ms: $24 - 0 = 24$\u00a0V."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: choose a signal model",
        blocks: [
          Q("A switch connects a 12\u00a0V battery to an RC circuit at $t = 0$ and stays closed. Which signal is the input?", [
            "$12\\delta(t)$", "$12u(t)$", "$12\\rect(t)$", "$12\\cos(2\\pi t)$",
          ], 1),
          Q("A surge lasts 1\u00a0μs. The circuit that it reaches responds in about 1\u00a0ms. Which model of the surge is good enough?", [
            "a unit step", "an impulse with the area of the surge", "a sinusoid", "a DC voltage",
          ], 1),
        ] },

      /* ---------------- 6. Systems ---------------- */
      { kind: "concept", part: P6, title: "Systems",
        blocks: [
          T("A <b>system</b> changes an input signal $x(t)$ into an output signal $y(t)$. We write $x(t) \\to y(t)$."),
          W("sysBlock"),
          L([
            "An amplifier: $y(t) = Kx(t)$.",
            "A cable or a radio path: $y(t) = a\\,x(t - t_d)$, with the gain $a$ and the delay $t_d$.",
            "A transformer, a CT (current transformer), a filter, a modulator and a receiver are also systems.",
          ]),
        ] },

      { kind: "concept", part: P6, title: "Linear and time-invariant systems",
        blocks: [L([
          "<b>Linear</b>: the system obeys superposition. If $x_1 \\to y_1$ and $x_2 \\to y_2$, then $a_1x_1 + a_2x_2 \\to a_1y_1 + a_2y_2$ for all constants $a_1$ and $a_2$.",
          "<b>Time-invariant</b>: a delayed input gives the same output, delayed by the same time. If $x(t) \\to y(t)$, then $x(t - t_0) \\to y(t - t_0)$.",
          "A system with both properties is an <b>LTI</b> (linear time-invariant) <b>system</b>. Amplifiers, filters, cables and radio paths are LTI systems to a good approximation.",
          "A transformer with a saturated core is not linear: a sinusoidal input gives a distorted output with harmonics. A modulator, $y(t) = x(t)\\cos(2\\pi f_c t)$, is linear but not time-invariant.",
        ])] },

      { kind: "example", part: P6, title: "Example: is the system linear?",
        top: [T("A sensor gives the output $y(t) = 3x(t) + 2$. Is it linear? Is it time-invariant?")],
        blocks: [EX([
          ["Given", "$y(t) = 3x(t) + 2$"],
          ["Find", "whether superposition and time invariance hold"],
          ["Model", "Linear: the input $x_1 + x_2$ must give $y_1 + y_2$. Time-invariant: the input $x(t - t_0)$ must give $y(t - t_0)$."],
          ["Solve", "$x_1 + x_2$ gives $3x_1 + 3x_2 + 2$, but $y_1 + y_2 = 3x_1 + 3x_2 + 4$: not linear. $x(t - t_0)$ gives $3x(t - t_0) + 2 = y(t - t_0)$: time-invariant."],
          ["Check", "The offset 2 breaks superposition: a zero input gives 2, and a linear system always gives 0 for a zero input."],
        ])] },

      { kind: "example", part: P6, title: "More examples: linear and time-invariant",
        blocks: [EX([
          ["(a)", "$y(t) = x(t - 2)$: a sum in gives the sum out, and a delay in gives the same delay out. It is LTI."],
          ["(b)", "$y(t) = t\\,x(t)$: linear, but $x(t - t_0)$ gives $t\\,x(t - t_0)$, not $y(t - t_0) = (t - t_0)\\,x(t - t_0)$: not time-invariant."],
          ["(c)", "$y(t) = x^2(t)$: $\\cos^2(\\omega t) = 0.5 + 0.5\\cos(2\\omega t)$, so a sinusoid gives DC and a 2nd harmonic. It is not linear."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P6, title: "Practice: linear and time-invariant?",
        blocks: [
          Q("Which system is linear and time-invariant (LTI)?", [
            "$y(t) = x^2(t)$", "$y(t) = 2x(t - 1)$", "$y(t) = t\\,x(t)$", "$y(t) = x(t) + 1$",
          ], 1),
          Q("A CT (current transformer) saturates during a large fault current. How does it behave while it is saturated?", [
            "linear: a scaled copy of the input", "not linear: it creates harmonics", "a pure delay of the input", "it becomes a band-pass filter",
          ], 1),
        ] },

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

      { kind: "visual", part: P6, title: "Convolution of two equal pulses",
        blocks: [
          T("Top: $x(\\tau)$ and the flipped, shifted pulse $h(t - \\tau)$ (dashed) at three times. The shaded overlap is $y(t)$. Bottom: $y(t)$, a triangle twice as wide as each pulse."),
          W("convRect"),
        ] },

      { kind: "visual", part: P6, title: "Step response of an RC circuit",
        blocks: [
          T("Top: the step $x(\\tau)$ and the flipped $h(t - \\tau)$, with $h(t) = 2e^{-2t}u(t)$ for $RC = 0.5$\u00a0s. Bottom: $y(t) = 1 - e^{-2t}$, the charging curve of the capacitor."),
          W("conv", { start: "step", t: 1, fixed: true }),
        ] },

      { kind: "example", part: P6, title: "Example: convolution of two pulses",
        top: [T("A pulse $x(t)$ of the height 2 and the width 1\u00a0s enters a system whose impulse response $h(t)$ is a pulse of the height 3 and the width 1\u00a0s. Find the shape, the width and the peak of $y(t)$.")],
        blocks: [EX([
          ["Given", "$x$: height $A = 2$, width $T = 1$\u00a0s; $h$: height $B = 3$, width $T = 1$\u00a0s; both start at $t = 0$"],
          ["Find", "the shape, the width and the peak of $y = x * h$"],
          ["Model", "$y(t)$ is the area of the overlap of $x(\\tau)$ and $h(t - \\tau)$. The overlap grows, is complete at $t = T$, then shrinks."],
          ["Solve", "$y(t)$ is a triangle from 0 to $2T = 2$\u00a0s. Its peak at $t = T = 1$\u00a0s is $A \\times B \\times T = 2 \\times 3 \\times 1 = 6$."],
          ["Check", "The width of $y$ is the sum of the two widths. The area of $y$, $6 \\times 2/2 = 6$, is the product of the two areas, $2 \\times 3$."],
        ])] },

      { kind: "example", part: P6, title: "More examples: convolution",
        blocks: [EX([
          ["(a)", "Two equal pulses of the height 1 and the width 1\u00a0s: a triangle from 0 to 2\u00a0s, with the peak 1 at $t = 1$\u00a0s."],
          ["(b)", "Pulses of the widths 1\u00a0s and 2\u00a0s, height 1: a trapezoid from 0 to 3\u00a0s, flat at 1 from $t = 1$\u00a0s to 2\u00a0s."],
          ["(c)", "$x(t) * \\delta(t - 2) = x(t - 2)$: a system with $h(t) = \\delta(t - 2)$ only delays the signal by 2\u00a0s."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P6, title: "Practice: convolution of two pulses",
        top: [T("A pulse of the height 4 and the width 2\u00a0s is convolved with a pulse of the height 0.5 and the width 2\u00a0s. Find the shape, the width and the peak of the result.")],
        answer: [EX([
          ["Given", "$A = 4$, $B = 0.5$, both widths $T = 2$\u00a0s"],
          ["Find", "the shape, the width and the peak of the result"],
          ["Model", "Equal widths give a triangle of the width $2T$, with the peak $ABT$ at $t = T$."],
          ["Solve", "width $2 \\times 2 = 4$\u00a0s; peak $4 \\times 0.5 \\times 2 = 4$ at $t = 2$\u00a0s"],
          ["Check", "The area $4 \\times 4/2 = 8$ is the product of the areas, $(4 \\times 2) \\times (0.5 \\times 2) = 8$."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: the shape after convolution",
        blocks: [
          Q("Two rectangular pulses with the same height and the same width are convolved. What is the shape of the result?", [
            "a rectangle of the same width", "a triangle twice as wide", "a rectangle twice as wide", "a trapezoid",
          ], 1),
          Q("A pulse 1\u00a0ms wide and a pulse 3\u00a0ms wide are convolved. What is the result?", [
            "a triangle 4\u00a0ms wide", "a trapezoid 4\u00a0ms wide", "a rectangle 3\u00a0ms wide", "a triangle 2\u00a0ms wide",
          ], 1),
        ] },

      { kind: "concept", part: P6, title: "Convolution of samples",
        blocks: [
          T("A digital filter works on samples. Its impulse response $h[n]$ is its output for one sample of 1 at $n = 0$. The output is the convolution sum:"),
          M("y[n] = \\sum_k h[k]\\,x[n - k] = h[0]\\,x[n] + h[1]\\,x[n - 1] + h[2]\\,x[n - 2] + \\dots"),
          L([
            "Each term is a copy of the input, delayed by $k$ samples and multiplied by $h[k]$.",
            "Two filters in cascade have the impulse response $h = h_1 * h_2$.",
            "Digital relays and meters use such filters, for example to remove noise or to keep only the 50\u00a0Hz part.",
          ]),
        ] },

      { kind: "visual", part: P6, title: "A tapped delay line",
        blocks: [
          T("Each block D delays the samples by one step. The three taps are added, so $y[k] = x[k] + x[k - 1] + x[k - 2]$, and the impulse response is 1, 1, 1."),
          W("tapLine"),
        ] },

      { kind: "example", part: P6, title: "Example: convolution of samples",
        top: [T("A filter has the impulse response $h[0] = 1$, $h[1] = 0$, $h[2] = -1$. The input samples from $n = 0$ are 1, 0, 1, 1. Find the output samples.")],
        blocks: [EX([
          ["Given", "$h$: 1, 0, $-1$; $x$: 1, 0, 1, 1 for $n = 0$ to 3"],
          ["Find", "$y[n]$ for $n = 0$ to 5"],
          ["Model", "$y[n] = h[0]x[n] + h[1]x[n - 1] + h[2]x[n - 2] = x[n] - x[n - 2]$"],
          ["Solve", "$y[0] = 1$, $y[1] = 0$, $y[2] = 1 - 1 = 0$, $y[3] = 1 - 0 = 1$, $y[4] = 0 - 1 = -1$, $y[5] = 0 - 1 = -1$"],
          ["Check", "The output has $4 + 3 - 1 = 6$ samples. The sum of $y$, 0, equals the sum of $h$, 0, times the sum of $x$, 3."],
        ])] },

      { kind: "visual", part: P6, title: "The samples of the example",
        blocks: [
          T("Top: the input $x[n]$. Middle: the impulse response $h[n]$. Bottom: the output $y[n] = x[n] - x[n - 2]$."),
          W("convDiscrete", { x: [1, 0, 1, 1], h: [1, 0, -1] }),
        ] },

      { kind: "example", part: P6, title: "More examples: convolution of samples",
        blocks: [EX([
          ["(a)", "The tapped delay line, $h$: 1, 1, 1, with the input 1, 2, 3: $y$ = 1, $1 + 2 = 3$, $1 + 2 + 3 = 6$, $2 + 3 = 5$, 3."],
          ["(b)", "A cascade of $h_1$: 1, $-1$ and $h_2$: 1, 1 has $h = h_1 * h_2$: 1, $1 - 1 = 0$, $-1$, the filter of the example."],
          ["(c)", "1, 1, 1 convolved with 1, 1, 1 gives 1, 2, 3, 2, 1: a triangle, as for two equal pulses."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P6, title: "Practice: convolution of samples",
        top: [T("A filter has $h[0] = 1$ and $h[1] = 2$. The input samples from $n = 0$ are 2, 0, $-1$, 1. Find the output samples.")],
        answer: [EX([
          ["Given", "$h$: 1, 2; $x$: 2, 0, $-1$, 1"],
          ["Find", "$y[n]$ for $n = 0$ to 4"],
          ["Model", "$y[n] = x[n] + 2x[n - 1]$"],
          ["Solve", "$y$ = 2, $0 + 4 = 4$, $-1 + 0 = -1$, $1 - 2 = -1$, $0 + 2 = 2$"],
          ["Check", "The sum of $y$, 6, equals the sum of $h$, 3, times the sum of $x$, 2."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: read a filter diagram",
        blocks: [
          Q("A filter adds the input and the input delayed by two samples, and subtracts the input delayed by one sample. What is its impulse response?", [
            "1, $-1$, 1", "1, 1, 1", "1, 0, $-1$", "$-1$, 1, $-1$",
          ], 0),
          Q("Two filters, each with the impulse response 1, 1, are in cascade. What is the impulse response of the pair?", [
            "1, 2, 1", "2, 2", "1, 1, 1, 1", "1, 0, 1",
          ], 0),
        ] },

      { kind: "concept", part: P6, title: "Choosing a test signal",
        blocks: [
          TB(["Test signal", "Shows", "Limits", "Used in"], [
            ["Step $u(t)$", "rise time and overshoot after a switch-on", "weak at high frequencies", "voltage dividers and control loops"],
            ["Impulse", "the impulse response", "never ideal in practice", "impulse tests of transformers"],
            ["Sinusoid", "gain and phase at one frequency", "a sweep needs many tests", "filters and amplifiers"],
          ], { widths: [180, 360, 270, null], full: true }),
          T("Choose a step to test a switch-on, an impulse to test short surges such as lightning, and sinusoids to measure the response at each frequency."),
        ] },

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

      { kind: "visual", part: P6, title: "Two paths in phase: constructive",
        blocks: [
          T("Path 1 has the gain 0.6 and path 2 the gain 0.4. The path difference is one wavelength, so the two copies arrive in phase and the sum is $0.6 + 0.4 = 1$."),
          W("multipath", { dd: 1, fixed: true }),
        ] },

      { kind: "visual", part: P6, title: "Two paths in opposite phase: destructive",
        blocks: [
          T("The path difference is half a wavelength, so the two copies arrive in opposite phase. The sum is only $0.6 - 0.4 = 0.2$."),
          W("multipath", { dd: 0.5, fixed: true }),
        ] },

      { kind: "visual", part: P6, title: "Three path differences together",
        blocks: [
          T("Dashed: the copies of path 1 and path 2. Solid: their sum. A quarter wavelength gives a phase difference of $90^\\circ$ and a sum between the two extremes."),
          W("multipath", { all: true }),
        ] },

      { kind: "example", part: P6, title: "Example: a two-path sound channel",
        top: [T("A 170\u00a0Hz tone reaches a microphone along a direct path of 34\u00a0m, with the gain 0.6, and along a path reflected from a wall, 35\u00a0m long, with the gain 0.4. Sound travels at 340 m/s.")],
        blocks: [EX([
          ["Given", "$f = 170\\Hz$, $v = 340$ m/s; $d_1 = 34$\u00a0m, $a_1 = 0.6$; $d_2 = 35$\u00a0m, $a_2 = 0.4$"],
          ["Find", "whether the interference is constructive or destructive, and the received amplitude"],
          ["Model", "$\\lambda = v/f$; compare the path difference $\\Delta d$ with $\\lambda$."],
          ["Solve", "$\\lambda = 340/170 = 2$\u00a0m; $\\Delta d = 35 - 34 = 1$\u00a0m, so $\\Delta d/\\lambda = 0.5$."],
          ["Check", "Half a wavelength: the copies arrive in opposite phase. The interference is destructive, and the amplitude is $0.6 - 0.4 = 0.2$."],
        ])] },

      { kind: "example", part: P6, title: "More examples: two paths",
        blocks: [EX([
          ["(a)", "Sound at 340\u00a0Hz: $\\lambda = 340/340 = 1$\u00a0m. A path difference of 2\u00a0m is two wavelengths: constructive, $0.6 + 0.4 = 1$."],
          ["(b)", "The same tone with $\\Delta d = 0.25$\u00a0m, a quarter wavelength: $0.6\\angle 0^\\circ + 0.4\\angle{-}90^\\circ = 0.72\\angle{-}33.7^\\circ$."],
          ["(c)", "A mobile phone at 900\u00a0MHz: $\\lambda = 3\\times10^{8}/9\\times10^{8} = 0.33$\u00a0m. The smallest path difference for a destructive sum is $\\lambda/2 = 17$\u00a0cm."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P6, title: "Practice: a two-path sound channel",
        top: [T("A 680\u00a0Hz tone reaches a listener along two paths: $a_1 = 1$ with $d_1 = 20$\u00a0m, and $a_2 = 0.5$ with $d_2 = 20.25$\u00a0m. Sound travels at 340 m/s. Find the received amplitude.")],
        answer: [EX([
          ["Given", "$f = 680\\Hz$, $v = 340$ m/s; $a_1 = 1$, $d_1 = 20$\u00a0m; $a_2 = 0.5$, $d_2 = 20.25$\u00a0m"],
          ["Find", "the type of interference and the received amplitude"],
          ["Model", "$\\lambda = v/f$; compare $\\Delta d$ with $\\lambda$."],
          ["Solve", "$\\lambda = 340/680 = 0.5$\u00a0m; $\\Delta d = 0.25$\u00a0m, so $\\Delta d/\\lambda = 0.5$: opposite phase."],
          ["Check", "Destructive interference: the amplitude is $1 - 0.5 = 0.5$, half of the direct path alone."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: a reflected FM signal",
        blocks: [
          Q("A car receives a 100\u00a0MHz FM signal directly and from a building. The reflected path is 4.5\u00a0m longer. Ignore the phase change at the reflection. What does the radio receive?", [
            "a small sum: 4.5\u00a0m is 1.5 wavelengths", "a large sum: 4.5\u00a0m is 1.5 wavelengths", "a large sum: 4.5\u00a0m is 15 wavelengths", "no change: the paths cannot interfere",
          ], 0),
          Q("Which change of the path difference makes this sum large?", [
            "1.5\u00a0m longer or shorter", "3\u00a0m longer", "6\u00a0m longer", "only more power",
          ], 0),
        ] },

      /* ---------------- 7. Frequency response ---------------- */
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
              "At $f = f_c$: $|H| = 0.707$, which is $-3\\dB$, and $\\theta = -45^\\circ$. $f_c$ is the <b>3\u00a0dB cutoff frequency</b>.",
              "Above $f_c$ the gain falls by about 20\u00a0dB for each decade of frequency.",
            ])],
          [W("rcCircuit")],
        ], colw: [3, 2] },

      { kind: "visual", part: P7, title: "RC low-pass filter: a low frequency",
        blocks: [
          T("Top: the amplitude response $|H(f)|$; the dot marks $f = 0.1f_c$. Bottom: the input (dashed) and the output (solid). The output is almost equal to the input."),
          W("rcFilter", { r: 0.1, fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "RC low-pass filter: the cutoff frequency",
        blocks: [
          T("At $f = f_c$ the output is 0.707 of the input, which is $-3$\u00a0dB, and it lags the input by $45^\\circ$."),
          W("rcFilter", { r: 1, fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "RC low-pass filter: a high frequency",
        blocks: [
          T("At $f = 10f_c$ the output is only about 0.1 of the input, which is $-20$\u00a0dB, and it lags by almost $90^\\circ$. The filter stops this frequency."),
          W("rcFilter", { r: 10, fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "RC low-pass filter at three frequencies",
        blocks: [
          T("Top: the three frequencies on the amplitude response. Bottom: the input (dashed) and the output (solid) at each frequency."),
          W("rcFilter", { all: true }),
        ] },

      { kind: "example", part: P7, title: "Example: a sinusoid through an RC filter",
        top: [T("A low-pass filter has $R = 1$\u00a0kΩ and $C = 0.1\\,\\mu$F. The input is $x(t) = 2\\cos(2\\pi \\cdot 1000t)$ V. Find the output.")],
        blocks: [EX([
          ["Given", "$R = 1000$\u00a0Ω, $C = 0.1\\times10^{-6}$ F, $A = 2$\u00a0V, $f = 1000\\Hz$"],
          ["Find", "the output $y(t)$"],
          ["Model", "$f_c = 1/(2\\pi RC)$ and $y(t) = A|H(f)|\\cos(2\\pi f t + \\theta(f))$"],
          ["Solve", M(["f_c = \\frac{1}{2\\pi \\times 1000 \\times 0.1\\times10^{-6}} = 1592\\Hz, \\qquad \\frac{f}{f_c} = 0.628", "|H| = \\frac{1}{\\sqrt{1 + 0.628^2}} = 0.847, \\qquad \\theta = -\\tan^{-1}(0.628) = -32.1^\\circ", "y(t) = 2 \\times 0.847\\cos(2\\pi \\cdot 1000t - 32.1^\\circ) = 1.69\\cos(2\\pi \\cdot 1000t - 32.1^\\circ) \\ \\text{V}"])],
          ["Check", "$f < f_c$, so the gain is close to 1 and the phase lag is less than $45^\\circ$."],
        ])] },

      { kind: "example", part: P7, title: "More examples: RC low-pass filter",
        blocks: [EX([
          ["(a)", "$R = 10$\u00a0kΩ and $C = 4.7$\u00a0nF: $f_c = 1/(2\\pi \\times 10^{4} \\times 4.7\\times10^{-9}) = 3.39$\u00a0kHz."],
          ["(b)", "For $f_c = 50$\u00a0Hz with $C = 1\\,\\mu$F: $R = 1/(2\\pi \\times 50 \\times 10^{-6}) = 3.18$\u00a0kΩ."],
          ["(c)", "The 5th harmonic, 250\u00a0Hz, through a filter with $f_c = 50$\u00a0Hz: $|H|^2 = 1/(1 + 5^2)$, so $|H| = 0.196$, which is $-14.1$\u00a0dB."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P7, title: "Practice: a filter in front of a relay",
        top: [T("A digital relay samples a voltage. An RC low-pass filter with $R = 10$\u00a0kΩ and $f_c = 1$\u00a0kHz sits in front of its ADC (analog-to-digital converter). Find $C$, and the gain in dB at 2.5\u00a0kHz.")],
        answer: [EX([
          ["Given", "$f_c = 1$\u00a0kHz, $R = 10$\u00a0kΩ, $f = 2.5$\u00a0kHz"],
          ["Find", "the capacitance $C$, and $|H|$ in dB at 2.5\u00a0kHz"],
          ["Model", "$C = 1/(2\\pi R f_c)$ and $|H|^2 = 1/(1 + (f/f_c)^2)$"],
          ["Solve", "$C = 1/(2\\pi \\times 10^{4} \\times 10^{3}) = 15.9$\u00a0nF. $f/f_c = 2.5$, $|H|^2 = 1/7.25 = 0.138$, $|H| = 0.371$, which is $-8.6$\u00a0dB."],
          ["Check", "A standard 15\u00a0nF capacitor gives $f_c = 1.06$\u00a0kHz. One RC stage still passes 37 % of the amplitude at 2.5\u00a0kHz."],
        ])] },

      { kind: "practice", part: P7, title: "Practice: a harmonic through a filter",
        blocks: [
          Q("A 50\u00a0Hz voltage has a 5th harmonic of 5 % of the fundamental. It passes an RC low-pass filter with $f_c = 50$\u00a0Hz. How large is the 5th harmonic at the output, compared with the output fundamental?", [
            "1.39 %", "5 %", "0.98 %", "25 %",
          ], 0),
          Q("What does the same filter do to the 50\u00a0Hz fundamental?", [
            "the gain is 0.707 and the lag is $45^\\circ$", "it passes unchanged", "it is stopped", "it is delayed by 45\u00a0ms",
          ], 0),
        ] },

      { kind: "concept", part: P7, title: "Ideal filters",
        blocks: [
          TB(["Filter", "Passes", "Stops"], [
            ["LPF (low-pass filter)", "$f < f_c$", "$f > f_c$"],
            ["HPF (high-pass filter)", "$f > f_c$", "$f < f_c$"],
            ["BPF (band-pass filter)", "$f_1 < f < f_2$", "the rest"],
            ["BSF (band-stop filter)", "the rest", "$f_1 < f < f_2$"],
          ], { widths: [400, 300, null], full: true }),
          L([
            "The <b>passband</b> is the range of frequencies that pass. An ideal filter has the gain 1 in the passband and 0 in the <b>stopband</b>.",
            "The bandwidth of a band-pass filter is $B = f_2 - f_1$.",
          ]),
        ] },

      { kind: "visual", part: P7, title: "A low-pass filter on three tones",
        blocks: [
          T("The input has tones at 1, 3 and 5\u00a0kHz. Top: the tones and the filter (dashed). Bottom: the input (dashed) and the output (solid). The LPF with $f_c = 2$\u00a0kHz passes only 1\u00a0kHz."),
          W("filter3", { start: "lpf", fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "A high-pass filter on three tones",
        blocks: [
          T("The HPF with $f_c = 4$\u00a0kHz passes only the 5\u00a0kHz tone, the fastest of the three."),
          W("filter3", { start: "hpf", fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "A band-pass filter on three tones",
        blocks: [
          T("The BPF from 2\u00a0kHz to 4\u00a0kHz passes only the 3\u00a0kHz tone, as a receiver selects one channel."),
          W("filter3", { start: "bpf", fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "A band-stop filter on three tones",
        blocks: [
          T("The BSF from 2\u00a0kHz to 4\u00a0kHz stops only the 3\u00a0kHz tone, as a tuned filter removes one harmonic."),
          W("filter3", { start: "bsf", fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "Four filters on the same three tones",
        blocks: [
          T("Each row: the tones and the filter (left), and the input (dashed) and the output (solid) (right)."),
          W("filter3", { all: true }),
        ] },

      { kind: "concept", part: P7, title: "Choosing a filter",
        blocks: [
          TB(["Filter", "Choose it when", "Power systems", "Communication"], [
            ["LPF", "the wanted signal is below the unwanted ones", "before the ADC of a relay or a meter", "removes noise above the message band"],
            ["HPF", "the wanted signal is above the unwanted ones", "removes the DC offset of a fault current", "removes DC and mains hum"],
            ["BPF", "one band must be selected", "selects the channel of a power line carrier", "selects one radio channel"],
            ["BSF", "one band must be removed", "a tuned filter removes the 5th harmonic", "removes one interfering tone"],
          ], { widths: [120, 360, 340, null], full: true }),
          T("A real filter has a gradual edge. An RC filter falls by only 20\u00a0dB for each decade, so a sharp edge needs a filter with more parts."),
        ] },

      { kind: "example", part: P7, title: "Example: choose a filter for a relay",
        top: [T("A relay must measure the 50\u00a0Hz current. The current also contains the 5th harmonic, 250\u00a0Hz, and noise above 2\u00a0kHz. Choose the filter and its cutoff frequency.")],
        blocks: [EX([
          ["Given", "wanted: 50\u00a0Hz; unwanted: 250\u00a0Hz and noise above 2\u00a0kHz"],
          ["Find", "the type of filter and its cutoff frequency"],
          ["Model", "All unwanted parts lie above the wanted one, so a low-pass filter fits, with $f_c$ between 50\u00a0Hz and 250\u00a0Hz."],
          ["Solve", "An LPF with $f_c$ about 100\u00a0Hz passes 50\u00a0Hz and stops 250\u00a0Hz and the noise."],
          ["Check", "The edge must be steep: one RC stage with $f_c = 100$\u00a0Hz still passes 37 % of the 250\u00a0Hz amplitude."],
        ])] },

      { kind: "example", part: P7, title: "More examples: choosing a filter",
        blocks: [EX([
          ["(a)", "A power line carrier channel uses 98\u00a0kHz to 102\u00a0kHz: a BPF from 98\u00a0kHz to 102\u00a0kHz, with the bandwidth $B = 102 - 98 = 4$\u00a0kHz."],
          ["(b)", "Remove the 3rd harmonic, 150\u00a0Hz, but keep 50\u00a0Hz and 250\u00a0Hz: a BSF around 150\u00a0Hz, because wanted parts lie on both sides."],
          ["(c)", "Remove a decaying DC offset but keep 50\u00a0Hz: an HPF with $f_c$ well below 50\u00a0Hz, for example 10\u00a0Hz."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P7, title: "Practice: choose a filter",
        blocks: [
          Q("A current contains 50\u00a0Hz and its 5th harmonic at 250\u00a0Hz. A relay must measure only the 50\u00a0Hz part. Which filter suits it?", [
            "an LPF with $f_c = 150$\u00a0Hz", "an HPF with $f_c = 100$\u00a0Hz", "a BSF that stops 50\u00a0Hz", "no filter is needed",
          ], 0),
          Q("A power line carrier receiver must take a 100\u00a0kHz signal from a line that also carries 50\u00a0Hz and its harmonics. Which filter suits it?", [
            "an LPF with $f_c = 1$\u00a0kHz", "a BPF around 100\u00a0kHz", "a BSF around 100\u00a0kHz", "an HPF with $f_c = 10$\u00a0Hz",
          ], 1),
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

      { kind: "visual", part: P7, title: "A distortionless channel",
        blocks: [
          T("Dashed: the input, a sum of the harmonics 1, 3 and 5. Solid: the output with the gain 0.8 and the delay $0.1T$ for every harmonic. The shape is kept."),
          W("distort", { start: "none", fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "Amplitude distortion",
        blocks: [
          T("The gains are 1, 0.45 and 0.2 for the harmonics 1, 3 and 5. The higher harmonics become smaller, so the edges become slow."),
          W("distort", { start: "amp", fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "Phase distortion",
        blocks: [
          T("The gain is 1 for every harmonic, but each harmonic is shifted by $-90^\\circ$. The delays of the harmonics are not equal, so the shape changes."),
          W("distort", { start: "phase", fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "Three channels on the same signal",
        blocks: [
          T("Dashed: the input. Solid: the output. Only the distortionless channel keeps the shape."),
          W("distort", { all: true }),
        ] },

      { kind: "example", part: P7, title: "Example: a gain and a delay",
        top: [T("A cable has the gain 0.5 and the delay 2\u00a0ms at every frequency. The input is $x(t) = \\cos(2\\pi \\cdot 100t) + \\cos(2\\pi \\cdot 300t)$. Find the output, and decide whether it is distorted.")],
        blocks: [EX([
          ["Given", "$K = 0.5$, $t_d = 2$\u00a0ms; tones at 100\u00a0Hz and 300\u00a0Hz"],
          ["Find", "$y(t)$, and whether its shape is kept"],
          ["Model", "Each tone gets the gain $K$ and the phase $-360^\\circ f t_d$."],
          ["Solve", "100\u00a0Hz: $-360^\\circ \\times 100 \\times 0.002 = -72^\\circ$. 300\u00a0Hz: $-216^\\circ$, the same as $144^\\circ$. $y(t) = 0.5\\cos(2\\pi \\cdot 100t - 72^\\circ) + 0.5\\cos(2\\pi \\cdot 300t - 216^\\circ)$."],
          ["Check", "The phase is proportional to $f$, so $y(t) = 0.5x(t - 2\\ms)$: no distortion."],
        ])] },

      { kind: "example", part: P7, title: "More examples: distortion",
        blocks: [EX([
          ["(a)", "Phases $-30^\\circ$ at 50\u00a0Hz and $-150^\\circ$ at 250\u00a0Hz: both equal $-360^\\circ f t_d$ with $t_d = 1.67$\u00a0ms, so the phase is linear."],
          ["(b)", "A phase of $-90^\\circ$ at every frequency: the delay is 2.5\u00a0ms at 100\u00a0Hz but 0.83\u00a0ms at 300\u00a0Hz. The delays differ: phase distortion."],
          ["(c)", "The gain 1 at 100\u00a0Hz and 0.5 at 300\u00a0Hz with the same delay: the 300\u00a0Hz part becomes smaller: amplitude distortion."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P7, title: "Practice: distortionless or not?",
        blocks: [
          Q("A channel has $H(f) = 0.5e^{-j2\\pi f \\times 0.002}$. What does it do to a signal?", [
            "halves it and delays it by 2\u00a0ms", "halves it and causes phase distortion", "doubles it", "removes frequencies above 500\u00a0Hz",
          ], 0),
          Q("A VT (voltage transformer) feeds a power quality meter that measures harmonics up to 2.5\u00a0kHz. Which property of the VT matters most?", [
            "a flat gain and a linear phase", "a gain that falls above 50\u00a0Hz", "a phase of 0° only at 50\u00a0Hz", "a resonance at 1\u00a0kHz",
          ], 0),
        ] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P8, title: "Summary (1)",
        blocks: [L([
          "Signals are continuous-time or discrete-time, periodic or aperiodic, deterministic or random, energy signals or power signals.",
          "$x(at + b)$ is $x(t)$ scaled and shifted: the value $x(\\tau)$ moves to $t = (\\tau - b)/a$.",
          "A sinusoid $A\\cos(\\omega t + \\phi)$ has $f = \\omega/2\\pi$ and $T = 1/f$. A delay $t_0$ gives the phase $-360^\\circ f t_0$.",
          "Sinusoids with the same frequency add as phasors $A\\angle\\phi$, as in AC circuits.",
          "The one-sided spectrum has a line $A$ at $f$ with the phase $\\phi$. The two-sided spectrum has two lines $A/2$ at $\\pm f$ with the phases $\\pm\\phi$.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (2)",
        blocks: [L([
          "A continuous sinusoid has the period $T = 2\\pi/\\omega$. A discrete sinusoid $\\cos(\\Omega n)$ is periodic only when $N = 2\\pi k/\\Omega$ is a whole number.",
          "A power quality analyser shows the harmonics of a current as a line spectrum.",
          "A sinusoid has the power $P = A^2/2$ and the rms value $0.707A$.",
          "The powers of DC and of sinusoids with different frequencies add. A power in dBm is $10\\log_{10}(P/1\\,\\mathrm{mW})$.",
          "The unit step models a switch-on, the rectangular pulse a pulse of finite width, and the unit impulse a very short surge.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (3)",
        blocks: [L([
          "An LTI (linear time-invariant) system is described by its impulse response $h(t)$. The output is the convolution $y = x * h$.",
          "Two equal rectangular pulses convolve to a triangle twice as wide. A digital filter adds delayed samples, each multiplied by $h[k]$.",
          "Multipath adds delayed copies: constructive at whole wavelengths, destructive at odd half wavelengths.",
          "An LTI system multiplies a sinusoid by $|H(f)|$ and shifts its phase by $\\theta(f)$. An RC filter has the cutoff frequency $f_c = 1/(2\\pi RC)$.",
          "Choose a filter by where the wanted signal lies. A distortionless channel has a constant gain and a linear phase.",
        ])] },

      { kind: "formulas", part: P8, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Sinusoid", "$x(t) = A\\cos(\\omega t + \\phi)$, $f = \\omega/2\\pi$, $T = 2\\pi/\\omega = 1/f$"],
          ["Period of $\\cos(\\Omega n)$", "the smallest whole $N = 2\\pi k/\\Omega$; none if $\\Omega/\\pi$ is not a ratio"],
          ["Phase of a delay $t_0$", "$\\phi = -360^\\circ f t_0$"],
          ["Scaling and shift", "$x(at + b)$: the value $x(\\tau)$ moves to $t = (\\tau - b)/a$"],
          ["Two-sided lines", "height $A/2$ at $\\pm f$, phases $\\pm\\phi$; DC: one line $A_0$"],
          ["Power of DC and sinusoids", "$P = A_0^2 + A_1^2/2 + A_2^2/2 + \\dots$ (different frequencies)"],
          ["Power in dBm", "$P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\,\\mathrm{mW})$"],
        ], { widths: [400, null], full: true })] },

      { kind: "formulas", part: P8, title: "Key formulas (2)",
        blocks: [
          T("<b>Energy and power</b> (1\u00a0Ω):"),
          M("E = \\int_{-\\infty}^{\\infty} |x(t)|^2\\,dt, \\qquad P = \\lim_{T\\to\\infty} \\frac{1}{T}\\int_{-T/2}^{T/2} |x(t)|^2\\,dt"),
          T("<b>Convolution</b> of signals and of samples:"),
          M("y(t) = \\int_{-\\infty}^{\\infty} x(\\tau)\\,h(t - \\tau)\\,d\\tau, \\qquad y[n] = \\sum_k h[k]\\,x[n - k]"),
          T("<b>RC low-pass filter</b> and <b>distortionless channel</b>:"),
          M("f_c = \\frac{1}{2\\pi RC}, \\quad |H(f)| = \\frac{1}{\\sqrt{1 + (f/f_c)^2}}; \\qquad H(f) = K\\,e^{-j2\\pi f t_d}"),
        ] },

      { kind: "terms", part: P8, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Periodic signal", "a signal with $x(t) = x(t + T_0)$ for every $t$"],
          ["Phase", "the angle $\\phi$ of a sinusoid at $t = 0$"],
          ["Phasor", "the complex number $A\\angle\\phi$ of a sinusoid"],
          ["Spectrum", "the amplitudes and phases of the sinusoids in a signal, against frequency"],
          ["Harmonic", "a sinusoid at a whole multiple of the fundamental frequency"],
          ["Two-sided spectrum", "a spectrum with lines at negative and positive frequencies"],
          ["rms value", "the square root of the average power; $0.707A$ for a sinusoid"],
          ["Energy signal", "a signal with finite energy and zero average power"],
        ], { widths: [320, null], full: true })] },

      { kind: "terms", part: P8, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["Power signal", "a signal with finite average power and infinite energy"],
          ["Unit impulse", "a signal of zero width and area 1 at $t = 0$"],
          ["LTI system", "a linear time-invariant system: superposition holds, and a delay of the input delays the output"],
          ["Impulse response", "the output of a system for the input $\\delta(t)$"],
          ["Convolution", "the integral that gives the output of an LTI system"],
          ["Multipath", "the arrival of one signal along two or more paths"],
          ["Frequency response", "the gain and the phase shift of a system at each frequency"],
          ["Distortionless", "a channel that only scales and delays the signal"],
        ], { widths: [320, null], full: true })] },

      { kind: "review", part: P8, title: "Review questions (1)",
        blocks: [
          Q("1. What is the period of $x(t) = \\cos(8\\pi t/15)$?", ["$4/15$\u00a0s", "$15/4$\u00a0s", "$4\\pi/15$\u00a0s", "$8/15$\u00a0s"], 1),
          Q("2. What is the average power of $x(t) = \\cos(2\\pi f_c t)$ V across 1\u00a0Ω?", ["0.5\u00a0W", "1\u00a0W", "2\u00a0W", "it is infinite"], 0),
        ] },

      { kind: "review", part: P8, title: "Review questions (2)",
        blocks: [
          Q("3. Which signal is NOT a power signal?", ["the 50\u00a0Hz mains voltage", "the DC voltage of a battery", "a single rectangular pulse", "a carrier that is always on"], 2),
          Q("4. The pulse $x(t)$ lies from 0 to 2\u00a0s. Where does $x(2t - 2)$ lie?", ["from 1\u00a0s to 2\u00a0s", "from 2\u00a0s to 6\u00a0s", "from $-1$\u00a0s to 0", "from 0 to 4\u00a0s"], 0),
        ] },

      { kind: "review", part: P8, title: "Review questions (3)",
        blocks: [L([
          "Explain the difference between an energy signal and a power signal. Give one example of each from a power system.",
          "Explain why two paths of one radio signal can cancel each other.",
          "Write $x(t) = 4 + 5\\cos(2\\pi \\cdot 50t + 20^\\circ) + 5\\cos(2\\pi \\cdot 50t - 100^\\circ)$ as a DC term and one sinusoid, and find its power.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "An energy signal has finite energy and zero average power, for example one lightning surge. A power signal has finite power and infinite energy, for example the 50\u00a0Hz mains voltage.",
          "The copies have different delays. When the path difference is an odd number of half wavelengths, they arrive in opposite phase, so their sum is small.",
          "$5\\angle 20^\\circ + 5\\angle{-}100^\\circ = 5\\angle{-}40^\\circ$, so $x(t) = 4 + 5\\cos(2\\pi \\cdot 50t - 40^\\circ)$. $P = 4^2 + 5^2/2 = 16 + 12.5 = 28.5$\u00a0W.",
        ], { ordered: true, start: 5 })] },

      { kind: "review", part: P8, title: "Review questions (4)",
        blocks: [
          Q("8. Which statement is NOT true for an LTI system?", ["superposition holds", "a delayed input gives a delayed output", "a sinusoid keeps its frequency", "a sinusoid gains new harmonics"], 3),
          Q("9. A filter must remove the 3rd harmonic, 150\u00a0Hz, of a 50\u00a0Hz current and keep the 50\u00a0Hz part. Which filter is NOT suitable?", ["an LPF with $f_c = 100$\u00a0Hz", "a BSF that stops 150\u00a0Hz", "a BPF around 50\u00a0Hz", "an HPF with $f_c = 100$\u00a0Hz"], 3),
        ] },

      { kind: "review", part: P8, title: "Review questions (5)",
        blocks: [
          Q("10. A filter with $h[n]$ = 1, 0, $-1$ gets the input 1, 1, 0, 1. What is the output?", ["1, 1, $-1$, 0, 0, $-1$", "1, 1, 1, 0, 0, 1", "1, 0, 0, 1, $-1$, $-1$", "1, 1, 0, 1, 0, 0"], 0),
          Q("11. Which signal is NOT periodic?", ["$\\cos(100\\pi t)$", "$\\cos(\\pi n/4)$", "$\\cos(8n/15)$", "$\\cos(3\\pi n/5)$"], 2),
        ] },

      { kind: "homework", part: P8, title: "Homework (1)",
        blocks: [L([
          "Find $A$, $f$, $T$ and $\\phi$ in degrees of $x(t) = 15\\cos(400\\pi t - \\pi/3)$ V.",
          "The pulse $x(t)$ lies between $t = 0$ and $t = 2$\u00a0s. Find where $x(3t - 3)$ starts and ends, and describe the operations.",
          "A 50\u00a0Hz current has the peaks 20\u00a0A at 50\u00a0Hz, 4\u00a0A at 250\u00a0Hz and 2\u00a0A at 350\u00a0Hz. Find its rms value.",
        ], { ordered: true })],
        answer: [L([
          "$A = 15$\u00a0V; $f = 400\\pi/2\\pi = 200$\u00a0Hz; $T = 1/200 = 5$\u00a0ms; $\\phi = -\\pi/3$\u00a0rad $= -60^\\circ$.",
          "$t = (\\tau - b)/a$ with $a = 3$, $b = -3$: $t = (0 + 3)/3 = 1$\u00a0s and $t = (2 + 3)/3 = 1.67$\u00a0s. Since $x(3t - 3) = x(3(t - 1))$, the pulse is compressed by 3 and delayed by 1\u00a0s.",
          "$I_{\\mathrm{rms}}^2 = 20^2/2 + 4^2/2 + 2^2/2 = 200 + 8 + 2 = 210$, so $I_{\\mathrm{rms}} = 14.5$\u00a0A.",
        ], { ordered: true })] },

      { kind: "homework", part: P8, title: "Homework (2)",
        blocks: [L([
          "Give the one-sided spectrum and the power of $x(t) = 2 - 6\\cos(2\\pi \\cdot 200t - 20^\\circ) + 3\\sin(2\\pi \\cdot 600t + 45^\\circ)$ V.",
          "An RC low-pass filter has $R = 2.2$\u00a0kΩ and $C = 47$\u00a0nF. Find $f_c$ and $|H|$ at 3\u00a0kHz.",
          "A meter measures the 50\u00a0Hz fundamental and the harmonics up to the 13th. Choose the filter in front of it and its cutoff frequency.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$x(t) = 2 + 6\\cos(2\\pi \\cdot 200t + 160^\\circ) + 3\\cos(2\\pi \\cdot 600t - 45^\\circ)$: 2 at 0\u00a0Hz; 6 at 200\u00a0Hz with $160^\\circ$; 3 at 600\u00a0Hz with $-45^\\circ$. $P = 2^2 + 6^2/2 + 3^2/2 = 26.5$\u00a0W.",
          "$f_c = 1/(2\\pi \\times 2200 \\times 47\\times10^{-9}) = 1539$\u00a0Hz. $f/f_c = 1.95$, $|H|^2 = 1/(1 + 1.95^2) = 0.208$, $|H| = 0.456$, which is $-6.8$\u00a0dB.",
          "A low-pass filter: all wanted lines lie from 50\u00a0Hz to $13 \\times 50 = 650$\u00a0Hz. Its gain must stay flat up to 650\u00a0Hz, with the cutoff a little above, for example 1\u00a0kHz.",
        ], { ordered: true, start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (3)",
        blocks: [L([
          "Two filters with the impulse responses 1, 1 and 1, $-1$ are in cascade. Find the impulse response of the pair, and the output for the input 2, 1, 0, 1.",
          "Find the period $N$ of $x[n] = \\cos(0.6\\pi n) + \\cos(0.25\\pi n)$.",
        ], { ordered: true, start: 7 })],
        answer: [L([
          "$h = h_1 * h_2$: 1, $1 - 1 = 0$, $-1$, so $y[n] = x[n] - x[n - 2]$: 2, 1, $0 - 2 = -2$, $1 - 1 = 0$, $0 - 0 = 0$, $0 - 1 = -1$.",
          "$N_1 = 2\\pi k/0.6\\pi = 10k/3$, so $N_1 = 10$. $N_2 = 2\\pi k/0.25\\pi = 8k$, so $N_2 = 8$. The sum repeats after their least common multiple, $N = 40$.",
        ], { ordered: true, start: 7 })] },
    ],
  });
})();
