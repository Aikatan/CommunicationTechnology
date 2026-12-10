/* Chapter 3 - Fourier Series and Fourier Transform */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Harmonics", P2 = "RMS value and distortion", P3 = "The Fourier transform", P4 = "Bandwidth",
    P5 = "Transform pairs", P6 = "Choosing a Fourier tool", P7 = "Modulation", P8 = "Chapter review";

  App.registerChapter({
    id: "03", week: 3, title: "Fourier Series and Fourier Transform",
    slides: [
      /* ---------------- 1. Harmonics ---------------- */
      { kind: "concept", part: P1, title: "Periodic signals are sums of harmonics",
        blocks: [
          T("A periodic signal repeats every period $T_0$. Its <b>fundamental frequency</b> is $f_0 = 1/T_0$. The <b>Fourier series</b> writes it as a DC term plus sinusoids at the <b>harmonics</b> $nf_0$:"),
          M("x(t) = A_0 + \\sum_{n=1}^{\\infty} A_n\\cos(2\\pi n f_0 t + \\phi_n)"),
          L([
            "$A_0$ is the DC value, the average of $x(t)$ over one period.",
            "$A_n$ and $\\phi_n$ are the amplitude and the phase of the harmonic $n$. The harmonic 1 is the fundamental.",
            "The spectrum has lines only at $0$, $f_0$, $2f_0$, $3f_0$ and so on. In the two-sided spectrum of Chapter 2, each harmonic gives two lines of the height $A_n/2$ at $\\pm nf_0$.",
          ]),
        ] },

      { kind: "concept", part: P1, title: "Harmonics in a power system",
        blocks: [L([
          "A <b>linear load</b>, such as a resistive heater, draws a sinusoidal current at 50\u00a0Hz from a sinusoidal voltage.",
          "A <b>non-linear load</b>, such as the rectifier of a computer, an LED (light-emitting diode) driver or a variable-speed drive, draws a current that is not sinusoidal.",
          "This current repeats every 20\u00a0ms, so it is a Fourier series with the harmonics 50\u00a0Hz, 100\u00a0Hz, 150\u00a0Hz, 200\u00a0Hz and so on.",
          "When the negative half-cycle is the mirror image of the positive half-cycle, the even harmonics are zero. A single-phase rectifier then draws mainly 150, 250 and 350\u00a0Hz.",
          "A three-phase six-pulse rectifier draws mainly the harmonics 5, 7, 11 and 13: 250, 350, 550 and 650\u00a0Hz.",
        ])] },

      { kind: "visual", part: P1, title: "The current of a computer power supply",
        blocks: [
          T("A model of the current $i(t)$ of a computer power supply: it flows only near the peaks of the voltage $v(t)$. Bottom: its harmonics in % of the fundamental."),
          W("loadCurrent"),
        ] },

      { kind: "concept", part: P1, title: "Fourier series of a square wave",
        blocks: [
          T("A square wave switches between $+A$ and $-A$. It is $+A$ in the first half of each period. Its Fourier series is"),
          M("x(t) = \\frac{4A}{\\pi}\\left[\\sin(2\\pi f_0 t) + \\frac{1}{3}\\sin(2\\pi\\, 3f_0 t) + \\frac{1}{5}\\sin(2\\pi\\, 5f_0 t) + \\dots\\right]"),
          L([
            "Only the odd harmonics are present, because the two half-cycles are mirror images. The DC value is 0.",
            "The amplitude of the harmonic $n$ is $A_n = 4A/(n\\pi)$. It falls as $1/n$.",
            "A simple square-wave inverter gives this waveform, so its output contains these harmonics.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "The fundamental alone",
        blocks: [
          T("Dashed: a square wave with $A = 1$. Solid: its fundamental, with the peak $4/\\pi = 1.27$. Bottom: the harmonics; the grey ones are not in the sum."),
          W("harmonics", { N: 1, fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "Three harmonics: 1, 3 and 5",
        blocks: [
          T("The sum of the harmonics 1, 3 and 5. The shape is already close to the square wave, with ripples on the flat parts."),
          W("harmonics", { N: 5, fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "Thirteen harmonics: 1 to 25",
        blocks: [
          T("The sum of all odd harmonics up to 25. The edges are steep. The peak stays near 1.18 next to each edge, however many harmonics are added."),
          W("harmonics", { N: 25, fixed: true }),
        ] },

      { kind: "visual", part: P1, title: "A square wave from more and more harmonics",
        blocks: [
          T("Dashed: the square wave. Solid, from the top: the fundamental only, the harmonics 1 to 5, and the harmonics 1 to 25. More harmonics give steeper edges."),
          W("harmonics", { all: [1, 5, 25] }),
        ] },

      { kind: "example", part: P1, title: "Example: harmonics of a square-wave inverter",
        top: [T("A square-wave inverter switches between +300\u00a0V and \u2212300\u00a0V at 50\u00a0Hz. Find the amplitude and the frequency of the harmonics 1, 3 and 5.")],
        blocks: [EX([
          ["Given", "$A = 300$\u00a0V, $f_0 = 50$\u00a0Hz"],
          ["Find", "the amplitudes $A_1$, $A_3$ and $A_5$, and their frequencies"],
          ["Model", "$A_n = 4A/(n\\pi)$ for odd $n$, at the frequency $nf_0$"],
          ["Solve", M(["A_1 = \\frac{4 \\times 300}{\\pi} = 382\\V \\ \\text{at } 50\\Hz",
            "A_3 = \\frac{382}{3} = 127\\V \\ \\text{at } 150\\Hz, \\qquad A_5 = \\frac{382}{5} = 76.4\\V \\ \\text{at } 250\\Hz"])],
          ["Check", "The fundamental, 382\u00a0V, is larger than the 300\u00a0V of the square wave. Its RMS value is $382/1.414 = 270$\u00a0V."],
        ])] },

      { kind: "example", part: P1, title: "More examples: harmonics of a square wave",
        blocks: [EX([
          ["(a)", "A \u00b15\u00a0V square wave at 1\u00a0kHz: $A_1 = 20/\\pi = 6.37$\u00a0V at 1\u00a0kHz, and $A_3 = 6.37/3 = 2.12$\u00a0V at 3\u00a0kHz."],
          ["(b)", "A \u00b11\u00a0V square wave at 2\u00a0kHz: the harmonic 7 is at 14\u00a0kHz, with $A_7 = 4/(7\\pi) = 0.182$\u00a0V."],
          ["(c)", "The fundamental of a square wave is 12.73\u00a0V. Then $A = 12.73\\pi/4 = 10$\u00a0V: the square wave is \u00b110\u00a0V, and $A_3 = 12.73/3 = 4.24$\u00a0V."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P1, title: "Practice: harmonics of a square wave",
        top: [T("A square wave switches between +24\u00a0V and \u221224\u00a0V at 50\u00a0Hz. Find the amplitude and the frequency of the harmonics 1, 3 and 5.")],
        answer: [EX([
          ["Given", "$A = 24$\u00a0V, $f_0 = 50$\u00a0Hz"],
          ["Find", "$A_1$, $A_3$ and $A_5$, and their frequencies"],
          ["Model", "$A_n = 4A/(n\\pi)$ for odd $n$, at the frequency $nf_0$"],
          ["Solve", "$A_1 = 96/\\pi = 30.6$\u00a0V at 50\u00a0Hz, $A_3 = 30.6/3 = 10.2$\u00a0V at 150\u00a0Hz, $A_5 = 30.6/5 = 6.11$\u00a0V at 250\u00a0Hz"],
          ["Check", "The amplitudes fall as $1/n$, and the fundamental is larger than 24\u00a0V, as in the example."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: design a square-wave inverter",
        top: [T("A square-wave inverter must give a fundamental of 230\u00a0V RMS at 50\u00a0Hz. Find the voltage $A$ that it must switch, and the RMS value of its harmonic 5.")],
        answer: [EX([
          ["Given", "the fundamental $V_1 = 230$\u00a0V RMS, $f_0 = 50$\u00a0Hz"],
          ["Find", "the switched voltage $A$, and the RMS value $V_5$ of the harmonic 5"],
          ["Model", "$A_1 = 1.414\\,V_1$, $A_1 = 4A/\\pi$, and $A_5 = A_1/5$"],
          ["Solve", "$A_1 = 1.414 \\times 230 = 325.3$\u00a0V, $A = \\pi \\times 325.3/4 = 255.5$\u00a0V, $V_5 = 230/5 = 46$\u00a0V at 250\u00a0Hz"],
          ["Check", "The harmonic 5 is 20\u00a0% of the fundamental: a large distortion for a 230\u00a0V supply."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: which harmonics?",
        blocks: [
          Q("A load on a 50\u00a0Hz supply draws a current whose negative half-cycle is the mirror image of the positive half-cycle. Which frequencies can the current contain?", [
            "50, 100, 150 and 200\u00a0Hz", "only 50\u00a0Hz", "50, 150, 250 and 350\u00a0Hz", "25, 75 and 125\u00a0Hz",
          ], 2),
          Q("A twelve-pulse rectifier draws the harmonics $n = 12k \\pm 1$, with $k = 1, 2, 3, \\dots$ Which are its two lowest harmonic frequencies on a 50\u00a0Hz supply?", [
            "250 and 350\u00a0Hz", "550 and 650\u00a0Hz", "600 and 1200\u00a0Hz", "100 and 150\u00a0Hz",
          ], 1),
        ] },

      /* ---------------- 2. RMS value and distortion ---------------- */
      { kind: "concept", part: P2, title: "Power and RMS value from the harmonics",
        blocks: [
          T("<b>Parseval's theorem</b>: the average power of a periodic signal is the sum of the powers of its harmonics. In a resistance of 1 \u03a9:"),
          M("P = A_0^2 + \\frac{A_1^2}{2} + \\frac{A_2^2}{2} + \\dots, \\qquad V_{\\mathrm{rms}} = \\sqrt{V_0^2 + V_1^2 + V_2^2 + \\dots}"),
          L([
            "$V_n = 0.707A_n$ is the RMS value of the harmonic $n$, and $V_0 = A_0$ is the DC value.",
            "The power, and the RMS value, are the same in the time domain and in the frequency domain.",
            "Harmonic currents raise the RMS current, so they heat cables and transformers. With a sinusoidal voltage, they deliver no average power to the load.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Power in each harmonic of a square wave",
        blocks: [
          T("Each bar is the power of one harmonic of a square wave, as a percent of the total power. The fundamental alone carries 81.1\u00a0%."),
          W("parseval", { start: "square", N: 5, fixed: true }),
        ] },

      { kind: "concept", part: P2, title: "Total harmonic distortion",
        blocks: [
          T("The <b>total harmonic distortion</b> (THD) compares the harmonics with the fundamental:"),
          M(["\\mathrm{THD} = \\frac{\\sqrt{V_2^2 + V_3^2 + V_4^2 + \\dots}}{V_1} \\times 100\\,\\%",
            "V_{\\mathrm{rms}} = V_1\\sqrt{1 + \\mathrm{THD}^2} \\quad \\text{(with no DC term)}"]),
          L([
            "$V_n$ is the RMS value of the harmonic $n$. The same formula is used for currents.",
            "A pure sinusoid has a THD of 0. A square wave has a THD of 48.3\u00a0%.",
            "A power-quality analyser shows the THD and one bar for each harmonic, in % of the fundamental.",
            "The standard IEEE 519 (Institute of Electrical and Electronics Engineers) limits the voltage THD to 8\u00a0% on buses up to 1\u00a0kV.",
          ]),
        ] },

      { kind: "example", part: P2, title: "Example: THD of a load current",
        top: [T("A power-quality analyser on the supply of an office floor shows $I_1 = 50$\u00a0A, $I_3 = 20$\u00a0A, $I_5 = 12$\u00a0A and $I_7 = 6$\u00a0A (RMS values). Find the THD and the RMS current.")],
        blocks: [EX([
          ["Given", "$I_1 = 50$\u00a0A, $I_3 = 20$\u00a0A, $I_5 = 12$\u00a0A, $I_7 = 6$\u00a0A; the other harmonics are small"],
          ["Find", "the THD in %, and the RMS current $I_{\\mathrm{rms}}$"],
          ["Model", M("\\mathrm{THD} = \\frac{\\sqrt{I_3^2 + I_5^2 + I_7^2}}{I_1}, \\qquad I_{\\mathrm{rms}} = \\sqrt{I_1^2 + I_3^2 + I_5^2 + I_7^2}")],
          ["Solve", M(["\\mathrm{THD} = \\frac{\\sqrt{400 + 144 + 36}}{50} = \\frac{24.1}{50} = 48.2\\,\\%", "I_{\\mathrm{rms}} = \\sqrt{2500 + 580} = 55.5\\ \\text{A}"])],
          ["Check", "The cable carries 55.5\u00a0A, although the fundamental is only 50\u00a0A. The cable must be sized for the RMS current."],
        ])] },

      { kind: "example", part: P2, title: "More examples: RMS value and THD",
        blocks: [EX([
          ["(a)", "A bus voltage has $V_1 = 230$\u00a0V, $V_5 = 9.2$\u00a0V and $V_7 = 6.9$\u00a0V. $V_5^2 + V_7^2 = 84.6 + 47.6 = 132.3$, whose square root is 11.5\u00a0V. THD $= 11.5/230 = 5.0$\u00a0%."],
          ["(b)", "A spectrum analyser shows the harmonics 3 and 5 at 20\u00a0dB and 26\u00a0dB below the fundamental. The ratios are $10^{-20/20} = 0.1$ and $10^{-26/20} = 0.050$. $0.1^2 + 0.050^2 = 0.0125$, whose square root is 0.112: THD = 11.2\u00a0%."],
          ["(c)", "A current has $I_1 = 10$\u00a0A and a THD of 100\u00a0%. Then $I_{\\mathrm{rms}}^2 = 10^2 \\times (1 + 1^2) = 200$, so $I_{\\mathrm{rms}} = 14.1$\u00a0A."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P2, title: "Practice: THD of a bus voltage",
        top: [T("A power-quality analyser on a 400\u00a0V bus shows the phase voltages $V_1 = 230$\u00a0V, $V_3 = 4.6$\u00a0V, $V_5 = 9.2$\u00a0V and $V_7 = 6.9$\u00a0V. Find the THD and $V_{\\mathrm{rms}}$. Does the bus meet the IEEE 519 limit of 8\u00a0%?")],
        answer: [EX([
          ["Given", "$V_1 = 230$\u00a0V, $V_3 = 4.6$\u00a0V, $V_5 = 9.2$\u00a0V, $V_7 = 6.9$\u00a0V; the limit is 8\u00a0%"],
          ["Find", "the THD, $V_{\\mathrm{rms}}$, and whether the THD is below 8\u00a0%"],
          ["Model", M("\\mathrm{THD} = \\frac{\\sqrt{V_3^2 + V_5^2 + V_7^2}}{V_1}, \\qquad V_{\\mathrm{rms}} = \\sqrt{V_1^2 + V_3^2 + V_5^2 + V_7^2}")],
          ["Solve", M(["\\mathrm{THD} = \\frac{\\sqrt{21.2 + 84.6 + 47.6}}{230} = \\frac{12.4}{230} = 5.39\\,\\%", "V_{\\mathrm{rms}} = \\sqrt{52\\,900 + 153} = 230.3\\V"])],
          ["Check", "5.39\u00a0% is below 8\u00a0%, so the bus meets the limit. The harmonics raise the RMS voltage by only 0.3\u00a0V."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: is the cable overloaded?",
        top: [T("A cable is rated 60\u00a0A RMS. Its load current has the fundamental $I_1 = 50$\u00a0A and a THD of 70\u00a0%. Is the cable overloaded? Find the largest THD that the cable allows.")],
        answer: [EX([
          ["Given", "$I_1 = 50$\u00a0A, THD = 0.70, the rating 60\u00a0A RMS"],
          ["Find", "$I_{\\mathrm{rms}}$, and the largest THD for 60\u00a0A"],
          ["Model", M("I_{\\mathrm{rms}} = I_1\\sqrt{1 + \\mathrm{THD}^2}, \\qquad \\mathrm{THD} = \\sqrt{(I_{\\mathrm{rms}}/I_1)^2 - 1}")],
          ["Solve", M(["I_{\\mathrm{rms}} = 50\\sqrt{1 + 0.49} = 61.0\\ \\text{A} > 60\\ \\text{A}", "\\mathrm{THD}_{\\max} = \\sqrt{(60/50)^2 - 1} = \\sqrt{0.44} = 66.3\\,\\%"])],
          ["Check", "The cable is overloaded by 1\u00a0A, although the fundamental is well below the rating."],
        ])] },

      /* ---------------- 3. The Fourier transform ---------------- */
      { kind: "concept", part: P3, title: "From the Fourier series to the transform",
        blocks: [L([
          "A periodic signal has spectral lines at the harmonics $nf_0$. The lines are $f_0 = 1/T_0$ apart.",
          "Keep one pulse the same and make the period $T_0$ longer. The lines come closer together.",
          "When the period becomes very long, only one pulse is left. The lines merge into a continuous curve.",
          "This curve is the spectrum of a signal that is not periodic. The <b>Fourier transform</b> gives this spectrum.",
        ])] },

      { kind: "visual", part: P3, title: "Pulses with the period 2\u00a0ms",
        blocks: [
          T("Top: pulses 1\u00a0ms wide, repeated every 2\u00a0ms. Bottom: their lines, 0.5\u00a0kHz apart, multiplied by $T_0$. Dashed: the curve $\\tau\\sinc(f\\tau)$ in mV/Hz."),
          W("ftLimit", { T0: "2", fixed: true }),
        ] },

      { kind: "visual", part: P3, title: "Pulses with the period 8\u00a0ms",
        blocks: [
          T("The same pulses, repeated every 8\u00a0ms. The lines are now 0.125\u00a0kHz apart, and they fill the dashed curve."),
          W("ftLimit", { T0: "8", fixed: true }),
        ] },

      { kind: "visual", part: P3, title: "One pulse: a continuous spectrum",
        blocks: [
          T("Only one pulse is left. Its spectrum is the continuous curve $X(f) = \\tau\\sinc(f\\tau)$: the Fourier transform of the pulse."),
          W("ftLimit", { T0: "inf", fixed: true }),
        ] },

      { kind: "visual", part: P3, title: "From lines to a continuous spectrum",
        blocks: [
          T("From the top: the periods 2\u00a0ms and 8\u00a0ms, and one pulse. Left: the time in ms. Right: the frequency in kHz. A longer period puts the lines closer together."),
          W("ftLimit", { all: ["2", "8", "inf"] }),
        ] },

      { kind: "concept", part: P3, title: "The Fourier transform",
        blocks: [
          T("The Fourier transform $X(f)$ of a signal $x(t)$ is"),
          M("X(f) = \\int_{-\\infty}^{\\infty} x(t)\\,e^{-j2\\pi f t}\\,dt"),
          L([
            "$X(f)$ is the spectrum of $x(t)$, and $f$ is the frequency in Hz. The pair is written $x(t) \\leftrightarrow X(f)$.",
            "$X(f)$ is complex. $|X(f)|$ is the amplitude spectrum, and the angle of $X(f)$ is the phase spectrum.",
            "If $x(t)$ is in volts, $X(f)$ is in V/Hz. It is a <b>spectral density</b>: an amplitude per hertz.",
            "Many books use $\\omega = 2\\pi f$ in rad/s and write $X(\\omega)$. The curve is the same.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Reading a Fourier transform",
        blocks: [L([
          "The value at $f = 0$ is the area under $x(t)$, because $e^{0} = 1$ in the definition.",
          "For a real signal, $|X(-f)| = |X(f)|$. Plots therefore often show only $f \\ge 0$.",
          "A single pulse, or any other signal that is not periodic, has a continuous spectrum. A periodic signal has lines.",
          "A signal that changes fast has a wide spectrum. A signal that changes slowly has a narrow spectrum.",
        ])] },

      { kind: "concept", part: P3, title: "The sinc function",
        blocks: [
          M("\\sinc(x) = \\frac{\\sin(\\pi x)}{\\pi x}, \\qquad \\sinc(0) = 1"),
          W("fnplot", { w: App.BW, h: 270, x: [-5, 5], y: [-0.4, 1.2], xticks: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], yticks: [0, 1], xlabel: "$x$", ylabel: "$\\sinc(x)$", xaxis: "zero", pad: { l: 64, r: 30, t: 44, b: 44 }, curves: [{ f: (x) => App.dsp.sinc(x), cls: "s1", n: 800 }] }),
          L([
            "$\\sinc(x) = 0$ at $x = \\pm1, \\pm2, \\pm3$ and so on. The peaks become smaller as $|x|$ grows.",
            "The spectrum of a rectangular pulse is a sinc function.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "The rectangular pulse and its spectrum",
        blocks: [
          T("A pulse with the height $A$ and the width $\\tau$, centred at $t = 0$, is written $A\\rect(t/\\tau)$. Its Fourier transform is"),
          M("X(f) = A\\tau\\sinc(f\\tau) = \\frac{A\\sin(\\pi f\\tau)}{\\pi f} = \\frac{2A\\sin(\\omega\\tau/2)}{\\omega}"),
          L([
            "$X(0) = A\\tau$, the area of the pulse.",
            "$X(f) = 0$ at $f = \\pm1/\\tau$, $\\pm2/\\tau$ and so on. Most of the spectrum is between $-1/\\tau$ and $1/\\tau$.",
            "The last form, with $\\omega = 2\\pi f$, is the one in many tables and exam papers.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "A wide pulse: 2\u00a0ms",
        blocks: [
          T("Top: a pulse of 1\u00a0V, 2\u00a0ms wide. Bottom: its transform $\\tau\\sinc(f\\tau)$. The shaded part, between the first zeros at \u00b10.5\u00a0kHz, is narrow."),
          W("rectSinc", { tau: 2, fixed: true }),
        ] },

      { kind: "visual", part: P3, title: "A pulse of 1\u00a0ms",
        blocks: [
          T("The pulse is now 1\u00a0ms wide. The first zeros move out to \u00b11\u00a0kHz, and $X(0)$ falls to 1\u00a0mV/Hz."),
          W("rectSinc", { tau: 1, fixed: true }),
        ] },

      { kind: "visual", part: P3, title: "A narrow pulse: 0.5\u00a0ms",
        blocks: [
          T("The pulse is 0.5\u00a0ms wide. The spectrum is two times wider again: the first zeros are at \u00b12\u00a0kHz."),
          W("rectSinc", { tau: 0.5, fixed: true }),
        ] },

      { kind: "visual", part: P3, title: "Three pulse widths and their spectra",
        blocks: [
          T("From the top: pulses 2\u00a0ms, 1\u00a0ms and 0.5\u00a0ms wide. Left: the time in ms. Right: the frequency in kHz. A narrow pulse has a wide spectrum."),
          W("rectSinc", { all: [2, 1, 0.5] }),
        ] },

      { kind: "example", part: P3, title: "Example: a pulse of 2\u00a0V and 0.5\u00a0ms",
        top: [T("A pulse has the height 2\u00a0V and the width 0.5\u00a0ms. Find $X(0)$, the zeros of $X(f)$, and $X(f)$ at 1\u00a0kHz.")],
        blocks: [EX([
          ["Given", "$A = 2$\u00a0V, $\\tau = 0.5\\ms$"],
          ["Find", "$X(0)$, the zeros of $X(f)$, and $X(f)$ at $f = 1\\kHz$"],
          ["Model", "$X(f) = A\\tau\\sinc(f\\tau)$, with $\\sinc(x) = 0$ at $x = \\pm1, \\pm2, \\dots$"],
          ["Solve", M(["X(0) = A\\tau = 2 \\times 0.5\\times10^{-3} = 10^{-3}\\ \\text{V/Hz}",
            "\\text{zeros at } f = \\pm1/\\tau = \\pm2\\kHz,\\ \\pm4\\kHz,\\ \\dots",
            "X(1\\kHz) = 10^{-3}\\sinc(0.5) = 0.637\\times10^{-3}\\ \\text{V/Hz}"])],
          ["Check", "The unit of $X(f)$ is V/Hz. At 1\u00a0kHz, halfway to the first zero, $X(f)$ is 63.7\u00a0% of $X(0)$."],
        ])] },

      { kind: "example", part: P3, title: "More examples: rectangular pulses",
        blocks: [EX([
          ["(a)", "A pulse of 3\u00a0V and 2\u00a0ms: $X(0) = A\\tau = 3 \\times 0.002 = 6\\times10^{-3}$\u00a0V/Hz, and the first zero is at $1/\\tau = 500$\u00a0Hz."],
          ["(b)", "The first zero of a pulse spectrum is at 20\u00a0kHz. The pulse width is $\\tau = 1/20\\,000 = 50\\,\\mu$s."],
          ["(c)", "A pulse of 4\u00a0V and 1\u00a0ms in the $\\omega$ form: $X = 2A\\sin(\\omega\\tau/2)/\\omega = 8\\sin(0.0005\\omega)/\\omega$."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P3, title: "Practice: a rectangular pulse",
        top: [T("A pulse has the height 5\u00a0V and the width 4\u00a0ms. Find $X(0)$, the first zero of $X(f)$, and $X(f)$ at 125\u00a0Hz.")],
        answer: [EX([
          ["Given", "$A = 5$\u00a0V, $\\tau = 4\\ms$"],
          ["Find", "$X(0)$, the first zero, and $X(f)$ at 125\u00a0Hz"],
          ["Model", "$X(f) = A\\tau\\sinc(f\\tau)$; the first zero is at $1/\\tau$"],
          ["Solve", "$X(0) = 5 \\times 0.004 = 0.02$\u00a0V/Hz; the first zero is at $1/0.004 = 250$\u00a0Hz; $X(125) = 0.02\\sinc(0.5) = 0.0127$\u00a0V/Hz"],
          ["Check", "125\u00a0Hz is halfway to the first zero, so $X(f)$ is 63.7\u00a0% of $X(0)$, as in the example."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: pulse spectra",
        blocks: [
          Q("A pulse has the height 3\u00a0V from $t = -1$\u00a0ms to $t = 1$\u00a0ms. Which is its Fourier transform?", [
            "$X(\\omega) = 6\\sin(0.001\\omega)/\\omega$", "$X(\\omega) = 3\\sin(0.001\\omega)/\\omega$", "$X(\\omega) = 6\\sin(0.002\\omega)/\\omega$", "$X(\\omega) = 3\\sin(0.002\\omega)/(0.002\\omega)$",
          ], 0),
          Q("The first zero of the spectrum of a pulse must move from 1\u00a0kHz to 2\u00a0kHz. What must change?", [
            "half the pulse width", "twice the pulse width", "twice the height", "half the height",
          ], 0),
        ] },

      /* ---------------- 4. Bandwidth ---------------- */
      { kind: "concept", part: P4, title: "Bandwidth of a pulse signal",
        blocks: [L([
          "The <b>bandwidth</b> of a signal is the width of the band of frequencies that holds most of its power.",
          "A pulse of the width $\\tau$ has most of its energy below the first zero of its spectrum. The <b>first-null bandwidth</b> is $B \\approx 1/\\tau$.",
          "Half the pulse width needs twice the bandwidth. Pulses of $50\\,\\mu$s need about 20\u00a0kHz.",
          "A channel narrower than this removes the high frequencies. The pulses then lose their sharp edges, as in Chapter 1.",
        ])] },

      { kind: "concept", part: P4, title: "The rectangular pulse train",
        blocks: [
          T("A pulse train has the height $A$, the pulse width $\\tau$ and the period $T_0$. The <b>duty cycle</b> is $d = \\tau/T_0$."),
          L([
            "The lines are at the harmonics $nf_0$, with $f_0 = 1/T_0$. The DC value is $A\\,d$.",
            "The heights of the lines follow the sinc curve of one pulse.",
            "This curve is zero at $f = 1/\\tau$, $2/\\tau$ and so on.",
            "The first-null bandwidth is $1/\\tau$, the same as for one pulse. A narrower pulse moves it to a higher frequency.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Spectrum of a pulse train",
        blocks: [
          T("Top: a pulse train with $A = 1$, $T_0 = 1\\ms$ and $d = 0.25$. Bottom: its two-sided lines, and the sinc curve $A\\,d\\,\\sinc(f\\tau)$ (dashed)."),
          W("pulseTrain", { d: 0.25 }),
        ] },

      { kind: "example", part: P4, title: "Example: bandwidth of a pulse train",
        top: [T("A pulse train has $A = 4$\u00a0V, $\\tau = 0.25\\ms$ and $T_0 = 1\\ms$. Find the duty cycle, the DC value, $f_0$ and the first-null bandwidth. How many harmonics are below it?")],
        blocks: [EX([
          ["Given", "$A = 4$\u00a0V, $\\tau = 0.25\\ms$, $T_0 = 1\\ms$"],
          ["Find", "$d$, the DC value, $f_0$, the first-null bandwidth $B$, and the harmonics below $B$"],
          ["Model", "$d = \\tau/T_0$, DC value $= A\\,d$, $f_0 = 1/T_0$, $B = 1/\\tau$"],
          ["Solve", "$d = 0.25$, DC value $= 4 \\times 0.25 = 1$\u00a0V, $f_0 = 1\\kHz$, $B = 1/0.25\\ms = 4\\kHz$. The harmonics at 1, 2 and 3\u00a0kHz are below 4\u00a0kHz."],
          ["Check", "The line at 4\u00a0kHz is zero, because it falls on the first zero. The bandwidth depends on $\\tau$, not on $T_0$."],
        ])] },

      { kind: "example", part: P4, title: "More examples: bandwidth",
        blocks: [EX([
          ["(a)", "Pulses of $50\\,\\mu$s: $B \\approx 1/\\tau = 1/(50 \\times 10^{-6}) = 20$\u00a0kHz."],
          ["(b)", "A \u00b15\u00a0V square wave at 2\u00a0kHz passes an ideal low-pass channel of 11\u00a0kHz. The harmonics at 2, 6 and 10\u00a0kHz pass. They carry $81.1 + 9.0 + 3.2 = 93.3$\u00a0% of the power."],
          ["(c)", "A 1\u00a0kHz square wave passes a telephone channel of 3.4\u00a0kHz. Only the harmonics at 1\u00a0kHz and 3\u00a0kHz pass: $81.1 + 9.0 = 90.1$\u00a0% of the power."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P4, title: "Practice: bandwidth of a pulse train",
        top: [T("A pulse train has $A = 10$\u00a0V, $\\tau = 0.2\\ms$ and $T_0 = 1\\ms$. Find the duty cycle, the DC value, $f_0$ and the first-null bandwidth. How many harmonics are below it?")],
        answer: [EX([
          ["Given", "$A = 10$\u00a0V, $\\tau = 0.2\\ms$, $T_0 = 1\\ms$"],
          ["Find", "$d$, the DC value, $f_0$, the first-null bandwidth $B$, and the harmonics below $B$"],
          ["Model", "$d = \\tau/T_0$, DC value $= A\\,d$, $f_0 = 1/T_0$, $B = 1/\\tau$"],
          ["Solve", "$d = 0.2$, DC value $= 10 \\times 0.2 = 2$\u00a0V, $f_0 = 1\\kHz$, $B = 1/0.2\\ms = 5\\kHz$; the four harmonics at 1, 2, 3 and 4\u00a0kHz are below $B$"],
          ["Check", "The line at 5\u00a0kHz falls on the first zero, so it is zero."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: a square wave through a channel",
        top: [T("A \u00b15\u00a0V square wave at 3\u00a0kHz passes an ideal low-pass channel with the cutoff 10\u00a0kHz. Which harmonics pass? What part of the power passes, and how many watts is that in 1\u00a0Ω?")],
        answer: [EX([
          ["Given", "$A = 5$\u00a0V, $f_0 = 3$\u00a0kHz, the cutoff 10\u00a0kHz"],
          ["Find", "the harmonics that pass, and the part of the power that passes"],
          ["Model", "odd harmonics at $nf_0$; the harmonic $n$ carries $8/(n\\pi)^2$ of the power $A^2$"],
          ["Solve", "3\u00a0kHz and 9\u00a0kHz pass, 15\u00a0kHz is stopped. $81.1 + 9.0 = 90.1$\u00a0% of $5^2 = 25$\u00a0W, which is 22.5\u00a0W"],
          ["Check", "The output keeps 90\u00a0% of the power, but its edges are no longer sharp."],
        ])] },

      { kind: "concept", part: P4, title: "Three ways to state a bandwidth",
        blocks: [
          TB(["Bandwidth", "Meaning", "Pulse of width $\\tau$", "Used for"], [
            ["3\u00a0dB bandwidth", "up to where the power falls to one half", "$0.44/\\tau$", "filters, amplifiers, channels"],
            ["first-null bandwidth", "up to the first zero","$1/\\tau$: 90\u00a0% of the energy", "quick estimates for pulses"],
            ["99\u00a0% bandwidth", "the band that holds 99\u00a0% of the power", "about $10/\\tau$", "licences: the occupied bandwidth"],
          ], { widths: [250, 330, 250, null], full: true }),
          T("Choose the 3\u00a0dB bandwidth for a filter or an amplifier, the first-null bandwidth for a quick estimate for pulses, and the 99\u00a0% bandwidth when a licence limits the band. The ITU (International Telecommunication Union) calls it the occupied bandwidth."),
        ] },

      { kind: "practice", part: P4, title: "Practice: choose a bandwidth",
        blocks: [
          Q("Data pulses of $10\\,\\mu$s must pass a cable with most of their energy. Which channel bandwidth is the smallest that does this?", [
            "10\u00a0kHz", "50\u00a0kHz", "100\u00a0kHz", "1\u00a0MHz",
          ], 2),
          Q("A regulator checks that a radio transmitter stays inside its licensed band. Which bandwidth of the transmitted signal does it measure?", [
            "the 3\u00a0dB bandwidth", "the first-null bandwidth", "the 99\u00a0% (occupied) bandwidth", "the bandwidth of the receiver",
          ], 2),
        ] },

      { kind: "concept", part: P4, title: "Rectangular or sinc data pulses",
        blocks: [
          T("A binary signal sends $R_b$ bits per second, so each bit lasts $T_b = 1/R_b$. Two pulse shapes mark the limits:"),
          TB(["Pulse", "Bandwidth", "Strengths", "Limits"], [
            ["rectangular, $T_b$ wide", "first null at $B = R_b$", "easy to make", "wide spectrum; side lobes fall slowly"],
            ["sinc, zero every $T_b$", "$B = R_b/2$, nothing above", "the narrowest band for $R_b$", "long tails; only nearly possible"],
          ], { widths: [300, 290, 230, null], full: true }),
          T("$R_b/2$ is the minimum bandwidth of Chapter 1. Choose rectangular pulses when bandwidth is cheap, such as a short cable, and pulses close to sinc (Chapter 9) when the band is limited, such as a radio channel."),
        ] },

      { kind: "example", part: P4, title: "Example: bandwidth of a data signal",
        top: [T("A source sends one of 64 different messages every 3\u00a0ms, as binary rectangular pulses. Find the bit rate and the first-null bandwidth. What bandwidth would sinc pulses need?")],
        blocks: [EX([
          ["Given", "64 messages, one every 3\u00a0ms; rectangular pulses"],
          ["Find", "the bit rate $R_b$, and the bandwidth with rectangular and with sinc pulses"],
          ["Model", "$n = \\log_2 64$ bits per message, $R_b = n/T$; rectangular: $B = R_b$; sinc: $B = R_b/2$"],
          ["Solve", "$n = 6$ bits, $R_b = 6/0.003 = 2000$\u00a0bit/s; rectangular: $B = 2$\u00a0kHz; sinc: $B = 1$\u00a0kHz"],
          ["Check", "Each bit lasts $T_b = 0.5$\u00a0ms, and the first zero of its spectrum is at $1/T_b = 2$\u00a0kHz."],
        ])] },

      { kind: "example", part: P4, title: "More examples: data pulses",
        blocks: [EX([
          ["(a)", "1024 messages, one every 5\u00a0ms, as sinc pulses: $\\log_2 1024 = 10$ bits, $R_b = 10/0.005 = 2000$\u00a0bit/s, so $B = R_b/2 = 1$\u00a0kHz."],
          ["(b)", "A channel 4\u00a0kHz wide with sinc pulses carries at most $R_b = 2B = 8000$\u00a0bit/s: 1000 messages of 8 bits each second."],
          ["(c)", "Rectangular pulses at 9600\u00a0bit/s need $B = 9.6$\u00a0kHz. Sinc pulses need only $9600/2 = 4.8$\u00a0kHz, half as much."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P4, title: "Practice: bandwidth of a data signal",
        top: [T("A source sends one of 256 different messages every 2\u00a0ms. Find the bandwidth with rectangular pulses and with sinc pulses.")],
        answer: [EX([
          ["Given", "256 messages, one every 2\u00a0ms"],
          ["Find", "the bandwidth with rectangular and with sinc pulses"],
          ["Model", "$n = \\log_2 256$, $R_b = n/T$; rectangular: $B = R_b$; sinc: $B = R_b/2$"],
          ["Solve", "$n = 8$ bits, $R_b = 8/0.002 = 4000$\u00a0bit/s; rectangular: $B = 4$\u00a0kHz; sinc: $B = 2$\u00a0kHz"],
          ["Check", "Each bit lasts 0.25\u00a0ms, and $1/0.25\\ms = 4\\kHz$."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: which data signal fits?",
        blocks: [
          Q("A data link must fit into a channel 3\u00a0kHz wide. Which signal fits?", [
            "rectangular pulses at 4800\u00a0bit/s", "sinc pulses at 4800\u00a0bit/s", "rectangular pulses at 9600\u00a0bit/s", "sinc pulses at 9600\u00a0bit/s",
          ], 1),
          Q("A source sends one of 32 messages every 1\u00a0ms with rectangular pulses. What is the bandwidth up to the first null?", [
            "1\u00a0kHz", "2.5\u00a0kHz", "5\u00a0kHz", "32\u00a0kHz",
          ], 2),
        ] },

      /* ---------------- 5. Transform pairs ---------------- */
      { kind: "concept", part: P5, title: "Impulses and sinusoids",
        blocks: [
          M(["\\delta(t) \\;\\leftrightarrow\\; 1, \\qquad 1 \\;\\leftrightarrow\\; \\delta(f), \\qquad e^{j2\\pi f_0 t} \\;\\leftrightarrow\\; \\delta(f - f_0)",
            "A\\cos(2\\pi f_0 t) \\;\\leftrightarrow\\; \\frac{A}{2}\\,\\delta(f - f_0) + \\frac{A}{2}\\,\\delta(f + f_0)"]),
          L([
            "An impulse in time has a flat spectrum: it contains all frequencies with the same size.",
            "A constant (DC) has all of its spectrum at $f = 0$: an impulse in frequency.",
            "A sinusoid gives two impulses at $\\pm f_0$, each with the area $A/2$. These are the lines of the two-sided spectrum in Chapter 2.",
            "So the transform of a periodic signal is a set of impulses at the harmonics $nf_0$.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "A sinc pulse has a band-limited spectrum",
        blocks: [
          T("Left: a sinc pulse in time. Right: its spectrum, flat up to $W$ and zero above. Chapter 6 uses this pair for sampling."),
          W("ftPairs", { start: "sinc", fixed: true }),
        ] },

      { kind: "visual", part: P5, title: "An impulse has a flat spectrum",
        blocks: [
          T("Left: an impulse, a very short pulse with the area 1. Right: its spectrum, the same at every frequency."),
          W("ftPairs", { start: "imp", fixed: true }),
        ] },

      { kind: "visual", part: P5, title: "A cosine has two lines",
        blocks: [
          T("Left: a cosine at $f_0$. Right: two impulses with the area 1/2 at $\\pm f_0$. A constant is the case $f_0 = 0$: one impulse at $f = 0$."),
          W("ftPairs", { start: "cos", fixed: true }),
        ] },

      { kind: "visual", part: P5, title: "Three transform pairs",
        blocks: [
          T("From the top: a sinc pulse, an impulse and a cosine (left), and their spectra (right)."),
          W("ftPairs", { all: ["sinc", "imp", "cos"] }),
        ] },

      { kind: "concept", part: P5, title: "Fourier transform pairs",
        blocks: [TB(["Signal $x(t)$", "Transform $X(f)$"], [
          ["$A\\rect(t/\\tau)$", "$A\\tau\\sinc(f\\tau)$"],
          ["$\\sinc(2Wt)$", "$\\rect(f/2W)/(2W)$"],
          ["$e^{-at}u(t)$, with $a > 0$", "$1/(a + j2\\pi f)$"],
          ["$\\delta(t)$", "$1$"],
          ["$1$", "$\\delta(f)$"],
          ["$\\cos(2\\pi f_0 t)$", "$[\\delta(f - f_0) + \\delta(f + f_0)]/2$"],
          ["$\\sin(2\\pi f_0 t)$", "$[\\delta(f - f_0) - \\delta(f + f_0)]/(2j)$"],
        ], { widths: [460, null], full: true })] },

      { kind: "example", part: P5, title: "Example: transform of a sum of sinusoids",
        top: [T("Find the Fourier transform of $x(t) = 4 + 6\\cos(2\\pi \\cdot 50t) - 2\\sin(2\\pi \\cdot 200t)$.")],
        blocks: [EX([
          ["Given", "a DC term 4, a cosine of 6 at 50\u00a0Hz, and a sine of $-2$ at 200\u00a0Hz"],
          ["Find", "$X(f)$"],
          ["Model", "the transform of a sum is the sum of the transforms; the pairs for 1, cos and sin from the table"],
          ["Solve", M(["X(f) = 4\\,\\delta(f) + 3\\,\\delta(f - 50) + 3\\,\\delta(f + 50) - \\frac{2}{2j}\\big[\\delta(f - 200) - \\delta(f + 200)\\big]",
            "\\qquad = 4\\,\\delta(f) + 3\\,\\delta(f - 50) + 3\\,\\delta(f + 50) + j\\,\\delta(f - 200) - j\\,\\delta(f + 200)"])],
          ["Check", "$-2\\sin\\theta = 2\\cos(\\theta + 90^\\circ)$: the impulses at $\\pm200$\u00a0Hz have the size 1 and the phases $\\pm90^\\circ$, as in a two-sided spectrum."],
        ])] },

      { kind: "example", part: P5, title: "More examples: transforms of sinusoids",
        blocks: [EX([
          ["(a)", "$\\sin(2\\pi f_c t) + \\cos(2\\pi f_c t)$, with $1/(2j) = -j/2$: $X(f) = (0.5 - j0.5)\\,\\delta(f - f_c) + (0.5 + j0.5)\\,\\delta(f + f_c)$."],
          ["(b)", "$4\\sin(2\\pi \\cdot 50t)$: $X(f) = -2j\\,\\delta(f - 50) + 2j\\,\\delta(f + 50)$."],
          ["(c)", "A load current $10\\cos(2\\pi \\cdot 50t) + 3\\cos(2\\pi \\cdot 250t)$\u00a0A: impulses of 5 at $\\pm50$\u00a0Hz and 1.5 at $\\pm250$\u00a0Hz."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P5, title: "Practice: transform of a sum of sinusoids",
        top: [T("Find the Fourier transform of $x(t) = 2 + 8\\cos(2\\pi \\cdot 60t) + 6\\sin(2\\pi \\cdot 150t)$.")],
        answer: [EX([
          ["Given", "a DC term 2, a cosine of 8 at 60\u00a0Hz, and a sine of 6 at 150\u00a0Hz"],
          ["Find", "$X(f)$"],
          ["Model", "the pairs for 1, cos and sin from the table, added"],
          ["Solve", M("X(f) = 2\\,\\delta(f) + 4\\,\\delta(f - 60) + 4\\,\\delta(f + 60) - 3j\\,\\delta(f - 150) + 3j\\,\\delta(f + 150)")],
          ["Check", "Each sinusoid gives two impulses of half its amplitude: 4 for the cosine and 3 for the sine."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: choose the transform",
        blocks: [
          Q("Which is the Fourier transform of $x(t) = \\cos(2\\pi f_c t) - \\sin(2\\pi f_c t)$?", [
            "$(0.5 - j0.5)\\,\\delta(f - f_c) + (0.5 + j0.5)\\,\\delta(f + f_c)$", "$(0.5 + j0.5)\\,\\delta(f - f_c) + (0.5 - j0.5)\\,\\delta(f + f_c)$",
            "$0.5\\,\\delta(f - f_c) - 0.5\\,\\delta(f + f_c)$", "$(0.5 + j0.5)\\,\\delta(f - f_c) + (0.5 + j0.5)\\,\\delta(f + f_c)$",
          ], 1, { one: true }),
        ] },

      { kind: "concept", part: P5, title: "What happens to the spectrum",
        blocks: [TB(["Change in time", "Effect on the spectrum"], [
          ["add two signals", "the spectra add (linearity)"],
          ["delay by $t_0$", "the same amplitude; the phase changes by $-360^\\circ f t_0$"],
          ["compress in time by $a$ (play faster)", "$a$ times wider and $a$ times lower"],
          ["multiply by $\\cos(2\\pi f_c t)$", "two copies at $\\pm f_c$, each half as high"],
          ["multiply by a signal $y(t)$", "a copy of $X(f)$ at each line of $Y(f)$ (multiplication property)"],
          ["pass through a filter $H(f)$", "multiplied by the filter: $Y(f) = H(f)X(f)$"],
        ], { widths: [450, null], full: true })] },

      { kind: "practice", part: P5, title: "Practice: what happens to the spectrum",
        blocks: [
          Q("A recording is played at twice the speed. What happens to its spectrum?", [
            "it becomes two times narrower", "it becomes two times wider", "only its phase changes", "nothing changes",
          ], 1),
          Q("A protection signal reaches the far substation 5\u00a0ms later than it was sent. What changes in its spectrum?", [
            "only the amplitude spectrum", "only the phase spectrum", "both spectra", "nothing",
          ], 1),
        ] },

      /* ---------------- 6. Choosing a Fourier tool ---------------- */
      { kind: "concept", part: P6, title: "Four Fourier tools",
        blocks: [
          T("DTFT: discrete-time Fourier transform. DFT: discrete Fourier transform, computed quickly by the FFT (fast Fourier transform)."),
          TB(["Tool", "Signal", "Spectrum", "Used for"], [
            ["Fourier series", "periodic", "lines at $nf_0$", "harmonics of loads"],
            ["Fourier transform", "a pulse, not periodic", "a continuous curve", "pulses, messages, filters"],
            ["DTFT", "samples $x[n]$", "continuous, period $f_s$", "theory of digital filters"],
            ["DFT", "$N$\u00a0samples", "$N$ lines, period $f_s$", "instruments, computers"],
          ], { widths: [250, 280, 320, null], full: true }),
          T("Choose the Fourier series for a periodic signal, the Fourier transform for a single pulse or a message, and the DFT for measured samples."),
        ] },

      { kind: "practice", part: P6, title: "Practice: which statement is not true?",
        blocks: [
          Q("Which statement is NOT true?", [
            "The Fourier series of a periodic signal gives a line spectrum.", "The Fourier transform of a single pulse is a continuous curve.",
            "The Fourier transform of a pulse that is continuous in time repeats every $f_s$.", "The DTFT of samples repeats every $f_s$.",
          ], 2, { one: true }),
          Q("Which statement is NOT true?", [
            "The DFT of $N$\u00a0samples gives $N$ lines.", "The lines of the DFT are $1/T_w$ apart.",
            "A periodic signal has a continuous spectrum.", "The Fourier transform describes a periodic signal with impulses.",
          ], 2, { one: true }),
        ] },

      { kind: "concept", part: P6, title: "The FFT in instruments",
        blocks: [L([
          "A digital instrument records $N$\u00a0samples during a time window $T_w$. The FFT turns them into $N$ spectral lines.",
          "The lines are $\\Delta f = 1/T_w$ apart. This spacing is the <b>frequency resolution</b>.",
          "A power-quality analyser uses a window of 10\u00a0cycles of 50\u00a0Hz, which is 200\u00a0ms (the standard IEC 61000-4-7 of the International Electrotechnical Commission).",
          "Its lines are therefore 5\u00a0Hz apart, and every harmonic of 50\u00a0Hz falls exactly on a line.",
          "A longer window gives a finer resolution, but the display updates more slowly.",
        ])] },

      { kind: "example", part: P6, title: "Example: resolution of a power-quality analyser",
        top: [T("A power-quality analyser uses a window of 10\u00a0cycles of 50\u00a0Hz. Find the frequency resolution, and the line on which the third harmonic falls.")],
        blocks: [EX([
          ["Given", "a window of 10\u00a0cycles, $f_0 = 50$\u00a0Hz"],
          ["Find", "the window $T_w$, the resolution $\\Delta f$, and the line of 150\u00a0Hz"],
          ["Model", "$T_w = 10/f_0$ and $\\Delta f = 1/T_w$"],
          ["Solve", "$T_w = 10/50 = 0.2$\u00a0s, $\\Delta f = 1/0.2 = 5$\u00a0Hz. The third harmonic, 150\u00a0Hz, is on the line $150/5 = 30$."],
          ["Check", "The harmonic $n$ is on the line $10n$, so each harmonic is measured on its own line."],
        ])] },

      { kind: "example", part: P6, title: "More examples: frequency resolution",
        blocks: [EX([
          ["(a)", "A window of one cycle of 50\u00a0Hz, 20\u00a0ms, gives $\\Delta f = 1/0.02 = 50$\u00a0Hz: only the harmonics, with nothing between them."],
          ["(b)", "An FFT of 1024\u00a0samples taken at $f_s = 10.24$\u00a0kHz: $T_w = 1024/10\\,240 = 0.1$\u00a0s, so $\\Delta f = 10$\u00a0Hz."],
          ["(c)", "In a 60\u00a0Hz network, 12\u00a0cycles last $12/60 = 0.2$\u00a0s, so the lines are also 5\u00a0Hz apart, and 180\u00a0Hz is the line $180/5 = 36$."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P6, title: "Practice: frequency resolution",
        top: [T("An analyser must show a component at 50.5\u00a0Hz as a line separate from the 50\u00a0Hz line, so it needs a resolution of 0.5\u00a0Hz. Find the shortest window.")],
        answer: [EX([
          ["Given", "the resolution $\\Delta f = 0.5$\u00a0Hz"],
          ["Find", "the shortest window $T_w$"],
          ["Model", "$\\Delta f = 1/T_w$, so $T_w = 1/\\Delta f$"],
          ["Solve", "$T_w = 1/0.5 = 2$\u00a0s, which is $2 \\times 50 = 100$\u00a0cycles of 50\u00a0Hz"],
          ["Check", "The window is 10 times longer than the 200\u00a0ms of a power-quality analyser, so the display updates 10 times more slowly."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: window and resolution of an FFT",
        top: [T("An analyser takes 4096\u00a0samples at $f_s = 10.24$\u00a0kHz. Find the window, the frequency resolution, and the line on which 150\u00a0Hz falls.")],
        answer: [EX([
          ["Given", "$N = 4096$\u00a0samples, $f_s = 10.24$\u00a0kHz"],
          ["Find", "the window $T_w$, the resolution $\\Delta f$, and the line of 150\u00a0Hz"],
          ["Model", "$T_w = N/f_s$ and $\\Delta f = 1/T_w$"],
          ["Solve", "$T_w = 4096/10\\,240 = 0.4$\u00a0s, $\\Delta f = 1/0.4 = 2.5$\u00a0Hz; 150\u00a0Hz is the line $150/2.5 = 60$"],
          ["Check", "The window holds $0.4 \\times 50 = 20$\u00a0cycles of 50\u00a0Hz, so every harmonic of 50\u00a0Hz falls on a line."],
        ])] },

      { kind: "concept", part: P6, title: "Choosing an instrument",
        blocks: [
          TB(["Instrument", "Shows", "Strengths", "Limits"], [
            ["oscilloscope", "$x(t)$ against time", "shape, peaks, timing, short events", "small harmonics are hard to see"],
            ["spectrum analyser", "$|X(f)|$ in dB against frequency", "weak signals next to strong ones", "no phase; made for radio, not for 50\u00a0Hz"],
            ["power-quality analyser", "harmonics in %, and the THD","three phases; up to the harmonic 50; records for days", "only up to a few kHz"],
            ["FFT mode of an oscilloscope", "the DFT of the captured samples", "a quick look with one instrument", "less range than a spectrum analyser"],
          ], { widths: [250, 270, 310, null], full: true }),
          T("Choose the oscilloscope for the waveform, the spectrum analyser for radio signals, and the power-quality analyser for harmonics in a power system."),
        ] },

      { kind: "practice", part: P6, title: "Practice: choose an instrument",
        blocks: [
          Q("A transformer that feeds the computers of an office building runs hot, although its load is below the rating. Which instrument finds the cause?", [
            "an oscilloscope for a few cycles", "a spectrum analyser", "a power-quality analyser for a week", "a meter for the average current",
          ], 2),
          Q("The 450\u00a0MHz radio link of a SCADA (supervisory control and data acquisition) system loses data. A weak interfering signal near its channel is suspected. Which instrument shows it?", [
            "a power-quality analyser", "a spectrum analyser", "an oscilloscope", "a clamp meter",
          ], 1),
        ] },

      /* ---------------- 7. Modulation ---------------- */
      { kind: "concept", part: P7, title: "The modulation theorem",
        blocks: [
          T("A cosine is the sum of two complex exponentials at $+f_c$ and $-f_c$. Multiplication by a cosine therefore gives the <b>modulation theorem</b>:"),
          M("x(t)\\cos(2\\pi f_c t) \\;\\leftrightarrow\\; \\frac{1}{2}X(f - f_c) + \\frac{1}{2}X(f + f_c)"),
          L([
            "A <b>baseband</b> signal has its spectrum around $f = 0$. The multiplication by the carrier moves the spectrum to $\\pm f_c$: the result is a <b>bandpass</b> signal.",
            "Each copy has half the height of $X(f)$.",
            "A message with the bandwidth $W$ gives a bandpass signal from $f_c - W$ to $f_c + W$. The bandwidth becomes $2W$.",
          ]),
        ] },

      { kind: "visual", part: P7, title: "Moving a spectrum to the carrier frequency",
        blocks: [
          T("Top: $x(t) = m(t)\\cos(2\\pi f_c t)$. Bottom: the spectra $M(f)$ (dashed) and $X(f)$."),
          W("modShift", { fc: 5, W: 1 }),
        ] },

      { kind: "concept", part: P7, title: "The product modulator",
        blocks: [
          T("A product modulator multiplies the message $m(t)$ by the carrier $A\\cos(2\\pi f_c t)$:"),
          M("x(t) = A\\,m(t)\\cos(2\\pi f_c t) \\;\\leftrightarrow\\; X(f) = \\frac{A}{2}\\big[M(f - f_c) + M(f + f_c)\\big]"),
          L([
            "A line of $M(f)$ at $f_m$ appears at $f_c + f_m$ and $f_c - f_m$, and also at $-f_c + f_m$ and $-f_c - f_m$.",
            "The height of each line is multiplied by $A/2$.",
            "The lines above $f_c$ form the <b>upper sideband</b>. The lines below $f_c$ form the <b>lower sideband</b>. Chapter 4 uses these terms for AM (amplitude modulation).",
          ]),
        ] },

      { kind: "visual", part: P7, title: "The spectrum of a product modulator",
        blocks: [
          T("Top: the spectrum $M(f)$ of $m(t) = 4\\cos(2\\pi \\cdot 10t) + 2\\cos(2\\pi \\cdot 25t)$. Bottom: $X(f)$ with $A = 3$ and $f_c = 100$\u00a0Hz."),
          W("lineMod", { A: 3, fc: 100 }),
        ] },

      { kind: "example", part: P7, title: "Example: lines after a product modulator",
        top: [T("$m(t) = 4\\cos(2\\pi \\cdot 10t) + 2\\cos(2\\pi \\cdot 25t)$ is multiplied by the carrier $3\\cos(2\\pi \\cdot 100t)$. Find $X(f)$.")],
        blocks: [EX([
          ["Given", "$M(f)$: the lines 2 at $\\pm10$\u00a0Hz and 1 at $\\pm25$\u00a0Hz; $A = 3$, $f_c = 100$\u00a0Hz"],
          ["Find", "the frequencies and the heights of the lines of $X(f)$"],
          ["Model", "$X(f) = (A/2)[M(f - f_c) + M(f + f_c)]$, with $A/2 = 1.5$"],
          ["Solve", TB(["$f$ (Hz)", "\u00b175", "\u00b190", "\u00b1110", "\u00b1125"], [["height", "1.5", "3", "3", "1.5"]], { center: [1, 2, 3, 4], widths: [200, 140, 140, 140, 140] })],
          ["Check", "The lines at 90 and 110\u00a0Hz come from the line at 10\u00a0Hz. In time, $x(t)$ has the amplitudes 3, 6, 6 and 3 at 75, 90, 110 and 125\u00a0Hz."],
        ])] },

      { kind: "example", part: P7, title: "More examples: product modulator",
        blocks: [EX([
          ["(a)", "$M(f)$ has 4 at $\\pm5$\u00a0kHz, and $X(f)$ has 6 at $\\pm45$\u00a0kHz and $\\pm55$\u00a0kHz. So $f_c = (45 + 55)/2 = 50$\u00a0kHz, and $(A/2) \\times 4 = 6$ gives $A = 3$."],
          ["(b)", "$10\\cos(2000\\pi t)\\cos(8000\\pi t) = 5\\cos(2\\pi \\cdot 3000t) + 5\\cos(2\\pi \\cdot 5000t)$: the lines 2.5 at $\\pm3$\u00a0kHz and $\\pm5$\u00a0kHz. The highest frequency is 5\u00a0kHz."],
          ["(c)", "$\\cos^2(2\\pi \\cdot 50t)\\cos(2\\pi \\cdot 400t)$: $\\cos^2\\theta = 1/2 + \\cos(2\\theta)/2$ gives the lines 0.5 at 0 and 0.25 at $\\pm100$\u00a0Hz. After the carrier: 0.25 at $\\pm400$\u00a0Hz, and 0.125 at $\\pm300$\u00a0Hz and $\\pm500$\u00a0Hz."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P7, title: "Practice: find the carrier",
        top: [T("Top left: the two-sided spectrum of $m(t)$. Bottom left: the positive-frequency part of the spectrum of $x(t) = A\\,m(t)\\cos(2\\pi f_c t)$. Find $A$, $f_c$ and the bandwidth of $x(t)$.")],
        cols: [
          [W("specFig", { xlabel: "$f$ (kHz)", col: true, plots: [
            { name: "$M(f)$", w: 390, h: 190, x: [-4.4, 4.4], ticks: [-3, -1, 1, 3], ymax: 2.7, lines: [[-3, 1], [-1, 2], [1, 2], [3, 1]], cls: "1" },
            { name: "$X(f)$, $f > 0$", w: 390, h: 190, x: [15, 25], ticks: [15, 17, 19, 21, 23, 25], ymax: 6.5, lines: [[17, 2.5], [19, 5], [21, 5], [23, 2.5]], cls: "2" },
          ] })],
          [],
        ], colw: [4, 7], answerCol: 1,
        answer: [EX([
          ["Given", "the lines in the two figures"],
          ["Find", "$A$, $f_c$ and the bandwidth"],
          ["Model", "lines at $f_c \\pm f_m$, with $A/2$ times the heights of $M(f)$"],
          ["Solve", "$f_c = (19 + 21)/2 = 20$\u00a0kHz; $(A/2) \\times 2 = 5$, so $A = 5$; the band is 17 to 23\u00a0kHz, so the bandwidth is 6\u00a0kHz"],
          ["Check", "$20 \\pm 3$ gives 17 and 23\u00a0kHz: the outer lines."],
        ])] },

      { kind: "practice", part: P7, title: "Practice: lines after a product modulator",
        top: [T("$m(t) = 6\\cos(2\\pi \\cdot 3000t) + 2\\cos(2\\pi \\cdot 5000t)$ is multiplied by $2\\cos(2\\pi \\cdot 50\\,000t)$. Find the lines of $X(f)$ and the bandwidth.")],
        answer: [EX([
          ["Given", "$M(f)$: 3 at $\\pm3$\u00a0kHz and 1 at $\\pm5$\u00a0kHz; $A = 2$, $f_c = 50$\u00a0kHz"],
          ["Find", "the frequencies and the heights of the lines of $X(f)$, and the bandwidth"],
          ["Model", "$X(f) = (A/2)[M(f - f_c) + M(f + f_c)]$, with $A/2 = 1$"],
          ["Solve", "3 at $\\pm47$\u00a0kHz and $\\pm53$\u00a0kHz; 1 at $\\pm45$\u00a0kHz and $\\pm55$\u00a0kHz. The band is 45\u00a0kHz to 55\u00a0kHz, so the bandwidth is 10\u00a0kHz."],
          ["Check", "The bandwidth is $2W$, where $W = 5$\u00a0kHz is the highest frequency in $m(t)$."],
        ])] },

      { kind: "concept", part: P7, title: "Bandwidth of a modulated pulse",
        blocks: [L([
          "A rectangular pulse of the width $T$ has the first zeros of its spectrum at $\\pm1/T$.",
          "The modulation theorem moves this spectrum to $\\pm f_c$. The first zeros are then at $f_c - 1/T$ and $f_c + 1/T$.",
          "The <b>null-to-null bandwidth</b> of the modulated pulse is therefore $2/T$: twice the first-null bandwidth of the pulse.",
          "A carrier switched on and off by data at $R_b$ bit/s has pulses of $T = 1/R_b$, so $B = 2R_b$.",
        ])] },

      { kind: "example", part: P7, title: "Example: a pulse on a carrier",
        top: [T("A rectangular pulse of 5\u00a0V and 0.5\u00a0ms modulates a carrier at 100\u00a0kHz. Find the null-to-null bandwidth and the band that the signal uses.")],
        blocks: [EX([
          ["Given", "$T = 0.5\\ms$, $f_c = 100\\kHz$"],
          ["Find", "the null-to-null bandwidth $B$, and the band"],
          ["Model", "first zeros at $f_c \\pm 1/T$, so $B = 2/T$"],
          ["Solve", "$1/T = 1/0.0005 = 2$\u00a0kHz, $B = 2 \\times 2 = 4$\u00a0kHz; the band is 98\u00a0kHz to 102\u00a0kHz"],
          ["Check", "The height of 5\u00a0V does not change the bandwidth. Only the width of the pulse does."],
        ])] },

      { kind: "example", part: P7, title: "More examples: modulated pulses",
        blocks: [EX([
          ["(a)", "Pulses of 0.1\u00a0ms on a carrier at 1\u00a0MHz: $B = 2/0.0001 = 20$\u00a0kHz, from 990\u00a0kHz to 1010\u00a0kHz."],
          ["(b)", "The null-to-null bandwidth may be at most 50\u00a0kHz. The pulses must last at least $T = 2/50\\,000 = 40\\,\\mu$s."],
          ["(c)", "A message of 4\u00a0kHz multiplied by $\\cos(2\\pi \\cdot 100\\,000t)$ uses 96\u00a0kHz to 104\u00a0kHz: a bandwidth of $2W = 8$\u00a0kHz."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P7, title: "Practice: bandwidth of a telemetry radio",
        top: [T("The radio of a SCADA (supervisory control and data acquisition) system switches a 450\u00a0MHz carrier on and off with rectangular pulses at 9600\u00a0bit/s. Find the pulse width, the null-to-null bandwidth and the band.")],
        answer: [EX([
          ["Given", "$R_b = 9600$\u00a0bit/s, $f_c = 450$\u00a0MHz"],
          ["Find", "the pulse width $T$, the null-to-null bandwidth $B$, and the band"],
          ["Model", "$T = 1/R_b$ and $B = 2/T = 2R_b$"],
          ["Solve", "$T = 1/9600 = 104.2\\,\\mu$s, $B = 2 \\times 9600 = 19.2$\u00a0kHz, from 449.9904\u00a0MHz to 450.0096\u00a0MHz"],
          ["Check", "The band is narrow compared with the carrier frequency: 19.2\u00a0kHz at 450\u00a0MHz."],
        ])] },

      { kind: "practice", part: P7, title: "Practice: modulated pulses",
        blocks: [
          Q("Rectangular pulses 2\u00a0ms wide modulate a carrier. What is the null-to-null bandwidth?", [
            "0.5\u00a0kHz", "1\u00a0kHz", "2\u00a0kHz", "4\u00a0kHz",
          ], 1),
          Q("The null-to-null bandwidth of a modulated pulse must become half as large. What must change?", [
            "twice the carrier frequency", "half the carrier frequency", "twice the pulse width", "half the pulse width",
          ], 2),
        ] },

      { kind: "concept", part: P7, title: "Filtering in the frequency domain",
        blocks: [L([
          "A linear time-invariant (LTI) system, such as a filter, has the frequency response $H(f)$ of Chapter 2. $H(f)$ is the Fourier transform of the impulse response $h(t)$.",
          "The output spectrum is $Y(f) = H(f)\\,X(f)$: the amplitudes multiply, and the phases add.",
          "An <b>ideal low-pass filter</b> has $H(f) = 1$ for $|f| < B$, and $H(f) = 0$ outside. It keeps the part of the spectrum below the cutoff $B$.",
          "A passive harmonic filter in a factory gives a low-impedance path to one harmonic, such as 250\u00a0Hz, so that this current does not flow into the supply.",
        ])] },

      { kind: "concept", part: P7, title: "Coherent demodulation",
        blocks: [
          T("The receiver multiplies $x(t) = m(t)\\cos(2\\pi f_c t)$ by the same carrier:"),
          M(["v(t) = m(t)\\cos^2(2\\pi f_c t) = \\frac{1}{2}m(t) + \\frac{1}{2}m(t)\\cos(2\\pi\\, 2f_c t)",
            "V(f) = \\frac{1}{2}M(f) + \\frac{1}{4}M(f - 2f_c) + \\frac{1}{4}M(f + 2f_c)"]),
          L([
            "A low-pass filter with a cutoff between $W$ and $2f_c - W$ keeps only the part at $f = 0$. Its output is $m(t)/2$.",
            "The receiver carrier must have the same frequency and phase as the transmitter carrier. Chapter 4 shows what happens when it does not.",
          ]),
        ] },

      { kind: "visual", part: P7, title: "Modulation: the message moves to the carrier",
        blocks: [
          T("Left: the message spectrum $M(f)$, with $W = 1\\kHz$. Right: after the modulator with $f_c = 5\\kHz$, two copies of half the height at $\\pm f_c$. The axes are in kHz."),
          W("demod", { panels: [0, 1] }),
        ] },

      { kind: "visual", part: P7, title: "Demodulation: multiply again, then filter",
        blocks: [
          T("Left: after the second multiplier, copies at 0 and at $\\pm2f_c$. Right: the low-pass filter keeps only the copy at 0, which is $m(t)/2$."),
          W("demod", { panels: [2, 3] }),
        ] },

      { kind: "visual", part: P7, title: "Modulation and demodulation: all four spectra",
        blocks: [
          T("The spectra at the four points of the system, with $W = 1\\kHz$ and $f_c = 5\\kHz$. The frequency axes are in kHz."),
          W("demod"),
        ] },

      { kind: "example", part: P7, title: "Example: coherent demodulation",
        top: [T("$m(t) = 2\\cos(2\\pi \\cdot 1000t)$ is sent as $x(t) = m(t)\\cos(2\\pi \\cdot 20\\,000t)$. The receiver multiplies by the same carrier and uses an ideal low-pass filter.")],
        blocks: [EX([
          ["Given", "$m(t) = 2\\cos(2\\pi \\cdot 1000t)$, $f_c = 20\\kHz$, the cutoff $B = 5\\kHz$"],
          ["Find", "the lines of $V(f)$, and the output $y(t)$"],
          ["Model", "$v(t) = m(t)/2 + (m(t)/2)\\cos(2\\pi\\, 2f_c t)$, then the low-pass filter"],
          ["Solve", M(["v(t) = \\cos(2\\pi \\cdot 1000t) + 0.5\\cos(2\\pi \\cdot 39\\,000t) + 0.5\\cos(2\\pi \\cdot 41\\,000t)",
            "V(f):\\ 0.5 \\text{ at } {\\pm}1\\kHz, \\quad 0.25 \\text{ at } {\\pm}39\\kHz \\text{ and } {\\pm}41\\kHz",
            "y(t) = \\cos(2\\pi \\cdot 1000t)"])],
          ["Check", "$y(t) = m(t)/2$. The lines at 39\u00a0kHz and 41\u00a0kHz are far above the cutoff of 5\u00a0kHz."],
        ])] },

      { kind: "example", part: P7, title: "More examples: coherent demodulation",
        blocks: [EX([
          ["(a)", "$m(t) = 3\\cos(2\\pi \\cdot 500t)$ and $f_c = 10$\u00a0kHz: $v(t) = 1.5\\cos(2\\pi \\cdot 500t) + 0.75\\cos(2\\pi \\cdot 19\\,500t) + 0.75\\cos(2\\pi \\cdot 20\\,500t)$. The filter output is $1.5\\cos(2\\pi \\cdot 500t)$."],
          ["(b)", "$f_c = 50$\u00a0kHz and $W = 4$\u00a0kHz: the cutoff must lie between $W = 4$\u00a0kHz and $2f_c - W = 96$\u00a0kHz."],
          ["(c)", "$m(t) = 2\\cos(2\\pi \\cdot 1000t) + \\cos(2\\pi \\cdot 3000t)$, $f_c = 20$\u00a0kHz, cutoff 5\u00a0kHz: the output is $\\cos(2\\pi \\cdot 1000t) + 0.5\\cos(2\\pi \\cdot 3000t)$, which is $m(t)/2$."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P7, title: "Practice: choose the low-pass filter",
        blocks: [
          Q("Coherent demodulation uses $f_c = 100$\u00a0kHz for a message with $W = 5$\u00a0kHz. Which cutoff of the low-pass filter works?", [
            "2\u00a0kHz", "10\u00a0kHz", "200\u00a0kHz", "300\u00a0kHz",
          ], 1),
          Q("A signal has the lines 2 at $\\pm1$\u00a0kHz and 1 at $\\pm4$\u00a0kHz. It passes an ideal low-pass filter with the gain 3 and the cutoff 2.5\u00a0kHz. What is the output?", [
            "6 at $\\pm1$\u00a0kHz only", "2 at $\\pm1$\u00a0kHz and 1 at $\\pm4$\u00a0kHz", "6 at $\\pm1$\u00a0kHz and 3 at $\\pm4$\u00a0kHz", "3 at $\\pm4$\u00a0kHz only",
          ], 0),
        ] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P8, title: "Summary (1)",
        blocks: [L([
          "A periodic signal is a sum of harmonics at $nf_0$, with $f_0 = 1/T_0$. A square wave has only odd harmonics, with $A_n = 4A/(n\\pi)$.",
          "Non-linear loads, such as rectifiers, draw currents with harmonics. When the two half-cycles are mirror images, only odd harmonics are present.",
          "The power is the sum of the powers of the harmonics (Parseval). The THD compares the harmonics with the fundamental.",
          "Harmonic currents raise the RMS current and heat cables and transformers.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (2)",
        blocks: [L([
          "A single pulse has a continuous spectrum: its Fourier transform $X(f)$, in V/Hz.",
          "$A\\rect(t/\\tau) \\leftrightarrow A\\tau\\sinc(f\\tau)$: a narrow pulse has a wide spectrum. The first-null bandwidth is $1/\\tau$.",
          "Data at $R_b$ bit/s need $B = R_b$ with rectangular pulses, and only $R_b/2$ with sinc pulses.",
          "A sinusoid gives two impulses of half its amplitude at $\\pm f_0$. An impulse has a flat spectrum.",
          "A delay changes only the phase. Compression in time makes the spectrum wider. A filter multiplies the spectrum by $H(f)$.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (3)",
        blocks: [L([
          "The Fourier series suits periodic signals, the Fourier transform single pulses, and the DFT measured samples. Instruments compute the DFT with the FFT, with the resolution $1/T_w$.",
          "An oscilloscope shows the waveform, a spectrum analyser radio signals, and a power-quality analyser the harmonics of 50\u00a0Hz.",
          "Multiplication by $\\cos(2\\pi f_c t)$ moves the spectrum to $\\pm f_c$ with half the height. The bandwidth becomes $2W$, and a pulse of the width $T$ uses $2/T$ from null to null.",
          "Coherent demodulation multiplies by the carrier again and uses a low-pass filter. The output is $m(t)/2$.",
        ])] },

      { kind: "formulas", part: P8, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Square wave $\\pm A$", "$A_n = 4A/(n\\pi)$ at $nf_0$, for odd $n$"],
          ["RMS value (Parseval)", "$V_{\\mathrm{rms}}^2 = V_0^2 + V_1^2 + V_2^2 + \\dots$"],
          ["THD", "$\\mathrm{THD}^2 = (V_2^2 + V_3^2 + \\dots)/V_1^2$"],
          ["First-null bandwidth", "$B \\approx 1/\\tau$"],
          ["Data pulses", "rectangular: $B = R_b$; sinc: $B = R_b/2$"],
          ["Pulse on a carrier", "null-to-null $B = 2/T$"],
          ["Frequency resolution", "$\\Delta f = 1/T_w$"],
        ], { widths: [380, null], full: true })] },

      { kind: "formulas", part: P8, title: "Key formulas (2)",
        blocks: [
          T("<b>Fourier transform</b> and the <b>rectangular pulse</b>:"),
          M("X(f) = \\int_{-\\infty}^{\\infty} x(t)\\,e^{-j2\\pi f t}\\,dt, \\qquad A\\rect(t/\\tau) \\leftrightarrow A\\tau\\sinc(f\\tau) = \\frac{2A\\sin(\\omega\\tau/2)}{\\omega}"),
          T("<b>Cosine</b>, <b>modulation theorem</b> and <b>filtering</b>:"),
          M(["A\\cos(2\\pi f_0 t) \\leftrightarrow \\frac{A}{2}\\,\\delta(f - f_0) + \\frac{A}{2}\\,\\delta(f + f_0)",
            "x(t)\\cos(2\\pi f_c t) \\leftrightarrow \\frac{1}{2}X(f - f_c) + \\frac{1}{2}X(f + f_c), \\qquad Y(f) = H(f)\\,X(f)"]),
        ] },

      { kind: "terms", part: P8, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Harmonic", "a component at an integer multiple $nf_0$ of the fundamental"],
          ["Fourier series", "a periodic signal written as a sum of harmonics"],
          ["Non-linear load", "a load that draws a current that is not sinusoidal"],
          ["THD (total harmonic distortion)", "the RMS value of all harmonics divided by the fundamental"],
          ["Duty cycle", "the pulse width divided by the period, $\\tau/T_0$"],
          ["First-null bandwidth", "the band up to the first zero of the spectrum, $1/\\tau$ for a pulse"],
          ["Occupied bandwidth", "the band that holds 99\u00a0% of the power"],
        ], { widths: [330, null], full: true })] },

      { kind: "terms", part: P8, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["Fourier transform", "the spectrum $X(f)$ of a signal that is not periodic, in V/Hz"],
          ["DFT (discrete Fourier transform)", "$N$ spectral lines from $N$\u00a0samples, computed by the FFT"],
          ["Frequency resolution", "the spacing $1/T_w$ of the lines of the DFT"],
          ["Baseband signal", "a signal with its spectrum around $f = 0$"],
          ["Bandpass signal", "a signal with its spectrum around $\\pm f_c$"],
          ["Sideband", "the part of a modulated spectrum above or below $f_c$"],
          ["Coherent demodulation", "multiplication by the carrier, then a low-pass filter"],
        ], { widths: [330, null], full: true })] },

      { kind: "review", part: P8, title: "Review questions (1)",
        blocks: [
          Q("1. A 50\u00a0Hz current has only the harmonics 1, 3, 5 and 7. What do its two half-cycles look like?", ["mirror images of each other", "the same, with a DC value added", "one of them is zero", "they have different lengths"], 0),
          Q("2. A current has $I_1 = 40$\u00a0A and a THD of 75\u00a0%. What is its RMS value?", ["30\u00a0A", "40\u00a0A", "50\u00a0A", "70\u00a0A"], 2),
        ] },

      { kind: "review", part: P8, title: "Review questions (2)",
        blocks: [
          Q("3. Which statement is NOT true?", ["The Fourier series gives lines only at the harmonics.", "The Fourier transform of a pulse is continuous and does not repeat.", "The DTFT of a sequence of samples does not repeat in frequency.", "The DFT gives lines that repeat every $f_s$."], 2, { one: true }),
          Q("4. A rectangular pulse 0.25\u00a0ms wide modulates a carrier. What is the null-to-null bandwidth?", ["250\u00a0Hz", "4\u00a0kHz", "8\u00a0kHz", "500\u00a0kHz"], 2),
        ] },

      { kind: "review", part: P8, title: "Review questions (3)",
        blocks: [L([
          "Explain why a short pulse needs a wide bandwidth. Use $\\rect(t/\\tau) \\leftrightarrow \\tau\\sinc(f\\tau)$.",
          "Find the Fourier transform of $x(t) = \\sin(2\\pi f_c t) + \\cos(2\\pi f_c t)$.",
          "A power-quality analyser shows $I_1 = 20$\u00a0A, $I_3 = 12$\u00a0A and $I_5 = 9$\u00a0A. Find the THD.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "The spectrum is zero first at $f = 1/\\tau$, and most of the energy is below it. A smaller $\\tau$ moves this zero, and the energy, to higher frequencies.",
          "$\\cos$ gives $[\\delta(f - f_c) + \\delta(f + f_c)]/2$, $\\sin$ gives $[\\delta(f - f_c) - \\delta(f + f_c)]/(2j)$, and $1/(2j) = -j/2$. So $X(f) = (0.5 - j0.5)\\,\\delta(f - f_c) + (0.5 + j0.5)\\,\\delta(f + f_c)$.",
          "$I_3^2 + I_5^2 = 144 + 81 = 225 = 15^2$, so THD $= 15/20 = 75$\u00a0%.",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P8, title: "Homework (1)",
        blocks: [L([
          "A square wave switches between +12\u00a0V and \u221212\u00a0V at 400\u00a0Hz. Find the amplitudes and the frequencies of its first four nonzero harmonics.",
          "A six-pulse drive draws $I_1 = 80$\u00a0A, $I_5 = 24$\u00a0A, $I_7 = 16$\u00a0A, $I_{11} = 8$\u00a0A and $I_{13} = 6$\u00a0A. Find\u00a0the\u00a0THD and the RMS current.",
          "A source sends one of 128 messages every 3.5\u00a0ms. Find the bandwidth with rectangular pulses and with sinc pulses.",
        ], { ordered: true })],
        answer: [L([
          "$A_n = 4A/(n\\pi) = 48/(n\\pi)$: 15.3, 5.09, 3.06 and 2.18\u00a0V at 0.4, 1.2, 2 and 2.8\u00a0kHz",
          "$24^2 + 16^2 + 8^2 + 6^2 = 932 \\approx 30.5^2$, so THD $= 30.5/80 = 38.2$\u00a0%; $I_{\\mathrm{rms}}^2 = 6400 + 932$, so $I_{\\mathrm{rms}} = 85.6$\u00a0A",
          "$\\log_2 128 = 7$ bits, $R_b = 7/0.0035 = 2000$\u00a0bit/s; rectangular: $B = R_b = 2$\u00a0kHz; sinc: $B = R_b/2 = 1$\u00a0kHz",
        ], { ordered: true })] },

      { kind: "homework", part: P8, title: "Homework (2)",
        blocks: [L([
          "Find the Fourier transform of a pulse of 2\u00a0V and 0.1\u00a0ms, centred at $t = 0$, as $X(f)$ and as $X(\\omega)$. Give $X(0)$ and the first zero.",
          "$m(t) = 2\\cos(2\\pi \\cdot 2000t) + \\cos(2\\pi \\cdot 4000t)$ is multiplied by $4\\cos(2\\pi \\cdot 30\\,000t)$. Sketch $M(f)$ and $X(f)$, and give the bandwidth.",
          "An analyser must measure the harmonics of 50\u00a0Hz with lines 1\u00a0Hz apart. How long is the window, and how many cycles of 50\u00a0Hz does it hold?",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$X(f) = A\\tau\\sinc(f\\tau) = 2\\times10^{-4}\\sinc(10^{-4}f)$, $X(\\omega) = 4\\sin(0.00005\\omega)/\\omega$; $X(0) = 2 \\times 10^{-4}$\u00a0V/Hz; first zero at $1/\\tau = 10\\kHz$",
          "$M(f)$: 1 at $\\pm2\\kHz$, 0.5 at $\\pm4\\kHz$. With $A/2 = 2$, $X(f)$: 2 at $\\pm28$ and $\\pm32\\kHz$, 1 at $\\pm26$ and $\\pm34\\kHz$. Bandwidth $2W = 8\\kHz$.",
          "$T_w = 1/\\Delta f = 1/1 = 1$\u00a0s, which holds $1 \\times 50 = 50$\u00a0cycles",
        ], { ordered: true, start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (3)",
        blocks: [L([
          "A square wave has $V_{\\mathrm{rms}} = A$, and its fundamental has the amplitude $4A/\\pi$. Show that its THD is 48.3\u00a0%.",
          "A telemetry radio switches a 433\u00a0MHz carrier on and off with rectangular pulses at 4800\u00a0bit/s. Find the pulse width and the null-to-null bandwidth.",
        ], { ordered: true, start: 7 })],
        answer: [L([
          "$V_1 = 0.707 \\times 4A/\\pi = 0.900A$. The harmonics give $A^2 - (0.900A)^2 = 0.189A^2$, whose square root is $0.435A$. THD $= 0.435/0.900 = 48.3$\u00a0%.",
          "$T = 1/4800 = 208\\,\\mu$s, $B = 2/T = 2 \\times 4800 = 9.6$\u00a0kHz",
        ], { ordered: true, start: 7 })] },
    ],
  });
})();
