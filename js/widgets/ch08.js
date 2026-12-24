/* ============================================================
   widgets/ch08.js - Chapter 8: Multiplexing
   The graphs of the chapter are fnplot figures (widgets/common.js). This file holds the
   drawings (muxSys, tfPlane, slotBar) and the figures with a slider or buttons
   (fdmBuild, wdmGrid, ofdmSub).
   The users have the same colours everywhere: A = 1 (blue), B = 2 (orange), C = 4 (purple),
   D = 0 (dark). Green stays free for a filter and for a result.
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, sv = App.sv, ui = App.ui;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");
  const USER = [1, 2, 4, 0], NAME = ["A", "B", "C", "D"];
  // a filled block with an edge in the same colour; c = "n": an empty slot (dashed edge, no filling)
  const block = (x, y, w, h, c, op) => {
    const r = sv("rect", { x, y, width: Math.max(1, w), height: h, rx: 3, class: c === "n" ? "pl-line pl-thin pl-dash sd" : "pl-line pl-thin f" + c + " s" + c });
    if (c === "n") r.style.fill = "none"; else r.style.fillOpacity = op == null ? 0.3 : op;
    if (c === 0) r.style.fill = "var(--text)";   // .f0 is weaker than .pl-line
    return r;
  };

  /* 1. several signals, a multiplexer, one channel, a demultiplexer.
     cfg: { w, h, in: [names], out: [names], mode: "bands" | "slots", box: [name, name], c: [colours] } */
  W.muxSys = function (host, cfg) {
    const C = App.canvas(host, cfg.w, cfg.h), n = cfg.in.length, col = cfg.c || USER, out = cfg.out || NAME;
    const lw = cfg.lw == null ? 116 : cfg.lw, rw = cfg.rw == null ? 34 : cfg.rw, tw = 34, arr = 34;
    const top = cfg.top == null ? 38 : cfg.top, bot = cfg.h - (cfg.bot == null ? 38 : cfg.bot), dy = (bot - top) / n, Y = (i) => top + (i + 0.5) * dy;
    const x1 = lw + arr, x2 = x1 + tw, x4 = cfg.w - rw - arr, x3 = x4 - tw, ym = (top + bot) / 2, ph = Math.min(17 * n, (bot - top) * 0.5), sh = ph / n;
    const trap = (xa, xb, wide) => C.add(sv("path", { d: "M" + xa + "," + (ym - (wide ? (bot - top) / 2 : ph / 2 + 10)) + " L" + xb + "," + (ym - (wide ? ph / 2 + 10 : (bot - top) / 2)) + " L" + xb + "," + (ym + (wide ? ph / 2 + 10 : (bot - top) / 2)) + " L" + xa + "," + (ym + (wide ? (bot - top) / 2 : ph / 2 + 10)) + " Z", class: "bd-box hot" }));
    cfg.in.forEach((name, i) => {
      C.label(lw - 6, Y(i), name, "r", "c" + col[i]); C.arrowLine(lw, Y(i), x1 - 2, Y(i));
      C.arrowLine(x4 + 2, Y(i), cfg.w - rw - 4, Y(i)); if (out[i] != null) C.label(cfg.w - rw + 4, Y(i), out[i], "l", "c" + col[i]);
      if (cfg.mode !== "slots") C.add(block(x2, ym - ph / 2 + i * sh, x3 - x2, sh, col[i], 0.45));
    });
    if (cfg.mode === "slots") { const m = 2 * n, dx = (x3 - x2) / m; for (let k = 0; k < m; k++) C.add(block(x2 + k * dx, ym - ph / 2, dx, ph, col[k % n], 0.45)); }
    trap(x1, x2, true); trap(x3, x4, false);
    const [a, b] = cfg.box || ["MUX", "DEMUX"];
    C.label((x1 + x2) / 2, top - 4, a, "b"); C.label((x3 + x4) / 2, top - 4, b, "b");
    if (cfg.mid) C.label((x2 + x3) / 2, bot + 2, cfg.mid, "t", "dim");
    return null;
  };

  /* 2. the time-frequency plane: who sends when, and on which frequency.
     cfg: { w, h, kind: fdm | tdm | cdma | ofdma | gsm | hop | blank } */
  W.tfPlane = function (host, cfg) {
    const C = App.canvas(host, cfg.w, cfg.h), x0 = 34, y0 = 5, w = cfg.w - x0 - 34, hh = cfg.h - y0 - 7, yb = y0 + hh;
    C.arrowLine(x0, yb, x0 + w + 16, yb); C.arrowLine(x0, yb, x0, 0);
    C.label(x0 + w + 20, yb - 2, "$t$", "bl"); C.label(x0 - 10, 0, "$f$", "tr");
    const cell = (c, nc, r, nr, u, name, g) => {
      const x = x0 + 4 + c * (w - 4) / nc, y = y0 + r * (hh - 4) / nr, bw = (w - 4) / nc - (g == null ? 3 : g), bh = (hh - 4) / nr - (g == null ? 2 : g);
      C.add(block(x, y, bw, bh, USER[u])); if (name !== false) C.label(x + bw / 2, y + bh / 2, name || NAME[u], "c", "c" + USER[u]);
    };
    if (cfg.kind === "fdm") for (let i = 0; i < 4; i++) cell(0, 1, 3 - i, 4, i);
    if (cfg.kind === "tdm") for (let i = 0; i < 12; i++) cell(i, 12, 0, 1, i % 4);
    if (cfg.kind === "cdma") {
      for (let i = 0; i < 4; i++) C.add(block(x0 + 4 + 6 * i, y0 + 5 * i, w - 26, hh - 22, USER[i], 0.12));
      C.label(x0 + w / 2, y0 + hh / 2, "A, B, C and D together", "c");
    }
    if (cfg.kind === "ofdma") {
      const who = [[0, 0, 1, 2, 2, 3], [1, 0, 1, 3, 2, 0], [2, 3, 3, 3, 1, 0], [2, 3, 0, 1, 1, 2]];
      who.forEach((row, r) => row.forEach((u, c) => cell(c, 6, r, 4, u)));
    }
    if (cfg.kind === "gsm") for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) { const u = c % 4; cell(c, 8, r, 2, u, r ? NAME[u] : "EFGH"[u]); }
    if (cfg.kind === "hop") {
      const a = [3, 0, 5, 2, 4, 1, 3, 5, 0, 2], b = [1, 4, 2, 5, 0, 3, 5, 2, 4, 1];
      for (let c = 0; c < 10; c++) { cell(c, 10, a[c], 6, 0, false, 3); cell(c, 10, b[c], 6, 1, false, 3); }
    }
    return null;
  };

  /* 3. blocks on time lines: frames, slots, bits.
     cfg: { w, h, T: total length, lw: width of the names, rows: [{ y, h, name, c, axis,
            slots: [[start, length, colour, label, opacity]], spans: [[a, b, label, colour, "t" | "b"]] }],
            zoom: [[a, b, row, a2, b2, row2]], vlines: [[x, y0, y1]], arrows: [[x, y, x2, y2]] } */
  W.slotBar = function (host, cfg) {
    const C = App.canvas(host, cfg.w, cfg.h), x0 = cfg.lw || 4, w = cfg.w - x0 - (cfg.r == null ? 4 : cfg.r), X = (t) => x0 + t / cfg.T * w;
    (cfg.zoom || []).forEach(([a, b, r, a2, b2, r2]) => {
      const p = cfg.rows[r], q = cfg.rows[r2];
      C.add(sv("path", { d: "M" + X(a) + "," + (p.y + p.h) + " L" + X(a2) + "," + q.y + " M" + X(b) + "," + (p.y + p.h) + " L" + X(b2) + "," + q.y, class: "pl-line pl-thin sd pl-dash" }));
    });
    cfg.rows.forEach((r) => {
      if (r.axis) { C.arrowLine(x0, r.y + r.h, cfg.w - 2, r.y + r.h); }
      if (r.name) C.label(x0 - 10, r.y + r.h / 2, r.name, "r", r.c != null ? "c" + r.c : "");
      (r.slots || []).forEach(([a, len, c, lab, op]) => {
        C.add(block(X(a) + 1, r.y, len / cfg.T * w - 2, r.h, c, op));
        if (lab != null && lab !== "") C.label(X(a + len / 2), r.y + r.h / 2, lab, "c", c === "n" || c === "d" ? "" : "c" + c);
      });
      // lengths with two arrow heads, under the row ("t") or over it ("b")
      (r.spans || []).forEach(([a, b, lab, c, side]) => {
        const under = side !== "b", y = under ? r.y + r.h + 14 : r.y - 14, k = c == null ? 1 : c, xa = X(a) + 1, xb = X(b) - 1, L = Math.min(12, (xb - xa) / 2.4);
        C.add(sv("line", { x1: xa + L, y1: y, x2: xb - L, y2: y, class: "pl-line s" + k, "stroke-linecap": "butt" }));
        [[xa, 1], [xb, -1]].forEach(([x, s]) => C.add(sv("path", { d: "M" + x + "," + y + " l" + s * L + ",-6 v12 z", class: "f" + k })));
        C.label((xa + xb) / 2, under ? y + 4 : y - 4, lab, under ? "t" : "b", "c" + k);
      });
    });
    (cfg.vlines || []).forEach(([x, a, b]) => C.add(sv("line", { x1: X(x), y1: a, x2: X(x), y2: b, class: "pl-line pl-thin sd pl-dash" })));
    (cfg.arrows || []).forEach(([a, ya, b, yb]) => C.arrowLine(X(a), ya, X(b), yb));
    (cfg.labels || []).forEach(([x, y, t, an, cls]) => C.label(X(x), y, t, an || "c", cls || ""));
    return null;
  };

  /* 4. an FDM signal in a licence of 2 MHz: N channels of 200 kHz and guard bands. cfg: { n, g } */
  W.fdmBuild = function (host, cfg) {
    const Bs = 200, LIC = 2000;
    const P = App.plot(host, { w: App.BW, h: 280, x: [0, 2900], y: [0, 1.5], xticks: [0, 500, 1000, 1500, 2000, 2500], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", pad: { l: 30, r: 110, t: 20, b: 44 } });
    const lic = D.linspace(0, LIC, 2);
    P.area(lic, lic.map(() => 1.38), "f3"); P.seg(LIC, 0, LIC, 1.38, "s3 pl-dash"); P.label(LIC + 14, 1.38, "end of the licence", "tl", "c3");
    const g = P.layer(), labs = [], read = ui.read("");
    const sN = ui.slider("$N$ =", { min: 2, max: 10, step: 1, value: cfg.n || 8, digits: 0, w: 260 }, () => draw());
    const sG = ui.slider("$B_g$ =", { min: 0, max: 100, step: 5, value: cfg.g == null ? 50 : cfg.g, digits: 0, unit: "kHz", w: 260 }, () => draw());
    function draw() {
      const N = sN.get(), Bg = sG.get(), BT = N * Bs + (N - 1) * Bg;
      P.clear(g); labs.splice(0).forEach((n) => n.remove());
      for (let i = 0; i < N; i++) {
        const a = i * (Bs + Bg), xs = [a, a + 24, a + Bs - 24, a + Bs], ys = [0, 1, 1, 0], c = a + Bs > LIC ? "5" : "1";
        P.area(xs, ys, "f" + c, 0, g); P.line(xs, ys, "s" + c, g);
        labs.push(P.label(a + Bs / 2, 0.5, String(i + 1), "c", "c" + c));
      }
      read.set("$B_T$ = " + N + " × 200 + " + (N - 1) + " × " + Bg + " = <b>" + BT + " kHz</b>: " + (BT <= LIC ? "it fits, and " + (LIC - BT) + " kHz are left." : "<span class='bad'>too wide for the licence of 2000 kHz.</span>"));
    }
    host.append(ui.row(sN, sG), ui.row(read));
    draw();
    return null;
  };

  /* 5. the wavelengths of dense WDM in the C band (1530 nm to 1565 nm). cfg: { sp } (spacing in GHz) */
  W.wdmGrid = function (host, cfg) {
    const c = D.C, fa = c / 1565e-9 / 1e12, fb = c / 1530e-9 / 1e12;
    const P = App.plot(host, { w: App.BW, h: 300, x: [191.3, 196.5], y: [0, 1.3], xticks: [192, 193, 194, 195, 196], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$ (THz)", xlabelAnchor: "bl", pad: { l: 30, r: 130, t: 50, b: 44 } });
    P.area([fa, fb], [1.12, 1.12], "f3");
    [[1565, fa], [1550, c / 1550e-9 / 1e12], [1530, fb]].forEach(([l, f]) => { P.seg(f, 1.12, f, 1.2, "s3 pl-thin"); P.label(f, 1.22, l + " nm", "b", "c3"); });
    const g = P.layer(), read = ui.read("");
    function draw(sp) {
      P.clear(g);
      // a channel counts when its whole part of the band (half a spacing on each side) lies inside the C band
      const d = sp / 1000, k0 = Math.ceil((fa + d / 2 - 193.1) / d - 1e-9), k1 = Math.floor((fb - d / 2 - 193.1) / d + 1e-9);
      for (let k = k0; k <= k1; k++) P.seg(193.1 + k * d, 0, 193.1 + k * d, 1, k === 0 ? "s2" : "s1 pl-thin", g);
      const n = k1 - k0 + 1, dl = 1550e-9 * 1550e-9 * sp * 1e9 / c * 1e9;
      read.set("spacing " + sp + " GHz (" + num(dl, 1) + " nm): <b>" + n + " channels</b>. With 100 Gb/s on each: <b>" + num(n / 10, 1) + " Tb/s</b>");
    }
    const seg = ui.seg([[200, "200 GHz"], [100, "100 GHz"], [50, "50 GHz"]], cfg.sp || 100, (v) => draw(v));
    host.append(ui.row(seg, read));
    draw(seg.get());
    return null;
  };

  /* 6. OFDM subcarriers and a receiver with a frequency error. cfg: { e } (error in subcarrier spacings) */
  W.ofdmSub = function (host, cfg) {
    const K = 6, xs = D.linspace(-1.5, K + 0.5, 1201);
    const P = App.plot(host, { w: App.BW, h: 320, x: [-1.5, K + 0.5], y: [-0.3, 1.12], xticks: [0, 1, 2, 3, 4, 5].map((k) => [k, k ? (k > 1 ? k : "") + "$\\Delta f$" : "0"]), yticks: [], yaxisLine: false, xaxis: "zero", grid: false, xlabel: "$f$", xlabelAnchor: "bl", pad: { l: 20, r: 60, t: 10, b: 44 } });
    for (let k = 0; k < K; k++) if (k !== 2) P.line(xs, xs.map((x) => D.sinc(x - k)), "s1 pl-thin");
    P.line(xs, xs.map((x) => D.sinc(x - 2)), "s2");
    const g = P.layer(), read = ui.read("");
    const sE = ui.slider("frequency error:", { min: 0, max: 0.3, step: 0.01, value: cfg.e || 0, fmt: (v) => num(100 * v, 0) + "%", unit: "of $\\Delta f$", w: 260 }, () => draw());
    function draw() {
      const e = sE.get(), x = 2 + e;
      P.clear(g);
      P.vline(x, "sd pl-dash", g);
      for (let k = 0; k < K; k++) if (k !== 2) P.dot(x, D.sinc(x - k), "f5 s5", 6, g);
      P.dot(x, D.sinc(e), "f3 s3", 8, g);
      let oth = 0;
      for (let k = -64; k <= 64; k++) if (k) oth += Math.pow(D.sinc(k + e), 2);
      read.set(e === 0 ? "All the others are zero here: <b class='ok'>no interference</b>."
        : "The others are not zero: interference <b class='bad'>" + num(10 * Math.log10(Math.pow(D.sinc(e), 2) / oth), 1) + " dB</b> below the signal.");
    }
    host.append(ui.row(sE, read));
    draw();
    return null;
  };
})();
