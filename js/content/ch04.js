/* Chapter 4 - Sampling and Quantization */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Analog to digital", P2 = "Sampling", P3 = "Aliasing", P4 = "Reconstruction",
    P5 = "Quantization", P6 = "Companding", P7 = "Chapter review";

  App.registerChapter({
    id: "04", week: 4, title: "Sampling and Quantization",
    slides: [
      /* ---------------- 1. Analog to digital ---------------- */
      { kind: "concept", part: P1, title: "From analog to digital",
        blocks: [L([
          "An analog signal has a value at every instant, and the value can be any number in a range.",
          "An <b>analog-to-digital converter</b> (ADC) changes it into a sequence of numbers in three steps: sampling, quantization and encoding.",
          "<b>Sampling</b> takes the value every $T_s$ seconds. <b>Quantization</b> rounds each sample to one of $L$ levels. <b>Encoding</b> writes each level as $n$ bits.",
          "A digital signal can be regenerated without added noise, stored, and processed by a computer (Chapter 1).",
        ])] },

      { kind: "visual", part: P1, title: "Sampling, quantization and encoding",
        blocks: [
          T("The steps of an analog-to-digital converter with 3 bits ($L = 8$ levels) for the range $-4$ V to 4 V."),
          W("adChain"),
        ] },

      { kind: "practice", part: P1, title: "Practice: an analog-to-digital converter",
        blocks: [
          T("An ADC takes one sample every 125 µs and rounds each sample to one of 256 levels."),
          L([
            "Find the number of samples per second.",
            "Find the number of bits for each sample.",
            "Find the number of bits per second at the output.",
            "Name the step that makes the time discrete, and the step that makes the amplitude discrete.",
          ], { ordered: true }),
        ],
        answer: [L([
          "$1/(125\\us) = 8000$ samples per second.",
          "$256 = 2^8$, so 8 bits for each sample.",
          "$8000 \\times 8 = 64\\,000$ b/s = 64 kb/s.",
          "Sampling makes the time discrete. Quantization makes the amplitude discrete.",
        ], { ordered: true })] },

      /* ---------------- 2. Sampling ---------------- */
      { kind: "concept", part: P2, title: "Ideal sampling",
        blocks: [
          T("Ideal sampling multiplies the signal by a train of unit impulses, one every $T_s$ seconds:"),
          M("x_s(t) = x(t)\\sum_{n=-\\infty}^{\\infty}\\delta(t - nT_s) = \\sum_{n=-\\infty}^{\\infty} x(nT_s)\\,\\delta(t - nT_s)"),
          L([
            "$T_s$ is the <b>sampling interval</b>. $f_s = 1/T_s$ is the <b>sampling rate</b>, in samples per second (Sa/s) or Hz.",
            "The numbers $x(nT_s)$ are the <b>samples</b> of $x(t)$. They are often written $x[n]$.",
            "Between the samples, $x_s(t)$ is zero: the values of $x(t)$ there are not kept.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "The spectrum of a sampled signal",
        blocks: [
          T("The impulse train has spectral lines at $0, \\pm f_s, \\pm 2f_s, \\dots$. The multiplication property of Chapter 3 then gives"),
          M("X_s(f) = f_s \\sum_{k=-\\infty}^{\\infty} X(f - kf_s)"),
          L([
            "The spectrum of the sampled signal is the spectrum $X(f)$, repeated every $f_s$ and multiplied by $f_s$.",
            "A message with the bandwidth $W$ has copies from $kf_s - W$ to $kf_s + W$.",
            "If $f_s > 2W$, the copies do not overlap, and a low-pass filter can take out the copy at $f = 0$.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Copies of the spectrum",
        blocks: [
          T("Top: a message with $W = 1\\kHz$ and its samples. Bottom: the copy at $f = 0$ and the copies at $kf_s$. The dashed lines are at $\\pm f_s/2$."),
          W("sampSpec", { fs: 3 }),
        ] },

      { kind: "concept", part: P2, title: "The sampling theorem",
        blocks: [L([
          "<b>Sampling theorem</b>: a signal with no components above $W$ can be recovered exactly from its samples if $f_s > 2W$.",
          "The lowest sampling rate, $2W$, is the <b>Nyquist rate</b>. Its inverse, $1/(2W)$, is the <b>Nyquist interval</b>.",
          "Real systems sample faster than $2W$, so that a real filter can separate the copies. The gap between the copies is the <b>guard band</b>.",
          "Telephone speech: $W = 3.4\\kHz$ and $f_s = 8\\kHz$. Audio CD: $W = 20\\kHz$ and $f_s = 44.1\\kHz$.",
        ])] },

      { kind: "example", part: P2, title: "Example: Nyquist rate of a product",
        top: [T("Find the Nyquist rate and the Nyquist interval of $x(t) = 4\\cos(2\\pi \\cdot 300t)\\cos(2\\pi \\cdot 1200t)$.")],
        blocks: [EX([
          ["Given", "$x(t) = 4\\cos(2\\pi \\cdot 300t)\\cos(2\\pi \\cdot 1200t)$"],
          ["Find", "the highest frequency $W$, the Nyquist rate $2W$ and the Nyquist interval"],
          ["Model", "Write the product as a sum of cosines (Chapter 3). $W$ is the highest frequency in the sum."],
          ["Solve", M(["x(t) = 2\\cos(2\\pi \\cdot 900t) + 2\\cos(2\\pi \\cdot 1500t)",
            "W = 1500\\Hz, \\qquad 2W = 3\\kHz, \\qquad \\frac{1}{2W} = 333\\us"])],
          ["Check", "$W$ is not 1200 Hz, the carrier: the product moves the 300 Hz tone to 900 Hz and 1500 Hz."],
        ])] },

      { kind: "example", part: P2, title: "Example: guard band of an audio CD",
        top: [T("An audio CD stores music with $W = 20\\kHz$ at $f_s = 44.1\\kHz$. Find the guard band and the start of the first copy of the spectrum.")],
        blocks: [EX([
          ["Given", "$W = 20\\kHz$, $f_s = 44.1\\kHz$"],
          ["Find", "the lowest frequency of the first copy, and the guard band"],
          ["Model", "The first copy is from $f_s - W$ to $f_s + W$. The guard band is from $W$ to $f_s - W$."],
          ["Solve", M("f_s - W = 44.1 - 20 = 24.1\\kHz, \\qquad \\text{guard band} = 24.1 - 20 = 4.1\\kHz")],
          ["Check", "$f_s - 2W = 4.1\\kHz$. The reconstruction filter must pass 20 kHz and stop 24.1 kHz."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: sampling rate",
        blocks: [L([
          "A signal has its highest frequency at 5 kHz. Find the Nyquist rate and the Nyquist interval.",
          "Find the Nyquist rate of $x(t) = 5\\sinc(4000t)$ (Chapter 3).",
          "Speech with $W = 3.4\\kHz$ is sampled at 8 kHz. Find the guard band.",
        ], { ordered: true })],
        answer: [L([
          "$2W = 10\\kHz$; $1/(2W) = 100\\us$",
          "$\\sinc(2Wt)$ with $2W = 4000$: $W = 2\\kHz$, so the Nyquist rate is 4 kHz",
          "$f_s - 2W = 8 - 6.8 = 1.2\\kHz$, from 3.4 kHz to 4.6 kHz",
        ], { ordered: true })] },

      /* ---------------- 3. Aliasing ---------------- */
      { kind: "concept", part: P3, title: "Aliasing",
        blocks: [L([
          "If $f_s < 2W$, the copies of the spectrum overlap. A part of a copy falls into the band of the message.",
          "A component above $f_s/2$ then appears at a lower frequency. This lower frequency is its <b>alias</b>.",
          "After sampling, the alias cannot be separated from the message. The error is permanent.",
          "$f_s/2$ is the <b>folding frequency</b>: the frequencies above it fold back below it.",
        ])] },

      { kind: "concept", part: P3, title: "Finding the alias frequency",
        blocks: [
          T("A sinusoid at the frequency $f$, sampled at $f_s$, gives the same samples as a sinusoid at"),
          M("f_a = |f - kf_s|, \\qquad \\text{with the integer } k \\text{ that gives } 0 \\le f_a \\le f_s/2"),
          L([
            "The reason: $\\cos(2\\pi f nT_s) = \\cos(2\\pi (f - kf_s) nT_s)$, because $2\\pi kf_s nT_s = 2\\pi kn$.",
            "Example: $f_s = 10\\kHz$. A tone at 7 kHz gives $|7 - 10| = 3\\kHz$. A tone at 13 kHz also gives 3 kHz.",
            "A tone below $f_s/2$ keeps its frequency: $f_a = f$.",
          ]),
        ] },

      { kind: "visual", part: P3, title: "An aliased sinusoid",
        blocks: [
          T("Left: a sinusoid at $f$ (thin), its samples at $f_s = 10\\kHz$, and the sinusoid at $f_a$ through the same samples. Right: $f_a$ against $f$."),
          W("aliasSine", { f: 7 }),
        ] },

      { kind: "visual", part: P3, title: "A wheel in a film",
        blocks: [
          T("A film takes 24 pictures per second. A wheel at 26 rev/s turns $26/24$ turns between two pictures, so in the film it seems to turn at 2 rev/s."),
          W("wagonWheel", { f: 26 }),
        ] },

      { kind: "example", part: P3, title: "Example: alias frequencies",
        top: [T("A signal has components at 2, 7 and 13 kHz. It is sampled at 10 kHz without a filter. Which frequencies are in the samples?")],
        blocks: [EX([
          ["Given", "$f$ = 2, 7 and 13 kHz; $f_s = 10\\kHz$"],
          ["Find", "the alias $f_a$ of each component"],
          ["Model", "$f_a = |f - kf_s|$ with $0 \\le f_a \\le f_s/2 = 5\\kHz$"],
          ["Solve", TB(["$f$ (kHz)", "2", "7", "13"], [["$k$", "0", "1", "1"], ["$f_a$ (kHz)", "2", "3", "3"]], { center: [1, 2, 3], widths: [220, 130, 130, 130] })],
          ["Check", "Only 2 kHz is below $f_s/2$. The tones at 7 kHz and 13 kHz both appear at 3 kHz, a frequency that was not in the signal."],
        ])] },

      { kind: "concept", part: P3, title: "The anti-aliasing filter",
        blocks: [L([
          "An <b>anti-aliasing filter</b> is a low-pass filter before the sampler. It removes the components above $f_s/2$.",
          "Noise and interference above $f_s/2$ would also fold into the message band, so the filter is always needed.",
          "A real filter needs a transition band. It must pass $W$, and stop everything above $f_s - W$, which would alias into the band 0 to $W$.",
          "A higher $f_s$ gives a wider transition band and a simpler filter.",
        ])] },

      { kind: "example", part: P3, title: "Example: anti-aliasing filter for speech",
        top: [T("A telephone system samples speech at $f_s = 8\\kHz$. The speech band ends at $W = 3.4\\kHz$. Find the edges of the anti-aliasing filter.")],
        blocks: [EX([
          ["Given", "$f_s = 8\\kHz$, $W = 3.4\\kHz$"],
          ["Find", "the passband edge, the stopband edge and the transition band"],
          ["Model", "A component at $f$ between $f_s/2$ and $f_s$ aliases to $f_s - f$. It falls into the speech band if $f_s - f < W$."],
          ["Solve", M(["\\text{pass: } 0 \\text{ to } 3.4\\kHz, \\qquad \\text{stop: above } f_s - W = 8 - 3.4 = 4.6\\kHz",
            "\\text{transition band} = 4.6 - 3.4 = 1.2\\kHz"])],
          ["Check", "A tone at 4.6 kHz would alias to $8 - 4.6 = 3.4\\kHz$, the edge of the speech band."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: aliasing",
        blocks: [L([
          "A 12 kHz tone is sampled at 10 kHz. Find the alias frequency.",
          "Tones at 1, 5, 9 and 15 kHz are sampled at 8 kHz. Find the frequency of each tone in the samples.",
          "A film takes 24 pictures per second. How fast, and in which direction, does a wheel at 22 rev/s seem to turn?",
        ], { ordered: true })],
        answer: [L([
          "$|12 - 10| = 2\\kHz$",
          "1, 3, 1 and 1 kHz",
          "$22 - 24 = -2$: it seems to turn backward at 2 rev/s",
        ], { ordered: true })] },

      /* ---------------- 4. Reconstruction ---------------- */
      { kind: "concept", part: P4, title: "Reconstruction with a low-pass filter",
        blocks: [
          T("An ideal low-pass filter with the cutoff $f_s/2$ keeps the copy at $f = 0$ and removes the other copies. In time, each sample becomes a sinc pulse:"),
          M("x(t) = \\sum_{n=-\\infty}^{\\infty} x(nT_s)\\,\\sinc\\!\\left(\\frac{t - nT_s}{T_s}\\right)"),
          L([
            "Each pulse is 1 at its own sample time and 0 at all the other sample times.",
            "So the sum passes through every sample, and between the samples it gives the original signal.",
            "A real reconstruction filter is not ideal. It needs the guard band between the copies.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "Sinc interpolation",
        blocks: [
          T("Dots: the samples. Thin: the sinc pulses added so far. Thick: their sum. The slider adds the pulses one by one."),
          W("sincRecon", { k: 3 }),
        ] },

      { kind: "concept", part: P4, title: "Natural and flat-top sampling",
        blocks: [L([
          "A real sampler uses pulses of a finite width $\\tau$ instead of impulses.",
          "<b>Natural sampling</b>: a switch is closed for $\\tau$ in every period. The tops of the pulses follow $x(t)$.",
          "<b>Flat-top sampling</b>: a <b>sample-and-hold</b> circuit keeps the value $x(nT_s)$ constant for $\\tau$. This is the usual method in ADCs and in PAM (Chapter 7).",
          "Flat-top pulses multiply the spectrum by $\\sinc(f\\tau)$. The high frequencies become a little smaller: the <b>aperture effect</b>. An equalizer can correct it.",
        ])] },

      { kind: "visual", part: P4, title: "Ideal, natural and flat-top sampling",
        blocks: [
          T("Dashed: the message $x(t)$. The buttons choose the type of sampling, and the slider sets the pulse width $\\tau$."),
          W("sampTypes", { start: "flat", d: 0.4 }),
        ] },

      { kind: "example", part: P4, title: "Example: aperture effect",
        top: [T("A DAC holds each sample for the whole interval, $\\tau = T_s$, at $f_s = 8\\kHz$. Find the gain at 1 kHz and at 3.4 kHz, compared with $f = 0$.")],
        blocks: [EX([
          ["Given", "$f_s = 8\\kHz$, so $\\tau = T_s = 125\\us$"],
          ["Find", "the gain $\\sinc(f\\tau)$ at 1 kHz and at 3.4 kHz"],
          ["Model", "Flat-top pulses multiply the spectrum by $\\sinc(f\\tau)$, and $\\sinc(0) = 1$."],
          ["Solve", M(["f = 1\\kHz:\\ \\sinc(0.125) = 0.975 \\quad (-0.22\\dB)",
            "f = 3.4\\kHz:\\ \\sinc(0.425) = 0.728 \\quad (-2.75\\dB)"])],
          ["Check", "The top of the speech band loses 2.75 dB. A filter with a rising gain after the DAC corrects this."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: reconstruction",
        blocks: [L([
          "Why does the ideal reconstruction filter have the cutoff $f_s/2$?",
          "A sample-and-hold keeps each sample for $\\tau = 20\\us$. Find the gain at 3.4 kHz.",
          "Samples are taken every 0.1 ms. Which frequencies can be reconstructed?",
        ], { ordered: true })],
        answer: [L([
          "When $f_s > 2W$, the copy at $f = 0$ is below $f_s/2$, and the next copy starts above $f_s/2$.",
          "$\\sinc(3400 \\times 20\\times10^{-6}) = \\sinc(0.068) = 0.992$, which is $-0.07\\dB$",
          "$f_s = 10\\kHz$, so the frequencies below $f_s/2 = 5\\kHz$",
        ], { ordered: true })] },

      /* ---------------- 5. Quantization ---------------- */
      { kind: "concept", part: P5, title: "Uniform quantization",
        blocks: [L([
          "A quantizer with $n$ bits has $L = 2^n$ levels.",
          "For the range $V_{\\min}$ to $V_{\\max}$, the <b>step size</b> is $\\Delta = (V_{\\max} - V_{\\min})/L$. The levels are at the centres of the $L$ steps.",
          "Each sample moves to the level of its step. The <b>quantization error</b> $e = x_q - x$ is between $-\\Delta/2$ and $\\Delta/2$.",
          "More bits give smaller steps and a smaller error. Each extra bit halves $\\Delta$.",
        ])] },

      { kind: "visual", part: P5, title: "A uniform quantizer",
        blocks: [
          T("Top: the signal (dashed) and the quantized signal, for the range $\\pm4$ V. Bottom: the quantization error, which stays between $\\pm\\Delta/2$."),
          W("quantizer", { n: 3 }),
        ] },

      { kind: "example", part: P5, title: "Example: step size and error",
        top: [T("A 4-bit quantizer has the range $-5$ V to 5 V. Find $L$, $\\Delta$ and the largest error. Quantize the sample 1.9 V and give its code.")],
        blocks: [EX([
          ["Given", "$n = 4$, $V_{\\min} = -5$ V, $V_{\\max} = 5$ V, $x = 1.9$ V"],
          ["Find", "$L$, $\\Delta$, the largest error, the level $x_q$ and the code"],
          ["Model", "$L = 2^n$ and $\\Delta = (V_{\\max} - V_{\\min})/L$. The sample goes to the centre of its step $k$."],
          ["Solve", M(["L = 2^4 = 16, \\qquad \\Delta = \\frac{10}{16} = 0.625\\V, \\qquad |e|_{\\max} = \\frac{\\Delta}{2} = 0.3125\\V",
            "k = \\left\\lfloor \\frac{1.9 + 5}{0.625} \\right\\rfloor = \\lfloor 11.04 \\rfloor = 11, \\qquad x_q = -5 + 11.5 \\times 0.625 = 2.1875\\V"])],
          ["Check", "The error is $2.1875 - 1.9 = 0.2875$ V, less than $\\Delta/2$. Step 11 has the code 1011."],
        ])] },

      { kind: "concept", part: P5, title: "Quantization noise",
        blocks: [
          T("The quantization error behaves like a noise that is spread evenly between $-\\Delta/2$ and $\\Delta/2$. Its average power (in 1 Ω) is"),
          M("N_q = \\frac{1}{\\Delta}\\int_{-\\Delta/2}^{\\Delta/2} e^2\\,de = \\frac{\\Delta^2}{12}"),
          L([
            "$N_q$ is the <b>quantization noise</b> power. It depends only on the step size.",
            "One more bit halves $\\Delta$, so $N_q$ becomes 4 times smaller: 6 dB less noise.",
          ]),
        ] },

      { kind: "concept", part: P5, title: "Signal-to-quantization-noise ratio",
        blocks: [
          T("A sinusoid that fills the whole range has the amplitude $V$, so $\\Delta = 2V/L$. Its <b>signal-to-quantization-noise ratio</b> is"),
          M("\\text{SQNR} = \\frac{V^2/2}{\\Delta^2/12} = \\frac{3}{2}L^2 = \\frac{3}{2}\\,4^n, \\qquad \\text{SQNR}_{\\text{dB}} = 6.02n + 1.76\\ \\text{dB}"),
          L([
            "Each bit adds about 6 dB to the SQNR.",
            "A signal smaller than the full range has a lower SQNR. A signal 20 dB below the full range has a 20 dB lower SQNR.",
            "A signal larger than the range is cut at the top and bottom levels. This is <b>overload</b>.",
          ]),
        ] },

      { kind: "visual", part: P5, title: "SQNR, bits and signal level",
        blocks: [
          T("Left: a sinusoid (dashed) and its quantized version. Right: the SQNR against $n$, for a full-range sinusoid (dashed) and for the chosen level (solid)."),
          W("sqnr", { n: 4, lvl: 0 }),
        ] },

      { kind: "example", part: P5, title: "Example: SQNR and the number of bits",
        top: [T("Find the SQNR of an 8-bit quantizer for a full-range sinusoid. How many bits give at least 60 dB?")],
        blocks: [EX([
          ["Given", "$n = 8$; the required SQNR is 60 dB"],
          ["Find", "the SQNR for $n = 8$, and the smallest $n$ for 60 dB"],
          ["Model", "$\\text{SQNR}_{\\text{dB}} = 6.02n + 1.76$ for a full-range sinusoid"],
          ["Solve", M(["\\text{SQNR} = 6.02 \\times 8 + 1.76 = 49.9\\dB",
            "6.02n + 1.76 \\ge 60 \\;\\Rightarrow\\; n \\ge \\frac{60 - 1.76}{6.02} = 9.67 \\;\\Rightarrow\\; n = 10"])],
          ["Check", "With 10 bits the SQNR is 62.0 dB, and with 9 bits only 56.0 dB. The number of bits is always rounded up."],
        ])] },

      { kind: "example", part: P5, title: "Example: quantization noise power",
        top: [T("A quantizer has the range $\\pm2$ V and 8 bits. Find $\\Delta$, $N_q$ and the SQNR for a full-range sinusoid, in 1 Ω.")],
        blocks: [EX([
          ["Given", "$V = 2$ V, $n = 8$"],
          ["Find", "$\\Delta$, $N_q$ and the SQNR"],
          ["Model", "$\\Delta = 2V/2^n$, $N_q = \\Delta^2/12$ and $P_s = V^2/2$"],
          ["Solve", M(["\\Delta = \\frac{4}{256} = 15.6\\,\\text{mV}, \\qquad N_q = \\frac{(0.0156)^2}{12} = 2.03\\times10^{-5}\\W",
            "\\text{SQNR} = \\frac{2^2/2}{2.03\\times10^{-5}} = 98\\,300, \\quad \\text{which is } 49.9\\dB"])],
          ["Check", "This is the same as $6.02 \\times 8 + 1.76 = 49.9\\dB$."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: quantization",
        blocks: [L([
          "A 3-bit quantizer has the range 0 to 8 V. Find $\\Delta$ and the levels. Find the level, the error and the code of the sample 5.3 V.",
          "Find the SQNR of a 12-bit and of a 16-bit quantizer for a full-range sinusoid.",
          "A system needs an SQNR of at least 45 dB for a signal 10 dB below the full range. How many bits does it need?",
        ], { ordered: true })],
        answer: [L([
          "$\\Delta = 1$ V; the levels are 0.5, 1.5, ..., 7.5 V; 5.3 V goes to 5.5 V, the error is 0.2 V, the code is 101",
          "74.0 dB and 98.1 dB",
          "$6.02n + 1.76 - 10 \\ge 45$, so $n \\ge 8.84$: 9 bits",
        ], { ordered: true })] },

      /* ---------------- 6. Companding ---------------- */
      { kind: "concept", part: P6, title: "Non-uniform quantization",
        blocks: [L([
          "Speech has many small values and a few large values. With uniform steps, the quiet parts have a low SQNR.",
          "A <b>non-uniform quantizer</b> uses small steps for small values and large steps for large values.",
          "In practice, a <b>compressor</b> changes each sample before a uniform quantizer, and an <b>expander</b> does the inverse at the receiver.",
          "Compressing and then expanding is called <b>companding</b>. It keeps the SQNR almost constant over a wide range of signal levels.",
        ])] },

      { kind: "concept", part: P6, title: "μ-law and A-law",
        blocks: [
          T("The <b>μ-law</b> compressor, for an input $x$ normalized to the range $-1$ to 1:"),
          M("y = \\operatorname{sgn}(x)\\,\\frac{\\ln(1 + \\mu|x|)}{\\ln(1 + \\mu)}, \\qquad \\mu = 255"),
          L([
            "$\\mu$ sets the amount of compression. $\\mu = 0$ gives a uniform quantizer.",
            "μ-law is used in North America and Japan. <b>A-law</b>, with $A = 87.6$, is used in Europe and in Thailand.",
            "Both are in the ITU standard G.711: 8 bits per sample at 8 kHz, or 64 kb/s for one telephone call.",
          ]),
        ] },

      { kind: "visual", part: P6, title: "The μ-law compressor",
        blocks: [
          T("Left: the compressor curve $y(x)$ (dashed: no compression). Right: the 16 levels of a 4-bit quantizer, shown on the input axis $x$."),
          W("mulaw", { mu: 255 }),
        ] },

      { kind: "example", part: P6, title: "Example: μ-law compression",
        top: [T("Find the μ-law output, with $\\mu = 255$, for the inputs $x = 0.01$, 0.1 and 0.5.")],
        blocks: [EX([
          ["Given", "$\\mu = 255$; $x = 0.01$, 0.1 and 0.5"],
          ["Find", "the compressor output $y$ for each input"],
          ["Model", "$y = \\ln(1 + 255x)/\\ln 256$ for $x \\ge 0$"],
          ["Solve", M(["x = 0.01:\\ y = \\frac{\\ln 3.55}{\\ln 256} = 0.228, \\qquad x = 0.1:\\ y = \\frac{\\ln 26.5}{\\ln 256} = 0.591",
            "x = 0.5:\\ y = \\frac{\\ln 128.5}{\\ln 256} = 0.876"])],
          ["Check", "The inputs below 0.01 use 22.8 % of the output range, so small signals get many levels."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: companding",
        blocks: [L([
          "Find the μ-law output, with $\\mu = 255$, for $x = 0.05$ and for $x = -0.2$.",
          "Find the bit rate of one G.711 telephone channel.",
          "Explain why companding improves the SQNR of quiet speech.",
        ], { ordered: true })],
        answer: [L([
          "$y = 0.473$ for $x = 0.05$; $y = -0.713$ for $x = -0.2$",
          "$8 \\times 8000 = 64$ kb/s",
          "Small samples fall in small steps, so their error, and the noise, is small compared with the signal.",
        ], { ordered: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P7, title: "Summary (1)",
        blocks: [L([
          "An ADC samples, quantizes and encodes a signal.",
          "Sampling every $T_s$ repeats the spectrum every $f_s = 1/T_s$.",
          "Sampling theorem: a signal with the bandwidth $W$ can be recovered if $f_s > 2W$. $2W$ is the Nyquist rate.",
          "If $f_s < 2W$, a component above $f_s/2$ appears at its alias $f_a = |f - kf_s|$. An anti-aliasing filter prevents this.",
          "An ideal low-pass filter at $f_s/2$ rebuilds $x(t)$ from sinc pulses. Flat-top samples cause the aperture effect.",
        ])] },

      { kind: "summary", part: P7, title: "Summary (2)",
        blocks: [L([
          "A uniform quantizer has $L = 2^n$ levels and the step $\\Delta = (V_{\\max} - V_{\\min})/L$. The error is at most $\\Delta/2$.",
          "The quantization noise power is $N_q = \\Delta^2/12$.",
          "For a full-range sinusoid, $\\text{SQNR} = 6.02n + 1.76$ dB. Each bit adds 6 dB.",
          "Companding (μ-law, A-law) gives small signals small steps and keeps the SQNR nearly constant.",
        ])] },

      { kind: "formulas", part: P7, title: "Key formulas",
        blocks: [TB(["Quantity", "Formula"], [
          ["Sampling rate", "$f_s = 1/T_s$"],
          ["Sampled spectrum", "copies of $X(f)$ at $kf_s$, times $f_s$"],
          ["Nyquist rate", "$2W$; the condition $f_s > 2W$; the interval $1/(2W)$"],
          ["Alias frequency", "$f_a = |f - kf_s|$, with $0 \\le f_a \\le f_s/2$"],
          ["Levels and step", "$L = 2^n$, $\\Delta = (V_{\\max} - V_{\\min})/L$"],
          ["Quantization noise", "$N_q = \\Delta^2/12$; the error $|e| \\le \\Delta/2$"],
          ["SQNR, full-range sine", "$6.02n + 1.76$ dB"],
        ], { widths: [380, null], full: true })] },

      { kind: "terms", part: P7, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["Sampling rate", "the number of samples per second, $f_s$"],
          ["Nyquist rate", "the lowest sampling rate, $2W$"],
          ["Aliasing", "a component above $f_s/2$ that appears at a lower frequency"],
          ["Anti-aliasing filter", "a low-pass filter before the sampler"],
          ["Quantization", "rounding each sample to one of $L$ levels"],
          ["Quantization noise", "the error of the quantizer, treated as a noise"],
          ["Companding", "compressing before quantization and expanding after it"],
        ], { widths: [360, null], full: true })] },

      { kind: "review", part: P7, title: "Review questions (1)",
        blocks: [
          Q("1. A signal has components up to 6 kHz. What is its Nyquist rate?", ["3 kHz", "6 kHz", "12 kHz", "24 kHz"], 2),
          Q("2. A 9 kHz tone is sampled at 12 kHz. At which frequency does it appear in the samples?", ["3 kHz", "6 kHz", "9 kHz", "21 kHz"], 0),
        ] },

      { kind: "review", part: P7, title: "Review questions (2)",
        blocks: [
          Q("3. One more bit in a quantizer changes the SQNR by about", ["+3 dB", "+6 dB", "+10 dB", "+20 dB"], 1),
          Q("4. Which filter comes before the sampler?", ["a high-pass filter", "an anti-aliasing low-pass filter", "an expander", "an equalizer"], 1),
        ] },

      { kind: "review", part: P7, title: "Review questions (3)",
        blocks: [L([
          "Explain why a signal sampled below the Nyquist rate cannot be recovered.",
          "Explain why the quantization error is between $-\\Delta/2$ and $\\Delta/2$.",
          "A 6-bit quantizer has the range $\\pm3$ V. Find $\\Delta$, $N_q$ and the SQNR for a full-range sinusoid.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "The copies of the spectrum overlap. No filter can then separate the message from the aliases.",
          "Each level is at the centre of its step, so a sample is never more than half a step from its level.",
          "$\\Delta = 6/64 = 0.0938$ V; $N_q = \\Delta^2/12 = 7.32\\times10^{-4}$ W; $\\text{SQNR} = 4.5/N_q = 6144$, which is 37.9 dB",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P7, title: "Homework (1)",
        blocks: [L([
          "$x(t) = 3\\cos(2\\pi \\cdot 2000t) + \\cos(2\\pi \\cdot 4500t)$ is sampled at 8 kHz. Is this rate high enough? Find the frequencies in the samples.",
          "Find the Nyquist rate of $y(t) = 2\\cos(2\\pi \\cdot 500t)\\cos(2\\pi \\cdot 3000t)$.",
          "A film takes 25 pictures per second. A wheel turns at 24 rev/s. How does the wheel seem to move?",
        ], { ordered: true })],
        answer: [L([
          "No: the Nyquist rate is 9 kHz. 2 kHz stays at 2 kHz; 4.5 kHz appears at $8 - 4.5 = 3.5\\kHz$.",
          "$y(t) = \\cos(2\\pi \\cdot 2500t) + \\cos(2\\pi \\cdot 3500t)$, so $W = 3.5\\kHz$ and the Nyquist rate is 7 kHz",
          "$24 - 25 = -1$: it seems to turn backward at 1 rev/s",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (2)",
        blocks: [L([
          "An 8-bit quantizer has the range 0 to 5.12 V. Find $\\Delta$, the largest error, and the level and the code of the sample 3.285 V.",
          "How many bits does a quantizer need for an SQNR of at least 70 dB with a full-range sinusoid?",
          "Find the μ-law output, with $\\mu = 255$, for $x = 0.02$ and for $x = 0.8$.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$\\Delta = 5.12/256 = 0.02$ V; the largest error is 0.01 V; step 164, level 3.29 V, code 10100100",
          "$n \\ge (70 - 1.76)/6.02 = 11.3$: 12 bits (74.0 dB)",
          "$y = 0.326$ for $x = 0.02$; $y = 0.960$ for $x = 0.8$",
        ], { ordered: true, start: 4 })] },
    ],
  });
})();
