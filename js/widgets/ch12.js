/* ============================================================
   widgets/ch12.js - Chapter 12: Satellite and Fibre-Optic Communication
   Graphs of the chapter are fnplot figures (widgets/common.js). This file holds the drawings
   (satScene: earth stations and a satellite, orbitPic: the earth and its orbits, rayPic: light and
   fibres, medium: small pictures of sites) and the figures with a slider or buttons
   (orbits, fibreRay, dispersion, lossSpectrum).
   App.ch12: the period of an orbit, which the content file also uses.
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI, RAD = Math.PI / 180, { sin, cos, asin, acos, sqrt } = Math;
  // the radius of the earth at the equator (km) and its gravitational parameter (m3/s2)
  const R = 6378, MU = 3.986e14;
  const period = (hk) => TAU * sqrt(Math.pow((R + hk) * 1e3, 3) / MU);   // s
  // a number with d decimals and a true minus sign (no "−0.0")
  const fix = (v, d) => { const s = v.toFixed(d); return +s === 0 ? s.replace("-", "") : s.replace("-", "−"); };
  // groups of three digits from 10 000 on
  const big = (v) => { const t = String(Math.round(v)); return t.length > 4 ? t.slice(0, -3) + "\u00a0" + t.slice(-3) : t; };
  const short = (v) => fix(v, Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1);
  const pts = (a) => a.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("");

  // attenuation of silica fibre in dB/km: Rayleigh 0.95/lambda^4 + 0.02 + an OH peak at 1383 nm + infrared absorption (lambda in um)
  const ray = (u) => 0.95 / Math.pow(u, 4), ir = (u) => 7.81e11 * Math.exp(-48.48 / u), oh = (u) => 0.3 * Math.exp(-Math.pow((u - 1.383) / 0.015, 2));
  const loss = (nm) => { const u = nm / 1000; return ray(u) + 0.02 + oh(u) + ir(u); };
  App.ch12 = { period };

  /* ---- shapes ---- */
  const kit = (C) => {
    const add = (tag, o) => C.add(sv(tag, o));
    const K = {
      add,
      line: (p, cls, st) => add("path", { d: pts(p), class: cls || "bd-wire", style: (st || "") + ";fill:none" }),
      rect: (x, y, w, hh, cls, st) => add("rect", { x, y, width: w, height: hh, class: cls, style: st || "" }),
      dot: (x, y, r, cls, st) => add("circle", { cx: x, cy: y, r, class: cls, style: st || "" }),
      arrow(x1, y1, x2, y2, k, thin) {
        const a = Math.atan2(y2 - y1, x2 - x1), L = 15, w = 7, xe = x2 - L * cos(a), ye = y2 - L * sin(a);
        add("line", { x1, y1, x2: xe, y2: ye, class: "pl-line s" + k + (thin ? " pl-thin" : ""), "stroke-linecap": "butt" });
        add("path", { d: "M" + x2 + "," + y2 + " L" + (xe + w * sin(a)) + "," + (ye - w * cos(a)) + " L" + (xe - w * sin(a)) + "," + (ye + w * cos(a)) + "Z", class: "f" + k });
      },
      // a length with two heads
      span(x1, y1, x2, y2, k) { const xm = (x1 + x2) / 2, ym = (y1 + y2) / 2; K.arrow(xm, ym, x2, y2, k, true); K.arrow(xm, ym, x1, y1, k, true); },
      // a satellite with two solar panels; s = size, a = turn in degrees
      sat(x, y, s, a) {
        const g = add("g", { transform: "translate(" + x + "," + y + ") rotate(" + (a || 0) + ") scale(" + (s || 1) + ")" });
        [[-44, 26], [18, 26]].forEach(([px, w]) => { g.append(sv("rect", { x: px, y: -9, width: w, height: 18, class: "f1", style: "fill-opacity:.45" }), sv("rect", { x: px, y: -9, width: w, height: 18, class: "pl-line pl-thin s1", style: "fill:none" }), sv("line", { x1: px + w / 2, y1: -9, x2: px + w / 2, y2: 9, class: "pl-line pl-thin s1" })); });
        g.append(sv("line", { x1: -18, y1: 0, x2: 18, y2: 0, class: "bd-wire" }), sv("rect", { x: -11, y: -13, width: 22, height: 26, rx: 3, class: "pl-line pl-thin s0", style: "fill:var(--panel-2,#e6eaf0)" }), sv("path", { d: "M-9,13 Q0,24 9,13 Z", class: "f2" }));
        return g;
      },
      // a dish on a post, its foot at (x, g); a = direction in degrees, clockwise from straight up
      dish(x, g, s, a) {
        s = s || 1;
        K.line([[x, g], [x, g - 26 * s]]); K.line([[x - 12 * s, g], [x + 12 * s, g]]);
        const e = add("g", { transform: "translate(" + x + "," + (g - 28 * s) + ") rotate(" + (a || 0) + ") scale(" + s + ")" });
        e.append(sv("path", { d: "M-26,-11 Q0,14 26,-11 Q0,4 -26,-11Z", class: "f0" }), sv("line", { x1: 0, y1: 1, x2: 0, y2: -20, class: "bd-wire pl-thin" }), sv("circle", { cx: 0, cy: -21, r: 5, class: "f2" }));
      },
      house(x, g, s) { s = s || 1; K.line([[x - 17 * s, g], [x - 17 * s, g - 20 * s], [x - 22 * s, g - 20 * s], [x, g - 38 * s], [x + 22 * s, g - 20 * s], [x + 17 * s, g - 20 * s], [x + 17 * s, g]], "bd-wire pl-thin"); },
      mast(x, g, hh) { K.line([[x - hh * 0.13, g], [x, g - hh], [x + hh * 0.13, g]]); K.line([[x - hh * 0.065, g - hh * 0.5], [x + hh * 0.065, g - hh * 0.5]], "bd-wire pl-thin"); K.dot(x, g - hh, 5, "f2"); },
      pylon(x, g, hh) {
        const b = hh * 0.15;
        K.line([[x - b, g], [x, g - hh], [x + b, g]]); K.line([[x - b * 0.7, g - hh * 0.3], [x + b * 0.38, g - hh * 0.6]], "bd-wire pl-thin"); K.line([[x + b * 0.7, g - hh * 0.3], [x - b * 0.38, g - hh * 0.6]], "bd-wire pl-thin");
        K.line([[x - hh * 0.22, g - hh * 0.62], [x + hh * 0.22, g - hh * 0.62]]); K.line([[x - hh * 0.16, g - hh * 0.82], [x + hh * 0.16, g - hh * 0.82]]);
      },
      ship(x, g, s) { s = s || 1; K.add("path", { d: "M" + (x - 40 * s) + "," + (g - 16 * s) + " L" + (x + 44 * s) + "," + (g - 16 * s) + " L" + (x + 32 * s) + "," + g + " L" + (x - 32 * s) + "," + g + "Z", class: "bd-box", style: "stroke:var(--axis)" }); K.rect(x - 26 * s, g - 34 * s, 28 * s, 18 * s, "bd-box", "stroke:var(--axis)"); },
      waves(x, y, side, n, r0) { for (let k = 0; k < n; k++) { const r = (r0 || 16) + 12 * k; K.line(D.linspace(-0.6, 0.6, 13).map((q) => [x + side * r * cos(q), y + r * sin(q)]), "pl-line s2 pl-thin"); } },
      // the curved top of the earth or of the sea
      ground(w, g, bow, cls) { K.line(D.linspace(0, w, 40).map((x) => [x, g + bow * Math.pow(2 * x / w - 1, 2)]), cls || "bd-wire"); },
      hill(x, g, w, hh) { K.add("path", { d: pts(D.linspace(-1, 1, 41).map((q) => [x + q * w / 2, g - hh * Math.pow(cos(q * Math.PI / 2), 2)])) + "Z", class: "fd", style: "fill-opacity:.3" }); K.line(D.linspace(-1, 1, 41).map((q) => [x + q * w / 2, g - hh * Math.pow(cos(q * Math.PI / 2), 2)]), "bd-wire pl-thin"); },
    };
    return K;
  };

  /* 1. earth stations and a satellite. cfg: { w, h, up, dn: labels of the two waves, left, right: names, sat: name,
     kind: "link" | "tv" (one uplink, many houses) | "both" (two ways) | "gnss" (four satellites, one receiver) |
     "foreign" (a border between the gateway and the user) } */
  W.satScene = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), w = c.w, low = c.left || c.right ? 36 : 8, g = c.h - low - 12, ys = 30, s = c.s || 1, xs = w / 2;
    K.ground(w, g, 12);
    const xa = 52, xb = w - 52, yd = g + 9, top = yd - 46 * s, a = Math.atan2(xs - xa, top - ys) / RAD;
    if (c.kind === "gnss") {
      // four satellites, their distances to one receiver
      K.house(w / 2, g + 2, 1); C.label(w / 2 + 34, g - 4, "receiver", "bl");
      [[0.12, 74], [0.36, 26], [0.64, 26], [0.88, 74]].forEach(([q, y], i) => { K.sat(q * w, y, 0.75); K.arrow(q * w + (0.5 - q) * 40, y + 28, w / 2 + (q - 0.5) * 56, g - 48, i < 3 ? 1 : 2, true); C.label(q * w + (0.5 - q) * 150 + (q < 0.5 ? -8 : 8), y + (g - y) * 0.42, "$d_" + (i + 1) + "$", q < 0.5 ? "r" : "l", i < 3 ? "c1" : "c2"); });
      return null;
    }
    if (c.kind === "tv") {
      K.dish(xa, yd, s, a);
      K.arrow(xa + 24, top - 6, xs - 30, ys + 18, 1);
      [0.44, 0.58, 0.72, 0.86].forEach((q) => { K.house(q * w, g + 6, 0.9); K.arrow(xs + 6, ys + 26, q * w, g - 36, 2, true); });
    } else {
      K.dish(xa, yd, s, a); K.dish(xb, yd, s, -a);
      const p = [[xa + 26, top - 6], [xs - 32, ys + 20]], q = [[xs + 32, ys + 20], [xb - 26, top - 6]];
      if (c.kind === "both") { [p, q].forEach(([m, n]) => { K.arrow((m[0] + n[0]) / 2, (m[1] + n[1]) / 2, n[0], n[1], 1); K.arrow((m[0] + n[0]) / 2, (m[1] + n[1]) / 2, m[0], m[1], 1); }); } else { K.arrow(p[0][0], p[0][1], p[1][0], p[1][1], 1); K.arrow(q[0][0], q[0][1], q[1][0], q[1][1], 2); }
    }
    if (c.kind === "foreign") { K.line([[w * 0.62, 56], [w * 0.62, c.h - 2]], "pl-line pl-thin s0 pl-dash"); C.label(w * 0.62 - 8, g - 16, "country A", "br", "dim"); C.label(w * 0.62 + 6, g - 16, "B", "bl", "dim"); }
    K.sat(xs, ys, c.ss || 1);
    const ym = (top + ys) / 2 + 4;
    if (c.sat) C.label(xs + 54, 14, c.sat, "l");
    if (c.up) C.label((xa + xs) / 2 - 12, ym - 12, c.up, "br", "c1");
    if (c.dn) C.label((xb + xs) / 2 + 12, ym - 12, c.dn, "bl", "c2");
    if (c.left) C.label(4, c.h, c.left, "bl"); if (c.right) C.label(w - 4, c.h, c.right, "br");
    return null;
  };

  /* 2. a receiving dish with its LNB, the cable and the receiver. cfg: { w, h } */
  W.dishStation = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), g = c.h - 10, x = 130, y = g - 118, a = 48 * RAD;
    K.line([[0, g], [c.w, g]], "bd-wire pl-thin");
    K.line([[x, g], [x, y + 8]], "bd-wire", "stroke-width:7"); K.line([[x - 30, g], [x + 30, g]]);
    // the dish: a parabola that looks to the upper right; its axis has the direction (ux, uy)
    const ux = sin(a), uy = -cos(a), L = 92, f = 88;
    const P = (q, d) => [x + q * L * cos(a) + d * ux, y + q * L * sin(a) + d * uy], curve = (d0) => D.linspace(-1, 1, 31).map((q) => P(q, d0 + 30 * q * q - 14));
    K.add("path", { d: pts(curve(0).concat(curve(-8).reverse())) + "Z", class: "f0" });
    const F = P(0, f);
    K.line([P(-0.94, 14), F, P(0.94, 14)], "bd-wire pl-thin");
    // rays of the satellite
    [-0.62, 0.62].forEach((q) => { const m = P(q, 30 * q * q - 14), s0 = P(q, 196); K.arrow(s0[0], s0[1], m[0] + 6 * ux, m[1] + 6 * uy, 2, true); K.arrow(m[0], m[1], F[0] - 6 * ux + 5 * q, F[1] - 6 * uy, 2, true); });
    K.add("rect", { x: -13, y: -10, width: 26, height: 20, rx: 4, class: "f1", transform: "translate(" + F[0] + "," + F[1] + ") rotate(48)" });
    // the cable and the receiver
    K.line([[F[0] + 6, F[1] + 10], [F[0] + 40, F[1] + 60], [F[0] + 60, g - 36], [c.w - 128, g - 36]], "pl-line s1");
    K.rect(c.w - 128, g - 62, 124, 52, "bd-box"); C.label(c.w - 66, g - 36, "receiver", "c");
    C.label(F[0] + 24, F[1] - 6, "LNB", "l", "c1"); C.label(8, y - 60, "dish", "l");
    C.label(c.w - 2, 6, "12.5 GHz", "tr", "c2"); C.label(c.w - 66, g - 72, "1.2 GHz", "b", "c1");
    return null;
  };

  /* 3. the earth and its orbits. cfg: { kind, w, h }
     scale: LEO, MEO and GEO drawn to scale · throw: three speeds · turn: a GEO satellite in one day ·
     cap: the area that a satellite sees { hk: height in km, Re: radius of the earth in px, dist: label } */
  W.orbitPic = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), w = c.w, H = c.h;
    const earth = (x, y, r, op) => { K.dot(x, y, r, "f3", "fill-opacity:" + (op || 0.3)); K.dot(x, y, r, "pl-line pl-thin s3", "fill:none"); };
    const ring = (x, y, r, cls) => K.dot(x, y, r, "pl-line pl-thin " + (cls || "sd pl-dash"), "fill:none");
    if (c.kind === "scale") {
      const cx = w / 2, cy = H / 2, rg = Math.min(w, H) / 2 - 22, k = rg / (R + 35786);
      earth(cx, cy, R * k, 0.45);
      [[550, 2, -0.6, 0.4], [20200, 4, 2.3, 0.62], [35786, 1, 0.75, 0.8]].forEach(([hk, col, a, s]) => {
        const r = (R + hk) * k; ring(cx, cy, r, "s" + col);
        if (s === 0.4) K.dot(cx + r * cos(a), cy + r * sin(a), 6, "f2"); else K.sat(cx + r * cos(a), cy + r * sin(a), s, a / RAD + 90);
      });
      C.label(cx, cy - rg + 4, "GEO", "t", "c1"); C.label(cx, cy - (R + 20200) * k + 4, "MEO", "t", "c4");
      C.label(cx + R * k + 12, cy, "LEO", "l", "c2"); C.label(cx, cy + R * k + 4, "earth", "t");
    } else if (c.kind === "throw") {
      const cx = w * 0.46, cy = H * 0.57, Re = c.Re || 88, r0 = Re * 1.42;
      earth(cx, cy, Re);
      const path = (k, cls, end) => {
        const p = [];
        for (let i = 0; i <= 720; i++) { const t = i / 720 * TAU * (end || 1), r = k * k * r0 / (1 + (k * k - 1) * cos(t)); if (r < Re || r < 0) break; const x = cx + r * sin(t), y = cy - r * cos(t); if (x > w - 4 || y > H + 4) break; p.push([x, y]); }
        K.line(p, "pl-line " + cls); return p[p.length - 1];
      };
      const hit = path(0.72, "s2"); path(1, "s3", 1); const out = path(1.5, "s1");
      K.dot(hit[0], hit[1], 8, "f2");
      K.sat(cx, cy - r0, 0.7); K.arrow(cx + 36, cy - r0, cx + 84, cy - r0, 0);
      C.label(cx, cy, "earth", "c");
      C.label(hit[0] - 4, hit[1] + 10, "1", "tr", "c2"); C.label(cx - r0 - 10, cy, "2", "r", "c3"); C.label(out[0] - 12, out[1] - 8, "3", "br", "c1");
      C.label(cx + 60, cy - r0 - 8, "$v$", "b");
    } else if (c.kind === "turn") {
      const cx = w / 2, cy = H / 2, rg = Math.min(w, H) / 2 - 50, Re = 46;
      earth(cx, cy, Re); ring(cx, cy, rg);
      [0, 1, 2, 3].forEach((i) => {
        const a = -i * TAU / 4, x = (r) => cx + r * cos(a), y = (r) => cy + r * sin(a);
        K.line([[x(Re), y(Re)], [x(rg - 22), y(rg - 22)]], "pl-line pl-thin " + (i ? "sd pl-dash" : "s2"));
        K.dot(x(Re), y(Re), 7, i ? "fd" : "f2");
        const s = K.sat(x(rg), y(rg), 0.62, a / RAD + 90); if (i) s.style.opacity = 0.55;
        const t = ["0 h", "6 h", "12 h", "18 h"][i], q = [[14, 0, "l"], [40, -8, "l"], [-14, 0, "r"], [40, 8, "l"]][i];
        C.label(x(rg) + q[0], y(rg) + q[1], t, q[2], i ? "dim" : "c2");
      });
      const arc = D.linspace(0.35, 1.1, 20).map((a) => [cx + rg * cos(-a), cy + rg * sin(-a)]), e = arc[19], d = arc[17];
      K.arrow(d[0], d[1], e[0] - 1, e[1] - 1, 1); K.line(arc.slice(0, 19), "pl-line s1");
      C.label(cx, cy, "earth", "c");
    } else if (c.kind === "cap") {
      const Re = c.Re, k = Re / R, cy = H / 2, cx = c.cx == null ? Re + 6 : c.cx, xs = cx + (R + c.hk) * k, psi = acos(R / (R + c.hk));
      earth(cx, cy, Re);
      const P = (a) => [cx + Re * cos(a), cy + Re * sin(a)];
      K.line(D.linspace(-psi, psi, 60).map(P), "pl-line s2", "stroke-width:8;stroke-linecap:butt");
      [1, -1].forEach((s) => K.line([[xs, cy], P(s * psi)], "pl-line pl-thin s2 pl-dash"));
      K.line([[cx, cy], [xs - 12, cy]], "pl-line pl-thin sd");
      if (c.big) K.sat(xs, cy, 0.62, 90); else K.dot(xs, cy, 7, "f1");
      if (c.dist) { const p = P(-psi); K.line([[cx, cy], p], "pl-line pl-thin sd"); K.line(D.linspace(0, psi, 14).map((q) => [cx + 24 * cos(q), cy - 24 * sin(q)]), "pl-line pl-thin s4"); C.label(cx + 38, cy - 16, "$\\psi$", "c", "c4"); C.label((xs + p[0]) / 2 + 10, (cy + p[1]) / 2 - 8, c.dist[0], "bl", "c2"); C.label(cx + Re + 34, cy + 2, c.dist[1], "bl", "c1"); if (c.dist[2]) C.label(cx + (p[0] - cx) / 2 - 6, (cy + p[1]) / 2 - 4, c.dist[2], "r"); }
      if (c.name) C.label(c.at ? c.at[0] : xs + 16, c.at ? c.at[1] : cy, c.name, c.at ? c.at[2] || "l" : "l", c.cls || "");
    }
    return null;
  };

  /* 4. light and fibres. cfg: { kind, w, h, ... } */
  W.rayPic = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), w = c.w, H = c.h;
    const zig = (x0, x1, y, a, n, up) => Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y + (i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * (up ? -a : a))]);
    // a fibre from x0 to x1: the cladding (light) and the core (blue)
    const fibre = (x0, x1, y, a, cl) => { K.rect(x0, y - cl, x1 - x0, 2 * cl, "fd", "opacity:.18"); K.rect(x0, y - a, x1 - x0, 2 * a, "f1", "opacity:.26"); };
    if (c.kind === "bounce") {
      // a ray in glass meets the boundary at the angle th (degrees) from the normal
      const x = w * 0.42, y = c.y || H * 0.42, th = c.th * RAD, L = c.L || 110, s2 = c.n1 / c.n2 * sin(th), dir = (a, up, l) => [x + l * sin(a), y - up * l * cos(a)];
      K.rect(0, y, w, H - y, "f1", "opacity:.2"); K.line([[0, y], [w, y]], "pl-line pl-thin s1");
      K.line([[x, 6], [x, H - 4]], "pl-line pl-thin sd pl-dash");
      const p = [x - L * sin(th), y + L * cos(th)]; K.arrow(p[0], p[1], x, y, 2);
      if (s2 < 0.9999) { const q = dir(asin(s2), 1, Math.min(L, (y - 8) / cos(asin(s2)))); K.arrow(x, y, q[0], q[1], 2); const r = dir(th, -1, L * 0.9); const t = K.line([[x, y], r], "pl-line pl-thin s2 pl-dash"); t.style.opacity = 0.6; } else if (s2 < 1.0001) { K.arrow(x, y - 2, x + L * 1.1, y - 2, 2); const r = dir(th, -1, L * 0.9), t = K.line([[x, y], r], "pl-line pl-thin s2 pl-dash"); t.style.opacity = 0.6; } else { const r = dir(th, -1, L); K.arrow(x, y, r[0], r[1], 2); }
      const ar = 38; K.line(D.linspace(0, th, 20).map((a) => [x - ar * sin(a), y + ar * cos(a)]), "pl-line pl-thin s4");
      C.label(x - 0.72 * L * sin(th) - 12, y + 0.72 * L * cos(th), c.lab || c.th + "°", "r", "c4");
      C.label(w - 6, y - 4, c.up || "air", "br", "dim"); C.label(w - 6, y + 4, c.down || "glass", "tr", "c1");
    } else if (c.kind === "cross") {
      // cross-sections to scale: 250 um = 2 x 86 px
      const k = 86 / 125, y = 92;
      [[96, 25, "multimode", "core 50 µm"], [w - 96, 4.5, "single-mode", "core 9 µm"]].forEach(([x, a, n1, n2]) => {
        K.dot(x, y, 125 * k, "f2", "opacity:.16"); K.dot(x, y, 125 * k, "pl-line pl-thin s2", "fill:none");
        K.dot(x, y, 62.5 * k, "fd", "opacity:.4"); K.dot(x, y, a * k, "f1");
        C.label(x, y + 92, n1, "t"); C.label(x, y + 122, n2, "t", "c1");
      });
      C.label(w / 2, 4, "coating", "t", "c2"); C.label(w / 2, y, "cladding", "c", "dim");
      K.line([[w / 2 - 50, y], [96 + 40, y]], "pl-line pl-thin sd"); K.line([[w / 2 + 50, y], [w - 96 - 40, y]], "pl-line pl-thin sd");
    } else if (c.kind === "modes") {
      // m: step | graded | single; the refractive index from edge to edge, then the paths of the light
      const s = c.k || 1, y = H / 2, a = s * (c.m === "single" ? 7 : 34), cl = 50 * s, x0 = 104, x1 = w - 8;
      const n = (q) => (Math.abs(q) > a ? 0 : c.m === "graded" ? 1 - (q / a) ** 2 : 1), qs = D.linspace(-cl, cl, 201);
      K.line(qs.map((q) => [16 + 54 * n(q), y + q]), "pl-line s0"); K.line([[8, y - cl], [8, y + cl]], "bd-wire pl-thin");
      fibre(x0, x1, y, a, cl);
      const L = x1 - x0;
      if (c.m === "step") { K.line([[x0, y], [x1, y]], "pl-line pl-thin s2"); K.line(zig(x0, x1, y, a, 5), "pl-line pl-thin s2"); K.line(zig(x0, x1, y, a, 9, true), "pl-line pl-thin s2"); } else if (c.m === "graded") [0, 0.55, 0.95].forEach((q, i) => K.line(D.linspace(0, 1, 160).map((u) => [x0 + u * L, y + (i === 1 ? -1 : 1) * q * a * sin(3 * Math.PI * u)]), "pl-line pl-thin s2")); else K.line([[x0, y], [x1, y]], "pl-line s2");
    } else if (c.kind === "na") {
      // the steepest guided ray: outside the angle theta_max, inside 90 - theta_c, at the boundary theta_c
      const x0 = 150, y = H * 0.55, a = 74, x1 = w - 4, xb = x0 + 138;
      fibre(x0, x1, y, a, a + 34); K.line([[x0, y - a - 34], [x0, y + a + 34]], "pl-line pl-thin sd");
      [y - a, y + a].forEach((v) => K.line([[x0, v], [x1, v]], "pl-line pl-thin s1"));
      K.line([[8, y], [x1, y]], "pl-line pl-thin sd pl-dash"); K.line([[xb, y - a - 26], [xb, y - a + 62]], "pl-line pl-thin sd pl-dash");
      const ti = Math.atan2(a, xb - x0), to = 40 * RAD, sx = x0 - 142 * cos(to), sy = y + 142 * sin(to);
      K.arrow(sx, sy, x0, y, 2); K.arrow(x0, y, xb, y - a, 2); K.arrow(xb, y - a, x1 - 6, y - a + (x1 - 6 - xb) * Math.tan(ti), 2);
      K.line(D.linspace(0, to, 14).map((q) => [x0 - 74 * cos(q), y + 74 * sin(q)]), "pl-line pl-thin s4"); C.label(x0 - 82, y + 24, "$\\theta_{\\max}$", "r", "c4");
      K.line(D.linspace(0, ti, 14).map((q) => [x0 + 62 * cos(q), y - 62 * sin(q)]), "pl-line pl-thin s4"); C.label(x0 + 58, y + 18, "$90^\\circ - \\theta_c$", "l", "c4");
      K.line(D.linspace(0, Math.PI / 2 - ti, 14).map((q) => [xb - 34 * sin(q), y - a + 34 * cos(q)]), "pl-line pl-thin s4"); C.label(xb - 29, y - a + 48, "$\\theta_c$", "c", "c4");
      C.label(8, y - a - 30, "air", "l", "dim"); C.label(x1 - 4, y - a - 5, "cladding $n_2$", "br", "dim"); C.label(x1 - 4, y + a - 4, "core $n_1$", "br", "c1");
    } else if (c.kind === "modal") {
      // the shortest and the longest path; one zigzag is drawn as a triangle
      const x0 = 6, x1 = w - 6, y = 74, a = 48; fibre(x0, x1, y, a, a + 18);
      K.line([[x0, y], [x1, y]], "pl-line s1"); K.line(zig(x0, x1, y, a, 4, true), "pl-line s2");
      C.label(x0 + 200, y + a + 20, "one part of the long path", "t", "dim");
      const X = 70, Y = 296, b = 250, hh = 96;
      K.line([[X, Y], [X + b, Y]], "pl-line s1"); K.line([[X, Y], [X + b, Y - hh]], "pl-line s2"); K.line([[X + b, Y], [X + b, Y - hh]], "pl-line pl-thin sd pl-dash");
      const t = Math.atan2(hh, b); K.line(D.linspace(0, Math.PI / 2 - t, 14).map((q) => [X + b - 36 * sin(q), Y - hh + 36 * cos(q)]), "pl-line pl-thin s4");
      C.label(X + b - 24, Y - hh + 40, "$\\theta_c$", "tr", "c4"); C.label(X + b / 2, Y + 6, "$x$", "t", "c1"); C.label(X + b / 2 - 10, Y - hh / 2 - 8, "$x/\\sin\\theta_c$", "br", "c2");
    } else if (c.kind === "opgw") {
      const g = H - 8, k = 92; K.line([[0, g], [w, g]], "bd-wire pl-thin");
      K.pylon(k, g, H - 26);
      [[0, 1, "s2"], [-0.16, 0.82, ""], [0.16, 0.82, ""], [-0.22, 0.62, ""], [0.22, 0.62, ""]].forEach(([dx, q, cls]) => { const hh = H - 26, y = g - hh * q, x = k + dx * hh; K.line(D.linspace(0, 1, 20).map((u) => [x + u * (200 - x), y + 12 * u * (2 - u)]), cls ? "pl-line " + cls : "bd-wire pl-thin"); K.line(D.linspace(0, 1, 20).map((u) => [x - u * x, y + 12 * u * (2 - u)]), cls ? "pl-line " + cls : "bd-wire pl-thin"); });
      // the cross-section of the earth wire: a tube with fibres inside a ring of steel wires clad with aluminium
      const x = w - 104, y = 122, r = 25;
      for (let i = 0; i < 9; i++) { const a = TAU * i / 9; K.dot(x + 68 * cos(a), y + 68 * sin(a), 22, "fd", "opacity:.4"); K.dot(x + 68 * cos(a), y + 68 * sin(a), 22, "pl-line pl-thin sd", "fill:none"); }
      K.dot(x, y, 42, "pl-line s0", "fill:var(--bg)"); [[0, 0], [1, 0], [-1, 0], [0.5, 0.87], [-0.5, 0.87], [0.5, -0.87], [-0.5, -0.87]].forEach(([a, b]) => K.dot(x + a * r * 0.86, y + b * r * 0.86, 7, "f1"));
      C.label(x, y + 96, "wires", "t", "dim"); C.label(x, y + 126, "fibres in a tube", "t", "c1");
    } else if (c.kind === "tip") {
      // the 45-degree tip of a glass rod: the light comes back in air; done = false draws no path behind the tip
      const x = w * 0.5, y = 10, b = 44, yt = H - 76;
      if (c.oil) { K.rect(0, H * 0.4, w, H * 0.6, "f2", "opacity:.18"); }
      K.add("path", { d: "M" + (x - b) + "," + y + " L" + (x - b) + "," + yt + " L" + x + "," + (yt + b) + " L" + (x + b) + "," + yt + " L" + (x + b) + "," + y + "Z", class: "f1", style: "fill-opacity:.25;stroke:var(--c1);stroke-width:2" });
      const q = yt + b / 2; K.arrow(x - b / 2, y - 6, x - b / 2, q, 2);
      if (c.done) { if (c.oil) K.arrow(x - b / 2, q, x - b / 2 - 6, H - 4, 2); else { K.arrow(x - b / 2, q, x + b / 2, q, 2); K.arrow(x + b / 2, q, x + b / 2, y - 6, 2); } }
      C.label(x + b + 10, H * 0.4 + (c.oil ? 24 : 0), c.oil ? "oil" : "air", "l", c.oil ? "c2" : "dim"); if (c.name) C.label(4, 20, c.name, "l");
    }
    return null;
  };

  /* 5. small pictures of places. cfg: { kind, w, h, label, bare: true = the place without the medium (for a practice) } */
  W.medium = function (host, c) {
    const C = App.canvas(host, c.w, c.h), K = kit(C), w = c.w, g = c.h - 8, H = c.h;
    const flat = () => K.line([[0, g], [w, g]], "bd-wire pl-thin");
    const car = (x) => { K.add("path", { d: "M" + (x - 26) + "," + (g - 6) + " v-10 h12 l8,-11 h16 l8,11 h10 v10Z", class: "bd-box", style: "stroke:var(--axis)" }); K.dot(x - 13, g - 5, 5, "f0"); K.dot(x + 16, g - 5, 5, "f0"); };
    if (c.kind === "radio") { flat(); if (!c.bare) { K.mast(w / 2, g, H - 22); K.waves(w / 2, g - H + 22, 1, 4, 18); K.waves(w / 2, g - H + 22, -1, 4, 18); } car(70); K.house(w - 60, g, 0.9); K.house(w - 118, g, 0.9); car(140); }
    if (c.kind === "hop") { flat(); [40, w - 40].forEach((x, i) => { K.line([[x - 8, g], [x, g - H + 30], [x + 8, g]]); K.line(D.linspace(-1, 1, 15).map((q) => [x + (i ? -1 : 1) * (8 - 8 * (1 - q * q) + 4), g - H + 34 + 15 * q]), "bd-wire", "stroke-width:5"); }); K.arrow(66, g - H + 34, w - 68, g - H + 34, 2); if (c.label) C.label(w / 2, g - 6, c.label, "b", "c1"); }
    if (c.kind === "sea") { K.line(D.linspace(0, w, 160).map((x) => [x, g - 3 + 3 * sin(x / 7)]), "pl-line pl-thin s1"); K.ship(w * 0.3, g - 2, 0.9); if (!c.bare) { K.sat(w * 0.72, 22, 0.8); K.arrow(w * 0.72 - 24, 38, w * 0.36, g - 34, 2, true); } if (c.label) C.label(w * 0.62, g - 14, c.label, "bl", "c1"); }
    if (c.kind === "island") { K.line(D.linspace(0, w, 160).map((x) => [x, g - 3 + 3 * sin(x / 7)]), "pl-line pl-thin s1"); K.hill(w * 0.3, g - 4, w * 0.4, H * 0.3); K.house(w * 0.3, g - 4 - H * 0.28, 0.8); if (!c.bare) { K.sat(w * 0.76, 20, 0.8); K.arrow(w * 0.76 - 26, 34, w * 0.3 + 26, g - H * 0.36, 2, true); } }
    if (c.kind === "roofs") { flat(); [[36, 0.62], [w - 36, 0.62]].forEach(([x, q]) => K.rect(x - 22, g - H * q, 44, H * q, "bd-box", "stroke:var(--axis)")); if (!c.bare) { [36, w - 36].forEach((x, i) => K.line(D.linspace(-1, 1, 15).map((q) => [x + (i ? -1 : 1) * (26 + 8 * q * q), g - H * 0.62 - 6 + 11 * q]), "bd-wire", "stroke-width:4")); K.arrow(76, g - H * 0.62 - 6, w - 78, g - H * 0.62 - 6, 2); } }
    if (c.kind === "cable") { flat(); K.house(40, g, 1.1); K.house(w - 40, g, 1.1); if (!c.bare) K.line([[40, g], [40, g + 5], [w - 40, g + 5], [w - 40, g]], "pl-line s1"); if (c.label) C.label(w / 2, g - 4, c.label, "b", "c1"); }
    if (c.kind === "undersea") { K.rect(0, H * 0.36, w, H * 0.64, "f1", "opacity:.12"); K.line(D.linspace(0, w, 160).map((x) => [x, H * 0.36 + 2.5 * sin(x / 7)]), "pl-line pl-thin s1"); const bed = D.linspace(0, 1, 60).map((u) => [u * w, H * 0.24 + (H * 0.66) * Math.pow(sin(Math.PI * Math.min(1, Math.max(0, u))), 0.35)]); K.line(bed, "bd-wire pl-thin"); K.line(bed.map(([x, y]) => [x, y - 5]), "pl-line s2"); if (c.label) C.label(w / 2, H * 0.58, c.label, "c", "c1"); }
    if (c.kind === "wind") {
      const s = H * 0.42; K.rect(0, s, w, H - s, "f1", "opacity:.12"); K.line(D.linspace(0, w, 160).map((x) => [x, s + 2.5 * sin(x / 7)]), "pl-line pl-thin s1");
      const bed = [[0, s - 14], [36, s - 12], [70, s + 18], [130, H - 24], [w, H - 10]]; K.line(bed, "bd-wire pl-thin"); K.line([[30, s - 17], [68, s + 12], [130, H - 30], [w - 34, H - 17]], "pl-line s2"); K.house(26, s - 13, 0.8);
      [w - 150, w - 92, w - 34].forEach((x, i) => { const y = s - 52; K.line([[x, H - 14], [x, y]], "bd-wire"); [0, 1, 2].forEach((k) => { const a = k * TAU / 3 + 0.4 + i * 0.5; K.line([[x, y], [x + 25 * sin(a), y - 25 * cos(a)]], "bd-wire pl-thin"); }); });
      if (c.label) C.label(w * 0.42, H - 40, c.label, "b", "c1");
    }
    if (c.kind === "hills") { flat(); K.hill(w * 0.33, g, w * 0.4, H * 0.72); K.hill(w * 0.6, g, w * 0.36, H * 0.52); K.house(w - 34, g, 0.9); K.house(w - 86, g, 0.9); K.house(28, g, 0.9); if (c.label) C.label(w * 0.46, g - 6, c.label, "b", "c1"); }
    if (c.kind === "grid") { flat(); [60, w / 2, w - 60].forEach((x) => K.pylon(x, g, H - 20)); [0.62, 0.82, 1].forEach((q) => { const xs = [60, w / 2, w - 60], hh = H - 20; for (let i = 0; i < 2; i++) K.line(D.linspace(0, 1, 20).map((u) => [xs[i] + u * (xs[i + 1] - xs[i]), g - hh * q + 34 * u * (1 - u)]), q === 1 ? (c.opgw ? "pl-line s2" : "pl-line pl-thin s1") : "bd-wire pl-thin"); }); if (c.label) C.label(w * 0.31, g - 2, c.label, "b", "c1"); }
    if (c.kind === "points") { [[0.06, 0.3], [0.15, 0.75], [0.24, 0.2], [0.33, 0.6], [0.44, 0.16], [0.6, 0.8], [0.67, 0.3], [0.78, 0.66], [0.88, 0.2], [0.94, 0.62], [0.42, 0.86]].forEach(([x, y]) => K.dot(x * w, y * H, 6, "f1")); K.rect(w * 0.52 - 12, H * 0.46 - 12, 24, 24, "f2"); if (c.waves) [1, -1].forEach((s) => K.waves(w * 0.52, H * 0.46, s, 4, 22)); }
    if (c.kind === "sky") { flat(); K.sat(w * 0.5, 26, 0.9); K.add("path", { d: "M" + w * 0.5 + ",50 L" + w * 0.14 + "," + g + " L" + w * 0.86 + "," + g + "Z", class: "f2", style: "fill-opacity:.14" }); [0.22, 0.5, 0.78].forEach((q) => K.house(q * w, g, 0.8)); }
    if (c.kind === "warm") {
      flat(); K.dish(110, g, 1.5, 35); K.arrow(210, 16, 146, g - 84, 1); C.label(222, 14, "sky: cold", "l", "c1");
      K.hill(w - 60, g, 220, 70); K.dish(w - 170, g, 1.5, 90); K.arrow(w - 84, g - 42, w - 132, g - 42, 2); C.label(w - 6, g - 74, "ground: warm", "br", "c2"); C.label(110, g - 104, "150 K", "r", "c1");
    }
    if (c.kind === "call") {
      flat(); K.hill(w * 0.3, g, w * 0.5, 70); const x = w * 0.3, y = g - 70; K.rect(x - 7, y - 26, 14, 24, "bd-box", "stroke:var(--c2)"); K.line([[x + 4, y - 26], [x + 4, y - 40]], "pl-line s2");
      K.sat(w * 0.52, 88, 0.6); K.sat(w * 0.88, 20, 0.9); K.arrow(x + 12, y - 42, w * 0.52 - 22, 104, 2, true); K.arrow(x + 20, y - 34, w * 0.88 - 36, 38, 2, true);
      C.label(w * 0.52 - 36, 84, "LEO", "r"); C.label(w * 0.88 - 48, 16, "GEO", "r"); C.label(x + 20, y - 8, "2 W", "l", "c2");
    }
    if (c.kind === "town") { flat(); [[40, 40], [84, 62], [132, 30], [w - 132, 34], [w - 84, 58], [w - 40, 44]].forEach(([x, hh]) => K.rect(x - 16, g - hh * H / 96, 32, hh * H / 96, "bd-box", "stroke:var(--axis)")); if (c.label) C.label(w / 2, g - 4, c.label, "b", "c1"); }
    return null;
  };

  /* 6. three orbits side by side, each one drawn to its own scale, with the turning earth, a city and the visible
     area; 1 s = 20 min for all of them. The start angles show the LEO satellite before it passes the city. */
  W.orbits = function (host, cfg) {
    const K = 1200, Tearth = 86164, S = 280, gap = (App.BW - 3 * 340) / 2;
    const row = h("div", { style: { display: "flex", gap: gap + "px" } }); host.appendChild(row);
    const parts = [["LEO", 550, "2"], ["MEO", 20200, "4"], ["GEO", 35786, "1"]].map(([name, hk, k]) => {
      const col = h("div", { style: { width: "340px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" } }); row.appendChild(col);
      const C = App.canvas(col, S, S), cx = S / 2, cy = S / 2, Rp = S / 2 - 12, r = R + hk, T = period(hk), Re = R * Rp / r, psi = acos(R / r);
      C.add(sv("circle", { cx, cy, r: Rp, class: "pl-line pl-thin sd pl-dash" }));
      C.add(sv("circle", { cx, cy, r: Re, class: "pl-dot f3 s3" })).style.fillOpacity = "0.35";
      const vis = C.add(sv("path", { class: "pl-line s2" })); vis.style.strokeWidth = "8";
      const rays = [0, 1].map(() => C.add(sv("line", { class: "pl-line pl-thin s2 pl-dash" })));
      const city = C.add(sv("circle", { r: 7, class: "f0" })), sat = C.add(sv("rect", { width: 18, height: 18, rx: 3, class: "pl-dot f1 s1" }));
      const P = (a, rad) => [cx + rad * cos(a), cy - rad * sin(a)];
      col.append(h("div", { style: { textAlign: "center" }, html: "<b class='c" + k + "'>" + name + ", " + big(hk) + "\u00a0km</b><br>one round in " + (T < 7200 ? fix(T / 60, 0) + "\u00a0min" : fix(T / 3600, 1) + "\u00a0h") + "<br>" + fix(TAU * r / T, 1) + "\u00a0km/s, sees " + fix(50 * hk / r, 0) + "%" }));
      return (t) => {
        const a = 0.9 + TAU * t / T, b = 0.9 + TAU * t / Tearth, s = P(a, Rp), q = P(b, Re), arc = D.linspace(a - psi, a + psi, 61).map((v) => P(v, Re));
        sat.setAttribute("x", s[0] - 9); sat.setAttribute("y", s[1] - 9); city.setAttribute("cx", q[0]); city.setAttribute("cy", q[1]);
        vis.setAttribute("d", pts(arc));
        [arc[0], arc[60]].forEach((p, i) => { const o = { x1: s[0], y1: s[1], x2: p[0], y2: p[1] }; Object.keys(o).forEach((n) => rays[i].setAttribute(n, o[n])); });
      };
    });
    // the picture of the slides: 2 h after all three were above the city
    let t = 7200;
    const draw = () => parts.forEach((f) => f(t));
    const loop = App.anim.loop((tt, dt) => { t += dt * K; draw(); });
    const btn = ui.button("Pause", () => { if (loop.running) { loop.stop(); btn.textContent = "Play"; } else { loop.start(); btn.textContent = "Pause"; } });
    host.append(ui.row(btn));
    draw();
    return { onShow: () => { if (btn.textContent === "Pause") loop.start(); }, onHide: () => loop.stop() };
  };

  /* 7. a ray entering a step-index fibre from air: guided inside the acceptance cone, leaking outside it */
  W.fibreRay = function (host, cfg) {
    const FIB = { mm: [1.475, 1.46], sm: [1.468, 1.463] };
    const C = App.canvas(host, App.BW, 270);
    const X0 = 200, X1 = App.BW - 10, yc = 140, a = 26, cl = 74;
    C.add(sv("rect", { x: X0, y: yc - cl, width: X1 - X0, height: 2 * cl, class: "pl-area fd" }));
    C.add(sv("rect", { x: X0, y: yc - a, width: X1 - X0, height: 2 * a, class: "pl-area f1" }));
    [yc - a, yc + a].forEach((y) => C.add(sv("line", { x1: X0, y1: y, x2: X1, y2: y, class: "pl-line pl-thin s1" })));
    [yc - cl, yc + cl].forEach((y) => C.add(sv("line", { x1: X0, y1: y, x2: X1, y2: y, class: "pl-line pl-thin sd" })));
    C.add(sv("line", { x1: X0, y1: yc - cl, x2: X0, y2: yc + cl, class: "pl-line pl-thin sd" }));
    C.add(sv("line", { x1: 20, y1: yc, x2: X1, y2: yc, class: "pl-grid" }));
    C.label(X1 - 8, yc - cl - 4, "cladding", "br", "dim");
    C.label(X1 - 8, yc + cl + 4, "core: blue", "tr", "c1");
    C.label(24, yc - cl - 4, "air", "bl", "dim");
    const cone = C.add(sv("g")), g = C.add(sv("g"));
    const read = ui.read("");
    const seg = ui.seg([["mm", "$n_1$ = 1.475, $n_2$ = 1.460"], ["sm", "$n_1$ = 1.468, $n_2$ = 1.463"]], cfg.fibre || "mm", () => draw());
    const sT = ui.slider("angle in the air:", { min: 0, max: 30, step: 0.5, value: cfg.th == null ? 10 : cfg.th, fmt: (v) => fix(v, 1) + "°", w: 240 }, () => draw());
    function draw() {
      const [n1, n2] = FIB[seg.get()], th = sT.get() * RAD;
      const NA = sqrt(n1 * n1 - n2 * n2), tmax = asin(NA), tc = asin(n2 / n1);
      cone.replaceChildren(); g.replaceChildren();
      cone.appendChild(sv("path", { d: "M" + X0 + "," + yc + " L" + (X0 - 170 * cos(tmax)) + "," + (yc - 170 * sin(tmax)) + " L" + (X0 - 170 * cos(tmax)) + "," + (yc + 170 * sin(tmax)) + "Z", class: "pl-area f3" }));
      [1, -1].forEach((s) => cone.appendChild(sv("line", { x1: X0, y1: yc, x2: X0 - 170 * cos(tmax), y2: yc - s * 170 * sin(tmax), class: "pl-line pl-thin s3 pl-dash" })));
      // incoming ray from the upper left, refracted at the end face
      g.appendChild(sv("line", { x1: X0 - 170 * cos(th), y1: yc - 170 * sin(th), x2: X0, y2: yc, class: "pl-line s2" }));
      const ti = asin(sin(th) / n1), phi = Math.PI / 2 - ti;
      // reflection factor at the core boundary (unpolarized light)
      let Rf = 1, phi2 = 0;
      if (phi < tc) {
        phi2 = asin(n1 * sin(phi) / n2);
        const c1 = cos(phi), c2 = cos(phi2);
        const rs = (n1 * c1 - n2 * c2) / (n1 * c1 + n2 * c2), rp = (n2 * c1 - n1 * c2) / (n2 * c1 + n1 * c2);
        Rf = (rs * rs + rp * rp) / 2;
      }
      let x = X0, y = yc, dir = 1, power = 1, n = 0;
      while (x < X1 && n < 40) {
        const yb = dir > 0 ? yc + a : yc - a;
        let xn = ti < 1e-6 ? X1 : x + Math.abs(yb - y) / Math.tan(ti), yn = yb;
        if (xn > X1) { yn = y + dir * (X1 - x) * Math.tan(ti); xn = X1; }
        const seg1 = g.appendChild(sv("line", { x1: x, y1: y, x2: xn, y2: yn, class: "pl-line s2" }));
        seg1.style.opacity = Math.max(0.12, power).toFixed(2);
        if (xn >= X1) break;
        if (Rf < 1) {
          // the part that leaves the core crosses the cladding
          const dx = (cl - a) * Math.tan(phi2), out = g.appendChild(sv("line", { x1: xn, y1: yn, x2: Math.min(X1, xn + dx), y2: yn + dir * (cl - a) * Math.min(1, (X1 - xn) / Math.max(dx, 1e-6)), class: "pl-line pl-thin s5" }));
          out.style.opacity = Math.max(0.15, power * (1 - Rf)).toFixed(2);
          power *= Rf;
        }
        x = xn; y = yn; dir = -dir; n++;
      }
      const deg = (v) => fix(v / RAD, 1) + "°";
      read.set("limit " + deg(tmax) + ". At the boundary: " + deg(phi) + (phi >= tc ? ", more than $\\theta_c$ = " + deg(tc) + ": <b class='c3'>guided</b>" : ", less than $\\theta_c$ = " + deg(tc) + ": <b class='c5'>" + fix(100 * (1 - Rf), 0) + "% leaves</b> at each reflection"));
    }
    host.append(ui.row(seg, sT), ui.row(read));
    draw();
    return null;
  };

  /* 8. pulses of the bits 1011 before and after a length L of fibre; Gaussian spreading with FWHM = delta t */
  W.dispersion = function (host, cfg) {
    // spread of 1 km: step index n1 = 1.480, n2 = 1.460; graded index (type OM3); single mode at 1550 nm, 17 ps/(nm km) x 0.1 nm
    const MODES = { step: [67.58e-9, "step-index"], graded: [0.3e-9, "graded-index"], smf: [1.7e-12, "single-mode"] };
    // values on the series 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8 for each decade from 10^e0 to 10^e1
    const series = (e0, e1) => { const o = []; for (let e = e0; e < e1; e++) [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8].forEach((m) => o.push(+(m * Math.pow(10, e)).toPrecision(2))); o.push(Math.pow(10, e1)); return o; };
    const Phi = (x) => 0.5 * D.erfc(-x / Math.SQRT2);
    const bits = [1, 0, 1, 1], X = 6;
    const mk = (hh, lab, ticks) => {
      const P = App.plot(host, { w: App.BW, h: hh, x: [0, X], y: [-0.08, 1.2], xticks: D.linspace(0, X, X + 1).map((v) => [v, ""]), yticks: [], yaxisLine: false, grid: true, pad: { l: 130, r: 40, t: 8, b: 10 } });
      P.labelPx(118, P.Y(0.5), lab, "r");
      return P;
    };
    const Pin = mk(88, "sent"), Pout = mk(112, "received");
    bits.forEach((b, k) => Pin.label(k + 1.5, 0.5, String(b), "c", "c1"));
    const xs = D.linspace(0, X, 601);
    Pin.line(xs, xs.map((t) => { const k = Math.floor(t - 1); return k >= 0 && k < 4 ? bits[k] : 0; }), "s1");
    Pout.hline(0.5, "sd pl-dash");
    const out = Pout.line(xs, xs, "s2");
    const read = ui.read("");
    const seg = ui.seg(Object.keys(MODES).map((k) => [k, MODES[k][1]]), cfg.mode || "step", () => draw());
    const LS = series(-1, 2), RS = series(6, 11);
    const sL = ui.slider("$\\ell$ =", { min: 0, max: LS.length - 1, step: 1, value: LS.indexOf(cfg.L || 1), fmt: (i) => short(LS[i]) + " km", w: 110 }, () => draw());
    const rate = (v) => (v >= 1e9 ? short(v / 1e9) + " Gb/s" : short(v / 1e6) + " Mb/s");
    const sR = ui.slider("$R_b$ =", { min: 0, max: RS.length - 1, step: 1, value: RS.indexOf((cfg.R || 5) * 1e6), fmt: (i) => rate(RS[i]), w: 110 }, () => draw());
    const tstr = (s) => (s >= 1e-6 ? fix(s * 1e6, 2) + " µs" : s >= 1e-9 ? fix(s * 1e9, s >= 1e-7 ? 0 : 1) + " ns" : fix(s * 1e12, 1) + " ps");
    function draw() {
      const L = LS[sL.get()], Rb = RS[sR.get()], dt = MODES[seg.get()][0] * L, Tb = 1 / Rb;
      const sig = Math.max(dt / Tb / 2.355, 0.01);
      const ys = xs.map((t) => bits.reduce((s, b, k) => s + b * (Phi((t - k - 1) / sig) - Phi((t - k - 2) / sig)), 0));
      Pout.set(out, xs, ys.map((v) => Math.min(1.15, v)));
      read.set("spread $\\Delta t$ = <b>" + tstr(dt) + "</b>, time of a bit " + tstr(Tb) + ": the spread is " + (dt / Tb < 0.01 ? "less than 1% of a bit" : dt / Tb > 10 ? "longer than 10 bits" : fix(100 * dt / Tb, 0) + "% of a bit"));
    }
    host.append(ui.row(seg, sL, sR), ui.row(read));
    draw();
    return null;
  };

  /* 9. attenuation of silica fibre against the wavelength */
  W.lossSpectrum = function (host, cfg) {
    const P = App.plot(host, { w: App.BW, h: cfg.h || 340, x: [780, 1700], y: [0, 2.95], xticks: [800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600], yticks: [0, 0.5, 1, 1.5, 2, 2.5], grid: true, xlabel: "nm", xlabelAnchor: "bl", ylabel: "$\\alpha$ (dB/km)", pad: { l: 60, r: 66, t: 34, b: 42 } });
    [[830, 870, "850 nm", 850, 0.6, "c"], [1290, 1330, "1310 nm", 1310, 2.55, "b"], [1530, 1570, "1550 nm", 1550, 2.55, "b"]].forEach(([a, b, n, x, y, an]) => { P.area([a, b], [2.5, 2.5], "f1", 0); P.label(x, y, n, an, "c1"); });
    const xs = D.linspace(780, 1700, 921);
    P.line(xs, xs.map((x) => ray(x / 1000)), "sd pl-thin pl-dash");
    P.line(xs, xs.map((x) => ir(x / 1000)), "sd pl-thin pl-dash");
    P.label(1000, 1.12, "scattering in the glass", "bl", "dim");
    P.label(1385, 0.68, "water", "b", "dim");
    P.label(1580, 0.95, "glass absorbs", "l", "dim");
    P.line(xs, xs.map(loss), "s2");
    const g = P.layer();
    const read = ui.read("");
    const sL = ui.slider("$\\lambda$ =", { min: 780, max: 1700, step: 5, value: cfg.lam || 1550, digits: 0, unit: "nm", w: 360 }, () => draw());
    function draw() {
      const nm = sL.get(), a = loss(nm);
      P.clear(g);
      P.seg(nm, 0, nm, 2.5, "pl-thin s3 pl-dash", g);
      P.dot(nm, a, "f3 s3", 8, g);
      read.set("$\\alpha$ = <b>" + fix(a, 2) + " dB/km</b>. After 50 km: " + fix(50 * a, 0) + " dB");
    }
    host.append(ui.row(sL, read));
    draw();
    return null;
  };
})();
