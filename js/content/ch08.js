/* Chapter 8 - Pulse Modulation and Baseband Coding */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Pulse modulation", P2 = "PAM", P3 = "PWM", P4 = "PPM", P5 = "PCM", P6 = "Line coding",
    P7 = "DPCM and delta modulation", P8 = "Chapter review";
  const S = App.dsp.sinc;

  App.registerChapter({
    id: "08", week: 9, title: "Pulse Modulation and Baseband Coding",
    slides: [
      /* ---------------- 1. Pulse modulation ---------------- */
      { kind: "concept", part: P1, title: "Pulse modulation",
        blocks: [L([
          "In <b>pulse modulation</b>, the carrier is a train of pulses, one pulse in each sampling interval $T_s$.",
          "Each sample of the message $m(t)$ changes one property of its pulse.",
          "<b>Analog pulse modulation</b> changes the amplitude (PAM), the width (PWM) or the position (PPM) of the pulse by any amount.",
          "<b>Digital pulse modulation</b> sends each sample as a code of bits: pulse code modulation (PCM) and delta modulation (DM).",
          "The channel is free between the pulses. Other messages can use these gaps (time-division multiplexing, Chapter 9).",
        ])] },

      { kind: "visual", part: P1, title: "PAM, PWM and PPM",
        blocks: [
          T("The same message $m(t)$ sent with PAM, PWM and PPM. The dots are the samples."),
          W("pulseTypes", { n: 10 }),
        ] },

      { kind: "concept", part: P1, title: "One model for PAM, PWM and PPM",
        blocks: [
          T("In all three methods, the property of a pulse is a rest value plus a constant times the sample $m$ of that pulse:"),
          TB(["Method", "Model", "Constant"], [
            ["PAM", "amplitude $A = A_0 + k_a m$", "$k_a$ in V/V"],
            ["PWM", "width $\\tau = \\tau_0 + k_w m$", "$k_w$ in µs/V"],
            ["PPM", "position $t = t_0 + k_t m$", "$k_t$ in µs/V"],
          ], { widths: [200, null, 300], full: true }),
          T("$A_0$, $\\tau_0$ and $t_0$ are the values for $m = 0$. The position $t$ is measured from the start of the slot of the pulse."),
        ] },

      { kind: "visual", part: P1, title: "The model for one pulse",
        blocks: [
          T("One slot of 100 µs, with $A_0 = 5$ V, $k_a = 1$, $\\tau_0 = t_0 = 50\\us$ and $k_w = k_t = 10$ µs/V."),
          W("pulseModel", { m: 1.5 }),
        ] },

      { kind: "concept", part: P1, title: "Solving a pulse modulation problem",
        blocks: [L([
          "Write the model: value = rest value + constant × sample.",
          "Find the rest value. It is given, or it is the centre of the slot, $T_s/2$.",
          "Find the constant. It is given, or it is the largest change divided by the largest $|m|$.",
          "Put in the sample with its sign, and solve for the unknown.",
          "Check that the pulse stays inside its slot: the width or the position is between 0 and $T_s$.",
        ], { ordered: true })] },

      { kind: "practice", part: P1, title: "Practice: name the pulse modulation",
        top: [T("Name the method that each sentence describes.")],
        cols: [
          [TB(["Description"], [
            ["The height of each pulse follows the sample."],
            ["The width of each pulse follows the sample."],
            ["Each pulse moves earlier or later in its slot."],
            ["Each sample is sent as a group of bits."],
          ], { full: true })],
          [],
        ], colw: [3, 2], answerCol: 1,
        answer: [TB(["Method"], [["PAM"], ["PWM"], ["PPM"], ["PCM"]], { full: true })] },

      { kind: "practice", part: P1, title: "Practice: one pulse with the model",
        blocks: [
          T("One slot is 100 µs long. $A_0 = 5$ V, $k_a = 1$ V/V, $\\tau_0 = t_0 = 50\\us$ and $k_w = k_t = 10$ µs/V. The sample is $m = -2$ V."),
          L([
            "Find the amplitude of the PAM pulse.",
            "Find the width of the PWM pulse.",
            "Find the position of the PPM pulse, and check that it stays inside the slot.",
          ], { ordered: true }),
        ],
        answer: [L([
          "$A = 5 + 1 \\times (-2) = 3$ V",
          "$\\tau = 50 + 10 \\times (-2) = 30\\us$",
          "$t = 50 + 10 \\times (-2) = 30\\us$, which is between 0 and 100 µs.",
        ], { ordered: true })] },

      /* ---------------- 2. PAM ---------------- */
      { kind: "concept", part: P2, title: "Pulse amplitude modulation (PAM)",
        blocks: [L([
          "In <b>PAM</b>, the amplitude of each pulse follows its sample: $A = A_0 + k_a m$. Only the amplitude changes; the width $\\tau$ and the position are fixed.",
          "<b>Flat-top PAM</b> uses a sample-and-hold circuit (Chapter 5). Each pulse keeps the value of its sample for the time $\\tau$.",
          "With $A_0 = 0$, the pulses are positive and negative. With $A_0 > k_a|m|_{\\max}$, all pulses are positive (<b>single-polarity PAM</b>).",
          "PAM is the first step of PCM, and it is used to share a channel in time (Chapter 9).",
        ])] },

      { kind: "concept", part: P2, title: "Demodulating PAM",
        blocks: [L([
          "A low-pass filter with the cutoff $W$ recovers $m(t)$ from the PAM pulses, if $f_s > 2W$.",
          "The output is the average of the pulses: about $\\tau/T_s$ times the message. The ratio $\\tau/T_s$ is the <b>duty cycle</b>.",
          "Flat-top pulses also make the high frequencies a little smaller (the aperture effect, Chapter 5).",
          "Noise adds directly to the pulse amplitudes. The receiver cannot separate it from the message, so PAM is sensitive to noise.",
        ])] },

      { kind: "visual", part: P2, title: "Low-pass filtering of PAM",
        blocks: [
          T("Blue: the PAM pulses. Green: the output of the low-pass filter. Dashed: the message. The slider sets the duty cycle $\\tau/T_s$."),
          W("pamRecon", { d: 0.4 }),
        ] },

      { kind: "example", part: P2, title: "Example: PAM pulse amplitudes",
        top: [T("The message $m(t) = 2\\cos(2\\pi \\cdot 1000t)$ V is sent with PAM, $f_s = 8\\kHz$, $A_0 = 3$ V and $k_a = 1$. Find $T_s$ and the amplitudes of pulses $n = 0$ to 4.")],
        blocks: [EX([
          ["Given", "$f_s = 8\\kHz$, $A_0 = 3$ V, $k_a = 1$, $m(t) = 2\\cos(2\\pi \\cdot 1000t)$ V"],
          ["Find", "$T_s$ and the amplitude $A$ of pulses 0, 1, 2, 3 and 4"],
          ["Model", "$A = A_0 + k_a m$, with the sample $m = m(nT_s)$ of pulse $n$"],
          ["Solve", M(["T_s = \\frac{1}{8000} = 125\\us, \\qquad m(nT_s) = 2\\cos(2\\pi \\cdot 1000 \\cdot n \\cdot 125\\us) = 2\\cos(\\pi n/4)",
            "m(nT_s) = 2,\\ 1.41,\\ 0,\\ -1.41,\\ -2\\V \\quad\\Rightarrow\\quad A = 5,\\ 4.41,\\ 3,\\ 1.59,\\ 1\\V"])],
          ["Check", "All amplitudes are between 1 V and 5 V, so all pulses are positive. Pulse 8 starts the next period of $m(t)$."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: PAM",
        blocks: [L([
          "The message $m(t) = 1.2\\cos(2\\pi \\cdot 2000t)$ V is sent with PAM, $f_s = 10\\kHz$, $A_0 = 1.5$ V and $k_a = 1$. Find the amplitudes of pulses $n = 0$ to 3. Are all pulses positive?",
          "A PAM receiver measures a pulse of 4.2 V. The system has $A_0 = 3$ V and $k_a = 2$. Find the sample.",
          "Noise of 0.2 V is added to a PAM pulse. The message has the peak 2 V and $k_a = 1$. Find the error of the recovered sample, as a percentage of the peak.",
        ], { ordered: true })],
        answer: [L([
          "2.70 V, 1.87 V, 0.53 V, 0.53 V. Yes: the smallest possible amplitude is $1.5 - 1.2 = 0.3$ V.",
          "$m = (4.2 - 3)/2 = 0.6$ V",
          "The error is 0.2 V, which is 10 % of the peak.",
        ], { ordered: true })] },

      /* ---------------- 3. PWM ---------------- */
      { kind: "concept", part: P3, title: "Pulse width modulation (PWM)",
        blocks: [L([
          "In <b>PWM</b>, the width of each pulse follows its sample: $\\tau = \\tau_0 + k_w m$. The amplitude $V_p$ and the start of each pulse are fixed.",
          "PWM is also called pulse duration modulation (PDM).",
          "The <b>duty cycle</b> $D = \\tau/T_s$ is the fraction of each period in which the pulse is on.",
          "The receiver only decides whether the signal is on or off, so amplitude noise has little effect. Noise moves the edges a little.",
        ])] },

      { kind: "concept", part: P3, title: "Making PWM with a comparator",
        blocks: [
          L([
            "A comparator compares $m(t)$ with a sawtooth $c(t)$ that rises from $-V_c$ to $V_c$ in each period $T_s$.",
            "The output is $V_p$ while $m(t) > c(t)$, and 0 otherwise. The pulse ends when the sawtooth reaches $m$:",
          ]),
          M("D = \\frac{\\tau}{T_s} = \\frac{m + V_c}{2V_c} = \\frac{1}{2} + \\frac{m}{2V_c}"),
          T("The message must stay between $-V_c$ and $V_c$. With a triangle instead of a sawtooth, both edges of the pulse move."),
        ] },

      { kind: "visual", part: P3, title: "The PWM comparator",
        blocks: [
          T("Top: the message $m(t)$ (orange) and the carrier $c(t)$ (blue). Bottom: the comparator output, which is high while $m(t) > c(t)$."),
          W("pwmComp", { kind: "saw", n: 10 }),
        ] },

      { kind: "concept", part: P3, title: "Average value and power of PWM",
        blocks: [
          T("A PWM signal switches between 0 and $V_p$ with the duty cycle $D$. In a resistor $R$:"),
          M("V_{\\text{avg}} = DV_p, \\qquad V_{\\text{rms}} = V_p\\sqrt{D}, \\qquad P = \\frac{V_{\\text{rms}}^2}{R} = \\frac{DV_p^2}{R}"),
          L([
            "A low-pass filter gives $V_{\\text{avg}}$, so it recovers $m(t)$ from PWM.",
            "A switch that is fully on or fully off loses little power. For this reason PWM controls motors, LED brightness and class-D audio amplifiers.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "Duty cycle, average and power",
        blocks: [
          T("A PWM signal with $V_p = 12$ V in a 6 Ω lamp. The slider sets $D$; the lamp shows the average power."),
          W("pwmAvg", { d: 0.35 }),
        ] },

      { kind: "example", part: P3, title: "Example: PWM from a comparator",
        top: [T("A PWM comparator uses a sawtooth from $-4$ V to 4 V at 20 kHz. Find $k_w$ and the pulse widths for the samples 1.6 V and $-2.4$ V.")],
        blocks: [EX([
          ["Given", "$V_c = 4$ V, $f_s = 20\\kHz$, so $T_s = 50\\us$; $m = 1.6$ V and $m = -2.4$ V"],
          ["Find", "$k_w$, and $\\tau$ for both samples"],
          ["Model", "$\\tau = DT_s$ with $D = 1/2 + m/(2V_c)$. So $\\tau_0 = T_s/2$ and $k_w = T_s/(2V_c)$."],
          ["Solve", M(["\\tau_0 = 25\\us, \\qquad k_w = \\frac{50\\us}{2 \\times 4\\V} = 6.25\\ \\mu\\text{s/V}",
            "\\tau = 25 + 6.25(1.6) = 35\\us, \\qquad \\tau = 25 + 6.25(-2.4) = 10\\us"])],
          ["Check", "$D = 0.7$ and $D = 0.2$. Both widths are between 0 and 50 µs, because $|m| < V_c$."],
        ])] },

      { kind: "example", part: P3, title: "Example: PWM power",
        top: [T("A PWM motor driver switches 24 V into a 12 Ω load with $D = 35$ %. Find $V_{\\text{avg}}$, $V_{\\text{rms}}$ and the average power $P$.")],
        blocks: [EX([
          ["Given", "$V_p = 24$ V, $R = 12$ Ω, $D = 0.35$"],
          ["Find", "$V_{\\text{avg}}$, $V_{\\text{rms}}$ and $P$"],
          ["Model", "$V_{\\text{avg}} = DV_p$, $V_{\\text{rms}} = V_p\\sqrt{D}$ and $P = DV_p^2/R$"],
          ["Solve", M(["V_{\\text{avg}} = 0.35 \\times 24 = 8.4\\V, \\qquad V_{\\text{rms}} = 24\\sqrt{0.35} = 14.2\\V",
            "P = \\frac{0.35 \\times 24^2}{12} = 16.8\\W"])],
          ["Check", "$V_{\\text{rms}}^2/R = 14.2^2/12 = 16.8$ W. Fully on ($D = 1$), the load would take 48 W."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: PWM",
        blocks: [L([
          "A PWM signal has $\\tau = 18\\us$ at $f_s = 25\\kHz$. Find $T_s$ and $D$.",
          "A 5 V PWM signal has the average value 3.2 V. Find $D$.",
          "A 12 V PWM signal with $D = 60$ % drives an 8 Ω heater. Find $V_{\\text{avg}}$, $V_{\\text{rms}}$ and $P$.",
        ], { ordered: true })],
        answer: [L([
          "$T_s = 40\\us$, $D = 18/40 = 0.45$",
          "$D = 3.2/5 = 0.64$",
          "$V_{\\text{avg}} = 7.2$ V, $V_{\\text{rms}} = 9.30$ V, $P = 10.8$ W",
        ], { ordered: true })] },

      /* ---------------- 4. PPM ---------------- */
      { kind: "concept", part: P4, title: "Pulse position modulation (PPM)",
        blocks: [L([
          "In <b>PPM</b>, all pulses have the same amplitude and the same short width. The <b>position</b> of each pulse in its slot follows its sample.",
          "The model is $t = t_0 + k_t m$. $t$ is the time from the start of the slot to the pulse, and $t_0$ is the <b>rest position</b> for $m = 0$.",
          "Pulse $n$ appears at the time $nT_s + t$ from the start of the signal.",
          "The receiver needs a time reference (a clock) to measure $t$ in each slot.",
          "All pulses have the same energy, so the transmitter power is constant. PPM is used in optical and infrared links.",
        ])] },

      { kind: "concept", part: P4, title: "Making and demodulating PPM",
        blocks: [L([
          "The trailing edges of a PWM signal from a sawtooth comparator move with the message.",
          "A differentiator marks each trailing edge, and a monostable circuit makes a short pulse of fixed width there. The result is PPM with $t_0 = T_s/2$.",
          "At the receiver, a flip-flop is set at the start of each slot and reset by the PPM pulse. This gives PWM again.",
          "A low-pass filter then recovers $m(t)$ from the PWM signal.",
        ])] },

      { kind: "visual", part: P4, title: "From PWM to PPM",
        blocks: [
          T("The steps that turn PWM into PPM, for ten slots."),
          W("ppmGen"),
        ] },

      { kind: "example", part: P4, title: "Example: PPM with a given constant",
        top: [T("A PPM system has $f_s = 8\\kHz$, the rest position at the centre of the slot and $k_t = 10$ µs/V. Find the pulse position for the sample $-2.5$ V.")],
        blocks: [EX([
          ["Given", "$f_s = 8\\kHz$, so $T_s = 125\\us$ and $t_0 = T_s/2 = 62.5\\us$; $k_t = 10$ µs/V; $m = -2.5$ V"],
          ["Find", "the position $t$ of the pulse in its slot"],
          ["Model", "$t = t_0 + k_t m$, with the rest position at the centre of the slot"],
          ["Solve", M("t = 62.5\\us + 10\\ \\mu\\text{s/V} \\times (-2.5\\V) = 62.5 - 25 = 37.5\\us")],
          ["Check", "The negative sample moves the pulse earlier. 37.5 µs is inside the slot of 125 µs."],
        ])] },

      { kind: "example", part: P4, title: "Example: PPM from the largest shift",
        top: [T("A PPM pulse rests at 20 µs. Its largest shift is 15 µs, at the largest message value 6 V. Find the position for the sample 2.4 V.")],
        blocks: [EX([
          ["Given", "$t_0 = 20\\us$; the largest shift 15 µs at $|m|_{\\max} = 6$ V; $m = 2.4$ V"],
          ["Find", "$k_t$ and the position $t$"],
          ["Model", "$k_t$ = largest shift / largest $|m|$. Then $t = t_0 + k_t m$."],
          ["Solve", M(["k_t = \\frac{15\\us}{6\\V} = 2.5\\ \\mu\\text{s/V}",
            "t = 20 + 2.5 \\times 2.4 = 20 + 6 = 26\\us"])],
          ["Check", "The shift 6 µs is 40 % of 15 µs, and the sample 2.4 V is 40 % of 6 V."],
        ])] },

      { kind: "example", part: P4, title: "Example: the sample from the position",
        top: [T("A PPM receiver uses $t_0 = 30\\us$ and $k_t = 4$ µs/V. A pulse arrives 21 µs after the start of its slot. Find the sample.")],
        blocks: [EX([
          ["Given", "$t_0 = 30\\us$, $k_t = 4$ µs/V, $t = 21\\us$"],
          ["Find", "the sample $m$"],
          ["Model", "Solve $t = t_0 + k_t m$ for $m$: $m = (t - t_0)/k_t$."],
          ["Solve", M("m = \\frac{21 - 30}{4} = \\frac{-9\\us}{4\\ \\mu\\text{s/V}} = -2.25\\V")],
          ["Check", "The pulse is earlier than its rest position, so the sample is negative: $30 + 4 \\times (-2.25) = 21$ µs."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: PPM",
        blocks: [L([
          "PPM has $T_s = 100\\us$, $t_0 = 50\\us$ and $k_t = 8$ µs/V. The sample of slot 3 is 1.5 V. Find $t$, and the time of the pulse from the start of slot 0.",
          "A PPM pulse rests at 40 µs, and $k_t = 5$ µs/V. The pulse is seen at 52.5 µs. Find the sample.",
          "PPM has $T_s = 80\\us$ and the rest position at the centre. The largest shift is 30 µs at 5 V. Find $k_t$, and $t$ for $m = -3.5$ V.",
        ], { ordered: true })],
        answer: [L([
          "$t = 50 + 8 \\times 1.5 = 62\\us$; the pulse is at $3 \\times 100 + 62 = 362\\us$",
          "$m = (52.5 - 40)/5 = 2.5$ V",
          "$k_t = 30/5 = 6$ µs/V; $t = 40 - 6 \\times 3.5 = 19\\us$",
        ], { ordered: true })] },

      { kind: "concept", part: P4, title: "PAM, PWM and PPM compared",
        blocks: [TB(["", "PAM", "PWM", "PPM"], [
          ["Message in", "amplitude", "width", "position"],
          ["Fixed", "width, position", "amplitude, start", "amplitude, width"],
          ["Effect of noise", "large", "small", "small"],
          ["Transmitter power", "changes", "changes", "constant"],
          ["Receiver needs", "low-pass filter", "low-pass filter", "time reference"],
          ["Use", "TDM, before PCM", "motors, LED dimming", "optical links"],
        ], { widths: [260, 270, 295, 295], full: true })] },

      /* ---------------- 5. PCM ---------------- */
      { kind: "concept", part: P5, title: "Pulse code modulation (PCM)",
        blocks: [L([
          "<b>PCM</b> sends each sample as a binary code. The transmitter samples $m(t)$, quantizes each sample to one of $L = 2^n$ levels, and encodes the level as $n$ bits (Chapter 5).",
          "The bits are sent one after another as pulses: a serial bit stream.",
          "The receiver decides whether each pulse is 1 or 0, decodes each code to its level, and a DAC and a low-pass filter give $m(t)$.",
          "Only the decision 1 or 0 must be correct. Repeaters regenerate the bits, so noise does not build up along the link.",
        ])] },

      { kind: "visual", part: P5, title: "From samples to a bit stream",
        blocks: [
          T("Top: the samples, their levels and codes, for the range $\\pm4$ V and $f_s = 8\\kHz$. Bottom: the bits in time."),
          W("pcmStream", { n: 3 }),
        ] },

      { kind: "concept", part: P5, title: "Bit rate and bandwidth",
        blocks: [
          T("A PCM signal with $n$ bits per sample and the sampling rate $f_s$ has the <b>bit rate</b> $R_b$ and the <b>bit duration</b> $T_b$:"),
          M("R_b = nf_s \\ \\ \\text{(bit/s)}, \\qquad T_b = \\frac{1}{R_b} = \\frac{T_s}{n}"),
          L([
            "The smallest bandwidth that can carry $R_b$ bits per second is $B_{\\min} = R_b/2$ (the Nyquist bandwidth, Chapter 11).",
            "Rectangular pulses need more: the main lobe of their spectrum ends at $R_b$.",
            "Telephone speech (G.711): $f_s = 8\\kHz$ and $n = 8$, so $R_b = 64$ kbit/s.",
          ]),
        ] },

      { kind: "concept", part: P5, title: "Bits, SQNR and bandwidth",
        blocks: [
          T("Each extra bit adds about 6 dB to the SQNR and adds $f_s/2$ to $B_{\\min}$. For $f_s = 8\\kHz$:"),
          TB(["$n$", "SQNR (dB)", "$R_b$ (kbit/s)", "$B_{\\min}$ (kHz)"], [
            ["4", "25.8", "32", "16"],
            ["8", "49.9", "64", "32"],
            ["12", "74.0", "96", "48"],
            ["16", "98.1", "128", "64"],
          ], { center: [0, 1, 2, 3], widths: [160, 240, 240, 240] }),
          T("The analog speech signal needs only 3.4 kHz. PCM uses more bandwidth, and gives a quality that noise does not reduce."),
        ] },

      { kind: "example", part: P5, title: "Example: bit rate of a sensor link",
        top: [T("A sensor signal with $W = 2\\kHz$ is sampled at 5 kHz with 10 bits per sample. Find $R_b$, $T_b$, $B_{\\min}$ and the SQNR.")],
        blocks: [EX([
          ["Given", "$W = 2\\kHz$, $f_s = 5\\kHz$, $n = 10$"],
          ["Find", "$R_b$, $T_b$, $B_{\\min}$ and the SQNR"],
          ["Model", "$R_b = nf_s$, $T_b = 1/R_b$, $B_{\\min} = R_b/2$ and $\\text{SQNR} = 6.02n + 1.76$ dB"],
          ["Solve", M(["R_b = 10 \\times 5000 = 50\\,000\\ \\text{bit/s}, \\qquad T_b = \\frac{1}{50\\,000} = 20\\us",
            "B_{\\min} = 25\\kHz, \\qquad \\text{SQNR} = 6.02 \\times 10 + 1.76 = 62.0\\dB"])],
          ["Check", "$f_s = 5\\kHz > 2W = 4\\kHz$, so there is no aliasing. $B_{\\min}$ is 12.5 times $W$."],
        ])] },

      { kind: "example", part: P5, title: "Example: audio CD",
        top: [T("An audio CD stores two channels. Each is sampled at 44.1 kHz with 16 bits. Find the bit rate and the data of one minute, in megabytes.")],
        blocks: [EX([
          ["Given", "2 channels, $f_s = 44.1\\kHz$, $n = 16$"],
          ["Find", "$R_b$, and the bytes in one minute"],
          ["Model", "$R_b$ = channels × $nf_s$; one byte is 8 bits"],
          ["Solve", M(["R_b = 2 \\times 16 \\times 44\\,100 = 1\\,411\\,200\\ \\text{bit/s} = 1.41\\ \\text{Mbit/s}",
            "\\text{one minute:}\\ \\frac{1\\,411\\,200 \\times 60}{8} = 10.6 \\times 10^6\\ \\text{bytes} = 10.6\\ \\text{MB}"])],
          ["Check", "The SQNR is $6.02 \\times 16 + 1.76 = 98.1$ dB. A CD of 74 minutes holds 783 MB of audio."],
        ])] },

      { kind: "example", part: P5, title: "Example: from the bit rate to the sampling rate",
        top: [T("A PCM link carries 96 kbit/s with 6 bits per sample. Find $f_s$, the highest message frequency and the SQNR.")],
        blocks: [EX([
          ["Given", "$R_b = 96$ kbit/s, $n = 6$"],
          ["Find", "$f_s$, the highest message frequency and the SQNR"],
          ["Model", "$f_s = R_b/n$, and the sampling theorem needs $W < f_s/2$"],
          ["Solve", M(["f_s = \\frac{96\\,000}{6} = 16\\kHz, \\qquad W < \\frac{f_s}{2} = 8\\kHz",
            "\\text{SQNR} = 6.02 \\times 6 + 1.76 = 37.9\\dB"])],
          ["Check", "$6 \\times 16\\,000 = 96\\,000$ bit/s. With fewer bits per sample, $f_s$ could be higher, but the SQNR would be lower."],
        ])] },

      { kind: "example", part: P5, title: "Example: designing a PCM system",
        top: [T("A message with $W = 5\\kHz$ is sampled at 1.2 times the Nyquist rate. The SQNR must be at least 40 dB. Find $f_s$, $n$, $R_b$ and $B_{\\min}$.")],
        blocks: [EX([
          ["Given", "$W = 5\\kHz$, $f_s = 1.2 \\times 2W$, SQNR at least 40 dB"],
          ["Find", "$f_s$, $n$, $R_b$ and $B_{\\min}$"],
          ["Model", "$6.02n + 1.76 \\ge 40$; the number of bits is rounded up"],
          ["Solve", M(["f_s = 1.2 \\times 10\\kHz = 12\\kHz, \\qquad n \\ge \\frac{40 - 1.76}{6.02} = 6.35 \\;\\Rightarrow\\; n = 7",
            "R_b = 7 \\times 12\\,000 = 84\\ \\text{kbit/s}, \\qquad B_{\\min} = 42\\kHz"])],
          ["Check", "With 7 bits the SQNR is 43.9 dB, and with 6 bits only 37.9 dB."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: PCM",
        blocks: [L([
          "Speech is sampled at 8 kHz with 7 bits per sample. Find $R_b$ and $B_{\\min}$.",
          "A PCM link carries 120 kbit/s with 10 bits per sample. Find $f_s$ and the highest message frequency.",
          "How many bits per sample give an SQNR of at least 60 dB? Find $R_b$ for $f_s = 8\\kHz$.",
        ], { ordered: true })],
        answer: [L([
          "$R_b = 56$ kbit/s, $B_{\\min} = 28\\kHz$",
          "$f_s = 12\\kHz$; the message must stay below 6 kHz",
          "$n \\ge 9.67$, so 10 bits; $R_b = 80$ kbit/s",
        ], { ordered: true })] },

      /* ---------------- 6. Line coding ---------------- */
      { kind: "concept", part: P6, title: "Line codes",
        blocks: [L([
          "A <b>line code</b> is the electrical waveform used to send the bits over a cable or another baseband channel.",
          "A good line code has a small bandwidth and no DC component, so it can pass through transformers and capacitors.",
          "It has enough level changes for the receiver to recover the bit clock, also in long runs of 0s or 1s.",
          "Some line codes also show errors, and some still work when the two wires are swapped.",
        ])] },

      { kind: "concept", part: P6, title: "NRZ and RZ codes",
        blocks: [L([
          "<b>Unipolar NRZ</b>: 1 is $+A$ for the whole bit and 0 is 0 V. NRZ means non-return-to-zero.",
          "<b>Polar NRZ</b>: 1 is $+A$ and 0 is $-A$ for the whole bit.",
          "<b>Unipolar RZ</b>: 1 is $+A$ for the first half of the bit and 0 V for the second half; 0 is 0 V. RZ means return-to-zero.",
          "A long run of equal bits gives no level change in the NRZ codes, so the receiver can lose the bit clock.",
        ])] },

      { kind: "concept", part: P6, title: "AMI and Manchester codes",
        blocks: [L([
          "<b>AMI</b> (alternate mark inversion, or bipolar): 0 is 0 V, and each 1 is $+A$ or $-A$, the opposite of the last 1.",
          "In AMI the positive and negative pulses cancel, so there is no DC. Two 1s in a row with the same sign show an error.",
          "<b>Manchester</b>: each bit has a level change in its middle. In Ethernet (IEEE 802.3), 1 goes from $-A$ to $+A$ and 0 from $+A$ to $-A$.",
          "Manchester has no DC and a change in every bit, so the clock is easy to recover. It needs twice the bandwidth of NRZ.",
        ])] },

      { kind: "visual", part: P6, title: "Five line codes",
        blocks: [
          T("The same bits in five line codes. Click a bit at the top to change it."),
          W("lineCodes", { bits: "1011000110" }),
        ] },

      { kind: "visual", part: P6, title: "Spectra of line codes",
        blocks: [
          T("How the power of three line codes is spread over frequency, for the same pulse height. The frequency is in units of $R_b$."),
          W("fnplot", { w: App.BW, h: 340, x: [0, 3], y: [0, 1.12], xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3], yticks: [], yaxisLine: false, xlabel: "$f/R_b$", xlabelAnchor: "bl", grid: false, pad: { l: 30, r: 110, t: 20, b: 44 },
            curves: [{ f: (x) => S(x) * S(x), cls: "s2", n: 900 },
              { f: (x) => Math.pow(S(x) * Math.sin(Math.PI * x), 2), cls: "s4", n: 900 },
              { f: (x) => Math.pow(S(x / 2) * Math.sin(Math.PI * x / 2), 2), cls: "s5", n: 900 }],
            labels: [[2, 0.95, "polar NRZ", "l", "c2"], [2, 0.78, "AMI", "l", "c4"], [2, 0.61, "Manchester", "l", "c5"]] }),
          T("Polar NRZ has the most power near 0 Hz. AMI and Manchester have no power at 0 Hz."),
        ] },

      { kind: "concept", part: P6, title: "Line codes compared",
        blocks: [
          TB(["Code", "DC", "First null", "Clock", "Use"], [
            ["Unipolar NRZ", "yes", "$R_b$", "poor", "logic circuits, UART"],
            ["Polar NRZ", "for long runs", "$R_b$", "poor", "RS-232"],
            ["Unipolar RZ", "yes", "$2R_b$", "from the 1s", "optical fibre"],
            ["AMI", "none", "$R_b$", "from the 1s", "T1 and E1 lines"],
            ["Manchester", "none", "$2R_b$", "every bit", "10 Mbit/s Ethernet"],
          ], { widths: [240, 210, 170, 200, null], full: true }),
          T("The first null is the frequency where the spectrum first falls to zero. It is used as the bandwidth of the code."),
        ] },

      { kind: "example", part: P6, title: "Example: an E1 line",
        top: [T("An E1 line carries 2.048 Mbit/s. Find the first-null bandwidth with polar NRZ, AMI and Manchester. Write the AMI levels for the bits 1011 0001.")],
        blocks: [EX([
          ["Given", "$R_b = 2.048$ Mbit/s; the bits 1011 0001"],
          ["Find", "the bandwidth of each code, and the AMI levels"],
          ["Model", "First null: $R_b$ for NRZ and AMI, $2R_b$ for Manchester. AMI: 0 is 0 V, and each 1 has the opposite sign of the last 1."],
          ["Solve", "Polar NRZ and AMI: 2.048 MHz. Manchester: 4.096 MHz. AMI levels: $+A$, 0, $-A$, $+A$, 0, 0, 0, $-A$."],
          ["Check", "The AMI levels add up to zero: no DC. E1 uses HDB3, which is AMI with a rule for long runs of 0s."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: line codes",
        blocks: [L([
          "Write the levels of the bits 0110 1000 in polar NRZ, AMI and Manchester (IEEE 802.3).",
          "A link must carry 10 Mbit/s over a cable with a bandwidth of 12 MHz. Which codes of the table fit, by the first null?",
          "Explain why a long run of 0s is a problem in AMI, but not in Manchester.",
        ], { ordered: true })],
        answer: [L([
          "Polar NRZ: − + + − + − − −. AMI: 0 + − 0 + 0 0 0. Manchester: $+-$, $-+$, $-+$, $+-$, $-+$, $+-$, $+-$, $+-$.",
          "Unipolar NRZ, polar NRZ and AMI need 10 MHz. Unipolar RZ and Manchester need 20 MHz.",
          "In AMI each 0 is 0 V, so a run of 0s has no level change and the clock is lost. Manchester changes level in every bit.",
        ], { ordered: true })] },

      /* ---------------- 7. DPCM and delta modulation ---------------- */
      { kind: "concept", part: P7, title: "Differential PCM",
        blocks: [L([
          "Neighbouring samples of speech and video are close in value. Their difference is much smaller than the samples.",
          "<b>Differential PCM</b> (DPCM) predicts each sample from the past samples, and sends only the prediction error, quantized.",
          "A small error needs fewer bits for the same step size, so the bit rate is lower.",
          "ADPCM (G.726) sends telephone speech with 4 bits per sample: $4 \\times 8\\kHz = 32$ kbit/s, half of G.711.",
        ])] },

      { kind: "concept", part: P7, title: "Delta modulation",
        blocks: [L([
          "<b>Delta modulation</b> (DM) is DPCM with 1 bit per sample. The prediction is a staircase $m_q(t)$.",
          "At each sample, if $m > m_q$ the bit is 1 and the staircase goes up by the step $\\delta$. Otherwise the bit is 0 and it goes down by $\\delta$.",
          "The bit rate is $R_b = f_s$. DM samples many times faster than the Nyquist rate, so that small steps can follow $m(t)$.",
          "The receiver builds the same staircase from the bits, and smooths it with a low-pass filter.",
        ])] },

      { kind: "concept", part: P7, title: "Slope overload and granular noise",
        blocks: [
          T("The staircase can rise at most $\\delta$ in each $T_s$, so its largest slope is $\\delta f_s$. To follow $m(t)$:"),
          M("\\delta f_s \\ge \\left|\\frac{dm}{dt}\\right|_{\\max}, \\qquad \\text{for } m(t) = A_m\\cos(2\\pi f_m t):\\quad \\delta f_s \\ge 2\\pi f_m A_m"),
          L([
            "If the message changes faster, the staircase falls behind: <b>slope overload</b>.",
            "Where the message is almost flat, the staircase moves up and down by $\\delta$: <b>granular noise</b>.",
            "A large $\\delta$ reduces slope overload but adds granular noise. <b>Adaptive DM</b> changes $\\delta$ with the slope.",
          ]),
        ] },

      { kind: "visual", part: P7, title: "A delta modulator",
        blocks: [
          T("The message (orange), the staircase $m_q(t)$ (blue) and the bits, for $f_m = 1\\kHz$ and $f_s = 32\\kHz$."),
          W("deltaMod", { d: 0.15, a: 1.5 }),
        ] },

      { kind: "example", part: P7, title: "Example: the smallest step",
        top: [T("The message $m(t) = 1.5\\cos(2\\pi \\cdot 1000t)$ V is sent with DM at $f_s = 48\\kHz$. Find the smallest $\\delta$ without slope overload, and $R_b$.")],
        blocks: [EX([
          ["Given", "$A_m = 1.5$ V, $f_m = 1\\kHz$, $f_s = 48\\kHz$"],
          ["Find", "the smallest $\\delta$, and $R_b$"],
          ["Model", "No slope overload: $\\delta f_s \\ge 2\\pi f_m A_m$. In DM, $R_b = f_s$."],
          ["Solve", M(["\\delta \\ge \\frac{2\\pi f_m A_m}{f_s} = \\frac{2\\pi \\times 1000 \\times 1.5}{48\\,000} = 0.196\\V",
            "R_b = f_s = 48\\ \\text{kbit/s}"])],
          ["Check", "The staircase can rise $0.196 \\times 48 = 9.42$ V/ms, the same as the largest slope $2\\pi \\times 1 \\times 1.5 = 9.42$ V/ms."],
        ])] },

      { kind: "example", part: P7, title: "Example: the largest amplitude",
        top: [T("A delta modulator has $\\delta = 0.1$ V and $f_s = 40\\kHz$. Find the largest amplitude of a 2 kHz tone that it can follow.")],
        blocks: [EX([
          ["Given", "$\\delta = 0.1$ V, $f_s = 40\\kHz$, $f_m = 2\\kHz$"],
          ["Find", "the largest $A_m$ without slope overload"],
          ["Model", "$2\\pi f_m A_m \\le \\delta f_s$, so $A_m \\le \\delta f_s/(2\\pi f_m)$"],
          ["Solve", M("A_m \\le \\frac{0.1 \\times 40\\,000}{2\\pi \\times 2000} = \\frac{4000}{12\\,566} = 0.318\\V")],
          ["Check", "A tone at 1 kHz could have twice this amplitude. In DM, the largest amplitude falls as the frequency rises."],
        ])] },

      { kind: "practice", part: P7, title: "Practice: delta modulation",
        blocks: [L([
          "A DM system has $\\delta = 0.2$ V and $f_s = 32\\kHz$. Find the largest slope of the staircase, in V/ms.",
          "For the same system, find the highest frequency of a 1 V tone without slope overload.",
          "A tone of 1 V at 3.4 kHz is sent with DM at 64 kHz. Find the smallest $\\delta$.",
        ], { ordered: true })],
        answer: [L([
          "$\\delta f_s = 0.2 \\times 32\\,000 = 6400$ V/s = 6.4 V/ms",
          "$f_m \\le 6400/(2\\pi \\times 1) = 1.02\\kHz$",
          "$\\delta \\ge 2\\pi \\times 3400 \\times 1/64\\,000 = 0.334$ V",
        ], { ordered: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P8, title: "Summary (1)",
        blocks: [L([
          "Pulse modulation uses one pulse per sample. PAM, PWM and PPM change the amplitude, the width or the position of the pulse.",
          "All three follow one model: value = rest value + constant × sample, for example $t = t_0 + k_t m$ in PPM.",
          "A low-pass filter demodulates PAM. Noise adds to the PAM amplitudes.",
          "A comparator with a sawtooth makes PWM with $D = 1/2 + m/(2V_c)$. $V_{\\text{avg}} = DV_p$ and $P = DV_p^2/R$.",
          "PPM pulses start at the trailing edges of PWM. The receiver needs a time reference.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (2)",
        blocks: [L([
          "PCM samples, quantizes and encodes: $R_b = nf_s$ and $B_{\\min} = R_b/2$.",
          "Each extra bit adds 6 dB to the SQNR and $f_s/2$ to the bandwidth.",
          "NRZ codes and AMI need the bandwidth $R_b$; Manchester needs $2R_b$ but has a change in every bit. AMI and Manchester have no DC.",
          "DPCM sends the difference from a prediction. DM sends 1 bit per sample, so $R_b = f_s$.",
          "DM needs $\\delta f_s \\ge 2\\pi f_m A_m$ to avoid slope overload. A large $\\delta$ gives granular noise.",
        ])] },

      { kind: "formulas", part: P8, title: "Key formulas (1)",
        blocks: [TB(["Quantity", "Formula"], [
          ["PAM", "$A = A_0 + k_a m$"],
          ["PWM", "$\\tau = \\tau_0 + k_w m$, $D = \\tau/T_s$"],
          ["PPM", "$t = t_0 + k_t m$, pulse $n$ at $nT_s + t$"],
          ["Constant from the largest values", "$k$ = largest change / largest $|m|$"],
          ["Sawtooth comparator", "$D = 1/2 + m/(2V_c)$"],
          ["PWM average and power", "$V_{\\text{avg}} = DV_p$, $P = DV_p^2/R$"],
        ], { widths: [440, null], full: true })] },

      { kind: "formulas", part: P8, title: "Key formulas (2)",
        blocks: [TB(["Quantity", "Formula"], [
          ["Bit rate", "$R_b = nf_s$, $T_b = 1/R_b$"],
          ["Minimum bandwidth", "$B_{\\min} = R_b/2$"],
          ["SQNR (full-range sinusoid)", "$6.02n + 1.76$ dB"],
          ["First null of a line code", "$R_b$ (NRZ, AMI), $2R_b$ (RZ, Manchester)"],
          ["DM bit rate", "$R_b = f_s$"],
          ["DM without slope overload", "$\\delta f_s \\ge 2\\pi f_m A_m$"],
        ], { widths: [440, null], full: true })] },

      { kind: "terms", part: P8, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["Pulse modulation", "one pulse per sample; the sample changes one property of the pulse"],
          ["Duty cycle", "$D = \\tau/T_s$, the fraction of the period in which the pulse is on"],
          ["Rest position", "$t_0$, the position of a PPM pulse for $m = 0$"],
          ["Bit rate", "$R_b$, the number of bits sent per second"],
          ["Line code", "the waveform used to send bits over a baseband channel"],
          ["Slope overload", "the DM staircase cannot change as fast as $m(t)$"],
          ["Granular noise", "the DM staircase moves up and down where $m(t)$ is flat"],
        ], { widths: [300, null], full: true })] },

      { kind: "review", part: P8, title: "Review questions (1)",
        blocks: [
          Q("1. In PWM, which property of the pulses carries the message?", ["the amplitude", "the width", "the position", "the number of pulses"], 1),
          Q("2. A PCM system samples at 16 kHz with 12 bits per sample. The bit rate is", ["28 kbit/s", "96 kbit/s", "192 kbit/s", "384 kbit/s"], 2),
        ] },

      { kind: "review", part: P8, title: "Review questions (2)",
        blocks: [
          Q("3. Which line code has a level change in the middle of every bit?", ["unipolar NRZ", "polar NRZ", "AMI", "Manchester"], 3),
          Q("4. Slope overload in delta modulation happens when", ["$\\delta f_s$ is below the largest slope of $m(t)$", "$\\delta$ is too large", "$f_s$ is above $2W$", "the message is flat"], 0),
        ] },

      { kind: "review", part: P8, title: "Review questions (3)",
        blocks: [L([
          "Explain why noise affects PAM more than PWM and PPM.",
          "A PPM system has $T_s = 50\\us$, $t_0 = 25\\us$ and $k_t = 3$ µs/V. Find $t$ for $m = -2$ V, and $m$ for a pulse at 31 µs.",
          "A message with $W = 4\\kHz$ is sampled at 10 kHz. The SQNR must be at least 50 dB. Find $n$, $R_b$ and $B_{\\min}$.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "In PAM the message is in the amplitude, and noise adds to the amplitude. PWM and PPM receivers only decide on or off and measure the edges, so amplitude noise is removed.",
          "$t = 25 - 3 \\times 2 = 19\\us$; $m = (31 - 25)/3 = 2$ V",
          "$n \\ge 8.01$, so $n = 9$ (55.9 dB); $R_b = 90$ kbit/s; $B_{\\min} = 45\\kHz$",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P8, title: "Homework (1)",
        blocks: [L([
          "The message $m(t) = 1.5\\sin(2\\pi \\cdot 500t)$ V is sent with PAM, $f_s = 4\\kHz$, $A_0 = 2$ V and $k_a = 1$. Find $T_s$ and the amplitudes of pulses $n = 0$ to 4.",
          "A PWM comparator uses a sawtooth from $-5$ V to 5 V at 10 kHz. Find $k_w$, and find $\\tau$ and $D$ for the samples $-2$ V, 0 V and 3 V.",
          "PPM has $T_s = 200\\us$ and $t_0 = T_s/2$. The largest shift is 60 µs at 4 V. Find $k_t$, $t$ for $m = -1.4$ V, and $m$ for a pulse at 130 µs.",
        ], { ordered: true })],
        answer: [L([
          "$T_s = 250\\us$; 2.00 V, 3.06 V, 3.50 V, 3.06 V, 2.00 V",
          "$k_w = 100\\us/10$ V = 10 µs/V; 30 µs (30 %), 50 µs (50 %), 80 µs (80 %)",
          "$k_t = 15$ µs/V; $t = 100 - 21 = 79\\us$; $m = (130 - 100)/15 = 2$ V",
        ], { ordered: true })] },

      { kind: "homework", part: P8, title: "Homework (2)",
        blocks: [L([
          "A PCM system samples a 15 kHz message at 32 kHz with 14 bits per sample. Find $R_b$, $B_{\\min}$ and the SQNR.",
          "Write the levels of the bits 1100 1011 in polar NRZ, AMI and Manchester. Find the first-null bandwidth of each code at 1 Mbit/s.",
          "The message $m(t) = 0.8\\cos(2\\pi \\cdot 1500t)$ V is sent with DM and $\\delta = 50$ mV. Find the smallest $f_s$ and the bit rate.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$R_b = 448$ kbit/s, $B_{\\min} = 224\\kHz$, SQNR = 86.0 dB",
          "Polar NRZ: + + − − + − + +. AMI: + − 0 0 + 0 − +. Manchester: $-+$, $-+$, $+-$, $+-$, $-+$, $+-$, $-+$, $-+$. NRZ and AMI: 1 MHz; Manchester: 2 MHz.",
          "$f_s \\ge 2\\pi \\times 1500 \\times 0.8/0.05 = 150.8\\kHz$; $R_b = 150.8$ kbit/s",
        ], { ordered: true, start: 4 })] },
    ],
  });
})();
