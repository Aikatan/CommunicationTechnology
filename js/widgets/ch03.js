/* ============================================================
   widgets/ch03.js - Chapter 3: Fourier Series and Fourier Transform
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "\u2212");
  const degTick = [[-180, "\u2212180°"], [0, "0"], [180, "180°"]];
  const wrap = (d) => ((d + 180) % 360 + 360) % 360 - 180;
  // a curve of phase values in degrees, broken where it wraps from -180 to 180
  const breakWraps = (ys) => ys.map((y, i) => (i && Math.abs(y - ys[i - 1]) > 180 ? null : y));
  // thin spectral lines with small dots (for many lines close together)
  function thinLines(P, xs, ys, cls, g) {
    xs.forEach((x, i) => {
      if (Math.abs(ys[i]) < 1e-9) return;
      P.seg(x, 0, x, ys[i], "pl-thin s" + cls, g);
      P.dot(x, ys[i], "f" + cls + " s" + cls, 4, g);
    });
  }

  /* 1. a square wave built from its odd harmonics */
  W.harmonics = function (host, cfg) {
    const T = App.plot(host, { w: App.BW, h: 230, x: [0, 2], y: [-1.45, 1.45], xticks: [[0, "0"], [0.5, "$T_0/2$"], [1, "$T_0$"], [1.5, "$3T_0/2$"], [2, "$2T_0$"]], yticks: [-1, 0, 1], xaxis: "zero", pad: { l: 56, r: 24, t: 10, b: 44 } });
    const xs = D.linspace(0, 2, 2000);
    T.line(xs, xs.map((t) => D.square(t, 1)), "sd pl-dash");
    const path = T.line(xs, xs, "s1");
    const S = App.plot(host, { w: App.BW, h: 160, x: [0, 26], y: [0, 1.6], xticks: [[1, "$f_0$"], [5, "$5f_0$"], [10, "$10f_0$"], [15, "$15f_0$"], [20, "$20f_0$"], [25, "$25f_0$"]], yticks: [], grid: false, pad: { l: 56, r: 24, t: 10, b: 44 } });
    const g = S.layer();
    const read = ui.read("");
    const sN = ui.slider("$N$ =", { min: 1, max: 25, step: 2, value: cfg.N || 5, digits: 0, w: 320 }, () => draw());
    function draw() {
      const N = sN.get();
      const ns = []; for (let n = 1; n <= N; n += 2) ns.push(n);
      const ys = xs.map((t) => ns.reduce((s, n) => s + 4 / (n * Math.PI) * Math.sin(TAU * n * t), 0));
      T.set(path, xs, ys);
      S.clear(g);
      for (let n = 1; n <= 25; n += 2) S.stems([n], [4 / (n * Math.PI)], n <= N ? "1" : "d", {}, g);
      const peak = Math.max(...ys), pw = ns.reduce((s, n) => s + 8 / (n * n * Math.PI * Math.PI), 0);
      read.set("peak <b>" + num(peak, 2) + "</b> \u00b7 power <b>" + num(pw * 100, 1) + " %</b> of the square wave");
    }
    host.appendChild(ui.row(sN, read));
    draw();
    return null;
  };

  /* 2. rectangular pulse train: duty cycle and the lines c_n under the sinc envelope */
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
      read.set("$\\tau$ = " + num(d, 2) + " ms \u00b7 $c_0$ = " + num(d) + " \u00b7 first zero at <b>" + num(1 / d, 1) + " kHz</b>");
    }
    host.appendChild(ui.row(sD, read));
    draw();
    return null;
  };

  /* 3. power of each harmonic as a percent of the total power (Parseval) */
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

  /* 4. pulse train with a longer and longer period: the lines T0*c_n fill the curve X(f) */
  W.ftLimit = function (host, cfg) {
    const tau = 1;
    const T = App.plot(host, { w: App.BW, h: 150, x: [-6, 6], y: [-0.2, 1.3], xticks: [-6, -4, -2, 0, 2, 4, 6], yticks: [0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 56, r: 100, t: 10, b: 44 } });
    const ts = D.linspace(-6, 6, 2401);
    const path = T.line(ts, ts, "s1");
    const S = App.plot(host, { w: App.BW, h: 240, x: [-4.2, 4.2], y: [-0.3, 1.2], xticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], yticks: [0, 1], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 110, t: 14, b: 44 } });
    const fs = D.linspace(-4.2, 4.2, 1001);
    const env = S.line(fs, fs.map((f) => tau * D.sinc(f * tau)), "sd pl-dash pl-thin");
    const g = S.layer();
    const read = ui.read("");
    const seg = ui.seg([["2", "$T_0$ = 2 ms"], ["4", "4 ms"], ["8", "8 ms"], ["inf", "one pulse"]], cfg.T0 || "2", () => draw());
    function draw() {
      const k = seg.get(), T0 = k === "inf" ? Infinity : +k;
      T.set(path, ts, ts.map((t) => {
        if (T0 === Infinity) return Math.abs(t) < tau / 2 ? 1 : 0;
        const u = ((t % T0) + T0 * 1.5) % T0 - T0 / 2;
        return Math.abs(u) < tau / 2 ? 1 : 0;
      }));
      S.clear(g);
      if (T0 === Infinity) {
        env.style.display = "none";
        S.line(fs, fs.map((f) => tau * D.sinc(f * tau)), "s2", g);
        read.set("one pulse: a continuous spectrum $X(f) = \\tau\\sinc(f\\tau)$");
      } else {
        env.style.display = "";
        const f0 = 1 / T0, xs = [], ys = [];
        for (let n = -Math.floor(4.2 / f0); n <= Math.floor(4.2 / f0); n++) { xs.push(n * f0); ys.push(tau * D.sinc(n * f0 * tau)); }
        thinLines(S, xs, ys, "2", g);
        read.set("line spacing $f_0 = 1/T_0$ = <b>" + num(f0, 3) + " kHz</b>");
      }
    }
    host.appendChild(ui.row(seg, read));
    draw();
    return null;
  };

  /* 5. rectangular pulse and its sinc spectrum: width slider */
  W.rectSinc = function (host, cfg) {
    const T = App.plot(host, { w: App.BW, h: 160, x: [-2, 2], y: [-0.2, 1.3], xticks: [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2], yticks: [0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 72, r: 100, t: 10, b: 44 } });
    const ts = D.linspace(-2, 2, 1601);
    const path = T.line(ts, ts, "s1");
    const S = App.plot(host, { w: App.BW, h: 230, x: [-8.4, 8.4], y: [-0.5, 2.25], xticks: [-8, -6, -4, -2, 0, 2, 4, 6, 8], yticks: [0, 1, 2], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 72, r: 110, t: 14, b: 44 } });
    const fs = D.linspace(-8.4, 8.4, 1601);
    const area = S.area(fs, fs, "f2");
    const curve = S.line(fs, fs, "s2");
    const g = S.layer();
    const read = ui.read("");
    const sT = ui.slider("$\\tau$ =", { min: 0.25, max: 2, step: 0.25, value: cfg.tau || 1, fmt: (v) => num(v), unit: "ms", w: 300 }, () => draw());
    function draw() {
      const tau = sT.get(), B = 1 / tau;
      T.set(path, ts, ts.map((t) => (Math.abs(t) < tau / 2 ? 1 : 0)));
      const X = fs.map((f) => tau * D.sinc(f * tau));
      S.set(curve, fs, X);
      // the main lobe, from -1/tau to 1/tau, is shaded
      const ins = fs.map((f, i) => (Math.abs(f) <= B ? X[i] : 0));
      let d = "M" + S.X(fs[0]) + "," + S.Y(0);
      fs.forEach((f, i) => { d += "L" + S.X(f).toFixed(1) + "," + S.Y(ins[i]).toFixed(1); });
      area.setAttribute("d", d + "L" + S.X(fs[fs.length - 1]) + "," + S.Y(0) + "Z");
      S.clear(g);
      if (B < 8.4) { S.dot(-B, 0, "f2 s2", 7, g); S.dot(B, 0, "f2 s2", 7, g); }
      read.set("$X(0) = \\tau$ = <b>" + num(tau) + " mV/Hz</b> \u00b7 first zero at $1/\\tau$ = <b>" + num(B) + " kHz</b>");
    }
    host.appendChild(ui.row(sT, read));
    draw();
    return null;
  };

  /* 6. a gallery of transform pairs: the signal and its spectrum side by side */
  W.ftPairs = function (host, cfg) {
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const box1 = h("div"), box2 = h("div");
    row.append(box1, box2);
    const note = ui.read("");
    const PAIRS = {
      rect: { t: { x: [-1.5, 1.5], y: [-0.25, 1.3], f: (t) => (Math.abs(t) < 0.5 ? 1 : 0), ticks: [[-0.5, "$-\\tau/2$"], [0.5, "$\\tau/2$"]] },
        F: { x: [-3.5, 3.5], y: [-0.35, 1.3], f: (f) => D.sinc(f), ticks: [[-2, "$-2/\\tau$"], [-1, "$-1/\\tau$"], [1, "$1/\\tau$"], [2, "$2/\\tau$"]] },
        note: "$\\rect(t/\\tau) \\leftrightarrow \\tau\\sinc(f\\tau)$: a short pulse has a wide spectrum." },
      sinc: { t: { x: [-2, 2], y: [-0.35, 1.3], f: (t) => D.sinc(2 * t), ticks: [[-1, "$-1/W$"], [1, "$1/W$"]] },
        F: { x: [-1.5, 1.5], y: [-0.25, 1.3], f: (f) => (Math.abs(f) < 0.5 ? 1 : 0), ticks: [[-0.5, "$-W$"], [0.5, "$W$"]] },
        note: "$\\sinc(2Wt) \\leftrightarrow \\rect(f/2W)/(2W)$: a sinc pulse has a band-limited spectrum." },
      exp: { t: { x: [-1, 4], y: [-0.25, 1.3], f: (t) => (t >= 0 ? Math.exp(-t) : 0), ticks: [[1, "$1/a$"], [2, "$2/a$"], [3, "$3/a$"]] },
        F: { x: [-1, 1], y: [-0.1, 1.3], f: (f) => 1 / Math.hypot(1, TAU * f), ticks: [[-1 / Math.PI, "$-a/\\pi$"], [1 / Math.PI, "$a/\\pi$"]], ylabel: "$|X(f)|$" },
        note: "$e^{-at}u(t) \\leftrightarrow 1/(a + j2\\pi f)$: plot of $|X(f)|$, which falls as $1/f$." },
      imp: { t: { x: [-2, 2], y: [-0.25, 1.3], stems: [[0, 1]], ticks: [[-1, "$-1$"], [1, "$1$"]] },
        F: { x: [-2, 2], y: [-0.25, 1.3], f: () => 1, ticks: [[-1, "$-1$"], [1, "$1$"]] },
        note: "$\\delta(t) \\leftrightarrow 1$: an impulse contains all frequencies with the same size." },
      dc: { t: { x: [-2, 2], y: [-0.25, 1.3], f: () => 1, ticks: [[-1, "$-1$"], [1, "$1$"]] },
        F: { x: [-2, 2], y: [-0.25, 1.3], stems: [[0, 1]], ticks: [[-1, "$-1$"], [1, "$1$"]] },
        note: "$1 \\leftrightarrow \\delta(f)$: a constant has all of its spectrum at $f = 0$." },
      cos: { t: { x: [-2, 2], y: [-1.3, 1.3], f: (t) => Math.cos(TAU * t), ticks: [[-1, "$-T_0$"], [1, "$T_0$"]], xzero: true },
        F: { x: [-2, 2], y: [-0.25, 1.3], stems: [[-1, 0.5], [1, 0.5]], ticks: [[-1, "$-f_0$"], [1, "$f_0$"]] },
        note: "$\\cos(2\\pi f_0 t) \\leftrightarrow [\\delta(f - f_0) + \\delta(f + f_0)]/2$: two lines of the height 1/2." },
    };
    const TW = 520, FW = App.BW - TW - 40, H = 310;
    function draw(k) {
      const p = PAIRS[k];
      box1.replaceChildren(); box2.replaceChildren();
      [[box1, p.t, TW, "$t$", "$x(t)$", "s1", "1"], [box2, p.F, FW, "$f$", p.F.ylabel || "$X(f)$", "s2", "2"]].forEach(([box, s, w, xl, yl, cls, c]) => {
        const P = App.plot(box, { w, h: H, x: s.x, y: s.y, xticks: [[0, "0"]].concat(s.ticks), yticks: [], xlabel: xl, ylabel: yl, yaxis: "zero", xaxis: "zero", grid: false, pad: { l: 20, r: 40, t: 50, b: 44 } });
        if (s.f) { const xs = D.linspace(s.x[0], s.x[1], 1201); P.line(xs, xs.map(s.f), cls); }
        if (s.stems) P.stems(s.stems.map((q) => q[0]), s.stems.map((q) => q[1]), c, { arrow: true });
      });
      note.set(p.note);
    }
    const seg = ui.seg([["rect", "Pulse"], ["sinc", "Sinc"], ["exp", "Exponential"], ["imp", "Impulse"], ["dc", "DC"], ["cos", "Cosine"]], cfg.start || "rect", (v) => draw(v));
    host.append(ui.row(seg), h("div", { class: "as-note" }, note.el));
    draw(seg.get());
    return null;
  };

  /* 7. a delay changes only the phase spectrum */
  W.timeShift = function (host, cfg) {
    const row = h("div", { class: "s-row", style: { gap: "30px" } });
    host.appendChild(row);
    const TW = 430;
    const T = App.plot(row, { w: TW, h: 390, x: [-1, 3], y: [-0.2, 1.3], xticks: [-1, 0, 1, 2, 3], yticks: [0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 56, r: 96, t: 14, b: 44 } });
    const ts = D.linspace(-1, 3, 1201);
    T.line(ts, ts.map((t) => (Math.abs(t) < 0.5 ? 1 : 0)), "sd pl-dash pl-thin");
    const path = T.line(ts, ts, "s1");
    const col = h("div", { class: "s-col", style: { gap: "6px" } });
    row.appendChild(col);
    const FW = App.BW - TW - 30;
    const fs = D.linspace(-3, 3, 1801);
    const common = { w: FW, x: [-3.2, 3.2], xticks: [-3, -2, -1, 0, 1, 2, 3], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", yaxis: "zero", grid: false };
    const A = App.plot(col, Object.assign({ h: 190, y: [0, 1.25], yticks: [], yaxisLine: false, pad: { l: 92, r: 116, t: 44, b: 44 } }, common));
    A.labelPx(0, 0, "$|X(f)|$", "tl", "dim");
    A.line(fs, fs.map((f) => Math.abs(D.sinc(f))), "s2");
    const P = App.plot(col, Object.assign({ h: 194, y: [-200, 200], yticks: degTick, xaxis: "zero", pad: { l: 92, r: 116, t: 30, b: 44 } }, common));
    P.labelPx(P.X(0) + 14, 0, "phase", "tl", "dim");
    const ph = P.line(fs, fs, "s2");
    const read = ui.read("");
    const sT = ui.slider("$t_0$ =", { min: 0, max: 2, step: 0.25, value: cfg.t0 == null ? 0.5 : cfg.t0, fmt: (v) => num(v), unit: "ms", w: 300 }, () => draw());
    function draw() {
      const t0 = sT.get();
      T.set(path, ts, ts.map((t) => (Math.abs(t - t0) < 0.5 ? 1 : 0)));
      const ys = fs.map((f) => wrap(-360 * f * t0 + (D.sinc(f) < -1e-9 ? 180 : 0)));
      P.set(ph, fs, breakWraps(ys));
      read.set("phase $-360^\\circ f t_0$: at $f$ = 0.5 kHz it is <b>" + num(-180 * t0, 0) + "°</b>");
    }
    host.appendChild(ui.row(sT, read));
    draw();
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
     cfg.plots: [{ name, w, h, x, ticks, ymax, lines: [[f, a]], cls }] */
  W.specFig = function (host, cfg) {
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    cfg.plots.forEach((p) => {
      const draw = linePlot(row, { w: p.w, h: p.h || 300, x: p.x, ymax: p.ymax, ticks: p.ticks, xlabel: cfg.xlabel, name: p.name });
      draw(p.lines, p.cls);
    });
    return null;
  };

  /* 11. modulation and coherent demodulation in the frequency domain (stepper) */
  W.demod = function (host) {
    const grid = h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: "24px", rowGap: "8px" } });
    host.appendChild(grid);
    const fs = D.linspace(-12.5, 12.5, 2501), fc = 5;
    const M = (f) => D.tri(f);
    const PANELS = [
      { name: "$M(f)$", f: (f) => M(f) },
      { name: "$X(f)$", f: (f) => 0.5 * M(f - fc) + 0.5 * M(f + fc) },
      { name: "$V(f)$", f: (f) => 0.5 * M(f) + 0.25 * M(f - 2 * fc) + 0.25 * M(f + 2 * fc), lpf: true },
      { name: "$Y(f)$", f: (f) => 0.5 * M(f) },
    ];
    const PW = (App.BW - 24) / 2;
    const plots = PANELS.map((p, i) => {
      const P = App.plot(grid, { w: PW, h: 190, x: [-12.5, 12.5], y: [0, 1.2], xticks: [-10, -5, 0, 5, 10], yticks: [], yaxisLine: false, yaxis: "zero", grid: false, pad: { l: 20, r: 30, t: 40, b: 44 } });
      P.labelPx(0, 0, p.name, "tl", "c" + (i + 1));
      const ys = fs.map(p.f);
      P.area(fs, ys, "f" + (i + 1));
      P.line(fs, ys, "s" + (i + 1));
      if (p.lpf) { P.seg(-2.5, 0, -2.5, 0.75, "sd pl-dash pl-thin"); P.seg(-2.5, 0.75, 2.5, 0.75, "sd pl-dash pl-thin"); P.seg(2.5, 0.75, 2.5, 0, "sd pl-dash pl-thin"); P.labelPx(P.X(2.5) + 8, P.Y(0.75), "LPF", "bl", "dim"); }
      return P;
    });
    const notes = [
      "The message $m(t)$ has the bandwidth $W$ = 1 kHz.",
      "$x(t) = m(t)\\cos(2\\pi f_c t)$ with $f_c$ = 5 kHz: two copies of height 1/2 at $\\pm f_c$.",
      "$v(t) = x(t)\\cos(2\\pi f_c t)$: copies at 0 and at $\\pm 2f_c$. The low-pass filter keeps $|f| <$ 2.5 kHz.",
      "The filter output $y(t) = m(t)/2$: the message is recovered.",
    ];
    const S = App.anim.stepper({
      steps: notes.map((note) => ({ note })),
      onStep(i) { plots.forEach((P, k) => (P.el.style.opacity = k <= i ? 1 : 0.12)); },
    });
    host.appendChild(S.el);
    return S;
  };
})();
