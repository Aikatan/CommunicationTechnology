/* Chapter 0 - Course Guide */
(function () {
  const { T, L, TB, W, PB, FL } = App.B;
  const P1 = "Course information", P2 = "Schedule", P3 = "Assessment", P4 = "Using the slides";

  App.registerChapter({
    id: "00", week: 1, title: "Course Guide", pt: 16,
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
            "Multiplexing, and noise in digital links.",
            "Transmission lines, radio wave propagation, and the basics of microwave, satellite and fibre-optic links.",
          ]),
        ] },

      { kind: "info", part: P1, title: "Course learning outcomes",
        blocks: [
          T("After the course, a student can:"),
          L([
            "explain the properties of signals and the structure of a communication system (CLO1);",
            "apply the Fourier transform to analyse signals (CLO2);",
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
          ["4", "4", "Amplitude modulation"],
          ["5", "5", "Angle modulation"],
          ...(App.SHORT_6_8 ? [
            ["6", "6–8 (1)", "Sampling, quantization and pulse code modulation"],
            ["7", "6–8 (2)", "Pulse modulation and multiplexing"],
          ] : [
            ["6", "6", "Sampling theorem and quantization"],
            ["7", "7", "Pulse modulation and baseband coding"],
          ]),
          ["8", "–", "<b>Midterm examination</b>"],
        ], { center: [0, 1], widths: [110, 150, null], full: true })] },

      { kind: "info", part: P2, title: "Schedule: weeks 9 to 16",
        blocks: [TB(["Week", "Chapter", "Topic"], [
          App.SHORT_6_8 ? ["9", "–", "Time to finish the chapters, questions"] : ["9", "8", "Multiplexing"],
          ["10", "9", "Noise and digital modulation"],
          ["11", "10", "Radio wave propagation"],
          ["12", "11–12", "Transmission lines, microwave, satellite and fibre"],
          ["13", "–", "Time to finish the chapters, questions"],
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

      { kind: "info", part: P4, title: "The parts of every chapter",
        cols: [[L([
          "<b>Concept</b>: the definition and the formula.",
          "<b>Illustration</b>: a figure or an interactive plot.",
          "<b>Example</b>: a worked problem, step by step.",
          "<b>Practice</b>: a problem to solve in class.",
        ])], [L([
          "<b>Summary</b> and <b>Key formulas</b>.",
          "<b>Key terms</b>: short definitions.",
          "<b>Review questions</b> for the examinations.",
          "<b>Homework</b>: problems to solve after the class.",
          "<b>Examples to review at home</b>: worked problems to read again, on the last slides.",
        ])]] },

      { kind: "info", part: P4, title: "The steps of a calculation",
        blocks: [
          T("Every worked example uses these steps. Use them in the homework and in the examinations."),
          FL([
            ["Variables", T("List every known value with its symbol and its unit. Convert the units first, for example kHz to Hz.")],
            ["Equation", T("Write the formula that connects the known values to the unknown value, in symbols.")],
            ["Substitute", T("Put the numbers into the formula.")],
            ["Calculate", T("Find the value.")],
            ["ans", T("Write the result with its unit, and one short conclusion.")],
          ], { labelw: 128, gap: 20, frag: false }),
        ] },

      { kind: "example", part: P4, title: "Example: the wavelength of a radio station", colw: [652, 434],
        top: [PB("A radio station transmits at <b class='c1'>100 MHz</b>.", "the wavelength $\\lambda$ of the carrier")],
        cols: [[FL([
          ["Variables", T("$f = 100$ MHz $= 100 \\times 10^6$ Hz<br>Speed of light: $c = 3 \\times 10^8$ m/s")],
          ["Equation", "\\cT{\\lambda} = \\dfrac{c}{\\cT{f}}"],
          ["Substitute", "\\cT{\\lambda} = \\dfrac{3 \\times 10^8}{\\cT{100 \\times 10^6}}"],
          ["Calculate", "\\cT{\\lambda} = \\cT{3}\\ \\text{m}"],
          ["ans", T("3 m: the wave repeats every 3 m.")],
        ], { labelw: 128, gap: 18 })], [W("fnplot", { w: 434, h: 300, x: [0, 7], y: [-1.5, 1.9], xticks: [0, 3, 6], yticks: [], xlabel: "m", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 20, r: 60, t: 30, b: 42 },
          curves: [{ f: (x) => Math.cos(2 * Math.PI * x / 3), cls: "s0" }], spans: [[0, 3, 1.3, "1", "$\\lambda = 3$ m"]] })]] },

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
