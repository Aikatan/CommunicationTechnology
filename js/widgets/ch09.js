/* ============================================================
   widgets/ch09.js - Chapter 9: Noise and Digital Modulation
   Most graphs of the chapter are fnplot figures (widgets/common.js). This file holds the
   constellations (constel: a fixed picture) and the figures with a slider or a choice:
   iqPoint, raisedCos, constNoise, berCurves, adaptive.
   Colours as in the content: orange = amplitude, power and errors, blue = frequency, bandwidth and
   the sent points, purple = phase, green = the value that is read.
   App.ch09: the constellations and the bit error rates that the content file also uses.
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");
  const fix = (v, d) => v.toFixed(d).replace("-", "−");
  const db = D.db, undb = D.undb;
  // a x 10^e as inline math, with d digits after the point
  const sci = (v, d) => {
    let e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (+m.toFixed(d) >= 10) { m /= 10; e += 1; }
    return "$" + m.toFixed(d) + " \\times 10^{" + e + "}$";
  };
  const gaussian = (n, seed) => { const r = D.rng(seed); return Array.from({ length: n }, () => D.gauss(r)); };
  const clamp = (v, a) => Math.max(-a, Math.min(a, v));
  const row = (host, gap) => { const el = h("div", { style: { display: "flex", gap: (gap || 24) + "px" } }); host.appendChild(el); return el; };

  /* constellations with Gray-coded labels [bits, I, Q]. Every method has the average A^2 = 10 of
     16-QAM with the levels -3, -1, 1, 3, so the points of PSK lie on the radius sqrt(10). */
  const R10 = Math.sqrt(10), gray = (n) => Array.from({ length: 1 << n }, (_, i) => D.bits(i ^ (i >> 1), n));
  const ring = (labels, start) => labels.map((b, i) => { const a = TAU * (start + i / labels.length); return [b, R10 * Math.cos(a), R10 * Math.sin(a)]; });
  const square = (n) => {
    const g = gray(n / 2), m = g.length, s = R10 / Math.sqrt(2 * (m * m - 1) / 3), out = [];
    g.forEach((a, i) => g.forEach((b, j) => out.push([a + b, s * (2 * i - m + 1), s * (2 * j - m + 1)])));
    return out;
  };
  const CONST = {
    bpsk: { n: 1, name: "BPSK", pts: [["1", R10, 0], ["0", -R10, 0]] },
    qpsk: { n: 2, name: "QPSK", pts: ring(["11", "01", "00", "10"], 1 / 8) },
    "8psk": { n: 3, name: "8-PSK", pts: ring(gray(3), 1 / 16) },
    "16psk": { n: 4, name: "16-PSK", pts: ring(gray(4), 1 / 32) },
    "16qam": { n: 4, name: "16-QAM", pts: square(4) },
    "64qam": { n: 6, name: "64-QAM", pts: square(6) },
  };
  const MODES = ["bpsk", "qpsk", "8psk", "16qam"].map((m) => [m, CONST[m].name]);

  // bit error rate against x = Eb/N0 (a ratio): exact for the binary methods, the usual approximation with a Gray code for 8-PSK and QAM
  const qamB = (M) => { const n = Math.log2(M); return (x) => 4 / n * (1 - 1 / Math.sqrt(M)) * D.Q(Math.sqrt(3 * n * x / (M - 1))); };
  const BER = {
    bpsk: (x) => D.Q(Math.sqrt(2 * x)), psk8: (x) => 2 / 3 * D.Q(Math.sqrt(6 * x) * Math.sin(Math.PI / 8)), qam16: qamB(16), qam64: qamB(64), qam256: qamB(256),
    dpsk: (x) => 0.5 * Math.exp(-x), fsk: (x) => D.Q(Math.sqrt(x)), ncfsk: (x) => 0.5 * Math.exp(-x / 2),
  };
  // Eb/N0 in dB that gives the bit error rate p
  const need = (f, p) => { let lo = -5, hi = 40; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (BER[f](undb(m)) > p) lo = m; else hi = m; } return lo; };
  App.ch09 = { CONST, BER, need };

  /* the borders between the regions of the points */
  const borders = (P, key, L, g) => {
    const lines = { bpsk: [0], qpsk: [0, 90], "8psk": [0, 45, 90, 135] }[key];
    (lines || []).forEach((a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), t = L / Math.max(Math.abs(c), Math.abs(s)); P.seg(-t * s, t * c, t * s, -t * c, "sd pl-thin pl-dash", g); });
    if (key === "16qam") [-2, 0, 2].forEach((v) => { P.seg(v, -L, v, L, "sd pl-thin pl-dash", g); P.seg(-L, v, L, v, "sd pl-thin pl-dash", g); });
  };
  // N received points around the sent points; s = RMS noise on each axis. Returns the paths and the number of wrong points
  const cloud = (P, pts, s, N, seed, L, rad) => {
    const rn = D.rng(seed), nI = gaussian(N, seed + 12), nQ = gaussian(N, seed + 18);
    let ok = "", bad = "", err = 0;
    for (let i = 0; i < N; i++) {
      const p = pts[Math.floor(rn() * pts.length)], x = p[1] + s * nI[i], y = p[2] + s * nQ[i];
      let best = p, bd = Infinity;
      pts.forEach((q) => { const d = (q[1] - x) ** 2 + (q[2] - y) ** 2; if (d < bd) { bd = d; best = q; } });
      const c = "M" + (P.X(clamp(x, L - 0.1)) - rad).toFixed(1) + "," + P.Y(clamp(y, L - 0.1)).toFixed(1) + "a" + rad + "," + rad + " 0 1,0 " + 2 * rad + ",0a" + rad + "," + rad + " 0 1,0 " + -2 * rad + ",0";
      if (best !== p) { err++; bad += c; } else ok += c;
    }
    return { ok, bad, err };
  };
  const drawCloud = (g, c) => {
    g.appendChild(sv("path", { d: c.ok, class: "f1" })).style.fillOpacity = 0.45;
    g.appendChild(sv("path", { d: c.bad, class: "f2" }));
  };

  /* 1. a fixed constellation. cfg: { w, h, m | pts, L, r, labels: "out" (outside the ring) | "under", only: [labels that are written], at: [x, y, anchor] of "A", ends: [text at I, text at Q],
     noise: { eb, N, seed }, regions, axes: false, vec: label (the arrow A and the angle phi), marks: { label: colour }, spans: [[label, label, text, anchor, colour]] } */
  W.constel = function (host, c) {
    const m = CONST[c.m] || {}, pts = c.pts || m.pts, L = c.L || 4.8;
    const P = App.plot(host, { w: c.w, h: c.h, x: [-L, L], y: [-L, L], xticks: [], yticks: [], grid: false, xaxis: "zero", yaxis: "zero", xlabel: c.axes === false ? "" : "$I$", ylabel: c.axes === false ? "" : "$Q$", xlabelAnchor: "bl", pad: c.pad || { l: 8, r: 38, t: 26, b: 8 } });
    const g = P.layer(), at = (b) => pts.find((p) => p[0] === b);
    if (c.regions) borders(P, c.m, L, g);
    if (c.noise) drawCloud(g, cloud(P, pts, Math.sqrt(10 / (2 * m.n * undb(c.noise.eb))), c.noise.N || 300, c.noise.seed || 41, L, c.noise.rad || 2.5));
    if (c.vec) {
      const [, I, Q] = at(c.vec), a = Math.atan2(Q, I), ra = 1.5, A = Math.hypot(I, Q);
      P.seg(I, 0, I, Q, "sd pl-thin pl-dash", g); P.seg(0, Q, I, Q, "sd pl-thin pl-dash", g);
      P.seg(0, 0, I, Q, "s2", g);
      const arc = D.linspace(0, a, 40);
      P.line(arc.map((t) => ra * Math.cos(t)), arc.map((t) => ra * Math.sin(t)), "s4", g);
      const [lx, ly, la] = c.at || [0.5 * I - 0.12, 0.5 * Q + 0.1, "br"], [li, lq] = c.ends || ["$I$", "$Q$"];
      P.label(lx, ly, "$A$", la, "c2");
      P.label((ra + 0.35) * Math.cos(a / 2), (ra + 0.35) * Math.sin(a / 2), "$\\phi$", "l", "c4");
      if (c.ends) P.labelPx(P.X(I) + 7, P.Y(0) + 1, li, "tl"); else P.label(I, -0.12, li, "t");
      P.label(-0.12, Q, lq, "r");
    }
    pts.forEach(([b, x, y]) => {
      const k = (c.marks && c.marks[b]) || (c.noise ? null : 1);
      if (k) P.dot(x, y, "f" + k + " s" + k, c.r || 8, g); else P.dot(x, y, "sx", c.r || 5, g).style.fill = "var(--axis)";
      if (!c.labels || (c.only && !c.only.includes(b))) return;
      const cls = c.marks && c.marks[b] ? "c" + c.marks[b] : "";
      if (c.labels === "under") P.labelPx(P.X(x), P.Y(y) + (c.r || 8) - 1, b, "t", cls);
      else if (m.n === 1) P.labelPx(P.X(x), P.Y(0) - 12, b, "b", cls);
      else { const a = Math.atan2(y, x), k = c.r || 8; P.labelPx(P.X(x) + (k + 5 + 7 * b.length) * Math.cos(a), P.Y(y) - (k + 17) * Math.sin(a), b, "c", cls); }   // outside the ring, clear of the dot
    });
    (c.spans || []).forEach(([p, q, text, anchor, k]) => {
      const [, x0, y0] = at(p), [, x1, y1] = at(q);
      P.seg(x0, y0, x1, y1, "s" + (k || 2), g);
      if (text) P.label((x0 + x1) / 2, (y0 + y1) / 2, text, anchor || "b", "c" + (k || 2));
    });
    return null;
  };

  /* 2. a constellation point and the carrier of that symbol. cfg: { mode, pick } */
  W.iqPoint = function (host, cfg) {
    const L = 4.6, r = row(host);
    const tk = [[-3, "−3"], [-1, "−1"], [1, "1"], [3, "3"]];
    const C = App.plot(r, { w: 392, h: 372, x: [-L, L], y: [-L, L], xticks: tk, yticks: tk, grid: false, xaxis: "zero", yaxis: "zero", xlabel: "$I$", ylabel: "$Q$", xlabelAnchor: "bl", pad: { l: 40, r: 42, t: 30, b: 36 } });
    const P = App.plot(r, { w: App.BW - 416, h: 372, x: [0, 1], y: [-4.8, 4.8], xticks: [[0, "0"], [1, "$T_s$"]], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 20, r: 66, t: 14, b: 42 } });
    const gC = C.layer(), gP = P.layer(), labs = [];
    const ts = D.linspace(0, 1, 601), fc = 3;
    P.line(ts, ts.map((t) => Math.cos(TAU * fc * t)), "sd pl-thin pl-dash");
    const wave = P.line([], [], "s2");
    const read = ui.read("");
    let pick = cfg.pick || null;
    const seg = ui.seg(MODES, cfg.mode || "16qam", () => { pick = null; draw(); });
    function draw() {
      const m = CONST[seg.get()];
      if (!pick || !m.pts.some((p) => p[0] === pick)) pick = m.pts[0][0];
      gC.replaceChildren(); P.clear(gP); labs.splice(0).forEach((n) => n.remove());
      const [, I, Q] = m.pts.find((p) => p[0] === pick), A = Math.hypot(I, Q), phi = Math.atan2(Q, I);
      C.seg(0, 0, I, Q, "s2", gC);
      const arc = D.linspace(0, phi, 40);
      C.line(arc.map((t) => 0.75 * Math.cos(t)), arc.map((t) => 0.75 * Math.sin(t)), "s4", gC);
      m.pts.forEach(([b, x, y]) => {
        const on = b === pick, dot = C.dot(x, y, on ? "f2 s2" : "f1 s1", on ? 11 : 8, gC);
        dot.style.cursor = "pointer";
        dot.addEventListener("click", () => { pick = b; draw(); });
        if (m.n < 4) {
          const a = Math.atan2(y, x), lx = m.n === 1 ? x : x + 1.05 * Math.cos(a), ly = m.n === 1 ? y + 0.95 : y + 1.05 * Math.sin(a);
          labs.push(C.label(lx, ly, b, "c", on ? "c2" : ""));
        }
      });
      P.set(wave, ts, ts.map((t) => I * Math.cos(TAU * fc * t) - Q * Math.sin(TAU * fc * t)));
      P.hline(A, "s2 pl-dash", gP); P.hline(-A, "s2 pl-dash", gP);
      labs.push(P.label(1, A, "$A$", "l", "c2"));
      read.set("bits <b>" + pick + "</b>: $I$ = " + num(I) + ", $Q$ = " + num(Q) + ", <span class='c2'>$A$ = " + fix(A, 2) + "</span>, <span class='c4'>$\\phi$ = " + fix(phi * 180 / Math.PI, 1) + "°</span>");
    }
    host.appendChild(ui.row(seg, read));
    draw();
    return null;
  };

  /* 3. raised-cosine pulses: the spectrum for the roll-off alpha, and pulses that do not disturb each other. cfg: { a } */
  // f in units of Rs, t in units of Ts
  const rcSpec = (f, a) => { const u = Math.abs(f), f1 = (1 - a) / 2; return u <= f1 ? 1 : u > (1 + a) / 2 ? 0 : 0.5 * (1 + Math.cos(Math.PI / a * (u - f1))); };
  const rcPulse = (t, a) => { const q = 2 * a * t; return Math.abs(Math.abs(q) - 1) < 1e-6 ? Math.PI / 4 * D.sinc(1 / (2 * a)) : D.sinc(t) * Math.cos(Math.PI * a * t) / (1 - q * q); };
  Object.assign(App.ch09, { rcSpec, rcPulse });
  W.raisedCos = function (host, cfg) {
    const T = App.plot(host, { w: App.BW, h: 164, x: [-1.2, 1.2], y: [0, 1.25], xticks: [[-1, "$f_c - R_s$"], [-0.5, "$f_c - R_s/2$"], [0, "$f_c$"], [0.5, "$f_c + R_s/2$"], [1, "$f_c + R_s$"]], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$", xlabelAnchor: "bl", pad: { l: 120, r: 60, t: 10, b: 42 } });
    T.labelPx(108, T.Y(0.5), "spectrum", "r");
    T.line([-0.5, -0.5, 0.5, 0.5], [0, 1, 1, 0], "sd pl-thin pl-dash");
    const B = App.plot(host, { w: App.BW, h: 212, x: [-1.5, 8.5], y: [-1.9, 1.9], xticks: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [k, ""]), yticks: [], yaxisLine: false, xaxis: "zero", grid: true, xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 120, r: 60, t: 8, b: 8 } });
    B.labelPx(108, B.Y(0), "pulses", "r");
    const gT = T.layer(), gB = B.layer();
    const a8 = cfg.symbols || [1, 1, -1, 1, -1, -1, 1, -1];
    const read = ui.read("");
    const sA = ui.slider("$\\alpha$ =", { min: 0, max: 1, step: 0.05, value: cfg.a == null ? 0.35 : cfg.a, digits: 2, w: 240 }, () => draw());
    function draw() {
      const a = sA.get(), fs = D.linspace(-1.2, 1.2, 961), ts = D.linspace(-1.5, 8.5, 801);
      T.clear(gT); B.clear(gB);
      const Hs = fs.map((f) => rcSpec(f, a));
      T.area(fs, Hs, "f1", 0, gT); T.line(fs, Hs, "s1", gT);
      const sum = ts.map(() => 0);
      a8.forEach((v, k) => {
        const ys = ts.map((t) => v * rcPulse(t - k, a));
        ys.forEach((y, i) => (sum[i] += y));
        B.line(ts, ys, "sd pl-thin", gB);
      });
      B.line(ts, sum.map((v) => clamp(v, 1.85)), "s2", gB);
      a8.forEach((v, k) => B.dot(k, v, "f3 s3", 7, gB));
      read.set("<span class='c1'>$B = (1 + \\alpha)R_s$ = <b>" + num(1 + a, 2) + "$R_s$</b></span>");
    }
    host.appendChild(ui.row(sA, read));
    draw();
    return null;
  };

  /* 4. received points with noise, the borders of the regions and the symbol errors. cfg: { w, h, mode, eb } */
  W.constNoise = function (host, cfg) {
    const N = 1000, L = 5.6, w = cfg.w || 434, hh = cfg.h || 372, side = hh - 40;
    const P = App.plot(host, { w, h: hh, x: [-L, L], y: [-L, L], xticks: [], yticks: [], grid: false, xaxis: "zero", yaxis: "zero", xlabel: "$I$", ylabel: "$Q$", xlabelAnchor: "bl", pad: { l: (w - side) / 2, r: (w - side) / 2, t: 34, b: 6 } });
    const g = P.layer();
    const rd = ui.read("");
    const seg = ui.seg(MODES.slice(1), cfg.mode || "16qam", () => draw());
    const sE = ui.slider("<span class='c2'>$E_b/N_0$</span> =", { min: 0, max: 20, step: 1, value: cfg.eb == null ? 10 : cfg.eb, digits: 0, unit: "dB", w: 190 }, () => draw());
    function draw() {
      const key = seg.get(), m = CONST[key];
      P.clear(g);
      borders(P, key, L, g);
      const c = cloud(P, m.pts, Math.sqrt(10 / (2 * m.n * undb(sE.get()))), N, 41, L, 3);   // the noise on each axis has the power N0/2, and Es = 10
      drawCloud(g, c);
      m.pts.forEach((q) => { P.dot(q[1], q[2], "sx", 6, g).style.fill = "var(--axis)"; });
      rd.set("<b>" + m.name + "</b>: <span class='c2'><b>" + c.err + "</b> wrong symbols of " + N + "</span>");
    }
    host.append(ui.row(sE), ui.row(rd), ui.row(seg));
    draw();
    return null;
  };

  /* 5. bit error rate against Eb/N0 on a logarithmic scale. cfg: { w, h, set: "mary" | "binary", mode, eb, plain: true (only the curves) } */
  W.berCurves = function (host, cfg) {
    const SETS = {
      mary: { x: 26, ticks: [0, 4, 8, 12, 16, 20, 24], c: [["bpsk", "BPSK, QPSK", "s4", "c4"], ["qam16", "16-QAM", "s2", "c2"], ["qam64", "64-QAM", "s1", "c1"], ["qam256", "256-QAM", "s0", ""]] },
      binary: { x: 16, ticks: [0, 4, 8, 12, 16], c: [["bpsk", "BPSK", "s4", "c4"], ["dpsk", "DPSK", "s4 pl-dash", "c4"], ["fsk", "FSK, coherent", "s1", "c1"], ["ncfsk", "FSK, two filters", "s1 pl-dash", "c1"]] },
    };
    const S = SETS[cfg.set || "mary"], X = S.x;
    const yt = [[0, "1"]].concat([1, 2, 3, 4, 5, 6, 7].map((e) => [-e, cfg.plain && e % 2 === 0 ? "" : "$10^{-" + e + "}$"]));
    const P = App.plot(host, { w: cfg.w || App.BW, h: cfg.h || 380, x: [0, X], y: [-7, 0], xticks: S.ticks, yticks: yt, grid: true, ylabel: "$p$", xlabel: "dB", xlabelAnchor: "bl", pad: { l: 74, r: 56, t: cfg.plain ? 106 : 34, b: 42 } });
    const xs = D.linspace(0, X, 481), g = P.layer();
    const curves = S.c.map(([key, , k]) => P.line(xs, xs.map((x) => { const y = Math.log10(BER[key](undb(x))); return y < -7.05 ? null : Math.min(0, y); }), k + (cfg.plain ? "" : " pl-thin")));
    // the names stand in the free corner at the top right, or in two columns above the plain chart
    S.c.forEach(([, name, k, lab], i) => {
      const px = cfg.plain ? 10 + (i % 2) * ((cfg.w || App.BW) / 2) : P.X(19.5), py = cfg.plain ? 16 + 34 * Math.floor(i / 2) : P.Y(-0.15) + 31 * i;
      P.svg.appendChild(sv("line", { x1: px, y1: py, x2: px + 26, y2: py, class: "pl-line " + k })); P.labelPx(px + 34, py, name, "l", lab);
    });
    if (cfg.plain) return null;
    const read = ui.read("");
    const seg = ui.seg(S.c.map(([v, n]) => [v, n]), cfg.mode || S.c[0][0], () => draw());
    const sE = ui.slider("$E_b/N_0$ =", { min: 0, max: X, step: 0.1, value: cfg.eb == null ? 9.6 : cfg.eb, digits: 1, unit: "dB", w: 230 }, () => draw());
    function draw() {
      const i = S.c.findIndex((c) => c[0] === seg.get()), [key] = S.c[i], eb = sE.get(), pb = BER[key](undb(eb)), y = Math.log10(pb);
      curves.forEach((c, j) => c.setAttribute("class", "pl-line " + S.c[j][2] + (j === i ? "" : " pl-thin")));
      P.clear(g);
      if (y >= -7) {
        P.seg(0, y, eb, y, "s3 pl-dash pl-thin", g); P.seg(eb, y, eb, -7, "s3 pl-dash pl-thin", g);
        P.dot(eb, y, "f3 s3", 8, g);
      } else P.vline(eb, "s3 pl-dash", g);
      read.set("<span class='c3'>$p$ = <b>" + sci(pb, 1) + "</b></span>");
    }
    host.append(ui.row(seg), ui.row(sE, read));
    draw();
    return null;
  };

  /* 6. adaptive modulation: the fastest method with p = 1e-6 at each SNR (B = Rs), and the capacity for each hertz. cfg: { snr } */
  W.adaptive = function (host, cfg) {
    const X = 36;
    const MCS = [["BPSK", 1, "bpsk"], ["QPSK", 2, "bpsk"], ["16-QAM", 4, "qam16"], ["64-QAM", 6, "qam64"], ["256-QAM", 8, "qam256"]]
      .map(([nm, n, f]) => [nm, n, need(f, 1e-6) + db(n)]);   // SNR = n Eb/N0 when B = Rs
    const P = App.plot(host, { w: App.BW, h: 356, x: [0, X], y: [0, 10], xticks: [0, 5, 10, 15, 20, 25, 30, 35], yticks: [0, 2, 4, 6, 8, 10], xlabel: "SNR (dB)", xlabelAnchor: "bl", ylabel: "bits per second in each hertz", pad: { l: 50, r: 130, t: 34, b: 42 } });
    const xs = D.linspace(0, X, 361);
    P.line(xs, xs.map((x) => { const c = Math.log2(1 + undb(x)); return c > 10.2 ? null : c; }), "s0 pl-dash");
    P.label(17.6, 6.6, "capacity", "br");
    const sx = [0], sy = [0];
    MCS.forEach(([nm, n, t]) => { sx.push(t, t); sy.push(sy[sy.length - 1], n); P.label(t + 0.2, n + 0.1, nm, "bl", "c1"); });
    sx.push(X); sy.push(8);
    P.line(sx, sy, "s1");
    const g = P.layer();
    const read = ui.read("");
    const sS = ui.slider("SNR =", { min: 0, max: 35, step: 0.5, value: cfg.snr == null ? 18 : cfg.snr, digits: 1, unit: "dB", w: 320 }, () => draw());
    function draw() {
      const snr = sS.get(), best = MCS.filter((m) => m[2] <= snr).pop(), c = Math.log2(1 + undb(snr));
      P.clear(g);
      P.vline(snr, "s3 pl-dash", g);
      P.dot(snr, c, "f0 s0", 7, g);
      P.dot(snr, best ? best[1] : 0, "f3 s3", 9, g);
      read.set("<span class='c3'>" + (best ? "<b>" + best[0] + "</b>: " + best[1] + " b/s/Hz" : "no method is good enough") + "</span>, capacity: " + fix(c, 1) + " b/s/Hz");
    }
    host.append(ui.row(sS, read));
    draw();
    return null;
  };
})();
