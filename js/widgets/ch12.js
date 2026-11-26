/* ============================================================
   widgets/ch12.js - Chapter 12: Microwave, Satellite and Fibre-Optic Communication
   (T1, T2: the transmission-lines section; 1 to 7: the other sections)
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

  /* 3. orbits drawn to scale: LEO, GPS or GEO, with the rotating earth and the visible area; 1 s = 20 min */
  W.orbits = function (host, cfg) {
    const R = 6370, MU = 3.986e14, K = 1200, Teath = 86164;
    const ORB = { leo: [550, "LEO 550 km"], meo: [20200, "GPS 20 200 km"], geo: [35786, "GEO 35 786 km"] };
    const row = pair(host), S = 400, cx = S / 2, cy = S / 2, Rp = 180;
    const C = App.canvas(row, S, S);
    const orbit = C.add(sv("circle", { cx, cy, r: Rp, class: "pl-line pl-thin sd pl-dash" }));
    const earth = C.add(sv("circle", { cx, cy, class: "pl-dot f3 s3" }));
    earth.style.fillOpacity = "0.35";
    const vis = C.add(sv("path", { class: "pl-line s2" })); vis.style.strokeWidth = "8";
    const t1 = C.add(sv("line", { class: "pl-line pl-thin s2 pl-dash" })), t2 = C.add(sv("line", { class: "pl-line pl-thin s2 pl-dash" }));
    const stn = C.add(sv("circle", { r: 7, class: "pl-dot fd sx" }));
    const sat = C.add(sv("rect", { width: 18, height: 18, rx: 3, class: "pl-dot f1 s1" }));
    const col = column(row);
    const r1 = ui.read(""), r2 = ui.read(""), r3 = ui.read(""), r4 = ui.read("");
    const seg = ui.seg(Object.keys(ORB).map((k) => [k, ORB[k][1]]), cfg.orbit || "leo", () => { t = 0; draw(); });
    const loop = App.anim.loop((tt, dt) => { t += dt * K; draw(); });
    const btn = ui.button("Pause", () => { if (loop.running) { loop.stop(); btn.textContent = "Play"; } else { loop.start(); btn.textContent = "Pause"; } });
    col.append(ui.row(seg), ui.row(r1), ui.row(r2), ui.row(r3), ui.row(r4), ui.row(btn, ui.read("1 s of motion = 20 min").el));
    let t = 0;
    function draw() {
      const hk = ORB[seg.get()][0], r = R + hk, T = TAU * Math.sqrt(Math.pow(r * 1e3, 3) / MU), s = Rp / r, Re = R * s;
      earth.setAttribute("r", Re);
      // the satellite and the station start above the same point; angles grow anticlockwise from the top
      const a = TAU * t / T + 0.7, b = TAU * t / Teath + 0.7;
      const P = (ang, rad) => [cx + rad * Math.sin(ang), cy - rad * Math.cos(ang)];
      const [sx, sy] = P(a, Rp);
      sat.setAttribute("x", sx - 9); sat.setAttribute("y", sy - 9);
      const st = P(b, Re); stn.setAttribute("cx", st[0]); stn.setAttribute("cy", st[1]);
      const psi = Math.acos(R / r), arc = [];
      for (let i = 0; i <= 60; i++) arc.push(P(a - psi + 2 * psi * i / 60, Re));
      vis.setAttribute("d", pts(arc));
      [[t1, arc[0]], [t2, arc[60]]].forEach(([ln, p]) => { ln.setAttribute("x1", sx); ln.setAttribute("y1", sy); ln.setAttribute("x2", p[0]); ln.setAttribute("y2", p[1]); });
      r1.set("period $T$ = <b>" + (T < 7200 ? fix(T / 60, 1) + " min" : fix(T / 3600, 2) + " h") + "</b>");
      r2.set("speed $v$ = " + fix(TAU * r / T, 2) + " km/s");
      r3.set("delay straight down: <b>" + fix(hk / 3e5 * 1e3, 1) + " ms</b>");
      r4.set("it sees up to " + fix(R * psi / 100, 0) * 100 + " km from the point below");
    }
    draw();
    return { onShow: () => { if (btn.textContent === "Pause") loop.start(); }, onHide: () => loop.stop() };
  };

  /* 4. a ray entering a step-index fibre from air: guided inside the acceptance cone, leaking outside it */
  W.fibreRay = function (host, cfg) {
    const FIB = { mm: [1.48, 1.46], sm: [1.468, 1.462] };
    const C = App.canvas(host, App.BW, 300);
    const X0 = 200, X1 = App.BW - 10, yc = 150, a = 22, cl = 70;
    C.add(sv("rect", { x: X0, y: yc - cl, width: X1 - X0, height: 2 * cl, class: "pl-area fd" }));
    C.add(sv("rect", { x: X0, y: yc - a, width: X1 - X0, height: 2 * a, class: "pl-area f1" }));
    [yc - a, yc + a].forEach((y) => C.add(sv("line", { x1: X0, y1: y, x2: X1, y2: y, class: "pl-line pl-thin s1" })));
    [yc - cl, yc + cl].forEach((y) => C.add(sv("line", { x1: X0, y1: y, x2: X1, y2: y, class: "pl-line pl-thin sd" })));
    C.add(sv("line", { x1: X0, y1: yc - cl, x2: X0, y2: yc + cl, class: "pl-line pl-thin sd" }));
    C.add(sv("line", { x1: 20, y1: yc, x2: X1, y2: yc, class: "pl-grid" }));
    C.label(X1 - 8, yc - cl - 6, "cladding", "br", "dim");
    C.label(X1 - 8, yc, "core", "r", "c1");
    C.label(60, yc - cl - 6, "air", "b", "dim");
    const cone = C.add(sv("g")), g = C.add(sv("g"));
    const read = ui.read("");
    const seg = ui.seg([["mm", "$n_1$ = 1.48, $n_2$ = 1.46"], ["sm", "$n_1$ = 1.468, $n_2$ = 1.462"]], cfg.fibre || "mm", () => draw());
    const sT = ui.slider("$\\theta$ =", { min: 0, max: 30, step: 0.5, value: cfg.th == null ? 10 : cfg.th, fmt: (v) => fix(v, 1) + "°", w: 300 }, () => draw());
    function draw() {
      const [n1, n2] = FIB[seg.get()], th = sT.get() * RAD;
      const NA = Math.sqrt(n1 * n1 - n2 * n2), tmax = Math.asin(NA), tc = Math.asin(n2 / n1);
      cone.replaceChildren(); g.replaceChildren();
      [1, -1].forEach((s) => cone.appendChild(sv("line", { x1: X0, y1: yc, x2: X0 - 170 * Math.cos(tmax), y2: yc - s * 170 * Math.sin(tmax), class: "pl-line pl-thin s3 pl-dash" })));
      // incoming ray from the upper left, refracted at the end face
      g.appendChild(sv("line", { x1: X0 - 170 * Math.cos(th), y1: yc - 170 * Math.sin(th), x2: X0, y2: yc, class: "pl-line s2" }));
      const ti = Math.asin(Math.sin(th) / n1), phi = Math.PI / 2 - ti;
      // reflection factor at the core boundary (unpolarized light)
      let Rf = 1, phi2 = 0;
      if (phi < tc) {
        phi2 = Math.asin(n1 * Math.sin(phi) / n2);
        const c1 = Math.cos(phi), c2 = Math.cos(phi2);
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
      read.set("$\\theta_{\\max}$ = " + deg(tmax) + ", at the boundary " + deg(phi) + (phi >= tc ? " > $\\theta_c$ = " + deg(tc) + ": <b>guided</b>" : " < $\\theta_c$ = " + deg(tc) + ": <b>" + fix(100 * (1 - Rf), 0) + " % leaks out</b> at each reflection"));
    }
    host.append(ui.row(seg, sT), ui.row(read));
    draw();
    return null;
  };

  /* 5. pulses of the bits 1011 before and after a length L of fibre; Gaussian spreading with FWHM = delta t */
  W.dispersion = function (host, cfg) {
    const MODES = { step: [66.7e-9, "step-index MMF"], graded: [0.113e-9, "graded-index MMF"], smf: [1.7e-12, "single-mode, laser"] };
    const bits = [1, 0, 1, 1], X = 6;
    const mk = (hh, lab) => {
      const P = App.plot(host, { w: App.BW, h: hh, x: [0, X], y: [-0.15, 1.25], xticks: D.linspace(0, X, X + 1).map((v) => [v, ""]), yticks: [], yaxisLine: false, grid: true, pad: { l: 150, r: 40, t: 10, b: 10 } });
      P.labelPx(140, P.Y(0.5), lab, "r");
      return P;
    };
    const Pin = mk(100, "sent"), Pout = mk(170, "received");
    const xs = D.linspace(0, X, 601);
    const inp = xs.map((t) => { const k = Math.floor(t - 1); return k >= 0 && k < 4 ? bits[k] : 0; });
    Pin.line(xs, inp, "s1");
    Pout.hline(0.5, "sd pl-dash");
    const out = Pout.line(xs, xs, "s2");
    const read = ui.read("");
    const seg = ui.seg(Object.keys(MODES).map((k) => [k, MODES[k][1]]), cfg.mode || "step", () => draw());
    const LS = series(-1, 2), RS = series(6, 11);
    const sL = ui.slider("$L$ =", { min: 0, max: LS.length - 1, step: 1, value: LS.indexOf(cfg.L || 1), fmt: (i) => short(LS[i]) + " km", w: 220 }, () => draw());
    const rate = (v) => (v >= 1e9 ? short(v / 1e9) + " Gbit/s" : short(v / 1e6) + " Mbit/s");
    const sR = ui.slider("$R_b$ =", { min: 0, max: RS.length - 1, step: 1, value: RS.indexOf((cfg.R || 5) * 1e6), fmt: (i) => rate(RS[i]), w: 220 }, () => draw());
    const tstr = (s) => (s >= 1e-6 ? fix(s * 1e6, 2) + " µs" : s >= 1e-9 ? fix(s * 1e9, 1) + " ns" : fix(s * 1e12, 1) + " ps");
    function draw() {
      const L = LS[sL.get()], Rb = RS[sR.get()], dt = MODES[seg.get()][0] * L, Tb = 1 / Rb;
      const sig = Math.max(dt / Tb / 2.355, 0.01);
      P_set(xs.map((t) => bits.reduce((s, b, k) => s + b * (Phi((t - k - 1) / sig) - Phi((t - k - 2) / sig)), 0)));
      read.set("spread $\\Delta t$ = <b>" + tstr(dt) + "</b>, bit time " + tstr(Tb) + ", $\\Delta t/T_b$ = " + (dt / Tb < 0.01 ? "below 0.01" : fix(dt / Tb, 2)));
    }
    const P_set = (ys) => Pout.set(out, xs, ys.map((v) => Math.min(1.2, v)));
    host.append(ui.row(seg), ui.row(sL, sR), ui.row(read));
    draw();
    return null;
  };

  /* 6. attenuation of silica fibre: Rayleigh 0.95/lambda^4 + 0.02 + an OH peak at 1383 nm + infrared absorption */
  W.lossSpectrum = function (host, cfg) {
    const ray = (u) => 0.95 / Math.pow(u, 4), ir = (u) => 7.81e11 * Math.exp(-48.48 / u), oh = (u) => 0.3 * Math.exp(-Math.pow((u - 1.383) / 0.015, 2));
    const al = (nm) => { const u = nm / 1000; return ray(u) + 0.02 + oh(u) + ir(u); };
    const P = App.plot(host, { w: App.BW, h: 340, x: [760, 1700], y: [0, 2.5], xticks: [800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700], yticks: [0, 0.5, 1, 1.5, 2, 2.5], grid: true, ylabel: "$\\alpha$ (dB/km)", pad: { l: 90, r: 40, t: 34, b: 44 } });
    // band names where the curve leaves room: low in the 850 nm band, at the top in the others
    [[800, 900, "850 nm", 1.0, "c"], [1260, 1360, "1310 nm", 2.45, "t"], [1530, 1565, "1550 nm", 2.45, "t"]].forEach(([a, b, n, y, an]) => { P.area([a, b], [2.5, 2.5], "f4", 0); P.label((a + b) / 2, y, n, an, "c4"); });
    P.labelPx(P.X(760) + 14, P.Y(0) - 6, "wavelength (nm)", "bl");
    const xs = D.linspace(760, 1700, 941);
    P.line(xs, xs.map((x) => Math.min(2.5, ray(x / 1000))), "sd pl-thin pl-dash");
    P.line(xs, xs.map((x) => Math.min(2.5, ir(x / 1000))), "sd pl-thin pl-dash");
    P.label(1000, ray(1) + 0.08, "Rayleigh scattering", "bl", "dim");
    P.label(1660, 0.9, "infrared absorption", "r", "dim");
    P.line(xs, xs.map((x) => Math.min(2.5, al(x))), "s1");
    const g = P.layer();
    const read = ui.read("");
    const sL = ui.slider("$\\lambda$ =", { min: 760, max: 1700, step: 5, value: cfg.lam || 1550, digits: 0, unit: "nm", w: 360 }, () => draw());
    function draw() {
      const nm = sL.get(), a = al(nm);
      P.clear(g);
      P.vline(nm, "sd pl-dash", g);
      P.dot(nm, Math.min(2.5, a), "f2 s2", 8, g);
      read.set("$\\alpha$ = <b>" + fix(a, 2) + " dB/km</b>; 50 km lose " + fix(50 * a, 1) + " dB");
    }
    host.append(ui.row(sL, read));
    draw();
    return null;
  };

  /* 7. optical power budget as a waterfall: Pt, fibre, connectors, splices -> Pr, against Smin and the required margin */
  W.opticalBudget = function (host, cfg) {
    const Pt = 0, Smin = -28, Mreq = 3, LC = 2 * 0.5, LS = 9 * 0.1;
    const P = App.plot(host, { w: App.BW, h: 320, x: [-0.6, 5.4], y: [-60, 5], xticks: [], yticks: [-60, -50, -40, -30, -20, -10, 0], grid: true, ylabel: "dBm", pad: { l: 90, r: 20, t: 34, b: 44 } });
    ["$P_t$", "fibre $\\alpha L$", "connectors", "splices", "$P_r$"].forEach((n, i) => P.labelPx(P.X(i), P.Y(-60) + 6, n, "t"));
    P.seg(-0.6, Smin, 4.4, Smin, "s5 pl-thin pl-dash");
    P.label(4.45, Smin, "$S_{\\min}$", "l", "c5");
    P.seg(-0.6, Smin + Mreq, 4.4, Smin + Mreq, "s3 pl-thin pl-dash");
    P.label(4.45, Smin + Mreq + 1, "+3 dB", "bl", "c3");
    const g = P.layer(), labs = [];
    const read = ui.read("");
    const seg = ui.seg([[0.35, "1310 nm, 0.35 dB/km"], [0.22, "1550 nm, 0.22 dB/km"]], cfg.a || 0.22, () => draw());
    const sL = ui.slider("$L$ =", { min: 1, max: 150, step: 1, value: cfg.L || 50, digits: 0, unit: "km", w: 260 }, () => draw());
    const bar = (i, a, b, cls) => {
      const y0 = Math.min(a, b), y1 = Math.max(a, b);
      g.appendChild(sv("rect", { x: P.X(i - 0.3), y: P.Y(y1), width: P.X(0.6) - P.X(0), height: Math.max(2, P.Y(y0) - P.Y(y1)), class: cls }));
    };
    function draw() {
      const a = seg.get(), L = sL.get(), losses = [a * L, LC, LS];
      P.clear(g); labs.splice(0).forEach((n) => n.remove());
      bar(0, -60, Pt, "pl-dot f1 s1");
      labs.push(P.label(0, Pt, fix(Pt, 0), "b"));
      let lev = Pt;
      losses.forEach((l, i) => {
        bar(i + 1, lev, lev - l, "pl-dot f2 s2");
        g.appendChild(sv("line", { x1: P.X(i + 0.3), y1: P.Y(lev), x2: P.X(i + 0.7), y2: P.Y(lev), class: "pl-line pl-thin sd pl-dash" }));
        labs.push(P.label(i + 1, lev, "−" + short(l), "b"));
        lev -= l;
      });
      g.appendChild(sv("line", { x1: P.X(3.3), y1: P.Y(lev), x2: P.X(3.7), y2: P.Y(lev), class: "pl-line pl-thin sd pl-dash" }));
      const M = lev - Smin, lo = Math.max(-60, lev);
      if (M >= 0) { bar(4, -60, Smin, "pl-dot f1 s1"); bar(4, Smin, lev, "pl-dot f3 s3"); }
      else { bar(4, -60, lo, "pl-dot f1 s1"); bar(4, lo, Smin, "pl-dot fb s5"); }
      labs.push(P.label(4, Math.max(lev, Smin), fix(lev, 1), "b"));
      const Lmax = (Pt - Smin - Mreq - LC - LS) / a;
      read.set("$P_r$ = " + fix(lev, 1) + " dBm, margin <b>" + fix(M, 1) + " dB</b> (3 dB required); longest fibre " + fix(Lmax, 0) + " km");
    }
    host.append(ui.row(seg, sL), ui.row(read));
    draw();
    return null;
  };
})();
