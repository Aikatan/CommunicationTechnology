/* ============================================================
   widgets/ch11.js - Chapter 11: Transmission Lines and Microwave Links
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const lg = Math.log10;
  // a number with d decimals and a true minus sign (no "−0.0")
  const fix = (v, d) => { const s = v.toFixed(d); return +s === 0 ? s.replace("-", "") : s.replace("-", "−"); };
  // one decimal only when it is needed
  const short = (v) => fix(v, Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1);
  const pts = (a) => a.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("");
  const pair = (host) => { const el = h("div", { style: { display: "flex", gap: "16px" } }); host.appendChild(el); return el; };
  const column = (row) => { const el = h("div", { style: { display: "flex", flexDirection: "column", gap: "16px", justifyContent: "center" } }); row.appendChild(el); return el; };
  // values on the series 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8 for each decade from 10^e0 to 10^e1
  const series = (e0, e1) => { const o = []; for (let e = e0; e < e1; e++) [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8].forEach((m) => o.push(+(m * Math.pow(10, e)).toPrecision(2))); o.push(Math.pow(10, e1)); return o; };
  const Phi = (x) => 0.5 * D.erfc(-x / Math.SQRT2);
  // a percentage with at least one significant digit
  const pct = (v) => (v >= 1 ? fix(v, v >= 10 ? 0 : 1) : v >= 0.01 ? v.toPrecision(1) : v > 0 ? "below 0.01" : "0");

  /* T1. power along a coaxial cable 10 mm thick: 40 dBm in, alpha (dB/100 m) at four frequencies */
  W.lineLoss = function (host, cfg) {
    const Pin = 40, AL = { 100: 4, 900: 13, 2400: 22, 5800: 35 };
    const P = App.plot(host, { w: App.BW, h: 320, x: [0, 100], y: [0, 50], xticks: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, [100, "100 m"]], yticks: [0, 10, 20, 30, 40, 50], grid: true, ylabel: "power (dBm)", pad: { l: 90, r: 60, t: 34, b: 44 } });
    const rest = P.line([0], [0], "s1 pl-thin pl-dash"), line = P.line([0], [0], "s1");
    const g = P.layer();
    const read = ui.read("");
    const seg = ui.seg([[100, "100 MHz"], [900, "900 MHz"], [2400, "2.4 GHz"], [5800, "5.8 GHz"]], cfg.f || 2400, () => draw());
    const sL = ui.slider("$\\ell$ =", { min: 1, max: 100, step: 1, value: cfg.len || 30, digits: 0, unit: "m", w: 260 }, () => draw());
    const watts = (dbm) => { const w = Math.pow(10, dbm / 10) / 1000; return w >= 1 ? fix(w, w >= 10 ? 1 : 2) + " W" : (w >= 0.1 ? fix(w * 1000, 0) : short(w * 1000)) + " mW"; };
    function draw() {
      const a = AL[seg.get()], len = sL.get(), loss = a * len / 100, out = Pin - loss;
      P.set(line, [0, len], [Pin, out]);
      P.set(rest, [len, 100], [out, Pin - a]);
      P.clear(g);
      P.vline(len, "sd pl-dash", g);
      P.dot(0, Pin, "f1 s1", 8, g);
      P.dot(len, out, "f2 s2", 8, g);
      read.set("$\\alpha$ = " + a + " dB/100 m: loss <b>" + fix(loss, 1) + " dB</b>, $P_{\\text{out}}$ = " + fix(out, 1) + " dBm = " + watts(out) + ", " + pct(100 * Math.pow(10, -loss / 10)) + " % of the power");
    }
    host.append(ui.row(seg, sL), ui.row(read));
    draw();
    return null;
  };

  /* T2. size of the voltage on a 50 ohm line, 2 wavelengths long, ending in R_L: |V| = |1 + G exp(-j 4 pi d)|, d from the load in wavelengths */
  W.standingWave = function (host, cfg) {
    const Z0 = 50;
    const RS = []; for (let r = 0; r <= 250; r += 5) RS.push(r); RS.push(Infinity);
    const P = App.plot(host, { w: App.BW, h: 300, x: [0, 2], y: [0, 2.5], xticks: [[0, "0"], [0.5, "$0.5\\lambda$"], [1, "$\\lambda$"], [1.5, "$1.5\\lambda$"], [2, "$2\\lambda$"]], yticks: [0, 0.5, 1, 1.5, 2], grid: true, ylabel: "$|V|$ / incident voltage", pad: { l: 90, r: 120, t: 34, b: 44 } });
    P.label(2, 2.45, "load", "tr");
    P.vline(2, "sx", null);
    const xs = D.linspace(0, 2, 801);
    const area = P.area([0, 1], [0, 0], "f1"), curve = P.line([0], [0], "s1");
    const g = P.layer(), labs = [];
    const read = ui.read("");
    const ohm = (r) => (r === Infinity ? "∞ (open)" : r === 0 ? "0 Ω (short)" : r + " Ω");
    const i0 = Math.max(0, RS.indexOf(cfg.R == null ? 75 : cfg.R));
    const sR = ui.slider("$R_L$ =", { min: 0, max: RS.length - 1, step: 1, value: i0, fmt: (i) => ohm(RS[i]), w: 420 }, () => draw());
    function draw() {
      const R = RS[sR.get()], G = R === Infinity ? 1 : (R - Z0) / (R + Z0), a = Math.abs(G);
      const ys = xs.map((x) => Math.sqrt(Math.max(0, 1 + G * G + 2 * G * Math.cos(4 * Math.PI * (2 - x)))));
      P.set(curve, xs, ys);
      area.setAttribute("d", curve.getAttribute("d") + "L" + P.X(2) + "," + P.Y(0) + "L" + P.X(0) + "," + P.Y(0) + "Z");
      P.clear(g); labs.splice(0).forEach((n) => n.remove());
      if (a < 0.02) labs.push(P.label(2.03, 1, "flat", "l"));
      else {
        P.hline(1 + a, "s2 pl-dash", g); P.hline(1 - a, "s3 pl-dash", g);
        labs.push(P.label(2.03, 1 + a, "$V_{\\max}$", "l", "c2"), P.label(2.03, 1 - a, "$V_{\\min}$", "l", "c3"));
      }
      const vswr = a >= 1 ? "∞" : fix((1 + a) / (1 - a), 2), rl = a < 1e-9 ? "no reflection" : "return loss " + fix(-20 * lg(a), 1) + " dB";
      read.set("$\\Gamma$ = " + fix(G, 2) + ", VSWR = <b>" + vswr + "</b>, " + rl + ", " + pct(100 * a * a) + " % of the power reflected");
    }
    host.append(ui.row(sR), ui.row(read));
    draw();
    return null;
  };

  /* 1. main lobe of a dish (eta = 0.6): G0 = eta (pi D / lambda)^2, beamwidth 70 lambda / D, loss 12 (e / beamwidth)^2 dB */
  W.dish = function (host, cfg) {
    const eta = 0.6;
    const P = App.plot(host, { w: App.BW, h: 320, x: [-6, 6], y: [0, 65], xticks: [-6, -4, -2, 0, 2, 4, 6].map((v) => [v, fix(v, 0) + "°"]), yticks: [0, 10, 20, 30, 40, 50, 60], grid: true, ylabel: "$G$ (dBi)", pad: { l: 90, r: 40, t: 34, b: 44 } });
    P.labelPx(P.X(6) - 4, P.Y(65) + 4, "angle from the axis", "tr");
    const g = P.layer(), lobe = P.line([0], [0], "s1"), area = P.area([0, 1], [0, 0], "f1");
    let labs = [];
    const read = ui.read("");
    const sD = ui.slider("$D$ =", { min: 0.3, max: 3, step: 0.1, value: cfg.D || 0.6, digits: 1, unit: "m", w: 240 }, () => draw());
    const sF = ui.slider("$f$ =", { min: 2, max: 40, step: 1, value: cfg.f || 18, digits: 0, unit: "GHz", w: 240 }, () => draw());
    const sE = ui.slider("$e$ =", { min: 0, max: 3, step: 0.1, value: cfg.e == null ? 0.5 : cfg.e, fmt: (v) => fix(v, 1) + "°", w: 200 }, () => draw());
    function draw() {
      const Dm = sD.get(), f = sF.get() * 1e9, e = sE.get(), lam = 3e8 / f;
      const G0 = 10 * lg(eta * Math.pow(Math.PI * Dm / lam, 2)), bw = 70 * lam / Dm;
      const Gat = (t) => G0 - 12 * Math.pow(t / bw, 2);
      const xs = D.linspace(-6, 6, 601), ys = xs.map((t) => Math.max(0, Math.min(65, Gat(t))));
      P.set(lobe, xs, ys);
      area.setAttribute("d", lobe.getAttribute("d") + "L" + P.X(6) + "," + P.Y(0) + "L" + P.X(-6) + "," + P.Y(0) + "Z");
      P.clear(g); labs.forEach((n) => n.remove()); labs = [];
      // the half-power width
      if (bw < 12) {
        P.seg(-bw / 2, G0 - 3, bw / 2, G0 - 3, "s2", g);
        labs.push(P.label(bw / 2 + 0.1, G0 - 3, "$\\theta_{3\\text{dB}}$", "bl", "c2"));
      }
      const L = 12 * Math.pow(e / bw, 2);
      P.vline(e, "sd pl-dash", g);
      if (Gat(e) > 0) P.dot(e, Math.min(65, Gat(e)), "f3 s3", 8, g);
      read.set("$G$ = <b>" + fix(G0, 1) + " dBi</b>, $\\theta_{3\\text{dB}}$ = " + fix(bw, bw < 10 ? 2 : 1) + "°, pointing loss <b>" + (L > 30 ? "over 30" : fix(L, 1)) + " dB</b>");
    }
    host.append(ui.row(sD, sF), ui.row(sE, read));
    draw();
    return null;
  };

  /* 2. profile of a 30 km hop: earth bulge d1 d2 / 17, trees 10 m, towers of height h, first Fresnel zone */
  W.hop = function (host, cfg) {
    const Dk = 30, tree = 10;
    const P = App.plot(host, { w: App.BW, h: 330, x: [-1, 31], y: [0, 70], xticks: [0, 5, 10, 15, 20, 25, 30].map((v) => [v, v + (v === 30 ? " km" : "")]), yticks: [0, 10, 20, 30, 40, 50, 60, 70], grid: true, ylabel: "height (m)", pad: { l: 90, r: 40, t: 34, b: 44 } });
    const xs = D.linspace(0, Dk, 301), bulge = xs.map((x) => x * (Dk - x) / 17);
    P.area(xs, bulge.map((b) => b + tree), "f3", 0);
    P.line(xs, bulge.map((b) => b + tree), "s3 pl-thin");
    P.area(xs, bulge, "fd", 0);
    P.line(xs, bulge, "sx pl-thin");
    P.label(Dk / 2, Dk * Dk / 4 / 17 / 2, "earth bulge", "c");
    P.label(5, 5 * 25 / 17 + tree - 1, "trees", "t", "c3");
    const zone = P.area([0], [0], "f1"), z6a = P.line([0], [0], "s1 pl-thin pl-dash"), z6b = P.line([0], [0], "s1 pl-thin pl-dash");
    const g = P.layer();
    const read = ui.read("");
    const seg = ui.seg([[4, "4 GHz"], [8, "8 GHz"], [18, "18 GHz"]], cfg.f || 8, () => draw());
    const sH = ui.slider("tower height $h$ =", { min: 10, max: 60, step: 0.5, value: cfg.h || 33.5, digits: 1, unit: "m", w: 260 }, () => draw());
    function draw() {
      const f = seg.get(), H = sH.get();
      const r1 = xs.map((x) => 17.32 * Math.sqrt(x * (Dk - x) / (f * Dk)));
      zone.setAttribute("d", "M" + xs.map((x, i) => P.X(x).toFixed(1) + "," + P.Y(H + r1[i]).toFixed(1)).join("L") + "L" + xs.slice().reverse().map((x, i) => P.X(x).toFixed(1) + "," + P.Y(H - r1[300 - i]).toFixed(1)).join("L") + "Z");
      P.set(z6a, xs, r1.map((r) => H + 0.6 * r)); P.set(z6b, xs, r1.map((r) => H - 0.6 * r));
      P.clear(g);
      P.seg(0, 0, 0, H, "sx", g); P.seg(Dk, 0, Dk, H, "sx", g);
      P.seg(0, H, Dk, H, "s1 pl-thin", g);
      P.dot(0, H, "fd sx", 6, g); P.dot(Dk, H, "fd sx", 6, g);
      // the worst point: the smallest clearance compared with r1
      let wi = 1, wq = Infinity;
      for (let i = 1; i < 300; i++) { const q = (H - bulge[i] - tree) / r1[i]; if (q < wq) { wq = q; wi = i; } }
      const c = H - bulge[wi] - tree;
      P.seg(xs[wi], bulge[wi] + tree, xs[wi], H, "s2", g);
      read.set("at " + fix(xs[wi], 1) + " km: clearance " + fix(c, 1) + " m = <b>" + fix(wq, 2) + "$r_1$</b>, " + (wq >= 0.6 ? "the 60 % rule is met" : "too little"));
    }
    host.append(ui.row(seg, sH), ui.row(read));
    draw();
    return null;
  };
})();
