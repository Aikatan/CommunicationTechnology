/* ============================================================
   widgets/ch06.js - Chapter 6: Sampling and Quantization
   The graphs of the chapter are fnplot figures (widgets/common.js). This file holds the
   figures with a slider (sampSpec, aliasSine, sincRecon, quantizer) and two drawings
   (wheels, holdCircuit). Colours as in the content: orange = samples and the spectrum at 0,
   purple = shifted copies, green = the quantized value.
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

  /* 1. sampling in time, and the copies of the spectrum at multiples of fs. cfg: { fs } */
  W.sampSpec = function (host, cfg) {
    const Wb = 1;
    const T = App.plot(host, { w: App.BW, h: 176, x: [-4, 4], y: [-0.1, 1.25], xticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], yticks: [], xaxis: "zero", yaxis: "zero", xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "$x(t)$", pad: { l: 30, r: 110, t: 18, b: 42 } });
    const ts = D.linspace(-4, 4, 1601);
    const xt = (t) => Math.pow(D.sinc(Wb * t), 2);
    T.line(ts, ts.map(xt), "sd pl-dash");
    const gT = T.layer();
    const S = App.plot(host, { w: App.BW, h: 206, x: [-6.5, 6.5], y: [0, 1.3], xticks: [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], yticks: [], yaxis: "zero", ylabel: "$X_s(f)$", xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 30, r: 110, t: 18, b: 42 } });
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
        fs_.forEach((f, i) => (sum[i] += D.tri((f - c) / Wb)));
        const xs = [Math.max(-6.5, c - Wb), Math.min(6.5, Math.max(-6.5, c)), Math.min(6.5, c + Wb)], ys = xs.map((f) => D.tri((f - c) / Wb));
        gS.appendChild(sv("path", { d: areaD(S, xs, ys), class: "pl-area " + (k ? "f4" : "f2") }));
        S.line(xs, ys, k ? "s4" : "s2", gS);
      }
      const over = fs < 2 * Wb;
      if (over) S.line(fs_, sum, "s5", gS);
      read.set(over ? "$f_s < 2W$ = 2 kHz: the copies overlap (red: the sum)." : fs === 2 ? "$f_s = 2W$ = 2 kHz: the copies touch." : "$f_s > 2W$ = 2 kHz: a gap of " + num(fs - 2) + " kHz");
    }
    host.appendChild(ui.row(sF, read));
    draw();
    return null;
  };

  /* 2. a sinusoid above fs/2 gives the same samples as its alias; the alias against f. cfg: { f } */
  W.aliasSine = function (host, cfg) {
    const fs = 10;
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const TW = 680;
    const T = App.plot(row, { w: TW, h: 330, x: [0, 1], y: [-1.3, 1.5], xticks: [0, 0.2, 0.4, 0.6, 0.8, 1], yticks: [], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 20, r: 100, t: 14, b: 44 } });
    const ts = D.linspace(0, 1, 2001);
    const orig = T.line(ts, ts, "sd pl-thin");
    const al = T.line(ts, ts, "s2");
    const gT = T.layer();
    const F = App.plot(row, { w: App.BW - TW - 40, h: 330, x: [0, 21], y: [0, 6.2], xticks: [0, 5, 10, 15, 20], yticks: [5], xlabel: "$f$", ylabel: "$f_a$ (kHz)", pad: { l: 40, r: 40, t: 44, b: 44 } });
    const fx = D.linspace(0, 21, 1001);
    F.line(fx, fx.map((f) => alias(f, fs)), "s1");
    const gF = F.layer();
    const read = ui.read("");
    const sF = ui.slider("$f$ =", { min: 0.5, max: 20, step: 0.5, value: cfg.f || 7, fmt: (v) => num(v, 1), unit: "kHz", w: 300 }, () => draw());
    function draw() {
      const f = sF.get(), fa = alias(f, fs);
      // the alias has the same samples: cos(2 pi f i/fs) = cos(2 pi fa i/fs)
      T.set(orig, ts, ts.map((t) => Math.cos(TAU * f * t)));
      T.set(al, ts, ts.map((t) => Math.cos(TAU * fa * t)));
      T.clear(gT);
      const tn = D.linspace(0, 1, 11);
      T.stems(tn, tn.map((t) => Math.cos(TAU * f * t)), "2", {}, gT);
      F.clear(gF);
      F.vline(f, "sd pl-dash", gF);
      F.dot(f, fa, "f2 s2", 8, gF);
      read.set("$f_s$ = 10 kHz: the samples show <b>" + num(fa, 1) + " kHz</b>" + (f > fs / 2 ? ", an alias" : ", the true frequency"));
    }
    host.appendChild(ui.row(sF, read));
    draw();
    return null;
  };

  /* 3. reconstruction: each sample becomes a sinc pulse; the pulses add up to x(t). cfg: { k, h } */
  W.sincRecon = function (host, cfg) {
    const xn = [0, 0.6, 1.0, 0.7, -0.2, -0.8, -0.5, 0.3, 0];
    const P = App.plot(host, { w: App.BW, h: cfg.h || 300, x: [-1, 9], y: [-1.05, 1.25], xticks: [[0, "0"], [2, "$2T_s$"], [4, "$4T_s$"], [6, "$6T_s$"], [8, "$8T_s$"]], yticks: [], xlabel: "$t$", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 20, r: 60, t: 14, b: 42 } });
    const ts = D.linspace(-1, 9, 1001);
    const full = ts.map((t) => xn.reduce((s, v, n) => s + v * D.sinc(t - n), 0));
    P.line(ts, full, "sd pl-dash");
    const gP = P.layer();
    const sum = P.line(ts, ts, "s3");
    P.stems(D.linspace(0, 8, 9), xn, "2", {});
    const read = ui.read("");
    const sK = ui.slider("samples used:", { min: 0, max: 9, step: 1, value: cfg.k == null ? 9 : cfg.k, digits: 0, w: 360 }, () => draw());
    function draw() {
      const k = sK.get();
      P.clear(gP);
      for (let n = 0; n < k; n++) if (xn[n]) P.line(ts, ts.map((t) => xn[n] * D.sinc(t - n)), "s1 pl-thin", gP);
      P.set(sum, ts, ts.map((t) => xn.slice(0, k).reduce((s, v, n) => s + v * D.sinc(t - n), 0)));
      read.set(k === 9 ? "The sum of all pulses is the signal." : "The dashed line is the signal.");
    }
    host.appendChild(ui.row(sK, read));
    draw();
    return null;
  };

  /* 4. a uniform quantizer: the quantized signal and the error. cfg: { n } */
  W.quantizer = function (host, cfg) {
    const V = 4, x = (t) => 3.8 * Math.sin(TAU * t) * (0.75 + 0.25 * Math.cos(TAU * 2 * t));
    const ts = D.linspace(0, 1, 2001);
    const P = App.plot(host, { w: App.BW, h: 236, x: [0, 1], y: [-4.4, 4.4], xticks: [], yticks: [-4, -2, 0, 2, 4], ylabel: "$x$ and $x_q$ (V)", xlabel: "$t$", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 96, r: 50, t: 36, b: 10 } });
    P.line(ts, ts.map(x), "sd pl-dash");
    const qp = P.line(ts, ts, "s3");
    const E = App.plot(host, { w: App.BW, h: 130, x: [0, 1], y: [-0.6, 0.6], xticks: [], yticks: [[-0.5, "$-\\Delta/2$"], [0.5, "$\\Delta/2$"]], ylabel: "$e$", xlabel: "$t$", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 96, r: 50, t: 20, b: 10 } });
    const ep = E.line(ts, ts, "s4");
    const read = ui.read("");
    const sN = ui.slider("$n$ =", { min: 1, max: 6, step: 1, value: cfg.n || 3, digits: 0, unit: "bits", w: 260 }, () => draw());
    function draw() {
      const n = sN.get(), L = Math.pow(2, n), dl = 2 * V / L;
      const q = ts.map((t) => D.quantize(x(t), n, -V, V).v);
      P.set(qp, ts, q);
      E.set(ep, ts, ts.map((t, i) => (q[i] - x(t)) / dl));
      read.set("$L$ = " + L + " levels, $\\Delta$ = 8 V / " + L + " = <b>" + num(dl, 3) + " V</b>, largest error " + num(dl / 2, 4) + " V");
    }
    host.appendChild(ui.row(sN, read));
    draw();
    return null;
  };

  /* 5. five pictures of a film: a wheel with one mark that turns deg degrees between two pictures.
     cfg: { w, h, deg } */
  W.wheels = function (host, c) {
    const C = App.canvas(host, c.w, c.h), n = 5, dx = c.w / n, r = Math.min(dx / 2 - 8, c.h / 2 - 6), cy = c.h / 2;
    for (let i = 0; i < n; i++) {
      const cx = dx * (i + 0.5), a = (c.deg * i - 90) * Math.PI / 180;
      C.add(sv("circle", { cx, cy, r, class: "pl-line sx", fill: "none" }));
      C.add(sv("line", { x1: cx, y1: cy, x2: cx + (r - 3) * Math.cos(a), y2: cy + (r - 3) * Math.sin(a), class: "pl-line s2", style: "stroke-width:7" }));
      C.add(sv("circle", { cx, cy, r: 6, class: "f0" }));
    }
    return null;
  };

  /* 6. a sample-and-hold circuit: a switch, a capacitor and an amplifier with the gain 1. cfg: { w, h } */
  W.holdCircuit = function (host, cfg) {
    const C = App.canvas(host, cfg.w, cfg.h), y = 62, yB = cfg.h - 18, x0 = 58, xs = 118, xe = 176, xc = 218, xa = 270, xb = 334, x1 = cfg.w - 66;
    const wire = (pts) => C.add(sv("path", { d: "M" + pts.map((q) => q.join(",")).join(" L"), class: "bd-wire" }));
    const dot = (x, yy, cls) => C.add(sv("circle", { cx: x, cy: yy, r: 5, class: cls || "f0" }));
    wire([[x0, y], [xs, y]]);
    C.add(sv("line", { x1: xs, y1: y, x2: xe - 6, y2: y - 32, class: "pl-line s2" }));
    dot(xs, y); dot(xe, y);
    wire([[xe, y], [xa, y]]);
    const ym = (y + yB) / 2 - 2;
    wire([[xc, y], [xc, ym - 8]]);
    [ym - 8, ym + 8].forEach((v) => C.add(sv("line", { x1: xc - 26, y1: v, x2: xc + 26, y2: v, class: "bd-wire", style: "stroke-width:5" })));
    wire([[xc, ym + 8], [xc, yB]]); wire([[xc - 22, yB], [xc + 22, yB]]);
    dot(xc, y);
    C.add(sv("path", { d: "M" + xa + "," + (y - 34) + " L" + xb + "," + y + " L" + xa + "," + (y + 34) + " Z", class: "bd-box" }));
    C.label(xa + 20, y, "1", "c");
    C.arrowLine(xb, y, x1, y);
    C.label(x0 - 6, y, "$x(t)$", "r");
    C.label((xs + xe) / 2 - 4, y + 6, "switch", "t", "c2");
    C.label(xc + 36, ym, "$C$", "l");
    C.label(x1 + 6, y, "ADC", "l");
    return null;
  };
})();
