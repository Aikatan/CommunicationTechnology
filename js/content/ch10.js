/* Chapter 10 - Noise: Spectrum and Power */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Noise and its sources", P2 = "Random noise", P3 = "Power spectral density", P4 = "Thermal noise",
    P5 = "Signal-to-noise ratio", P6 = "Noise figure", P7 = "Cascaded stages", P8 = "Noise in modulated systems", P9 = "Chapter review";

  App.registerChapter({
    id: "10", week: 11, title: "Noise: Spectrum and Power",
    slides: [
      /* ---------------- 1. Noise and its sources ---------------- */
      { kind: "concept", part: P1, title: "Noise",
        blocks: [L([
          "<b>Noise</b> is an unwanted random signal that adds to the wanted signal. Its value at any instant cannot be predicted.",
          "Noise can be described only by its averages: its mean, its power and its spectrum.",
          "Noise is present even when no signal is sent. A filter cannot remove the noise inside the band of the wanted signal.",
          "The noise sets the smallest signal that a receiver can use. A weaker signal is lost in the noise.",
          "<b>Interference</b> is an unwanted signal from another transmitter. It is not random, and better filters or frequency planning can reduce it.",
        ])] },

      { kind: "concept", part: P1, title: "External noise",
        blocks: [L([
          "External noise comes into the receiver through the antenna.",
          "<b>Atmospheric noise</b> comes from lightning. It is strong below about 30 MHz.",
          "<b>Cosmic noise</b> comes from the sun and from the stars of our galaxy. It matters from about 20 MHz to about 1 GHz.",
          "<b>Man-made noise</b> comes from motors, car ignition systems, switching power supplies and power lines. It is strongest in cities.",
          "The antenna also receives thermal noise from the warm ground and the sky.",
        ])] },

      { kind: "concept", part: P1, title: "Internal noise",
        blocks: [L([
          "Internal noise is made inside the receiver by its resistors and transistors.",
          "<b>Thermal noise</b> comes from the random motion of electrons in every conductor. It grows with the temperature and the bandwidth.",
          "<b>Shot noise</b> comes from the current being a flow of single electrons. It appears where a current crosses a junction: in diodes, transistors and photodiodes.",
          "<b>Flicker noise</b> (1/f noise) has a power that falls with frequency. It matters only at low frequencies.",
          "In most radio receivers, the thermal noise of the first stage sets the noise level.",
        ])] },

      { kind: "practice", part: P1, title: "Practice: sources of noise",
        top: [T("Say whether each one is external noise, internal noise or interference, and name it.")],
        cols: [
          [TB(["Source"], [
            ["lightning in a storm far away"],
            ["the ignition of a car near the antenna"],
            ["electrons moving in a warm resistor"],
            ["current through a photodiode junction"],
            ["radio waves from the sun at 300 MHz"],
            ["an FM station on the next channel"],
          ], { full: true })],
          [],
        ], colw: [1, 1], answerCol: 1,
        answer: [TB(["Kind", "Name"], [
          ["external", "atmospheric noise"],
          ["external", "man-made noise"],
          ["internal", "thermal noise"],
          ["internal", "shot noise"],
          ["external", "cosmic noise"],
          ["interference", "not noise"],
        ], { full: true })] },

      /* ---------------- 2. Random noise ---------------- */
      { kind: "concept", part: P2, title: "Describing a noise voltage",
        blocks: [
          T("A noise voltage $n(t)$ is described by its averages over a long time:"),
          M("\\overline{n} = \\text{mean}, \\qquad \\overline{n^2} = \\text{mean-square value}, \\qquad \\sigma^2 = \\overline{n^2} - \\overline{n}^{\\,2}, \\qquad n_{\\text{rms}} = \\sqrt{\\overline{n^2}}"),
          L([
            "$\\sigma^2$ is the variance and $\\sigma$ is the standard deviation. Noise usually has zero mean, so $\\sigma = n_{\\text{rms}}$.",
            "The mean-square value is the power in 1 Ω. In a resistance $R$, the noise power is $P = n_{\\text{rms}}^2/R$.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "Gaussian noise",
        blocks: [
          T("Noise made by many small independent effects, such as the motion of many electrons, has a <b>Gaussian</b> (normal) distribution:"),
          M("p(n) = \\frac{1}{\\sqrt{2\\pi}\\,\\sigma}\\, e^{-n^2/2\\sigma^2}"),
          L([
            "$p(n)$ is the probability density. Values near zero are the most likely.",
            "The noise stays within $\\pm\\sigma$ for 68.3 % of the time, within $\\pm2\\sigma$ for 95.4 % and within $\\pm3\\sigma$ for 99.7 %.",
            "So the peaks of the noise are seldom larger than $3\\sigma$, three times the rms value.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Noise and its histogram",
        blocks: [
          T("Gaussian noise with the rms value $\\sigma$. The histogram on the right counts how often each value occurs, and the curve is $p(n)$."),
          W("noiseHist", { s: 1, k: 1 }),
        ] },

      { kind: "example", part: P2, title: "Example: noise power from the rms value",
        top: [T("A Gaussian noise voltage with zero mean has an rms value of 25 µV across 50 Ω. Find the noise power in W and in dBm, and the level that $|n|$ exceeds 0.3 % of the time.")],
        blocks: [EX([
          ["Given", "$n_{\\text{rms}} = 25$ µV, $R = 50$ Ω, Gaussian noise with zero mean"],
          ["Find", "$P$ in W and in dBm, and the level that $|n|$ exceeds 0.3 % of the time"],
          ["Model", "$P = n_{\\text{rms}}^2/R$ and $\\sigma = n_{\\text{rms}}$. The noise stays within $\\pm3\\sigma$ for 99.7 % of the time."],
          ["Solve", M(["P = \\frac{(25\\times10^{-6})^2}{50} = 1.25\\times10^{-11}\\W",
            "P_{\\mathrm{dBm}} = 10\\log_{10}\\frac{1.25\\times10^{-11}}{10^{-3}} = -79.0\\dBm, \\qquad 3\\sigma = 3 \\times 25 = 75\\ \\mu\\text{V}"])],
          ["Check", "100 % − 99.7 % = 0.3 %. Peaks above 75 µV are rare, but they occur."],
        ])] },

      { kind: "concept", part: P2, title: "Adding noise sources",
        blocks: [
          T("Two independent noise voltages $n_1$ and $n_2$ add in power, not in rms voltage:"),
          M("\\sigma^2 = \\sigma_1^2 + \\sigma_2^2, \\qquad \\sigma = \\sqrt{\\sigma_1^2 + \\sigma_2^2}"),
          L([
            "The two noises are independent, so the average of their product is zero. Only their powers add.",
            "Example: 3 µV rms and 4 µV rms give 5 µV rms (because $9 + 16 = 25$), not 7 µV.",
            "In the same way, a signal and an independent noise add in power. The total power is $S + N$.",
          ]),
        ] },

      { kind: "practice", part: P2, title: "Practice: random noise",
        blocks: [L([
          "A noise voltage has an rms value of 2 mV across 1 kΩ. Find the noise power in W and in dBm.",
          "Two independent noise sources of 6 µV rms and 8 µV rms act on the same 50 Ω load. Find the total rms voltage and the noise power.",
          "Gaussian noise has $\\sigma = 10$ mV. Find the fraction of the time that $|n| > 20$ mV.",
        ], { ordered: true })],
        answer: [L([
          "$P = (2\\times10^{-3})^2/1000 = 4\\times10^{-9}$ W $= -54.0$ dBm",
          "10 µV rms; $P = (10\\times10^{-6})^2/50 = 2\\times10^{-12}$ W $= -87.0$ dBm",
          "20 mV is $2\\sigma$, so $100 - 95.4 = 4.6$ % of the time",
        ], { ordered: true })] },

      /* ---------------- 3. Power spectral density ---------------- */
      { kind: "concept", part: P3, title: "Power spectral density",
        blocks: [
          T("The <b>power spectral density</b> (PSD) $S_n(f)$ is the noise power per hertz, in W/Hz. The noise power is the area under $S_n(f)$:"),
          M("N = \\int_{-\\infty}^{\\infty} S_n(f)\\, df"),
          L([
            "This is a two-sided PSD, with negative and positive frequencies, as in Chapter 3. Half of the power is at negative frequencies.",
            "A PSD has no phase. It shows how the power of the noise is spread over frequency.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "White noise",
        blocks: [
          T("<b>White noise</b> has the same PSD at all frequencies:"),
          M("S_n(f) = \\frac{N_0}{2}, \\qquad N = N_0B \\ \\ \\text{after an ideal filter of bandwidth } B"),
          L([
            "$N_0$ is the one-sided noise density in W/Hz. The two-sided density is $N_0/2$.",
            "An ideal low-pass filter of bandwidth $B$ passes $-B < f < B$, so the area is $2B \\times N_0/2 = N_0B$.",
            "The noise power grows in proportion to the bandwidth. Twice the bandwidth gives twice the noise power, 3 dB more.",
            "Thermal noise is white far above all radio frequencies, up to about 1 THz.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "White noise through a filter",
        blocks: [
          T("Top: the PSD after an ideal low-pass filter, with $N_0 = 4\\times10^{-21}$ W/Hz. The shaded area is $N$. Bottom: the noise at the filter output."),
          W("psdFilter", { mode: "ideal", b: 4 }),
        ] },

      { kind: "concept", part: P3, title: "Noise through a filter",
        blocks: [
          T("A filter with the frequency response $H(f)$ (Chapter 2) changes the PSD of the noise to"),
          M("S_{\\text{out}}(f) = |H(f)|^2\\, S_{\\text{in}}(f)"),
          L([
            "The <b>noise bandwidth</b> $B_N$ is the bandwidth of an ideal filter with the same gain that passes the same white-noise power.",
            "For white noise, $N = N_0B_N$. A real filter passes some noise above its 3 dB frequency, so $B_N$ is larger.",
            "An RC low-pass filter with the 3 dB frequency $f_c = 1/(2\\pi RC)$ has $B_N = \\pi f_c/2 = 1/(4RC)$.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "Noise bandwidth of an RC filter",
        blocks: [
          T("An RC low-pass filter with the 3 dB frequency $f_c$. The dashed rectangle of width $2B_N$ has the same area as the shaded PSD."),
          W("psdFilter", { mode: "rc", b: 3 }),
        ] },

      { kind: "example", part: P3, title: "Example: noise in a band-pass filter",
        top: [T("White noise with $N_0/2 = 5\\times10^{-12}$ W/Hz passes through an ideal band-pass filter from 10 MHz to 12 MHz. Find the output noise power.")],
        blocks: [EX([
          ["Given", "$N_0/2 = 5\\times10^{-12}$ W/Hz, pass band from 10 MHz to 12 MHz"],
          ["Find", "the noise power $N$"],
          ["Model", "The two-sided PSD has two pass bands of width $B = 2$ MHz, one at positive and one at negative frequencies: $N = 2B \\times N_0/2 = N_0B$."],
          ["Solve", M("N = 2 \\times (2\\times10^{6}) \\times (5\\times10^{-12}) = 2\\times10^{-5}\\W = 20\\ \\mu\\text{W} = -17.0\\dBm")],
          ["Check", "For white noise only the bandwidth matters, not the centre frequency. A low-pass filter of 2 MHz passes the same power."],
        ])] },

      { kind: "example", part: P3, title: "Example: noise bandwidth of an RC filter",
        top: [T("White noise with $N_0 = 4\\times10^{-21}$ W/Hz passes through an RC low-pass filter with $R = 1$ kΩ and $C = 10$ nF. Find $f_c$, $B_N$ and the output noise power.")],
        blocks: [EX([
          ["Given", "$N_0 = 4\\times10^{-21}$ W/Hz, $R = 1$ kΩ, $C = 10$ nF"],
          ["Find", "$f_c$, $B_N$ and $N$"],
          ["Model", "$f_c = 1/(2\\pi RC)$, $B_N = 1/(4RC)$ and $N = N_0B_N$"],
          ["Solve", M(["f_c = \\frac{1}{2\\pi \\times 10^3 \\times 10^{-8}} = 15.9\\kHz, \\qquad B_N = \\frac{1}{4 \\times 10^3 \\times 10^{-8}} = 25\\kHz",
            "N = 4\\times10^{-21} \\times 25\\,000 = 1.0\\times10^{-16}\\W = -130\\dBm"])],
          ["Check", "$B_N/f_c = 25/15.9 = 1.57 = \\pi/2$. The slow roll-off of the RC filter passes extra noise above $f_c$."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: power spectral density",
        blocks: [L([
          "White noise has $N_0 = 2\\times10^{-15}$ W/Hz. Find the noise power in a bandwidth of 5 kHz, in W and in dBm.",
          "The bandwidth of a receiver is doubled. Find the change of the noise power in dB.",
          "An RC low-pass filter has $f_c = 10$ kHz. Find its noise bandwidth.",
        ], { ordered: true })],
        answer: [L([
          "$N = 2\\times10^{-15} \\times 5000 = 10^{-11}$ W $= -80.0$ dBm",
          "The noise power doubles: +3 dB",
          "$B_N = \\pi \\times 10/2 = 15.7$ kHz",
        ], { ordered: true })] },

      /* ---------------- 4. Thermal noise ---------------- */
      { kind: "concept", part: P4, title: "Thermal noise",
        blocks: [
          T("A resistor $R$ at the temperature $T$ makes a random noise voltage $v_n$ on an open circuit:"),
          M("\\overline{v_n^2} = 4kTRB, \\qquad v_{n,\\text{rms}} = \\sqrt{4kTRB}"),
          L([
            "$k = 1.38\\times10^{-23}$ J/K is Boltzmann's constant.",
            "$T$ is the temperature in kelvin: 0 °C is 273 K. $B$ is the noise bandwidth in Hz.",
            "Thermal noise is white and Gaussian. It is also called <b>Johnson noise</b>.",
            "A noisy resistor is modelled as a noiseless resistor $R$ in series with the noise source $v_n$.",
          ]),
        ] },

      { kind: "concept", part: P4, title: "Available noise power",
        blocks: [
          T("When a noisy resistor drives a matched load ($R_L = R$), the load gets the <b>available noise power</b>"),
          M("N = \\frac{\\overline{v_n^2}}{4R} = kTB, \\qquad N_0 = kT"),
          L([
            "The available noise power does not depend on $R$. It depends only on the temperature and the bandwidth.",
            "At the standard temperature $T_0 = 290$ K: $kT_0 = 4.00\\times10^{-21}$ W/Hz $= -174$ dBm/Hz.",
            "In dBm: $N_{\\mathrm{dBm}} = -174 + 10\\log_{10}B$, with $B$ in Hz.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Noise floor and bandwidth",
        blocks: [
          T("The thermal noise power $N = kTB$ in dBm against the bandwidth. The dots mark common systems at $T_0 = 290$ K (dashed line)."),
          W("ktbLine", { b: 5.3, t: 290 }),
        ] },

      { kind: "example", part: P4, title: "Example: noise voltage of a resistor",
        top: [T("Find the rms thermal noise voltage of a 10 kΩ resistor at 27 °C in an audio bandwidth of 20 kHz.")],
        blocks: [EX([
          ["Given", "$R = 10$ kΩ, $T = 27 + 273 = 300$ K, $B = 20$ kHz"],
          ["Find", "$v_{n,\\text{rms}}$"],
          ["Model", "The mean-square voltage is $4kTRB$. The rms value is its square root."],
          ["Solve", M(["4kTRB = 4 \\times 1.38\\times10^{-23} \\times 300 \\times 10^4 \\times (2\\times10^4) = 3.31\\times10^{-12}\\ \\text{V}^2",
            "v_{n,\\text{rms}} = \\sqrt{3.31\\times10^{-12}} = 1.82\\ \\mu\\text{V}"])],
          ["Check", "An audio signal of 1 mV is $20\\log_{10}(1000/1.82) = 54.8$ dB above this noise. A larger $R$ gives a larger noise voltage."],
        ])] },

      { kind: "example", part: P4, title: "Example: noise floor of a receiver",
        top: [T("Find the thermal noise power at $T_0 = 290$ K in an FM broadcast channel of 200 kHz and in a Wi-Fi channel of 20 MHz.")],
        blocks: [EX([
          ["Given", "$T_0 = 290$ K, $B = 200$ kHz and $B = 20$ MHz"],
          ["Find", "$N$ in dBm for both channels"],
          ["Model", "$N_{\\mathrm{dBm}} = -174 + 10\\log_{10}B$"],
          ["Solve", M(["\\text{FM: } N = -174 + 10\\log_{10}(2\\times10^5) = -174 + 53.0 = -121.0\\dBm",
            "\\text{Wi-Fi: } N = -174 + 10\\log_{10}(2\\times10^7) = -174 + 73.0 = -101.0\\dBm"])],
          ["Check", "The Wi-Fi channel is 100 times wider, so its noise is 20 dB higher. In watts, $kT_0B = 4\\times10^{-21} \\times 2\\times10^5 = 8\\times10^{-16}$ W $= -121$ dBm."],
        ])] },

      { kind: "concept", part: P4, title: "Shot noise",
        blocks: [
          T("A DC current $I$ is a flow of single electrons that cross a junction at random times. This gives the <b>shot noise</b> current"),
          M("\\overline{i_n^2} = 2qIB, \\qquad q = 1.6\\times10^{-19}\\ \\text{C}"),
          L([
            "Shot noise is white and Gaussian, like thermal noise. Its power grows with the DC current.",
            "Example: $I = 1$ mA and $B = 1$ MHz give $i_{n,\\text{rms}} = 17.9$ nA.",
            "Shot noise is important in the photodiodes of optical fibre receivers (Chapter 13).",
          ]),
        ] },

      { kind: "practice", part: P4, title: "Practice: thermal noise",
        blocks: [L([
          "Find the rms noise voltage of a 100 kΩ resistor at 27 °C in a bandwidth of 10 kHz.",
          "The resistance is made 4 times larger. Find the change of the rms noise voltage.",
          "Find the thermal noise power at $T_0$ in an LTE channel of 20 MHz and in a bandwidth of 1 kHz, in dBm.",
        ], { ordered: true })],
        answer: [L([
          "$4kTRB = 1.656\\times10^{-11}$ V², so $v_{n,\\text{rms}} = 4.07$ µV",
          "The mean-square voltage is 4 times larger, so the rms voltage is 2 times larger.",
          "$-174 + 73.0 = -101.0$ dBm; $-174 + 30 = -144$ dBm",
        ], { ordered: true })] },

      /* ---------------- 5. Signal-to-noise ratio ---------------- */
      { kind: "concept", part: P5, title: "Signal-to-noise ratio",
        blocks: [
          T("The <b>signal-to-noise ratio</b> compares the signal power $S$ with the noise power $N$ at the same point (Chapter 1):"),
          M("\\SNR = \\frac{S}{N}, \\qquad \\SNR_{\\mathrm{dB}} = S_{\\mathrm{dBm}} - N_{\\mathrm{dBm}}"),
          L([
            "With both powers in dBm, the SNR in dB is their difference.",
            "Each system needs a minimum SNR. A simple BPSK link needs about 10 dB. Faster methods such as 64-QAM need more than 25 dB (Chapter 11).",
            "The noise grows with the bandwidth, so a receiver should not use more bandwidth than the signal needs.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "A signal in noise",
        blocks: [
          T("A sine wave with the power $S$ = 1 W (thick line) plus Gaussian noise. The slider sets the SNR."),
          W("snrScope", { snr: 10 }),
        ] },

      { kind: "example", part: P5, title: "Example: SNR at a receiver input",
        top: [T("An FM receiver with a bandwidth of 200 kHz at $T_0 = 290$ K receives a signal of −95 dBm. Find the SNR, assuming that the receiver adds no noise.")],
        blocks: [EX([
          ["Given", "$S = -95$ dBm, $B = 200$ kHz, $T_0 = 290$ K"],
          ["Find", "the SNR in dB"],
          ["Model", "$N_{\\mathrm{dBm}} = -174 + 10\\log_{10}B$ and $\\SNR_{\\mathrm{dB}} = S_{\\mathrm{dBm}} - N_{\\mathrm{dBm}}$"],
          ["Solve", M("N = -174 + 53.0 = -121.0\\dBm, \\qquad \\SNR = -95 - (-121.0) = 26.0\\dB")],
          ["Check", "26 dB is a power ratio of about 400. A real receiver adds its own noise, so its SNR is lower (Part 6)."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: SNR",
        blocks: [L([
          "A signal of −80 dBm arrives with a noise power of −104 dBm. Find the SNR in dB and as a ratio.",
          "A receiver with $B = 1$ MHz at $T_0$ receives −100 dBm. Find the SNR, assuming that the receiver adds no noise.",
          "The bandwidth of that receiver is reduced to 100 kHz, and the signal still fits in it. Find the new SNR.",
        ], { ordered: true })],
        answer: [L([
          "24 dB, a ratio of 251",
          "$N = -174 + 60 = -114$ dBm; $\\SNR = 14$ dB",
          "$N = -124$ dBm; $\\SNR = 24$ dB",
        ], { ordered: true })] },

      /* ---------------- 6. Noise figure ---------------- */
      { kind: "concept", part: P6, title: "Noise factor and noise figure",
        blocks: [
          T("Every real amplifier adds its own noise, so the SNR at its output is lower than at its input. The <b>noise factor</b> $F$ gives the drop:"),
          M("F = \\frac{\\SNR_{\\text{in}}}{\\SNR_{\\text{out}}}, \\qquad \\mathrm{NF} = 10\\log_{10}F = \\SNR_{\\text{in,dB}} - \\SNR_{\\text{out,dB}}"),
          L([
            "$F$ is defined with the input noise $kT_0B$, at $T_0 = 290$ K. NF is the <b>noise figure</b> in dB.",
            "A noiseless amplifier has $F = 1$ and NF = 0 dB. Low-noise amplifiers (LNAs) have a noise figure of 0.5 dB to 2 dB, and mixers have 6 dB to 12 dB.",
          ]),
        ] },

      { kind: "concept", part: P6, title: "Noise at the amplifier output",
        blocks: [
          T("An amplifier with the power gain $G$ and the noise factor $F$ gives the output noise"),
          M("N_{\\text{out}} = FGkT_0B = GkT_0B + (F - 1)GkT_0B"),
          L([
            "$GkT_0B$ is the amplified input noise. $(F - 1)GkT_0B$ is the noise added by the amplifier.",
            "In dBm: $N_{\\text{out}} = -174 + 10\\log_{10}B + \\mathrm{NF} + G_{\\mathrm{dB}}$.",
            "The signal gets only the gain: $S_{\\text{out}} = S_{\\text{in}} + G_{\\mathrm{dB}}$. So the SNR falls by NF.",
          ]),
        ] },

      { kind: "visual", part: P6, title: "Signal and noise through an amplifier",
        blocks: [
          T("The signal and the noise at the input and the output of an amplifier with $B$ = 1 MHz. The input noise is $kT_0B$ = −114 dBm."),
          W("ampNF", { g: 20, nf: 6 }),
        ] },

      { kind: "example", part: P6, title: "Example: an amplifier",
        top: [T("An amplifier with $G = 20$ dB and NF = 6 dB has an input SNR of 40 dB and the bandwidth $B = 1$ MHz. Find the output SNR and the output noise power.")],
        blocks: [EX([
          ["Given", "$G = 20$ dB, NF = 6 dB, $\\SNR_{\\text{in}} = 40$ dB, $B = 1$ MHz, input noise $kT_0B$"],
          ["Find", "$\\SNR_{\\text{out}}$ and $N_{\\text{out}}$"],
          ["Model", "$\\SNR_{\\text{out}} = \\SNR_{\\text{in}} - \\mathrm{NF}$ and $N_{\\text{out}} = -174 + 10\\log_{10}B + \\mathrm{NF} + G_{\\mathrm{dB}}$"],
          ["Solve", M(["\\SNR_{\\text{out}} = 40 - 6 = 34\\dB", "N_{\\text{out}} = -174 + 60 + 6 + 20 = -88\\dBm"])],
          ["Check", "A noiseless amplifier would give $-174 + 60 + 20 = -94$ dBm. The amplifier adds 6 dB to the output noise."],
        ])] },

      { kind: "concept", part: P6, title: "Noise temperature",
        blocks: [
          T("The added noise can also be given as the temperature of a resistor at the input that makes the same noise. This is the <b>noise temperature</b> $T_e$:"),
          M("T_e = (F - 1)T_0, \\qquad F = 1 + \\frac{T_e}{T_0}"),
          L([
            "$T_e$ is used for very low-noise receivers. An LNA with $T_e = 75$ K has $F = 1.26$, which is a noise figure of 1.0 dB.",
            "With an antenna of noise temperature $T_A$, the noise is $N = kT_{\\text{sys}}B$ with the <b>system noise temperature</b> $T_{\\text{sys}} = T_A + T_e$.",
            "A satellite dish that points at the cold sky has $T_A$ of about 50 K.",
          ]),
        ] },

      { kind: "concept", part: P6, title: "Lossy cables and attenuators",
        blocks: [L([
          "A cable, a filter or an attenuator with the loss $L$ (a ratio larger than 1) has the gain $G = 1/L$.",
          "At the temperature $T_0$, its noise factor is $F = L$. A loss of 3 dB is a noise figure of 3 dB.",
          "A lossy cable before the first amplifier adds its loss directly to the noise figure of the receiver (Part 7).",
          "A loss after an amplifier with a high gain changes the noise figure very little.",
        ])] },

      { kind: "example", part: P6, title: "Example: noise temperature and noise figure",
        top: [T("An LNA has $T_e = 75$ K. Find its $F$ and NF. Then find $T_e$ of an amplifier with NF = 3 dB.")],
        blocks: [EX([
          ["Given", "$T_e = 75$ K; NF = 3 dB; $T_0 = 290$ K"],
          ["Find", "$F$ and NF of the LNA; $T_e$ of the second amplifier"],
          ["Model", "$F = 1 + T_e/T_0$, $\\mathrm{NF} = 10\\log_{10}F$; $F = 10^{\\mathrm{NF}/10}$, $T_e = (F - 1)T_0$"],
          ["Solve", M(["F = 1 + \\frac{75}{290} = 1.259, \\qquad \\mathrm{NF} = 10\\log_{10}1.259 = 1.00\\dB",
            "F = 10^{0.3} = 1.995, \\qquad T_e = 0.995 \\times 290 = 289\\ \\text{K}"])],
          ["Check", "NF = 3 dB means that the amplifier adds as much noise as the input noise at 290 K, so $T_e \\approx T_0$."],
        ])] },

      { kind: "concept", part: P6, title: "Receiver sensitivity",
        blocks: [
          T("The <b>sensitivity</b> of a receiver is the smallest input signal that gives the required SNR at the detector:"),
          M("S_{\\min} = -174 + 10\\log_{10}B + \\mathrm{NF} + \\SNR_{\\min} \\quad (\\text{in dBm and dB})"),
          L([
            "The four terms are the noise density, the bandwidth, the noise of the receiver and the SNR that the detector needs.",
            "A lower noise figure or a narrower bandwidth gives a better sensitivity, that is, a lower $S_{\\min}$.",
          ]),
        ] },

      { kind: "example", part: P6, title: "Example: sensitivity of a Wi-Fi receiver",
        top: [T("A Wi-Fi receiver has $B = 20$ MHz and NF = 6 dB. Its detector needs an SNR of 10 dB. Find the sensitivity.")],
        blocks: [EX([
          ["Given", "$B = 20$ MHz, NF = 6 dB, $\\SNR_{\\min} = 10$ dB"],
          ["Find", "$S_{\\min}$ in dBm"],
          ["Model", "$S_{\\min} = -174 + 10\\log_{10}B + \\mathrm{NF} + \\SNR_{\\min}$"],
          ["Solve", M("S_{\\min} = -174 + 73.0 + 6 + 10 = -85.0\\dBm")],
          ["Check", "−85 dBm is $3.2\\times10^{-12}$ W. A faster rate that needs an SNR of 25 dB needs a signal of −70 dBm."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: noise figure",
        blocks: [L([
          "An amplifier has NF = 2 dB. Its input SNR is 30 dB. Find the output SNR.",
          "Find NF for $T_e = 35$ K, and $T_e$ for NF = 6 dB.",
          "An FM receiver has $B = 200$ kHz and NF = 8 dB, and needs an SNR of 12 dB. Find its sensitivity.",
        ], { ordered: true })],
        answer: [L([
          "$30 - 2 = 28$ dB",
          "$F = 1.121$, NF = 0.49 dB; $F = 3.981$, $T_e = 2.981 \\times 290 = 865$ K",
          "$-174 + 53.0 + 8 + 12 = -101.0$ dBm",
        ], { ordered: true })] },

      /* ---------------- 7. Cascaded stages ---------------- */
      { kind: "concept", part: P7, title: "Friis formula",
        blocks: [
          T("Stages in cascade with the gains $G_1, G_2, \\dots$ and the noise factors $F_1, F_2, \\dots$ (as ratios, not in dB) have the total noise factor"),
          M(["F = F_1 + \\frac{F_2 - 1}{G_1} + \\frac{F_3 - 1}{G_1G_2} + \\cdots",
            "T_e = T_{e1} + \\frac{T_{e2}}{G_1} + \\frac{T_{e3}}{G_1G_2} + \\cdots"]),
          L(["The noise of each stage is divided by the total gain of the stages before it."]),
        ] },

      { kind: "concept", part: P7, title: "The first stage sets the noise figure",
        blocks: [L([
          "When the first stage has a high gain, the noise of the later stages matters little. The total noise figure is close to the NF of the first stage.",
          "So a receiver starts with a <b>low-noise amplifier</b> (LNA): a stage with a low NF and a high gain.",
          "A lossy cable before the LNA has $G_1 < 1$. It adds its loss to the noise figure, and it makes the noise of the later stages larger.",
          "So the LNA is placed at the antenna: on the mast of a TV antenna, or in the LNB at the focus of a satellite dish.",
        ])] },

      { kind: "visual", part: P7, title: "Noise figure of a cascade",
        blocks: [
          T("The signal and the noise along a receiver with $B$ = 1 MHz. The receiver after the cable has a gain of 30 dB. The numbers give the SNR at the input and at the output."),
          W("cascade", { order: "lna", g: 20 }),
        ] },

      { kind: "example", part: P7, title: "Example: a three-stage receiver",
        top: [T("A receiver has an LNA ($G = 20$ dB, NF = 2 dB), a mixer ($G = 10$ dB, NF = 10 dB) and an IF amplifier ($G = 30$ dB, NF = 15 dB). Find the total noise figure.")],
        blocks: [EX([
          ["Given", "$G_1 = 100$, $F_1 = 1.585$; $G_2 = 10$, $F_2 = 10$; $F_3 = 31.62$"],
          ["Find", "$F$ and NF"],
          ["Model", "Friis formula, with the gains and the noise factors as ratios"],
          ["Solve", M(["F = 1.585 + \\frac{10 - 1}{100} + \\frac{31.62 - 1}{100 \\times 10} = 1.585 + 0.090 + 0.031 = 1.706",
            "\\mathrm{NF} = 10\\log_{10}1.706 = 2.32\\dB"])],
          ["Check", "The LNA alone gives 2 dB. The mixer and the IF amplifier add only 0.32 dB, because their noise is divided by the gain of the LNA."],
        ])] },

      { kind: "example", part: P7, title: "Example: where to put the LNA",
        top: [T("An antenna feeds a receiver (NF = 8 dB) through a cable with a loss of 4 dB. An LNA with $G = 20$ dB and NF = 1 dB can be put at the antenna or after the cable. Find the noise figure in both cases.")],
        blocks: [EX([
          ["Given", "cable: $G = 0.398$, $F = 2.512$; LNA: $G = 100$, $F = 1.259$; receiver: $F = 6.310$"],
          ["Find", "NF for LNA, cable, receiver and for cable, LNA, receiver"],
          ["Model", "Friis formula with the stages in each order"],
          ["Solve", M(["\\text{LNA first: } F = 1.259 + \\frac{2.512 - 1}{100} + \\frac{6.310 - 1}{100 \\times 0.398} = 1.407 \\;\\Rightarrow\\; \\mathrm{NF} = 1.48\\dB",
            "\\text{cable first: } F = 2.512 + \\frac{1.259 - 1}{0.398} + \\frac{6.310 - 1}{0.398 \\times 100} = 3.296 \\;\\Rightarrow\\; \\mathrm{NF} = 5.18\\dB"])],
          ["Check", "With the cable first, NF is about 5 dB: the cable loss of 4 dB plus the 1 dB of the LNA. The LNA at the antenna gives a 3.7 dB better sensitivity."],
        ])] },

      { kind: "example", part: P7, title: "Example: system noise temperature",
        top: [T("A satellite receiver has an antenna with $T_A = 50$ K, an LNB with $T_e = 60$ K and $G = 50$ dB, and a receiver with $T_e = 1000$ K. Find $T_{\\text{sys}}$ and the noise power in 30 MHz.")],
        blocks: [EX([
          ["Given", "$T_A = 50$ K; $T_{e1} = 60$ K, $G_1 = 10^5$; $T_{e2} = 1000$ K; $B = 30$ MHz"],
          ["Find", "$T_{\\text{sys}}$ and $N$"],
          ["Model", "$T_{\\text{sys}} = T_A + T_{e1} + T_{e2}/G_1$ and $N = kT_{\\text{sys}}B$"],
          ["Solve", M(["T_{\\text{sys}} = 50 + 60 + \\frac{1000}{10^5} = 110\\ \\text{K}",
            "N = 1.38\\times10^{-23} \\times 110 \\times (3\\times10^7) = 4.55\\times10^{-14}\\W = -103.4\\dBm"])],
          ["Check", "The receiver adds only 0.01 K. At 290 K, the noise in 30 MHz would be −99.2 dBm, which is 4.2 dB more."],
        ])] },

      { kind: "practice", part: P7, title: "Practice: cascaded stages",
        blocks: [L([
          "Two stages: $G_1 = 10$ dB and $\\mathrm{NF}_1 = 3$ dB, then $\\mathrm{NF}_2 = 10$ dB. Find the total noise figure.",
          "Repeat question 1 with $G_1 = 20$ dB.",
          "Find $T_e$ of a cascade: $T_{e1} = 50$ K and $G_1 = 20$ dB; $T_{e2} = 500$ K and $G_2 = 10$ dB; $T_{e3} = 2000$ K.",
        ], { ordered: true })],
        answer: [L([
          "$F = 1.995 + 9/10 = 2.895$, NF = 4.62 dB",
          "$F = 1.995 + 9/100 = 2.085$, NF = 3.19 dB",
          "$T_e = 50 + 500/100 + 2000/1000 = 57$ K",
        ], { ordered: true })] },

      /* ---------------- 8. Noise in modulated systems ---------------- */
      { kind: "concept", part: P8, title: "Comparing modulation methods in noise",
        blocks: [
          T("To compare methods, use the same received power $S_R$, the same message bandwidth $W$ and the same noise density $N_0$. The reference is"),
          M("\\gamma = \\frac{S_R}{N_0W}"),
          L([
            "$\\gamma$ is the SNR of a baseband system that sends the message without modulation.",
            "Each method gives a detected SNR $(S/N)_D$ at the output of its demodulator. The results are compared with $\\gamma$.",
          ]),
        ] },

      { kind: "concept", part: P8, title: "Detected SNR of AM, DSB, SSB and FM",
        blocks: [
          TB(["Method", "Bandwidth", "$(S/N)_D$, tone message", "Detector"], [
            ["DSB-SC", "$2W$", "$\\gamma$", "coherent"],
            ["SSB", "$W$", "$\\gamma$", "coherent"],
            ["AM", "$2W$", "$\\eta\\gamma \\le \\gamma/3$", "envelope"],
            ["FM", "$2(\\beta + 1)W$", "$1.5\\beta^2\\gamma$", "discriminator"],
          ], { widths: [180, 280, 380, 280], full: true }),
          L([
            "DSB and SSB are as good as baseband. AM loses at least 4.8 dB, because the carrier has no message ($\\eta$ is the efficiency of Chapter 6).",
            "FM uses more bandwidth to give a better SNR. Doubling $\\beta$ gives 6 dB more.",
          ]),
        ] },

      { kind: "concept", part: P8, title: "The FM threshold",
        blocks: [L([
          "The FM result $1.5\\beta^2\\gamma$ holds only when the carrier is well above the noise in the FM bandwidth $B_T$.",
          "The <b>threshold</b> is at a carrier-to-noise ratio $S_R/(N_0B_T)$ of about 10 dB (Chapter 7). With $B_T = 2(\\beta + 1)W$, this is $\\gamma_{\\text{th}} \\approx 20(\\beta + 1)$.",
          "Below the threshold, the detected SNR falls quickly. A larger $\\beta$ gives more SNR, but it also raises the threshold.",
          "The noise at the FM output grows with $f^2$ (Chapter 7). Pre-emphasis and de-emphasis reduce it further.",
        ])] },

      { kind: "visual", part: P8, title: "Detected SNR against γ",
        blocks: [
          T("The detected SNR against $\\gamma$ for a tone message. The dot marks the FM threshold. Below it, the FM curve falls quickly."),
          W("modSnr", { beta: 5 }),
        ] },

      { kind: "example", part: P8, title: "Example: AM and FM in noise",
        top: [T("A message with $W = 15$ kHz arrives with $\\gamma = 40$ dB. Find $(S/N)_D$ and the bandwidth for AM with $\\mu = 1$ and for FM with $\\beta = 5$ (tone message).")],
        blocks: [EX([
          ["Given", "$\\gamma = 40$ dB, $W = 15$ kHz; AM with $\\mu = 1$; FM with $\\beta = 5$"],
          ["Find", "$(S/N)_D$ and $B_T$ for AM and for FM"],
          ["Model", "AM: $\\eta\\gamma$ with $\\eta = 1/3$, $B_T = 2W$. FM: $1.5\\beta^2\\gamma$, $B_T = 2(\\beta + 1)W$, if $\\gamma > 20(\\beta + 1)$."],
          ["Solve", M(["\\text{AM: } 40 + 10\\log_{10}\\tfrac{1}{3} = 40 - 4.8 = 35.2\\dB, \\qquad B_T = 30\\kHz",
            "\\text{FM: } 40 + 10\\log_{10}(1.5 \\times 25) = 40 + 15.7 = 55.7\\dB, \\qquad B_T = 180\\kHz"])],
          ["Check", "$\\gamma_{\\text{th}} = 20 \\times 6 = 120$, which is 20.8 dB < 40 dB, so the FM result holds. FM gives 20.5 dB more SNR with 6 times the bandwidth."],
        ])] },

      { kind: "concept", part: P8, title: "Digital systems: energy per bit",
        blocks: [
          T("A digital system is compared by the energy per bit $E_b$ divided by the noise density $N_0$:"),
          M("E_b = \\frac{S}{R_b}, \\qquad \\frac{E_b}{N_0} = \\frac{S}{N_0R_b} = \\SNR \\times \\frac{B}{R_b}"),
          L([
            "$R_b$ is the bit rate. $E_b/N_0$ does not depend on the receiver bandwidth, so it compares systems with different bandwidths.",
            "With a receiver noise figure NF, $N_0 = kT_0F$, which is $-174 + \\mathrm{NF}$ dBm/Hz.",
            "The bit error rate falls as $E_b/N_0$ grows (Chapter 11).",
          ]),
        ] },

      { kind: "example", part: P8, title: "Example: energy per bit of a link",
        top: [T("A receiver with NF = 3 dB gets a signal of −100 dBm at the bit rate $R_b = 1$ Mbit/s. Find $E_b/N_0$.")],
        blocks: [EX([
          ["Given", "$S = -100$ dBm, $R_b = 10^6$ bit/s, NF = 3 dB"],
          ["Find", "$E_b/N_0$ in dB"],
          ["Model", "$N_0 = -174 + \\mathrm{NF}$ in dBm/Hz. In dB, $E_b/N_0 = S - N_0 - 10\\log_{10}R_b$."],
          ["Solve", M(["N_0 = -174 + 3 = -171\\ \\text{dBm/Hz}",
            "\\frac{E_b}{N_0} = -100 - (-171) - 10\\log_{10}10^6 = -100 + 171 - 60 = 11\\dB"])],
          ["Check", "In the bandwidth $B = R_b = 1$ MHz, $N = -171 + 60 = -111$ dBm, so the SNR is also 11 dB."],
        ])] },

      { kind: "practice", part: P8, title: "Practice: noise in modulated systems",
        blocks: [L([
          "$\\gamma = 30$ dB. Find $(S/N)_D$ for SSB, for AM with $\\mu = 0.5$ and for FM with $\\beta = 3$ (tone message).",
          "Find the FM threshold $\\gamma_{\\text{th}}$ in dB for $\\beta = 2$ and for $\\beta = 10$.",
          "A link has an SNR of 10 dB in $B = 2$ MHz at $R_b = 4$ Mbit/s. Find $E_b/N_0$.",
        ], { ordered: true })],
        answer: [L([
          "SSB: 30 dB; AM: $\\eta = 0.111$, $30 - 9.5 = 20.5$ dB; FM: $30 + 10\\log_{10}13.5 = 41.3$ dB (threshold 19.0 dB)",
          "$\\beta = 2$: 60, which is 17.8 dB; $\\beta = 10$: 220, which is 23.4 dB",
          "$10 + 10\\log_{10}(2/4) = 7.0$ dB",
        ], { ordered: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P9, title: "Summary (1)",
        blocks: [L([
          "Noise is a random signal that adds to the wanted signal. It is described by its mean, its power and its PSD.",
          "Thermal noise is Gaussian and white. Independent noise sources add in power: $\\sigma^2 = \\sigma_1^2 + \\sigma_2^2$.",
          "White noise has $S_n(f) = N_0/2$. After a filter with the noise bandwidth $B$, the noise power is $N = N_0B$.",
          "A resistor makes the mean-square noise voltage $4kTRB$. The available noise power is $N = kTB$, which is −174 dBm/Hz at 290 K.",
          "$\\SNR_{\\mathrm{dB}} = S_{\\mathrm{dBm}} - N_{\\mathrm{dBm}}$.",
        ])] },

      { kind: "summary", part: P9, title: "Summary (2)",
        blocks: [L([
          "The noise factor is $F = \\SNR_{\\text{in}}/\\SNR_{\\text{out}}$, and the noise figure is NF $= 10\\log_{10}F$. $T_e = (F - 1)T_0$.",
          "Sensitivity: $S_{\\min} = -174 + 10\\log_{10}B + \\mathrm{NF} + \\SNR_{\\min}$, in dBm and dB.",
          "Friis: $F = F_1 + (F_2 - 1)/G_1 + \\cdots$. The first stage sets the noise figure, so the LNA goes first.",
          "DSB and SSB give $(S/N)_D = \\gamma$, AM gives at most $\\gamma/3$, and FM gives $1.5\\beta^2\\gamma$ above the threshold.",
          "Digital systems are compared by $E_b/N_0 = S/(N_0R_b)$.",
        ])] },

      { kind: "formulas", part: P9, title: "Key formulas",
        blocks: [TB(["Quantity", "Formula"], [
          ["Independent noises", "$\\sigma^2 = \\sigma_1^2 + \\sigma_2^2$"],
          ["White noise", "$S_n(f) = N_0/2$, $N = N_0B$"],
          ["Thermal noise", "mean-square voltage $4kTRB$, $N = kTB$"],
          ["Noise floor", "$N_{\\mathrm{dBm}} = -174 + 10\\log_{10}B$"],
          ["Noise figure", "$\\mathrm{NF} = 10\\log_{10}F$, $T_e = (F - 1)T_0$"],
          ["Friis", "$F = F_1 + (F_2 - 1)/G_1 + (F_3 - 1)/(G_1G_2)$"],
          ["Modulated systems", "$\\gamma = S_R/(N_0W)$, $E_b/N_0 = S/(N_0R_b)$"],
        ], { widths: [300, null], full: true })] },

      { kind: "terms", part: P9, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["White noise", "noise with the same PSD at all frequencies"],
          ["PSD", "the noise power per hertz, in W/Hz"],
          ["Noise bandwidth", "the width of an ideal filter that passes the same noise power"],
          ["Noise figure", "the drop of the SNR through a stage, in dB"],
          ["Noise temperature", "the added noise given as a temperature at the input"],
          ["Sensitivity", "the smallest input signal that gives the required SNR"],
          ["LNA", "a low-noise amplifier, the first stage of a receiver"],
        ], { widths: [300, null], full: true })] },

      { kind: "review", part: P9, title: "Review questions (1)",
        blocks: [
          Q("1. The thermal noise power in a bandwidth of 1 MHz at 290 K is about", ["−174 dBm", "−144 dBm", "−114 dBm", "−84 dBm"], 2),
          Q("2. Two independent noise voltages of 3 µV rms and 4 µV rms add to", ["1 µV rms", "5 µV rms", "7 µV rms", "12 µV rms"], 1),
        ] },

      { kind: "review", part: P9, title: "Review questions (2)",
        blocks: [
          Q("3. An amplifier with NF = 4 dB has an input SNR of 30 dB. The output SNR is", ["7.5 dB", "26 dB", "30 dB", "34 dB"], 1),
          Q("4. The noise figure of a receiver depends most on", ["the first stage", "the stage with the highest gain", "the last stage", "the stage with the highest NF"], 0),
        ] },

      { kind: "review", part: P9, title: "Review questions (3)",
        blocks: [L([
          "Explain why a receiver should not use more bandwidth than the signal needs.",
          "An LNA with $G = 10$ dB and NF = 2 dB is followed by a receiver with NF = 10 dB. Find the total noise figure.",
          "White noise with $N_0 = 10^{-20}$ W/Hz passes through an ideal low-pass filter of 1 MHz. Find the noise power in W and in dBm.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "The noise power $N = kTB$ grows with the bandwidth. Extra bandwidth adds noise but no signal, so the SNR falls.",
          "$F = 1.585 + 9/10 = 2.485$, NF = 3.95 dB",
          "$N = 10^{-20} \\times 10^6 = 10^{-14}$ W $= -110$ dBm",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P9, title: "Homework (1)",
        blocks: [L([
          "Find the rms thermal noise voltage of a 2 kΩ resistor at 50 °C in a bandwidth of 1 MHz.",
          "A TV receiver has $B = 6$ MHz and NF = 7 dB, and needs an SNR of 20 dB. Find its sensitivity in dBm.",
          "Find the noise figure of an amplifier with $T_e = 100$ K, and $T_e$ of an amplifier with NF = 2 dB.",
        ], { ordered: true })],
        answer: [L([
          "$T = 323$ K; $v_{n,\\text{rms}} = 5.97$ µV",
          "$-174 + 67.8 + 7 + 20 = -79.2$ dBm",
          "$F = 1.345$, NF = 1.29 dB; $F = 1.585$, $T_e = 170$ K",
        ], { ordered: true })] },

      { kind: "homework", part: P9, title: "Homework (2)",
        blocks: [L([
          "A receiver has an LNA ($G = 15$ dB, NF = 1.5 dB), a mixer (loss 7 dB, NF = 7 dB) and an IF amplifier ($G = 40$ dB, NF = 12 dB). Find the total noise figure.",
          "$\\gamma = 20$ dB. Compare FM with $\\beta = 2$ and $\\beta = 5$ (tone message), and explain which one works better.",
          "A link needs $E_b/N_0 = 10$ dB at $R_b = 100$ kbit/s. The receiver has NF = 5 dB. Find the smallest received power in dBm.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$F = 1.413 + 0.127 + 2.353 = 3.893$, NF = 5.90 dB. The IF term is the largest: the mixer loss cancels much of the LNA gain.",
          "$\\beta = 2$: $\\gamma_{\\text{th}}$ = 17.8 dB < 20 dB, so $(S/N)_D = 27.8$ dB. $\\beta = 5$: $\\gamma_{\\text{th}}$ = 20.8 dB > 20 dB, below the threshold. $\\beta = 2$ works better.",
          "$S_{\\min} = 10 + (-174 + 5) + 50 = -109$ dBm",
        ], { ordered: true, start: 4 })] },
    ],
  });
})();
