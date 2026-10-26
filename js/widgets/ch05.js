/* ============================================================
   widgets/ch05.js - Chapter 5: Sampling and Quantization
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");
  // the alias of a frequency f sampled at fs: between 0 and fs/2
  const alias = (f, fs) => { const r = ((f % fs) + fs) % fs; return r <= fs / 2 ? r : fs - r; };
  // the outline of a filled shape under ys (for P.area paths updated in place)
  function areaD(P, xs, ys) {
    let d = "M" + P.X(xs[0]).toFixed(1) + "," + P.Y(0).toFixed(1);
    for (let i = 0; i < xs.length; i++) d += "L" + P.X(xs[i]).toFixed(1) + "," + P.Y(ys[i]).toFixed(1);
    return d + "L" + P.X(xs[xs.length - 1]).toFixed(1) + "," + P.Y(0).toFixed(1) + "Z";
  }

  /* 1. the analog-to-digital chain: signal, samples, levels, bits (stepper) */
  W.adChain = function (host) {
    const x = (t) => 3.5 * Math.sin(TAU * t) + 0.4 * Math.sin(TAU * 2 * t);
    const P = App.plot(host, { w: App.BW, h: 360, x: [0, 1], y: [-4.6, 4.4], xticks: [], yticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], xlabel: "$t$", ylabel: "V", xaxis: "zero", pad: { l: 64, r: 40, t: 40, b: 20 } });
    const ts = D.linspace(0, 1, 800);
    const curve = P.line(ts, ts.map(x), "s1");
    const gL = P.layer(), gS = P.layer(), gQ = P.layer();
    const tn = D.linspace(0, 11, 12).map((n) => (n + 0.5) / 12);
    for (let k = 0; k < 8; k++) P.hline(-3.5 + k, "s3 pl-dash", gL);
    P.stems(tn, tn.map(x), "2", {}, gS);
    const q = tn.map((t) => D.quantize(x(t), 3, -4, 4));
    q.forEach((r, i) => { P.seg(tn[i], x(tn[i]), tn[i], r.v, "s3", gQ); P.dot(tn[i], r.v, "f3 s3", 8, gQ); });
    const codes = q.map((r, i) => P.label(tn[i], -4.25, D.bits(r.k, 3), "c", "c3"));
    const notes = [
      "The analog message $x(t)$ has a value at every instant, anywhere between $-4$ V and 4 V.",
      "<b>Sampling</b>: the value is measured every $T_s$ seconds. The time becomes discrete.",
      "<b>Quantization</b>: each sample moves to the nearest of $L = 8$ levels. The values become discrete.",
      "<b>Encoding</b>: each level is written as a 3-bit binary number. These bits are sent or stored.",
    ];
    const S = App.anim.stepper({
      steps: notes.map((note) => ({ note })),
      onStep(i) {
        curve.style.opacity = i >= 2 ? 0.35 : 1;
        gS.style.display = i >= 1 ? "" : "none";
        gS.style.opacity = i >= 2 ? 0.35 : 1;
        gL.style.display = gQ.style.display = i >= 2 ? "" : "none";
        codes.forEach((c) => (c.style.visibility = i >= 3 ? "visible" : "hidden"));
      },
    });
    host.appendChild(S.el);
    return S;
  };

  /* 2. sampling in time, and the copies of the spectrum at multiples of fs */
  W.sampSpec = function (host, cfg) {
    const Wb = 1;
    const T = App.plot(host, { w: App.BW, h: 150, x: [-4, 4], y: [-0.2, 1.25], xticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], yticks: [0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 56, r: 100, t: 10, b: 44 } });
    const ts = D.linspace(-4, 4, 1601);
    const xt = (t) => Math.pow(D.sinc(Wb * t), 2);
    T.line(ts, ts.map(xt), "s1 pl-thin");
    const gT = T.layer();
    const S = App.plot(host, { w: App.BW, h: 210, x: [-6.5, 6.5], y: [0, 1.3], xticks: [-6, -4, -2, 0, 2, 4, 6], yticks: [], yaxisLine: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 30, r: 110, t: 14, b: 44 } });
    const fs_ = D.linspace(-6.5, 6.5, 2601);
    const gS = S.layer();
    const read = ui.read("");
    const sF = ui.slider("$f_s$ =", { min: 1, max: 4, step: 0.25, value: cfg.fs || 3, fmt: (v) => num(v), unit: "kHz", w: 300 }, () => draw());
    function draw() {
      const fs = sF.get();
      T.clear(gT);
      const tn = []; for (let n = Math.ceil(-4 * fs); n <= Math.floor(4 * fs); n++) tn.push(n / fs);
      T.stems(tn, tn.map(xt), "2", {}, gT);
      S.clear(gS);
      const sum = fs_.map(() => 0);
      for (let k = -8; k <= 8; k++) {
        const c = k * fs;
        if (c - Wb > 6.5 || c + Wb < -6.5) continue;
        const ys = fs_.map((f) => D.tri((f - c) / Wb));
        ys.forEach((y, i) => (sum[i] += y));
        gS.appendChild(sv("path", { d: areaD(S, fs_, ys), class: "pl-area " + (k ? "f3" : "f2") }));
        S.line(fs_, ys, (k ? "s3" : "s2") + " pl-thin", gS);
      }
      const over = fs < 2 * Wb;
      if (over) S.line(fs_, sum, "s5", gS);
      S.vline(fs / 2, "sd pl-dash", gS); S.vline(-fs / 2, "sd pl-dash", gS);
      read.set(over ? "$f_s < 2W$ = 2 kHz: the copies overlap (<b class='bad'>aliasing</b>)" : "$f_s \\ge 2W$ = 2 kHz: the copies do not overlap");
    }
    host.appendChild(ui.row(sF, read));
    draw();
    return null;
  };

  /* 3. a sinusoid above fs/2 gives the same samples as its alias; folding diagram */
  W.aliasSine = function (host, cfg) {
    const fs = 10;
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const TW = 680;
    const T = App.plot(row, { w: TW, h: 330, x: [0, 1], y: [-1.3, 1.3], xticks: [0, 0.2, 0.4, 0.6, 0.8, 1], yticks: [-1, 0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 100, t: 14, b: 44 } });
    const ts = D.linspace(0, 1, 2001);
    const orig = T.line(ts, ts, "sd pl-thin");
    const al = T.line(ts, ts, "s2");
    const gT = T.layer();
    const F = App.plot(row, { w: App.BW - TW - 40, h: 330, x: [0, 21], y: [0, 6.2], xticks: [0, 5, 10, 15, 20], yticks: [0, 5], xlabel: "$f$", ylabel: "$f_a$ (kHz)", pad: { l: 50, r: 40, t: 44, b: 44 } });
    const fx = D.linspace(0, 21, 1001);
    F.line(fx, fx.map((f) => alias(f, fs)), "s4");
    const gF = F.layer();
    const read = ui.read("");
    const sF = ui.slider("$f$ =", { min: 0.5, max: 20, step: 0.5, value: cfg.f || 7, fmt: (v) => num(v, 1), unit: "kHz", w: 300 }, () => draw());
    function draw() {
      const f = sF.get(), fa = alias(f, fs);
      // the alias has the same samples: cos(2 pi f n/fs) = cos(2 pi fa n/fs)
      T.set(orig, ts, ts.map((t) => Math.cos(TAU * f * t)));
      T.set(al, ts, ts.map((t) => Math.cos(TAU * fa * t)));
      T.clear(gT);
      const tn = D.linspace(0, 1, 11);
      T.stems(tn, tn.map((t) => Math.cos(TAU * f * t)), "1", {}, gT);
      F.clear(gF);
      F.vline(f, "sd pl-dash", gF);
      F.dot(f, fa, "f2 s2", 8, gF);
      read.set("$f_s$ = 10 kHz · $f$ = " + num(f, 1) + " kHz → $f_a$ = <b>" + num(fa, 1) + " kHz</b>" + (f > fs / 2 ? " <b class='bad'>(alias)</b>" : ""));
    }
    host.appendChild(ui.row(sF, read));
    draw();
    return null;
  };

  /* 4. a wheel filmed at 24 pictures per second, in slow motion (aliasing in time) */
  W.wagonWheel = function (host, cfg) {
    const FPS = 24, SLOW = 20;
    const C = App.canvas(host, App.BW, 340);
    const R = 130, cy = 180, cxs = [300, 820];
    C.label(cxs[0], 10, "the wheel (20 times slower)", "t", "dim");
    C.label(cxs[1], 10, "the film: 24 pictures per second", "t", "dim");
    const spokes = cxs.map((cx) => {
      C.add(sv("circle", { cx, cy, r: R, class: "pl-line sx", fill: "none" }));
      const g = sv("g");
      for (let k = 0; k < 6; k++) { const a = TAU * k / 6; g.appendChild(sv("line", { x1: cx, y1: cy, x2: cx + R * Math.cos(a), y2: cy + R * Math.sin(a), class: "pl-line pl-thin sd" })); }
      const mark = sv("line", { x1: cx, y1: cy, x2: cx, y2: cy - R, class: "pl-line s2" });
      mark.style.strokeWidth = "8";
      g.appendChild(mark);
      C.add(g);
      return g;
    });
    const read = ui.read("");
    let t = cfg.t || 0.4;
    const sF = ui.slider("speed", { min: 0, max: 48, step: 1, value: cfg.f == null ? 26 : cfg.f, digits: 0, unit: "rev/s", w: 320 }, () => draw());
    const loop = App.anim.loop((tt, dt) => { t += dt / SLOW; draw(); });
    const btn = ui.button("Play", () => { if (loop.running) { loop.stop(); btn.textContent = "Play"; } else { loop.start(); btn.textContent = "Pause"; } });
    function draw() {
      const f = sF.get();
      const tf = Math.floor(t * FPS) / FPS;   // the time of the last picture
      [t, tf].forEach((u, i) => spokes[i].setAttribute("transform", "rotate(" + (360 * f * u).toFixed(2) + " " + cxs[i] + " " + cy + ")"));
      const fa = f - Math.round(f / FPS) * FPS;
      const dir = Math.abs(fa) < 1e-9 ? "it seems to stand still" : Math.abs(Math.abs(fa) - FPS / 2) < 1e-9 ? "the direction is not clear" : fa > 0 ? "forward" : "<b class='bad'>backward</b>";
      read.set("seen speed <b>" + num(Math.abs(fa), 0) + " rev/s</b>, " + dir);
    }
    host.append(ui.row(sF, btn), ui.row(read));
    draw();
    return { onHide: () => { loop.stop(); btn.textContent = "Play"; } };
  };

  /* 5. reconstruction: each sample becomes a sinc pulse; the pulses add up to x(t) */
  W.sincRecon = function (host, cfg) {
    const xn = [0, 0.6, 1.0, 0.7, -0.2, -0.8, -0.5, 0.3, 0];
    const P = App.plot(host, { w: App.BW, h: 380, x: [-1, 9], y: [-1.15, 1.35], xticks: [[0, "0"], [2, "$2T_s$"], [4, "$4T_s$"], [6, "$6T_s$"], [8, "$8T_s$"]], yticks: [-1, 0, 1], xlabel: "$t$", xaxis: "zero", pad: { l: 56, r: 40, t: 14, b: 44 } });
    const ts = D.linspace(-1, 9, 1001);
    const full = ts.map((t) => xn.reduce((s, v, n) => s + v * D.sinc(t - n), 0));
    P.line(ts, full, "sd pl-dash");
    const gP = P.layer();
    const sum = P.line(ts, ts, "s1");
    P.stems(D.linspace(0, 8, 9), xn, "2", {});
    const read = ui.read("");
    const sK = ui.slider("pulses added:", { min: 0, max: 9, step: 1, value: cfg.k == null ? 3 : cfg.k, digits: 0, w: 360 }, () => draw());
    function draw() {
      const k = sK.get();
      P.clear(gP);
      for (let n = 0; n < k; n++) if (xn[n]) P.line(ts, ts.map((t) => xn[n] * D.sinc(t - n)), "s3 pl-thin", gP);
      P.set(sum, ts, ts.map((t) => xn.slice(0, k).reduce((s, v, n) => s + v * D.sinc(t - n), 0)));
      read.set(k === 9 ? "all pulses: the sum is the signal $x(t)$ (dashed)" : "the sum of the first " + k + " sinc pulses");
    }
    host.appendChild(ui.row(sK, read));
    draw();
    return null;
  };

  /* 6. ideal, natural and flat-top sampling */
  W.sampTypes = function (host, cfg) {
    const x = (t) => 0.55 + 0.35 * Math.sin(TAU * t / 10) + 0.12 * Math.sin(TAU * t / 3.3);
    const P = App.plot(host, { w: App.BW, h: 340, x: [0, 10], y: [-0.08, 1.2], xticks: [[0, "0"], [2, "$2T_s$"], [4, "$4T_s$"], [6, "$6T_s$"], [8, "$8T_s$"], [10, "$10T_s$"]], yticks: [], xlabel: "$t$", pad: { l: 30, r: 40, t: 14, b: 44 } });
    const ts = D.linspace(0, 10, 2001);
    P.line(ts, ts.map(x), "sd pl-dash");
    const g = P.layer();
    const read = ui.read("");
    const seg = ui.seg([["ideal", "Ideal"], ["natural", "Natural"], ["flat", "Flat-top"]], cfg.start || "flat", () => draw());
    const sD = ui.slider("$\\tau/T_s$ =", { min: 0.1, max: 0.9, step: 0.1, value: cfg.d || 0.4, fmt: (v) => num(v, 1), w: 260 }, () => draw());
    const NOTE = {
      ideal: "Impulses with the areas $x(nT_s)$.",
      natural: "Pulses of the width $\\tau$ whose tops follow $x(t)$.",
      flat: "Pulses of the width $\\tau$ with the constant height $x(nT_s)$.",
    };
    function draw() {
      const k = seg.get(), d = sD.get();
      P.clear(g);
      const tn = D.linspace(0, 9, 10);
      if (k === "ideal") P.stems(tn, tn.map(x), "1", { arrow: true }, g);
      else tn.forEach((t0) => {
        const xs = D.linspace(t0, t0 + d, 60);
        const ys = xs.map((t) => (k === "natural" ? x(t) : x(t0)));
        P.area(xs, ys, "f1", 0, g);
        P.line([t0].concat(xs, [t0 + d]), [0].concat(ys, [0]), "s1", g);
      });
      read.set(NOTE[k]);
    }
    host.append(ui.row(seg, sD), h("div", { class: "as-note" }, read.el));
    draw();
    return null;
  };

  /* 7. a uniform quantizer: the quantized signal and the error */
  W.quantizer = function (host, cfg) {
    const V = 4, x = (t) => 3.8 * Math.sin(TAU * t) * (0.75 + 0.25 * Math.cos(TAU * 2 * t));
    const ts = D.linspace(0, 1, 2001);
    const P = App.plot(host, { w: App.BW, h: 244, x: [0, 1], y: [-4.4, 4.4], xticks: [], yticks: [-4, -2, 0, 2, 4], ylabel: "V", xaxis: "zero", pad: { l: 96, r: 40, t: 36, b: 14 } });
    P.line(ts, ts.map(x), "sd pl-dash");
    const qp = P.line(ts, ts, "s2");
    const E = App.plot(host, { w: App.BW, h: 146, x: [0, 1], y: [-0.7, 0.7], xticks: [], yticks: [[-0.5, "$-\\Delta/2$"], [0.5, "$\\Delta/2$"]], xaxis: "zero", pad: { l: 96, r: 40, t: 14, b: 14 } });
    const ep = E.line(ts, ts, "s5 pl-thin");
    E.hline(0.5); E.hline(-0.5);
    const read = ui.read("");
    const sN = ui.slider("$n$ =", { min: 1, max: 6, step: 1, value: cfg.n || 3, digits: 0, unit: "bits", w: 260 }, () => draw());
    function draw() {
      const n = sN.get(), L = Math.pow(2, n), dl = 2 * V / L;
      const q = ts.map((t) => D.quantize(x(t), n, -V, V).v);
      P.set(qp, ts, q);
      E.set(ep, ts, ts.map((t, i) => (q[i] - x(t)) / dl));
      read.set("$L$ = " + L + " · $\\Delta$ = 8 V / " + L + " = <b>" + num(dl, 3) + " V</b> · $|e| \\le$ " + num(dl / 2, 3) + " V");
    }
    host.appendChild(ui.row(sN, read));
    draw();
    return null;
  };

  /* 8. SQNR against the number of bits and the signal level */
  W.sqnr = function (host, cfg) {
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const TW = 480;
    const T = App.plot(row, { w: TW, h: 330, x: [0, 1], y: [-1.15, 1.15], xticks: [], yticks: [[-1, "$-V$"], [0, "0"], [1, "$V$"]], xlabel: "$t$", xaxis: "zero", pad: { l: 64, r: 40, t: 14, b: 30 } });
    const ts = D.linspace(0, 1, 1601);
    const orig = T.line(ts, ts, "sd pl-dash");
    const qp = T.line(ts, ts, "s2");
    const S = App.plot(row, { w: App.BW - TW - 40, h: 330, x: [0, 12.6], y: [0, 80], xticks: [0, 2, 4, 6, 8, 10, 12], yticks: [0, 20, 40, 60, 80], xlabel: "$n$", ylabel: "SQNR (dB)", pad: { l: 64, r: 40, t: 44, b: 44 } });
    const ns = D.linspace(0, 12.6, 64);
    S.line(ns, ns.map((n) => 6.02 * n + 1.76), "sd pl-dash");
    const lvl = S.line(ns, ns, "s4");
    const gS = S.layer();
    const read = ui.read("");
    const sN = ui.slider("$n$ =", { min: 1, max: 12, step: 1, value: cfg.n || 4, digits: 0, unit: "bits", w: 220 }, () => draw());
    const sL = ui.slider("level", { min: -30, max: 0, step: 5, value: cfg.lvl || 0, digits: 0, unit: "dB", w: 220 }, () => draw());
    function draw() {
      const n = sN.get(), lv = sL.get(), A = Math.pow(10, lv / 20);
      const s = ts.map((t) => A * Math.sin(TAU * 2 * t));
      const q = s.map((v) => D.quantize(v, n, -1, 1).v);
      T.set(orig, ts, s); T.set(qp, ts, q);
      // measured on many samples of a sine that does not repeat on the levels
      let ps = 0, pe = 0;
      for (let i = 0; i < 20000; i++) { const v = A * Math.sin(TAU * i * 0.0137); const e = D.quantize(v, n, -1, 1).v - v; ps += v * v; pe += e * e; }
      const meas = 10 * Math.log10(ps / pe), form = 6.02 * n + 1.76 + lv;
      S.set(lvl, ns, ns.map((m) => Math.max(0, 6.02 * m + 1.76 + lv)));
      S.clear(gS);
      S.dot(n, Math.max(0, form), "f4 s4", 8, gS);
      read.set("$6.02n + 1.76$ + level = <b>" + num(form, 1) + " dB</b> · measured " + num(meas, 1) + " dB");
    }
    host.append(ui.row(sN, sL), ui.row(read));
    draw();
    return null;
  };

  /* 9. the mu-law compressor and the levels it gives (4 bits, so that they can be seen) */
  W.mulaw = function (host, cfg) {
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const CW = 460;
    const P = App.plot(row, { w: CW, h: 340, x: [-1.1, 1.1], y: [-1.15, 1.15], xticks: [[-1, "$-1$"], [1, "1"]], yticks: [[-1, "$-1$"], [1, "1"]], xlabel: "$x$", ylabel: "$y$", xaxis: "zero", yaxis: "zero", grid: false, pad: { l: 50, r: 40, t: 44, b: 44 } });
    const xs = D.linspace(-1, 1, 801);
    P.line(xs, xs, "sd pl-dash");
    const curve = P.line(xs, xs, "s4");
    const L = App.plot(row, { w: App.BW - CW - 40, h: 340, x: [-1.05, 1.05], y: [-0.6, 2.2], xticks: [[-1, "$-1$"], [-0.5, "$-0.5$"], [0, "0"], [0.5, "0.5"], [1, "1"]], yticks: [], yaxisLine: false, xlabel: "$x$", grid: false, pad: { l: 20, r: 40, t: 14, b: 44 } });
    L.label(-1.02, 1.95, "uniform levels", "l", "dim");
    L.label(-1.02, 0.85, "$\\mu$-law levels", "l", "dim");
    const gU = L.layer(), gM = L.layer();
    const lvls = []; for (let k = 0; k < 16; k++) lvls.push(-1 + (k + 0.5) / 8);
    lvls.forEach((v) => L.seg(v, 1.3, v, 1.75, "s1", gU));
    const read = ui.read("");
    const seg = ui.seg([["0", "uniform"], ["5", "$\\mu$ = 5"], ["50", "$\\mu$ = 50"], ["255", "$\\mu$ = 255"]], String(cfg.mu == null ? 255 : cfg.mu), () => draw());
    const expand = (y, mu) => (mu ? Math.sign(y) * (Math.pow(1 + mu, Math.abs(y)) - 1) / mu : y);
    function draw() {
      const mu = +seg.get();
      P.set(curve, xs, xs.map((v) => (mu ? D.muLaw(v, mu) : v)));
      L.clear(gM);
      const xl = lvls.map((y) => expand(y, mu));
      xl.forEach((v) => L.seg(v, 0.2, v, 0.65, "s4", gM));
      read.set("16 levels · the smallest step: <b>" + num(xl[8] - xl[7], 4) + "</b> · the largest step: <b>" + num(xl[15] - xl[14], 3) + "</b>");
    }
    host.append(ui.row(seg), ui.row(read));
    draw();
    return null;
  };
})();
