/* Chapter 1 - Fundamentals of Communication Systems */
(function () {
  const { T, L, N, TB, M, W, EX, Q } = App.B;
  const P1 = "Messages and signals", P2 = "System elements", P3 = "Channel impairments", P4 = "Analog and digital",
    P5 = "Transmission modes", P6 = "Fundamental limits", P7 = "Modulation", P8 = "Frequency bands", P9 = "Chapter review";

  App.registerChapter({
    id: "01", week: 1, title: "Fundamentals of Communication Systems",
    slides: [
      /* ---------------- 1. Messages and signals ---------------- */
      { kind: "concept", part: P1, title: "What a communication system does",
        blocks: [
          T("A <b>communication system</b> transfers information from a source to a destination over a distance."),
          T("The system changes the message into an electrical signal, sends the signal through a channel, and changes the signal back into a message at the destination."),
          N("The goal is an acceptable copy of the source message at the destination. The copy is never perfect, because the channel adds loss, distortion, interference and noise.", "key"),
          T("Examples: a telephone call (voice), FM radio (music), Wi-Fi (data), satellite TV (video)."),
        ] },

      { kind: "concept", part: P1, title: "Information, messages and signals",
        blocks: [L([
          "The <b>source</b> produces information. A source can be a person, a sensor or a computer.",
          "A <b>message</b> is the physical form of the information, for example speech, text or a picture.",
          "A <b>signal</b> is an electrical quantity, a voltage or a current, that changes with time and carries the message.",
          "Every message is either <b>analog</b> or <b>digital</b>.",
        ])] },

      { kind: "concept", part: P1, title: "Analog and digital messages",
        cols: [
          [T("<b>Analog message</b>"), L([
            "A physical quantity that changes smoothly with time.",
            "It can take any value in a range.",
            "Examples: the sound pressure of speech, the light intensity of a TV image.",
          ])],
          [T("<b>Digital message</b>"), L([
            "An ordered sequence of symbols.",
            "Each symbol comes from a finite set, for example {0, 1} or the keys of a keyboard.",
            "Examples: text, hourly temperature readings, computer files.",
          ])],
        ] },

      { kind: "visual", part: P1, title: "One day of temperature: analog and digital",
        blocks: [
          T("Left: the temperature changes smoothly and can take any value. Right: one reading per hour, rounded to a whole degree, which is a sequence of symbols."),
          W("msgTypes"),
        ] },

      { kind: "concept", part: P1, title: "Input and output transducers",
        blocks: [
          T("A <b>transducer</b> converts energy from one form to another."),
          L([
            "The <b>input transducer</b> converts the message into an electrical signal. Examples: a microphone, a camera sensor, a thermocouple.",
            "The <b>output transducer</b> converts the electrical signal back into the message form. Examples: a loudspeaker, a display.",
          ]),
          W("transducers"),
        ] },

      { kind: "practice", part: P1, title: "Practice: messages and transducers",
        top: [T("For each message, say whether it is analog or digital, and name the input transducer.")],
        cols: [
          [TB(["Message"], [
            ["speech in a telephone call"],
            ["the light intensity of a TV image"],
            ["text typed by a person"],
            ["one temperature reading per hour"],
          ], { full: true })],
          [],
        ], colw: [3, 2], answerCol: 1,
        answer: [TB(["Type", "Input transducer"], [
          ["analog", "microphone"],
          ["analog", "camera sensor"],
          ["digital", "keyboard"],
          ["digital", "thermocouple"],
        ], { full: true })] },

      /* ---------------- 2. System elements ---------------- */
      { kind: "visual", part: P2, title: "Block diagram of a communication system",
        blocks: [
          T("Every communication system has three main parts: the transmitter, the channel and the receiver. The small waveforms show the signal at each point."),
          W("sysFlow"),
        ] },

      { kind: "concept", part: P2, title: "The transmitter",
        blocks: [
          T("The transmitter processes the message signal into a signal that suits the channel."),
          L([
            "<b>Modulation</b>: the message changes a carrier wave, so the signal moves to a frequency that the channel carries well.",
            "<b>Coding</b>: the transmitter adds structure to the data, so that the receiver can detect and correct errors.",
            "<b>Amplification</b>: the power amplifier gives the signal enough power for the distance.",
            "The output of the transmitter is the <b>transmitted signal</b>.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "The transmission channel",
        blocks: [
          T("The channel is the medium between the transmitter and the receiver."),
          L([
            "Wired channels: a pair of wires, a coaxial cable, an optical fibre.",
            "Wireless channels: free space, which carries radio waves, microwaves and light.",
            "Every channel has <b>transmission loss</b>, also called attenuation: the signal power decreases with distance.",
            "Every channel also adds noise. Most channels also add distortion and interference.",
          ]),
        ] },

      { kind: "concept", part: P2, title: "The receiver",
        blocks: [
          T("The receiver processes the signal from the channel and delivers the message to the destination."),
          L([
            "<b>Amplification</b>: makes up for the transmission loss.",
            "<b>Filtering</b>: removes noise and interference outside the frequency band of the wanted signal.",
            "<b>Demodulation and decoding</b>: reverse the processing of the transmitter.",
            "The output of the receiver is an estimate of the original message.",
          ]),
        ] },

      { kind: "practice", part: P2, title: "Practice: transmitter, channel or receiver",
        top: [T("Say whether each item belongs to the transmitter, the channel or the receiver.")],
        cols: [
          [TB(["Item"], [
            ["a power amplifier that drives the antenna"],
            ["an optical fibre between two cities"],
            ["a filter that removes signals outside the band"],
            ["error-correction coding added to the data"],
            ["free space between two antennas"],
            ["a demodulator that recovers the message"],
          ], { full: true })],
          [],
        ], colw: [3, 2], answerCol: 1,
        answer: [TB(["Element"], [["transmitter"], ["channel"], ["receiver"], ["transmitter"], ["channel"], ["receiver"]], { full: true })] },

      /* ---------------- 3. Channel impairments ---------------- */
      { kind: "concept", part: P3, title: "Four channel impairments",
        blocks: [
          TB(["Impairment", "What it does", "How to reduce it"], [
            ["Attenuation", "reduces the signal power", "amplifiers and repeaters"],
            ["Distortion", "changes the shape of the waveform; caused by the response of the channel", "equalizers"],
            ["Interference", "adds unwanted signals from other sources", "filters, frequency planning, shielding"],
            ["Noise", "adds random electrical signals", "filters and more signal power; noise cannot be removed completely"],
          ], { widths: [230, 470, null], full: true }),
          T("Distortion exists only while the signal is present. Noise and interference are present even when there is no signal."),
        ] },

      { kind: "visual", part: P3, title: "Impairments on a binary signal",
        blocks: [
          T("Dashed: the transmitted signal. Solid: the received signal with one impairment."),
          W("impair", { start: "noise" }),
        ] },

      { kind: "practice", part: P3, title: "Practice: name the impairment",
        top: [T("Name the impairment in each case, and give one way to reduce it.")],
        cols: [
          [TB(["What the receiver sees"], [
            ["The power falls by 60 dB on the way."],
            ["Square pulses arrive rounded."],
            ["Another station is heard as well."],
            ["A hiss is heard while nobody speaks."],
          ], { full: true })],
          [],
        ], colw: [1, 1], answerCol: 1,
        answer: [TB(["Impairment", "Reduce it with"], [
          ["attenuation", "an amplifier"],
          ["distortion", "an equalizer"],
          ["interference", "a filter"],
          ["noise", "more signal power"],
        ], { full: true })] },

      /* ---------------- 4. Analog and digital ---------------- */
      { kind: "concept", part: P4, title: "Analog and digital communication systems",
        blocks: [TB(["", "Analog system", "Digital system"], [
          ["Signal", "a continuous waveform", "a sequence of symbols, usually binary"],
          ["Effect of noise", "the noise adds to the waveform and stays", "small noise is removed when each symbol is decided"],
          ["Long links", "the quality falls at every amplifier", "regenerative repeaters keep the quality"],
          ["Errors", "cannot be detected", "can be detected and corrected by coding"],
          ["Bandwidth", "less for the same message", "more, unless the data is compressed"],
          ["Circuits", "simple", "complex, but low-cost integrated circuits"],
        ], { widths: [230, null, null], full: true })] },

      { kind: "visual", part: P4, title: "Analog repeaters and digital repeaters",
        blocks: [
          T("A long link has repeaters, and each hop adds noise. Dashed: the transmitted bits."),
          W("repeater", { hops: 4 }),
        ] },

      { kind: "practice", part: P4, title: "Practice: analog and digital systems",
        blocks: [
          Q("A long link uses digital regenerative repeaters. What happens to small noise at each hop?", [
            "It adds up from hop to hop.", "It is removed at each repeater.",
            "It changes into interference.", "It changes into distortion.",
          ], 1),
          Q("Which is an advantage of an analog system over a digital system?", [
            "Errors can be corrected.", "It needs less bandwidth.",
            "The quality stays the same.", "Repeaters remove the noise.",
          ], 1),
        ] },

      /* ---------------- 5. Transmission modes ---------------- */
      { kind: "concept", part: P5, title: "Simplex, half-duplex and full-duplex",
        blocks: [
          TB(["Mode", "Direction of transmission", "Example"], [
            ["Simplex", "one direction only", "radio and TV broadcast"],
            ["Half-duplex", "both directions, one direction at a time", "walkie-talkie"],
            ["Full-duplex", "both directions at the same time", "telephone call"],
          ], { widths: [220, 560, null], full: true }),
          T("A full-duplex link needs a separate path for each direction, for example two frequency bands or two pairs of wires."),
        ] },

      { kind: "visual", part: P5, title: "The three transmission modes",
        blocks: [
          T("Blue dots travel from A to B, green dots from B to A."),
          W("duplex"),
        ] },

      { kind: "practice", part: P5, title: "Practice: transmission modes",
        top: [T("Say whether each link is simplex, half-duplex or full-duplex.")],
        cols: [
          [TB(["Link"], [
            ["an FM radio broadcast"],
            ["a TV remote control"],
            ["two security guards with walkie-talkies"],
            ["a video call on a mobile phone"],
            ["a GPS receiver and the GPS satellites"],
          ], { full: true })],
          [],
        ], colw: [3, 2], answerCol: 1,
        answer: [TB(["Mode"], [["simplex"], ["simplex"], ["half-duplex"], ["full-duplex"], ["simplex"]], { full: true })] },

      /* ---------------- 6. Fundamental limits ---------------- */
      { kind: "concept", part: P6, title: "Limits of a communication system",
        blocks: [
          T("Two kinds of limits decide what a communication system can do."),
          L([
            "<b>Technological limits</b>: the available hardware, the cost, and the government rules for the use of frequencies. Better technology can move these limits.",
            "<b>Fundamental limits</b>: the laws of physics. The two fundamental limits are <b>bandwidth</b> and <b>noise</b>. No technology can remove them.",
          ]),
        ] },

      { kind: "concept", part: P6, title: "Bandwidth",
        blocks: [
          L([
            "<b>Bandwidth</b> $B$ is the width of the frequency range that a signal occupies or that a channel passes. The unit is hertz (Hz).",
            "A signal that changes quickly contains high frequencies, so it needs a large bandwidth.",
            "To send $r$ symbols per second, a channel needs a bandwidth of at least $r/2$ hertz:",
          ]),
          M("B \\ge \\frac{r}{2}"),
          T("Example: a telephone voice channel passes 300 Hz to 3400 Hz, so $B \\approx 3.1\\kHz$."),
        ] },

      { kind: "visual", part: P6, title: "Pulses through a channel with limited bandwidth",
        blocks: [
          T("Dashed: binary pulses at $r = 1000$ symbols per second. Solid: the output of a channel that passes only frequencies below $B$."),
          W("bwPulse", { B: 500 }),
        ] },

      { kind: "example", part: P6, title: "Example: minimum bandwidth",
        top: [T("A modem sends 9600 symbols per second. Find the minimum bandwidth of the channel.")],
        blocks: [EX([
          ["Given", "symbol rate $r = 9600$ symbols/s"],
          ["Find", "the minimum bandwidth $B$ in Hz"],
          ["Model", "$B \\ge r/2$ (a channel needs at least half the symbol rate)"],
          ["Solve", "$B = 9600/2 = 4800\\Hz$"],
          ["Check", "The unit is hertz. The channel needs a bandwidth of at least 4.8 kHz."],
        ])] },

      { kind: "concept", part: P6, title: "Noise and the signal-to-noise ratio",
        blocks: [
          L([
            "<b>Thermal noise</b> comes from the random motion of electrons in every conductor and resistor. It is present in every receiver.",
            "The noise power increases with bandwidth: a wider receiver bandwidth lets in more noise.",
            "The <b>signal-to-noise ratio</b> compares the signal power $S$ with the noise power $N$:",
          ]),
          M("\\SNR = \\frac{S}{N}, \\qquad \\SNR_{\\mathrm{dB}} = 10\\log_{10}\\frac{S}{N}"),
          T("Example: $S = 2$ mW and $N = 2\\,\\mu$W give $S/N = 1000$, which is 30 dB."),
        ] },

      { kind: "concept", part: P6, title: "Channel capacity",
        blocks: [
          T("Shannon showed that every channel has a highest rate for data without errors. This rate is the <b>channel capacity</b> $C$:"),
          M("C = B\\log_2\\left(1 + \\frac{S}{N}\\right) \\quad \\text{bit/s}"),
          L([
            "$B$ is the bandwidth in Hz. $S/N$ is the signal-to-noise ratio as a ratio, not in dB.",
            "No system can send data without errors faster than $C$.",
            "The capacity increases with the bandwidth and with the signal-to-noise ratio.",
          ]),
        ] },

      { kind: "visual", part: P6, title: "Channel capacity calculator",
        blocks: [
          T("The curve shows $\\log_2(1+S/N)$, the capacity for each hertz of bandwidth. The dot marks the chosen SNR."),
          W("capacity", { B: 3100, snr: 30 }),
        ] },

      { kind: "example", part: P6, title: "Example: capacity of a telephone line",
        top: [T("A telephone line has a bandwidth of 3.1 kHz and a signal-to-noise ratio of 30 dB. Find the channel capacity.")],
        blocks: [EX([
          ["Given", "$B = 3.1\\kHz = 3100\\Hz$, $\\SNR = 30\\dB$"],
          ["Find", "the channel capacity $C$ in bit/s"],
          ["Model", "$C = B\\log_2(1 + S/N)$, with $S/N$ as a ratio"],
          ["Solve", M(["S/N = 10^{30/10} = 1000", "C = 3100 \\times \\log_2(1001) = 3100 \\times 9.967 = 30\\,900 \\ \\text{bit/s}"])],
          ["Check", "The unit is bit/s. The capacity of the line is about 30.9 kb/s."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: channel capacity",
        blocks: [
          T("A Wi-Fi channel has a bandwidth of 20 MHz and a signal-to-noise ratio of 25 dB."),
          L([
            "Find the channel capacity.",
            "Find the signal-to-noise ratio, in dB, that the same channel needs for a capacity of 100 Mb/s.",
          ], { ordered: true }),
        ],
        answer: [M([
          "S/N = 10^{2.5} = 316.2, \\quad C = 20\\times10^{6}\\times\\log_2(317.2) = 166\\ \\text{Mb/s}",
          "\\log_2(1 + S/N) = \\frac{100}{20} = 5 \\;\\Rightarrow\\; S/N = 2^{5} - 1 = 31 = 14.9\\dB",
        ])] },

      /* ---------------- 7. Modulation ---------------- */
      { kind: "concept", part: P7, title: "Modulation",
        blocks: [
          L([
            "<b>Modulation</b> is the process in which the message signal changes a property of a carrier wave.",
            "The message is the <b>modulating signal</b>. The <b>carrier</b> is a sine wave with a high frequency:",
          ]),
          M("c(t) = A_c\\cos(2\\pi f_c t + \\phi)"),
          L([
            "$A_c$ is the amplitude, $f_c$ the carrier frequency in Hz, and $\\phi$ the phase in radians.",
            "The message can change $A_c$ (AM), $f_c$ (FM) or $\\phi$ (PM).",
            "<b>Demodulation</b> at the receiver recovers the message from the modulated carrier.",
          ]),
        ] },

      { kind: "visual", part: P7, title: "AM, FM and PM of one message",
        blocks: [
          T("Top: the message $m(t)$. Bottom: the modulated carrier $s(t)$."),
          W("modTypes", { start: "am" }),
        ] },

      { kind: "concept", part: P7, title: "Why modulation is needed",
        blocks: [L([
          "<b>Antenna size</b>: an antenna radiates well when its length is about a quarter of the wavelength. A high carrier frequency gives a short antenna.",
          "<b>Frequency assignment</b>: each station uses its own carrier frequency, so many stations work in the same area.",
          "<b>Multiplexing</b>: many messages share one channel at different carrier frequencies.",
          "<b>Noise and interference</b>: wideband methods such as FM use more bandwidth to give a better signal-to-noise ratio.",
          "<b>Hardware</b>: circuits work best when the bandwidth is a small fraction of the carrier frequency.",
        ], { ordered: true })] },

      { kind: "concept", part: P7, title: "Wavelength and antenna length",
        blocks: [
          T("A radio wave travels at the speed of light, $c = 3\\times10^{8}$ m/s. The wavelength $\\lambda$ is:"),
          M("\\lambda = \\frac{c}{f}"),
          T("A simple monopole antenna is about $\\lambda/4$ long. A dipole antenna is about $\\lambda/2$ long."),
          TB(["Signal", "$f$", "$\\lambda$", "$\\lambda/4$"], [
            ["voice, without modulation", "3 kHz", "100 km", "25 km"],
            ["FM radio carrier", "100 MHz", "3 m", "0.75 m"],
          ], { center: [1, 2, 3], full: true }),
        ] },

      { kind: "visual", part: P7, title: "Antenna length and frequency",
        blocks: [
          T("The triangle marks the quarter wavelength $\\lambda/4$ on a logarithmic length scale. The dots show the size of familiar objects."),
          W("antenna", { f: 1e8 }),
        ] },

      { kind: "example", part: P7, title: "Example: antenna for an FM station",
        top: [T("An FM station transmits at 97.5 MHz. Find the wavelength and the length of a quarter-wave antenna.")],
        blocks: [EX([
          ["Given", "$f = 97.5\\MHz = 97.5\\times10^{6}\\Hz$, $c = 3\\times10^{8}$ m/s"],
          ["Find", "the wavelength $\\lambda$ and the antenna length $\\lambda/4$"],
          ["Model", "$\\lambda = c/f$"],
          ["Solve", M(["\\lambda = \\frac{3\\times10^{8}}{97.5\\times10^{6}} = 3.08\\m, \\qquad \\frac{\\lambda}{4} = 0.77\\m"])],
          ["Check", "The unit is meters. The quarter-wave antenna is about 77 cm long."],
        ])] },

      { kind: "visual", part: P7, title: "Frequency assignment and multiplexing",
        blocks: [
          T("Each station modulates its own carrier frequency, so the spectra of the stations sit side by side and do not overlap. The receiver selects one station with a band-pass filter."),
          W("fdmBands", { start: 2 }),
        ] },

      { kind: "practice", part: P7, title: "Practice: antenna length",
        blocks: [
          T("Find the wavelength and the length of a quarter-wave antenna for:"),
          L(["a Wi-Fi signal at 2.4 GHz;", "a mobile phone signal at 900 MHz."], { ordered: true }),
        ],
        answer: [L([
          "$\\lambda = 0.125\\m = 12.5$ cm, $\\lambda/4 = 3.1$ cm",
          "$\\lambda = 0.333\\m = 33.3$ cm, $\\lambda/4 = 8.3$ cm",
        ], { ordered: true })] },

      /* ---------------- 8. Frequency bands ---------------- */
      { kind: "concept", part: P8, title: "The electromagnetic spectrum",
        blocks: [L([
          "Radio waves, microwaves, infrared and visible light are all electromagnetic waves. They differ only in frequency.",
          "In free space every electromagnetic wave travels at $c = 3\\times10^{8}$ m/s, and $\\lambda = c/f$.",
          "The <b>radio spectrum</b> covers 3 kHz to 300 GHz. The ITU (International Telecommunication Union) divides it into bands of one decade each.",
          "Optical fibres use infrared light near 1550 nm, which is a frequency of about 193 THz.",
        ])] },

      { kind: "concept", part: P8, title: "ITU radio frequency bands",
        blocks: [TB(["Band", "Frequency", "Wavelength", "Example uses"], [
          ["VLF", "3\u201330 kHz", "100\u201310 km", "navigation, submarines"],
          ["LF", "30\u2013300 kHz", "10\u20131 km", "navigation beacons, time signals"],
          ["MF", "0.3\u20133 MHz", "1 km\u2013100 m", "AM radio"],
          ["HF", "3\u201330 MHz", "100\u201310 m", "shortwave radio"],
          ["VHF", "30\u2013300 MHz", "10\u20131 m", "FM radio, aircraft radio"],
          ["UHF", "0.3\u20133 GHz", "1 m\u201310 cm", "TV, mobile phones, Wi-Fi, GPS"],
          ["SHF", "3\u201330 GHz", "10\u20131 cm", "microwave links, satellites, radar"],
          ["EHF", "30\u2013300 GHz", "10\u20131 mm", "5G millimeter wave, radar"],
        ], { center: [0], widths: [120, 230, 230, null], full: true })] },

      { kind: "visual", part: P8, title: "The radio spectrum",
        blocks: [
          T("Each band covers one decade of frequency. The slider moves the frequency; the text shows the wavelength, the band and its main uses."),
          W("spectrumBar", { f: 1e8 }),
          N("Low bands travel far along the ground or by reflection from the ionosphere. VHF and higher bands travel in straight lines (line of sight). Chapter 11 explains propagation."),
        ] },

      { kind: "concept", part: P8, title: "Frequencies in daily use",
        blocks: [
          TB(["Service", "Band", "Frequency"], [
            ["AM radio", "MF", "526.5\u20131606.5 kHz"],
            ["FM radio", "VHF", "88\u2013108 MHz"],
            ["Mobile phones (4G, 5G)", "UHF, SHF, EHF", "700 MHz to 2.6 GHz; 26 GHz for 5G"],
            ["Wi-Fi", "UHF, SHF", "2.4 GHz and 5 GHz"],
            ["GPS", "UHF", "1575.42 MHz"],
            ["Satellite TV", "SHF", "C band 3.4\u20134.2 GHz; Ku band 10.7\u201312.75 GHz"],
          ], { widths: [330, 240, null], full: true }),
          T("In Thailand, the NBTC (National Broadcasting and Telecommunications Commission) assigns frequencies to services."),
        ] },

      { kind: "example", part: P8, title: "Example: wavelength and band of GPS",
        top: [T("A GPS satellite transmits at 1575.42 MHz. Find the wavelength and the ITU band.")],
        blocks: [EX([
          ["Given", "$f = 1575.42\\MHz = 1.57542\\times10^{9}\\Hz$"],
          ["Find", "the wavelength $\\lambda$ and the band"],
          ["Model", "$\\lambda = c/f$; the band from the ITU table"],
          ["Solve", "$\\lambda = 3\\times10^{8} / 1.57542\\times10^{9} = 0.19\\m$. The frequency is between 0.3 GHz and 3 GHz, so the band is UHF."],
          ["Check", "The GPS signal is in the UHF band, and its wavelength is 19 cm."],
        ])] },

      { kind: "practice", part: P8, title: "Practice: frequency bands",
        top: [T("For each signal, find the wavelength and the ITU band.")],
        cols: [
          [TB(["Signal", "Frequency"], [
            ["AM radio", "1 MHz"],
            ["satellite TV", "12 GHz"],
            ["5G millimeter wave", "28 GHz"],
            ["time signal", "60 kHz"],
          ], { center: [1], full: true })],
          [],
        ], colw: [3, 2], answerCol: 1,
        answer: [TB(["Wavelength", "Band"], [["300 m", "MF"], ["2.5 cm", "SHF"], ["1.07 cm", "EHF"], ["5 km", "LF"]], { center: [0, 1], full: true })] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P9, title: "Summary (1)",
        blocks: [L([
          "A communication system has a transmitter, a channel and a receiver. Transducers convert the message to and from an electrical signal.",
          "A message is analog (a continuous quantity) or digital (a sequence of symbols).",
          "The channel adds attenuation, distortion, interference and noise.",
          "A digital repeater decides each symbol and sends a new pulse, so the quality stays the same over long links.",
          "Simplex works in one direction, half-duplex in both directions in turn, full-duplex in both directions at once.",
        ])] },

      { kind: "summary", part: P9, title: "Summary (2)",
        blocks: [L([
          "Bandwidth and noise are the two fundamental limits of communication.",
          "The channel capacity $C = B\\log_2(1+S/N)$ is the highest data rate without errors.",
          "Modulation puts the message on a carrier by changing its amplitude (AM), frequency (FM) or phase (PM).",
          "Modulation gives short antennas, frequency assignment and multiplexing.",
          "The radio spectrum, 3 kHz to 300 GHz, is divided into the ITU bands VLF to EHF.",
        ])] },

      { kind: "formulas", part: P9, title: "Key formulas",
        blocks: [TB(["Quantity", "Formula", "Units"], [
          ["Wavelength", "$\\lambda = c/f$", "m; $c = 3\\times10^{8}$ m/s"],
          ["Quarter-wave antenna", "$L \\approx \\lambda/4$", "m"],
          ["Minimum bandwidth", "$B \\ge r/2$", "Hz; $r$ in symbols/s"],
          ["Signal-to-noise ratio", "$\\SNR_{\\mathrm{dB}} = 10\\log_{10}(S/N)$", "dB"],
          ["Channel capacity", "$C = B\\log_2(1 + S/N)$", "bit/s; $S/N$ as a ratio"],
        ], { widths: [330, 470, null], full: true })] },

      { kind: "terms", part: P9, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Message", "the physical form of the information from the source"],
          ["Signal", "a voltage or a current that carries the message"],
          ["Transducer", "a device that converts a message into an electrical signal, or back"],
          ["Channel", "the medium between the transmitter and the receiver"],
          ["Attenuation", "the decrease of the signal power in the channel"],
          ["Distortion", "a change of the waveform shape caused by the channel"],
          ["Interference", "an unwanted signal from another source"],
          ["Noise", "a random electrical signal that adds to the wanted signal"],
        ], { widths: [250, null], full: true })] },

      { kind: "terms", part: P9, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["Simplex", "communication in one direction only"],
          ["Half-duplex", "two-way communication, one direction at a time"],
          ["Full-duplex", "two-way communication in both directions at the same time"],
          ["Bandwidth", "the width of the frequency range of a signal or a channel, in Hz"],
          ["SNR", "the signal power divided by the noise power"],
          ["Channel capacity", "the highest data rate of a channel without errors"],
          ["Carrier", "the high-frequency sine wave that the message modulates"],
          ["Modulation", "changing the amplitude, frequency or phase of a carrier with the message"],
        ], { widths: [250, null], full: true })] },

      { kind: "review", part: P9, title: "Review questions (1)",
        blocks: [
          Q("1. Which impairment cannot be removed completely by filtering?", ["Attenuation", "Distortion", "Noise", "Modulation"], 2),
          Q("2. A walkie-talkie lets two people talk, but only one at a time. Which mode is this?", ["Simplex", "Half-duplex", "Full-duplex", "Multiplexing"], 1),
        ] },

      { kind: "review", part: P9, title: "Review questions (2)",
        blocks: [
          Q("3. An FM carrier has a frequency of 100 MHz. In which ITU band is it?", ["MF", "HF", "VHF", "UHF"], 2),
          Q("4. The bandwidth of a channel is doubled and $S/N$ stays the same. The capacity becomes:", ["half as large", "the same", "two times as large", "four times as large"], 2),
        ] },

      { kind: "review", part: P9, title: "Review questions (3)",
        blocks: [L([
          "Name the three main parts of a communication system and give one task of each part.",
          "Explain why a digital link can be longer than an analog link of the same quality.",
          "A channel has $B = 1\\MHz$ and an SNR of 15 dB. Find the channel capacity.",
        ], { ordered: true, start: 5 })],
        answer: [L([
          "Transmitter: modulation and amplification. Channel: carries the signal. Receiver: amplification, filtering and demodulation.",
          "Each digital repeater decides the symbols and sends new clean pulses, so the noise does not add up from hop to hop.",
          "$S/N = 31.6$, $C = 10^{6}\\times\\log_2(32.6) = 5.03$ Mb/s.",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P9, title: "Homework (1)",
        blocks: [L([
          "Draw the block diagram of a communication system. Write the task of each block in one sentence.",
          "Give one example each of a simplex, a half-duplex and a full-duplex system that you use.",
          "A channel has a bandwidth of 5 kHz and a signal-to-noise ratio of 20 dB. Find the channel capacity.",
        ], { ordered: true })],
        answer: [T("3: $C = 5000 \\times \\log_2(101) = 33.3$ kb/s.")] },
      { kind: "homework", part: P9, title: "Homework (2)",
        blocks: [L([
          "A channel has a bandwidth of 4 kHz. Find the signal-to-noise ratio, in dB, needed for a capacity of 40 kb/s.",
          "A radio link uses 433 MHz. Find the wavelength, the length of a quarter-wave antenna, and the ITU band.",
        ], { ordered: true, start: 4 })],
        answer: [T("4: $C/B = 10$, so $S/N = 2^{10} - 1 = 1023$, which is 30.1 dB."), T("5: $\\lambda = 0.693\\m$, $\\lambda/4 = 17.3$ cm, UHF.")] },
    ],
  });
})();
