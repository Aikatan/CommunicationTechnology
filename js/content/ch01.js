/* Chapter 1 - Fundamentals of Communication Systems */
(function () {
  const { T, L, N, TB, M, W, G, EX, Q, IMG, SRC } = App.B;
  const P1 = "Messages and signals", P2 = "System elements", P3 = "Impairments", P4 = "Analog and digital",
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

      { kind: "example", part: P1, title: "Examples: messages and transducers",
        blocks: [EX([
          ["(a)", "The current in a feeder, measured by a current transformer, changes smoothly and can take any value. The message is <b>analog</b>, and the current transformer is the input transducer."],
          ["(b)", "The state of a circuit breaker is open or closed, only two values. The message is <b>digital</b>, and an auxiliary contact of the breaker is the input transducer."],
          ["(c)", "The voice of an operator on a radio is <b>analog</b>. The microphone is the input transducer."],
          ["(d)", "An energy meter reports one reading every 15 minutes, a sequence of numbers. The message is <b>digital</b>. Its current and voltage sensors are the input transducers."],
        ], { labelw: 60 })] },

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

      { kind: "practice", part: P1, title: "Practice: analog or digital message",
        blocks: [
          Q("Which of these messages is NOT digital?", [
            "the text of a short message (SMS)", "the open or closed state of a breaker", "the voltage waveform of a feeder", "one meter reading every 15 minutes",
          ], 2),
          Q("A digital thermometer shows one reading per minute, rounded to 0.1 °C. Which statement is true?", [
            "The temperature is digital and the readings are analog.", "The temperature is analog and the readings are digital.", "Both are analog.", "Both are digital.",
          ], 1),
        ] },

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
            "Noise and interference from outside enter the signal in the channel. Distortion comes mainly from the equipment (Section 3).",
          ]),
        ] },

      { kind: "concept", part: P2, title: "Choosing a channel",
        blocks: [
          TB(["Channel", "Strengths", "Limits"], [
            ["Twisted pair", "low cost, easy to install", "high rates only over short distances; picks up interference"],
            ["Coaxial cable", "wider bandwidth; the shield blocks interference", "more loss than fibre over long distances"],
            ["Optical fibre", "very wide bandwidth, very low loss, no electrical interference", "needs lasers and careful joints; no power for the far end"],
            ["Radio", "no cable; mobile users; covers a wide area", "shared spectrum, interference, needs a licence"],
          ], { widths: [210, 430, null], full: true }),
          T("Power utilities use optical fibre inside the earth wire of transmission lines (OPGW, optical ground wire), and also send signals over the power line itself (power line carrier)."),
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

      { kind: "example", part: P2, title: "Example: the elements of an FM broadcast",
        top: [T("A song travels from a studio to a car radio. The microphone and the loudspeaker are the transducers.")],
        blocks: [TB(["Item", "Element", "Task"], [
          ["microphone", "transmitter", "converts the sound into a voltage"],
          ["FM modulator", "transmitter", "puts the song on a 97.5 MHz carrier"],
          ["power amplifier and mast", "transmitter", "sends the wave tens of kilometres"],
          ["the air", "channel", "carries the wave, with loss and noise"],
          ["filter and amplifier", "receiver", "selects the station, restores the size"],
          ["demodulator and loudspeaker", "receiver", "recovers the song as sound"],
        ], { widths: [400, 210, null], full: true })] },

      { kind: "example", part: P2, title: "Examples: choose a channel",
        blocks: [EX([
          ["(a)", "A control centre reads 40 substations spread over a province. A cable to each one costs too much, so a <b>radio</b> link or a carrier on the power line itself suits it."],
          ["(b)", "A control building is 300 m from a 500 kV switchyard with strong electric and magnetic fields. <b>Optical fibre</b> carries light, so the fields cannot disturb it."],
          ["(c)", "A satellite dish on a roof feeds a TV 20 m away at about 1 GHz to 2 GHz. The signal needs the shield and the wide bandwidth of a <b>coaxial cable</b>."],
          ["(d)", "A house gets internet over its old telephone line. The <b>twisted pair</b> is already there, and the street cabinet is close, so it costs the least."],
        ], { labelw: 60 })] },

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

      { kind: "practice", part: P2, title: "Practice: choose a channel",
        blocks: [
          Q("Two substations 80 km apart exchange protection signals. The signals must not be disturbed by the fields of the power line. Which channel suits best?", [
            "twisted pair", "optical fibre in the earth wire", "a radio link at 27 MHz", "coaxial cable",
          ], 1),
          Q("A maintenance team moves around a large power plant and must talk to the control room. Which channel suits best?", [
            "radio", "optical fibre", "coaxial cable", "twisted pair",
          ], 0),
        ] },

      /* ---------------- 3. Impairments ---------------- */
      { kind: "concept", part: P3, title: "Four impairments and where they come from",
        blocks: [
          TB(["Impairment", "What it does", "Main source"], [
            ["Attenuation", "makes the signal smaller", "the channel: loss in the cable or in free space, which grows with distance"],
            ["Distortion", "changes the shape of the waveform", "the equipment: filters and amplifiers that are too narrow or not linear"],
            ["Interference", "adds signals from other sources", "other transmitters, power lines, motors, switching power supplies"],
            ["Noise", "adds a random signal", "electrons in resistors and transistors; lightning and the sun"],
          ], { widths: [210, 330, null], full: true }),
          T("Distortion exists only while the signal is present. Noise and interference are present even when there is no signal."),
        ] },

      { kind: "visual", part: P3, title: "Attenuation",
        blocks: [
          T("Dashed: the transmitted signal. Solid: the received signal. It has the same shape, but it is smaller. An amplifier restores the size."),
          W("impair", { start: "atten", fixed: true, h: 400 }),
        ] },

      { kind: "visual", part: P3, title: "Distortion",
        blocks: [
          T("Filters and amplifiers cannot follow very fast changes. The edges become round and overshoot a little, but each bit can still be read."),
          W("impair", { start: "dist", fixed: true, h: 400 }),
        ] },

      { kind: "visual", part: P3, title: "Two kinds of distortion in equipment",
        blocks: [
          T("Dashed: the signal that the equipment should give. Solid: the output. A clipped wave contains harmonics, the same harmonic distortion as in a power system."),
          W("distortKinds"),
        ] },

      { kind: "visual", part: P3, title: "Interference",
        blocks: [
          T("Another signal, here a sine wave from another source, adds to the message signal. A filter removes it when its frequency is outside the band of the message."),
          W("impair", { start: "interf", fixed: true, h: 400 }),
        ] },

      { kind: "visual", part: P3, title: "Noise",
        blocks: [
          T("A random signal adds to the message signal. A filter removes only the noise outside the band of the message, so some noise always stays."),
          W("impair", { start: "noise", fixed: true, h: 400 }),
        ] },

      { kind: "visual", part: P3, title: "The four impairments together",
        blocks: [
          T("Dashed: the transmitted signal. Solid: the received signal with all four impairments. It is smaller, its edges are round, and a sine wave and a little noise are added. Each bit can still be read."),
          W("impairMix"),
        ] },

      { kind: "concept", part: P3, title: "Reducing the impairments",
        blocks: [
          TB(["Impairment", "How to reduce it", "Removed completely?"], [
            ["Attenuation", "an amplifier or a repeater", "yes, but the amplifier also amplifies the noise"],
            ["Distortion", "linear amplifiers, filters with enough bandwidth, equalizers", "mostly"],
            ["Interference", "filters, shielding, frequency planning", "yes, when it is outside the band of the message"],
            ["Noise", "a filter just as wide as the message, more signal power", "no: the noise inside the band stays"],
          ], { widths: [210, 470, null], full: true }),
        ] },

      { kind: "example", part: P3, title: "Examples: name the impairment",
        blocks: [EX([
          ["(a)", "A 50 Hz hum is heard on a telephone line beside a power line. A fixed frequency from another source is <b>interference</b>. Twisted pairs, a shield or a filter reduce it."],
          ["(b)", "At the end of a 40 km cable the signal is 1000 times weaker. Only its size has changed, so this is <b>attenuation</b>. A repeater halfway restores the size."],
          ["(c)", "Square pulses pass an amplifier that is too narrow and arrive with round edges. The shape has changed: <b>distortion</b>. Equipment with more bandwidth or an equalizer helps."],
          ["(d)", "A weak station hisses, even between the words. A random signal is <b>noise</b>. More signal power or a narrower filter helps; a higher volume does not."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P3, title: "Practice: name the impairment",
        top: [T("Name the impairment in each case, and give one way to reduce it.")],
        cols: [
          [TB(["What the receiver sees"], [
            ["The far end gets a millionth of the power."],
            ["Square pulses arrive rounded."],
            ["Another station is heard as well."],
            ["A hiss is heard while nobody speaks."],
            ["An amplifier clips the peaks."],
          ], { full: true })],
          [],
        ], colw: [1, 1], answerCol: 1,
        answer: [TB(["Impairment", "Reduce it with"], [
          ["attenuation", "an amplifier"],
          ["distortion", "an equalizer"],
          ["interference", "a filter"],
          ["noise", "more signal power"],
          ["distortion", "less input level"],
        ], { full: true })] },

      { kind: "practice", part: P3, title: "Practice: what helps against an impairment?",
        blocks: [
          Q("A weak radio signal is noisy. Which change does NOT make the noise smaller compared with the signal?", [
            "more transmitter power", "a receiver filter just as wide as the message", "more gain in the receiver amplifier", "a receiver closer to the transmitter",
          ], 2),
          Q("When can a filter remove interference completely?", [
            "when the interference is stronger than the message", "when its frequency is outside the band of the message", "when its frequency is inside the band of the message", "never",
          ], 1),
        ] },

      { kind: "concept", part: P3, title: "Attenuation and gain in decibels",
        blocks: [
          T("A long link multiplies many power ratios: the loss of each cable section and the gain of each amplifier. In <b>decibels</b> (dB) these ratios add."),
          M("G_{\\mathrm{dB}} = 10\\log_{10}\\frac{P_{\\text{out}}}{P_{\\text{in}}} = 20\\log_{10}\\frac{V_{\\text{out}}}{V_{\\text{in}}}"),
          L([
            "The voltage form needs the same resistance at the input and the output, because $P = V^{2}/R$.",
            "A loss of $L$ dB is a gain of $-L$ dB. Along a link, the gains and losses in dB add.",
            "Power itself is given in <b>dBm</b>: $P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\,\\text{mW})$. So 1 mW is 0 dBm, and 1 W is 30 dBm.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Decibel values to remember",
        blocks: [
          TB(["Gain", "Power ratio", "Voltage ratio"], [
            ["3 dB", "2", "1.41"],
            ["10 dB", "10", "3.16"],
            ["20 dB", "100", "10"],
            ["30 dB", "1000", "31.6"],
            ["−3 dB", "0.5", "0.71"],
            ["−10 dB", "0.1", "0.32"],
          ], { center: [0, 1, 2], full: true }),
          T("The power ratio is the square of the voltage ratio. A gain of 20 dB multiplies the power by 100, but the voltage only by 10."),
        ] },

      { kind: "example", part: P3, title: "Example: an amplifier with a gain of 20 dB",
        top: [T("An amplifier has a gain of 20 dB, with the same resistance at its input and output. Find the output voltage for an input of 5 V, and the output power for an input of 5 W.")],
        blocks: [EX([
          ["Given", "$G = 20$ dB, $V_{\\text{in}} = 5$ V, $P_{\\text{in}} = 5$ W"],
          ["Find", "the output voltage $V_{\\text{out}}$ and the output power $P_{\\text{out}}$"],
          ["Model", "$P_{\\text{out}}/P_{\\text{in}} = 10^{G/10}$ and $V_{\\text{out}}/V_{\\text{in}} = 10^{G/20}$"],
          ["Solve", M(["P_{\\text{out}}/P_{\\text{in}} = 10^{20/10} = 100, \\qquad P_{\\text{out}} = 100 \\times 5 = 500\\ \\text{W}", "V_{\\text{out}}/V_{\\text{in}} = 10^{20/20} = 10, \\qquad V_{\\text{out}} = 10 \\times 5 = 50\\ \\text{V}"])],
          ["Check", "The power ratio is the square of the voltage ratio: $10^{2} = 100$. The voltage grows 10 times, not 100 times."],
        ])] },

      { kind: "example", part: P3, title: "More examples: decibels",
        blocks: [EX([
          ["(a)", "A signal falls from 2 V to 0.2 V on a line. The loss is $20\\log_{10}(2/0.2) = 20$ dB, so 1 W at the input gives $1/100$ W $= 10$ mW at the output."],
          ["(b)", "1 mW, 0.1 W and 1 W are 0 dBm, 20 dBm and 30 dBm. A phone that sends 23 dBm sends $10^{23/10} = 200$ mW."],
          ["(c)", "A 30 dBm transmitter feeds a cable with a loss of 3 dB and then an amplifier with a gain of 10 dB: $30 - 3 + 10 = 37$ dBm, which is $10^{3.7}$ mW $= 5.0$ W."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P3, title: "Practice: a power line carrier link",
        top: [T("A power line carrier transmitter sends 20 W into a high-voltage line. The coupling equipment and the line lose 35 dB in total. Find the received power in dBm and in mW.")],
        answer: [EX([
          ["Given", "$P_{\\text{tx}} = 20$ W, total loss 35 dB"],
          ["Find", "the received power $P_{\\text{rx}}$ in dBm and in mW"],
          ["Model", "$P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\,\\text{mW})$, then $P_{\\text{rx}} = P_{\\text{tx}} - 35$ dB"],
          ["Solve", "$P_{\\text{tx}} = 10\\log_{10}20\\,000 = 43.0$ dBm, $P_{\\text{rx}} = 43.0 - 35 = 8.0$ dBm $= 10^{0.8}$ mW $= 6.3$ mW"],
          ["Check", "A loss of 35 dB divides the power by about 3160: 20 W / 3160 = 6.3 mW."],
        ])] },

      { kind: "practice", part: P3, title: "Practice: gain from two voltages",
        top: [T("An amplifier raises a signal from 0.2 V to 4 V, with the same resistance at its input and output. Find the gain in dB, and the output power for an input power of 2 mW.")],
        answer: [EX([
          ["Given", "$V_{\\text{in}} = 0.2$ V, $V_{\\text{out}} = 4$ V, $P_{\\text{in}} = 2$ mW"],
          ["Find", "the gain $G$ in dB and the output power $P_{\\text{out}}$"],
          ["Model", "$G = 20\\log_{10}(V_{\\text{out}}/V_{\\text{in}})$; the power ratio is the square of the voltage ratio"],
          ["Solve", "$V_{\\text{out}}/V_{\\text{in}} = 20$, $G = 20\\log_{10}20 = 26.0$ dB; power ratio $20^{2} = 400$, $P_{\\text{out}} = 400 \\times 2 = 800$ mW"],
          ["Check", "$10\\log_{10}400 = 26.0$ dB, the same gain from the powers."],
        ])] },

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

      { kind: "example", part: P4, title: "Examples: analog or digital system?",
        blocks: [EX([
          ["(a)", "An AM radio station: the amplitude of the carrier follows the sound continuously, so the system is <b>analog</b>."],
          ["(b)", "A call on a GSM (Global System for Mobile Communications) phone: the phone samples the voice and sends it as bits, so the system is <b>digital</b>."],
          ["(c)", "ADSL (asymmetric digital subscriber line) internet: the modem sends bits as symbols on the old telephone pair, so the system is <b>digital</b>."],
          ["(d)", "A 4 mA to 20 mA current loop from a pressure transmitter: the current follows the pressure continuously, so the system is <b>analog</b>."],
        ], { labelw: 60 })] },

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

      { kind: "practice", part: P4, title: "Practice: analog or digital system",
        top: [T("Say whether each system is analog or digital, and give the reason.")],
        cols: [
          [TB(["System"], [
            ["an FM radio broadcast"],
            ["Wi-Fi in an office"],
            ["an old telephone line from the handset to the exchange"],
            ["digital terrestrial TV in Thailand"],
            ["a SCADA (supervisory control and data acquisition) link with a modem"],
          ], { full: true })],
          [],
        ], colw: [3, 2], answerCol: 1,
        answer: [TB(["Type"], [
          ["analog: the frequency follows the sound"],
          ["digital: data packets of bits"],
          ["analog: the current follows the voice"],
          ["digital: the programmes are sent as bits"],
          ["digital: the modem sends bits"],
        ], { full: true })] },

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

      { kind: "concept", part: P5, title: "Choosing the transmission mode",
        blocks: [
          TB(["Mode", "Strength", "Limit"], [
            ["Simplex", "one transmitter, many receivers", "the receiver cannot answer"],
            ["Half-duplex", "one channel serves both directions; low cost", "one side talks at a time; users take turns"],
            ["Full-duplex", "both sides talk at once; the fastest two-way data", "needs two paths: two bands or two wire pairs"],
          ], { widths: [210, 470, null], full: true }),
          T("Choose simplex for broadcast, half-duplex for a shared radio channel with short messages, and full-duplex when both sides must send at the same time."),
        ] },

      { kind: "example", part: P5, title: "Examples: choose the transmission mode",
        blocks: [EX([
          ["(a)", "A SCADA (supervisory control and data acquisition) master polls 40 remote units on one radio channel. Each unit answers only when it is asked, so <b>half-duplex</b> on one channel is enough."],
          ["(b)", "Two protection relays at the ends of a line compare their currents all the time. Both must send at once, so the link is <b>full-duplex</b>, for example one fibre for each direction."],
          ["(c)", "A clock in a substation takes the time from the GPS (Global Positioning System) satellites. It only listens, so <b>simplex</b> is enough."],
          ["(d)", "Two control centres talk by telephone. Both people may speak at the same time, so the line is <b>full-duplex</b>."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P5, title: "Practice: transmission modes",
        top: [T("Say whether each link is simplex, half-duplex or full-duplex.")],
        cols: [
          [TB(["Link"], [
            ["an FM radio broadcast"],
            ["a TV remote control"],
            ["two security guards with walkie-talkies"],
            ["a video call on a mobile phone"],
            ["a GPS (Global Positioning System) receiver and the GPS satellites"],
          ], { full: true })],
          [],
        ], colw: [3, 2], answerCol: 1,
        answer: [TB(["Mode"], [["simplex"], ["simplex"], ["half-duplex"], ["full-duplex"], ["simplex"]], { full: true })] },

      { kind: "practice", part: P5, title: "Practice: choose the transmission mode",
        blocks: [
          Q("A smart meter sends its reading every 15 minutes and receives new tariffs, never at the same time, on one radio channel. Which mode suits it?", [
            "simplex", "half-duplex", "full-duplex", "no mode works on one channel",
          ], 1),
          Q("A trip command must reach the far end of a line at any moment, even while the far end sends its own command. Which mode is needed?", [
            "simplex", "half-duplex", "full-duplex", "any mode, because commands are short",
          ], 2),
        ] },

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

      { kind: "visual", part: P6, title: "Too little bandwidth: B below r/2",
        blocks: [
          T("Dashed: binary pulses at $r = 1000$ symbols per second. Solid: the output of a channel that passes only frequencies below $B = 250$ Hz. The pulses run together."),
          W("bwPulse", { B: 250, fixed: true }),
        ] },

      { kind: "visual", part: P6, title: "Just enough bandwidth: B equal to r/2",
        blocks: [
          T("The same pulses through a channel with $B = 500$ Hz $= r/2$. The edges are round, but each bit can be read."),
          W("bwPulse", { B: 500, fixed: true }),
        ] },

      { kind: "visual", part: P6, title: "More bandwidth: B above r",
        blocks: [
          T("The same pulses through a channel with $B = 1500$ Hz. The pulses keep almost their whole shape."),
          W("bwPulse", { B: 1500, fixed: true }),
        ] },

      { kind: "visual", part: P6, title: "Three bandwidths together",
        blocks: [
          T("Binary pulses at $r = 1000$ symbols per second through channels with three bandwidths."),
          W("bwPulse", { all: [250, 500, 1500] }),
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

      { kind: "example", part: P6, title: "More examples: bandwidth and symbol rate",
        blocks: [EX([
          ["(a)", "A modem sends 2400 symbols per second. The minimum bandwidth is $B = r/2 = 2400/2 = 1200$ Hz."],
          ["(b)", "A telephone channel is 3.1 kHz wide. The highest symbol rate is $r = 2B = 2 \\times 3100 = 6200$ symbols per second."],
          ["(c)", "A link sends one million symbols per second. The minimum bandwidth is $B = 10^{6}/2 = 500$ kHz."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P6, title: "Practice: is the bandwidth enough?",
        top: [T("A telemetry link sends 4800 symbols per second over a radio channel 3 kHz wide. Is the bandwidth of the channel enough?")],
        answer: [EX([
          ["Given", "$r = 4800$ symbols/s, channel bandwidth 3 kHz = 3000 Hz"],
          ["Find", "the minimum bandwidth, and compare it with 3000 Hz"],
          ["Model", "$B \\ge r/2$"],
          ["Solve", "$B_{\\min} = 4800/2 = 2400$ Hz, and 2400 Hz < 3000 Hz"],
          ["Check", "The channel is wide enough, with 600 Hz to spare."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: the highest symbol rate",
        top: [T("A licensed radio channel for SCADA (supervisory control and data acquisition) is 12.5 kHz wide. Find the highest symbol rate. Can the channel carry a modem that sends 19 200 symbols per second?")],
        answer: [EX([
          ["Given", "channel bandwidth $B = 12.5$ kHz $= 12\\,500$ Hz, modem $r = 19\\,200$ symbols/s"],
          ["Find", "the highest symbol rate $r_{\\max}$, and compare it with 19 200"],
          ["Model", "$B \\ge r/2$, so $r \\le 2B$"],
          ["Solve", "$r_{\\max} = 2 \\times 12\\,500 = 25\\,000$ symbols/s, and 19 200 < 25 000"],
          ["Check", "The channel can carry the modem. The modem needs at least $19\\,200/2 = 9.6$ kHz of the 12.5 kHz."],
        ])] },

      { kind: "concept", part: P6, title: "Noise and the signal-to-noise ratio",
        blocks: [
          L([
            "<b>Thermal noise</b> comes from the random motion of electrons in every conductor and resistor. It is present in every receiver.",
            "The noise power increases with bandwidth: a wider receiver bandwidth lets in more noise.",
            "The <b>signal-to-noise ratio</b> (SNR) compares the signal power $S$ with the noise power $N$:",
          ]),
          M("\\SNR = \\frac{S}{N}, \\qquad \\SNR_{\\mathrm{dB}} = 10\\log_{10}\\frac{S}{N}"),
          T("Example: $S = 2$ mW and $N = 2\\,\\mu$W give $S/N = 1000$, which is 30 dB."),
        ] },

      { kind: "example", part: P6, title: "More examples: signal-to-noise ratio in dB",
        blocks: [EX([
          ["(a)", "$S = 1$ W and $N = 1$ mW. $S/N = 1/0.001 = 1000$, and $10\\log_{10}1000 = 30$ dB."],
          ["(b)", "$S = 10\\,\\mu$W and $N = 0.5\\,\\mu$W. $S/N = 20$, and $10\\log_{10}20 = 13$ dB."],
          ["(c)", "The signal power is two times the noise power. $10\\log_{10}2 = 3$ dB."],
          ["(d)", "An SNR of 20 dB is the ratio $S/N = 10^{20/10} = 100$."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P6, title: "Practice: SNR from two powers in dBm",
        top: [T("A receiver measures a signal power of −70 dBm and a noise power of −95 dBm. Find the SNR in dB and as a ratio.")],
        answer: [EX([
          ["Given", "$S = -70$ dBm, $N = -95$ dBm"],
          ["Find", "the SNR in dB and the ratio $S/N$"],
          ["Model", "$\\SNR_{\\mathrm{dB}} = S_{\\mathrm{dBm}} - N_{\\mathrm{dBm}}$, then $S/N = 10^{\\SNR_{\\mathrm{dB}}/10}$"],
          ["Solve", "$\\SNR = -70 - (-95) = 25$ dB, $S/N = 10^{2.5} = 316$"],
          ["Check", "The difference of two powers in dBm is their ratio in dB. The signal is 316 times stronger than the noise."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: SNR from two voltages",
        top: [T("A sensor signal of 0.5 V rms carries noise of 5 mV rms, both across the same resistance. Find the SNR in dB.")],
        answer: [EX([
          ["Given", "signal $V_s = 0.5$ V rms, noise $V_n = 5$ mV rms $= 0.005$ V rms"],
          ["Find", "the SNR in dB"],
          ["Model", "Same resistance, so $\\SNR_{\\mathrm{dB}} = 20\\log_{10}(V_s/V_n)$"],
          ["Solve", "$V_s/V_n = 0.5/0.005 = 100$, $\\SNR = 20\\log_{10}100 = 40$ dB"],
          ["Check", "As a power ratio, $S/N = 100^{2} = 10\\,000$, and $10\\log_{10}10\\,000 = 40$ dB."],
        ])] },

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

      { kind: "example", part: P6, title: "More examples: channel capacity",
        blocks: [EX([
          ["(a)", "$B = 4$ kHz and an SNR of 20 dB, so $S/N = 100$. $C = 4000 \\times \\log_2 101 = 26.6$ kb/s."],
          ["(b)", "A 3 kHz channel must carry 30 kb/s. $\\log_2(1 + S/N) = 30/3 = 10$, so $S/N = 2^{10} - 1 = 1023$, which is 30.1 dB."],
          ["(c)", "A link must carry 1 Mb/s with $S/N = 15$. $\\log_2 16 = 4$, so $B = 10^{6}/4 = 250$ kHz."],
        ], { labelw: 60 })] },

      { kind: "concept", part: P6, title: "More bandwidth or more signal power?",
        blocks: [
          T("A channel has $B = 1$ MHz and an SNR of 30 dB ($S/N = 1000$), so $C = 9.97$ Mb/s."),
          TB(["Change", "New capacity", "Gain"], [
            ["two times the bandwidth", "19.9 Mb/s", "two times the capacity"],
            ["two times the signal power", "11.0 Mb/s", "only 1 Mb/s more"],
          ], { widths: [400, 300, null], full: true }),
          T("The capacity grows in proportion to the bandwidth, but only with the logarithm of the signal power. For a much higher data rate, a system needs more bandwidth. New systems such as 5G therefore use wide bands at high frequencies."),
        ] },

      { kind: "practice", part: P6, title: "Practice: capacity of a Wi-Fi channel",
        top: [T("A Wi-Fi channel has a bandwidth of 20 MHz and a signal-to-noise ratio of 25 dB. Find the channel capacity.")],
        answer: [EX([
          ["Given", "$B = 20$ MHz $= 20 \\times 10^{6}$ Hz, SNR = 25 dB"],
          ["Find", "the channel capacity $C$ in bit/s"],
          ["Model", "$S/N = 10^{\\mathrm{SNR}/10}$, then $C = B\\log_2(1 + S/N)$"],
          ["Solve", "$S/N = 10^{2.5} = 316$, $C = 20 \\times 10^{6} \\times \\log_2 317 = 166$ Mb/s"],
          ["Check", "The unit is bit/s. The channel can carry at most about 166 Mb/s without errors."],
        ])] },

      { kind: "practice", part: P6, title: "Practice: the SNR for a data rate",
        top: [T("The same Wi-Fi channel, 20 MHz wide, must carry 100 Mb/s. Find the smallest signal-to-noise ratio in dB.")],
        answer: [EX([
          ["Given", "$B = 20$ MHz, $C = 100$ Mb/s"],
          ["Find", "the smallest SNR in dB"],
          ["Model", "$C = B\\log_2(1 + S/N)$, so $\\log_2(1 + S/N) = C/B$"],
          ["Solve", "$C/B = 100/20 = 5$, $S/N = 2^{5} - 1 = 31$, $10\\log_{10}31 = 14.9$ dB"],
          ["Check", "The SNR must be at least 14.9 dB, which is less than the 25 dB of the last practice."],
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

      { kind: "visual", part: P7, title: "Amplitude modulation (AM)",
        blocks: [
          T("Top: the message $m(t)$. Bottom: the AM signal. The amplitude of the carrier follows the message."),
          W("modTypes", { start: "am", fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "Frequency modulation (FM)",
        blocks: [
          T("The FM signal. The frequency of the carrier is highest where $m(t)$ is largest. The amplitude stays the same."),
          W("modTypes", { start: "fm", fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "Phase modulation (PM)",
        blocks: [
          T("The PM signal. The phase follows the message, so the frequency is highest where $m(t)$ rises fastest."),
          W("modTypes", { start: "pm", fixed: true }),
        ] },

      { kind: "visual", part: P7, title: "AM, FM and PM of one message",
        blocks: [
          T("The same message $m(t)$ on the same carrier with the three kinds of modulation."),
          W("modTypes", { all: true }),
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

      { kind: "visual", part: P7, title: "A quarter-wave antenna and its wave",
        blocks: [
          T("An FM antenna at 100 MHz and the wave it sends, drawn to scale. One wavelength is four antenna lengths. The person shows the real size."),
          W("antennaWave", { start: "fm" }),
        ] },

      { kind: "visual", part: P7, title: "Antenna size at four frequencies",
        blocks: [
          T("Each antenna is a quarter wavelength long, so it looks the same in each picture. The object next to it shows the real size."),
          W("antennaWave", { all: true }),
        ] },

      { kind: "visual", part: P7, title: "Real antennas at low frequencies",
        top: [T("Left: an AM mast for 1430 kHz, 61 m high; a quarter wavelength is 52 m. Right: an FM antenna for 94.1 MHz; its elements are shorter than one metre, and a quarter wavelength is 0.8 m.")],
        cols: [
          [IMG("img/ch01/ant-am-mast.jpg", { w: 165, h: 350, alt: "AM broadcast mast of station KBRC" })],
          [IMG("img/ch01/ant-fm.jpg", { w: 525, h: 350, alt: "FM broadcast antenna of station WFHA" })],
        ], colw: [1, 3],
        src: [SRC("https://commons.wikimedia.org/wiki/File:KBRC_antenna_tower.jpg", "Chetvorno, public domain", { lab: "Left" }),
          SRC("https://commons.wikimedia.org/wiki/File:Antenna_94_1_WFHA-LP.jpg", "ajmexico, CC BY 2.0", { lab: "Right" })] },

      { kind: "visual", part: P7, title: "Real antennas at high frequencies",
        top: [T("Left: base-station panels with a gull on top; each panel holds dipoles 8 cm to 17 cm long. Right: a 2.4 GHz Wi-Fi antenna inside a printer, a few centimetres long.")],
        cols: [
          [IMG("img/ch01/ant-basestation.jpg", { w: 257, h: 350, alt: "Mobile base-station panel antennas with a gull on top" })],
          [IMG("img/ch01/ant-wifi-pcb.jpg", { w: 465, h: 350, alt: "Wi-Fi antenna on a printed circuit board, connected to a Wi-Fi module" })],
        ], colw: [2, 3],
        src: [SRC("https://commons.wikimedia.org/wiki/File:Cell_site_antenna_on_a_building_with_a_bird_on_top_in_October_2026_in_the_Netherlands.jpg", "Alexis Jazz, CC BY 4.0", { lab: "Left" }),
          SRC("https://commons.wikimedia.org/wiki/File:Wi-Fi_network_card_by_Askey_Computers_with_Wi-Fi_Antenna_by_Amphenol-9712.jpg", "Raimond Spekking, CC BY-SA 4.0", { lab: "Right" })] },

      { kind: "example", part: P7, title: "Example: antenna for an FM station",
        top: [T("An FM station transmits at 97.5 MHz. Find the wavelength and the length of a quarter-wave antenna.")],
        blocks: [EX([
          ["Given", "$f = 97.5\\MHz = 97.5\\times10^{6}\\Hz$, $c = 3\\times10^{8}$ m/s"],
          ["Find", "the wavelength $\\lambda$ and the antenna length $\\lambda/4$"],
          ["Model", "$\\lambda = c/f$"],
          ["Solve", M(["\\lambda = \\frac{3\\times10^{8}}{97.5\\times10^{6}} = 3.08\\m, \\qquad \\frac{\\lambda}{4} = 0.77\\m"])],
          ["Check", "The unit is meters. The quarter-wave antenna is about 77 cm long."],
        ])] },

      { kind: "example", part: P7, title: "More examples: wavelength and antenna length",
        blocks: [EX([
          ["(a)", "AM radio at 1 MHz: $\\lambda = 3\\times10^{8}/10^{6} = 300$ m, so a quarter-wave mast is 75 m high."],
          ["(b)", "5G at 3.5 GHz: $\\lambda = 3\\times10^{8}/3.5\\times10^{9} = 8.57$ cm, so $\\lambda/4 = 2.14$ cm."],
          ["(c)", "A dipole for 150 MHz: $\\lambda = 2$ m, so the dipole is $\\lambda/2 = 1$ m long."],
          ["(d)", "A quarter-wave antenna is 25 cm long, so $\\lambda = 1$ m and $f = c/\\lambda = 300$ MHz."],
        ], { labelw: 60 })] },

      { kind: "concept", part: P7, title: "Why a quarter wavelength?",
        blocks: [L([
          "A wire radiates well when it is <b>resonant</b>: its inductive and capacitive reactances cancel, as in a series LC circuit, so a large current flows.",
          "A quarter wavelength is the shortest length at which a wire over a <b>ground plane</b> is resonant.",
          "The ground plane, such as a car roof, the earth or a few radial wires, acts as a mirror. The monopole and its mirror image work like a half-wave dipole.",
          "At resonance the antenna is a pure resistance: about 36 Ω for a quarter-wave monopole and 73 Ω for a half-wave dipole. This is close to a 50 Ω or 75 Ω cable, so little power is reflected.",
        ])] },

      { kind: "concept", part: P7, title: "Antennas of other lengths",
        blocks: [L([
          "<b>Shorter than $\\lambda/4$</b>: the antenna acts like a small capacitor with a small resistance. A loading coil cancels the capacitor, but the coil wastes power and the usable bandwidth becomes narrow.",
          "<b>$5\\lambda/8$</b>: more power goes toward the horizon, so a mobile radio reaches a little farther. A coil at the base matches it to the cable.",
          "<b>Much longer than $\\lambda/2$</b>: the current changes direction along the wire, so the radiation splits into several beams.",
          "<b>For reception only</b>, a short antenna is often enough. An AM radio uses a ferrite rod a few centimetres long. At these frequencies the noise from outside is much stronger than the noise of the receiver, so a weak antenna loses signal and noise equally.",
        ])] },

      { kind: "concept", part: P7, title: "Choosing the antenna length",
        blocks: [TB(["Antenna", "Strengths", "Limits", "Used in"], [
          ["$\\lambda/4$ monopole", "short; about 36 Ω, easy to match", "needs a ground plane", "car roofs, walkie-talkies, AM masts"],
          ["$\\lambda/2$ dipole", "needs no ground plane; about 73 Ω", "twice as long", "FM and TV antennas, base-station panels"],
          ["$5\\lambda/8$ monopole", "more power toward the horizon", "longer; needs a matching coil", "VHF mobile radios"],
          ["shorter than $\\lambda/4$", "small; fits inside a device", "low efficiency, narrow bandwidth", "phones, AM receivers, car keys"],
        ], { widths: [240, 300, 280, null], full: true })] },

      { kind: "example", part: P7, title: "Examples: choose an antenna",
        blocks: [EX([
          ["(a)", "A taxi radio at 160 MHz: $\\lambda/4 = 47$ cm fits on the car, and the metal roof is the ground plane. A <b>quarter-wave monopole</b> suits it."],
          ["(b)", "An AM station at 1 MHz: $\\lambda/4 = 75$ m. A vertical mast on the earth, which is the ground plane, is a <b>quarter-wave monopole</b>. A half-wave dipole would need 150 m of wire high above the ground."],
          ["(c)", "A citizens band (CB) radio at 27 MHz on a car: $\\lambda/4 = 2.8$ m is too long for the roof. A <b>shorter whip with a loading coil</b> suits it, with a little less range."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P7, title: "Practice: choose an antenna",
        blocks: [
          Q("A car roof has room for a 40 cm antenna, but a quarter wavelength at 100 MHz is 75 cm. What can the designer use?", [
            "a shorter antenna with a loading coil", "a $5\\lambda/8$ antenna", "a carrier frequency of 50 MHz", "no antenna is possible",
          ], 0),
          Q("An FM antenna is fixed on a wooden pole, with no metal under it. Which antenna suits it?", [
            "a quarter-wave monopole", "a half-wave dipole", "a ferrite rod", "a $5\\lambda/8$ monopole",
          ], 1),
        ] },

      { kind: "visual", part: P7, title: "Frequency assignment and multiplexing",
        blocks: [
          T("Each station modulates its own carrier frequency, so the spectra of the stations sit side by side and do not overlap. The receiver selects one station with a band-pass filter."),
          W("fdmBands", { start: 2 }),
        ] },

      { kind: "practice", part: P7, title: "Practice: antenna of a walkie-talkie",
        top: [T("A walkie-talkie works at 446 MHz. Find the wavelength and the length of a quarter-wave antenna.")],
        answer: [EX([
          ["Given", "$f = 446$ MHz $= 446 \\times 10^{6}$ Hz, $c = 3\\times10^{8}$ m/s"],
          ["Find", "the wavelength $\\lambda$ and the antenna length $\\lambda/4$"],
          ["Model", "$\\lambda = c/f$"],
          ["Solve", "$\\lambda = 3\\times10^{8}/446\\times10^{6} = 0.673$ m, $\\lambda/4 = 0.168$ m"],
          ["Check", "The unit is metres. The antenna is about 17 cm long, a size that fits a hand-held radio."],
        ])] },

      { kind: "practice", part: P7, title: "Practice: which service suits this antenna?",
        top: [T("A car radio has a quarter-wave antenna 75 cm long. Find the frequency that suits it best, and name the service.")],
        answer: [EX([
          ["Given", "$\\lambda/4 = 0.75$ m, $c = 3\\times10^{8}$ m/s"],
          ["Find", "the frequency $f$ and the service"],
          ["Model", "$\\lambda = 4 \\times (\\lambda/4)$, then $f = c/\\lambda$"],
          ["Solve", "$\\lambda = 3$ m, $f = 3\\times10^{8}/3 = 100$ MHz"],
          ["Check", "100 MHz is in the FM radio band, 88 MHz to 108 MHz. The antenna suits FM radio."],
        ])] },

      /* ---------------- 8. Frequency bands ---------------- */
      { kind: "concept", part: P8, title: "The electromagnetic spectrum",
        blocks: [L([
          "Radio waves, microwaves, infrared and visible light are all electromagnetic waves. They differ only in frequency.",
          "In free space every electromagnetic wave travels at $c = 3\\times10^{8}$ m/s, and $\\lambda = c/f$.",
          "The <b>radio spectrum</b> covers 3 kHz to 300 GHz. The ITU (International Telecommunication Union) divides it into bands of one decade each.",
          "Optical fibres use infrared light near 1550 nm, which is a frequency of about 193 THz.",
        ])] },

      { kind: "concept", part: P8, title: "The names of the radio bands",
        blocks: [
          TB(["Band", "Full name", "Frequency"], [
            ["VLF", "very low frequency", "3–30 kHz"],
            ["LF", "low frequency", "30–300 kHz"],
            ["MF", "medium frequency", "0.3–3 MHz"],
            ["HF", "high frequency", "3–30 MHz"],
            ["VHF", "very high frequency", "30–300 MHz"],
            ["UHF", "ultra high frequency", "0.3–3 GHz"],
            ["SHF", "super high frequency", "3–30 GHz"],
            ["EHF", "extremely high frequency", "30–300 GHz"],
          ], { center: [0], widths: [140, 460, null], full: true }),
          T("The names come from the time when HF was the highest band in use. <b>Microwaves</b> are UHF, SHF and EHF. EHF is also called <b>millimetre waves</b>, because $\\lambda$ is 1 mm to 10 mm."),
        ] },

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
          T("Each band covers one decade of frequency. The marker shows one frequency, with its wavelength, its band and the main uses of the band."),
          W("spectrumBar", { f: 1e8 }),
          N("Low bands travel far along the ground or by reflection from the ionosphere. VHF and higher bands travel in straight lines (line of sight). Chapter 10 explains propagation."),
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

      { kind: "concept", part: P8, title: "Low or high carrier frequency?",
        blocks: [
          TB(["", "Low frequency (LF, MF)", "High frequency (UHF, SHF, EHF)"], [
            ["Antenna", "large: tens of metres", "small: centimetres"],
            ["Bandwidth", "little: voice and low data rates", "wide: high data rates"],
            ["Range", "long: the wave follows the ground", "short: line of sight"],
            ["Obstacles", "passes hills and buildings", "blocked by walls, trees and rain"],
            ["Example", "AM radio, navigation beacons", "Wi-Fi, 5G, satellite TV, radar"],
          ], { widths: [190, 440, null], full: true }),
          T("No frequency is best for every use. A designer chooses the band from the range, the data rate and the size that the system needs."),
        ] },

      { kind: "concept", part: P8, title: "Who decides which frequency each service uses",
        blocks: [L([
          "Two transmitters on the same frequency in the same area interfere. Every country therefore controls the use of the radio spectrum.",
          "The ITU (International Telecommunication Union) writes the <b>Radio Regulations</b>, an international treaty. It divides the world into three regions. Thailand is in Region 3.",
          "Each country makes a national <b>table of frequency allocations</b> from the Radio Regulations. It shows which service may use each band.",
          "In Thailand the NBTC (National Broadcasting and Telecommunications Commission) makes the table, gives licences and auctions bands, for example the 5G bands at 700 MHz, 2.6 GHz and 26 GHz in 2020.",
        ])] },

      { kind: "visual", part: P8, title: "The three ITU regions",
        blocks: [
          T("Blue: Region 2, the Americas. Yellow: Region 1, Europe, Africa, the Middle East and Russia. Pink: Region 3, Asia and Oceania, with Thailand."),
          IMG("img/ch01/itu-regions.png", { w: 836, h: 424, alt: "World map of the three regions of the International Telecommunication Union" }),
        ],
        src: [SRC("https://commons.wikimedia.org/wiki/File:International_Telecommunication_Union_region.svg", "public domain")] },

      { kind: "visual", part: P8, title: "The frequency allocation chart of Thailand",
        cols: [
          [IMG("img/ch01/alloc-th-2022.png", { w: 640, h: 453, alt: "Thailand spectrum allocation chart, NBTC, July 2022" })],
          [L([
            "The chart of the NBTC (National Broadcasting and Telecommunications Commission), 2022.",
            "Each row is one band, from VLF at the top to EHF at the bottom.",
            "Each colour is one radio service, for example mobile, broadcasting or fixed links.",
            "Most bands are shared by two or more services.",
          ])],
        ], colw: [3, 2],
        src: [SRC("https://www.nbtc.go.th/service/7966/7988/8495/", "National Broadcasting and Telecommunications Commission")] },

      { kind: "visual", part: P8, title: "Who uses the mobile bands in Thailand",
        cols: [
          [IMG("img/ch01/alloc-th-2023.png", { w: 600, h: 450, alt: "Thailand spectrum map 2023, 470 MHz to 4200 MHz, NBTC" })],
          [L([
            "470 MHz to 4.2 GHz in 2023. Each block shows who holds it: digital TV, a mobile operator, radar or satellites.",
            "The operators: AWN (Advanced Wireless Network), TUC (True Move H Universal Communication), DTN (DTAC TriNet) and NT (National Telecom).",
            "GB marks a guard band, a gap that keeps two users apart.",
          ])],
        ], colw: [4, 3],
        src: [SRC("https://www.nbtc.go.th/service/7966/7988/8659/485918/", "National Broadcasting and Telecommunications Commission")] },

      { kind: "visual", part: P8, title: "Paired mobile bands",
        blocks: [
          T("A detail of the map. Each operator holds the same block in a lower and in an upper band: 1710–1785 MHz with 1805–1880 MHz, and 1920–1980 MHz with 2110–2170 MHz."),
          IMG("img/ch01/alloc-th-2023-pairs.png", { w: 1120, h: 188, alt: "Detail of the Thailand spectrum map 2023, 1690 MHz to 2200 MHz" }),
          T("The phone sends in the lower band and receives in the upper band, so a call is full-duplex. The gap between the two bands keeps the strong transmitted signal out of the receiver."),
        ],
        src: [SRC("https://www.nbtc.go.th/service/7966/7988/8659/485918/", "National Broadcasting and Telecommunications Commission")] },

      { kind: "visual", part: P8, title: "The allocation chart of the United States",
        cols: [
          [IMG("img/ch01/alloc-us.png", { w: 677, h: 469, alt: "United States frequency allocation chart, NTIA" })],
          [L([
            "The chart of the NTIA (National Telecommunications and Information Administration).",
            "The rows are the same bands as in the Thai chart, but each country uses its own colours.",
            "The United States is in Region 2. AM stations there are 10 kHz apart, not 9 kHz as in Thailand.",
          ])],
        ], colw: [5, 3],
        src: [SRC("https://www.ntia.gov/page/united-states-frequency-allocation-chart", "National Telecommunications and Information Administration, public domain")] },

      { kind: "visual", part: P8, title: "The allocation chart of Japan",
        cols: [
          [IMG("img/ch01/alloc-jp.png", { w: 677, h: 480, alt: "Japan frequency assignment chart, MIC" })],
          [L([
            "The chart of the MIC (Ministry of Internal Affairs and Communications).",
            "Japan is in Region 3, like Thailand, but its FM band is 76 MHz to 95 MHz.",
            "So a radio made for Japan receives only part of the Thai FM band, 88 MHz to 108 MHz.",
          ])],
        ], colw: [5, 3],
        src: [SRC("https://www.tele.soumu.go.jp/j/adm/freq/search/myuse/index.htm", "Ministry of Internal Affairs and Communications")] },

      { kind: "concept", part: P8, title: "The same service in different countries",
        blocks: [
          TB(["Service", "Thailand", "Other countries"], [
            ["FM radio", "88–108 MHz", "Japan: 76–95 MHz"],
            ["AM channel spacing", "9 kHz (Regions 1 and 3)", "Americas: 10 kHz (Region 2)"],
            ["Wi-Fi channels at 2.4 GHz", "channels 1–13", "United States: channels 1–11"],
          ], { widths: [300, 380, null], full: true }),
          T("A radio made for one country may not work in another. Equipment is therefore type-approved for each country."),
        ] },

      { kind: "practice", part: P8, title: "Practice: equipment from another country",
        blocks: [
          Q("A radio made for Japan tunes 76 MHz to 95 MHz. Which Thai FM stations can it receive?", [
            "all, 88 MHz to 108 MHz", "only 88 MHz to 95 MHz", "no station", "only above 95 MHz",
          ], 1),
          Q("A Thai Wi-Fi router uses channel 13 at 2.4 GHz. A laptop made for the United States uses only channels 1 to 11. What happens?", [
            "the laptop connects normally", "the laptop cannot find the network", "the router moves to channel 11", "the laptop sends on channel 13",
          ], 1),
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

      { kind: "example", part: P8, title: "More examples: band and wavelength",
        blocks: [EX([
          ["(a)", "A car key sends at 433 MHz: $\\lambda = 3\\times10^{8}/433\\times10^{6} = 0.69$ m, band UHF."],
          ["(b)", "A car radar works at 77 GHz: $\\lambda = 3.9$ mm, band EHF."],
          ["(c)", "An RFID (radio-frequency identification) card reader works at 125 kHz: $\\lambda = 2.4$ km, band LF."],
          ["(d)", "A wave has $\\lambda = 20$ m: $f = 3\\times10^{8}/20 = 15$ MHz, band HF."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P8, title: "Practice: frequency bands",
        top: [T("For each signal, find the wavelength and the ITU band.")],
        cols: [
          [TB(["Signal", "Frequency"], [
            ["AM radio", "1 MHz"],
            ["satellite TV", "12 GHz"],
            ["5G millimetre wave", "28 GHz"],
            ["time signal", "60 kHz"],
          ], { center: [1], full: true })],
          [],
        ], colw: [1, 1], answerCol: 1,
        answer: [TB(["$\\lambda = c/f$", "Band"], [
          ["$3\\times10^{8}/10^{6} = 300$ m", "MF"],
          ["$3\\times10^{8}/12\\times10^{9} = 2.5$ cm", "SHF"],
          ["$3\\times10^{8}/28\\times10^{9} = 1.07$ cm", "EHF"],
          ["$3\\times10^{8}/60\\times10^{3} = 5$ km", "LF"],
        ], { center: [1], full: true })] },

      { kind: "example", part: P8, title: "Examples: choose a band",
        blocks: [EX([
          ["(a)", "A ship 2000 km from the coast needs voice contact. HF waves reflect from the ionosphere and reach beyond the horizon, so an <b>HF</b> band suits it."],
          ["(b)", "A TV station covers a city. UHF gives roof antennas of a handy size and channels wide enough for several programmes, and it passes buildings fairly well: <b>UHF</b>."],
          ["(c)", "A microwave link carries 1 Gb/s between two towers 30 km apart with a clear line of sight. An <b>SHF</b> band has room for such wide channels; EHF waves would lose too much in rain over 30 km."],
        ], { labelw: 60 })] },

      { kind: "practice", part: P8, title: "Practice: choose a band",
        blocks: [
          Q("A farm sensor sends a few readings each hour to a gateway 10 km away. Which band suits it best?", [
            "a UHF band near 920 MHz", "an EHF band at 60 GHz", "visible light", "an SHF band at 28 GHz",
          ], 0),
          Q("A video link must carry 1 Gb/s over 5 m inside one room. Which band suits it best?", [
            "an LF band at 125 kHz", "an MF band at 1 MHz", "an HF band at 15 MHz", "an EHF band at 60 GHz",
          ], 3),
        ] },

      /* ---------------- Chapter review ---------------- */
      { kind: "summary", part: P9, title: "Summary (1)",
        blocks: [L([
          "A communication system has a transmitter, a channel and a receiver. Transducers convert the message to and from an electrical signal.",
          "A message is analog (a continuous quantity) or digital (a sequence of symbols).",
          "A signal meets four impairments: attenuation, distortion, interference and noise. Distortion comes mainly from the equipment.",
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

      { kind: "summary", part: P9, title: "Summary (3)",
        blocks: [L([
          "Gains and losses in decibels add along a link. A gain of 20 dB multiplies the power by 100 and the voltage by 10.",
          "More bandwidth raises the capacity much more than more signal power.",
          "An antenna is resonant at $\\lambda/4$ over a ground plane or at $\\lambda/2$ as a dipole. A shorter antenna needs a loading coil and radiates less.",
          "Low frequencies reach far and pass obstacles, but need large antennas and carry little data. High frequencies give small antennas and wide bandwidth, but need line of sight.",
          "Each country allocates the bands from the Radio Regulations of the International Telecommunication Union (ITU). In Thailand the National Broadcasting and Telecommunications Commission (NBTC) does this.",
        ])] },

      { kind: "formulas", part: P9, title: "Key formulas",
        blocks: [TB(["Quantity", "Formula", "Units"], [
          ["Wavelength", "$\\lambda = c/f$", "m; $c = 3\\times10^{8}$ m/s"],
          ["Quarter-wave antenna", "$L \\approx \\lambda/4$", "m"],
          ["Minimum bandwidth", "$B \\ge r/2$", "Hz; $r$ in symbols/s"],
          ["Gain", "$G = 10\\log_{10}(P_2/P_1) = 20\\log_{10}(V_2/V_1)$", "dB; same resistance"],
          ["Power in dBm", "$P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\,\\text{mW})$", "dBm"],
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
          ["Distortion", "a change of the waveform shape, caused mainly by the equipment"],
          ["Interference", "an unwanted signal from another source"],
          ["Noise", "a random electrical signal that adds to the wanted signal"],
        ], { widths: [250, null], full: true })] },

      { kind: "terms", part: P9, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["Simplex", "communication in one direction only"],
          ["Half-duplex", "two-way communication, one direction at a time"],
          ["Full-duplex", "two-way communication in both directions at the same time"],
          ["Bandwidth", "the width of the frequency range of a signal or a channel, in Hz"],
          ["SNR (signal-to-noise ratio)", "the signal power divided by the noise power"],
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
          "$S/N = 10^{15/10} = 31.6$. $C = B\\log_2(1 + S/N) = 10^{6} \\times \\log_2 32.6 = 5.03$ Mb/s.",
        ], { ordered: true, start: 5 })] },

      { kind: "review", part: P9, title: "Review questions (4)",
        blocks: [
          Q("8. Which is NOT an advantage of digital communication over analog communication?", ["regeneration in repeaters", "error detection and correction", "less bandwidth for the same message", "easy processing by computers"], 2),
          Q("9. The Shannon capacity of a channel does NOT depend on:", ["the bandwidth", "the signal power", "the noise power", "the type of modulation"], 3),
        ] },

      { kind: "review", part: P9, title: "Review questions (5)",
        blocks: [
          Q("10. An amplifier has a gain of 20 dB, with the same resistance at its input and output. An input of 5 V gives an output of:", ["25 V", "50 V", "100 V", "500 V"], 1),
          Q("11. Which is NOT a cause of bit errors in a digital receiver?", ["noise", "interference from another station", "distortion of the pulses", "error-correcting coding"], 3),
        ] },

      { kind: "homework", part: P9, title: "Homework (1)",
        blocks: [L([
          "Draw the block diagram of a communication system. Write the task of each block in one sentence.",
          "Give one example each of a simplex, a half-duplex and a full-duplex system that you use.",
          "A channel has a bandwidth of 5 kHz and a signal-to-noise ratio of 20 dB. Find the channel capacity.",
        ], { ordered: true })],
        answer: [T("3: $S/N = 10^{20/10} = 100$. $C = B\\log_2(1 + S/N) = 5000 \\times \\log_2 101 = 33.3$ kb/s.")] },
      { kind: "homework", part: P9, title: "Homework (2)",
        blocks: [L([
          "A channel has a bandwidth of 4 kHz. Find the signal-to-noise ratio, in dB, needed for a capacity of 40 kb/s.",
          "A radio link uses 315 MHz. Find the wavelength, the length of a quarter-wave antenna, and the ITU band.",
          "Explain why 5G uses a band at 26 GHz for its highest data rates, and why each 26 GHz cell covers only a small area.",
        ], { ordered: true, start: 4 })],
        answer: [L([
          "$\\log_2(1 + S/N) = C/B = 40/4 = 10$, so $S/N = 2^{10} - 1 = 1023$, which is 30.1 dB.",
          "$\\lambda = c/f = 3\\times10^{8}/315\\times10^{6} = 0.952$ m, $\\lambda/4 = 23.8$ cm, band UHF.",
          "A high band has room for very wide channels, and the capacity grows with the bandwidth. The wave travels only by line of sight and is blocked by walls and rain, so the range is short.",
        ], { ordered: true, start: 4 })] },
      { kind: "homework", part: P9, title: "Homework (3)",
        blocks: [L([
          "A transmitter sends 5 W into a cable with a loss of 4 dB, followed by an amplifier with a gain of 13 dB. Find the output power in dBm and in watts.",
          "A link must carry 2 Mb/s, and its SNR is 20 dB. Find the smallest bandwidth of the channel.",
        ], { ordered: true, start: 7 })],
        answer: [L([
          "$P = 10\\log_{10}5000 = 37.0$ dBm. The net gain is $-4 + 13 = 9$ dB, a ratio of $10^{0.9} = 7.94$. Output $= 37.0 + 9 = 46.0$ dBm, or $5 \\times 7.94 = 39.7$ W.",
          "$S/N = 10^{20/10} = 100$. $B = C/\\log_2(1 + S/N) = 2\\times10^{6}/\\log_2 101 = 2\\times10^{6}/6.66 = 300$ kHz.",
        ], { ordered: true, start: 7 })] },
    ],
  });
})();
