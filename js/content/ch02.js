/* Chapter 2 - Signal and System Analysis */
(function () {
  const { T, L, N, TB, M, W, EX, Q, G, SP } = App.B;
  const P1 = "Signals", P2 = "Time operations", P3 = "Sinusoids", P4 = "Line spectra", P5 = "Energy and power",
    P6 = "Special signals", P7 = "Systems", P8 = "Chapter review";
  const eq = (t) => t;
  const note = (t) => "<span class='c1'>" + t + "</span>";
  // Given: short variables in up to 3 columns, filled row by row
  const given3 = (...items) => {
    const cols = [[], [], []];
    items.forEach((it, i) => cols[i % 3].push(T(it)));
    return App.B.G(cols.filter((c) => c.length).map((c) => App.B.G(c.concat([App.B.SP(0)]), { col: true, gap: 6 })), { gap: 64 });
  };

  App.registerChapter({
    id: "02", week: 2, title: "Signal and System Analysis",
    slides: [
      /* ---------------- 1. Signals ---------------- */
      { kind: "concept", part: P1, title: "What a signal is",
        blocks: [
          T("A <b>signal</b> is a quantity that changes with time and carries information. We write a signal as $x(t)$. Here $t$ is the time, and $x(t)$ is the value at that time. A voltage is often written $v(t)$ and a current $i(t)$."),
          L([
            "The voltage on a busbar is a signal (see the figure). A meter or a relay reads it.",
            "The output voltage of a sensor is a signal. It follows a quantity such as a temperature.",
            "A radio carrier is a signal. A transmitter sends it to an antenna.",
          ]),
          W("fnplot", { w: 900, h: 200, x: [0, 40], y: [-420, 560], xticks: [0, 10, 20, 30, 40], yticks: [-325, 0, 325], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$v(t)$ (V)", pad: { l: 80, r: 100, t: 16, b: 40 },
            curves: [{ f: (t) => 325 * Math.sin(0.1 * Math.PI * t), cls: "s1" }] }),
        ] },

      { kind: "concept", part: P1, title: "Why we study signals",
        blocks: [
          T("Engineers must describe a signal before they can measure it, send it or use it to protect a system."),
          TB(["Where", "The signal", "What we need to know"], [
            ["a substation", "the busbar voltage", "its size and how often it repeats"],
            ["a protection relay", "the line current", "whether a fault has started"],
            ["a meter", "the output of a sensor", "the value of the quantity"],
            ["a radio link", "the carrier", "its frequency and its strength"],
          ], { widths: [270, 320, null], full: true }),
          T("This chapter gives the tools to describe signals. We start by sorting signals into classes."),
        ] },

      { kind: "concept", part: P1, title: "Three ways to classify a signal",
        blocks: [
          T("Three questions sort a signal into classes. Each question has two answers."),
          TB(["Question", "Yes", "No"], [
            ["Does it have a value at every instant?", "continuous-time", "discrete-time"],
            ["Does the same shape repeat?", "periodic", "aperiodic"],
            ["Can we know its value at every time before it happens?", "deterministic", "random"],
          ], { widths: [600, 230, null], full: true }),
          L([
            "A discrete-time signal $x[n]$ has values only at sample times. Here $n$ is the sample number.",
            "A periodic signal repeats every $T_0$ seconds: $x(t + T_0) = x(t)$. The smallest $T_0$ is the <b>period</b>.",
            "A discrete-time signal is periodic when the same values repeat every $N$ samples.",
          ]),
        ] },

      { kind: "visual", part: P1, title: "Continuous-time and discrete-time signals",
        blocks: [
          T("Top: a continuous-time signal has a value at every instant. Bottom: the same signal sampled every 0.25\u00a0s, as a digital meter stores it. These samples are $x[n]$."),
          W("fnplot", { w: 1000, h: 200, x: [0, 4], y: [-1.6, 2.4], xticks: [0, 1, 2, 3, 4], yticks: [-1, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 12, b: 40 },
            curves: [{ f: (t) => 0.9 * Math.sin(Math.PI * t) + 0.45 * Math.sin(2.6 * Math.PI * t + 0.5), cls: "s1" }], labels: [[4, 2.35, "continuous-time", "tr", "c1"]] }),
          W("fnplot", { w: 1000, h: 200, x: [0, 4], y: [-1.6, 2.4], xticks: [0, 1, 2, 3, 4], yticks: [-1, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 12, b: 40 },
            stems: [{ x: Array.from({ length: 17 }, (_, k) => k / 4), y: Array.from({ length: 17 }, (_, k) => 0.9 * Math.sin(Math.PI * k / 4) + 0.45 * Math.sin(2.6 * Math.PI * k / 4 + 0.5)), cls: "2" }],
            curves: [{ f: () => 1.4, x: [0.5, 0.75], n: 2, cls: "s2" }], dots: [[0.5, 1.4, "f2 s2"], [0.75, 1.4, "f2 s2"]],
            labels: [[0.625, 1.45, "0.25\u00a0s", "b", "c2"], [4, 2.35, "discrete-time", "tr", "c2"]] }),
        ] },

      { kind: "visual", part: P1, title: "Periodic and aperiodic signals",
        blocks: [
          T("Top: a periodic signal repeats every $T_0 = 1$\u00a0s, like the mains voltage. Bottom: an aperiodic signal, one pulse that never repeats, like a lightning surge."),
          W("fnplot", { w: 1000, h: 200, x: [0, 4], y: [-1.6, 3.0], xticks: [0, 1, 2, 3, 4], yticks: [-1, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 12, b: 40 },
            curves: [{ f: (t) => Math.cos(2 * Math.PI * t) + 0.5 * Math.cos(4 * Math.PI * t + 1), cls: "s1" }, { f: () => 1.65, x: [1, 2], n: 2, cls: "s2" }],
            vlines: [[1, "s2 pl-dash"], [2, "s2 pl-dash"]], labels: [[1.5, 1.7, "$T_0 = 1$\u00a0s", "b", "c2"], [4, 2.95, "periodic", "tr", "c1"]] }),
          W("fnplot", { w: 1000, h: 200, x: [0, 4], y: [-1.6, 2.4], xticks: [0, 1, 2, 3, 4], yticks: [-1, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 12, b: 40 },
            curves: [{ f: (t) => (t < 0.5 ? 0 : 2.36 * (Math.exp(-(t - 0.5) / 0.6) - Math.exp(-(t - 0.5) / 0.08))), cls: "s2", n: 1200 }], labels: [[4, 2.35, "aperiodic", "tr", "c2"]] }),
        ] },

      { kind: "visual", part: P1, title: "Deterministic and random signals",
        blocks: [
          T("Top: a cosine with the peak 1.2. Its value at every time is known before it happens. Bottom: noise. Its next value cannot be predicted, so we describe noise only with averages."),
          W("fnplot", { w: 1000, h: 200, x: [0, 4], y: [-1.6, 2.4], xticks: [0, 1, 2, 3, 4], yticks: [-1, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 12, b: 40 },
            curves: [{ f: (t) => 1.2 * Math.cos(2 * Math.PI * t), cls: "s1" }], dots: [[1, 1.2, "f2 s2"]],
            labels: [[1.06, 1.35, "peak 1.2", "bl", "c2"], [4, 2.35, "deterministic", "tr", "c1"]] }),
          W("fnplot", { w: 1000, h: 200, x: [0, 4], y: [-1.6, 2.4], xticks: [0, 1, 2, 3, 4], yticks: [-1, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 12, b: 40 },
            curves: [{ f: (t) => { const r = (k) => { const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return 2 * (s - Math.floor(s)) - 1; }; const k = Math.floor(t * 12), u = t * 12 - k; return 1.2 * (r(k) * (1 - u) + r(k + 1) * u); }, cls: "s2", n: 1200 }],
            labels: [[4, 2.35, "random", "tr", "c2"]] }),
        ] },

      { kind: "visual", part: P1, title: "The three pairs of classes together",
        blocks: [
          T("Each row shows one pair of classes. Every signal belongs to one class of each pair."),
          G([
            W("fnplot", { w: 530, h: 130, x: [0, 4], y: [-1.8, 3.4], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 16, r: 24, t: 6, b: 6 },
              curves: [{ f: (t) => 0.9 * Math.sin(Math.PI * t) + 0.45 * Math.sin(2.6 * Math.PI * t + 0.5), cls: "s1" }], labels: [[0.05, 3.3, "continuous-time", "tl", "c1"]] }),
            W("fnplot", { w: 530, h: 130, x: [0, 4], y: [-1.8, 3.4], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 16, r: 24, t: 6, b: 6 },
              stems: [{ x: Array.from({ length: 17 }, (_, k) => k / 4), y: Array.from({ length: 17 }, (_, k) => 0.9 * Math.sin(Math.PI * k / 4) + 0.45 * Math.sin(2.6 * Math.PI * k / 4 + 0.5)), cls: "2" }],
              labels: [[0.05, 3.3, "discrete-time", "tl", "c2"]] }),
          ], { gap: 40 }),
          G([
            W("fnplot", { w: 530, h: 130, x: [0, 4], y: [-1.8, 3.4], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 16, r: 24, t: 6, b: 6 },
              curves: [{ f: (t) => Math.cos(2 * Math.PI * t) + 0.5 * Math.cos(4 * Math.PI * t + 1), cls: "s1" }], labels: [[0.05, 3.3, "periodic", "tl", "c1"]] }),
            W("fnplot", { w: 530, h: 130, x: [0, 4], y: [-1.8, 3.4], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 16, r: 24, t: 6, b: 6 },
              curves: [{ f: (t) => (t < 0.5 ? 0 : 2.36 * (Math.exp(-(t - 0.5) / 0.6) - Math.exp(-(t - 0.5) / 0.08))), cls: "s2", n: 1200 }], labels: [[0.05, 3.3, "aperiodic", "tl", "c2"]] }),
          ], { gap: 40 }),
          G([
            W("fnplot", { w: 530, h: 130, x: [0, 4], y: [-1.8, 3.4], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 16, r: 24, t: 6, b: 6 },
              curves: [{ f: (t) => 1.2 * Math.cos(2 * Math.PI * t), cls: "s1" }], labels: [[0.05, 3.3, "deterministic", "tl", "c1"]] }),
            W("fnplot", { w: 530, h: 130, x: [0, 4], y: [-1.8, 3.4], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 16, r: 24, t: 6, b: 6 },
              curves: [{ f: (t) => { const r = (k) => { const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return 2 * (s - Math.floor(s)) - 1; }; const k = Math.floor(t * 12), u = t * 12 - k; return 1.2 * (r(k) * (1 - u) + r(k + 1) * u); }, cls: "s2", n: 1200 }], labels: [[0.05, 3.3, "random", "tl", "c2"]] }),
          ], { gap: 40 }),
        ] },

      { kind: "concept", part: P1, title: "Why the class of a signal matters",
        blocks: [L([
          "A digital relay and a digital meter store samples. So they work with discrete-time signals.",
          "A periodic signal is known completely from one period. A meter can measure the mains voltage from one cycle.",
          "An aperiodic signal, such as a surge, must be recorded from its start to its end.",
          "A random signal, such as noise, cannot be predicted. We describe it with averages and try to keep it small.",
        ])] },

      { kind: "concept", part: P1, title: "How to classify a signal",
        blocks: [
          L([
            "Look at the time axis. If the signal has a value at every instant, it is continuous-time. If it has values only at sample times, it is discrete-time.",
            "Look for a shape that repeats. If the same shape comes back every $T_0$ seconds, the signal is periodic with the period $T_0$. If not, it is aperiodic.",
            "Ask whether a formula, or the known working of the source, tells the value at every time before it happens. If yes, the signal is deterministic. If not, it is random. A stored record of a random signal is still random.",
            "Give the reason for each class from its definition.",
          ], { ordered: true }),
          N("A jump does not make a signal discrete-time. A signal with jumps still has a value at every instant.", "key"),
        ] },

      { kind: "example", part: P1, title: "Example: classify the busbar voltage (1)",
        top: [T("The figure shows the voltage $v(t)$ of a busbar. Classify $v(t)$, and give the reason for each class.")],
        blocks: [EX([
          ["Given", given3("$v(t)$: the busbar voltage in the figure"), W("fnplot", { w: 900, h: 180, x: [0, 50], y: [-420, 560], xticks: [0, 10, 20, 30, 40, 50], yticks: [-325, 0, 325], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$v(t)$ (V)", pad: { l: 80, r: 100, t: 16, b: 40 },
            curves: [{ f: (t) => 325 * Math.sin(0.1 * Math.PI * t), cls: "s1" }] })],
          ["Find", "the three classes of $v(t)$"],
          ["Model", eq("continuous-time: a value at every instant"), eq("periodic: the same shape repeats every $T_0$"), eq("deterministic: the value at every time is known before it happens")],
        ])] },

      { kind: "example", part: P1, title: "Example: classify the busbar voltage (2)",
        top: [T("Classify the busbar voltage $v(t)$ of the figure.")],
        blocks: [EX([
          ["Solve", eq("The curve has a value at every $t$, so $v(t)$ is continuous-time."), eq("The shape repeats every 20\u00a0ms, so $v(t)$ is periodic with $T_0 = 20$\u00a0ms."), eq("It follows one known sine curve, so $v(t)$ is deterministic."),
            W("fnplot", { w: 900, h: 180, x: [0, 50], y: [-420, 640], xticks: [0, 10, 20, 30, 40, 50], yticks: [-325, 0, 325], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$v(t)$ (V)", pad: { l: 80, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => 325 * Math.sin(0.1 * Math.PI * t), cls: "s1" }, { f: () => 430, x: [25, 45], n: 2, cls: "s2" }],
              vlines: [[25, "s2 pl-dash"], [45, "s2 pl-dash"]], labels: [[35, 435, "$T_0 = 20$\u00a0ms", "b", "c2"]] })],
          ["Check", note("Every period is the same, so a meter can measure $v(t)$ from one period.")],
        ], { start: 4 })] },

      { kind: "example", part: P1, title: "Example: classify a test surge (1)",
        top: [T("A laboratory tests a transformer with the surge $v(t)$ in the figure. The surge generator makes this surge from a known formula. Classify $v(t)$, and give the reason for each class.")],
        blocks: [EX([
          ["Given", given3("$v(t)$: a test surge from a known formula"), W("fnplot", { w: 900, h: 160, x: [0, 300], y: [-20, 160], xticks: [0, 100, 200, 300], yticks: [0, 100], xlabel: "$t$ ($\\mu$s)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$v(t)$ (kV)", pad: { l: 80, r: 100, t: 16, b: 40 },
            curves: [{ f: (t) => 103.7 * (Math.exp(-t / 68.2) - Math.exp(-t / 0.405)), cls: "s1", n: 3000 }] })],
          ["Find", "the three classes of $v(t)$"],
          ["Model", eq("continuous-time: a value at every instant"), eq("periodic: the same shape repeats every $T_0$"), eq("deterministic: the value at every time is known before it happens")],
        ])] },

      { kind: "example", part: P1, title: "Example: classify a test surge (2)",
        top: [T("Classify the test surge $v(t)$ of the figure.")],
        blocks: [EX([
          ["Solve", eq("The curve has a value at every $t$, so $v(t)$ is continuous-time."), eq("It rises once, falls once and never repeats, so $v(t)$ is aperiodic."), eq("Its formula gives every value in advance, so $v(t)$ is deterministic."),
            W("fnplot", { w: 900, h: 170, x: [0, 300], y: [-20, 160], xticks: [0, 100, 200, 300], yticks: [0, 100], xlabel: "$t$ ($\\mu$s)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$v(t)$ (kV)", pad: { l: 80, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => 103.7 * (Math.exp(-t / 68.2) - Math.exp(-t / 0.405)), cls: "s1", n: 3000 }], labels: [[140, 60, "one pulse: it never repeats", "bl", "c2"]] })],
          ["Check", note("No part repeats, so the laboratory must record the whole surge.")],
        ], { start: 4 })] },

      { kind: "example", part: P1, title: "Example: classify noise (1)",
        top: [T("The figure shows the noise voltage $v(t)$ at the input of a radio receiver. Classify $v(t)$.")],
        blocks: [EX([
          ["Given", given3("$v(t)$: the noise in the figure"), W("fnplot", { w: 900, h: 170, x: [0, 10], y: [-1.4, 1.9], xticks: [0, 2, 4, 6, 8, 10], yticks: [-1, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$v(t)$ ($\\mu$V)", pad: { l: 80, r: 100, t: 16, b: 40 },
            curves: [{ f: (t) => { const r = (k) => { const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return 2 * (s - Math.floor(s)) - 1; }; const k = Math.floor(t * 8), u = t * 8 - k; return 0.9 * (r(k) * (1 - u) + r(k + 1) * u); }, cls: "s2", n: 1200 }] })],
          ["Find", "the three classes of $v(t)$"],
          ["Model", eq("continuous-time: a value at every instant"), eq("periodic: the same shape repeats every $T_0$"), eq("deterministic: the value at every time is known before it happens")],
        ])] },

      { kind: "example", part: P1, title: "Example: classify noise (2)",
        top: [T("Classify the noise voltage $v(t)$ of the figure.")],
        blocks: [EX([
          ["Solve", eq("The curve has a value at every $t$, so $v(t)$ is continuous-time."), eq("No shape comes back after a fixed time, so $v(t)$ is aperiodic."), eq("Its next value cannot be predicted, so $v(t)$ is random."),
            W("fnplot", { w: 900, h: 170, x: [0, 10], y: [-1.4, 1.9], xticks: [0, 2, 4, 6, 8, 10], yticks: [-1, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$v(t)$ ($\\mu$V)", pad: { l: 80, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => { const r = (k) => { const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return 2 * (s - Math.floor(s)) - 1; }; const k = Math.floor(t * 8), u = t * 8 - k; return 0.9 * (r(k) * (1 - u) + r(k + 1) * u); }, cls: "s2", n: 1200 }] })],
          ["Check", note("We cannot predict noise, so we describe it with averages.")],
        ], { start: 4 })] },

      { kind: "example", part: P1, title: "Example: classify a meter recording",
        top: [T("A digital meter stores the energy $x[n]$ that a factory uses on each day $n$. Classify the recording $x[n]$.")],
        blocks: [EX([
          ["Given", given3("$x[n]$: energy on day $n$", "one value per day")],
          ["Find", "the three classes of $x[n]$"],
          ["Model", eq("continuous-time: a value at every instant"), eq("periodic: the same shape repeats every $T_0$"), eq("deterministic: the value at every time is known before it happens")],
          ["Solve", eq("There is only one value per day, so $x[n]$ is discrete-time."), eq("The daily use does not repeat exactly, so $x[n]$ is aperiodic."), eq("Nobody knows tomorrow's use in advance, so $x[n]$ is random.")],
          ["Check", note("The stored record is still random. The factory plans with averages.")],
        ])] },

      { kind: "concept", part: P1, title: "The period of a sinusoid",
        blocks: [
          T("A sinusoid such as $x(t) = \\cos(\\omega t)$ repeats because the cosine repeats after one full turn of its angle. One full turn is $2\\pi$\u00a0rad, which is $360^\\circ$."),
          L([
            "$\\omega$ is the number in front of $t$. Its unit is rad/s. It tells how fast the angle $\\omega t$ grows.",
            "The cosine repeats when the angle $\\omega t$ has grown by one full turn, that is when $\\omega T = 2\\pi$. This time $T$ is the period.",
          ]),
          W("fnplot", { w: 900, h: 190, x: [0, 2.5], y: [-1.3, 2.0], xticks: [0, [1, "$T$"], [2, "$2T$"]], yticks: [-1, 0, 1], xlabel: "$t$", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 16, b: 40 },
            curves: [{ f: (t) => Math.cos(2 * Math.PI * t), cls: "s1" }, { f: () => 1.35, x: [0, 1], n: 2, cls: "s2" }],
            vlines: [[1, "s2 pl-dash"]], labels: [[0.5, 1.4, "one period: $\\omega T = 2\\pi$", "b", "c2"]] }),
        ] },

      { kind: "concept", part: P1, title: "Period, frequency and angular frequency",
        blocks: [
          M("T = \\dfrac{2\\pi}{\\omega}, \\qquad f = \\dfrac{1}{T} = \\dfrac{\\omega}{2\\pi}, \\qquad \\omega = 2\\pi f"),
          L([
            "$T$ is the period in seconds. It is the time of one cycle.",
            "$f$ is the frequency in hertz (Hz). It is the number of cycles in one second.",
            "$\\omega$ is the angular frequency in rad/s.",
          ]),
          N("Example: the mains in Thailand has $f = 50$\u00a0Hz. So $T = 1/50$\u00a0s $= 20$\u00a0ms, and $\\omega = 2\\pi \\times 50 = 100\\pi$\u00a0rad/s.", "key"),
          T("The period matters in practice. A relay and a meter measure the mains over whole cycles of 20\u00a0ms. A radio receiver must tune to the frequency of its carrier."),
        ] },

      { kind: "concept", part: P1, title: "Harmonics",
        blocks: [
          T("A <b>harmonic</b> is a sinusoid whose frequency is a whole multiple of a base frequency $f_0$. The $k$th harmonic has the frequency $kf_0$. In the figure, 150\u00a0Hz is the 3rd harmonic of 50\u00a0Hz. The 150\u00a0Hz wave makes 3 cycles during one cycle of the 50\u00a0Hz wave."),
          L([
            "Rectifiers, inverters and computer power supplies draw currents with harmonics.",
            "Harmonic currents heat transformers and cables, and they distort the voltage.",
            "So engineers measure the harmonics and keep them small.",
          ]),
          W("fnplot", { w: 900, h: 180, x: [0, 40], y: [-1.3, 2.1], xticks: [0, 10, 20, 30, 40], yticks: [-1, 0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 100, t: 16, b: 40 },
            curves: [{ f: (t) => Math.cos(0.1 * Math.PI * t), cls: "s1" }, { f: (t) => 0.5 * Math.cos(0.3 * Math.PI * t), cls: "s2" }, { f: () => 1.35, x: [0, 20], n: 2, cls: "sd" }],
            vlines: [[20, "sd pl-dash"]], labels: [[10, 1.4, "20\u00a0ms", "b"], [40, 2.05, "<span class='c1'>50\u00a0Hz</span> and <span class='c2'>150\u00a0Hz</span>", "tr"]] }),
        ] },

      { kind: "visual", part: P1, title: "A sum of two sinusoids",
        blocks: [
          T("Top: $\\cos(4\\pi t)$ with the period 0.5\u00a0s, and $\\cos(6\\pi t)$ with the period 1/3\u00a0s. Bottom: their sum. Both terms reach a peak together again at $t = 1$\u00a0s, so the sum repeats every 1\u00a0s."),
          W("fnplot", { w: 900, h: 170, x: [0, 2.2], y: [-1.3, 2.4], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-1, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 12, b: 40 },
            curves: [{ f: (t) => Math.cos(4 * Math.PI * t), cls: "s1" }, { f: (t) => Math.cos(6 * Math.PI * t), cls: "s2" }],
            vlines: [[1, "sd pl-dash"]], labels: [[2.2, 2.35, "<span class='c1'>$\\cos(4\\pi t)$</span> and <span class='c2'>$\\cos(6\\pi t)$</span>", "tr"]] }),
          W("fnplot", { w: 900, h: 170, x: [0, 2.2], y: [-2.3, 3.8], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-2, 0, 2], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 12, b: 40 },
            curves: [{ f: (t) => Math.cos(4 * Math.PI * t) + Math.cos(6 * Math.PI * t), cls: "s1" }, { f: () => 2.3, x: [0, 1], n: 2, cls: "s2" }],
            vlines: [[1, "s2 pl-dash"], [2, "sd pl-dash"]], labels: [[0.5, 2.4, "$T_0 = 1$\u00a0s", "b", "c2"]] }),
        ] },

      { kind: "concept", part: P1, title: "The period of a sum",
        blocks: [
          T("A sum of sinusoids repeats only when all its terms repeat at the same time. We find its period $T_0$ from the frequencies of the terms. In most problems the frequencies are whole numbers of hertz, so this method is the easiest."),
          L([
            "Find the frequency $f$ of each term.",
            "Find the largest frequency $f_0$ that divides every $f$ a whole number of times. Take the largest one: for 2\u00a0Hz and 4\u00a0Hz, $f_0 = 2$\u00a0Hz, not 1\u00a0Hz. This $f_0$ is the highest common factor (HCF) of the frequencies.",
            "The period of the sum is $T_0 = 1/f_0$.",
            "If no such $f_0$ exists (for example when the frequencies are not whole-number multiples of one frequency), the sum is not periodic.",
          ], { ordered: true }),
          N("Example: $\\cos(4\\pi t)$ has $f = 2$\u00a0Hz and $\\cos(6\\pi t)$ has $f = 3$\u00a0Hz. So $f_0 = 1$\u00a0Hz and $T_0 = 1$\u00a0s.", "key"),
        ] },

      { kind: "concept", part: P1, title: "Check the period with the periods of the terms",
        blocks: [
          T("In the time $T_0$, every term must make a whole number of periods. So $T_0$ is the first time that is in the list of whole multiples of every period. This is the <b>least common multiple</b> (LCM) of the periods. Use it as a check."),
          TB(["Term", "Period", "Whole multiples of the period"], [
            ["$\\cos(4\\pi t)$", "$1/2$\u00a0s", "$1/2$, <b>1</b>, $3/2$, 2\u00a0s"],
            ["$\\cos(6\\pi t)$", "$1/3$\u00a0s", "$1/3$, $2/3$, <b>1</b>, $4/3$\u00a0s"],
          ], { widths: [240, 200, null], full: true }),
          N("The first time in both lists is 1\u00a0s. It agrees with $T_0 = 1/f_0 = 1$\u00a0s.", "key"),
        ] },

      { kind: "concept", part: P1, title: "How to find the period",
        blocks: [L([
          "Each term has the form $A\\cos(\\omega t)$ or $A\\sin(\\omega t)$. Read $\\omega$, the number in front of $t$. The size $A$ does not change the period.",
          "For one term, the period is $T = 2\\pi/\\omega$, and the frequency is $f = 1/T = \\omega/(2\\pi)$.",
          "For a sum, find $f$ of each term. Find the largest $f_0$ that divides every $f$ a whole number of times. Then $T_0 = 1/f_0$.",
          "To name a harmonic, divide its frequency by the base frequency: $k = f/f_0$.",
          "From a plot, find the highest peak. Then find the next peak with the same height and the same shape. The time between these two peaks is $T_0$.",
          "Check: in the time $T_0$, the angle of every term grows by a whole number of turns: $2\\pi$, $4\\pi$, $6\\pi$, and so on.",
        ], { ordered: true })] },

      { kind: "example", part: P1, title: "Example: the period of the USA mains",
        top: [T("Find $T$ and $f$ of $v(t) = 170\\cos(120\\pi t)$\u00a0V, the mains voltage in the USA.")],
        blocks: [EX([
          ["Given", eq("$v(t) = 170\\cos(120\\pi t)$\u00a0V")],
          ["Find", "the period $T$ and the frequency $f$"],
          ["Model", eq("$T = 2\\pi/\\omega$"), eq("$f = 1/T$")],
          ["Solve", eq("$\\omega = 120\\pi$\u00a0rad/s") + note(", the number in front of $t$"), eq("$T = 2\\pi/(120\\pi) = 1/60$\u00a0s $= 16.7$\u00a0ms"), eq("$f = 1/T = 60$\u00a0Hz")],
          ["Check", eq("$\\omega T = 120\\pi \\times (1/60) = 2\\pi$"), note("60\u00a0Hz is not 50\u00a0Hz, so a device made only for 50\u00a0Hz may not suit it.")],
        ])] },

      { kind: "example", part: P1, title: "Example: read the period from a plot (1)",
        top: [T("The figure shows a voltage $v(t)$ measured on a power supply. Find its period $T_0$ and its frequency $f$, to check the supply.")],
        blocks: [EX([
          ["Given", given3("$v(t)$: the voltage in the figure"), W("fnplot", { w: 900, h: 180, x: [0, 8], y: [-260, 380], xticks: [0, 1, 2, 3, 4, 5, 6, 7, 8], yticks: [-200, 200], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$v(t)$ (V)", pad: { l: 80, r: 100, t: 16, b: 40 },
            curves: [{ f: (t) => 160 * Math.cos(0.8 * Math.PI * (t - 1)) + 40 * Math.cos(2.4 * Math.PI * (t - 1)), cls: "s1" }] })],
          ["Find", "the period $T_0$ and the frequency $f$"],
          ["Model", eq("$T_0$: the time between two neighbouring highest peaks"), eq("$f = 1/T_0$")],
        ])] },

      { kind: "example", part: P1, title: "Example: read the period from a plot (2)",
        top: [T("Find $T_0$ and $f$ of the voltage $v(t)$ in the figure.")],
        blocks: [EX([
          ["Solve", eq("Two neighbouring highest peaks are at $t = 3.5$\u00a0ms and $t = 6$\u00a0ms."), eq("$T_0 = 6 - 3.5 = 2.5$\u00a0ms"), eq("$f = 1/(2.5 \\times 10^{-3}) = 400$\u00a0Hz"),
            W("fnplot", { w: 900, h: 180, x: [0, 8], y: [-260, 460], xticks: [0, 1, 3.5, 6], yticks: [-200, 200], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$v(t)$ (V)", pad: { l: 80, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => 160 * Math.cos(0.8 * Math.PI * (t - 1)) + 40 * Math.cos(2.4 * Math.PI * (t - 1)), cls: "s1" }, { f: () => 250, x: [3.5, 6], n: 2, cls: "s2" }],
              vlines: [[3.5, "s2 pl-dash"], [6, "s2 pl-dash"]], dots: [[1, 200, "f2 s2"], [3.5, 200, "f2 s2"], [6, 200, "f2 s2"]], labels: [[4.75, 255, "$T_0 = 2.5$\u00a0ms", "b", "c2"]] })],
          ["Check", note("400\u00a0Hz is the frequency of the power supply in aircraft.")],
        ], { start: 4 })] },

      { kind: "example", part: P1, title: "Example: the mains with a 3rd harmonic (1)",
        top: [T("Find the period $T_0$ of $x(t) = \\cos(100\\pi t) + 0.2\\cos(300\\pi t)$, the mains with a 3rd harmonic. A recorder must store at least one period.")],
        blocks: [EX([
          ["Given", given3("$\\omega_1 = 100\\pi$\u00a0rad/s", "$\\omega_2 = 300\\pi$\u00a0rad/s"), W("fnplot", { w: 900, h: 170, x: [0, 45], y: [-1.4, 2.2], xticks: [0, 10, 20, 30, 40], yticks: [-1, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$x(t)$", pad: { l: 56, r: 100, t: 16, b: 40 },
            curves: [{ f: (t) => Math.cos(0.1 * Math.PI * t) + 0.2 * Math.cos(0.3 * Math.PI * t), cls: "s1" }] })],
          ["Find", "the period $T_0$ of the sum"],
          ["Model", eq("$f = \\omega/(2\\pi)$ for each term"), eq("$f_0$: the largest frequency that divides every $f$"), eq("$T_0 = 1/f_0$")],
        ])] },

      { kind: "example", part: P1, title: "Example: the mains with a 3rd harmonic (2)",
        top: [T("Find the period $T_0$ of $x(t) = \\cos(100\\pi t) + 0.2\\cos(300\\pi t)$.")],
        blocks: [EX([
          ["Solve", eq("$f_1 = 100\\pi/(2\\pi) = 50$\u00a0Hz"), eq("$f_2 = 300\\pi/(2\\pi) = 150$\u00a0Hz"), eq("$f_0 = 50$\u00a0Hz") + note(", because 150\u00a0Hz is $3 \\times 50$\u00a0Hz"), eq("$T_0 = 1/50 = 0.02$\u00a0s $= 20$\u00a0ms")],
          ["Check", eq("$\\omega_1 T_0 = 100\\pi \\times 0.02 = 2\\pi$"), eq("$\\omega_2 T_0 = 300\\pi \\times 0.02 = 6\\pi$"), note("Both are whole turns. So the recorder must store at least 20\u00a0ms.")],
        ], { start: 4 })] },

      { kind: "example", part: P1, title: "Example: find the harmonic number (1)",
        top: [T("A rectifier load draws $i(t) = 10\\cos(100\\pi t) + 2\\cos(500\\pi t)$\u00a0A. Find which harmonic the second term is, so that it can be compared with the limit for that harmonic. Find the period of $i(t)$.")],
        blocks: [EX([
          ["Given", given3("$\\omega_1 = 100\\pi$\u00a0rad/s", "$\\omega_2 = 500\\pi$\u00a0rad/s")],
          ["Find", "the harmonic number $k$ of the second term, and $T_0$"],
          ["Model", eq("$f = \\omega/(2\\pi)$"), eq("$k = f/f_0$"), eq("$T_0 = 1/f_0$")],
          ["Solve", eq("$f_1 = 100\\pi/(2\\pi) = 50$\u00a0Hz"), eq("$f_2 = 500\\pi/(2\\pi) = 250$\u00a0Hz"), eq("$f_0 = 50$\u00a0Hz") + note(", because 250\u00a0Hz is $5 \\times 50$\u00a0Hz")],
        ])] },

      { kind: "example", part: P1, title: "Example: find the harmonic number (2)",
        top: [T("Find $k$ and $T_0$ of $i(t) = 10\\cos(100\\pi t) + 2\\cos(500\\pi t)$\u00a0A.")],
        blocks: [EX([
          ["Solve", eq("$k = f_2/f_0 = 250/50 = 5$"), note("So the second term is the 5th harmonic."), eq("$T_0 = 1/f_0 = 1/50 = 0.02$\u00a0s $= 20$\u00a0ms"),
            W("fnplot", { w: 900, h: 170, x: [0, 45], y: [-14, 21], xticks: [0, 10, 20, 30, 40], yticks: [-12, 0, 12], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$i(t)$ (A)", pad: { l: 80, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => 10 * Math.cos(0.1 * Math.PI * t) + 2 * Math.cos(0.5 * Math.PI * t), cls: "s1" }, { f: () => 15, x: [20, 40], n: 2, cls: "s2" }],
              vlines: [[20, "s2 pl-dash"], [40, "s2 pl-dash"]], labels: [[30, 15.5, "$T_0 = 20$\u00a0ms", "b", "c2"]] })],
          ["Check", note("The harmonic fits 5 cycles into 20\u00a0ms, so $i(t)$ repeats every 20\u00a0ms.")],
        ], { start: 4 })] },

      { kind: "example", part: P1, title: "Example: two tones (1)",
        top: [T("A test generator sends two tones, $x(t) = \\cos(40\\pi t) + \\cos(60\\pi t)$. Find the period $T_0$ of the sum. A recorder must store at least $T_0$ to show the whole shape.")],
        blocks: [EX([
          ["Given", given3("$\\omega_1 = 40\\pi$\u00a0rad/s", "$\\omega_2 = 60\\pi$\u00a0rad/s"), W("fnplot", { w: 900, h: 170, x: [0, 220], y: [-2.3, 3.4], xticks: [0, 50, 100, 150, 200], yticks: [-2, 2], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$x(t)$", pad: { l: 56, r: 100, t: 16, b: 40 },
            curves: [{ f: (t) => Math.cos(0.04 * Math.PI * t) + Math.cos(0.06 * Math.PI * t), cls: "s1", n: 1200 }] })],
          ["Find", "the period $T_0$ of the sum"],
          ["Model", eq("$f = \\omega/(2\\pi)$ for each term"), eq("$f_0$: the largest frequency that divides every $f$"), eq("$T_0 = 1/f_0$")],
        ])] },

      { kind: "example", part: P1, title: "Example: two tones (2)",
        top: [T("Find the period $T_0$ of $x(t) = \\cos(40\\pi t) + \\cos(60\\pi t)$.")],
        blocks: [EX([
          ["Solve", eq("$f_1 = 40\\pi/(2\\pi) = 20$\u00a0Hz"), eq("$f_2 = 60\\pi/(2\\pi) = 30$\u00a0Hz"), eq("$f_0 = 10$\u00a0Hz") + note(", because $20 = 2 \\times 10$ and $30 = 3 \\times 10$"), note("$f_0$ does not need to be one of the frequencies."), eq("$T_0 = 1/10 = 0.1$\u00a0s $= 100$\u00a0ms")],
          ["Check", eq("$\\omega_1 T_0 = 40\\pi \\times 0.1 = 4\\pi$"), eq("$\\omega_2 T_0 = 60\\pi \\times 0.1 = 6\\pi$"), note("So the recorder must store at least 100\u00a0ms. This is longer than both periods, 50\u00a0ms and 33.3\u00a0ms.")],
        ], { start: 4 })] },

      { kind: "practice", part: P1, title: "Practice: classify the samples of a relay (1)",
        top: [T("A relay samples a known 50\u00a0Hz test current every 1\u00a0ms. The current is one sinusoid with no harmonics. Classify the samples $i[n]$.")],
        answer: [EX([
          ["Given", given3("a sample every 1\u00a0ms", "one 50\u00a0Hz sinusoid", "known in advance")],
          ["Find", "the three classes of $i[n]$"],
          ["Model", eq("continuous-time: a value at every instant"), eq("periodic: the same values repeat every $N$ samples"), eq("deterministic: the value at every time is known before it happens")],
        ])] },

      { kind: "practice", part: P1, title: "Practice: classify the samples of a relay (2)",
        top: [T("Classify the samples $i[n]$ of the 50\u00a0Hz test current.")],
        answer: [EX([
          ["Solve", eq("There are values only every 1\u00a0ms, so $i[n]$ is discrete-time."), eq("The same values repeat every 20 samples (20\u00a0ms), so $i[n]$ is periodic."), eq("The test current is known before it happens, so $i[n]$ is deterministic."),
            W("fnplot", { w: 900, h: 170, x: [0, 42], y: [-6.5, 9], xticks: [0, 10, 20, 30, 40], yticks: [-5, 5], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$i[n]$ (A)", pad: { l: 80, r: 100, t: 16, b: 40 },
              stems: [{ x: Array.from({ length: 41 }, (_, k) => k), y: Array.from({ length: 41 }, (_, k) => 5 * Math.cos(0.1 * Math.PI * k)), cls: "1" }],
              curves: [{ f: () => 6.2, x: [20, 40], n: 2, cls: "s2" }], vlines: [[20, "s2 pl-dash"], [40, "s2 pl-dash"]], labels: [[30, 6.4, "20 samples, 20\u00a0ms", "b", "c2"]] })],
          ["Check", note("The relay knows the whole current from the 20 samples of one period.")],
        ], { start: 4 })] },

      { kind: "practice", part: P1, title: "Practice: classify an inverter voltage (1)",
        top: [T("The figure shows the output voltage $v(t)$ of a square-wave inverter. Classify $v(t)$. If it is periodic, read its period $T_0$."),
          W("fnplot", { w: 900, h: 150, x: [0, 45], y: [-300, 440], xticks: [0, 10, 20, 30, 40], yticks: [-220, 220], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$v(t)$ (V)", pad: { l: 80, r: 100, t: 16, b: 40 },
            curves: [{ f: (t) => (t % 20 < 10 ? 220 : -220), cls: "s1", n: 2000 }] })],
        answer: [EX([
          ["Given", "$v(t)$: the square wave in the figure"],
          ["Find", "the three classes of $v(t)$, and $T_0$ if it is periodic"],
          ["Model", eq("continuous-time: a value at every instant"), eq("periodic: the same shape repeats every $T_0$"), eq("deterministic: the value at every time is known before it happens")],
        ])] },

      { kind: "practice", part: P1, title: "Practice: classify an inverter voltage (2)",
        top: [T("Classify the inverter voltage $v(t)$ of the figure, and read its period $T_0$.")],
        answer: [EX([
          ["Solve", eq("A jump still has a value at every instant, so $v(t)$ is continuous-time."), eq("The shape repeats every 20\u00a0ms, so $v(t)$ is periodic with $T_0 = 20$\u00a0ms."), eq("The inverter switches at known times, so $v(t)$ is deterministic."),
            W("fnplot", { w: 900, h: 170, x: [0, 45], y: [-300, 420], xticks: [0, 10, 20, 30, 40], yticks: [-220, 220], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$v(t)$ (V)", pad: { l: 80, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => (t % 20 < 10 ? 220 : -220), cls: "s1", n: 2000 }, { f: () => 300, x: [20, 40], n: 2, cls: "s2" }],
              vlines: [[20, "s2 pl-dash"], [40, "s2 pl-dash"]], labels: [[30, 305, "$T_0 = 20$\u00a0ms", "b", "c2"]] })],
          ["Check", note("$T_0 = 20$\u00a0ms is the period of the 50\u00a0Hz mains that the inverter replaces.")],
        ], { start: 4 })] },

      { kind: "practice", part: P1, title: "Practice: the period of 4cos(50πt) (1)",
        top: [T("A sensor gives $x(t) = 4\\cos(50\\pi t)$\u00a0V. Find its period $T$ and its frequency $f$. A meter must measure for at least one period.")],
        answer: [EX([
          ["Given", eq("$x(t) = 4\\cos(50\\pi t)$\u00a0V")],
          ["Find", "the period $T$ and the frequency $f$"],
          ["Model", eq("$T = 2\\pi/\\omega$"), eq("$f = 1/T$")],
        ])] },

      { kind: "practice", part: P1, title: "Practice: the period of 4cos(50πt) (2)",
        top: [T("Find $T$ and $f$ of $x(t) = 4\\cos(50\\pi t)$\u00a0V.")],
        answer: [EX([
          ["Solve", eq("$\\omega = 50\\pi$\u00a0rad/s") + note(", the number in front of $t$"), eq("$T = 2\\pi/(50\\pi) = 0.04$\u00a0s $= 40$\u00a0ms"), eq("$f = 1/0.04 = 25$\u00a0Hz")],
          ["Check", eq("$\\omega T = 50\\pi \\times 0.04 = 2\\pi$"), note("The size 4 does not change the period."), note("So the meter must measure for at least 40\u00a0ms.")],
        ], { start: 4 })] },

      { kind: "practice", part: P1, title: "Practice: the period of a sum (1)",
        top: [T("Find the period $T_0$ of $x(t) = \\cos(200\\pi t) + \\cos(500\\pi t)$. A recorder must store at least one period.")],
        answer: [EX([
          ["Given", given3("$\\omega_1 = 200\\pi$\u00a0rad/s", "$\\omega_2 = 500\\pi$\u00a0rad/s")],
          ["Find", "the period $T_0$ of the sum"],
          ["Model", eq("$f = \\omega/(2\\pi)$ for each term"), eq("$f_0$: the largest frequency that divides every $f$"), eq("$T_0 = 1/f_0$")],
        ])] },

      { kind: "practice", part: P1, title: "Practice: the period of a sum (2)",
        top: [T("Find the period $T_0$ of $x(t) = \\cos(200\\pi t) + \\cos(500\\pi t)$.")],
        answer: [EX([
          ["Solve", eq("$f_1 = 200\\pi/(2\\pi) = 100$\u00a0Hz"), eq("$f_2 = 500\\pi/(2\\pi) = 250$\u00a0Hz"), eq("$f_0 = 50$\u00a0Hz") + note(", because $100 = 2 \\times 50$ and $250 = 5 \\times 50$"), eq("$T_0 = 1/50 = 0.02$\u00a0s $= 20$\u00a0ms")],
          ["Check", eq("$\\omega_1 T_0 = 200\\pi \\times 0.02 = 4\\pi$"), eq("$\\omega_2 T_0 = 500\\pi \\times 0.02 = 10\\pi$"), note("Both are whole turns. So the recorder must store at least 20\u00a0ms.")],
        ], { start: 4 })] },

      { kind: "practice", part: P1, title: "Practice: find the harmonic number (1)",
        top: [T("A computer power supply draws $i(t) = 4\\cos(100\\pi t) + 1.2\\cos(700\\pi t)$\u00a0A. Find which harmonic the second term is, and the period of $i(t)$. The harmonic number tells which limit applies: the size of the second term is compared with the limit for that harmonic.")],
        answer: [EX([
          ["Given", given3("$\\omega_1 = 100\\pi$\u00a0rad/s", "$\\omega_2 = 700\\pi$\u00a0rad/s")],
          ["Find", "the harmonic number $k$ of the second term, and $T_0$"],
          ["Model", eq("$f = \\omega/(2\\pi)$"), eq("$k = f/f_0$"), eq("$T_0 = 1/f_0$")],
          ["Solve", eq("$f_1 = 100\\pi/(2\\pi) = 50$\u00a0Hz"), eq("$f_2 = 700\\pi/(2\\pi) = 350$\u00a0Hz"), eq("$f_0 = 50$\u00a0Hz") + note(", because 350\u00a0Hz is $7 \\times 50$\u00a0Hz")],
        ])] },

      { kind: "practice", part: P1, title: "Practice: find the harmonic number (2)",
        top: [T("Find $k$ and $T_0$ of $i(t) = 4\\cos(100\\pi t) + 1.2\\cos(700\\pi t)$\u00a0A.")],
        answer: [EX([
          ["Solve", eq("$k = f_2/f_0 = 350/50 = 7$"), note("So the second term is the 7th harmonic."), eq("$T_0 = 1/f_0 = 1/50 = 0.02$\u00a0s $= 20$\u00a0ms")],
          ["Check", eq("$\\omega_2 T_0 = 700\\pi \\times 0.02 = 14\\pi$"), note("That is 7 turns. The current is compared with the limit for the 7th harmonic.")],
        ], { start: 4 })] },

      /* ---------------- 2. Time operations ---------------- */
      { kind: "concept", part: P2, title: "Why we change signals in time",
        blocks: [
          T("In practice, a signal often arrives later than it was sent. A recorded signal can also be played backwards, faster or slower. Here are three cases from practice."),
          L([
            "An echo is a copy of a signal that arrives later. A surge on a line also reaches the far end later. It needs about 1\u00a0ms to travel 300\u00a0km.",
            "A recording can be played backwards. Then the end of the signal comes first.",
            "A fault recorder can play a record faster or slower. A slow playback lets an engineer study a fast event.",
          ]),
          T("Three time operations describe these cases: the time shift, the time reversal and the time scaling. Scaling makes a signal shorter or longer. The operations change only the time axis. The values of the signal stay the same."),
        ] },

      { kind: "visual", part: P2, title: "The test pulse x(t)",
        blocks: [
          T("Most examples in this part use one pulse $x(t)$. It is 0 before $t = 0$. At $t = 0$ it jumps to 1. Then it falls in a straight line to 0 at $t = 2$\u00a0s, and it stays 0 after that."),
          N("The <b>key points</b> of $x(t)$ are the jump at $t = 0$, with the value 1, and the corner at $t = 2$\u00a0s, with the value 0. To draw a changed signal, we move these key points.", "key"),
          W("fnplot", { w: 900, h: 240, x: [-3, 5], y: [-0.2, 1.4], xticks: [-3, -2, -1, 0, 1, 2, 3, 4, 5], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 16, b: 40 },
            curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "s1" }], dots: [[0, 1, "f1 s1"], [2, 0, "f1 s1"]],
            labels: [[-0.15, 1, "jump at $t = 0$", "r"], [2.15, 0.12, "corner at $t = 2$\u00a0s", "bl"], [1.1, 0.6, "$x(t)$", "bl", "c1"]] }),
        ] },

      { kind: "visual", part: P2, title: "Time shift: x(t − t0)",
        blocks: [
          T("Dashed: the pulse $x(t)$. Solid: $x(t - t_0)$ with $t_0 = 1.5$\u00a0s. The pulse moves $t_0$ to the right, which is a delay. A negative $t_0$ moves it to the left, which is an advance."),
          W("timeOps", { start: "shift", fixed: true }),
        ] },

      { kind: "visual", part: P2, title: "Time reversal: x(−t)",
        blocks: [
          T("Dashed: $x(t)$. Solid: $x(-t)$, the pulse reflected about $t = 0$. What $x(t)$ does at $t = 1$\u00a0s, $x(-t)$ does at $t = -1$\u00a0s."),
          W("timeOps", { start: "rev", fixed: true }),
        ] },

      { kind: "visual", part: P2, title: "Time scaling: x(at)",
        blocks: [
          T("Dashed: the pulse $x(t)$. Solid: $x(2t)$, the pulse made 2 times shorter (compressed by a factor of 2), like a recording played at two times the speed. For $a > 0$, $x(at)$ is $a$ times shorter when $a > 1$, and longer when $a < 1$. The pulse is 2\u00a0s long, so the new width is $2\\text{ s}/a$."),
          W("fnplot", { w: 1120, h: 340, x: [-5, 5], y: [-0.2, 1.4], xticks: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 24, b: 44 },
            curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = 2 * t; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }, { f: () => 1.15, x: [0, 1], n: 2, cls: "s2" }],
            dots: [[0, 1.15, "f2 s2"], [1, 1.15, "f2 s2"]], labels: [[0.5, 1.2, "new width $= 2\\text{ s}/a = 1$\u00a0s", "b", "c2"]] }),
        ] },

      { kind: "visual", part: P2, title: "The three operations together",
        blocks: [
          T("Each row shows one operation. Dashed: $x(t)$. Solid: $x(t - 1.5)$, $x(-t)$ and $x(2t)$."),
          W("timeOps", { all: true }),
        ] },

      { kind: "visual", part: P2, title: "Try the time operations",
        blocks: [
          T("The buttons and the slider work on the website only."),
          W("timeOps", { start: "shift" }),
        ] },

      { kind: "concept", part: P2, title: "The new time of a key point",
        blocks: [
          T("Look at $y(t) = x(t - 2)$. At $t = 2$\u00a0s, $y(2) = x(2 - 2) = x(0) = 1$. So the value that $x$ has at $t = 0$ appears in $y$ at $t = 2$\u00a0s."),
          T("In general, a key point of $x(t)$ at the old time $t_k$ appears in $y(t)$ at the time where the bracket (the expression inside $x(\\ )$) is equal to $t_k$."),
          TB(["Operation", "$y(t)$", "Bracket $= t_k$", "New time"], [
            ["shift", "$x(t - t_0)$", "$t - t_0 = t_k$", "$t = t_k + t_0$"],
            ["reversal", "$x(-t)$", "$-t = t_k$", "$t = -t_k$"],
            ["scaling", "$x(at)$", "$at = t_k$", "$t = t_k/a$"],
          ], { widths: [220, 260, 300, null], full: true }),
          N("The value of each key point does not change. Only its time changes.", "key"),
        ] },

      { kind: "concept", part: P2, title: "How to draw a time operation",
        blocks: [L([
          "Mark the key points of $x(t)$: its jumps and its corners. For our pulse, they are at $t = 0$ and $t = 2$\u00a0s.",
          "Find the new time of each key point. For a shift, add $t_0$. For a reversal, change the sign. For a scaling, divide by $a$.",
          "Mark each key point at its new time, with its old value.",
          "Join the points in the same way as in $x(t)$. A jump stays a jump, and a straight line stays a straight line.",
          "Check one point. Put its new time into the bracket of $y(t)$. The result must be its old time.",
        ], { ordered: true })] },

      { kind: "example", part: P2, title: "Example: an echo, x(t − 2) (1)",
        top: [T("An echo of the pulse $x(t)$ arrives 2\u00a0s later. Draw the echo $y(t) = x(t - 2)$.")],
        blocks: [EX([
          ["Given", given3("$y(t) = x(t - 2)$", "$t_0 = 2$\u00a0s"),
            W("fnplot", { w: 600, h: 150, x: [-1, 3], y: [-0.2, 1.3], xticks: [0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 }, curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "s1" }], dots: [[0, 1, "f1 s1"], [2, 0, "f1 s1"]], labels: [[1.1, 0.6, "$x(t)$", "bl", "c1"]] })],
          ["Find", "the drawing of $y(t)$"],
          ["Model", eq("shift: new time $= t_k + t_0$")],
          ["Solve", note("Here $t_0 = 2$\u00a0s $> 0$, so the pulse moves 2\u00a0s to the right. This is a delay.")],
        ])] },

      { kind: "example", part: P2, title: "Example: an echo, x(t − 2) (2)",
        top: [T("Draw the echo $y(t) = x(t - 2)$.")],
        blocks: [EX([
          ["Solve", eq("The jump at $t_k = 0$ moves to $0 + 2 = 2$\u00a0s."), eq("The corner at $t_k = 2$\u00a0s moves to $2 + 2 = 4$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-1, 5], y: [-0.2, 1.7], xticks: [0, 2, 4], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = t - 2; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[2, 1, "f1 s1"], [4, 0, "f1 s1"]], labels: [[5, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(2) = x(2 - 2) = x(0) = 1$"), note("The echo has the same shape as $x(t)$. It starts 2\u00a0s later.")],
        ], { start: 4 })] },

      { kind: "example", part: P2, title: "Example: an advance, x(t + 1) (1)",
        top: [T("Draw $y(t) = x(t + 1)$. Say whether it is a delay or an advance.")],
        blocks: [EX([
          ["Given", given3("$y(t) = x(t + 1)$"),
            W("fnplot", { w: 600, h: 150, x: [-1, 3], y: [-0.2, 1.3], xticks: [0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 }, curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "s1" }], dots: [[0, 1, "f1 s1"], [2, 0, "f1 s1"]], labels: [[1.1, 0.6, "$x(t)$", "bl", "c1"]] })],
          ["Find", "the drawing of $y(t)$, and whether it is a delay or an advance"],
          ["Model", eq("shift: new time $= t_k + t_0$")],
          ["Solve", eq("$t + 1 = t - (-1)$, so $t_0 = -1$\u00a0s"), note("Here $t_0 < 0$, so the pulse moves to the left. This is an advance.")],
        ])] },

      { kind: "example", part: P2, title: "Example: an advance, x(t + 1) (2)",
        top: [T("Draw $y(t) = x(t + 1)$.")],
        blocks: [EX([
          ["Solve", eq("The jump at $t_k = 0$ moves to $0 + (-1) = -1$\u00a0s."), eq("The corner at $t_k = 2$\u00a0s moves to $2 + (-1) = 1$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-2, 3], y: [-0.2, 1.7], xticks: [-1, 0, 1, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = t + 1; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[-1, 1, "f1 s1"], [1, 0, "f1 s1"]], labels: [[3, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(-1) = x(-1 + 1) = x(0) = 1$"), note("$y(t)$ happens 1\u00a0s earlier than $x(t)$. It is an advance.")],
        ], { start: 4 })] },

      { kind: "example", part: P2, title: "Example: a reversed recording, x(−t) (1)",
        top: [T("A recording of the pulse $x(t)$ is played backwards. Draw $y(t) = x(-t)$.")],
        blocks: [EX([
          ["Given", given3("$y(t) = x(-t)$"),
            W("fnplot", { w: 600, h: 150, x: [-1, 3], y: [-0.2, 1.3], xticks: [0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 }, curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "s1" }], dots: [[0, 1, "f1 s1"], [2, 0, "f1 s1"]], labels: [[1.1, 0.6, "$x(t)$", "bl", "c1"]] })],
          ["Find", "the drawing of $y(t)$"],
          ["Model", eq("reversal: new time $= -t_k$")],
          ["Solve", note("Each key point moves to the mirror side of $t = 0$.")],
        ])] },

      { kind: "example", part: P2, title: "Example: a reversed recording, x(−t) (2)",
        top: [T("Draw $y(t) = x(-t)$, the pulse played backwards.")],
        blocks: [EX([
          ["Solve", eq("The jump at $t_k = 0$ stays at $-0 = 0$."), eq("The corner at $t_k = 2$\u00a0s moves to $-2$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-3, 3], y: [-0.2, 1.7], xticks: [-2, 0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = -t; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[0, 1, "f1 s1"], [-2, 0, "f1 s1"]], labels: [[3, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(-2) = x(-(-2)) = x(2) = 0$"), note("The reversed pulse rises slowly and ends with a sudden drop.")],
        ], { start: 4 })] },

      { kind: "example", part: P2, title: "Example: a faster playback, x(2t) (1)",
        top: [T("A recording of the pulse $x(t)$ is played at two times the speed. Draw $y(t) = x(2t)$.")],
        blocks: [EX([
          ["Given", given3("$y(t) = x(2t)$", "$a = 2$"),
            W("fnplot", { w: 600, h: 150, x: [-1, 3], y: [-0.2, 1.3], xticks: [0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 }, curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "s1" }], dots: [[0, 1, "f1 s1"], [2, 0, "f1 s1"]], labels: [[1.1, 0.6, "$x(t)$", "bl", "c1"]] })],
          ["Find", "the drawing of $y(t)$"],
          ["Model", eq("scaling: new time $= t_k/a$")],
          ["Solve", note("Here $a = 2 > 1$, so the pulse becomes 2 times shorter.")],
        ])] },

      { kind: "example", part: P2, title: "Example: a faster playback, x(2t) (2)",
        top: [T("Draw $y(t) = x(2t)$, the pulse played at two times the speed.")],
        blocks: [EX([
          ["Solve", eq("The jump at $t_k = 0$ stays at $0/2 = 0$."), eq("The corner at $t_k = 2$\u00a0s moves to $2/2 = 1$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-1, 3], y: [-0.2, 1.7], xticks: [0, 1, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = 2 * t; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[0, 1, "f1 s1"], [1, 0, "f1 s1"]], labels: [[3, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(1) = x(2 \\times 1) = x(2) = 0$"), note("A faster playback makes the pulse 2 times shorter: 1\u00a0s instead of 2\u00a0s.")],
        ], { start: 4 })] },

      { kind: "example", part: P2, title: "Example: a slower playback, x(t/2) (1)",
        top: [T("A recording of the pulse $x(t)$ is played at half speed. Draw $y(t) = x(t/2)$.")],
        blocks: [EX([
          ["Given", given3("$y(t) = x(t/2)$", "$a = 1/2 = 0.5$"),
            W("fnplot", { w: 600, h: 150, x: [-1, 3], y: [-0.2, 1.3], xticks: [0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 }, curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "s1" }], dots: [[0, 1, "f1 s1"], [2, 0, "f1 s1"]], labels: [[1.1, 0.6, "$x(t)$", "bl", "c1"]] })],
          ["Find", "the drawing of $y(t)$"],
          ["Model", eq("scaling: new time $= t_k/a$")],
          ["Solve", note("Here $a = 0.5 < 1$, so the pulse becomes $1/a = 2$ times longer.")],
        ])] },

      { kind: "example", part: P2, title: "Example: a slower playback, x(t/2) (2)",
        top: [T("Draw $y(t) = x(t/2)$, the pulse played at half speed.")],
        blocks: [EX([
          ["Solve", eq("The jump at $t_k = 0$ stays at $0/0.5 = 0$."), eq("The corner at $t_k = 2$\u00a0s moves to $2/0.5 = 4$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-1, 5], y: [-0.2, 1.7], xticks: [0, 2, 4], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = t / 2; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[0, 1, "f1 s1"], [4, 0, "f1 s1"]], labels: [[5, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(4) = x(4/2) = x(2) = 0$"), note("The pulse is now 2 times longer, 4\u00a0s, so a fast event is easier to study.")],
        ], { start: 4 })] },

      { kind: "example", part: P2, title: "Example: a pulse away from t = 0 (1)",
        top: [T("$x(t)$ is a pulse of 2\u00a0V from $t = 1$\u00a0s to $t = 3$\u00a0s. Draw $y_1(t) = x(-t)$ and $y_2(t) = x(2t)$.")],
        blocks: [EX([
          ["Given", given3("$x(t) = 2$\u00a0V for $1 < t < 3$\u00a0s", "$x(t) = 0$ elsewhere"),
            W("fnplot", { w: 600, h: 150, x: [-1, 4], y: [-0.4, 3], xticks: [0, 1, 3], yticks: [0, [2, "2\u00a0V"]], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t > 1 && t < 3 ? 2 : 0), cls: "s1" }], dots: [[1, 2, "f1 s1"], [3, 2, "f1 s1"]], labels: [[3.15, 1, "$x(t)$", "l", "c1"]] })],
          ["Find", "the drawings of $y_1(t)$ and $y_2(t)$"],
          ["Model", eq("reversal: new time $= -t_k$"), eq("scaling: new time $= t_k/a$")],
          ["Solve", note("The key points are the two jumps, at $t_k = 1$\u00a0s and $t_k = 3$\u00a0s."), note("They are not at $t = 0$, so both operations move them.")],
        ])] },

      { kind: "example", part: P2, title: "Example: a pulse away from t = 0 (2)",
        top: [T("Draw $y_1(t) = x(-t)$, the 2\u00a0V pulse played backwards.")],
        blocks: [EX([
          ["Solve", eq("The jump at $t_k = 1$\u00a0s moves to $-1$\u00a0s."), eq("The jump at $t_k = 3$\u00a0s moves to $-3$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-4, 4], y: [-0.4, 3.3], xticks: [-3, -1, 0, 1, 3], yticks: [0, [2, "2\u00a0V"]], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t > 1 && t < 3 ? 2 : 0), cls: "sd pl-dash" }, { f: (t) => (-t > 1 && -t < 3 ? 2 : 0), cls: "s1" }],
              dots: [[-1, 2, "f1 s1"], [-3, 2, "f1 s1"]], labels: [[4, 3.25, "dashed: $x(t)$, solid: $y_1(t)$", "tr"]] })],
          ["Check", eq("$y_1(-2) = x(-(-2)) = x(2) = 2$\u00a0V"), note("The pulse now lies from $-3$\u00a0s to $-1$\u00a0s, on the other side of $t = 0$.")],
        ], { start: 4 })] },

      { kind: "example", part: P2, title: "Example: a pulse away from t = 0 (3)",
        top: [T("Draw $y_2(t) = x(2t)$, the 2\u00a0V pulse played at two times the speed.")],
        blocks: [EX([
          ["Solve", eq("The jump at $t_k = 1$\u00a0s moves to $1/2 = 0.5$\u00a0s."), eq("The jump at $t_k = 3$\u00a0s moves to $3/2 = 1.5$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-1, 4], y: [-0.4, 3.3], xticks: [0, 0.5, 1, 1.5, 3], yticks: [0, [2, "2\u00a0V"]], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t > 1 && t < 3 ? 2 : 0), cls: "sd pl-dash" }, { f: (t) => (2 * t > 1 && 2 * t < 3 ? 2 : 0), cls: "s1" }],
              dots: [[0.5, 2, "f1 s1"], [1.5, 2, "f1 s1"]], labels: [[4, 3.25, "dashed: $x(t)$, solid: $y_2(t)$", "tr"]] })],
          ["Check", eq("$y_2(1) = x(2 \\times 1) = x(2) = 2$\u00a0V"), note("The pulse is 2 times shorter, 1\u00a0s long. Its start also moved, from 1\u00a0s to 0.5\u00a0s.")],
        ], { start: 4 })] },

      { kind: "visual", part: P2, title: "Shift, scaling and reversal in one signal",
        blocks: [
          T("A record played backwards at two times the speed, and 2\u00a0s later, is $x(-2t + 4)$. The rows draw it in three steps: 2 times shorter, reflected about $t = 0$, and moved 2\u00a0s to the right. Dashed: the step before. Here $|a|$ is the size of $a$ without its sign."),
          W("timeOps", { combo: true }),
        ] },

      { kind: "concept", part: P2, title: "Rearrange first: x(a(t − t0))",
        blocks: [
          T("Suppose a record is played at two times the speed and starts 2\u00a0s later. Played at two times the speed, the record is $x(2t)$. Starting 2\u00a0s later replaces every $t$ by $t - 2$, so the signal is $x(2(t - 2)) = x(2t - 4)$."),
          T("To read a bracket $at + b$, take $a$ out of it first:"),
          M("at + b = a(t + b/a) = a(t - t_0), \\qquad t_0 = -b/a"),
          T("Example: $2t - 4 = 2(t - 2)$, so $t_0 = 2$\u00a0s."),
          N("So $x(at + b) = x(a(t - t_0))$. Now $a$ and $t_0$ can be read separately.", "key"),
        ] },

      { kind: "concept", part: P2, title: "Reading the three parts of x(a(t − t0))",
        blocks: [
          TB(["Part", "Value", "The signal is"], [
            ["$|a|$", "$|a| > 1$ or $|a| < 1$", "$|a|$ times shorter, or $1/|a|$ times longer"],
            ["sign of $a$", "$a < 0$", "reflected about $t = 0$"],
            ["$t_0$", "$t_0 > 0$ or $t_0 < 0$", "delayed or advanced by $|t_0|$"],
          ], { widths: [200, 330, null], full: true }),
          N("First make the pulse shorter or longer, and reflect it when $a < 0$. Do both about $t = 0$. Then shift the pulse by $t_0$.", "key"),
        ] },

      { kind: "concept", part: P2, title: "Four expressions rearranged",
        blocks: [
          T("Each expression is rearranged into the form $x(a(t - t_0))$, and then read."),
          TB(["Expression", "Rearranged", "Read"], [
            ["$x(2t - 4)$", "$x(2(t - 2))$", "2 times shorter, delay 2\u00a0s"],
            ["$x(-t + 3)$", "$x(-(t - 3))$", "reflect, delay 3\u00a0s"],
            ["$x(t/2 + 1)$", "$x(0.5(t + 2))$", "2 times longer, advance 2\u00a0s"],
            ["$x(-2t + 4)$", "$x(-2(t - 2))$", "2 times shorter, reflect, delay 2\u00a0s"],
          ], { widths: [260, 320, null], full: true }),
          N("A common mistake: $x(2t - 4)$ is $x(2t)$ delayed by 2\u00a0s, not by 4\u00a0s. The shift is $t_0 = -b/a = 4/2 = 2$\u00a0s.", "key"),
        ] },

      { kind: "concept", part: P2, title: "The new time with two operations",
        blocks: [
          T("A key point at the old time $t_k$ appears where the bracket is equal to $t_k$:"),
          M("a(t - t_0) = t_k \\;\\Rightarrow\\; t - t_0 = t_k/a \\;\\Rightarrow\\; t = t_k/a + t_0"),
          L([
            "First divide $t_k$ by $a$. This makes the pulse shorter or longer, and it reflects the pulse when $a < 0$.",
            "Then add $t_0$. This shifts the pulse.",
          ]),
          T("Example: $x(-2t + 4) = x(-2(t - 2))$, so $a = -2$ and $t_0 = 2$\u00a0s."),
          TB(["Key point", "$t_k$", "$t_k/a$", "$t_k/a + t_0$"], [
            ["jump", "0", "$0/(-2) = 0$", "$0 + 2 = 2$\u00a0s"],
            ["corner", "2\u00a0s", "$2/(-2) = -1$\u00a0s", "$-1 + 2 = 1$\u00a0s"],
          ], { widths: [240, 160, 300, null], full: true }),
        ] },

      { kind: "concept", part: P2, title: "How to draw x(at + b)",
        blocks: [L([
          "Rearrange: write $x(at + b)$ as $x(a(t - t_0))$, with $t_0 = -b/a$.",
          "Read the parts: $|a|$ tells how many times shorter or longer the pulse becomes, the sign of $a$ tells whether it is reflected, and $t_0$ gives the shift.",
          "For each key point, divide the old time $t_k$ by $a$.",
          "Add $t_0$ to each result. This gives the new time $t_k/a + t_0$.",
          "Mark each key point at its new time, with its old value. Join the points as in $x(t)$.",
          "Check one point: put its new time into $at + b$. The result must be its old time $t_k$.",
        ], { ordered: true })] },

      { kind: "example", part: P2, title: "Example: x(2t − 4) (1)",
        top: [T("A record of the pulse is played at two times the speed and starts 2\u00a0s later. Draw $y(t) = x(2t - 4)$. Find when the new pulse starts and how long it lasts.")],
        blocks: [EX([
          ["Given", given3("$y(t) = x(2t - 4)$", "$a = 2$", "$b = -4$")],
          ["Find", "the drawing of $y(t)$, its start and its length"],
          ["Model", eq("$x(at + b) = x(a(t - t_0))$, with $t_0 = -b/a$"), eq("new time $= t_k/a + t_0$")],
          ["Solve", eq("$t_0 = -(-4)/2 = 2$\u00a0s"), eq("$y(t) = x(2(t - 2))$"), note("Make the pulse 2 times shorter first. Then delay it by 2\u00a0s.")],
        ])] },

      { kind: "example", part: P2, title: "Example: x(2t − 4) (2)",
        top: [T("Draw $y(t) = x(2t - 4) = x(2(t - 2))$.")],
        blocks: [EX([
          ["Solve", eq("The jump at $t_k = 0$ moves to $0/2 + 2 = 2$\u00a0s."), eq("The corner at $t_k = 2$\u00a0s moves to $2/2 + 2 = 3$\u00a0s."), eq("length $= 3 - 2 = 1$\u00a0s"),
            W("fnplot", { w: 900, h: 180, x: [-1, 4], y: [-0.2, 1.7], xticks: [0, 2, 3], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = 2 * t - 4; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[2, 1, "f1 s1"], [3, 0, "f1 s1"]], labels: [[4, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(3) = x(2 \\times 3 - 4) = x(2) = 0$"), note("The new pulse starts at 2\u00a0s and lasts 1\u00a0s.")],
        ], { start: 4 })] },

      { kind: "example", part: P2, title: "Example: x(−t + 3) (1)",
        top: [T("A record of the pulse is played backwards and 3\u00a0s later. Draw $y(t) = x(-t + 3)$. Find where the new pulse lies.")],
        blocks: [EX([
          ["Given", given3("$y(t) = x(-t + 3)$", "$a = -1$", "$b = 3$")],
          ["Find", "the drawing of $y(t)$, and where it lies"],
          ["Model", eq("$x(at + b) = x(a(t - t_0))$, with $t_0 = -b/a$"), eq("new time $= t_k/a + t_0$")],
          ["Solve", eq("$t_0 = -3/(-1) = 3$\u00a0s"), eq("$y(t) = x(-(t - 3))$"), note("Reflect the pulse about $t = 0$ first. Then delay it by 3\u00a0s.")],
        ])] },

      { kind: "example", part: P2, title: "Example: x(−t + 3) (2)",
        top: [T("Draw $y(t) = x(-t + 3) = x(-(t - 3))$.")],
        blocks: [EX([
          ["Solve", eq("The jump at $t_k = 0$ moves to $0/(-1) + 3 = 3$\u00a0s."), eq("The corner at $t_k = 2$\u00a0s moves to $2/(-1) + 3 = 1$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-1, 4], y: [-0.2, 1.7], xticks: [0, 1, 2, 3], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = -t + 3; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[3, 1, "f1 s1"], [1, 0, "f1 s1"]], labels: [[4, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(1) = x(-1 + 3) = x(2) = 0$"), note("The new pulse lies from 1\u00a0s to 3\u00a0s and drops at 3\u00a0s.")],
        ], { start: 4 })] },

      { kind: "example", part: P2, title: "Example: x(t/2 + 1) (1)",
        top: [T("A record of the pulse is played at half speed and 2\u00a0s earlier. Draw $y(t) = x(t/2 + 1)$. Find where the new pulse lies and how long it lasts.")],
        blocks: [EX([
          ["Given", given3("$y(t) = x(t/2 + 1)$", "$a = 0.5$", "$b = 1$")],
          ["Find", "the drawing of $y(t)$, where it lies and its length"],
          ["Model", eq("$x(at + b) = x(a(t - t_0))$, with $t_0 = -b/a$"), eq("new time $= t_k/a + t_0$")],
          ["Solve", eq("$t_0 = -1/0.5 = -2$\u00a0s"), eq("$y(t) = x(0.5(t + 2))$"), note("Make the pulse 2 times longer first. Then advance it by 2\u00a0s.")],
        ])] },

      { kind: "example", part: P2, title: "Example: x(t/2 + 1) (2)",
        top: [T("Draw $y(t) = x(t/2 + 1) = x(0.5(t + 2))$.")],
        blocks: [EX([
          ["Solve", eq("The jump at $t_k = 0$ moves to $0/0.5 + (-2) = -2$\u00a0s."), eq("The corner at $t_k = 2$\u00a0s moves to $2/0.5 + (-2) = 2$\u00a0s."), eq("length $= 2 - (-2) = 4$\u00a0s"),
            W("fnplot", { w: 900, h: 180, x: [-3, 3], y: [-0.2, 1.7], xticks: [-2, 0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = t / 2 + 1; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[-2, 1, "f1 s1"], [2, 0, "f1 s1"]], labels: [[3, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(2) = x(2/2 + 1) = x(2) = 0$"), note("The new pulse lies from $-2$\u00a0s to 2\u00a0s. It is 2 times longer.")],
        ], { start: 4 })] },

      { kind: "example", part: P2, title: "Example: x(−2t + 4) (1)",
        top: [T("A record of the pulse is played backwards at two times the speed, and 2\u00a0s later. Draw $y(t) = x(-2t + 4)$. Find where the new pulse lies.")],
        blocks: [EX([
          ["Given", given3("$y(t) = x(-2t + 4)$", "$a = -2$", "$b = 4$")],
          ["Find", "the drawing of $y(t)$, and where it lies"],
          ["Model", eq("$x(at + b) = x(a(t - t_0))$, with $t_0 = -b/a$"), eq("new time $= t_k/a + t_0$")],
          ["Solve", eq("$t_0 = -4/(-2) = 2$\u00a0s"), eq("$y(t) = x(-2(t - 2))$"), note("Make the pulse 2 times shorter and reflect it first. Then delay it by 2\u00a0s.")],
        ])] },

      { kind: "example", part: P2, title: "Example: x(−2t + 4) (2)",
        top: [T("Draw $y(t) = x(-2t + 4) = x(-2(t - 2))$.")],
        blocks: [EX([
          ["Solve", eq("The jump at $t_k = 0$ moves to $0/(-2) + 2 = 2$\u00a0s."), eq("The corner at $t_k = 2$\u00a0s moves to $2/(-2) + 2 = 1$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-1, 3], y: [-0.2, 1.7], xticks: [0, 1, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = -2 * t + 4; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[2, 1, "f1 s1"], [1, 0, "f1 s1"]], labels: [[3, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(1) = x(-2 \\times 1 + 4) = x(2) = 0$"), note("The new pulse lies from 1\u00a0s to 2\u00a0s, as in the three-step figure.")],
        ], { start: 4 })] },

      { kind: "practice", part: P2, title: "Practice: draw x(t + 3) (1)",
        top: [T("Draw $y(t) = x(t + 3)$ for the pulse $x(t)$ below. Say whether it is a delay or an advance."),
          W("fnplot", { w: 600, h: 150, x: [-1, 3], y: [-0.2, 1.3], xticks: [0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 }, curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "s1" }], dots: [[0, 1, "f1 s1"], [2, 0, "f1 s1"]], labels: [[1.1, 0.6, "$x(t)$", "bl", "c1"]] })],
        answer: [EX([
          ["Given", given3("$y(t) = x(t + 3)$")],
          ["Find", "the drawing of $y(t)$, and whether it is a delay or an advance"],
          ["Model", eq("shift: new time $= t_k + t_0$")],
          ["Solve", eq("$t + 3 = t - (-3)$, so $t_0 = -3$\u00a0s"), note("Here $t_0 < 0$, so the pulse moves to the left. This is an advance.")],
        ])] },

      { kind: "practice", part: P2, title: "Practice: draw x(t + 3) (2)",
        top: [T("Draw $y(t) = x(t + 3)$.")],
        answer: [EX([
          ["Solve", eq("The jump at $t_k = 0$ moves to $0 + (-3) = -3$\u00a0s."), eq("The corner at $t_k = 2$\u00a0s moves to $2 + (-3) = -1$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-4, 3], y: [-0.2, 1.7], xticks: [-3, -1, 0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = t + 3; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[-3, 1, "f1 s1"], [-1, 0, "f1 s1"]], labels: [[3, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(-3) = x(-3 + 3) = x(0) = 1$"), note("$y(t)$ happens 3\u00a0s earlier than $x(t)$. It is an advance of 3\u00a0s.")],
        ], { start: 4 })] },

      { kind: "practice", part: P2, title: "Practice: draw x(4t) (1)",
        top: [T("A record of the pulse $x(t)$ below is played at four times the speed. Draw $y(t) = x(4t)$."),
          W("fnplot", { w: 600, h: 150, x: [-1, 3], y: [-0.2, 1.3], xticks: [0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 }, curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "s1" }], dots: [[0, 1, "f1 s1"], [2, 0, "f1 s1"]], labels: [[1.1, 0.6, "$x(t)$", "bl", "c1"]] })],
        answer: [EX([
          ["Given", given3("$y(t) = x(4t)$", "$a = 4$")],
          ["Find", "the drawing of $y(t)$"],
          ["Model", eq("scaling: new time $= t_k/a$")],
          ["Solve", note("Here $a = 4 > 1$, so the pulse becomes 4 times shorter.")],
        ])] },

      { kind: "practice", part: P2, title: "Practice: draw x(4t) (2)",
        top: [T("Draw $y(t) = x(4t)$, the pulse played at four times the speed.")],
        answer: [EX([
          ["Solve", eq("The jump at $t_k = 0$ stays at $0/4 = 0$."), eq("The corner at $t_k = 2$\u00a0s moves to $2/4 = 0.5$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-1, 3], y: [-0.2, 1.7], xticks: [0, 0.5, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = 4 * t; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[0, 1, "f1 s1"], [0.5, 0, "f1 s1"]], labels: [[3, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(0.5) = x(4 \\times 0.5) = x(2) = 0$"), note("The pulse is now 4 times shorter, only 0.5\u00a0s long.")],
        ], { start: 4 })] },

      { kind: "practice", part: P2, title: "Practice: a triangle played faster (1)",
        top: [T("$x(t)$ is the triangle below. It rises from 0 at $t = 1$\u00a0s to 2\u00a0V at $t = 2$\u00a0s, and falls to 0 at $t = 4$\u00a0s. Draw $y(t) = x(2t)$."),
          W("fnplot", { w: 600, h: 150, x: [-1, 5], y: [-0.4, 3], xticks: [0, 1, 2, 4], yticks: [0, [2, "2\u00a0V"]], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 80, t: 12, b: 40 },
            curves: [{ f: (t) => (t > 1 && t <= 2 ? 2 * (t - 1) : t > 2 && t < 4 ? 4 - t : 0), cls: "s1" }], dots: [[1, 0, "f1 s1"], [2, 2, "f1 s1"], [4, 0, "f1 s1"]], labels: [[3.2, 1.6, "$x(t)$", "bl", "c1"]] })],
        answer: [EX([
          ["Given", given3("key points: $t_k = 1, 2, 4$\u00a0s", "values: 0, 2\u00a0V, 0", "$a = 2$")],
          ["Find", "the drawing of $y(t)$"],
          ["Model", eq("scaling: new time $= t_k/a$")],
          ["Solve", note("Here $a = 2 > 1$, so the triangle becomes 2 times shorter.")],
        ])] },

      { kind: "practice", part: P2, title: "Practice: a triangle played faster (2)",
        top: [T("Draw $y(t) = x(2t)$ for the triangle $x(t)$.")],
        answer: [EX([
          ["Solve", eq("The start at $t_k = 1$\u00a0s moves to $1/2 = 0.5$\u00a0s."), eq("The peak at $t_k = 2$\u00a0s moves to $2/2 = 1$\u00a0s."), eq("The end at $t_k = 4$\u00a0s moves to $4/2 = 2$\u00a0s."),
            W("fnplot", { w: 900, h: 190, x: [-1, 5], y: [-0.4, 3.3], xticks: [0, 0.5, 1, 2, 4], yticks: [0, [2, "2\u00a0V"]], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t > 1 && t <= 2 ? 2 * (t - 1) : t > 2 && t < 4 ? 4 - t : 0), cls: "sd pl-dash" }, { f: (t) => { const u = 2 * t; return u > 1 && u <= 2 ? 2 * (u - 1) : u > 2 && u < 4 ? 4 - u : 0; }, cls: "s1" }],
              dots: [[0.5, 0, "f1 s1"], [1, 2, "f1 s1"], [2, 0, "f1 s1"]], labels: [[5, 3.25, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(1) = x(2 \\times 1) = x(2) = 2$\u00a0V"), note("The triangle now lies from 0.5\u00a0s to 2\u00a0s. It is 2 times shorter.")],
        ], { start: 4 })] },

      { kind: "practice", part: P2, title: "Practice: draw x(3t − 6) (1)",
        top: [T("Draw $y(t) = x(3t - 6)$ for the test pulse $x(t)$ below. Find where the new pulse lies and how long it lasts."),
          W("fnplot", { w: 600, h: 150, x: [-1, 3], y: [-0.2, 1.3], xticks: [0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 }, curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "s1" }], dots: [[0, 1, "f1 s1"], [2, 0, "f1 s1"]], labels: [[1.1, 0.6, "$x(t)$", "bl", "c1"]] })],
        answer: [EX([
          ["Given", given3("$y(t) = x(3t - 6)$", "$a = 3$", "$b = -6$")],
          ["Find", "the drawing of $y(t)$, where it lies and its length"],
          ["Model", eq("$x(at + b) = x(a(t - t_0))$, with $t_0 = -b/a$"), eq("new time $= t_k/a + t_0$")],
        ])] },

      { kind: "practice", part: P2, title: "Practice: draw x(3t − 6) (2)",
        top: [T("Rearrange $y(t) = x(3t - 6)$ before you draw it.")],
        answer: [EX([
          ["Solve", eq("$t_0 = -(-6)/3 = 2$\u00a0s"), eq("$y(t) = x(3(t - 2))$"), note("Make the pulse 3 times shorter first. Then delay it by 2\u00a0s.")],
        ], { start: 4 })] },

      { kind: "practice", part: P2, title: "Practice: draw x(3t − 6) (3)",
        top: [T("Draw $y(t) = x(3t - 6) = x(3(t - 2))$.")],
        answer: [EX([
          ["Solve", eq("The jump at $t_k = 0$ moves to $0/3 + 2 = 2$\u00a0s."), eq("The corner at $t_k = 2$\u00a0s moves to $2/3 + 2 = 8/3$\u00a0s $\\approx 2.67$\u00a0s."), eq("length $= 8/3 - 2 = 2/3$\u00a0s $\\approx 0.67$\u00a0s"),
            W("fnplot", { w: 900, h: 180, x: [-1, 4], y: [-0.2, 1.7], xticks: [0, 2, [8 / 3, "2.67"]], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = 3 * t - 6; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[2, 1, "f1 s1"], [8 / 3, 0, "f1 s1"]], labels: [[4, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(8/3) = x(3 \\times 8/3 - 6) = x(2) = 0$"), note("The new pulse lies from 2\u00a0s to 2.67\u00a0s.")],
        ], { start: 4 })] },

      { kind: "practice", part: P2, title: "Practice: draw x(−t/2 + 1) (1)",
        top: [T("Draw $y(t) = x(-t/2 + 1)$ for the test pulse $x(t)$ below. Find where the new pulse lies."),
          W("fnplot", { w: 600, h: 150, x: [-1, 3], y: [-0.2, 1.3], xticks: [0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 }, curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "s1" }], dots: [[0, 1, "f1 s1"], [2, 0, "f1 s1"]], labels: [[1.1, 0.6, "$x(t)$", "bl", "c1"]] })],
        answer: [EX([
          ["Given", given3("$y(t) = x(-t/2 + 1)$", "$a = -0.5$", "$b = 1$")],
          ["Find", "the drawing of $y(t)$, and where it lies"],
          ["Model", eq("$x(at + b) = x(a(t - t_0))$, with $t_0 = -b/a$"), eq("new time $= t_k/a + t_0$")],
        ])] },

      { kind: "practice", part: P2, title: "Practice: draw x(−t/2 + 1) (2)",
        top: [T("Rearrange $y(t) = x(-t/2 + 1)$ before you draw it.")],
        answer: [EX([
          ["Solve", eq("$t_0 = -1/(-0.5) = 2$\u00a0s"), eq("$y(t) = x(-0.5(t - 2))$"), note("Make the pulse 2 times longer and reflect it first. Then delay it by 2\u00a0s.")],
        ], { start: 4 })] },

      { kind: "practice", part: P2, title: "Practice: draw x(−t/2 + 1) (3)",
        top: [T("Draw $y(t) = x(-t/2 + 1) = x(-0.5(t - 2))$.")],
        answer: [EX([
          ["Solve", eq("The jump at $t_k = 0$ moves to $0/(-0.5) + 2 = 2$\u00a0s."), eq("The corner at $t_k = 2$\u00a0s moves to $2/(-0.5) + 2 = -2$\u00a0s."),
            W("fnplot", { w: 900, h: 200, x: [-3, 3], y: [-0.2, 1.7], xticks: [-2, 0, 2], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = -t / 2 + 1; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[2, 1, "f1 s1"], [-2, 0, "f1 s1"]], labels: [[3, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(-2) = x(-(-2)/2 + 1) = x(2) = 0$"), note("The new pulse lies from $-2$\u00a0s to 2\u00a0s and drops at 2\u00a0s.")],
        ], { start: 4 })] },

      /* ---------------- 3. Sinusoids ---------------- */
      { kind: "concept", part: P3, title: "The sinusoid",
        blocks: [
          T("A sinusoid is a wave with the shape of a cosine. Its function is"),
          M("x(t) = A\\cos(2\\pi f t + \\phi)"),
          W("fnplot", { w: 1000, h: 270, x: [0, 45], y: [-360, 560], xticks: [0, 10, 20, 30, 40], yticks: [-325, 0, 325], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$v$ (V)", xaxis: "zero", pad: { l: 80, r: 160, t: 16, b: 44 },
            curves: [{ f: (t) => 325 * Math.cos(0.1 * Math.PI * t), cls: "s1" }, { f: () => 420, x: [20, 40], n: 2, cls: "s2" }],
            hlines: [[325, "sd pl-dash"]], vlines: [[20, "sd pl-dash"], [40, "sd pl-dash"]],
            labels: [[30, 420, "one period $T = 20$\u00a0ms", "b", "c2"], [45, 325, "$A = 325$\u00a0V", "l", "c2"]] }),
          L([
            "$A$ is the <b>amplitude</b>, the peak value. $f$ is the <b>frequency</b> in hertz (Hz).",
            "$T = 1/f$ is the <b>period</b>. $\\phi$ is the <b>phase</b>: it tells where the peaks are in time.",
            "The figure shows the mains voltage $v(t) = 325\\cos(2\\pi \\cdot 50t)$\u00a0V. Its phase is $0^\\circ$, so a peak is at $t = 0$.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Why sinusoids matter",
        blocks: [
          L([
            "The mains voltage is a sinusoid. Its frequency is 50\u00a0Hz, and its peak is about 325\u00a0V.",
            "The three phase voltages of the mains have the same $A$ and the same $f$. Only their phases differ: $0^\\circ$, $-120^\\circ$ and $+120^\\circ$.",
            "A radio station sends its message on a sinusoid called the <b>carrier</b>. An FM station uses a carrier near 100\u00a0MHz.",
            "The current of a rectifier holds sinusoids at 50\u00a0Hz and at harmonics, such as 250\u00a0Hz and 350\u00a0Hz.",
            "A <b>spectrum</b> (Part 4) shows a signal as a set of sinusoids. To read a spectrum, we must first read one sinusoid.",
          ]),
          N("Three numbers describe a sinusoid fully: the amplitude $A$, the frequency $f$ and the phase $\\phi$.", "key"),
        ] },

      { kind: "concept", part: P3, title: "Angular frequency and the unit of phase",
        blocks: [
          L([
            "$\\omega = 2\\pi f$ is the <b>angular frequency</b> in rad/s. So $f = \\omega/2\\pi$.",
            "The sinusoid is also written $x(t) = A\\cos(\\omega t + \\phi)$. As in Part 1, $\\omega$ is the number in front of $t$.",
            "One full turn is $360^\\circ$, or $2\\pi$\u00a0rad. So $\\pi$\u00a0rad $= 180^\\circ$, and 1\u00a0rad $= 180^\\circ/\\pi$.",
            "Adding or removing $360^\\circ$ gives the same cosine. We keep the phase between $-180^\\circ$ and $180^\\circ$.",
          ]),
          TB(["Radians", "$\\pi/6$", "$\\pi/4$", "$\\pi/3$", "$\\pi/2$", "$\\pi$"], [
            ["Degrees", "$30^\\circ$", "$45^\\circ$", "$60^\\circ$", "$90^\\circ$", "$180^\\circ$"],
          ], { center: [1, 2, 3, 4, 5] }),
          N("In $\\cos(100\\pi t - 90^\\circ)$, the part $100\\pi t$ is in radians and the phase is in degrees. To find a value, first change the phase to radians, or change $100\\pi t$ to degrees. Then add the two parts.", "key"),
        ] },

      { kind: "visual", part: P3, title: "Amplitude, frequency and phase",
        blocks: [
          T("Solid: $1.5\\cos(2\\pi f t + \\phi)$ with $f = 1$\u00a0kHz and $\\phi = -90^\\circ$. Dashed: the same wave with $\\phi = 0$. The negative phase moves every peak later."),
          W("fnplot", { w: 1000, h: 300, x: [0, 2], y: [-2, 2.7], xticks: [0, [0.25, "0.25"], 0.5, 1, [1.25, "1.25"], 1.5, 2], yticks: [-1.5, 0, 1.5], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 44 },
            curves: [{ f: (t) => 1.5 * Math.cos(2 * Math.PI * t), cls: "sd pl-dash" }, { f: (t) => 1.5 * Math.cos(2 * Math.PI * t - Math.PI / 2), cls: "s1" }, { f: () => 2.05, x: [0.25, 1.25], n: 2, cls: "s2" }, { f: () => 1.75, x: [0, 0.25], n: 2, cls: "s2" }],
            stems: [{ x: [0.25, 1.25], y: [1.5, 1.5], cls: "2" }],
            labels: [[0.75, 2.05, "$T = 1$\u00a0ms", "b", "c2"], [0.125, 1.75, "$t_0$", "b", "c2"]] }),
          T("$T = 1$\u00a0ms. The first peak is at $t_0 = 0.25$\u00a0ms. The next slide shows why $\\phi = -360^\\circ \\times t_0/T = -90^\\circ$."),
        ] },

      { kind: "concept", part: P3, title: "Reading the phase from a graph",
        blocks: [
          L([
            "When $\\phi = 0$, a peak is at $t = 0$.",
            "A negative phase moves every peak later. A positive phase moves every peak earlier.",
            "Read $t_0$, the time of the first peak at or after $t = 0$. The peak is late by $t_0/T$ of one period.",
            "One period is $360^\\circ$. So the phase is",
          ]),
          M("\\phi = -360^\\circ \\times \\frac{t_0}{T}"),
          N("Example: $T = 20$\u00a0ms and $t_0 = 5$\u00a0ms. The peak is late by $5/20$, a quarter of a period, so $\\phi = -90^\\circ$.", "key"),
          T("If $\\phi$ is less than $-180^\\circ$, add $360^\\circ$. Example: $t_0/T = 3/4$ gives $-270^\\circ$, and $-270^\\circ + 360^\\circ = 90^\\circ$."),
        ] },

      { kind: "concept", part: P3, title: "How to read a sinusoid",
        blocks: [
          T("<b>From an equation</b> $x(t) = A\\cos(\\omega t + \\phi)$:"),
          L([
            "Read $A$, the number in front of cos.",
            "Read $\\omega$, the number in front of $t$. Then $f = \\omega/2\\pi$ and $T = 1/f$.",
            "Read $\\phi$. If it is in radians, multiply it by $180^\\circ/\\pi$.",
          ], { ordered: true }),
          T("<b>From a graph:</b>"),
          L([
            "Read $A$, the height of a peak.",
            "Read $T$, the time from one peak to the next. Then $f = 1/T$.",
            "Read $t_0$, the first peak at or after $t = 0$. Then $\\phi = -360^\\circ \\times t_0/T$.",
            "If $\\phi$ is less than $-180^\\circ$, add $360^\\circ$. Example: $-270^\\circ + 360^\\circ = 90^\\circ$.",
          ], { ordered: true }),
        ] },

      { kind: "example", part: P3, title: "Example: read a sinusoid from its equation",
        top: [T("A signal generator must make $x(t) = 20\\cos(1000\\pi t + \\pi/2)$\u00a0V. Its settings are $A$ in volts, $f$ in hertz and $\\phi$ in degrees. Find them, and the period $T$.")],
        blocks: [EX([
          ["Given", given3("$A = 20$\u00a0V", "$\\omega = 1000\\pi$\u00a0rad/s", "$\\phi = \\pi/2$\u00a0rad")],
          ["Find", "$f$, $T$, and $\\phi$ in degrees"],
          ["Model", eq("$f = \\omega/2\\pi$"), eq("$T = 1/f$"), eq("1\u00a0rad $= 180^\\circ/\\pi$")],
          ["Solve", eq("$f = 1000\\pi/2\\pi = 500$\u00a0Hz"), eq("$T = 1/500 = 0.002$\u00a0s $= 2$\u00a0ms"), eq("$\\phi = (\\pi/2) \\times 180^\\circ/\\pi = 90^\\circ$")],
          ["Check", note("Set the generator to 20\u00a0V, 500\u00a0Hz and $90^\\circ$. The signal repeats every 2\u00a0ms.")],
        ])] },

      { kind: "example", part: P3, title: "Example: the number in front of t is ω, not f",
        top: [T("A test signal is $x(t) = 5\\cos(400t - \\pi/3)$\u00a0V. A student says that its frequency is 400\u00a0Hz. Find $f$, $T$ and $\\phi$ in degrees, and decide whether the student is right.")],
        blocks: [EX([
          ["Given", given3("$A = 5$\u00a0V", "$\\omega = 400$\u00a0rad/s", "$\\phi = -\\pi/3$\u00a0rad")],
          ["Find", "$f$, $T$, and $\\phi$ in degrees"],
          ["Model", eq("$f = \\omega/2\\pi$"), eq("$T = 1/f$"), eq("1\u00a0rad $= 180^\\circ/\\pi$")],
          ["Solve", eq("$f = 400/2\\pi = 63.7$\u00a0Hz"), eq("$T = 1/63.7 = 0.0157$\u00a0s $= 15.7$\u00a0ms"), eq("$\\phi = (-\\pi/3) \\times 180^\\circ/\\pi = -60^\\circ$")],
          ["Check", note("400 is $\\omega$ in rad/s, not $f$ in Hz. The student is wrong: $f = 63.7$\u00a0Hz.")],
        ])] },

      { kind: "example", part: P3, title: "Example: read a sinusoid from a graph (1)",
        top: [T("An oscilloscope shows the voltage $x(t)$ below. Find its amplitude, period, frequency and phase. These four numbers describe the signal.")],
        blocks: [
          W("fnplot", { w: 900, h: 260, x: [0, 5], y: [-5, 7], xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], yticks: [-4, 0, 4], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$x$ (V)", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 44 },
            curves: [{ f: (t) => 4 * Math.cos(Math.PI * t), cls: "s1" }] }),
          EX([
            ["Given", given3("$A = 4$\u00a0V", "peaks at 0 and 2\u00a0ms", "$t_0 = 0$")],
            ["Find", "$T$, $f$ and $\\phi$"],
            ["Model", eq("$f = 1/T$"), eq("$\\phi = -360^\\circ \\times t_0/T$")],
          ]),
        ] },

      { kind: "example", part: P3, title: "Example: read a sinusoid from a graph (2)",
        top: [T("The same graph: $A = 4$\u00a0V, peaks at 0 and 2\u00a0ms. Find $T$, $f$ and $\\phi$.")],
        blocks: [
          W("fnplot", { w: 900, h: 240, x: [0, 5], y: [-5, 7], xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], yticks: [-4, 0, 4], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$x$ (V)", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 44 },
            curves: [{ f: (t) => 4 * Math.cos(Math.PI * t), cls: "s1" }] }),
          EX([
            ["Solve", eq("$T = 2 - 0 = 2$\u00a0ms $= 0.002$\u00a0s"), eq("$f = 1/0.002 = 500$\u00a0Hz"), eq("$\\phi = -360^\\circ \\times 0/2 = 0^\\circ$")],
            ["Check", note("A peak at $t = 0$ always gives $\\phi = 0^\\circ$. So $x(t) = 4\\cos(2\\pi \\cdot 500t)$\u00a0V.")],
          ], { start: 4 }),
        ] },

      { kind: "example", part: P3, title: "Example: a graph with a late peak (1)",
        top: [T("A sensor gives the voltage $v(t)$ below. Find its amplitude, period, frequency and phase. The phase tells how late its peaks are.")],
        blocks: [
          W("fnplot", { w: 900, h: 260, x: [0, 12], y: [-4, 5.5], xticks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], yticks: [-3, 0, 3], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$v$ (V)", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 44 },
            curves: [{ f: (t) => 3 * Math.cos(Math.PI * t / 4 - Math.PI / 4), cls: "s1" }] }),
          EX([
            ["Given", given3("$A = 3$\u00a0V", "peaks at 1 and 9\u00a0ms", "$t_0 = 1$\u00a0ms")],
            ["Find", "$T$, $f$ and $\\phi$"],
            ["Model", eq("$f = 1/T$"), eq("$\\phi = -360^\\circ \\times t_0/T$")],
          ]),
        ] },

      { kind: "example", part: P3, title: "Example: a graph with a late peak (2)",
        top: [T("The same graph: $A = 3$\u00a0V, peaks at 1 and 9\u00a0ms. Find $T$, $f$ and $\\phi$.")],
        blocks: [
          W("fnplot", { w: 900, h: 240, x: [0, 12], y: [-4, 5.5], xticks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], yticks: [-3, 0, 3], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$v$ (V)", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 44 },
            curves: [{ f: (t) => 3 * Math.cos(Math.PI * t / 4 - Math.PI / 4), cls: "s1" }] }),
          EX([
            ["Solve", eq("$T = 9 - 1 = 8$\u00a0ms $= 0.008$\u00a0s"), eq("$f = 1/0.008 = 125$\u00a0Hz"), eq("$\\phi = -360^\\circ \\times 1/8 = -45^\\circ$")],
            ["Check", note("The peak is $1/8$ of a period late, so the phase is negative: $-45^\\circ$.")],
          ], { start: 4 }),
        ] },

      { kind: "visual", part: P3, title: "A phase is a time shift",
        blocks: [
          T("Dashed: $\\cos(2\\pi \\cdot 50t)$, with a peak at $t = 0$. Solid: the same wave delayed by $t_0 = 2.5$\u00a0ms. Every peak moves $t_0$ later. The phase of the solid wave is $-45^\\circ$."),
          W("fnplot", { w: 1000, h: 400, x: [0, 25], y: [-1.3, 1.9], xticks: [0, 2.5, 5, 10, 15, 20, 22.5, 25], yticks: [-1, 0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 44 },
            curves: [{ f: (t) => Math.cos(0.1 * Math.PI * t), cls: "sd pl-dash" }, { f: (t) => Math.cos(0.1 * Math.PI * (t - 2.5)), cls: "s1" },
              { f: () => 1.35, x: [0, 2.5], n: 2, cls: "s2" }, { f: () => 1.35, x: [20, 22.5], n: 2, cls: "s2" }],
            stems: [{ x: [2.5, 22.5], y: [1, 1], cls: "2" }],
            dots: [[0, 1, "fb sd"], [20, 1, "fb sd"]],
            labels: [[1.25, 1.35, "$t_0$", "b", "c2"], [21.25, 1.35, "$t_0$", "b", "c2"]] }),
        ] },

      { kind: "concept", part: P3, title: "The phase from the peak time",
        blocks: [
          T("In Part 2, $x(t - t_0)$ is $x(t)$ delayed by $t_0$. Delay $\\cos(2\\pi f t)$ by $t_0$:"),
          M("\\cos(2\\pi f (t - t_0)) = \\cos(2\\pi f t - 2\\pi f t_0)"),
          T("So the phase is $\\phi = -2\\pi f t_0$\u00a0rad. One turn, $2\\pi$\u00a0rad, is $360^\\circ$. In degrees:"),
          M("\\phi = -360^\\circ f t_0 \\qquad\\text{and}\\qquad t_0 = \\frac{-\\phi}{360^\\circ f}"),
          L([
            "A peak at $t_0 > 0$, after $t = 0$, gives a negative phase.",
            "It is the same rule as the graph rule $\\phi = -360^\\circ \\times t_0/T$, because $f = 1/T$ gives $f t_0 = t_0/T$.",
            "The second form gives the peak time $t_0$ from the phase. If $\\phi$ is positive, this $t_0$ is negative: that peak comes before $t = 0$. Add one period $T$ to get the first peak after $t = 0$. Example: $10\\cos(100\\pi t + 60^\\circ)$ gives $t_0 = -3.33$\u00a0ms, and $-3.33 + 20 = 16.67$\u00a0ms.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Standard form: a sine as a cosine",
        blocks: [
          T("A sine is a cosine delayed by a quarter of a period, that is, by $90^\\circ$:"),
          M("\\sin\\theta = \\cos(\\theta - 90^\\circ)"),
          W("fnplot", { w: 900, h: 260, x: [0, 720], y: [-1.3, 1.9], xticks: [[0, "0"], [90, "90°"], [180, "180°"], [270, "270°"], [360, "360°"], [450, "450°"], [540, "540°"], [630, "630°"], [720, "720°"]], yticks: [-1, 0, 1], xlabel: "$\\theta$", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 60, r: 70, t: 16, b: 44 },
            curves: [{ f: (d) => Math.cos(d * Math.PI / 180), cls: "sd pl-dash" }, { f: (d) => Math.sin(d * Math.PI / 180), cls: "s1" }, { f: () => 1.35, x: [360, 450], n: 2, cls: "s2" }],
            dots: [[360, 1, "fb sd"], [450, 1, "f1 s1"]],
            labels: [[405, 1.35, "$90^\\circ$", "b", "c2"]] }),
          T("Dashed: $\\cos\\theta$. Solid: $\\sin\\theta$. Each peak of the sine comes $90^\\circ$ after a peak of the cosine. Example: $\\sin(400t) = \\cos(400t - 90^\\circ)$."),
        ] },

      { kind: "concept", part: P3, title: "Standard form: remove a minus sign",
        blocks: [
          T("A minus sign turns a cosine upside down. That is a shift of half a period, $180^\\circ$:"),
          M("-\\cos\\theta = \\cos(\\theta + 180^\\circ)"),
          W("fnplot", { w: 900, h: 220, x: [0, 720], y: [-1.3, 1.9], xticks: [[0, "0"], [90, "90°"], [180, "180°"], [270, "270°"], [360, "360°"], [450, "450°"], [540, "540°"], [630, "630°"], [720, "720°"]], yticks: [-1, 0, 1], xlabel: "$\\theta$", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 60, r: 70, t: 16, b: 44 },
            curves: [{ f: (d) => Math.cos(d * Math.PI / 180), cls: "sd pl-dash" }, { f: (d) => -Math.cos(d * Math.PI / 180), cls: "s1" }, { f: () => 1.35, x: [0, 180], n: 2, cls: "s2" }],
            dots: [[0, 1, "fb sd"], [180, 1, "f1 s1"]],
            labels: [[90, 1.35, "$180^\\circ$", "b", "c2"]] }),
          L([
            "Dashed: $\\cos\\theta$. Solid: $-\\cos\\theta$. Its peaks are $180^\\circ$ earlier than the peaks of $\\cos\\theta$. They are also $180^\\circ$ later, because a shift of $360^\\circ$ changes nothing.",
            "So $-\\cos\\theta = \\cos(\\theta + 180^\\circ) = \\cos(\\theta - 180^\\circ)$. Choose the form that keeps the phase between $-180^\\circ$ and $180^\\circ$.",
          ]),
        ] },

      { kind: "concept", part: P3, title: "Standard form: a minus sign and a sine",
        blocks: [
          T("For $-\\sin\\theta$, use the two rules one after the other:"),
          M(["-\\sin\\theta = -\\cos(\\theta - 90^\\circ) = \\cos(\\theta - 90^\\circ + 180^\\circ)", "-\\sin\\theta = \\cos(\\theta + 90^\\circ)"]),
          W("fnplot", { w: 900, h: 220, x: [0, 720], y: [-1.3, 1.9], xticks: [[0, "0"], [90, "90°"], [180, "180°"], [270, "270°"], [360, "360°"], [450, "450°"], [540, "540°"], [630, "630°"], [720, "720°"]], yticks: [-1, 0, 1], xlabel: "$\\theta$", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 60, r: 70, t: 16, b: 44 },
            curves: [{ f: (d) => Math.cos(d * Math.PI / 180), cls: "sd pl-dash" }, { f: (d) => -Math.sin(d * Math.PI / 180), cls: "s1" }, { f: () => 1.35, x: [270, 360], n: 2, cls: "s2" }],
            dots: [[270, 1, "f1 s1"], [360, 1, "fb sd"]],
            labels: [[315, 1.35, "$90^\\circ$", "b", "c2"]] }),
          T("Dashed: $\\cos\\theta$. Solid: $-\\sin\\theta$. Its peaks come $90^\\circ$ earlier. Example: $-5\\sin(400t) = 5\\cos(400t + 90^\\circ)$."),
        ] },

      { kind: "concept", part: P3, title: "How to write a sinusoid",
        blocks: [
          T("A simulation, and the spectrum in Part 4, need every sinusoid in one <b>standard form</b>:"),
          M("x(t) = A\\cos(\\omega t + \\phi), \\qquad A > 0, \\qquad -180^\\circ < \\phi \\le 180^\\circ"),
          L([
            "Find the peak value $A$. It must be positive.",
            "Find $f$, then $\\omega = 2\\pi f$.",
            "Find $\\phi$ from a peak time: $\\phi = -360^\\circ f t_0$.",
            "Or change the form: $\\sin\\theta = \\cos(\\theta - 90^\\circ)$, $-\\cos\\theta = \\cos(\\theta + 180^\\circ)$ and $-\\sin\\theta = \\cos(\\theta + 90^\\circ)$.",
            "If $\\phi$ is not between $-180^\\circ$ and $180^\\circ$, add or remove $360^\\circ$.",
            "Write $x(t)$. Check it with one value of $t$, for example the peak time $t_0$.",
          ], { ordered: true }),
        ] },

      { kind: "example", part: P3, title: "Example: write the mains voltage (1)",
        top: [T("Write the function $v(t)$ of a 50\u00a0Hz voltage with a 325\u00a0V peak. Its first peak after $t = 0$ is at 5\u00a0ms. A simulation of the supply needs $v(t)$.")],
        blocks: [
          W("fnplot", { w: 900, h: 250, x: [0, 25], y: [-400, 560], xticks: [0, 5, 10, 15, 20, 25], yticks: [-325, 0, 325], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$v$ (V)", xaxis: "zero", pad: { l: 80, r: 100, t: 16, b: 44 },
            curves: [{ f: (t) => 325 * Math.cos(0.1 * Math.PI * t - Math.PI / 2), cls: "s1" }],
            stems: [{ x: [5], y: [325], cls: "2" }],
            labels: [[5.6, 460, "first peak at 5\u00a0ms", "l", "c2"]] }),
          EX([
            ["Given", given3("$A = 325$\u00a0V", "$f = 50$\u00a0Hz", "$t_0 = 5$\u00a0ms $= 0.005$\u00a0s")],
            ["Find", "$v(t) = A\\cos(\\omega t + \\phi)$"],
            ["Model", eq("$\\omega = 2\\pi f$"), eq("$\\phi = -360^\\circ f t_0$")],
          ]),
        ] },

      { kind: "example", part: P3, title: "Example: write the mains voltage (2)",
        top: [T("Write $v(t)$ of the voltage: 325\u00a0V peak, 50\u00a0Hz, first peak at $t_0 = 5$\u00a0ms $= 0.005$\u00a0s.")],
        blocks: [EX([
          ["Solve", eq("$\\omega = 2\\pi \\times 50 = 100\\pi$\u00a0rad/s"), eq("$\\phi = -360^\\circ \\times 50 \\times 0.005 = -90^\\circ$"), eq("$v(t) = 325\\cos(100\\pi t - 90^\\circ)$\u00a0V")],
          ["Check", eq("At $t = 0.005$\u00a0s: $100\\pi \\times 0.005 = \\pi/2$\u00a0rad $= 90^\\circ$"), eq("$v = 325\\cos(90^\\circ - 90^\\circ) = 325$\u00a0V"), note("The peak is at 5\u00a0ms, as given. The simulation can use this $v(t)$.")],
        ], { start: 4 })] },

      { kind: "example", part: P3, title: "Example: the peak time from the phase",
        top: [T("A voltage is $v(t) = 10\\cos(100\\pi t - 60^\\circ)$\u00a0V. A meter must read it at its first peak after $t = 0$. Find the time $t_0$ of that peak.")],
        blocks: [EX([
          ["Given", given3("$A = 10$\u00a0V", "$\\omega = 100\\pi$\u00a0rad/s", "$\\phi = -60^\\circ$")],
          ["Find", "the first peak time $t_0$"],
          ["Model", eq("$f = \\omega/2\\pi$"), eq("$t_0 = -\\phi/(360^\\circ f)$")],
          ["Solve", eq("$f = 100\\pi/2\\pi = 50$\u00a0Hz"), eq("$t_0 = 60^\\circ/(360^\\circ \\times 50) = 1/300$\u00a0s $= 3.33$\u00a0ms")],
          ["Check", eq("$100\\pi \\times (1/300) = \\pi/3$\u00a0rad $= 60^\\circ$"), eq("$v = 10\\cos(60^\\circ - 60^\\circ) = 10$\u00a0V"), note("The peak is at 3.33\u00a0ms, so the meter reads 10\u00a0V there.")],
        ])] },

      { kind: "example", part: P3, title: "Example: write a sine as a cosine",
        top: [T("A current is $i(t) = 4\\sin(100\\pi t)$\u00a0A. Write it in the standard form $A\\cos(\\omega t + \\phi)$. The spectrum in Part 4 needs this form.")],
        blocks: [EX([
          ["Given", eq("$i(t) = 4\\sin(100\\pi t)$\u00a0A")],
          ["Find", "$i(t)$ in the form $A\\cos(\\omega t + \\phi)$"],
          ["Model", eq("$\\sin\\theta = \\cos(\\theta - 90^\\circ)$")],
          ["Solve", eq("$\\theta = 100\\pi t$"), eq("$i(t) = 4\\cos(100\\pi t - 90^\\circ)$\u00a0A")],
          ["Check", eq("At $t = 5$\u00a0ms: $100\\pi t = \\pi/2$\u00a0rad $= 90^\\circ$"), eq("$4\\sin 90^\\circ = 4$\u00a0A"), eq("$4\\cos(90^\\circ - 90^\\circ) = 4\\cos 0^\\circ = 4$\u00a0A"), note("Both forms give the same value, so they are the same current.")],
        ])] },

      { kind: "example", part: P3, title: "Example: a sine with a phase",
        top: [T("A current is $i(t) = 6\\sin(100\\pi t + 30^\\circ)$\u00a0A. Write it in the standard form $A\\cos(\\omega t + \\phi)$. The spectrum in Part 4 needs this form.")],
        blocks: [EX([
          ["Given", eq("$i(t) = 6\\sin(100\\pi t + 30^\\circ)$\u00a0A")],
          ["Find", "$i(t)$ in the form $A\\cos(\\omega t + \\phi)$"],
          ["Model", eq("$\\sin\\theta = \\cos(\\theta - 90^\\circ)$")],
          ["Solve", eq("$\\theta = 100\\pi t + 30^\\circ$"), eq("$i(t) = 6\\cos(100\\pi t + 30^\\circ - 90^\\circ)$"), eq("$i(t) = 6\\cos(100\\pi t - 60^\\circ)$\u00a0A")],
          ["Check", eq("At $t = 0$: $6\\sin 30^\\circ = 3$\u00a0A"), eq("$6\\cos(-60^\\circ) = 3$\u00a0A"), note("Both forms give 3\u00a0A, so they are the same current.")],
        ])] },

      { kind: "example", part: P3, title: "Example: remove a minus sign (1)",
        top: [T("Write $x(t) = -8\\cos(60\\pi t + 30^\\circ)$\u00a0V in the standard form. In Part 4 the amplitude is the height of a line, so it must be positive.")],
        blocks: [EX([
          ["Given", eq("$x(t) = -8\\cos(60\\pi t + 30^\\circ)$\u00a0V")],
          ["Find", "$x(t) = A\\cos(\\omega t + \\phi)$ with $A > 0$"],
          ["Model", eq("$-\\cos\\theta = \\cos(\\theta + 180^\\circ)$"), note("Keep $\\phi$ between $-180^\\circ$ and $180^\\circ$: add or remove $360^\\circ$.")],
        ])] },

      { kind: "example", part: P3, title: "Example: remove a minus sign (2)",
        top: [T("Write $x(t) = -8\\cos(60\\pi t + 30^\\circ)$\u00a0V in the standard form.")],
        blocks: [EX([
          ["Solve", eq("$\\theta = 60\\pi t + 30^\\circ$"), eq("$x(t) = 8\\cos(60\\pi t + 30^\\circ + 180^\\circ)$"), eq("$x(t) = 8\\cos(60\\pi t + 210^\\circ)$"), eq("$210^\\circ - 360^\\circ = -150^\\circ$"), eq("$x(t) = 8\\cos(60\\pi t - 150^\\circ)$\u00a0V")],
          ["Check", eq("At $t = 0$: $-8\\cos 30^\\circ = -6.93$\u00a0V"), eq("$8\\cos(-150^\\circ) = -6.93$\u00a0V"), note("The values are the same. Now $A = 8$\u00a0V is positive, and $-150^\\circ$ is in the range.")],
        ], { start: 4 })] },

      { kind: "example", part: P3, title: "Example: write a sinusoid from a graph (1)",
        top: [T("Write the function $x(t)$ of the voltage in the graph. A model of the circuit needs this function.")],
        blocks: [
          W("fnplot", { w: 900, h: 210, x: [0, 10], y: [-3, 3.8], xticks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], yticks: [-2, 0, 2], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$x$ (V)", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 44 },
            curves: [{ f: (t) => 2 * Math.cos(0.5 * Math.PI * t + Math.PI / 2), cls: "s1" }] }),
          EX([
            ["Given", given3("$A = 2$\u00a0V", "peaks at 3\u00a0ms and 7\u00a0ms", "$t_0 = 3$\u00a0ms $= 0.003$\u00a0s")],
            ["Find", "$x(t) = A\\cos(\\omega t + \\phi)$"],
            ["Model", eq("$f = 1/T$"), eq("$\\omega = 2\\pi f$"), eq("$\\phi = -360^\\circ f t_0$")],
          ]),
        ] },

      { kind: "example", part: P3, title: "Example: write a sinusoid from a graph (2)",
        top: [T("Write $x(t)$: peak 2\u00a0V, peaks at 3\u00a0ms and 7\u00a0ms, first peak at $t_0 = 0.003$\u00a0s.")],
        blocks: [EX([
          ["Solve", eq("$T = 7 - 3 = 4$\u00a0ms $= 0.004$\u00a0s"), eq("$f = 1/0.004 = 250$\u00a0Hz"), eq("$\\omega = 2\\pi \\times 250 = 500\\pi$\u00a0rad/s"), eq("$\\phi = -360^\\circ \\times 250 \\times 0.003 = -270^\\circ$"), eq("$-270^\\circ + 360^\\circ = 90^\\circ$ ") + note("(keep $\\phi$ in the range)"), eq("$x(t) = 2\\cos(500\\pi t + 90^\\circ)$\u00a0V")],
          ["Check", eq("At $t = 0.003$\u00a0s: $500\\pi \\times 0.003 = 1.5\\pi$\u00a0rad $= 270^\\circ$"), eq("$x = 2\\cos(270^\\circ + 90^\\circ) = 2\\cos 360^\\circ = 2$\u00a0V"), note("The peak is at 3\u00a0ms, as in the graph.")],
        ], { start: 4 })] },

      { kind: "practice", part: P3, title: "Practice: read a sinusoid from its equation (1)",
        top: [T("A signal generator must make $x(t) = 12\\cos(400\\pi t - \\pi/4)$\u00a0V. Find its settings $A$, $f$ and $\\phi$ in degrees. Find also the period $T$.")],
        answer: [EX([
          ["Given", given3("$A = 12$\u00a0V", "$\\omega = 400\\pi$\u00a0rad/s", "$\\phi = -\\pi/4$\u00a0rad")],
          ["Find", "$f$, $T$, and $\\phi$ in degrees"],
          ["Model", eq("$f = \\omega/2\\pi$"), eq("$T = 1/f$"), eq("1\u00a0rad $= 180^\\circ/\\pi$")],
        ])] },

      { kind: "practice", part: P3, title: "Practice: read a sinusoid from its equation (2)",
        top: [T("A signal generator must make $x(t) = 12\\cos(400\\pi t - \\pi/4)$\u00a0V. Find its settings $A$, $f$ and $\\phi$ in degrees. Find also the period $T$.")],
        answer: [EX([
          ["Solve", eq("$f = 400\\pi/2\\pi = 200$\u00a0Hz"), eq("$T = 1/200 = 0.005$\u00a0s $= 5$\u00a0ms"), eq("$\\phi = (-\\pi/4) \\times 180^\\circ/\\pi = -45^\\circ$")],
          ["Check", note("Set the generator to 12\u00a0V, 200\u00a0Hz and $-45^\\circ$. The signal repeats every 5\u00a0ms.")],
        ], { start: 4 })] },

      { kind: "practice", part: P3, title: "Practice: read a sinusoid from a graph (1)",
        top: [
          T("A current probe shows the current $i(t)$ below. Find its amplitude, period, frequency and phase."),
          W("fnplot", { w: 900, h: 190, x: [0, 15], y: [-6.5, 8], xticks: [0, 2.5, 5, 7.5, 10, 12.5, 15], yticks: [-5, 0, 5], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$i$ (A)", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 44 },
            curves: [{ f: (t) => 5 * Math.cos(0.2 * Math.PI * t - Math.PI / 2), cls: "s1" }] }),
        ],
        answer: [EX([
          ["Given", given3("$A = 5$\u00a0A", "peaks at 2.5 and 12.5\u00a0ms", "$t_0 = 2.5$\u00a0ms")],
          ["Find", "$T$, $f$ and $\\phi$"],
          ["Model", eq("$f = 1/T$"), eq("$\\phi = -360^\\circ \\times t_0/T$")],
        ])] },

      { kind: "practice", part: P3, title: "Practice: read a sinusoid from a graph (2)",
        top: [
          T("The same graph of $i(t)$: $A = 5$\u00a0A, peaks at 2.5 and 12.5\u00a0ms. Find $T$, $f$ and $\\phi$."),
          W("fnplot", { w: 900, h: 180, x: [0, 15], y: [-6.5, 8], xticks: [0, 2.5, 5, 7.5, 10, 12.5, 15], yticks: [-5, 0, 5], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$i$ (A)", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 44 },
            curves: [{ f: (t) => 5 * Math.cos(0.2 * Math.PI * t - Math.PI / 2), cls: "s1" }] }),
        ],
        answer: [EX([
          ["Solve", eq("$T = 12.5 - 2.5 = 10$\u00a0ms $= 0.01$\u00a0s"), eq("$f = 1/0.01 = 100$\u00a0Hz"), eq("$\\phi = -360^\\circ \\times 2.5/10 = -90^\\circ$")],
          ["Check", note("The peak is a quarter of a period late, so $\\phi = -90^\\circ$.")],
        ], { start: 4 })] },

      { kind: "practice", part: P3, title: "Practice: the first peak of the mains (1)",
        top: [T("The mains voltage is $v(t) = 325\\cos(100\\pi t - 30^\\circ)$\u00a0V. An oscilloscope must start at its first peak after $t = 0$. Find $f$, $T$ and the time $t_0$ of that peak.")],
        answer: [EX([
          ["Given", given3("$A = 325$\u00a0V", "$\\omega = 100\\pi$\u00a0rad/s", "$\\phi = -30^\\circ$")],
          ["Find", "$f$, $T$ and $t_0$"],
          ["Model", eq("$f = \\omega/2\\pi$"), eq("$T = 1/f$"), eq("$t_0 = -\\phi/(360^\\circ f)$")],
        ])] },

      { kind: "practice", part: P3, title: "Practice: the first peak of the mains (2)",
        top: [T("The mains voltage is $v(t) = 325\\cos(100\\pi t - 30^\\circ)$\u00a0V. An oscilloscope must start at its first peak after $t = 0$. Find $f$, $T$ and the time $t_0$ of that peak.")],
        answer: [EX([
          ["Solve", eq("$f = 100\\pi/2\\pi = 50$\u00a0Hz"), eq("$T = 1/50 = 0.02$\u00a0s $= 20$\u00a0ms"), eq("$t_0 = 30^\\circ/(360^\\circ \\times 50) = 1/600$\u00a0s $= 1.67$\u00a0ms")],
          ["Check", eq("$100\\pi \\times (1/600) = \\pi/6$\u00a0rad $= 30^\\circ$"), eq("$v = 325\\cos(30^\\circ - 30^\\circ) = 325$\u00a0V"), note("The peak is at 1.67\u00a0ms, so the oscilloscope starts there.")],
        ], { start: 4 })] },

      { kind: "practice", part: P3, title: "Practice: write a current from its graph (1)",
        top: [
          T("Write the function $i(t)$ of the current in the graph."),
          W("fnplot", { w: 900, h: 180, x: [0, 25], y: [-13, 17], xticks: [0, 2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20, 22.5, 25], yticks: [-10, 0, 10], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$i$ (A)", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 44 },
            curves: [{ f: (t) => 10 * Math.cos(0.1 * Math.PI * t - Math.PI / 4), cls: "s1" }] }),
        ],
        answer: [EX([
          ["Given", given3("$A = 10$\u00a0A", "peaks at 2.5\u00a0ms and 22.5\u00a0ms", "$t_0 = 2.5$\u00a0ms $= 0.0025$\u00a0s")],
          ["Find", "$i(t) = A\\cos(\\omega t + \\phi)$"],
          ["Model", eq("$f = 1/T$"), eq("$\\omega = 2\\pi f$"), eq("$\\phi = -360^\\circ f t_0$")],
        ])] },

      { kind: "practice", part: P3, title: "Practice: write a current from its graph (2)",
        top: [T("Write $i(t)$ of the current: peak 10\u00a0A, peaks at 2.5\u00a0ms and 22.5\u00a0ms, first peak at $t_0 = 0.0025$\u00a0s.")],
        answer: [EX([
          ["Solve", eq("$T = 22.5 - 2.5 = 20$\u00a0ms $= 0.02$\u00a0s"), eq("$f = 1/0.02 = 50$\u00a0Hz"), eq("$\\omega = 2\\pi \\times 50 = 100\\pi$\u00a0rad/s"), eq("$\\phi = -360^\\circ \\times 50 \\times 0.0025 = -45^\\circ$"), eq("$i(t) = 10\\cos(100\\pi t - 45^\\circ)$\u00a0A")],
          ["Check", eq("At $t = 0.0025$\u00a0s: $100\\pi \\times 0.0025 = \\pi/4$\u00a0rad $= 45^\\circ$"), eq("$i = 10\\cos(45^\\circ - 45^\\circ) = 10$\u00a0A")],
        ], { start: 4 })] },

      { kind: "practice", part: P3, title: "Practice: write minus a sine as a cosine (1)",
        top: [T("Write $i(t) = -5\\sin(100\\pi t + 20^\\circ)$\u00a0A in the standard form $A\\cos(\\omega t + \\phi)$. The spectrum in Part 4 needs this form.")],
        answer: [EX([
          ["Given", given3("$A = 5$\u00a0A", "$\\omega = 100\\pi$\u00a0rad/s", "$\\theta = 100\\pi t + 20^\\circ$")],
          ["Find", "$i(t)$ in the form $A\\cos(\\omega t + \\phi)$"],
          ["Model", eq("$-\\sin\\theta = \\cos(\\theta + 90^\\circ)$")],
        ])] },

      { kind: "practice", part: P3, title: "Practice: write minus a sine as a cosine (2)",
        top: [T("Write $i(t) = -5\\sin(100\\pi t + 20^\\circ)$\u00a0A in the standard form $A\\cos(\\omega t + \\phi)$.")],
        answer: [EX([
          ["Solve", eq("$i(t) = 5\\cos(100\\pi t + 20^\\circ + 90^\\circ)$"), eq("$i(t) = 5\\cos(100\\pi t + 110^\\circ)$\u00a0A")],
          ["Check", eq("At $t = 0$: $-5\\sin 20^\\circ = -1.71$\u00a0A"), eq("$5\\cos 110^\\circ = -1.71$\u00a0A"), note("Both forms give $-1.71$\u00a0A, so they are the same current. Now $A = 5$\u00a0A is positive, and $110^\\circ$ is in the range.")],
        ], { start: 4 })] },

      /* ---------------- 4. Line spectra ---------------- */
      { kind: "concept", part: P4, title: "Time domain and frequency domain",
        blocks: [L([
          "The <b>time domain</b> shows the signal $x(t)$ against time $t$. An oscilloscope shows this view.",
          "The <b>frequency domain</b> shows which frequencies the signal holds, and how strong each one is. A spectrum analyser shows this view.",
          "The plot against frequency is the <b>spectrum</b> of the signal. Each sinusoid of Part 3 gives one line in it.",
          "In power systems, a power quality analyser shows the harmonics of a load current as a spectrum.",
          "In communication, each radio station must stay inside its own band of frequencies. A spectrum analyser checks this.",
        ])] },

      { kind: "visual", part: P4, title: "A signal and its spectrum",
        blocks: [
          T("Left: $x(t) = \\cos(2\\pi \\cdot 1000t) + 0.6\\cos(2\\pi \\cdot 2000t - 90^\\circ) + 0.4\\cos(2\\pi \\cdot 4000t + 45^\\circ)$ in the time domain. Right: its amplitude spectrum, with one line for each term."),
          W("timeFreq"),
        ] },

      { kind: "visual", part: P4, title: "Harmonics of a rectifier current",
        blocks: [
          T("Top: the current of a six-pulse rectifier at 50\u00a0Hz. Bottom: its spectrum, with the harmonics 5, 7, 11 and 13 at 250, 350, 550 and 650\u00a0Hz. The number on each line is its peak current in amperes."),
          W("fnplot", { w: 1000, h: 180, x: [0, 40], y: [-125, 170], xticks: [0, 10, 20, 30, 40], yticks: [-100, 0, 100], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$i$ (A)", xaxis: "zero", pad: { l: 150, r: 110, t: 16, b: 40 },
            curves: [{ f: (t) => 100 * Math.cos(0.1 * Math.PI * t) - 19 * Math.cos(0.5 * Math.PI * t) + 13 * Math.cos(0.7 * Math.PI * t) - 7 * Math.cos(1.1 * Math.PI * t) + 5 * Math.cos(1.3 * Math.PI * t), cls: "s1", n: 1600 }] }),
          W("fnplot", { w: 1000, h: 180, x: [0, 750], xticks: [[0, "0"], 50, 250, 350, 550, 650], yticks: [], grid: false, y: [0, 125], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
            stems: [{ x: [50, 250, 350, 550, 650], y: [100, 19, 13, 7, 5], cls: "1", arrow: true }],
            labels: [[50, 100, "100\u00a0A", "b", "c1"], [250, 19, "19\u00a0A", "b", "c1"], [350, 13, "13\u00a0A", "b", "c1"], [550, 7, "7\u00a0A", "b", "c1"], [650, 5, "5\u00a0A", "b", "c1"], [-16.2162, 0, "Amplitude", "br", "dim"]] }),
        ] },

      { kind: "concept", part: P4, title: "The one-sided line spectrum",
        blocks: [
          T("Write every term in the standard form of Part 3. In this course, each term has its own frequency."),
          M("A\\cos(2\\pi f t + \\phi), \\qquad A > 0, \\quad f \\ge 0, \\quad -180^\\circ < \\phi \\le 180^\\circ"),
          L([
            "The <b>amplitude spectrum</b> has a line of height $A$ at the frequency $f$. The <b>phase spectrum</b> has a line of height $\\phi$ at the same $f$.",
            "A DC term $A_0$ is a line of height $A_0$ at $f = 0$, with the phase $0^\\circ$.",
            "Each sinusoid is drawn as one vertical line, so the plot is called a <b>line spectrum</b>. Only $f \\ge 0$ is used, so it is <b>one-sided</b>.",
          ]),
          T("Below: the amplitude spectrum of $3\\cos(2\\pi \\cdot 100t) + 2\\cos(2\\pi \\cdot 200t)$\u00a0V."),
          W("fnplot", { w: 760, h: 150, x: [0, 250], xticks: [[0, "0"], 100, 200], yticks: [], grid: false, y: [0, 3.75], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
            stems: [{ x: [100, 200], y: [3, 2], cls: "1", arrow: true }],
            labels: [[100, 3, "3\u00a0V", "b", "c1"], [200, 2, "2\u00a0V", "b", "c1"], [-8, 0, "Amplitude", "br", "dim"]] }),
        ] },

      { kind: "visual", part: P4, title: "Reading a one-sided spectrum",
        blocks: [
          T("The one-sided spectrum of $x(t) = 2 + 3\\cos(2\\pi \\cdot 100t - 60^\\circ) + 1.5\\cos(2\\pi \\cdot 300t + 45^\\circ)$\u00a0V. Each term gives one line in each plot."),
          W("fnplot", { w: 1000, h: 200, x: [0, 360], xticks: [[0, "0"], 100, 200, 300], yticks: [], grid: false, y: [0, 3.75], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
            stems: [{ x: [0, 100, 300], y: [2, 3, 1.5], cls: "1", arrow: true }],
            labels: [[0, 2, "2\u00a0V", "b", "c1"], [100, 3, "3\u00a0V", "b", "c1"], [300, 1.5, "1.5\u00a0V", "b", "c1"], [-7.7838, 0, "Amplitude", "br", "dim"]] }),
          W("fnplot", { w: 1000, h: 150, x: [0, 360], xticks: [[0, "0"], 100, 200, 300], yticks: [], grid: false, y: [-106.2, 91.2], yaxisLine: false, xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
            stems: [{ x: [100, 300], y: [-60, 45], cls: "2" }],
            dots: [[0, 0, "fb s2"]],
            labels: [[105.8378, -60, "$-60^\\circ$", "l", "c2"], [305.8378, 45, "$45^\\circ$", "l", "c2"], [5.8378, 0, "$0^\\circ$", "bl", "c2"], [-7.7838, 0, "Phase", "r", "dim"]] }),
        ] },

      { kind: "concept", part: P4, title: "How to draw a one-sided spectrum (1)",
        blocks: [
          T("<b>First find the lines.</b>"),
          L([
            "Write each term in standard form. For a sine, use $\\sin\\theta = \\cos(\\theta - 90^\\circ)$. For a minus sign, use $-\\cos\\theta = \\cos(\\theta + 180^\\circ)$. For minus a sine, use $-\\sin\\theta = \\cos(\\theta + 90^\\circ)$.",
            "Keep each phase between $-180^\\circ$ and $180^\\circ$. Add or remove $360^\\circ$ if needed.",
            "Find each frequency: $f = \\omega/2\\pi$.",
            "Make a table with one column for each frequency. Write $f$, $A$ and $\\phi$ in it.",
          ], { ordered: true }),
          TB(["$f$ (Hz)", "0", "100", "300"], [
            ["$A$ (V)", "2", "3", "1.5"],
            ["$\\phi$", "$0^\\circ$", "$-60^\\circ$", "$45^\\circ$"],
          ], { center: [1, 2, 3], widths: [180, 140, 140, 140] }),
          T("The table above is for the signal of the previous slide."),
        ] },

      { kind: "concept", part: P4, title: "How to draw a one-sided spectrum (2)",
        blocks: [
          T("<b>Then draw the lines.</b>"),
          L([
            "Draw a horizontal $f$ axis and mark each frequency.",
            "Amplitude plot: draw a line of height $A$ at each $f$. The DC term goes at $f = 0$.",
            "Draw the phase plot under the amplitude plot, on the same $f$ axis.",
            "Phase plot: draw a positive phase upward and a negative phase downward.",
            "Write the value on every line.",
            "If the DC term is negative, draw a line of height $|A_0|$ with the phase $180^\\circ$.",
          ], { ordered: true }),
          N("Back from a drawing: a line $A$ at $f$ with the phase $\\phi$ is the term $A\\cos(2\\pi f t + \\phi)$. Add all the terms.", "key"),
        ] },

      { kind: "example", part: P4, title: "Example: draw a one-sided spectrum (1)",
        top: [T("Draw the one-sided amplitude and phase spectra of $x(t) = 5 + 8\\cos(60\\pi t + 30^\\circ)$\u00a0V. The spectra show which frequencies the signal holds.")],
        blocks: [EX([
          ["Given", eq("$x(t) = 5 + 8\\cos(60\\pi t + 30^\\circ)$\u00a0V")],
          ["Find", "the one-sided amplitude and phase spectra"],
          ["Model", eq("$f = \\omega/2\\pi$"), eq("$A\\cos(2\\pi f t + \\phi)$ gives a line $A$ and a phase line $\\phi$ at $f$.")],
          ["Solve", note("Both terms are already in standard form."), eq("DC: $A_0 = 5$\u00a0V at $f = 0$"), eq("$f = 60\\pi/2\\pi = 30$\u00a0Hz"), eq("At 30\u00a0Hz: $A = 8$\u00a0V and $\\phi = 30^\\circ$")],
        ])] },

      { kind: "example", part: P4, title: "Example: draw a one-sided spectrum (2)",
        top: [T("Draw the lines: 5\u00a0V at 0\u00a0Hz, and 8\u00a0V with the phase $30^\\circ$ at 30\u00a0Hz.")],
        blocks: [EX([
          ["Solve", W("fnplot", { w: 880, h: 200, x: [0, 40], xticks: [[0, "0"], 10, 20, 30, 40], yticks: [], grid: false, y: [0, 10], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
              stems: [{ x: [0, 30], y: [5, 8], cls: "1", arrow: true }],
              labels: [[0, 5, "5\u00a0V", "b", "c1"], [30, 8, "8\u00a0V", "b", "c1"], [-1.0323, 0, "Amplitude", "br", "dim"]] }),
            W("fnplot", { w: 880, h: 150, x: [0, 40], xticks: [[0, "0"], 10, 20, 30, 40], yticks: [], grid: false, y: [-13.2, 43.2], yaxisLine: false, xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
              stems: [{ x: [30], y: [30], cls: "2" }],
              dots: [[0, 0, "fb s2"]],
              labels: [[30.7742, 30, "$30^\\circ$", "l", "c2"], [0.7742, 0, "$0^\\circ$", "bl", "c2"], [-1.0323, 0, "Phase", "r", "dim"]] })],
          ["Check", note("There are two lines: DC and one sinusoid at 30\u00a0Hz. The signal holds no other frequency.")],
        ], { start: 5 })] },

      { kind: "example", part: P4, title: "Example: a one-sided spectrum with a sine (1)",
        top: [T("Draw the one-sided spectra of $x(t) = 5 - 8\\cos(60\\pi t + 30^\\circ) + 6\\sin(100\\pi t)$\u00a0V. First, write every term in standard form.")],
        blocks: [EX([
          ["Given", eq("$x(t) = 5 - 8\\cos(60\\pi t + 30^\\circ) + 6\\sin(100\\pi t)$\u00a0V")],
          ["Find", "the one-sided amplitude and phase spectra"],
          ["Model", eq("$-\\cos\\theta = \\cos(\\theta + 180^\\circ)$"), eq("$\\sin\\theta = \\cos(\\theta - 90^\\circ)$"), eq("$f = \\omega/2\\pi$")],
        ])] },

      { kind: "example", part: P4, title: "Example: a one-sided spectrum with a sine (2)",
        top: [T("Write each term of $x(t) = 5 - 8\\cos(60\\pi t + 30^\\circ) + 6\\sin(100\\pi t)$\u00a0V in standard form.")],
        blocks: [EX([
          ["Solve", eq("$-8\\cos(60\\pi t + 30^\\circ) = 8\\cos(60\\pi t + 210^\\circ)$"), eq("$210^\\circ - 360^\\circ = -150^\\circ$"), eq("The term is $8\\cos(60\\pi t - 150^\\circ)$."), eq("$6\\sin(100\\pi t) = 6\\cos(100\\pi t - 90^\\circ)$"), eq("$f = 60\\pi/2\\pi = 30$\u00a0Hz"), eq("$f = 100\\pi/2\\pi = 50$\u00a0Hz"),
            TB(["$f$ (Hz)", "0", "30", "50"], [
              ["$A$ (V)", "5", "8", "6"],
              ["$\\phi$", "$0^\\circ$", "$-150^\\circ$", "$-90^\\circ$"],
            ], { center: [1, 2, 3], widths: [180, 140, 140, 140] })],
        ], { start: 4 })] },

      { kind: "example", part: P4, title: "Example: a one-sided spectrum with a sine (3)",
        top: [T("Draw the lines of the table: 5\u00a0V at 0\u00a0Hz, 8\u00a0V at 30\u00a0Hz and 6\u00a0V at 50\u00a0Hz.")],
        blocks: [EX([
          ["Solve", W("fnplot", { w: 880, h: 200, x: [0, 60], xticks: [[0, "0"], 10, 20, 30, 40, 50, 60], yticks: [], grid: false, y: [0, 10], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
              stems: [{ x: [0, 30, 50], y: [5, 8, 6], cls: "1", arrow: true }],
              labels: [[0, 5, "5\u00a0V", "b", "c1"], [30, 8, "8\u00a0V", "b", "c1"], [50, 6, "6\u00a0V", "b", "c1"], [-1.5484, 0, "Amplitude", "br", "dim"]] }),
            W("fnplot", { w: 880, h: 177, x: [0, 60], xticks: [[0, "0"], 10, 20, 30, 40, 50, 60], yticks: [], grid: false, y: [-202.381, 85.7143], yaxisLine: false, xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
              stems: [{ x: [30, 50], y: [-150, -90], cls: "2" }],
              dots: [[0, 0, "fb s2"]],
              labels: [[31.1613, -150, "$-150^\\circ$", "l", "c2"], [51.1613, -90, "$-90^\\circ$", "l", "c2"], [1.1613, 0, "$0^\\circ$", "bl", "c2"], [-1.5484, 0, "Phase", "r", "dim"]] })],
          ["Check", note("All amplitudes are positive. A filter that removes 50\u00a0Hz removes the 6\u00a0V line.")],
        ], { start: 5 })] },

      { kind: "example", part: P4, title: "Example: a rectifier current from its spectrum (1)",
        top: [
          T("Write the function $i(t)$ of a rectifier current from its measured spectrum below."),
          W("fnplot", { w: 880, h: 230, x: [0, 300], xticks: [[0, "0"], 50, 100, 150, 200, 250, 300], yticks: [], grid: false, y: [0, 125], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
            stems: [{ x: [50, 250], y: [100, 19], cls: "1", arrow: true }],
            labels: [[50, 100, "100\u00a0A", "b", "c1"], [250, 19, "19\u00a0A", "b", "c1"], [-7.7419, 0, "Amplitude", "br", "dim"]] }),
          W("fnplot", { w: 880, h: 150, x: [0, 300], xticks: [[0, "0"], 50, 100, 150, 200, 250, 300], yticks: [], grid: false, y: [-79.2, 259.2], yaxisLine: false, xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
            stems: [{ x: [250], y: [180], cls: "2" }],
            dots: [[50, 0, "fb s2"]],
            labels: [[255.8065, 180, "$180^\\circ$", "l", "c2"], [55.8065, 0, "$0^\\circ$", "bl", "c2"], [-7.7419, 0, "Phase", "r", "dim"]] }),
        ],
        blocks: [EX([
          ["Given", given3("50\u00a0Hz: 100\u00a0A, $0^\\circ$", "250\u00a0Hz: 19\u00a0A, $180^\\circ$")],
        ])] },

      { kind: "example", part: P4, title: "Example: a rectifier current from its spectrum (2)",
        top: [T("Write $i(t)$ from the lines: 100\u00a0A at 50\u00a0Hz with $0^\\circ$, and 19\u00a0A at 250\u00a0Hz with $180^\\circ$.")],
        blocks: [EX([
          ["Find", "$i(t)$"],
          ["Model", eq("A line $A$ at $f$ with the phase $\\phi$ is $A\\cos(2\\pi f t + \\phi)$.")],
          ["Solve", eq("$100\\cos(2\\pi \\cdot 50t + 0^\\circ) = 100\\cos(100\\pi t)$"), eq("$19\\cos(2\\pi \\cdot 250t + 180^\\circ) = 19\\cos(500\\pi t + 180^\\circ)$"), eq("$i(t) = 100\\cos(100\\pi t) + 19\\cos(500\\pi t + 180^\\circ)$\u00a0A"), note("This is the same as $100\\cos(100\\pi t) - 19\\cos(500\\pi t)$.")],
          ["Check", note("250\u00a0Hz is the 5th harmonic of 50\u00a0Hz. Its line is 19\u00a0% of the 100\u00a0A line, a typical size for a rectifier.")],
        ], { start: 2 })] },

      { kind: "example", part: P4, title: "Example: a test signal from its spectrum (1)",
        top: [
          T("A test generator must make the signal with the one-sided spectrum below. Write its function $x(t)$."),
          W("fnplot", { w: 880, h: 180, x: [0, 350], xticks: [[0, "0"], 100, 200, 300], yticks: [], grid: false, y: [0, 5], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
            stems: [{ x: [0, 100, 300], y: [2, 4, 1], cls: "1", arrow: true }],
            labels: [[0, 2, "2\u00a0V", "b", "c1"], [100, 4, "4\u00a0V", "b", "c1"], [300, 1, "1\u00a0V", "b", "c1"], [-9.0323, 0, "Amplitude", "br", "dim"]] }),
          W("fnplot", { w: 880, h: 157, x: [0, 350], xticks: [[0, "0"], 100, 200, 300], yticks: [], grid: false, y: [-142.381, 97.381], yaxisLine: false, xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
            stems: [{ x: [100, 300], y: [-90, 45], cls: "2" }],
            dots: [[0, 0, "fb s2"]],
            labels: [[106.7742, -90, "$-90^\\circ$", "l", "c2"], [306.7742, 45, "$45^\\circ$", "l", "c2"], [6.7742, 0, "$0^\\circ$", "bl", "c2"], [-9.0323, 0, "Phase", "r", "dim"]] }),
        ],
        blocks: [EX([
          ["Given", given3("0\u00a0Hz: 2\u00a0V", "100\u00a0Hz: 4\u00a0V, $-90^\\circ$", "300\u00a0Hz: 1\u00a0V, $45^\\circ$")],
        ])] },

      { kind: "example", part: P4, title: "Example: a test signal from its spectrum (2)",
        top: [T("Write $x(t)$ from the lines: 2\u00a0V at 0\u00a0Hz; 4\u00a0V with $-90^\\circ$ at 100\u00a0Hz; 1\u00a0V with $45^\\circ$ at 300\u00a0Hz.")],
        blocks: [EX([
          ["Find", "$x(t)$"],
          ["Model", eq("A line $A$ at $f$ with the phase $\\phi$ is $A\\cos(2\\pi f t + \\phi)$."), eq("A line $A_0$ at $f = 0$ is the constant $A_0$."), eq("$\\omega = 2\\pi f$")],
          ["Solve", eq("$\\omega_1 = 2\\pi \\times 100 = 200\\pi$\u00a0rad/s"), eq("$\\omega_2 = 2\\pi \\times 300 = 600\\pi$\u00a0rad/s"), eq("$x(t) = 2 + 4\\cos(200\\pi t - 90^\\circ) + \\cos(600\\pi t + 45^\\circ)$\u00a0V ") + note("(the amplitude 1 is not written)")],
          ["Check", note("Three lines give three terms. The generator must make DC, 100\u00a0Hz and 300\u00a0Hz.")],
        ], { start: 2 })] },

      { kind: "concept", part: P4, title: "Complex numbers: the number j",
        blocks: [
          L([
            "Why: computer tools and the Fourier transform show a spectrum with negative frequencies. To read them, we need one new kind of number.",
            "No real number gives $-1$ when it is squared. Engineers define a new number $j$ with $j^2 = -1$.",
            "Mathematics books write $i$. Engineers write $j$, because $i$ is the current.",
            "A <b>complex number</b> is $z = a + jb$. The number $a$ is its <b>real part</b>, and $b$ is its <b>imaginary part</b>.",
            "We draw $z$ as an arrow from 0 to the point $(a, b)$. The real part is measured to the right, along the <b>real axis</b> (Re). The imaginary part is measured upward, along the <b>imaginary axis</b> (Im).",
          ]),
        ] },

      { kind: "concept", part: P4, title: "The length and the angle of an arrow",
        blocks: [
          L([
            "An angle is measured from the real axis. A positive angle turns counter-clockwise, toward the imaginary axis.",
            "The length of the arrow $a + jb$ is $\\sqrt{a^2 + b^2}$.",
            "Multiplying $z$ by a positive real number $k$ multiplies the length of the arrow by $k$. The angle stays the same.",
            "To add two complex numbers, add the real parts, then add the imaginary parts.",
          ]),
          N("Example: $z = 3 + j4$ has the length $\\sqrt{3^2 + 4^2} = \\sqrt{25} = 5$. The arrow $2z = 6 + j8$ has the length 10 and the same angle. Also, $(3 + j4) + (3 - j4) = 6$.", "key"),
        ] },

      { kind: "visual", part: P4, title: "A complex number is an arrow",
        blocks: [
          T("The arrow $3 + j4$ has the length 5 and the angle $\\theta$. The arrow $3 - j4$ is its mirror image in the real axis. To add two arrows, start the second arrow at the tip of the first. The sum goes from 0 to the tip of the second arrow."),
          W("fnplot", { w: 375, h: 380, x: [-1, 7], y: [-5, 5], xticks: [1, 2, 3, 4, 5, 6], yticks: [-4, -2, 2, 4], xlabel: "Re", xlabelAnchor: "bl", ylabel: "Im", xaxis: "zero", yaxis: "zero", pad: { l: 50, r: 70, t: 16, b: 40 },
            curves: [
              { f: (x) => 1.3333 * x, x: [0, 3], n: 2, cls: "s1" },
              { f: (x) => 4.7577 * x - 10.2731, x: [2.9074, 3], n: 2, cls: "s1" },
              { f: (x) => 0.5346 * x + 2.3962, x: [2.6032, 3], n: 2, cls: "s1" },
              { f: (x) => -1.3333 * x, x: [0, 3], n: 2, cls: "s2" },
              { f: (x) => -0.5346 * x - 2.3962, x: [2.6032, 3], n: 2, cls: "s2" },
              { f: (x) => -4.7577 * x + 10.2731, x: [2.9074, 3], n: 2, cls: "s2" },
              { f: (x) => -1.3333 * x + 7.9999, x: [3, 6], n: 2, cls: "s2 pl-dash" },
              { f: (x) => -0.5346 * x + 3.2076, x: [5.6032, 6], n: 2, cls: "s2 pl-dash" },
              { f: (x) => -4.7577 * x + 28.5462, x: [5.9074, 6], n: 2, cls: "s2 pl-dash" },
              { f: () => 0, x: [0, 6], n: 2, cls: "s3" },
              { f: (x) => 0.4663 * x - 2.7978, x: [5.5922, 6], n: 2, cls: "s3" },
              { f: (x) => -0.4663 * x + 2.7978, x: [5.5922, 6], n: 2, cls: "s3" },
              { f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), x: [0.6, 1], n: 80, cls: "s1 pl-thin" },
            ],
            labels: [[3.2, 4.6, "$3 + j4$", "l", "c1"], [3.2, -4.3, "$3 - j4$", "l", "c2"], [1.2, 2.3, "5", "r", "c1"], [1.1, 0.45, "$\\theta$", "l", "c1"], [4.5, -0.2, "sum $= 6$", "t", "c3"]] }),
        ] },

      { kind: "concept", part: P4, title: "The complex exponential",
        blocks: [
          T("Euler's formula defines the symbol $e^{j\\theta}$:"),
          M("e^{j\\theta} = \\cos\\theta + j\\sin\\theta"),
          L([
            "Read $e^{j\\theta}$ as a short name for the arrow $\\cos\\theta + j\\sin\\theta$. We use the formula as a rule. We do not prove it.",
            "Its length is $\\sqrt{\\cos^2\\theta + \\sin^2\\theta} = 1$. So $e^{j\\theta}$ is an arrow of length 1 at the angle $\\theta$.",
            "Put $-\\theta$ in place of $\\theta$: $e^{-j\\theta} = \\cos(-\\theta) + j\\sin(-\\theta)$. Since $\\cos(-\\theta) = \\cos\\theta$ and $\\sin(-\\theta) = -\\sin\\theta$, we get $e^{-j\\theta} = \\cos\\theta - j\\sin\\theta$. It is the mirror image of $e^{j\\theta}$ in the real axis.",
          ]),
        ] },

      { kind: "visual", part: P4, title: "An arrow of length 1 at the angle θ",
        blocks: [
          T("The circle has radius 1. Here $\\theta = 60^\\circ$, so $e^{j\\theta}$ ends at $\\cos 60^\\circ = 0.5$ to the right and $\\sin 60^\\circ = 0.87$ up. The arrow $e^{-j\\theta}$ is its mirror image."),
          W("fnplot", { w: 546, h: 380, x: [-1.4, 1.9], y: [-1.3, 1.3], xticks: [[-1, ""], [1, ""]], yticks: [[-1, ""], [1, ""]], grid: false, xlabel: "Re", xlabelAnchor: "bl", ylabel: "Im", xaxis: "zero", yaxis: "zero", pad: { l: 70, r: 70, t: 20, b: 40 },
            curves: [
              { f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), x: [-1, 1], n: 800, cls: "sd pl-thin" },
              { f: (x) => -Math.sqrt(Math.max(0, 1 - x * x)), x: [-1, 1], n: 800, cls: "sd pl-thin" },
              { f: (x) => Math.sqrt(Math.max(0, 0.09 - x * x)), x: [0.15, 0.3], n: 80, cls: "s1 pl-thin" },
              { f: (x) => 1.7321 * x, x: [0, 0.5], n: 2, cls: "s1" },
              { f: (x) => 11.4301 * x - 4.849, x: [0.4878, 0.5], n: 2, cls: "s1" },
              { f: (x) => 0.7002 * x + 0.5159, x: [0.3853, 0.5], n: 2, cls: "s1" },
              { f: (x) => -1.7321 * x, x: [0, 0.5], n: 2, cls: "s2" },
              { f: (x) => -0.7002 * x - 0.5159, x: [0.3853, 0.5], n: 2, cls: "s2" },
              { f: (x) => -11.4301 * x + 4.849, x: [0.4878, 0.5], n: 2, cls: "s2" },
              { f: (x) => 866.0254 * x - 433.0127, x: [0.5, 0.501], n: 2, cls: "sd pl-thin pl-dash" },
              { f: () => 0.866, x: [0, 1.3], n: 2, cls: "sd pl-thin pl-dash" },
            ],
            labels: [[0.56, 0.93, "$e^{j\\theta}$", "bl", "c1"], [0.56, -0.9, "$e^{-j\\theta}$", "tl", "c2"], [0.33, 0.13, "$\\theta$", "l", "c1"], [0.5, -0.03, "$\\cos\\theta$", "t"], [1.33, 0.866, "$\\sin\\theta$", "l"], [1.04, -0.03, "1", "tl"], [-1.04, -0.03, "$-1$", "tr"], [-0.05, 1.02, "1", "br"], [-0.05, -1.02, "$-1$", "tr"]] }),
        ] },

      { kind: "concept", part: P4, title: "A cosine is two arrows of length ½",
        blocks: [
          T("Add $e^{j\\theta}$ and $e^{-j\\theta}$. The imaginary parts, $+\\sin\\theta$ and $-\\sin\\theta$, cancel:"),
          M(["e^{j\\theta} + e^{-j\\theta} = 2\\cos\\theta", "\\cos\\theta = \\tfrac{1}{2}e^{j\\theta} + \\tfrac{1}{2}e^{-j\\theta}"]),
          W("fnplot", { w: 368, h: 240, x: [-0.15, 0.75], y: [-0.15, 0.6], xticks: [], yticks: [], grid: false, yaxisLine: false, xlabel: "Re", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 60, r: 80, t: 20, b: 30 },
            curves: [
              { f: (x) => 1.7321 * x, x: [0, 0.25], n: 2, cls: "s1" },
              { f: (x) => 11.4301 * x - 2.4245, x: [0.2448, 0.25], n: 2, cls: "s1" },
              { f: (x) => 0.7002 * x + 0.258, x: [0.2009, 0.25], n: 2, cls: "s1" },
              { f: (x) => -1.7321 * x + 0.866, x: [0.25, 0.5], n: 2, cls: "s2" },
              { f: (x) => -0.7002 * x + 0.3501, x: [0.4509, 0.5], n: 2, cls: "s2" },
              { f: (x) => -11.4301 * x + 5.715, x: [0.4948, 0.5], n: 2, cls: "s2" },
              { f: () => 0, x: [0, 0.5], n: 2, cls: "s3" },
              { f: (x) => 0.4663 * x - 0.2332, x: [0.4456, 0.5], n: 2, cls: "s3" },
              { f: (x) => -0.4663 * x + 0.2332, x: [0.4456, 0.5], n: 2, cls: "s3" },
            ],
            labels: [[0.07, 0.25, "$\\tfrac{1}{2}e^{j\\theta}$", "r", "c1"], [0.43, 0.25, "$\\tfrac{1}{2}e^{-j\\theta}$", "l", "c2"], [0.25, -0.02, "$\\cos\\theta$", "t", "c3"]] }),
          T("Here $\\theta = 60^\\circ$. The arrow $\\tfrac{1}{2}e^{-j\\theta}$ starts at the tip of $\\tfrac{1}{2}e^{j\\theta}$, and the sum ends on the real axis at $\\cos\\theta$. So a cosine is the sum of two arrows of length ½."),
        ] },

      { kind: "concept", part: P4, title: "A turning arrow",
        blocks: [
          L([
            "Now let the angle grow with time: $\\theta = 2\\pi f t + \\phi$. At $t = 0$, the angle is $\\phi$.",
            "After one period $T = 1/f$, the angle has grown by $2\\pi f \\times (1/f) = 2\\pi$. This is one full turn.",
            "So the arrow $e^{j(2\\pi f t + \\phi)}$ makes $f$ turns in one second, counter-clockwise.",
            "The arrow $e^{-j(2\\pi f t + \\phi)}$ has the angle $-(2\\pi f t + \\phi)$. This angle becomes more negative as time grows. So this arrow makes $f$ turns in one second, clockwise.",
          ]),
          W("fnplot", { w: 406, h: 208, x: [-2, 2], y: [-1.08, 1.25], xticks: [], yticks: [], grid: false, xlabel: "Re", xlabelAnchor: "bl", ylabel: "Im", xaxis: "zero", yaxis: "zero", pad: { l: 30, r: 60, t: 10, b: 14 },
            curves: [
              { f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), x: [-1, 1], n: 800, cls: "sd pl-thin" },
              { f: (x) => -Math.sqrt(Math.max(0, 1 - x * x)), x: [-1, 1], n: 800, cls: "sd pl-thin" },
              { f: (x) => 0.5774 * x, x: [0, 0.866], n: 2, cls: "sd" },
              { f: (x) => 1.4281 * x - 0.7368, x: [0.7915, 0.866], n: 2, cls: "sd" },
              { f: (x) => 0.0875 * x + 0.4242, x: [0.7365, 0.866], n: 2, cls: "sd" },
              { f: (x) => -1.7321 * x - 0, x: [-0.5, 0], n: 2, cls: "s1" },
              { f: (x) => -0.7002 * x + 0.5159, x: [-0.5, -0.3935], n: 2, cls: "s1" },
              { f: (x) => -11.4301 * x - 4.849, x: [-0.5, -0.4887], n: 2, cls: "s1" },
              { f: (x) => Math.sqrt(Math.max(0, 0.25 - x * x)), x: [-0.25, 0.433], n: 80, cls: "s2" },
              { f: (x) => 1.4281 * x + 0.79, x: [-0.25, -0.1926], n: 2, cls: "s2" },
              { f: (x) => 0.0875 * x + 0.4549, x: [-0.25, -0.1504], n: 2, cls: "s2" },
              { f: (x) => Math.sqrt(Math.max(0, 0.16 - x * x)), x: [0.3464, 0.4], n: 80, cls: "sd pl-thin" },
            ],
            labels: [[0.95, 0.62, "$t = 0$", "l", "dim"], [-0.55, 0.88, "$t = T/4$", "br", "c1"], [0.62, 0.15, "$\\phi$", "l", "dim"]] }),
          T("Dark grey: the arrow $e^{j(2\\pi f t + \\phi)}$ at $t = 0$, at the angle $\\phi$. Blue: the same arrow at $t = T/4$. It has turned a quarter turn, $90^\\circ$, counter-clockwise."),
        ] },

      { kind: "visual", part: P4, title: "Two arrows of length A/2 make one cosine",
        blocks: [
          T("Two arrows of length $A/2$ turn in opposite directions. Each makes $f$ turns in one second. Added tip to tail, they always end on the real axis, at $A\\cos(2\\pi f t + \\phi)$."),
          W("fnplot", { w: 594, h: 420, x: [-1.4, 2.8], y: [-1.6, 1.6], xticks: [], yticks: [], grid: false, xlabel: "Re", xlabelAnchor: "bl", ylabel: "Im", xaxis: "zero", yaxis: "zero", pad: { l: 30, r: 60, t: 16, b: 20 },
            curves: [
              { f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), x: [-1, 1], n: 800, cls: "sd pl-thin" },
              { f: (x) => -Math.sqrt(Math.max(0, 1 - x * x)), x: [-1, 1], n: 800, cls: "sd pl-thin" },
              { f: (x) => 1.1918 * x, x: [0, 0.6428], n: 2, cls: "s1" },
              { f: (x) => 3.7321 * x - 1.6329, x: [0.6066, 0.6428], n: 2, cls: "s1" },
              { f: (x) => 0.4663 * x + 0.4663, x: [0.5159, 0.6428], n: 2, cls: "s1" },
              { f: (x) => -1.1918 * x, x: [0, 0.6428], n: 2, cls: "s2" },
              { f: (x) => -0.4663 * x - 0.4663, x: [0.5159, 0.6428], n: 2, cls: "s2" },
              { f: (x) => -3.7321 * x + 1.6329, x: [0.6066, 0.6428], n: 2, cls: "s2" },
              { f: (x) => -1.1918 * x + 1.5321, x: [0.6428, 1.2856], n: 2, cls: "s2 pl-dash" },
              { f: (x) => -0.4663 * x + 0.5995, x: [1.1587, 1.2856], n: 2, cls: "s2 pl-dash" },
              { f: (x) => -3.7321 * x + 4.7979, x: [1.2493, 1.2856], n: 2, cls: "s2 pl-dash" },
              { f: () => 0, x: [0, 1.2856], n: 2, cls: "s3" },
              { f: (x) => 0.4663 * x - 0.5995, x: [1.1587, 1.2856], n: 2, cls: "s3" },
              { f: (x) => -0.4663 * x + 0.5995, x: [1.1587, 1.2856], n: 2, cls: "s3" },
              { f: (x) => Math.sqrt(Math.max(0, 1.3924 - x * x)), x: [0.4987, 0.9666], n: 80, cls: "s1" },
              { f: () => 1.0694, x: [0.4987, 0.5987], n: 2, cls: "s1" },
              { f: (x) => -1.1918 * x + 1.6638, x: [0.4987, 0.563], n: 2, cls: "s1" },
              { f: (x) => -Math.sqrt(Math.max(0, 1.3924 - x * x)), x: [0.4987, 0.9666], n: 80, cls: "s2" },
              { f: (x) => 1.1918 * x - 1.6638, x: [0.4987, 0.563], n: 2, cls: "s2" },
              { f: () => -1.0694, x: [0.4987, 0.5987], n: 2, cls: "s2" },
            ],
            labels: [[0.95, 1.25, "$\\tfrac{A}{2}e^{j(2\\pi f t + \\phi)}$", "bl", "c1"], [0.95, -1.25, "$\\tfrac{A}{2}e^{-j(2\\pi f t + \\phi)}$", "tl", "c2"], [1.02, 0.98, "$+f$", "l", "c1"], [1.02, -0.98, "$-f$", "l", "c2"], [1.33, -0.05, "$A\\cos(2\\pi f t + \\phi)$", "tl", "c3"]] }),
        ] },

      { kind: "concept", part: P4, title: "The two-sided line spectrum (1)",
        blocks: [
          T("Multiply the rule $\\cos\\theta = \\tfrac{1}{2}e^{j\\theta} + \\tfrac{1}{2}e^{-j\\theta}$ by $A$. Then put $\\theta = 2\\pi f t + \\phi$:"),
          M("A\\cos(2\\pi f t + \\phi) = \\frac{A}{2}e^{j(2\\pi f t + \\phi)} + \\frac{A}{2}e^{-j(2\\pi f t + \\phi)}"),
          T("Write the second arrow with a minus sign in front of $f$:"),
          M("e^{-j(2\\pi f t + \\phi)} = e^{j(2\\pi (-f) t - \\phi)}"),
          G([W("fnplot", { w: 300, h: 230, x: [-0.45, 1.75], y: [-1.05, 1.05], xticks: [], yticks: [], grid: false, xlabel: "Re", xlabelAnchor: "bl", ylabel: "Im", xaxis: "zero", yaxis: "zero", pad: { l: 30, r: 60, t: 16, b: 16 },
            curves: [
              { f: (x) => 0.8391 * x, x: [0, 0.766], n: 2, cls: "s1" },
              { f: (x) => 2.1445 * x - 1, x: [0.7069, 0.766], n: 2, cls: "s1" },
              { f: (x) => 0.2679 * x + 0.4376, x: [0.6308, 0.766], n: 2, cls: "s1" },
              { f: (x) => -0.8391 * x, x: [0, 0.766], n: 2, cls: "s2" },
              { f: (x) => -0.2679 * x - 0.4376, x: [0.6308, 0.766], n: 2, cls: "s2" },
              { f: (x) => -2.1445 * x + 1, x: [0.7069, 0.766], n: 2, cls: "s2" },
              { f: (x) => Math.sqrt(Math.max(0, 0.16 - x * x)), x: [0.3064, 0.4], n: 80, cls: "s1 pl-thin" },
              { f: (x) => -Math.sqrt(Math.max(0, 0.16 - x * x)), x: [0.3064, 0.4], n: 80, cls: "s2 pl-thin" },
            ],
            labels: [[0.82, 0.66, "$\\tfrac{A}{2}e^{j\\phi}$", "l", "c1"], [0.82, -0.66, "$\\tfrac{A}{2}e^{-j\\phi}$", "l", "c2"], [0.45, 0.17, "$\\phi$", "l", "c1"], [0.45, -0.17, "$-\\phi$", "l", "c2"]] }), W("fnplot", { w: 560, h: 230, x: [-1.6, 1.6], y: [0, 1.3], xticks: [[-1, "$-f$"], [0, "0"], [1, "$+f$"]], yticks: [], grid: false, yaxisLine: false, xlabel: "$f$", xlabelAnchor: "bl", pad: { l: 30, r: 60, t: 50, b: 40 },
            stems: [{ x: [1], y: [1], cls: "1", arrow: true }, { x: [-1], y: [1], cls: "2", arrow: true }],
            labels: [[1, 1, "$A/2$, phase $+\\phi$", "b", "c1"], [-1, 1, "$A/2$, phase $-\\phi$", "b", "c2"]] })], { gap: 40 }),
          T("Left: the two arrows at $t = 0$. Right: the two lines that they give in the spectrum."),
        ] },

      { kind: "concept", part: P4, title: "The two-sided line spectrum (2)",
        blocks: [
          L([
            "Each arrow gives one line. The height of the line is the length of the arrow, $A/2$.",
            "The frequency of the line is the number of turns in one second. A counter-clockwise turn counts as $+f$. A clockwise turn counts as $-f$.",
            "The phase of the line is the angle of the arrow at $t = 0$. It is $+\\phi$ for the first arrow and $-\\phi$ for the second arrow.",
            "A negative frequency is not a new frequency. It is the clockwise half of the same cosine.",
            "A DC term $A_0$ does not turn. It stays one line of height $A_0$ at $f = 0$.",
          ]),
          N("This is the <b>two-sided</b> spectrum. Computer tools, such as MATLAB or Python, give spectra in this form.", "key"),
        ] },

      { kind: "visual", part: P4, title: "One-sided and two-sided amplitudes",
        blocks: [
          T("$x(t) = 2 + 3\\cos(2\\pi \\cdot 100t - 60^\\circ) + 1.5\\cos(2\\pi \\cdot 300t + 45^\\circ)$\u00a0V. Top: one-sided. Bottom: two-sided. Each sinusoid line splits into two lines of half the height. The DC line stays."),
          W("fnplot", { w: 1000, h: 180, x: [-360, 360], xticks: [-300, -100, [0, "0"], 100, 300], yticks: [], grid: false, y: [0, 3.75], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
            stems: [{ x: [0, 100, 300], y: [2, 3, 1.5], cls: "1", arrow: true }],
            labels: [[0, 2, "2\u00a0V", "b", "c1"], [100, 3, "3\u00a0V", "b", "c1"], [300, 1.5, "1.5\u00a0V", "b", "c1"], [-375.5676, 0, "One-sided", "br", "dim"]] }),
          W("fnplot", { w: 1000, h: 180, x: [-360, 360], xticks: [-300, -100, [0, "0"], 100, 300], yticks: [], grid: false, y: [0, 3.75], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
            stems: [{ x: [-300, -100, 0, 100, 300], y: [0.75, 1.5, 2, 1.5, 0.75], cls: "1", arrow: true }],
            labels: [[-300, 0.75, "0.75\u00a0V", "b", "c1"], [-100, 1.5, "1.5\u00a0V", "b", "c1"], [0, 2, "2\u00a0V", "b", "c1"], [100, 1.5, "1.5\u00a0V", "b", "c1"], [300, 0.75, "0.75\u00a0V", "b", "c1"], [-375.5676, 0, "Two-sided", "br", "dim"]] }),
        ] },

      { kind: "visual", part: P4, title: "One-sided and two-sided phases",
        blocks: [
          T("The same $x(t)$. Top: one-sided phase. Bottom: two-sided phase. At $-f$ the phase changes its sign: $+60^\\circ$ at $-100$\u00a0Hz and $-45^\\circ$ at $-300$\u00a0Hz."),
          W("fnplot", { w: 1000, h: 150, x: [-360, 360], xticks: [-300, -100, [0, "0"], 100, 300], yticks: [], grid: false, y: [-106.2, 91.2], yaxis: "zero", xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
            stems: [{ x: [100, 300], y: [-60, 45], cls: "2" }],
            dots: [[0, 0, "fb s2"]],
            labels: [[111.6757, -60, "$-60^\\circ$", "l", "c2"], [311.6757, 45, "$45^\\circ$", "l", "c2"], [11.6757, 0, "$0^\\circ$", "bl", "c2"], [-375.5676, 0, "One-sided", "r", "dim"]] }),
          W("fnplot", { w: 1000, h: 150, x: [-360, 360], xticks: [-300, -100, [0, "0"], 100, 300], yticks: [], grid: false, y: [-112.381, 112.381], yaxis: "zero", xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
            stems: [{ x: [-300, -100, 100, 300], y: [-45, 60, -60, 45], cls: "2" }],
            dots: [[0, 0, "fb s2"]],
            labels: [[-288.3243, -45, "$-45^\\circ$", "l", "c2"], [-88.3243, 60, "$60^\\circ$", "l", "c2"], [111.6757, -60, "$-60^\\circ$", "l", "c2"], [311.6757, 45, "$45^\\circ$", "l", "c2"], [11.6757, 0, "$0^\\circ$", "bl", "c2"], [-375.5676, 0, "Two-sided", "r", "dim"]] }),
        ] },

      { kind: "concept", part: P4, title: "How to draw a two-sided spectrum",
        blocks: [
          L([
            "Write every term in standard form $A\\cos(2\\pi f t + \\phi)$, as for the one-sided spectrum.",
            "Draw the DC term $A_0$ as one line of height $A_0$ at $f = 0$.",
            "For each sinusoid, draw a line of height $A/2$ at $+f$ and another at $-f$.",
            "Phase: draw $+\\phi$ at $+f$ and $-\\phi$ at $-f$. Write the value on every line.",
          ], { ordered: true }),
          T("A phase of $180^\\circ$ stays $180^\\circ$ at $-f$, because $-180^\\circ$ and $180^\\circ$ are the same angle."),
          N("Back from a drawing: a line at $f = 0$ is the DC term $A_0$. Do not double it. For each pair of lines at $\\pm f$, $A = 2 \\times$ height, and $\\phi$ is the phase at $+f$. The pair is $A\\cos(2\\pi f t + \\phi)$.", "key"),
          T("Check: the amplitude plot is the same on both sides of $f = 0$. The phase plot changes its sign."),
        ] },

      { kind: "example", part: P4, title: "Example: draw a two-sided spectrum (1)",
        top: [T("Draw the two-sided amplitude and phase spectra of $x(t) = 5 + 8\\cos(60\\pi t + 30^\\circ)$\u00a0V. A computer tool shows a measured signal in this form.")],
        blocks: [EX([
          ["Given", eq("$x(t) = 5 + 8\\cos(60\\pi t + 30^\\circ)$\u00a0V")],
          ["Find", "the two-sided amplitude and phase spectra"],
          ["Model", eq("A cosine gives lines of height $A/2$ at $+f$ and at $-f$."), eq("The phase is $+\\phi$ at $+f$ and $-\\phi$ at $-f$."), eq("A DC term stays one line $A_0$ at $f = 0$.")],
          ["Solve", eq("$f = 60\\pi/2\\pi = 30$\u00a0Hz"), eq("$A/2 = 8/2 = 4$\u00a0V"), eq("The phase at $+30$\u00a0Hz is $+30^\\circ$."), eq("The phase at $-30$\u00a0Hz is $-30^\\circ$.")],
        ])] },

      { kind: "example", part: P4, title: "Example: draw a two-sided spectrum (2)",
        top: [T("Draw the lines: 5\u00a0V at 0\u00a0Hz; 4\u00a0V at $\\pm30$\u00a0Hz, with $+30^\\circ$ at $+30$\u00a0Hz and $-30^\\circ$ at $-30$\u00a0Hz.")],
        blocks: [EX([
          ["Solve", W("fnplot", { w: 880, h: 200, x: [-40, 40], xticks: [-40, -30, -20, -10, [0, "0"], 10, 20, 30, 40], yticks: [], grid: false, y: [0, 6.25], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
              stems: [{ x: [-30, 0, 30], y: [4, 5, 4], cls: "1", arrow: true }],
              labels: [[-30, 4, "4\u00a0V", "b", "c1"], [0, 5, "5\u00a0V", "b", "c1"], [30, 4, "4\u00a0V", "b", "c1"], [-42.0645, 0, "Amplitude", "br", "dim"]] }),
            W("fnplot", { w: 880, h: 150, x: [-40, 40], xticks: [-40, -30, -20, -10, [0, "0"], 10, 20, 30, 40], yticks: [], grid: false, y: [-56.4, 56.4], yaxis: "zero", xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
              stems: [{ x: [-30, 30], y: [-30, 30], cls: "2" }],
              dots: [[0, 0, "fb s2"]],
              labels: [[-28.4516, -30, "$-30^\\circ$", "l", "c2"], [31.5484, 30, "$30^\\circ$", "l", "c2"], [1.5484, 0, "$0^\\circ$", "bl", "c2"], [-42.0645, 0, "Phase", "r", "dim"]] })],
          ["Check", note("4\u00a0V + 4\u00a0V = 8\u00a0V. This is the amplitude $A$ of the cosine.")],
        ], { start: 5 })] },

      { kind: "example", part: P4, title: "Example: a two-sided spectrum with a sine (1)",
        top: [T("Draw the two-sided spectra of $x(t) = 5 - 8\\cos(60\\pi t + 30^\\circ) + 6\\sin(100\\pi t)$\u00a0V. Its standard form comes from the one-sided example.")],
        blocks: [EX([
          ["Given", eq("$x(t) = 5 + 8\\cos(60\\pi t - 150^\\circ) + 6\\cos(100\\pi t - 90^\\circ)$\u00a0V")],
          ["Find", "the two-sided amplitude and phase spectra"],
          ["Model", eq("A cosine gives lines of height $A/2$ at $+f$ and at $-f$."), eq("The phase is $+\\phi$ at $+f$ and $-\\phi$ at $-f$."), eq("A DC term stays one line $A_0$ at $f = 0$.")],
          ["Solve", eq("30\u00a0Hz: $A/2 = 8/2 = 4$\u00a0V"), eq("50\u00a0Hz: $A/2 = 6/2 = 3$\u00a0V"), eq("The phase is $-150^\\circ$ at $+30$\u00a0Hz and $+150^\\circ$ at $-30$\u00a0Hz."), eq("The phase is $-90^\\circ$ at $+50$\u00a0Hz and $+90^\\circ$ at $-50$\u00a0Hz.")],
        ])] },

      { kind: "example", part: P4, title: "Example: a two-sided spectrum with a sine (2)",
        top: [T("Draw the lines: 5\u00a0V at 0\u00a0Hz; 4\u00a0V at $\\pm30$\u00a0Hz; 3\u00a0V at $\\pm50$\u00a0Hz, with the phases found before.")],
        blocks: [EX([
          ["Solve", W("fnplot", { w: 880, h: 200, x: [-60, 60], xticks: [-50, -30, [0, "0"], 30, 50], yticks: [], grid: false, y: [0, 6.25], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
              stems: [{ x: [-50, -30, 0, 30, 50], y: [3, 4, 5, 4, 3], cls: "1", arrow: true }],
              labels: [[-50, 3, "3\u00a0V", "b", "c1"], [-30, 4, "4\u00a0V", "b", "c1"], [0, 5, "5\u00a0V", "b", "c1"], [30, 4, "4\u00a0V", "b", "c1"], [50, 3, "3\u00a0V", "b", "c1"], [-63.0968, 0, "Amplitude", "br", "dim"]] }),
            W("fnplot", { w: 880, h: 190, x: [-60, 60], xticks: [-50, -30, [0, "0"], 30, 50], yticks: [], grid: false, y: [-223.3333, 223.3333], yaxis: "zero", xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
              stems: [{ x: [-50, -30, 30, 50], y: [90, 150, -150, -90], cls: "2" }],
              dots: [[0, 0, "fb s2"]],
              labels: [[-47.6774, 90, "$90^\\circ$", "l", "c2"], [-27.6774, 150, "$150^\\circ$", "l", "c2"], [32.3226, -150, "$-150^\\circ$", "l", "c2"], [52.3226, -90, "$-90^\\circ$", "l", "c2"], [2.3226, 0, "$0^\\circ$", "bl", "c2"], [-63.0968, 0, "Phase", "r", "dim"]] })],
          ["Check", note("4\u00a0V + 4\u00a0V = 8\u00a0V and 3\u00a0V + 3\u00a0V = 6\u00a0V: the amplitudes of the two cosines.")],
        ], { start: 5 })] },

      { kind: "example", part: P4, title: "Example: read a two-sided spectrum (1)",
        top: [
          T("A computer gives this two-sided spectrum of a measured voltage. An engineer must know the DC value and the size of the 100\u00a0Hz part. Write the function $x(t)$."),
          W("fnplot", { w: 880, h: 180, x: [-150, 150], xticks: [-150, -100, -50, [0, "0"], 50, 100, 150], yticks: [], grid: false, y: [0, 3.75], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
            stems: [{ x: [-100, 0, 100], y: [3, 2, 3], cls: "1", arrow: true }],
            labels: [[-100, 3, "3\u00a0V", "b", "c1"], [0, 2, "2\u00a0V", "b", "c1"], [100, 3, "3\u00a0V", "b", "c1"], [-157.7419, 0, "Amplitude", "br", "dim"]] }),
          W("fnplot", { w: 880, h: 150, x: [-150, 150], xticks: [-150, -100, -50, [0, "0"], 50, 100, 150], yticks: [], grid: false, y: [-84.6, 84.6], yaxis: "zero", xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
            stems: [{ x: [-100, 100], y: [45, -45], cls: "2" }],
            dots: [[0, 0, "fb s2"]],
            labels: [[-94.1935, 45, "$45^\\circ$", "l", "c2"], [105.8065, -45, "$-45^\\circ$", "l", "c2"], [5.8065, 0, "$0^\\circ$", "bl", "c2"], [-157.7419, 0, "Phase", "r", "dim"]] }),
        ],
        blocks: [EX([
          ["Given", given3("0\u00a0Hz: 2\u00a0V", "$+100$\u00a0Hz: 3\u00a0V, $-45^\\circ$")],
        ])] },

      { kind: "example", part: P4, title: "Example: read a two-sided spectrum (2)",
        top: [T("Write $x(t)$ from the lines: 2\u00a0V at 0\u00a0Hz; 3\u00a0V at $\\pm100$\u00a0Hz, with the phase $-45^\\circ$ at $+100$\u00a0Hz.")],
        blocks: [EX([
          ["Find", "$x(t)$"],
          ["Model", eq("For a pair at $\\pm f$: $A = 2 \\times$ height, and $\\phi$ is the phase at $+f$."), eq("The pair is the term $A\\cos(2\\pi f t + \\phi)$."), eq("A line $A_0$ at $f = 0$ is the constant $A_0$. Do not double it.")],
          ["Solve", eq("$A_0 = 2$\u00a0V"), eq("$A = 2 \\times 3 = 6$\u00a0V"), eq("$\\phi = -45^\\circ$"), eq("$x(t) = 2 + 6\\cos(200\\pi t - 45^\\circ)$\u00a0V")],
          ["Check", note("The voltage holds 2\u00a0V DC and a 100\u00a0Hz sinusoid of 6\u00a0V peak. The phase at $-100$\u00a0Hz is $+45^\\circ$, as the two-sided rule says: the phase at $-f$ is $-\\phi$.")],
        ], { start: 2 })] },

      { kind: "example", part: P4, title: "Example: read the spectrum of a current (1)",
        top: [
          T("A computer gives this two-sided spectrum of a load current. Write the function $i(t)$."),
          W("fnplot", { w: 880, h: 180, x: [-200, 200], xticks: [-200, -150, -100, -50, [0, "0"], 50, 100, 150, 200], yticks: [], grid: false, y: [0, 5], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
            stems: [{ x: [-150, -50, 50, 150], y: [1, 4, 4, 1], cls: "1", arrow: true }],
            labels: [[-150, 1, "1\u00a0A", "b", "c1"], [-50, 4, "4\u00a0A", "b", "c1"], [50, 4, "4\u00a0A", "b", "c1"], [150, 1, "1\u00a0A", "b", "c1"], [-210.3226, 0, "Amplitude", "br", "dim"]] }),
          W("fnplot", { w: 880, h: 176, x: [-200, 200], xticks: [-200, -150, -100, -50, [0, "0"], 50, 100, 150, 200], yticks: [], grid: false, y: [-142.381, 142.381], yaxis: "zero", xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
            stems: [{ x: [-150, 150], y: [90, -90], cls: "2" }],
            dots: [[-50, 0, "fb s2"], [50, 0, "fb s2"]],
            labels: [[-142.2581, 90, "$90^\\circ$", "l", "c2"], [157.7419, -90, "$-90^\\circ$", "l", "c2"], [-42.2581, 0, "$0^\\circ$", "bl", "c2"], [57.7419, 0, "$0^\\circ$", "bl", "c2"], [-210.3226, 0, "Phase", "r", "dim"]] }),
        ],
        blocks: [EX([
          ["Given", given3("$+50$\u00a0Hz: 4\u00a0A, $0^\\circ$", "$+150$\u00a0Hz: 1\u00a0A, $-90^\\circ$")],
        ])] },

      { kind: "example", part: P4, title: "Example: read the spectrum of a current (2)",
        top: [T("Write $i(t)$: 4\u00a0A at $\\pm50$\u00a0Hz with $0^\\circ$; 1\u00a0A at $\\pm150$\u00a0Hz with $-90^\\circ$ at $+150$\u00a0Hz.")],
        blocks: [EX([
          ["Find", "$i(t)$"],
          ["Model", eq("For a pair at $\\pm f$: $A = 2 \\times$ height, and $\\phi$ is the phase at $+f$."), eq("The pair is the term $A\\cos(2\\pi f t + \\phi)$.")],
          ["Solve", eq("50\u00a0Hz: $A = 2 \\times 4 = 8$\u00a0A"), eq("150\u00a0Hz: $A = 2 \\times 1 = 2$\u00a0A"), eq("$i(t) = 8\\cos(2\\pi \\cdot 50t) + 2\\cos(2\\pi \\cdot 150t - 90^\\circ)$\u00a0A"), eq("$i(t) = 8\\cos(100\\pi t) + 2\\cos(300\\pi t - 90^\\circ)$\u00a0A")],
          ["Check", note("There is no line at 0\u00a0Hz, so the current has no DC. The 150\u00a0Hz term is the 3rd harmonic of 50\u00a0Hz.")],
        ], { start: 2 })] },

      { kind: "practice", part: P4, title: "Practice: draw a one-sided spectrum (1)",
        top: [T("Draw the one-sided amplitude and phase spectra of $y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\cos(200\\pi t - 30^\\circ)$\u00a0V.")],
        answer: [EX([
          ["Given", eq("$y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\cos(200\\pi t - 30^\\circ)$\u00a0V")],
          ["Find", "the one-sided amplitude and phase spectra"],
          ["Model", eq("$-\\cos\\theta = \\cos(\\theta + 180^\\circ)$"), eq("$f = \\omega/2\\pi$")],
        ])] },

      { kind: "practice", part: P4, title: "Practice: draw a one-sided spectrum (2)",
        top: [T("Draw the one-sided amplitude and phase spectra of $y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\cos(200\\pi t - 30^\\circ)$\u00a0V.")],
        answer: [EX([
          ["Solve", eq("$-2\\cos(200\\pi t - 30^\\circ) = 2\\cos(200\\pi t + 150^\\circ)$"), eq("$f = 80\\pi/2\\pi = 40$\u00a0Hz"), eq("$f = 200\\pi/2\\pi = 100$\u00a0Hz"),
            TB(["$f$ (Hz)", "0", "40", "100"], [
              ["$A$ (V)", "3", "4", "2"],
              ["$\\phi$", "$0^\\circ$", "$45^\\circ$", "$150^\\circ$"],
            ], { center: [1, 2, 3], widths: [180, 140, 140, 140] })],
        ], { start: 4 })] },

      { kind: "practice", part: P4, title: "Practice: draw a one-sided spectrum (3)",
        top: [T("Draw the one-sided spectra of $y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\cos(200\\pi t - 30^\\circ)$\u00a0V.")],
        answer: [EX([
          ["Solve", W("fnplot", { w: 860, h: 160, x: [0, 120], xticks: [[0, "0"], 20, 40, 60, 80, 100, 120], yticks: [], grid: false, y: [0, 5], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
              stems: [{ x: [0, 40, 100], y: [3, 4, 2], cls: "1", arrow: true }],
              labels: [[0, 3, "3\u00a0V", "b", "c1"], [40, 4, "4\u00a0V", "b", "c1"], [100, 2, "2\u00a0V", "b", "c1"], [-3.2, 0, "Amplitude", "br", "dim"]] }),
            W("fnplot", { w: 860, h: 160, x: [0, 120], xticks: [[0, "0"], 20, 40, 60, 80, 100, 120], yticks: [], grid: false, y: [-55, 205], yaxisLine: false, xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
              stems: [{ x: [40, 100], y: [45, 150], cls: "2" }],
              dots: [[0, 0, "fb s2"]],
              labels: [[42.4, 45, "$45^\\circ$", "l", "c2"], [102.4, 150, "$150^\\circ$", "l", "c2"], [2.4, 0, "$0^\\circ$", "bl", "c2"], [-3.2, 0, "Phase", "r", "dim"]] })],
          ["Check", note("All amplitudes are positive. The signal holds DC, 40\u00a0Hz and 100\u00a0Hz.")],
        ], { start: 5 })] },

      { kind: "practice", part: P4, title: "Practice: read a one-sided spectrum (1)",
        top: [
          T("Write the function $i(t)$ of a load current from its measured spectrum below."),
          W("fnplot", { w: 880, h: 170, x: [0, 300], xticks: [[0, "0"], 50, 100, 150, 200, 250, 300], yticks: [], grid: false, y: [0, 12.5], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
            stems: [{ x: [50, 150, 250], y: [10, 3, 2], cls: "1", arrow: true }],
            labels: [[50, 10, "10\u00a0A", "b", "c1"], [150, 3, "3\u00a0A", "b", "c1"], [250, 2, "2\u00a0A", "b", "c1"], [-7.7419, 0, "Amplitude", "br", "dim"]] }),
          W("fnplot", { w: 880, h: 176, x: [0, 300], xticks: [[0, "0"], 50, 100, 150, 200, 250, 300], yticks: [], grid: false, y: [-142.381, 142.381], yaxisLine: false, xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
            stems: [{ x: [150, 250], y: [-90, 90], cls: "2" }],
            dots: [[50, 0, "fb s2"]],
            labels: [[155.8065, -90, "$-90^\\circ$", "l", "c2"], [255.8065, 90, "$90^\\circ$", "l", "c2"], [55.8065, 0, "$0^\\circ$", "bl", "c2"], [-7.7419, 0, "Phase", "r", "dim"]] }),
        ],
        answer: [EX([
          ["Given", given3("50\u00a0Hz: 10\u00a0A, $0^\\circ$", "150\u00a0Hz: 3\u00a0A, $-90^\\circ$", "250\u00a0Hz: 2\u00a0A, $90^\\circ$")],
        ])] },

      { kind: "practice", part: P4, title: "Practice: read a one-sided spectrum (2)",
        top: [T("Write $i(t)$ from the lines: 10\u00a0A at 50\u00a0Hz with $0^\\circ$; 3\u00a0A at 150\u00a0Hz with $-90^\\circ$; 2\u00a0A at 250\u00a0Hz with $90^\\circ$.")],
        answer: [EX([
          ["Find", "$i(t)$"],
          ["Model", eq("A line $A$ at $f$ with the phase $\\phi$ is $A\\cos(2\\pi f t + \\phi)$.")],
          ["Solve", eq("$10\\cos(2\\pi \\cdot 50t) = 10\\cos(100\\pi t)$"), eq("$3\\cos(2\\pi \\cdot 150t - 90^\\circ) = 3\\cos(300\\pi t - 90^\\circ)$"), eq("$2\\cos(2\\pi \\cdot 250t + 90^\\circ) = 2\\cos(500\\pi t + 90^\\circ)$"), eq("$i(t) = 10\\cos(100\\pi t) + 3\\cos(300\\pi t - 90^\\circ) + 2\\cos(500\\pi t + 90^\\circ)$\u00a0A")],
          ["Check", note("The lines at 150\u00a0Hz and 250\u00a0Hz are the 3rd and the 5th harmonics of 50\u00a0Hz.")],
        ], { start: 2 })] },

      { kind: "practice", part: P4, title: "Practice: draw a two-sided spectrum (1)",
        top: [T("Draw the two-sided amplitude and phase spectra of $y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\cos(200\\pi t - 30^\\circ)$\u00a0V.")],
        answer: [EX([
          ["Given", eq("$y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\cos(200\\pi t - 30^\\circ)$\u00a0V")],
          ["Find", "the two-sided amplitude and phase spectra"],
          ["Model", eq("$-\\cos\\theta = \\cos(\\theta + 180^\\circ)$"), eq("$f = \\omega/2\\pi$"), eq("A cosine gives lines of height $A/2$ at $+f$ and at $-f$."), eq("The phase is $+\\phi$ at $+f$ and $-\\phi$ at $-f$."), eq("A DC term stays one line $A_0$ at $f = 0$.")],
        ])] },

      { kind: "practice", part: P4, title: "Practice: draw a two-sided spectrum (2)",
        top: [T("Draw the two-sided amplitude and phase spectra of $y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\cos(200\\pi t - 30^\\circ)$\u00a0V.")],
        answer: [EX([
          ["Solve", eq("$-2\\cos(200\\pi t - 30^\\circ) = 2\\cos(200\\pi t + 150^\\circ)$"), eq("$f = 80\\pi/2\\pi = 40$\u00a0Hz"), eq("$f = 200\\pi/2\\pi = 100$\u00a0Hz"), eq("40\u00a0Hz: $A/2 = 4/2 = 2$\u00a0V"), eq("100\u00a0Hz: $A/2 = 2/2 = 1$\u00a0V"), eq("The phase is $+45^\\circ$ at $+40$\u00a0Hz and $-45^\\circ$ at $-40$\u00a0Hz."), eq("The phase is $+150^\\circ$ at $+100$\u00a0Hz and $-150^\\circ$ at $-100$\u00a0Hz.")],
        ], { start: 4 })] },

      { kind: "practice", part: P4, title: "Practice: draw a two-sided spectrum (3)",
        top: [T("Draw the two-sided amplitude and phase spectra of $y(t) = 3 + 4\\cos(80\\pi t + 45^\\circ) - 2\\cos(200\\pi t - 30^\\circ)$\u00a0V.")],
        answer: [EX([
          ["Solve", W("fnplot", { w: 860, h: 160, x: [-120, 120], xticks: [-100, -40, [0, "0"], 40, 100], yticks: [], grid: false, y: [0, 3.75], yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
              stems: [{ x: [-100, -40, 0, 40, 100], y: [1, 2, 3, 2, 1], cls: "1", arrow: true }],
              labels: [[-100, 1, "1\u00a0V", "b", "c1"], [-40, 2, "2\u00a0V", "b", "c1"], [0, 3, "3\u00a0V", "b", "c1"], [40, 2, "2\u00a0V", "b", "c1"], [100, 1, "1\u00a0V", "b", "c1"], [-126.4, 0, "Amplitude", "br", "dim"]] }),
            W("fnplot", { w: 860, h: 170, x: [-120, 120], xticks: [-100, -40, [0, "0"], 40, 100], yticks: [], grid: false, y: [-244.2857, 244.2857], yaxis: "zero", xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
              stems: [{ x: [-100, -40, 40, 100], y: [-150, -45, 45, 150], cls: "2" }],
              dots: [[0, 0, "fb s2"]],
              labels: [[-95.2, -150, "$-150^\\circ$", "l", "c2"], [-35.2, -45, "$-45^\\circ$", "l", "c2"], [44.8, 45, "$45^\\circ$", "l", "c2"], [104.8, 150, "$150^\\circ$", "l", "c2"], [4.8, 0, "$0^\\circ$", "bl", "c2"], [-126.4, 0, "Phase", "r", "dim"]] })],
          ["Check", note("2\u00a0V + 2\u00a0V = 4\u00a0V and 1\u00a0V + 1\u00a0V = 2\u00a0V: the amplitudes of the two cosines.")],
        ], { start: 5 })] },

      { kind: "practice", part: P4, title: "Practice: read a two-sided spectrum (1)",
        top: [
          T("A computer gives this two-sided spectrum of a test signal. Write the function $x(t)$."),
          W("fnplot", { w: 880, h: 170, x: [-4, 4], xticks: [-4, -3, -2, -1, [0, "0"], 1, 2, 3, 4], yticks: [], grid: false, y: [0, 6.25], yaxisLine: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 40, b: 40 },
            stems: [{ x: [-3, -1, 1, 3], y: [2, 5, 5, 2], cls: "1", arrow: true }],
            labels: [[-3, 2, "2\u00a0V", "b", "c1"], [-1, 5, "5\u00a0V", "b", "c1"], [1, 5, "5\u00a0V", "b", "c1"], [3, 2, "2\u00a0V", "b", "c1"], [-4.2065, 0, "Amplitude", "br", "dim"]] }),
          W("fnplot", { w: 880, h: 150, x: [-4, 4], xticks: [-4, -3, -2, -1, [0, "0"], 1, 2, 3, 4], yticks: [], grid: false, y: [-112.381, 112.381], yaxis: "zero", xaxis: "zero", xlabel: "$f$ (kHz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
            stems: [{ x: [-3, -1, 1, 3], y: [60, -30, 30, -60], cls: "2" }],
            labels: [[-2.8452, 60, "$60^\\circ$", "l", "c2"], [-0.8452, -30, "$-30^\\circ$", "l", "c2"], [1.1548, 30, "$30^\\circ$", "l", "c2"], [3.1548, -60, "$-60^\\circ$", "l", "c2"], [-4.2065, 0, "Phase", "r", "dim"]] }),
        ],
        answer: [EX([
          ["Given", given3("$+1$\u00a0kHz: 5\u00a0V, $30^\\circ$", "$+3$\u00a0kHz: 2\u00a0V, $-60^\\circ$")],
        ])] },

      { kind: "practice", part: P4, title: "Practice: read a two-sided spectrum (2)",
        top: [T("Write $x(t)$ from the lines at $+f$: 5\u00a0V with $30^\\circ$ at 1\u00a0kHz; 2\u00a0V with $-60^\\circ$ at 3\u00a0kHz.")],
        answer: [EX([
          ["Find", "$x(t)$"],
          ["Model", eq("For a pair at $\\pm f$: $A = 2 \\times$ height, and $\\phi$ is the phase at $+f$."), eq("The pair is the term $A\\cos(2\\pi f t + \\phi)$."), eq("A line $A_0$ at $f = 0$ is the constant $A_0$. Do not double it.")],
          ["Solve", eq("1\u00a0kHz: $A = 2 \\times 5 = 10$\u00a0V"), eq("3\u00a0kHz: $A = 2 \\times 2 = 4$\u00a0V"), eq("$x(t) = 10\\cos(2\\pi \\cdot 1000t + 30^\\circ) + 4\\cos(2\\pi \\cdot 3000t - 60^\\circ)$\u00a0V"), eq("$x(t) = 10\\cos(2000\\pi t + 30^\\circ) + 4\\cos(6000\\pi t - 60^\\circ)$\u00a0V")],
          ["Check", note("There is no line at 0\u00a0Hz, so $x(t)$ has no DC term.")],
        ], { start: 2 })] },

      /* ---------------- 5. Energy and power ---------------- */
      { kind: "concept", part: P5, title: "Why energy and power?",
        blocks: [
          T("Some signals stop after a short time. Other signals go on. We describe the two kinds with two different numbers."),
          W("fnplot", { w: 900, h: 130, x: [0, 10.3], y: [-1.3, 2.4], xticks: [], yticks: [], xlabel: "$t$", xaxis: "zero", pad: { l: 30, r: 40, t: 10, b: 20 },
            curves: [{ f: (t) => (t > 0.3 ? 1.43 * (Math.exp(-2 * (t - 0.3)) - Math.exp(-20 * (t - 0.3))) : 0), x: [0, 4], cls: "s2", n: 800 }, { f: (t) => Math.cos(2 * Math.PI * 1.2 * (t - 5)), x: [5, 10.3], cls: "s1", n: 800 }],
            vlines: [[4.5, "sd pl-dash"]],
            labels: [[2, 1.15, "a surge: energy $E$ (J)", "b", "c2"], [7.6, 1.15, "the mains: average power $P$ (W)", "b", "c1"]] }),
          TB(["Signal", "Example", "The number we need"], [
            ["a pulse that stops", "a lightning surge, a radar pulse", "its energy $E$, in J"],
            ["a signal that lasts", "the mains, a radio transmitter", "its average power $P$, in W"],
          ], { widths: [270, 420, null], full: true }),
          L([
            "The energy of a surge tells us how much heat a surge arrester must absorb. The power of a transmitter tells us how strong its signal is.",
            "Later in this course we compare the power of a signal with the power of noise. We write such ratios in decibels (dB). This part ends with dB.",
          ]),
        ] },

      { kind: "concept", part: P5, title: "The power at each instant",
        blocks: [
          T("Take the signal $x(t)$ as a voltage across a resistor $R$. At each instant $t$, the resistor takes the power"),
          M("p(t) = \\frac{|x(t)|^2}{R}"),
          L([
            "We often do not know the load resistance. So we usually take $R = 1$\u00a0Ω. Then $p(t) = |x(t)|^2$.",
            "For any other resistor $R$, divide by $R$. For a current $i(t)$ through $R$, $p(t) = R\\,|i(t)|^2$.",
            "For a real voltage, $|x(t)|^2$ is the same as $x(t)^2$. We write the bars because the rule also works for the complex signals of Part 4.",
            "A negative voltage gives a positive power, because $(-2)^2 = 4$. The next slide shows this.",
          ]),
        ] },

      { kind: "concept", part: P5, title: "A negative voltage gives a positive power",
        blocks: [
          T("Dashed: a voltage $x(t)$ across 1\u00a0Ω. It is 3\u00a0V for 1\u00a0s and then −2\u00a0V for 1\u00a0s. Solid: its power $|x(t)|^2$. Both levels give a positive power."),
          W("fnplot", { w: 900, h: 260, x: [-0.5, 3.2], y: [-5, 12.5], xticks: [0, 1, 2, 3], yticks: [[-2, ""], [0, "0"], [3, ""], [4, ""], [9, ""]], xlabel: "$t$ (s)", xaxis: "zero", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t > 0 && t < 1 ? 9 : t > 1 && t < 2 ? 4 : 0), cls: "s2", n: 1501 }, { f: (t) => (t > 0 && t < 1 ? 3 : t > 1 && t < 2 ? -2 : 0), cls: "s1 pl-dash", n: 1501 }],
            labels: [[0.5, 9, "$3^2 = 9$\u00a0W", "b", "c2"], [0.5, 3, "$x = 3$\u00a0V", "b", "c1"], [1.5, 4, "$(-2)^2 = 4$\u00a0W", "b", "c2"], [1.5, -2, "$x = -2$\u00a0V", "t", "c1"], [2.1, 7, "solid: $|x(t)|^2$ in W", "l", "c2"], [2.1, -2.5, "dashed: $x(t)$ in V", "l", "c1"]] }),
          N("The power is never negative. So the energy of a signal can never be negative.", "key"),
        ] },

      { kind: "concept", part: P5, title: "The energy is the area under |x(t)|²",
        blocks: [
          T("Energy is power multiplied by time. When the power changes, we multiply the power by each short piece of time and add the pieces. This sum is the area under the power curve:"),
          M("E = \\int_{-\\infty}^{\\infty} |x(t)|^2\\,dt \\qquad (\\text{in J, across } 1\\,\\Omega)"),
          L([
            "We do not need calculus here. Our pulses are made of flat levels.",
            "Under a flat level, the area is a rectangle: height (W) × width (s) = energy (J).",
            "For several levels, we add the areas of the rectangles.",
          ]),
          W("fnplot", { w: 900, h: 190, x: [-0.5, 4], y: [0, 12], xticks: [0, 1, 2, 3, 4], yticks: [0, 3, 9], xlabel: "$t$ (s)", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t > 0 && t < 2 ? 9 : 0), cls: "s2", fill: "f2", n: 1501 }, { f: (t) => (t > 0 && t < 2 ? 3 : 0), cls: "s1 pl-dash", n: 1501 }],
            labels: [[1, 6.2, "area $= 9 \\times 2 = 18$\u00a0J", "c"], [2.1, 9, "height $3^2 = 9$\u00a0W", "l", "c2"], [2.1, 3, "$x(t) = 3$\u00a0V", "l", "c1"], [1, 0.1, "width 2\u00a0s", "b"]] }),
        ] },

      { kind: "concept", part: P5, title: "An energy signal",
        blocks: [
          T("This pulse is 2\u00a0V for 2.5\u00a0s. Its energy is $E = 2^2 \\times 2.5 = 10$\u00a0J. Now take a time window of length $T_w$ that contains the pulse. The average power in the window is $E/T_w$:"),
          W("fnplot", { w: 900, h: 180, x: [-0.5, 10.5], y: [0, 6], xticks: [0, 2.5, 5, 7.5, 10], yticks: [0, 2, 4], xlabel: "$t$ (s)", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t > 0 && t < 2.5 ? 4 : 0), cls: "s2", fill: "f2", n: 1601 }, { f: (t) => (t > 0 && t < 2.5 ? 2 : 0), cls: "s1 pl-dash", n: 1601 }],
            labels: [[1.25, 0.9, "10\u00a0J", "c"], [2.6, 4, "$|x(t)|^2 = 4$\u00a0W", "l", "c2"], [2.6, 2, "$x(t) = 2$\u00a0V", "l", "c1"], [4.7, 1.3, "$|x(t)|^2 = 0$: no energy is added", "bl"]] }),
          TB(["Window length $T_w$", "10\u00a0s", "100\u00a0s", "1000\u00a0s"], [
            ["Average power $E/T_w$", "1\u00a0W", "0.1\u00a0W", "0.01\u00a0W"],
          ], { center: [1, 2, 3], full: true, widths: [330, null, null, null] }),
          N("An <b>energy signal</b> has a finite energy. Its average power over all time is zero. Every pulse that stops is an energy signal.", "key"),
        ] },

      { kind: "concept", part: P5, title: "How to find the energy of a pulse",
        blocks: [
          L([
            "Draw $x(t)$. Mark each flat level, with its start time and its end time.",
            "Square each level to draw $|x(t)|^2$. A negative level gives a positive square. Across a resistor $R$, divide each square by $R$.",
            "Find the area of each rectangle: height (W) × width (s) = energy (J).",
            "Add the areas. The sum is the energy $E$.",
          ], { ordered: true }),
          T("For one flat level $K$ that lasts a time $\\tau$, the rectangle gives"),
          M("E = K^2\\tau \\ \\ (\\text{across } 1\\,\\Omega) \\qquad E = \\frac{K^2\\tau}{R} \\ \\ (\\text{across } R)"),
          N("In the figures, $x(t)$ is dashed and $|x(t)|^2$ is solid. The shaded area is the energy.", "key"),
        ] },

      { kind: "example", part: P5, title: "Example: the energy of one pulse (1)",
        top: [
          T("A test pulse is 2\u00a0V from $t = 0$ to $t = 1$\u00a0s, and 0\u00a0V at all other times. It is across 1\u00a0Ω. Find its energy, and say whether it is an energy signal."),
          W("fnplot", { w: 900, h: 150, x: [-0.5, 3], y: [0, 3], xticks: [0, 1, 2, 3], yticks: [0, 2], xlabel: "$t$ (s)", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t > 0 && t < 1 ? 2 : 0), cls: "s1", n: 1401 }],
            labels: [[1.1, 2, "$x(t) = 2$\u00a0V", "l", "c1"]] }),
        ],
        blocks: [EX([
          ["Given", given3("$x = 2$\u00a0V", "$0 < t < 1$\u00a0s", "$R = 1$\u00a0Ω")],
          ["Find", "the energy $E$ in J, and the class of the signal"],
          ["Model", eq("$E$ = the area under $|x(t)|^2$"), eq("area of a rectangle = height $\\times$ width")],
        ])] },

      { kind: "example", part: P5, title: "Example: the energy of one pulse (2)",
        top: [T("The pulse is 2\u00a0V for $0 < t < 1$\u00a0s, across 1\u00a0Ω. Find its energy.")],
        blocks: [EX([
          ["Solve",
            W("fnplot", { w: 900, h: 200, x: [-0.5, 3], y: [0, 5.5], xticks: [0, 1, 2, 3], yticks: [0, 2, 4], xlabel: "$t$ (s)", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => (t > 0 && t < 1 ? 4 : 0), cls: "s2", fill: "f2", n: 1401 }, { f: (t) => (t > 0 && t < 1 ? 2 : 0), cls: "s1 pl-dash", n: 1401 }],
              labels: [[1.1, 4, "$|x(t)|^2 = 2^2 = 4$\u00a0W", "l", "c2"], [1.1, 2, "$x(t) = 2$\u00a0V", "l", "c1"], [0.5, 0.95, "4\u00a0J", "c"]] }),
            eq("$|x(t)|^2 = 2^2 = 4$\u00a0W for 1\u00a0s"),
            eq("$E = 4$\u00a0W $\\times 1$\u00a0s $= 4$\u00a0J")],
          ["Check", note("After the pulse, $|x(t)|^2 = 0$, so the energy stays 4\u00a0J. The energy is finite, so the pulse is an energy signal.")],
        ], { start: 4 })] },

      { kind: "example", part: P5, title: "Example: a pulse with two levels (1)",
        top: [
          T("A voltage is 3\u00a0V for $0 < t < 1$\u00a0s, then 1\u00a0V for $1 < t < 3$\u00a0s, and 0\u00a0V at other times. It is across 1\u00a0Ω. Find its energy. Which level gives more energy?"),
          W("fnplot", { w: 900, h: 150, x: [-0.5, 4], y: [0, 4], xticks: [0, 1, 2, 3, 4], yticks: [1, 3], xlabel: "$t$ (s)", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t > 0 && t < 1 ? 3 : t > 1 && t < 3 ? 1 : 0), cls: "s1", n: 1801 }],
            labels: [[1.1, 3, "3\u00a0V", "l", "c1"], [3.1, 1, "1\u00a0V", "l", "c1"]] }),
        ],
        blocks: [EX([
          ["Given", given3("$x = 3$\u00a0V for 1\u00a0s", "$x = 1$\u00a0V for 2\u00a0s", "$R = 1$\u00a0Ω")],
          ["Find", "the energy $E$, and the level that gives more energy"],
          ["Model", eq("$E$ = the area under $|x(t)|^2$"), note("Square each level to draw $|x(t)|^2$. Then add the rectangle areas.")],
        ])] },

      { kind: "example", part: P5, title: "Example: a pulse with two levels (2)",
        top: [T("The voltage is 3\u00a0V for 1\u00a0s, then 1\u00a0V for 2\u00a0s, across 1\u00a0Ω. Find its energy.")],
        blocks: [EX([
          ["Solve",
            W("fnplot", { w: 900, h: 200, x: [-0.5, 4], y: [0, 12.5], xticks: [0, 1, 2, 3, 4], yticks: [0, 3, 9], xlabel: "$t$ (s)", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => (t > 0 && t < 1 ? 9 : t > 1 && t < 3 ? 1 : 0), cls: "s2", fill: "f2", n: 1801 }, { f: (t) => (t > 0 && t < 1 ? 3 : t > 1 && t < 3 ? 1 : 0), cls: "s1 pl-dash", n: 1801 }],
              labels: [[0.5, 9, "$3^2 = 9$\u00a0W", "b", "c2"], [0.5, 5.8, "9\u00a0J", "c"], [2, 1, "$1^2 = 1$\u00a0W, area 2\u00a0J", "b", "c2"]] }),
            eq("$E_1 = 9$\u00a0W $\\times 1$\u00a0s $= 9$\u00a0J"),
            eq("$E_2 = 1$\u00a0W $\\times 2$\u00a0s $= 2$\u00a0J"),
            eq("$E = 9 + 2 = 11$\u00a0J")],
          ["Check", note("The 3\u00a0V level is shorter, but it gives more energy, because the square of 3 is 9.")],
        ], { start: 4 })] },

      { kind: "example", part: P5, title: "Example: two separate pulses (1)",
        top: [
          T("A line carries a pulse of 2\u00a0V for $0 < t < 1$\u00a0s and a pulse of −3\u00a0V for $2 < t < 2.5$\u00a0s. It is across 1\u00a0Ω. Find the total energy. Does the negative pulse take energy away?"),
          W("fnplot", { w: 900, h: 160, x: [-0.5, 3.5], y: [-4, 3.2], xticks: [0, 1, 2, 3], yticks: [-3, 2], xlabel: "$t$ (s)", xaxis: "zero", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t > 0 && t < 1 ? 2 : t > 2 && t < 2.5 ? -3 : 0), cls: "s1", n: 1601 }],
            labels: [[1.1, 2, "2\u00a0V", "l", "c1"], [2.6, -3, "−3\u00a0V", "l", "c1"]] }),
        ],
        blocks: [EX([
          ["Given", given3("$x = 2$\u00a0V for 1\u00a0s", "$x = -3$\u00a0V for 0.5\u00a0s", "$R = 1$\u00a0Ω")],
          ["Find", "the total energy $E$, and whether the negative pulse takes energy away"],
          ["Model", eq("$E$ = the sum of the rectangle areas under $|x(t)|^2$"), note("A negative level gives a positive square.")],
        ])] },

      { kind: "example", part: P5, title: "Example: two separate pulses (2)",
        top: [T("The pulses are 2\u00a0V for 1\u00a0s and −3\u00a0V for 0.5\u00a0s, across 1\u00a0Ω. Find the total energy.")],
        blocks: [EX([
          ["Solve",
            W("fnplot", { w: 900, h: 210, x: [-0.5, 3.5], y: [-4, 13], xticks: [0, 1, 2, 3], yticks: [-3, 4, 9], xlabel: "$t$ (s)", xaxis: "zero", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => (t > 0 && t < 1 ? 4 : t > 2 && t < 2.5 ? 9 : 0), cls: "s2", fill: "f2", n: 1601 }, { f: (t) => (t > 0 && t < 1 ? 2 : t > 2 && t < 2.5 ? -3 : 0), cls: "s1 pl-dash", n: 1601 }],
              labels: [[0.5, 4, "$2^2 = 4$\u00a0W", "b", "c2"], [2.25, 9, "$(-3)^2 = 9$\u00a0W", "b", "c2"], [1.1, 2.5, "area 4\u00a0J", "l"], [2.6, 6.5, "area 4.5\u00a0J", "l"]] }),
            eq("$E_1 = 4$\u00a0W $\\times 1$\u00a0s $= 4$\u00a0J"),
            eq("$E_2 = 9$\u00a0W $\\times 0.5$\u00a0s $= 4.5$\u00a0J"),
            eq("$E = 4 + 4.5 = 8.5$\u00a0J")],
          ["Check", note("No. The negative pulse adds 4.5\u00a0J, because $(-3)^2 = 9$. Energies never cancel.")],
        ], { start: 4 })] },

      { kind: "example", part: P5, title: "Example: a radar pulse across 50\u00a0Ω (1)",
        top: [
          T("A radar sends a pulse of 100\u00a0V for 2\u00a0µs into its antenna. Treat the antenna as a 50\u00a0Ω resistor. Find the energy of one pulse. The range of the radar depends on this energy."),
          W("fnplot", { w: 900, h: 150, x: [-0.5, 4], y: [0, 140], xticks: [0, 1, 2, 3, 4], yticks: [0, 100], xlabel: "$t$ (µs)", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t > 0 && t < 2 ? 100 : 0), cls: "s1", n: 1801 }],
            labels: [[2.1, 100, "$x(t) = 100$\u00a0V", "l", "c1"]] }),
        ],
        blocks: [EX([
          ["Given", given3("$x = 100$\u00a0V", "$\\tau = 2$\u00a0µs", "$R = 50$\u00a0Ω")],
          ["Find", "the energy $E$ of one pulse"],
          ["Model", eq("$p(t) = |x(t)|^2/R$"), eq("$E$ = the area under $p(t)$")],
        ])] },

      { kind: "example", part: P5, title: "Example: a radar pulse across 50\u00a0Ω (2)",
        top: [T("The pulse is 100\u00a0V for 2\u00a0µs, across 50\u00a0Ω. Find its energy.")],
        blocks: [EX([
          ["Solve",
            eq("$|x(t)|^2 = 100^2 = 10\\,000$\u00a0V²"),
            eq("$p = 10\\,000/50 = 200$\u00a0W"),
            W("fnplot", { w: 900, h: 180, x: [-0.5, 4], y: [0, 250], xticks: [0, 1, 2, 3, 4], yticks: [0, 100, 200], xlabel: "$t$ (µs)", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => (t > 0 && t < 2 ? 200 : 0), cls: "s2", fill: "f2", n: 1801 }, { f: (t) => (t > 0 && t < 2 ? 100 : 0), cls: "s1 pl-dash", n: 1801 }],
              labels: [[2.1, 200, "$p = 10\\,000/50 = 200$\u00a0W", "l", "c2"], [2.1, 100, "$x(t) = 100$\u00a0V", "l", "c1"], [1, 45, "400\u00a0µJ", "c"]] }),
            eq("$E = 200$\u00a0W $\\times 2$\u00a0µs $= 400$\u00a0µJ")],
          ["Check", note("400\u00a0µJ is 0.0004\u00a0J. A pulse of 200\u00a0V would give 4 times this energy, 1.6\u00a0mJ, and a longer range.")],
        ], { start: 4 })] },

      { kind: "concept", part: P5, title: "The average power of a periodic signal",
        blocks: [
          T("A periodic signal repeats every period $T_0$. Every period holds the same area under $|x(t)|^2$. The average power is the flat level that gives the same area in one period:"),
          M("P = \\frac{1}{T_0}\\int_{T_0} |x(t)|^2\\,dt = \\frac{\\text{area in one period}}{T_0} \\qquad (\\text{in W})"),
          W("fnplot", { w: 900, h: 200, x: [0, 3.9], y: [0, 12], xticks: [0, 1, [2, "$T_0 = 2$"], 3], yticks: [0, 9], xlabel: "$t$ (s)", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t % 2 < 1 ? 9 : 0), x: [0, 1.999], cls: "none", fill: "f2", n: 601 }, { f: (t) => (t % 2 < 1 ? 9 : 0), cls: "s2", n: 1861 }, { f: (t) => (t % 2 < 1 ? 3 : 0), cls: "s1 pl-dash", n: 1861 }],
            hlines: [[4.5, "s3"]], vlines: [[2, "sd pl-dash"]],
            labels: [[0.5, 9, "$3^2 = 9$", "b", "c2"], [0.5, 6.6, "9\u00a0J", "c"], [1.05, 4.8, "$P = 4.5$\u00a0W", "bl", "c3"]] }),
          T("Dashed: $x(t)$ is 3\u00a0V for 1\u00a0s in every 2\u00a0s. One period holds $3^2 \\times 1 = 9$\u00a0J, so $P = 9/2 = 4.5$\u00a0W. A flat 4.5\u00a0W over one period gives the same area."),
        ] },

      { kind: "concept", part: P5, title: "How to find the average power",
        blocks: [
          L([
            "Find the period $T_0$. For DC, any length of time will do.",
            "Draw $|x(t)|^2$ over one period. Square each level.",
            "Find the area under $|x(t)|^2$ in one period. Use rectangles.",
            "Divide the area by $T_0$. The result is $P$ across 1\u00a0Ω, in W.",
            "Across a resistor $R$: $P$ = (the power across 1\u00a0Ω) $/\\ R$.",
          ], { ordered: true }),
          N("Check: $P$ lies between the smallest and the largest value of $|x(t)|^2$.", "key"),
        ] },

      { kind: "example", part: P5, title: "Example: the power of a DC voltage (1)",
        top: [
          T("A 5\u00a0V DC supply feeds a 1\u00a0Ω test resistor. Find the average power, so that we can choose a resistor with a high enough power rating."),
          W("fnplot", { w: 900, h: 140, x: [0, 4.3], y: [0, 7], xticks: [0, 1, 2, 3, 4], yticks: [0, 5], xlabel: "$t$ (s)", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: () => 5, cls: "s1" }],
            labels: [[2, 5, "$x(t) = 5$\u00a0V", "b", "c1"]] }),
        ],
        blocks: [EX([
          ["Given", given3("$x(t) = 5$\u00a0V", "$R = 1$\u00a0Ω")],
          ["Find", "the average power $P$, in W"],
          ["Model", eq("$P$ = (area in one period) $/\\ T_0$"), note("DC repeats after any time. We take $T_0 = 2$\u00a0s.")],
        ])] },

      { kind: "example", part: P5, title: "Example: the power of a DC voltage (2)",
        top: [T("A 5\u00a0V DC voltage is across 1\u00a0Ω. Find its average power.")],
        blocks: [EX([
          ["Solve",
            eq("$|x(t)|^2 = 5^2 = 25$\u00a0W"),
            W("fnplot", { w: 900, h: 180, x: [0, 4.3], y: [0, 34], xticks: [0, 1, [2, "$T_0 = 2$"], 3, 4], yticks: [0, 25], xlabel: "$t$ (s)", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: () => 25, x: [0, 2], cls: "none", fill: "f2" }, { f: () => 25, cls: "s2" }],
              hlines: [[25, "s3"]], vlines: [[2, "sd pl-dash"]],
              labels: [[1, 12, "area $= 25 \\times 2 = 50$\u00a0J", "c"], [3.15, 25, "$|x(t)|^2 = 25$\u00a0W $= P$", "b", "c3"]] }),
            eq("area $= 25$\u00a0W $\\times 2$\u00a0s $= 50$\u00a0J"),
            eq("$P = 50$\u00a0J $/\\ 2$\u00a0s $= 25$\u00a0W")],
          ["Check", note("$|x(t)|^2$ is flat, so its average is the flat value, 25\u00a0W. Choose a resistor rated above 25\u00a0W.")],
        ], { start: 4 })] },

      { kind: "example", part: P5, title: "Example: the power of a switched heater (1)",
        top: [
          T("A switch connects 4\u00a0V to a 1\u00a0Ω heater for 1\u00a0ms, then disconnects it for 1\u00a0ms, again and again. Find the average power of the heater. This is how a switch controls heat."),
          W("fnplot", { w: 900, h: 150, x: [0, 5.8], y: [0, 5.5], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 4], xlabel: "$t$ (ms)", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t % 2 < 1 ? 4 : 0), cls: "s1", n: 1801 }],
            labels: [[0.5, 4, "on", "b", "c1"], [1.5, 0, "off", "b"]] }),
        ],
        blocks: [EX([
          ["Given", given3("$x = 4$\u00a0V for 1\u00a0ms", "$x = 0$\u00a0V for 1\u00a0ms", "$T_0 = 2$\u00a0ms", "$R = 1$\u00a0Ω")],
          ["Find", "the average power $P$ of the heater"],
          ["Model", eq("$P$ = (area in one period) $/\\ T_0$")],
        ])] },

      { kind: "example", part: P5, title: "Example: the power of a switched heater (2)",
        top: [T("The heater gets 4\u00a0V for 1\u00a0ms and 0\u00a0V for 1\u00a0ms, across 1\u00a0Ω. Find its average power.")],
        blocks: [EX([
          ["Solve",
            W("fnplot", { w: 900, h: 190, x: [0, 3.9], y: [0, 22], xticks: [0, 1, [2, "$T_0 = 2$"], 3], yticks: [0, 8, 16], xlabel: "$t$ (ms)", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => (t % 2 < 1 ? 16 : 0), x: [0, 1.999], cls: "none", fill: "f2", n: 801 }, { f: (t) => (t % 2 < 1 ? 16 : 0), cls: "s2", n: 1801 }],
              hlines: [[8, "s3"]], vlines: [[2, "sd pl-dash"]],
              labels: [[0.5, 16, "$4^2 = 16$\u00a0W", "b", "c2"], [0.5, 12, "16\u00a0mJ", "c"], [1.05, 8.4, "$P = 8$\u00a0W", "bl", "c3"]] }),
            eq("area $= 16$\u00a0W $\\times 1$\u00a0ms $= 16$\u00a0mJ"),
            eq("$P = 16$\u00a0mJ $/\\ 2$\u00a0ms $= 8$\u00a0W")],
          ["Check", note("mJ divided by ms is J/s, which is W. The heater is on for half of each period, so it gets half of 16\u00a0W.")],
        ], { start: 4 })] },

      { kind: "example", part: P5, title: "Example: the power of a ±level wave (1)",
        top: [
          T("A test signal is +3\u00a0V for 1\u00a0ms and −1\u00a0V for 1\u00a0ms, again and again. It is across a 1\u00a0Ω load resistor rated 4\u00a0W. Find the average power, and decide whether the resistor is large enough."),
          W("fnplot", { w: 900, h: 170, x: [0, 3.9], y: [-3.4, 4.3], xticks: [0, 1, 2, 3], yticks: [-1, 3], xlabel: "$t$ (ms)", xaxis: "zero", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t % 2 < 1 ? 3 : -1), cls: "s1", n: 1601 }],
            labels: [[0.5, 3, "+3\u00a0V", "b", "c1"], [1.5, -1.1, "−1\u00a0V", "t", "c1"]] }),
        ],
        blocks: [EX([
          ["Given", given3("$x = 3$\u00a0V for 1\u00a0ms", "$x = -1$\u00a0V for 1\u00a0ms", "$T_0 = 2$\u00a0ms", "$R = 1$\u00a0Ω")],
          ["Find", "the average power $P$, and whether it is within 4\u00a0W"],
          ["Model", eq("$P$ = (area in one period) $/\\ T_0$"), note("Square each level first. The −1\u00a0V level gives +1\u00a0W.")],
        ])] },

      { kind: "example", part: P5, title: "Example: the power of a ±level wave (2)",
        top: [T("The signal is +3\u00a0V for 1\u00a0ms and −1\u00a0V for 1\u00a0ms, across 1\u00a0Ω. Find its average power.")],
        blocks: [EX([
          ["Solve",
            W("fnplot", { w: 900, h: 180, x: [0, 3.9], y: [0, 12.5], xticks: [0, 1, [2, "$T_0 = 2$"], 3], yticks: [0, 5, 9], xlabel: "$t$ (ms)", xlabelAnchor: "tl", pad: { l: 70, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => (t % 2 < 1 ? 9 : 1), x: [0, 1.999], cls: "none", fill: "f2", n: 801 }, { f: (t) => (t % 2 < 1 ? 9 : 1), cls: "s2", n: 1601 }],
              hlines: [[5, "s3"]], vlines: [[2, "sd pl-dash"]],
              labels: [[0.5, 9, "$3^2 = 9$\u00a0W", "b", "c2"], [0.5, 7, "9\u00a0mJ", "c"], [1.5, 1, "$(-1)^2 = 1$\u00a0W", "b", "c2"], [1.05, 5.3, "$P = 5$\u00a0W", "bl", "c3"]] }),
            eq("$E_1 = 9$\u00a0W $\\times 1$\u00a0ms $= 9$\u00a0mJ"),
            eq("$E_2 = 1$\u00a0W $\\times 1$\u00a0ms $= 1$\u00a0mJ"),
            eq("area $= 9 + 1 = 10$\u00a0mJ"),
            eq("$P = 10$\u00a0mJ $/\\ 2$\u00a0ms $= 5$\u00a0W")],
          ["Check", note("5\u00a0W is above the 4\u00a0W rating, so the resistor is too small. The negative level also adds power.")],
        ], { start: 4 })] },

      { kind: "concept", part: P5, title: "Why the average of cos² is ½",
        blocks: [
          T("Square a sinusoid: $|A\\cos\\theta|^2 = A^2\\cos^2\\theta$. So we need the average of $\\cos^2\\theta$."),
          T("$\\sin^2\\theta + \\cos^2\\theta = 1$ at every angle. A sine is a cosine shifted by 90°, so $\\sin^2\\theta$ and $\\cos^2\\theta$ have the same average. Two equal averages that add to 1 are each ½."),
          W("fnplot", { w: 900, h: 220, x: [0, 6.6], y: [0, 1.25], xticks: [[0, "0"], [Math.PI / 2, "$\\pi/2$"], [Math.PI, "$\\pi$"], [1.5 * Math.PI, "$3\\pi/2$"], [2 * Math.PI, "$2\\pi$"]], yticks: [[0, "0"], [0.5, "$\\tfrac{1}{2}$"], [1, "1"]], xlabel: "$\\theta$", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => Math.max(Math.cos(t) ** 2, 0.5), x: [0, 2 * Math.PI], cls: "none", fill: "f2", base: 0.5 }, { f: (t) => Math.min(Math.cos(t) ** 2, 0.5), x: [0, 2 * Math.PI], cls: "none", fill: "f4", base: 0.5 }, { f: (t) => Math.cos(t) ** 2, x: [0, 2 * Math.PI], cls: "s2" }],
            hlines: [[0.5, "s3"]],
            labels: [[Math.PI, 0.72, "above", "c"], [Math.PI / 2, 0.28, "below", "c"], [1.5 * Math.PI, 0.28, "below", "c"], [Math.PI / 2, 0.56, "average $= \\tfrac{1}{2}$", "b", "c3"]] }),
          T("$\\cos^2\\theta$ swings equally above and below ½. Each part above ½ fills a part below ½ of the same size."),
        ] },

      { kind: "concept", part: P5, title: "The average power of a sinusoid",
        blocks: [
          T("For $x(t) = A\\cos(2\\pi f t + \\phi)$ across 1\u00a0Ω, $|x(t)|^2 = A^2\\cos^2(2\\pi f t + \\phi)$. The average of $\\cos^2$ is ½, so"),
          M("P = \\frac{A^2}{2}"),
          L([
            "$A$ is the peak amplitude. The frequency $f$ and the phase $\\phi$ do not change $P$.",
            "A sine has the same power as a cosine, because $\\sin\\theta = \\cos(\\theta - 90^\\circ)$.",
            "Across a resistor $R$: $P = A^2/(2R)$. So a 52.9\u00a0Ω kettle on the 325\u00a0V peak mains takes about 1000\u00a0W.",
          ]),
          W("fnplot", { w: 900, h: 170, x: [0, 7.8], y: [-3.6, 10.5], xticks: [[0, "0"], [Math.PI, "$\\pi$"], [2 * Math.PI, "$2\\pi$"]], yticks: [[0, "0"]], xlabel: "$\\theta$", xaxis: "zero", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => Math.max(9 * Math.cos(t) ** 2, 4.5), x: [0, 2 * Math.PI], cls: "none", fill: "f2", base: 4.5 }, { f: (t) => Math.min(9 * Math.cos(t) ** 2, 4.5), x: [0, 2 * Math.PI], cls: "none", fill: "f4", base: 4.5 }, { f: (t) => 9 * Math.cos(t) ** 2, x: [0, 2 * Math.PI], cls: "s2" }, { f: (t) => 3 * Math.cos(t), x: [0, 2 * Math.PI], cls: "s1 pl-dash" }],
            hlines: [[4.5, "s3"]],
            labels: [[Math.PI / 2, 4.9, "$A^2/2$", "b", "c3"], [6.4, 9, "$A^2\\cos^2\\theta$", "l", "c2"], [6.4, 2.2, "$A\\cos\\theta$", "l", "c1"]] }),
        ] },

      { kind: "example", part: P5, title: "Example: the power of a sinusoid (1)",
        top: [
          T("A signal generator gives $x(t) = 10\\cos(2\\pi \\cdot 50t)$\u00a0V across a 1\u00a0Ω load. The load is rated 60\u00a0W. Find the average power, and decide whether the power is within the 60\u00a0W rating of the load."),
          W("fnplot", { w: 900, h: 170, x: [0, 21], y: [-12, 24], xticks: [0, 5, 10, 15, 20], yticks: [-10, 0, 10], xlabel: "$t$ (ms)", ylabel: "$x$ (V)", xlabelAnchor: "tl", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 40 },
            curves: [{ f: (t) => 10 * Math.cos(0.1 * Math.PI * t), cls: "s1" }] }),
        ],
        blocks: [EX([
          ["Given", given3("$A = 10$\u00a0V", "$f = 50$\u00a0Hz", "$R = 1$\u00a0Ω")],
          ["Find", "the average power $P$, and whether $P$ is within 60\u00a0W"],
          ["Model", eq("$P = A^2/2$"), note("This rule comes from the average of $\\cos^2$, which is ½.")],
        ])] },

      { kind: "example", part: P5, title: "Example: the power of a sinusoid (2)",
        top: [T("The voltage $10\\cos(2\\pi \\cdot 50t)$\u00a0V is across a 1\u00a0Ω load rated 60\u00a0W. Find its average power.")],
        blocks: [EX([
          ["Solve",
            W("fnplot", { w: 900, h: 200, x: [0, 21], y: [0, 125], xticks: [0, 5, 10, 15, 20], yticks: [0, 50, 100], xlabel: "$t$ (ms)", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => Math.max(100 * Math.cos(0.1 * Math.PI * t) ** 2, 50), x: [0, 20], cls: "none", fill: "f2", base: 50 }, { f: (t) => Math.min(100 * Math.cos(0.1 * Math.PI * t) ** 2, 50), x: [0, 20], cls: "none", fill: "f4", base: 50 }, { f: (t) => 100 * Math.cos(0.1 * Math.PI * t) ** 2, x: [0, 20], cls: "s2" }],
              hlines: [[50, "s3"]],
              labels: [[5, 56, "$P = 50$\u00a0W", "b", "c3"]] }),
            eq("$P = 10^2/2$"),
            eq("$P = 100/2 = 50$\u00a0W")],
          ["Check", note("$|x(t)|^2$ swings between 0 and 100\u00a0W. Its average is 50\u00a0W, below 60\u00a0W, so the load can take this power.")],
        ], { start: 4 })] },

      { kind: "concept", part: P5, title: "Energy signals and power signals",
        blocks: [
          T("Each period adds the same energy, so a periodic signal collects energy without limit:"),
          W("fnplot", { w: 900, h: 190, x: [0, 12.5], y: [0, 64], xticks: [0, 2, 4, 6, 8, 10, 12], yticks: [0, 30, 60], xlabel: "$t$ (s)", ylabel: "$E$ (J)", xlabelAnchor: "tl", pad: { l: 70, r: 80, t: 16, b: 40 },
            curves: [{ f: (t) => (t < 2.5 ? 4 * t : 10), cls: "s2", n: 1001 }, { f: (t) => 9 * Math.floor(t / 2) + 9 * Math.min(t % 2, 1), cls: "s1", n: 1001 }],
            labels: [[9.3, 11, "the 2\u00a0V pulse: 10\u00a0J", "b", "c2"], [1.6, 53, "the pulse train: +9\u00a0J every period", "l", "c1"]] }),
          TB(["", "Energy signal", "Power signal"], [
            ["Energy $E$", "finite", "infinite"],
            ["Average power $P$", "zero", "finite"],
            ["Example", "one pulse, one surge", "DC, the mains, a radio carrier"],
            ["The number we use", "$E$ in J", "$P$ in W"],
          ], { widths: [300, 360, null], full: true }),
        ] },

      { kind: "example", part: P5, title: "Example: the power and the energy of a cosine (1)",
        top: [
          T("A radio carrier is $x(t) = \\cos(2\\pi f_c t)$\u00a0V, where $f_c$ is the carrier frequency. It is across 1\u00a0Ω. Find its average power and its energy. Then say whether it is an energy signal or a power signal, to know which number describes it."),
          W("fnplot", { w: 900, h: 140, x: [0, 3.3], y: [-1.4, 1.6], xticks: [[0, "0"], [1, "$T_c$"], [2, "$2T_c$"], [3, "$3T_c$"]], yticks: [-1, 1], xlabel: "$t$", xlabelAnchor: "tl", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 40 },
            curves: [{ f: (t) => Math.cos(2 * Math.PI * t), cls: "s1", n: 900 }] }),
        ],
        blocks: [EX([
          ["Given", given3("$A = 1$\u00a0V", "$T_c = 1/f_c$", "$R = 1$\u00a0Ω")],
          ["Find", "$P$, $E$, and the class of the signal"],
          ["Model", eq("$P = A^2/2$"), eq("energy in one period $= P \\times T_c$"), note("This is $P$ = (area in one period) $/\\ T_0$, multiplied by the period $T_0 = T_c$."), note("A power signal has a finite $P$ and an infinite $E$.")],
        ])] },

      { kind: "example", part: P5, title: "Example: the power and the energy of a cosine (2)",
        top: [T("$x(t) = \\cos(2\\pi f_c t)$\u00a0V is across 1\u00a0Ω. Find $P$ and $E$, and the class of the signal.")],
        blocks: [EX([
          ["Solve",
            eq("$P = 1^2/2 = 0.5$\u00a0W"),
            eq("energy in one period $= 0.5\\,T_c$\u00a0J"),
            eq("energy in $n$ periods $= 0.5\\,n\\,T_c$\u00a0J"),
            note("The signal lasts for all time, so $n$ has no limit. So $E = \\infty$."),
            W("fnplot", { w: 900, h: 170, x: [0, 3.1], y: [0, 1.35], xticks: [[0, "0"], [1, "$T_c$"], [2, "$2T_c$"], [3, "$3T_c$"]], yticks: [0, [0.5, "0.5"], 1], xlabel: "$t$", xlabelAnchor: "tl", pad: { l: 70, r: 150, t: 16, b: 40 },
              curves: [{ f: (t) => Math.cos(2 * Math.PI * t) ** 2, x: [0, 3], cls: "s2", fill: "f2", n: 900 }],
              hlines: [[0.5, "s3"]],
              labels: [[3.15, 0.5, "$P = 0.5$\u00a0W", "l", "c3"]] })],
          ["Check", note("$P$ is finite and $E$ is infinite, so $x(t)$ is a power signal. We describe it by $P = 0.5$\u00a0W.")],
        ], { start: 4 })] },

      { kind: "concept", part: P5, title: "The power of a sum, read from its line spectrum",
        blocks: [
          T("Take DC plus sinusoids at different frequencies. Each line of the one-sided spectrum gives its own power:"),
          W("fnplot", { w: 900, h: 170, x: [-0.2, 2.6], y: [0, 4.6], xticks: [[0, "0"], [1, "$f_1$"], [2, "$f_2$"]], yticks: [], xlabel: "$f$", pad: { l: 70, r: 40, t: 16, b: 40 },
            stems: [{ x: [0, 1, 2], y: [1.5, 3, 2], cls: "1" }],
            labels: [[0.06, 1.6, "$A_0$ gives $A_0^2$", "bl"], [1, 3.15, "$A_1$ gives $A_1^2/2$", "b"], [2, 2.15, "$A_2$ gives $A_2^2/2$", "b"]] }),
          M("P = A_0^2 + \\frac{A_1^2}{2} + \\frac{A_2^2}{2} + \\dots"),
          L([
            "The DC line $A_0$ gives $A_0^2$. A line of height $A$ at a frequency $f > 0$ gives $A^2/2$.",
            "The phases do not change the power. Only the line heights matter.",
          ]),
        ] },

      { kind: "concept", part: P5, title: "Why the line powers add, and where we use it",
        blocks: [
          L([
            "The powers add for this reason. When we square the sum, we also get products of two terms at different frequencies. Each product swings equally above and below zero, so its average is zero.",
            "Use the one-sided spectrum. In a two-sided spectrum the lines at $+f$ and $-f$ are $A/2$ each, and $A^2/4 + A^2/4 = A^2/2$ gives the same power.",
            "A power quality analyser uses this rule. It finds the heating caused by each harmonic from the lines of the current spectrum.",
          ]),
          W("fnplot", { w: 900, h: 170, x: [-1.7, 1.7], y: [0, 2.1], xticks: [[-1, "$-f$"], [0, "0"], [1, "$f$"]], yticks: [], xlabel: "$f$", pad: { l: 70, r: 40, t: 16, b: 40 },
            stems: [{ x: [-1, 1], y: [1, 1], cls: "1" }],
            labels: [[-1, 1.15, "$A/2$ gives $A^2/4$", "b"], [1, 1.15, "$A/2$ gives $A^2/4$", "b"]] }),
        ] },

      { kind: "concept", part: P5, title: "How to find the average power of DC plus sinusoids",
        blocks: [
          L([
            "Write each term as $A\\cos(2\\pi f t + \\phi)$ with $A > 0$, as in Parts 3 and 4.",
            "The DC term gives $A_0^2$.",
            "Each sinusoid gives $A^2/2$. Its frequency and its phase do not change it.",
            "Add the powers of the lines at different frequencies.",
            "Across a resistor $R$, divide the sum by $R$.",
          ], { ordered: true }),
          N("Check: every line gives a positive power. A minus sign in front of a term never makes its power negative.", "key"),
        ] },

      { kind: "example", part: P5, title: "Example: the power from a line spectrum (1)",
        top: [
          T("The figure shows the one-sided amplitude spectrum of a voltage $x(t)$ across 1\u00a0Ω. Find its average power, and which line gives the most power."),
          W("fnplot", { w: 900, h: 170, x: [0, 140], y: [0, 9], xticks: [0, 50, 120], yticks: [], xlabel: "$f$ (Hz)", pad: { l: 70, r: 40, t: 16, b: 40 },
            stems: [{ x: [0, 50, 120], y: [2, 6, 4], cls: "1" }],
            labels: [[3, 2.4, "2\u00a0V", "bl"], [53, 6.4, "6\u00a0V", "bl"], [123, 4.4, "4\u00a0V", "bl"]] }),
        ],
        blocks: [EX([
          ["Given", given3("DC: $A_0 = 2$\u00a0V", "50\u00a0Hz: $A_1 = 6$\u00a0V", "120\u00a0Hz: $A_2 = 4$\u00a0V")],
          ["Find", "the average power $P$, and the line with the most power"],
          ["Model", eq("$P = A_0^2 + A_1^2/2 + A_2^2/2$"), note("The three lines are at different frequencies, so their powers add.")],
        ])] },

      { kind: "example", part: P5, title: "Example: the power from a line spectrum (2)",
        top: [T("The spectrum has 2\u00a0V at DC, 6\u00a0V at 50\u00a0Hz and 4\u00a0V at 120\u00a0Hz, across 1\u00a0Ω. Find $P$.")],
        blocks: [EX([
          ["Solve",
            eq("DC: $2^2 = 4$\u00a0W"),
            eq("50\u00a0Hz: $6^2/2 = 18$\u00a0W"),
            eq("120\u00a0Hz: $4^2/2 = 8$\u00a0W"),
            eq("$P = 4 + 18 + 8 = 30$\u00a0W")],
          ["Check",
            W("fnplot", { w: 900, h: 190, x: [0, 104], y: [0, 155], xticks: [0, 20, 40, 60, 80, 100], yticks: [0, 144], xlabel: "$t$ (ms)", xlabelAnchor: "tl", pad: { l: 70, r: 150, t: 16, b: 40 },
              curves: [{ f: (t) => (2 + 6 * Math.cos(0.1 * Math.PI * t) + 4 * Math.cos(0.24 * Math.PI * t)) ** 2, x: [0, 100], cls: "s2", fill: "f2", n: 2000 }],
              hlines: [[30, "s3"]],
              labels: [[104.5, 30, "$P = 30$\u00a0W", "l", "c3"]] }),
            note("Over one period, 100\u00a0ms, $|x(t)|^2$ averages to 30\u00a0W. The 50\u00a0Hz line gives the most power: 18\u00a0W of the 30\u00a0W.")],
        ], { start: 4 })] },

      { kind: "concept", part: P5, title: "The rms value",
        blocks: [
          T("The <b>rms value</b> of a signal is the DC value that gives the same average power. The name rms means root mean square: the square root of the mean (the average) of $|x(t)|^2$."),
          M("X_{\\mathrm{rms}} = \\sqrt{P} \\qquad (P \\text{ across } 1\\,\\Omega)"),
          L([
            "The rms value does not depend on the resistor. To find it, we always use $P$ across 1\u00a0Ω.",
            "So $P = X_{\\mathrm{rms}}^2$ across 1\u00a0Ω. Across a resistor $R$, $P = X_{\\mathrm{rms}}^2/R$, as for DC.",
            "For a current through $R$: $P = I_{\\mathrm{rms}}^2 R$.",
          ]),
        ] },

      { kind: "concept", part: P5, title: "The rms value of a pulse train",
        blocks: [
          T("The pulse train of the average-power slide is 3\u00a0V for 1\u00a0s in every 2\u00a0s, with $P = 4.5$\u00a0W. A DC voltage of $\\sqrt{4.5} = 2.12$\u00a0V also gives 4.5\u00a0W. So the rms value is 2.12\u00a0V:"),
          W("fnplot", { w: 900, h: 200, x: [0, 3.9], y: [0, 4], xticks: [0, 1, [2, "$T_0 = 2$"], 3], yticks: [0, [2.121, "2.12"], 3], xlabel: "$t$ (s)", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t % 2 < 1 ? 3 : 0), cls: "s1 pl-dash", n: 1601 }],
            hlines: [[Math.sqrt(4.5), "s3"]],
            labels: [[1.05, 2.25, "rms 2.12\u00a0V", "bl", "c3"], [0.5, 3, "3\u00a0V", "b", "c1"]] }),
          N("The rms value, 2.12\u00a0V, lies between 0 and the peak, 3\u00a0V.", "key"),
        ] },

      { kind: "concept", part: P5, title: "The rms value of a sinusoid",
        blocks: [
          T("A sinusoid of peak $A$ has $P = A^2/2$ across 1\u00a0Ω. Its square root gives"),
          M("X_{\\mathrm{rms}} = \\frac{A}{\\sqrt{2}} = 0.707A \\qquad A = \\sqrt{2}\\,X_{\\mathrm{rms}}"),
          W("fnplot", { w: 900, h: 180, x: [0, 2.1], y: [-1.25, 1.45], xticks: [], yticks: [[-1, "$-A$"], [0, "0"], [0.707, ""], [1, "$A$"]], xlabel: "$t$", xaxis: "zero", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => Math.cos(2 * Math.PI * t), cls: "s1" }],
            hlines: [[0.707, "s3"]],
            labels: [[0.5, 0.76, "rms $= 0.707A$", "b", "c3"]] }),
          L([
            "Meters and nameplates show the rms value, not the peak.",
            "An rms value heats a resistor exactly as a DC voltage of the same value does.",
          ]),
          N("Powers add. The rms values do not add. For a sum, add the powers first, then take the square root.", "key"),
        ] },

      { kind: "concept", part: P5, title: "How to find the rms value",
        blocks: [
          L([
            "Find the average power $P$ across 1\u00a0Ω: by rectangles for flat levels, by $A^2/2$ for a sinusoid, or from the line spectrum for a sum.",
            "Take the square root: $X_{\\mathrm{rms}} = \\sqrt{P}$.",
          ], { ordered: true }),
          TB(["Signal", "$P$ across 1\u00a0Ω", "rms value"], [
            ["DC of value $A_0$", "$A_0^2$", "$A_0$"],
            ["one sinusoid of peak $A$", "$A^2/2$", "$0.707A$"],
            ["DC plus sinusoids", "$A_0^2 + A_1^2/2 + A_2^2/2 + \\dots$", "$\\sqrt{P}$"],
          ], { widths: [360, 420, null], full: true }),
          N("Check: the rms value lies between 0 and the largest value of $|x(t)|$.", "key"),
        ] },

      { kind: "example", part: P5, title: "Example: the rms value of a sinusoid (1)",
        top: [T("The generator of the earlier example gives $x(t) = 10\\cos(2\\pi \\cdot 50t)$\u00a0V across 1\u00a0Ω, with $P = 50$\u00a0W. Find its rms value: the DC voltage that would heat the load equally.")],
        blocks: [EX([
          ["Given", given3("$A = 10$\u00a0V", "$P = 50$\u00a0W", "$R = 1$\u00a0Ω")],
          ["Find", "the rms value $X_{\\mathrm{rms}}$"],
          ["Model", eq("$X_{\\mathrm{rms}} = \\sqrt{P}$"), note("This figure is from the earlier example. It shows that the average of $|x(t)|^2$ is 50\u00a0W."),
            W("fnplot", { w: 900, h: 180, x: [0, 21], y: [0, 125], xticks: [0, 5, 10, 15, 20], yticks: [0, 50, 100], xlabel: "$t$ (ms)", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => Math.max(100 * Math.cos(0.1 * Math.PI * t) ** 2, 50), x: [0, 20], cls: "none", fill: "f2", base: 50 }, { f: (t) => Math.min(100 * Math.cos(0.1 * Math.PI * t) ** 2, 50), x: [0, 20], cls: "none", fill: "f4", base: 50 }, { f: (t) => 100 * Math.cos(0.1 * Math.PI * t) ** 2, x: [0, 20], cls: "s2" }],
              hlines: [[50, "s3"]],
              labels: [[5, 56, "$P = 50$\u00a0W", "b", "c3"]] })],
        ])] },

      { kind: "example", part: P5, title: "Example: the rms value of a sinusoid (2)",
        top: [T("$x(t) = 10\\cos(2\\pi \\cdot 50t)$\u00a0V across 1\u00a0Ω has $P = 50$\u00a0W. Find its rms value.")],
        blocks: [EX([
          ["Solve",
            eq("$X_{\\mathrm{rms}} = \\sqrt{50} = 7.07$\u00a0V"),
            W("fnplot", { w: 900, h: 200, x: [0, 21], y: [-12, 24], xticks: [0, 5, 10, 15, 20], yticks: [-10, 0, 10], xlabel: "$t$ (ms)", ylabel: "$x$ (V)", xlabelAnchor: "tl", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => 10 * Math.cos(0.1 * Math.PI * t), cls: "s1" }],
              hlines: [[7.07, "s3"]],
              labels: [[10, 7.5, "$X_{\\mathrm{rms}} = 7.07$\u00a0V", "b", "c3"]] })],
          ["Check", eq("$0.707A = 0.707 \\times 10 = 7.07$\u00a0V"), note("The sinusoid rule gives the same value. A 7.07\u00a0V DC supply would heat the load by the same 50\u00a0W.")],
        ], { start: 4 })] },

      { kind: "example", part: P5, title: "Example: the rms value of a switched voltage (1)",
        top: [
          T("The heater of the earlier example gets 4\u00a0V for half of each period and 0\u00a0V for the other half, across 1\u00a0Ω, so $P = 8$\u00a0W. A technician says: “The heater heats like a 2\u00a0V DC supply.” Find the rms value, and decide whether the technician is right."),
          W("fnplot", { w: 900, h: 150, x: [0, 5.8], y: [0, 5.5], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 4], xlabel: "$t$ (ms)", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t % 2 < 1 ? 4 : 0), cls: "s1", n: 1801 }],
            labels: [[0.5, 4, "on", "b", "c1"], [1.5, 0, "off", "b"]] }),
        ],
        blocks: [EX([
          ["Given", given3("$x = 4$\u00a0V half the time", "$P = 8$\u00a0W", "$R = 1$\u00a0Ω")],
          ["Find", "the rms value $X_{\\mathrm{rms}}$, and whether the technician is right"],
          ["Model", eq("$X_{\\mathrm{rms}} = \\sqrt{P}$"), eq("DC across 1\u00a0Ω: $P = x^2$")],
        ])] },

      { kind: "example", part: P5, title: "Example: the rms value of a switched voltage (2)",
        top: [T("The heater gets 4\u00a0V half of the time and 0\u00a0V the other half, across 1\u00a0Ω, with $P = 8$\u00a0W. Find the rms value.")],
        blocks: [EX([
          ["Solve",
            eq("$X_{\\mathrm{rms}} = \\sqrt{8} = 2.83$\u00a0V"),
            W("fnplot", { w: 900, h: 180, x: [0, 3.9], y: [0, 5.3], xticks: [0, 1, 2, 3], yticks: [0, 4], xlabel: "$t$ (ms)", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => (t % 2 < 1 ? 4 : 0), cls: "s1", n: 1801 }],
              hlines: [[2.83, "s3"], [2, "sd pl-dash"]],
              labels: [[1.06, 2.95, "rms 2.83\u00a0V", "bl", "c3"], [1.06, 1.9, "2\u00a0V", "tl"]] })],
          ["Check", eq("2\u00a0V DC gives $2^2 = 4$\u00a0W"), note("4\u00a0W is only half of 8\u00a0W, so the technician is wrong."), note("2\u00a0V is the average of the voltage. Heat depends on the average of the square, so we must use the rms value.")],
        ], { start: 4 })] },

      { kind: "example", part: P5, title: "Example: the rms value of the mains (1)",
        top: [T("The mains voltage is $v(t) = 325\\cos(2\\pi \\cdot 50t)$\u00a0V. Find its rms value. Then explain what “230\u00a0V” on the nameplate of a kettle means.")],
        blocks: [EX([
          ["Given", given3("$A = 325$\u00a0V", "$f = 50$\u00a0Hz")],
          ["Find", "the rms value $V_{\\mathrm{rms}}$, and the meaning of 230\u00a0V on a nameplate"],
          ["Model", eq("$V_{\\mathrm{rms}} = A/\\sqrt{2}$"), note("This is the rms rule for one sinusoid.")],
        ])] },

      { kind: "example", part: P5, title: "Example: the rms value of the mains (2)",
        top: [T("The mains is $v(t) = 325\\cos(2\\pi \\cdot 50t)$\u00a0V. Find its rms value.")],
        blocks: [EX([
          ["Solve",
            eq("$V_{\\mathrm{rms}} = 325/\\sqrt{2} = 229.8$\u00a0V"),
            note("This is about 230\u00a0V."),
            W("fnplot", { w: 900, h: 200, x: [0, 21], y: [-400, 700], xticks: [0, 5, 10, 15, 20], yticks: [-325, 0, 325], xlabel: "$t$ (ms)", ylabel: "$v$ (V)", xlabelAnchor: "tl", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => 325 * Math.cos(0.1 * Math.PI * t), cls: "s1" }],
              hlines: [[230, "s3"]],
              labels: [[10, 240, "$V_{\\mathrm{rms}} = 230$\u00a0V", "b", "c3"]] })],
          ["Check", note("The nameplate gives the rms value. A 230\u00a0V kettle heats on the mains as it would on 230\u00a0V DC. Its insulation must still withstand the peak, 325\u00a0V.")],
        ], { start: 4 })] },

      { kind: "example", part: P5, title: "Example: the power of a kettle (1)",
        top: [T("The mains, $v(t) = 325\\cos(2\\pi \\cdot 50t)$\u00a0V, feeds a kettle. The heater of the kettle is a 52.9\u00a0Ω resistor. The nameplate says 230\u00a0V, 1000\u00a0W. Find the power of the kettle, and decide whether it agrees with the 1000\u00a0W on the nameplate.")],
        blocks: [EX([
          ["Given", given3("$A = 325$\u00a0V", "$f = 50$\u00a0Hz", "$R = 52.9$\u00a0Ω")],
          ["Find", "the power $P$ of the kettle, and whether it agrees with 1000\u00a0W"],
          ["Model", eq("$P = A^2/(2R)$"), note("This is the sinusoid rule across a resistor $R$."), eq("$P = V_{\\mathrm{rms}}^2/R$"), note("This is the rms rule across $R$. We use it to check.")],
        ])] },

      { kind: "example", part: P5, title: "Example: the power of a kettle (2)",
        top: [T("The mains, 325\u00a0V peak, is across a 52.9\u00a0Ω heater. Find its power.")],
        blocks: [EX([
          ["Solve",
            eq("$A^2 = 325^2 = 105\\,625$\u00a0V²"),
            eq("$2R = 2 \\times 52.9 = 105.8$\u00a0Ω"),
            eq("$P = 105\\,625/105.8 = 998$\u00a0W"),
            W("fnplot", { w: 900, h: 180, x: [0, 21], y: [0, 2800], xticks: [0, 5, 10, 15, 20], yticks: [0, [998, "998"], [1997, "1997"]], xlabel: "$t$ (ms)", ylabel: "$p$ (W)", pad: { l: 80, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => Math.max(1996.7 * Math.cos(0.1 * Math.PI * t) ** 2, 998.3), x: [0, 20], cls: "none", fill: "f2", base: 998.3 }, { f: (t) => Math.min(1996.7 * Math.cos(0.1 * Math.PI * t) ** 2, 998.3), x: [0, 20], cls: "none", fill: "f4", base: 998.3 }, { f: (t) => 1996.7 * Math.cos(0.1 * Math.PI * t) ** 2, x: [0, 20], cls: "s2" }],
              hlines: [[998.3, "s3"]],
              labels: [[5, 1100, "$P = 998$\u00a0W", "b", "c3"]] })],
          ["Check", eq("with rms: $P = 230^2/52.9 = 1000$\u00a0W"), note("Both ways give about 1000\u00a0W, so the nameplate is right.")],
        ], { start: 4 })] },

      { kind: "example", part: P5, title: "Example: the rms value of a current with harmonics (1)",
        top: [
          T("A load draws a current with the line spectrum below (peak values). Find $I_{\\mathrm{rms}}$. Then find how many percent more heat the cable gets because of the 5th and 7th harmonics."),
          W("fnplot", { w: 900, h: 160, x: [0, 470], y: [0, 28], xticks: [0, 50, 250, 350], yticks: [], xlabel: "$f$ (Hz)", pad: { l: 70, r: 40, t: 16, b: 40 },
            stems: [{ x: [50, 250, 350], y: [20, 4, 2], cls: "1" }],
            labels: [[56, 20.5, "20\u00a0A", "bl"], [256, 4.5, "4\u00a0A", "bl"], [356, 2.5, "2\u00a0A", "bl"]] }),
        ],
        blocks: [EX([
          ["Given", given3("$I_1 = 20$\u00a0A at 50\u00a0Hz", "$I_5 = 4$\u00a0A at 250\u00a0Hz", "$I_7 = 2$\u00a0A at 350\u00a0Hz")],
          ["Find", "$I_{\\mathrm{rms}}$, and the extra cable heat in percent"],
          ["Model", eq("$P = I_1^2/2 + I_5^2/2 + I_7^2/2$"), eq("$I_{\\mathrm{rms}} = \\sqrt{P}$"), note("The cable heat is $I_{\\mathrm{rms}}^2 R$, so it grows with $P$.")],
        ])] },

      { kind: "example", part: P5, title: "Example: the rms value of a current with harmonics (2)",
        top: [T("The current has peaks of 20\u00a0A at 50\u00a0Hz, 4\u00a0A at 250\u00a0Hz and 2\u00a0A at 350\u00a0Hz. Find $I_{\\mathrm{rms}}$ and the extra cable heat.")],
        blocks: [EX([
          ["Solve",
            eq("$P = 20^2/2 + 4^2/2 + 2^2/2$"),
            eq("$P = 200 + 8 + 2 = 210$\u00a0W"),
            note("$P$ is the power that this current would give in 1\u00a0Ω."),
            eq("$I_{\\mathrm{rms}} = \\sqrt{210} = 14.5$\u00a0A"),
            W("fnplot", { w: 900, h: 160, x: [0, 21], y: [-28, 42], xticks: [0, 5, 10, 15, 20], yticks: [-20, 0, 20], xlabel: "$t$ (ms)", ylabel: "$i$ (A)", xlabelAnchor: "tl", xaxis: "zero", pad: { l: 70, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => 20 * Math.cos(0.1 * Math.PI * t) + 4 * Math.cos(0.5 * Math.PI * t) + 2 * Math.cos(0.7 * Math.PI * t), cls: "s1", n: 1200 }],
              hlines: [[14.5, "s3"]],
              labels: [[10, 15.5, "$I_{\\mathrm{rms}} = 14.5$\u00a0A", "b", "c3"]] })],
          ["Check", eq("$210/200 = 1.05$"), note("The cable gets 1.05 times the heat of the 50\u00a0Hz part alone: 5\u00a0% more because of the harmonics.")],
        ], { start: 4 })] },

      { kind: "example", part: P5, title: "Example: the power and rms value of a sum (1)",
        top: [T("A voltage across 1\u00a0Ω is $x(t) = 3 + 4\\cos(2\\pi \\cdot 50t) - 2\\sin(2\\pi \\cdot 150t + 30^\\circ)$\u00a0V. A meter that shows the rms value reads 4.4\u00a0V. Find $P$ and the rms value, and decide whether the meter is right.")],
        blocks: [EX([
          ["Given", given3("DC: $A_0 = 3$\u00a0V", "50\u00a0Hz: $A_1 = 4$\u00a0V", "150\u00a0Hz: $-2\\sin(\\ldots)$")],
          ["Find", "$P$ and $X_{\\mathrm{rms}}$, and whether the meter is right"],
          ["Model", eq("$P = A_0^2 + A_1^2/2 + A_2^2/2$"), eq("$X_{\\mathrm{rms}} = \\sqrt{P}$"), eq("$-\\sin\\theta = \\cos(\\theta + 90^\\circ)$"), note("This is the Part 3 rule for a minus sign and a sine. First write the 150\u00a0Hz term as $A\\cos(\\ldots)$ with $A > 0$.")],
          ["Solve", eq("$-2\\sin(2\\pi \\cdot 150t + 30^\\circ) = 2\\cos(2\\pi \\cdot 150t + 30^\\circ + 90^\\circ)$"), eq("$= 2\\cos(2\\pi \\cdot 150t + 120^\\circ)$, so $A_2 = 2$\u00a0V")],
        ])] },

      { kind: "example", part: P5, title: "Example: the power and rms value of a sum (2)",
        top: [T("The lines are 3\u00a0V at DC, 4\u00a0V at 50\u00a0Hz and 2\u00a0V at 150\u00a0Hz, across 1\u00a0Ω. Find $P$ and $X_{\\mathrm{rms}}$.")],
        blocks: [EX([
          ["Solve",
            eq("$P = 3^2 + 4^2/2 + 2^2/2$"),
            eq("$P = 9 + 8 + 2 = 19$\u00a0W"),
            eq("$X_{\\mathrm{rms}} = \\sqrt{19} = 4.36$\u00a0V")],
          ["Check",
            W("fnplot", { w: 900, h: 180, x: [0, 20.8], y: [0, 75], xticks: [0, 5, 10, 15, 20], yticks: [0, [67.6, "67.6"]], xlabel: "$t$ (ms)", xlabelAnchor: "tl", pad: { l: 70, r: 150, t: 16, b: 40 },
              curves: [{ f: (t) => (3 + 4 * Math.cos(0.1 * Math.PI * t) + 2 * Math.cos(0.3 * Math.PI * t + 2 * Math.PI / 3)) ** 2, x: [0, 20], cls: "s2", fill: "f2", n: 1200 }],
              hlines: [[19, "s3"]],
              labels: [[20.85, 19, "$P = 19$\u00a0W", "l", "c3"]] }),
            note("Over one period, 20\u00a0ms, $|x(t)|^2$ averages to 19\u00a0W. 4.36\u00a0V is 4.4\u00a0V to one decimal, so the meter is right.")],
        ], { start: 5 })] },

      { kind: "concept", part: P5, title: "Choose the method",
        blocks: [
          T("Look at the signal first. Then choose the quick method for it:"),
          TB(["The signal", "We find", "The method"], [
            ["a pulse that stops", "energy $E$", "rectangles: $E = K^2\\tau$ for each level"],
            ["flat levels that repeat", "power $P$", "rectangle areas in one period, divided by $T_0$"],
            ["one sinusoid of peak $A$", "power $P$", "$P = A^2/2$"],
            ["DC plus sinusoids", "power $P$", "add the line powers: $A_0^2 + A_1^2/2 + \\dots$"],
            ["any of these signals", "rms value", "$X_{\\mathrm{rms}} = \\sqrt{P}$"],
            ["across a resistor $R$", "power $P$", "divide the power across 1\u00a0Ω by $R$"],
          ], { widths: [330, 190, null], full: true }),
        ] },

      { kind: "concept", part: P5, title: "Why decibels?",
        blocks: [
          L([
            "A signal passes through a chain of stages. Each stage multiplies the power by a ratio. In decibels (dB), we add numbers instead of multiplying ratios.",
            "Powers in communication cover a huge range. A transmitter sends watts or kilowatts. A receiver may get less than a millionth of a millionth of a watt.",
          ]),
          TB(["Stage", "Power ratio", "In dB"], [
            ["amplifier 1", "×100", "+20\u00a0dB"],
            ["cable", "×0.1", "−10\u00a0dB"],
            ["amplifier 2", "×1000", "+30\u00a0dB"],
            ["the whole chain", "$100 \\times 0.1 \\times 1000 = 10\\,000$", "$20 - 10 + 30 = 40$\u00a0dB"],
          ], { widths: [260, 440, null], full: true }),
          T("The next slide shows how to change a ratio into dB."),
        ] },

      { kind: "concept", part: P5, title: "Decibels: the equations",
        blocks: [
          T("A <b>gain</b> in dB compares an output power $P_2$ with an input power $P_1$. A <b>power level</b> in dBm compares a power $P$ with 1\u00a0mW:"),
          M("G_{\\mathrm{dB}} = 10\\log_{10}\\frac{P_2}{P_1} \\qquad P_{\\mathrm{dBm}} = 10\\log_{10}\\frac{P}{1\\ \\mathrm{mW}}"),
          T("To find the power from the dB value, use the inverse of the log:"),
          M("\\frac{P_2}{P_1} = 10^{G_{\\mathrm{dB}}/10} \\qquad P = 1\\ \\mathrm{mW} \\times 10^{P_{\\mathrm{dBm}}/10}"),
          L([
            "$\\log_{10}$ counts powers of ten: $\\log_{10} 10 = 1$, $\\log_{10} 100 = 2$. Use the log key of a calculator.",
            "A positive gain is an amplifier. A negative gain is a loss, as in a cable.",
            "For two voltages across the same resistance, $P_2/P_1 = V_2^2/V_1^2$, because $P = V^2/R$. The log of a square is twice the log: $\\log_{10}(a^2) = 2\\log_{10}a$. For example, $\\log_{10}100 = \\log_{10}(10^2) = 2$. So $G_{\\mathrm{dB}} = 10\\log_{10}(V_2^2/V_1^2) = 20\\log_{10}(V_2/V_1)$, and $V_2/V_1 = 10^{G_{\\mathrm{dB}}/20}$.",
          ]),
        ] },

      { kind: "concept", part: P5, title: "The dB scale",
        blocks: [
          T("Each step of 10\u00a0dB multiplies the power by 10. So each step of 30\u00a0dB multiplies it by 1000:"),
          W("fnplot", { w: 900, h: 130, x: [-100, 72], y: [0, 1], xticks: [[-90, "−90"], [-60, "−60"], [-30, "−30"], [0, "0"], [30, "30"], [60, "60"]], yticks: [], yaxisLine: false, grid: false, xlabel: "dBm", xlabelAnchor: "bl", pad: { l: 30, r: 90, t: 10, b: 40 },
            dots: [[-90, 0], [-60, 0], [-30, 0], [0, 0], [30, 0], [60, 0]],
            labels: [[-90, 0.2, "1\u00a0pW", "b"], [-60, 0.2, "1\u00a0nW", "b"], [-30, 0.2, "1\u00a0µW", "b"], [0, 0.2, "1\u00a0mW", "b"], [30, 0.2, "1\u00a0W", "b"], [60, 0.2, "1\u00a0kW", "b"]] }),
          TB(["Power ratio", "×2", "×10", "×100", "×0.5", "×0.1"], [
            ["Gain in dB", "≈\u00a03\u00a0dB", "10\u00a0dB", "20\u00a0dB", "≈\u00a0−3\u00a0dB", "−10\u00a0dB"],
          ], { center: [1, 2, 3, 4, 5], full: true, widths: [230, null, null, null, null, null] }),
          N("Use the values in this table to check answers. For example, ×200 = ×100 × 2, so it is 20\u00a0dB + 3\u00a0dB = 23\u00a0dB.", "key"),
        ] },

      { kind: "concept", part: P5, title: "How to work with dB and dBm",
        blocks: [
          L([
            "Watts to dBm: divide $P$ by 1\u00a0mW. Then take $10\\log_{10}$ of the ratio.",
            "dBm to watts: divide the dBm value by 10. Raise 10 to that power. Multiply by 1\u00a0mW.",
            "A gain from two powers: divide the output by the input. Then take $10\\log_{10}$.",
            "An output from a gain: divide the gain by 10. Raise 10 to that power. Multiply the input by it.",
            "Two voltages across the same resistance: use 20 in place of 10.",
            "A chain: add the gains in dB and subtract the losses. Add the total to the input level in dBm.",
          ], { ordered: true }),
          N("Write one log per line. Check each answer with the table of the dB scale.", "key"),
        ] },

      { kind: "example", part: P5, title: "Example: watts to dBm",
        top: [T("A radio transmitter gives 30\u00a0W. Its data sheet lists powers in dBm. Find 30\u00a0W in dBm.")],
        blocks: [EX([
          ["Given", given3("$P = 30$\u00a0W", "1\u00a0mW $= 0.001$\u00a0W")],
          ["Find", "$P_{\\mathrm{dBm}}$"],
          ["Model", eq("$P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\ \\mathrm{mW})$")],
          ["Solve", eq("$P/1\\ \\mathrm{mW} = 30/0.001 = 30\\,000$"), eq("$\\log_{10} 30\\,000 = 4.477$"), eq("$P_{\\mathrm{dBm}} = 10 \\times 4.477 = 44.8$\u00a0dBm")],
          ["Check",
            W("fnplot", { w: 900, h: 140, x: [-100, 72], y: [0, 1], xticks: [[-90, "−90"], [-60, "−60"], [-30, "−30"], [0, "0"], [30, "30"], [60, "60"]], yticks: [], yaxisLine: false, grid: false, xlabel: "dBm", xlabelAnchor: "bl", pad: { l: 30, r: 90, t: 10, b: 40 },
              dots: [[-90, 0], [-60, 0], [-30, 0], [0, 0], [30, 0], [60, 0], [44.8, 0, "f2 s2"]],
              labels: [[-90, 0.13, "1\u00a0pW", "b"], [-60, 0.13, "1\u00a0nW", "b"], [-30, 0.13, "1\u00a0µW", "b"], [0, 0.13, "1\u00a0mW", "b"], [30, 0.13, "1\u00a0W", "b"], [60, 0.13, "1\u00a0kW", "b"], [44.8, 0.58, "44.8\u00a0dBm", "b", "c2"]] }),
            note("44.8\u00a0dBm lies between 1\u00a0W (30\u00a0dBm) and 1\u00a0kW (60\u00a0dBm), as 30\u00a0W does.")],
        ])] },

      { kind: "example", part: P5, title: "Example: dBm to watts",
        top: [T("A phone receives a signal of −70\u00a0dBm. Find this power in watts, to see how weak a received signal is.")],
        blocks: [EX([
          ["Given", given3("$P_{\\mathrm{dBm}} = -70$\u00a0dBm")],
          ["Find", "$P$ in W"],
          ["Model", eq("$P = 1\\ \\mathrm{mW} \\times 10^{P_{\\mathrm{dBm}}/10}$")],
          ["Solve", eq("$P_{\\mathrm{dBm}}/10 = -70/10 = -7$"), eq("$P = 1\\ \\mathrm{mW} \\times 10^{-7}$"), eq("$P = 10^{-3}\\ \\mathrm{W} \\times 10^{-7} = 10^{-10}$\u00a0W")],
          ["Check",
            W("fnplot", { w: 900, h: 140, x: [-100, 72], y: [0, 1], xticks: [[-90, "−90"], [-60, "−60"], [-30, "−30"], [0, "0"], [30, "30"], [60, "60"]], yticks: [], yaxisLine: false, grid: false, xlabel: "dBm", xlabelAnchor: "bl", pad: { l: 30, r: 90, t: 10, b: 40 },
              dots: [[-90, 0], [-60, 0], [-30, 0], [0, 0], [30, 0], [60, 0], [-70, 0, "f2 s2"]],
              labels: [[-90, 0.13, "1\u00a0pW", "b"], [-60, 0.13, "1\u00a0nW", "b"], [-30, 0.13, "1\u00a0µW", "b"], [0, 0.13, "1\u00a0mW", "b"], [30, 0.13, "1\u00a0W", "b"], [60, 0.13, "1\u00a0kW", "b"], [-70, 0.58, "−70\u00a0dBm", "b", "c2"]] }),
            note("−70\u00a0dBm lies between 1\u00a0pW and 1\u00a0nW. $10^{-10}$\u00a0W is 0.1\u00a0nW, a very weak signal.")],
        ])] },

      { kind: "example", part: P5, title: "Example: the gain of an amplifier",
        top: [T("An amplifier takes in 2\u00a0mW and gives out 400\u00a0mW. Its data sheet promises at least 20\u00a0dB. Find its gain in dB, and decide whether it meets the data sheet.")],
        blocks: [EX([
          ["Given", given3("$P_1 = 2$\u00a0mW", "$P_2 = 400$\u00a0mW")],
          ["Find", "$G_{\\mathrm{dB}}$, and whether it is at least 20\u00a0dB"],
          ["Model", eq("$G_{\\mathrm{dB}} = 10\\log_{10}(P_2/P_1)$")],
          ["Solve", eq("$P_2/P_1 = 400/2 = 200$"), eq("$\\log_{10} 200 = 2.301$"), eq("$G_{\\mathrm{dB}} = 10 \\times 2.301 = 23.0$\u00a0dB")],
          ["Check",
            W("fnplot", { w: 900, h: 125, x: [-14, 36], y: [0, 1], xticks: [[-10, "−10"], [0, "0"], [10, "10"], [20, "20"], [30, "30"]], yticks: [], yaxisLine: false, grid: false, xlabel: "dB", xlabelAnchor: "bl", pad: { l: 30, r: 90, t: 10, b: 40 },
              dots: [[-10, 0], [0, 0], [10, 0], [20, 0], [30, 0], [23, 0, "f2 s2"]],
              labels: [[-10, 0.13, "×0.1", "b"], [0, 0.13, "×1", "b"], [10, 0.13, "×10", "b"], [20, 0.13, "×100", "b"], [30, 0.13, "×1000", "b"], [23, 0.58, "23\u00a0dB = ×200", "b", "c2"]] }),
            note("23\u00a0dB is above 20\u00a0dB, so the amplifier meets the data sheet.")],
        ])] },

      { kind: "example", part: P5, title: "Example: the loss of a cable",
        top: [T("A cable takes in 50\u00a0mW and gives out 20\u00a0mW. The cable must lose less than 5\u00a0dB. Find its gain in dB, and decide whether the cable is good enough.")],
        blocks: [EX([
          ["Given", given3("$P_1 = 50$\u00a0mW", "$P_2 = 20$\u00a0mW")],
          ["Find", "$G_{\\mathrm{dB}}$, and whether the loss is less than 5\u00a0dB"],
          ["Model", eq("$G_{\\mathrm{dB}} = 10\\log_{10}(P_2/P_1)$")],
          ["Solve", eq("$P_2/P_1 = 20/50 = 0.4$"), eq("$\\log_{10} 0.4 = -0.398$"), eq("$G_{\\mathrm{dB}} = 10 \\times (-0.398) = -3.98$\u00a0dB")],
          ["Check",
            W("fnplot", { w: 900, h: 125, x: [-14, 36], y: [0, 1], xticks: [[-10, "−10"], [0, "0"], [10, "10"], [20, "20"], [30, "30"]], yticks: [], yaxisLine: false, grid: false, xlabel: "dB", xlabelAnchor: "bl", pad: { l: 30, r: 90, t: 10, b: 40 },
              dots: [[-10, 0], [0, 0], [10, 0], [20, 0], [30, 0], [-3.98, 0, "f2 s2"]],
              labels: [[-10, 0.13, "×0.1", "b"], [0, 0.13, "×1", "b"], [10, 0.13, "×10", "b"], [20, 0.13, "×100", "b"], [30, 0.13, "×1000", "b"], [-3.98, 0.58, "−4\u00a0dB = ×0.4", "b", "c2"]] }),
            note("The loss is 4\u00a0dB, less than 5\u00a0dB, so the cable is good enough.")],
        ])] },

      { kind: "example", part: P5, title: "Example: the output power from a gain in dB",
        top: [T("An amplifier has a gain of 20\u00a0dB. The input is 5\u00a0W. The antenna after it is rated 1\u00a0kW. Find the output power, and decide whether the antenna can take it.")],
        blocks: [EX([
          ["Given", given3("$G_{\\mathrm{dB}} = 20$\u00a0dB", "$P_1 = 5$\u00a0W", "rating 1\u00a0kW")],
          ["Find", "the output power $P_2$, and whether it is within 1\u00a0kW"],
          ["Model", eq("$P_2/P_1 = 10^{G_{\\mathrm{dB}}/10}$")],
          ["Solve", eq("$G_{\\mathrm{dB}}/10 = 20/10 = 2$"), eq("$P_2/P_1 = 10^2 = 100$"), eq("$P_2 = 100 \\times 5 = 500$\u00a0W")],
          ["Check",
            W("fnplot", { w: 900, h: 125, x: [-14, 36], y: [0, 1], xticks: [[-10, "−10"], [0, "0"], [10, "10"], [20, "20"], [30, "30"]], yticks: [], yaxisLine: false, grid: false, xlabel: "dB", xlabelAnchor: "bl", pad: { l: 30, r: 90, t: 10, b: 40 },
              dots: [[-10, 0], [0, 0], [10, 0], [20, 0, "f2 s2"], [30, 0]],
              labels: [[-10, 0.13, "×0.1", "b"], [0, 0.13, "×1", "b"], [10, 0.13, "×10", "b"], [20, 0.13, "×100", "b"], [30, 0.13, "×1000", "b"], [20, 0.58, "20\u00a0dB = ×100: 5\u00a0W becomes 500\u00a0W", "b", "c2"]] }),
            note("500\u00a0W is below the 1\u00a0kW rating, so the antenna can take it.")],
        ])] },

      { kind: "example", part: P5, title: "Example: a voltage gain in dB (1)",
        top: [T("An amplifier has a gain of 20\u00a0dB. Its input and its output are across the same resistance. The input is 5\u00a0V. The next stage accepts at most 60\u00a0V. Find the output voltage, and decide whether it is safe.")],
        blocks: [EX([
          ["Given", given3("$G_{\\mathrm{dB}} = 20$\u00a0dB", "$V_1 = 5$\u00a0V", "limit 60\u00a0V")],
          ["Find", "the output voltage $V_2$, and whether it is at most 60\u00a0V"],
          ["Model", eq("$V_2/V_1 = 10^{G_{\\mathrm{dB}}/20}$"), note("Voltages across the same resistance use 20 in place of 10.")],
        ])] },

      { kind: "example", part: P5, title: "Example: a voltage gain in dB (2)",
        top: [T("The gain is 20\u00a0dB, with the same resistance at the input and the output. The input is 5\u00a0V. Find the output voltage.")],
        blocks: [EX([
          ["Solve", eq("$G_{\\mathrm{dB}}/20 = 20/20 = 1$"), eq("$V_2/V_1 = 10^1 = 10$"), eq("$V_2 = 10 \\times 5 = 50$\u00a0V")],
          ["Check",
            eq("$(V_2/V_1)^2 = 10^2 = 100$"),
            W("fnplot", { w: 900, h: 125, x: [-14, 36], y: [0, 1], xticks: [[-10, "−10"], [0, "0"], [10, "10"], [20, "20"], [30, "30"]], yticks: [], yaxisLine: false, grid: false, xlabel: "dB", xlabelAnchor: "bl", pad: { l: 30, r: 90, t: 10, b: 40 },
              dots: [[-10, 0], [0, 0], [10, 0], [20, 0, "f2 s2"], [30, 0]],
              labels: [[-10, 0.13, "×0.1", "b"], [0, 0.13, "×1", "b"], [10, 0.13, "×10", "b"], [20, 0.13, "×100", "b"], [30, 0.13, "×1000", "b"], [20, 0.58, "20\u00a0dB: ×100 in power, ×10 in voltage", "b", "c2"]] }),
            note("×100 in power is 20\u00a0dB, so the answer agrees. 50\u00a0V is below 60\u00a0V, so it is safe.")],
        ], { start: 4 })] },

      { kind: "example", part: P5, title: "Example: a chain of gains and losses (1)",
        top: [T("A signal of −50\u00a0dBm passes an amplifier of 20\u00a0dB, a cable with a loss of 6\u00a0dB, and an amplifier of 15\u00a0dB. The receiver needs at least −30\u00a0dBm. Find the output level. Is it enough?")],
        blocks: [EX([
          ["Given", given3("$P_{\\mathrm{in}} = -50$\u00a0dBm", "$G_1 = 20$\u00a0dB", "$L_2 = 6$\u00a0dB (cable)", "$G_3 = 15$\u00a0dB", "need $-30$\u00a0dBm")],
          ["Find", "the output level $P_{\\mathrm{out}}$ in dBm, and whether it is at least $-30$\u00a0dBm"],
          ["Model", eq("$G = G_1 - L_2 + G_3$"), eq("$P_{\\mathrm{out}} = P_{\\mathrm{in}} + G$"), note("Gains in dB add. A loss is subtracted.")],
        ])] },

      { kind: "example", part: P5, title: "Example: a chain of gains and losses (2)",
        top: [T("The input is −50\u00a0dBm. The stages give +20\u00a0dB, −6\u00a0dB and +15\u00a0dB. Find the output level.")],
        blocks: [EX([
          ["Solve",
            eq("$G = 20 - 6 + 15 = 29$\u00a0dB"),
            eq("$P_{\\mathrm{out}} = -50 + 29 = -21$\u00a0dBm"),
            W("fnplot", { w: 900, h: 220, x: [-0.3, 3.3], y: [-55, -12], xticks: [[0, "input"], [1, "amp 1"], [2, "cable"], [3, "amp 2"]], yticks: [-50, -40, -30, -20], ylabel: "level (dBm)", pad: { l: 70, r: 150, t: 16, b: 40 },
              curves: [{ f: (s) => { const L = [-50, -30, -36, -21], i = Math.max(0, Math.min(2, Math.floor(s))); return L[i] + (L[i + 1] - L[i]) * (s - i); }, x: [0, 3], cls: "s1" }],
              hlines: [[-30, "sd pl-dash"]],
              dots: [[0, -50], [1, -30], [2, -36], [3, -21]],
              labels: [[2, -37.5, "−36", "t"], [3.08, -21, "−21\u00a0dBm", "l", "c1"], [-0.25, -29.5, "needed: −30\u00a0dBm", "bl"]] })],
          ["Check", note("−21\u00a0dBm is above −30\u00a0dBm, so the signal is strong enough. In dB we add the gains and subtract the losses. We never multiply.")],
        ], { start: 4 })] },

      /* Practice block of Part 5 */
      { kind: "practice", part: P5, title: "Practice: the energy of a pulse (1)",
        top: [
          T("A voltage is 4\u00a0V for $0 < t < 0.5$\u00a0s, then −2\u00a0V for $0.5 < t < 2$\u00a0s, and 0\u00a0V at all other times. It is across 1\u00a0Ω. The resistor is safe up to 20\u00a0J per pulse. Find the energy, decide whether the resistor is safe, and say whether the voltage is an energy signal or a power signal."),
          W("fnplot", { w: 900, h: 125, x: [-0.5, 3], y: [-3, 5], xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3], yticks: [-2, 4], xlabel: "$t$ (s)", xaxis: "zero", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t > 0 && t < 0.5 ? 4 : t > 0.5 && t < 2 ? -2 : 0), cls: "s1", n: 1401 }],
            labels: [[0.6, 4, "4\u00a0V", "l", "c1"], [2.1, -2, "−2\u00a0V", "l", "c1"]] }),
        ],
        answer: [EX([
          ["Given", given3("$x = 4$\u00a0V for 0.5\u00a0s", "$x = -2$\u00a0V for 1.5\u00a0s", "$R = 1$\u00a0Ω, safe up to 20\u00a0J")],
          ["Find", "the energy $E$, whether the resistor is safe, and the class of the signal"],
          ["Model", eq("$E$ = the area under $|x(t)|^2$"), note("Square each level. Then add the rectangle areas.")],
        ])] },

      { kind: "practice", part: P5, title: "Practice: the energy of a pulse (2)",
        top: [T("The voltage is 4\u00a0V for 0.5\u00a0s, then −2\u00a0V for 1.5\u00a0s, across 1\u00a0Ω. Find its energy.")],
        answer: [EX([
          ["Solve",
            W("fnplot", { w: 900, h: 200, x: [-0.5, 3], y: [-3, 20], xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3], yticks: [-2, 4, 16], xlabel: "$t$ (s)", xaxis: "zero", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => (t > 0 && t < 0.5 ? 16 : t > 0.5 && t < 2 ? 4 : 0), cls: "s2", fill: "f2", n: 1401 }, { f: (t) => (t > 0 && t < 0.5 ? 4 : t > 0.5 && t < 2 ? -2 : 0), cls: "s1 pl-dash", n: 1401 }],
              labels: [[0.6, 16, "$4^2 = 16$\u00a0W, area 8\u00a0J", "l", "c2"], [1.25, 4, "$(-2)^2 = 4$\u00a0W, area 6\u00a0J", "b", "c2"]] }),
            eq("$E_1 = 16$\u00a0W $\\times 0.5$\u00a0s $= 8$\u00a0J"),
            eq("$E_2 = 4$\u00a0W $\\times 1.5$\u00a0s $= 6$\u00a0J"),
            eq("$E = 8 + 6 = 14$\u00a0J")],
          ["Check", note("The −2\u00a0V level adds energy too, because $(-2)^2 = 4$. 14\u00a0J is below 20\u00a0J, so the resistor is safe. The energy is finite, so the voltage is an energy signal.")],
        ], { start: 4 })] },

      { kind: "practice", part: P5, title: "Practice: the energy of a surge test pulse (1)",
        top: [
          T("A surge tester sends a rectangular pulse of 1000\u00a0V for 50\u00a0µs into a 100\u00a0Ω resistor. Find the energy that the resistor must absorb."),
          W("fnplot", { w: 900, h: 150, x: [-10, 100], y: [0, 1400], xticks: [0, 25, 50, 75, 100], yticks: [0, 1000], xlabel: "$t$ (µs)", pad: { l: 80, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t > 0 && t < 50 ? 1000 : 0), cls: "s1", n: 1101 }],
            labels: [[52, 1000, "$x(t) = 1000$\u00a0V", "l", "c1"]] }),
        ],
        answer: [EX([
          ["Given", given3("$x = 1000$\u00a0V", "$\\tau = 50$\u00a0µs", "$R = 100$\u00a0Ω")],
          ["Find", "the energy $E$ of one pulse"],
          ["Model", eq("$p(t) = |x(t)|^2/R$"), eq("$E$ = the area under $p(t)$")],
        ])] },

      { kind: "practice", part: P5, title: "Practice: the energy of a surge test pulse (2)",
        top: [T("The pulse is 1000\u00a0V for 50\u00a0µs, into 100\u00a0Ω. Find its energy.")],
        answer: [EX([
          ["Solve",
            eq("$|x(t)|^2 = 1000^2 = 1\\,000\\,000$\u00a0V²"),
            eq("$p = 1\\,000\\,000/100 = 10\\,000$\u00a0W"),
            W("fnplot", { w: 900, h: 180, x: [-10, 100], y: [0, 14], xticks: [0, 25, 50, 75, 100], yticks: [0, 10], xlabel: "$t$ (µs)", ylabel: "$p$ (kW)", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => (t > 0 && t < 50 ? 10 : 0), cls: "s2", fill: "f2", n: 1101 }],
              labels: [[52, 10, "$p(t) = 10$\u00a0kW", "l", "c2"], [25, 5, "area 0.5\u00a0J", "c"]] }),
            eq("$E = 10\\,000$\u00a0W $\\times 50$\u00a0µs $= 0.5$\u00a0J")],
          ["Check", note("$10\\,000 \\times 50 = 500\\,000$\u00a0µJ, and this is 0.5\u00a0J.")],
        ], { start: 4 })] },

      { kind: "practice", part: P5, title: "Practice: the power of a switched heater (1)",
        top: [
          T("A switch connects 6\u00a0V to a 1\u00a0Ω heater for 1\u00a0ms in every period of 4\u00a0ms. The heater must give at least 10\u00a0W. Find the average power, decide whether 1\u00a0ms in every 4\u00a0ms is enough, and say whether the heater voltage is an energy signal or a power signal."),
          W("fnplot", { w: 900, h: 150, x: [0, 7.8], y: [0, 8], xticks: [0, 1, 2, 3, 4, 5, 6, 7], yticks: [0, 6], xlabel: "$t$ (ms)", pad: { l: 70, r: 40, t: 16, b: 40 },
            curves: [{ f: (t) => (t % 4 < 1 ? 6 : 0), cls: "s1", n: 1681 }],
            labels: [[1.1, 6, "6\u00a0V", "l", "c1"]] }),
        ],
        answer: [EX([
          ["Given", given3("$x = 6$\u00a0V for 1\u00a0ms", "$x = 0$\u00a0V for 3\u00a0ms", "$T_0 = 4$\u00a0ms", "$R = 1$\u00a0Ω", "need 10\u00a0W")],
          ["Find", "$P$, whether it is at least 10\u00a0W, and the class of the signal"],
          ["Model", eq("$P$ = (area in one period) $/\\ T_0$")],
        ])] },

      { kind: "practice", part: P5, title: "Practice: the power of a switched heater (2)",
        top: [T("The heater gets 6\u00a0V for 1\u00a0ms in every 4\u00a0ms, across 1\u00a0Ω. Find its average power.")],
        answer: [EX([
          ["Solve",
            W("fnplot", { w: 900, h: 175, x: [0, 7.8], y: [0, 46], xticks: [0, 1, 2, 3, [4, "$T_0 = 4$"], 5, 6, 7], yticks: [0, 36], xlabel: "$t$ (ms)", xlabelAnchor: "tl", pad: { l: 70, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => (t % 4 < 1 ? 36 : 0), x: [0, 3.999], cls: "none", fill: "f2", n: 801 }, { f: (t) => (t % 4 < 1 ? 36 : 0), cls: "s2", n: 1681 }],
              hlines: [[9, "s3"]], vlines: [[4, "sd pl-dash"]],
              labels: [[1.1, 36, "$6^2 = 36$\u00a0W", "l", "c2"], [0.5, 22, "36\u00a0mJ", "c"], [1.2, 10, "$P = 9$\u00a0W", "bl", "c3"]] }),
            eq("area $= 36$\u00a0W $\\times 1$\u00a0ms $= 36$\u00a0mJ"),
            eq("$P = 36$\u00a0mJ $/\\ 4$\u00a0ms $= 9$\u00a0W")],
          ["Check", note("The heater is on for a quarter of each period, so it gets a quarter of 36\u00a0W. 9\u00a0W is below 10\u00a0W, so 1\u00a0ms in every 4\u00a0ms is not enough. The voltage repeats for all time, so its energy grows without limit. It is a power signal, described by $P = 9$\u00a0W.")],
        ], { start: 4 })] },

      { kind: "practice", part: P5, title: "Practice: the power from a line spectrum (1)",
        top: [
          T("The figure shows the one-sided amplitude spectrum of a voltage across a 1\u00a0Ω load. The amplifier that drives this load is rated 10\u00a0W. Find the average power, and decide whether the amplifier is large enough."),
          W("fnplot", { w: 900, h: 170, x: [0, 400], y: [0, 6], xticks: [0, 100, 300], yticks: [], xlabel: "$f$ (Hz)", pad: { l: 70, r: 40, t: 16, b: 40 },
            stems: [{ x: [0, 100, 300], y: [1, 4, 2], cls: "1" }],
            labels: [[8, 1.3, "1\u00a0V", "bl"], [108, 4.3, "4\u00a0V", "bl"], [308, 2.3, "2\u00a0V", "bl"]] }),
        ],
        answer: [EX([
          ["Given", given3("DC: $A_0 = 1$\u00a0V", "100\u00a0Hz: $A_1 = 4$\u00a0V", "300\u00a0Hz: $A_2 = 2$\u00a0V")],
          ["Find", "the average power $P$, and whether it is within 10\u00a0W"],
          ["Model", eq("$P = A_0^2 + A_1^2/2 + A_2^2/2$")],
        ])] },

      { kind: "practice", part: P5, title: "Practice: the power from a line spectrum (2)",
        top: [T("The spectrum has 1\u00a0V at DC, 4\u00a0V at 100\u00a0Hz and 2\u00a0V at 300\u00a0Hz, across 1\u00a0Ω. Find $P$.")],
        answer: [EX([
          ["Solve",
            eq("DC: $1^2 = 1$\u00a0W"),
            eq("100\u00a0Hz: $4^2/2 = 8$\u00a0W"),
            eq("300\u00a0Hz: $2^2/2 = 2$\u00a0W"),
            eq("$P = 1 + 8 + 2 = 11$\u00a0W")],
          ["Check",
            W("fnplot", { w: 900, h: 160, x: [0, 10.4], y: [0, 54], xticks: [0, 2, 4, 6, 8, 10], yticks: [0, 49], xlabel: "$t$ (ms)", xlabelAnchor: "tl", pad: { l: 70, r: 150, t: 16, b: 40 },
              curves: [{ f: (t) => (1 + 4 * Math.cos(0.2 * Math.PI * t) + 2 * Math.cos(0.6 * Math.PI * t)) ** 2, x: [0, 10], cls: "s2", fill: "f2", n: 1200 }],
              hlines: [[11, "s3"]],
              labels: [[10.45, 11, "$P = 11$\u00a0W", "l", "c3"]] }),
            note("Over one period, 10\u00a0ms, $|x(t)|^2$ averages to 11\u00a0W. 11\u00a0W is above 10\u00a0W, so the amplifier is too small.")],
        ], { start: 4 })] },

      { kind: "practice", part: P5, title: "Practice: the power of a lamp (1)",
        top: [T("A 120\u00a0V rms supply feeds a lamp. The lamp is a 144\u00a0Ω resistor. The lamp is sold as a 100\u00a0W lamp. Find the power of the lamp, and decide whether it agrees with the 100\u00a0W.")],
        answer: [EX([
          ["Given", given3("$V_{\\mathrm{rms}} = 120$\u00a0V", "$R = 144$\u00a0Ω")],
          ["Find", "the power $P$ of the lamp, and whether it is 100\u00a0W"],
          ["Model", eq("$P = V_{\\mathrm{rms}}^2/R$"), note("This is the rms rule across a resistor $R$.")],
        ])] },

      { kind: "practice", part: P5, title: "Practice: the power of a lamp (2)",
        top: [T("A 120\u00a0V rms supply is across a 144\u00a0Ω lamp. Find its power.")],
        answer: [EX([
          ["Solve",
            eq("$V_{\\mathrm{rms}}^2 = 120^2 = 14\\,400$\u00a0V²"),
            eq("$P = 14\\,400/144 = 100$\u00a0W"),
            W("fnplot", { w: 900, h: 180, x: [0, 17.5], y: [0, 280], xticks: [0, 5, 10, 15], yticks: [0, 100, 200], xlabel: "$t$ (ms)", ylabel: "$p$ (W)", pad: { l: 70, r: 40, t: 16, b: 40 },
              curves: [{ f: (t) => Math.max(200 * Math.cos(0.12 * Math.PI * t) ** 2, 100), x: [0, 16.67], cls: "none", fill: "f2", base: 100 }, { f: (t) => Math.min(200 * Math.cos(0.12 * Math.PI * t) ** 2, 100), x: [0, 16.67], cls: "none", fill: "f4", base: 100 }, { f: (t) => 200 * Math.cos(0.12 * Math.PI * t) ** 2, x: [0, 16.67], cls: "s2" }],
              hlines: [[100, "s3"]],
              labels: [[4.17, 110, "$P = 100$\u00a0W", "b", "c3"]] })],
          ["Check", note("This is the 100\u00a0W on the lamp. The power swings between 0 and 200\u00a0W, and its average is 100\u00a0W.")],
        ], { start: 4 })] },

      { kind: "practice", part: P5, title: "Practice: the rms value of a signal with DC (1)",
        top: [T("The voltage $x(t) = 1 + 6\\cos(2\\pi \\cdot 50t) + 2\\cos(2\\pi \\cdot 250t)$\u00a0V is across 1\u00a0Ω. Find its rms value. Then show that adding the rms values of the parts gives a wrong answer.")],
        answer: [EX([
          ["Given", given3("$A_0 = 1$\u00a0V", "$A_1 = 6$\u00a0V", "$A_2 = 2$\u00a0V")],
          ["Find", "the rms value $X_{\\mathrm{rms}}$, and the sum of the rms values of the parts"],
          ["Model", eq("$P = A_0^2 + A_1^2/2 + A_2^2/2$"), eq("$X_{\\mathrm{rms}} = \\sqrt{P}$")],
          ["Solve", eq("$P = 1^2 + 6^2/2 + 2^2/2$"), eq("$P = 1 + 18 + 2 = 21$\u00a0W"), eq("$X_{\\mathrm{rms}} = \\sqrt{21} = 4.58$\u00a0V")],
        ])] },

      { kind: "practice", part: P5, title: "Practice: the rms value of a signal with DC (2)",
        top: [T("For $x(t) = 1 + 6\\cos(2\\pi \\cdot 50t) + 2\\cos(2\\pi \\cdot 250t)$\u00a0V, $X_{\\mathrm{rms}} = 4.58$\u00a0V. Find the rms value of each part. Add the three rms values, and compare the sum with $X_{\\mathrm{rms}}$.")],
        answer: [EX([
          ["Solve",
            eq("DC part: $1$\u00a0V ") + note("(the rms value of DC is its value)"),
            eq("$6/\\sqrt{2} = 4.24$\u00a0V"),
            eq("$2/\\sqrt{2} = 1.41$\u00a0V"),
            eq("$1 + 4.24 + 1.41 = 6.65$\u00a0V")],
          ["Check",
            W("fnplot", { w: 900, h: 150, x: [0, 20.8], y: [-8, 11], xticks: [0, 5, 10, 15, 20], yticks: [-5, 5], xlabel: "$t$ (ms)", xlabelAnchor: "tl", xaxis: "zero", pad: { l: 70, r: 170, t: 16, b: 40 },
              curves: [{ f: (t) => 1 + 6 * Math.cos(0.1 * Math.PI * t) + 2 * Math.cos(0.5 * Math.PI * t), x: [0, 20], cls: "s1", n: 1200 }],
              hlines: [[4.58, "s3"]],
              labels: [[20.85, 4.58, "rms 4.58\u00a0V", "l", "c3"]] }),
            note("6.65\u00a0V is not 4.58\u00a0V. The rms values do not add. Powers add.")],
        ], { start: 5 })] },

      { kind: "practice", part: P5, title: "Practice: the peak of a 120\u00a0V supply (1)",
        top: [T("Some countries use a 120\u00a0V rms, 60\u00a0Hz supply. Find its peak value. The insulation of a device must withstand this peak.")],
        answer: [EX([
          ["Given", given3("$V_{\\mathrm{rms}} = 120$\u00a0V", "$f = 60$\u00a0Hz")],
          ["Find", "the peak value $A$"],
          ["Model", eq("$A = \\sqrt{2}\\,V_{\\mathrm{rms}}$"), note("This is the rms rule for one sinusoid, solved for $A$.")],
        ])] },

      { kind: "practice", part: P5, title: "Practice: the peak of a 120\u00a0V supply (2)",
        top: [T("A supply is 120\u00a0V rms at 60\u00a0Hz. Find its peak value.")],
        answer: [EX([
          ["Solve",
            eq("$A = \\sqrt{2} \\times 120 = 169.7$\u00a0V"),
            W("fnplot", { w: 900, h: 200, x: [0, 17.5], y: [-210, 360], xticks: [0, 5, 10, 15], yticks: [[-169.7, "−169.7"], 0, [169.7, "169.7"]], xlabel: "$t$ (ms)", ylabel: "$v$ (V)", xlabelAnchor: "tl", xaxis: "zero", pad: { l: 90, r: 100, t: 16, b: 40 },
              curves: [{ f: (t) => 169.7 * Math.cos(0.12 * Math.PI * t), cls: "s1" }],
              hlines: [[120, "s3"]],
              labels: [[8.33, 128, "$V_{\\mathrm{rms}} = 120$\u00a0V", "b", "c3"]] })],
          ["Check", eq("$0.707 \\times 169.7 = 120$\u00a0V"), note("The insulation must withstand about 170\u00a0V, not only 120\u00a0V.")],
        ], { start: 4 })] },

      { kind: "practice", part: P5, title: "Practice: watts to dBm (1)",
        top: [T("A hand-held radio transmits 0.5\u00a0W. Find this power in dBm, the unit used on radio data sheets.")],
        answer: [EX([
          ["Given", given3("$P = 0.5$\u00a0W", "1\u00a0mW $= 0.001$\u00a0W")],
          ["Find", "$P_{\\mathrm{dBm}}$"],
          ["Model", eq("$P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\ \\mathrm{mW})$")],
        ])] },

      { kind: "practice", part: P5, title: "Practice: watts to dBm (2)",
        top: [T("A hand-held radio transmits 0.5\u00a0W. Find this power in dBm.")],
        answer: [EX([
          ["Solve", eq("$P/1\\ \\mathrm{mW} = 0.5/0.001 = 500$"), eq("$\\log_{10} 500 = 2.699$"), eq("$P_{\\mathrm{dBm}} = 10 \\times 2.699 = 27.0$\u00a0dBm")],
          ["Check",
            W("fnplot", { w: 900, h: 140, x: [-5, 40], y: [0, 1], xticks: [[0, "0"], [10, "10"], [20, "20"], [30, "30"]], yticks: [], yaxisLine: false, grid: false, xlabel: "dBm", xlabelAnchor: "bl", pad: { l: 30, r: 90, t: 10, b: 40 },
              dots: [[0, 0], [10, 0], [20, 0], [30, 0], [27, 0, "f2 s2"]],
              labels: [[0, 0.13, "1\u00a0mW", "b"], [10, 0.13, "10\u00a0mW", "b"], [20, 0.13, "100\u00a0mW", "b"], [30, 0.13, "1\u00a0W", "b"], [27, 0.58, "27\u00a0dBm", "b", "c2"]] }),
            note("0.5\u00a0W is half of 1\u00a0W. So it is 30\u00a0dBm − 3\u00a0dB = 27\u00a0dBm.")],
        ], { start: 4 })] },

      { kind: "practice", part: P5, title: "Practice: a chain in dB (1)",
        top: [T("A transmitter gives 20\u00a0dBm. A cable loses 8\u00a0dB, and then an amplifier adds 25\u00a0dB. Find the output level in dBm and in watts. The antenna is rated for 10\u00a0W. Is the output within its rating?")],
        answer: [EX([
          ["Given", given3("$P_{\\mathrm{in}} = 20$\u00a0dBm", "$L = 8$\u00a0dB", "$G = 25$\u00a0dB")],
          ["Find", "$P_{\\mathrm{out}}$ in dBm and in W, and whether it is within 10\u00a0W"],
          ["Model", eq("$P_{\\mathrm{out}} = P_{\\mathrm{in}} - L + G$"), eq("$P = 1\\ \\mathrm{mW} \\times 10^{P_{\\mathrm{dBm}}/10}$")],
        ])] },

      { kind: "practice", part: P5, title: "Practice: a chain in dB (2)",
        top: [T("The input is 20\u00a0dBm. A cable loses 8\u00a0dB and an amplifier adds 25\u00a0dB. Find the output level.")],
        answer: [EX([
          ["Solve",
            eq("$P_{\\mathrm{out}} = 20 - 8 + 25 = 37$\u00a0dBm"),
            eq("$37/10 = 3.7$"),
            eq("$P = 1\\ \\mathrm{mW} \\times 10^{3.7} = 5.01$\u00a0W"),
            W("fnplot", { w: 900, h: 160, x: [-0.3, 2.3], y: [-20, 50], xticks: [[0, "input"], [1, "cable"], [2, "amplifier"]], yticks: [0, 20, 40], ylabel: "level (dBm)", pad: { l: 70, r: 150, t: 16, b: 40 },
              curves: [{ f: (s) => (s <= 1 ? 20 - 8 * s : 12 + 25 * (s - 1)), x: [0, 2], cls: "s1" }],
              dots: [[0, 20], [1, 12], [2, 37]],
              labels: [[1, 10.5, "12", "t"], [2.08, 37, "37\u00a0dBm", "l", "c1"]] })],
          ["Check", note("37\u00a0dBm = 30\u00a0dBm + 7\u00a0dB, and 7\u00a0dB = 10\u00a0dB − 3\u00a0dB, about ×5. So about 5\u00a0W, within the 10\u00a0W rating.")],
        ], { start: 4 })] },

      { kind: "practice", part: P5, title: "Practice: a voltage gain in dB (1)",
        top: [T("A line amplifier has a voltage gain of 40\u00a0dB. Its input and its output are across the same resistance. The input is 0.2\u00a0V. The next stage accepts at most 15\u00a0V. Find the output voltage, and decide whether it is safe.")],
        answer: [EX([
          ["Given", given3("$G_{\\mathrm{dB}} = 40$\u00a0dB", "$V_1 = 0.2$\u00a0V", "limit 15\u00a0V")],
          ["Find", "the output voltage $V_2$, and whether it is at most 15\u00a0V"],
          ["Model", eq("$V_2/V_1 = 10^{G_{\\mathrm{dB}}/20}$"), note("Voltages across the same resistance use 20 in place of 10.")],
        ])] },

      { kind: "practice", part: P5, title: "Practice: a voltage gain in dB (2)",
        top: [T("The voltage gain is 40\u00a0dB, with the same resistance at the input and the output. The input is 0.2\u00a0V. Find the output voltage.")],
        answer: [EX([
          ["Solve", eq("$G_{\\mathrm{dB}}/20 = 40/20 = 2$"), eq("$V_2/V_1 = 10^2 = 100$"), eq("$V_2 = 100 \\times 0.2 = 20$\u00a0V")],
          ["Check",
            eq("$(V_2/V_1)^2 = 100^2 = 10\\,000$"),
            W("fnplot", { w: 900, h: 125, x: [-4, 46], y: [0, 1], xticks: [[0, "0"], [10, "10"], [20, "20"], [30, "30"], [40, "40"]], yticks: [], yaxisLine: false, grid: false, xlabel: "dB", xlabelAnchor: "bl", pad: { l: 30, r: 90, t: 10, b: 40 },
              dots: [[0, 0], [10, 0], [20, 0], [30, 0], [40, 0, "f2 s2"]],
              labels: [[0, 0.13, "×1", "b"], [10, 0.13, "×10", "b"], [20, 0.13, "×100", "b"], [30, 0.13, "×1000", "b"], [40, 0.13, "×10\u00a0000", "b"], [30, 0.58, "40\u00a0dB: ×10\u00a0000 in power, ×100 in voltage", "b", "c2"]] }),
            note("×10\u00a0000 in power is 40\u00a0dB, so the answer agrees. 20\u00a0V is above 15\u00a0V, so it is not safe.")],
        ], { start: 4 })] },

/* ---------------- 6. Special signals ---------------- */
{ kind: "concept", part: P6, title: "Three special signals",
  blocks: [
    T("Many signals in practice switch on and stay on, last for a short time, or last only a very short moment. Three simple signals are the models of these events."),
    TB(["Signal", "Symbol", "It is the model of"], [
      ["unit step", "$u(t)$", "a switch that closes and stays closed"],
      ["rectangular pulse", "$\\rect(t/\\tau)$", "a data bit or a radar pulse of finite length"],
      ["unit impulse", "$\\delta(t)$", "a very short surge, such as lightning"],
    ], { widths: [300, 220, null], full: true }),
    N("Why they matter: real events are hard to write as equations, but these three signals are simple. The next chapter uses them to find the frequencies in a pulse.", "key"),
  ] },

{ kind: "concept", part: P6, title: "The unit step u(t)",
  blocks: [
    T("The unit step $u(t)$ is 0 before $t = 0$. At $t = 0$ it jumps to 1, and then it stays at 1."),
    M("u(t) = \\begin{cases} 0, & t < 0 \\\\ 1, & t \\ge 0 \\end{cases}"),
    W("fnplot", { w: 1000, h: 210, x: [-3, 4], y: [-0.25, 1.5], xticks: [-3, -2, -1, 0, 1, 2, 3, 4], yticks: [0, 1], xlabel: "$t$ (s)", ylabel: "$u(t)$", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
      curves: [{ f: (t) => (t >= 0 ? 1 : 0), cls: "s1", n: 1401 }], labels: [[0.12, 1.1, "jump from 0 to 1 at $t = 0$", "bl", "c1"]] }),
    T("Why it matters: $u(t)$ is the model of a switch that closes at $t = 0$ and connects a 1\u00a0V source. A source of $K$ volts gives $Ku(t)$."),
  ] },

{ kind: "concept", part: P6, title: "The shifted step u(t − t0)",
  blocks: [
    T("Part 2 showed that $x(t - t_0)$ is $x(t)$ delayed by $t_0$. In the same way, $u(t - t_0)$ is the unit step delayed by $t_0$. It jumps from 0 to 1 at $t = t_0$."),
    W("fnplot", { w: 1000, h: 210, x: [-1, 5], y: [-0.25, 1.5], xticks: [-1, 0, 1, 2, 3, 4, 5], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
      curves: [{ f: (t) => (t >= 0 ? 1 : 0), cls: "sd pl-dash", n: 1201 }, { f: (t) => (t >= 2 ? 1 : 0), cls: "s1", n: 1201 }],
      labels: [[0.1, 1.1, "$u(t)$", "bl", "dim"], [2.1, 1.1, "$u(t - 2)$, delayed by 2\u00a0s", "bl", "c1"]] }),
    L([
      "$u(t - t_0) = 0$ for $t < t_0$, and $u(t - t_0) = 1$ for $t \\ge t_0$.",
      "$Ku(t - t_0)$ jumps from 0 to $K$ at $t = t_0$. It is a source of $K$ volts that a switch connects at $t_0$.",
    ]),
  ] },

{ kind: "example", part: P6, title: "Example: draw a step (1)",
  top: [T("A switch connects a 3\u00a0V source to a circuit at $t = 2$\u00a0s. The voltage is $x(t) = 3u(t - 2)$ V. Draw $x(t)$ to show when the circuit gets its voltage.")],
  blocks: [EX([
    ["Given", given3("$K = 3$\u00a0V", "$t_0 = 2$\u00a0s")],
    ["Find", "the drawing of $x(t) = 3u(t - 2)$"],
    ["Model", eq("$Ku(t - t_0) = 0$ for $t < t_0$"), eq("$Ku(t - t_0) = K$ for $t \\ge t_0$"), note("$u(t - t_0)$ is the unit step delayed by $t_0$.")],
  ])] },

{ kind: "example", part: P6, title: "Example: draw a step (2)",
  top: [T("Draw $x(t) = 3u(t - 2)$ V, a 3\u00a0V source switched on at $t = 2$\u00a0s.")],
  blocks: [EX([
    ["Solve", eq("For $t < 2$\u00a0s: $x(t) = 3 \\times 0 = 0$"), eq("For $t \\ge 2$\u00a0s: $x(t) = 3 \\times 1 = 3$\u00a0V"),
      W("fnplot", { w: 900, h: 190, x: [0, 6], y: [-0.4, 4.3], xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 3], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
        curves: [{ f: (t) => (t >= 2 ? 3 : 0), cls: "s1", n: 1201 }], labels: [[2.1, 3.3, "jump at $t = 2$\u00a0s", "bl", "c1"]] })],
    ["Check", eq("At $t = 4$\u00a0s: $x(4) = 3u(4 - 2) = 3u(2) = 3$\u00a0V"), note("The voltage is 0 until the switch closes at 2\u00a0s. Then it stays at 3\u00a0V.")],
  ], { start: 4 })] },

{ kind: "concept", part: P6, title: "The rectangular pulse rect(t/τ)",
  blocks: [
    T("The rectangular pulse $\\rect(t/\\tau)$ has the height 1 and the width $\\tau$. Its centre is at $t = 0$."),
    M("\\rect(t/\\tau) = \\begin{cases} 1, & |t| < \\tau/2 \\\\ 0, & |t| > \\tau/2 \\end{cases}"),
    W("fnplot", { w: 1000, h: 200, x: [-1.5, 1.5], y: [-0.25, 1.5], xticks: [[-0.5, "$-\\tau/2$"], [0, "0"], [0.5, "$\\tau/2$"]], yticks: [0, 1], xlabel: "$t$", ylabel: "$\\rect(t/\\tau)$", grid: false, xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
      curves: [{ f: (t) => (Math.abs(t) < 0.5 ? 1 : 0), cls: "s1", n: 1201 }], labels: [[0, 1.08, "width $\\tau$", "b", "c1"]] }),
    T("Why it matters: one data bit of length $\\tau$, or one radar pulse, is a rectangular pulse. $K\\rect(t/\\tau)$ has the height $K$."),
  ] },

{ kind: "concept", part: P6, title: "The shifted pulse rect((t − t0)/τ)",
  blocks: [
    L([
      "$\\rect(t)$ is the pulse of width 1 ($\\tau = 1$). $\\rect(t/\\tau)$ is the same pulse with the width $\\tau$ (Part 2 scaling with $a = 1/\\tau$).",
      "Shift (Part 2): $\\rect((t - t_0)/\\tau)$ is $\\rect(t/\\tau)$ delayed by $t_0$. Its centre moves to $t = t_0$.",
      "The pulse starts at $t_0 - \\tau/2$ and ends at $t_0 + \\tau/2$. Its width stays $\\tau$.",
    ]),
    T("Dashed: $\\rect(t/2)$, centred at 0. Solid: $\\rect((t - 3)/2)$, the same pulse delayed by 3\u00a0s."),
    W("fnplot", { w: 1000, h: 200, x: [-2, 6], y: [-0.25, 1.5], xticks: [-2, -1, 0, 1, 2, 3, 4, 5, 6], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
      curves: [{ f: (t) => (Math.abs(t) < 1 ? 1 : 0), cls: "sd pl-dash", n: 1601 }, { f: (t) => (Math.abs(t - 3) < 1 ? 1 : 0), cls: "s1", n: 1601 }],
      labels: [[0, 1.08, "$\\rect(t/2)$", "b", "dim"], [3, 1.08, "$\\rect((t - 3)/2)$", "b", "c1"]] }),
  ] },

{ kind: "concept", part: P6, title: "A pulse made of two steps",
  blocks: [
    T("A pulse of height $K$ from $t_1$ to $t_2$ is a switch that turns on at $t_1$ and off at $t_2$. So it is a step up at $t_1$ plus a step down at $t_2$:"),
    M("x(t) = Ku(t - t_1) - Ku(t - t_2)"),
    L([
      "Before $t_1$, both steps are 0, so $x(t) = 0$.",
      "From $t_1$ to $t_2$, only the first step is on, so $x(t) = K$.",
      "After $t_2$, both steps are on, and they cancel: $x(t) = K - K = 0$.",
    ]),
  ] },

{ kind: "visual", part: P6, title: "Two steps make a pulse",
  blocks: [
    T("Top: the step up $u(t - 1)$. Middle: the step down $-u(t - 3)$. Bottom: their sum, a pulse of height 1 from 1\u00a0s to 3\u00a0s."),
    W("fnplot", { w: 1000, h: 140, x: [0, 5], y: [-0.3, 1.6], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 1], pad: { l: 70, r: 100, t: 14, b: 40 },
      curves: [{ f: (t) => (t >= 1 ? 1 : 0), cls: "s2", n: 1201 }], labels: [[1.1, 1.1, "step up: $u(t - 1)$", "bl", "c2"]] }),
    W("fnplot", { w: 1000, h: 140, x: [0, 5], y: [-1.6, 0.45], xticks: [0, 1, 2, 3, 4, 5], yticks: [-1, 0], pad: { l: 70, r: 100, t: 14, b: 40 },
      curves: [{ f: (t) => (t >= 3 ? -1 : 0), cls: "s3", n: 1201 }], labels: [[3.1, -0.88, "step down: $-u(t - 3)$", "bl", "c3"]] }),
    W("fnplot", { w: 1000, h: 140, x: [0, 5], y: [-0.3, 1.6], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 14, b: 40 },
      curves: [{ f: (t) => (t >= 1 && t < 3 ? 1 : 0), cls: "s1", n: 1201 }], labels: [[0.1, 0.25, "the sum", "bl", "c1"], [3.1, 0.25, "$1 - 1 = 0$ after 3\u00a0s", "bl", "c1"]] }),
  ] },

{ kind: "concept", part: P6, title: "How to write a pulse",
  blocks: [
    L([
      "Read the height $K$, the start time $t_1$ and the end time $t_2$ of the pulse.",
      "With steps: switch on at $t_1$ and off at $t_2$. Write $x(t) = Ku(t - t_1) - Ku(t - t_2)$.",
      "With rect: find the centre $t_0 = (t_1 + t_2)/2$ and the width $\\tau = t_2 - t_1$.",
      "Write $x(t) = K\\rect((t - t_0)/\\tau)$.",
      "Check one time inside the pulse and one time outside it. Inside, $x = K$. Outside, $x = 0$.",
    ], { ordered: true }),
    W("fnplot", { w: 1000, h: 190, x: [0, 5], y: [-0.2, 1.5], xticks: [[1.5, "$t_1$"], [2.5, "$t_0$"], [3.5, "$t_2$"]], yticks: [[0, "0"], [1, "$K$"]], xlabel: "$t$", grid: false, xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 20, b: 44 },
      curves: [{ f: (t) => (t >= 1.5 && t < 3.5 ? 1 : 0), cls: "s1", n: 1201 }], labels: [[2.5, 1.08, "width $\\tau = t_2 - t_1$", "b", "c1"]] }),
  ] },

{ kind: "example", part: P6, title: "Example: write a pulse with steps (1)",
  top: [T("A switch applies 10\u00a0V to a load from $t = 1$\u00a0s to $t = 3$\u00a0s. Write the function $x(t)$ of this pulse with unit steps, so that one equation gives the voltage at every time.")],
  blocks: [EX([
    ["Given", given3("$K = 10$\u00a0V", "$t_1 = 1$\u00a0s", "$t_2 = 3$\u00a0s"),
      W("fnplot", { w: 900, h: 170, x: [0, 5], y: [-1.5, 13.5], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 10], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
        curves: [{ f: (t) => (t >= 1 && t < 3 ? 10 : 0), cls: "s1", n: 1201 }] })],
    ["Find", "$x(t)$ written with unit steps"],
    ["Model", eq("$x(t) = Ku(t - t_1) - Ku(t - t_2)$"), note("The first step switches on at $t_1$. The second step switches off at $t_2$.")],
  ])] },

{ kind: "example", part: P6, title: "Example: write a pulse with steps (2)",
  top: [T("Write the pulse of 10\u00a0V from $t = 1$\u00a0s to $t = 3$\u00a0s with unit steps.")],
  blocks: [EX([
    ["Solve", eq("$x(t) = 10u(t - 1) - 10u(t - 3)$ V")],
    ["Check", eq("At $t = 2$\u00a0s: $x = 10 \\times 1 - 10 \\times 0 = 10$\u00a0V"), eq("At $t = 4$\u00a0s: $x = 10 \\times 1 - 10 \\times 1 = 0$"),
      W("fnplot", { w: 900, h: 180, x: [0, 6], y: [-1.5, 15], xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 10], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
        curves: [{ f: (t) => (t >= 1 && t < 3 ? 10 : 0), cls: "s1", n: 1201 }], dots: [[2, 10, "f2 s2"], [4, 0, "f2 s2"]],
        labels: [[2, 10.9, "$x(2) = 10$\u00a0V", "b", "c2"], [4, 1.2, "$x(4) = 0$", "b", "c2"]] }),
      note("The equation gives 10\u00a0V inside the pulse and 0 outside it.")],
  ], { start: 4 })] },

{ kind: "example", part: P6, title: "Example: write a pulse with rect (1)",
  top: [T("Write the same pulse, 10\u00a0V from $t = 1$\u00a0s to $t = 3$\u00a0s, with one rect function. This form shows the centre and the width of the pulse at once.")],
  blocks: [EX([
    ["Given", given3("$K = 10$\u00a0V", "$t_1 = 1$\u00a0s", "$t_2 = 3$\u00a0s")],
    ["Find", "the centre $t_0$, the width $\\tau$, and $x(t)$ written with rect"],
    ["Model", eq("$t_0 = (t_1 + t_2)/2$"), eq("$\\tau = t_2 - t_1$"), eq("$x(t) = K\\rect((t - t_0)/\\tau)$")],
  ])] },

{ kind: "example", part: P6, title: "Example: write a pulse with rect (2)",
  top: [T("Write the pulse of 10\u00a0V from $t = 1$\u00a0s to $t = 3$\u00a0s with rect.")],
  blocks: [EX([
    ["Solve", eq("$t_0 = (1 + 3)/2 = 2$\u00a0s"), eq("$\\tau = 3 - 1 = 2$\u00a0s"), eq("$x(t) = 10\\rect((t - 2)/2)$ V"),
      W("fnplot", { w: 900, h: 170, x: [0, 5], y: [-1.5, 14.5], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 10], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
        curves: [{ f: (t) => (t >= 1 && t < 3 ? 10 : 0), cls: "s1", n: 1201 }], labels: [[2, 10.8, "centre 2\u00a0s, width 2\u00a0s", "b", "c1"]] })],
    ["Check", eq("Start: $t_0 - \\tau/2 = 2 - 1 = 1$\u00a0s"), eq("End: $t_0 + \\tau/2 = 2 + 1 = 3$\u00a0s"), note("This is the same pulse as the one written with steps.")],
  ], { start: 4 })] },

{ kind: "concept", part: P6, title: "How to draw a rect",
  blocks: [
    T("To draw the pulse $x(t) = K\\rect((t - t_0)/\\tau)$:"),
    L([
      "Read the height $K$, the centre $t_0$ and the width $\\tau$.",
      "Find the start, $t_0 - \\tau/2$, and the end, $t_0 + \\tau/2$.",
      "Draw the height $K$ from the start to the end. Draw 0 everywhere else.",
      "Check: the width is $\\tau$, and the middle of the pulse is at $t_0$.",
    ], { ordered: true }),
    W("fnplot", { w: 1000, h: 200, x: [0, 5], y: [-0.2, 1.5], xticks: [[1.5, "$t_0 - \\tau/2$"], [2.5, "$t_0$"], [3.5, "$t_0 + \\tau/2$"]], yticks: [[0, "0"], [1, "$K$"]], xlabel: "$t$", grid: false, xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 20, b: 44 },
      curves: [{ f: (t) => (t >= 1.5 && t < 3.5 ? 1 : 0), cls: "s1", n: 1201 }], labels: [[2.5, 1.08, "width $\\tau$", "b", "c1"]] }),
  ] },

{ kind: "example", part: P6, title: "Example: draw a rect pulse (1)",
  top: [T("A signal generator gives the pulse $x(t) = 2\\rect((t - 3)/4)$ V. Find when the pulse starts and when it ends, and draw $x(t)$. The start and the end tell when the generator output is on.")],
  blocks: [EX([
    ["Given", given3("$K = 2$\u00a0V", "$t_0 = 3$\u00a0s", "$\\tau = 4$\u00a0s")],
    ["Find", "the start, the end, and the drawing of $x(t)$"],
    ["Model", eq("The pulse starts at $t_0 - \\tau/2$."), eq("The pulse ends at $t_0 + \\tau/2$."), note("The height is $K$ from the start to the end, and 0 everywhere else.")],
  ])] },

{ kind: "example", part: P6, title: "Example: draw a rect pulse (2)",
  top: [T("Draw $x(t) = 2\\rect((t - 3)/4)$ V, and find its start and its end.")],
  blocks: [EX([
    ["Solve", eq("Start: $3 - 4/2 = 1$\u00a0s"), eq("End: $3 + 4/2 = 5$\u00a0s"),
      W("fnplot", { w: 900, h: 190, x: [0, 7], y: [-0.3, 3.1], xticks: [0, 1, 2, 3, 4, 5, 6, 7], yticks: [0, 2], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
        curves: [{ f: (t) => (t >= 1 && t < 5 ? 2 : 0), cls: "s1", n: 1401 }], labels: [[3, 2.12, "centre 3\u00a0s, width 4\u00a0s", "b", "c1"]] })],
    ["Check", eq("Width: $5 - 1 = 4$\u00a0s, which is $\\tau$."), eq("Centre: $(1 + 5)/2 = 3$\u00a0s, which is $t_0$.")],
  ], { start: 4 })] },

{ kind: "example", part: P6, title: "Example: read a pulse and write it (1)",
  top: [T("The figure shows a pulse from a signal generator. Write its function $x(t)$ with unit steps and with rect, so that a simulator can compute the voltage at every time."),
    W("fnplot", { w: 900, h: 170, x: [-3, 5], y: [-0.7, 3.1], xticks: [-3, -2, -1, 0, 1, 2, 3, 4, 5], yticks: [0, 2], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
      curves: [{ f: (t) => (t >= -1 && t < 3 ? 2 : 0), cls: "s1", n: 1601 }] })],
  blocks: [EX([
    ["Given", given3("$K = 2$\u00a0V", "$t_1 = -1$\u00a0s", "$t_2 = 3$\u00a0s")],
    ["Find", "$x(t)$ with unit steps, and $x(t)$ with rect"],
    ["Model", eq("$x(t) = Ku(t - t_1) - Ku(t - t_2)$"), eq("$x(t) = K\\rect((t - t_0)/\\tau)$"), note("Here $t_0 = (t_1 + t_2)/2$ and $\\tau = t_2 - t_1$.")],
  ])] },

{ kind: "example", part: P6, title: "Example: read a pulse and write it (2)",
  top: [T("Write the pulse of 2\u00a0V from $t = -1$\u00a0s to $t = 3$\u00a0s with unit steps and with rect.")],
  blocks: [EX([
    ["Solve", eq("$x(t) = 2u(t - (-1)) - 2u(t - 3)$"), eq("$x(t) = 2u(t + 1) - 2u(t - 3)$ V"), eq("$t_0 = (-1 + 3)/2 = 1$\u00a0s"), eq("$\\tau = 3 - (-1) = 4$\u00a0s"), eq("$x(t) = 2\\rect((t - 1)/4)$ V")],
    ["Check", eq("At $t = 0$: $x = 2u(1) - 2u(-3) = 2 - 0 = 2$\u00a0V"), eq("At $t = 4$\u00a0s: $x = 2u(5) - 2u(1) = 2 - 2 = 0$"),
      note("The pulse starts at the negative time $-1$\u00a0s, so the first step is $u(t + 1)$. This is $u(t)$ advanced by 1\u00a0s, as in Part 2.")],
  ], { start: 4 })] },

{ kind: "example", part: P6, title: "Example: draw a sum of steps (1)",
  top: [T("A source gives the voltage $x(t) = 2u(t + 1) - 2u(t - 3)$ V. Draw $x(t)$. The drawing shows when the voltage is on.")],
  blocks: [EX([
    ["Given", given3("$K = 2$\u00a0V", "$x(t) = 2u(t + 1) - 2u(t - 3)$")],
    ["Find", "the value of $x(t)$ in each time range, and the drawing"],
    ["Model", eq("$u(t - t_0) = 0$ for $t < t_0$, and $u(t - t_0) = 1$ for $t \\ge t_0$"), note("Split the time axis at each jump. Then find $x(t)$ in each range.")],
  ])] },

{ kind: "example", part: P6, title: "Example: draw a sum of steps (2)",
  top: [T("Draw $x(t) = 2u(t + 1) - 2u(t - 3)$ V.")],
  blocks: [EX([
    ["Solve", eq("$u(t + 1) = u(t - (-1))$, so it jumps at $t = -1$\u00a0s."), eq("$u(t - 3)$ jumps at $t = 3$\u00a0s."), eq("For $t < -1$\u00a0s: $x = 2 \\times 0 - 2 \\times 0 = 0$"), eq("For $-1 \\le t < 3$\u00a0s: $x = 2 \\times 1 - 2 \\times 0 = 2$\u00a0V"), eq("For $t \\ge 3$\u00a0s: $x = 2 \\times 1 - 2 \\times 1 = 0$"),
      W("fnplot", { w: 900, h: 170, x: [-3, 5], y: [-0.7, 3.2], xticks: [-3, -2, -1, 0, 1, 2, 3, 4, 5], yticks: [0, 2], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
        curves: [{ f: (t) => (t >= -1 && t < 3 ? 2 : 0), cls: "s1", n: 1601 }], labels: [[1, 2.12, "on from $-1$\u00a0s to 3\u00a0s", "b", "c1"]] })],
    ["Check", note("This is the pulse of the example before: 2\u00a0V from $-1$\u00a0s to 3\u00a0s, with the width 4\u00a0s.")],
  ], { start: 4 })] },

{ kind: "concept", part: P6, title: "The unit impulse δ(t)",
  blocks: [
    T("Some events are very short. A lightning surge lasts only a few microseconds. The unit impulse $\\delta(t)$ is the model of such a short event."),
    L([
      "Start with the pulse $(1/\\epsilon)\\rect(t/\\epsilon)$. Its width is $\\epsilon$ and its height is $1/\\epsilon$, so its area is $\\epsilon \\times 1/\\epsilon = 1$.",
      "Make the width $\\epsilon$ smaller and smaller. The pulse becomes narrower and higher, but its area stays 1.",
      "When the width $\\epsilon$ is almost 0, we call this pulse the unit impulse $\\delta(t)$. Its width is almost 0 and its area is 1.",
      "$\\delta(t - t_0)$ is the same impulse moved to $t = t_0$, a time shift as in Part 2.",
    ]),
    N("In this chapter you only need to know what the impulse is, how it is drawn, and what $K\\delta(t - t_0)$ means (next slides). There are no impulse problems.", "key"),
  ] },

{ kind: "visual", part: P6, title: "A narrow pulse becomes an impulse",
  blocks: [
    T("Three pulses at $t_0 = 1.5$\u00a0s with the widths 1, 0.5 and 0.25\u00a0s. Each has the area 1. As the width goes to 0, the height grows without limit and the pulse becomes $\\delta(t - t_0)$."),
    W("fnplot", { w: 1000, h: 380, x: [0, 3], y: [0, 4.8], xticks: [0, 1, [1.5, "$t_0$"], 2, 3], yticks: [0, 1, 2, 3, 4], xlabel: "$t$ (s)", ylabel: "height", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
      curves: [{ f: (t) => (t > 1 && t < 2 ? 1 : 0), x: [1, 2], cls: "s1", n: 1001 }, { f: (t) => (t > 1.25 && t < 1.75 ? 2 : 0), x: [1.25, 1.75], cls: "s2", n: 1001 }, { f: (t) => (t > 1.375 && t < 1.625 ? 4 : 0), x: [1.375, 1.625], cls: "s3", n: 1001 }],
      labels: [[2.03, 1, "width 1\u00a0s, height 1", "l", "c1"], [1.78, 2, "width 0.5\u00a0s, height 2", "l", "c2"], [1.65, 4, "width 0.25\u00a0s, height 4", "l", "c3"]] }),
  ] },

{ kind: "concept", part: P6, title: "Drawing the impulse",
  blocks: [
    T("We cannot draw an infinite height. So we draw an impulse as an arrow, and we write its area next to the arrow. A spectrum arrow (Part 4) shows an amplitude, but an impulse arrow shows an area."),
    W("fnplot", { w: 1000, h: 220, x: [-1, 4], y: [0, 2.7], xticks: [-1, 0, 1, 2, 3, 4], yticks: [], xlabel: "$t$ (s)", grid: false, xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 20, b: 44 },
      stems: [{ x: [0], y: [1], cls: "1", arrow: true }, { x: [2], y: [2], cls: "2", arrow: true }],
      labels: [[0.08, 1, "$\\delta(t)$, area 1", "l", "c1"], [2.08, 2, "$2\\delta(t - 2)$, area 2", "l", "c2"]] }),
    L([
      "$K\\delta(t - t_0)$ is the model of a very short surge with the area $K$ at $t = t_0$.",
      "When a surge is much shorter than every other time in the problem, we treat it as an impulse with the same area.",
    ]),
  ] },

{ kind: "practice", part: P6, title: "Practice: switch on a battery (1)",
  top: [T("A 12\u00a0V battery is connected to a load at $t = 0.5$\u00a0s. Write the voltage $v(t)$ of the load with a unit step, and draw it. The drawing shows when the load gets its voltage.")],
  answer: [EX([
    ["Given", given3("$K = 12$\u00a0V", "$t_0 = 0.5$\u00a0s")],
    ["Find", "$v(t)$ and its drawing"],
    ["Model", eq("$v(t) = Ku(t - t_0)$"), eq("$Ku(t - t_0) = 0$ for $t < t_0$"), eq("$Ku(t - t_0) = K$ for $t \\ge t_0$")],
  ])] },

{ kind: "practice", part: P6, title: "Practice: switch on a battery (2)",
  top: [T("Write and draw the voltage $v(t)$ of a 12\u00a0V battery that is connected at $t = 0.5$\u00a0s.")],
  answer: [EX([
    ["Solve", eq("$v(t) = 12u(t - 0.5)$ V"),
      W("fnplot", { w: 900, h: 180, x: [0, 3], y: [-1.5, 17], xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3], yticks: [0, 12], xlabel: "$t$ (s)", ylabel: "$v(t)$ (V)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
        curves: [{ f: (t) => (t >= 0.5 ? 12 : 0), cls: "s1", n: 1201 }], labels: [[0.55, 13, "jump at $t = 0.5$\u00a0s", "bl", "c1"]] })],
    ["Check", eq("At $t = 0.2$\u00a0s: $v = 12u(0.2 - 0.5) = 12u(-0.3) = 0$"), eq("At $t = 1$\u00a0s: $v = 12u(1 - 0.5) = 12u(0.5) = 12$\u00a0V")],
  ], { start: 4 })] },

{ kind: "practice", part: P6, title: "Practice: write a pulse (1)",
  top: [T("A switch applies 5\u00a0V to a load from $t = 2$\u00a0s to $t = 6$\u00a0s. Write the function $x(t)$ of this pulse with unit steps, and then with one rect function. One equation then gives the voltage at every time.")],
  answer: [EX([
    ["Given", given3("$K = 5$\u00a0V", "$t_1 = 2$\u00a0s", "$t_2 = 6$\u00a0s")],
    ["Find", "$x(t)$ with unit steps, and $x(t)$ with rect"],
    ["Model", eq("$x(t) = Ku(t - t_1) - Ku(t - t_2)$"), eq("$t_0 = (t_1 + t_2)/2$"), eq("$\\tau = t_2 - t_1$"), eq("$x(t) = K\\rect((t - t_0)/\\tau)$")],
  ])] },

{ kind: "practice", part: P6, title: "Practice: write a pulse (2)",
  top: [T("Write the pulse of 5\u00a0V from $t = 2$\u00a0s to $t = 6$\u00a0s with unit steps and with rect.")],
  answer: [EX([
    ["Solve", eq("$x(t) = 5u(t - 2) - 5u(t - 6)$ V"), eq("$t_0 = (2 + 6)/2 = 4$\u00a0s"), eq("$\\tau = 6 - 2 = 4$\u00a0s"), eq("$x(t) = 5\\rect((t - 4)/4)$ V")],
    ["Check", eq("At $t = 4$\u00a0s: $x = 5u(2) - 5u(-2) = 5 - 0 = 5$\u00a0V"),
      W("fnplot", { w: 900, h: 160, x: [0, 8], y: [-0.6, 7.2], xticks: [0, 1, 2, 3, 4, 5, 6, 7, 8], yticks: [0, 5], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
        curves: [{ f: (t) => (t >= 2 && t < 6 ? 5 : 0), cls: "s1", n: 1601 }], labels: [[4, 5.4, "centre 4\u00a0s, width 4\u00a0s", "b", "c1"]] })],
  ], { start: 4 })] },

{ kind: "practice", part: P6, title: "Practice: draw a rect pulse (1)",
  top: [T("A pulse generator gives $x(t) = 4\\rect((t - 1)/2)$ V. Find when the pulse starts and when it ends, and draw $x(t)$. The start and the end tell when the generator output is on.")],
  answer: [EX([
    ["Given", given3("$K = 4$\u00a0V", "$t_0 = 1$\u00a0s", "$\\tau = 2$\u00a0s")],
    ["Find", "the start, the end, and the drawing of $x(t)$"],
    ["Model", eq("The pulse starts at $t_0 - \\tau/2$."), eq("The pulse ends at $t_0 + \\tau/2$.")],
  ])] },

{ kind: "practice", part: P6, title: "Practice: draw a rect pulse (2)",
  top: [T("Draw $x(t) = 4\\rect((t - 1)/2)$ V, and find its start and its end.")],
  answer: [EX([
    ["Solve", eq("Start: $1 - 2/2 = 0$\u00a0s"), eq("End: $1 + 2/2 = 2$\u00a0s"),
      W("fnplot", { w: 900, h: 190, x: [-1, 4], y: [-1.2, 6], xticks: [-1, 0, 1, 2, 3, 4], yticks: [0, 4], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
        curves: [{ f: (t) => (t >= 0 && t < 2 ? 4 : 0), cls: "s1", n: 1201 }], labels: [[1, 4.25, "centre 1\u00a0s, width 2\u00a0s", "b", "c1"]] })],
    ["Check", eq("Width: $2 - 0 = 2$\u00a0s, which is $\\tau$."), eq("Centre: $(0 + 2)/2 = 1$\u00a0s, which is $t_0$.")],
  ], { start: 4 })] },

/* ---------------- 7. Systems ---------------- */
{ kind: "concept", part: P7, title: "What a system is",
  blocks: [
    T("A <b>system</b> takes an input signal $x(t)$ and gives an output signal $y(t)$. We draw it as a block:"),
    W("sysBlock"),
    L([
      "An amplifier multiplies the input by a gain $K$: $y(t) = Kx(t)$.",
      "A delay gives the same input later, by $t_0$ seconds: $y(t) = x(t - t_0)$.",
      "A cable or a radio channel makes the signal smaller and later. A filter and a receiver are systems too.",
    ]),
  ] },

{ kind: "visual", part: P7, title: "An amplifier and a delay",
  blocks: [
    T("Dashed: the input pulse $x(t)$. Solid: the output. Top: an amplifier with $K = 2$ makes the pulse two times higher. Bottom: a delay of 1.5\u00a0s moves the pulse later."),
    W("fnplot", { w: 1000, h: 190, x: [-0.5, 4], y: [-0.3, 2.8], xticks: [0, 1, 2, 3, 4], yticks: [0, 1, 2], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 20, b: 44 },
      curves: [{ f: (t) => (t >= 0 && t < 1 ? 1 : 0), cls: "sd pl-dash", n: 1201 }, { f: (t) => (t >= 0 && t < 1 ? 2 : 0), cls: "s1", n: 1201 }],
      labels: [[1.12, 1, "input $x(t)$", "l", "dim"], [1.12, 2, "output $y(t) = 2x(t)$", "l", "c1"]] }),
    W("fnplot", { w: 1000, h: 190, x: [-0.5, 4], y: [-0.3, 1.7], xticks: [0, 1, 2, 3, 4], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 20, b: 44 },
      curves: [{ f: (t) => (t >= 0 && t < 1 ? 1 : 0), cls: "sd pl-dash", n: 1201 }, { f: (t) => (t >= 1.5 && t < 2.5 ? 1 : 0), cls: "s1", n: 1201 }],
      labels: [[0.5, 1.08, "input $x(t)$", "b", "dim"], [2.3, 1.08, "output $y(t) = x(t - 1.5)$", "b", "c1"]] }),
  ] },

{ kind: "concept", part: P7, title: "Linear and time-invariant (LTI) systems",
  blocks: [
    T("Two properties make a system easy to work with:"),
    L([
      "<b>Linear</b>: when you scale the input, the output scales by the same number. When you add two inputs, their outputs add.",
      "<b>Time-invariant</b>: the system acts the same at every time. When you delay the input, the output is only delayed.",
      "A system with both properties is <b>LTI</b> (linear and time-invariant). Most amplifiers, cables, radio channels and filters are LTI.",
    ]),
    N("Why it matters: Part 4 showed signals that are sums of sinusoids, such as a rectifier current with harmonics. An LTI system treats each sinusoid on its own and adds the results. So we can predict its output for such a signal. An LTI system also never creates new frequencies.", "key"),
  ] },

{ kind: "concept", part: P7, title: "The linearity test: scaling and adding",
  blocks: [
    L([
      "Keep the inputs as letters: $x_1(t)$ and $x_2(t)$, with the outputs $y_1(t)$ and $y_2(t)$.",
      "Make a new input from them: $a\\,x_1(t) + b\\,x_2(t)$, with any numbers $a$ and $b$.",
      "Put the new input $a\\,x_1(t) + b\\,x_2(t)$ in place of $x(t)$ in the rule. This gives its output.",
      "Compare this output with $a\\,y_1(t) + b\\,y_2(t)$.",
      "If they are equal, the system is linear. If they differ, it is not linear.",
    ], { ordered: true }),
    M("a\\,x_1(t) + b\\,x_2(t) \\;\\to\\; a\\,y_1(t) + b\\,y_2(t)"),
    T("The arrow $\\to$ means: this input gives this output. Letters cover every choice at once. Numbers can only show that a test fails."),
    N("A quick first check: put in $x(t) = 0$. A linear system must give $y(t) = 0$ (take $a = b = 0$).", "key"),
  ] },

{ kind: "visual", part: P7, title: "The scaling test in a picture",
  blocks: [
    T("Plot the output against the input for a constant input. Put in the input 1, and then the input 2, which is two times larger."),
    W("fnplot", { w: 1000, h: 250, x: [0, 3.6], y: [0, 7.4], xticks: [0, 1, 2], yticks: [0, 2, 4, 6], xlabel: "input $x$", ylabel: "output $y$", xlabelAnchor: "tl", grid: false, pad: { l: 70, r: 150, t: 30, b: 44 },
      curves: [{ f: (x) => 3 * x, x: [0, 2.35], cls: "s1" }, { f: (x) => x * x, x: [0, 2.35], cls: "s2" }],
      vlines: [[1, "sd pl-dash"], [2, "sd pl-dash"]],
      dots: [[1, 3, "f1 s1"], [2, 6, "f1 s1"], [1, 1, "f2 s2"], [2, 4, "f2 s2"], [2, 2, "fb s2"]],
      labels: [[2.4, 7.05, "amplifier $y = 3x$", "l", "c1"], [2.4, 5.5, "square law $y = x^2$", "l", "c2"], [0.95, 3.2, "3", "br", "c1"], [1.95, 6.2, "6", "br", "c1"],
        [0.95, 1.05, "1", "br", "c2"], [2.05, 3.8, "4", "tl", "c2"], [2.05, 1.8, "a linear system would give 2", "tl", "dim"]] }),
    L([
      "The amplifier $y = 3x$: the input 1 gives 3, and the input 2 gives 6. Two times the input gives two times the output.",
      "The square law $y = x^2$: the input 1 gives 1, but the input 2 gives 4, not $2 \\times 1 = 2$. So it is not linear.",
    ]),
  ] },

{ kind: "concept", part: P7, title: "The time-invariance test: the delay test",
  blocks: [
    T("Use these steps to decide whether a system is time-invariant:"),
    L([
      "Write the output $y(t)$ for an input $x(t)$.",
      "Delay the input by $t_0$. Call the new input $x_d(t) = x(t - t_0)$. Put $x_d$ in place of $x$ in the rule. Then write $x_d$ with $x$ again.",
      "Delay the first output by $t_0$: replace every $t$ in $y(t)$ by $t - t_0$. This gives $y(t - t_0)$.",
      "Compare the two results. If they are equal for every $t_0$, the system is time-invariant.",
    ], { ordered: true }),
    M("x(t - t_0) \\;\\to\\; y(t - t_0)"),
    T("The arrow $\\to$ means: this input gives this output."),
    N("Take care: in step 2, only the input $x$ changes. In step 3, every $t$ in the rule changes.", "key"),
  ] },

{ kind: "visual", part: P7, title: "The delay test in a picture",
  blocks: [
    T("The amplifier $y(t) = 2x(t)$. Top: the input $x(t)$ (dashed) and the same input delayed by 2\u00a0s (solid). Bottom: their outputs. The output for the delayed input is $y(t - 2)$, the first output delayed by 2\u00a0s."),
    W("fnplot", { w: 1000, h: 180, x: [-0.5, 4], y: [-0.3, 1.7], xticks: [0, 1, 2, 3, 4], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 20, b: 44 },
      curves: [{ f: (t) => (t >= 0 && t < 1 ? 1 : 0), cls: "sd pl-dash", n: 1201 }, { f: (t) => (t >= 2 && t < 3 ? 1 : 0), cls: "s2", n: 1201 }],
      labels: [[0.5, 1.08, "input $x(t)$", "b", "dim"], [2.5, 1.08, "input $x(t - 2)$", "b", "c2"]] }),
    W("fnplot", { w: 1000, h: 180, x: [-0.5, 4], y: [-0.3, 2.9], xticks: [0, 1, 2, 3, 4], yticks: [0, 1, 2], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 20, b: 44 },
      curves: [{ f: (t) => (t >= 0 && t < 1 ? 2 : 0), cls: "sd pl-dash", n: 1201 }, { f: (t) => (t >= 2 && t < 3 ? 2 : 0), cls: "s1", n: 1201 }],
      labels: [[0.5, 2.1, "output $y(t)$", "b", "dim"], [2.5, 2.1, "output $y(t - 2)$", "b", "c1"]] }),
  ] },

{ kind: "concept", part: P7, title: "An LTI system keeps the frequency",
  blocks: [
    T("Dashed: the input $x(t) = \\cos(2\\pi \\cdot 1000t)$. Solid: the output of an LTI system, an amplifier with the gain 2 and a delay of 0.25\u00a0ms."),
    W("fnplot", { w: 1000, h: 240, x: [0, 3], y: [-2.5, 2.9], xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3], yticks: [-2, 0, 2], xaxis: "zero", xlabel: "$t$ (ms)", xlabelAnchor: "tl", pad: { l: 70, r: 110, t: 20, b: 44 },
      curves: [{ f: (t) => Math.cos(2 * Math.PI * t), cls: "sd pl-dash" }, { f: (t) => 2 * Math.cos(2 * Math.PI * (t - 0.25)), cls: "s1" }],
      labels: [[0.25, 2.05, "output", "b", "c1"], [3.03, 1, "input", "l", "dim"]] }),
    L([
      "The amplitude changes from 1 to 2. The delay of 0.25\u00a0ms gives the phase $-360^\\circ \\times 1000 \\times 0.00025 = -90^\\circ$ (Part 3).",
      "The frequency stays 1000\u00a0Hz: both curves repeat every 1\u00a0ms. Every LTI system does this.",
    ]),
  ] },

{ kind: "concept", part: P7, title: "A non-linear system: the square law",
  blocks: [
    T("The system $y(t) = x^2(t)$ squares its input. Put in the sinusoid $x(t) = \\cos(2\\pi f t)$, and use a trigonometric identity from school maths:"),
    M("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos(2\\theta)"),
    T("With $\\theta = 2\\pi f t$, we get $2\\theta = 2\\pi \\cdot 2f\\,t$. So $y(t) = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos(2\\pi \\cdot 2f\\,t)$: a DC term and a sinusoid at $2f$. The input had only $f$. The figure uses $f = 1$\u00a0kHz."),
    W("fnplot", { w: 1000, h: 220, x: [0, 2], y: [-1.9, 1.55], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-1, 0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 70, r: 110, t: 20, b: 44 },
      curves: [{ f: (t) => Math.cos(2 * Math.PI * t), cls: "sd pl-dash" }, { f: (t) => Math.cos(2 * Math.PI * t) ** 2, cls: "s1" }],
      hlines: [[0.5, "s2 pl-dash"]],
      labels: [[0.5, 1.05, "output $y = x^2$", "b", "c1"], [0.5, -1.05, "input $x(t)$", "t", "dim"], [2.06, 0.5, "DC ½", "l", "c2"]] }),
  ] },

{ kind: "visual", part: P7, title: "New frequencies in the spectrum",
  blocks: [
    T("Top: the one-sided spectrum of the input $\\cos(2\\pi \\cdot 1000t)$, one line at 1\u00a0kHz. Bottom: the spectrum of the output $y = x^2$, a DC line and a line at 2\u00a0kHz."),
    W("fnplot", { w: 1000, h: 165, x: [-0.15, 3.2], y: [0, 1.4], xticks: [[0, "0"], 1, 2, 3], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", pad: { l: 260, r: 110, t: 30, b: 44 },
      stems: [{ x: [1], y: [1], cls: "1", arrow: true }],
      labels: [[1, 1, "1", "b", "c1"], [-0.15, 0.25, "input $x(t)$", "r", "dim"]] }),
    W("fnplot", { w: 1000, h: 165, x: [-0.15, 3.2], y: [0, 1.4], xticks: [[0, "0"], 1, 2, 3], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", pad: { l: 260, r: 110, t: 30, b: 44 },
      stems: [{ x: [0, 2], y: [0.5, 0.5], cls: "2", arrow: true }],
      labels: [[0, 0.5, "0.5", "b", "c2"], [2, 0.5, "0.5", "b", "c2"], [-0.15, 0.25, "output $y = x^2$", "r", "dim"]] }),
    T("Why it matters: a non-linear load, such as the rectifier of Part 4, creates harmonics of 50\u00a0Hz. A non-linear radio amplifier creates new frequencies that disturb other channels."),
  ] },

{ kind: "concept", part: P7, title: "How to test a system",
  blocks: [
    W("sysBlock"),
    L([
      "Write the rule of the system, $y(t) = \\dots$",
      "Quick check: put in $x(t) = 0$. If the output is not 0, the system is not linear.",
      "Test the linearity: find the output for $a\\,x_1 + b\\,x_2$, and compare it with $a\\,y_1 + b\\,y_2$.",
      "Test the time invariance: find the output for $x(t - t_0)$, and compare it with $y(t - t_0)$.",
      "If both tests pass, the system is LTI. If one test fails, the system is not LTI.",
    ], { ordered: true }),
    N("One example that fails is enough to show that a system is not linear. A new frequency in the output also shows that a system is not LTI.", "key"),
  ] },

{ kind: "example", part: P7, title: "Example: an amplifier (1)",
  top: [T("An amplifier gives $y(t) = 3x(t)$. Test whether it is linear and whether it is time-invariant. If it is LTI, it keeps the frequencies of the signal.")],
  blocks: [EX([
    ["Given", given3("$y(t) = 3x(t)$")],
    ["Find", "Is the system linear? Is it time-invariant?"],
    ["Model", eq("Linear: $a\\,x_1 + b\\,x_2 \\to a\\,y_1 + b\\,y_2$"), eq("Time-invariant: $x(t - t_0) \\to y(t - t_0)$")],
  ])] },

{ kind: "example", part: P7, title: "Example: an amplifier (2)",
  top: [T("Test the amplifier $y(t) = 3x(t)$ for linearity and for time invariance.")],
  blocks: [EX([
    ["Solve", eq("The input $a\\,x_1 + b\\,x_2$ gives the output $3(a\\,x_1 + b\\,x_2)$."), eq("$3(a\\,x_1 + b\\,x_2) = a \\cdot 3x_1 + b \\cdot 3x_2 = a\\,y_1 + b\\,y_2$"), note("The two sides are equal, so the system is linear."),
      eq("The input $x(t - t_0)$ gives the output $3x(t - t_0)$."), eq("The delayed output is $y(t - t_0) = 3x(t - t_0)$."), note("The two are equal, so the system is time-invariant.")],
    ["Check", eq("The input $x = 1$ gives $y = 3 \\times 1 = 3$."), eq("The input $x = 2$ gives $y = 3 \\times 2 = 6 = 2 \\times 3$."), note("Both tests pass, so the amplifier is LTI. A sinusoid comes out with the same frequency and three times the amplitude.")],
  ], { start: 4 })] },

{ kind: "example", part: P7, title: "Example: a sensor with an offset (1)",
  top: [T("A sensor adds a fixed offset: $y(t) = 3x(t) + 2$. Test whether it is linear and whether it is time-invariant. The result tells us whether this sensor keeps the frequency of a sinusoid, as an LTI system does.")],
  blocks: [EX([
    ["Given", given3("$y(t) = 3x(t) + 2$")],
    ["Find", "Is the system linear? Is it time-invariant?"],
    ["Model", eq("Quick check: a linear system gives $y = 0$ for $x = 0$."), eq("Linear: $a\\,x_1 + b\\,x_2 \\to a\\,y_1 + b\\,y_2$"), eq("Time-invariant: $x(t - t_0) \\to y(t - t_0)$")],
  ])] },

{ kind: "example", part: P7, title: "Example: a sensor with an offset (2)",
  top: [T("Test the sensor $y(t) = 3x(t) + 2$ for linearity and for time invariance.")],
  blocks: [EX([
    ["Solve", eq("The input $x(t) = 0$ gives $y(t) = 3 \\times 0 + 2 = 2$."), note("The output is not 0, so the system is not linear."),
      eq("The input $x(t - t_0)$ gives the output $3x(t - t_0) + 2$."), eq("The delayed output is $y(t - t_0) = 3x(t - t_0) + 2$."), note("The two are equal, so the system is time-invariant.")],
    ["Check", eq("Scaling with $a = 2$: the input $2x$ gives $3(2x) + 2 = 6x + 2$."), eq("Two times the output is $2y = 6x + 4$."), note("They differ, so the scaling test fails too."),
      eq("The input $\\cos(2\\pi f t)$ gives $3\\cos(2\\pi f t) + 2$."), note("The frequency $f$ stays, but a new DC line at 0\u00a0Hz appears. This also shows that the sensor is not LTI.")],
  ], { start: 4 })] },

{ kind: "example", part: P7, title: "Example: a delay (1)",
  top: [T("A delay line gives $y(t) = x(t - 2)$, the input 2\u00a0s later. A long cable acts in this way. Test whether it is linear and whether it is time-invariant. The result tells us whether a long cable keeps the frequencies of a signal.")],
  blocks: [EX([
    ["Given", given3("$y(t) = x(t - 2)$")],
    ["Find", "Is the system linear? Is it time-invariant?"],
    ["Model", eq("Linear: $a\\,x_1 + b\\,x_2 \\to a\\,y_1 + b\\,y_2$"), eq("Time-invariant: $x(t - t_0) \\to y(t - t_0)$")],
  ])] },

{ kind: "example", part: P7, title: "Example: a delay (2)",
  top: [T("Test the delay $y(t) = x(t - 2)$ for linearity and for time invariance.")],
  blocks: [EX([
    ["Solve", eq("The input $a\\,x_1 + b\\,x_2$ gives $a\\,x_1(t - 2) + b\\,x_2(t - 2) = a\\,y_1 + b\\,y_2$."), note("The two sides are equal, so the system is linear."),
      eq("New input: $x_d(t) = x(t - t_0)$"), eq("Output: $x_d(t - 2) = x((t - 2) - t_0) = x(t - t_0 - 2)$"), eq("The delayed output is $y(t - t_0) = x((t - t_0) - 2) = x(t - t_0 - 2)$."), note("The two are equal, so the system is time-invariant.")],
    ["Check", eq("The input $\\cos(2\\pi f t)$ gives the output $\\cos(2\\pi f (t - 2))$."), note("The delay is LTI, and the frequency $f$ stays the same, as for every LTI system.")],
  ], { start: 4 })] },

{ kind: "example", part: P7, title: "Example: a square-law system (1)",
  top: [T("A square-law system gives $y(t) = x^2(t)$. The input is $x(t) = \\cos(2\\pi \\cdot 1000t)$. Find the frequencies in the output, and decide whether the system is linear.")],
  blocks: [EX([
    ["Given", given3("$y(t) = x^2(t)$", "$f = 1000$\u00a0Hz")],
    ["Find", "the frequencies in $y(t)$, and whether the system is linear"],
    ["Model", eq("$\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos(2\\theta)$"), eq("Linear: $a\\,x_1 + b\\,x_2 \\to a\\,y_1 + b\\,y_2$"), note("An LTI system creates no new frequencies.")],
  ])] },

{ kind: "example", part: P7, title: "Example: a square-law system (2)",
  top: [T("Find the frequencies in $y(t) = x^2(t)$ for $x(t) = \\cos(2\\pi \\cdot 1000t)$, and test the linearity.")],
  blocks: [EX([
    ["Solve", eq("$y(t) = \\cos^2(2\\pi \\cdot 1000t)$"), eq("$\\theta = 2\\pi \\cdot 1000t$, so $2\\theta = 2\\pi \\cdot 2000t$"), eq("$y(t) = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos(2\\pi \\cdot 2000t)$"),
      note("The output has 0\u00a0Hz (DC) and 2000\u00a0Hz. The input had only 1000\u00a0Hz."),
      eq("Scaling with $a = 2$: the input $2x$ gives $(2x)^2 = 4x^2$."), eq("Two times the output is $2y = 2x^2$, not $4x^2$."), note("The scaling test fails, so the system is not linear.")],
    ["Check", note("New frequencies appear, so the system cannot be LTI. This agrees with the scaling test.")],
  ], { start: 4 })] },

{ kind: "example", part: P7, title: "Example: a switch (1)",
  top: [T("A switch connects a signal to a line at $t = 0$, so the line gets $y(t) = u(t)\\,x(t)$. Test whether this system is linear and whether it is time-invariant. The result tells us whether the LTI rules hold for a switched signal.")],
  blocks: [EX([
    ["Given", given3("$y(t) = u(t)\\,x(t)$")],
    ["Find", "Is the system linear? Is it time-invariant?"],
    ["Model", eq("Linear: $a\\,x_1 + b\\,x_2 \\to a\\,y_1 + b\\,y_2$"), eq("Time-invariant: $x(t - t_0) \\to y(t - t_0)$"), note("In $y(t - t_0)$, every $t$ becomes $t - t_0$, also the $t$ in $u(t)$.")],
  ])] },

{ kind: "example", part: P7, title: "Example: a switch (2)",
  top: [T("Test the switch $y(t) = u(t)\\,x(t)$ for linearity and for time invariance.")],
  blocks: [EX([
    ["Solve", eq("The input $a\\,x_1 + b\\,x_2$ gives $u(t)(a\\,x_1 + b\\,x_2)$."), eq("$u(t)(a\\,x_1 + b\\,x_2) = a\\,u(t)x_1 + b\\,u(t)x_2 = a\\,y_1 + b\\,y_2$"), note("The two sides are equal, so the system is linear."),
      eq("New input: $x_d(t) = x(t - t_0)$"), eq("Output: $u(t)\\,x_d(t) = u(t)\\,x(t - t_0)$"), eq("The delayed output is $y(t - t_0) = u(t - t_0)\\,x(t - t_0)$."),
      note("They differ: $u(t)$ switches on at 0, but $u(t - t_0)$ switches on at $t_0$. So the system is not time-invariant.")],
  ], { start: 4 })] },

{ kind: "example", part: P7, title: "Example: a switch (3)",
  top: [T("Check the switch $y(t) = u(t)\\,x(t)$ with numbers: the input $x(t) = 1$ and the delay $t_0 = 2$\u00a0s.")],
  blocks: [EX([
    ["Check", eq("The delayed input is $x(t - 2) = 1$, the same constant."), eq("Its output at $t = 1$\u00a0s: $u(1) \\times 1 = 1$"), eq("The delayed output at $t = 1$\u00a0s: $u(1 - 2) \\times 1 = u(-1) = 0$"),
      eq("For $x = 1$, the output for the delayed input is $u(t) \\times 1 = u(t)$."), eq("The delayed output is $u(t - 2) \\times 1 = u(t - 2)$."),
      W("fnplot", { w: 900, h: 210, x: [-2, 4], y: [-0.3, 2.65], xticks: [-2, -1, 0, 1, 2, 3, 4], yticks: [0, 1], xlabel: "$t$ (s)", grid: false, xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 10, b: 44 },
        curves: [{ f: (t) => (t >= 0 ? 1 : 0), cls: "s1", n: 1201 }, { f: (t) => (t >= 2 ? 1 : 0), cls: "s2 pl-dash", n: 1201 }],
        dots: [[1, 1, "f1 s1"], [1, 0, "f2 s2"]],
        labels: [[-1.85, 2.4, "$u(t)$: output for the delayed input", "l", "c1"], [-1.85, 1.8, "$u(t - 2)$: the delayed output", "l", "c2"], [1.1, 1.12, "at $t = 1$\u00a0s", "bl", "dim"]] }),
      note("One case that differs is enough. The switch is linear, but it is not LTI.")],
  ], { start: 5 })] },

{ kind: "concept", part: P7, title: "What a filter is",
  blocks: [
    T("A <b>filter</b> is an LTI system that passes some frequencies and stops others. It creates no new frequencies."),
    W("fnplot", { w: 1000, h: 160, x: [0, 5], y: [-0.15, 1.6], xticks: [[2, "$f_c$"]], yticks: [0, 1], xlabel: "$f$", grid: false, xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 16, b: 44 },
      curves: [{ f: (f) => (f < 2 ? 1 : 0), cls: "s1", n: 1001 }],
      labels: [[1, 1.08, "passband: gain 1", "b", "c1"], [3.5, 0.08, "stopband: gain 0", "b", "dim"]] }),
    L([
      "Here the <b>gain</b> is the number that multiplies the amplitude of each tone.",
      "The <b>passband</b> has the gain 1, and the <b>stopband</b> has the gain 0. The <b>cutoff frequency</b> $f_c$ is the edge between them.",
    ]),
    N("Where filters are used: a radio receiver picks one channel out of many with a band-pass filter. A power quality meter removes the noise above the harmonics with a low-pass filter.", "key"),
  ] },

{ kind: "concept", part: P7, title: "Four ideal filters",
  blocks: [
    TB(["Filter", "It passes", "It stops"], [
      ["low-pass filter (LPF)", "the frequencies below $f_c$", "the frequencies above $f_c$"],
      ["high-pass filter (HPF)", "the frequencies above $f_c$", "the frequencies below $f_c$"],
      ["band-pass filter (BPF)", "one band, $f_1$ to $f_2$", "all the other frequencies"],
      ["band-stop filter (BSF)", "all the other frequencies", "one band, $f_1$ to $f_2$"],
    ], { widths: [340, 380, null], full: true }),
    L([
      "An ideal filter has the gain 1 in its passband and the gain 0 in its stopband.",
      "A low-pass filter keeps the low frequencies, which are the slow changes of a signal. A high-pass filter keeps the high frequencies, which are the fast changes.",
      "A band-pass filter keeps one band. A band-stop filter removes one band.",
    ]),
  ] },

{ kind: "visual", part: P7, title: "A low-pass filter on three tones",
  blocks: [
    T("Top: three input tones at 1, 3 and 5\u00a0kHz, and an LPF with $f_c = 2$\u00a0kHz. Dashed line: the gain of the filter. Blue arrows: the tones that pass. Grey arrows: the tones that are stopped. Bottom: the input (dashed) and the output (solid)."),
    W("fnplot", { w: 1000, h: 175, x: [0, 6.5], y: [-0.1, 1.3], xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 1], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 70, r: 110, t: 14, b: 44 },
      curves: [{ f: (f) => (f < 2 ? 1 : 0), cls: "s5 pl-dash", n: 1301 }],
      stems: [{ x: [1], y: [0.8], cls: "1", arrow: true }, { x: [3, 5], y: [0.6, 0.4], cls: "d", arrow: true }] }),
    W("fnplot", { w: 1000, h: 175, x: [0, 2], y: [-2, 2], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-1, 1], xaxis: "zero", xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 70, r: 110, t: 10, b: 44 },
      curves: [{ f: (t) => 0.8 * Math.cos(2 * Math.PI * t) + 0.6 * Math.cos(6 * Math.PI * t) + 0.4 * Math.cos(10 * Math.PI * t), cls: "sd pl-dash pl-thin", n: 1601 },
        { f: (t) => 0.8 * Math.cos(2 * Math.PI * t), cls: "s1", n: 1601 }] }),
  ] },

{ kind: "visual", part: P7, title: "A high-pass filter on three tones",
  blocks: [
    T("The HPF with $f_c = 4$\u00a0kHz passes only the 5\u00a0kHz tone, the fastest of the three. Dashed line: the gain of the filter. Blue arrows: the tones that pass. Grey arrows: the tones that are stopped. Bottom: the input (dashed) and the output (solid)."),
    W("fnplot", { w: 1000, h: 175, x: [0, 6.5], y: [-0.1, 1.3], xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 1], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 70, r: 110, t: 14, b: 44 },
      curves: [{ f: (f) => (f > 4 ? 1 : 0), cls: "s5 pl-dash", n: 1301 }],
      stems: [{ x: [5], y: [0.4], cls: "1", arrow: true }, { x: [1, 3], y: [0.8, 0.6], cls: "d", arrow: true }] }),
    W("fnplot", { w: 1000, h: 175, x: [0, 2], y: [-2, 2], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-1, 1], xaxis: "zero", xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 70, r: 110, t: 10, b: 44 },
      curves: [{ f: (t) => 0.8 * Math.cos(2 * Math.PI * t) + 0.6 * Math.cos(6 * Math.PI * t) + 0.4 * Math.cos(10 * Math.PI * t), cls: "sd pl-dash pl-thin", n: 1601 },
        { f: (t) => 0.4 * Math.cos(10 * Math.PI * t), cls: "s1", n: 1601 }] }),
  ] },

{ kind: "visual", part: P7, title: "A band-pass filter on three tones",
  blocks: [
    T("The BPF from 2\u00a0kHz to 4\u00a0kHz passes only the 3\u00a0kHz tone. A radio receiver picks one channel in the same way. Dashed line: the gain of the filter. Blue arrows: the tones that pass. Grey arrows: the tones that are stopped. Bottom: the input (dashed) and the output (solid)."),
    W("fnplot", { w: 1000, h: 175, x: [0, 6.5], y: [-0.1, 1.3], xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 1], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 70, r: 110, t: 14, b: 44 },
      curves: [{ f: (f) => (f > 2 && f < 4 ? 1 : 0), cls: "s5 pl-dash", n: 1301 }],
      stems: [{ x: [3], y: [0.6], cls: "1", arrow: true }, { x: [1, 5], y: [0.8, 0.4], cls: "d", arrow: true }] }),
    W("fnplot", { w: 1000, h: 175, x: [0, 2], y: [-2, 2], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-1, 1], xaxis: "zero", xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 70, r: 110, t: 10, b: 44 },
      curves: [{ f: (t) => 0.8 * Math.cos(2 * Math.PI * t) + 0.6 * Math.cos(6 * Math.PI * t) + 0.4 * Math.cos(10 * Math.PI * t), cls: "sd pl-dash pl-thin", n: 1601 },
        { f: (t) => 0.6 * Math.cos(6 * Math.PI * t), cls: "s1", n: 1601 }] }),
  ] },

{ kind: "visual", part: P7, title: "A band-stop filter on three tones",
  blocks: [
    T("The BSF from 2\u00a0kHz to 4\u00a0kHz stops only the 3\u00a0kHz tone and passes the others. In this way it removes one unwanted tone. Dashed line: the gain of the filter. Blue arrows: the tones that pass. Grey arrows: the tones that are stopped. Bottom: the input (dashed) and the output (solid)."),
    W("fnplot", { w: 1000, h: 175, x: [0, 6.5], y: [-0.1, 1.3], xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 1], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 70, r: 110, t: 14, b: 44 },
      curves: [{ f: (f) => (f > 2 && f < 4 ? 0 : 1), cls: "s5 pl-dash", n: 1301 }],
      stems: [{ x: [1, 5], y: [0.8, 0.4], cls: "1", arrow: true }, { x: [3], y: [0.6], cls: "d", arrow: true }] }),
    W("fnplot", { w: 1000, h: 175, x: [0, 2], y: [-2, 2], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-1, 1], xaxis: "zero", xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 70, r: 110, t: 10, b: 44 },
      curves: [{ f: (t) => 0.8 * Math.cos(2 * Math.PI * t) + 0.6 * Math.cos(6 * Math.PI * t) + 0.4 * Math.cos(10 * Math.PI * t), cls: "sd pl-dash pl-thin", n: 1601 },
        { f: (t) => 0.8 * Math.cos(2 * Math.PI * t) + 0.4 * Math.cos(10 * Math.PI * t), cls: "s1", n: 1601 }] }),
  ] },

{ kind: "practice", part: P7, title: "Practice: an amplifier with a delay (1)",
  top: [T("An amplifier with a delay gives $y(t) = 5x(t - 1)$. Test whether it is linear and whether it is time-invariant. The result tells us whether this amplifier keeps the frequencies of a signal.")],
  answer: [EX([
    ["Given", given3("$y(t) = 5x(t - 1)$")],
    ["Find", "Is the system linear? Is it time-invariant?"],
    ["Model", eq("Linear: $a\\,x_1 + b\\,x_2 \\to a\\,y_1 + b\\,y_2$"), eq("Time-invariant: $x(t - t_0) \\to y(t - t_0)$")],
  ])] },

{ kind: "practice", part: P7, title: "Practice: an amplifier with a delay (2)",
  top: [T("Test the system $y(t) = 5x(t - 1)$ for linearity and for time invariance.")],
  answer: [EX([
    ["Solve", eq("The input $a\\,x_1 + b\\,x_2$ gives $5a\\,x_1(t - 1) + 5b\\,x_2(t - 1) = a\\,y_1 + b\\,y_2$."), note("The two sides are equal, so the system is linear."),
      eq("New input: $x_d(t) = x(t - t_0)$"), eq("Output: $5x_d(t - 1) = 5x((t - 1) - t_0) = 5x(t - t_0 - 1)$"), eq("The delayed output is $y(t - t_0) = 5x((t - t_0) - 1) = 5x(t - t_0 - 1)$."), note("The two are equal, so the system is time-invariant.")],
    ["Check", note("Both tests pass, so the system is LTI. It is an amplifier and a delay, and both of these are LTI.")],
  ], { start: 4 })] },

{ kind: "practice", part: P7, title: "Practice: a gain that grows with time (1)",
  top: [T("A technician turns up the gain of an amplifier slowly, so the gain grows with time: $y(t) = t\\,x(t)$, with $t$ in seconds. Test whether it is linear and whether it is time-invariant. The result tells us whether the LTI rules hold while the gain changes.")],
  answer: [EX([
    ["Given", given3("$y(t) = t\\,x(t)$")],
    ["Find", "Is the system linear? Is it time-invariant?"],
    ["Model", eq("Linear: $a\\,x_1 + b\\,x_2 \\to a\\,y_1 + b\\,y_2$"), eq("Time-invariant: $x(t - t_0) \\to y(t - t_0)$"), note("In $y(t - t_0)$, every $t$ becomes $t - t_0$.")],
  ])] },

{ kind: "practice", part: P7, title: "Practice: a gain that grows with time (2)",
  top: [T("Test the system $y(t) = t\\,x(t)$ for linearity and for time invariance.")],
  answer: [EX([
    ["Solve", eq("The input $a\\,x_1 + b\\,x_2$ gives $t(a\\,x_1 + b\\,x_2) = a\\,t x_1 + b\\,t x_2 = a\\,y_1 + b\\,y_2$."), note("The two sides are equal, so the system is linear."),
      eq("New input: $x_d(t) = x(t - t_0)$"), eq("Output: $t\\,x_d(t) = t\\,x(t - t_0)$"), eq("The delayed output is $y(t - t_0) = (t - t_0)\\,x(t - t_0)$."), note("They differ when $t_0 \\ne 0$, so the system is not time-invariant.")],
    ["Check", note("The system is linear but not time-invariant, so it is not LTI. Its gain $t$ changes with time.")],
  ], { start: 4 })] },

      /* ---------------- 8. Chapter review ---------------- */
      { kind: "summary", part: P8, title: "Summary (1)",
        blocks: [L([
          "<b>Signals.</b> A signal is continuous-time or discrete-time, periodic or aperiodic, and deterministic or random.",
          "<b>Period.</b> A sinusoid with $\\omega$ in front of $t$ repeats every $T = 2\\pi/\\omega$. A sum of sinusoids repeats every $T_0 = 1/f_0$, where $f_0$ is the largest frequency that divides every frequency in the sum a whole number of times.",
          "<b>Time operations.</b> $x(t - t_0)$ is $x(t)$ delayed by $t_0$. $x(-t)$ is $x(t)$ reversed. For $a > 0$, $x(at)$ is $a$ times shorter when $a > 1$ and $1/a$ times longer when $a < 1$. A negative $a$ also reflects the signal about $t = 0$.",
          "To draw $x(at + b)$, first write it as $x(a(t - t_0))$. Each key point $t_k$ of $x(t)$ moves to the new time $t_k/a + t_0$.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (2)",
        blocks: [L([
          "<b>Sinusoids.</b> $A\\cos(2\\pi f t + \\phi)$ has the amplitude $A$, the frequency $f$ and the phase $\\phi$. A first peak at $t_0$ gives $\\phi = -360^\\circ f t_0$.",
          "Write every sinusoid in the standard form: a cosine with $A > 0$ and $-180^\\circ < \\phi \\le 180^\\circ$. Use $\\sin\\theta = \\cos(\\theta - 90^\\circ)$ and $-\\cos\\theta = \\cos(\\theta + 180^\\circ)$.",
          "<b>Line spectra.</b> The one-sided spectrum has one line of height $A$ at $f$, with the phase $\\phi$.",
          "The two-sided spectrum has two lines of height $A/2$ at $+f$ and $-f$, with the phases $+\\phi$ and $-\\phi$. DC is one line $A_0$ at $f = 0$ in both spectra.",
          "The two lines come from two turning arrows: $\\cos\\theta = \\tfrac{1}{2}e^{j\\theta} + \\tfrac{1}{2}e^{-j\\theta}$, with $e^{j\\theta} = \\cos\\theta + j\\sin\\theta$ and $j^2 = -1$.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (3)",
        blocks: [L([
          "<b>Energy.</b> The energy across 1\u00a0Ω is the area under $|x(t)|^2$. A pulse has finite energy, so it is an energy signal.",
          "<b>Power.</b> The average power of a periodic signal is the area of $|x(t)|^2$ in one period divided by the period. A periodic signal is a power signal.",
          "A sinusoid has $P = A^2/2$ across 1\u00a0Ω. The powers of lines at different frequencies add. The rms value is $\\sqrt{P}$, with $P$ across 1\u00a0Ω.",
          "<b>Decibels.</b> A gain in dB is $10\\log_{10}(P_2/P_1)$. A power in dBm compares the power with 1\u00a0mW. In a chain, the gains in dB add.",
        ])] },

      { kind: "summary", part: P8, title: "Summary (4)",
        blocks: [L([
          "<b>Special signals.</b> The step $u(t)$ models a switch. The pulse $K\\rect((t - t_0)/\\tau)$ has the height $K$, the centre $t_0$ and the width $\\tau$.",
          "A pulse from $t_1$ to $t_2$ is $Ku(t - t_1) - Ku(t - t_2)$. The impulse $K\\delta(t - t_0)$ models a very short surge with the area $K$ at $t_0$.",
          "<b>Systems.</b> A system is linear when it passes the scaling-and-adding test. It is time-invariant when it passes the delay test. An LTI system passes both tests.",
          "An LTI system keeps the frequency of a sinusoid. A non-linear system, such as $y = x^2$, creates new frequencies.",
          "<b>Filters.</b> A low-pass, high-pass, band-pass or band-stop filter passes some frequencies and stops the others.",
        ])] },

      { kind: "formulas", part: P8, title: "Key formulas (1)",
        blocks: [TB(["Topic", "Formula"], [
          ["Period of a sinusoid", "$T = 2\\pi/\\omega$, $f = 1/T$, $\\omega = 2\\pi f$"],
          ["Period of a sum", "$T_0 = 1/f_0$; $f_0$ is the largest frequency that divides every frequency a whole number of times"],
          ["Harmonic number", "$k = f/f_0$"],
          ["Rearrange a time operation", "$x(at + b) = x(a(t - t_0))$, with $t_0 = -b/a$"],
          ["New time of a key point", "$t = t_k/a + t_0$"],
          ["Sinusoid in standard form", "$A\\cos(2\\pi f t + \\phi)$, $A > 0$, $-180^\\circ < \\phi \\le 180^\\circ$"],
          ["Phase from the first peak", "$\\phi = -360^\\circ f t_0$"],
          ["Sine and minus sign", "$\\sin\\theta = \\cos(\\theta - 90^\\circ)$, $-\\cos\\theta = \\cos(\\theta + 180^\\circ)$"],
        ], { widths: [400, null], full: true })] },

      { kind: "formulas", part: P8, title: "Key formulas (2)",
        blocks: [TB(["Topic", "Formula"], [
          ["One-sided lines", "height $A$ at $f$, phase $\\phi$; DC: one line $A_0$ at $f = 0$"],
          ["Two-sided lines", "height $A/2$ at $\\pm f$; phase $+\\phi$ at $+f$ and $-\\phi$ at $-f$"],
          ["Cosine as two arrows", "$e^{j\\theta} = \\cos\\theta + j\\sin\\theta$; $\\cos\\theta = \\tfrac{1}{2}e^{j\\theta} + \\tfrac{1}{2}e^{-j\\theta}$"],
          ["Energy", "the area under $|x(t)|^2/R$; one flat level $K$ for a time $\\tau$: $E = K^2\\tau/R$"],
          ["Average power", "$P = (\\text{area of } |x|^2 \\text{ in one period})/T_0$ across 1\u00a0Ω"],
          ["DC and sinusoids", "$P = A_0^2 + A_1^2/2 + A_2^2/2 + \\dots$ across 1\u00a0Ω; across $R$, divide by $R$"],
          ["rms value", "$X_{\\mathrm{rms}} = \\sqrt{P}$, with $P$ across 1\u00a0Ω; a sinusoid: $X_{\\mathrm{rms}} = 0.707A$"],
        ], { widths: [400, null], full: true })] },

      { kind: "formulas", part: P8, title: "Key formulas (3)",
        blocks: [TB(["Topic", "Formula"], [
          ["Gain in dB", "$G_{\\mathrm{dB}} = 10\\log_{10}(P_2/P_1)$, and back: $P_2/P_1 = 10^{G_{\\mathrm{dB}}/10}$"],
          ["Voltage gain in dB (same $R$)", "$G_{\\mathrm{dB}} = 20\\log_{10}(V_2/V_1)$, and back: $V_2/V_1 = 10^{G_{\\mathrm{dB}}/20}$"],
          ["Power in dBm", "$P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\ \\mathrm{mW})$, and back: $P = 1\\ \\mathrm{mW} \\times 10^{P_{\\mathrm{dBm}}/10}$"],
          ["Pulse with steps and with rect", "$Ku(t - t_1) - Ku(t - t_2) = K\\rect((t - t_0)/\\tau)$"],
          ["Centre and width of the pulse", "$t_0 = (t_1 + t_2)/2$, $\\tau = t_2 - t_1$; it runs from $t_0 - \\tau/2$ to $t_0 + \\tau/2$"],
          ["Linearity test", "$a\\,x_1(t) + b\\,x_2(t) \\to a\\,y_1(t) + b\\,y_2(t)$"],
          ["Time-invariance test", "$x(t - t_0) \\to y(t - t_0)$"],
        ], { widths: [400, null], full: true })] },

      { kind: "terms", part: P8, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["Periodic signal", "a signal that repeats itself every period $T_0$"],
          ["Random signal", "a signal whose value we cannot know before it happens, such as noise"],
          ["Harmonic", "a sinusoid whose frequency is a whole multiple of a base frequency $f_0$, such as 150\u00a0Hz for 50\u00a0Hz"],
          ["Amplitude", "the peak value $A$ of a sinusoid"],
          ["Phase", "the angle $\\phi$ of a sinusoid; it tells where the peaks are in time"],
        ], { widths: [320, null], full: true })] },

      { kind: "terms", part: P8, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["Line spectrum", "a plot of the amplitudes and phases of the sinusoids in a signal against frequency"],
          ["Two-sided spectrum", "a spectrum with lines at negative and positive frequencies"],
          ["Complex number", "$z = a + jb$ with $j^2 = -1$, drawn as an arrow with a length and an angle"],
          ["Energy signal", "a signal with finite energy, such as one pulse"],
          ["Power signal", "a signal with finite average power that goes on, such as the mains voltage"],
        ], { widths: [320, null], full: true })] },

      { kind: "terms", part: P8, title: "Key terms (3)",
        blocks: [TB(["Term", "Meaning"], [
          ["rms value", "the DC value that gives the same power; $\\sqrt{P}$"],
          ["dBm", "a power compared with 1\u00a0mW on a log scale"],
          ["Unit impulse", "a pulse at $t = 0$ with almost zero width and the area 1, drawn as an arrow"],
          ["LTI system", "a system that is linear and time-invariant"],
          ["Low-pass filter", "a filter that passes the frequencies below its cutoff frequency"],
        ], { widths: [320, null], full: true })] },

      { kind: "review", part: P8, title: "Review questions (1)",
        blocks: [
          Q("1. A current is $i(t) = 5\\cos(40\\pi t)$\u00a0A. What is its period?", ["50\u00a0ms", "20\u00a0ms", "40\u00a0ms", "25\u00a0ms"], 0),
          Q("2. The signal $x(t)$ is made 2 times shorter, and then it is delayed by 3\u00a0s. Which expression is the new signal?", ["$x(2t - 3)$", "$x(2t - 6)$", "$x(2t + 6)$", "$x(t/2 - 3)$"], 1),
        ] },

      { kind: "review", part: P8, title: "Review questions (2)",
        blocks: [
          Q("3. A 50\u00a0Hz voltage has its first peak at $t = 5$\u00a0ms. What is its phase?", ["$+90^\\circ$", "$-45^\\circ$", "$-90^\\circ$", "$-180^\\circ$"], 2),
          Q("4. A one-sided spectrum has one line: 10\u00a0V at 50\u00a0Hz with the phase $-90^\\circ$. Which signal is it?", ["$10\\cos(100\\pi t)$", "$5\\cos(100\\pi t - 90^\\circ)$", "$10\\cos(50t - 90^\\circ)$", "$10\\sin(100\\pi t)$"], 3),
        ] },

      { kind: "review", part: P8, title: "Review questions (3)",
        blocks: [
          Q("5. In the two-sided spectrum of $8\\cos(2\\pi \\cdot 20t + 30^\\circ)$, what is the line at $-20$\u00a0Hz?", ["8 with $+30^\\circ$", "4 with $+30^\\circ$", "4 with $-30^\\circ$", "8 with $-30^\\circ$"], 2),
          Q("6. What is the average power of $x(t) = 3 + 4\\cos(2\\pi \\cdot 50t)$\u00a0V across 1\u00a0Ω?", ["17\u00a0W", "25\u00a0W", "12.5\u00a0W", "7\u00a0W"], 0),
        ] },

      { kind: "review", part: P8, title: "Review questions (4)",
        blocks: [
          Q("7. Between which times is $\\rect((t - 4)/2)$ equal to 1?", ["from 2\u00a0s to 6\u00a0s", "from 3\u00a0s to 5\u00a0s", "from 4\u00a0s to 6\u00a0s", "from 2\u00a0s to 4\u00a0s"], 1),
          Q("8. Which system is NOT linear?", ["$y(t) = -4x(t)$", "$y(t) = x(t - 5)$", "$y(t) = x(t) + 1$", "$y(t) = 0.5x(t + 1)$"], 2),
        ] },

      { kind: "review", part: P8, title: "Review questions (5)",
        blocks: [
          Q("9. A receiver must keep one station from 88.9\u00a0MHz to 89.1\u00a0MHz and remove all the other stations. Which filter does it need?", ["a low-pass filter", "a high-pass filter", "a band-pass filter", "a band-stop filter"], 2),
          Q("10. Which signal is an energy signal?", ["the 50\u00a0Hz mains voltage", "the DC voltage of a battery", "a 1\u00a0kHz test tone that is always on", "one 2\u00a0V pulse that lasts 1\u00a0s"], 3),
        ] },

      { kind: "homework", part: P8, title: "Homework (1), part 1",
        top: [T("1. $x(t)$ is the test pulse of Part 2 in the figure. A player plays it backwards, two times faster and 1\u00a0s earlier: $y(t) = x(-2t - 2)$. Draw $y(t)$."),
          W("fnplot", { w: 900, h: 150, x: [-3, 5], y: [-0.2, 1.4], xticks: [-3, -2, -1, 0, 1, 2, 3, 4, 5], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
            curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "s1" }], dots: [[0, 1, "f1 s1"], [2, 0, "f1 s1"]],
            labels: [[1.1, 0.6, "$x(t)$", "bl", "c1"]] })],
        answer: [EX([
          ["Given", given3("$a = -2$", "$b = -2$", "key points: $t_k = 0$ and $t_k = 2$\u00a0s")],
          ["Find", "the drawing of $y(t)$"],
          ["Model", eq("$x(at + b) = x(a(t - t_0))$, with $t_0 = -b/a$"), eq("new time $= t_k/a + t_0$")],
        ])] },

      { kind: "homework", part: P8, title: "Homework (1), part 2",
        top: [T("The same problem: draw $y(t) = x(-2t - 2)$.")],
        answer: [EX([
          ["Solve", eq("$t_0 = -b/a = 2/(-2) = -1$\u00a0s"), eq("$y(t) = x(-2(t + 1))$"), note("Make the pulse 2 times shorter and reflect it. Then move it 1\u00a0s earlier."),
            eq("The jump at $t_k = 0$ moves to $0/(-2) - 1 = -1$\u00a0s."), eq("The corner at $t_k = 2$\u00a0s moves to $2/(-2) - 1 = -2$\u00a0s.")],
        ], { start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (1), part 3",
        top: [T("The same problem: draw $y(t) = x(-2t - 2) = x(-2(t + 1))$.")],
        answer: [EX([
          ["Solve",
            W("fnplot", { w: 900, h: 200, x: [-3, 3], y: [-0.2, 1.7], xticks: [-3, -2, -1, 0, 1, 2, 3], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 12, b: 40 },
              curves: [{ f: (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0), cls: "sd pl-dash" }, { f: (t) => { const u = -2 * t - 2; return u >= 0 && u <= 2 ? 1 - u / 2 : 0; }, cls: "s1" }],
              dots: [[-1, 1, "f1 s1"], [-2, 0, "f1 s1"]], labels: [[3, 1.65, "dashed: $x(t)$, solid: $y(t)$", "tr"]] })],
          ["Check", eq("$y(-1) = x(2 - 2) = x(0) = 1$"), note("The new pulse lies from $-2$\u00a0s to $-1$\u00a0s. It rises to 1 at $-1$\u00a0s and then drops to 0.")],
        ], { start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (2)",
        top: [T("2. A 50\u00a0Hz voltage has the peak 10\u00a0V. Its first peak is at $t = 2.5$\u00a0ms. Write $v(t)$ for a simulator.")],
        answer: [EX([
          ["Given", given3("$A = 10$\u00a0V", "$f = 50$\u00a0Hz", "$t_0 = 2.5$\u00a0ms")],
          ["Find", "$v(t) = A\\cos(2\\pi f t + \\phi)$"],
          ["Model", eq("$\\phi = -360^\\circ f t_0$")],
          ["Solve", eq("$\\phi = -360^\\circ \\times 50 \\times 0.0025 = -45^\\circ$"), eq("$v(t) = 10\\cos(2\\pi \\cdot 50t - 45^\\circ)$\u00a0V")],
          ["Check", eq("$T = 1/50 = 20$\u00a0ms, and $2.5/20 = 1/8$ of a period"), eq("$360^\\circ/8 = 45^\\circ$"), note("The peak comes after $t = 0$, so the phase is negative.")],
        ])] },

      { kind: "homework", part: P8, title: "Homework (3), part 1",
        top: [T("3. Draw the one-sided and the two-sided spectra of $x(t) = 4 + 6\\cos(2\\pi \\cdot 100t - 60^\\circ) + 2\\sin(2\\pi \\cdot 300t)$\u00a0V. The spectrum tells which frequencies a filter after this source must pass.")],
        answer: [EX([
          ["Given", given3("$A_0 = 4$\u00a0V", "$A_1 = 6$\u00a0V", "$A_2 = 2$\u00a0V (a sine)", "", "$f_1 = 100$\u00a0Hz, $\\phi_1 = -60^\\circ$", "$f_2 = 300$\u00a0Hz")],
          ["Find", "the one-sided and the two-sided amplitude and phase spectra"],
          ["Model", eq("$\\sin\\theta = \\cos(\\theta - 90^\\circ)$"), eq("one-sided: height $A$ at $f$, phase $\\phi$"), eq("two-sided: height $A/2$ at $\\pm f$, phase $+\\phi$ at $+f$ and $-\\phi$ at $-f$")],
        ])] },

      { kind: "homework", part: P8, title: "Homework (3), part 2",
        top: [T("The same problem: the lines of $x(t) = 4 + 6\\cos(2\\pi \\cdot 100t - 60^\\circ) + 2\\sin(2\\pi \\cdot 300t)$\u00a0V.")],
        answer: [EX([
          ["Solve", eq("$2\\sin(2\\pi \\cdot 300t) = 2\\cos(2\\pi \\cdot 300t - 90^\\circ)$"), note("One-sided lines:"),
            eq("0\u00a0Hz: 4\u00a0V"), eq("100\u00a0Hz: 6\u00a0V with $-60^\\circ$"), eq("300\u00a0Hz: 2\u00a0V with $-90^\\circ$"), note("Two-sided lines:"),
            eq("0\u00a0Hz: 4\u00a0V"), eq("$\\pm100$\u00a0Hz: 3\u00a0V; $-60^\\circ$ at $+100$\u00a0Hz and $+60^\\circ$ at $-100$\u00a0Hz"), eq("$\\pm300$\u00a0Hz: 1\u00a0V; $-90^\\circ$ at $+300$\u00a0Hz and $+90^\\circ$ at $-300$\u00a0Hz")],
        ], { start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (3), part 3",
        top: [T("The same problem: draw the one-sided spectrum of $x(t)$.")],
        answer: [EX([
          ["Solve",
            W("fnplot", { w: 880, h: 160, x: [-20, 350], y: [0, 7.5], xticks: [[0, "0"], 100, 200, 300], yticks: [], grid: false, yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 36, b: 40 },
              stems: [{ x: [0, 100, 300], y: [4, 6, 2], cls: "1", arrow: true }],
              labels: [[0, 4, "4\u00a0V", "b", "c1"], [100, 6, "6\u00a0V", "b", "c1"], [300, 2, "2\u00a0V", "b", "c1"], [-18.6, 3.75, "Amplitude", "r", "dim"]] }),
            W("fnplot", { w: 880, h: 180, x: [-20, 350], y: [-100, 20], xticks: [[0, "0"], 100, 200, 300], yticks: [], grid: false, yaxis: "zero", xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
              stems: [{ x: [100, 300], y: [-60, -90], cls: "2" }], dots: [[0, 0, "fb s2"]],
              labels: [[8, 0, "$0^\\circ$", "bl", "c2"], [106, -60, "$-60^\\circ$", "l", "c2"], [306, -90, "$-90^\\circ$", "l", "c2"], [-18.6, -40, "Phase", "r", "dim"]] })],
          ["Check", note("Every height is positive, and every phase lies between $-180^\\circ$ and $180^\\circ$.")],
        ], { start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (3), part 4",
        top: [T("The same problem: draw the two-sided spectrum of $x(t)$.")],
        answer: [EX([
          ["Solve",
            W("fnplot", { w: 880, h: 150, x: [-350, 350], y: [0, 5], xticks: [-300, -100, [0, "0"], 100, 300], yticks: [], grid: false, yaxisLine: false, xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 36, b: 40 },
              stems: [{ x: [-300, -100, 0, 100, 300], y: [1, 3, 4, 3, 1], cls: "1", arrow: true }],
              labels: [[-300, 1, "1\u00a0V", "b", "c1"], [-100, 3, "3\u00a0V", "b", "c1"], [0, 4, "4\u00a0V", "b", "c1"], [100, 3, "3\u00a0V", "b", "c1"], [300, 1, "1\u00a0V", "b", "c1"], [-362, 2.5, "Amplitude", "r", "dim"]] }),
            W("fnplot", { w: 880, h: 165, x: [-350, 350], y: [-100, 100], xticks: [-300, -100, [0, "0"], 100, 300], yticks: [], grid: false, yaxis: "zero", xaxis: "zero", xlabel: "$f$ (Hz)", xlabelAnchor: "bl", pad: { l: 150, r: 110, t: 16, b: 40 },
              stems: [{ x: [-300, -100, 100, 300], y: [90, 60, -60, -90], cls: "2" }], dots: [[0, 0, "fb s2"]],
              labels: [[12, 0, "$0^\\circ$", "bl", "c2"], [-288, 90, "$90^\\circ$", "l", "c2"], [-88, 60, "$60^\\circ$", "l", "c2"], [112, -60, "$-60^\\circ$", "l", "c2"], [312, -90, "$-90^\\circ$", "l", "c2"], [-362, 0, "Phase", "r", "dim"]] })],
          ["Check", note("Each pair of lines of $A/2$ holds the amplitude $A$ of one cosine: $3 + 3 = 6$ and $1 + 1 = 2$.")],
        ], { start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (4), part 1",
        top: [T("4. The voltage $x(t)$ of problem 3 is across a 1\u00a0Ω load. Find its period $T_0$, its average power, its rms value and its power in dBm.")],
        answer: [EX([
          ["Given", given3("$A_0 = 4$\u00a0V", "$A_1 = 6$\u00a0V", "$A_2 = 2$\u00a0V", "$R = 1$\u00a0Ω", "$f_1 = 100$\u00a0Hz", "$f_2 = 300$\u00a0Hz")],
          ["Find", "$T_0$, $P$, $X_{\\mathrm{rms}}$ and $P_{\\mathrm{dBm}}$"],
          ["Model", eq("$T_0 = 1/f_0$; $f_0$ is the largest frequency that divides every $f$"), eq("$P = A_0^2 + A_1^2/2 + A_2^2/2$"), eq("$X_{\\mathrm{rms}} = \\sqrt{P}$"), eq("$P_{\\mathrm{dBm}} = 10\\log_{10}(P/1\\ \\mathrm{mW})$")],
        ])] },

      { kind: "homework", part: P8, title: "Homework (4), part 2",
        top: [T("The same problem: the period and the average power of $x(t)$ of problem 3.")],
        answer: [EX([
          ["Solve", eq("$300/100 = 3$, a whole number"), eq("$f_0 = 100$\u00a0Hz") + note(", because 300\u00a0Hz is $3 \\times 100$\u00a0Hz"), eq("$T_0 = 1/100 = 0.01$\u00a0s $= 10$\u00a0ms"), note("The DC term is the same at every time, so it does not change the period."),
            eq("$P = 4^2 + 6^2/2 + 2^2/2$"), eq("$P = 16 + 18 + 2 = 36$\u00a0W")],
        ], { start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (4), part 3",
        top: [T("The same problem: the rms value and the power in dBm of $x(t)$ of problem 3.")],
        answer: [EX([
          ["Solve", eq("$X_{\\mathrm{rms}} = \\sqrt{36} = 6$\u00a0V"), eq("$P/1\\ \\mathrm{mW} = 36/0.001 = 36\\,000$"), eq("$P_{\\mathrm{dBm}} = 10\\log_{10}(36\\,000) = 45.6$\u00a0dBm")],
          ["Check", note("The three lines are at different frequencies, so their powers add."), note("A 6\u00a0V DC voltage would heat the load in the same way as $x(t)$."), note("A meter that averages over one period of 10\u00a0ms, or over a whole number of periods, shows a steady value.")],
        ], { start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (5), part 1",
        top: [T("5. A switch connects a 4\u00a0V source to a 2\u00a0Ω load at $t = 1$\u00a0s and disconnects it at $t = 5$\u00a0s. Write the voltage with steps and with rect, draw it, and find the energy that the load gets.")],
        answer: [EX([
          ["Given", given3("$K = 4$\u00a0V", "$t_1 = 1$\u00a0s", "$t_2 = 5$\u00a0s", "$R = 2$\u00a0Ω")],
          ["Find", "$x(t)$ with steps, $x(t)$ with rect, the drawing, and $E$"],
          ["Model", eq("$x(t) = Ku(t - t_1) - Ku(t - t_2)$"), eq("$t_0 = (t_1 + t_2)/2$ and $\\tau = t_2 - t_1$"), eq("$x(t) = K\\rect((t - t_0)/\\tau)$"), eq("$E = K^2\\tau/R$")],
          ["Solve", eq("$x(t) = 4u(t - 1) - 4u(t - 5)$\u00a0V")],
        ])] },

      { kind: "homework", part: P8, title: "Homework (5), part 2",
        top: [T("The same problem: the pulse with rect, and its energy in the 2\u00a0Ω load.")],
        answer: [EX([
          ["Solve", eq("$t_0 = (1 + 5)/2 = 3$\u00a0s"), eq("$\\tau = 5 - 1 = 4$\u00a0s"), eq("$x(t) = 4\\rect((t - 3)/4)$\u00a0V"), eq("$E = 4^2 \\times 4/2$"), eq("$E = 16 \\times 4/2 = 32$\u00a0J")],
        ], { start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (5), part 3",
        top: [T("The same problem: draw $x(t) = 4u(t - 1) - 4u(t - 5) = 4\\rect((t - 3)/4)$\u00a0V.")],
        answer: [EX([
          ["Solve",
            W("fnplot", { w: 900, h: 200, x: [0, 7], y: [-0.4, 5.6], xticks: [0, 1, 2, 3, 4, 5, 6, 7], yticks: [0, 4], xlabel: "$t$ (s)", ylabel: "$x(t)$ (V)", xlabelAnchor: "bl", pad: { l: 70, r: 100, t: 30, b: 44 },
              curves: [{ f: (t) => (t >= 1 && t < 5 ? 4 : 0), cls: "s1", n: 1401 }], vlines: [[3, "sd pl-dash"]],
              labels: [[3.1, 4.5, "centre $t_0 = 3$\u00a0s", "bl", "c1"], [1.2, 2, "width $\\tau = 4$\u00a0s", "l", "c1"]] })],
          ["Check", eq("$x(2) = 4u(1) - 4u(-3) = 4 - 0 = 4$\u00a0V"), eq("$x(6) = 4u(5) - 4u(1) = 4 - 4 = 0$"), note("The voltage is 4\u00a0V only while the switch is closed.")],
        ], { start: 4 })] },

      { kind: "homework", part: P8, title: "Homework (6), part 1",
        top: [T("6. A player plays a recording two times faster: $y(t) = x(2t)$. Test whether this system is linear and whether it is time-invariant. The answer tells whether the player keeps the frequencies of the recording.")],
        answer: [EX([
          ["Given", eq("$y(t) = x(2t)$")],
          ["Find", "Is the system linear? Is it time-invariant?"],
          ["Model", eq("linear: $a\\,x_1(t) + b\\,x_2(t) \\to a\\,y_1(t) + b\\,y_2(t)$"), eq("time-invariant: $x(t - t_0) \\to y(t - t_0)$")],
          ["Solve", eq("The input $a\\,x_1(t) + b\\,x_2(t)$ gives $a\\,x_1(2t) + b\\,x_2(2t)$."), eq("$a\\,x_1(2t) + b\\,x_2(2t) = a\\,y_1(t) + b\\,y_2(t)$"), note("The two sides are equal, so the system is linear.")],
        ])] },

      { kind: "homework", part: P8, title: "Homework (6), part 2",
        top: [T("The same problem: is $y(t) = x(2t)$ time-invariant?")],
        answer: [EX([
          ["Solve", eq("New input: $x_d(t) = x(t - t_0)$"), note("In $x_d(t) = x(t - t_0)$, every $t$ becomes $2t$. Only the input changes, so $t_0$ is not multiplied by 2."), eq("Output: $x_d(2t) = x((2t) - t_0) = x(2t - t_0)$"), eq("Delayed output: $y(t - t_0) = x(2(t - t_0)) = x(2t - 2t_0)$"),
            note("$x(2t - t_0)$ and $x(2t - 2t_0)$ differ, so the system is not time-invariant.")],
          ["Check", eq("The input $\\cos(2\\pi \\cdot 100t)$ gives $\\cos(2\\pi \\cdot 200t)$."), eq("$x(2t) = \\cos(2\\pi \\cdot 100 \\cdot 2t) = \\cos(2\\pi \\cdot 200t)$"), note("The frequency doubles. An LTI system keeps the frequency, so this agrees: the player is not an LTI system.")],
        ], { start: 4 })] },
    ],
  });
})();
