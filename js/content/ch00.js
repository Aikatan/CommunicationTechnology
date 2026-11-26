/* Chapter 0 - Course Guide */
(function () {
  const { T, L, N, TB, M, EX } = App.B;
  const P1 = "Course information", P2 = "Schedule", P3 = "Assessment", P4 = "Using the slides";

  App.registerChapter({
    id: "00", week: 1, title: "Course Guide",
    slides: [
      { kind: "info", part: P1, title: "Course information",
        blocks: [TB(null, [
          ["Course", "010741104 Communication Technology"],
          ["Credits", "3 credits (3-0-6): 3 lecture hours and 6 self-study hours per week"],
          ["Prerequisite", "040203112 Engineering Mathematics 2"],
          ["Instructor", "Dr. Pokpong Prakobkaew"],
          ["Textbook", "R. E. Ziemer and W. H. Tranter, <i>Principles of Communications</i>, 7th ed., Wiley, 2014"],
        ], { widths: [230, null], full: true })] },

      { kind: "info", part: P1, title: "Course description",
        blocks: [
          T("This course explains how electrical signals carry information from a transmitter to a receiver."),
          L([
            "Signals and systems: signal models, spectrum and the Fourier transform.",
            "Analog modulation: AM, DSB-SC, SSB, VSB, FM and PM.",
            "Pulse and digital modulation: sampling, quantization, PCM, line coding, ASK, FSK, PSK and QAM.",
            "Multiplexing, and the spectrum and power of noise.",
            "Transmission lines, radio wave propagation, and the basics of microwave, satellite and fibre-optic links.",
          ]),
        ] },

      { kind: "info", part: P1, title: "Course learning outcomes",
        blocks: [
          T("After the course, a student can:"),
          L([
            "explain the properties of signals and the structure of a communication system (CLO1);",
            "apply the Fourier transform to analyze signals (CLO2);",
            "explain modulation, demodulation and multiplexing (CLO3);",
            "select a suitable transmission medium: cable, radio, microwave, satellite or optical fibre (CLO4);",
            "research and present a modern communication technology as a team, and complete assigned work on time (CLO5, CLO6).",
          ], { ordered: true }),
        ] },

      { kind: "info", part: P2, title: "Schedule: weeks 1 to 8",
        blocks: [TB(["Week", "Chapter", "Topic"], [
          ["1", "0, 1", "Course guide; fundamentals of communication systems"],
          ["2", "2", "Signal and system analysis; line spectra"],
          ["3", "3", "Fourier series and Fourier transform"],
          ["4", "4", "Sampling theorem and quantization"],
          ["5", "5", "Amplitude modulation"],
          ["6", "6", "Angle modulation"],
          ["7", "7", "Pulse modulation and baseband coding"],
          ["8", "–", "<b>Midterm examination</b>"],
        ], { center: [0, 1], widths: [110, 150, null], full: true })] },

      { kind: "info", part: P2, title: "Schedule: weeks 9 to 16",
        blocks: [TB(["Week", "Chapter", "Topic"], [
          ["9", "8", "Multiplexing"],
          ["10", "9", "Noise: spectrum and power"],
          ["11", "10", "Digital modulation"],
          ["12", "11", "Radio wave propagation"],
          ["13", "12", "Transmission lines; microwave, satellite and fibre-optic communication"],
          ["14", "–", "Classroom presentations"],
          ["15", "–", "Review"],
          ["16", "–", "<b>Final examination</b>"],
        ], { center: [0, 1], widths: [110, 150, null], full: true })] },

      { kind: "info", part: P3, title: "Assessment and grades",
        cols: [
          [TB(["Component", "Weight"], [
            ["Attendance", "10%"],
            ["Homework", "10%"],
            ["Classroom presentation (week 14)", "10%"],
            ["Midterm examination (week 8)", "30%"],
            ["Final examination (week 16)", "40%"],
          ], { center: [1], full: true })],
          [TB(["Grade", "Score"], [
            ["A", "80 – 100"], ["B+", "75 – 79"], ["B", "70 – 74"], ["C+", "60 – 69"],
            ["C", "50 – 59"], ["D+", "45 – 49"], ["D", "40 – 44"], ["F", "0 – 39"],
          ], { center: [0, 1], full: true })],
        ], colw: [3, 2] },

      { kind: "info", part: P3, title: "Classroom rules",
        blocks: [L([
          "Check in at the start of every class.",
          "A student who is absent more than three times loses the right to take the examinations.",
          "Raise your hand to ask a question. Questions are welcome at any time.",
          "Homework is due before the next class, unless the instructor gives another date.",
          "Make an appointment with the instructor at least one day before the meeting.",
        ])] },

      { kind: "info", part: P3, title: "Classroom presentation (week 14)",
        blocks: [
          T("Each group researches one modern communication technology and presents it in class. The presentation explains the principle, the frequency band or medium, the range, and one real application."),
          TB(null, [
            ["1. Cellular communication (2G to 5G)", "5. Power line carrier (PLC) communication"],
            ["2. NFC and Bluetooth communication", "6. Underwater acoustic communication"],
            ["3. Li-Fi (visible light) communication", "7. Magnetic induction communication"],
            ["4. Wi-Fi communication", ""],
          ], { full: true }),
        ] },

      { kind: "info", part: P4, title: "How every chapter is organized",
        cols: [[L([
          "<b>Concept</b>: the definition and the formula.",
          "<b>Illustration</b>: a figure or an interactive plot.",
          "<b>Example</b>: a worked problem, step by step.",
          "<b>Practice</b>: a problem to solve in class.",
        ])], [L([
          "<b>Summary</b> and <b>Key formulas</b>.",
          "<b>Key terms</b>: short definitions.",
          "<b>Review questions</b> for the examinations.",
          "<b>Homework</b>: the last slide.",
        ])]] },

      { kind: "info", part: P4, title: "How to solve a calculation problem",
        blocks: [
          T("Every worked example uses the same four steps. Use them in homework and in the examinations."),
          TB(["Step", "What to write"], [
            ["1. Given / Find", "List every known value with its symbol and unit. Write what the question asks for."],
            ["2. Model", "Write the formula that connects the known values to the unknown value."],
            ["3. Solve", "Put the numbers into the formula. Convert units first (kHz to Hz, ms to s)."],
            ["4. Check", "Check the unit and the size of the answer. Answer in one full sentence."],
          ], { widths: [260, null], full: true }),
        ] },

      { kind: "example", part: P4, title: "Example: the four steps",
        top: [T("A radio station transmits at $f = 100\\MHz$. Find the wavelength $\\lambda$ of the carrier.")],
        blocks: [EX([
          ["Given", "$f = 100\\MHz = 100\\times10^{6}\\Hz$, speed of light $c = 3\\times10^{8}$ m/s"],
          ["Find", "the wavelength $\\lambda$ in meters"],
          ["Model", "$\\lambda = c / f$ (wavelength = speed of light divided by frequency)"],
          ["Solve", "$\\lambda = (3\\times10^{8}) / (100\\times10^{6}) = 3\\m$"],
          ["Check", "The unit is meters. The wavelength of the carrier is 3 m."],
        ])] },

      { kind: "info", part: P4, title: "Using the slides on the website",
        cols: [[TB(["Key", "Action"], [
          ["→ or Space", "next step or next slide"],
          ["←", "previous step or slide"],
          ["O", "list of all slides"],
          ["F", "full screen"],
          ["B", "black screen"],
        ], { full: true })], [
          T("Interactive figures have sliders and buttons. Move a slider to change a value; the plot changes at once."),
          T("The same slides are available as PDF and PowerPoint files for reading and printing."),
        ]], colw: [5, 4] },
    ],
  });
})();
