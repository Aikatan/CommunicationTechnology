/* ============================================================
   widgets/ch10.js - Chapter 10: Radio Wave Propagation
   Drawings: radioScene, sphere, beams, squares, areas, polar, chainLevel, budget, sightTriangle, bend, towers,
   iono, skipRays, effects, twoPaths, arrowSum, zone, clearance.
   Figures with sliders: pattern, fspl, linkBudget, skyWave, horizon, twoPath, fading, fresnel.
   Colours: orange = power and gain, blue = distance and frequency (and the direct wave),
   purple = phase and shift (and the reflected wave), green = result.
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const lg = Math.log10, sqrt = Math.sqrt, cos = Math.cos, sin = Math.sin;
  // a number with d decimals and a true minus sign (no "−0.0")
  const fix = (v, d) => { const s = v.toFixed(d); return +s === 0 ? s.replace("-", "") : s.replace("-", "−"); };
  const pair = (host) => { const el = h("div", { style: { display: "flex", gap: "16px" } }); host.appendChild(el); return el; };
  // one decimal only when it is needed
  const short = (v) => fix(v, Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1);
  const pts = (a) => a.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("");
  // distances in km on the series 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8 for each decade from 10^e0 to 10^e1;
  // a distance slider moves through the index of this list
  const series = (e0, e1) => { const o = []; for (let e = e0; e < e1; e++) [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8].forEach((m) => o.push(+(m * Math.pow(10, e)).toPrecision(2))); o.push(Math.pow(10, e1)); return o; };
  const kmText = (d) => (d < 1 ? fix(d * 1000, 0) + " m" : short(d) + " km");
  const fspl = (fMHz, dkm) => 32.44 + 20 * lg(fMHz) + 20 * lg(dkm);

  /* ---- shapes on a canvas ---- */
  const kit = (C) => {
    const add = (tag, o) => C.add(sv(tag, o));
    const K = {
      add,
      line: (p, cls, st) => add("path", { d: pts(p), class: cls || "bd-wire", style: "fill:none;" + (st || "") }),
      poly: (p, cls, st) => add("path", { d: pts(p) + "Z", class: cls, style: st || "" }),
      rect: (x, y, w, hh, cls, st) => add("rect", { x, y, width: w, height: hh, class: cls, style: st || "" }),
      dot: (x, y, r, cls) => add("circle", { cx: x, cy: y, r, class: cls }),
      // an arrow in the colour k (1 to 5, "d", "x"); two = a head at both ends
      arrow(x1, y1, x2, y2, k, two, thin) {
        const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, a = Math.min(14, L / 2.4);
        const head = (x, y, s) => add("path", { d: "M" + x + "," + y + " L" + (x + s * a * ux - 7 * uy) + "," + (y + s * a * uy + 7 * ux) + " L" + (x + s * a * ux + 7 * uy) + "," + (y + s * a * uy - 7 * ux) + "Z", class: "f" + k });
        add("line", { x1: x1 + (two ? a * ux : 0), y1: y1 + (two ? a * uy : 0), x2: x2 - a * ux, y2: y2 - a * uy, class: "pl-line s" + k + (thin ? " pl-thin" : ""), "stroke-linecap": "butt" });
        head(x2, y2, -1); if (two) head(x1, y1, 1);
      },
      // a mast with an antenna on top (the look of Chapter 1)
      mast(x, g, hh, w) { const b = w || Math.max(6, hh * 0.14); K.line([[x - b, g], [x, g - hh], [x + b, g]]); K.line([[x - b / 2, g - hh * 0.5], [x + b / 2, g - hh * 0.5]], "bd-wire pl-thin"); K.dot(x, g - hh, 6, "f2"); },
      // arcs that leave a point towards the angle dir (degrees, 0 = right), each one weaker
      waves(x, y, dir, n, r0, dr, a) { for (let k = 0; k < n; k++) { const r = r0 + dr * k, s = a || 0.6; add("path", { d: pts(D.linspace(-s, s, 15).map((q) => [x + r * cos(dir * RAD + q), y + r * sin(dir * RAD + q)])), class: "pl-line s2", style: "fill:none;stroke-width:" + Math.max(1.2, 4.2 - 3 * k / n).toFixed(2) + ";opacity:" + (1 - 0.75 * k / n).toFixed(2) }); } },
      // a number in a dark circle: the same number as the tab beside the figure
      mark(x, y, n) { K.add("circle", { cx: x, cy: y, r: 17, style: "fill:#1b3a5b" }); const l = C.label(x, y, "<b>" + n + "</b>", "c"); l.style.color = "#fff"; },
      // the curved earth: a parabola that falls by "drop" from the middle xm to the edge
      earth(w, hh, top, drop, xm) { const m = xm == null ? w / 2 : xm, E = (x) => top + drop * Math.pow((x - m) / (w / 2), 2); const p = D.linspace(0, w, 80).map((x) => [x, E(x)]); K.poly(p.concat([[w, hh], [0, hh]]), "fd", "opacity:.22"); K.line(p); return E; },
      yagi(x, y, side, L) { K.line([[x, y], [x + side * L, y]], "bd-wire"); [0.1, 0.4, 0.68, 0.96].forEach((q, i) => K.line([[x + side * L * q, y - 15 + 2 * i], [x + side * L * q, y + 15 - 2 * i]], "pl-line s2")); },
    };
    return K;
  };

  /* ================= drawings ================= */

  // scenes of a radio link; cfg.kind
  W.propScene = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), w = c.w, g = c.h - 10;
    const ground = () => K.line([[0, g], [w, g]], "bd-wire pl-thin");
    if (c.kind === "link") {
      // transmitter, cable, antenna, path, antenna and receiver, with the numbers of the tabs
      const xa = 104, xb = w - 104, H = c.h - 92, y = g - H;
      ground();
      K.line([[62, g - 40], [xa - 8, g - 40], [xa - 8, y + 6]], "pl-line s1"); K.line([[w - 62, g - 40], [xb + 8, g - 40], [xb + 8, y + 6]], "pl-line s1");
      K.mast(xa, g, H, 20); K.mast(xb, g, H, 20);
      K.rect(6, g - 64, 56, 64, "bd-box"); K.rect(w - 62, g - 64, 56, 64, "bd-box");
      K.waves(xa, y, 0, 8, 22, 22, 0.42);
      K.mark(34, g - 32, 1); K.mark(xa - 44, g - H * 0.55, 2); K.mark(xa, y - 34, 3); K.mark(w / 2, y - 62, 4); K.mark(xb, y - 34, 5); K.mark(w - 34, g - 32, 5);
    } else if (c.kind === "enough") {
      ground(); K.mast(52, g, 84); K.mast(w - 40, g, 60);
      for (let k = 0; k < 9; k++) { const r = 24 + 38 * k; K.add("path", { d: pts(D.linspace(-0.5, 0.12, 20).map((q) => [52 + r * cos(q), g - 84 + r * sin(q)]).filter((p) => p[1] > 2)), class: "pl-line s2", style: "fill:none;stroke-width:" + (5 - 0.48 * k).toFixed(1) + ";opacity:" + (1 - 0.09 * k).toFixed(2) }); }
    } else if (c.kind === "free") {
      const E = K.earth(w, c.h, c.h - 58, 40), ya = E(44) - 62, yb = E(w - 44) - 62;
      K.mast(44, E(44), 62); K.mast(w - 44, E(w - 44), 62);
      const hill = D.linspace(140, 300, 40).map((x) => [x, E(x) - 62 * Math.pow(sin(Math.PI * (x - 140) / 160), 2)]);
      K.poly(hill, "f3", "opacity:.35"); K.line(hill, "bd-wire pl-thin");
      const yl = (x) => ya + (yb - ya) * (x - 44) / (w - 88), hit = hill.find((p) => p[1] <= yl(p[0]));
      K.arrow(52, yl(52), hit[0], yl(hit[0]), 2);
      K.line([[hit[0], yl(hit[0])], [w - 52, yl(w - 52)]], "pl-line sd pl-dash pl-thin");
    } else if (c.kind === "reflect") {
      ground(); const xa = 44, xb = w - 44, y = g - 100, m = w / 2;
      K.mast(xa, g, 100); K.mast(xb, g, 100);
      K.arrow(xa + 9, y, xb - 9, y, 1); K.line([[xa + 5, y + 7], [m, g]], "pl-line s4"); K.arrow(m, g, xb - 8, y + 10, 4);
    } else if (c.kind === "switch") {
      // a substation and a pole with a remote switch
      ground(); K.rect(10, g - 44, 74, 44, "bd-box"); K.mast(110, g, 112); K.waves(110, g - 112, 0, 4, 18, 14, 0.5);
      const x = w - 84; K.line([[x, g], [x, g - 108]], "bd-wire", "stroke-width:6");
      [-1, 1].forEach((s) => K.line([[x, g - 100], [x + s * 74, g - 100 + 3]], "bd-wire pl-thin")); K.line([[x - 22, g - 100], [x + 22, g - 100]], "bd-wire");
      K.rect(x - 14, g - 90, 28, 26, "bd-box"); if (c.rod) K.line([[x + 22, g - 106], [x + 22, g - 136]], "pl-line s2", "stroke-width:6"); else K.yagi(x, g - 48, -1, 48);
    } else if (c.kind === "meters") {
      ground(); K.line([[52, g], [52, g - 104]], "bd-wire", "stroke-width:6"); K.dot(52, g - 110, 6, "f2"); K.rect(38, g - 84, 28, 24, "bd-box");
      K.waves(52, g - 110, 14, 4, 18, 14, 0.5);
      [168, 262, 356].forEach((x) => { K.rect(x, g - 44, 60, 44, "bd-box"); K.line([[x - 6, g - 42], [x + 30, g - 70], [x + 66, g - 42]]); K.rect(x + 8, g - 32, 16, 20, "f2"); });
    } else if (c.kind === "team") {
      const p = D.linspace(0, 190, 40).map((x) => [x, g - 54 * Math.pow(cos(Math.PI * Math.min(1, Math.abs(x - 80) / 110) / 2), 2)]);
      K.poly(p.concat([[190, g], [0, g]]), "f3", "opacity:.3"); ground(); K.mast(80, g - 54, 66); K.waves(80, g - 120, 16, 5, 18, 14, 0.5);
      const x = w - 150; K.rect(x, g - 44, 84, 32, "bd-box"); K.poly([[x + 84, g - 12], [x + 84, g - 36], [x + 100, g - 36], [x + 116, g - 22], [x + 116, g - 12]], "bd-box");
      [x + 22, x + 94].forEach((q) => K.dot(q, g - 10, 10, "fd")); K.line([[x + 20, g - 44], [x + 20, g - 80]], "pl-line s2"); K.dot(x + 20, g - 82, 5, "f2");
    }
    return null;
  };

  // two stations of a link: two roofs, a centre and a far station on a map, or a roof and a tower
  W.twoRoofs = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), w = c.w, g = c.h - 10;
    const span = (a, b, y, t) => { K.arrow(a, y, b, y, 1, true); C.label((a + b) / 2, y - 4, t, "b", "c1"); };
    if (c.kind === "far") {
      K.rect(26, c.h / 2 - 14, 28, 28, "f2"); K.dot(w - 40, c.h / 2, 8, "f1"); span(66, w - 58, c.h / 2, c.d); C.label(26, c.h / 2 + 18, c.n1 || "substation", "tl"); C.label(w - 6, c.h / 2 + 18, c.n2 || "switch", "tr"); if (c.note) C.label(26, c.h / 2 - 20, c.note, "bl", "c2");
      return null;
    }
    K.line([[0, g], [w, g]], "bd-wire pl-thin");
    if (c.kind === "tower") {
      K.rect(12, g - 60, 96, 60, "bd-box"); if (!c.name) K.rect(66, g - 78, 24, 16, "f0"); K.mast(w - 50, g, c.h - 26); span(120, w - 70, g - 34, c.d); C.label(60, g - 30, c.name || "camera", "c");
      return null;
    }
    [[10, c.a], [w - 150, c.b]].forEach(([x, t]) => { K.rect(x, g - 78, 140, 78, "bd-box"); C.label(x + 70, g - 38, t, "c"); K.line([[x + 70, g - 78], [x + 70, g - 128]]); K.line([[x + 70, g - 158], [x + 70, g - 122]], "pl-line s2", "stroke-width:6"); });
    if (c.d) span(92, w - 92, g - 140, c.d);
    return null;
  };

  // the sphere around an isotropic antenna, with one square metre of its surface
  W.isoSphere = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), R = c.r || 136, cx = 160, cy = c.h / 2;
    K.add("circle", { cx, cy, r: R, class: "f2", style: "opacity:.10" }); K.add("circle", { cx, cy, r: R, class: "pl-line s2 pl-thin" });
    const arc = (a, b) => D.linspace(a, b, 40).map((q) => [cx + R * cos(q), cy + R * 0.3 * sin(q)]);
    K.line(arc(0, Math.PI), "pl-line s2 pl-thin", "opacity:.6"); K.line(arc(Math.PI, TAU), "pl-line s2 pl-thin", "opacity:.6;stroke-dasharray:6 7");
    const P = (la, lo) => [cx + R * cos(la) * sin(lo), cy - R * sin(la) * 0.95 - R * 0.3 * cos(la) * cos(lo) * -1];
    const la = 0.36, lo = 0.85, s = 0.1;
    const q = [P(la - s, lo - s), P(la - s, lo + s), P(la + s, lo + s), P(la + s, lo - s)];
    K.poly(q, "f2");
    const m = P(la, lo);
    K.arrow(cx, cy, cx - R * 0.72, cy - R * 0.69, 1); C.label(cx - R * 0.36 + 8, cy - R * 0.4 - 10, "$d$", "bl", "c1");
    K.dot(cx, cy, 8, "f0"); C.label(cx + 6, cy + 12, "$P$", "tl");
    K.line([[m[0] + 12, m[1] - 6], [cx + R + 14, m[1] - 26]], "pl-line sd pl-thin");
    C.label(cx + R + 18, m[1] - 26, "1 m² gets", "l", "c2"); C.label(cx + R + 18, m[1] + 8, "power $S$", "l", "c2");
    return null;
  };

  // the same power sent to the whole sphere, or into 1/G of it
  W.gainBeam = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), R = c.h / 2 - 8, cx = R + 10, cy = c.h / 2;
    K.add("circle", { cx, cy, r: R, class: "pl-line sd pl-thin pl-dash" });
    if (c.g === 1) K.add("circle", { cx, cy, r: R, class: "f2", style: "opacity:.16" });
    else { const a = Math.acos(1 - 2 / c.g); K.poly([[cx, cy]].concat(D.linspace(-a, a, 30).map((q) => [cx + R * cos(q), cy + R * sin(q)])), "f2", "opacity:.75"); }
    const n = 12; for (let k = 0; k < n; k++) { const q = k * TAU / n; if (c.g === 1) K.arrow(cx + 12 * cos(q), cy + 12 * sin(q), cx + (R - 6) * cos(q), cy + (R - 6) * sin(q), 2, false, true); }
    K.dot(cx, cy, 7, "f0");
    (c.lines || []).forEach((t, i) => C.label(cx + R + 16, cy + (i - (c.lines.length - 1) / 2) * 34, t, "l", i ? "c2" : ""));
    return null;
  };

  // the wave through a square at d, two times and three times as far: 1, 4 and 9 squares
  W.spreadSquares = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), x0 = 14, y0 = c.h / 2 - 8, st = 112, s = 30;
    const P = (k, u, v) => [x0 + k * st + u * s * k * 0.42, y0 + v * s * k + u * s * k * 0.3];
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v]) => K.line([[x0, y0], P(3, u, v)], "pl-line s2 pl-thin", "opacity:.55"));
    [3, 2, 1].forEach((k) => {
      K.poly([P(k, -1, -1), P(k, 1, -1), P(k, 1, 1), P(k, -1, 1)], "f2", "opacity:" + [0, 0.75, 0.3, 0.14][k]);
      for (let i = 0; i <= k; i++) { const q = -1 + 2 * i / k; K.line([P(k, q, -1), P(k, q, 1)], "pl-line s2 pl-thin"); K.line([P(k, -1, q), P(k, 1, q)], "pl-line s2 pl-thin"); }
      const b = P(k, 0, 1); C.label(x0 + k * st, c.h - 40, k > 1 ? "$" + k + "d$" : "$d$", "t", "c1");
      C.label(x0 + k * st, P(k, 0, -1)[1] - s * k * 0.3 - 4, String(k * k), "b", "c2");
    });
    K.dot(x0, y0, 8, "f0");
    return null;
  };

  // the effective area of an isotropic antenna, to scale: a circle with the circumference of one wavelength
  W.effAreas = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), px = 8.6;
    let x = 4;
    c.items.forEach(([f, name], i) => {
      const lam = 3e8 / f * 100, r = lam / TAU * px, wd = Math.max(2 * r, 116), cx = x + wd / 2, cy = 6 + c.items.reduce((m, [q]) => Math.max(m, 3e10 / q / TAU * px), 0);
      K.add("circle", { cx, cy, r, class: "f1", style: "opacity:.25" }); K.add("circle", { cx, cy, r, class: "pl-line s1" });
      C.label(cx, c.h - 72, name, "t"); C.label(cx, c.h - 38, short(+(lam * lam / (4 * Math.PI)).toPrecision(3)) + " cm²", "t", "c1");
      x += wd + 10;
    });
    return null;
  };

  // the field of the wave (orange, vertical) and the rod of the receiving antenna, turned by deg
  W.polarRod = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), cy = c.h / 2, L = c.h / 2 - 12, x1 = 24, x2 = 262, a = c.deg * RAD;
    K.arrow(x1, cy, x1, cy - L, 2, false); K.arrow(x1, cy, x1, cy + L, 2, false);
    const wx = D.linspace(x1 + 22, x1 + 22 + 30 * Math.PI, 160); K.line(wx.map((x) => [x, cy - L * 0.7 * sin((x - x1 - 22) / 15)]), "pl-line s2 pl-thin", "opacity:.6");
    K.arrow(x2 - 96, cy, x2 - 66, cy, "x", false, true);
    K.line([[x2 - L * sin(a), cy + L * cos(a)], [x2 + L * sin(a), cy - L * cos(a)]], "pl-line s0", "stroke-width:7;stroke-linecap:butt");
    const q = L * cos(a);
    if (Math.abs(q) > 6) { K.line([[x2 + 0, cy - L], [x2 + q * sin(a), cy - q * cos(a)]], "pl-line sd pl-thin pl-dash"); }
    C.label(x2 + 78, cy, c.text, "l", "c2");
    return null;
  };

  // power levels along a chain, as a line in dBm: items [name, change in dB]; the first item is the start level
  // budget: one row per item, a bar from the old level to the new one
  const drawBudget = (host, c) => {
    const n = (c.n || c.rows.length) + 1, rh = c.rowh || 36, lw = c.lw || 116, rw = c.rw || 92, Hh = n * rh + 40;
    const C = App.canvas(host, c.w, Hh), K = kit(C), [a, b] = c.x || [-130, 60], X = (v) => lw + (v - a) / (b - a) * (c.w - lw - rw);
    (c.ticks || [-100, 0]).forEach((t) => { K.line([[X(t), 0], [X(t), n * rh]], "pl-grid"); C.label(X(t), n * rh + 2, short(t), "t", "tick"); });
    C.label(c.w - 4, n * rh + 2, "dBm", "tr", "dim");
    const g = C.add(sv("g")), labs = [], put = (tag, o) => g.appendChild(sv(tag, o));
    const lab = (...q) => labs.push(C.label(...q));
    const draw = (rows, end) => {
      g.replaceChildren(); labs.splice(0).forEach((l) => l.remove());
      let lev = null;
      rows.forEach(([name, v, val], i) => {
        const y = i * rh, from = lev == null ? a : lev, to = lev == null ? v : lev + v, up = to >= from;
        lab(0, y + rh / 2, name, "l");
        put("rect", { x: Math.min(X(from), X(to)), y: y + 6, width: Math.max(2, Math.abs(X(to) - X(from))), height: rh - 12, class: up ? "f2" : "fd", style: "opacity:" + (up ? 1 : 0.55) });
        if (lev != null) put("line", { x1: X(from), y1: y - 6, x2: X(from), y2: y + 6, class: "pl-line pl-thin sd" });
        lab(c.w - 4, y + rh / 2, val != null ? val : (i && v > 0 ? "+" : "") + short(v), "r", up ? "c2" : "");
        lev = to;
      });
      const y = rows.length * rh;
      lab(0, y + rh / 2, (end && end.name) || "$P_r$", "l", "c3");
      const lo = c.min != null ? Math.min(lev, c.min) : lev;
      put("line", { x1: X(lev), y1: y - 6, x2: X(lev), y2: y + 6, class: "pl-line pl-thin sd" });
      put("rect", { x: X(a), y: y + 6, width: Math.max(2, X(lo) - X(a)), height: rh - 12, class: "f3", style: "opacity:.35" });
      if (c.min != null && lev > c.min) put("rect", { x: X(c.min), y: y + 6, width: X(lev) - X(c.min), height: rh - 12, class: "f3" });
      if (c.min != null && lev < c.min) put("rect", { x: X(lev), y: y + 6, width: X(c.min) - X(lev), height: rh - 12, class: "s5", style: "fill:none;stroke-width:2;stroke-dasharray:5 5" });
      lab(c.w - 4, y + rh / 2, "<b>" + fix(lev, c.d == null ? 1 : c.d) + "</b>", "r", "c3");
      if (c.min != null) {
        put("line", { x1: X(c.min), y1: 0, x2: X(c.min), y2: n * rh, class: "pl-line pl-thin s5 pl-dash" });
        lab(X(c.min) + (c.minAt === "r" ? 6 : -6), (c.minRow == null ? 1 : c.minRow) * rh + rh / 2, "$P_{\\min}$", c.minAt === "r" ? "l" : "r", "c5");
      }
      return lev;
    };
    return { draw };
  };
  W.budgetRows = function (host, c) { drawBudget(host, c).draw(c.rows, c.end); return null; };

  // the right triangle: centre of the earth, top of the mast, horizon
  W.sightTriangle = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), R = 262, hh = 74, ox = 84, oy = c.h - 6;
    const al = Math.acos(R / (R + hh)), P = (q, r) => [ox + r * sin(q), oy - r * cos(q)];
    const arc = D.linspace(-0.33, Math.PI / 2, 60).map((q) => P(q, R)).filter((p) => p[0] >= 0);
    K.poly([[0, c.h]].concat(arc, [[ox + R, c.h]]), "fd", "opacity:.16"); K.line(arc);
    const T = P(al, R), A = [ox, oy - R - hh], B = [ox, oy - R];
    K.line([[ox, oy], B], "pl-line sd pl-dash pl-thin"); K.line([[ox, oy], T], "pl-line sd pl-dash pl-thin");
    K.line([B, A], "pl-line s0", "stroke-width:7;stroke-linecap:butt"); K.line([A, T], "pl-line s1");
    K.dot(A[0], A[1], 7, "f2"); K.dot(T[0], T[1], 6, "f0"); K.dot(ox, oy - 2, 6, "f0");
    // the right angle at the horizon
    const u = [(A[0] - T[0]) / Math.hypot(A[0] - T[0], A[1] - T[1]), (A[1] - T[1]) / Math.hypot(A[0] - T[0], A[1] - T[1])], v = [(ox - T[0]) / R, (oy - T[1]) / R], s = 18;
    K.line([[T[0] + s * u[0], T[1] + s * u[1]], [T[0] + s * (u[0] + v[0]), T[1] + s * (u[1] + v[1])], [T[0] + s * v[0], T[1] + s * v[1]]], "bd-wire pl-thin");
    C.label(ox - 14, (A[1] + B[1]) / 2, "$h$", "r", "c1"); C.label((A[0] + T[0]) / 2 + 12, (A[1] + T[1]) / 2 - 8, "$d$", "bl", "c1");
    C.label(ox - 12, oy - R / 2, "$R$", "r"); C.label((ox + T[0]) / 2 + 12, (oy + T[1]) / 2, "$R$", "l"); C.label(T[0] + 14, T[1] - 4, "horizon", "bl");
    C.label(ox + 42, oy - 4, "centre of the earth", "bl", "dim");
    return null;
  };

  // the bent ray over the real earth, and the straight ray over the earth with 4/3 of the radius: the same gap
  W.bend = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), x0 = 44, xt = 340, H = 78, L = xt - x0, R = L * L * 3 / (8 * H), real = c.kind === "real", top = real ? 52 : 40;
    const e = (x) => (x - xt) ** 2 / (2 * (real ? R : 4 * R / 3)), r = (x) => (real ? (x - xt) ** 2 / (8 * R) : 0), Y = (v) => top + v;
    const p = D.linspace(0, c.w, 80).map((x) => [x, Y(e(x))]).filter((q) => q[1] < c.h + 40);
    K.poly(p.concat([[c.w, c.h], [0, c.h]]), "fd", "opacity:.2"); K.line(p);
    K.line([[x0, Y(e(x0))], [x0, Y(r(x0))]], "pl-line s0", "stroke-width:7;stroke-linecap:butt"); K.dot(x0, Y(r(x0)), 7, "f2");
    K.line(D.linspace(x0, c.w - 20, 60).map((x) => [x, Y(r(x))]), "pl-line s1"); K.dot(xt, Y(0), 6, "f0");
    C.label(150, Y(r(real ? 260 : 150)) - 6, real ? "the ray bends down" : "a straight ray", "b", "c1");
    C.label(c.w - 118, c.h - 8, real ? "radius $R$" : "radius $\\frac{4}{3}R$", "bl");
    return null;
  };

  // two antennas over a curved surface; the line between them touches the ground.
  // a, b: labels of the two masts; ha, hb: heights in pixels; d, d1, d2: labels of the distances
  W.horizonTowers = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), ha = c.ha || 90, hb = c.hb || 40, x0 = c.x0 || 60, x1 = c.w - (c.x1 || 60), Dp = x1 - x0;
    const rho = Dp * Dp / (2 * Math.pow(sqrt(ha) + sqrt(hb), 2)) * (c.gap || 1), xt = x0 + Dp * sqrt(ha) / (sqrt(ha) + sqrt(hb)), top = c.top || 46;
    const E = (x) => top + (x - xt) ** 2 / (2 * rho);
    const p = D.linspace(0, c.w, 200).map((x) => [x, E(x)]).filter((q) => q[1] <= c.h);
    K.poly(p.concat([[p[p.length - 1][0], c.h], [p[0][0], c.h]]), "fd", "opacity:.2"); K.line(p);
    const mast = (x, hh) => { K.line([[x, E(x)], [x, E(x) - hh]], "pl-line s0", "stroke-width:7;stroke-linecap:butt"); };
    const ya = E(x0) - ha, yb = hb ? E(x1) - hb : E(x1);
    mast(x0, ha); if (hb > 3) mast(x1, hb);
    if (c.line !== false) K.line([[x0, ya], [x1, yb]], "pl-line s1");
    K.dot(x0, ya, 7, "f2"); K.dot(x1, yb, 7, "f2");
    if (c.touch !== false) K.dot(xt, E(xt), 6, "f0");
    if (c.a) C.label(x0 - 12, E(x0) - ha / 2, c.a, "r", "c1"); if (c.b) C.label(x1 + 12, E(x1) - hb / 2, c.b, "l", "c1");
    if (c.d1) C.label((x0 + xt) / 2, top - 8, c.d1, "b", "c1"); if (c.d2) C.label((xt + x1) / 2, top - 8, c.d2, "b", "c1");
    if (c.d) C.label((x0 + x1) / 2, top - 8, c.d, "b", "c1");
    if (c.note) C.label(c.w / 2, c.h - 6, c.note, "b");
    return null;
  };

  // the ionosphere by day (the D layer absorbs) and by night (the wave returns from the F layer)
  W.iono = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), w = c.w, day = c.kind === "day", E = K.earth(w, c.h, c.h - 26, 20);
    const band = (y, hh, cls, o) => K.rect(70, y, w - 70, hh, cls, "opacity:" + o);
    band(6, 34, "f4", 0.34); C.label(62, 23, "F", "r", "c4");
    if (day) { band(58, 18, "f4", 0.22); C.label(62, 67, "E", "r", "c4"); band(c.h - 84, 26, "f2", 0.3); C.label(62, c.h - 71, "D", "r", "c2"); }
    const xa = 110, xb = w - 60; K.mast(xa, E(xa), 30); K.mast(xb, E(xb), 30);
    const ya = E(xa) - 30, yb = E(xb) - 30;
    if (day) { const x1 = xa + 26, y1 = c.h - 58; K.line([[xa + 3, ya - 3], [x1, y1]], "pl-line s2"); K.line([[x1, y1], [x1 + 26, c.h - 80]], "pl-line s2 pl-thin", "opacity:.6"); C.label(x1 + 46, c.h - 71, "takes the power", "l", "c2"); }
    else { const m = (xa + xb) / 2; K.line([[xa + 4, ya - 5], [m, 24]], "pl-line s2"); K.arrow(m, 24, xb - 5, yb - 7, 2); }
    // the sun or the moon
    const ym = 25;
    if (day) { K.dot(20, ym, 10, "f2"); for (let k = 0; k < 8; k++) { const q = k * TAU / 8; K.line([[20 + 14 * cos(q), ym + 14 * sin(q)], [20 + 19 * cos(q), ym + 19 * sin(q)]], "pl-line s2 pl-thin"); } }
    else K.poly(D.linspace(-1.9, 1.9, 30).map((q) => [18 + 15 * cos(q), ym + 15 * sin(q)]).concat(D.linspace(1.9, -1.9, 30).map((q) => [13 + 10.8 * cos(q), ym + 14 * sin(q)])), "fd");
    return null;
  };

  // rays at three angles over a flat ground: a steep one passes, the limit ray sets the skip distance
  W.skipRays = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), w = c.w, g = c.h - 76, yL = 74, x0 = 34;
    K.rect(0, yL - 40, w, 46, "f4", "opacity:.28"); C.label(w - 6, yL - 17, "ionosphere", "r", "c4");
    K.line([[0, g], [w, g]]); K.mast(x0, g, 26);
    const H = g - 26 - yL, ray = (dx, k) => { K.line([[x0 + 3, g - 30], [x0 + dx, yL]], "pl-line s" + k); K.arrow(x0 + dx, yL, x0 + 2 * dx, g, k); };
    K.arrow(x0 + 2, g - 32, x0 + 58, yL - 66, "d"); K.arrow(x0 + 3, g - 31, x0 + 88, yL - 60, "d");
    ray(122, 2); ray(184, 1);
    K.mark(x0 + 112, 18, 1); K.mark(x0 + 150, yL + 74, 2); K.mark(x0 + 252, yL + 60, 3);
    K.line(D.linspace(x0 + 14, x0 + 74, 40).map((x) => [x, g - 8 + 3 * sin(x / 4)]), "pl-line s3 pl-thin");
    const skip = x0 + 244, gw = x0 + 80;
    K.arrow(x0, g + 22, skip, g + 22, 2, true); C.label((x0 + skip) / 2, g + 26, "skip distance", "t", "c2");
    C.label((gw + skip) / 2 - 10, g - 4, "nothing", "b");
    return null;
  };

  // what an obstacle does to a wave
  W.waveEffects = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), w = c.w, g = c.h - 8, m = w / 2;
    if (c.kind === "reflect") {
      K.line([[60, g], [w - 60, g]], "bd-wire", "stroke-width:7"); K.arrow(110, 12, m, g - 4, 1); K.arrow(m, g - 4, w - 110, 12, 4);
    } else if (c.kind === "diffract") {
      const hill = D.linspace(130, 290, 40).map((x) => [x, g - (g - 34) * Math.pow(sin(Math.PI * (x - 130) / 160), 1.4)]);
      const top = (x) => (x < 130 || x > 290 ? g : g - (g - 34) * Math.pow(sin(Math.PI * (x - 130) / 160), 1.4));
      K.poly(hill, "f3", "opacity:.35"); K.line(hill, "bd-wire pl-thin"); K.line([[20, g], [w - 20, g]], "bd-wire pl-thin");
      [50, 76, 102, 128].forEach((x) => K.line([[x, 8], [x, g - 6]], "pl-line s1"));
      for (let k = 0; k < 5; k++) { const r = 34 + 28 * k; K.add("path", { d: pts(D.linspace(-0.6, 1.3, 60).map((q) => [m - 6 + r * cos(q), 34 + r * sin(q)]).filter((p) => p[1] > 4 && p[1] < top(p[0]) - 4)), class: "pl-line s4", style: "fill:none;opacity:" + (1 - 0.15 * k) }); }
    } else if (c.kind === "scatter") {
      K.arrow(40, c.h / 2, m - 40, c.h / 2, 1);
      const r = D.rng(5); for (let k = 0; k < 16; k++) K.dot(m + (r() - 0.5) * 50, c.h / 2 + (r() - 0.5) * (c.h - 36), 5, "f3");
      [-80, -42, 0, 42, 80, 140, 220].forEach((a) => K.arrow(m + 36 * cos(a * RAD), c.h / 2 + 30 * sin(a * RAD), m + 94 * cos(a * RAD), c.h / 2 + Math.min(1, (c.h / 2 - 6) / 94 / Math.max(0.01, Math.abs(sin(a * RAD)))) * 94 * sin(a * RAD), 4, false, true));
    } else {
      K.rect(m - 22, 4, 44, c.h - 8, "fd", "opacity:.45");
      const y = c.h / 2, xs = D.linspace(40, w - 60, 500), A = (x) => (x < m - 22 ? 26 : x > m + 22 ? 8 : 26 * Math.pow(8 / 26, (x - m + 22) / 44));
      K.line(xs.map((x) => [x, y - A(x) * sin((x - 40) / 7)]), "pl-line s1"); K.arrow(w - 60, y, w - 34, y, 1, false, true);
    }
    return null;
  };

  // a direct path and a path over a wall, seen from above
  W.twoPaths = function (host, c) {
    if (c.kind === "behind") {
      // a meter between a metal cabinet and the gateway: the direct wave and the wave that comes back from the cabinet
      const C = App.canvas(host, c.w, c.h), K = kit(C), y = 84, xm = 190, xg = c.w - 40;
      K.rect(20, 34, 34, 96, "fd", "opacity:.6"); C.label(4, 0, "cabinet", "tl", "dim");
      K.arrow(xm + 10, y - 8, xg - 10, y - 8, 1); K.line([[xm - 8, y - 4], [56, y]], "pl-line s4"); K.line([[56, y], [xm - 8, y + 14]], "pl-line s4"); K.arrow(xm - 8, y + 14, xg - 10, y + 6, 4);
      K.dot(xm, y - 4, 9, "f2"); K.dot(xg, y - 2, 9, "f0"); C.label(xm, y - 20, "meter", "b"); C.label(c.w - 2, y - 20, "gateway", "br");
      K.arrow(xm, y + 58, xm - 60, y + 58, "x"); C.label(xm - 30, y + 62, "8 cm", "t");
      return null;
    }
    const C = App.canvas(host, c.w, c.h), K = kit(C), xa = c.xa || 40, xb = c.w - (c.xb || 40), y = c.h - (c.below || 46), m = (xa + xb) / 2, yw = 46;
    K.rect(m - 130, 34, 260, 14, "fd", "opacity:.6"); C.label(m, 33, c.wall || "wall", "b", "dim");
    K.arrow(xa + 10, y, xb - 10, y, 1); K.line([[xa + 5, y - 8], [m, yw + 2]], "pl-line s4"); K.arrow(m, yw + 2, xb - 8, y - 10, 4);
    K.dot(xa, y, 8, "f2"); K.dot(xb, y, 8, "f0");
    C.label(m, y + 4, c.l1 || "direct: $\\ell_1$, $a_1$", "t", "c1"); C.label(xb - (c.dx || 66), (y + yw) / 2 - 8, c.l2 || "$\\ell_2$, $a_2$", "bl", "c4");
    if (c.tx) C.label(xa, y + 10, c.tx, "t"); if (c.rx) C.label(xb, y + 10, c.rx, "t");
    return null;
  };

  // two arrows of length a1 and a2 with the angle deg between them, and their sum
  W.arrowSum = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), s = c.s || 188, a = c.deg * RAD, ox = 34, oy = c.h - 60;
    const P = [ox + s * c.a1, oy], Q = [P[0] + s * c.a2 * cos(a), oy - s * c.a2 * sin(a)];
    K.line([P, [P[0] + s * 0.62, oy]], "pl-line sd pl-thin pl-dash"); K.line([Q, [Q[0], oy]], "pl-line sd pl-thin pl-dash");
    K.line(D.linspace(0, a, 20).map((q) => [P[0] + 32 * cos(q), oy - 32 * sin(q)]), "pl-line s4 pl-thin"); C.label(P[0] + 37, oy - 19, "$\\Delta\\phi$", "l", "c4");
    K.arrow(ox, oy, P[0], P[1], 1); K.arrow(P[0], P[1], Q[0], Q[1], 4); K.arrow(ox, oy, Q[0], Q[1], 3);
    C.label((ox + P[0]) / 2, oy + 4, "$a_1$", "t", "c1"); C.label(P[0] + 0.4 * (Q[0] - P[0]) - 10, P[1] + 0.4 * (Q[1] - P[1]) + 2, "$a_2$", "r", "c4"); C.label((ox + Q[0]) / 2 - 8, (oy + Q[1]) / 2 - 4, "$A$", "br", "c3");
    C.label((P[0] + Q[0]) / 2 + 4, oy + 4, "$a_2\\cos\\Delta\\phi$", "t"); C.label(Q[0] + 8, (oy + Q[1]) / 2 - 16, "$a_2\\sin\\Delta\\phi$", "l");
    return null;
  };

  // the first Fresnel zone between two antennas, with a path over its edge
  W.fresnelZone = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), xa = 24, xb = c.w - 24, y = c.h / 2 + (c.dy || 0), b = c.b || 78, m = (xa + xb) / 2, A = (xb - xa) / 2;
    const Y = (x, q) => y - q * b * sqrt(Math.max(0, 1 - ((x - m) / A) ** 2)), xs = D.linspace(xa, xb, 90);
    K.poly(xs.map((x) => [x, Y(x, 1)]).concat(xs.slice().reverse().map((x) => [x, Y(x, -1)])), "f1", "opacity:.18");
    const xe = xa + (xb - xa) * (c.at || 0.36), ye = Y(xe, 1);
    K.line([[xa, y], [xb, y]], "pl-line s1"); K.line([[xa, y], [xe, ye], [xb, y]], "pl-line s4 pl-thin");
    K.arrow(xe, y, xe, ye, 2, true); K.dot(xe, ye, 5, "f4"); K.dot(xa, y, 8, "f2"); K.dot(xb, y, 8, "f2");
    C.label(xe + 10, (y + ye) / 2 + 4, "$r_1$", "l", "c2");
    C.label((xa + xe) / 2, y + 4, "$d_1$", "t", "c1"); C.label((xe + xb) / 2, y + 4, "$d_2$", "t", "c1");
    if (c.top) C.label(xe + 6, ye - 6, c.top, "bl", "c4");
    return null;
  };

  // an obstacle below, at or above the line of sight; q = clearance divided by the zone radius
  W.fresnelRow = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), xa = 20, xb = c.w - 20, y = c.h * (c.at || 0.44), b = c.b || 42, m = (xa + xb) / 2, A = (xb - xa) / 2, g = c.h - 4;
    const Y = (x, q) => y - q * b * sqrt(Math.max(0, 1 - ((x - m) / A) ** 2)), xs = D.linspace(xa, xb, 90);
    K.poly(xs.map((x) => [x, Y(x, 1)]).concat(xs.slice().reverse().map((x) => [x, Y(x, -1)])), "f1", "opacity:.18");
    K.line(xs.map((x) => [x, Y(x, -0.6)]), "pl-line s1 pl-thin pl-dash"); K.line([[0, g], [c.w, g]], "bd-wire pl-thin");
    const top = y + c.q * b; K.rect(m - 26, top, 52, g - top, "bd-box");
    K.line([[xa, y], [xb, y]], "pl-line s1" + (c.q < 0 ? " pl-dash" : "")); [xa, xb].forEach((x) => { K.line([[x, g], [x, y]]); K.dot(x, y, 7, "f2"); });
    if (c.text) { if (c.q < 0) C.label(c.w - 6, 0, c.text, "tr", "c2"); else C.label(m + 38, g - 6, c.text, "bl", "c2"); }
    return null;
  };

  /* ================= figures with sliders ================= */

  /* 1. radiation patterns: isotropic, half-wave dipole and a directional antenna cos^n with G = 2(n + 1) */
  W.pattern = function (host, cfg) {
    const row = pair(host), S = 420, cx = S / 2, cy = S / 2, R = 190;
    const C = App.canvas(row, S + 40, S);
    C.add(sv("line", { x1: cx - R - 10, y1: cy, x2: cx + R + 10, y2: cy, class: "pl-grid" }));
    C.add(sv("line", { x1: cx, y1: cy - R - 10, x2: cx, y2: cy + R + 10, class: "pl-grid" }));
    const iso = C.add(sv("circle", { cx, cy, class: "pl-line pl-thin sd pl-dash" }));
    const area = C.add(sv("path", { class: "pl-area f2" })), line = C.add(sv("path", { class: "pl-line s2" }));
    const bw = C.add(sv("g")), ant = C.add(sv("g"));
    // vertical half-wave dipole: t is measured from the horizontal, so the angle from the wire has the cosine sin(t)
    const dip = (t) => { const c = cos(t); return Math.abs(c) < 1e-9 ? 0 : Math.pow(cos(Math.PI / 2 * sin(t)) / c, 2); };
    // half-power beamwidth of the dipole, found once
    let dipBW = 0;
    for (let a = 0; a < 90; a += 0.01) if (dip(a * RAD) < 0.5) { dipBW = 2 * a; break; }
    const col = h("div", { style: { display: "flex", flexDirection: "column", gap: "16px", justifyContent: "center" } });
    row.appendChild(col);
    const seg = ui.seg([["iso", "Isotropic"], ["dipole", "Dipole"], ["dir", "Directional"]], cfg.mode || "dir", () => draw());
    const sG = ui.slider("$G$ =", { min: 5, max: 30, step: 0.5, value: cfg.g == null ? 15 : cfg.g, digits: 1, unit: "dBi", w: 240 }, () => draw());
    const r1 = ui.read(""), r2 = ui.read(""), r3 = ui.read("dashed circle: isotropic antenna, same power");
    col.append(ui.row(seg), ui.row(sG), ui.row(r1), ui.row(r2), ui.row(r3));
    function draw() {
      const mode = seg.get();
      let G, P, hp;
      if (mode === "iso") { G = 1; P = () => 1; hp = 0; }
      else if (mode === "dipole") { G = 1.641; P = dip; hp = dipBW; }
      else { G = Math.pow(10, sG.get() / 10); const n = G / 2 - 1; P = (t) => (cos(t) > 0 ? Math.pow(cos(t), n) : 0); hp = 2 * Math.acos(Math.pow(0.5, 1 / n)) / RAD; }
      // the gain slider belongs to the directional antenna only
      sG.el.style.visibility = mode === "dir" ? "" : "hidden"; r3.el.style.visibility = mode === "iso" ? "hidden" : "";
      const p = [];
      for (let i = 0; i <= 1440; i++) { const t = i / 1440 * TAU, r = R * P(t); p.push([cx + r * cos(t), cy - r * sin(t)]); }
      const d = pts(p) + "Z";
      area.setAttribute("d", d); line.setAttribute("d", d);
      iso.setAttribute("r", R / G); iso.style.display = mode === "iso" ? "none" : "";
      bw.replaceChildren(); ant.replaceChildren();
      if (hp) [1, -1].forEach((s) => bw.appendChild(sv("line", { x1: cx, y1: cy, x2: cx + R * cos(s * hp / 2 * RAD), y2: cy - R * sin(s * hp / 2 * RAD), class: "pl-line pl-thin s1 pl-dash" })));
      if (mode === "dipole") [[-46, -5], [5, 46]].forEach(([a, b]) => ant.appendChild(sv("line", { x1: cx, y1: cy + a, x2: cx, y2: cy + b, class: "pl-line s0" })));
      else if (mode === "dir") ant.appendChild(sv("path", { d: "M" + (cx - 14) + "," + (cy - 30) + "Q" + (cx + 16) + "," + cy + " " + (cx - 14) + "," + (cy + 30), class: "pl-line s0" }));
      ant.appendChild(sv("circle", { cx, cy, r: 6, class: "pl-dot f0" }));
      r1.set(mode === "dir" ? "as a ratio: $G = 10^{" + short(sG.get()) + "/10}$ = <b>" + fix(G, G >= 100 ? 0 : 1) + "</b>" : "$G$ = <b>" + fix(G, 2) + "</b> = <b>" + fix(10 * lg(G), mode === "dipole" ? 2 : 0) + " dBi</b>");
      r2.set(hp ? "beamwidth, between the blue lines: <b class='c1'>" + fix(hp, 0) + "°</b>" : "the same power in every direction");
    }
    draw();
    return null;
  };

  /* 2. free-space path loss against distance (log scale) at four frequencies; the buttons are the legend */
  W.fspl = function (host, cfg) {
    const FS = [[450, "450 MHz"], [920, "920 MHz"], [2400, "2.4 GHz"], [5800, "5.8 GHz"]];
    const P = App.plot(host, { w: App.BW, h: 320, x: [-1, 2], y: [60, 150], xticks: [[-1, "0.1"], [0, "1"], [1, "10"], [2, "100"]], yticks: [60, 80, 100, 120, 140], grid: true, xlabel: "$d$ (km)", ylabel: "$L_{fs}$ (dB)", pad: { l: 90, r: 40, t: 34, b: 44 } });
    const gm = P.layer();
    for (let e = -1; e < 2; e++) for (let k = 2; k <= 9; k++) { const x = e + lg(k); gm.appendChild(sv("line", { x1: P.X(x), y1: P.Y(60), x2: P.X(x), y2: P.Y(150), class: "pl-grid", opacity: 0.5 })); }
    const L = (f, x) => 32.44 + 20 * lg(f) + 20 * x;
    const lines = FS.map(([f], i) => P.line([-1, 2], [L(f, -1), L(f, 2)], "s" + (i + 1) + " pl-thin"));
    const g = P.layer();
    const read = ui.read(""), read2 = ui.read("");
    const seg = ui.seg(FS, cfg.f || 2400, () => draw());
    Array.from(seg.el.children).forEach((b, i) => (b.style.boxShadow = "inset 0 -6px 0 var(--c" + (i + 1) + ")"));
    const DS = series(-1, 2);
    const sD = ui.slider("$d$ =", { min: 0, max: DS.length - 1, step: 1, value: DS.indexOf(cfg.d || 5), fmt: (i) => kmText(DS[i]), w: 300 }, () => draw());
    P.label(1.6, L(450, 1.6) - 3, "450 MHz", "tl", "c1"); P.label(1.5, L(5800, 1.5) + 2, "5.8 GHz", "br", "c4");
    function draw() {
      const f = seg.get(), i = FS.findIndex((x) => x[0] === f), x = lg(DS[sD.get()]);
      lines.forEach((ln, j) => ln.setAttribute("class", "pl-line s" + (j + 1) + (j === i ? "" : " pl-thin")));
      P.clear(g);
      P.vline(x, "sd pl-dash", g);
      P.dot(x, L(f, x), "f" + (i + 1) + " s" + (i + 1), 8, g);
      const x2 = x + lg(2);
      if (x2 <= 2) P.dot(x2, L(f, x2), "fb s" + (i + 1), 7, g);
      read.set(FS[i][1] + ": $L_{fs}$ = <b>" + fix(L(f, x), 1) + " dB</b>");
      read2.set("at twice the distance: " + fix(L(f, x) + 20 * lg(2), 1) + " dB");
    }
    host.append(ui.row(seg, read), ui.row(sD, read2));
    draw();
    return null;
  };

  /* 3. a link budget: one row per gain or loss, with sliders for the distance, the gain and the frequency */
  W.linkBudget = function (host, cfg) {
    const Pt = 30, Lc = 2, Lo = 10, Smin = -90;
    const B = drawBudget(host, { w: App.BW, n: 7, rowh: 35, lw: 300, rw: 110, x: [-120, 60], ticks: [-120, -100, -80, -60, -40, -20, 0, 20, 40], min: Smin, minAt: "l", minRow: 1 });
    const read = ui.read("");
    const DS = series(0, 2);
    const sD = ui.slider("$d$ =", { min: 0, max: DS.length - 1, step: 1, value: DS.indexOf(cfg.d || 10), fmt: (i) => kmText(DS[i]), w: 170 }, () => draw());
    const sG = ui.slider("$G_t = G_r$ =", { min: 2, max: 20, step: 1, value: cfg.g || 10, digits: 0, unit: "dBi", w: 150 }, () => draw());
    const seg = ui.seg([[450, "450 MHz"], [2400, "2.4 GHz"]], cfg.f || 450, () => draw());
    function draw() {
      const d = DS[sD.get()], G = sG.get(), Lp = fspl(seg.get(), d);
      const lev = B.draw([["transmitter $P_t$", Pt], ["cable $L_t$", -Lc], ["antenna $G_t$", G], ["free space $L_{fs}$", -Lp], ["trees $L_o$", -Lo], ["antenna $G_r$", G], ["cable $L_r$", -Lc]], { name: "receiver $P_r$" });
      const M = lev - Smin;
      read.set("at " + (seg.get() < 1000 ? "450 MHz" : "2.4 GHz") + ": margin <b>" + fix(M, 1) + " dB</b>" + (M < 0 ? ", fails" : ""));
    }
    host.append(ui.row(sD, sG, seg), ui.row(read));
    draw();
    return null;
  };

  /* 4. sky wave over the curved earth (true scale): rays at many angles meet a layer at 300 km */
  W.skyWave = function (host, cfg) {
    const Hc = 370, C = App.canvas(host, App.BW, Hc);
    const R = 6370, hL = 300, s = 0.28, cxE = 560, cyE = 240 + R * s, phT = -0.3;
    const P = (ph, a) => [cxE + (R + a) * s * sin(ph), cyE - (R + a) * s * cos(ph)];
    const arcP = (a, b, alt, n) => { const o = []; for (let i = 0; i <= n; i++) o.push(P(a + (b - a) * i / n, alt)); return o; };
    C.add(sv("path", { d: pts(arcP(-0.34, 0.34, 260, 80).concat(arcP(0.34, -0.34, 340, 80))) + "Z", class: "pl-area f4" }));
    C.add(sv("path", { d: pts(arcP(-0.34, 0.34, 0, 120).concat([[1130, Hc + 10], [-10, Hc + 10]])) + "Z", class: "pl-area f3" }));
    C.add(sv("path", { d: pts(arcP(-0.34, 0.34, 0, 120)), class: "pl-line pl-thin s3" }));
    const lab = P(0.22, 345);
    C.label(lab[0], lab[1] - 4, "ionosphere, 300 km", "b", "c4");
    const g = C.add(sv("g")), skip = C.add(sv("path", { class: "pl-line s2" }));
    skip.style.strokeWidth = "8";
    const tx = P(phT, 0);
    C.add(sv("circle", { cx: tx[0], cy: tx[1], r: 7, class: "pl-dot fd sx" }));
    const skipLab = C.label(0, 0, "skip distance", "t", "c2");
    const read = ui.read("");
    const sF = ui.slider("$f$ =", { min: 2, max: 30, step: 0.5, value: cfg.f || 14, digits: 1, unit: "MHz", w: 170 }, () => draw());
    const sC = ui.slider("$f_{\\text{crit}}$ =", { min: 3, max: 12, step: 0.5, value: cfg.fc || 7, digits: 1, unit: "MHz", w: 170 }, () => draw());
    // incidence angle at the layer and the central angle to the reflection point, for the elevation b
    const geo = (b) => { const ti = Math.asin(R * cos(b) / (R + hL)); return { ti, dph: Math.PI / 2 - b - ti }; };
    // extend the line p0 -> p1 to the top or the right edge of the canvas
    const toEdge = (p0, p1) => {
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      let t = (4 - p0[1]) / dy;
      if (p0[0] + t * dx > App.BW - 4) t = (App.BW - 4 - p0[0]) / dx;
      return [p0[0] + t * dx, p0[1] + t * dy];
    };
    function draw() {
      const f = sF.get(), fc = sC.get();
      g.replaceChildren();
      for (let bd = 1; bd < 90; bd += 5) {
        const b = bd * RAD, { ti, dph } = geo(b), top = P(phT + dph, hL);
        if (f <= fc / cos(ti)) g.appendChild(sv("path", { d: pts([tx, top, P(phT + 2 * dph, 0)]), class: "pl-line pl-thin s1" }));
        else g.appendChild(sv("path", { d: pts([tx, toEdge(tx, top)]), class: "pl-line pl-thin sd pl-dash" }));
      }
      // the skip ray meets the layer at cos(ti) = fc / f
      skip.setAttribute("d", ""); skipLab.style.display = "none";
      if (f <= fc) { read.set("all rays return"); return; }
      const ti = Math.acos(fc / f), cb = sin(ti) * (R + hL) / R;
      if (cb > 1) { read.set("no ray returns"); return; }
      const b = Math.acos(cb), dph = Math.PI / 2 - b - ti, top = P(phT + dph, hL), land = P(phT + 2 * dph, 0);
      g.appendChild(sv("path", { d: pts([tx, top, land]), class: "pl-line s2" }));
      skip.setAttribute("d", pts(arcP(phT, phT + 2 * dph, 0, 60)));
      const m = P(phT + dph, 0);
      skipLab.style.display = ""; skipLab.style.left = Math.max(m[0], 100) + "px"; skipLab.style.top = (m[1] + 14) + "px";
      read.set("skip distance: <b>" + fix(2 * R * dph, 0) + " km</b>");
    }
    host.append(ui.row(sF, sC, read));
    draw();
    return null;
  };

  /* 5. radio horizon: two antennas over the 4/3 earth, drawn with the earth bulge x^2 / 16.97 (x in km, height in m) */
  W.horizon = function (host, cfg) {
    const P = App.plot(host, { w: App.BW, h: cfg.h || 270, x: [-8, 122], y: [-215, 45], xticks: [0, 20, 40, 60, 80, 100, 120], yticks: [], yaxisLine: false, grid: false, xlabel: "km", pad: { l: 70, r: 40, t: 12, b: 44 } });
    const g = P.layer(), labs = [];
    const read = ui.read("");
    const s1 = ui.slider("$h_1$ =", { min: 1, max: 200, step: 1, value: cfg.h1 || 100, digits: 0, unit: "m", w: 240 }, () => draw());
    const s2 = ui.slider("$h_2$ =", { min: 1, max: 200, step: 1, value: cfg.h2 || 10, digits: 0, unit: "m", w: 240 }, () => draw());
    function draw() {
      const h1 = s1.get(), h2 = s2.get(), d1 = 4.12 * sqrt(h1), d2 = 4.12 * sqrt(h2), x2 = d1 + d2;
      P.clear(g); labs.splice(0).forEach((n) => n.remove());
      const xs = D.linspace(-8, 122, 333), ys = xs.map((x) => Math.max(-215, -((x - d1) ** 2) / 16.97));
      P.area(xs, ys, "fd", -215, g);
      P.line(xs, ys, "sx pl-thin", g);
      P.seg(0, -h1, 0, 0, "s0", g); P.seg(x2, -h2, x2, 0, "s0", g);
      P.seg(0, 0, x2, 0, "s1", g);
      P.dot(0, 0, "f2 s2", 6, g); P.dot(x2, 0, "f2 s2", 6, g); P.dot(d1, 0, "f0 s0", 5, g);
      // (at least 24 m below the line of sight, so a short tower label does not touch the line)
      labs.push(P.label(-1.5, -Math.max(h1 / 2, 22), "$h_1$", "r", "c1"), P.label(x2 + 2, h2 > 70 ? -h2 / 2 : -h2 - 24, "$h_2$", "l", "c1"));
      labs.push(P.label(d1 / 2, 4, "$d_1$", "b", "c1"), P.label(d1 + d2 / 2, 4, "$d_2$", "b", "c1"));
      read.set("$d$ = 4.12√" + h1 + " + 4.12√" + h2 + " = " + fix(d1, 1) + " + " + fix(d2, 1) + " = <b class='c3'>" + fix(x2, 1) + " km</b>");
    }
    host.append(ui.row(s1, s2), ui.row(read));
    draw();
    return null;
  };

  /* 6. two waves of one frequency: the direct wave, the reflected wave and their sum, against the path difference */
  W.twoPath = function (host, cfg) {
    const row = pair(host), w1 = 560, w2 = App.BW - 16 - w1;
    const P = App.plot(row, { w: w1, h: 330, x: [0, 2.2], y: [-2, 2], xticks: [[1, "$1/f$"], [2, "$2/f$"]], yticks: [-1, 1], grid: true, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 50, r: 44, t: 38, b: 42 } });
    P.labelPx(66, 0, "<span class='c1'>direct</span>, <span class='c4'>reflected</span>, <span class='c3'>sum</span>", "tl");
    const Q = App.plot(row, { w: w2, h: 330, x: [0, 2.5], y: [0, 2.2], xticks: [[0, "0"], [0.5, "$\\lambda/2$"], [1, "$\\lambda$"], [1.5, "$3\\lambda/2$"], [2, "$2\\lambda$"]], yticks: [1, 2], grid: true, ylabel: "amplitude $A$ of the sum", xlabel: "$\\Delta\\ell$", xlabelAnchor: "bl", pad: { l: 50, r: 60, t: 38, b: 42 } });
    const ts = D.linspace(0, 2.2, 500), xs = D.linspace(0, 2.5, 500);
    const c1 = P.line(ts, ts.map((t) => cos(TAU * t)), "s1 pl-thin"), c2 = P.line([0], [0], "s4 pl-thin"), c3 = P.line([0], [0], "s3");
    const q1 = Q.line([0], [0], "s3"), g = Q.layer();
    const read = ui.read("");
    const amp = (a, x) => sqrt(1 + a * a + 2 * a * cos(TAU * x));
    const sL = ui.slider("$\\Delta\\ell$ =", { min: 0, max: 2.5, step: 0.05, value: cfg.x == null ? 0.4 : cfg.x, digits: 2, unit: "$\\lambda$", w: 220 }, () => draw());
    const sA = ui.slider("$a_2$ =", { min: 0, max: 1, step: 0.05, value: cfg.a == null ? 0.8 : cfg.a, digits: 2, w: 160 }, () => draw());
    function draw() {
      const x = sL.get(), a = sA.get(), A = amp(a, x), dB = A < 0.001 ? null : 20 * lg(A);
      P.set(c2, ts, ts.map((t) => a * cos(TAU * (t - x)))); P.set(c3, ts, ts.map((t) => cos(TAU * t) + a * cos(TAU * (t - x))));
      Q.set(q1, xs, xs.map((v) => amp(a, v)));
      Q.clear(g); Q.vline(x, "s4 pl-dash", g); Q.dot(x, A, "f3 s3", 8, g);
      read.set("$\\Delta\\phi$ = <b class='c4'>" + fix(x * 360, 0) + "°</b>, $A$ = <b class='c3'>" + fix(A, 2) + "</b>" + (dB == null ? "" : " = " + fix(dB, 1) + " dB"));
    }
    host.append(ui.row(sL, sA, read));
    draw();
    return null;
  };

  /* 7. multipath fading: the level of a sum of waves as the receiver moves, and selection between two antennas */
  W.fading = function (host, cfg) {
    const X = 5, N = 2001, xs = D.linspace(0, X + 0.5, Math.round(N * 1.1));
    const P = App.plot(host, { w: App.BW, h: 280, x: [0, X], y: [-40, 12], xticks: [[0, "0"], [1, "$\\lambda$"]].concat([2, 3, 4, 5].map((k) => [k, "$" + k + "\\lambda$"])), yticks: [-40, -30, -20, -10, 0, 10], grid: true, ylabel: "power (dB, 0 = average)", xlabel: "", pad: { l: 70, r: 30, t: 38, b: 44 } });
    // waves: [amplitude, angle to the motion, phase]
    const r = D.rng(cfg.seed || 113), many = [];
    for (let i = 0; i < 12; i++) many.push([1, r() * TAU, r() * TAU]);
    const SETS = { two: [[1, 0, 0], [0.9, Math.PI, 0.6]], many, los: many.concat([[sqrt(4 * 12), 0.3, 0]]) };
    const level = (W8, x) => { let re = 0, im = 0, p = 0; W8.forEach(([a, al, ph]) => { const t = ph + TAU * x * cos(al); re += a * cos(t); im += a * sin(t); p += a * a; }); return 10 * lg((re * re + im * im) / p + 1e-9); };
    const c2 = P.line([0], [0], "sd pl-thin"), c1 = P.line([0], [0], "s2"), c3 = P.line([0], [0], "s3");
    const read = ui.read("");
    const seg = ui.seg([["two", "Two waves"], ["many", "Many waves"], ["los", "Many and a direct wave"]], cfg.mode || "many", () => draw());
    const tg = ui.toggle("Two antennas", !!cfg.div, () => draw());
    function draw() {
      const w = SETS[seg.get()], div = tg.get();
      const a = xs.map((x) => level(w, x)), n = Math.round(0.5 / (xs[1] - xs[0]));
      const b = a.map((_, i) => (i + n < a.length ? a[i + n] : null)), best = a.map((v, i) => Math.max(v, b[i] == null ? -99 : b[i]));
      const cut = (arr) => xs.map((x, i) => (x > X + 1e-9 ? null : arr[i] == null ? null : Math.max(-40, Math.min(12, arr[i]))));
      const inX = (arr) => arr.filter((_, i) => xs[i] <= X + 1e-9);
      P.set(c1, xs, cut(a)); c1.setAttribute("class", "pl-line s2" + (div ? " pl-thin" : ""));
      P.set(c2, xs, div ? cut(b) : []); P.set(c3, xs, div ? cut(best) : []);
      const m1 = Math.min(...inX(a)), m2 = Math.min(...inX(best));
      read.set(div ? "deepest fade: one antenna <span class='c2'>" + fix(m1, 0) + " dB</span>, the stronger of two <b class='c3'>" + fix(m2, 0) + " dB</b>" : "deepest fade: <b class='c2'>" + fix(m1, 0) + " dB</b>");
    }
    host.append(ui.row(seg, tg), ui.row(read));
    draw();
    return null;
  };

  /* 8. Fresnel zone of a 4 km link between 30 m masts, an obstacle, and its knife-edge diffraction loss */
  W.fresnel = function (host, cfg) {
    const Dk = 4, Hm = 30;
    const P = App.plot(host, { w: App.BW, h: 320, x: [-0.15, 4.15], y: [0, 58], xticks: [[0, "0"], [1, "1 km"], [2, "2 km"], [3, "3 km"], [4, "4 km"]], yticks: [0, 10, 20, 30, 40, 50], grid: true, ylabel: "height (m)", pad: { l: 90, r: 30, t: 34, b: 44 } });
    const zone = P.area([0], [0], "f1"), z6b = P.line([0], [0], "s1 pl-thin pl-dash");
    P.seg(0, 0, 0, Hm, "s0"); P.seg(Dk, 0, Dk, Hm, "s0");
    P.seg(0, Hm, Dk, Hm, "s1");
    P.dot(0, Hm, "f2 s2", 6); P.dot(Dk, Hm, "f2 s2", 6);
    const g = P.layer();
    const read = ui.read("");
    const seg = ui.seg([[450, "450 MHz"], [2400, "2.4 GHz"], [5800, "5.8 GHz"]], cfg.f || 2400, () => draw());
    const sH = ui.slider("obstacle =", { min: 0, max: 45, step: 0.5, value: cfg.h == null ? 22 : cfg.h, digits: 1, unit: "m", w: 220 }, () => draw());
    const sX = ui.slider("position =", { min: 0.2, max: 3.8, step: 0.05, value: cfg.x || 1, digits: 2, unit: "km", w: 120 }, () => draw());
    const J = (v) => (v <= -0.78 ? 0 : 6.9 + 20 * lg(sqrt((v - 0.1) ** 2 + 1) + v - 0.1));
    function draw() {
      const lam = 3e8 / (seg.get() * 1e6), hb = sH.get(), x0 = sX.get();
      const r1 = (x) => sqrt(lam * x * (Dk - x) * 1000 / Dk);
      const xs = D.linspace(0, Dk, 401), up = xs.map((x) => Hm + r1(x)), dn = xs.map((x) => Hm - r1(x));
      zone.setAttribute("d", "M" + xs.map((x, i) => P.X(x).toFixed(1) + "," + P.Y(up[i]).toFixed(1)).join("L") + "L" + xs.slice().reverse().map((x, i) => P.X(x).toFixed(1) + "," + P.Y(dn[400 - i]).toFixed(1)).join("L") + "Z");
      P.set(z6b, xs, xs.map((x) => Hm - 0.6 * r1(x)));
      P.clear(g);
      g.appendChild(sv("rect", { x: P.X(x0 - 0.08), y: P.Y(hb), width: P.X(0.16) - P.X(0), height: P.Y(0) - P.Y(hb), class: "bd-box" }));
      const r = r1(x0), c = Hm - hb;
      if (Math.abs(c) > 0.2) P.seg(x0, hb, x0, Hm, "s2", g);
      read.set({ 450: "450 MHz", 2400: "2.4 GHz", 5800: "5.8 GHz" }[seg.get()] + ": $r_1$ = " + fix(r, 1) + " m, clearance " + fix(c, 1) + " m = " + fix(c / r, 2) + "$r_1$, loss <b class='c3'>" + fix(J(-Math.SQRT2 * c / r), 1) + " dB</b>");
    }
    host.append(ui.row(seg, sH), ui.row(sX, read));
    draw();
    return null;
  };
})();
