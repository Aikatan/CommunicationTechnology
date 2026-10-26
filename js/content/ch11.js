/* Chapter 11 - Digital Modulation */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Bits and symbols", P2 = "Binary keying", P3 = "Constellations", P4 = "Pulse shaping and bandwidth",
    P5 = "Detection and bit errors", P6 = "Coherent and noncoherent detection", P7 = "Modulation in real systems", P8 = "Chapter review";

  App.registerChapter({
    id: "11", week: 12, title: "Digital Modulation",
    slides: [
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
            "OOK is AM (Chapter 6) with a binary message. An envelope detector can receive it.",
            "Noise and changes of the received level move the amplitude, so ASK makes more errors than FSK and PSK.",
            "ASK is used in simple remote controls and in fibre optics, where a laser is switched on and off.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "Frequency-shift keying",
        blocks: [
          T("<b>FSK</b> sends each bit as one of two carrier frequencies: $f_1$ for a 1 and $f_0$ for a 0."),
          M("s(t) = \\begin{cases} A\\cos(2\\pi f_1t) & \\text{for a 1} \\\\ A\\cos(2\\pi f_0t) & \\text{for a 0} \\end{cases} \\qquad f_1 = f_c + \\Delta f, \\quad f_0 = f_c - \\Delta f"),
          L([
            "FSK is FM (Chapter 7) with a binary message. $\\Delta f$ is the frequency deviation.",
            "The amplitude is constant, so the transmitter can use an efficient nonlinear power amplifier, and noise on the amplitude does not change the bits.",
            "FSK is used in Bluetooth (as GFSK), in pagers and in simple data radios.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "Phase-shift keying",
        blocks: [
          T("<b>BPSK</b> (binary PSK) sends a 1 with the carrier phase 0° and a 0 with the phase 180°."),
          M("s(t) = \\begin{cases} +A\\cos(2\\pi f_ct) & \\text{for a 1} \\\\ -A\\cos(2\\pi f_ct) & \\text{for a 0} \\end{cases} \\qquad \\text{because } \\cos(\\theta + 180^\\circ) = -\\cos\\theta"),
          L([
            "BPSK is DSB-SC (Chapter 6) with a polar NRZ message of ±1 (Chapter 8). It needs a coherent receiver.",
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
          "A rectangular pulse of the width $T_s$ has a $\\sinc$ spectrum (Chapter 4). Its side lobes fall slowly with frequency.",
          "So a signal with rectangular pulses puts power far outside its main lobe, into the neighbouring channels.",
          "A filter that removes the side lobes makes each pulse longer than $T_s$, so each pulse overlaps the next symbols.",
          "This overlap is <b>intersymbol interference</b> (ISI), as in Chapter 9. It changes the sampled values and causes errors, like noise.",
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
            "$Q(x)$ is the probability that a Gaussian value with zero mean and $\\sigma = 1$ is larger than $x$ (Chapter 10).",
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
          ["Model", "In dB, $E_b/N_0 = S - N_0 - 10\\log_{10}R_b$ with $N_0 = -174 + \\mathrm{NF}$ (Chapter 10). Then $P_b = Q(x)$ with $x^2 = 2E_b/N_0$."],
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
          "A phase error $\\theta$ multiplies the correlator output by $\\cos\\theta$, as in DSB (Chapter 6). At 90°, the output is zero.",
          "The receiver recovers the carrier from the received signal with a PLL (Chapter 7) or a similar loop.",
          "For BPSK, the recovered carrier can be 180° off, which inverts every bit. Differential encoding of the bits removes this problem.",
        ])] },

      { kind: "concept", part: P6, title: "Noncoherent detection",
        blocks: [L([
          "A <b>noncoherent</b> receiver does not need the carrier phase. It uses envelope detectors (Chapter 6).",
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
          L(["OFDM (Chapter 9) carries one QAM symbol on each subcarrier. APSK puts its points on a few circles, which suits the power amplifier of a satellite."]),
        ] },

      { kind: "example", part: P7, title: "Example: Wi-Fi data rates",
        top: [T("802.11a Wi-Fi sends 48 data subcarriers and one OFDM symbol every 4 µs (Chapter 9). Find the data rate with 64-QAM and $r_c = 3/4$, and with 16-QAM and $r_c = 1/2$.")],
        blocks: [EX([
          ["Given", "48 subcarriers, $T_{\\text{sym}} = 4\\us$; 64-QAM with $r_c = 3/4$; 16-QAM with $r_c = 1/2$"],
          ["Find", "$R_b$ for each MCS"],
          ["Model", "Each OFDM symbol carries $48 \\times k \\times r_c$ data bits, so $R_b = 48kr_c/T_{\\text{sym}}$."],
          ["Solve", M(["\\text{64-QAM: } R_b = \\frac{48 \\times 6 \\times 3/4}{4\\times10^{-6}} = 54\\ \\text{Mbit/s}",
            "\\text{16-QAM: } R_b = \\frac{48 \\times 4 \\times 1/2}{4\\times10^{-6}} = 24\\ \\text{Mbit/s}"])],
          ["Check", "54 Mbit/s is the highest rate of 802.11a, as in Chapter 9. A user far from the access point gets the lower rate."],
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
