/* ============================================================
   widgets/ch01.js - Chapter 1: Fundamentals of Communication Systems
   The graphs of the chapter are fnplot figures (widgets/common.js); this file holds the
   drawings (channels, sites, antennas, wave paths) and two figures with sliders
   (impairMix, spectrumBar). App.ch01: the pulses that the graphs and impairMix share.
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;

  /* ---- unit formatting ---- */
  const trim = (x, d) => { let s = x.toFixed(d); if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, ""); return s; };
  const sig3 = (x) => trim(x, x >= 100 ? 0 : x >= 10 ? 1 : 2);
  App.fmtHz = (f) => (f >= 1e9 ? sig3(f / 1e9) + " GHz" : f >= 1e6 ? sig3(f / 1e6) + " MHz" : f >= 1e3 ? sig3(f / 1e3) + " kHz" : sig3(f) + " Hz");
  App.fmtLen = (m) => (m >= 1000 ? sig3(m / 1000) + " km" : m >= 1 ? sig3(m) + " m" : m >= 0.01 ? sig3(m * 100) + " cm" : sig3(m * 1000) + " mm");

  /* ---- binary pulses and what the equipment makes of them ---- */
  // a second-order low-pass (wn in rad per bit, damping zeta): the response of filters and
  // amplifiers with limited bandwidth. Round edges and a small overshoot.
  const lowpass2 = (x, dtBit, wn, zeta) => {
    const sub = 8, dt = dtBit / sub;
    let y = x[0], v = 0;
    return x.map((u) => { for (let k = 0; k < sub; k++) { v += (wn * wn * (u - y) - 2 * zeta * wn * v) * dt; y += v * dt; } return y; });
  };
  const pulses = (bits, N) => {
    const T = bits.length, ts = D.linspace(0, T, N);
    return { T, ts, dt: T / (N - 1), ideal: ts.map((t) => (bits[Math.min(T - 1, Math.floor(t))] ? 1 : -1)) };
  };
  const gauss = (n, seed) => { const r = D.rng(seed); return Array.from({ length: n }, () => D.gauss(r)); };
  // a list of samples over [a, b] as a function of t, for fnplot
  const fn = (ys, a, b) => (t) => ys[Math.max(0, Math.min(ys.length - 1, Math.round((t - a) / (b - a) * (ys.length - 1))))];
  App.ch01 = { lowpass2, pulses, gauss, fn };

  /* 1. the four impairments on one received signal, each with its own slider (a summary figure).
     Export shows the start values: attenuation 4 dB, distortion from a bandwidth of 2.5 x bit rate, 0.2 V sine, 0.08 V rms noise. */
  W.impairMix = function (host, cfg) {
    const { T, ts, dt, ideal } = pulses([1, 0, 1, 1, 0, 1, 0, 0, 1, 0], 1000), noise = gauss(1000, 11);
    const P = App.plot(host, { w: App.BW, h: cfg.h || 320, x: [0, T], y: [-1.5, 1.5], xticks: [[0, "0"], [2, "2"], [4, "4"], [6, "6"], [8, "8"], [10, "10"]], yticks: [[-1, "−1"], 0, 1], xlabel: "bit", xaxis: "zero", pad: { l: 64, r: 24, t: 12, b: 44 } });
    P.line(ts, ideal, "sd pl-dash pl-thin");
    const path = P.line(ts, ideal, "s2");
    // one slider per impairment, each worse to the right. Distortion is set by the bandwidth of the
    // equipment, so its slider runs from wide (8 x bit rate) to narrow (0.8 x bit rate).
    const sL = ui.slider("Attenuation:", { min: 0, max: 12, step: 1, value: 4, digits: 0, unit: "dB", w: 170 }, () => draw());
    const sB = ui.slider("Distortion: bandwidth", { min: -8, max: -0.8, step: 0.1, value: -2.5, fmt: (v) => (-v).toFixed(1), unit: "× bit rate", w: 170 }, () => draw());
    const sI = ui.slider("Interference:", { min: 0, max: 0.5, step: 0.02, value: 0.2, digits: 2, unit: "V", w: 170 }, () => draw());
    const sN = ui.slider("Noise:", { min: 0, max: 0.3, step: 0.01, value: 0.08, digits: 2, unit: "V RMS", w: 170 }, () => draw());
    function draw() {
      const a = Math.pow(10, -sL.get() / 20), wn = TAU * -sB.get(), ia = sI.get(), ns = sN.get();
      const d = lowpass2(ideal, dt, wn, 0.65);
      P.set(path, ts, d.map((v, i) => a * v + ia * Math.sin(TAU * 2 * ts[i]) + ns * noise[i]));
    }
    host.append(ui.row(sL, sB), ui.row(sI, sN));
    draw();
    return null;
  };

  /* ---- small shapes for the drawings ---- */
  const shapes = (C) => {
    const add = (tag, o) => C.add(sv(tag, o));
    const line = (pts, cls, st) => add("path", { d: "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" L"), class: cls || "bd-wire", style: (st || "") + ";fill:none" });
    return {
      add, line,
      rect: (x, y, w, h, cls, st) => add("rect", { x, y, width: w, height: h, class: cls, style: st || "" }),
      dot: (x, y, r, cls) => add("circle", { cx: x, cy: y, r, class: cls }),
      // a transmission tower with two arms, its foot at (x, g)
      pylon(x, g, h) {
        const b = h * 0.16;
        line([[x - b, g], [x, g - h], [x + b, g]]);
        line([[x - b * 0.72, g - h * 0.28], [x + b * 0.36, g - h * 0.62]], "bd-wire pl-thin"); line([[x + b * 0.72, g - h * 0.28], [x - b * 0.36, g - h * 0.62]], "bd-wire pl-thin");
        line([[x - h * 0.24, g - h * 0.66], [x + h * 0.24, g - h * 0.66]]); line([[x - h * 0.17, g - h * 0.86], [x + h * 0.17, g - h * 0.86]]);
      },
      // a mast with an antenna on top
      mast(x, g, h) { line([[x - h * 0.14, g], [x, g - h], [x + h * 0.14, g]]); line([[x - h * 0.07, g - h * 0.5], [x + h * 0.07, g - h * 0.5]], "bd-wire pl-thin"); this.dot(x, g - h, 6, "f2"); },
      // arcs that leave a point: side 1 = to the right, -1 = to the left
      waves(x, y, side, n, r0) { for (let k = 0; k < (n || 3); k++) { const r = (r0 || 18) + 13 * k, a = 0.62; line(D.linspace(-a, a, 13).map((q) => [x + side * r * Math.cos(q), y + r * Math.sin(q)]), "pl-line s2 pl-thin"); } },
      person(cx, g, h) {
        const u = h / 8, o = "stroke-width:" + Math.max(3, u * 0.5) + ";stroke-linecap:round;stroke-linejoin:round";
        this.dot(cx, g - h + u / 2 + 1, u * 0.62, "fd");
        [[[cx, g - h + u * 1.3], [cx, g - u * 3.8]], [[cx - u * 1.3, g - h + u * 3.3], [cx, g - h + u * 1.9], [cx + u * 1.3, g - h + u * 3.3]], [[cx - u * 0.9, g], [cx, g - u * 3.8], [cx + u * 0.9, g]]].forEach((p) => line(p, "pl-line sd", o));
      },
      house(x, g, w, h) { this.rect(x, g - h, w, h, "bd-box"); },
    };
  };

  /* 2. one kind of channel. cfg: { kind: pair | coax | fibre | radio, w, h } */
  W.channel = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), y = c.h / 2 - 16, x1 = c.w - 24;
    const low = (x, t, a) => C.label(x, c.h - 2, t, a || "b", "dim");
    if (c.kind === "pair") {
      const P = 92, wire = (s, cls) => S.line(D.linspace(20, x1, 200).map((x) => [x, y + s * 20 * Math.sin(TAU * (x - 20) / P)]), "pl-line " + cls, "stroke-width:7");
      wire(1, "s1"); wire(-1, "s2");
      low(20, "two copper wires", "bl");
    } else if (c.kind === "coax") {
      S.rect(250, y - 32, x1 - 250, 64, "fd", "opacity:.45"); S.rect(170, y - 26, 80, 52, "fd"); S.rect(100, y - 18, 70, 36, "f1", "opacity:.3"); S.rect(20, y - 6, 80, 12, "f2");
      low(20, "conductor", "bl"); low(210, "shield"); low(330, "cover");
    } else if (c.kind === "fibre") {
      S.rect(20, y - 32, x1 - 20, 64, "f1", "opacity:.16"); S.rect(20, y - 18, x1 - 20, 36, "f1", "opacity:.26");
      const n = 7, dx = (x1 - 20) / n;
      S.line(Array.from({ length: n + 1 }, (_, k) => [20 + k * dx, y + (k === 0 || k === n ? 0 : k % 2 ? -18 : 18)]), "pl-line s2");
      low(20, "light in a glass core", "bl");
    } else {
      const g = c.h - 34;
      S.mast(60, g, 60); S.mast(c.w - 60, g, 60);
      S.waves(60, g - 60, 1, 4, 22); S.waves(c.w - 60, g - 60, -1, 1, 22);
      low(c.w / 2, "a wave in the air");
    }
    return null;
  };

  /* 3. the place where a link is needed. cfg: { kind, w, h } */
  W.site = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), g = c.h - 10, w = c.w;
    const ground = () => S.line([[0, g], [w, g]], "bd-wire pl-thin");
    // a distance with two arrow heads
    const span = (a, b, y, t) => { C.arrowLine((a + b) / 2, y, b, y); C.arrowLine((a + b) / 2, y, a, y); C.label((a + b) / 2, y - 4, t, "b", "c1"); };
    if (c.kind === "switchyard") {
      ground(); S.pylon(70, g, c.h - 16); S.house(w - 110, g, 90, 44); C.label(w - 65, g - 22, "control", "c");
      span(116, w - 118, g - 22, "300 m");
    } else if (c.kind === "province") {
      const p = [[0.08, 0.3], [0.17, 0.78], [0.24, 0.16], [0.31, 0.6], [0.36, 0.92], [0.6, 0.14], [0.66, 0.84], [0.72, 0.42], [0.82, 0.74], [0.86, 0.2], [0.94, 0.52], [0.14, 0.52]];
      p.forEach(([x, y]) => S.dot(x * w, y * c.h, 7, "f1"));
      S.rect(w * 0.48 - 14, c.h / 2 - 14, 28, 28, "f2");
      C.label(w * 0.48, c.h / 2 + 14, "centre", "t", "c2");
    } else if (c.kind === "dish") {
      ground(); S.line([[60, g], [60, g - 46]]);
      S.line(D.linspace(-1, 1, 21).map((q) => [60 + 34 * q + 10 * (1 - q * q), g - 60 + 34 * q - 22 * (1 - q * q) * -1]), "bd-wire", "stroke-width:5");
      S.line([[60, g - 60], [92, g - 92]], "bd-wire pl-thin"); S.dot(92, g - 92, 5, "f2");
      S.rect(w - 120, g - 66, 96, 56, "bd-box"); S.line([[w - 72, g - 10], [w - 72, g]]); C.label(w - 72, g - 38, "TV", "c");
      span(120, w - 130, g - 26, "20 m");
    } else if (c.kind === "line") {
      ground(); const h = c.h - 18, xs = [56, w / 2, w - 56];
      xs.forEach((x) => S.pylon(x, g, h));
      [0.66, 0.86, 1].forEach((k) => { for (let i = 0; i < 2; i++) S.line(D.linspace(0, 1, 20).map((q) => [xs[i] + q * (xs[i + 1] - xs[i]), g - h * k + 40 * q * (1 - q)]), k === 1 ? "pl-line s1 pl-thin" : "bd-wire pl-thin"); });
      if (c.label) C.label(w * 0.31, g - 4, c.label, "b", "c1");
    } else if (c.kind === "plant") {
      ground(); S.rect(20, g - 62, 120, 62, "bd-box"); [44, 76].forEach((x) => S.rect(x, g - 98, 18, 38, "bd-box"));
      C.label(80, g - 30, "plant", "c");
      [190, 250, 310].forEach((x) => S.person(x, g, 58)); C.arrowLine(340, g - 28, w - 24, g - 28);
    } else if (c.kind === "office") {
      const cx = w / 2, cy = c.h / 2;
      for (let k = 0; k < 10; k++) { const x = 34 + (k % 5) * (w - 68) / 4, y = k < 5 ? 18 : c.h - 18; S.line([[cx, cy], [x, y]], "bd-wire pl-thin"); S.rect(x - 18, y - 13, 36, 26, "bd-box"); }
      S.rect(cx - 30, cy - 12, 60, 24, "f1");
    }
    return null;
  };

  /* 4. one transmission mode: cfg { mode: simplex | half | full, w, h, blank } (blank: the two stations only) */
  W.duplex = function (host, c) {
    const C = App.canvas(host, c.w, c.h), bw = 64, bh = Math.min(86, c.h - 16), y = c.h / 2, L0 = bw + 10, L1 = c.w - bw - 10;
    C.box(2, y - bh / 2, bw, bh, "A"); C.box(c.w - bw - 2, y - bh / 2, bw, bh, "B", "alt");
    if (c.blank) return null;
    const two = c.mode !== "simplex", ya = two ? y - 18 : y, yb = y + 18;
    const arrows = [C.arrowLine(L0, ya, L1, ya)].concat(two ? [C.arrowLine(L1, yb, L0, yb)] : []);
    const dots = [];
    arrows.forEach((_, k) => { for (let j = 0; j < 3; j++) dots.push({ k, j, el: C.add(sv("circle", { r: 8, cy: k ? yb : ya, class: k ? "f3" : "f1" })) }); });
    const place = (t) => {
      const turn = Math.floor(t / 3) % 2;   // half-duplex: A and B send in turn
      dots.forEach((o) => {
        const ph = (t * 0.4 + o.j / 3) % 1, u = ph * (L1 - L0 - 44);
        o.el.setAttribute("cx", (o.k ? L1 - 12 - u : L0 + 12 + u).toFixed(1));
        o.el.style.opacity = c.mode === "half" && o.k !== turn ? 0 : 1;
      });
      if (c.mode === "half") arrows.forEach((a, k) => (a.style.opacity = k === turn ? 1 : 0.25));
    };
    place(0.4);
    const loop = App.anim.loop((t) => place(t + 0.4));
    return { onShow: () => loop.start(), onHide: () => loop.stop() };
  };

  /* 5. a chain of blocks with the gain of each one. cfg: { w, h, blocks: [[name, line 1, line 2]] } */
  W.chain = function (host, c) {
    const C = App.canvas(host, c.w, c.h), n = c.blocks.length, gap = 30, bw = (c.w - gap * (n + 1)) / n;
    c.blocks.forEach(([name, a, b], i) => {
      const x = gap + i * (bw + gap);
      C.arrowLine(x - gap + 2, 34, x - 2, 34);
      C.box(x, 4, bw, 60, name);
      if (a) C.label(x + bw / 2, 72, a, "t");
      if (b) C.label(x + bw / 2, 108, b, "t", "c2");
    });
    C.arrowLine(c.w - gap + 2, 34, c.w - 2, 34);
    return null;
  };

  /* 6. a scale of powers in dBm. cfg: { w, h, lo, hi, marks: [[dBm, text]] } */
  W.dbm = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), x = 78, Y = (v) => 20 + (c.hi - v) / (c.hi - c.lo) * (c.h - 40);
    S.line([[x, 8], [x, c.h - 8]], "pl-axis", "stroke-width:3");
    c.marks.forEach(([v, t]) => {
      S.dot(x, Y(v), 8, v === 0 ? "f3" : "f2");
      C.label(x - 18, Y(v), "<b>" + String(v).replace("-", "−") + "</b>", "r", v === 0 ? "c3" : "c2");
      C.label(x + 20, Y(v), t, "l");
    });
    return null;
  };

  /* 7. a quarter-wave antenna and the wave it sends, next to an object of known size. The antenna has
     the same height in pixels in every picture (it is always lambda/4): the object shows its real size. */
  const ANT = {
    am: { f: 1e6, m: 60, obj: "building" }, fm: { f: 1e8, m: 1.7, obj: "person" },
    mob: { f: 9e8, m: 0.15, obj: "phone" }, wifi: { f: 2.4e9, m: 0.026, obj: "coin" },
  };
  W.antenna = function (host, c) {
    const p = ANT[c.key], L = c.L || 50, k = L / (D.C / p.f / 4), C = App.canvas(host, c.w, c.h), S = shapes(C);   // k: pixels per metre
    const g = c.h - 8, ax = 24, hp = p.m * k, ox = c.w - 62;
    S.line([[0, g], [c.w, g]], "bd-wire pl-thin");
    if (p.obj === "building") {
      S.rect(ox - 20, g - hp, 40, hp, "bd-box");
      for (let y = g - hp + 9; y < g - 6; y += 11) S.line([[ox - 12, y], [ox + 12, y]], "pl-line sd pl-thin", "stroke-dasharray:5 5");
    } else if (p.obj === "person") S.person(ox, g, hp);
    else if (p.obj === "phone") { S.add("rect", { x: ox - hp * 0.24, y: g - hp, width: hp * 0.48, height: hp, rx: 7, class: "bd-box" }); S.rect(ox - hp * 0.18, g - hp * 0.9, hp * 0.36, hp * 0.74, "f1", "opacity:.2"); }
    else { S.add("circle", { cx: ox, cy: g - hp / 2, r: hp / 2, class: "f2", style: "opacity:.3" }); S.add("circle", { cx: ox, cy: g - hp / 2, r: hp / 2, class: "pl-line s2 pl-thin", style: "fill:none" }); }
    const yc = g - L / 2 - 2, A = L * 0.42, lam = 4 * L, x0 = ax + 14, x1 = c.w - 138, wave = S.add("path", { d: "", class: "pl-line s1 pl-thin" });
    const draw = (ph) => { let d = ""; for (let x = x0; x <= x1; x += 2) d += (d ? "L" : "M") + x + "," + (yc - A * Math.sin(TAU * (x - x0) / lam - ph)).toFixed(1); wave.setAttribute("d", d); };
    S.line([[ax, g], [ax, g - L]], "pl-line s2", "stroke-width:8");
    draw(0);
    const loop = App.anim.loop((t) => draw(TAU * 0.6 * t));
    return { onShow: () => loop.start(), onHide: () => loop.stop() };
  };

  /* 8. a quarter-wave monopole, its current, and its image in the ground plane. cfg: { w, h } */
  W.monopole = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), g = c.h / 2, L = g - 30, ax = 130, A = 78;
    const cur = (s) => D.linspace(0, 1, 40).map((q) => [ax + A * Math.cos(Math.PI / 2 * q), g - s * q * L]);
    [1, -1].forEach((s) => {
      const p = cur(s);
      S.add("path", { d: "M" + ax + "," + g + " L" + p.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" L") + "Z", class: "f2", style: "opacity:" + (s > 0 ? 0.25 : 0.1) });
      S.line(p, "pl-line s2 pl-thin", s > 0 ? "" : "stroke-dasharray:8 7");
      S.line([[ax, g - 4 * s], [ax, g - s * L]], "pl-line " + (s > 0 ? "s0" : "sd"), "stroke-width:8;stroke-linecap:butt" + (s > 0 ? "" : ";stroke-dasharray:14 8"));
    });
    S.line([[10, g], [c.w - 10, g]], "bd-wire", "stroke-width:6");
    const arrow = (a, b) => { C.arrowLine(64, (a + b) / 2, 64, b); C.arrowLine(64, (a + b) / 2, 64, a); };
    arrow(g - 6, g - L);
    C.label(54, g - L / 2, "$\\lambda/4$", "r", "c1");
    C.label(ax + A + 18, g - L * 0.42, "current", "l", "c2");
    C.label(ax + A + 18, g - 8, "ground plane", "bl");
    C.label(ax + A + 18, g + L * 0.5, "image", "l", "dim");
    return null;
  };

  /* 9. the path of a radio wave. cfg: { kind: ground | sky | sight, w, h } */
  W.wavePath = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), w = c.w, top = c.h - 34, R = w * w / 8 / 26;
    const E = (x) => top + (x - w / 2) * (x - w / 2) / (2 * R);   // the curved earth
    S.add("path", { d: "M0," + c.h + " L" + D.linspace(0, w, 60).map((x) => x.toFixed(1) + "," + E(x).toFixed(1)).join(" L") + " L" + w + "," + c.h + "Z", class: "fd", style: "opacity:.25" });
    S.line(D.linspace(0, w, 60).map((x) => [x, E(x)]), "bd-wire");
    const xa = 46, xb = w - 46, h = c.kind === "sight" ? 62 : 44;
    S.mast(xa, E(xa), h); S.mast(xb, E(xb), h);
    const ya = E(xa) - h, yb = E(xb) - h;
    if (c.kind === "ground") [0, 12].forEach((d) => S.line(D.linspace(xa + 18, xb - 18, 60).map((x) => [x, E(x) - 14 - d + 4 * Math.sin(x / 5)]), "pl-line s2 pl-thin"));
    if (c.kind === "sky") {
      S.rect(40, 0, w - 80, 34, "f4", "opacity:.25"); C.label(w / 2, 17, "ionosphere", "c", "c4");
      S.line([[xa + 4, ya - 6], [w / 2, 38], [xb - 4, yb - 6]], "pl-line s2");
    }
    if (c.kind === "sight") { C.arrowLine(xa + 8, ya, xb - 8, yb); C.label(w / 2, ya - 6, "a clear path", "b", "dim"); }
    return null;
  };

  /* 10. the radio bands, one above the other, with marks. cfg: { w, h, marks: [[f, text]] } */
  App.BANDS = [
    ["VLF", 3e3, "ground wave"], ["LF", 3e4, "ground wave"], ["MF", 3e5, "ground wave"], ["HF", 3e6, "sky wave"],
    ["VHF", 3e7, "line of sight"], ["UHF", 3e8, "line of sight"], ["SHF", 3e9, "line of sight"], ["EHF", 3e10, "line of sight"],
  ];
  const FILL = ["f4", "f5", "f2", "f3", "f1", "f4", "f5", "f2"];
  W.bandLadder = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), T = 17, rh = (c.h - 2 * T) / 8, Y = (f) => c.h - T - Math.log10(f / 3e3) * rh;
    App.BANDS.forEach(([name, f], i) => {
      S.rect(0, Y(f * 10) + 1, 78, rh - 2, FILL[i], "opacity:.28");
      C.label(39, (Y(f) + Y(f * 10)) / 2, name, "c");
    });
    for (let i = 0; i <= 8; i++) C.label(88, Y(3e3 * Math.pow(10, i)), App.fmtHz(3e3 * Math.pow(10, i)), "l", "tick");
    (c.marks || []).forEach(([f, t]) => {
      S.line([[192, Y(f)], [216, Y(f)]], "pl-line s2"); S.dot(216, Y(f), 7, "f2");
      C.label(232, Y(f), t, "l", "c2");
    });
    return null;
  };

  /* 11. services on the frequency axis; on the website a slider moves the marker. cfg: { f } */
  W.spectrumBar = function (host, cfg) {
    const H = 350, C = App.canvas(host, App.BW, H), S = shapes(C), y0 = 68, bh = 62, row = (k) => y0 + bh + 34 + k * 46;
    const X0 = 40, X1 = App.BW - 74, lo = Math.log10(3e3), hi = Math.log10(3e11), X = (f) => X0 + (Math.log10(f) - lo) / (hi - lo) * (X1 - X0);
    const rects = App.BANDS.map((b, i) => {
      const a = X(b[1]), z = X(b[1] * 10), r = S.rect(a, y0, z - a, bh, FILL[i], "opacity:.28");
      S.line([[a, y0 - 8], [a, H]], "pl-grid");
      C.label((a + z) / 2, y0 + bh / 2, b[0], "c");
      return r;
    });
    S.line([[X1, y0 - 8], [X1, H]], "pl-grid");
    for (let i = 0; i <= 8; i++) { const f = 3e3 * Math.pow(10, i); C.label(X(f), 0, App.fmtHz(f), "t", "tick"); }
    // [from, to, text, row]: a bar from the lowest to the highest frequency of the service, the name beside it
    [[4e4, 5e5, "power line carrier", 0], [88e6, 108e6, "FM radio", 0], [1.07e10, 1.275e10, "satellite TV", 0],
      [526.5e3, 1606.5e3, "AM radio", 1], [7e8, 2.6e9, "mobile phones", 1], [125e3, 125e3, "card reader", 2], [3e6, 3e7, "ships", 2],
      [1575.42e6, 1575.42e6, "GPS", 2], [7.7e10, 7.7e10, "car radar", 2], [2.4e9, 5.8e9, "Wi-Fi", 3]].forEach(([a, b, t, k]) => {
      const xa = X(a), w = Math.max(10, X(b) - xa);
      S.rect(a === b ? xa - 5 : xa, row(k) - 9, w, 18, "f0");
      C.label((a === b ? xa - 5 : xa) + w + 10, row(k), t, "l");
    });
    const ray = S.add("line", { x1: 0, y1: y0, x2: 0, y2: y0 + bh, class: "pl-line s2" });
    const mark = C.add(sv("path", { d: "", class: "f2" }));
    const read = ui.read("");
    const sl = ui.slider("$f$ =", { min: lo + 0.001, max: hi - 0.001, step: 0.005, value: Math.log10(cfg.f || 1e8), fmt: (v) => App.fmtHz(Math.pow(10, v)), w: 300 }, () => draw());
    function draw() {
      const f = Math.pow(10, sl.get()), k = Math.max(0, Math.min(7, Math.floor(Math.log10(f / 3e3)))), x = X(f);
      mark.setAttribute("d", "M" + x + "," + (y0 + 2) + " l-12,-26 h24 z"); ray.setAttribute("x1", x); ray.setAttribute("x2", x);
      rects.forEach((r, i) => (r.style.opacity = i === k ? 0.6 : 0.24));
      read.set("$\\lambda$ = " + App.fmtLen(D.C / f) + " · band <b>" + App.BANDS[k][0] + "</b> · " + App.BANDS[k][2]);
    }
    host.append(ui.row(sl, read));
    draw();
    return null;
  };
})();
