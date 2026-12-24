/* ============================================================
   widgets/ch04.js - Chapter 4: Amplitude Modulation
   Most graphs of the chapter are fnplot figures (widgets/common.js). This file holds the
   drawings (amScene, envCircuit, plcLink) and the figures with sliders (amSpec, envRC, superhet).
   App.ch04: the AM signal and the ideal envelope detector, shared with the content file.
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");

  // the output of an ideal diode envelope detector: the capacitor charges to the input
  // and discharges through R between the peaks (dt and RC in the same unit)
  const detector = (s, dt, RC) => {
    const k = Math.exp(-dt / RC);
    let v = s[0];
    return s.map((x) => (v = Math.max(x, v * k)));
  };
  // the detector output for a tone of the frequency 1 and a carrier fc, as a function of t in [0, T]
  const detected = (mu, fc, RC, T) => {
    // the time starts one period before 0, so that the start of the capacitor voltage does not show
    const n = Math.ceil((T + 1) * fc * 60), ts = D.linspace(-1, T, n), dt = ts[1] - ts[0];
    const v = detector(ts.map((t) => (1 + mu * Math.cos(TAU * t)) * Math.cos(TAU * fc * t)), dt, RC);
    return (t) => v[Math.max(0, Math.min(n - 1, Math.round((t + 1) / dt)))];
  };
  App.ch04 = {
    detected,
    env: (mu) => (t) => 1 + mu * Math.cos(TAU * t),
    am: (mu, fc) => (t) => (1 + mu * Math.cos(TAU * t)) * Math.cos(TAU * fc * t),
  };

  /* ---- small shapes ---- */
  const shapes = (C) => {
    const S = {};
    S.line = (pts, cls, style) => C.add(sv("path", { d: "M" + pts.map((p) => p.map((v) => (+v).toFixed(1)).join(",")).join(" L"), class: cls || "bd-wire", fill: "none", style }));
    S.rect = (x, y, w, h, cls) => C.add(sv("rect", { x, y, width: w, height: h, rx: 4, class: cls || "bd-box" }));
    S.dot = (x, y, r, cls) => C.add(sv("circle", { cx: x, cy: y, r, class: cls || "f1" }));
    S.ground = (g) => S.line([[0, g], [C.W, g]], "bd-wire pl-thin");
    S.mast = (x, g, h) => { S.line([[x - 12, g], [x, g - h], [x + 12, g]]); [0.3, 0.6].forEach((k) => S.line([[x - 12 * (1 - k), g - h * k], [x + 12 * (1 - k), g - h * k]], "bd-wire pl-thin")); };
    // arcs of a wave that leaves (x, y) to the right (dir 1) or to the left (-1)
    S.waves = (x, y, dir, n, r0) => { for (let i = 0; i < n; i++) { const r = r0 + 14 * i; S.line(D.linspace(-0.7, 0.7, 15).map((a) => [x + dir * r * Math.cos(a), y - r * Math.sin(a)]), "pl-line s1 pl-thin"); } };
    S.pylon = (x, g, h) => {
      S.line([[x - 14, g], [x - 4, g - h * 0.55], [x - 4, g - h], [x + 4, g - h], [x + 4, g - h * 0.55], [x + 14, g]], "bd-wire pl-thin");
      S.line([[x - 22, g - h * 0.86], [x + 22, g - h * 0.86]], "bd-wire pl-thin");
      S.line([[x - 9, g - h * 0.3], [x + 5, g - h * 0.55], [x - 5, g - h * 0.55], [x + 9, g - h * 0.3]], "bd-wire pl-thin");
    };
    return S;
  };

  /* 1. a place where AM is used. cfg: { kind: broadcast | aircraft | line | station, w, h, label, meter } */
  W.amScene = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), g = c.h - 8, w = c.w;
    if (c.kind === "broadcast") {
      S.ground(g); S.mast(52, g, c.h - 30); S.waves(52, 26, 1, 3, 24);
      [[190, 0], [258, -34], [322, 0], [390, -34]].forEach(([x, dy]) => {
        const y = g - 26 + dy;
        S.line([[x + 18, y - 14], [x + 28, y - 42]], "bd-wire pl-thin");
        S.rect(x - 24, y - 14, 48, 32); S.dot(x - 9, y + 2, 9, "f1"); S.line([[x + 7, y - 4], [x + 18, y - 4]], "bd-wire pl-thin"); S.line([[x + 7, y + 6], [x + 18, y + 6]], "bd-wire pl-thin");
      });
    } else if (c.kind === "aircraft") {
      S.ground(g);
      S.line([[36, g], [42, g - 62], [58, g - 62], [64, g]]); S.rect(28, g - 90, 44, 28); S.line([[50, g - 90], [50, g - 112]], "bd-wire pl-thin");
      S.waves(58, g - 104, 1, 3, 24);
      // an aircraft seen from the side, nose to the left
      const plane = (x, y, k, cls) => C.add(sv("path", { d: "M" + [[0, 0], [14, -7], [40, -8], [58, -30], [68, -30], [62, -8], [92, -8], [102, -24], [110, -24], [108, -4], [104, 3], [58, 6], [76, 24], [66, 24], [38, 7], [10, 6]].map(([a, b]) => (x + a * k).toFixed(1) + "," + (y + b * k).toFixed(1)).join(" L") + "Z", class: cls }));
      plane(180, 44, 1, "f1"); plane(316, 82, 0.86, "f2");
    } else if (c.kind === "station") {
      // the transmitter, the antenna cable (with an ammeter) and the mast
      const y = g - 34, xm = w - 74;
      S.ground(g); S.mast(xm, g, c.h - 34); S.waves(xm, 30, 1, 3, 20); C.box(2, g - 62, 158, 56, "Transmitter");
      S.line([[160, y], [xm - 14, y]]);
      if (c.meter) { S.dot(226, y, 24, "bd-box"); C.label(226, y, c.meter, "c"); }
      if (c.label) C.label(c.meter ? xm + 18 : 246, c.meter ? g - 60 : y - 8, c.label, c.meter ? "l" : "b");
    } else {
      S.ground(g);
      const h = c.h - 26, xs = [128, w / 2, w - 128];
      [[8, 1], [w - 60, -1]].forEach(([x]) => { S.rect(x, g - 50, 52, 50); S.line([[x + 14, g - 14], [x + 14, g - 34], [x + 38, g - 34], [x + 38, g - 14]], "bd-wire pl-thin"); });
      xs.forEach((x) => S.pylon(x, g, h));
      const sag = (a, b, ya, yb, d) => D.linspace(0, 1, 60).map((q) => [a + q * (b - a), ya + q * (yb - ya) + 4 * d * q * (1 - q)]);
      const y = g - h * 0.86, line = [].concat(sag(60, xs[0], g - 50, y, 4), sag(xs[0], xs[1], y, y, 14), sag(xs[1], xs[2], y, y, 14), sag(xs[2], w - 60, y, g - 50, 4));
      S.line(line, "bd-wire pl-thin");
      S.line(line.map(([x, v], k) => [x, v - 7 + 5 * Math.sin(k * 0.62)]), "pl-line s1 pl-thin");
      if (c.label) C.label((xs[0] + xs[1]) / 2, g - h * 0.45, c.label, "c", "c1");
    }
    return null;
  };

  /* 2. the circuit of the envelope detector.
     cfg: { w, h, c2: false (without the series capacitor), out, load ("$R$"), names: false } */
  W.envCircuit = function (host, cfg) {
    const C = App.canvas(host, cfg.w, cfg.h), S = shapes(C), k = cfg.w / 434;
    const top = cfg.h > 170 ? 66 : 44, bot = cfg.h - 14, mid = (top + bot) / 2, X = (v) => v * k;
    const term = (x, y) => C.add(sv("circle", { cx: x, cy: y, r: 6, class: "pl-dot fb sx" }));
    const xD = X(108), xC = X(192), xR = X(272), xS = X(340), xO = X(404);
    S.line([[X(20), bot], [xO, bot]]);
    S.line([[X(20), top], [xD - 20, top]]);
    C.add(sv("path", { d: "M" + (xD - 20) + "," + (top - 18) + " V" + (top + 18) + " L" + (xD + 18) + "," + top + " Z", class: "bd-box" }));
    S.line([[xD + 18, top - 18], [xD + 18, top + 18]]);
    const last = cfg.c2 === false ? xR : xS - 7;
    S.line([[xD + 18, top], [last, top]]);
    S.line([[xC, top], [xC, mid - 7]]); S.line([[xC - 22, mid - 7], [xC + 22, mid - 7]], "bd-wire", "stroke-width:5");
    S.line([[xC - 22, mid + 7], [xC + 22, mid + 7]], "bd-wire", "stroke-width:5"); S.line([[xC, mid + 7], [xC, bot]]);
    const rh = Math.min(72, (bot - top) * 0.5);
    S.line([[xR, top], [xR, mid - rh / 2]]); C.add(sv("rect", { x: xR - 12, y: mid - rh / 2, width: 24, height: rh, class: "bd-box" })); S.line([[xR, mid + rh / 2], [xR, bot]]);
    if (cfg.c2 === false) S.line([[xR, top], [xO, top]]);
    else {
      S.line([[xS - 7, top - 22], [xS - 7, top + 22]], "bd-wire", "stroke-width:5"); S.line([[xS + 7, top - 22], [xS + 7, top + 22]], "bd-wire", "stroke-width:5");
      S.line([[xS + 7, top], [xO, top]]); C.label(xS, top - 24, "$C_2$", "b");
    }
    [[X(20), top], [X(20), bot], [xO, top], [xO, bot]].forEach(([x, y]) => term(x, y));
    [xC, xR].forEach((x) => { S.dot(x, top, 5, "bd-arrow"); S.dot(x, bot, 5, "bd-arrow"); });
    C.label(xD, top - 20, "$D$", "b");
    C.label(xC - 28, mid, "$C$", "r"); C.label(xR + 18, mid, cfg.load || "$R$", "l");
    C.label(X(8), mid, cfg.in || "$s(t)$", "l", "c1");
    C.label(xO + (cfg.out ? 14 : 8), mid, cfg.out == null ? "$m(t)$" : cfg.out, cfg.c2 === false ? "c" : "r", "c3");
    return null;
  };

  /* 3. an AM signal in time and in frequency, with sliders for the modulation index and the tone.
     Carrier 10 V at 20 kHz. Above mu = 1 the envelope folds up. */
  W.amSpec = function (host, cfg) {
    const Ac = 10, fc = 20, bw = App.BW;
    const T = App.plot(host, { w: bw, h: 206, x: [0, 1.5], y: [-26, 26], xticks: [0, 0.5, 1, 1.5], yticks: [[-20, "−20"], 0, 20], xlabel: "$t$ (ms)", ylabel: "$s(t)$ (V)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 72, r: 100, t: 24, b: 40 } });
    const ts = D.linspace(0, 1.5, 3601);
    const sp = T.line(ts, ts, "s1 pl-thin"), eP = T.line(ts, ts, "s2 pl-dash"), eN = T.line(ts, ts, "s2 pl-dash");
    const P = App.plot(host, { w: bw, h: 186, x: [10, 30], y: [0, 12], xticks: [10, 15, 20, 25, 30], yticks: [], yaxisLine: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 72, r: 100, t: 40, b: 40 } });
    P.labelPx(72, 0, "Amplitude (V)", "tl", "c2");
    const g = P.layer();
    let labs = [];
    const read = ui.read("");
    const sM = ui.slider("$\\mu$ =", { min: 0, max: 1.5, step: 0.1, value: cfg.mu == null ? 0.6 : cfg.mu, fmt: (v) => num(v, 1), w: 230 }, () => draw());
    const sF = ui.slider("$f_m$ =", { min: 1, max: 5, step: 0.5, value: cfg.fm || 2, fmt: (v) => num(v, 1), unit: "kHz", w: 200 }, () => draw());
    function draw() {
      const mu = sM.get(), fm = sF.get(), a = mu * Ac / 2;
      const env = ts.map((t) => Ac * (1 + mu * Math.cos(TAU * fm * t)));
      T.set(sp, ts, ts.map((t, i) => env[i] * Math.cos(TAU * fc * t)));
      T.set(eP, ts, env.map(Math.abs)); T.set(eN, ts, env.map((v) => -Math.abs(v)));
      P.clear(g); labs.forEach((n) => n.remove()); labs = [];
      [[fc, Ac], [fc - fm, a], [fc + fm, a]].filter((l) => l[1] > 1e-9).forEach(([f, y]) => { P.stems([f], [y], "2", { arrow: true }, g); labs.push(P.label(f, y, num(y, 1), "b", "c2")); });
      read.set(mu > 1 + 1e-9 ? "$B_T$ = " + num(2 * fm, 1) + " kHz. <b class='c5'>Overmodulation</b>" : "$B_T$ = " + num(2 * fm, 1) + " kHz");
    }
    host.append(ui.row(sM, sF, read));
    draw();
    return null;
  };

  /* 4. the output of the envelope detector, with sliders for RC and mu (tone 1 kHz, carrier 50 kHz) */
  W.envRC = function (host, cfg) {
    const RCS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 1], fc = 50;       // ms, kHz
    const ts = D.linspace(-1, 2, 9001), dt = ts[1] - ts[0], from = 3000, tv = ts.slice(from);
    const P = App.plot(host, { w: App.BW, h: 322, x: [0, 2], y: [-2, 2], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], yaxisLine: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", grid: false, pad: { l: 20, r: 100, t: 10, b: 40 } });
    const sp = P.line(tv, tv, "s1 pl-thin"), ep = P.line(tv, tv, "s2 pl-dash"), out = P.line(tv, tv, "s3");
    sp.style.opacity = 0.45;
    const read = ui.read(""), k0 = RCS.indexOf(cfg.rc == null ? 0.2 : cfg.rc);
    const sR = ui.slider("$RC$ =", { min: 0, max: RCS.length - 1, step: 1, value: k0 < 0 ? 4 : k0, fmt: (k) => num(RCS[k], 2), unit: "ms", w: 260 }, () => draw());
    const sM = ui.slider("$\\mu$ =", { min: 0.3, max: 0.9, step: 0.1, value: cfg.mu || 0.5, fmt: (v) => num(v, 1), w: 220 }, () => draw());
    function draw() {
      const RC = RCS[sR.get()], mu = sM.get();
      const env = ts.map((t) => 1 + mu * Math.cos(TAU * t)), s = ts.map((t, i) => env[i] * Math.cos(TAU * fc * t));
      P.set(sp, tv, s.slice(from)); P.set(ep, tv, env.slice(from)); P.set(out, tv, detector(s, dt, RC).slice(from));
      const lo = 10 / fc, hi = Math.sqrt(1 - mu * mu) / (TAU * mu);        // ms, for the tone of 1 kHz
      read.set("Limits: " + num(lo, 2) + " ms and " + num(hi, 2) + " ms. " + (RC > hi ? "<b class='c5'>Diagonal clipping</b>" : RC < lo - 1e-9 ? "<b class='c5'>Ripple above 10%</b>" : "<b class='c3'>The output follows the envelope.</b>"));
    }
    host.append(ui.row(sR, sM), ui.row(read));
    draw();
    return null;
  };

  /* 5. the superheterodyne receiver: the blocks, and the frequencies when it is tuned */
  W.superhet = function (host, cfg) {
    const IF = 455, C = App.canvas(host, App.BW, 142), S = shapes(C), y = 4, bh = 54, my = y + bh / 2;
    S.line([[22, my], [22, 6]]); S.line([[6, 6], [22, 24], [38, 6]]);
    const B = [[64, 150, "RF filter"], [282, 0, ""], [380, 150, "IF filter"], [594, 170, "Amplifier"], [828, 160, "Detector"]], r = 26, mx = 296;
    C.arrowLine(22, my, 62, my);
    C.arrowLine(214, my, mx - r, my); C.arrowLine(mx + r, my, 378, my);
    B.forEach(([x, w, t], i) => { if (w) C.box(x, y, w, bh, t); if (i > 1) C.arrowLine(x + w, my, i < 4 ? B[i + 1][0] - 2 : x + w + 44, my); });
    C.label(1038, my, "audio", "l", "c3");
    C.add(sv("circle", { cx: mx, cy: my, r, class: "bd-box" }));
    const a = r * 0.57;
    S.line([[mx - a, my - a], [mx + a, my + a]]); S.line([[mx - a, my + a], [mx + a, my - a]]);
    C.box(mx - 116, 92, 232, 46, "Local oscillator"); C.arrowLine(mx, 92, mx, my + r);
    C.label(mx + 34, my - 6, "", "bl");
    const P = App.plot(host, { w: App.BW, h: 218, x: [0, 2600], y: [0, 1.25], xticks: [0, 500, 1000, 1500, 2000, 2500], yticks: [], yaxisLine: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 30, r: 110, t: 44, b: 40 } });
    P.labelPx(App.BW - 6, 0, "grey: medium wave, dashed: RF filter", "tr", "dim");
    P.area([531, 1602], [1.2, 1.2], "fd");
    const fs = D.linspace(1, 2600, 1301), filt = P.line(fs, fs, "sd pl-dash pl-thin"), g = P.layer();
    const L = { rf: P.label(0, 0, "$f_{\\text{RF}}$", "b", "c1"), lo: P.label(0, 0, "$f_{\\text{LO}}$", "b", "c4"), im: P.label(0, 0, "image", "b", "c5") };
    P.labelPx(P.X(IF) - 8, P.Y(0.55), "$f_{\\text{IF}}$", "br", "c3");
    const read = ui.read("");
    const sF = ui.slider("Station:", { min: 531, max: 1602, step: 9, value: cfg.f || 1080, digits: 0, unit: "kHz", w: 200 }, () => draw());
    function draw() {
      const f = sF.get(), lo = f + IF, im = f + 2 * IF, Q = 8;
      P.set(filt, fs, fs.map((x) => 1.08 / Math.sqrt(1 + Q * Q * Math.pow(x / f - f / x, 2))));
      P.clear(g);
      P.stems([f], [1], "1", { arrow: true }, g); P.stems([lo], [0.75], "4", { arrow: true }, g);
      P.stems([im], [0.75], "5", { arrow: true }, g); P.stems([IF], [0.55], "3", { arrow: true }, g);
      P.move(L.rf, f, 1.04); P.move(L.lo, lo, 0.75); P.move(L.im, im, 0.75);
      read.set("$f_{\\text{LO}}$ = <b>" + lo + "</b>, difference <b>" + (lo - f) + "</b>, image at <b>" + im + "\u00a0kHz</b>");
    }
    host.append(ui.row(sF, read));
    draw();
    return null;
  };

  /* 6. a power line carrier link between two substations: line traps, coupling capacitors, terminals.
     cfg: { w, h } */
  W.plcLink = function (host, cfg) {
    const w = cfg.w, C = App.canvas(host, w, cfg.h), S = shapes(C), yL = 150, xA = 16, xB = w - 16;
    [xA, xB].forEach((x) => S.line([[x, yL - 56], [x, yL + 56]], "bd-wire", "stroke-width:9"));
    C.label(2, yL - 64, "substation A", "bl"); C.label(w - 2, yL - 64, "substation B", "br");
    const coil = (x0) => "M" + x0 + "," + yL + " a10,10 0 0 1 20,0 a10,10 0 0 1 20,0 a10,10 0 0 1 20,0 a10,10 0 0 1 20,0";
    const tA = 50, tB = w - 130, cA = 188, cB = w - 188;
    S.line([[xA, yL], [tA, yL]]); S.line([[tA + 80, yL], [tB, yL]]); S.line([[tB + 80, yL], [xB, yL]]);
    [tA, tB].forEach((x) => { const n = C.add(sv("path", { d: coil(x), class: "bd-wire", fill: "none" })); n.style.stroke = "var(--c5)"; });
    C.label(tA + 40, yL + 12, "line trap", "t", "c5"); C.label(tB + 40, yL + 12, "line trap", "t", "c5");
    // the carrier: down the capacitor, along the line, and down at the other end
    S.line(D.linspace(0, 1, 160).map((q) => [cA + 10 + q * (cB - cA - 20), yL - 16 + 7 * Math.sin(q * TAU * 9)]), "pl-line s1 pl-thin");
    C.label(w / 2, yL - 30, "carrier", "b", "c1");
    C.label(w / 2, yL + 12, "high-voltage line", "t");
    const y1 = 226, y2 = 240, bw = 170, by = 296, bh = 62;
    [cA, cB].forEach((x) => {
      S.line([[x, yL], [x, y1]]); S.line([[x - 24, y1], [x + 24, y1]], "bd-wire", "stroke-width:5"); S.line([[x - 24, y2], [x + 24, y2]], "bd-wire", "stroke-width:5"); S.line([[x, y2], [x, by]]);
      S.dot(x, yL, 6, "bd-arrow"); C.box(x - bw / 2, by, bw, bh, "terminal");
    });
    C.label(w / 2, (y1 + y2) / 2, "coupling<br>capacitors", "c");
    return null;
  };
})();
