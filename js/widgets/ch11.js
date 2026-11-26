/* ============================================================
   widgets/ch11.js - Chapter 11: Radio Wave Propagation
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const lg = Math.log10;
  // a number with d decimals and a true minus sign (no "−0.0")
  const fix = (v, d) => { const s = v.toFixed(d); return +s === 0 ? s.replace("-", "") : s.replace("-", "−"); };
  const pair = (host) => { const el = h("div", { style: { display: "flex", gap: "16px" } }); host.appendChild(el); return el; };
  // one decimal only when it is needed
  const short = (v) => fix(v, Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1);
  const pts = (a) => a.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("");
  // an arrow in SVG pixels: a line and a head of the same colour (cls "s1" ... "s5")
  const arrow = (g, c) => {
    const ln = g.appendChild(sv("line", { class: "pl-line s" + c })), hd = g.appendChild(sv("path", { class: "f" + c }));
    return {
      set(x1, y1, x2, y2) {
        const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), k = Math.min(16, L * 0.6);
        const xe = x2 - k * Math.cos(a), ye = y2 - k * Math.sin(a), s = Math.sin(a) * 8, co = Math.cos(a) * 8;
        ln.setAttribute("x1", x1); ln.setAttribute("y1", y1); ln.setAttribute("x2", xe); ln.setAttribute("y2", ye);
        hd.setAttribute("d", L < 2 ? "" : "M" + x2 + "," + y2 + "L" + (xe + s) + "," + (ye - co) + "L" + (xe - s) + "," + (ye + co) + "Z");
      },
    };
  };
  // distances in km on the series 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8 for each decade from 10^e0 to 10^e1;
  // a distance slider moves through the index of this list
  const series = (e0, e1) => { const o = []; for (let e = e0; e < e1; e++) [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8].forEach((m) => o.push(+(m * Math.pow(10, e)).toPrecision(2))); o.push(Math.pow(10, e1)); return o; };
  const kmText = (d) => (d < 1 ? fix(d * 1000, 0) + " m" : short(d) + " km");

  /* 1. radiation patterns: isotropic, half-wave dipole and a directional antenna cos^n with G = 2(n + 1) */
  W.pattern = function (host, cfg) {
    const row = pair(host), S = 420, cx = S / 2, cy = S / 2, R = 190;
    const C = App.canvas(row, S, S);
    C.add(sv("line", { x1: cx - R - 10, y1: cy, x2: cx + R + 10, y2: cy, class: "pl-grid" }));
    C.add(sv("line", { x1: cx, y1: cy - R - 10, x2: cx, y2: cy + R + 10, class: "pl-grid" }));
    const iso = C.add(sv("circle", { cx, cy, class: "pl-line pl-thin sd pl-dash" }));
    const area = C.add(sv("path", { class: "pl-area f1" })), line = C.add(sv("path", { class: "pl-line s1" }));
    const bw = C.add(sv("g")), ant = C.add(sv("g"));
    // vertical half-wave dipole: t is measured from the horizontal, so the angle from the wire has the cosine sin(t)
    const dip = (t) => { const c = Math.cos(t); return Math.abs(c) < 1e-9 ? 0 : Math.pow(Math.cos(Math.PI / 2 * Math.sin(t)) / c, 2); };
    // half-power beamwidth of the dipole, found once
    let dipBW = 0;
    for (let a = 0; a < 90; a += 0.01) if (dip(a * RAD) < 0.5) { dipBW = 2 * a; break; }
    const col = h("div", { style: { display: "flex", flexDirection: "column", gap: "16px", justifyContent: "center" } });
    row.appendChild(col);
    const seg = ui.seg([["iso", "Isotropic"], ["dipole", "Dipole"], ["dir", "Directional"]], cfg.mode || "dir", () => draw());
    const sG = ui.slider("$G$ =", { min: 5, max: 30, step: 0.5, value: cfg.g == null ? 15 : cfg.g, digits: 1, unit: "dBi", w: 240 }, () => draw());
    const r1 = ui.read(""), r2 = ui.read("");
    col.append(ui.row(seg), ui.row(sG), ui.row(r1), ui.row(r2));
    function draw() {
      const mode = seg.get();
      let G, P, hp;
      if (mode === "iso") { G = 1; P = () => 1; hp = 0; }
      else if (mode === "dipole") { G = 1.641; P = dip; hp = dipBW; }
      else { G = Math.pow(10, sG.get() / 10); const n = G / 2 - 1; P = (t) => (Math.cos(t) > 0 ? Math.pow(Math.cos(t), n) : 0); hp = 2 * Math.acos(Math.pow(0.5, 1 / n)) / RAD; }
      // the gain slider belongs to the directional antenna only
      sG.el.style.visibility = mode === "dir" ? "" : "hidden";
      const p = [];
      for (let i = 0; i <= 1440; i++) { const t = i / 1440 * TAU, r = R * P(t); p.push([cx + r * Math.cos(t), cy - r * Math.sin(t)]); }
      const d = pts(p) + "Z";
      area.setAttribute("d", d); line.setAttribute("d", d);
      iso.setAttribute("r", R / G); iso.style.display = mode === "iso" ? "none" : "";
      bw.replaceChildren(); ant.replaceChildren();
      if (hp) [1, -1].forEach((s) => bw.appendChild(sv("line", { x1: cx, y1: cy, x2: cx + R * Math.cos(s * hp / 2 * RAD), y2: cy - R * Math.sin(s * hp / 2 * RAD), class: "pl-line pl-thin s2 pl-dash" })));
      if (mode === "dipole") [[-46, -5], [5, 46]].forEach(([a, b]) => ant.appendChild(sv("line", { x1: cx, y1: cy + a, x2: cx, y2: cy + b, class: "pl-line sx" })));
      else if (mode === "dir") ant.appendChild(sv("path", { d: "M" + (cx - 14) + "," + (cy - 30) + "Q" + (cx + 16) + "," + cy + " " + (cx - 14) + "," + (cy + 30), class: "pl-line sx" }));
      ant.appendChild(sv("circle", { cx, cy, r: 6, class: "pl-dot fd sx" }));
      r1.set(mode === "dir" ? "as a power ratio: $G$ = <b>" + fix(G, G >= 100 ? 0 : 1) + "</b>" : "$G$ = <b>" + fix(10 * lg(G), mode === "dipole" ? 2 : 0) + " dBi</b> = " + fix(G, 2));
      r2.set(hp ? "half-power beamwidth: <b>" + fix(hp, 1) + "°</b>" : "the same power in every direction");
    }
    draw();
    return null;
  };

  /* 2. free-space path loss against distance (log scale) at four frequencies; the buttons are the legend */
  W.fspl = function (host, cfg) {
    const FS = [[900, "900 MHz"], [2400, "2.4 GHz"], [5800, "5.8 GHz"], [28000, "28 GHz"]];
    const P = App.plot(host, { w: App.BW, h: 320, x: [-1, 2], y: [60, 170], xticks: [[-1, "0.1"], [0, "1"], [1, "10"], [2, "100"]], yticks: [60, 80, 100, 120, 140, 160], grid: true, xlabel: "$d$ (km)", ylabel: "$L_{fs}$ (dB)", pad: { l: 90, r: 40, t: 34, b: 44 } });
    const gm = P.layer();
    for (let e = -1; e < 2; e++) for (let k = 2; k <= 9; k++) { const x = e + lg(k); gm.appendChild(sv("line", { x1: P.X(x), y1: P.Y(60), x2: P.X(x), y2: P.Y(170), class: "pl-grid", opacity: 0.5 })); }
    const L = (f, x) => 32.44 + 20 * lg(f) + 20 * x;
    const lines = FS.map(([f], i) => P.line([-1, 2], [L(f, -1), L(f, 2)], "s" + (i + 1) + " pl-thin"));
    const g = P.layer();
    const read = ui.read(""), read2 = ui.read("");
    const seg = ui.seg(FS, cfg.f || 2400, () => draw());
    Array.from(seg.el.children).forEach((b, i) => (b.style.boxShadow = "inset 0 -6px 0 var(--c" + (i + 1) + ")"));
    const DS = series(-1, 2);
    const sD = ui.slider("$d$ =", { min: 0, max: DS.length - 1, step: 1, value: DS.indexOf(cfg.d || 5), fmt: (i) => kmText(DS[i]), w: 300 }, () => draw());
    function draw() {
      const f = seg.get(), i = FS.findIndex((x) => x[0] === f), x = lg(DS[sD.get()]);
      lines.forEach((ln, j) => ln.setAttribute("class", "pl-line s" + (j + 1) + (j === i ? "" : " pl-thin")));
      P.clear(g);
      P.vline(x, "sd pl-dash", g);
      P.dot(x, L(f, x), "f" + (i + 1) + " s" + (i + 1), 8, g);
      const x2 = x + lg(2);
      if (x2 <= 2) P.dot(x2, L(f, x2), "fb s" + (i + 1), 7, g);
      read.set("$L_{fs}$ = <b>" + fix(L(f, x), 1) + " dB</b>");
      read2.set("at twice the distance: " + fix(L(f, x) + 20 * lg(2), 1) + " dB");
    }
    host.append(ui.row(seg, read), ui.row(sD, read2));
    draw();
    return null;
  };

  /* 3. link budget as a waterfall: Pt, cable, antenna, path loss, antenna, cable -> Pr, against the sensitivity */
  W.linkBudget = function (host, cfg) {
    const f = cfg.f || 5800, Pt = 20, Lt = 2, Lr = 2, Smin = -80;
    const P = App.plot(host, { w: App.BW, h: 320, x: [-0.6, 7.2], y: [-120, 60], xticks: [], yticks: [-120, -100, -80, -60, -40, -20, 0, 20, 40, 60], grid: true, ylabel: "dBm", pad: { l: 90, r: 20, t: 34, b: 44 } });
    ["$P_t$", "$L_t$", "$G_t$", "$L_{fs}$", "$G_r$", "$L_r$", "$P_r$"].forEach((n, i) => P.labelPx(P.X(i), P.Y(-120) + 6, n, "t"));
    P.seg(-0.6, Smin, 6.4, Smin, "s5 pl-thin pl-dash");
    P.label(6.45, Smin, "$S_{\\min}$", "l", "c5");
    const g = P.layer(), labs = [];
    const read = ui.read("");
    const sD = ui.slider("$d$ =", { min: 1, max: 40, step: 0.5, value: cfg.d || 12, digits: 1, unit: "km", w: 260 }, () => draw());
    const sG = ui.slider("$G_t = G_r$ =", { min: 10, max: 35, step: 0.5, value: cfg.g || 25, digits: 1, unit: "dBi", w: 220 }, () => draw());
    const bar = (i, a, b, cls) => {
      const y0 = Math.min(a, b), y1 = Math.max(a, b);
      g.appendChild(sv("rect", { x: P.X(i - 0.3), y: P.Y(y1), width: P.X(0.6) - P.X(0), height: Math.max(2, P.Y(y0) - P.Y(y1)), class: cls }));
    };
    function draw() {
      const d = sD.get(), G = sG.get(), Lp = 32.44 + 20 * lg(f) + 20 * lg(d);
      const steps = [Pt, -Lt, G, -Lp, G, -Lr];
      P.clear(g); labs.splice(0).forEach((n) => n.remove());
      let lev = -120, prev = 0;
      steps.forEach((s, i) => {
        const a = i ? prev : -120, b = i ? prev + s : s;
        bar(i, a, b, "pl-dot " + (i === 0 ? "f1 s1" : s > 0 ? "f3 s3" : "f2 s2"));
        if (i) g.appendChild(sv("line", { x1: P.X(i - 1 + 0.3), y1: P.Y(prev), x2: P.X(i - 0.3), y2: P.Y(prev), class: "pl-line pl-thin sd pl-dash" }));
        labs.push(P.label(i, Math.max(a, b), (i ? (s > 0 ? "+" : "−") : "") + short(Math.abs(s)), "b"));
        prev = b;
      });
      lev = prev;
      g.appendChild(sv("line", { x1: P.X(5.3), y1: P.Y(lev), x2: P.X(5.7), y2: P.Y(lev), class: "pl-line pl-thin sd pl-dash" }));
      const M = lev - Smin;
      if (M >= 0) { bar(6, -120, Smin, "pl-dot f1 s1"); bar(6, Smin, lev, "pl-dot f3 s3"); }
      else { bar(6, -120, lev, "pl-dot f1 s1"); bar(6, lev, Smin, "pl-dot fb s5"); }
      labs.push(P.label(6, Math.max(lev, Smin), fix(lev, 1), "b"));
      read.set("$L_{fs}$ = " + fix(Lp, 1) + " dB, $P_r$ = " + fix(lev, 1) + " dBm, margin <b>" + fix(M, 1) + " dB</b>" + (M < 0 ? ": the link fails" : ""));
    }
    host.append(ui.row(sD, sG), ui.row(read));
    draw();
    return null;
  };

  /* 4. the three propagation modes over the curved earth, with moving pulses */
  W.modes = function (host) {
    const C = App.canvas(host, App.BW, 420);
    const Re = 2600, cxE = 560, cyE = 360 + Re;
    const surf = (x, a) => [x, cyE - Math.sqrt((Re + (a || 0)) ** 2 - (x - cxE) ** 2)];
    const arc = (x0, x1, a, n) => { const o = []; for (let i = 0; i <= n; i++) o.push(surf(x0 + (x1 - x0) * i / n, a)); return o; };
    // ionosphere band and the earth
    const band = arc(-10, 1130, 250, 60).concat(arc(1130, -10, 300, 60));
    C.add(sv("path", { d: pts(band) + "Z", class: "pl-area f4" }));
    C.label(cxE, surf(cxE, 275)[1], "ionosphere", "c", "c4");
    C.add(sv("path", { d: pts(arc(-10, 1130, 0, 80).concat([[1130, 420], [-10, 420]])) + "Z", class: "pl-area f3" }));
    C.add(sv("path", { d: pts(arc(-10, 1130, 0, 80)), class: "pl-line pl-thin s3" }));
    const tower = (x, ht) => { const b = surf(x), t = [x, b[1] - ht]; C.add(sv("line", { x1: x, y1: b[1], x2: x, y2: t[1], class: "pl-line sx" })); C.add(sv("circle", { cx: x, cy: t[1], r: 6, class: "pl-dot fd sx" })); return t; };
    const tx = tower(110, 60), rxS = tower(430, 60), rxK = tower(1040, 50), rxG = surf(760);
    C.add(sv("rect", { x: rxG[0] - 9, y: rxG[1] - 18, width: 18, height: 18, rx: 3, class: "pl-dot fd sx" }));
    // paths as point lists: ground wave, sky wave, space wave (direct and reflected)
    const gp = surf(270);
    const paths = [
      { c: 3, p: arc(116, 750, 7, 60) },
      { c: 2, p: [tx, surf(590, 250), rxK] },
      { c: 1, p: [tx, rxS] },
      { c: 1, p: [tx, gp, rxS], thin: true },
    ];
    paths.forEach((q) => C.add(sv("path", { d: pts(q.p), class: "pl-line s" + q.c + (q.thin ? " pl-thin pl-dash" : "") })));
    C.label(560, surf(560)[1] + 30, "ground wave", "c", "c3");
    C.label(840, 200, "sky wave", "bl", "c2");
    C.label(rxS[0] + 16, rxS[1] - 4, "space wave", "l", "c1");
    // pulses that move along each path at the same speed
    const lens = paths.map((q) => { const s = [0]; for (let i = 1; i < q.p.length; i++) s.push(s[i - 1] + Math.hypot(q.p[i][0] - q.p[i - 1][0], q.p[i][1] - q.p[i - 1][1])); return s; });
    const at = (k, u) => {
      const q = paths[k].p, s = lens[k], L = s[s.length - 1], t = (u % 1) * L;
      let i = 1; while (i < s.length - 1 && s[i] < t) i++;
      const r = (t - s[i - 1]) / (s[i] - s[i - 1] || 1);
      return [q[i - 1][0] + r * (q[i][0] - q[i - 1][0]), q[i - 1][1] + r * (q[i][1] - q[i - 1][1])];
    };
    const dots = [];
    paths.forEach((q, k) => { if (q.thin) return; for (let j = 0; j < 3; j++) dots.push({ k, j, el: C.add(sv("circle", { r: 8, class: "pl-dot fb s" + q.c })) }); });
    const place = (t) => dots.forEach((o) => {
      const L = lens[o.k][lens[o.k].length - 1], [x, y] = at(o.k, (t * 220 / L) + o.j / 3);
      o.el.setAttribute("cx", x.toFixed(1)); o.el.setAttribute("cy", y.toFixed(1));
    });
    place(0.4);
    const loop = App.anim.loop((t) => place(t + 0.4));
    return { onShow: () => loop.start(), onHide: () => loop.stop() };
  };

  /* 5. sky wave over the curved earth (true scale): rays at many angles meet a layer at 300 km */
  W.skyWave = function (host, cfg) {
    const Hc = 370, C = App.canvas(host, App.BW, Hc);
    const R = 6370, hL = 300, s = 0.28, cxE = 560, cyE = 240 + R * s, phT = -0.3;
    const P = (ph, a) => [cxE + (R + a) * s * Math.sin(ph), cyE - (R + a) * s * Math.cos(ph)];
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
    const sF = ui.slider("$f$ =", { min: 2, max: 30, step: 0.5, value: cfg.f || 14, digits: 1, unit: "MHz", w: 180 }, () => draw());
    const sC = ui.slider("$f_c$ =", { min: 3, max: 12, step: 0.5, value: cfg.fc || 7, digits: 1, unit: "MHz", w: 180 }, () => draw());
    // incidence angle at the layer and the central angle to the reflection point, for the elevation b
    const geo = (b) => { const ti = Math.asin(R * Math.cos(b) / (R + hL)); return { ti, dph: Math.PI / 2 - b - ti }; };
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
        if (f <= fc / Math.cos(ti)) g.appendChild(sv("path", { d: pts([tx, top, P(phT + 2 * dph, 0)]), class: "pl-line pl-thin s1" }));
        else g.appendChild(sv("path", { d: pts([tx, toEdge(tx, top)]), class: "pl-line pl-thin sd pl-dash" }));
      }
      // the skip ray meets the layer at cos(ti) = fc / f
      skip.setAttribute("d", ""); skipLab.style.display = "none";
      if (f <= fc) { read.set("all rays return"); return; }
      const ti = Math.acos(fc / f), cb = Math.sin(ti) * (R + hL) / R;
      if (cb > 1) { read.set("no ray returns"); return; }
      const b = Math.acos(cb), dph = Math.PI / 2 - b - ti, top = P(phT + dph, hL), land = P(phT + 2 * dph, 0);
      g.appendChild(sv("path", { d: pts([tx, top, land]), class: "pl-line s2" }));
      skip.setAttribute("d", pts(arcP(phT, phT + 2 * dph, 0, 60)));
      const m = P(phT + dph, 0);
      skipLab.style.display = ""; skipLab.style.left = Math.max(m[0], 100) + "px"; skipLab.style.top = (m[1] + 8) + "px";
      read.set("skip distance: <b>" + fix(2 * R * dph, 0) + " km</b>");
    }
    host.append(ui.row(sF, sC, read));
    draw();
    return null;
  };

  /* 6. radio horizon: two towers over the 4/3 earth, drawn with the earth bulge h = x^2 / 16.97 (x in km, h in m) */
  W.horizon = function (host, cfg) {
    const P = App.plot(host, { w: App.BW, h: 330, x: [-6, 160], y: [-320, 50], xticks: [0, 20, 40, 60, 80, 100, 120, 140, 160], yticks: [], yaxisLine: false, grid: false, xlabel: "km", pad: { l: 70, r: 40, t: 12, b: 44 } });
    const g = P.layer(), labs = [];
    const read = ui.read("");
    const s1 = ui.slider("$h_1$ =", { min: 1, max: 300, step: 1, value: cfg.h1 || 100, digits: 0, unit: "m", w: 260 }, () => draw());
    const s2 = ui.slider("$h_2$ =", { min: 1, max: 300, step: 1, value: cfg.h2 || 10, digits: 0, unit: "m", w: 260 }, () => draw());
    function draw() {
      const h1 = s1.get(), h2 = s2.get(), d1 = 4.12 * Math.sqrt(h1), d2 = 4.12 * Math.sqrt(h2), x2 = d1 + d2;
      P.clear(g); labs.splice(0).forEach((n) => n.remove());
      const xs = D.linspace(-6, 160, 333), ys = xs.map((x) => Math.max(-320, -((x - d1) ** 2) / 16.97));
      P.area(xs, ys, "f3", -320, g);
      P.line(xs, ys, "s3 pl-thin", g);
      P.seg(0, -h1, 0, 0, "sx", g); P.seg(x2, -h2, x2, 0, "sx", g);
      P.seg(0, 0, x2, 0, "s1", g);
      P.dot(0, 0, "fd sx", 6, g); P.dot(x2, 0, "fd sx", 6, g); P.dot(d1, 0, "f2 s2", 7, g);
      // (at least 24 m below the line of sight, so a short tower label does not touch the line)
      labs.push(P.label(-1.5, -Math.max(h1 / 2, 24), "$h_1$", "r"), P.label(x2 + 1.5, -Math.max(h2 / 2, 24), "$h_2$", "l"));
      labs.push(P.label(d1 / 2, 4, "$d_1$", "b"), P.label(d1 + d2 / 2, 4, "$d_2$", "b"));
      read.set("$d$ = 4.12(√" + h1 + " + √" + h2 + ") = " + fix(d1, 1) + " + " + fix(d2, 1) + " = <b>" + fix(x2, 1) + " km</b>");
    }
    host.append(ui.row(s1, s2), ui.row(read));
    draw();
    return null;
  };

  /* 7. two-ray model at 900 MHz: received power against distance, and the phasor sum at one distance */
  W.twoRay = function (host, cfg) {
    const lam = 3e8 / 900e6, k = TAU / lam, h2 = 1.5, EIRP = 30;
    const row = pair(host), PW = App.BW - 16 - 300;
    const P = App.plot(row, { w: PW, h: 320, x: [-2, 1.3], y: [-120, 0], xticks: [[-2, "0.01"], [-1, "0.1"], [0, "1"], [1, "10"]], yticks: [-120, -100, -80, -60, -40, -20, 0], grid: true, ylabel: "$P_r$ (dBm)", pad: { l: 90, r: 24, t: 34, b: 44 } });
    P.labelPx(P.X(-2) + 14, P.Y(-120) - 6, "$d$ (km)", "bl");
    const C = App.canvas(row, 300, 320);
    const O = [40, 218], A = 100;   // the tip stays below the legend and inside the canvas
    C.label(10, 6, "direct", "tl", "c3"); C.label(10, 44, "reflected", "tl", "c2"); C.label(10, 82, "sum", "tl", "c1");
    const ga = C.add(sv("g")), aD = arrow(ga, 3), aR = arrow(ga, 2), aS = arrow(ga, 1);
    const fsL = (dk) => EIRP - (32.44 + 20 * lg(900) + 20 * lg(dk));
    // field of the direct and the ground-reflected wave (reflection factor -1), relative to the direct wave
    const rel = (dm, h1) => { const d1 = Math.hypot(dm, h1 - h2), d2 = Math.hypot(dm, h1 + h2), ph = k * (d2 - d1); return { re: 1 - d1 / d2 * Math.cos(ph), im: d1 / d2 * Math.sin(ph), d1, d2 }; };
    const pr = (x, h1) => { const dm = 1000 * Math.pow(10, x), r = rel(dm, h1); return fsL(r.d1 / 1000) + 10 * lg(r.re * r.re + r.im * r.im); };
    const xs = D.linspace(-2, 1.3, 2400);
    P.line(xs, xs.map((x) => fsL(Math.pow(10, x))), "s3 pl-dash pl-thin");
    const curve = P.line(xs, xs, "s1");
    const g = P.layer();
    const read = ui.read("");
    const DS = series(-2, 1).concat([12, 15, 20]);
    const sD = ui.slider("$d$ =", { min: 0, max: DS.length - 1, step: 1, value: DS.indexOf(cfg.d || 2), fmt: (i) => kmText(DS[i]), w: 300 }, () => draw());
    const sH = ui.slider("$h_1$ =", { min: 10, max: 100, step: 1, value: cfg.h1 || 30, digits: 0, unit: "m", w: 220 }, () => draw(true));
    let lastH = null, bp;
    function draw() {
      const x = lg(DS[sD.get()]), h1 = sH.get();
      if (h1 !== lastH) {
        lastH = h1;
        P.set(curve, xs, xs.map((v) => Math.max(-120, pr(v, h1))));
        if (bp) bp.forEach((n) => n.remove());
        const xb = lg(4 * h1 * h2 / lam / 1000);
        bp = [P.vline(xb, "s2 pl-dash"), P.label(xb + 0.03, -2, "$d_b$", "tl", "c2")];
      }
      P.clear(g);
      const y = pr(x, h1), yf = fsL(Math.pow(10, x));
      P.vline(x, "sd pl-dash", g);
      P.dot(x, yf, "fb s3", 7, g);
      P.dot(x, Math.max(-120, y), "f1 s1", 8, g);
      const r = rel(1000 * Math.pow(10, x), h1), B = [O[0] + A * r.re, O[1] - A * r.im];
      aD.set(O[0], O[1], O[0] + A, O[1]);
      aR.set(O[0] + A, O[1], B[0], B[1]);
      aS.set(O[0], O[1], B[0], B[1]);
      read.set("two rays: <b>" + fix(y, 1) + " dBm</b>, free space: " + fix(yf, 1) + " dBm, $\\Delta d$ = " + fix((r.d2 - r.d1) / lam, 2) + "$\\lambda$");
    }
    host.append(ui.row(sD, sH), ui.row(read));
    draw();
    return null;
  };

  /* 8. multipath fading: the level of a sum of waves as the receiver moves, and selection between two antennas */
  W.fading = function (host, cfg) {
    const X = 10, N = 2001, xs = D.linspace(0, X + 0.5, N + 100);
    const P = App.plot(host, { w: App.BW, h: 320, x: [0, X], y: [-40, 15], xticks: [[0, "0"], [1, "$\\lambda$"]].concat([2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => [k, "$" + k + "\\lambda$"])), yticks: [-40, -30, -20, -10, 0, 10], grid: true, ylabel: "level (dB)", pad: { l: 90, r: 30, t: 34, b: 44 } });
    // waves: [amplitude, angle to the motion, phase]
    const r = D.rng(cfg.seed || 113), many = [];
    for (let i = 0; i < 12; i++) many.push([1, r() * TAU, r() * TAU]);
    const SETS = { two: [[1, 0, 0], [0.8, Math.PI, 0.6]], many, los: many.concat([[Math.sqrt(4 * 12), 0.3, 0]]) };
    const level = (W8, x) => { let re = 0, im = 0, p = 0; W8.forEach(([a, al, ph]) => { const t = ph + TAU * x * Math.cos(al); re += a * Math.cos(t); im += a * Math.sin(t); p += a * a; }); return 10 * lg((re * re + im * im) / p + 1e-9); };
    const c1 = P.line([0], [0], "s1"), c2 = P.line([0], [0], "s2 pl-thin"), c3 = P.line([0], [0], "s3");
    const read = ui.read("");
    const seg = ui.seg([["two", "Two waves"], ["many", "Many waves"], ["los", "With a direct wave"]], cfg.mode || "many", () => draw());
    const tg = ui.toggle("Two antennas", !!cfg.div, () => draw());
    function draw() {
      const w = SETS[seg.get()], div = tg.get();
      const a = xs.map((x) => level(w, x)), n = Math.round(0.5 / (xs[1] - xs[0]));
      const b = a.map((_, i) => (i + n < a.length ? a[i + n] : null)), best = a.map((v, i) => Math.max(v, b[i] == null ? -99 : b[i]));
      const cut = (arr) => arr.slice(0, N).map((v) => (v == null ? null : Math.max(-40, Math.min(15, v))));
      const xv = xs.slice(0, N);
      P.set(c1, xv, cut(a));
      c1.setAttribute("class", "pl-line s1" + (div ? " pl-thin" : ""));
      P.set(c2, xv, div ? cut(b) : []); P.set(c3, xv, div ? cut(best) : []);
      const m1 = Math.min(...a.slice(0, N)), m2 = Math.min(...best.slice(0, N));
      read.set(div ? "deepest fade: one antenna " + fix(m1, 1) + " dB, the stronger of two <b>" + fix(m2, 1) + " dB</b>" : "deepest fade: <b>" + fix(m1, 1) + " dB</b>");
    }
    host.append(ui.row(seg, tg), ui.row(read));
    draw();
    return null;
  };

  /* 9. Fresnel zone of a 4 km link between 30 m masts, an obstacle, and its knife-edge diffraction loss */
  W.fresnel = function (host, cfg) {
    const Dk = 4, Hm = 30;
    const P = App.plot(host, { w: App.BW, h: 320, x: [-0.15, 4.15], y: [0, 52], xticks: [[0, "0"], [1, "1 km"], [2, "2 km"], [3, "3 km"], [4, "4 km"]], yticks: [0, 10, 20, 30, 40, 50], grid: true, ylabel: "height (m)", pad: { l: 90, r: 30, t: 34, b: 44 } });
    const zone = P.area([0], [0], "f1"), z6a = P.line([0], [0], "s1 pl-thin pl-dash"), z6b = P.line([0], [0], "s1 pl-thin pl-dash");
    P.seg(0, 0, 0, Hm, "sx"); P.seg(Dk, 0, Dk, Hm, "sx");
    P.seg(0, Hm, Dk, Hm, "s1 pl-thin");
    P.dot(0, Hm, "fd sx", 6); P.dot(Dk, Hm, "fd sx", 6);
    const g = P.layer();
    const read = ui.read("");
    const seg = ui.seg([[900, "900 MHz"], [2400, "2.4 GHz"], [5800, "5.8 GHz"]], cfg.f || 2400, () => draw());
    const sH = ui.slider("obstacle height =", { min: 0, max: 45, step: 0.5, value: cfg.h == null ? 22 : cfg.h, digits: 1, unit: "m", w: 220 }, () => draw());
    const sX = ui.slider("position =", { min: 0.2, max: 3.8, step: 0.05, value: cfg.x || 1, digits: 2, unit: "km", w: 220 }, () => draw());
    const J = (v) => (v <= -0.78 ? 0 : 6.9 + 20 * lg(Math.sqrt((v - 0.1) ** 2 + 1) + v - 0.1));
    function draw() {
      const lam = 3e8 / (seg.get() * 1e6), hb = sH.get(), x0 = sX.get();
      const r1 = (x) => Math.sqrt(lam * x * (Dk - x) * 1000 / Dk);
      const xs = D.linspace(0, Dk, 401), up = xs.map((x) => Hm + r1(x)), dn = xs.map((x) => Hm - r1(x));
      zone.setAttribute("d", "M" + xs.map((x, i) => P.X(x).toFixed(1) + "," + P.Y(up[i]).toFixed(1)).join("L") + "L" + xs.slice().reverse().map((x, i) => P.X(x).toFixed(1) + "," + P.Y(dn[400 - i]).toFixed(1)).join("L") + "Z");
      P.set(z6a, xs, xs.map((x) => Hm + 0.6 * r1(x))); P.set(z6b, xs, xs.map((x) => Hm - 0.6 * r1(x)));
      P.clear(g);
      g.appendChild(sv("rect", { x: P.X(x0 - 0.08), y: P.Y(hb), width: P.X(0.16) - P.X(0), height: P.Y(0) - P.Y(hb), class: "bd-box" }));
      const r = r1(x0), c = Hm - hb;
      if (Math.abs(c) > 0.2) P.seg(x0, hb, x0, Hm, "s2", g);
      read.set("$r_1$ = " + fix(r, 1) + " m, clearance " + fix(c / r, 2) + "$r_1$, loss <b>" + fix(J(-Math.SQRT2 * c / r), 1) + " dB</b>");
    }
    host.append(ui.row(seg, sH), ui.row(sX, read));
    draw();
    return null;
  };
})();
