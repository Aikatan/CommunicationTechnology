/* Chapter 6 - Sampling and Quantization
   The look of Chapters 1 to 3: content 18 pt, text 60 : figure 40 on every slide with a figure.
   Colours: orange = height (samples, steps, levels), blue = time and frequency, purple = shift (the copies
   of a spectrum), green = result (the quantized value, the filter).
   One letter, one meaning: n = bits per sample, k = number of a copy, i = number of a sample, N = number of samples.
   A step that uses a ready-made formula shows it in the step: rule(tex). */
(function () {
  const { T, L, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS, SP } = App.B;
  const P1 = "From analog to digital", P2 = "Sampling", P3 = "Aliasing", P4 = "Real samplers and reconstruction",
    P5 = "Quantization", P6 = "Companding", P7 = "Chapter review";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, exp = Math.exp, abs = Math.abs, floor = Math.floor, log = Math.log, log10 = Math.log10,
    { sinc, tri, quantize, bits, muLaw } = App.dsp;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  // show: [[k, n]] = the figure k (from 0) appears with the step n, because it shows a result
  const example = (part, title, given, find, rows, fig, { show = [], ...o } = {}) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b, k) => { const at = show.find((x) => x[0] === k); return at ? F(at[1], b) : b; }), { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });
  // a rule that a step uses, in grey (never only a code)
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });
  // a slide that the students read at home: the kicker says so
  const selfStudy = (x) => Object.assign(x, { kicker: "Self-study · " + (App.KINDS[x.kind] || x.kind) + " · " + x.part });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
  const blue = (v) => "<span class='c1'>" + String(v).replace("-", "−") + "</span>";
  const num = (v) => String(Math.round(v * 100) / 100).replace("-", "−");
  // spectral lines [f, height, label, colour] with their values; o.ticks: [f | [f, label]]
  const lineFig = (ls, o) => {
    o = Object.assign({ h: 216, unit: "Hz", name: "Amplitude", cls: "2", t: 72 }, o);
    const am = o.max || Math.max(...ls.map((l) => l[1])), k = am / (o.h - o.t - 40);
    return W("fnplot", Object.assign({ w: FW, h: o.h, x: o.x, y: [0, am], xaxis: "bottom", yticks: [], grid: false, yaxisLine: false, xlabel: o.unit ? "$f$ (" + o.unit + ")" : "$f$", xlabelAnchor: "bl",
      pad: { l: 24, r: o.unit === "Hz" ? 88 : o.unit ? 100 : 60, t: o.t, b: 40 },
      xticks: (o.ticks || ls.map((l) => l[0])).map((v) => (Array.isArray(v) ? [v[0], blue(v[1])] : [v, blue(v)])),
      stems: ls.map((l) => ({ x: [l[0]], y: [l[1]], cls: l[3] || o.cls, arrow: true })),
      labels: [[o.x[0], am + o.t * k, o.name, "tl", "c" + o.cls]].concat(ls.map((l) => [l[0], l[1], l[2] != null ? l[2] : num(l[1]), "b", "c" + (l[3] || o.cls)])) }, o.more));
  };
  const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, k) => a + k * d);
  const dashed = (f, o) => Object.assign({ f, cls: "sd pl-dash pl-thin", n: 1200 }, o);

  /* ---- signals ---- */
  // the samples of f at t0, t0 + dt, ... as stems or as dots
  const stems = (f, t0, dt, n, cls, arrow) => { const x = Array.from({ length: n }, (_, i) => t0 + i * dt); return { x, y: x.map(f), cls: cls || "2", arrow }; };
  const dots = (f, t0, dt, n, cls) => Array.from({ length: n }, (_, i) => [t0 + i * dt, f(t0 + i * dt), cls || "f2 s2"]);
  // pulses of the width tau, one every Ts: natural = the tops follow f, flat = the tops keep the value at the start
  const natural = (f, Ts, tau) => (t) => (t - floor(t / Ts) * Ts < tau ? f(t) : 0);
  const flat = (f, Ts, tau) => (t) => (t - floor(t / Ts) * Ts < tau ? f(floor(t / Ts) * Ts) : 0);
  const wave = (t) => 0.62 + 0.3 * sin(TAU * t / 4 + 0.2) + 0.13 * sin(TAU * t / 1.55 + 1);
  const both = (t) => 0.8 * sin(TAU * t / 4.2 + 0.3) + 0.26 * sin(TAU * t / 1.7);     // with a negative part
  // a spectrum up to W, and its copies at the multiples of fs
  const spec = (f, w) => Math.max(0, 1 - Math.pow(abs(f) / (w || 1), 2) * 0.55) * (abs(f) < (w || 1) ? 1 : 0);
  const copies = (fs, a, b, h) => range(Math.ceil((a - 1) / fs), floor((b + 1) / fs), 1).filter((k) => k * fs + 0.9 > a && k * fs - 0.9 < b).map((k) => ({ f: (f) => (h || 1) * spec(f - k * fs), x: [Math.max(a, k * fs - 1.001), Math.min(b, k * fs + 1.001)], cls: k ? "s4" : "s2", fill: k ? "f4" : "f2", n: 500 }));
  // the largest and the smallest of these: -V to V with n bits
  const q = (v, n, V) => quantize(v, n, -(V || 1), V || 1).v;
  const levels = (n, V) => { const N = Math.pow(2, n), d = 2 * V / N; return Array.from({ length: N }, (_, k) => -V + (k + 0.5) * d); };
  const expand = (y, mu) => Math.sign(y) * (Math.pow(1 + mu, abs(y)) - 1) / mu;
  const aLaw = (x) => { const a = abs(x) * 87.6; return Math.sign(x) * (a <= 1 ? a : 1 + log(a)) / (1 + log(87.6)); };

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part)), W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "06", week: 6, title: "Sampling and Quantization", pt: 18,
    slides: [

      /* ---------------- 1. From analog to digital ---------------- */
      divider(P1, { curves: [{ f: both, cls: "sd pl-dash" }], stems: [stems(both, 0.15, 0.3, 13, "2")] }),

      (() => {
        const y = [-1.1, 1.1], t0 = 0.25, dt = 0.5, n = 8;
        return concept(P1, "What an analog-to-digital converter does", DEF([
          ["1", 2, "Sampling", "It measures the voltage at regular times. The time between two samples is always the same."],
          ["2", 3, "Quantization", "It rounds each sample to the nearest level. Here the converter has 8 levels."],
          ["3", 0, "Encoding", "It writes the number of the level with bits. For 8 levels, each sample needs 3 bits."],
        ], { rowh: 134, gap: 14 }), [
          mini(140, { y, curves: [{ f: both, cls: "s0" }], stems: [stems(both, t0, dt, n)] }),
          mini(140, { y, curves: levels(3, 1).map((v) => ({ f: () => v, n: 2, cls: "s3 pl-thin pl-dash" })).concat(dashed(both)), dots: dots((t) => q(both(t), 3), t0, dt, n, "f3 s3") }),
          mini(140, { y: [0, 1], xaxis: "bottom", pad: { l: 10, r: 40, t: 18, b: 30 }, labels: dots((t) => quantize(both(t), 3, -1, 1).k, t0, dt, n).map(([t, k]) => [t, 0.42, "<b>" + bits(k, 3) + "</b>", "c"]), stems: [], curves: range(0, n - 1, 1).map((i) => ({ f: (t) => (t > t0 + i * dt ? 0.1 : 0), x: [t0 + i * dt, t0 + i * dt + 1e-6], n: 2, cls: "sd" })) }),
        ], { top: [T("An <b>analog-to-digital converter</b> (ADC) turns a voltage into numbers in three steps.")],
          bottom: [T("The result is a digital signal: the time and the values are both discrete.")] });
      })(),

      (() => {
        const i = (t) => (t < 1.35 ? 0.25 * sin(TAU * t / 0.9) : -0.95 * sin(TAU * (t - 1.35) / 0.9) - 0.35 * exp(-(t - 1.35) / 0.5));
        const rms = (t) => 0.22 + 0.72 / (1 + exp(-(t - 1.65) * 9)), data = [1, 0, 1, 1, 0, 1, 0, 0], sq = (t) => (data[floor(t * 2)] ? 0.8 : -0.8);
        const nz = App.dsp.linspace(0, 1, 401), r = App.dsp.rng(7), ns = nz.map(() => App.dsp.gauss(r));
        return concept(P1, "Why signals become numbers", DEF([
          ["1", 0, "Store: a fault recorder", "It keeps the current of a short circuit as numbers. A number can be copied many times, and it stays the same."],
          ["2", 2, "Calculate: a protection relay", "A processor finds the RMS (root mean square) value from the samples. Above a limit, it opens the circuit breaker."],
          ["3", 1, "Send: a telephone call", "Each digital repeater on the way sends new, clean pulses. So the noise does not add up on a long line."],
        ], { rowh: 154, gap: 14 }), [
          mini(160, { y: [-1.35, 1.35], curves: [dashed(i)], stems: [stems(i, 0.075, 0.15, 26)] }),
          mini(160, { y: [0, 1.3], curves: [{ f: rms, cls: "s2" }, { f: () => 0.68, n: 2, cls: "sd pl-dash" }], labels: [[0.1, 1.32, "RMS value", "tl", "c2"], [0.1, 0.7, "limit", "bl", "dim"]] }),
          mini(160, { y: [-1.4, 1.4], curves: [{ f: (t) => sq(t) + 0.2 * ns[Math.min(400, Math.round(t * 100))], x: [0, 1.93], cls: "sd pl-thin", n: 390 }, { f: (t) => (t < 2.07 ? 0 : sq(t - 2.07)), x: [2.0701, 3.99], cls: "s1", n: 1600 }] }),
        ]);
      })(),

      { kind: "concept", part: P1, title: "Five converters in daily use",
        blocks: [TB(["Equipment", "Signal", "Samples per second", "Bits per sample"], [
          ["Temperature logger", "The oil temperature of a transformer, which changes in minutes", "less than 1", "12"],
          ["Protection relay", "Currents and voltages of 50 Hz, with harmonics", "1000 to 4000", "12 to 16"],
          ["Telephone network", "Speech up to 3.4 kHz", "8000", "8"],
          ["Audio CD", "Music up to 20 kHz", "44 100", "16"],
          ["Digital oscilloscope", "Signals up to hundreds of MHz", "$10^9$ and more", "8"],
        ], { full: true, widths: [260, 460, 220, 180], center: [2, 3] }),
        T("A signal that changes fast needs many samples per second. A result with a small error needs many bits per sample. The engineer must find both numbers for each signal.")] },

      concept(P1, "The numbers of a converter", [
        KEY("\\cT{f_s} = \\dfrac{1}{\\cT{T_s}}, \\qquad \\cH{L} = 2^{\\,\\cH{n}}"),
        DEF([
          ["$T_s$", 1, "Sampling interval", "The time between two samples"],
          ["$f_s$", 1, "Sampling rate", "Samples per second, in Sa/s or in Hz"],
          ["$n$", 2, "Bits per sample", "1 bit has 2 values. Each new bit doubles this."],
          ["$L$", 2, "Number of levels", "3 bits give $2 \\times 2 \\times 2 = 2^3 = 8$ levels."],
          ["$N$", 1, "Number of samples in the time $T$", "$N = f_sT$. Bits per second: $f_sn$"],
        ], { gap: 8 }),
      ], [
        plot({ h: 236, x: [0, 4], y: [0, 1.35], xticks: [], yticks: [], grid: false, xlabel: "$t$", pad: { l: 14, r: 50, t: 24, b: 10 }, curves: [dashed(wave)], stems: [stems(wave, 0.3, 0.42, 9)], spans: [[1.14, 1.56, 1.16, 1, "$T_s$"]] }),
        plot({ h: 268, x: [0, 3], y: [0, 1], xaxis: "bottom", yaxisLine: false, xticks: [[0.5, "1 bit"], [1.5, "2 bits"], [2.5, "3 bits"]], yticks: [], grid: false, pad: { l: 14, r: 50, t: 44, b: 42 },
          curves: [1, 2, 3].flatMap((n) => range(1, Math.pow(2, n), 1).map((k) => ({ f: () => (k - 0.5) / Math.pow(2, n), x: [n - 0.85, n - 0.15], n: 2, cls: "s2" }))), labels: [[0.5, 1.02, "2", "b", "c2"], [1.5, 1.02, "4", "b", "c2"], [2.5, 1.02, "8 levels", "b", "c2"]] }),
      ]),

      example(P1, "Example: the memory of a fault recorder", "A recorder has <b>8 channels</b>. Each takes <b class='c1'>4000 samples</b> per second with <b class='c2'>16 bits</b>. A record lasts <b class='c1'>2.5 s</b>.", "its size in bytes", [
        ["Variables", T("$f_s = 4000$ Sa/s, $T = 2.5$ s, $n = 16$ bits")],
        ["Equation", "N = \\cT{f_s T}, \\qquad \\text{bits} = 8 \\times N \\times \\cH{n}", rule("1\\ \\text{byte} = 8\\ \\text{bits}")],
        ["Substitute", "N = \\cT{4000 \\times 2.5} = 10\\,000\\ \\text{per channel}", "\\text{bits} = 8 \\times 10\\,000 \\times \\cH{16}"],
        ["Calculate", "1\\,280\\,000\\ \\text{bits} = \\dfrac{1\\,280\\,000}{8}\\ \\text{bytes}"],
        ["ans", T("160 000 bytes = 160 kB per record")],
      ], (() => {
        const i = (t) => (t < 40 ? 0.6 * sin(TAU * t / 20) : 6 * sin(TAU * (t - 40) / 20) + 2.6 * exp(-(t - 40) / 22));
        return plot({ x: [0, 122], y: [-7.5, 10], xticks: [0, 40, 80, 120], yticks: [[-5, "−5"], 0, 5], xlabel: "$t$ (ms)", ylabel: "current (kA)", curves: [{ f: i, cls: "s0", n: 1600 }] });
      })(), { gap: 13 }),

      practice(P1, "Practice: a temperature logger on a transformer", "A logger measures the oil temperature of a transformer every 5 s. Its converter has 12 bits, and each sample takes 2 bytes of a memory of 2 MB (2 million bytes). Find the number of levels. How many days does the memory last, and how many days with one sample per second?", [
        ["Variables", T("$n = 12$, $T_s = 5$ s, 1 day = 86 400 s")],
        ["Equation", "\\cH{L} = 2^{\\,\\cH{n}}, \\quad N = \\dfrac{\\text{memory}}{2\\ \\text{bytes}}, \\quad \\cT{T} = N\\,\\cT{T_s}"],
        ["Substitute", "N = \\dfrac{2 \\times 10^6}{2} = 10^6, \\quad \\cT{T} = 10^6 \\times \\cT{5}\\ \\text{s}"],
        ["Calculate", "\\cH{L} = 4096, \\;\\; \\dfrac{5 \\times 10^6}{86\\,400} = \\cT{57.9}, \\;\\; \\dfrac{57.9}{5} = \\cT{11.6}"],
        ["ans", T("4096 levels, 57.9 days. With one sample per second: 11.6 days")],
      ], plot({ h: 300, x: [0, 24], y: [50, 82], xaxis: "bottom", xticks: [0, 8, 16, 24], yticks: [50, 60, 70, 80], xlabel: "hour", ylabel: "oil temperature (°C)", pad: { l: 52, r: 74, t: 34, b: 42 }, curves: [{ f: (t) => 64 + 9 * sin(TAU * (t - 9) / 24) + 2 * sin(TAU * t / 7), cls: "s0" }] }), { gap: 12 }),

      practice(P1, "Practice: a converter without a data sheet", "The data sheet of a converter is lost. A technician finds that it takes one sample every 25 µs and sends 480 kb/s to a computer. How many bits per sample and how many levels does it have? A better converter has four times as many levels and the same sampling rate. How many bits per second must its cable carry?", [
        ["Variables", T("$T_s = 25$ µs, 480 000 bits per second")],
        ["Equation", "\\cT{f_s} = \\dfrac{1}{\\cT{T_s}}, \\;\\; \\cT{f_s}\\,\\cH{n} = \\text{bits per second}, \\;\\; \\cH{L} = 2^{\\,\\cH{n}}"],
        ["Substitute", "\\cT{f_s} = \\dfrac{10^6}{25} = \\cT{40\\,000}, \\quad \\cH{n} = \\dfrac{480\\,000}{40\\,000} = \\cH{12}"],
        ["Better one", "\\cH{L} = 4 \\times 2^{12} = 2^{14}\\text{:} \\;\\; 40\\,000 \\times \\cH{14} = 560\\,000"],
        ["ans", T("12 bits and 4096 levels. The better one: 14 bits, 560 kb/s")],
      ], (() => {
        const x = (t) => 2.6 + 1.5 * sin(TAU * t / 190 + 0.4) + 0.5 * sin(TAU * t / 70);
        return plot({ h: 300, x: [0, 212], y: [0, 5.6], xticks: [0, 100, 200], yticks: [], xlabel: "$t$ (µs)", ylabel: "input and samples", pad: { l: 24, r: 88, t: 34, b: 42 }, curves: [dashed(x)], stems: [stems(x, 0, 25, 9, "0")] });
      })(), { gap: 12 }),

      /* ---------------- 2. Sampling ---------------- */
      divider(P2, { x: [-4.2, 4.2], y: [0, 1.3], xaxis: "bottom", yaxis: "zero", curves: copies(2.8, -4.2, 4.2) }),

      concept(P2, "Ideal sampling", [
        T("<b>Ideal sampling</b> multiplies the signal by a train of impulses, one impulse every $T_s$."),
        KEY("x_s(t) = \\textstyle\\sum_i \\cH{x(iT_s)}\\,\\delta(t - \\cT{iT_s})"),
        DEF([
          ["$x(t)$", 0, "The signal", "It has a value at every instant."],
          ["$\\delta(t)$", 0, "An impulse", "A pulse with the width 0 and the area 1"],
          ["$i$", 1, "Number of the sample", "$i = 0, 1, 2, \\dots$ Sample $i$ is taken at $t = iT_s$."],
          ["$x_s(t)$", 2, "The sampled signal", "Each impulse has the area of its sample, $x(iT_s)$."],
        ], { gap: 12 }),
      ], [
        mini(164, { y: [0, 1.5], curves: [{ f: wave, cls: "s0" }], labels: [[0.1, 1.55, "$x(t)$", "tl"]] }),
        mini(164, { y: [0, 1.7], stems: [stems(() => 1, 0.2, 0.4, 10, "1", true)], labels: [[0.1, 1.78, "impulses, $T_s$ apart", "tl", "c1"]] }),
        mini(164, { y: [0, 1.5], curves: [dashed(wave)], stems: [stems(wave, 0.2, 0.4, 10, "2", true)], labels: [[0.1, 1.55, "$x_s(t)$: their product", "tl", "c2"]] }),
      ]),

      concept(P2, "Sampling makes copies of the spectrum", [
        FL([
          ["Lines", T("The impulse train repeats every $T_s$. So it has lines at 0, $f_s$, $2f_s$ and so on."), "\\text{DC} = \\dfrac{\\text{area of one impulse}}{\\text{period}} = \\dfrac{1}{\\cT{T_s}} = \\cT{f_s}"],
          ["Height", T("Each cosine is 1 at every impulse. So the average of the product is also $f_s$, and the amplitude of the cosine is double: $2f_s$.")],
          ["Shift", T("A cosine at $kf_s$ moves $X(f)$ to $\\pm kf_s$, and each side gets one half: $f_s$ times $X(f)$.")],
        ], { labelw: 80, gap: 14, frag: false }),
        KEY("X_s(f) = \\cT{f_s}\\,\\textstyle\\sum_k X(f - \\cS{kf_s}), \\qquad \\cS{k} = 0, \\pm1, \\pm2, \\dots", { tone: "ans" }),
        T("$X(f)$: spectrum of the signal. $k$: number of the copy."), SP(2),
      ], [
        mini(156, { x: [-5, 5], y: [0, 1.4], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 18, b: 38 }, xticks: [[-1, "$-W$"], [1, "$W$"]], curves: copies(99, -5, 5), labels: [[1.2, 1.1, "$X(f)$", "l", "c2"]] }),
        mini(156, { x: [-5, 5], y: [0, 1.75], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 18, b: 38 }, xticks: [[-3, "$-f_s$"], [0, "0"], [3, "$f_s$"]], stems: [{ x: [-3, 0, 3], y: [1, 1, 1], cls: "1", arrow: true }], labels: [[0.3, 1.5, "impulse train", "l", "c1"]] }),
        mini(156, { x: [-5, 5], y: [0, 1.4], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 18, b: 38 }, xticks: [[-3, "$-f_s$"], [0, "0"], [3, "$f_s$"]], curves: copies(3, -5, 5), labels: [[0.95, 1.2, "$X_s(f)$", "l", "c2"]] }),
      ]),

      { kind: "visual", part: P2, title: "The sampling rate moves the copies",
        blocks: [
          T("Top: a signal with frequencies up to $W = 1$ kHz, and its samples. Bottom: the spectrum at $f = 0$ and its copies. On the website, the slider changes $f_s$. Below 2 kHz, the copies overlap."),
          W("sampSpec", { fs: 3 }),
        ] },

      concept(P2, "The sampling theorem", [
        T("<b>Sampling theorem:</b> a signal with no frequency above $W$ can be recovered exactly from its samples if $f_s > 2W$."),
        FL([
          ["Copy 0", T("The spectrum of the signal ends at $W$.")],
          ["Copy 1", T("It starts at $f_s - W$. This must be above $W$.")],
          ["ans", T("$f_s - W > W$, so $f_s > 2W$")],
        ], { labelw: 100, gap: 10, frag: false }),
        DEF([
          ["$2W$", 1, "Nyquist rate", "The sampling rate must be above this limit."],
          ["$\\tfrac{1}{2W}$", 1, "Nyquist interval", "The interval $T_s$ must be below this limit."],
          ["gap", 1, "Guard band: $f_s - 2W$", "The gap between two copies, for a real filter"],
        ], { gap: 8, style: { marginTop: "6px" } }),
      ], [[3, "$f_s = 3W$: a gap"], [2, "$f_s = 2W$: they touch"], [1.5, "$f_s = 1.5W$: they overlap"]].map(([fs, name]) =>
        mini(166, { x: [-1.4, 4.6], y: [0, 1.75], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 14, b: 42 }, xticks: [[0, "0"], [1, "$W$"]].concat(fs > 1.5 ? [[fs, "$f_s$"]] : [[1.5, " &nbsp;$f_s$"]]), curves: copies(fs, -1.4, 4.6), labels: [[0.14, 1.85, name, "tl"]] }))),

      concept(P2, "Exactly two samples per period are not enough", DEF([
        ["1", 1, "$f_s = 2f$, samples at the peaks", "The samples show the full height of the sine, $+A$ and $-A$."],
        ["2", 1, "$f_s = 2f$, samples at the zeros", "It is the same sine, but the sampler starts later. All samples are 0, and the sine is lost."],
        ["3", 1, "$f_s = 2.5f$", "Now the samples move along the sine from period to period. The sine can be recovered, for every start time."],
      ], { rowh: 144, gap: 14 }), [[2, 0.25], [2, 0.5], [2.5, 0.1]].map(([fs, t0]) =>
        mini(149, { x: [0, 4], y: [-1.35, 1.35], curves: [dashed((t) => sin(TAU * t))], stems: fs === 2 && t0 === 0.5 ? [] : [stems((t) => sin(TAU * t), t0, 1 / fs, fs === 2 ? 8 : 10)], dots: fs === 2 && t0 === 0.5 ? dots(() => 0, 0.5, 0.5, 7, "fb s2") : [] })),
        { bottom: [T("So the rule is $f_s > 2W$, not $f_s = 2W$. Real systems are faster still: their filters need a gap.")] }),

      concept(P2, "Find the highest frequency first", DEF([
        ["+", 1, "Sum of cosines: the highest term", "300 Hz and 800 Hz: $W = 800$ Hz"],
        ["×", 1, "Product of cosines: add the frequencies", "$\\cos a\\cos b = ½\\cos(a - b) + ½\\cos(a + b)$<br>300 and 800 Hz: 500 Hz, and $W = 1100$ Hz"],
        ["$x^2$", 1, "Square of a cosine: two times the frequency", "$\\cos^2\\theta = ½ + ½\\cos 2\\theta$<br>300 Hz: DC and 600 Hz, $W = 600$ Hz"],
        ["∞", 1, "Square wave: harmonics without an end", "No $f_s$ is high enough. A low-pass filter must first remove the high harmonics."],
      ], { rowh: 118, gap: 12 }), (() => {
        const f = (ls, t) => mini(120, { x: [0, 1300], y: [0, 1.2], xlabel: "$f$ (Hz)", pad: { l: 10, r: 94, t: 12, b: 38 }, xticks: t, stems: [{ x: ls.map((l) => l[0]), y: ls.map((l) => l[1]), cls: "2", arrow: true }] });
        return [
          f([[300, 1], [800, 1]], [300, 800]),
          f([[500, 0.8], [1100, 0.8]], [500, 1100]),
          f([[0, 0.8], [600, 0.8]], [0, 600]),
          mini(120, { x: [0, 1300], y: [0, 1.2], xlabel: "$f$", pad: { l: 10, r: 94, t: 12, b: 38 }, xticks: [[100, "$f_0$"], [300, "$3f_0$"], [500, "$5f_0$"], [700, "$7f_0$"], [900, "$9f_0$"]], curves: range(1, 13, 2).map((n) => ({ f: (x) => (x > 100 * n ? 1.1 / n : 0), x: [100 * n, 100 * n + 1e-3], n: 2, cls: "s2" })) }),
        ];
      })()),

      example(P2, "Example: sampling an amplitude-modulated (AM) signal", "$x(t) = [5 + 4\\cos(600\\pi t)]\\cos(2400\\pi t)$ V", "the Nyquist rate and the Nyquist interval", [
        ["Variables", T("Message: $600\\pi/2\\pi = 300$ Hz<br>Carrier: $2400\\pi/2\\pi = 1200$ Hz")],
        ["Equation", rule("\\cos a\\cos b = \\tfrac{1}{2}[\\cos(a{-}b){+}\\cos(a{+}b)]"), "\\cT{f_s} > \\cT{2W}, \\qquad \\cT{T_s} < \\dfrac{1}{\\cT{2W}}"],
        ["Substitute", "x = 5\\cos(2\\pi \\cdot \\cT{1200}t)", "\\quad +\\ 2\\cos(2\\pi \\cdot \\cT{900}t) + 2\\cos(2\\pi \\cdot \\cT{1500}t)"],
        ["Calculate", "\\cT{2W} = 2 \\times 1500\\ \\text{Hz}, \\quad \\dfrac{1}{3000\\ \\text{Hz}} = 333\\ \\text{µs}"],
        ["ans", T("3 kHz and 333 µs. $W$ is the upper sideband, not the carrier.")],
      ], [
        plot({ h: 196, x: [0, 7], y: [-11, 14], xticks: [0, 2, 4, 6], yticks: [[-9, "−9"], 0, 9], xlabel: "$t$ (ms)", ylabel: "$x(t)$ (V)", pad: { l: 44, r: 88, t: 24, b: 42 }, curves: [{ f: (t) => (5 + 4 * cos(0.6 * PI * t)) * cos(2.4 * PI * t), cls: "s0", n: 1400 }] }),
        lineFig([[900, 2, "2"], [1200, 5, "5"], [1500, 2, "2"]], { h: 206, x: [600, 1800], name: "Amplitude (V)" }),
      ], { gap: 11, show: [[1, 3]] }),

      example(P2, "Example: the filter of a music player", "Music has frequencies up to <b class='c1'>20 kHz</b>. An audio CD uses <b class='c1'>44.1 kSa/s</b>, and a studio <b class='c1'>88.2 kSa/s</b>.", "the gap for the filter in both cases", [
        ["Variables", T("$W = 20$ kHz, $f_s = 44.1$ or 88.2 kHz")],
        ["Equation", T("The gap is from $W$ to $f_s - W$:"), "\\text{gap} = \\cT{(f_s - W)} - \\cT{W} = \\cT{f_s - 2W}"],
        ["Substitute", "\\cT{44.1 - 2 \\times 20}, \\qquad \\cT{88.2 - 2 \\times 20}"],
        ["Calculate", "\\cT{4.1}\\ \\text{kHz}, \\qquad \\cT{48.2}\\ \\text{kHz}"],
        ["ans", T("4.1 kHz or 48.2 kHz: a simpler filter, but double the memory")],
      ], [[44.1, [20, 44.1]], [88.2, [20, 88.2]]].map(([fs, t]) => plot({ h: 188, x: [0, 100], y: [0, 1.55], xticks: t, yticks: [], grid: false, xlabel: "$f$ (kHz)", pad: { l: 14, r: 100, t: 22, b: 42 },
        curves: range(0, 2, 1).map((k) => ({ f: (f) => spec((f - k * fs) / 20), x: [Math.max(0, k * fs - 20.01), Math.min(100, k * fs + 20.01)], n: 500, cls: k ? "s4" : "s2", fill: k ? "f4" : "f2" })).filter((c) => c.x[0] < 100), spans: [[20, fs - 20, 0.75, "3", ""]], labels: [[fs / 2, 1.5, "gap " + (fs === 44.1 ? "4.1" : "48.2"), "t", "c3"]] })), { gap: 12, show: [[0, 4], [1, 4]] }),

      example(P2, "Example: the harmonics of a factory", "A meter shows the harmonics of <b class='c1'>50 Hz</b> up to number <b class='c1'>50</b>. It can take 64, 128 or 256 samples per cycle.", "the lowest usable $f_s$", [
        ["Variables", T("$f_0 = 50$ Hz, harmonics 1 to 50")],
        ["Equation", "\\cT{W} = 50 f_0, \\quad \\text{per cycle: } \\dfrac{\\cT{f_s}}{f_0} > \\dfrac{\\cT{2W}}{f_0}"],
        ["Substitute", "\\cT{W} = 50 \\times 50 = \\cT{2500}, \\quad \\dfrac{2 \\times 2500}{50} = 100"],
        ["Calculate", T("64 is too few, 128 is enough."), "\\cT{f_s} = 128 \\times 50 = \\cT{6400}\\ \\text{Sa/s}"],
        ["ans", T("6400 Sa/s. The gap for the filter is $6400 - 5000 = 1400$ Hz.")],
      ], plot({ x: [0, 41.2], y: [-1.6, 2], xticks: [0, 20, 40], yticks: [], xlabel: "$t$ (ms)", ylabel: "current of a rectifier", pad: { l: 14, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => { const p = ((t / 20) % 1 + 1) % 1; return p > 1 / 12 && p < 5 / 12 ? 1 : p > 7 / 12 && p < 11 / 12 ? -1 : 0; }, cls: "s0", n: 2400 }] }), { gap: 13 }),

      practice(P2, "Practice: an energy meter", "The voltage at a machine is $325\\cos(100\\pi t)$ V, and its current is $10\\cos(100\\pi t) + 4\\cos(300\\pi t)$ A. An energy meter multiplies the two and then samples the power. Which frequencies does the power have? How fast must the meter sample, and how long may the time between two samples be?", [
        ["Variables", T("Voltage: 50 Hz. Current: 50 and 150 Hz.")],
        ["Equation", "\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta, \\qquad \\cT{f_s > 2W}", "\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"],
        ["Substitute", T("50 × 50 Hz: DC and 100 Hz<br>50 × 150 Hz: 100 Hz and 200 Hz")],
        ["Calculate", "\\cT{f_s > 2 \\times 200} = \\cT{400}, \\quad \\cT{T_s} < \\tfrac{1}{400}\\ \\text{s} = \\cT{2.5}\\ \\text{ms}"],
        ["ans", T("DC, 100 and 200 Hz. More than 400 Sa/s, and less than 2.5 ms")],
      ], plot({ h: 300, x: [0, 42], y: [-2.1, 2.8], xticks: [0, 20, 40], yticks: [], xlabel: "$t$ (ms)", ylabel: "voltage (dashed), current", pad: { l: 14, r: 88, t: 34, b: 42 }, curves: [dashed((t) => 1.7 * cos(0.1 * PI * t)), { f: (t) => 1.1 * cos(0.1 * PI * t) + 0.44 * cos(0.3 * PI * t), cls: "s0", n: 1200 }] }), { gap: 6 }),

      practice(P2, "Practice: the vibration of a gearbox", "A damaged gearbox vibrates as $x(t) = 6\\cos(200\\pi t)\\cos(3000\\pi t)$ mm/s. A logger can take 2000, 3000, 5000 or 10 000 samples per second with 16 bits. Which is the lowest setting that keeps the signal? How wide is the gap for the filter, and how many megabytes does one hour need?", [
        ["Variables", T("100 and 1500 Hz, $n = 16$, $T = 3600$ s")],
        ["Equation", "\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)", "\\cT{f_s > 2W}, \\qquad \\text{bits} = \\cT{f_sT}\\,\\cH{n}"],
        ["Substitute", "\\cT{W} = 1500 + 100 = \\cT{1600}, \\;\\; \\cT{2W = 3200}\\ \\text{Hz}", "\\text{gap} = \\cT{5000 - 3200 = 1800}\\ \\text{Hz}"],
        ["Calculate", "\\cT{5000 \\times 3600} \\times \\cH{16} = 288 \\times 10^6\\ \\text{bits}"],
        ["ans", T("5000 Sa/s (3000 is too low), a gap of 1800 Hz, $288/8 = 36$ MB")],
      ], plot({ h: 300, x: [0, 11], y: [-7.5, 9.5], xticks: [0, 5, 10], yticks: [[-6, "−6"], 0, 6], xlabel: "$t$ (ms)", ylabel: "$x(t)$ (mm/s)", pad: { l: 44, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 6 * cos(0.2 * PI * t) * cos(3 * PI * t), cls: "s0", n: 1600 }] }), { gap: 10 }),

      practice(P2, "Practice: a microphone that finds corona", "Corona on a 115 kV line makes ultrasound. An inspector records it with a microphone that gives frequencies up to 42 kHz. The filter of the recorder needs a gap of at least 10 kHz between the signal and its first copy. The inspector can buy a recorder with 88.2 kSa/s or one with 96 kSa/s. Which one is right, and what is wrong with the other one?", [
        ["Variables", T("$W = 42$ kHz, gap at least 10 kHz")],
        ["Equation", "\\text{gap} = \\cT{f_s - 2W}"],
        ["Substitute", "\\cT{88.2 - 2 \\times 42}, \\qquad \\cT{96 - 2 \\times 42}"],
        ["Calculate", "\\cT{4.2}\\ \\text{kHz}, \\qquad \\cT{12}\\ \\text{kHz}"],
        ["ans", T("96 kSa/s. The other rate is also above 84 kHz, but its gap is too small for the filter.")],
      ], plot({ h: 290, x: [0, 100], y: [0, 1.5], xticks: [0, 42], yticks: [], grid: false, xlabel: "$f$ (kHz)", ylabel: "spectrum of the microphone", pad: { l: 14, r: 100, t: 34, b: 42 }, curves: [{ f: (f) => (f < 42 ? 0.25 + 0.75 * exp(-Math.pow((f - 39.5) / 2.6, 2)) : 0), cls: "s0", n: 1600 }] }), { gap: 14 }),

      /* ---------------- 3. Aliasing ---------------- */
      divider(P3, { x: [0, 4], y: [-1.4, 1.4], curves: [{ f: (t) => cos(TAU * 1.75 * t), cls: "sd pl-thin", n: 1200 }, { f: (t) => cos(TAU * 0.25 * t), cls: "s2" }], dots: dots((t) => cos(TAU * 0.25 * t), 0, 0.5, 9, "f2 s2") }),

      concept(P3, "Different frequencies, the same samples", DEF([
        ["1", 1, "A tone of 1 kHz", "8 samples in each period: the samples show the sine well."],
        ["7", 1, "A tone of 7 kHz", "Only 1.14 samples in each period. The samples are the same as those of 1 kHz."],
        ["9", 1, "A tone of 9 kHz", "Again the same samples. Nobody can tell from the samples which tone it was."],
      ], { rowh: 137, gap: 14 }), [1, 7, 9].map((f) =>
        mini(143, { x: [0, 1.06], y: [-1.35, 1.35], curves: (f > 1 ? [{ f: (t) => cos(TAU * f * t), cls: "sd pl-thin", n: 1200 }] : []).concat({ f: (t) => cos(TAU * t), cls: f > 1 ? "s2 pl-dash" : "s2" }), dots: dots((t) => cos(TAU * f * t), 0, 0.125, 9, "f2 s2") })),
        { top: [T("Three cosines are sampled at $f_s = 8$ kHz, one after the other.")],
          bottom: [T("This is <b>aliasing</b>: a frequency above $f_s/2$ appears as a lower frequency, its <b>alias</b>.")] }),

      concept(P3, "The formula for the alias", [
        FL([
          ["Sample", T("Sample $i$ is taken at $t = i/f_s$:"), "\\cos(2\\pi\\cT{f}t) = \\cos\\!\\left(2\\pi i\\,\\dfrac{\\cT{f}}{\\cT{f_s}}\\right)"],
          ["Turn", T("Take away $k \\times i$ full turns. The value is the same:"), "\\cos\\!\\left(2\\pi i\\,\\dfrac{\\cT{f}}{\\cT{f_s}} - 2\\pi\\,\\cS{k}i\\right) = \\cos\\!\\left(2\\pi i\\,\\dfrac{\\cT{f} - \\cS{k}\\cT{f_s}}{\\cT{f_s}}\\right)"],
          ["Sign", T("$\\cos(-\\theta) = \\cos\\theta$: a minus sign changes nothing.")],
        ], { labelw: 92, gap: 12, frag: false }),
        KEY("\\cT{f_a} = |\\cT{f} - \\cS{k}\\cT{f_s}|", { tone: "ans" }),
        T("$f_a$ is the alias, and $k$ is the whole number nearest to $f/f_s$. So $f_a$ is never above $f_s/2$, the <b>folding frequency</b>."), SP(2),
      ], [
        plot({ h: 330, x: [0, 18], y: [0, 5.4], xticks: [4, 8, 12, 16], yticks: [4], xlabel: "$f$ (kHz)", ylabel: "$f_a$ (kHz), for $f_s = 8$ kHz", pad: { l: 34, r: 100, t: 34, b: 42 }, curves: [{ f: (f) => abs(f - 8 * Math.round(f / 8)), cls: "s1", n: 1801 }], hlines: [[1, "sd pl-dash"]], dots: [1, 7, 9].map((f) => [f, 1, "f2 s2"]) }),
        M(["7\\ \\text{kHz}: \\;\\; |7 - \\cS{1} \\times 8| = \\cT{1}\\ \\text{kHz}", "9\\ \\text{kHz}: \\;\\; |9 - \\cS{1} \\times 8| = \\cT{1}\\ \\text{kHz}", "14\\ \\text{kHz}: \\;\\; |14 - \\cS{2} \\times 8| = \\cT{2}\\ \\text{kHz}"], { style: { paddingLeft: "20px" } }),
      ]),

      concept(P3, "Aliasing in the spectrum", DEF([
        ["1", 2, "Before the sampler", "A tone of 7 kHz has one line at 7 kHz and one at −7 kHz."],
        ["2", 4, "After the sampler, $f_s = 8$ kHz", "Copy 1 has its lines at $8 - 7 = 1$ kHz and $8 + 7 = 15$ kHz. Copy −1 gives −1 kHz, and copy 2 gives $16 - 7 = 9$ kHz."],
        ["3", 3, "After a low-pass filter at $f_s/2 = 4$ kHz", "Only 1 kHz passes. The output is a tone that was never in the signal."],
      ], { rowh: 146, gap: 14 }), (() => {
        const ax = { x: [-8.6, 17], y: [0, 1.35], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 14, b: 38 } };
        const s = (fs, cls) => ({ x: fs, y: fs.map(() => 1), cls, arrow: true });
        return [
          mini(151, Object.assign({ xticks: [-7, 0, 7], stems: [s([-7, 7], "2")] }, ax)),
          mini(151, Object.assign({ xticks: [-7, -1, 1, 7, 9, 15], stems: [s([-7, 7], "2"), s([-1, 1, 9, 15], "4")], labels: [[15, 1.02, "copy 1", "b", "c4"]] }, ax)),
          mini(151, Object.assign({ xticks: [-4, 1, 4], stems: [s([-1, 1], "2")], curves: [{ f: (f) => (abs(f) < 4 ? 1.2 : 0), cls: "s3 pl-dash", n: 2400 }], labels: [[4.5, 1, "filter", "l", "c3"]] }, ax)),
        ];
      })()),

      { kind: "visual", part: P3, title: "The alias of a tone at every frequency",
        blocks: [
          T("Left, for $f_s = 10$ kHz: a tone of 7 kHz (thin), its samples, and the tone of 3 kHz that has the same samples. Right: the alias against the true frequency. On the website, the slider changes $f$."),
          W("aliasSine", { f: 7 }),
        ] },

      concept(P3, "A wheel in a film", DEF([
        ["26", 1, "The wheel turns 26 times per second", "$26/24 \\times 360^\\circ = 390^\\circ$ between two pictures. This looks like 30°: it seems to turn slowly."],
        ["24", 1, "24 times per second", "It makes one full turn between two pictures. It seems to stand still."],
        ["22", 1, "22 times per second", "$22/24 \\times 360^\\circ = 330^\\circ$. This looks like −30°: it seems to turn backwards."],
      ], { rowh: 126, gap: 14 }), [30, 0, -30].map((deg) => W("wheels", { w: FW, h: 131, deg })),
        { top: [T("A film camera is a sampler with 24 pictures per second. The figures show five of them.")],
          bottom: [T("Seen speed: $f - kf_s$. With $k = 1$, it is $26 - 24 = 2$, 0 and $22 - 24 = -2$ turns per second.")] }),

      concept(P3, "The anti-aliasing filter", [
        T("The <b>anti-aliasing filter</b> is a low-pass filter <b>before</b> the sampler. Without it, a disturbance at 5.6 kHz folds to $8 - 5.6 = 2.4$ kHz, into the speech, and no filter can remove it later."),
        DEF([
          ["pass", 3, "From 0 to $W$", "The signal must not change.<br>Telephone speech: $W = 3.4$ kHz"],
          ["stop", 3, "Everything above $f_s - W$", "The frequency $f_s - W$ folds to $W$, the edge of the signal. With 8 kSa/s: $8 - 3.4 = 4.6$ kHz"],
          ["gap", 1, "From $W$ to $f_s - W$", "The slope of the filter: $4.6 - 3.4 = 1.2$ kHz. A higher $f_s$ makes it wider, and the filter simpler."],
        ], { gap: 12 }),
      ], (() => {
        const ax = { x: [0, 8.4], y: [0, 1.6], xlabel: "$f$", pad: { l: 10, r: 40, t: 14, b: 42 } }, sp = { f: (f) => spec(f / 3.4), x: [0, 3.42], cls: "s2", fill: "f2" };
        const H = { f: (f) => 1.15 * Math.max(0, Math.min(1, (4.6 - f) / 1.2)), cls: "s3 pl-dash" };
        const st = (f, y) => ({ x: [f], y: [y], cls: "4", arrow: true });
        return [
          mini(162, Object.assign({ xticks: [[3.4, "$W$"], [5.6, "5.6"]], curves: [sp], stems: [st(5.6, 0.95)], labels: [[4.2, 1.62, "a disturbance", "tl", "c4"]] }, ax)),
          mini(162, Object.assign({ xticks: [[2.4, "2.4"], [3.4, "$W$"], [8, "$f_s$"]], curves: [sp], stems: [st(2.4, 1.2)], labels: [[3.7, 1.62, "without the filter", "tl", "c4"]] }, ax)),
          mini(162, Object.assign({ xticks: [[3.4, "$W$"], [4.6, "4.6"], [8, "$f_s$"]], curves: [sp, H], labels: [[3.7, 1.62, "with the filter", "tl", "c3"]] }, ax)),
        ];
      })()),

      concept(P3, "Sampling in a protection relay", DEF([
        ["$f_s$", 1, "20 samples per cycle of 50 Hz", "$f_s = 20 \\times 50 = 1000$ Sa/s, so the folding frequency is 500 Hz."],
        ["950", 4, "Harmonic 19 of a rectifier: 950 Hz", "Its alias is $|950 - 1000| = 50$ Hz. The relay adds it to the 50 Hz voltage, and the result is wrong."],
        ["filter", 3, "The low-pass filter", "It makes 950 Hz small before the sampler."],
      ], { rowh: 124, gap: 12 }), plot({ h: 376, x: [0, 20.6], y: [-1.35, 1.75], xticks: [0, 10, 20], yticks: [], xlabel: "$t$ (ms)", ylabel: "950 Hz and its samples", pad: { l: 14, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => cos(TAU * 0.95 * t), cls: "sd pl-thin", n: 2000 }, { f: (t) => cos(TAU * 0.05 * t), cls: "s2" }], dots: dots((t) => cos(TAU * 0.95 * t), 0, 1, 21, "f2 s2") }),
        { top: [W("chain", { w: 1120, h: 72, blocks: [["Transformer", "", ""], ["Low-pass filter", "", ""], ["Sampler", "", ""], ["Quantizer", "", ""], ["Processor", "", ""]] })] }),

      example(P3, "Example: three tones through a sampler", "$x(t) = 5\\cos(2\\pi \\cdot 2000t) + 3\\cos(2\\pi \\cdot 7000t) + \\cos(2\\pi \\cdot 13\\,000t)$ V. The sampler takes <b class='c1'>10 kSa/s</b>. An ideal low-pass filter at <b class='c1'>5 kHz</b> follows.", "the output $y(t)$", [
        ["Variables", T("Tones at 2, 7 and 13 kHz: 5, 3 and 1 V")],
        ["Equation", "\\cT{f_a} = |\\cT{f} - \\cS{k}\\cT{f_s}|, \\qquad \\cS{k} \\;\\text{nearest to}\\; \\cT{f/f_s}"],
        ["Substitute", "\\cT{|7 - \\cS{1} \\times 10| = 3}, \\qquad \\cT{|13 - \\cS{1} \\times 10| = 3}", T("2 kHz is below 5 kHz: no alias.")],
        ["Calculate", T("Both aliases are cosines at 3 kHz: $3 + 1 = 4$ V")],
        ["ans", T("$5\\cos(2\\pi \\cdot 2000t)$ $+\\ 4\\cos(2\\pi \\cdot 3000t)$ V")],
      ], [
        lineFig([[2, 5, "5"], [7, 3, "3"], [13, 1, "1"]], { h: 196, x: [0, 14.5], unit: "kHz", name: "Input (V)", more: { vlines: [[5, "s3 pl-dash"]] } }),
        lineFig([[2, 5, "5"], [3, 4, "4", "4"]], { h: 196, x: [0, 14.5], unit: "kHz", name: "Output (V)", max: 5, more: { vlines: [[5, "s3 pl-dash"]] } }),
      ], { gap: 16, show: [[1, 4]] }),

      example(P3, "Example: the error of a relay", "<b class='c2'>100 V</b> at <b class='c1'>50 Hz</b> and <b class='c2'>5 V</b> at <b class='c1'>950 Hz</b>. The relay takes <b class='c1'>1000 Sa/s</b>. An RC filter has the cutoff <b class='c1'>200 Hz</b>.", "the largest error", [
        ["Variables", T("950 Hz folds to $|950 - 1000| = 50$ Hz.")],
        ["Equation", rule("\\text{gain of an RC low-pass filter}"), "|H(f)| = 1/\\sqrt{1 + (\\cT{f}/\\cT{f_{\\text{cut}}})^2}"],
        ["Substitute", "|H(950)| = 1/\\sqrt{1 + (950/200)^2} = 0.206", "|H(50)| = 1/\\sqrt{1 + (50/200)^2} = 0.970"],
        ["Calculate", "\\cH{5} \\times 0.206 = \\cH{1.03}\\ \\text{V}, \\;\\; \\cH{100} \\times 0.970 = \\cH{97}\\ \\text{V}"],
        ["ans", T("$1.03/97 = 1.1$%. Without the filter, it is $5/100 = 5$%.")],
      ], plot({ h: 320, x: [0, 1100], y: [0, 1.4], xticks: [200, 500, 950], yticks: [[1, "1"]], grid: false, xlabel: "$f$ (Hz)", ylabel: "gain of the filter", pad: { l: 34, r: 88, t: 34, b: 42 }, curves: [{ f: (f) => 1 / Math.hypot(1, f / 200), cls: "s3" }], vlines: [[500, "s1 pl-dash"]], dots: [[50, 0.97, "f2 s2"], [950, 0.206, "f2 s2"]], labels: [[80, 1.0, "0.970", "bl", "c2"], [940, 0.25, "0.206", "b", "c2"]] }), { gap: 15, show: [[0, 3]] }),

      practice(P3, "Practice: a grinding machine under a lamp", "A fluorescent lamp on 50 Hz mains becomes bright and dark 100 times per second. Under this lamp, the shaft of a grinding machine with one mark turns at 5880 turns per minute. How fast, and in which direction, does the mark seem to turn? At which speed near this one does the shaft seem to stand still? Why is this dangerous?", [
        ["Variables", T("$f = 5880/60 = 98$ per second, $f_s = 100$")],
        ["Equation", "\\text{seen speed} = \\cT{f} - \\cS{k}\\cT{f_s}, \\qquad \\cS{k} = 1"],
        ["Calculate", "\\cT{98} - \\cS{1} \\times \\cT{100} = -2\\ \\text{turns per second}"],
        ["Still", "\\cT{f} = \\cT{f_s}: \\quad 100 \\times 60 = 6000\\ \\text{per minute}"],
        ["ans", T("2 turns per second, backwards. At 6000 per minute it seems to stand still, and a worker may touch it.")],
      ], W("fnplot", { w: FW, h: 270, x: [0, 41], y: [0, 1.5], xaxis: "bottom", xticks: [0, 10, 20, 30, 40], yticks: [], grid: false, xlabel: "$t$ (ms)", ylabel: "light of the lamp", xlabelAnchor: "bl", pad: { l: 14, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 0.12 + 0.9 * sin(0.1 * PI * t) ** 2, cls: "s0" }] }), { gap: 12 }),

      practice(P3, "Practice: a current that does not exist", "An engineer records the current of a motor drive with 3900 samples per second. The record shows 100 Hz, but the motor has no such current. The transistors of the drive switch 4000 times per second, which gives a current of 4 kHz. Explain the 100 Hz, and give two remedies.", [
        ["Variables", T("$f = 4000$ Hz, $f_s = 3900$ Sa/s")],
        ["Equation", "\\cT{f_a} = |\\cT{f} - \\cS{k}\\cT{f_s}|"],
        ["Substitute", "\\cT{f_a} = |\\cT{4000} - \\cS{1} \\times \\cT{3900}| = \\cT{100}\\ \\text{Hz}"],
        ["Remedy 1", T("A low-pass filter before the sampler")],
        ["Remedy 2", T("$f_s$ above $2 \\times 4000 = 8000$ Sa/s")],
        ["ans", T("The 100 Hz is the alias of the 4 kHz current.")],
      ], plot({ h: 300, x: [0, 22], y: [-1.6, 2], xticks: [0, 10, 20], yticks: [], xlabel: "$t$ (ms)", ylabel: "the record", pad: { l: 14, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => sin(0.1 * PI * t) + 0.3 * cos(0.2 * PI * t), cls: "s0" }] }), { gap: 9 }),

      practice(P3, "Practice: a test of a converter", "To test a converter, an engineer gives it the voltage $x(t) = 6\\cos(2000\\pi t)\\cos(9000\\pi t)$ V. The converter takes 8000 samples per second and has no filter at its input. An ideal low-pass filter with the cutoff 4 kHz makes a voltage from the samples again. Which voltage does the engineer see, and which part of it is wrong?", [
        ["Variables", T("1000 Hz and 4500 Hz, $f_s = 8000$ Sa/s")],
        ["Equation", "\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)", "\\cT{f_a} = |\\cT{f} - \\cS{k}\\cT{f_s}|"],
        ["Substitute", "x = 3\\cos(2\\pi \\cdot \\cT{3500}t) + 3\\cos(2\\pi \\cdot \\cT{5500}t)", "\\cT{5500} \\;\\text{gives}\\; |\\cT{5500} - \\cT{8000}| = \\cT{2500}\\ \\text{Hz}"],
        ["ans", T("$3\\cos(7000\\pi t) + 3\\cos(5000\\pi t)$ V. The part at 2500 Hz is wrong.")],
      ], plot({ h: 290, x: [0, 2.1], y: [-7.5, 9.5], xticks: [0, 1, 2], yticks: [[-6, "−6"], 0, 6], xlabel: "$t$ (ms)", ylabel: "$x(t)$ (V)", pad: { l: 44, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 6 * cos(2 * PI * t) * cos(9 * PI * t), cls: "s0", n: 1400 }] }), { gap: 10 }),

      practice(P3, "Practice: the sampling rate of a power-quality meter", "A power-quality meter must show the harmonics of 50 Hz up to number 40. Its anti-aliasing filter passes everything up to 2 kHz and stops everything above 3.5 kHz. The meter can take 64, 128 or 256 samples per cycle. Which setting is the lowest that keeps the band up to 2 kHz clean? Why are 5000 samples per second not enough?", [
        ["Variables", T("$W = 40 \\times 50 = 2000$, $f_{\\text{stop}} = 3500$ Hz")],
        ["Equation", T("What folds to $W$ must be stopped:"), "\\cT{f_s - W} \\ge \\cT{f_{\\text{stop}}} \\;\\Rightarrow\\; \\cT{f_s} \\ge \\cT{W + f_{\\text{stop}}}"],
        ["Substitute", "\\cT{f_s} \\ge 2000 + 3500 = \\cT{5500}", "64 \\times 50 = 3200, \\qquad 128 \\times 50 = \\cT{6400}"],
        ["ans", T("128 per cycle. With 5000 Sa/s, 3.2 kHz passes in part and folds to 1.8 kHz.")],
      ], plot({ h: 270, x: [0, 5.2], y: [0, 1.5], xticks: [0, 2, [3.5, "3.5"]], yticks: [], grid: false, xlabel: "$f$ (kHz)", ylabel: "gain of the filter", pad: { l: 14, r: 100, t: 34, b: 42 }, curves: [{ f: (f) => Math.max(0, Math.min(1, (3.5 - f) / 1.5)), cls: "s0" }] }), { gap: 10 }),

      selfStudy(practice(P3, "Practice: two recordings of one tone", "A sensor near a steam pipe gives one tone below 15 kHz. A recorder without an anti-aliasing filter takes 10 000 samples per second and shows 2 kHz. A second recording of the same tone with 9000 samples per second shows 1 kHz. Which frequency does the tone really have? Why is one recording not enough to find it?", [
        ["Variables", T("2 kHz at 10 kSa/s, 1 kHz at 9 kSa/s")],
        ["Equation", "\\cT{f_a} = |\\cT{f} - \\cS{k}\\cT{f_s}| \\;\\Rightarrow\\; \\cT{f} = \\cS{k}\\cT{f_s} \\pm \\cT{f_a}"],
        ["Recording 1", "\\cT{2}, \\quad 10 - 2 = \\cT{8}, \\quad 10 + 2 = \\cT{12}\\ \\text{kHz}"],
        ["Recording 2", "\\cT{1}, \\quad 9 - 1 = \\cT{8}, \\quad 9 + 1 = \\cT{10}\\ \\text{kHz}"],
        ["ans", T("8 kHz is in both lists. One recording leaves three possible answers.")],
      ], [["10 kSa/s", 2], ["9 kSa/s", 1]].map(([name, f]) => plot({ h: 160, x: [0, 5], y: [0, 1.6], xticks: [0, 1, 2, 3, 4, 5], yticks: [], grid: false, xlabel: "$f$ (kHz)", ylabel: "display, " + name, pad: { l: 14, r: 100, t: 30, b: 42 }, stems: [{ x: [f], y: [1], cls: "0", arrow: true }] })), { labelw: 150, gap: 12 })),

      /* ---------------- 4. Real samplers and reconstruction ---------------- */
      divider(P4, { y: [0, 1.3], xaxis: "bottom", curves: [dashed(wave), { f: flat(wave, 0.5, 0.25), x: [0, 3.99], cls: "s2", fill: "f2", n: 2400 }] }),

      concept(P4, "A low-pass filter rebuilds the signal", DEF([
        ["1", 4, "After the sampler", "The spectrum of the signal and its copies. All of them are $f_s$ times as high as $X(f)$."],
        ["2", 3, "The low-pass filter", "It passes everything below $f_s/2$ and stops the copies. Its gain $T_s = 1/f_s$ gives the old height again."],
        ["3", 2, "The output", "Only $X(f)$ is left. So the output is $x(t)$ itself, also between the samples."],
      ], { rowh: 134, gap: 14 }), (() => {
        const ax = { x: [-4.4, 4.4], y: [0, 1.4], yaxis: "zero", xlabel: "$f$", pad: { l: 10, r: 40, t: 14, b: 38 } };
        const box = { f: (f) => (abs(f) < 1.4 ? 1.2 : 0), cls: "s3", n: 2400 };
        return [
          mini(140, Object.assign({ xticks: [[-2.8, "$-f_s$"], [0, "0"], [2.8, "$f_s$"]], curves: copies(2.8, -4.4, 4.4), labels: [[0.9, 1.25, "$X_s(f)$", "l", "c2"]] }, ax)),
          mini(140, Object.assign({ xticks: [[-1.4, "$-f_s/2$"], [1.4, "$f_s/2$"]], curves: [Object.assign({ fill: "f3" }, box)], labels: [[1.55, 1.05, "gain $T_s$", "l", "c3"]] }, ax)),
          mini(140, Object.assign({ xticks: [[-1, "$-W$"], [1, "$W$"]], curves: copies(99, -4.4, 4.4), labels: [[1.1, 1, "$X(f)$", "l", "c2"]] }, ax)),
        ];
      })(), { top: [T("<b>Reconstruction</b> makes the continuous signal again from the samples.")],
        bottom: [T("A real filter is not so steep. Its slope needs the gap from $W$ to $f_s - W$.")] }),

      { kind: "visual", part: P4, title: "Each sample becomes a sinc pulse",
        blocks: [
          T("An ideal low-pass filter turns each impulse into a sinc pulse, because the spectrum of a sinc is a rectangle. Each pulse is 1 at its own sample and 0 at all other samples. So the sum goes through every sample."),
          KEY("x(t) = \\textstyle\\sum_i \\cH{x(iT_s)}\\;\\sinc\\!\\left(\\dfrac{t - \\cT{iT_s}}{\\cT{T_s}}\\right), \\qquad \\sinc(u) = \\dfrac{\\sin(\\pi u)}{\\pi u}"),
          W("sincRecon", { k: 9, h: 256 }),
        ] },

      concept(P4, "Ideal, natural and flat-top sampling", DEF([
        ["1", 2, "Ideal sampling: impulses", "The signal is multiplied by impulses with the width 0. The area of each impulse is the value of its sample. It exists only in calculations."],
        ["2", 2, "Natural sampling: a switch", "A switch closes for the time $\\tau$ in every $T_s$. While it is closed, the output follows the signal. So the tops of the pulses have the shape of $x(t)$."],
        ["3", 2, "Flat-top sampling: sample and hold", "A circuit takes one value at the start of each pulse and holds it for the time $\\tau$. So the tops are flat."],
      ], { rowh: 164, gap: 14 }), [
        mini(169, { y: [0, 1.3], curves: [dashed(wave)], stems: [stems(wave, 0, 0.5, 8, "2", true)] }),
        mini(169, { y: [0, 1.3], curves: [{ f: natural(wave, 0.5, 0.25), x: [0, 3.99], cls: "s2", fill: "f2", n: 2400 }, dashed(wave)], spans: [[1, 1.25, 0.25, 1, ""]], labels: [[1.27, 0.25, "$\\tau$", "l", "c1"]] }),
        mini(169, { y: [0, 1.3], curves: [{ f: flat(wave, 0.5, 0.25), x: [0, 3.99], cls: "s2", fill: "f2", n: 2400 }, dashed(wave)], spans: [[1, 1.25, 0.25, 1, ""]], labels: [[1.27, 0.25, "$\\tau$", "l", "c1"]] }),
      ]),

      concept(P4, "The sample-and-hold circuit", [
        FL([
          ["Sample", T("The switch closes for a very short time. The capacitor $C$ charges to the voltage $x(iT_s)$.")],
          ["Hold", T("The switch opens. The charge cannot flow away, so the voltage of the capacitor stays the same.")],
          ["Convert", T("The converter behind it rounds this constant voltage and writes its bits.")],
          ["Repeat", T("After $T_s$, the switch closes again and takes the next value.")],
        ], { labelw: 100, gap: 18, frag: false }),
        T("The amplifier with the gain 1 takes almost no current from the capacitor. Almost every analog-to-digital converter has this circuit at its input."),
      ], [
        W("holdCircuit", { w: FW, h: 190 }),
        plot({ h: 270, x: [0, 4], y: [0, 1.35], xticks: range(0, 4, 0.5).map((v, k) => [v, k === 0 ? "0" : k === 1 ? "$T_s$" : k === 2 ? "$2T_s$" : ""]), yticks: [], grid: false, xlabel: "$t$", ylabel: "voltage of $C$", pad: { l: 14, r: 50, t: 34, b: 42 }, curves: [dashed(wave), { f: flat(wave, 0.5, 0.5), x: [0, 3.999], cls: "s2", n: 2400 }], dots: dots(wave, 0, 0.5, 8, "f2 s2") }),
      ]),

      example(P4, "Example: why the voltage must be held", "A sine of <b class='c2'>5 V</b> and <b class='c1'>50 Hz</b> goes to a <b>12-bit</b> converter for <b class='c2'>−5 V to 5 V</b>. The converter needs <b class='c1'>20 µs</b> for one sample.", "the change in this time", [
        ["Variables", T("$A = 5$ V, $f = 50$ Hz, time 20 µs, $L = 2^{12} = 4096$")],
        ["Equation", rule("\\tfrac{d}{dt}A\\sin(2\\pi ft) = 2\\pi fA\\cos(2\\pi ft)"), "\\text{largest change} = 2\\pi\\cT{f}\\cH{A} \\times \\cT{\\text{time}}"],
        ["Substitute", "2\\pi \\times \\cT{50} \\times \\cH{5} \\times \\cT{20 \\times 10^{-6}} = \\cH{0.0314}\\ \\text{V}"],
        ["One level", "\\dfrac{10}{4096} = 0.00244\\ \\text{V}, \\quad \\dfrac{0.0314}{0.00244} = 13"],
        ["ans", T("31 mV: the voltage crosses 13 levels, so it must be held.")],
      ], plot({ x: [0, 21], y: [-6.5, 10.5], xticks: [0, 10, 20], yticks: [[-5, "−5"], 0, 5], xlabel: "$t$ (ms)", ylabel: "$x(t)$ (V)", pad: { l: 44, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 5 * sin(0.1 * PI * t), cls: "s0" }, { f: (t) => 5 * 0.1 * PI * t, x: [-1, 3.6], cls: "s2 pl-dash" }], labels: [[4.4, 6.7, "steepest at 0 V", "l", "c2"]] }), { gap: 17 }),

      concept(P4, "Holding makes high frequencies smaller", [
        T("The hold circuit makes a pulse of the width $\\tau$ from each impulse. The spectrum of a rectangular pulse has the shape $\\sinc(f\\tau)$, so the signal gets this gain:"),
        KEY("\\cH{\\text{gain}} = \\sinc(\\cT{f\\tau}) = \\dfrac{\\sin(\\pi\\cT{f\\tau})}{\\pi\\cT{f\\tau}}"),
        DEF([
          ["short", 1, "Short pulses, for example $\\tau = T_s/4$", "The gain is almost 1 for the whole signal."],
          ["long", 1, "The full time, $\\tau = T_s$", "At $f_s/2$, it is $\\sinc(0.5) = 0.637$, or −3.9 dB."],
        ], { gap: 12 }),
        T("This is the <b>aperture effect</b>. An <b>equalizer</b>, a filter with the opposite gain, corrects it."),
      ], plot({ h: 400, x: [0, 1.08], y: [0, 1.35], xticks: [[0.5, "$f_s/2$"], [1, "$f_s$"]], yticks: [[1, "1"]], grid: false, xlabel: "$f$", ylabel: "gain", pad: { l: 34, r: 50, t: 34, b: 42 }, curves: [{ f: (f) => sinc(f / 4), cls: "s1" }, { f: (f) => sinc(f), cls: "s2" }], vlines: [[0.5, "sd pl-dash"]], dots: [[0.5, sinc(0.5), "f2 s2"]], labels: [[0.54, 0.7, "0.637", "bl", "c2"], [0.62, 1.0, "$\\tau = T_s/4$", "bl", "c1"], [0.72, 0.42, "$\\tau = T_s$", "bl", "c2"]] })),

      example(P4, "Example: the output of a telephone converter", "A digital-to-analog converter (DAC) holds each sample for the full $T_s$. Speech ends at <b class='c1'>3.4 kHz</b>, and $f_s$ is <b class='c1'>8 kHz</b>.", "the gain at 1 and 3.4 kHz", [
        ["Variables", T("$\\tau = T_s = 1/f_s$, so $f\\tau = f/f_s$")],
        ["Equation", "\\cH{\\text{gain}} = \\sinc(\\cT{f\\tau}) = \\dfrac{\\sin(\\pi\\cT{f/f_s})}{\\pi\\cT{f/f_s}} \\;\\;\\text{(radians)}"],
        ["1 kHz", "\\sinc(1/8) = \\dfrac{\\sin(0.3927)}{0.3927} = \\cH{0.974}"],
        ["3.4 kHz", "\\sinc(3.4/8) = \\dfrac{\\sin(1.335)}{1.335} = \\cH{0.728}"],
        ["In dB", "20\\log_{10}(\\text{gain}) = \\cH{-0.2} \\;\\;\\text{and}\\;\\; \\cH{{-}2.8}\\ \\text{dB}"],
        ["ans", T("−0.2 dB and −2.8 dB. An equalizer raises 3.4 kHz by 2.8 dB.")],
      ], plot({ x: [0, 4.4], y: [0, 1.4], xticks: [0, 1, 2, 3, 4], yticks: [[1, "1"]], xlabel: "$f$ (kHz)", ylabel: "gain", pad: { l: 34, r: 100, t: 34, b: 42 }, curves: [{ f: (f) => sinc(f / 8), cls: "s2" }], dots: [[1, sinc(1 / 8), "f2 s2"], [3.4, sinc(3.4 / 8), "f2 s2"]], labels: [[1, 1.02, "0.974", "b", "c2"], [3.5, 0.76, "0.728", "b", "c2"]] }), { gap: 12, show: [[0, 4]] }),

      { kind: "concept", part: P4, title: "Compare the three kinds of sampling",
        blocks: [TB(["", "Ideal", "Natural", "Flat-top"], [
          ["Circuit", "None: an impulse cannot be built.", "One switch", "A switch, a capacitor and an amplifier"],
          ["Spectrum", "Exact copies, all equally high", "Exact copies, but the far ones are lower", "Copies multiplied by $\\sinc(f\\tau)$"],
          ["Strength", "The calculation is simple.", "A low-pass filter gives $x(t)$ without distortion.", "The value stays constant while it is converted."],
          ["Limit", "It exists only on paper.", "The value changes during the pulse.", "High frequencies become smaller (aperture effect)."],
          ["Use", "The sampling theorem", "Pulses that share a line and are only filtered later", "Every analog-to-digital converter"],
        ], { full: true, widths: [130, 290, 340, 360] }),
        T("Choose flat-top sampling when the samples become numbers. Choose natural sampling when a filter rebuilds the signal directly from the pulses. Use ideal sampling to calculate.")] },

      (() => {
        const x = (t) => 0.66 + 0.5 * sin(TAU * t / 4.4 - 0.5), o = { y: [0, 1.4], x: [0, 4], xaxis: "bottom", xticks: range(0.5, 3.5, 0.5).map((v) => [v, ""]), pad: { l: 10, r: 40, t: 10, b: 4 } }, h = 118;
        const fig = (done, step) => DRAW(mini(h, Object.assign({ curves: [dashed(x)] }, o)), mini(h, Object.assign({}, o, done)), { step });
        return practice(P4, "Practice: draw the three sampled signals", "The dashed line is the voltage of a pressure sensor during 4 ms. It is sampled every 0.5 ms. Draw the signal after (a) ideal sampling, (b) natural sampling and (c) flat-top sampling. The pulses in (b) and (c) are 0.25 ms wide. Explain in one sentence how each signal is made.", [
          ["", T("The voltage is multiplied by impulses. The area of each impulse is the value of the voltage at that time.")],
          ["", T("A switch is closed for 0.25 ms of every 0.5 ms. The tops follow the voltage.")],
          ["", T("A capacitor holds the value from the start of each pulse for 0.25 ms. The tops are flat.")],
        ], [
          fig({ curves: [dashed(x)], stems: [stems(x, 0, 0.5, 8, "2", true)] }, 1),
          fig({ curves: [{ f: natural(x, 0.5, 0.25), x: [0, 3.99], cls: "s2", fill: "f2", n: 2400 }, dashed(x)] }, 2),
          fig({ curves: [{ f: flat(x, 0.5, 0.25), x: [0, 3.99], cls: "s2", fill: "f2", n: 2400 }, dashed(x)] }, 3),
        ], { labelw: 0, letters: true, rowh: 112, gap: 8 });
      })(),

      practice(P4, "Practice: the treble of a music player", "A simple music player holds each sample for the full time $T_s$ at 44.1 kSa/s. Listeners say that the high tones are weak. How many decibels does a tone of 20 kHz lose? The next model calculates three extra values between two samples, so it holds each value for only a quarter of the time. How large is the loss now?", [
        ["Variables", T("$f\\tau = 20/44.1 = 0.454$, then $f\\tau/4 = 0.113$")],
        ["Equation", "\\cH{\\text{gain}} = \\sinc(\\cT{f\\tau}) = \\dfrac{\\sin(\\pi\\cT{f\\tau})}{\\pi\\cT{f\\tau}}"],
        ["Substitute", "\\sinc(0.454) = \\cH{0.694}, \\;\\; \\sinc(0.113) = \\cH{0.979}"],
        ["Calculate", "20\\log_{10}(\\text{gain}) = \\cH{-3.2} \\;\\;\\text{and}\\;\\; \\cH{{-}0.2}\\ \\text{dB}"],
        ["ans", T("The first model loses 3.2 dB, and the next one only 0.2 dB.")],
      ], plot({ h: 290, x: [0, 9.5], y: [-1.4, 1.9], xticks: [], yticks: [], grid: false, xlabel: "$t$", ylabel: "output of the first model", pad: { l: 14, r: 50, t: 34, b: 14 }, curves: [dashed((t) => sin(TAU * t / 9 + 0.3), { x: [0, 9] }), { f: flat((t) => sin(TAU * t / 9 + 0.3), 1, 1), x: [0, 8.99], cls: "s0", n: 2400 }] }), { labelw: 132, gap: 12 }),

      practice(P4, "Practice: choose the sampling module", "A data logger measures a sine of 2 V at 400 Hz. Its converter needs 8 µs for one sample, and the voltage may change by at most 5 mV in this time. Module 1 is a switch that is closed for 10 µs. Module 2 takes the voltage at one instant and keeps it for 10 µs. Which module is right? Prove it with a calculation, and show that the aperture effect is no problem.", [
        ["Variables", T("$A = 2$ V, $f = 400$ Hz, 8 µs, $\\tau = 10$ µs")],
        ["Equation", "\\text{largest slope of a sine} = 2\\pi\\cT{f}\\cH{A}"],
        ["Module 1", "2\\pi \\times \\cT{400} \\times \\cH{2} \\times \\cT{8 \\times 10^{-6}} = \\cH{0.040}\\ \\text{V}"],
        ["Module 2", "\\sinc(\\cT{f\\tau}) = \\sinc(400 \\times 10^{-5}) = \\cH{0.99997}"],
        ["ans", T("Module 2: it holds the voltage. In module 1, it changes by 40 mV.")],
      ], plot({ h: 280, x: [0, 5.3], y: [-2.8, 3.8], xticks: [0, 1, 2, 3, 4, 5], yticks: [[-2, "−2"], 0, 2], xlabel: "$t$ (ms)", ylabel: "$x(t)$ (V)", pad: { l: 44, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 2 * sin(0.8 * PI * t), cls: "s0" }] }), { gap: 9 }),

      /* ---------------- 5. Quantization ---------------- */
      divider(P5, { y: [-1.1, 1.1], curves: levels(3, 1).map((v) => ({ f: () => v, n: 2, cls: "sd pl-thin pl-dash" })).concat([{ f: both, cls: "s2 pl-dash" }, { f: (t) => q(both(t), 3), cls: "s3", n: 2400 }]) }),

      concept(P5, "A uniform quantizer", [
        KEY("\\cH{\\Delta} = \\dfrac{\\cH{V_{\\max} - V_{\\min}}}{\\cH{L}}, \\qquad \\cH{L} = 2^{\\,\\cH{n}}"),
        DEF([
          ["$\\Delta$", 2, "Step size", "The range is divided into $L$ equal steps."],
          ["$x_q$", 3, "Quantized value", "A sample $x$ gets the level at the centre of its step."],
          ["$e$", 4, "Quantization error: $e = x_q - x$", "At most half a step: $|e| \\le \\Delta/2$"],
          ["code", 0, "The number of the step, in binary", "The lowest step is number 0."],
        ], { gap: 8 }),
        T("Figure: 3 bits for −4 V to 4 V, $\\Delta = 8/8 = 1$ V. A sample of 1.3 V gets the level 1.5 V and the code 101."),
      ], W("fnplot", { w: FW, h: 500, x: [0, 1], y: [-4, 4], xaxis: "bottom", xticks: [], yticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], ylabel: "volts, level and code", pad: { l: 44, r: 100, t: 42, b: 12 },
        curves: levels(3, 4).map((v) => ({ f: () => v, n: 2, cls: "s3" })), rises: [[0.78, 2, 3, "2", "$\\Delta$"]], dots: [[0.3, 1.3, "f2 s2"]],
        labels: levels(3, 4).map((v, k) => [1.05, v, "<b>" + bits(k, 3) + "</b>", "l", "c3"]).concat([[0.36, 1.24, "1.3 V", "l", "c2"]]) })),

      { kind: "visual", part: P5, title: "More bits, smaller steps, smaller error",
        blocks: [
          T("Top: the signal $x$ (dashed) and the quantized signal $x_q$ for the range −4 V to 4 V. Bottom: the error $e$, always between $-\\Delta/2$ and $\\Delta/2$. On the website, the slider changes the number of bits."),
          W("quantizer", { n: 3 }),
        ] },

      example(P5, "Example: quantize one sample", "A <b class='c2'>4-bit</b> converter has the range <b class='c2'>−5 V to 5 V</b>. The sample is <b class='c2'>1.9 V</b>.", "$x_q$, the error and the code", [
        ["Variables", T("$V_{\\min} = -5$ V, $V_{\\max} = 5$ V, $n = 4$")],
        ["Equation", "\\cH{\\Delta} = \\dfrac{V_{\\max} - V_{\\min}}{2^n}, \\quad \\text{number} = \\dfrac{\\cH{x} - V_{\\min}}{\\cH{\\Delta}}"],
        ["Substitute", "\\cH{\\Delta} = \\dfrac{10}{16} = \\cH{0.625}\\ \\text{V}, \\quad \\dfrac{1.9 + 5}{0.625} = 11.04"],
        ["Calculate", T("Round down: step 11. Its centre is"), "\\cR{x_q} = -5 + (11 + 0.5) \\times 0.625 = \\cR{2.1875}\\ \\text{V}"],
        ["ans", T("$x_q = 2.19$ V, $e = 2.19 - 1.9 = 0.29$ V, and 11 is the code 1011.")],
      ], W("fnplot", { w: FW, h: 340, x: [0, 1], y: [0.8, 3.3], xaxis: "bottom", xticks: [], yticks: [[1.25, "1.25"], [1.875, "1.875"], [2.5, "2.5"]], ylabel: "volts, level and code", pad: { l: 78, r: 90, t: 42, b: 12 },
        curves: [1.5625, 2.1875, 2.8125].map((v) => ({ f: () => v, n: 2, cls: "s3" })), dots: [[0.3, 1.9, "f2 s2"]], arrows: [[0.3, 1.93, 0.3, 2.18, 4]],
        labels: [[1.05, 1.5625, "<b>1010</b>", "l", "c3"], [1.05, 2.1875, "<b>1011</b>", "l", "c3"], [1.05, 2.8125, "<b>1100</b>", "l", "c3"], [0.36, 2.0, "1.9 V", "l", "c2"]] }), { gap: 19, show: [[0, 4]] }),

      example(P5, "Example: the bits for a temperature sensor", "A sensor gives <b class='c2'>0 to 10 V</b> for <b class='c2'>0 to 200 °C</b>. The quantization error may be at most <b class='c2'>0.1 °C</b>.", "the smallest $n$", [
        ["Variables", T("Range 200 °C, largest error 0.1 °C")],
        ["Equation", "\\dfrac{\\cH{\\Delta}}{2} \\le \\cH{0.1}\\ \\text{°C}, \\qquad \\cH{L} = 2^{\\,\\cH{n}} \\ge \\dfrac{\\text{range}}{\\cH{\\Delta}}"],
        ["Substitute", "\\cH{\\Delta} \\le \\cH{0.2}\\ \\text{°C}, \\qquad 2^{\\,\\cH{n}} \\ge \\dfrac{200}{0.2} = 1000"],
        ["Calculate", "2^9 = 512 \\;\\text{is too few}, \\quad 2^{10} = 1024"],
        ["ans", T("10 bits. One step is then $200/1024 = 0.195$ °C.")],
      ], plot({ x: [0, 215], y: [0, 12.5], xaxis: "bottom", xticks: [0, 100, 200], yticks: [0, 5, 10], xlabel: "°C", ylabel: "sensor (V)", pad: { l: 48, r: 66, t: 34, b: 42 }, curves: [{ f: (x) => x / 20, x: [0, 200], cls: "s2" }] }), { gap: 14 }),

      practice(P5, "Practice: the level in a water tank", "A transmitter gives 0 to 5 V for a water level of 0 to 8 m. An 8-bit converter with the range 0 to 5 V reads this voltage, and the controller receives the code 10110100. Which voltage and which water level does the controller calculate? By how many centimetres can the true level be different because of the quantization?", [
        ["Variables", T("Code $128 + 32 + 16 + 4 = 180$, $L = 256$")],
        ["Equation", "\\cH{\\Delta} = \\dfrac{\\text{range}}{\\cH{L}}, \\quad \\cR{x_q} = (\\text{number} + 0.5)\\,\\cH{\\Delta}"],
        ["Voltage", "\\cH{\\Delta} = \\tfrac{5}{256} = 0.01953\\ \\text{V}, \\;\\; 180.5\\,\\cH{\\Delta} = \\cR{3.53}\\ \\text{V}"],
        ["Level", "\\cH{\\Delta} = \\tfrac{8}{256} = 0.03125\\ \\text{m}, \\;\\; 180.5\\,\\cH{\\Delta} = \\cR{5.64}\\ \\text{m}"],
        ["ans", T("3.53 V and 5.64 m. The error is at most $\\Delta/2$: $3.125/2 = 1.6$ cm.")],
      ], plot({ h: 290, x: [0, 8.6], y: [0, 6.4], xaxis: "bottom", xticks: [0, 2, 4, 6, 8], yticks: [0, 5], xlabel: "level (m)", ylabel: "transmitter (V)", pad: { l: 40, r: 122, t: 34, b: 42 }, curves: [{ f: (x) => x * 5 / 8, x: [0, 8], cls: "s0" }] }), { gap: 18 }),

      practice(P5, "Practice: large and small currents in one relay", "The converter of a protection relay must measure currents from −40 kA to 40 kA, because a short circuit is large. In normal operation the peak is only 200 A, and the quantization error must then be at most 1% of 200 A. How many bits does the converter need? The relay has 16 bits. How large is its error at 200 A in percent?", [
        ["Variables", T("Range 80 000 A, 1% of 200 A = 2 A")],
        ["Equation", "\\dfrac{\\cH{\\Delta}}{2} \\le \\cH{2}\\ \\text{A}, \\qquad 2^{\\,\\cH{n}} \\ge \\dfrac{\\text{range}}{\\cH{\\Delta}}"],
        ["Substitute", "2^{\\,\\cH{n}} \\ge \\dfrac{80\\,000}{4} = 20\\,000, \\quad 2^{14} = 16\\,384"],
        ["16 bits", "\\dfrac{\\cH{\\Delta}}{2} = \\dfrac{40\\,000}{65\\,536} = \\cH{0.61}\\ \\text{A}, \\quad \\dfrac{0.61}{200} = 0.3\\%"],
        ["ans", T("15 bits ($2^{15} = 32\\,768$). With 16 bits, the error is 0.3%.")],
      ], plot({ h: 290, x: [0, 122], y: [-52, 66], xticks: [0, 40, 80, 120], yticks: [[-40, "−40"], 0, 40], xlabel: "$t$ (ms)", ylabel: "current (kA)", curves: [{ f: (t) => (t < 40 ? 0.2 * sin(TAU * t / 20) : 24 * sin(TAU * (t - 40) / 20) + 14 * exp(-(t - 40) / 30)), cls: "s0", n: 1600 }] }), { gap: 16 }),

      concept(P5, "The power of the quantization noise", [
        T("The error changes all the time, like noise. Its power in 1 Ω is the average of $e^2$:"),
        FL([
          ["Values", T("While the signal crosses a step, $e$ goes evenly from $\\Delta/2$ to $-\\Delta/2$.")],
          ["Average", "\\cH{N_q} = \\dfrac{1}{\\cH{\\Delta}}\\int_{-\\Delta/2}^{\\Delta/2} \\cS{e}^2\\,d\\cS{e}", rule("\\int e^2\\,de = e^3/3")],
        ], { labelw: 96, gap: 14, frag: false }),
        KEY("\\cH{N_q} = \\dfrac{1}{\\cH{\\Delta}} \\times \\dfrac{2}{3}\\left(\\dfrac{\\cH{\\Delta}}{2}\\right)^3 = \\cR{\\dfrac{\\Delta^2}{12}}", { tone: "ans" }),
        T("So the average is one third of the largest value, $(\\Delta/2)^2$. One more bit makes $\\Delta$ half as large, and $N_q$ four times smaller."),
      ], [
        plot({ h: 236, x: [0, 4], y: [-0.62, 0.86], xticks: [], yticks: [[-0.5, "$-\\Delta/2$"], [0.5, "$\\Delta/2$"]], grid: false, xlabel: "$t$", ylabel: "$e$", pad: { l: 72, r: 50, t: 26, b: 12 }, curves: [{ f: (t) => 0.5 - (t % 1), x: [0, 3.999], cls: "s4", n: 2400 }] }),
        plot({ h: 236, x: [0, 4], y: [0, 0.34], xticks: [], yticks: [[0.0833, "$\\Delta^2/12$"], [0.25, "$\\Delta^2/4$"]], grid: false, xlabel: "$t$", ylabel: "$e^2$ and its average", pad: { l: 72, r: 50, t: 26, b: 12 }, curves: [{ f: (t) => Math.pow(0.5 - (t % 1), 2), cls: "s4", fill: "f4", n: 1600 }, { f: () => 1 / 12, n: 2, cls: "s2" }] }),
      ]),

      concept(P5, "The signal-to-quantization-noise ratio", [
        T("The <b>SQNR</b> compares the signal power $P_s$ with $N_q$. The signal is a sine that fills the range from $-V$ to $V$."),
        FL([
          ["Signal", T("The average of a squared sine is ½. In 1 Ω:"), "\\cH{P_s} = \\cH{V}^2/2"],
          ["Noise", "\\cH{\\Delta} = \\dfrac{2\\cH{V}}{\\cH{L}}, \\quad \\cH{N_q} = \\dfrac{\\cH{\\Delta}^2}{12} = \\dfrac{4\\cH{V}^2}{12\\cH{L}^2} = \\dfrac{\\cH{V}^2}{3\\cH{L}^2}"],
          ["Ratio", "\\dfrac{\\cH{P_s}}{\\cH{N_q}} = \\dfrac{\\cH{V}^2}{2} \\times \\dfrac{3\\cH{L}^2}{\\cH{V}^2} = 1.5\\,\\cH{L}^2"],
          ["In dB", "10\\log_{10}1.5 = 1.76", "10\\log_{10}L^2 = 20\\log_{10}2^{\\,n} = n \\times 6.02"],
        ], { labelw: 96, gap: 12, frag: false }),
        KEY("\\cR{\\SQNR_{\\text{dB}}} = 1.76 + 6.02\\,\\cH{n}", { tone: "ans" }),
      ], [
        plot({ h: 400, x: [0, 17.6], y: [0, 118], xaxis: "bottom", xticks: [4, 8, 12, 16], yticks: [[25.8, "26"], [49.9, "50"], [74, "74"], [98.1, "98"]], xlabel: "$n$", ylabel: "SQNR (dB)", pad: { l: 52, r: 50, t: 34, b: 42 }, curves: [{ f: (n) => 1.76 + 6.02 * n, x: [1, 16.8], cls: "s3 pl-dash" }], dots: range(1, 16, 1).map((n) => [n, 1.76 + 6.02 * n, "f3 s3"]) }),
        T("Each bit adds 6 dB. The range $V$ is not in the result."),
      ]),

      concept(P5, "Weak signals, and signals that are too large", DEF([
        ["1", 2, "$A = V$: the sine fills the range", "The SQNR has the full value, for 4 bits $1.76 + 6.02 \\times 4 = 25.8$ dB."],
        ["2", 2, "$A = 0.2V$: a weak signal", "The noise stays the same, but the signal is smaller. The SQNR falls by $20\\log_{10}5 = 14$ dB."],
        ["3", 2, "$A = 1.4V$: overload", "All values above $V$ get the highest level. The peaks are cut, and the error is large."],
      ], { rowh: 126, gap: 12 }), [1, 0.2, 1.4].map((A) =>
        mini(130, { y: [-1.5, 1.5], pad: { l: 10, r: 40, t: 8, b: 4 }, curves: [dashed((t) => A * sin(TAU * t / 3)), { f: (t) => q(A * sin(TAU * t / 3), 4), cls: "s3", n: 2400 }], hlines: [[1, "sd"], [-1, "sd"]] })),
        { bottom: [KEY("\\cR{\\SQNR_{\\text{dB}}} = 1.76 + 6.02\\,\\cH{n} - 20\\log_{10}\\dfrac{\\cH{V}}{\\cH{A}} \\qquad (\\cH{A} \\le \\cH{V})")] }),

      example(P5, "Example: the bits for 60 dB", "A converter has <b class='c2'>256 levels</b>, and a sine fills its range. A better one must reach <b class='c3'>60 dB</b>.", "the SQNR, and $n$ for 60 dB", [
        ["Variables", T("$L = 256 = 2^8$, so $n = 8$. Needed: 60 dB")],
        ["Equation", "\\cR{\\SQNR_{\\text{dB}}} = 1.76 + 6.02\\,\\cH{n}"],
        ["Substitute", "1.76 + 6.02 \\times \\cH{8} = \\cR{49.9}\\ \\text{dB}", "1.76 + 6.02\\,\\cH{n} \\ge \\cR{60}"],
        ["Calculate", "\\cH{n} \\ge \\dfrac{60 - 1.76}{6.02} = 9.67 \\;\\Rightarrow\\; \\cH{n = 10}"],
        ["ans", T("256 levels give 49.9 dB. For 60 dB, 10 bits are needed (62.0 dB).")],
      ], [
        mini(196, { x: [0, 3], y: [-1.15, 1.6], curves: [{ f: (t) => q(sin(TAU * t / 3), 3), cls: "s3", n: 2400 }], labels: [[0.1, 1.68, "3 bits", "tl", "c3"]] }),
        mini(196, { x: [0, 3], y: [-1.15, 1.6], curves: [{ f: (t) => q(sin(TAU * t / 3), 6), cls: "s3", n: 2400 }], labels: [[0.1, 1.68, "6 bits", "tl", "c3"]] }),
      ], { gap: 16 }),

      example(P5, "Example: a sine that fills a quarter of the range", "A <b class='c2'>12-bit</b> converter has the range <b class='c2'>−10 V to 10 V</b>. The input is a sine of <b class='c2'>2.5 V</b>.", "$N_q$ and the SQNR", [
        ["Variables", T("$V = 10$ V, $n = 12$, $A = 2.5$ V, in 1 Ω")],
        ["Equation", "\\cH{\\Delta} = \\dfrac{2\\cH{V}}{2^{\\,n}}, \\quad \\cH{N_q} = \\dfrac{\\cH{\\Delta}^2}{12}, \\quad \\cH{P_s} = \\dfrac{\\cH{A}^2}{2}"],
        ["Substitute", "\\cH{\\Delta} = \\dfrac{20}{4096} = 0.00488\\ \\text{V}, \\;\\; \\cH{N_q} = \\dfrac{0.00488^2}{12}"],
        ["Calculate", "\\cH{N_q} = 1.99 \\times 10^{-6}\\ \\text{W}, \\;\\; \\cH{P_s} = 3.125\\ \\text{W}", "\\cR{\\SQNR} = 10\\log_{10}\\dfrac{3.125}{1.99 \\times 10^{-6}} = \\cR{62.0}\\ \\text{dB}"],
        ["ans", T("62.0 dB: 12 dB less than the full 74.0 dB, as $20\\log_{10}4 = 12$")],
      ], plot({ x: [0, 21], y: [-13, 17], xticks: [0, 10, 20], yticks: [[-10, "−10"], 0, 10], xlabel: "$t$ (ms)", ylabel: "$x(t)$ (V)", curves: [{ f: (t) => 2.5 * sin(0.1 * PI * t), cls: "s2" }], hlines: [[10, "sd"], [-10, "sd"]], labels: [[20.6, 10.4, "end of the range", "br", "dim"]] }), { gap: 10 }),

      practice(P5, "Practice: measure an unknown sine with its noise", "The data sheet of a 10-bit converter says that one step is 5 mV. A technician puts a sine on its input, and a computer finds an SQNR of 58 dB. How large is the amplitude of the sine? Which range from $-V$ to $V$ does the converter have, and which part of it does the sine fill?", [
        ["Variables", T("$\\Delta = 0.005$ V, $n = 10$, $\\SQNR = 58$ dB")],
        ["Equation", "\\cH{N_q} = \\dfrac{\\cH{\\Delta}^2}{12}, \\quad \\cH{P_s} = \\cH{N_q} \\times 10^{\\,58/10} = \\dfrac{\\cH{A}^2}{2}"],
        ["Substitute", "\\cH{N_q} = 2.08 \\times 10^{-6}, \\quad \\cH{P_s} = 1.31\\ \\text{W}"],
        ["Calculate", "\\cH{A} = \\sqrt{2 \\times 1.31} = \\cH{1.62}\\ \\text{V}", "\\cH{2V} = 2^{10} \\times 0.005 = 5.12, \\quad \\cH{V = 2.56}\\ \\text{V}"],
        ["ans", T("1.62 V in a range of ±2.56 V: the sine fills 63% of it.")],
      ], plot({ h: 290, x: [0, 2.1], y: [-1.3, 1.8], xticks: [], yticks: [], grid: false, xlabel: "$t$", ylabel: "the sine, amplitude unknown", pad: { l: 14, r: 50, t: 34, b: 14 }, curves: [{ f: (t) => sin(TAU * t), cls: "s0" }] }), { gap: 16 }),

      practice(P5, "Practice: a sensor on a radio modem", "A radio modem in a substation carries 64 kb/s. It sends the samples of one vibration sensor with frequencies up to 3 kHz. The sampling rate must be 20% higher than the Nyquist rate, because the anti-aliasing filter needs a gap. The signal fills the range, and the control room needs an SQNR of 48 dB. Is the modem fast enough?", [
        ["Variables", T("64 000 bits per second, $W = 3$ kHz")],
        ["Equation", "\\cT{f_s} = 1.2 \\times \\cT{2W}, \\quad \\cH{n} \\le \\dfrac{\\text{bits per second}}{\\cT{f_s}}", "\\cR{\\SQNR_{\\text{dB}}} = 1.76 + 6.02\\,\\cH{n}"],
        ["Substitute", "\\cT{f_s} = 1.2 \\times 6000 = \\cT{7200}\\ \\text{Sa/s}", "\\cH{n} \\le \\dfrac{64\\,000}{7200} = 8.9 \\;\\Rightarrow\\; \\cH{n = 8}"],
        ["ans", T("Yes: $1.76 + 6.02 \\times 8 = 49.9$ dB with 57.6 kb/s. 9 bits do not fit.")],
      ], [W("chain", { w: FW, h: 80, blocks: [["Sensor", "", ""], ["ADC", "", ""], ["Modem", "", ""]] }), mini(200, { y: [-1.2, 1.5], curves: [{ f: (t) => 0.55 * sin(TAU * 1.5 * t) + 0.3 * sin(TAU * 4.1 * t + 1) + 0.15 * sin(TAU * 7.3 * t), cls: "s0", n: 1400 }], labels: [[0.1, 1.6, "vibration", "tl"]] })], { gap: 7 }),

      practice(P5, "Practice: choose a converter for a noise measurement", "A power company measures the hum of a transformer up to 10 kHz. At night the hum is 40 dB weaker than the largest sound that the microphone system can take, and its SQNR must still be 50 dB. There are three converters: the first has 12 bits and 200 kSa/s, the second 16 bits and 48 kSa/s, and the third 24 bits and 16 kSa/s. Which one is right, and why not the others?", [
        ["Variables", T("$W = 10$ kHz, −40 dB, needed: 50 dB")],
        ["Equation", "1.76 + 6.02\\,\\cH{n} - 40 \\ge 50, \\qquad \\cT{f_s > 2W}"],
        ["Substitute", "\\cH{n} \\ge \\dfrac{50 + 40 - 1.76}{6.02} = 14.7, \\quad \\cT{f_s > 20}"],
        ["ans", T("The second: 15 bits and 20 kSa/s are needed. The first has too few bits (34 dB at night). The third has aliases above 8 kHz.")],
      ], mini(270, { y: [-1.2, 1.7], pad: { l: 10, r: 40, t: 18, b: 10 }, curves: [{ f: (t) => (t < 2 ? 0.9 : 0.05) * (0.7 * sin(TAU * 2 * t) + 0.3 * sin(TAU * 6 * t)), cls: "s0", n: 1600 }], vlines: [[2, "sd pl-dash"]], labels: [[0.6, 1.72, "day", "tl"], [2.6, 1.72, "night", "tl"]] }), { gap: 12 }),

      /* ---------------- 6. Companding ---------------- */
      divider(P6, { x: [-1, 1], y: [-1.1, 1.1], yaxis: "zero", curves: [{ f: (x) => x, n: 2, cls: "sd pl-dash" }, { f: (x) => muLaw(x, 255), cls: "s2", n: 1600 }] }),

      (() => {
        const sp = (t) => 0.75 * sin(TAU * t / 2.6 + 0.2) + 0.2 * sin(TAU * t / 0.9), lines = (ls, z) => ls.filter((v) => !z || abs(v) < 0.21).map((v) => ({ f: () => v, n: 2, cls: "sd pl-thin" }));
        const U = levels(4, 1), C = levels(4, 1).map((y) => expand(y, 40)), near = (ls) => (v) => ls.reduce((a, b) => (abs(b - v) < abs(a - v) ? b : a));
        const row = (ls, k, z) => mini(149, { y: z ? [-0.21, 0.36] : [-1.05, 1.8], pad: { l: 10, r: 40, t: 14, b: 4 }, curves: lines(ls, z).concat([{ f: (t) => near(ls)(k * sp(t)), cls: "s3", n: 1600 }, { f: (t) => k * sp(t), cls: "s2 pl-dash" }]), labels: [[0.1, z ? 0.375 : 1.88, z ? "5 times enlarged" : "the full range", "tl", "dim"]] });
        return concept(P6, "Quiet speech gets too few levels", DEF([
          ["1", 2, "Loud speech, equal steps", "The signal crosses many levels. The error is small against the signal."],
          ["2", 2, "Quiet speech, equal steps", "The signal reaches only two levels. The error is almost as large as the signal."],
          ["3", 3, "Quiet speech, small steps near 0", "Small values have small steps, and large values have large steps. The quiet signal has many levels again."],
        ], { rowh: 140, gap: 14 }), [row(U, 0.95), row(U, 0.13, true), row(C, 0.13, true)],
        { bottom: [T("A quantizer with unequal steps is a <b>non-uniform quantizer</b>. All three figures have 16 levels.")] });
      })(),

      concept(P6, "Companding: compress, then expand", DEF([
        ["1", 2, "Compressor, before the quantizer", "It makes small values larger. The largest value stays the same."],
        ["2", 3, "Uniform quantizer", "Its equal steps are simple to build. The small values are now large enough for many steps."],
        ["3", 1, "Expander, in the receiver", "It does the opposite of the compressor, so the signal has its true size again."],
      ], { rowh: 134, gap: 14 }), [
        mini(142, { x: [0, 1.04], y: [0, 1.08], xaxis: "bottom", xlabel: "in", pad: { l: 90, r: 110, t: 14, b: 6 }, curves: [{ f: (x) => x, x: [0, 1], n: 2, cls: "sd pl-dash" }, { f: (x) => muLaw(x, 255), x: [0, 1], cls: "s2", n: 1600 }] }),
        mini(142, { x: [0, 1.04], y: [0, 1.08], xaxis: "bottom", xlabel: "in", pad: { l: 90, r: 110, t: 14, b: 6 }, curves: [{ f: (x) => x, x: [0, 1], n: 2, cls: "sd pl-dash" }, { f: (x) => (Math.min(7, floor(x * 8)) + 0.5) / 8, x: [0, 1], cls: "s3", n: 2400 }] }),
        mini(142, { x: [0, 1.04], y: [0, 1.08], xaxis: "bottom", xlabel: "in", pad: { l: 90, r: 110, t: 14, b: 6 }, curves: [{ f: (x) => x, x: [0, 1], n: 2, cls: "sd pl-dash" }, { f: (x) => expand(x, 255), x: [0, 1], cls: "s1", n: 900 }] }),
      ], { top: [T("<b>Companding</b> is a compressor and an expander with a uniform quantizer between them.")],
        bottom: [T("Together, the three blocks work like small steps for small values and large steps for large values.")] }),

      concept(P6, "The two laws of telephone networks", [
        T("$x$ is the sample divided by the largest value. For $0 \\le x \\le 1$, the compressor gives $y$. A negative $x$ gives $-y$."),
        DEF([
          ["μ", 1, "μ-law, with $\\mu = 255$: North America and Japan", M("\\cH{y} = \\dfrac{\\ln(1 + 255\\,\\cH{x})}{\\ln(1 + 255)} = \\dfrac{\\ln(1 + 255\\,\\cH{x})}{5.545}")],
          ["A", 2, "A-law: Thailand and Europe", M(["\\cH{y} = \\dfrac{87.6\\,\\cH{x}}{1 + \\ln 87.6} = \\dfrac{87.6\\,\\cH{x}}{5.473} \\quad (\\cH{x} \\le \\tfrac{1}{87.6})", "\\cH{y} = \\dfrac{1 + \\ln(87.6\\,\\cH{x})}{5.473} \\quad (\\cH{x} > \\tfrac{1}{87.6})"])],
        ], { gap: 12 }),
        T("The denominators give $y = 1$ for $x = 1$. A logarithm turns equal ratios into equal steps, so each step is about the same percentage of the sample. Both laws are in the international standard G.711: 8000 Sa/s with 8 bits, 64 kb/s."),
      ], plot({ h: 430, x: [0, 1], y: [0, 1.25], xaxis: "bottom", xticks: [0, 0.5, 1], yticks: [0, 0.5, 1], xlabel: "$x$", ylabel: "$y$", pad: { l: 52, r: 50, t: 34, b: 42 }, curves: [{ f: (x) => x, n: 2, cls: "sd pl-dash" }, { f: (x) => muLaw(x, 255), cls: "s1", n: 1600 }, { f: aLaw, cls: "s2", n: 1600 }], labels: [[0.22, 1.09, "μ-law and A-law", "l", "c2"], [0.52, 0.36, "no compressor", "l", "dim"]] })),

      (() => {
        // the SQNR of a sine for 8 bits against its level, calculated once from 20 000 samples
        const lv = range(-50, 0, 2.5), Lf = 128, c = 1 + log(87.6);
        const exA = (y) => (y < 1 / c ? y * c / 87.6 : exp(y * c - 1) / 87.6), Q8 = (y) => (Math.min(Lf - 1, floor(y * Lf)) + 0.5) / Lf;
        const comp = lv.map((d) => { const A = Math.pow(10, d / 20); let s = 0, e = 0; for (let k = 0; k < 20000; k++) { const x = abs(A * sin(TAU * k * 0.61803398875)), r = exA(Q8(aLaw(x))) - x; s += x * x; e += r * r; } return 10 * log10(s / e); });
        const at = (d) => { const u = (d + 50) / 2.5, k = Math.min(lv.length - 2, floor(u)); return comp[k] + (u - k) * (comp[k + 1] - comp[k]); };
        return concept(P6, "Choose equal steps or companding", [
          DEF([
            ["1", 1, "Uniform quantizer: equal steps", "Strength: the smallest error for a signal that fills the range, 49.9 dB with 8 bits.<br>Limit: every dB less signal costs one dB of SQNR."],
            ["2", 2, "Companding: μ-law or A-law", "Strength: about 38 dB for loud and for quiet speech.<br>Limit: loud signals get more error than with equal steps."],
          ], { gap: 14 }),
          T("Choose equal steps for measurement and control, where the largest error in volts matters. Choose companding for speech with few bits, because the listener needs a clear voice when it is loud and when it is quiet."),
        ], [
          plot({ h: 380, x: [-50, 0], y: [0, 62], xaxis: "bottom", xticks: [[-40, "−40"], [-20, "−20"], [0, "0"]], yticks: [0, 20, 40], xlabel: "dB", ylabel: "SQNR (dB) for 8 bits", pad: { l: 48, r: 60, t: 34, b: 42 }, curves: [{ f: (d) => 49.9 + d, cls: "s1" }, { f: at, cls: "s2" }], labels: [[-49, 38.5, "A-law", "bl", "c2"], [-23, 22, "equal steps", "tl", "c1"]] }),
          T("The level of a sine against the full range. The A-law curve is calculated by a computer."),
        ]);
      })(),

      example(P6, "Example: one quiet sample in three converters", "A sample has 1% of the largest value: <b class='c2'>$x = 0.01$</b>. The converter has 8 bits: <b>128 steps</b> for the positive values.", "the steps from 0 to the sample", [
        ["Equal", "\\cH{x} \\times 128 = 0.01 \\times 128 = \\cR{1.3}\\ \\text{steps}"],
        ["μ-law", "\\cH{y} = \\dfrac{\\ln(1 + 255\\,\\cH{x})}{5.545} = \\dfrac{\\ln 3.55}{5.545} = 0.228", "0.228 \\times 128 = \\cR{29}\\ \\text{steps}"],
        ["A-law", T("$x$ is below $1/87.6 = 0.0114$:"), "\\cH{y} = \\dfrac{87.6\\,\\cH{x}}{5.473} = \\dfrac{0.876}{5.473} = 0.160", "0.160 \\times 128 = \\cR{20}\\ \\text{steps}"],
        ["ans", T("Both laws give the quiet sample 20 steps or more, not 1.3.")],
      ], plot({ h: 320, x: [0, 0.05], y: [0, 0.52], xaxis: "bottom", xticks: [[0.01, "0.01"], [0.03, "0.03"], [0.05, "0.05"]], yticks: [[0.16, "0.16"], [0.228, "0.23"], [0.5, "0.5"]], xlabel: "$x$", ylabel: "$y$ near 0", pad: { l: 62, r: 50, t: 34, b: 42 }, curves: [{ f: (x) => muLaw(x, 255), cls: "s1" }, { f: aLaw, cls: "s2" }, { f: (x) => x, n: 2, cls: "sd pl-dash" }], dots: [[0.01, muLaw(0.01, 255), "f1 s1"], [0.01, aLaw(0.01), "f2 s2"]], labels: [[0.028, 0.44, "μ-law", "br", "c1"], [0.034, 0.33, "A-law", "tl", "c2"]] }), { labelw: 100, gap: 12 }),

      practice(P6, "Practice: a quiet voice in a Thai telephone network", "A telephone exchange uses the A-law with 8 bits. The largest voltage is 1.5 V, so 128 steps lie between 0 and 1.5 V. How many of them lie below a quiet sample of 12 mV and below a loud sample of 0.3 V? Compare with equal steps. Which signals gain, and which lose?", [
        ["Variables", T("$x = 12/1500 = 0.008$, $x = 0.3/1.5 = 0.2$")],
        ["Equation", "\\cH{y} = \\dfrac{87.6\\,\\cH{x}}{5.473}, \\;\\text{above}\\; \\tfrac{1}{87.6}\\text{: }\\; \\dfrac{1 + \\ln(87.6\\,\\cH{x})}{5.473}"],
        ["12 mV", "\\cH{y} = \\dfrac{87.6 \\times 0.008}{5.473} = 0.128, \\quad 128\\,\\cH{y} = \\cR{16}"],
        ["0.3 V", "\\cH{y} = \\dfrac{1 + \\ln 17.52}{5.473} = 0.706, \\quad 128\\,\\cH{y} = \\cR{90}"],
        ["ans", T("16 and 90 steps, not 1 and 26 (equal steps, $128x$). Quiet signals gain. Peaks near 1.5 V lose.")],
      ], mini(290, { y: [-1.1, 1.5], pad: { l: 10, r: 40, t: 18, b: 10 }, curves: [{ f: (t) => (t < 1.9 ? 0.85 : 0.07) * (0.6 * sin(TAU * 2.3 * t) + 0.4 * sin(TAU * 5.1 * t + 1)), cls: "s0", n: 1600 }], labels: [[0.4, 1.55, "loud", "tl"], [2.6, 1.55, "quiet", "tl"]] }), { gap: 17 }),

      practice(P6, "Practice: equal steps or companding?", "Three systems need a converter with 8 bits: (a) the telephone of a control room with loud and quiet speakers, (b) a controller that measures 20 °C to 80 °C with an error below 0.2 °C everywhere, and (c) a maintenance radio that sends speech with only 64 kb/s. Choose equal steps or companding for each system, and give the reason.", [
        ["", T("Companding: the SQNR is almost the same for loud and for quiet voices.")],
        ["", T("Equal steps: the error is the same everywhere, $(80 - 20)/256/2 = 0.12$ °C.")],
        ["", T("Companding: 8 kSa/s with 8 bits is 64 kb/s, and quiet speech is still clear.")],
      ], [
        mini(108, { y: [-1.1, 1.1], pad: { l: 10, r: 40, t: 10, b: 4 }, curves: [{ f: (t) => (t < 2 ? 0.9 : 0.12) * (0.6 * sin(TAU * 2.3 * t) + 0.4 * sin(TAU * 5.1 * t + 1)), cls: "s0", n: 1600 }] }),
        mini(108, { y: [0, 1.2], pad: { l: 10, r: 40, t: 10, b: 4 }, curves: [{ f: (t) => 0.15 + 0.75 * (1 - exp(-t / 1.1)) + 0.03 * sin(5 * t), cls: "s0" }] }),
        mini(108, { y: [-1.1, 1.1], pad: { l: 10, r: 40, t: 10, b: 4 }, curves: [{ f: (t) => 0.75 * exp(-Math.pow((t % 1.4 - 0.7) / 0.36, 2)) * sin(TAU * 4 * t), cls: "s0", n: 1600 }] }),
      ], { labelw: 0, letters: true, rowh: 106, gap: 8 }),

      selfStudy(practice(P6, "Practice: the size of a step after the expander", "A receiver uses the μ-law with 128 steps for the positive values. Its expander calculates $x = (256^{\\,y} - 1)/255$. Find $x$ for $y = 0.5$ and for the next step, $y = 0.5 + 1/128$. How large is the difference in percent of $x$? Do the same for $y = 0.9$. What do the two results show?", [
        ["Equation", "\\cH{x} = (256^{\\,\\cH{y}} - 1)/255"],
        ["$y = 0.5$", "\\cH{x} = 0.0588, \\;\\; \\text{next } 0.0616\\text{:} \\;\\; \\dfrac{0.0028}{0.0588} = \\cR{4.7\\%}"],
        ["$y = 0.9$", "\\cH{x} = 0.573, \\;\\; \\text{next } 0.598\\text{:} \\;\\; \\dfrac{0.0255}{0.573} = \\cR{4.5\\%}"],
        ["ans", T("Each step is about the same percentage of the sample. So the SQNR is almost constant.")],
      ], plot({ h: 290, x: [0, 1], y: [0, 1.2], xaxis: "bottom", xticks: [0, 0.5, 1], yticks: [0, 0.5, 1], xlabel: "$y$", ylabel: "$x$", pad: { l: 52, r: 50, t: 34, b: 42 }, curves: [{ f: (y) => expand(y, 255), cls: "s0", n: 900 }] }), { gap: 14 })),

      /* ---------------- 7. Chapter review ---------------- */
      divider(P7, { y: [-1.1, 1.1], curves: [dashed(both), { f: flat((t) => q(both(t), 4), 0.25, 0.25), x: [0, 3.99], cls: "s3", n: 2400 }], stems: [stems(both, 0, 0.25, 16, "2")] }),

      { kind: "summary", part: P7, title: "Summary",
        cols: [[
          DEF([
            ["1", 0, "From analog to digital", "$f_s$ samples per second, each with $n$ bits, give $L = 2^n$ levels and $f_sn$ bits per second."],
            ["2", 1, "Sampling", "It makes copies of the spectrum at all multiples of $f_s$. They are separate if $f_s > 2W$."],
            ["3", 4, "Aliasing", "A frequency above $f_s/2$ appears at $|f - kf_s|$. Only a filter before the sampler helps."],
          ], { gap: 14 }),
        ], [
          DEF([
            ["4", 2, "Real samplers", "With a switch, the tops follow the signal. With a hold, they are flat, and the gain is $\\sinc(f\\tau)$."],
            ["5", 3, "Quantization", "The step is $\\Delta$, the error at most $\\Delta/2$, the noise $\\Delta^2/12$. Each bit adds 6 dB."],
            ["6", 0, "Companding", "Small values get small steps: about 38 dB for loud and for quiet speech."],
          ], { gap: 14 }),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (1): sampling",
        cols: [[
          KEY("\\cT{f_s} = \\dfrac{1}{\\cT{T_s}}, \\qquad N = \\cT{f_sT}"),
          KEY("X_s(f) = \\cT{f_s}\\,\\textstyle\\sum_k X(f - \\cS{kf_s})"),
          KEY("\\cT{f_s > 2W}, \\qquad \\cT{T_s} < \\dfrac{1}{\\cT{2W}}"),
          KEY("\\text{gap} = \\cT{f_s - 2W}"),
        ], [
          KEY("\\cT{f_a} = |\\cT{f} - \\cS{k}\\cT{f_s}| \\le \\tfrac{1}{2}\\cT{f_s}"),
          KEY("\\text{hold: } \\cH{\\text{gain}} = \\sinc(\\cT{f\\tau}) = \\dfrac{\\sin(\\pi\\cT{f\\tau})}{\\pi\\cT{f\\tau}}"),
          KEY("\\cos a\\cos b = \\tfrac{1}{2}\\cos(a - b) + \\tfrac{1}{2}\\cos(a + b)"),
          KEY("\\cos^2\\theta = \\tfrac{1}{2} + \\tfrac{1}{2}\\cos 2\\theta"),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (2): quantization",
        cols: [[
          KEY("\\cH{L} = 2^{\\,\\cH{n}}, \\qquad \\cH{\\Delta} = \\dfrac{V_{\\max} - V_{\\min}}{\\cH{L}}"),
          KEY("\\text{number} = \\dfrac{\\cH{x} - V_{\\min}}{\\cH{\\Delta}} \\;\\;\\text{(rounded down)}"),
          KEY("\\cR{x_q} = V_{\\min} + (\\text{number} + 0.5)\\,\\cH{\\Delta}"),
          KEY("|e| \\le \\dfrac{\\cH{\\Delta}}{2}, \\qquad \\cH{N_q} = \\dfrac{\\cH{\\Delta}^2}{12}"),
        ], [
          KEY("\\text{sine in the full range: } \\dfrac{\\cH{P_s}}{\\cH{N_q}} = 1.5\\,\\cH{L}^2"),
          KEY("\\cR{\\SQNR_{\\text{dB}}} = 1.76 + 6.02\\,\\cH{n} - 20\\log_{10}\\dfrac{\\cH{V}}{\\cH{A}}"),
          KEY("\\text{μ-law: } \\cH{y} = \\dfrac{\\ln(1 + 255\\,\\cH{x})}{5.545}"),
          KEY("\\text{A-law: } \\cH{y} = \\dfrac{87.6\\,\\cH{x}}{5.473} \\;\\text{or}\\; \\dfrac{1 + \\ln(87.6\\,\\cH{x})}{5.473}"),
        ]] },

      { kind: "terms", part: P7, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["sampling interval $T_s$", "the time between two samples"],
          ["sampling rate $f_s$", "the number of samples per second, in Sa/s or Hz"],
          ["Nyquist rate and interval", "$2W$ and $1/(2W)$: the limits for the sampling rate and for the time between two samples"],
          ["guard band", "the gap $f_s - 2W$ between the signal and its first copy"],
          ["alias", "the lower frequency at which a frequency above $f_s/2$ appears"],
          ["folding frequency", "$f_s/2$: the highest frequency that keeps its place"],
          ["anti-aliasing filter", "a low-pass filter before the sampler"],
          ["reconstruction", "making the continuous signal again from its samples with a filter"],
        ], { full: true, widths: [360, null] })] },

      { kind: "terms", part: P7, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["natural sampling", "a switch cuts pulses out of the signal, and their tops follow it"],
          ["flat-top sampling", "a circuit holds each sample, so the pulses have flat tops"],
          ["aperture effect", "the gain $\\sinc(f\\tau)$ of the hold: high frequencies become smaller"],
          ["step size $\\Delta$", "the range of a quantizer divided by its number of levels"],
          ["quantization noise", "the error of the quantizer, with the power $\\Delta^2/12$"],
          ["SQNR", "the signal power divided by the power of the quantization noise"],
          ["overload", "a signal that is larger than the range, so its peaks are cut"],
          ["companding", "a compressor before the quantizer and an expander after it"],
        ], { full: true, widths: [360, null] })] },

      { kind: "review", part: P7, title: "Review questions",
        blocks: [L([
          "Why must the sampling rate be higher than $2W$, and not equal to it?",
          "Why must the low-pass filter stand before the sampler, and not behind it?",
          "A square wave of 1 kHz is sampled at 10 kSa/s. Why does aliasing occur?",
          "Which sampling makes high frequencies smaller, natural or flat-top? Why?",
          "A 12-bit converter replaces one of 8 bits. How do the step and the noise power change?",
          "Why does a telephone use companding, but an energy meter equal steps?",
        ], { ordered: true })],
        answer: [L([
          "At exactly $2W$, all samples of a sine can be 0. A real filter also needs a gap.",
          "Behind it, an alias already lies inside the band of the signal.",
          "Its harmonics at 7 kHz and 9 kHz are above 5 kHz. They appear at 3 kHz and 1 kHz.",
          "Flat-top: the hold makes a rectangular pulse, and its spectrum is $\\sinc(f\\tau)$.",
          "The step is $2^4 = 16$ times smaller, and the noise power $16^2 = 256$ times (24 dB).",
          "Speech is loud or quiet. A meter needs the same small error for every value.",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (1)",
        blocks: [L([
          "A sensor on a wind turbine gives $x(t) = 4\\cos(300\\pi t)\\cos(900\\pi t) + \\cos(1000\\pi t)$ V. Which frequencies does it contain, and what are the Nyquist rate and the Nyquist interval? A logger takes 16-bit samples at 1.25 times the Nyquist rate. How many megabytes does one day need?",
          "An instrument measures vibrations up to 8 kHz. Its anti-aliasing filter needs a gap of 4 kHz. Find the lowest sampling rate. A machine nearby makes a strong tone of 17 kHz, and one day the filter is broken. At which frequency does the tone appear, and does it disturb the measurement?",
        ], { ordered: true, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "150 and 450 Hz give 300 and 600 Hz, and there is 500 Hz: $W = 600$ Hz. Nyquist rate 1200 Hz, interval $1/1200$ s = 833 µs. $f_s = 1500$ Sa/s, and $1500 \\times 86\\,400 \\times 2$ bytes = 259 MB.",
          "$f_s = 2W + 4 = 20$ kSa/s. The alias is $|17 - 20| = 3$ kHz. It lies inside the band from 0 to 8 kHz, so it disturbs the measurement.",
        ], { ordered: true })] },

      { kind: "homework", part: P7, title: "Homework (2)",
        blocks: [L([
          "The voltage $x(t) = 6\\cos(2\\pi \\cdot 3000t) + 2\\cos(2\\pi \\cdot 7000t) + \\cos(2\\pi \\cdot 12\\,000t)$ V is sampled at 10 kSa/s without an anti-aliasing filter. An ideal low-pass filter with the cutoff 5 kHz follows. Write the output. What is the output when the same filter also stands before the sampler?",
          "A camera takes 30 pictures per second. A fan with one mark turns at 1740 turns per minute. How fast, and in which direction, does the mark seem to turn? At which speed just above this one does it seem to stand still? Show with a calculation that 3540 turns per minute looks the same as 1740.",
        ], { ordered: true, start: 3, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "7 kHz gives $|7 - 10| = 3$ kHz, and 12 kHz gives $|12 - 10| = 2$ kHz. Output: $(6 + 2)\\cos(2\\pi \\cdot 3000t) + \\cos(2\\pi \\cdot 2000t)$ V. With the filter before the sampler, only $6\\cos(2\\pi \\cdot 3000t)$ V is left.",
          "$1740/60 = 29$ per second, and $29 - 30 = -1$: one turn per second, backwards. It seems to stand still at $30 \\times 60 = 1800$. $3540/60 = 59$, and with $k = 2$: $59 - 60 = -1$, the same.",
        ], { ordered: true, start: 3 })] },

      { kind: "homework", part: P7, title: "Homework (3)",
        blocks: [L([
          "A converter at the output of a controller holds each sample for the full $T_s$ at 16 kSa/s. The samples describe a sine of 3 V at 5 kHz. How large is the 5 kHz part of the output, and how many decibels are lost? How large is the loss when each sample is held for only $T_s/4$?",
          "A current transducer gives −10 to 10 V for −500 to 500 A. A 10-bit converter has the same range. Find its step in millivolts and in amperes. A current of 123 A flows. Which code does the converter send, which current does the computer show, and how large is the error?",
        ], { ordered: true, start: 5, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$\\sinc(5/16) = \\sinc(0.3125) = 0.847$: $3 \\times 0.847 = 2.54$ V, a loss of 1.4 dB. With $T_s/4$: $\\sinc(0.078) = 0.990$, a loss of only 0.1 dB.",
          "$20/1024 = 19.5$ mV, or $1000/1024 = 0.977$ A. $(123 + 500)/0.9766 = 637.95$: step 637, code 1001111101. The computer shows $-500 + 637.5 \\times 0.9766 = 122.6$ A. The error is −0.4 A, less than half a step.",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P7, title: "Homework (4)",
        blocks: [L([
          "A radio link carries 128 kb/s. It sends the samples of one sensor with frequencies up to 5 kHz at 12.8 kSa/s. How many bits can each sample have, and how wide is the gap for the filter? Find the SQNR for a sine that fills the range and for one that is 15 dB weaker. Are both above 45 dB?",
          "A telephone exchange uses the A-law with 8 bits and a largest voltage of 2 V. How many of the 128 positive steps lie below a sample of 10 mV, and how many below a sample of 1 V? Compare this with equal steps. Why does an energy meter not use the A-law?",
        ], { ordered: true, start: 7, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$128/12.8 = 10$ bits, and the gap is $12.8 - 10 = 2.8$ kHz. $1.76 + 6.02 \\times 10 = 62.0$ dB, and $62.0 - 15 = 47.0$ dB: yes, both.",
          "$x = 0.005$: $y = 87.6 \\times 0.005/5.473 = 0.080$, 10 steps, but 0.6 with equal steps. $x = 0.5$: $y = (1 + \\ln 43.8)/5.473 = 0.873$, 112 steps, but 64 with equal steps. The largest steps of the A-law are near 2 V, so a meter would have its largest error at high values.",
        ], { ordered: true, start: 7 })] },

    ],
  });
})();
