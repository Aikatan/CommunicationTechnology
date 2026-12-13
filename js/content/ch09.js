/* Chapter 9 - Noise and Digital Modulation */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  // noise: the old Chapter 9, to be cut to one short section
  const PN1 = "Noise", PN2 = PN1, PN3 = PN1, PN4 = PN1, PN5 = PN1, PN6 = PN1, PN7 = PN1, PN8 = PN1, PN9 = "Noise review (old Chapter 9)";
  // digital modulation: the old Chapter 10
  const P1 = "Bits and symbols", P2 = "Binary keying", P3 = "Constellations", P4 = "Pulse shaping and bandwidth",
    P5 = "Detection and bit errors", P6 = "Coherent and noncoherent detection", P7 = "Modulation in real systems", P8 = "Chapter review";

  App.registerChapter({
    id: "09", week: 10, title: "Noise and Digital Modulation",
    slides: [
      /* ---------------- 1. Noise and its sources ---------------- */
      { kind: "concept", part: PN1, title: "Noise",
        blocks: [L([
          "<b>Noise</b> is an unwanted random signal that adds to the wanted signal. Its value at any instant cannot be predicted.",
          "Noise can be described only by its averages: its mean, its power and its spectrum.",
          "Noise is present even when no signal is sent. A filter cannot remove the noise inside the band of the wanted signal.",
          "The noise sets the smallest signal that a receiver can use. A weaker signal is lost in the noise.",
          "<b>Interference</b> is an unwanted signal from another transmitter. It is not random, and better filters or frequency planning can reduce it.",
        ])] },

      { kind: "concept", part: PN1, title: "External noise",
        blocks: [L([
          "External noise comes into the receiver through the antenna.",
          "<b>Atmospheric noise</b> comes from lightning. It is strong below about 30 MHz.",
          "<b>Cosmic noise</b> comes from the sun and from the stars of our galaxy. It matters from about 20 MHz to about 1 GHz.",
          "<b>Man-made noise</b> comes from motors, car ignition systems, switching power supplies and power lines. It is strongest in cities.",
          "The antenna also receives thermal noise from the warm ground and the sky.",
        ])] },

      { kind: "concept", part: PN1, title: "Internal noise",
        blocks: [L([
          "Internal noise is made inside the receiver by its resistors and transistors.",
          "<b>Thermal noise</b> comes from the random motion of electrons in every conductor. It grows with the temperature and the bandwidth.",
          "<b>Shot noise</b> comes from the current being a flow of single electrons. It appears where a current crosses a junction: in diodes, transistors and photodiodes.",
          "<b>Flicker noise</b> (1/f noise) has a power that falls with frequency. It matters only at low frequencies.",
          "In most radio receivers, the thermal noise of the first stage sets the noise level.",
        ])] },

      { kind: "practice", part: PN1, title: "Practice: sources of noise",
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
      { kind: "concept", part: PN2, title: "Describing a noise voltage",
        blocks: [
          T("A noise voltage $n(t)$ is described by its averages over a long time:"),
          M("\\overline{n} = \\text{mean}, \\qquad \\overline{n^2} = \\text{mean-square value}, \\qquad \\sigma^2 = \\overline{n^2} - \\overline{n}^{\\,2}, \\qquad n_{\\text{rms}} = \\sqrt{\\overline{n^2}}"),
          L([
            "$\\sigma^2$ is the variance and $\\sigma$ is the standard deviation. Noise usually has zero mean, so $\\sigma = n_{\\text{rms}}$.",
            "The mean-square value is the power in 1 Ω. In a resistance $R$, the noise power is $P = n_{\\text{rms}}^2/R$.",
          ]),
        ] },

      { kind: "concept", part: PN2, title: "Gaussian noise",
        blocks: [
          T("Noise made by many small independent effects, such as the motion of many electrons, has a <b>Gaussian</b> (normal) distribution:"),
          M("p(n) = \\frac{1}{\\sqrt{2\\pi}\\,\\sigma}\\, e^{-n^2/2\\sigma^2}"),
          L([
            "$p(n)$ is the probability density. Values near zero are the most likely.",
            "The noise stays within $\\pm\\sigma$ for 68.3 % of the time, within $\\pm2\\sigma$ for 95.4 % and within $\\pm3\\sigma$ for 99.7 %.",
            "So the peaks of the noise are seldom larger than $3\\sigma$, three times the rms value.",
          ]),
        ] },

      { kind: "visual", part: PN2, title: "Noise and its histogram",
        blocks: [
          T("Gaussian noise with the rms value $\\sigma$. The histogram on the right counts how often each value occurs, and the curve is $p(n)$."),
          W("noiseHist", { s: 1, k: 1 }),
        ] },

      { kind: "example", part: PN2, title: "Example: noise power from the rms value",
        top: [T("A Gaussian noise voltage with zero mean has an rms value of 25 µV across 50 Ω. Find the noise power in W and in dBm, and the level that $|n|$ exceeds 0.3 % of the time.")],
        blocks: [EX([
          ["Given", "$n_{\\text{rms}} = 25$ µV, $R = 50$ Ω, Gaussian noise with zero mean"],
          ["Find", "$P$ in W and in dBm, and the level that $|n|$ exceeds 0.3 % of the time"],
          ["Model", "$P = n_{\\text{rms}}^2/R$ and $\\sigma = n_{\\text{rms}}$. The noise stays within $\\pm3\\sigma$ for 99.7 % of the time."],
          ["Solve", M(["P = \\frac{(25\\times10^{-6})^2}{50} = 1.25\\times10^{-11}\\W",
            "P_{\\mathrm{dBm}} = 10\\log_{10}\\frac{1.25\\times10^{-11}}{10^{-3}} = -79.0\\dBm, \\qquad 3\\sigma = 3 \\times 25 = 75\\ \\mu\\text{V}"])],
          ["Check", "100 % − 99.7 % = 0.3 %. Peaks above 75 µV are rare, but they occur."],
        ])] },

      { kind: "concept", part: PN2, title: "Adding noise sources",
        blocks: [
          T("Two independent noise voltages $n_1$ and $n_2$ add in power, not in rms voltage:"),
          M("\\sigma^2 = \\sigma_1^2 + \\sigma_2^2, \\qquad \\sigma = \\sqrt{\\sigma_1^2 + \\sigma_2^2}"),
          L([
            "The two noises are independent, so the average of their product is zero. Only their powers add.",
            "Example: 3 µV rms and 4 µV rms give 5 µV rms (because $9 + 16 = 25$), not 7 µV.",
            "In the same way, a signal and an independent noise add in power. The total power is $S + N$.",
          ]),
        ] },

      { kind: "practice", part: PN2, title: "Practice: random noise",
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
      { kind: "concept", part: PN3, title: "Power spectral density",
        blocks: [
          T("The <b>power spectral density</b> (PSD) $S_n(f)$ is the noise power per hertz, in W/Hz. The noise power is the area under $S_n(f)$:"),
          M("N = \\int_{-\\infty}^{\\infty} S_n(f)\\, df"),
          L([
            "This is a two-sided PSD, with negative and positive frequencies, as in Chapter 2. Half of the power is at negative frequencies.",
            "A PSD has no phase. It shows how the power of the noise is spread over frequency.",
          ]),
        ] },

      { kind: "concept", part: PN3, title: "White noise",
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

      { kind: "visual", part: PN3, title: "White noise through a filter",
        blocks: [
          T("Top: the PSD after an ideal low-pass filter, with $N_0 = 4\\times10^{-21}$ W/Hz. The shaded area is $N$. Bottom: the noise at the filter output."),
          W("psdFilter", { mode: "ideal", b: 4 }),
        ] },

      { kind: "concept", part: PN3, title: "Noise through a filter",
        blocks: [
          T("A filter with the frequency response $H(f)$ (Chapter 3) changes the PSD of the noise to"),
          M("S_{\\text{out}}(f) = |H(f)|^2\\, S_{\\text{in}}(f)"),
          L([
            "The <b>noise bandwidth</b> $B_N$ is the bandwidth of an ideal filter with the same gain that passes the same white-noise power.",
            "For white noise, $N = N_0B_N$. A real filter passes some noise above its 3 dB frequency, so $B_N$ is larger.",
            "An RC low-pass filter with the 3 dB frequency $f_c = 1/(2\\pi RC)$ has $B_N = \\pi f_c/2 = 1/(4RC)$.",
          ]),
        ] },

      { kind: "visual", part: PN3, title: "Noise bandwidth of an RC filter",
        blocks: [
          T("An RC low-pass filter with the 3 dB frequency $f_c$. The dashed rectangle of width $2B_N$ has the same area as the shaded PSD."),
          W("psdFilter", { mode: "rc", b: 3 }),
        ] },

      { kind: "example", part: PN3, title: "Example: noise in a band-pass filter",
        top: [T("White noise with $N_0/2 = 5\\times10^{-12}$ W/Hz passes through an ideal band-pass filter from 10 MHz to 12 MHz. Find the output noise power.")],
        blocks: [EX([
          ["Given", "$N_0/2 = 5\\times10^{-12}$ W/Hz, pass band from 10 MHz to 12 MHz"],
          ["Find", "the noise power $N$"],
          ["Model", "The two-sided PSD has two pass bands of width $B = 2$ MHz, one at positive and one at negative frequencies: $N = 2B \\times N_0/2 = N_0B$."],
          ["Solve", M("N = 2 \\times (2\\times10^{6}) \\times (5\\times10^{-12}) = 2\\times10^{-5}\\W = 20\\ \\mu\\text{W} = -17.0\\dBm")],
          ["Check", "For white noise only the bandwidth matters, not the centre frequency. A low-pass filter of 2 MHz passes the same power."],
        ])] },

      { kind: "example", part: PN3, title: "Example: noise bandwidth of an RC filter",
        top: [T("White noise with $N_0 = 4\\times10^{-21}$ W/Hz passes through an RC low-pass filter with $R = 1$ kΩ and $C = 10$ nF. Find $f_c$, $B_N$ and the output noise power.")],
        blocks: [EX([
          ["Given", "$N_0 = 4\\times10^{-21}$ W/Hz, $R = 1$ kΩ, $C = 10$ nF"],
          ["Find", "$f_c$, $B_N$ and $N$"],
          ["Model", "$f_c = 1/(2\\pi RC)$, $B_N = 1/(4RC)$ and $N = N_0B_N$"],
          ["Solve", M(["f_c = \\frac{1}{2\\pi \\times 10^3 \\times 10^{-8}} = 15.9\\kHz, \\qquad B_N = \\frac{1}{4 \\times 10^3 \\times 10^{-8}} = 25\\kHz",
            "N = 4\\times10^{-21} \\times 25\\,000 = 1.0\\times10^{-16}\\W = -130\\dBm"])],
          ["Check", "$B_N/f_c = 25/15.9 = 1.57 = \\pi/2$. The slow roll-off of the RC filter passes extra noise above $f_c$."],
        ])] },

      { kind: "practice", part: PN3, title: "Practice: power spectral density",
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
      { kind: "concept", part: PN4, title: "Thermal noise",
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

      { kind: "concept", part: PN4, title: "Available noise power",
        blocks: [
          T("When a noisy resistor drives a matched load ($R_L = R$), the load gets the <b>available noise power</b>"),
          M("N = \\frac{\\overline{v_n^2}}{4R} = kTB, \\qquad N_0 = kT"),
          L([
            "The available noise power does not depend on $R$. It depends only on the temperature and the bandwidth.",
            "At the standard temperature $T_0 = 290$ K: $kT_0 = 4.00\\times10^{-21}$ W/Hz $= -174$ dBm/Hz.",
            "In dBm: $N_{\\mathrm{dBm}} = -174 + 10\\log_{10}B$, with $B$ in Hz.",
          ]),
        ] },

      { kind: "visual", part: PN4, title: "Noise floor and bandwidth",
        blocks: [
          T("The thermal noise power $N = kTB$ in dBm against the bandwidth. The dots mark common systems at $T_0 = 290$ K (dashed line)."),
          W("ktbLine", { b: 5.3, t: 290 }),
        ] },

      { kind: "example", part: PN4, title: "Example: noise voltage of a resistor",
        top: [T("Find the rms thermal noise voltage of a 10 kΩ resistor at 27 °C in an audio bandwidth of 20 kHz.")],
        blocks: [EX([
          ["Given", "$R = 10$ kΩ, $T = 27 + 273 = 300$ K, $B = 20$ kHz"],
          ["Find", "$v_{n,\\text{rms}}$"],
          ["Model", "The mean-square voltage is $4kTRB$. The rms value is its square root."],
          ["Solve", M(["4kTRB = 4 \\times 1.38\\times10^{-23} \\times 300 \\times 10^4 \\times (2\\times10^4) = 3.31\\times10^{-12}\\ \\text{V}^2",
            "v_{n,\\text{rms}} = \\sqrt{3.31\\times10^{-12}} = 1.82\\ \\mu\\text{V}"])],
          ["Check", "An audio signal of 1 mV is $20\\log_{10}(1000/1.82) = 54.8$ dB above this noise. A larger $R$ gives a larger noise voltage."],
        ])] },

      { kind: "example", part: PN4, title: "Example: noise floor of a receiver",
        top: [T("Find the thermal noise power at $T_0 = 290$ K in an FM broadcast channel of 200 kHz and in a Wi-Fi channel of 20 MHz.")],
        blocks: [EX([
          ["Given", "$T_0 = 290$ K, $B = 200$ kHz and $B = 20$ MHz"],
          ["Find", "$N$ in dBm for both channels"],
          ["Model", "$N_{\\mathrm{dBm}} = -174 + 10\\log_{10}B$"],
          ["Solve", M(["\\text{FM: } N = -174 + 10\\log_{10}(2\\times10^5) = -174 + 53.0 = -121.0\\dBm",
            "\\text{Wi-Fi: } N = -174 + 10\\log_{10}(2\\times10^7) = -174 + 73.0 = -101.0\\dBm"])],
          ["Check", "The Wi-Fi channel is 100 times wider, so its noise is 20 dB higher. In watts, $kT_0B = 4\\times10^{-21} \\times 2\\times10^5 = 8\\times10^{-16}$ W $= -121$ dBm."],
        ])] },

      { kind: "concept", part: PN4, title: "Shot noise",
        blocks: [
          T("A DC current $I$ is a flow of single electrons that cross a junction at random times. This gives the <b>shot noise</b> current"),
          M("\\overline{i_n^2} = 2qIB, \\qquad q = 1.6\\times10^{-19}\\ \\text{C}"),
          L([
            "Shot noise is white and Gaussian, like thermal noise. Its power grows with the DC current.",
            "Example: $I = 1$ mA and $B = 1$ MHz give $i_{n,\\text{rms}} = 17.9$ nA.",
            "Shot noise is important in the photodiodes of optical fibre receivers (Chapter 12).",
          ]),
        ] },

      { kind: "practice", part: PN4, title: "Practice: thermal noise",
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
      { kind: "concept", part: PN5, title: "Signal-to-noise ratio",
        blocks: [
          T("The <b>signal-to-noise ratio</b> compares the signal power $S$ with the noise power $N$ at the same point (Chapter 1):"),
          M("\\SNR = \\frac{S}{N}, \\qquad \\SNR_{\\mathrm{dB}} = S_{\\mathrm{dBm}} - N_{\\mathrm{dBm}}"),
          L([
            "With both powers in dBm, the SNR in dB is their difference.",
            "Each system needs a minimum SNR. A simple BPSK link needs about 10 dB. Faster methods such as 64-QAM need more than 25 dB (later in this chapter).",
            "The noise grows with the bandwidth, so a receiver should not use more bandwidth than the signal needs.",
          ]),
        ] },

      { kind: "visual", part: PN5, title: "A signal in noise",
        blocks: [
          T("A sine wave with the power $S$ = 1 W (thick line) plus Gaussian noise. The slider sets the SNR."),
          W("snrScope", { snr: 10 }),
        ] },

      { kind: "example", part: PN5, title: "Example: SNR at a receiver input",
        top: [T("An FM receiver with a bandwidth of 200 kHz at $T_0 = 290$ K receives a signal of −95 dBm. Find the SNR, assuming that the receiver adds no noise.")],
        blocks: [EX([
          ["Given", "$S = -95$ dBm, $B = 200$ kHz, $T_0 = 290$ K"],
          ["Find", "the SNR in dB"],
          ["Model", "$N_{\\mathrm{dBm}} = -174 + 10\\log_{10}B$ and $\\SNR_{\\mathrm{dB}} = S_{\\mathrm{dBm}} - N_{\\mathrm{dBm}}$"],
          ["Solve", M("N = -174 + 53.0 = -121.0\\dBm, \\qquad \\SNR = -95 - (-121.0) = 26.0\\dB")],
          ["Check", "26 dB is a power ratio of about 400. A real receiver adds its own noise, so its SNR is lower (Part 6)."],
        ])] },

      { kind: "practice", part: PN5, title: "Practice: SNR",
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
      { kind: "concept", part: PN6, title: "Noise factor and noise figure",
        blocks: [
          T("Every real amplifier adds its own noise, so the SNR at its output is lower than at its input. The <b>noise factor</b> $F$ gives the drop:"),
          M("F = \\frac{\\SNR_{\\text{in}}}{\\SNR_{\\text{out}}}, \\qquad \\mathrm{NF} = 10\\log_{10}F = \\SNR_{\\text{in,dB}} - \\SNR_{\\text{out,dB}}"),
          L([
            "$F$ is defined with the input noise $kT_0B$, at $T_0 = 290$ K. NF is the <b>noise figure</b> in dB.",
            "A noiseless amplifier has $F = 1$ and NF = 0 dB. Low-noise amplifiers (LNAs) have a noise figure of 0.5 dB to 2 dB, and mixers have 6 dB to 12 dB.",
          ]),
        ] },

      { kind: "concept", part: PN6, title: "Noise at the amplifier output",
        blocks: [
          T("An amplifier with the power gain $G$ and the noise factor $F$ gives the output noise"),
          M("N_{\\text{out}} = FGkT_0B = GkT_0B + (F - 1)GkT_0B"),
          L([
            "$GkT_0B$ is the amplified input noise. $(F - 1)GkT_0B$ is the noise added by the amplifier.",
            "In dBm: $N_{\\text{out}} = -174 + 10\\log_{10}B + \\mathrm{NF} + G_{\\mathrm{dB}}$.",
            "The signal gets only the gain: $S_{\\text{out}} = S_{\\text{in}} + G_{\\mathrm{dB}}$. So the SNR falls by NF.",
          ]),
        ] },

      { kind: "visual", part: PN6, title: "Signal and noise through an amplifier",
        blocks: [
          T("The signal and the noise at the input and the output of an amplifier with $B$ = 1 MHz. The input noise is $kT_0B$ = −114 dBm."),
          W("ampNF", { g: 20, nf: 6 }),
        ] },

      { kind: "example", part: PN6, title: "Example: an amplifier",
        top: [T("An amplifier with $G = 20$ dB and NF = 6 dB has an input SNR of 40 dB and the bandwidth $B = 1$ MHz. Find the output SNR and the output noise power.")],
        blocks: [EX([
          ["Given", "$G = 20$ dB, NF = 6 dB, $\\SNR_{\\text{in}} = 40$ dB, $B = 1$ MHz, input noise $kT_0B$"],
          ["Find", "$\\SNR_{\\text{out}}$ and $N_{\\text{out}}$"],
          ["Model", "$\\SNR_{\\text{out}} = \\SNR_{\\text{in}} - \\mathrm{NF}$ and $N_{\\text{out}} = -174 + 10\\log_{10}B + \\mathrm{NF} + G_{\\mathrm{dB}}$"],
          ["Solve", M(["\\SNR_{\\text{out}} = 40 - 6 = 34\\dB", "N_{\\text{out}} = -174 + 60 + 6 + 20 = -88\\dBm"])],
          ["Check", "A noiseless amplifier would give $-174 + 60 + 20 = -94$ dBm. The amplifier adds 6 dB to the output noise."],
        ])] },

      { kind: "concept", part: PN6, title: "Noise temperature",
        blocks: [
          T("The added noise can also be given as the temperature of a resistor at the input that makes the same noise. This is the <b>noise temperature</b> $T_e$:"),
          M("T_e = (F - 1)T_0, \\qquad F = 1 + \\frac{T_e}{T_0}"),
          L([
            "$T_e$ is used for very low-noise receivers. An LNA with $T_e = 75$ K has $F = 1.26$, which is a noise figure of 1.0 dB.",
            "With an antenna of noise temperature $T_A$, the noise is $N = kT_{\\text{sys}}B$ with the <b>system noise temperature</b> $T_{\\text{sys}} = T_A + T_e$.",
            "A satellite dish that points at the cold sky has $T_A$ of about 50 K.",
          ]),
        ] },

      { kind: "concept", part: PN6, title: "Lossy cables and attenuators",
        blocks: [L([
          "A cable, a filter or an attenuator with the loss $L$ (a ratio larger than 1) has the gain $G = 1/L$.",
          "At the temperature $T_0$, its noise factor is $F = L$. A loss of 3 dB is a noise figure of 3 dB.",
          "A lossy cable before the first amplifier adds its loss directly to the noise figure of the receiver (Part 7).",
          "A loss after an amplifier with a high gain changes the noise figure very little.",
        ])] },

      { kind: "example", part: PN6, title: "Example: noise temperature and noise figure",
        top: [T("An LNA has $T_e = 75$ K. Find its $F$ and NF. Then find $T_e$ of an amplifier with NF = 3 dB.")],
        blocks: [EX([
          ["Given", "$T_e = 75$ K; NF = 3 dB; $T_0 = 290$ K"],
          ["Find", "$F$ and NF of the LNA; $T_e$ of the second amplifier"],
          ["Model", "$F = 1 + T_e/T_0$, $\\mathrm{NF} = 10\\log_{10}F$; $F = 10^{\\mathrm{NF}/10}$, $T_e = (F - 1)T_0$"],
          ["Solve", M(["F = 1 + \\frac{75}{290} = 1.259, \\qquad \\mathrm{NF} = 10\\log_{10}1.259 = 1.00\\dB",
            "F = 10^{0.3} = 1.995, \\qquad T_e = 0.995 \\times 290 = 289\\ \\text{K}"])],
          ["Check", "NF = 3 dB means that the amplifier adds as much noise as the input noise at 290 K, so $T_e \\approx T_0$."],
        ])] },

      { kind: "concept", part: PN6, title: "Receiver sensitivity",
        blocks: [
          T("The <b>sensitivity</b> of a receiver is the smallest input signal that gives the required SNR at the detector:"),
          M("S_{\\min} = -174 + 10\\log_{10}B + \\mathrm{NF} + \\SNR_{\\min} \\quad (\\text{in dBm and dB})"),
          L([
            "The four terms are the noise density, the bandwidth, the noise of the receiver and the SNR that the detector needs.",
            "A lower noise figure or a narrower bandwidth gives a better sensitivity, that is, a lower $S_{\\min}$.",
          ]),
        ] },

      { kind: "example", part: PN6, title: "Example: sensitivity of a Wi-Fi receiver",
        top: [T("A Wi-Fi receiver has $B = 20$ MHz and NF = 6 dB. Its detector needs an SNR of 10 dB. Find the sensitivity.")],
        blocks: [EX([
          ["Given", "$B = 20$ MHz, NF = 6 dB, $\\SNR_{\\min} = 10$ dB"],
          ["Find", "$S_{\\min}$ in dBm"],
          ["Model", "$S_{\\min} = -174 + 10\\log_{10}B + \\mathrm{NF} + \\SNR_{\\min}$"],
          ["Solve", M("S_{\\min} = -174 + 73.0 + 6 + 10 = -85.0\\dBm")],
          ["Check", "−85 dBm is $3.2\\times10^{-12}$ W. A faster rate that needs an SNR of 25 dB needs a signal of −70 dBm."],
        ])] },

      { kind: "practice", part: PN6, title: "Practice: noise figure",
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
      { kind: "concept", part: PN7, title: "Friis formula",
        blocks: [
          T("Stages in cascade with the gains $G_1, G_2, \\dots$ and the noise factors $F_1, F_2, \\dots$ (as ratios, not in dB) have the total noise factor"),
          M(["F = F_1 + \\frac{F_2 - 1}{G_1} + \\frac{F_3 - 1}{G_1G_2} + \\cdots",
            "T_e = T_{e1} + \\frac{T_{e2}}{G_1} + \\frac{T_{e3}}{G_1G_2} + \\cdots"]),
          L(["The noise of each stage is divided by the total gain of the stages before it."]),
        ] },

      { kind: "concept", part: PN7, title: "The first stage sets the noise figure",
        blocks: [L([
          "When the first stage has a high gain, the noise of the later stages matters little. The total noise figure is close to the NF of the first stage.",
          "So a receiver starts with a <b>low-noise amplifier</b> (LNA): a stage with a low NF and a high gain.",
          "A lossy cable before the LNA has $G_1 < 1$. It adds its loss to the noise figure, and it makes the noise of the later stages larger.",
          "So the LNA is placed at the antenna: on the mast of a TV antenna, or in the LNB at the focus of a satellite dish.",
        ])] },

      { kind: "visual", part: PN7, title: "Noise figure of a cascade",
        blocks: [
          T("The signal and the noise along a receiver with $B$ = 1 MHz. The receiver after the cable has a gain of 30 dB. The numbers give the SNR at the input and at the output."),
          W("cascade", { order: "lna", g: 20 }),
        ] },

      { kind: "example", part: PN7, title: "Example: a three-stage receiver",
        top: [T("A receiver has an LNA ($G = 20$ dB, NF = 2 dB), a mixer ($G = 10$ dB, NF = 10 dB) and an IF amplifier ($G = 30$ dB, NF = 15 dB). Find the total noise figure.")],
        blocks: [EX([
          ["Given", "$G_1 = 100$, $F_1 = 1.585$; $G_2 = 10$, $F_2 = 10$; $F_3 = 31.62$"],
          ["Find", "$F$ and NF"],
          ["Model", "Friis formula, with the gains and the noise factors as ratios"],
          ["Solve", M(["F = 1.585 + \\frac{10 - 1}{100} + \\frac{31.62 - 1}{100 \\times 10} = 1.585 + 0.090 + 0.031 = 1.706",
            "\\mathrm{NF} = 10\\log_{10}1.706 = 2.32\\dB"])],
          ["Check", "The LNA alone gives 2 dB. The mixer and the IF amplifier add only 0.32 dB, because their noise is divided by the gain of the LNA."],
        ])] },

      { kind: "example", part: PN7, title: "Example: where to put the LNA",
        top: [T("An antenna feeds a receiver (NF = 8 dB) through a cable with a loss of 4 dB. An LNA with $G = 20$ dB and NF = 1 dB can be put at the antenna or after the cable. Find the noise figure in both cases.")],
        blocks: [EX([
          ["Given", "cable: $G = 0.398$, $F = 2.512$; LNA: $G = 100$, $F = 1.259$; receiver: $F = 6.310$"],
          ["Find", "NF for LNA, cable, receiver and for cable, LNA, receiver"],
          ["Model", "Friis formula with the stages in each order"],
          ["Solve", M(["\\text{LNA first: } F = 1.259 + \\frac{2.512 - 1}{100} + \\frac{6.310 - 1}{100 \\times 0.398} = 1.407 \\;\\Rightarrow\\; \\mathrm{NF} = 1.48\\dB",
            "\\text{cable first: } F = 2.512 + \\frac{1.259 - 1}{0.398} + \\frac{6.310 - 1}{0.398 \\times 100} = 3.296 \\;\\Rightarrow\\; \\mathrm{NF} = 5.18\\dB"])],
          ["Check", "With the cable first, NF is about 5 dB: the cable loss of 4 dB plus the 1 dB of the LNA. The LNA at the antenna gives a 3.7 dB better sensitivity."],
        ])] },

      { kind: "example", part: PN7, title: "Example: system noise temperature",
        top: [T("A satellite receiver has an antenna with $T_A = 50$ K, an LNB with $T_e = 60$ K and $G = 50$ dB, and a receiver with $T_e = 1000$ K. Find $T_{\\text{sys}}$ and the noise power in 30 MHz.")],
        blocks: [EX([
          ["Given", "$T_A = 50$ K; $T_{e1} = 60$ K, $G_1 = 10^5$; $T_{e2} = 1000$ K; $B = 30$ MHz"],
          ["Find", "$T_{\\text{sys}}$ and $N$"],
          ["Model", "$T_{\\text{sys}} = T_A + T_{e1} + T_{e2}/G_1$ and $N = kT_{\\text{sys}}B$"],
          ["Solve", M(["T_{\\text{sys}} = 50 + 60 + \\frac{1000}{10^5} = 110\\ \\text{K}",
            "N = 1.38\\times10^{-23} \\times 110 \\times (3\\times10^7) = 4.55\\times10^{-14}\\W = -103.4\\dBm"])],
          ["Check", "The receiver adds only 0.01 K. At 290 K, the noise in 30 MHz would be −99.2 dBm, which is 4.2 dB more."],
        ])] },

      { kind: "practice", part: PN7, title: "Practice: cascaded stages",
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
      { kind: "concept", part: PN8, title: "Comparing modulation methods in noise",
        blocks: [
          T("To compare methods, use the same received power $S_R$, the same message bandwidth $W$ and the same noise density $N_0$. The reference is"),
          M("\\gamma = \\frac{S_R}{N_0W}"),
          L([
            "$\\gamma$ is the SNR of a baseband system that sends the message without modulation.",
            "Each method gives a detected SNR $(S/N)_D$ at the output of its demodulator. The results are compared with $\\gamma$.",
          ]),
        ] },

      { kind: "concept", part: PN8, title: "Detected SNR of AM, DSB, SSB and FM",
        blocks: [
          TB(["Method", "Bandwidth", "$(S/N)_D$, tone message", "Detector"], [
            ["DSB-SC", "$2W$", "$\\gamma$", "coherent"],
            ["SSB", "$W$", "$\\gamma$", "coherent"],
            ["AM", "$2W$", "$\\eta\\gamma \\le \\gamma/3$", "envelope"],
            ["FM", "$2(\\beta + 1)W$", "$1.5\\beta^2\\gamma$", "discriminator"],
          ], { widths: [180, 280, 380, 280], full: true }),
          L([
            "DSB and SSB are as good as baseband. AM loses at least 4.8 dB, because the carrier has no message ($\\eta$ is the efficiency of Chapter 4).",
            "FM uses more bandwidth to give a better SNR. Doubling $\\beta$ gives 6 dB more.",
          ]),
        ] },

      { kind: "concept", part: PN8, title: "The FM threshold",
        blocks: [L([
          "The FM result $1.5\\beta^2\\gamma$ holds only when the carrier is well above the noise in the FM bandwidth $B_T$.",
          "The <b>threshold</b> is at a carrier-to-noise ratio $S_R/(N_0B_T)$ of about 10 dB (Chapter 5). With $B_T = 2(\\beta + 1)W$, this is $\\gamma_{\\text{th}} \\approx 20(\\beta + 1)$.",
          "Below the threshold, the detected SNR falls quickly. A larger $\\beta$ gives more SNR, but it also raises the threshold.",
          "The noise at the FM output grows with $f^2$ (Chapter 5). Pre-emphasis and de-emphasis reduce it further.",
        ])] },

      { kind: "visual", part: PN8, title: "Detected SNR against γ",
        blocks: [
          T("The detected SNR against $\\gamma$ for a tone message. The dot marks the FM threshold. Below it, the FM curve falls quickly."),
          W("modSnr", { beta: 5 }),
        ] },

      { kind: "example", part: PN8, title: "Example: AM and FM in noise",
        top: [T("A message with $W = 15$ kHz arrives with $\\gamma = 40$ dB. Find $(S/N)_D$ and the bandwidth for AM with $\\mu = 1$ and for FM with $\\beta = 5$ (tone message).")],
        blocks: [EX([
          ["Given", "$\\gamma = 40$ dB, $W = 15$ kHz; AM with $\\mu = 1$; FM with $\\beta = 5$"],
          ["Find", "$(S/N)_D$ and $B_T$ for AM and for FM"],
          ["Model", "AM: $\\eta\\gamma$ with $\\eta = 1/3$, $B_T = 2W$. FM: $1.5\\beta^2\\gamma$, $B_T = 2(\\beta + 1)W$, if $\\gamma > 20(\\beta + 1)$."],
          ["Solve", M(["\\text{AM: } 40 + 10\\log_{10}\\tfrac{1}{3} = 40 - 4.8 = 35.2\\dB, \\qquad B_T = 30\\kHz",
            "\\text{FM: } 40 + 10\\log_{10}(1.5 \\times 25) = 40 + 15.7 = 55.7\\dB, \\qquad B_T = 180\\kHz"])],
          ["Check", "$\\gamma_{\\text{th}} = 20 \\times 6 = 120$, which is 20.8 dB < 40 dB, so the FM result holds. FM gives 20.5 dB more SNR with 6 times the bandwidth."],
        ])] },

      { kind: "concept", part: PN8, title: "Digital systems: energy per bit",
        blocks: [
          T("A digital system is compared by the energy per bit $E_b$ divided by the noise density $N_0$:"),
          M("E_b = \\frac{S}{R_b}, \\qquad \\frac{E_b}{N_0} = \\frac{S}{N_0R_b} = \\SNR \\times \\frac{B}{R_b}"),
          L([
            "$R_b$ is the bit rate. $E_b/N_0$ does not depend on the receiver bandwidth, so it compares systems with different bandwidths.",
            "With a receiver noise figure NF, $N_0 = kT_0F$, which is $-174 + \\mathrm{NF}$ dBm/Hz.",
            "The bit error rate falls as $E_b/N_0$ grows (later in this chapter).",
          ]),
        ] },

      { kind: "example", part: PN8, title: "Example: energy per bit of a link",
        top: [T("A receiver with NF = 3 dB gets a signal of −100 dBm at the bit rate $R_b = 1$ Mbit/s. Find $E_b/N_0$.")],
        blocks: [EX([
          ["Given", "$S = -100$ dBm, $R_b = 10^6$ bit/s, NF = 3 dB"],
          ["Find", "$E_b/N_0$ in dB"],
          ["Model", "$N_0 = -174 + \\mathrm{NF}$ in dBm/Hz. In dB, $E_b/N_0 = S - N_0 - 10\\log_{10}R_b$."],
          ["Solve", M(["N_0 = -174 + 3 = -171\\ \\text{dBm/Hz}",
            "\\frac{E_b}{N_0} = -100 - (-171) - 10\\log_{10}10^6 = -100 + 171 - 60 = 11\\dB"])],
          ["Check", "In the bandwidth $B = R_b = 1$ MHz, $N = -171 + 60 = -111$ dBm, so the SNR is also 11 dB."],
        ])] },

      { kind: "practice", part: PN8, title: "Practice: noise in modulated systems",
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

      /* ---------------- Noise review from the old Chapter 9: merge into the chapter review at the end ---------------- */
      { kind: "summary", part: PN9, title: "Summary (1)",
        blocks: [L([
          "Noise is a random signal that adds to the wanted signal. It is described by its mean, its power and its PSD.",
          "Thermal noise is Gaussian and white. Independent noise sources add in power: $\\sigma^2 = \\sigma_1^2 + \\sigma_2^2$.",
          "White noise has $S_n(f) = N_0/2$. After a filter with the noise bandwidth $B$, the noise power is $N = N_0B$.",
          "A resistor makes the mean-square noise voltage $4kTRB$. The available noise power is $N = kTB$, which is −174 dBm/Hz at 290 K.",
          "$\\SNR_{\\mathrm{dB}} = S_{\\mathrm{dBm}} - N_{\\mathrm{dBm}}$.",
        ])] },

      { kind: "summary", part: PN9, title: "Summary (2)",
        blocks: [L([
          "The noise factor is $F = \\SNR_{\\text{in}}/\\SNR_{\\text{out}}$, and the noise figure is NF $= 10\\log_{10}F$. $T_e = (F - 1)T_0$.",
          "Sensitivity: $S_{\\min} = -174 + 10\\log_{10}B + \\mathrm{NF} + \\SNR_{\\min}$, in dBm and dB.",
          "Friis: $F = F_1 + (F_2 - 1)/G_1 + \\cdots$. The first stage sets the noise figure, so the LNA goes first.",
          "DSB and SSB give $(S/N)_D = \\gamma$, AM gives at most $\\gamma/3$, and FM gives $1.5\\beta^2\\gamma$ above the threshold.",
          "Digital systems are compared by $E_b/N_0 = S/(N_0R_b)$.",
        ])] },

      { kind: "formulas", part: PN9, title: "Key formulas",
        blocks: [TB(["Quantity", "Formula"], [
          ["Independent noises", "$\\sigma^2 = \\sigma_1^2 + \\sigma_2^2$"],
          ["White noise", "$S_n(f) = N_0/2$, $N = N_0B$"],
          ["Thermal noise", "mean-square voltage $4kTRB$, $N = kTB$"],
          ["Noise floor", "$N_{\\mathrm{dBm}} = -174 + 10\\log_{10}B$"],
          ["Noise figure", "$\\mathrm{NF} = 10\\log_{10}F$, $T_e = (F - 1)T_0$"],
          ["Friis", "$F = F_1 + (F_2 - 1)/G_1 + (F_3 - 1)/(G_1G_2)$"],
          ["Modulated systems", "$\\gamma = S_R/(N_0W)$, $E_b/N_0 = S/(N_0R_b)$"],
        ], { widths: [300, null], full: true })] },

      { kind: "terms", part: PN9, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["White noise", "noise with the same PSD at all frequencies"],
          ["PSD", "the noise power per hertz, in W/Hz"],
          ["Noise bandwidth", "the width of an ideal filter that passes the same noise power"],
          ["Noise figure", "the drop of the SNR through a stage, in dB"],
          ["Noise temperature", "the added noise given as a temperature at the input"],
          ["Sensitivity", "the smallest input signal that gives the required SNR"],
          ["LNA", "a low-noise amplifier, the first stage of a receiver"],
        ], { widths: [300, null], full: true })] },

      { kind: "review", part: PN9, title: "Review questions (1)",
        blocks: [
          Q("1. The thermal noise power in a bandwidth of 1 MHz at 290 K is about", ["−174 dBm", "−144 dBm", "−114 dBm", "−84 dBm"], 2),
          Q("2. Two independent noise voltages of 3 µV rms and 4 µV rms add to", ["1 µV rms", "5 µV rms", "7 µV rms", "12 µV rms"], 1),
        ] },

      { kind: "review", part: PN9, title: "Review questions (2)",
        blocks: [
          Q("3. An amplifier with NF = 4 dB has an input SNR of 30 dB. The output SNR is", ["7.5 dB", "26 dB", "30 dB", "34 dB"], 1),
          Q("4. The noise figure of a receiver depends most on", ["the first stage", "the stage with the highest gain", "the last stage", "the stage with the highest NF"], 0),
        ] },

      { kind: "review", part: PN9, title: "Review questions (3)",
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

      { kind: "homework", part: PN9, title: "Homework (1)",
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

      { kind: "homework", part: PN9, title: "Homework (2)",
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
      /* ---------------- 1. Bits and symbols ---------------- */
      { kind: "concept", part: P1, title: "Digital modulation",
        blocks: [L([
          "<b>Digital modulation</b> sends a stream of bits on a sinusoidal carrier $A\\cos(2\\pi f_ct + \\phi)$.",
          "For each group of bits, the modulator sets the amplitude $A$, the frequency $f_c$ or the phase $\\phi$ of the carrier.",
          "<b>ASK</b> (amplitude-shift keying) changes the amplitude, <b>FSK</b> (frequency-shift keying) changes the frequency, and <b>PSK</b> (phase-shift keying) changes the phase.",
          "<b>QAM</b> (quadrature amplitude modulation) changes both the amplitude and the phase.",
          "The receiver does not need to rebuild the waveform exactly. It only has to decide which bits were sent.",
        ])] },

      { kind: "concept", part: P1, title: "Bits, symbols and baud",
        blocks: [
          T("The modulator takes $k$ bits at a time. Each group of $k$ bits is one <b>symbol</b>, and it selects one of $M$ carrier states:"),
          M("M = 2^k, \\qquad R_s = \\frac{R_b}{k}, \\qquad T_s = \\frac{1}{R_s} = kT_b"),
          L([
            "$R_b$ is the bit rate in bit/s, and $T_b = 1/R_b$ is the bit time. $R_s$ is the <b>symbol rate</b> in symbols per second, called <b>baud</b> (Bd).",
            "Binary modulation ($M = 2$) sends 1 bit per symbol. <b>M-ary</b> modulation sends $k = \\log_2M$ bits per symbol.",
            "The bandwidth depends on the symbol rate (Chapter 1). More bits per symbol give a higher bit rate in the same bandwidth.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Grouping bits into symbols",
        blocks: [
          T("The same 12 bits sent with $k$ bits per symbol. Each symbol lasts $kT_b$ and has one of $M = 2^k$ values. Click a bit to change it."),
          W("bitsSymbols", { k: 2 }),
        ] },

      { kind: "example", part: P1, title: "Example: bit rate and symbol rate",
        top: [T("A 16-QAM modem sends 40 Mbit/s. Find the number of bits per symbol, the symbol rate and the symbol time.")],
        blocks: [EX([
          ["Given", "$M = 16$, $R_b = 40$ Mbit/s"],
          ["Find", "$k$, $R_s$ and $T_s$"],
          ["Model", "$k = \\log_2M$, $R_s = R_b/k$ and $T_s = 1/R_s$"],
          ["Solve", M(["k = \\log_2 16 = 4",
            "R_s = \\frac{40\\times10^6}{4} = 10^7\\ \\text{Bd} = 10\\ \\text{MBd}, \\qquad T_s = \\frac{1}{10^7} = 0.1\\us"])],
          ["Check", "One symbol lasts as long as 4 bits: $T_b = 25$ ns and $4 \\times 25$ ns = 0.1 µs."],
        ])] },

      { kind: "practice", part: P1, title: "Practice: bits and symbols",
        blocks: [L([
          "An 8-PSK modem sends 9600 symbols per second. Find the bit rate.",
          "A method must send 6 bits per symbol. Find the number of symbols $M$.",
          "A telephone modem sends 9600 bit/s at 2400 baud. Find $k$ and $M$.",
        ], { ordered: true })],
        answer: [L([
          "$k = 3$, $R_b = 3 \\times 9600 = 28.8$ kbit/s",
          "$M = 2^6 = 64$",
          "$k = 9600/2400 = 4$, $M = 16$",
        ], { ordered: true })] },

      /* ---------------- 2. Binary keying ---------------- */
      { kind: "concept", part: P2, title: "Amplitude-shift keying",
        blocks: [
          T("<b>ASK</b> sends each bit as one of two amplitudes. The simplest form is <b>on-off keying</b> (OOK):"),
          M("s(t) = \\begin{cases} A\\cos(2\\pi f_ct) & \\text{for a 1} \\\\ 0 & \\text{for a 0} \\end{cases}"),
          L([
            "OOK is AM (Chapter 4) with a binary message. An envelope detector can receive it.",
            "Noise and changes of the received level move the amplitude, so ASK makes more errors than FSK and PSK.",
            "ASK is used in simple remote controls and in fibre optics, where a laser is switched on and off.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "Frequency-shift keying",
        blocks: [
          T("<b>FSK</b> sends each bit as one of two carrier frequencies: $f_1$ for a 1 and $f_0$ for a 0."),
          M("s(t) = \\begin{cases} A\\cos(2\\pi f_1t) & \\text{for a 1} \\\\ A\\cos(2\\pi f_0t) & \\text{for a 0} \\end{cases} \\qquad f_1 = f_c + \\Delta f, \\quad f_0 = f_c - \\Delta f"),
          L([
            "FSK is FM (Chapter 5) with a binary message. $\\Delta f$ is the frequency deviation.",
            "The amplitude is constant, so the transmitter can use an efficient nonlinear power amplifier, and noise on the amplitude does not change the bits.",
            "FSK is used in Bluetooth (as GFSK), in pagers and in simple data radios.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "Phase-shift keying",
        blocks: [
          T("<b>BPSK</b> (binary PSK) sends a 1 with the carrier phase 0° and a 0 with the phase 180°."),
          M("s(t) = \\begin{cases} +A\\cos(2\\pi f_ct) & \\text{for a 1} \\\\ -A\\cos(2\\pi f_ct) & \\text{for a 0} \\end{cases} \\qquad \\text{because } \\cos(\\theta + 180^\\circ) = -\\cos\\theta"),
          L([
            "BPSK is DSB-SC (Chapter 4) with a polar NRZ message of ±1 (Chapter 7). It needs a coherent receiver.",
            "The amplitude is constant. The two signals are as different as possible, because one is the negative of the other.",
            "So BPSK makes the fewest errors of all binary methods. It is used in GPS and in links to space probes.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "ASK, FSK and BPSK",
        blocks: [
          T("The same bits with each method: ASK switches the carrier on and off, FSK changes its frequency, and BPSK inverts it. Click a bit to change it."),
          W("keying", {}),
        ] },

      { kind: "concept", part: P2, title: "Bandwidth of binary keying",
        blocks: [L([
          "With rectangular pulses, ASK and BPSK have a $\\sinc^2$ spectrum centred on $f_c$ (Chapter 4). Its main lobe is $2R_b$ wide.",
          "So ASK and BPSK need $B_T = 2R_b$. Half of the ASK power is in a carrier line that carries no data. BPSK has no carrier line.",
          "FSK is the sum of two ASK signals, at $f_0$ and at $f_1$. Its main lobes span $B_T \\approx |f_1 - f_0| + 2R_b$.",
          "The side lobes of rectangular pulses spread into the neighbouring channels. Section 4 shows how shaped pulses remove them.",
        ])] },

      { kind: "visual", part: P2, title: "Spectra of ASK, BPSK and FSK",
        blocks: [
          T("The power spectral density for random bits with rectangular pulses. The arrows are carrier lines, and $B_T$ marks the main lobes."),
          W("keySpec", { mode: "bpsk", df: 2 }),
        ] },

      { kind: "example", part: P2, title: "Example: a BPSK signal",
        top: [T("A BPSK transmitter sends 2 Mbit/s on a 100 MHz carrier with rectangular pulses. Find the bit time, the number of carrier cycles in one bit and the bandwidth of the main lobe.")],
        blocks: [EX([
          ["Given", "$R_b = 2$ Mbit/s, $f_c = 100$ MHz, rectangular pulses"],
          ["Find", "$T_b$, the carrier cycles per bit and $B_T$"],
          ["Model", "$T_b = 1/R_b$; the cycles per bit are $f_cT_b$; the main lobe is $B_T = 2R_b$ wide."],
          ["Solve", M(["T_b = \\frac{1}{2\\times10^6} = 0.5\\us, \\qquad f_cT_b = (100\\times10^6)(0.5\\times10^{-6}) = 50",
            "B_T = 2 \\times 2 = 4\\MHz, \\ \\text{from 98 MHz to 102 MHz}"])],
          ["Check", "The polar NRZ message has its first spectral null at $R_b = 2$ MHz. BPSK is DSB, so its bandwidth is twice that."],
        ])] },

      { kind: "example", part: P2, title: "Example: an FSK signal",
        top: [T("A 433 MHz data radio uses FSK with $f_0 = 433.90$ MHz and $f_1 = 433.94$ MHz at 20 kbit/s. Find $f_c$, $\\Delta f$ and the bandwidth of the main lobes.")],
        blocks: [EX([
          ["Given", "$f_0 = 433.90$ MHz, $f_1 = 433.94$ MHz, $R_b = 20$ kbit/s"],
          ["Find", "$f_c$, $\\Delta f$ and $B_T$"],
          ["Model", "$f_c$ is midway between $f_0$ and $f_1$, $\\Delta f = |f_1 - f_0|/2$ and $B_T \\approx |f_1 - f_0| + 2R_b$."],
          ["Solve", M(["f_c = \\frac{433.90 + 433.94}{2} = 433.92\\MHz, \\qquad \\Delta f = \\frac{40}{2} = 20\\kHz",
            "B_T \\approx 40 + 2 \\times 20 = 80\\kHz, \\ \\text{from 433.88 MHz to 433.96 MHz}"])],
          ["Check", "BPSK at the same bit rate needs only 40 kHz, half of the FSK bandwidth."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: binary keying",
        blocks: [L([
          "Find the bandwidth of the main lobe of an OOK signal at 5 kbit/s.",
          "An old telephone modem sent 300 bit/s with FSK at 1070 Hz and 1270 Hz. Find $\\Delta f$ and $B_T$.",
          "A radio sends BPSK on a 2.4 GHz carrier at 1 Mbit/s. Find the number of carrier cycles in one bit.",
        ], { ordered: true })],
        answer: [L([
          "$B_T = 2R_b = 10$ kHz",
          "$\\Delta f = 100$ Hz, $B_T \\approx 200 + 600 = 800$ Hz",
          "$f_cT_b = (2.4\\times10^9)(10^{-6}) = 2400$ cycles",
        ], { ordered: true })] },

      /* ---------------- 3. Constellations ---------------- */
      { kind: "concept", part: P3, title: "In-phase and quadrature components",
        blocks: [
          T("A carrier with the amplitude $A$ and the phase $\\phi$ is the sum of a cosine and a sine of the same frequency:"),
          M("A\\cos(2\\pi f_ct + \\phi) = I\\cos(2\\pi f_ct) - Q\\sin(2\\pi f_ct), \\qquad I = A\\cos\\phi, \\quad Q = A\\sin\\phi"),
          L([
            "$I$ is the <b>in-phase</b> component and $Q$ is the <b>quadrature</b> component. The cosine and the sine are 90° apart.",
            "So one symbol can be given as a pair $(I, Q)$, or as an amplitude and a phase with $A^2 = I^2 + Q^2$.",
            "An <b>IQ modulator</b> multiplies $I$ by $\\cos(2\\pi f_ct)$ and $Q$ by $-\\sin(2\\pi f_ct)$, and adds the two products.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Constellation diagram",
        blocks: [L([
          "A <b>constellation diagram</b> shows each symbol as a point at $(I, Q)$. The horizontal axis is $I$ and the vertical axis is $Q$.",
          "The distance of a point from the origin is the amplitude $A$. Its angle from the $I$ axis is the phase $\\phi$.",
          "A method with $M$ symbols has $M$ points. Each point is labelled with its $k$ bits.",
          "A symbol with the amplitude $A$ has the energy $A^2T_s/2$ in 1 Ω. $E_s$ is the average energy of the symbols, and $E_b = E_s/k$.",
        ])] },

      { kind: "visual", part: P3, title: "Constellation points and the carrier",
        blocks: [
          T("Click a point. The right side shows the carrier for that symbol: its amplitude $A$ is the distance from the origin, and its phase is the angle $\\phi$."),
          W("iqPoint", { mode: "16qam", pick: "1011" }),
        ] },

      { kind: "concept", part: P3, title: "QPSK",
        blocks: [
          T("<b>QPSK</b> (quadrature PSK) sends 2 bits per symbol with four phases, 90° apart:"),
          M("\\phi = 45^\\circ,\\ 135^\\circ,\\ 225^\\circ,\\ 315^\\circ, \\qquad I = \\pm\\frac{A}{\\sqrt2}, \\quad Q = \\pm\\frac{A}{\\sqrt2}"),
          L([
            "The first bit sets the sign of $I$ and the second bit sets the sign of $Q$. So QPSK is two BPSK signals, one on the cosine and one on the sine.",
            "At the same symbol rate, QPSK has the bandwidth of BPSK but twice the bit rate. With the same $E_b/N_0$, it has the same bit error rate as BPSK.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Gray coding",
        blocks: [L([
          "When noise causes a symbol error, the receiver almost always picks a neighbouring point, not a distant one.",
          "<b>Gray coding</b> labels the points so that neighbouring points differ in only one bit.",
          "Then most symbol errors cause only one bit error. The bit error rate is $P_b \\approx P_s/k$, where $P_s$ is the symbol error rate.",
          "QPSK with Gray coding: 11 at 45°, 01 at 135°, 00 at 225° and 10 at 315°.",
          "On one axis, four levels from the lowest to the highest are labelled 00, 01, 11, 10.",
        ])] },

      { kind: "concept", part: P3, title: "8-PSK and 16-QAM",
        blocks: [L([
          "<b>8-PSK</b> sends 3 bits per symbol with eight phases, 45° apart, all with the same amplitude.",
          "<b>16-QAM</b> sends 4 bits per symbol. $I$ and $Q$ each take one of four levels, ±1 or ±3 (times a scale factor), which gives a square of 16 points.",
          "QAM carries data in the amplitude, so the transmitter needs a linear power amplifier.",
          "64-QAM ($8 \\times 8$ points, 6 bits) and 256-QAM ($16 \\times 16$ points, 8 bits) follow the same pattern.",
          "More points give more bits per symbol, but with the same average power the points are closer together.",
        ])] },

      { kind: "concept", part: P3, title: "Distance between points",
        blocks: [
          T("The noise causes an error when it moves a point past the middle between two points. With the same $E_b$, the nearest points are this far apart:"),
          TB(["Method", "$k$", "$d_{\\min}^2/E_b$", "Extra $E_b/N_0$ needed"], [
            ["BPSK", "1", "4.00", "0 dB"],
            ["QPSK", "2", "4.00", "0 dB"],
            ["8-PSK", "3", "1.76", "3.6 dB"],
            ["16-QAM", "4", "1.60", "4.0 dB"],
            ["64-QAM", "6", "0.57", "8.5 dB"],
          ], { widths: [240, 160, 300, null], full: true, center: [1, 2, 3] }),
          L(["$d_{\\min}$ is the distance between the nearest points. To keep the same error rate, a method with closer points needs more $E_b/N_0$."]),
        ] },

      { kind: "example", part: P3, title: "Example: amplitude and phase in 16-QAM",
        top: [T("16-QAM uses the levels ±1 V and ±3 V on each axis. Find $A$ and $\\phi$ of the symbol $(3, 1)$, the average of $A^2$ over all points, and the ratio of the peak to the average.")],
        blocks: [EX([
          ["Given", "$I$ and $Q$ each in {−3, −1, 1, 3} V; the symbol $(3, 1)$"],
          ["Find", "$A$, $\\phi$, the average of $A^2$ and the ratio of the peak to the average"],
          ["Model", "$A^2 = I^2 + Q^2$ and $\\tan\\phi = Q/I$. Of the 16 points, 4 have $A^2 = 2$, 8 have $A^2 = 10$ and 4 have $A^2 = 18$."],
          ["Solve", M(["A = \\sqrt{3^2 + 1^2} = 3.16\\ \\text{V}, \\qquad \\phi = \\tan^{-1}\\frac{1}{3} = 18.4^\\circ",
            "\\overline{A^2} = \\frac{4 \\times 2 + 8 \\times 10 + 4 \\times 18}{16} = 10\\ \\text{V}^2, \\qquad \\frac{A_{\\max}^2}{\\overline{A^2}} = \\frac{18}{10} = 1.8 = 2.55\\dB"])],
          ["Check", "The point $(3, 1)$ has $A^2 = 10$, the average. The amplifier must handle peaks 2.55 dB above the average power."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: constellations",
        blocks: [L([
          "A symbol has $I = -2$ V and $Q = 2$ V. Find $A$ and $\\phi$.",
          "Find the bits per symbol of 64-QAM and of 256-QAM, and the number of levels on each axis.",
          "16-QAM uses the labels 00, 01, 11, 10 for the levels −3, −1, 1, 3, and the first two bits give $I$. Find the point for the bits 1101.",
        ], { ordered: true })],
        answer: [L([
          "$A = 2.83$ V, $\\phi = 135°$",
          "64-QAM: 6 bits, 8 levels; 256-QAM: 8 bits, 16 levels",
          "$I$: 11 gives 1; $Q$: 01 gives −1; the point is $(1, -1)$",
        ], { ordered: true })] },

      /* ---------------- 4. Pulse shaping and bandwidth ---------------- */
      { kind: "concept", part: P4, title: "Rectangular pulses and ISI",
        blocks: [L([
          "A rectangular pulse of the width $T_s$ has a $\\sinc$ spectrum (Chapter 3). Its side lobes fall slowly with frequency.",
          "So a signal with rectangular pulses puts power far outside its main lobe, into the neighbouring channels.",
          "A filter that removes the side lobes makes each pulse longer than $T_s$, so each pulse overlaps the next symbols.",
          "This overlap is <b>intersymbol interference</b> (ISI), as in Chapter 8. It changes the sampled values and causes errors, like noise.",
        ])] },

      { kind: "concept", part: P4, title: "Nyquist pulses",
        blocks: [L([
          "The receiver samples each symbol once, at its centre. A pulse causes no ISI if it is zero at the sampling instants of all the other symbols.",
          "Such a pulse is a <b>Nyquist pulse</b>. It is zero at $t = \\pm T_s, \\pm2T_s, \\ldots$ from its own centre.",
          "The narrowest Nyquist pulse is $\\sinc(t/T_s)$. Its spectrum is flat up to $R_s/2$, the minimum bandwidth $B \\ge R_s/2$ of Chapter 1.",
          "The $\\sinc$ pulse decays slowly, so a small timing error picks up large values of many other pulses. It is not used in practice.",
        ])] },

      { kind: "concept", part: P4, title: "Raised-cosine pulses",
        blocks: [
          T("A <b>raised-cosine</b> pulse is a Nyquist pulse with a smooth spectrum. Its <b>roll-off factor</b> $\\alpha$, from 0 to 1, sets the extra bandwidth:"),
          M("B = \\frac{(1 + \\alpha)R_s}{2} \\ \\ \\text{in baseband}, \\qquad B_T = (1 + \\alpha)R_s \\ \\ \\text{on a carrier}"),
          L([
            "$\\alpha = 0$ gives the $\\sinc$ pulse with the minimum bandwidth. $\\alpha = 1$ doubles the bandwidth, but the pulse decays fast.",
            "Real systems use $\\alpha$ from 0.2 to 0.35. The filter is usually split into two equal parts, one in the transmitter and one in the receiver.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Raised-cosine pulses",
        blocks: [
          T("Top: the spectrum for the roll-off factor $\\alpha$ (dashed: $\\alpha = 0$). Bottom: the pulses of eight symbols and their sum. At each dot, only one pulse is not zero."),
          W("raisedCos", { a: 0.35 }),
        ] },

      { kind: "concept", part: P4, title: "Spectral efficiency",
        blocks: [
          T("The <b>spectral efficiency</b> $\\rho$ is the bit rate per hertz of bandwidth, in bit/s/Hz:"),
          M("\\rho = \\frac{R_b}{B_T} = \\frac{kR_s}{(1 + \\alpha)R_s} = \\frac{k}{1 + \\alpha}"),
          L([
            "With $\\alpha = 0.25$: BPSK gives 0.8, QPSK 1.6, 16-QAM 3.2, 64-QAM 4.8 and 256-QAM 6.4 bit/s/Hz.",
            "Radio bandwidth is limited and expensive, so systems with a high data rate use many bits per symbol.",
            "FSK needs more bandwidth than PSK at the same bit rate, so its spectral efficiency is lower.",
          ]),
        ] },

      { kind: "example", part: P4, title: "Example: bandwidth of a 16-QAM link",
        top: [T("A 16-QAM link sends 40 Mbit/s with raised-cosine pulses and $\\alpha = 0.25$. Find the symbol rate, the bandwidth on the carrier and the spectral efficiency.")],
        blocks: [EX([
          ["Given", "$M = 16$, $R_b = 40$ Mbit/s, $\\alpha = 0.25$"],
          ["Find", "$R_s$, $B_T$ and $\\rho$"],
          ["Model", "$R_s = R_b/k$, $B_T = (1 + \\alpha)R_s$ and $\\rho = R_b/B_T$"],
          ["Solve", M(["R_s = \\frac{40}{4} = 10\\ \\text{MBd}, \\qquad B_T = 1.25 \\times 10 = 12.5\\MHz",
            "\\rho = \\frac{40}{12.5} = 3.2\\ \\text{bit/s/Hz}"])],
          ["Check", "$k/(1 + \\alpha) = 4/1.25 = 3.2$, the same value."],
        ])] },

      { kind: "example", part: P4, title: "Example: the highest bit rate in a channel",
        top: [T("A channel 5 MHz wide carries QPSK with raised-cosine pulses and $\\alpha = 0.35$. Find the highest symbol rate and bit rate.")],
        blocks: [EX([
          ["Given", "$B_T = 5$ MHz, QPSK with $k = 2$, $\\alpha = 0.35$"],
          ["Find", "$R_s$ and $R_b$"],
          ["Model", "$B_T = (1 + \\alpha)R_s$, so $R_s = B_T/(1 + \\alpha)$; $R_b = kR_s$"],
          ["Solve", M(["R_s = \\frac{5\\times10^6}{1.35} = 3.70\\ \\text{MBd}",
            "R_b = 2 \\times 3.70 = 7.41\\ \\text{Mbit/s}"])],
          ["Check", "$\\rho = 7.41/5 = 1.48$ bit/s/Hz, which equals $2/1.35$."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: pulse shaping and bandwidth",
        blocks: [L([
          "Find the bandwidth on the carrier of BPSK at 1 Mbit/s with $\\alpha = 0$, $\\alpha = 0.5$ and $\\alpha = 1$.",
          "64-QAM with $\\alpha = 0.2$ must fit in a satellite channel 36 MHz wide. Find the highest bit rate.",
          "Explain why rectangular pulses are not used in a band with many neighbouring channels.",
        ], { ordered: true })],
        answer: [L([
          "1 MHz, 1.5 MHz and 2 MHz",
          "$R_s = 36/1.2 = 30$ MBd, $R_b = 6 \\times 30 = 180$ Mbit/s",
          "Their side lobes fall slowly and put power into the neighbouring channels.",
        ], { ordered: true })] },

      /* ---------------- 5. Detection and bit errors ---------------- */
      { kind: "concept", part: P5, title: "The correlation receiver",
        blocks: [L([
          "A coherent BPSK receiver multiplies the received signal $r(t)$ by a copy of the carrier, $A\\cos(2\\pi f_ct)$, with the same frequency and phase.",
          "It integrates the product over each bit. At the end of the bit, the output $z$ is $+E_b$ for a 1 and $-E_b$ for a 0, plus noise.",
          "The receiver samples $z$, decides 1 if $z > 0$ and 0 if $z < 0$, and resets the integrator for the next bit.",
          "The integrator adds up the signal over the whole bit, while the noise partly cancels. No other receiver makes fewer errors in white noise.",
        ])] },

      { kind: "visual", part: P5, title: "Coherent detection of BPSK",
        blocks: [
          T("Top: the received BPSK signal with noise. Middle: its product with the carrier. Bottom: the integrator output, sampled at the end of each bit."),
          W("corrDetect", { eb: 6 }),
        ] },

      { kind: "concept", part: P5, title: "Decision regions",
        blocks: [L([
          "For QPSK and QAM, the receiver has two correlators, one with the cosine and one with the sine. They give the received point $(I, Q)$.",
          "Noise moves the received point away from the sent point. The noise is Gaussian, with the same rms value $\\sigma$ in $I$ and in $Q$.",
          "The receiver chooses the nearest constellation point. This divides the plane into <b>decision regions</b>, one around each point.",
          "A symbol error occurs when the noise moves the point across a boundary into another region.",
        ])] },

      { kind: "visual", part: P5, title: "Constellations with noise",
        blocks: [
          T("1000 received symbols at the chosen $E_b/N_0$. The dashed lines are the boundaries of the decision regions, and the orange points are symbol errors."),
          W("constNoise", { mode: "16qam", eb: 10 }),
        ] },

      { kind: "concept", part: P5, title: "Bit error rate of BPSK",
        blocks: [
          T("The correlator output is $z = \\pm E_b + n_z$. The noise $n_z$ is Gaussian with the variance $\\sigma^2 = N_0E_b/2$. An error occurs when $n_z$ moves $z$ across zero:"),
          M("P_b = Q\\!\\left(\\frac{E_b}{\\sigma}\\right) = Q\\!\\left(\\sqrt{\\frac{2E_b}{N_0}}\\right)"),
          L([
            "$Q(x)$ is the probability that a Gaussian value with zero mean and $\\sigma = 1$ is larger than $x$ (earlier in this chapter).",
            "QPSK is two BPSK signals on the cosine and the sine, so it has the same $P_b$ for the same $E_b/N_0$.",
          ]),
        ] },

      { kind: "concept", part: P5, title: "The Q function",
        blocks: [
          T("$Q(x)$ is the area under the Gaussian curve ($\\sigma = 1$) above $x$. It falls fast as $x$ grows:"),
          TB(["$x$", "1", "2", "3", "4", "5"], [
            ["$Q(x)$", "0.159", "0.0228", "$1.35\\times10^{-3}$", "$3.17\\times10^{-5}$", "$2.87\\times10^{-7}$"],
          ], { widths: [160, 160, 180, 200, 210, null], full: true, center: [1, 2, 3, 4, 5] }),
          L([
            "For BPSK, $x^2 = 2E_b/N_0$. Example: $E_b/N_0 = 4.5$ (6.5 dB) gives $x = 3$ and $P_b = 1.35\\times10^{-3}$.",
            "From $x = 3$ to $x = 4$, $E_b/N_0$ grows by only 2.5 dB, but $P_b$ falls about 40 times.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "Bit error rate curves",
        blocks: [
          T("The bit error rate against $E_b/N_0$, with coherent detection and Gray coding. The vertical axis is logarithmic. Choose a method and move $E_b/N_0$."),
          W("berCurves", { set: "mary", mode: "bpsk", eb: 9.6 }),
        ] },

      { kind: "concept", part: P5, title: "Required Eb/N0",
        blocks: [
          T("The $E_b/N_0$ that each method needs for a given bit error rate, with coherent detection and Gray coding:"),
          TB(["Method", "$k$", "$P_b = 10^{-5}$", "$P_b = 10^{-6}$"], [
            ["BPSK, QPSK", "1, 2", "9.6 dB", "10.5 dB"],
            ["8-PSK", "3", "13.0 dB", "14.0 dB"],
            ["16-QAM", "4", "13.4 dB", "14.4 dB"],
            ["64-QAM", "6", "17.8 dB", "18.8 dB"],
            ["256-QAM", "8", "22.5 dB", "23.5 dB"],
          ], { widths: [280, 200, 300, null], full: true, center: [1, 2, 3] }),
          L(["Each extra bit per symbol needs more $E_b/N_0$. 16-QAM needs about 4 dB more than QPSK, as the distances between the points showed."]),
        ] },

      { kind: "example", part: P5, title: "Example: bit error rate of a link",
        top: [T("A BPSK receiver with NF = 3 dB receives −102 dBm at $R_b = 1$ Mbit/s. Find $E_b/N_0$, $P_b$ and the average number of bit errors per second.")],
        blocks: [EX([
          ["Given", "$S = -102$ dBm, NF = 3 dB, $R_b = 10^6$ bit/s, BPSK"],
          ["Find", "$E_b/N_0$, $P_b$ and the bit errors per second"],
          ["Model", "In dB, $E_b/N_0 = S - N_0 - 10\\log_{10}R_b$ with $N_0 = -174 + \\mathrm{NF}$ (earlier in this chapter). Then $P_b = Q(x)$ with $x^2 = 2E_b/N_0$."],
          ["Solve", M(["\\frac{E_b}{N_0} = -102 + 171 - 60 = 9.0\\dB = 7.94, \\qquad x = \\sqrt{2 \\times 7.94} = 3.99",
            "P_b \\approx Q(4) = 3.2\\times10^{-5}, \\qquad 10^6 \\times 3.2\\times10^{-5} = 32\\ \\text{errors per second}"])],
          ["Check", "About 3 bits in every $10^5$ are wrong. At 11 dB, $P_b$ would fall to $2.6\\times10^{-7}$."],
        ])] },

      { kind: "example", part: P5, title: "Example: received power for a bit error rate",
        top: [T("A 16-QAM receiver with NF = 5 dB must give $P_b = 10^{-6}$ at 10 Mbit/s. Find the smallest received power.")],
        blocks: [EX([
          ["Given", "16-QAM, $P_b = 10^{-6}$, NF = 5 dB, $R_b = 10^7$ bit/s"],
          ["Find", "$S_{\\min}$ in dBm"],
          ["Model", "The table gives $E_b/N_0 = 14.4$ dB. In dB, $S = E_b/N_0 + N_0 + 10\\log_{10}R_b$ with $N_0 = -174 + \\mathrm{NF}$."],
          ["Solve", M(["N_0 = -174 + 5 = -169\\ \\text{dBm/Hz}",
            "S_{\\min} = 14.4 + (-169) + 70 = -84.6\\dBm"])],
          ["Check", "QPSK needs only 10.5 dB, so it works down to −88.5 dBm, but it needs twice the bandwidth."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: bit errors",
        blocks: [L([
          "A BPSK link has $E_b/N_0 = 2$ (3.0 dB). Find $P_b$ with the table of $Q(x)$.",
          "A QPSK link at 2 Mbit/s has $P_b = 10^{-5}$. Find the average time between bit errors.",
          "Find how much more $E_b/N_0$ 64-QAM needs than QPSK for $P_b = 10^{-6}$.",
        ], { ordered: true })],
        answer: [L([
          "$x^2 = 4$, $x = 2$, $P_b = Q(2) = 0.0228$",
          "$2\\times10^6 \\times 10^{-5} = 20$ errors per second, so 50 ms between errors",
          "$18.8 - 10.5 = 8.3$ dB",
        ], { ordered: true })] },

      /* ---------------- 6. Coherent and noncoherent detection ---------------- */
      { kind: "concept", part: P6, title: "Carrier recovery",
        blocks: [L([
          "A coherent receiver needs a local carrier with the same frequency and phase as the received carrier.",
          "A phase error $\\theta$ multiplies the correlator output by $\\cos\\theta$, as in DSB (Chapter 4). At 90°, the output is zero.",
          "The receiver recovers the carrier from the received signal with a PLL (Chapter 5) or a similar loop.",
          "For BPSK, the recovered carrier can be 180° off, which inverts every bit. Differential encoding of the bits removes this problem.",
        ])] },

      { kind: "concept", part: P6, title: "Noncoherent detection",
        blocks: [L([
          "A <b>noncoherent</b> receiver does not need the carrier phase. It uses envelope detectors (Chapter 4).",
          "OOK: a band-pass filter at $f_c$ and an envelope detector. The receiver decides 1 when the envelope is above a threshold.",
          "FSK: two band-pass filters, at $f_0$ and at $f_1$, each with an envelope detector. The receiver decides for the larger envelope.",
          "Noncoherent receivers are simpler, but they need about 1 dB more $E_b/N_0$ than coherent receivers of the same method.",
        ])] },

      { kind: "concept", part: P6, title: "Differential PSK",
        blocks: [L([
          "<b>DPSK</b> sends each bit as a change of phase: a 0 changes the phase by 180°, and a 1 keeps the phase.",
          "The receiver multiplies each symbol by the previous symbol and integrates. The sign of the result gives the bit.",
          "The previous symbol is the phase reference, so no carrier recovery is needed, and the 180° ambiguity of BPSK does not matter.",
          "The reference symbol is also noisy, so DPSK needs about 1 dB more $E_b/N_0$ than BPSK. Bluetooth uses DPSK with 4 and 8 phases for its higher rates.",
        ])] },

      { kind: "concept", part: P6, title: "Bit errors of the binary methods",
        blocks: [
          T("With $E_b/N_0$ as a ratio, the binary methods have these bit error rates:"),
          M(["\\text{BPSK: } P_b = Q\\big(\\sqrt{2E_b/N_0}\\big) \\qquad\\quad \\text{DPSK: } P_b = \\tfrac{1}{2}\\,e^{-E_b/N_0}",
            "\\text{coherent FSK: } P_b = Q\\big(\\sqrt{E_b/N_0}\\big) \\qquad\\quad \\text{noncoherent FSK: } P_b = \\tfrac{1}{2}\\,e^{-E_b/2N_0}"]),
          TB(["Method", "Receiver", "$E_b/N_0$ for $P_b = 10^{-5}$"], [
            ["BPSK", "coherent", "9.6 dB"],
            ["DPSK", "differential", "10.3 dB"],
            ["FSK", "coherent", "12.6 dB"],
            ["FSK", "noncoherent", "13.4 dB"],
          ], { widths: [240, 400, null], full: true, center: [2] }),
        ] },

      { kind: "visual", part: P6, title: "Coherent and noncoherent methods",
        blocks: [
          T("FSK needs 3 dB more $E_b/N_0$ than BPSK, and the noncoherent receivers need about 1 dB more than the coherent ones."),
          W("berCurves", { set: "binary", mode: "dpsk", eb: 10.3 }),
        ] },

      { kind: "example", part: P6, title: "Example: coherent and noncoherent receivers",
        top: [T("A link has $E_b/N_0 = 10$ dB. Find $P_b$ for DPSK and for noncoherent FSK.")],
        blocks: [EX([
          ["Given", "$E_b/N_0 = 10$ dB, which is the ratio 10"],
          ["Find", "$P_b$ for DPSK and for noncoherent FSK"],
          ["Model", "DPSK: $P_b = 0.5e^{-E_b/N_0}$. Noncoherent FSK: $P_b = 0.5e^{-E_b/2N_0}$."],
          ["Solve", M(["\\text{DPSK: } P_b = 0.5\\,e^{-10} = 2.27\\times10^{-5}",
            "\\text{noncoherent FSK: } P_b = 0.5\\,e^{-5} = 3.37\\times10^{-3}"])],
          ["Check", "FSK makes about 150 times more errors. BPSK would give $3.9\\times10^{-6}$."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: coherent and noncoherent detection",
        blocks: [L([
          "Encode the bits 1 0 1 1 0 with DPSK, starting from the phase 0°.",
          "A BPSK receiver has a carrier phase error of 60°. Find by how many dB the effective $E_b/N_0$ falls.",
          "Find the $E_b/N_0$ in dB that gives $P_b = 10^{-4}$ with noncoherent FSK.",
        ], { ordered: true })],
        answer: [L([
          "0°, 180°, 180°, 180°, 0°",
          "The output falls to $\\cos60° = 0.5$, so the power ratio falls to 0.25: 6.0 dB",
          "$e^{-x/2} = 2\\times10^{-4}$ gives $x = 17.0$, which is 12.3 dB",
        ], { ordered: true })] },

      /* ---------------- 7. Modulation in real systems ---------------- */
      { kind: "concept", part: P7, title: "Choosing a modulation method",
        blocks: [
          T("More bits per symbol give a higher spectral efficiency, but they need more $E_b/N_0$:"),
          TB(["Method", "$k$", "$\\rho$ with $\\alpha = 0.25$", "$E_b/N_0$ for $P_b = 10^{-6}$"], [
            ["BPSK", "1", "0.8 bit/s/Hz", "10.5 dB"],
            ["QPSK", "2", "1.6 bit/s/Hz", "10.5 dB"],
            ["8-PSK", "3", "2.4 bit/s/Hz", "14.0 dB"],
            ["16-QAM", "4", "3.2 bit/s/Hz", "14.4 dB"],
            ["64-QAM", "6", "4.8 bit/s/Hz", "18.8 dB"],
            ["256-QAM", "8", "6.4 bit/s/Hz", "23.5 dB"],
          ], { widths: [240, 120, 360, null], full: true, center: [1, 2, 3] }),
          L(["A strong link can use many points. A weak link must use few points, or it makes too many errors."]),
        ] },

      { kind: "concept", part: P7, title: "Adaptive modulation and coding",
        blocks: [L([
          "The SNR of a radio link changes with the distance, obstacles and interference. One fixed method would be too slow on a strong link or fail on a weak one.",
          "The receiver measures the channel quality and reports it. The transmitter then chooses the <b>MCS</b> (modulation and coding scheme) for the next block of data.",
          "An error-correcting code adds check bits. The <b>code rate</b> $r_c$ is the fraction of the sent bits that are data, for example 3/4.",
          "The data rate is $R_b = kr_cR_s$. A 4G phone near the base station can use 256-QAM with $r_c$ above 0.9; at the cell edge, it uses QPSK with $r_c$ below 0.1.",
        ])] },

      { kind: "visual", part: P7, title: "Adaptive modulation and the Shannon limit",
        blocks: [
          T("The fastest uncoded method that gives $P_b = 10^{-6}$ at each SNR, with $B = R_s$. The dashed curve is the Shannon limit $\\log_2(1 + \\SNR)$ of Chapter 1."),
          W("adaptive", { snr: 18 }),
        ] },

      { kind: "concept", part: P7, title: "Modulation in Wi-Fi, 4G and 5G",
        blocks: [
          TB(["System", "Modulation"], [
            ["Bluetooth", "GFSK; DPSK for the higher rates"],
            ["GSM (2G)", "GMSK, a form of FSK with smooth pulses"],
            ["Wi-Fi 6 and 7", "OFDM with BPSK up to 1024-QAM and 4096-QAM"],
            ["4G LTE", "OFDM with QPSK, 16-QAM, 64-QAM and 256-QAM"],
            ["5G NR", "OFDM with QPSK up to 1024-QAM"],
            ["DVB-S2 (satellite TV)", "QPSK, 8-PSK, 16-APSK and 32-APSK"],
          ], { widths: [400, null], full: true }),
          L(["OFDM (Chapter 8) carries one QAM symbol on each subcarrier. APSK puts its points on a few circles, which suits the power amplifier of a satellite."]),
        ] },

      { kind: "example", part: P7, title: "Example: Wi-Fi data rates",
        top: [T("802.11a Wi-Fi sends 48 data subcarriers and one OFDM symbol every 4 µs (Chapter 8). Find the data rate with 64-QAM and $r_c = 3/4$, and with 16-QAM and $r_c = 1/2$.")],
        blocks: [EX([
          ["Given", "48 subcarriers, $T_{\\text{sym}} = 4\\us$; 64-QAM with $r_c = 3/4$; 16-QAM with $r_c = 1/2$"],
          ["Find", "$R_b$ for each MCS"],
          ["Model", "Each OFDM symbol carries $48 \\times k \\times r_c$ data bits, so $R_b = 48kr_c/T_{\\text{sym}}$."],
          ["Solve", M(["\\text{64-QAM: } R_b = \\frac{48 \\times 6 \\times 3/4}{4\\times10^{-6}} = 54\\ \\text{Mbit/s}",
            "\\text{16-QAM: } R_b = \\frac{48 \\times 4 \\times 1/2}{4\\times10^{-6}} = 24\\ \\text{Mbit/s}"])],
          ["Check", "54 Mbit/s is the highest rate of 802.11a, as in Chapter 8. A user far from the access point gets the lower rate."],
        ])] },

      { kind: "practice", part: P7, title: "Practice: modulation in real systems",
        blocks: [L([
          "A 20 MHz LTE carrier has 1200 subcarriers and 14 OFDM symbols per millisecond. Find the raw bit rate with 64-QAM and with 256-QAM, without coding.",
          "A link has SNR = 25 dB with $B = R_s$. Use $\\SNR = kE_b/N_0$ and the table to find the fastest method for $P_b = 10^{-6}$.",
          "Find the Shannon capacity of a 20 MHz channel with SNR = 20 dB, and compare it with 16-QAM at $R_s = 20$ MBd.",
        ], { ordered: true })],
        answer: [L([
          "$1200 \\times 14 \\times 6/10^{-3} = 100.8$ Mbit/s; with 256-QAM, 134.4 Mbit/s",
          "16-QAM needs $14.4 + 6.0 = 20.4$ dB and 64-QAM needs $18.8 + 7.8 = 26.6$ dB, more than 25 dB. The fastest method is 16-QAM",
          "$C = 20 \\times \\log_2101 = 133$ Mbit/s; 16-QAM gives 80 Mbit/s, which is 60 % of $C$",
        ], { ordered: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P8, title: "Summary (1)",
        blocks: [L([
          "Digital modulation keys the amplitude (ASK), the frequency (FSK) or the phase (PSK) of a carrier. QAM keys both the amplitude and the phase.",
          "A symbol carries $k = \\log_2M$ bits. The symbol rate is $R_s = R_b/k$, in baud.",
          "With rectangular pulses, ASK and BPSK need $B_T = 2R_b$, and FSK needs $|f_1 - f_0| + 2R_b$.",
          "A constellation shows each symbol as a point $(I, Q)$, with $A^2 = I^2 + Q^2$. Gray coding makes neighbouring labels differ in one bit.",
          "Raised-cosine pulses give no ISI and need $B_T = (1 + \\alpha)R_s$. The spectral efficiency is $\\rho = k/(1 + \\alpha)$.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (2)",
        blocks: [L([
          "A correlation receiver multiplies the signal by the carrier, integrates over each symbol and chooses the nearest point.",
          "BPSK and QPSK give $P_b = Q(x)$ with $x^2 = 2E_b/N_0$. They need 9.6 dB for $P_b = 10^{-5}$.",
          "More points need more $E_b/N_0$: 16-QAM needs about 4 dB more than QPSK, and 64-QAM needs about 8 dB more.",
          "Noncoherent receivers (envelope detectors and DPSK) need no carrier phase, but about 1 dB more $E_b/N_0$.",
          "Adaptive modulation and coding choose the MCS from the measured SNR. The data rate is $R_b = kr_cR_s$.",
        ])] },

      { kind: "formulas", part: P8, title: "Key formulas",
        blocks: [TB(["Quantity", "Formula"], [
          ["Bits and symbols", "$M = 2^k$, $R_s = R_b/k$, $T_s = kT_b$"],
          ["Binary bandwidth", "$B_T = 2R_b$ (ASK, BPSK), $B_T \\approx |f_1 - f_0| + 2R_b$ (FSK)"],
          ["IQ components", "$I = A\\cos\\phi$, $Q = A\\sin\\phi$, $A^2 = I^2 + Q^2$"],
          ["Raised cosine", "$B_T = (1 + \\alpha)R_s$, $\\rho = R_b/B_T = k/(1 + \\alpha)$"],
          ["BPSK, QPSK", "$P_b = Q(x)$, where $x^2 = 2E_b/N_0$"],
          ["DPSK, noncoherent FSK", "$P_b = 0.5e^{-E_b/N_0}$, $P_b = 0.5e^{-E_b/2N_0}$"],
          ["Data rate", "$R_b = kr_cR_s$"],
        ], { widths: [340, null], full: true })] },

      { kind: "terms", part: P8, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["Symbol", "a group of $k$ bits sent as one carrier state"],
          ["Baud", "the unit of the symbol rate: one symbol per second"],
          ["Constellation", "the points $(I, Q)$ of all symbols of a method"],
          ["Gray coding", "a labelling in which neighbouring points differ in one bit"],
          ["ISI", "pulses of other symbols present at a sampling instant"],
          ["Roll-off factor", "the extra bandwidth $\\alpha$ of a raised-cosine pulse"],
          ["MCS", "the modulation and code rate chosen for the channel"],
        ], { widths: [300, null], full: true })] },

      { kind: "review", part: P8, title: "Review questions (1)",
        blocks: [
          Q("1. A modem sends 4800 symbols per second with 16-QAM. Its bit rate is", ["1200 bit/s", "4800 bit/s", "19.2 kbit/s", "76.8 kbit/s"], 2),
          Q("2. In a constellation with Gray coding, neighbouring points differ in", ["one bit", "two bits", "all of their bits", "the amplitude only"], 0),
        ] },

      { kind: "review", part: P8, title: "Review questions (2)",
        blocks: [
          Q("3. For the same $E_b/N_0$, the lowest bit error rate is given by", ["BPSK", "coherent FSK", "noncoherent FSK", "16-QAM"], 0),
          Q("4. Raised-cosine pulses with $\\alpha = 0.5$ at 2 MBd need a bandwidth on the carrier of", ["1 MHz", "2 MHz", "3 MHz", "4 MHz"], 2),
        ] },

      { kind: "review", part: P8, title: "Review questions (3)",
        blocks: [L([
          "Explain why QPSK can send twice the bit rate of BPSK in the same bandwidth, with the same bit error rate.",
          "A QPSK link has $E_b/N_0 = 12.5$ (11.0 dB). Find $P_b$ with the table of $Q(x)$.",
          "A 64-QAM link with $\\alpha = 0.2$ sends 60 Mbit/s. Find $R_s$ and $B_T$.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "QPSK is two BPSK signals, on the cosine and on the sine, which do not disturb each other. Each carries $R_s$ bit/s in the same band, with the BPSK error rate.",
          "The same as BPSK: $x^2 = 25$, $x = 5$, $P_b = Q(5) = 2.87\\times10^{-7}$",
          "$R_s = 60/6 = 10$ MBd; $B_T = 1.2 \\times 10 = 12$ MHz",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P8, title: "Homework (1)",
        blocks: [L([
          "A 256-QAM link sends 80 Mbit/s with $\\alpha = 0.25$. Find $k$, $R_s$, $B_T$ and $\\rho$.",
          "Find $A$ and $\\phi$ of the 16-QAM symbol for the bits 0010. Use the labels 00, 01, 11, 10 for the levels −3, −1, 1, 3, with the first two bits for $I$.",
          "A BPSK link at 500 kbit/s has $E_b/N_0 = 8$ (9.0 dB). Find $P_b$ and the average number of bit errors per second.",
        ], { ordered: true })],
        answer: [L([
          "$k = 8$, $R_s = 10$ MBd, $B_T = 12.5$ MHz, $\\rho = 6.4$ bit/s/Hz",
          "$(I, Q) = (-3, 3)$, $A = 4.24$, $\\phi = 135°$",
          "$x = 4$, $P_b = 3.17\\times10^{-5}$; $5\\times10^5 \\times 3.17\\times10^{-5} = 16$ errors per second",
        ], { ordered: true })] },

      { kind: "homework", part: P8, title: "Homework (2)",
        blocks: [L([
          "A QPSK receiver with NF = 4 dB must give $P_b = 10^{-6}$ at 2 Mbit/s. Find the smallest received power in dBm.",
          "Find $P_b$ for DPSK and for noncoherent FSK at $E_b/N_0 = 12$ dB.",
          "With $B = R_s$, find the fastest method (BPSK, QPSK or M-QAM) that gives $P_b = 10^{-6}$ at SNR = 30 dB and at SNR = 12 dB.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$S_{\\min} = 10.5 + (-174 + 4) + 63.0 = -96.5$ dBm",
          "DPSK: $0.5e^{-15.85} = 6.5\\times10^{-8}$; FSK: $0.5e^{-7.92} = 1.8\\times10^{-4}$",
          "30 dB: 64-QAM, which needs 26.6 dB; 12 dB: BPSK, which needs 10.5 dB",
        ], { ordered: true, start: 4 })] },
    ],
  });
})();
