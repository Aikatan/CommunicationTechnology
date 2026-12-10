/* ============================================================
   widgets/ch05.js - Chapter 5: Angle Modulation
   Widgets with several states take cfg.fixed (one state on its own slide, no buttons)
   and cfg.all (all states together), so that the PowerPoint export needs no buttons.
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");
  const frac = (t) => ((t % 1) + 1) % 1;
  // the angle 2*pi * integral of f_i(t) (trapezoid rule)
  function phase(ts, fi) {
    const th = [0];
    for (let i = 1; i < ts.length; i++) th.push(th[i - 1] + Math.PI * (fi[i] + fi[i - 1]) * (ts[i] - ts[i - 1]));
    return th;
  }
  // an arrow (line + head) in an SVG, redrawn with set(x1, y1, x2, y2)
  function arrow(svg, cls) {
    const g = sv("g");
    const line = sv("line", { class: "pl-line " + cls });
    const head = sv("path", { class: "f" + cls.slice(1) });
    g.append(line, head);
    svg.appendChild(g);
    return {
      el: g,
      set(x1, y1, x2, y2) {
        const a = Math.atan2(y2 - y1, x2 - x1), L = Math.min(18, Math.hypot(x2 - x1, y2 - y1));
        const xe = x2 - L * Math.cos(a), ye = y2 - L * Math.sin(a), s = L / 18 * 8;
        line.setAttribute("x1", x1); line.setAttribute("y1", y1); line.setAttribute("x2", xe); line.setAttribute("y2", ye);
        head.setAttribute("d", "M" + x2 + "," + y2 + " L" + (xe + s * Math.sin(a)) + "," + (ye - s * Math.cos(a)) + " L" + (xe - s * Math.sin(a)) + "," + (ye + s * Math.cos(a)) + " Z");
      },
    };
  }
  // a single-pole RC low-pass filter applied n times (dt and RC in the same unit)
  function lowpass(x, dt, RC, n) {
    const k = dt / (RC + dt);
    let y = x;
    // start each stage at the mean, so the output has no start-up transient
    for (let j = 0; j < n; j++) { let v = y.reduce((a, b) => a + b, 0) / y.length; y = y.map((u) => (v += k * (u - v))); }
    return y;
  }
  // the y pixel of the middle of a plot's data area
  const midY = (H, pad) => pad.t + (H - pad.t - pad.b) / 2;

  /* 1. FM and PM of the same message: a tone, a triangle or a square wave.
     t in ms, f in kHz, message period 1 ms; both have a peak frequency deviation of 6 kHz. */
  const FC = 12, DF = 6;
  const MSG = {
    tone: { lab: "Tone", m: (t) => Math.cos(TAU * t), kp: 6,
      note: "FM: $f_i$ is highest at the peaks of $m(t)$. PM: $f_i$ is highest where $m(t)$ rises fastest." },
    tri: { lab: "Triangle", m: (t) => (frac(t) < 0.5 ? -1 + 4 * frac(t) : 3 - 4 * frac(t)), kp: 3 * Math.PI,
      note: "FM: $f_i$ rises and falls with $m(t)$. PM: one frequency for each slope of $m(t)$." },
    sq: { lab: "Square", m: (t) => (frac(t) < 0.5 ? 1 : -1), kp: Math.PI / 2,
      note: "FM: one frequency for each level of $m(t)$. PM: the phase jumps by 180° at each step." },
  };
  const fmOf = (ts, m) => phase(ts, m.map((v) => FC + DF * v)).map(Math.cos);
  const pmOf = (ts, m, kp) => ts.map((t, i) => Math.cos(TAU * FC * t + kp * m[i]));
  W.fmpm = function (host, cfg) {
    // all: the three messages side by side, one period each (small multiples)
    if (cfg.all) {
      const ts = D.linspace(0, 1, 2001), LW = 80, GAP = 16;
      const PW = Math.floor((App.BW - LW - 3 * GAP) / 3);
      const row = (lab, cls) => {
        const r = h("div", { class: "s-row", style: { gap: GAP + "px", alignItems: "center" } });
        r.appendChild(h("div", { class: cls, style: { width: LW + "px", flex: "none" }, html: App.rich(lab) }));
        host.appendChild(r);
        return r;
      };
      const head = row("", "");
      Object.keys(MSG).forEach((k) => head.appendChild(h("div", { style: { width: PW + "px", textAlign: "center" } }, MSG[k].lab)));
      const opt = (hgt, y) => ({ w: PW, h: hgt, x: [0, 1], y, xticks: [], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const rm = row("$m(t)$", "c2"), rf = row("FM", "c1"), rp = row("PM", "c3");
      Object.keys(MSG).forEach((k) => {
        const M = MSG[k], m = ts.map(M.m);
        App.plot(rm, opt(80, [-1.3, 1.3])).line(ts, m, "s2");
        App.plot(rf, opt(110, [-1.25, 1.25])).line(ts, fmOf(ts, m), "s1 pl-thin");
        const Pp = App.plot(rp, opt(110, [-1.25, 1.25]));
        Pp.line(ts, pmOf(ts, m, M.kp), "s3 pl-thin");
        if (k === "sq") Pp.dot(0.5, 0, "f5 s5", 7);
      });
      return null;
    }
    const ts = D.linspace(0, 2, 4001);
    const big = cfg.fixed ? 1.3 : 1;
    const common = { w: App.BW, x: [0, 2], xticks: [], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, pad: { l: 90, r: 40, t: 6, b: 6 } };
    const Pm = App.plot(host, Object.assign({ h: Math.round(80 * big), y: [-1.3, 1.3] }, common));
    Pm.labelPx(0, Math.round(40 * big), "$m(t)$", "l", "c2");
    const pm = Pm.line(ts, ts, "s2");
    const Pf = App.plot(host, Object.assign({ h: Math.round(108 * big), y: [-1.25, 1.25] }, common));
    Pf.labelPx(0, Math.round(54 * big), "FM", "l", "c1");
    const pf = Pf.line(ts, ts, "s1 pl-thin");
    const Pp = App.plot(host, Object.assign({ h: Math.round(108 * big), y: [-1.25, 1.25] }, common));
    Pp.labelPx(0, Math.round(54 * big), "PM", "l", "c3");
    const pp = Pp.line(ts, ts, "s3 pl-thin");
    const gJ = Pp.layer();
    const read = ui.read("");
    Object.assign(read.el.style, { whiteSpace: "normal", flex: "1", minWidth: "0" });
    function draw(k) {
      const M = MSG[k], m = ts.map(M.m);
      Pm.set(pm, ts, m);
      Pf.set(pf, ts, fmOf(ts, m));
      Pp.set(pp, ts, pmOf(ts, m, M.kp));
      Pp.clear(gJ);
      if (k === "sq") [0.5, 1, 1.5].forEach((t) => Pp.dot(t, 0, "f5 s5", 8, gJ));
      if (!cfg.fixed) read.set(M.note);
    }
    // fixed: one message on its own slide; the slide text gives the note
    if (cfg.fixed) { draw(cfg.start || "tone"); return null; }
    const seg = ui.seg(Object.keys(MSG).map((k) => [k, MSG[k].lab]), cfg.start || "tone", (v) => draw(v));
    host.append(ui.row(seg, read));
    draw(seg.get());
    return null;
  };

  /* 2. tone FM: the instantaneous frequency and the signal; beta = df/fm.
     cfg.df, cfg.fm (kHz); cfg.fixed: no sliders; cfg.all: [fm, ...] with one df, f_i(t) overlaid */
  W.fmTone = function (host, cfg) {
    const fc = 16, ts = D.linspace(0, 2, 4001);                 // t in ms, f in kHz
    const df0 = cfg.df == null ? 4 : cfg.df;
    if (cfg.all) {
      const FMS = cfg.all.length ? cfg.all : [1, 2], CLS = ["2", "4"];
      const F = App.plot(host, { w: App.BW, h: 140, x: [0, 2], y: [6, 26], xticks: [], yticks: [8, 16, 24], grid: false, pad: { l: 200, r: 100, t: 10, b: 10 } });
      F.labelPx(0, 70, "$f_i(t)$ (kHz)", "l");
      F.hline(fc, "sd pl-dash");
      FMS.forEach((fm, k) => F.line(ts, ts.map((t) => fc + df0 * Math.cos(TAU * fm * t)), "s" + CLS[k]));
      FMS.forEach((fm, k) => {
        const last = k === FMS.length - 1, H = last ? 160 : 116;
        const pad = { l: 200, r: 100, t: 6, b: last ? 44 : 6 };
        const S = App.plot(host, Object.assign({ w: App.BW, h: H, x: [0, 2], y: [-1.3, 1.3], xticks: last ? [0, 0.5, 1, 1.5, 2] : [], yticks: [], yaxisLine: false, grid: false, pad },
          last ? { xlabel: "$t$ (ms)", xlabelAnchor: "bl" } : {}));
        S.labelPx(0, midY(H, pad), "$f_m$ = " + num(fm, 1) + " kHz", "l", "c" + CLS[k]);
        S.line(ts, ts.map((t) => Math.cos(TAU * fc * t + (df0 / fm) * Math.sin(TAU * fm * t))), "s1 pl-thin");
      });
      return null;
    }
    const hF = cfg.fixed ? 170 : 140, hS = cfg.fixed ? 200 : 170;
    const F = App.plot(host, { w: App.BW, h: hF, x: [0, 2], y: [6, 26], xticks: [], yticks: [8, 16, 24], grid: false, pad: { l: 200, r: 100, t: 10, b: 10 } });
    F.labelPx(0, hF / 2, "$f_i(t)$ (kHz)", "l", "c2");
    F.hline(fc, "sd pl-dash");
    const fiL = F.line(ts, ts, "s2");
    const S = App.plot(host, { w: App.BW, h: hS, x: [0, 2], y: [-1.3, 1.3], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], yaxisLine: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", grid: false, pad: { l: 200, r: 100, t: 6, b: 44 } });
    S.labelPx(0, midY(hS, { t: 6, b: 44 }), "$s(t)$", "l", "c1");
    const sp = S.line(ts, ts, "s1 pl-thin");
    const read = ui.read("");
    function draw(df, fm) {
      const b = df / fm;
      F.set(fiL, ts, ts.map((t) => fc + df * Math.cos(TAU * fm * t)));
      S.set(sp, ts, ts.map((t) => Math.cos(TAU * fc * t + b * Math.sin(TAU * fm * t))));
      read.set(cfg.fixed
        ? "$\\Delta f$ = " + num(df, 0) + " kHz, $f_m$ = " + num(fm, 1) + " kHz: $\\beta = \\Delta f/f_m$ = <b>" + num(b, 2) + "</b>"
        : "$f_i$ from " + num(fc - df, 0) + " kHz to " + num(fc + df, 0) + " kHz · $\\beta = \\Delta f/f_m$ = <b>" + num(b, 2) + "</b>");
    }
    if (cfg.fixed) { draw(df0, cfg.fm || 1); host.append(ui.row(read)); return null; }
    const sD = ui.slider("$\\Delta f$ =", { min: 0, max: 8, step: 1, value: df0, digits: 0, unit: "kHz", w: 260 }, () => draw(sD.get(), sF.get()));
    const sF = ui.slider("$f_m$ =", { min: 0.5, max: 2, step: 0.5, value: cfg.fm || 1, fmt: (v) => num(v, 1), unit: "kHz", w: 260 }, () => draw(sD.get(), sF.get()));
    host.append(ui.row(sD, sF), ui.row(read));
    draw(sD.get(), sF.get());
    return null;
  };

  /* 3. phasors of AM and of narrowband FM, in a frame that turns with the carrier.
     The side frequencies have the size B/2 each (AM: mu = B; NBFM: beta = B). */
  const B = 0.4;
  // the sum relative to the carrier: AM 1 + B cos(wt); NBFM 1 + j B sin(wt)
  const zOf = (mode, t) => (mode === "am" ? [1 + B * Math.cos(TAU * t), 0] : [1, B * Math.sin(TAU * t)]);
  function phasorPanel(parent, CW, CH, ox, oy, R) {
    const C = App.canvas(parent, CW, CH);
    C.add(sv("line", { x1: 10, y1: oy, x2: CW - 6, y2: oy, class: "pl-axis" }));
    const locus = C.add(sv("line", { class: "pl-line pl-thin sd pl-dash" }));
    // the sum first, so that the carrier is drawn on top of it when they lie on one line (AM)
    const vR = arrow(C.svg, "s1"), vC = arrow(C.svg, "s4"), vU = arrow(C.svg, "s3"), vL = arrow(C.svg, "s3");
    C.label(ox + R / 2, oy + 8, "$A_c$", "t", "c4");
    return function draw(mode, u) {
      const X = (re) => ox + R * re, Y = (im) => oy - R * im;
      const w = TAU * u;
      const ux = 1 + (B / 2) * Math.cos(w), uy = (B / 2) * Math.sin(w);
      const [zx, zy] = zOf(mode, u);
      vC.set(X(0), Y(0), X(1), Y(0));
      vU.set(X(1), Y(0), X(ux), Y(uy));
      vL.set(X(ux), Y(uy), X(zx), Y(zy));
      vR.set(X(0), Y(0), X(zx), Y(zy));
      if (mode === "am") { locus.setAttribute("x1", X(1 - B)); locus.setAttribute("x2", X(1 + B)); locus.setAttribute("y1", oy); locus.setAttribute("y2", oy); }
      else { locus.setAttribute("x1", X(1)); locus.setAttribute("x2", X(1)); locus.setAttribute("y1", Y(B)); locus.setAttribute("y2", Y(-B)); }
    };
  }
  W.nbfmPhasor = function (host, cfg) {
    const U = cfg.u == null ? 0.2 : cfg.u;
    // all: AM and NBFM side by side
    if (cfg.all) {
      const row = h("div", { class: "s-row", style: { gap: "40px", justifyContent: "center" } });
      host.appendChild(row);
      [["am", "AM"], ["fm", "Narrowband FM"]].forEach(([mode, lab]) => {
        const col = h("div", { class: "s-col", style: { gap: "8px", alignItems: "center" } });
        row.appendChild(col);
        col.appendChild(h("div", null, lab));
        phasorPanel(col, 520, 330, 70, 165, 240)(mode, U);
      });
      return null;
    }
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const CW = 380, CH = 330;
    const drawPh = phasorPanel(row, CW, CH, 30, 165, 200);
    const col = h("div", { style: { display: "flex", flexDirection: "column", gap: "8px" } });
    row.appendChild(col);
    const PW = App.BW - CW - 40;
    const PA = App.plot(col, { w: PW, h: 161, x: [0, 2], y: [0, 1.8], xticks: [], yticks: [0, 1], grid: false, pad: { l: 56, r: 30, t: 44, b: 8 } });
    PA.labelPx(68, 2, "amplitude / $A_c$", "tl", "c2");
    const PP = App.plot(col, { w: PW, h: 161, x: [0, 2], y: [-45, 45], xticks: [], yticks: [-30, 0, 30], xaxis: "zero", grid: false, pad: { l: 56, r: 30, t: 44, b: 8 } });
    PP.labelPx(68, 2, "phase (degrees)", "tl", "c3");
    const ts = D.linspace(0, 2, 401);
    const aF = PA.line(ts, ts, "sd pl-dash pl-thin"), aT = PA.line(ts, ts, "s2");
    const pF = PP.line(ts, ts, "sd pl-dash pl-thin"), pT = PP.line(ts, ts, "s3");
    const gA = PA.layer(), gP = PP.layer();
    let mode = cfg.mode || "am", u = U;
    const read = ui.read("");
    const amp = (t) => Math.hypot(...zOf(mode, t)), ph = (t) => Math.atan2(zOf(mode, t)[1], zOf(mode, t)[0]) * 180 / Math.PI;
    function draw() {
      drawPh(mode, u);
      PA.set(aF, ts, ts.map(amp)); PP.set(pF, ts, ts.map(ph));
      // fixed: the whole trace; animated: the trace up to the present time u
      const part = cfg.fixed ? ts : ts.filter((t) => t <= u);
      PA.set(aT, part, part.map(amp)); PP.set(pT, part, part.map(ph));
      PA.clear(gA); PP.clear(gP);
      PA.dot(u, amp(u), "f2 s2", 8, gA); PP.dot(u, ph(u), "f3 s3", 8, gP);
      if (!cfg.fixed) read.set(mode === "am" ? "The sum stays on the carrier line: <b>the amplitude changes</b>." : "The sum is at 90° to the carrier: <b>the phase changes</b>.");
    }
    if (cfg.fixed) { draw(); return null; }
    const loop = App.anim.loop((t, dt) => { u = (u + dt * 0.25) % 2; draw(); });
    const btn = ui.button("Pause", () => { if (loop.running) { loop.stop(); btn.textContent = "Play"; } else { loop.start(); btn.textContent = "Pause"; } });
    const seg = ui.seg([["am", "AM"], ["fm", "Narrowband FM"]], mode, (v) => { mode = v; draw(); });
    host.append(ui.row(seg, btn), ui.row(read));
    draw();
    return { onShow: () => { if (btn.textContent === "Pause") loop.start(); }, onHide: () => loop.stop() };
  };

  /* 4. the spectrum of tone FM: Bessel lines and Carson's bandwidth.
     cfg.beta; cfg.fixed: no slider; cfg.all: [beta, ...] as small multiples */
  const NL = 12;
  // draw the lines for beta into plot P (layer g, band path); returns the power fraction inside Carson's band
  function besselLines(P, g, band, beta) {
    const nc = Math.floor(beta + 1 + 1e-9), xc = beta + 1;
    band.setAttribute("d", "M" + P.X(-xc) + "," + P.Y(0) + "L" + P.X(-xc) + "," + P.Y(1.06) + "L" + P.X(xc) + "," + P.Y(1.06) + "L" + P.X(xc) + "," + P.Y(0) + "Z");
    band.style.opacity = 0.35;
    P.clear(g);
    let inside = 0;
    for (let n = -NL; n <= NL; n++) {
      const a = D.besselJ(n, beta);
      if (Math.abs(n) <= nc) inside += a * a;
      // lines below 1 % of A_c are left out: they would show only as arrow heads
      if (Math.abs(a) > 0.01) P.stems([n], [Math.abs(a)], n === 0 ? "1" : "2", { arrow: true }, g);
    }
    return inside;
  }
  const pct = (x) => (x > 0.9995 ? "more than 99.9 %" : num(100 * x, 1) + " %");
  W.besselSpec = function (host, cfg) {
    if (cfg.all) {
      const BS = cfg.all.length ? cfg.all : [0.25, 2.405, 5];
      BS.forEach((beta, k) => {
        const last = k === BS.length - 1, H = last ? 174 : 130;
        const pad = { l: 72, r: 170, t: 8, b: last ? 44 : 4 };
        const P = App.plot(host, Object.assign({ w: App.BW, h: H, x: [-12.6, 12.6], y: [0, 1.12], xticks: last ? [-12, -8, -4, 0, 4, 8, 12] : [], yticks: [], grid: false, pad },
          last ? { xlabel: "$n$", xlabelAnchor: "bl" } : {}));
        const band = P.area([0, 1], [1.06, 1.06], "f3");
        besselLines(P, P.layer(), band, beta);
        P.labelPx(App.BW - 150, midY(H, pad), "$\\beta$ = " + num(beta, 3), "l");
      });
      return null;
    }
    const P = App.plot(host, { w: App.BW, h: 320, x: [-12.6, 12.6], y: [0, 1.12], xticks: [-12, -8, -4, 0, 4, 8, 12], yticks: [0, 0.5, 1], ylabel: "$|J_n(\\beta)|$", xlabel: "$n$", xlabelAnchor: "bl", grid: false, pad: { l: 72, r: 60, t: 44, b: 44 } });
    const band = P.area([0, 1], [1.06, 1.06], "f3");
    const g = P.layer();
    const lab = P.label(0, 0, "", "b", "c1");
    const read = ui.read("");
    function draw(beta) {
      const inside = besselLines(P, g, band, beta);
      const j0 = D.besselJ(0, beta);
      P.move(lab, 0, Math.max(Math.abs(j0), 0.002), num(Math.abs(j0), 3));
      read.set((cfg.fixed ? "$\\beta$ = " + num(beta, 3) + " · " : "") + "Carson: $B_T = 2(\\beta + 1)f_m$ = <b>" + num(2 * (beta + 1), 2) + "$f_m$</b> · power inside the band: <b>" + pct(inside) + "</b>");
    }
    const b0 = cfg.beta == null ? 2 : cfg.beta;
    if (cfg.fixed) { draw(b0); host.append(ui.row(read)); return null; }
    const sB = ui.slider("$\\beta$ =", { min: 0, max: 8, step: 0.1, value: b0, fmt: (v) => num(v, 1), w: 300 }, () => draw(sB.get()));
    host.append(ui.row(sB), ui.row(read));
    draw(sB.get());
    return null;
  };

  /* 5. the Armstrong FM transmitter: f_c and delta f at each point (stepper; the last step shows every value) */
  W.armstrong = function (host) {
    const C = App.canvas(host, App.BW, 270);
    const y0 = 20, bh = 70, ym = y0 + bh / 2;
    C.label(0, ym, "$m(t)$", "l");
    C.arrowLine(58, ym, 74, ym);
    const BX = [[76, 70, "$\\int$"], [180, 140, "NB PM"], [420, 90, "×50"], [630, 130, "Mixer"], [880, 100, "×100"]];
    const boxes = BX.map(([x, w, t]) => C.box(x, y0, w, bh, t));
    C.arrowLine(146, ym, 176, ym);
    [[320, 416], [510, 626], [760, 876], [980, 1112]].forEach(([a, b2]) => C.arrowLine(a + 2, ym, b2, ym));
    const xtal = C.box(170, 200, 160, 60, "100 kHz", "alt"), lo = C.box(630, 200, 130, 60, "4 MHz", "alt");
    C.label(164, 230, "crystal", "r", "dim"); C.label(624, 230, "LO", "r", "dim");
    C.arrowLine(250, 198, 250, y0 + bh + 4); C.arrowLine(695, 198, 695, y0 + bh + 4);
    C.label(0, 130, "$f_c$", "l", "c1"); C.label(0, 170, "$\\Delta f$", "l", "c2");
    const XS = [370, 570, 820, 1050], LET = ["A", "B", "C", "D"];
    const VALS = [["100 kHz", "15 Hz"], ["5 MHz", "750 Hz"], ["1 MHz", "750 Hz"], ["100 MHz", "75 kHz"]];
    XS.forEach((x, i) => C.label(x, ym - 6, LET[i], "b", "dim"));
    const vals = XS.map((x, i) => [C.label(x, 130, VALS[i][0], "c", "c1"), C.label(x, 170, VALS[i][1], "c", "c2")]);
    const parts = [[boxes[0], boxes[1], xtal], [boxes[2]], [boxes[3], lo], [boxes[4]]];
    const notes = [
      "The integrator and the narrowband phase modulator make NBFM. The crystal oscillator keeps $f_c$ = 100 kHz stable.",
      "The multiplier ×50 multiplies $f_c$ and $\\Delta f$ by 50.",
      "The mixer subtracts the LO frequency, 4 MHz. $f_c$ changes, but $\\Delta f$ does not change.",
      "The multiplier ×100 gives $f_c$ = 100 MHz and $\\Delta f$ = 75 kHz, the values of FM broadcasting.",
    ];
    const S = App.anim.stepper({
      steps: notes.map((note) => ({ note })),
      onStep(i) {
        parts.forEach((p, k) => p.forEach((bx) => (bx.r.style.stroke = k === i ? "var(--c3)" : "")));
        vals.forEach((v, k) => v.forEach((n) => (n.style.visibility = k <= i ? "visible" : "hidden")));
      },
    });
    host.appendChild(S.el);
    return S;
  };

  /* 6. the FM discriminator, one block per slide: cfg.step = "lim" (limiter), "diff" (differentiator)
     or "env" (envelope detector). Each slide shows the input and the output of that block. */
  W.discrim = function (host, cfg) {
    const fc = 20, df = 8, ts = D.linspace(0, 2, 8001);        // fm = 1 kHz, t in ms
    const th = ts.map((t) => TAU * fc * t + df * Math.sin(TAU * t));
    const fi = ts.map((t) => fc + df * Math.cos(TAU * t)), fmax = fc + df;
    // noise and fading: a slow, modest change of the amplitude
    const a = ts.map((t) => 1 + 0.25 * Math.sin(TAU * 1.7 * t + 1) + 0.12 * Math.sin(TAU * 4.3 * t));
    const rx = th.map((v, i) => a[i] * Math.cos(v)), lim = th.map(Math.cos);
    const dif = th.map((v, i) => -fi[i] / fmax * Math.sin(v)), env = fi.map((v) => v / fmax);
    const mean = env.reduce((p, q) => p + q, 0) / env.length;
    const out = env.map((v) => (v - mean) / (1 - mean));        // the message, after the DC is removed
    const plot = (last, lab, cls, y) => {
      const H = last ? 214 : 170, pad = { l: 130, r: 100, t: 6, b: last ? 44 : 6 };
      const P = App.plot(host, Object.assign({ w: App.BW, h: H, x: [0, 2], y, xticks: last ? [0, 0.5, 1, 1.5, 2] : [], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, pad },
        last ? { xlabel: "$t$ (ms)", xlabelAnchor: "bl" } : {}));
      P.labelPx(0, midY(H, pad), lab, "l", cls);
      return P;
    };
    const withEnv = (P) => { P.line(ts, dif, "s4 pl-thin"); P.line(ts, env, "s2 pl-dash"); P.line(ts, env.map((v) => -v), "s2 pl-dash"); };
    const step = cfg.step || "lim";
    if (step === "lim") {
      plot(false, "input", "c1", [-1.45, 1.45]).line(ts, rx, "s1 pl-thin");
      plot(true, "output", "c3", [-1.45, 1.45]).line(ts, lim, "s3 pl-thin");
    } else if (step === "diff") {
      plot(false, "input", "c3", [-1.2, 1.2]).line(ts, lim, "s3 pl-thin");
      withEnv(plot(true, "output", "c4", [-1.2, 1.2]));
    } else {
      withEnv(plot(false, "input", "c4", [-1.2, 1.2]));
      plot(true, "output", "c2", [-1.3, 1.3]).line(ts, out, "s2");
    }
    return null;
  };

  /* 7. the zero-crossing detector: one fixed pulse per cycle, then a low-pass filter */
  W.zeroCross = function (host) {
    const fc = 10, df = 5, tau = 0.03, ts = D.linspace(0, 2, 8001), dt = ts[1] - ts[0];
    const th = ts.map((t) => TAU * fc * t + df * Math.sin(TAU * t));
    const s = th.map(Math.cos);
    const ups = [];
    for (let i = 1; i < ts.length; i++) if (s[i - 1] < 0 && s[i] >= 0) ups.push(ts[i]);
    const p = ts.map((t) => (ups.some((u) => t >= u && t < u + tau) ? 1 : 0));
    const avg = lowpass(p, dt, 0.04, 3);
    const A = App.plot(host, { w: App.BW, h: 150, x: [0, 2], y: [-1.3, 1.3], xticks: [], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, pad: { l: 20, r: 100, t: 6, b: 6 } });
    A.line(ts, s, "s1 pl-thin");
    ups.forEach((u) => A.dot(u, 0, "f5 s5", 6));
    const Bp = App.plot(host, { w: App.BW, h: 230, x: [0, 2], y: [-0.08, 1.15], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], yaxisLine: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", grid: false, pad: { l: 20, r: 100, t: 6, b: 44 } });
    Bp.line(ts, p, "s2 pl-thin").style.opacity = 0.55;
    Bp.line(ts, ts.map((t) => tau * (fc + df * Math.cos(TAU * (t - 0.115)))), "sd pl-dash");
    Bp.line(ts, avg, "s3");
    return null;
  };

  /* 8. the PLL demodulator: block diagram, and the VCO frequency change against the loop gain K.
     cfg.fixed: no slider, K = cfg.K */
  W.pllTrack = function (host, cfg) {
    const C = App.canvas(host, App.BW, 130);
    const y0 = 30, bh = 60, ym = y0 + bh / 2;
    C.label(0, ym, "FM in", "l");
    C.arrowLine(86, ym, 106, ym);
    C.box(108, y0, 240, bh, "Phase detector");
    C.arrowLine(350, ym, 436, ym);
    C.box(438, y0, 200, bh, "Loop filter");
    C.arrowLine(640, ym, 806, ym);
    C.box(808, y0, 120, bh, "VCO");
    C.add(sv("path", { d: "M928," + ym + " H968 V8 H228 V" + (y0 - 18), class: "bd-wire", fill: "none" }));
    C.arrowLine(228, 10, 228, y0 - 2);
    C.add(sv("circle", { cx: 720, cy: ym, r: 5, class: "bd-arrow" }));
    C.add(sv("path", { d: "M720," + ym + " V112", class: "bd-wire", fill: "none" }));
    C.arrowLine(720, 112, 1000, 112);
    C.label(1008, 112, "$v(t)$", "l", "c3");
    const P = App.plot(host, { w: App.BW, h: 240, x: [0, 4], y: [-3.4, 3.4], xticks: [0, 1, 2, 3, 4], yticks: [-2, 0, 2], ylabel: "kHz", xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 72, r: 100, t: 30, b: 44 } });
    const df = 2, fm = 0.5, dt = 0.0005;
    const ts = D.linspace(0, 4, Math.round(4 / dt) + 1);
    const thi = ts.map((t) => (df / fm) * Math.sin(TAU * fm * t));
    P.line(ts, ts.map((t) => df * Math.cos(TAU * fm * t)), "sd pl-dash");
    const out = P.line(ts, ts, "s3");
    const KS = [0.5, 1, 2, 5, 10, 20];
    const read = ui.read("");
    function draw(K) {
      let thv = 0, emax = 0;
      // first-order loop: the VCO frequency offset is v = K sin(phase error), in kHz
      const v = ts.map((t, i) => {
        const e = thi[i] - thv, y = K * Math.sin(e);
        emax = Math.max(emax, Math.abs(e));
        thv += TAU * y * dt;
        return y;
      });
      P.set(out, ts, v);
      read.set(emax > Math.PI ? "<b class='bad'>not locked</b>: cycle slips"
        : emax > 1 ? "locked, but the output is <b>distorted</b>"
        : "<b class='ok'>locked</b>: the VCO follows the input, so $v(t)$ has the shape of $m(t)$");
    }
    if (cfg.fixed) { draw(cfg.K || 10); host.appendChild(ui.row(read)); return null; }
    const k0 = KS.indexOf(cfg.K == null ? 10 : cfg.K);
    const sK = ui.slider("loop gain $K$ =", { min: 0, max: KS.length - 1, step: 1, value: k0 < 0 ? 4 : k0, fmt: (k) => num(KS[k], 1), unit: "kHz", w: 240 }, () => draw(KS[sK.get()]));
    host.appendChild(ui.row(sK, read));
    draw(KS[sK.get()]);
    return null;
  };

  /* 9. pre-emphasis and de-emphasis: the noise density at the discriminator output.
     cfg.tau (us); cfg.fixed: no buttons; cfg.all: 50 us and 75 us on one graph */
  W.preEmph = function (host, cfg) {
    const Wk = 15, fs = D.linspace(0, Wk, 601);
    const f1Of = (tau) => 1000 / (TAU * tau);                  // kHz
    const H2 = (tau) => (f) => 1 / (1 + (f / f1Of(tau)) ** 2);
    // the noise power after de-emphasis, in dB against no de-emphasis (noise density grows with f^2)
    const gainDb = (tau) => { const x = Wk / f1Of(tau); return 10 * Math.log10(x ** 3 / (3 * (x - Math.atan(x)))); };
    const P = App.plot(host, { w: App.BW, h: 340, x: [0, 15.6], y: [0, 1.1], xticks: [0, 3, 6, 9, 12, 15], yticks: [0, 0.5, 1], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 72, r: 110, t: 20, b: 44 } });
    P.line(fs, fs.map((f) => (f / Wk) ** 2), "sd pl-dash");
    P.label(12, 0.64, "noise without de-emphasis", "br", "dim");
    const read = ui.read("");
    if (cfg.all) {
      [[50, "3"], [75, "4"]].forEach(([tau, c]) => {
        const n = fs.map((f) => (f / Wk) ** 2 * H2(tau)(f));
        P.area(fs, n, "f" + c).style.opacity = 0.5;
        P.line(fs, n, "s" + c);
        P.line(fs, fs.map(H2(tau)), "s" + c);
      });
      P.label(4.6, H2(50)(4.6), "50 µs", "bl", "c3");
      P.label(2.6, H2(75)(2.6), "75 µs", "tr", "c4");
      read.set("noise power after de-emphasis: <b>" + num(-gainDb(50), 1) + " dB</b> with 50 µs, <b>" + num(-gainDb(75), 1) + " dB</b> with 75 µs");
      host.appendChild(ui.row(read));
      return null;
    }
    const gN = P.layer();
    const hL = P.line(fs, fs, "s3");
    const hLab = P.label(1.6, 1, "de-emphasis $|H(f)|^2$", "bl", "c3");
    P.label(8.4, 0.16, "noise after de-emphasis", "bl", "c5");
    function draw(tau) {
      const f1 = tau ? f1Of(tau) : Infinity;
      const h2 = (f) => 1 / (1 + (f / f1) ** 2);
      P.set(hL, fs, fs.map(h2));
      P.move(hLab, 1.6, h2(1.6));
      P.clear(gN);
      const nAfter = fs.map((f) => (f / Wk) ** 2 * h2(f));
      P.area(fs, nAfter, "f5", 0, gN).style.opacity = 0.6;
      P.line(fs, nAfter, "s5", gN);
      if (!tau) { read.set("no de-emphasis: the noise grows as $f^2$"); return; }
      read.set("$f_1 = 1/(2\\pi\\tau)$ = <b>" + num(f1, 2) + " kHz</b> · the noise power falls by <b>" + num(gainDb(tau), 1) + " dB</b>");
    }
    const t0 = cfg.tau == null ? 50 : cfg.tau;
    if (cfg.fixed) { draw(t0); host.appendChild(ui.row(read)); return null; }
    const seg = ui.seg([[0, "none"], [50, "50 µs"], [75, "75 µs"]], t0, (v) => draw(v));
    host.appendChild(ui.row(seg, read));
    draw(t0);
    return null;
  };
})();
