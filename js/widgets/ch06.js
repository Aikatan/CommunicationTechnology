/* ============================================================
   widgets/ch06.js - Chapter 6: Angle Modulation
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");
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

  /* 1. FM and PM of the same message: a tone, a triangle or a square wave */
  W.fmpm = function (host, cfg) {
    const fc = 12, df = 6, ts = D.linspace(0, 2, 4001);       // t in ms, f in kHz, message period 1 ms
    const frac = (t) => ((t % 1) + 1) % 1;
    const MSG = {
      tone: { lab: "Tone", m: (t) => Math.cos(TAU * t), kp: 6,
        note: "FM: $f_i$ is highest at the peaks of $m(t)$. PM: $f_i$ is highest where $m(t)$ rises fastest." },
      tri: { lab: "Triangle", m: (t) => (frac(t) < 0.5 ? -1 + 4 * frac(t) : 3 - 4 * frac(t)), kp: 3 * Math.PI,
        note: "FM: $f_i$ rises and falls with $m(t)$. PM: one frequency for each slope of $m(t)$." },
      sq: { lab: "Square", m: (t) => (frac(t) < 0.5 ? 1 : -1), kp: Math.PI / 2,
        note: "FM: one frequency for each level of $m(t)$. PM: the phase jumps by 180° at each step." },
    };
    const common = { w: App.BW, x: [0, 2], xticks: [], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, pad: { l: 90, r: 40, t: 6, b: 6 } };
    const Pm = App.plot(host, Object.assign({ h: 80, y: [-1.3, 1.3] }, common));
    Pm.labelPx(0, 40, "$m(t)$", "l", "c2");
    const pm = Pm.line(ts, ts, "s2");
    const Pf = App.plot(host, Object.assign({ h: 108, y: [-1.25, 1.25] }, common));
    Pf.labelPx(0, 54, "FM", "l", "c1");
    const pf = Pf.line(ts, ts, "s1 pl-thin");
    const Pp = App.plot(host, Object.assign({ h: 108, y: [-1.25, 1.25] }, common));
    Pp.labelPx(0, 54, "PM", "l", "c3");
    const pp = Pp.line(ts, ts, "s3 pl-thin");
    const gJ = Pp.layer();
    const read = ui.read("");
    Object.assign(read.el.style, { whiteSpace: "normal", flex: "1", minWidth: "0" });
    function draw(k) {
      const M = MSG[k], m = ts.map(M.m);
      Pm.set(pm, ts, m);
      Pf.set(pf, ts, phase(ts, m.map((v) => fc + df * v)).map(Math.cos));
      Pp.set(pp, ts, ts.map((t, i) => Math.cos(TAU * fc * t + M.kp * m[i])));
      Pp.clear(gJ);
      if (k === "sq") [0.5, 1, 1.5].forEach((t) => Pp.dot(t, 0, "f5 s5", 8, gJ));
      read.set(M.note);
    }
    const seg = ui.seg(Object.keys(MSG).map((k) => [k, MSG[k].lab]), cfg.start || "tone", (v) => draw(v));
    host.append(ui.row(seg, read));
    draw(seg.get());
    return null;
  };

  /* 2. tone FM: the instantaneous frequency and the signal; beta = df/fm */
  W.fmTone = function (host, cfg) {
    const fc = 16, ts = D.linspace(0, 2, 4001);                 // t in ms, f in kHz
    const F = App.plot(host, { w: App.BW, h: 140, x: [0, 2], y: [6, 26], xticks: [], yticks: [8, 16, 24], grid: false, pad: { l: 200, r: 100, t: 10, b: 10 } });
    F.labelPx(0, 70, "$f_i(t)$ (kHz)", "l", "c2");
    F.hline(fc, "sd pl-dash");
    const fiL = F.line(ts, ts, "s2");
    const S = App.plot(host, { w: App.BW, h: 170, x: [0, 2], y: [-1.3, 1.3], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], yaxisLine: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", grid: false, pad: { l: 200, r: 100, t: 6, b: 44 } });
    S.labelPx(0, 63, "$s(t)$", "l", "c1");
    const sp = S.line(ts, ts, "s1 pl-thin");
    const read = ui.read("");
    const sD = ui.slider("$\\Delta f$ =", { min: 0, max: 8, step: 1, value: cfg.df == null ? 4 : cfg.df, digits: 0, unit: "kHz", w: 260 }, () => draw());
    const sF = ui.slider("$f_m$ =", { min: 0.5, max: 2, step: 0.5, value: cfg.fm || 1, fmt: (v) => num(v, 1), unit: "kHz", w: 260 }, () => draw());
    function draw() {
      const df = sD.get(), fm = sF.get(), b = df / fm;
      F.set(fiL, ts, ts.map((t) => fc + df * Math.cos(TAU * fm * t)));
      S.set(sp, ts, ts.map((t) => Math.cos(TAU * fc * t + b * Math.sin(TAU * fm * t))));
      read.set("$f_i$ from " + num(fc - df, 0) + " kHz to " + num(fc + df, 0) + " kHz · $\\beta = \\Delta f/f_m$ = <b>" + num(b, 2) + "</b> rad");
    }
    host.append(ui.row(sD, sF), ui.row(read));
    draw();
    return null;
  };

  /* 3. phasors of AM and of narrowband FM, in a frame that turns with the carrier */
  W.nbfmPhasor = function (host, cfg) {
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const CW = 380, CH = 330, ox = 30, oy = 165, R = 200, b = 0.6;
    const C = App.canvas(row, CW, CH);
    C.add(sv("line", { x1: 10, y1: oy, x2: CW - 6, y2: oy, class: "pl-axis" }));
    const locus = C.add(sv("line", { class: "pl-line pl-thin sd pl-dash" }));
    const vC = arrow(C.svg, "s4"), vU = arrow(C.svg, "s3"), vL = arrow(C.svg, "s3"), vR = arrow(C.svg, "s1");
    C.label(ox + R / 2, oy + 8, "$A_c$", "t", "c4");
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
    let mode = cfg.mode || "am", u = cfg.u == null ? 0.15 : cfg.u;
    const read = ui.read("");
    // the sum relative to the carrier: AM 1 + b cos(wt); NBFM 1 + j b sin(wt)
    const z = (t) => (mode === "am" ? [1 + b * Math.cos(TAU * t), 0] : [1, b * Math.sin(TAU * t)]);
    const amp = (t) => Math.hypot(...z(t)), ph = (t) => Math.atan2(z(t)[1], z(t)[0]) * 180 / Math.PI;
    function draw() {
      const X = (re) => ox + R * re, Y = (im) => oy - R * im;
      const w = TAU * u;
      const ux = 1 + (b / 2) * Math.cos(w), uy = (b / 2) * Math.sin(w);
      const [zx, zy] = z(u);
      vC.set(X(0), Y(0), X(1), Y(0));
      vU.set(X(1), Y(0), X(ux), Y(uy));
      vL.set(X(ux), Y(uy), X(zx), Y(zy));
      vR.set(X(0), Y(0), X(zx), Y(zy));
      if (mode === "am") { locus.setAttribute("x1", X(1 - b)); locus.setAttribute("x2", X(1 + b)); locus.setAttribute("y1", oy); locus.setAttribute("y2", oy); }
      else { locus.setAttribute("x1", X(1)); locus.setAttribute("x2", X(1)); locus.setAttribute("y1", Y(b)); locus.setAttribute("y2", Y(-b)); }
      PA.set(aF, ts, ts.map(amp)); PP.set(pF, ts, ts.map(ph));
      const part = ts.filter((t) => t <= u);
      PA.set(aT, part, part.map(amp)); PP.set(pT, part, part.map(ph));
      PA.clear(gA); PP.clear(gP);
      PA.dot(u, amp(u), "f2 s2", 8, gA); PP.dot(u, ph(u), "f3 s3", 8, gP);
      read.set(mode === "am" ? "The sum stays on the carrier line: <b>the amplitude changes</b>." : "The sum is at 90° to the carrier: <b>the phase changes</b>.");
    }
    const loop = App.anim.loop((t, dt) => { u = (u + dt * 0.25) % 2; draw(); });
    const btn = ui.button("Pause", () => { if (loop.running) { loop.stop(); btn.textContent = "Play"; } else { loop.start(); btn.textContent = "Pause"; } });
    const seg = ui.seg([["am", "AM"], ["fm", "Narrowband FM"]], mode, (v) => { mode = v; draw(); });
    host.append(ui.row(seg, btn), ui.row(read));
    draw();
    return { onShow: () => { if (btn.textContent === "Pause") loop.start(); }, onHide: () => loop.stop() };
  };

  /* 4. the spectrum of tone FM: Bessel lines and Carson's bandwidth */
  W.besselSpec = function (host, cfg) {
    const N = 12;
    const P = App.plot(host, { w: App.BW, h: 320, x: [-12.6, 12.6], y: [0, 1.12], xticks: [-12, -8, -4, 0, 4, 8, 12], yticks: [0, 0.5, 1], ylabel: "$|J_n(\\beta)|$", xlabel: "$n$", xlabelAnchor: "bl", grid: false, pad: { l: 72, r: 60, t: 44, b: 44 } });
    const band = P.area([0, 1], [1.06, 1.06], "f3");
    const g = P.layer();
    const lab = P.label(0, 0, "", "b", "c1");
    const read = ui.read("");
    const sB = ui.slider("$\\beta$ =", { min: 0, max: 8, step: 0.1, value: cfg.beta == null ? 2 : cfg.beta, fmt: (v) => num(v, 1), w: 300 }, () => draw());
    function draw() {
      const B = sB.get(), nc = Math.floor(B + 1 + 1e-9);
      const xc = B + 1;
      band.setAttribute("d", "M" + P.X(-xc) + "," + P.Y(0) + "L" + P.X(-xc) + "," + P.Y(1.06) + "L" + P.X(xc) + "," + P.Y(1.06) + "L" + P.X(xc) + "," + P.Y(0) + "Z");
      band.style.opacity = 0.35;
      P.clear(g);
      let inside = 0;
      for (let n = -N; n <= N; n++) {
        const a = D.besselJ(n, B);
        if (Math.abs(n) <= nc) inside += a * a;
        if (Math.abs(a) > 0.002) P.stems([n], [Math.abs(a)], n === 0 ? "1" : "2", { arrow: true }, g);
      }
      const j0 = D.besselJ(0, B);
      P.move(lab, 0, Math.max(Math.abs(j0), 0.002), num(Math.abs(j0), 3));
      read.set("Carson: $B_T = 2(\\beta + 1)f_m$ = <b>" + num(2 * xc, 1) + "$f_m$</b> · power inside the band: <b>" + num(100 * inside, 1) + " %</b>");
    }
    host.append(ui.row(sB), ui.row(read));
    draw();
    return null;
  };

  /* 5. the Armstrong FM transmitter: f_c and delta f at each point (stepper) */
  W.armstrong = function (host) {
    const C = App.canvas(host, App.BW, 270);
    const y0 = 20, bh = 70, ym = y0 + bh / 2;
    C.label(0, ym, "$m(t)$", "l");
    C.arrowLine(58, ym, 74, ym);
    const B = [[76, 70, "$\\int$"], [180, 140, "NB PM"], [420, 90, "×50"], [630, 130, "Mixer"], [880, 100, "×100"]];
    const boxes = B.map(([x, w, t]) => C.box(x, y0, w, bh, t));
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

  /* 6. the FM discriminator step by step: limiter, differentiator, envelope detector */
  W.discrim = function (host) {
    const fc = 20, df = 8, ts = D.linspace(0, 2, 8001);        // fm = 1 kHz, t in ms
    const th = ts.map((t) => TAU * fc * t + df * Math.sin(TAU * t));
    const fi = ts.map((t) => fc + df * Math.cos(TAU * t)), fmax = fc + df;
    const a = ts.map((t) => 1 + 0.25 * Math.sin(TAU * 1.7 * t + 1) + 0.12 * Math.sin(TAU * 4.3 * t));
    const common = { w: App.BW, x: [0, 2], yticks: [], yaxisLine: false, xaxis: "zero", grid: false };
    const A = App.plot(host, Object.assign({ h: 150, y: [-1.45, 1.45], xticks: [], pad: { l: 20, r: 100, t: 6, b: 6 } }, common));
    const pIn = A.line(ts, th.map((v, i) => a[i] * Math.cos(v)), "s1 pl-thin");
    const pLim = A.line(ts, th.map(Math.cos), "s3 pl-thin");
    const B = App.plot(host, Object.assign({ h: 190, y: [-1.15, 1.15], xticks: [0, 0.5, 1, 1.5, 2], xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 20, r: 100, t: 6, b: 44 } }, common));
    const pDif = B.line(ts, th.map((v, i) => -fi[i] / fmax * Math.sin(v)), "s4 pl-thin");
    const pEn = B.line(ts, fi.map((v) => v / fmax), "s2 pl-dash");
    const pEn2 = B.line(ts, fi.map((v) => -v / fmax), "s2 pl-dash");
    const pOut = B.line(ts, fi.map((v) => v / fmax), "s3");
    const notes = [
      "The received FM signal. Noise and fading also change its amplitude.",
      "The limiter and a band-pass filter remove the amplitude changes. The amplitude is now constant.",
      "The differentiator multiplies the amplitude by $2\\pi f_i(t)$. The envelope (dashed) follows $f_i(t)$.",
      "The envelope detector gives $2\\pi A_c[f_c + k_f m(t)]$. After the DC is removed, the output is $m(t)$.",
    ];
    const S = App.anim.stepper({
      steps: notes.map((note) => ({ note })),
      onStep(i) {
        pIn.style.opacity = i === 0 ? 1 : 0.2;
        pLim.style.display = i >= 1 ? "" : "none"; pLim.style.opacity = i === 1 ? 1 : 0.35;
        pDif.style.display = i >= 2 ? "" : "none"; pDif.style.opacity = i === 2 ? 1 : 0.25;
        pEn.style.display = pEn2.style.display = i === 2 ? "" : "none";
        pOut.style.display = i === 3 ? "" : "none";
      },
    });
    host.appendChild(S.el);
    return S;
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
    const gD = A.layer();
    ups.forEach((u) => A.dot(u, 0, "f5 s5", 6, gD));
    const B = App.plot(host, { w: App.BW, h: 210, x: [0, 2], y: [-0.08, 1.15], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], yaxisLine: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", grid: false, pad: { l: 20, r: 100, t: 6, b: 44 } });
    const pP = B.line(ts, p, "s2 pl-thin");
    const pM = B.line(ts, ts.map((t) => tau * (fc + df * Math.cos(TAU * (t - 0.115)))), "sd pl-dash");
    const pA = B.line(ts, avg, "s3");
    const notes = [
      "The FM signal. The dots mark the zero crossings where the signal goes up: one in each cycle.",
      "A pulse with a fixed width $\\tau$ starts at each crossing. Where $f_i$ is high, the pulses are close together.",
      "A low-pass filter gives the average of the pulses, $\\tau f_i(t)$. It has the shape of the message (dashed).",
    ];
    const S = App.anim.stepper({
      steps: notes.map((note) => ({ note })),
      onStep(i) {
        gD.style.display = i === 0 ? "" : "none";
        pP.style.display = i >= 1 ? "" : "none"; pP.style.opacity = i === 1 ? 1 : 0.3;
        pA.style.display = pM.style.display = i === 2 ? "" : "none";
      },
    });
    host.appendChild(S.el);
    return S;
  };

  /* 8. the PLL demodulator: block diagram, and the VCO control voltage against the loop gain */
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
    const k0 = KS.indexOf(cfg.K == null ? 10 : cfg.K);
    const sK = ui.slider("loop gain $K$ =", { min: 0, max: KS.length - 1, step: 1, value: k0 < 0 ? 4 : k0, fmt: (k) => num(KS[k], 1), unit: "kHz", w: 240 }, () => draw());
    function draw() {
      const K = KS[sK.get()];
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
        : "<b class='ok'>locked</b>: $v(t)$ follows $m(t)$");
    }
    host.appendChild(ui.row(sK, read));
    draw();
    return null;
  };

  /* 9. pre-emphasis and de-emphasis: the noise density at the discriminator output */
  W.preEmph = function (host, cfg) {
    const Wk = 15, fs = D.linspace(0, Wk, 601);
    const P = App.plot(host, { w: App.BW, h: 340, x: [0, 15.6], y: [0, 1.1], xticks: [0, 3, 6, 9, 12, 15], yticks: [0, 0.5, 1], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 72, r: 110, t: 20, b: 44 } });
    const gN = P.layer();
    P.line(fs, fs.map((f) => (f / Wk) ** 2), "sd pl-dash");
    P.label(12, 0.64, "noise without de-emphasis", "br", "dim");
    const hL = P.line(fs, fs, "s3");
    const hLab = P.label(1.6, 1, "de-emphasis $|H(f)|^2$", "bl", "c3");
    P.label(8.4, 0.16, "noise after de-emphasis", "bl", "c5");
    const read = ui.read("");
    const seg = ui.seg([[0, "none"], [50, "50 µs"], [75, "75 µs"]], cfg.tau == null ? 50 : cfg.tau, () => draw());
    function draw() {
      const tau = seg.get(), f1 = tau ? 1000 / (TAU * tau) : Infinity;   // kHz
      const H2 = (f) => 1 / (1 + (f / f1) ** 2);
      P.set(hL, fs, fs.map(H2));
      P.move(hLab, 1.6, H2(1.6));
      P.clear(gN);
      const nAfter = fs.map((f) => (f / Wk) ** 2 * H2(f));
      P.area(fs, nAfter, "f5", 0, gN).style.opacity = 0.6;
      P.line(fs, nAfter, "s5", gN);
      if (!tau) { read.set("no de-emphasis: the noise grows as $f^2$"); return; }
      const x = Wk / f1, r = x ** 3 / (3 * (x - Math.atan(x)));
      read.set("$f_1 = 1/(2\\pi\\tau)$ = <b>" + num(f1, 2) + " kHz</b> · the noise power falls by <b>" + num(10 * Math.log10(r), 1) + " dB</b>");
    }
    host.appendChild(ui.row(seg, read));
    draw();
    return null;
  };
})();
