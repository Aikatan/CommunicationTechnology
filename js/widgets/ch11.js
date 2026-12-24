/* ============================================================
   widgets/ch11.js - Chapter 11: Transmission Lines and Microwave Links
   Most graphs of the chapter are fnplot figures (widgets/common.js). This file holds the
   drawings (radioScene, lineCross, ladder, lineLoad, guideWave, dishRays, edgePath, beamView),
   the path profile of a hop (hopProfile) and the three figures with sliders
   (standingWave, dish, hop).
   Colours: orange = voltage, power, gain; blue = length, height, frequency, wavelength, the line of sight;
   purple = the reflected wave; green = the load, a result.
   App.ch11: the rain model, shared with the content file.
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI, PI = Math.PI, lg = Math.log10;
  // a number with d decimals and a true minus sign (no "−0.0")
  const fix = (v, d) => { const s = v.toFixed(d); return +s === 0 ? s.replace("-", "") : s.replace("-", "−"); };
  const pct = (v) => (v >= 1 ? fix(v, v >= 10 ? 0 : 1) : v >= 0.01 ? v.toPrecision(1) : "0") + "%";

  /* ---- loss in rain, Recommendation ITU-R P.838-3, horizontal polarization: gamma = k R^a in dB/km,
     f in GHz, R in mm/h ---- */
  const fit = (a, b, c, m, k, x) => a.reduce((s, _, i) => s + a[i] * Math.exp(-Math.pow((x - b[i]) / c[i], 2)), m * x + k);
  const kH = (f) => Math.pow(10, fit([-5.3398, -0.35351, -0.23789, -0.94158], [-0.10008, 1.2697, 0.86036, 0.64552], [1.13098, 0.454, 0.15354, 0.16817], -0.18961, 0.71147, lg(f)));
  const aH = (f) => fit([-0.14318, 0.29591, 0.32177, -5.3761, 16.1721], [1.82442, 0.77564, 0.63773, -0.9623, -3.2998], [-0.55187, 0.19822, 0.13164, 1.47828, 3.4399], 0.67849, -1.95537, lg(f));
  App.ch11 = { rain: (f, R) => kH(f) * Math.pow(R, aH(f)) };

  /* ---- small shapes ---- */
  const shapes = (C) => {
    const S = {};
    S.path = (d, cls, style) => C.add(sv("path", { d, class: cls || "bd-wire", style: style || "" }));
    S.line = (pts, cls, style) => S.path("M" + pts.map((p) => p.map((v) => (+v).toFixed(1)).join(",")).join(" L"), cls, "fill:none;" + (style || ""));
    S.rect = (x, y, w, h, cls, style) => C.add(sv("rect", { x, y, width: w, height: h, rx: 4, class: cls || "bd-box", style: style || "" }));
    S.dot = (x, y, r, cls, style) => C.add(sv("circle", { cx: x, cy: y, r, class: cls || "f2", style: style || "" }));
    S.ground = (g, a, b) => S.line([[a || 0, g], [b == null ? C.W : b, g]], "bd-wire pl-thin");
    // a tower with its foot at (x, g)
    S.tower = (x, g, h) => {
      const b = Math.max(9, h * 0.09), n = 4;
      S.line([[x - b, g], [x - 3, g - h]]); S.line([[x + b, g], [x + 3, g - h]]);
      for (let i = 0; i < n; i++) { const q = i / n, r = (i + 1) / n, w = (k) => b + (3 - b) * k; S.line([[x - w(q), g - h * q], [x + w(r), g - h * r]], "bd-wire pl-thin"); S.line([[x + w(q), g - h * q], [x - w(r), g - h * r]], "bd-wire pl-thin"); }
    };
    // a dish with the radius r that looks to the right (dir 1) or to the left (-1)
    S.dish = (x, y, r, dir) => {
      S.path("M" + x + "," + (y - r) + " Q" + (x - dir * r * 1.1) + "," + y + " " + x + "," + (y + r) + "Z", "bd-box", "stroke-width:2.5");
      S.line([[x - dir * r * 0.45, y], [x + dir * r * 0.5, y]], "bd-wire pl-thin"); S.dot(x + dir * r * 0.5, y, Math.max(2.5, r * 0.14), "f2");
    };
    // the beam between two points: narrow at both ends
    S.beam = (x0, y0, x1, y1, w, op) => S.path("M" + x0 + "," + (y0 - 3) + " Q" + (x0 + x1) / 2 + "," + ((y0 + y1) / 2 - w) + " " + x1 + "," + (y1 - 3) + " L" + x1 + "," + (y1 + 3) + " Q" + (x0 + x1) / 2 + "," + ((y0 + y1) / 2 + w) + " " + x0 + "," + (y0 + 3) + "Z", "f2", "opacity:" + (op || 0.2));
    S.waves = (x, y, dir, n, r0, cls) => { for (let i = 0; i < n; i++) { const r = r0 + 12 * i; S.line(D.linspace(-0.6, 0.6, 13).map((a) => [x + dir * r * Math.cos(a), y - r * Math.sin(a)]), cls || "pl-line s2 pl-thin"); } };
    S.pylon = (x, g, h) => {
      const b = h * 0.16;
      S.line([[x - b, g], [x, g - h], [x + b, g]]);
      S.line([[x - b * 0.72, g - h * 0.28], [x + b * 0.36, g - h * 0.62]], "bd-wire pl-thin"); S.line([[x + b * 0.72, g - h * 0.28], [x - b * 0.36, g - h * 0.62]], "bd-wire pl-thin");
      S.line([[x - h * 0.24, g - h * 0.66], [x + h * 0.24, g - h * 0.66]]); S.line([[x - h * 0.17, g - h * 0.86], [x + h * 0.17, g - h * 0.86]]);
    };
    // a numbered mark
    S.mark = (x, y, n) => { S.dot(x, y, 17, "f0", "fill:#1b3a5b"); const l = C.label(x, y, "<b>" + n + "</b>", "c"); l.style.color = "#fff"; };
    // a double arrow with a label above it (blue)
    S.span = (a, b, y, t, an) => { C.arrowLine((a + b) / 2, y, b, y); C.arrowLine((a + b) / 2, y, a, y); if (t) C.label((a + b) / 2, y + (an === "t" ? 4 : -4), t, an || "b", "c1"); };
    return S;
  };

  /* 1. a place with a line or a microwave link. cfg: { kind: feeder | hop | base | power | radar | chain | river | sites, w, h, label } */
  W.radioScene = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), g = c.h - 8, w = c.w, k = c.kind;
    if (k === "feeder") {
      S.ground(g); const tx = 250, th = c.h - 52;
      S.rect(30, g - 58, 104, 58); C.label(82, g - 29, "radio", "c");
      S.tower(tx, g, th); S.dish(tx + 16, g - th + 14, 24, 1); S.waves(tx + 30, g - th + 14, 1, 4, 24);
      S.line([[134, g - 20], [tx - 26, g - 20], [tx - 8, g - 34], [tx - 4, g - th + 14], [tx + 5, g - th + 14]], "pl-line s1", "stroke-width:5");
      C.label(tx - 20, g - th + 44, "line", "r", "c1");
    } else if (k === "hop") {
      S.ground(g); const th = c.h - (c.h < 140 ? 30 : 66), y = g - th + 10;
      S.beam(74, y, w - 74, y, 22); S.tower(44, g, th); S.tower(w - 44, g, th); S.dish(62, y, 22, 1); S.dish(w - 62, y, 22, -1);
      S.line([[84, y], [w - 84, y]], "pl-line s2 pl-thin", "stroke-dasharray:10 8");
      C.label(w / 2, y + 18, c.label || "the air", "t", "c2");
      if (c.obj) { for (let i = 0; i < 9; i++) { const x = 104 + i * (w - 208) / 8; S.dot(x, g - 13, 11, "f3", "opacity:.45"); S.line([[x, g], [x, g - 8]], "bd-wire pl-thin"); } }
    } else if (k === "base") {
      S.ground(g); const th = c.h - 34, x = 110;
      S.tower(x, g, th); [-1, 1].forEach((s) => S.rect(x + s * 13 - 4, g - th - 4, 8, 30, "f1")); S.dish(x + 14, g - th + 46, 13, 1);
      S.waves(x - 18, g - th + 10, -1, 3, 18, "pl-line s1 pl-thin");
      S.line([[x + 26, g - th + 46], [w - 78, g - th + 46]], "pl-line s2 pl-thin", "stroke-dasharray:10 8");
      S.tower(w - 50, g, th - 30); S.dish(w - 62, g - th + 46, 13, -1);
      C.label((x + w) / 2 - 20, g - th + 54, "link", "t", "c2"); C.label(34, g - 4, "phones", "b", "c1");
    } else if (k === "power") {
      S.ground(g); const h = c.h - 18;
      S.pylon(44, g, h); S.pylon(150, g, h); [0.66, 0.86, 1].forEach((q) => S.line(D.linspace(0, 1, 16).map((u) => [44 + 106 * u, g - h * q + 26 * u * (1 - u)]), "bd-wire pl-thin"));
      S.tower(204, g, h - 10); S.dish(214, g - h + 24, 13, 1); S.line([[226, g - h + 24], [w - 126, g - h + 24]], "pl-line s2 pl-thin", "stroke-dasharray:10 8");
      S.tower(w - 106, g, h - 10); S.dish(w - 116, g - h + 24, 13, -1);
      S.rect(w - 90, g - 40, 90, 40); C.label(w - 45, g - 20, "centre", "c");
    } else if (k === "radar") {
      S.ground(g); S.rect(20, g - 56, 124, 56); C.label(82, g - 28, "radar", "c");
      S.rect(210, g - c.h + 58, 26, c.h - 58); S.dish(242, 30, 26, 1); S.waves(258, 30, 1, 4, 24);
      S.path("M144," + (g - 20) + " H200 V38 H228", "pl-line s1", "stroke-width:8;fill:none;stroke-linejoin:miter");
      C.label(258, g - 6, "waveguide", "bl", "c1");
    } else if (k === "chain") {
      // two hops with a repeater; the numbers are explained on the slide
      const xs = [70, w / 2, w - 70], th = c.h * 0.52, E = (x) => g - 26 + Math.pow((x - w / 2) / (w / 2), 2) * 26, y = (i) => E(xs[i]) - th + 16;
      S.path("M0," + E(0) + " " + D.linspace(0, w, 50).map((x) => "L" + x.toFixed(1) + "," + E(x).toFixed(1)).join(" ") + " L" + w + "," + c.h + " L0," + c.h + "Z", "fd", "opacity:.25");
      S.line(D.linspace(0, w, 50).map((x) => [x, E(x)]));
      [0, 1].forEach((i) => { S.beam(xs[i] + 34, y(i), xs[i + 1] - 34, y(i + 1), 24); });
      xs.forEach((x, i) => { S.tower(x, E(x), th); if (i < 2) S.dish(x + 18, y(i), 24, 1); if (i) S.dish(x - 18, y(i), 24, -1); });
      [0, 2].forEach((i) => { const s = i ? 1 : -1, x = xs[i] + s * 44; S.rect(x - 24, E(x) - 36, 48, 36); S.line([[x - s * 24, E(x) - 14], [xs[i] - s * -4, E(x) - 14], [xs[i] + s * 2, y(i)], [xs[i] - s * 8, y(i)]], "pl-line s1", "stroke-width:4"); });
      S.rect(xs[1] - 23, E(xs[1]) - 36, 46, 36); S.line([[xs[1], E(xs[1]) - 36], [xs[1], y(1)]], "pl-line s1", "stroke-width:4");
      const M = [[xs[0] - 44, E(20) - 58, 1], [xs[0] - 26, y(0) + 52, 2], [xs[0] + 18, y(0) - 46, 3], [(xs[0] + xs[1]) / 2, y(0) - 2, 4], [xs[1] + 50, E(xs[1]) - 20, 5]];
      M.forEach(([x, yy, n]) => S.mark(x, yy, n));
    } else if (k === "river") {
      // two sites with water or a valley between them
      const y = 34; S.path("M0," + (g - 40) + " L92," + (g - 40) + " Q" + (w / 2) + "," + (g + 56) + " " + (w - 92) + "," + (g - 40) + " L" + w + "," + (g - 40) + " L" + w + "," + (g + 8) + " L0," + (g + 8) + "Z", "fd", "opacity:.25");
      S.line([[0, g - 40], [92, g - 40]]); S.line([[w - 92, g - 40], [w, g - 40]]); S.path("M92," + (g - 40) + " Q" + (w / 2) + "," + (g + 56) + " " + (w - 92) + "," + (g - 40), "bd-wire", "fill:none");
      [[14, "A"], [w - 74, "B"]].forEach(([x, t]) => { S.rect(x, y, 60, g - 40 - y); C.label(x + 30, (y + g - 40) / 2, t, "c"); });
      S.span(84, w - 84, y + 22, c.label);
    } else if (k === "sites") {
      // two places and their distance, nothing about the connection. a, b: the names; water: the sea between them
      const bw = 104, y = 16, bh = c.h - 40, gg = y + bh;
      [[2, c.a], [w - bw - 2, c.b]].forEach(([x, t]) => { S.rect(x, y, bw, bh); C.label(x + bw / 2, y + bh / 2, t, "c"); });
      if (c.water) { S.rect(bw + 12, gg - 6, w - 2 * bw - 24, 22, "f1", "opacity:.25"); S.line(D.linspace(bw + 12, w - bw - 12, 80).map((x) => [x, gg - 6 + 3 * Math.sin(x / 7)]), "pl-line s1 pl-thin"); }
      S.line([[0, gg], [bw + 12, gg]], "bd-wire pl-thin"); S.line([[w - bw - 12, gg], [w, gg]], "bd-wire pl-thin"); if (!c.water) S.line([[bw + 12, gg], [w - bw - 12, gg]], "bd-wire pl-thin");
      S.span(bw + 12, w - bw - 12, y + bh / 2 + 6, c.label);
    }
    return null;
  };

  /* 2. the cross-section of a line with the electric field between its conductors. cfg: { kind: pair | coax | strip | guide, w, h } */
  W.lineCross = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), x = 96, y = c.h / 2, R = Math.min(48, c.h / 2 - 6);
    const field = (a, b) => S.line([a, b], "pl-line s2 pl-thin"), lab = (t, u) => { C.label(206, y - 17, t, "l"); C.label(206, y + 17, u, "l", "c2"); };
    if (c.kind === "pair") {
      [-1, 1].forEach((s) => { S.dot(x + s * 34, y, 27, "f1", "opacity:.2"); });
      [[0, 0], [26, 0.6], [-26, 0.6], [46, 1.1], [-46, 1.1]].forEach(([q]) => S.path("M" + (x - 22) + "," + (y + q * 0.18) + " Q" + x + "," + (y + q * 1.6) + " " + (x + 22) + "," + (y + q * 0.18), "pl-line s2 pl-thin", "fill:none"));
      [-1, 1].forEach((s) => S.dot(x + s * 34, y, 13, "f0", "fill:var(--text)"));
      lab("two insulated wires", "field also outside");
    } else if (c.kind === "coax") {
      S.dot(x, y, R, "fd"); S.dot(x, y, R - 7, "fb"); S.dot(x, y, R - 7, "f1", "opacity:.2");
      for (let i = 0; i < 12; i++) { const a = i * PI / 6; field([x + 13 * Math.cos(a), y + 13 * Math.sin(a)], [x + (R - 8) * Math.cos(a), y + (R - 8) * Math.sin(a)]); }
      S.dot(x, y, 13, "f0", "fill:var(--text)");
      lab("wire and shield", "field only inside");
    } else if (c.kind === "strip") {
      const t = y - 16, b = y + 26;
      S.rect(x - 84, t, 168, b - t, "f1", "opacity:.2"); S.rect(x - 84, b, 168, 9, "f0", "fill:var(--text)");
      [-22, -11, 0, 11, 22].forEach((q) => field([x + q, t], [x + q, b])); [-1, 1].forEach((s) => { S.path("M" + (x + s * 27) + "," + (t - 4) + " Q" + (x + s * 58) + "," + (t + 4) + " " + (x + s * 50) + "," + b, "pl-line s2 pl-thin", "fill:none"); });
      S.rect(x - 28, t - 9, 56, 9, "f0", "fill:var(--text)");
      lab("strip above a plane", "field in the board");
    } else {
      const a = 150, b = Math.min(74, c.h - 24);
      S.rect(x - a / 2, y - b / 2, a, b, "bd-box", "stroke-width:7;stroke:var(--text);rx:0");
      for (let i = 1; i < 10; i++) { const q = i / 10; if (Math.sin(PI * q) > 0.25) S.line([[x - a / 2 + a * q, y - b / 2 + 5], [x - a / 2 + a * q, y + b / 2 - 5]], "pl-line s2", "stroke-width:" + (4.6 * Math.pow(Math.sin(PI * q), 1.5)).toFixed(2)); }
      lab("a metal pipe", "field in the air");
    }
    return null;
  };

  /* 3. a line as many small coils and capacitors. cfg: { w, h } */
  W.ladder = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), y0 = 56, y1 = c.h - 14, n = 3, x0 = 34, dx = (c.w - x0 - 46) / n;
    S.line([[8, y1], [c.w - 30, y1]]);
    for (let i = 0; i < n; i++) {
      const xa = x0 + i * dx, xb = xa + dx, cw = 56, cx = xa + (dx - cw) / 2 - 6;
      S.line([[i ? xa : 8, y0], [cx, y0]]);
      for (let j = 0; j < 4; j++) S.path("M" + (cx + j * 14) + "," + y0 + " a7,9 0 0 1 14,0", "pl-line s1", "fill:none");
      S.line([[cx + cw, y0], [xb, y0]]);
      const ym = (y0 + y1) / 2, px = xb - 12;
      S.line([[px, y0], [px, ym - 7]]); S.line([[px, ym + 7], [px, y1]]);
      S.line([[px - 15, ym - 7], [px + 15, ym - 7]], "pl-line s2"); S.line([[px - 15, ym + 7], [px + 15, ym + 7]], "pl-line s2");
      if (i === 0) { C.label(cx + cw / 2, y0 - 14, "$L'$", "b", "c1"); C.label(px - 22, ym, "$C'$", "r", "c2"); }
    }
    S.line([[x0 + n * dx, y0], [c.w - 30, y0]]);
    [y0, y1].forEach((y) => S.line([[c.w - 26, y], [c.w - 4, y]], "bd-wire pl-dash"));
    return null;
  };

  /* 4. a source, a line and a load, with the two waves. cfg: { w, h, z0, load, top, fwd, ref, src } */
  W.lineLoad = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), y = c.h / 2, sx = 78, lx = c.w - 2 - (c.lw || 90), g = 18;
    const top = c.top || null;
    C.box(2, y - 34, sx - 4, 68, c.src || "radio"); C.box(lx, y - 34, c.lw || 90, 68, c.load || "$Z_L$", "alt");
    [-g, g].forEach((d) => S.line([[sx, y + d], [lx, y + d]], "bd-wire", "stroke-width:5"));
    if (top) C.label((sx + lx) / 2, 0, top, "t");
    C.label((sx + lx) / 2, y, c.z0 == null ? "$Z_0$" : c.z0, "c");
    if (c.fwd) { C.arrowLine(sx + 24, y - 34, lx - 90, y - 34).querySelectorAll("*").forEach((n) => (n.style.cssText = n.tagName === "path" ? "fill:var(--c2)" : "stroke:var(--c2)")); C.label(lx - 82, y - 34, c.fwd, "l", "c2"); }
    if (c.ref) { C.arrowLine(lx - 24, y + 38, sx + 90, y + 38).querySelectorAll("*").forEach((n) => (n.style.cssText = n.tagName === "path" ? "fill:var(--c4)" : "stroke:var(--c4)")); C.label(sx + 82, y + 38, c.ref, "r", "c4"); }
    return null;
  };

  /* 5. the electric field across the wide side of a waveguide: m half waves. cfg: { w, h, m: [1, 0.6, 2] , name } */
  W.guideWave = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), x0 = 24, x1 = x0 + (c.gw || 230), y0 = 12, y1 = c.h - (c.a ? 42 : 12), ym = (y0 + y1) / 2, A = (y1 - y0) / 2 - 10;
    S.rect(x0, y0, x1 - x0, y1 - y0, "bd-box", "stroke-width:7;stroke:var(--text)");
    const f = (q) => A * Math.sin(PI * c.m * q);
    S.line([[x0, ym], [x1, ym]], "pl-line sd pl-thin", "stroke-dasharray:6 6");
    S.line(D.linspace(0, 1, 60).map((q) => [x0 + (x1 - x0) * q, ym - f(q)]), "pl-line " + (c.cls || "s2"));
    if (c.a) S.span(x0, x1, y1 + 18, "", "t"), C.label((x0 + x1) / 2, y1 + 18, "&nbsp;$a$&nbsp;", "c", "c1").style.background = "var(--bg)";
    if (c.text) C.label(x1 + 22, ym, c.text, "l", c.tcls || "");
    return null;
  };

  /* 6. a dish: all ways from the feed to the front are equally long. cfg: { w, h } */
  W.dishRays = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), y0 = c.h / 2, F = 96, R = c.h / 2 - 34, x0 = 40, X = (y) => x0 + (y - y0) * (y - y0) / (4 * F), xf = c.w - 118;
    S.line(D.linspace(-R, R, 50).map((d) => [X(y0 + d), y0 + d]), "bd-wire", "stroke-width:8;stroke:var(--text)");
    [-0.92, -0.62, -0.32, 0.32, 0.62, 0.92].forEach((q) => {
      const y = y0 + q * R;
      S.line([[x0 + F, y0], [X(y), y]], "pl-line s2 pl-thin");
      C.arrowLine(X(y), y, xf, y).querySelectorAll("*").forEach((n) => (n.style.cssText = n.tagName === "path" ? "fill:var(--c2)" : "stroke:var(--c2);stroke-width:2"));
    });
    S.line([[xf + 6, y0 - R - 6], [xf + 6, y0 + R + 6]], "pl-line s1", "stroke-dasharray:10 8");
    S.dot(x0 + F, y0, 10, "f2");
    C.label(x0 + F + 16, y0, "feed", "l");
    C.label(xf + 16, y0 - 18, "equal", "l", "c1"); C.label(xf + 16, y0 + 18, "phase", "l", "c1");
    C.label(x0 - 26, c.h, "dish", "bl");
    return null;
  };

  /* 7. the waves from the two edges of a dish in a direction beside the axis. cfg: { w, h } */
  W.edgePath = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), t = 0.36, x = 96, y0 = 82, y1 = c.h - 24, DD = y1 - y0, L = 214, ux = Math.cos(t), uy = -Math.sin(t);
    S.line([[x, y0], [x, y1]], "bd-wire", "stroke-width:8;stroke:var(--text)");
    [y0, y1].forEach((y) => S.line([[x, y], [x + L * ux, y + L * uy]], "pl-line s2 pl-thin"));
    // the wave from the lower edge has the longer way: DD sin t
    const s = DD * Math.sin(t), p = [x + s * ux, y1 + s * uy];
    S.line([[x, y0], p], "pl-line sd pl-thin", "stroke-dasharray:8 7");
    S.line([[x, y1], p], "pl-line s1", "stroke-width:7");
    C.label(x + s / 2 + 14, y1 - 6, "$\\lambda$ longer", "l", "c1");
    C.arrowLine(52, (y0 + y1) / 2, 52, y0); C.arrowLine(52, (y0 + y1) / 2, 52, y1); C.label(42, (y0 + y1) / 2, "$D$", "r", "c1");
    S.line([[x, (y0 + y1) / 2], [x + 250, (y0 + y1) / 2]], "pl-line sd pl-thin", "stroke-dasharray:4 7"); C.label(x + 256, (y0 + y1) / 2, "axis", "l", "dim");
    return null;
  };

  /* 8. what a high frequency gives. cfg: { kind: wide | narrow | reuse | block, w, h, label } */
  W.beamView = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), y = c.h / 2;
    const lobe = (x, y2, L, half, cls, a0) => { const r = (a) => L * Math.exp(-Math.log(2) * Math.pow(a / half, 2)), m = Math.min(PI * 0.9, half * 2.6), q = a0 || 0; S.path("M" + x + "," + y2 + " " + D.linspace(-m, m, 81).map((a) => "L" + (x + r(a) * Math.cos(a + q)).toFixed(1) + "," + (y2 - r(a) * Math.sin(a + q)).toFixed(1)).join(" ") + "Z", cls || "f2", "opacity:.3"); };
    if (c.kind === "wide") { lobe(52, y, 96, 0.75); S.dish(52, y, 26, 1); C.label(178, y, c.label, "l"); }
    else if (c.kind === "narrow") { lobe(52, y, 300, 0.09); S.dish(52, y, 26, 1); C.label(c.w, 4, c.label, "tr"); }
    else if (c.kind === "reuse") {
      [[60, y + 24, 0.62], [60, y + 24, -0.12]].forEach(([x, yy, a]) => { lobe(x, yy, 250, 0.1, a > 0 ? "f2" : "f1", a > 0 ? 0.32 : -0.06); });
      S.dot(60, y + 24, 9, "f0", "fill:var(--text)"); [[290, y - 52], [310, y + 38]].forEach(([x, yy]) => S.dot(x, yy, 9, "f0", "fill:var(--text)"));
      C.label(c.w, y - 6, "same $f$", "r");
    } else if (c.kind === "block") {
      const g = c.h - 6; S.ground(g); S.tower(34, g, c.h - 22); S.tower(c.w - 34, g, c.h - 22); S.path("M130," + g + " Q" + c.w / 2 + "," + (g - 2 * (c.h - 12)) + " " + (c.w - 130) + "," + g + "Z", "f3", "opacity:.35");
      S.line([[40, g - c.h + 34], [c.w / 2 - 40, g - c.h + 34]], "pl-line s2");
      C.label(c.w / 2, g - 6, "hill", "b");
    }
    return null;
  };

  /* ---- the profile of a hop: the curved earth, obstacles, the line of sight and the first Fresnel zone.
     p: { d (km), f (GHz), ha, hb (m), tree (m), obst: [[km, m]], zone, los } ---- */
  const r1 = (x, d, f) => 17.32 * Math.sqrt(Math.max(0, x * (d - x)) / (f * d));
  const bulge = (x, d) => x * (d - x) / 17;
  const ground = (P, p) => {
    const xs = D.linspace(0, p.d, 201), b = xs.map((x) => bulge(x, p.d));
    if (p.tree) { P.area(xs, b.map((v) => v + p.tree), "f3", 0); P.line(xs, b.map((v) => v + p.tree), "s3 pl-thin"); }
    P.area(xs, b, "fd", 0); P.area(xs, b, "fd", 0); P.line(xs, b, "sx pl-thin");
    (p.obst || []).forEach(([x, h]) => { const w = p.d * 0.018; P.area([x - w, x + w], [bulge(x, p.d) + h, bulge(x, p.d) + h], "f2", 0); P.line([x - w, x - w, x + w, x + w], [bulge(x, p.d), bulge(x, p.d) + h, bulge(x, p.d) + h, bulge(x, p.d)], "s2 pl-thin"); });
  };
  const sight = (P, p, g, zone) => {
    const xs = D.linspace(0, p.d, 201), los = (x) => p.ha + (p.hb - p.ha) * x / p.d, R = xs.map((x) => r1(x, p.d, p.f));
    if (p.zone !== false) {
      zone.setAttribute("d", "M" + xs.map((x, i) => P.X(x).toFixed(1) + "," + P.Y(los(x) + R[i]).toFixed(1)).join("L") + "L" + xs.slice().reverse().map((x, i) => P.X(x).toFixed(1) + "," + P.Y(los(x) - R[200 - i]).toFixed(1)).join("L") + "Z");
      P.line(xs, xs.map((x, i) => los(x) - 0.6 * R[i]), "s1 pl-thin pl-dash", g);
    }
    P.seg(0, 0, 0, p.ha, "sx", g); P.seg(p.d, 0, p.d, p.hb, "sx", g);
    if (p.los !== false) P.seg(0, p.ha, p.d, p.hb, "s1", g);
    P.dot(0, p.ha, "f2 s2", 6, g); P.dot(p.d, p.hb, "f2 s2", 6, g);
    return los;
  };

  /* 9. a fixed profile. cfg: the values above, w, h, ymax, xticks, yticks, labels, rises */
  W.hopProfile = function (host, c) {
    const P = App.plot(host, { w: c.w, h: c.h, x: [0, c.d], y: [0, c.ymax], xticks: c.xticks, yticks: c.yticks || [], grid: false, ylabel: c.ylabel == null ? "m" : c.ylabel, xlabel: "km", xlabelAnchor: "bl", pad: Object.assign({ l: 58, r: 66, t: 34, b: 42 }, c.pad) });
    ground(P, c);
    const zone = P.area([0], [0], "f1"), g = P.layer();
    sight(P, c, g, zone);
    // heights: [x, from, to, colour, label, side]
    (c.rises || []).forEach(([x, a, b, k, lab, an]) => {
      const X = P.X(x), A = P.Y(a), B = P.Y(b), s = Math.min(9, Math.abs(A - B) / 2.4);
      g.append(sv("line", { x1: X, y1: A - s, x2: X, y2: B + s, class: "pl-line s" + k, style: "stroke-linecap:butt" }), sv("path", { d: "M" + X + "," + A + " l-6," + -s + " h12 z M" + X + "," + B + " l-6," + s + " h12 z", class: "f" + k }));
      if (lab) P.labelPx(X + (an === "r" ? -10 : 10), (A + B) / 2, lab, an || "l", "c" + k);
    });
    (c.labels || []).forEach(([x, y, t, an, cls]) => P.label(x, y, t, an, cls));
    return null;
  };

  /* 10. size of the voltage on a 50 ohm line, 2 wavelengths long, ending in R_L: |V| = |1 + G exp(-j 4 pi d)|, d from the load in wavelengths */
  W.standingWave = function (host, cfg) {
    const Z0 = 50;
    const RS = []; for (let r = 0; r <= 250; r += 5) RS.push(r); RS.push(Infinity);
    const P = App.plot(host, { w: App.BW, h: 330, x: [0, 2], y: [0, 2.2], xticks: [[0, "$2\\lambda$"], [0.5, "$1.5\\lambda$"], [1, "$\\lambda$"], [1.5, "$\\lambda/2$"], [2, "load"]], yticks: [0, 0.5, 1, 1.5, 2], grid: true, ylabel: "largest voltage, divided by the forward voltage", pad: { l: 64, r: 120, t: 44, b: 44 } });
    const xs = D.linspace(0, 2, 801);
    const area = P.area([0, 1], [0, 0], "f2"), curve = P.line([0], [0], "s2");
    const g = P.layer(), labs = [];
    P.vline(2, "s3", null);
    const read = ui.read("");
    const ohm = (r) => (r === Infinity ? "open end" : r === 0 ? "short circuit" : r + " Ω");
    const i0 = Math.max(0, RS.indexOf(cfg.R == null ? 75 : cfg.R));
    const sR = ui.slider("$R_L$ =", { min: 0, max: RS.length - 1, step: 1, value: i0, fmt: (i) => ohm(RS[i]), w: 300 }, () => draw());
    function draw() {
      const R = RS[sR.get()], G = R === Infinity ? 1 : (R - Z0) / (R + Z0), a = Math.abs(G);
      const ys = xs.map((x) => Math.sqrt(Math.max(0, 1 + G * G + 2 * G * Math.cos(4 * PI * (2 - x)))));
      P.set(curve, xs, ys);
      area.setAttribute("d", curve.getAttribute("d") + "L" + P.X(2) + "," + P.Y(0) + "L" + P.X(0) + "," + P.Y(0) + "Z");
      P.clear(g); labs.splice(0).forEach((n) => n.remove());
      if (a < 0.02) labs.push(P.label(2.03, 1, "constant", "l", "c2"));
      else {
        P.hline(1 + a, "s2 pl-dash", g); P.hline(1 - a, "s4 pl-dash", g);
        labs.push(P.label(2.03, 1 + a, "$V_{\\max}$", "l", "c2"), P.label(2.03, 1 - a, "$V_{\\min}$", "l", "c4"));
      }
      const vswr = a >= 1 ? "∞" : fix((1 + a) / (1 - a), 2);
      read.set("$\\Gamma$ = " + fix(G, 2) + ",&nbsp; VSWR = " + (a >= 1 ? "" : fix(1 + a, 2) + " / " + fix(1 - a, 2) + " = ") + "<b>" + vswr + "</b>,&nbsp; " + pct(100 * a * a) + " of the power is reflected");
    }
    host.append(ui.row(sR), ui.row(read));
    draw();
    return null;
  };

  /* 11. main lobe of a dish (eta = 0.6): G0 = eta (pi D / lambda)^2, beamwidth 70 lambda / D, loss 12 (e / beamwidth)^2 dB */
  W.dish = function (host, cfg) {
    const eta = 0.6;
    const P = App.plot(host, { w: App.BW, h: 330, x: [-6, 6], y: [0, 60], xticks: [-6, -4, -2, 0, 2, 4, 6].map((v) => [v, fix(v, 0) + "°"]), yticks: [0, 20, 40, 60], grid: true, ylabel: "gain (dBi)", pad: { l: 64, r: 40, t: 34, b: 44 } });
    P.labelPx(P.X(6) - 4, P.Y(60) + 4, "angle from the axis", "tr");
    const g = P.layer(), lobe = P.line([0], [0], "s2"), area = P.area([0, 1], [0, 0], "f2");
    let labs = [];
    const read = ui.read("");
    const sD = ui.slider("$D$ =", { min: 0.3, max: 3, step: 0.1, value: cfg.D || 1.2, digits: 1, unit: "m", w: 200 }, () => draw());
    const sF = ui.slider("$f$ =", { min: 2, max: 40, step: 1, value: cfg.f || 7, digits: 0, unit: "GHz", w: 200 }, () => draw());
    const sE = ui.slider("$e$ =", { min: 0, max: 3, step: 0.1, value: cfg.e == null ? 1 : cfg.e, fmt: (v) => fix(v, 1) + "°", w: 160 }, () => draw());
    function draw() {
      const Dm = sD.get(), f = sF.get() * 1e9, e = sE.get(), lam = 3e8 / f;
      const G0 = 10 * lg(eta * Math.pow(PI * Dm / lam, 2)), bw = 70 * lam / Dm;
      const Gat = (t) => G0 - 12 * Math.pow(t / bw, 2);
      const xs = D.linspace(-6, 6, 601), ys = xs.map((t) => Math.max(0, Math.min(60, Gat(t))));
      P.set(lobe, xs, ys);
      area.setAttribute("d", lobe.getAttribute("d") + "L" + P.X(6) + "," + P.Y(0) + "L" + P.X(-6) + "," + P.Y(0) + "Z");
      P.clear(g); labs.forEach((n) => n.remove()); labs = [];
      if (bw < 11) {
        P.seg(-bw / 2, G0 - 3, bw / 2, G0 - 3, "s1", g);
        labs.push(P.label(-bw / 2 - 0.12, G0 - 3, "$\\theta$", "r", "c1"));
      }
      const L = 12 * Math.pow(e / bw, 2);
      P.vline(e, "s3 pl-dash", g);
      if (Gat(e) > 0) P.dot(e, Math.min(60, Gat(e)), "f3 s3", 8, g);
      labs.push(P.label(e + 0.12, 2, "other station", "bl", "c3"));
      read.set("$G$ = <b>" + fix(G0, 1) + " dBi</b>,&nbsp; $\\theta$ = <b>" + fix(bw, bw < 10 ? 2 : 1) + "°</b>,&nbsp; loss from the pointing error <b>" + (L > 30 ? "over 30" : fix(L, 1)) + " dB</b>");
    }
    host.append(ui.row(sD, sF, sE), ui.row(read));
    draw();
    return null;
  };

  /* 12. a hop of 30 km over trees of 10 m, with sliders for the towers and the band */
  W.hop = function (host, cfg) {
    const p = { d: 30, tree: 10, f: cfg.f || 8, ha: cfg.h || 33.5, hb: cfg.h || 33.5 };
    const P = App.plot(host, { w: App.BW, h: 328, x: [0, p.d], y: [0, 66], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [0, 20, 40, 60], grid: true, ylabel: "height (m)", xlabel: "km", xlabelAnchor: "bl", pad: { l: 64, r: 70, t: 34, b: 44 } });
    ground(P, p);
    P.label(p.d / 2, bulge(15, 30) / 2, "earth bulge", "c");
    P.label(4.6, bulge(4.6, 30) + 9.4, "trees", "t", "c3");
    const zone = P.area([0], [0], "f1"), g = P.layer(), read = ui.read("");
    const seg = ui.seg([[4, "4 GHz"], [8, "8 GHz"], [18, "18 GHz"]], p.f, () => draw());
    const sH = ui.slider("height of the antennas $h$ =", { min: 10, max: 48, step: 0.5, value: p.ha, digits: 1, unit: "m", w: 240 }, () => draw());
    function draw() {
      p.f = seg.get(); p.ha = p.hb = sH.get();
      P.clear(g);
      sight(P, p, g, zone);
      const c = p.ha - bulge(15, 30) - p.tree, r = r1(15, 30, p.f), q = c / r;
      P.seg(15, bulge(15, 30) + p.tree, 15, p.ha, "s2", g);
      read.set("In the middle: clearance " + fix(c, 1) + " m,&nbsp; $r_1$ = " + fix(r, 1) + " m,&nbsp; clearance = <b>" + fix(q, 2) + "$\\,r_1$</b>: " + (q >= 0.6 ? "<span class='c3'><b>enough</b></span>" : "<b>too little</b>"));
    }
    host.append(ui.row(seg, sH), ui.row(read));
    draw();
    return null;
  };
})();
