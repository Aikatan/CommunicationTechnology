/* ============================================================
   widgets/ch03.js - Chapter 3: Fourier Series and Fourier Transform
   Slides without buttons: a widget with several states is shown once per
   state with cfg.fixed (the CSS hides its buttons and slider tracks, the
   values stay as text), and once with cfg.all (every state, small multiples).
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "\u2212");
  // thin spectral lines with small dots (for many lines close together)
  function thinLines(P, xs, ys, cls, g) {
    xs.forEach((x, i) => {
      if (Math.abs(ys[i]) < 1e-9) return;
      P.seg(x, 0, x, ys[i], "pl-thin s" + cls, g);
      P.dot(x, ys[i], "f" + cls + " s" + cls, 4, g);
    });
  }
  // a row of two plots side by side (for the cfg.all slides)
  const pairRow = (host) => { const r = h("div", { class: "s-row", style: { gap: "20px" } }); host.appendChild(r); return r; };
  // shade the part of a curve between -B and B
  function lobe(S, fs, X, B, cls, g) {
    const ins = fs.map((f, i) => (Math.abs(f) <= B ? X[i] : 0));
    return S.area(fs, ins, cls, 0, g);
  }

  /* 1. a square wave built from its odd harmonics
     cfg.N: the highest harmonic; cfg.all: [N, ...] one row per N, without the spectrum */
  const sqSum = (xs, N) => xs.map((t) => { let s = 0; for (let n = 1; n <= N; n += 2) s += 4 / (n * Math.PI) * Math.sin(TAU * n * t); return s; });
  W.harmonics = function (host, cfg) {
    const xs = D.linspace(0, 2, 2000);
    if (cfg.all) {
      (cfg.all.length ? cfg.all : [1, 5, 25]).forEach((N) => {
        const P = App.plot(host, { w: App.BW, h: 140, x: [0, 2], y: [-1.5, 1.5], xticks: [[0, ""], [2, ""]], yticks: [], xaxis: "zero", grid: false, pad: { l: 24, r: 300, t: 6, b: 6 } });
        P.line(xs, xs.map((t) => D.square(t, 1)), "sd pl-dash pl-thin");
        P.line(xs, sqSum(xs, N), "s1");
        P.labelPx(App.BW, 70, N === 1 ? "the fundamental only" : "harmonics 1 to " + N, "r");
      });
      return null;
    }
    const T = App.plot(host, { w: App.BW, h: 230, x: [0, 2], y: [-1.45, 1.45], xticks: [[0, "0"], [0.5, "$T_0/2$"], [1, "$T_0$"], [1.5, "$3T_0/2$"], [2, "$2T_0$"]], yticks: [-1, 0, 1], xaxis: "zero", pad: { l: 56, r: 24, t: 10, b: 44 } });
    T.line(xs, xs.map((t) => D.square(t, 1)), "sd pl-dash");
    const path = T.line(xs, xs, "s1");
    const S = App.plot(host, { w: App.BW, h: 160, x: [0, 26], y: [0, 1.6], xticks: [[1, "$f_0$"], [5, "$5f_0$"], [10, "$10f_0$"], [15, "$15f_0$"], [20, "$20f_0$"], [25, "$25f_0$"]], yticks: [], grid: false, pad: { l: 56, r: 24, t: 10, b: 44 } });
    const g = S.layer();
    const read = ui.read("");
    const sN = ui.slider("$N$ =", { min: 1, max: 25, step: 2, value: cfg.N || 5, digits: 0, w: 320 }, () => draw());
    function draw() {
      const N = sN.get();
      let pw = 0; for (let n = 1; n <= N; n += 2) pw += 8 / (n * n * Math.PI * Math.PI);
      const ys = sqSum(xs, N);
      T.set(path, xs, ys);
      S.clear(g);
      for (let n = 1; n <= 25; n += 2) S.stems([n], [4 / (n * Math.PI)], n <= N ? "1" : "d", {}, g);
      read.set("peak <b>" + num(Math.max(...ys), 2) + "</b> \u00b7 power <b>" + num(pw * 100, 1) + " %</b> of the square wave");
    }
    host.appendChild(ui.row(sN, read));
    draw();
    return null;
  };

  /* 2. a model of the current of a computer power supply (a single-phase rectifier with a
     capacitor): a pulse near each peak of the 50 Hz voltage, and its harmonics in % of the
     fundamental, as a power-quality meter shows them */
  W.loadCurrent = function (host) {
    const WID = 60, CEN = 80;   // pulse width and centre, in degrees of the 50 Hz cycle
    const cur = (ph) => {
      let s = 0;
      [[CEN, 1], [CEN + 180, -1]].forEach(([c, sg]) => {
        const d = ((ph - c + 540) % 360) - 180;
        if (Math.abs(d) < WID / 2) s += sg * Math.pow(Math.cos(Math.PI * d / WID), 2);
      });
      return s;
    };
    const ts = D.linspace(0, 40, 1601);   // ms: two cycles of 50 Hz
    const T = App.plot(host, { w: App.BW, h: 170, x: [0, 40], y: [-1.25, 1.25], xticks: [0, 10, 20, 30, 40], yticks: [], xaxis: "zero", xlabel: "$t$ (ms)", xlabelAnchor: "bl", grid: false, pad: { l: 24, r: 100, t: 8, b: 44 } });
    T.line(ts, ts.map((t) => 0.7 * Math.sin(TAU * t / 20)), "sd pl-dash");
    T.line(ts, ts.map((t) => 1.15 * cur(18 * t)), "s1");
    T.labelPx(T.X(8.6), T.Y(0.42), "$v(t)$", "bl", "dim");
    T.labelPx(T.X(2.6), T.Y(0.9), "$i(t)$", "r", "c1");
    // harmonics of one cycle by a direct Fourier sum
    const N = 3600, amp = [];
    for (let n = 1; n <= 49; n++) {
      let re = 0, im = 0;
      for (let k = 0; k < N; k++) { const v = cur(360 * k / N), a = TAU * n * k / N; re += v * Math.cos(a); im -= v * Math.sin(a); }
      amp[n] = 2 * Math.hypot(re, im) / N;
    }
    const pc = (n) => 100 * amp[n] / amp[1];
    let s2 = 0; for (let n = 2; n <= 49; n++) s2 += pc(n) * pc(n);
    const P = App.plot(host, { w: App.BW, h: 210, x: [0, 16], y: [0, 125], xticks: [1, 3, 5, 7, 9, 11, 13, 15], yticks: [[0, "0"], [50, "50 %"], [100, "100 %"]], xlabel: "harmonic $n$", xlabelAnchor: "br", grid: false, pad: { l: 110, r: 24, t: 10, b: 44 } });
    const gb = P.layer();
    for (let n = 1; n <= 15; n++) {
      const p = pc(n);
      if (p < 0.5) continue;
      const x0 = P.X(n - 0.3), x1 = P.X(n + 0.3), y0 = P.Y(0), y1 = P.Y(p);
      gb.appendChild(sv("rect", { x: x0, y: y1, width: x1 - x0, height: y0 - y1, class: n === 1 ? "f2" : "f1" }));
      if (p >= 5) P.label(n, p, num(p, 0), "b", n === 1 ? "c2" : "c1");
    }
    host.appendChild(ui.row(ui.read("THD (total harmonic distortion) = <b>" + num(Math.sqrt(s2), 0) + " %</b> \u00b7 the 3rd harmonic is " + num(pc(3), 0) + " % of the fundamental")));
    return null;
  };

  /* 3. rectangular pulse train: duty cycle and the lines c_n under the sinc envelope */
  W.pulseTrain = function (host, cfg) {
    const T = App.plot(host, { w: App.BW, h: 160, x: [-1.5, 1.5], y: [-0.2, 1.3], xticks: [-1.5, -1, -0.5, 0, 0.5, 1, 1.5], yticks: [0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 56, r: 100, t: 10, b: 44 } });
    const xs = D.linspace(-1.5, 1.5, 3001);
    const path = T.line(xs, xs, "s1");
    const S = App.plot(host, { w: App.BW, h: 230, x: [-12.5, 12.5], y: [-0.13, 0.55], xticks: [-12, -8, -4, 0, 4, 8, 12], yticks: [0, [0.5, "0.5"]], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 110, t: 10, b: 44 } });
    const fs = D.linspace(-12.5, 12.5, 1001);
    const env = S.line(fs, fs, "sd pl-dash pl-thin");
    const g = S.layer();
    const read = ui.read("");
    const sD = ui.slider("$d$ =", { min: 0.05, max: 0.5, step: 0.05, value: cfg.d || 0.25, fmt: (v) => num(v), w: 260 }, () => draw());
    function draw() {
      const d = sD.get();
      T.set(path, xs, xs.map((t) => { const u = ((t % 1) + 1.5) % 1 - 0.5; return Math.abs(u) < d / 2 ? 1 : 0; }));
      S.set(env, fs, fs.map((f) => d * D.sinc(f * d)));
      S.clear(g);
      for (let n = -12; n <= 12; n++) { const c = d * D.sinc(n * d); if (Math.abs(c) > 1e-9) S.stems([n], [c], "2", {}, g); }
      read.set("$\\tau$ = " + num(d, 2) + " ms \u00b7 DC value $Ad$ = " + num(d) + " \u00b7 first zero at <b>" + num(1 / d, 1) + " kHz</b>");
    }
    host.appendChild(ui.row(sD, read));
    draw();
    return null;
  };

  /* 4. power of each harmonic as a percent of the total power (Parseval) */
  W.parseval = function (host, cfg) {
    const SIG = {
      // one-sided power of line n (n = 0 is DC) and the total power
      square: { p: (n) => (n % 2 ? 8 / (n * n * Math.PI * Math.PI) : 0), P: 1 },
      pulse: { p: (n) => { const c = 0.25 * D.sinc(0.25 * n); return n ? 2 * c * c : c * c; }, P: 0.25 },
    };
    const P = App.plot(host, { w: App.BW, h: 350, x: [-0.6, 15.6], y: [0, 90], xticks: D.linspace(0, 15, 16), yticks: [0, 20, 40, 60, 80], xlabel: "$n$", pad: { l: 64, r: 30, t: 44, b: 44 } });
    const g = P.layer();
    let labs = [];
    const read = ui.read("");
    const seg = ui.seg([["square", "Square wave"], ["pulse", "Pulse train, $d = 0.25$"]], cfg.start || "square", () => draw());
    const sN = ui.slider("$N$ =", { min: 0, max: 15, step: 1, value: cfg.N == null ? 5 : cfg.N, digits: 0, w: 260 }, () => draw());
    function draw() {
      const s = SIG[seg.get()], N = sN.get();
      P.clear(g);
      labs.forEach((n) => n.remove()); labs = [];
      let sum = 0;
      for (let n = 0; n <= 15; n++) {
        const pc = 100 * s.p(n) / s.P;
        if (n <= N) sum += pc;
        if (pc < 0.01) continue;
        const x0 = P.X(n - 0.32), x1 = P.X(n + 0.32), y0 = P.Y(0), y1 = P.Y(Math.min(pc, 90));
        g.appendChild(sv("rect", { x: x0, y: y1, width: x1 - x0, height: y0 - y1, class: n <= N ? "f1" : "fd", style: n <= N ? "" : "opacity:.35" }));
        if (pc >= 1) labs.push(P.label(n, Math.min(pc, 90), num(pc, pc < 10 ? 1 : 0), "b", n <= N ? "c1" : "dim"));
      }
      read.set("lines $n = 0$ to " + N + " carry <b>" + num(sum, 1) + " %</b> of the power");
    }
    host.append(ui.row(seg, sN), ui.row(read));
    draw();
    return null;
  };

  /* 5. pulse train with a longer and longer period: the lines T0*c_n fill the curve X(f)
     cfg.T0: "2" | "4" | "8" | "inf"; cfg.all: [T0, ...] one row per period */
  const TAU1 = 1;   // the pulse width, 1 ms
  const trainAt = (t, T0) => {
    if (T0 === Infinity) return Math.abs(t) < TAU1 / 2 ? 1 : 0;
    const u = ((t % T0) + T0 * 1.5) % T0 - T0 / 2;
    return Math.abs(u) < TAU1 / 2 ? 1 : 0;
  };
  function limitLines(S, fs, T0, g) {
    if (T0 === Infinity) { S.line(fs, fs.map((f) => TAU1 * D.sinc(f * TAU1)), "s2", g); return; }
    const f0 = 1 / T0, xs = [], ys = [];
    for (let n = -Math.floor(4.2 / f0); n <= Math.floor(4.2 / f0); n++) { xs.push(n * f0); ys.push(TAU1 * D.sinc(n * f0 * TAU1)); }
    thinLines(S, xs, ys, "2", g);
  }
  W.ftLimit = function (host, cfg) {
    const fs = D.linspace(-4.2, 4.2, 1001);
    const ts = D.linspace(-6, 6, 2401);
    const key = (k) => (k === "inf" ? Infinity : +k);
    if (cfg.all) {
      (cfg.all.length ? cfg.all : ["2", "8", "inf"]).forEach((k) => {
        const T0 = key(k), row = pairRow(host);
        const Tp = App.plot(row, { w: 430, h: 140, x: [-6, 6], y: [-0.2, 1.3], xticks: [-6, -4, -2, 0, 2, 4, 6], yticks: [], grid: false, pad: { l: 20, r: 20, t: 6, b: 40 } });
        Tp.line(ts, ts.map((t) => trainAt(t, T0)), "s1");
        const S = App.plot(row, { w: App.BW - 450, h: 140, x: [-4.2, 4.2], y: [-0.3, 1.2], xticks: [-4, -2, 0, 2, 4], yticks: [], xaxis: "zero", grid: false, pad: { l: 20, r: 160, t: 6, b: 40 } });
        limitLines(S, fs, T0, S.layer());
        S.labelPx(App.BW - 450, 60, T0 === Infinity ? "one pulse" : "$T_0$ = " + k + " ms", "r");
      });
      return null;
    }
    const T = App.plot(host, { w: App.BW, h: 150, x: [-6, 6], y: [-0.2, 1.3], xticks: [-6, -4, -2, 0, 2, 4, 6], yticks: [0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 56, r: 100, t: 10, b: 44 } });
    const path = T.line(ts, ts, "s1");
    const S = App.plot(host, { w: App.BW, h: 240, x: [-4.2, 4.2], y: [-0.3, 1.2], xticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], yticks: [0, 1], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 110, t: 14, b: 44 } });
    const env = S.line(fs, fs.map((f) => TAU1 * D.sinc(f * TAU1)), "sd pl-dash pl-thin");
    const g = S.layer();
    const read = ui.read("");
    const seg = ui.seg([["2", "$T_0$ = 2 ms"], ["4", "4 ms"], ["8", "8 ms"], ["inf", "one pulse"]], cfg.T0 || "2", () => draw());
    function draw() {
      const T0 = key(seg.get());
      T.set(path, ts, ts.map((t) => trainAt(t, T0)));
      S.clear(g);
      env.style.display = T0 === Infinity ? "none" : "";
      limitLines(S, fs, T0, g);
      read.set(T0 === Infinity ? "one pulse: $X(0) = \\tau$ = <b>1\u00a0mV/Hz</b> \u00b7 first zero at $1/\\tau$ = <b>1\u00a0kHz</b>" : "$T_0$ = " + T0 + "\u00a0ms \u00b7 line spacing $f_0 = 1/T_0$ = <b>" + num(1 / T0, 3) + "\u00a0kHz</b>");
    }
    host.appendChild(ui.row(seg, read));
    draw();
    return null;
  };

  /* 6. rectangular pulse and its sinc spectrum: cfg.tau in ms; cfg.all: [tau, ...] one row each */
  W.rectSinc = function (host, cfg) {
    const ts = D.linspace(-2, 2, 1601);
    const fs = D.linspace(-8.4, 8.4, 1601);
    const spec = (tau) => fs.map((f) => tau * D.sinc(f * tau));
    if (cfg.all) {
      (cfg.all.length ? cfg.all : [2, 1, 0.5]).forEach((tau) => {
        const row = pairRow(host);
        const Tp = App.plot(row, { w: 360, h: 140, x: [-2, 2], y: [-0.2, 1.3], xticks: [-2, -1, 0, 1, 2], yticks: [], grid: false, pad: { l: 20, r: 20, t: 6, b: 40 } });
        Tp.line(ts, ts.map((t) => (Math.abs(t) < tau / 2 ? 1 : 0)), "s1");
        const S = App.plot(row, { w: App.BW - 380, h: 140, x: [-8.4, 8.4], y: [-0.5, 2.25], xticks: [-8, -4, -2, 0, 2, 4, 8], yticks: [], xaxis: "zero", grid: false, pad: { l: 20, r: 170, t: 6, b: 40 } });
        const X = spec(tau);
        lobe(S, fs, X, 1 / tau, "f2");
        S.line(fs, X, "s2");
        S.labelPx(App.BW - 380, 60, "$\\tau$ = " + num(tau) + " ms", "r");
      });
      return null;
    }
    const T = App.plot(host, { w: App.BW, h: 160, x: [-2, 2], y: [-0.2, 1.3], xticks: [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2], yticks: [0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 72, r: 100, t: 10, b: 44 } });
    const path = T.line(ts, ts, "s1");
    const S = App.plot(host, { w: App.BW, h: 230, x: [-8.4, 8.4], y: [-0.5, 2.25], xticks: [-8, -6, -4, -2, 0, 2, 4, 6, 8], yticks: [0, 1, 2], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 72, r: 110, t: 14, b: 44 } });
    const ga = S.layer();
    const curve = S.line(fs, fs, "s2");
    const g = S.layer();
    const read = ui.read("");
    const sT = ui.slider("$\\tau$ =", { min: 0.25, max: 2, step: 0.25, value: cfg.tau || 1, fmt: (v) => num(v), unit: "ms", w: 300 }, () => draw());
    function draw() {
      const tau = sT.get(), B = 1 / tau, X = spec(tau);
      T.set(path, ts, ts.map((t) => (Math.abs(t) < tau / 2 ? 1 : 0)));
      S.set(curve, fs, X);
      S.clear(ga);
      lobe(S, fs, X, B, "f2", ga);
      S.clear(g);
      if (B < 8.4) { S.dot(-B, 0, "f2 s2", 7, g); S.dot(B, 0, "f2 s2", 7, g); }
      read.set("$X(0) = \\tau$ = <b>" + num(tau) + " mV/Hz</b> \u00b7 first zero at $1/\\tau$ = <b>" + num(B) + " kHz</b>");
    }
    host.appendChild(ui.row(sT, read));
    draw();
    return null;
  };

  /* 7. transform pairs: the signal and its spectrum side by side
     cfg.start: one pair; cfg.all: [key, ...] one row per pair */
  const PAIRS = {
    rect: { t: { x: [-1.5, 1.5], y: [-0.25, 1.3], f: (t) => (Math.abs(t) < 0.5 ? 1 : 0), ticks: [[-0.5, "$-\\tau/2$"], [0.5, "$\\tau/2$"]] },
      F: { x: [-3.5, 3.5], y: [-0.35, 1.3], f: (f) => D.sinc(f), ticks: [[-2, "$-2/\\tau$"], [-1, "$-1/\\tau$"], [1, "$1/\\tau$"], [2, "$2/\\tau$"]] },
      note: "$\\rect(t/\\tau) \\leftrightarrow \\tau\\sinc(f\\tau)$: a short pulse has a wide spectrum." },
    sinc: { t: { x: [-2, 2], y: [-0.35, 1.3], f: (t) => D.sinc(2 * t), ticks: [[-1, "$-1/W$"], [1, "$1/W$"]] },
      F: { x: [-1.5, 1.5], y: [-0.25, 1.3], f: (f) => (Math.abs(f) < 0.5 ? 1 : 0), ticks: [[-0.5, "$-W$"], [0.5, "$W$"]] },
      note: "$\\sinc(2Wt) \\leftrightarrow \\rect(f/2W)/(2W)$: no frequencies above $W$." },
    exp: { t: { x: [-1, 4], y: [-0.25, 1.3], f: (t) => (t >= 0 ? Math.exp(-t) : 0), ticks: [[1, "$1/a$"], [2, "$2/a$"], [3, "$3/a$"]] },
      F: { x: [-1, 1], y: [-0.1, 1.3], f: (f) => 1 / Math.hypot(1, TAU * f), ticks: [[-1 / Math.PI, "$-a/\\pi$"], [1 / Math.PI, "$a/\\pi$"]], ylabel: "$|X(f)|$" },
      note: "$e^{-at}u(t) \\leftrightarrow 1/(a + j2\\pi f)$: plot of $|X(f)|$, which falls as $1/f$." },
    imp: { t: { x: [-2, 2], y: [-0.25, 1.3], stems: [[0, 1]], ticks: [[-1, "$-1$"], [1, "$1$"]] },
      F: { x: [-2, 2], y: [-0.25, 1.3], f: () => 1, ticks: [[-1, "$-1$"], [1, "$1$"]] },
      note: "$\\delta(t) \\leftrightarrow 1$: all frequencies with the same size." },
    dc: { t: { x: [-2, 2], y: [-0.25, 1.3], f: () => 1, ticks: [[-1, "$-1$"], [1, "$1$"]] },
      F: { x: [-2, 2], y: [-0.25, 1.3], stems: [[0, 1]], ticks: [[-1, "$-1$"], [1, "$1$"]] },
      note: "$1 \\leftrightarrow \\delta(f)$: a constant has all of its spectrum at $f = 0$." },
    cos: { t: { x: [-2, 2], y: [-1.3, 1.3], f: (t) => Math.cos(TAU * t), ticks: [[-1, "$-T_0$"], [1, "$T_0$"]], xzero: true },
      F: { x: [-2, 2], y: [-0.25, 1.3], stems: [[-1, 0.5], [1, 0.5]], ticks: [[-1, "$-f_0$"], [1, "$f_0$"]] },
      note: "$\\cos(2\\pi f_0 t) \\leftrightarrow [\\delta(f - f_0) + \\delta(f + f_0)]/2$: two lines of the height 1/2." },
  };
  function drawPair(b1, b2, p, TW, FW, H, small) {
    [[b1, p.t, TW, "$t$", "$x(t)$", "s1", "1"], [b2, p.F, FW, "$f$", p.F.ylabel || "$X(f)$", "s2", "2"]].forEach(([box, s, w, xl, yl, cls, c]) => {
      const P = App.plot(box, { w, h: H, x: s.x, y: s.y, xticks: [[0, "0"]].concat(s.ticks), yticks: [], xlabel: xl, ylabel: small ? "" : yl, yaxis: "zero", xaxis: "zero", grid: false, pad: small ? { l: 20, r: 40, t: 8, b: 44 } : { l: 20, r: 40, t: 50, b: 44 } });
      if (s.f) { const xs = D.linspace(s.x[0], s.x[1], 1201); P.line(xs, xs.map(s.f), cls); }
      if (s.stems) P.stems(s.stems.map((q) => q[0]), s.stems.map((q) => q[1]), c, { arrow: true });
    });
  }
  W.ftPairs = function (host, cfg) {
    const TW = 520, FW = App.BW - TW - 40;
    if (cfg.all) {
      (cfg.all.length ? cfg.all : ["sinc", "imp", "cos"]).forEach((k) => {
        const row = h("div", { class: "s-row", style: { gap: "40px" } });
        host.appendChild(row);
        const b1 = h("div"), b2 = h("div");
        row.append(b1, b2);
        drawPair(b1, b2, PAIRS[k], TW, FW, 150, true);
      });
      return null;
    }
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const box1 = h("div"), box2 = h("div");
    row.append(box1, box2);
    const note = ui.read("");
    function draw(k) {
      box1.replaceChildren(); box2.replaceChildren();
      drawPair(box1, box2, PAIRS[k], TW, FW, 310, false);
      note.set(PAIRS[k].note);
    }
    const seg = ui.seg([["rect", "Pulse"], ["sinc", "Sinc"], ["exp", "Exponential"], ["imp", "Impulse"], ["dc", "DC"], ["cos", "Cosine"]], cfg.start || "rect", (v) => draw(v));
    host.append(ui.row(seg), h("div", { class: "as-note" }, note.el));
    draw(seg.get());
    return null;
  };

  /* 8. modulation moves the spectrum of the message to the carrier frequency */
  W.modShift = function (host, cfg) {
    const T = App.plot(host, { w: App.BW, h: 150, x: [-3, 3], y: [-1.25, 1.25], xticks: [-3, -2, -1, 0, 1, 2, 3], yticks: [-1, 0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 100, t: 10, b: 44 } });
    const ts = D.linspace(-3, 3, 3001);
    const envP = T.line(ts, ts, "sd pl-dash pl-thin"), envN = T.line(ts, ts, "sd pl-dash pl-thin");
    const xp = T.line(ts, ts, "s1 pl-thin");
    const S = App.plot(host, { w: App.BW, h: 210, x: [-10.5, 10.5], y: [0, 1.2], xticks: [-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10], yticks: [[0.5, "0.5"], [1, "1"]], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 56, r: 110, t: 14, b: 44 } });
    const fs = D.linspace(-10.5, 10.5, 2101);
    const mLine = S.line(fs, fs, "sd pl-dash");
    const xArea = S.area(fs, fs, "f2"), xLine = S.line(fs, fs, "s2");
    const read = ui.read("");
    const sF = ui.slider("$f_c$ =", { min: 2, max: 8, step: 0.5, value: cfg.fc || 5, fmt: (v) => num(v, 1), unit: "kHz", w: 240 }, () => draw());
    const sW = ui.slider("$W$ =", { min: 0.5, max: 2, step: 0.25, value: cfg.W || 1, fmt: (v) => num(v), unit: "kHz", w: 240 }, () => draw());
    function draw() {
      const fc = sF.get(), Wb = sW.get();
      const m = ts.map((t) => Math.pow(D.sinc(Wb * t), 2));
      T.set(envP, ts, m); T.set(envN, ts, m.map((v) => -v));
      T.set(xp, ts, ts.map((t, i) => m[i] * Math.cos(TAU * fc * t)));
      S.set(mLine, fs, fs.map((f) => D.tri(f / Wb)));
      const X = fs.map((f) => 0.5 * D.tri((f - fc) / Wb) + 0.5 * D.tri((f + fc) / Wb));
      S.set(xLine, fs, X);
      let d = "M" + S.X(fs[0]) + "," + S.Y(0);
      fs.forEach((f, i) => { d += "L" + S.X(f).toFixed(1) + "," + S.Y(X[i]).toFixed(1); });
      xArea.setAttribute("d", d + "L" + S.X(fs[fs.length - 1]) + "," + S.Y(0) + "Z");
      read.set("$X(f)$ uses " + num(fc - Wb) + " to " + num(fc + Wb) + " kHz: the bandwidth is $2W$ = <b>" + num(2 * Wb) + " kHz</b>");
    }
    host.append(ui.row(sF, sW), ui.row(read));
    draw();
    return null;
  };

  /* two-sided line spectra with value labels; returns a draw(lines) function */
  function linePlot(host, o) {
    const P = App.plot(host, { w: o.w || App.BW, h: o.h, x: o.x, y: [0, o.ymax], xticks: o.ticks, yticks: [], yaxisLine: false, yaxis: "zero", xlabel: o.xlabel, xlabelAnchor: "bl", grid: false, pad: { l: 30, r: 110, t: 44, b: 44 } });
    P.labelPx(0, 0, o.name, "tl", "dim");
    const g = P.layer();
    let labs = [];
    return function (ls, cls) {
      P.clear(g);
      labs.forEach((n) => n.remove()); labs = [];
      ls.forEach(([f, a]) => {
        if (Math.abs(a) < 1e-9 || f < o.x[0] || f > o.x[1]) return;
        P.stems([f], [a], cls || "2", { arrow: true }, g);
        labs.push(P.label(f, a, num(a), "b", "c" + (cls || "2")));
      });
    };
  }
  const shiftLines = (ms, A, fc) => [].concat(...ms.map(([f, a]) => [[f + fc, a * A / 2], [f - fc, a * A / 2]]));

  /* 9. the line spectrum of a product modulator x(t) = A m(t) cos(2 pi fc t) */
  W.lineMod = function (host, cfg) {
    const ML = cfg.m || [[-25, 1], [-10, 2], [10, 2], [25, 1]];
    const ticks = [-150, -100, -50, 0, 50, 100, 150];
    const drawM = linePlot(host, { h: 150, x: [-165, 165], ymax: 2.6, ticks, xlabel: "$f$ (Hz)", name: "$M(f)$" });
    const drawX = linePlot(host, { h: 180, x: [-165, 165], ymax: 5, ticks, xlabel: "$f$ (Hz)", name: "$X(f)$" });
    drawM(ML, "1");
    const read = ui.read("");
    const sA = ui.slider("$A$ =", { min: 1, max: 4, step: 0.5, value: cfg.A || 3, fmt: (v) => num(v, 1), w: 200 }, () => draw());
    const sF = ui.slider("$f_c$ =", { min: 50, max: 140, step: 10, value: cfg.fc || 100, digits: 0, unit: "Hz", w: 260 }, () => draw());
    function draw() {
      const A = sA.get(), fc = sF.get();
      drawX(shiftLines(ML, A, fc), "2");
      const pos = ML.filter((l) => l[0] > 0).map((l) => "$f_c \\pm " + l[0] + "$");
      read.set("lines at " + pos.join(" and ") + " Hz, with $A/2$ = " + num(A / 2) + " times the heights of $M(f)$");
    }
    host.append(ui.row(sA, sF), ui.row(read));
    draw();
    return null;
  };

  /* 10. static figure: line spectra given as data (for exercises), side by side
     (cfg.col: one above the other); cfg.plots: [{ name, w, h, x, ticks, ymax, lines: [[f, a]], cls }] */
  W.specFig = function (host, cfg) {
    const row = h("div", { class: cfg.col ? "s-col" : "s-row", style: { gap: cfg.col ? "8px" : "40px" } });
    host.appendChild(row);
    cfg.plots.forEach((p) => {
      const draw = linePlot(row, { w: p.w, h: p.h || 300, x: p.x, ymax: p.ymax, ticks: p.ticks, xlabel: cfg.xlabel, name: p.name });
      draw(p.lines, p.cls);
    });
    return null;
  };

  /* 11. modulation and coherent demodulation in the frequency domain
     cfg.panels: the panels to show, e.g. [0, 1]; default all four (2 x 2) */
  W.demod = function (host, cfg) {
    const fs = D.linspace(-12.5, 12.5, 2501), fc = 5;
    const M = (f) => D.tri(f);
    const PANELS = [
      { name: "$M(f)$: the message", f: (f) => M(f) },
      { name: "$X(f)$: after the modulator", f: (f) => 0.5 * M(f - fc) + 0.5 * M(f + fc) },
      { name: "$V(f)$: after the second multiplier", f: (f) => 0.5 * M(f) + 0.25 * M(f - 2 * fc) + 0.25 * M(f + 2 * fc), lpf: true },
      { name: "$Y(f)$: after the low-pass filter", f: (f) => 0.5 * M(f) },
    ];
    const show = cfg.panels || [0, 1, 2, 3];
    const two = show.length <= 2;
    const grid = h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: "24px", rowGap: "8px" } });
    host.appendChild(grid);
    const PW = (App.BW - 24) / 2;
    show.forEach((i) => {
      const p = PANELS[i];
      const P = App.plot(grid, { w: PW, h: two ? 300 : 200, x: [-12.5, 12.5], y: [0, 1.2], xticks: [-10, -5, 0, 5, 10], yticks: [], yaxisLine: false, yaxis: "zero", grid: false, pad: { l: 20, r: 30, t: 44, b: 44 } });
      P.labelPx(0, 0, p.name, "tl", "c" + (i + 1));
      const ys = fs.map(p.f);
      P.area(fs, ys, "f" + (i + 1));
      P.line(fs, ys, "s" + (i + 1));
      if (p.lpf) { P.seg(-2.5, 0, -2.5, 0.75, "sd pl-dash pl-thin"); P.seg(-2.5, 0.75, 2.5, 0.75, "sd pl-dash pl-thin"); P.seg(2.5, 0.75, 2.5, 0, "sd pl-dash pl-thin"); P.labelPx(P.X(2.5) + 8, P.Y(0.75), "filter", "bl", "dim"); }
    });
    return null;
  };
})();
