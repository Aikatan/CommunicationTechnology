/* ============================================================
   widgets/ch04.js - Chapter 4: Fourier Transform and Applications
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

  /* 1. pulse train with a longer and longer period: the lines T0*c_n fill the curve X(f) */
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

  /* 2. rectangular pulse and its sinc spectrum: width slider */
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

  /* 3. a gallery of transform pairs: the signal and its spectrum side by side */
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

  /* 4. a delay changes only the phase spectrum */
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

  /* 5. modulation moves the spectrum of the message to the carrier frequency */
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

  /* 6. the line spectrum of a product modulator x(t) = A m(t) cos(2 pi fc t) */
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

  /* 7. static figure: line spectra given as data (for exercises), side by side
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

  /* 8. modulation and coherent demodulation in the frequency domain (stepper) */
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

  /* 9. frequency response of a two-path channel: frequency-selective fading */
  W.multipathH = function (host, cfg) {
    const P = App.plot(host, { w: App.BW, h: 340, x: [0, 5.2], y: [0, 2.15], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 0.5, 1, 1.5, 2], xlabel: "$f$ (kHz)", ylabel: "$|H(f)|$", pad: { l: 72, r: 110, t: 40, b: 44 } });
    const fs = D.linspace(0, 5.2, 1301);
    const g = P.layer();
    const path = P.line(fs, fs, "s2");
    const read = ui.read("");
    const sB = ui.slider("$a_2$ =", { min: 0, max: 1, step: 0.1, value: cfg.b2 == null ? 0.6 : cfg.b2, fmt: (v) => num(v, 1), w: 240 }, () => draw());
    const sD = ui.slider("$\\Delta\\tau$ =", { min: 0.25, max: 2, step: 0.25, value: cfg.dt || 0.5, fmt: (v) => num(v), unit: "ms", w: 240 }, () => draw());
    function draw() {
      const b2 = sB.get(), dt = sD.get();
      P.set(path, fs, fs.map((f) => Math.hypot(1 + b2 * Math.cos(TAU * f * dt), b2 * Math.sin(TAU * f * dt))));
      P.clear(g);
      P.hline(1 + b2, "sd pl-dash", g); P.hline(1 - b2, "sd pl-dash", g);
      for (let k = 0; (k + 0.5) / dt <= 5.2; k++) P.dot((k + 0.5) / dt, 1 - b2, "f5 s5", 7, g);
      read.set("max $1 + a_2$ = <b>" + num(1 + b2, 1) + "</b> \u00b7 min $1 - a_2$ = <b>" + num(1 - b2, 1) + "</b> \u00b7 minima every $1/\\Delta\\tau$ = <b>" + num(1 / dt) + " kHz</b>");
    }
    host.append(ui.row(sB, sD), ui.row(read));
    draw();
    return null;
  };

  /* 10. energy spectral density and the energy inside a band |f| < B */
  W.esd = function (host, cfg) {
    // the fraction of the energy of a rectangular pulse in |f| < B (B in units of 1/tau), by numerical integration
    const U = D.linspace(0, 4, 4001), cum = [0];
    for (let i = 1; i < U.length; i++) cum.push(cum[i - 1] + 0.5 * (Math.pow(D.sinc(U[i - 1]), 2) + Math.pow(D.sinc(U[i]), 2)) * (U[i] - U[i - 1]));
    const SIG = {
      rect: { x: [-4.2, 4.2], ticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], unit: "kHz", psd: (f) => Math.pow(D.sinc(f), 2), frac: (B) => 2 * cum[Math.round(Math.min(4, B) * 1000)],
        slider: { min: 0.25, max: 4, step: 0.25, value: 1 }, name: "pulse, $\\tau$ = 1 ms" },
      exp: { x: [-420, 420], ticks: [-400, -300, -200, -100, 0, 100, 200, 300, 400], unit: "Hz", psd: (f) => 1 / (1 + Math.pow(TAU * f / 100, 2)), frac: (B) => 2 / Math.PI * Math.atan(TAU * B / 100),
        slider: { min: 10, max: 400, step: 10, value: 100 }, name: "$e^{-100t}u(t)$" },
    };
    const box = h("div");
    host.appendChild(box);
    const ctl = h("div");
    const read = ui.read("");
    let P, path, area, sB;
    function build(k) {
      const s = SIG[k];
      box.replaceChildren(); ctl.replaceChildren();
      P = App.plot(box, { w: App.BW, h: 330, x: s.x, y: [0, 1.15], xticks: s.ticks, yticks: [0, 0.5, 1], xlabel: "$f$ (" + s.unit + ")", xlabelAnchor: "bl", ylabel: "$|X(f)|^2$ / $|X(0)|^2$", pad: { l: 72, r: 110, t: 44, b: 44 } });
      const fs = D.linspace(s.x[0], s.x[1], 1601);
      area = P.area(fs, fs.map(() => 0), "f2");
      path = P.line(fs, fs.map(s.psd), "s2");
      sB = ui.slider("$B$ =", Object.assign({ fmt: (v) => num(v), unit: s.unit, w: 300 }, s.slider), () => draw(k));
      ctl.appendChild(ui.row(seg, sB));
      draw(k);
    }
    function draw(k) {
      const s = SIG[k], B = sB.get();
      const fs = D.linspace(-B, B, 801);
      let d = "M" + P.X(-B) + "," + P.Y(0);
      fs.forEach((f) => { d += "L" + P.X(f).toFixed(1) + "," + P.Y(s.psd(f)).toFixed(1); });
      area.setAttribute("d", d + "L" + P.X(B) + "," + P.Y(0) + "Z");
      read.set(s.name + ": the band $|f| < B$ holds <b>" + num(100 * s.frac(B), 1) + " %</b> of the energy");
    }
    const seg = ui.seg([["rect", "Pulse"], ["exp", "Exponential"]], cfg.start || "rect", (v) => build(v));
    host.append(ctl, ui.row(read));
    build(seg.get());
    return null;
  };
})();
