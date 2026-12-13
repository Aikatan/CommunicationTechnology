/* Chapter 8 - Multiplexing */
(function () {
  const { T, L, TB, M, W, EX, Q } = App.B;
  const P1 = "Sharing a channel", P2 = "FDM", P3 = "TDM", P4 = "T1 and E1", P5 = "WDM", P6 = "CDMA",
    P7 = "OFDM", P8 = "Comparison", P9 = "Chapter review";

  App.registerChapter({
    id: "08", week: 9, title: "Multiplexing",
    slides: [
      /* ---------------- 1. Sharing a channel ---------------- */
      { kind: "concept", part: P1, title: "Multiplexing",
        blocks: [L([
          "<b>Multiplexing</b> sends several messages over one channel at the same time. A <b>multiplexer</b> (MUX) combines them, and a <b>demultiplexer</b> (DEMUX) separates them again.",
          "The messages must not disturb each other, so each one gets its own part of the frequency, the time or a code.",
          "<b>FDM</b> gives each message its own frequency band. <b>TDM</b> gives each message its own time slots.",
          "<b>WDM</b> is FDM for light in an optical fibre. <b>CDMA</b> gives each message its own code. <b>OFDM</b> splits one fast signal into many slow subcarriers.",
          "When the messages come from different users, the methods are called <b>multiple access</b>: FDMA, TDMA, CDMA and OFDMA.",
        ])] },

      { kind: "visual", part: P1, title: "Frequency, time and code",
        blocks: [
          T("How four users A, B, C and D share a channel. Each box is the time and the band used by one user."),
          W("muxPlane", { start: "fdm" }),
        ] },

      { kind: "practice", part: P1, title: "Practice: which multiplexing method",
        blocks: [
          Q("Four FM stations broadcast at the same time on 88.5, 91.0, 95.5 and 101.0 MHz. Which method do they use?", [
            "FDM", "TDM", "WDM", "CDMA",
          ], 0),
          Q("Two users send in the same band at the same time. The receiver separates them by multiplying by a code. Which method is this?", [
            "FDM", "TDM", "WDM", "CDMA",
          ], 3),
        ] },

      /* ---------------- 2. FDM ---------------- */
      { kind: "concept", part: P2, title: "Frequency-division multiplexing (FDM)",
        blocks: [L([
          "Each message modulates its own carrier $f_1, f_2, \\dots, f_N$. The modulated signals are added and sent together.",
          "The bands must not overlap. A <b>guard band</b> $B_g$ between neighbouring bands lets real filters separate them.",
          "The receiver selects one band with a band-pass filter, and then demodulates it (Chapters 4 and 5).",
          "Each message uses its band all the time. Radio and TV broadcasting, cable TV and the old analog telephone network use FDM.",
        ])] },

      { kind: "concept", part: P2, title: "Bandwidth of an FDM signal",
        blocks: [
          T("$N$ channels, each with the bandwidth $B_s$, and a guard band $B_g$ between neighbouring channels need the total bandwidth"),
          M("B_T = NB_s + (N - 1)B_g"),
          L([
            "There are $N - 1$ guard bands between $N$ channels. Some systems also put a guard band at each edge; then there are $N + 1$.",
            "In a given band $B_T$, the number of channels is the largest whole number $N$ with $NB_s + (N - 1)B_g \\le B_T$.",
            "SSB uses $B_s = W$, and AM or DSB uses $B_s = 2W$. SSB fits twice as many channels.",
          ]),
        ] },

      { kind: "visual", part: P2, title: "Building an FDM signal",
        blocks: [
          T("The spectrum of $N$ channels of 200 kHz. The grey bands are the guard bands."),
          W("fdmBuild", { n: 6, g: 50 }),
        ] },

      { kind: "example", part: P2, title: "Example: channels in a band",
        top: [T("A band of 5 MHz carries channels of 200 kHz, with guard bands of 25 kHz between them. Find the largest number of channels.")],
        blocks: [EX([
          ["Given", "$B_T = 5\\MHz$, $B_s = 200\\kHz$, $B_g = 25\\kHz$"],
          ["Find", "the largest number of channels $N$"],
          ["Model", "$NB_s + (N - 1)B_g \\le B_T$, so $N \\le (B_T + B_g)/(B_s + B_g)$"],
          ["Solve", M("N \\le \\frac{5000 + 25}{200 + 25} = \\frac{5025}{225} = 22.3 \\;\\Rightarrow\\; N = 22")],
          ["Check", "22 channels use $22 \\times 200 + 21 \\times 25 = 4925$ kHz, which fits. 23 channels would need 5150 kHz."],
        ])] },

      { kind: "example", part: P2, title: "Example: a telephone group",
        top: [T("A telephone group puts 12 voice channels of 4 kHz on the carriers $f_k = 60 + 4k$ kHz ($k$ = 1 to 12), with the lower sideband. Find the band of the group and of channel 5.")],
        blocks: [EX([
          ["Given", "12 channels of 4 kHz, $f_k = 60 + 4k$ kHz, lower sideband (SSB); speech from 0.3 kHz to 3.4 kHz"],
          ["Find", "the band of the group, and the band of channel 5"],
          ["Model", "The lower sideband of $f_k$ is from $f_k - 4$ kHz to $f_k$. Speech uses $f_k - 3.4$ to $f_k - 0.3$ kHz."],
          ["Solve", M(["f_1 = 64\\kHz,\\ f_{12} = 108\\kHz \\;\\Rightarrow\\; \\text{group: } 60 \\text{ to } 108\\kHz", "f_5 = 80\\kHz \\;\\Rightarrow\\; \\text{channel 5: } 76 \\text{ to } 80\\kHz \\ \\ (\\text{speech: } 76.6 \\text{ to } 79.7\\kHz)"])],
          ["Check", "$12 \\times 4 = 48$ kHz $= 108 - 60$ kHz. Around the 3.1 kHz of speech, each slot keeps 0.9 kHz as a guard band."],
        ])] },

      { kind: "example", part: P2, title: "Example: the largest guard band",
        top: [T("A band of 120 MHz must carry 14 TV channels of 8 MHz. Find the largest guard band between neighbouring channels.")],
        blocks: [EX([
          ["Given", "$B_T = 120\\MHz$, $N = 14$, $B_s = 8\\MHz$"],
          ["Find", "the largest $B_g$"],
          ["Model", "$(N - 1)B_g \\le B_T - NB_s$"],
          ["Solve", M("B_g \\le \\frac{120 - 14 \\times 8}{13} = \\frac{8}{13} = 0.615\\MHz")],
          ["Check", "$14 \\times 8 + 13 \\times 0.615 = 120$ MHz. The guard band is 615 kHz."],
        ])] },

      { kind: "practice", part: P2, title: "Practice: FDM",
        blocks: [L([
          "Ten radio stations each need 180 kHz, with guard bands of 20 kHz between them. Find the total bandwidth.",
          "A band of 2 MHz carries channels of 150 kHz with guard bands of 10 kHz. Find the number of channels.",
          "Explain why SSB fits twice as many voice channels as DSB in the same band.",
        ], { ordered: true })],
        answer: [L([
          "$10 \\times 180 + 9 \\times 20 = 1980$ kHz",
          "$N \\le 2010/160 = 12.6$, so 12 channels",
          "An SSB channel needs $B_s = W$, and a DSB channel needs $B_s = 2W$.",
        ], { ordered: true })] },

      /* ---------------- 3. TDM ---------------- */
      { kind: "concept", part: P3, title: "Time-division multiplexing (TDM)",
        blocks: [L([
          "In <b>TDM</b>, the messages take turns. A switch called a <b>commutator</b> takes one sample from each of the $N$ messages in turn.",
          "One sample from each message forms a <b>frame</b>. Frames repeat at the sampling rate $f_s$, so a frame lasts $T_f = 1/f_s$.",
          "Each message gets one <b>time slot</b> of $T_f/N$ in every frame. It uses the whole bandwidth, but only in its own slots.",
          "The receiver must know where each frame starts. <b>Framing bits</b> mark the start of each frame (synchronization).",
        ])] },

      { kind: "visual", part: P3, title: "A four-channel TDM system",
        blocks: [
          T("Four messages share one line with TDM. Use the arrows or the forward key to see each step."),
          W("tdmSteps"),
        ] },

      { kind: "concept", part: P3, title: "Bit rate and bandwidth of TDM",
        blocks: [
          T("$N$ messages, each sampled at $f_s$ and coded with $n$ bits (PCM), with $b$ framing bits in each frame, give"),
          M("R_b = (Nn + b)f_s, \\qquad T_f = \\frac{1}{f_s}, \\qquad T_{\\text{slot}} = \\frac{T_f}{N}, \\qquad B_{\\min} = \\frac{R_b}{2}"),
          L([
            "Without framing bits, each of the $N$ users gets $R_b/N$ of the line rate.",
            "PAM-TDM (one pulse per sample) needs at least $B_{\\min} = Nf_s/2$.",
          ]),
        ] },

      { kind: "example", part: P3, title: "Example: a sensor multiplexer",
        top: [T("Four sensor signals with $W = 1\\kHz$ are sampled at 2.5 kHz with 10 bits. Each frame has one framing bit. Find the frame size, $T_f$, $R_b$ and $T_b$.")],
        blocks: [EX([
          ["Given", "$N = 4$, $f_s = 2.5\\kHz$, $n = 10$, $b = 1$"],
          ["Find", "the bits per frame, $T_f$, $R_b$ and $T_b$"],
          ["Model", "A frame has $Nn + b$ bits and lasts $T_f = 1/f_s$. $R_b = (Nn + b)f_s$ and $T_b = 1/R_b$."],
          ["Solve", M(["Nn + b = 4 \\times 10 + 1 = 41\\ \\text{bits}, \\qquad T_f = \\frac{1}{2500} = 400\\us",
            "R_b = 41 \\times 2500 = 102.5\\ \\text{kbit/s}, \\qquad T_b = \\frac{1}{102\\,500} = 9.76\\us"])],
          ["Check", "$f_s = 2.5\\kHz > 2W$, so there is no aliasing. The framing bit adds only 2.5 kbit/s."],
        ])] },

      { kind: "example", part: P3, title: "Example: frame size",
        top: [T("A TDM link carries 12 users of 2 Mbit/s with 4000 frames per second and no framing bits. Find the bits of each user in a frame, the frame size and the line rate.")],
        blocks: [EX([
          ["Given", "$N = 12$, 2 Mbit/s per user, 4000 frames/s"],
          ["Find", "the bits per user in one frame, the frame size and $R_b$"],
          ["Model", "bits per user in a frame = user rate / frame rate; frame size = $N$ × that; $R_b$ = frame size × frame rate"],
          ["Solve", M(["\\frac{2\\times10^6}{4000} = 500\\ \\text{bits}, \\qquad 12 \\times 500 = 6000\\ \\text{bits per frame}",
            "R_b = 6000 \\times 4000 = 24\\ \\text{Mbit/s}, \\qquad T_f = \\frac{1}{4000} = 250\\us"])],
          ["Check", "$12 \\times 2 = 24$ Mbit/s, the same line rate."],
        ])] },

      { kind: "concept", part: P3, title: "Synchronous and statistical TDM",
        blocks: [L([
          "<b>Synchronous TDM</b> gives every user a fixed slot in every frame, even when the user has nothing to send. The empty slots waste capacity.",
          "<b>Statistical TDM</b> gives slots only to users that have data. Each slot carries an address that names its user.",
          "Statistical TDM needs a line rate near the average total rate, not the sum of the peak rates. A buffer holds the data when many users send at once.",
          "Example: 20 terminals of 64 kbit/s, each active 25 % of the time, need 1280 kbit/s with synchronous TDM, but only about 320 kbit/s on average.",
        ])] },

      { kind: "practice", part: P3, title: "Practice: TDM",
        blocks: [L([
          "Six users of 48 kbit/s share a line with synchronous TDM. Find the line rate without framing bits.",
          "A TDM frame lasts 2 ms. Find the frame rate.",
          "Ten messages with $W = 4\\kHz$ are sampled at 10 kHz with 8 bits. Each frame has 2 framing bits. Find $R_b$ and $B_{\\min}$.",
        ], { ordered: true })],
        answer: [L([
          "$6 \\times 48 = 288$ kbit/s",
          "500 frames per second",
          "$R_b = (10 \\times 8 + 2) \\times 10\\,000 = 820$ kbit/s; $B_{\\min} = 410\\kHz$",
        ], { ordered: true })] },

      /* ---------------- 4. T1 and E1 ---------------- */
      { kind: "concept", part: P4, title: "The T1 carrier",
        blocks: [L([
          "<b>T1</b> (North America and Japan) multiplexes 24 telephone channels of 64 kbit/s (G.711 PCM, Chapter 7).",
          "One frame has one 8-bit sample of each channel and one framing bit: $24 \\times 8 + 1 = 193$ bits.",
          "Frames repeat 8000 times per second, so $R_b = 193 \\times 8000 = 1.544$ Mbit/s.",
          "The line code is AMI with B8ZS, which keeps enough pulses in long runs of 0s.",
        ])] },

      { kind: "concept", part: P4, title: "The E1 carrier",
        blocks: [L([
          "<b>E1</b> (Europe, Thailand and most other countries) has 32 time slots of 8 bits: $32 \\times 8 = 256$ bits per frame.",
          "Slot 0 carries the frame alignment signal, and slot 16 carries the signalling. The other 30 slots carry telephone channels.",
          "At 8000 frames per second, $R_b = 256 \\times 8000 = 2.048$ Mbit/s. Each slot lasts $125/32 = 3.91\\us$.",
          "The line code is HDB3, which is AMI with a rule for long runs of 0s.",
        ])] },

      { kind: "visual", part: P4, title: "T1 and E1 frames",
        blocks: [
          T("One frame of 125 µs. The buttons choose T1 or E1. Below the frame, slot 1 is shown as its 8 bits."),
          W("frameView", { start: "e1" }),
        ] },

      { kind: "concept", part: P4, title: "The digital hierarchy",
        blocks: [
          TB(["Level", "T carrier (Mbit/s)", "E carrier (Mbit/s)", "Speech channels (E)"], [
            ["1", "T1: 1.544", "E1: 2.048", "30"],
            ["2", "T2: 6.312", "E2: 8.448", "120"],
            ["3", "T3: 44.736", "E3: 34.368", "480"],
            ["4", "", "E4: 139.264", "1920"],
          ], { center: [0, 3], widths: [130, 300, 300, null], full: true }),
          T("Each E level multiplexes four lines of the level below, and adds bits for framing and for small clock differences (justification). SDH carries these signals in frames of 155.52 Mbit/s (STM-1) and faster."),
        ] },

      { kind: "example", part: P4, title: "Example: overhead of T1 and E1",
        top: [T("Find the speech rate, the overhead and the efficiency of T1 and E1. The efficiency is the speech rate divided by the line rate.")],
        blocks: [EX([
          ["Given", "T1: 24 channels, 1.544 Mbit/s. E1: 30 channels, 2.048 Mbit/s. 64 kbit/s per channel."],
          ["Find", "the speech rate, the overhead and the efficiency of each"],
          ["Model", "speech rate = channels × 64 kbit/s; overhead = line rate − speech rate"],
          ["Solve", M(["\\text{T1: } 24 \\times 64 = 1536\\ \\text{kbit/s}, \\quad 1544 - 1536 = 8\\ \\text{kbit/s}, \\quad \\frac{1536}{1544} = 99.5\\,\\%",
            "\\text{E1: } 30 \\times 64 = 1920\\ \\text{kbit/s}, \\quad 2048 - 1920 = 128\\ \\text{kbit/s}, \\quad \\frac{1920}{2048} = 93.8\\,\\%"])],
          ["Check", "T1 uses one bit per frame (8 kbit/s). E1 uses two whole slots, and slot 16 carries the signalling of all 30 channels."],
        ])] },

      { kind: "example", part: P4, title: "Example: from E1 to E2",
        top: [T("E2 multiplexes four E1 lines at 8.448 Mbit/s. Find the extra rate, and the duration of one E1 bit and of one E2 bit.")],
        blocks: [EX([
          ["Given", "four E1 lines of 2.048 Mbit/s; E2 at 8.448 Mbit/s"],
          ["Find", "the extra rate, and $T_b$ of E1 and of E2"],
          ["Model", "extra rate = E2 rate − 4 × E1 rate; $T_b = 1/R_b$"],
          ["Solve", M(["4 \\times 2.048 = 8.192\\ \\text{Mbit/s}, \\qquad 8.448 - 8.192 = 0.256\\ \\text{Mbit/s}",
            "T_b(\\text{E1}) = \\frac{1}{2.048\\times10^6} = 488\\ \\text{ns}, \\qquad T_b(\\text{E2}) = \\frac{1}{8.448\\times10^6} = 118\\ \\text{ns}"])],
          ["Check", "The extra 256 kbit/s carries framing and justification bits. They absorb small differences between the four E1 clocks."],
        ])] },

      { kind: "practice", part: P4, title: "Practice: T1 and E1",
        blocks: [L([
          "Find the bit duration of T1 and the duration of one T1 frame.",
          "A company needs 100 telephone lines. How many E1 lines does it need? How many T1 lines?",
          "Explain why the E1 frame repeats 8000 times per second.",
        ], { ordered: true })],
        answer: [L([
          "$T_b = 1/1.544\\MHz = 648$ ns; $T_f = 125\\us$",
          "4 E1 lines (120 channels); 5 T1 lines (120 channels)",
          "Each channel is speech sampled at 8 kHz, and each frame carries one sample of each channel.",
        ], { ordered: true })] },

      /* ---------------- 5. WDM ---------------- */
      { kind: "concept", part: P5, title: "Wavelength-division multiplexing (WDM)",
        blocks: [L([
          "<b>WDM</b> sends several light signals of different wavelengths through one optical fibre. It is FDM at optical frequencies.",
          "The frequency of light is $f = c/\\lambda$. At $\\lambda = 1550$ nm, $f = 193.5$ THz.",
          "An optical multiplexer combines the wavelengths, and an optical filter at the receiver separates them.",
          "Each wavelength carries its own data stream, for example 100 Gbit/s. The capacities of the wavelengths add up.",
        ])] },

      { kind: "concept", part: P5, title: "WDM grids",
        blocks: [L([
          "<b>DWDM</b> (dense WDM) uses the ITU grid $f = 193.1$ THz $+ k\\Delta f$, with $\\Delta f$ = 100 GHz or 50 GHz, in the C band from 1530 nm to 1565 nm.",
          "The wavelength step is $\\Delta\\lambda \\approx \\lambda^2\\Delta f/c$. Near 1550 nm, a frequency step of 100 GHz is a wavelength step of 0.8 nm.",
          "Optical amplifiers (EDFA, Chapter 12) amplify the whole C band at once, so DWDM suits long links.",
          "<b>CWDM</b> (coarse WDM) uses 18 wavelengths from 1271 nm to 1611 nm, 20 nm apart. It is cheaper, and it is used on short links.",
        ])] },

      { kind: "visual", part: P5, title: "The DWDM grid in the C band",
        blocks: [
          T("Each line is one wavelength channel in the C band (green). The orange line is the grid centre, 193.1 THz."),
          W("wdmGrid", { sp: 100 }),
        ] },

      { kind: "example", part: P5, title: "Example: the C band",
        top: [T("Find the frequencies of 1530 nm and 1565 nm, the width of the C band in THz, and the number of channels 50 GHz apart.")],
        blocks: [EX([
          ["Given", "$c = 3 \\times 10^8$ m/s, $\\lambda_1 = 1530$ nm, $\\lambda_2 = 1565$ nm, $\\Delta f = 50$ GHz"],
          ["Find", "$f_1$, $f_2$, the width $B$ and the number of channels $N$"],
          ["Model", "$f = c/\\lambda$; $N \\approx B/\\Delta f$"],
          ["Solve", M(["f_1 = \\frac{3\\times10^8}{1530\\times10^{-9}} = 196.08\\ \\text{THz}, \\qquad f_2 = \\frac{3\\times10^8}{1565\\times10^{-9}} = 191.69\\ \\text{THz}",
            "B = 196.08 - 191.69 = 4.39\\ \\text{THz}, \\qquad N \\approx \\frac{4390\\GHz}{50\\GHz} = 87.8 \\approx 88"])],
          ["Check", "The shorter wavelength has the higher frequency. 88 channels of 100 Gbit/s carry 8.8 Tbit/s."],
        ])] },

      { kind: "example", part: P5, title: "Example: grid spacing in nanometres",
        top: [T("A DWDM system uses 40 channels of 10 Gbit/s, 100 GHz apart near 1550 nm. Find the spacing in nm and the total capacity.")],
        blocks: [EX([
          ["Given", "$\\Delta f = 100$ GHz, $\\lambda = 1550$ nm, 40 channels of 10 Gbit/s"],
          ["Find", "$\\Delta\\lambda$ and the capacity"],
          ["Model", "$\\Delta\\lambda \\approx \\lambda^2\\Delta f/c$; capacity = channels × rate"],
          ["Solve", M(["\\Delta\\lambda \\approx \\frac{(1550\\times10^{-9})^2 \\times 10^{11}}{3\\times10^8} = 0.80\\ \\text{nm}",
            "\\text{capacity} = 40 \\times 10\\ \\text{Gbit/s} = 400\\ \\text{Gbit/s}"])],
          ["Check", "40 channels 0.8 nm apart cover about 32 nm. This fits in the C band, which is 35 nm wide."],
        ])] },

      { kind: "practice", part: P5, title: "Practice: WDM",
        blocks: [L([
          "Find the optical frequency of light at 1310 nm.",
          "Find the frequency spacing of channels 0.4 nm apart near 1550 nm.",
          "A fibre carries 96 wavelengths of 400 Gbit/s. Find the capacity.",
        ], { ordered: true })],
        answer: [L([
          "$f = 3\\times10^8/1310\\times10^{-9} = 229$ THz",
          "$\\Delta f \\approx c\\Delta\\lambda/\\lambda^2 = 50$ GHz",
          "$96 \\times 400 = 38\\,400$ Gbit/s = 38.4 Tbit/s",
        ], { ordered: true })] },

      /* ---------------- 6. CDMA ---------------- */
      { kind: "concept", part: P6, title: "Code-division multiple access (CDMA)",
        blocks: [L([
          "In <b>CDMA</b>, all users send at the same time in the same band. Each user has its own <b>code</b>: a sequence of $N$ values $\\pm1$ called <b>chips</b>.",
          "The transmitter multiplies each data bit ($\\pm1$) by the whole code. The chip rate is $R_c = NR_b$, so the signal is spread over a band $N$ times wider (<b>direct-sequence spread spectrum</b>).",
          "The receiver multiplies the received sum by the code of its user and averages over each bit. This gives the bit of that user.",
          "The other users give zero after this step, if the codes are <b>orthogonal</b>.",
        ])] },

      { kind: "concept", part: P6, title: "Orthogonal codes",
        blocks: [
          T("Two codes $c_i$ and $c_j$ of length $N$ are orthogonal if the sum of the products of their chips is zero:"),
          M("\\sum_{k=1}^{N} c_i[k]\\,c_j[k] = 0 \\ \\ (i \\ne j), \\qquad \\frac{1}{N}\\sum_{k=1}^{N} c_i[k]^2 = 1"),
          TB(["Code", "Chips"], [
            ["$c_1$", "+1, +1, +1, +1"],
            ["$c_2$", "+1, −1, +1, −1"],
            ["$c_3$", "+1, +1, −1, −1"],
            ["$c_4$", "+1, −1, −1, +1"],
          ], { widths: [140, 360] }),
          T("These are the <b>Walsh codes</b> of length 4. Codes of length $N$ allow up to $N$ users."),
        ] },

      { kind: "visual", part: P6, title: "Two CDMA users",
        blocks: [
          T("User A has the code $c_2$ and user B has the code $c_3$. Use the arrows to follow the signals."),
          W("cdmaSteps"),
        ] },

      { kind: "example", part: P6, title: "Example: decoding two users",
        top: [T("User A sends +1 with $c_2$ = (+1, −1, +1, −1). User B sends −1 with $c_3$ = (+1, +1, −1, −1). Find the channel signal and decode both users.")],
        blocks: [EX([
          ["Given", "$a = +1$ with $c_2$, $b = -1$ with $c_3$"],
          ["Find", "the channel signal $r$, and the bit found by each receiver"],
          ["Model", "$r = a\\,c_2 + b\\,c_3$. Receiver $i$ finds $(1/N)\\sum r[k]\\,c_i[k]$."],
          ["Solve", M(["r = (+1, -1, +1, -1) - (+1, +1, -1, -1) = (0, -2, +2, 0)",
            "\\text{A: } \\frac{0 + 2 + 2 + 0}{4} = +1, \\qquad \\text{B: } \\frac{0 - 2 - 2 + 0}{4} = -1"])],
          ["Check", "Both bits are correct. A receiver with the unused code $c_4$ finds $(0 + 2 - 2 + 0)/4 = 0$: no data."],
        ])] },

      { kind: "concept", part: P6, title: "Processing gain",
        blocks: [
          T("The <b>processing gain</b> is the ratio of the chip rate to the bit rate:"),
          M("G_p = \\frac{R_c}{R_b} = N, \\qquad G_p(\\text{dB}) = 10\\log_{10} G_p"),
          L([
            "Despreading collects the power of the wanted bit, but it spreads a narrowband interferer over the wide band. The interference falls by about $G_p$.",
            "IS-95 (2G CDMA): $R_c = 1.2288$ Mchip/s and $R_b = 9.6$ kbit/s, so $G_p = 128$ (21.1 dB). WCDMA (3G) uses 3.84 Mchip/s in a 5 MHz band.",
          ]),
        ] },

      { kind: "example", part: P6, title: "Example: processing gain",
        top: [T("A WCDMA user sends 30 kbit/s at the chip rate 3.84 Mchip/s. Find the code length $N$ and the processing gain in dB.")],
        blocks: [EX([
          ["Given", "$R_b = 30$ kbit/s, $R_c = 3.84$ Mchip/s"],
          ["Find", "$N$ and $G_p$ in dB"],
          ["Model", "$G_p = N = R_c/R_b$ and $G_p(\\text{dB}) = 10\\log_{10} G_p$"],
          ["Solve", M("G_p = N = \\frac{3.84\\times10^6}{30\\times10^3} = 128, \\qquad 10\\log_{10}128 = 21.1\\dB")],
          ["Check", "A user with a higher bit rate gets a shorter code and a smaller processing gain."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: CDMA",
        blocks: [L([
          "Users 1, 2 and 3 send +1, +1 and −1 with the codes $c_2$, $c_3$ and $c_4$. Find the channel signal and decode user 3.",
          "Find $G_p$ in dB for a speech user of 12.2 kbit/s in WCDMA (3.84 Mchip/s).",
          "Explain why the codes of CDMA users must be orthogonal.",
        ], { ordered: true })],
        answer: [L([
          "$r = (+1, +1, +1, -3)$; user 3: $(1 - 1 - 1 - 3)/4 = -1$",
          "$G_p = 3.84\\times10^6/12\\,200 = 315$, which is 25.0 dB",
          "After the receiver multiplies by its code and averages, the other users give zero only if their codes are orthogonal to it.",
        ], { ordered: true })] },

      /* ---------------- 7. OFDM ---------------- */
      { kind: "concept", part: P7, title: "Orthogonal frequency-division multiplexing (OFDM)",
        blocks: [L([
          "<b>OFDM</b> splits one fast data stream into $N$ slow streams. Each slow stream modulates its own <b>subcarrier</b>.",
          "The subcarriers are $\\Delta f$ apart, and each symbol lasts $T_u = 1/\\Delta f$. Their spectra overlap, but at the centre of each subcarrier all the others are zero: they are <b>orthogonal</b>.",
          "No guard bands are needed between the subcarriers, so the bandwidth is only $B \\approx N\\Delta f$.",
          "The transmitter makes all subcarriers at once with an inverse FFT, and the receiver separates them with an FFT: a fast method that computes the Fourier transform of $N$ samples.",
        ])] },

      { kind: "visual", part: P7, title: "Orthogonal subcarriers",
        blocks: [
          T("The spectra of six subcarriers. The receiver reads subcarrier 2 at the dashed line. The slider adds a frequency error."),
          W("ofdmSub", { e: 0 }),
        ] },

      { kind: "concept", part: P7, title: "The cyclic prefix",
        blocks: [L([
          "In <b>multipath</b>, the signal reaches the receiver by several paths of different lengths, so the receiver gets delayed copies of each symbol. A delayed copy runs into the next symbol: <b>intersymbol interference</b>.",
          "Long OFDM symbols suffer less, because the delays are small compared with $T_u$.",
          "Each symbol starts with a <b>cyclic prefix</b>: a copy of its last part, of the duration $T_{\\text{cp}}$. If the delays are shorter than $T_{\\text{cp}}$, the receiver removes the prefix and the interference with it.",
          "The symbol duration becomes $T_{\\text{sym}} = T_u + T_{\\text{cp}}$. The prefix carries no new data.",
        ])] },

      { kind: "example", part: P7, title: "Example: Wi-Fi (IEEE 802.11a/g)",
        top: [T("Wi-Fi uses a 64-point FFT in a 20 MHz channel, $T_{\\text{cp}} = 0.8\\us$ and 48 data subcarriers. Find $\\Delta f$, $T_u$, $T_{\\text{sym}}$ and the rate with 6 bits per subcarrier (64-QAM) and the code rate 3/4.")],
        blocks: [EX([
          ["Given", "$N = 64$ in 20 MHz, $T_{\\text{cp}} = 0.8\\us$, 48 data subcarriers, 6 bits each, code rate 3/4"],
          ["Find", "$\\Delta f$, $T_u$, $T_{\\text{sym}}$ and $R_b$"],
          ["Model", "$\\Delta f = B/N$, $T_u = 1/\\Delta f$, $T_{\\text{sym}} = T_u + T_{\\text{cp}}$; $R_b$ = data bits per symbol / $T_{\\text{sym}}$"],
          ["Solve", M(["\\Delta f = \\frac{20\\MHz}{64} = 312.5\\kHz, \\qquad T_u = \\frac{1}{\\Delta f} = 3.2\\us, \\qquad T_{\\text{sym}} = 3.2 + 0.8 = 4\\us",
            "R_b = \\frac{48 \\times 6 \\times 3/4}{4\\us} = \\frac{216\\ \\text{bits}}{4\\us} = 54\\ \\text{Mbit/s}"])],
          ["Check", "54 Mbit/s is the top rate of 802.11a/g. The code rate 3/4 means that 3 of every 4 bits are data, and 1 is for error correction."],
        ])] },

      { kind: "example", part: P7, title: "Example: LTE",
        top: [T("LTE uses $\\Delta f = 15\\kHz$ and 1200 subcarriers in a channel of 20 MHz. Find $T_u$ and the occupied bandwidth.")],
        blocks: [EX([
          ["Given", "$\\Delta f = 15\\kHz$, $N = 1200$, channel 20 MHz"],
          ["Find", "$T_u$ and $B$"],
          ["Model", "$T_u = 1/\\Delta f$ and $B \\approx N\\Delta f$"],
          ["Solve", M("T_u = \\frac{1}{15\\,000} = 66.7\\us, \\qquad B = 1200 \\times 15\\kHz = 18\\MHz")],
          ["Check", "The other 2 MHz are guard bands at the two edges of the channel. LTE uses $T_{\\text{cp}} = 4.7\\us$, longer than most multipath delays in a cell."],
        ])] },

      { kind: "practice", part: P7, title: "Practice: OFDM",
        blocks: [L([
          "An OFDM system has 1024 subcarriers 10 kHz apart. Find the bandwidth and $T_u$.",
          "The same system adds a cyclic prefix of $T_u/4$. Find $T_{\\text{sym}}$ and the fraction of the time that carries data.",
          "Multipath delays reach 2 µs. Can Wi-Fi with $T_{\\text{cp}} = 0.8\\us$ remove the interference? Explain.",
        ], { ordered: true })],
        answer: [L([
          "$B = 10.24\\MHz$, $T_u = 100\\us$",
          "$T_{\\text{sym}} = 125\\us$; $100/125 = 80$ %",
          "No. Delays longer than $T_{\\text{cp}}$ still run into the next symbol and cause intersymbol interference.",
        ], { ordered: true })] },

      /* ---------------- 8. Comparison ---------------- */
      { kind: "concept", part: P8, title: "Multiplexing methods compared",
        blocks: [TB(["Method", "Each message gets", "Separated by", "Used in"], [
          ["FDM", "frequency band", "band-pass filters", "radio, TV, cable TV"],
          ["TDM", "time slots", "frame timing", "T1, E1, SDH"],
          ["WDM", "wavelength", "optical filters", "optical fibre links"],
          ["CDMA", "code", "multiplying by the code", "2G and 3G mobile"],
          ["OFDM", "group of subcarriers", "FFT", "Wi-Fi, 4G, 5G, DVB-T2"],
        ], { widths: [150, 300, 330, 340], full: true })] },

      { kind: "concept", part: P8, title: "Multiple access in mobile networks",
        blocks: [L([
          "1G (AMPS, 1980s): FDMA. Each call has its own analog FM channel of 30 kHz.",
          "2G (GSM): FDMA and TDMA. Each carrier of 200 kHz has 8 time slots, one for each call.",
          "3G (WCDMA): CDMA. Many users share a band of 5 MHz with different codes.",
          "4G (LTE) and 5G (NR): OFDMA. Each user gets a group of subcarriers for a short time.",
        ])] },

      { kind: "practice", part: P8, title: "Practice: name the method",
        top: [T("Name the multiplexing method in each system.")],
        cols: [
          [TB(["System"], [
            ["Cable TV puts each channel in its own band."],
            ["A GSM carrier carries 8 calls, one after another."],
            ["Forty colours of laser light share one fibre."],
            ["3G users share 5 MHz with different codes."],
            ["A Wi-Fi router sends on many subcarriers."],
            ["E1 sends 30 voice channels in time slots."],
          ], { full: true })],
          [],
        ], colw: [3, 2], answerCol: 1,
        answer: [TB(["Method"], [["FDM"], ["TDM"], ["WDM"], ["CDMA"], ["OFDM"], ["TDM"]], { full: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P9, title: "Summary (1)",
        blocks: [L([
          "Multiplexing sends several messages over one channel. Each message gets its own band, time slots, wavelength or code.",
          "FDM: $B_T = NB_s + (N - 1)B_g$. Band-pass filters separate the channels.",
          "TDM: a frame holds one sample of each message and repeats at $f_s$, so $R_b = (Nn + b)f_s$.",
          "T1: 193 bits per frame, 1.544 Mbit/s. E1: 32 slots of 8 bits, 2.048 Mbit/s, 30 speech channels.",
          "Statistical TDM gives slots only to the users that have data.",
        ])] },

      { kind: "summary", part: P9, title: "Summary (2)",
        blocks: [L([
          "WDM is FDM for light: $f = c/\\lambda$. DWDM channels are 100 GHz or 50 GHz apart in the C band.",
          "CDMA multiplies each bit by a code of $N$ chips. With orthogonal codes, the receiver removes the other users. $G_p = R_c/R_b$.",
          "OFDM uses $N$ overlapping orthogonal subcarriers $\\Delta f = 1/T_u$ apart, made with an inverse FFT.",
          "The cyclic prefix removes intersymbol interference when the multipath delays are shorter than $T_{\\text{cp}}$.",
        ])] },

      { kind: "formulas", part: P9, title: "Key formulas",
        blocks: [TB(["Quantity", "Formula"], [
          ["FDM bandwidth", "$B_T = NB_s + (N - 1)B_g$"],
          ["TDM bit rate", "$R_b = (Nn + b)f_s$, $T_f = 1/f_s$"],
          ["Time slot", "$T_{\\text{slot}} = T_f/N$"],
          ["T1 and E1", "$193 \\times 8000 = 1.544$ Mbit/s, $256 \\times 8000 = 2.048$ Mbit/s"],
          ["Light", "$f = c/\\lambda$, $\\Delta\\lambda \\approx \\lambda^2\\Delta f/c$"],
          ["Processing gain", "$G_p = R_c/R_b = N$"],
          ["OFDM", "$\\Delta f = 1/T_u$, $B \\approx N\\Delta f$, $T_{\\text{sym}} = T_u + T_{\\text{cp}}$"],
        ], { widths: [300, null], full: true })] },

      { kind: "terms", part: P9, title: "Key terms",
        blocks: [TB(["Term", "Meaning"], [
          ["Guard band", "an unused band between two FDM channels"],
          ["Frame", "one slot of every TDM channel, repeated at $f_s$"],
          ["Framing bits", "bits that mark the start of each frame"],
          ["Chip", "one value $\\pm1$ of a CDMA code"],
          ["Orthogonal codes", "codes whose chip-by-chip products add up to zero"],
          ["Subcarrier", "one of the many carriers of an OFDM signal"],
          ["Cyclic prefix", "a copy of the end of an OFDM symbol placed at its start"],
        ], { widths: [300, null], full: true })] },

      { kind: "review", part: P9, title: "Review questions (1)",
        blocks: [
          Q("1. Which method gives each message its own time slots?", ["FDM", "TDM", "WDM", "CDMA"], 1),
          Q("2. A band of 1 MHz carries channels of 30 kHz, with guard bands of 5 kHz between them. The largest number of channels is", ["25", "28", "29", "33"], 1),
        ] },

      { kind: "review", part: P9, title: "Review questions (2)",
        blocks: [
          Q("3. The bit rate of E1 is", ["64 kbit/s", "1.544 Mbit/s", "2.048 Mbit/s", "8.448 Mbit/s"], 2),
          Q("4. In OFDM, the subcarrier spacing $\\Delta f$ and the symbol time $T_u$ are related by", ["$\\Delta f = T_u$", "$\\Delta f = 1/T_u$", "$\\Delta f = 2/T_u$", "$\\Delta f = T_u/N$"], 1),
        ] },

      { kind: "review", part: P9, title: "Review questions (3)",
        blocks: [L([
          "Explain why FDM needs guard bands and OFDM does not.",
          "User A sends −1 with $c_2$ and user B sends +1 with $c_4$ (Walsh codes of length 4). Find the channel signal and decode both users.",
          "Eight messages with $W = 3.4\\kHz$ are sampled at 8 kHz with 8 bits, with one framing bit per frame. Find the frame size, $R_b$ and $T_{\\text{slot}}$.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "Real filters cannot cut sharply, so FDM needs a gap between the bands. OFDM subcarriers are orthogonal: the FFT separates them although their spectra overlap.",
          "$r = (0, 0, -2, +2)$; A: $(0 + 0 - 2 - 2)/4 = -1$; B: $(0 + 0 + 2 + 2)/4 = +1$",
          "65 bits; $R_b = 65 \\times 8000 = 520$ kbit/s; $T_{\\text{slot}} = 125/8 = 15.6\\us$",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P9, title: "Homework (1)",
        blocks: [L([
          "A band of 2.4 MHz carries channels of 100 kHz with guard bands of 12.5 kHz between them. Find the number of channels and the unused bandwidth.",
          "Eight channels are sampled at 8 kHz with 12 bits. Each frame has 4 framing bits. Find the frame size, $R_b$, $T_f$ and $T_b$.",
          "A company needs 75 telephone lines over E1. Find the number of E1 lines and the number of unused speech slots.",
        ], { ordered: true })],
        answer: [L([
          "$N \\le 2412.5/112.5 = 21.4$, so 21 channels; they use 2350 kHz, so 50 kHz is unused",
          "100 bits; $R_b = 800$ kbit/s; $T_f = 125\\us$; $T_b = 1.25\\us$",
          "3 E1 lines (90 speech slots); 15 slots are unused",
        ], { ordered: true })] },

      { kind: "homework", part: P9, title: "Homework (2)",
        blocks: [L([
          "A DWDM system uses 64 channels of 100 Gbit/s, 50 GHz apart near 1550 nm. Find the spacing in nm and the capacity.",
          "A CDMA channel with the Walsh codes of length 4 carries $r = (+2, 0, -2, 0)$. Which users send data, and which bits?",
          "A 5G system uses $\\Delta f = 30\\kHz$ and 3300 subcarriers. Find $T_u$ and the occupied bandwidth.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$\\Delta\\lambda = 0.40$ nm; $64 \\times 100 = 6400$ Gbit/s = 6.4 Tbit/s",
          "$c_1$: 0, $c_2$: 0, $c_3$: +1, $c_4$: +1. Users 3 and 4 send +1; users 1 and 2 send nothing.",
          "$T_u = 33.3\\us$; $B = 3300 \\times 30\\kHz = 99\\MHz$",
        ], { ordered: true, start: 4 })] },
    ],
  });
})();
