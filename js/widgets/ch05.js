/* ============================================================
   widgets/ch05.js - Chapter 5: Angle Modulation
   fmTone and besselSpec are interactive (sliders on the website; the start state is the picture
   in PowerPoint). The other widgets are drawings. Most graphs of the chapter are fnplot figures.
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");

  /* ---- small shapes for the drawings ---- */
  const shapes = (C) => {
    const add = (tag, o) => C.add(sv(tag, o));
    const line = (pts, cls, st) => add("path", { d: "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" L"), class: cls || "bd-wire", style: (st || "") + ";fill:none" });
    const dot = (x, y, r, cls) => add("circle", { cx: x, cy: y, r, class: cls });
    return {
      add, line, dot,
      rect: (x, y, w, h, cls, st) => add("rect", { x, y, width: w, height: h, class: cls, style: st || "" }),
      // a mast with an antenna on top
      mast(x, g, h) { line([[x - h * 0.14, g], [x, g - h], [x + h * 0.14, g]]); line([[x - h * 0.07, g - h * 0.5], [x + h * 0.07, g - h * 0.5]], "bd-wire pl-thin"); dot(x, g - h, 6, "f1"); },
      // arcs that leave a point: side 1 = to the right, -1 = to the left
      waves(x, y, side, n, r0) { for (let k = 0; k < (n || 3); k++) { const r = (r0 || 18) + 13 * k, a = 0.62; line(D.linspace(-a, a, 13).map((q) => [x + side * r * Math.cos(q), y + r * Math.sin(q)]), "pl-line s1 pl-thin"); } },
      person(cx, g, h) {
        const u = h / 8, o = "stroke-width:" + Math.max(3, u * 0.5) + ";stroke-linecap:round;stroke-linejoin:round";
        dot(cx, g - h + u / 2 + 1, u * 0.62, "fd");
        [[[cx, g - h + u * 1.3], [cx, g - u * 3.8]], [[cx - u * 1.3, g - h + u * 3.3], [cx, g - h + u * 1.9], [cx + u * 1.3, g - h + u * 3.3]], [[cx - u * 0.9, g], [cx, g - u * 3.8], [cx + u * 0.9, g]]].forEach((p) => line(p, "pl-line sd", o));
      },
    };
  };

  /* 1. where FM is used. cfg: { kind: broadcast | crew | airport | satellite, w, h, label } */
  W.fmUse = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), g = c.h - 10, w = c.w;
    S.line([[0, g], [w, g]], "bd-wire pl-thin");
    if (c.kind === "broadcast") {
      S.mast(60, g, 92); S.waves(60, g - 92, 1, 4, 20);
      // a radio receiver with its antenna and loudspeaker
      const x = w - 150, y = g - 56;
      S.line([[x + 104, y], [x + 122, y - 40]]); S.rect(x, y, 116, 54, "bd-box");
      S.dot(x + 30, y + 27, 17, "pl-line s0 fb"); S.dot(x + 30, y + 27, 6, "f0");
      S.line([[x + 60, y + 18], [x + 102, y + 18]], "pl-line s1"); S.dot(x + 74, y + 38, 5, "fd"); S.dot(x + 94, y + 38, 5, "fd");
      C.label(w / 2 - 10, g - 4, "101.5 MHz", "b", "c1");
    } else if (c.kind === "airport") {
      // a control tower and two aircraft
      S.line([[54, g], [60, g - 58], [84, g - 58], [90, g]]); S.rect(46, g - 78, 52, 22, "bd-box"); S.line([[72, g - 78], [72, g - 94]]);
      const plane = (x, y) => S.add("path", { d: "M" + x + "," + y + " h52 q14,0 20,9 q-6,5 -20,5 h-14 l-18,18 h-9 l8,-18 h-16 l-8,6 h-7 l5,-14 z", class: "f1" });
      plane(212, 8); plane(320, 46);
    } else if (c.kind === "satellite") {
      const y = 28;
      S.rect(70, y - 13, 30, 28, "bd-box"); S.rect(22, y - 9, 40, 20, "f1", "opacity:.55"); S.rect(108, y - 9, 40, 20, "f1", "opacity:.55"); S.line([[62, y + 1], [70, y + 1]]); S.line([[100, y + 1], [108, y + 1]]);
      const dx = w - 90;
      S.line([[dx, g], [dx, g - 34]]); S.add("path", { d: "M" + (dx - 34) + "," + (g - 62) + " Q" + (dx - 28) + "," + (g - 26) + " " + (dx + 18) + "," + (g - 26), class: "bd-wire", style: "stroke-width:5" });
      S.line([[dx - 12, g - 38], [dx - 28, g - 54]], "bd-wire pl-thin"); S.dot(dx - 28, g - 54, 5, "f1");
      C.arrowLine(160, y + 10, dx - 50, g - 60);
    } else {
      [[64, 1], [w - 64, -1]].forEach(([x, s]) => {
        S.person(x, g, 88);
        S.rect(x + s * 17 - 5, g - 78, 10, 20, "f1"); S.line([[x + s * 17, g - 78], [x + s * 17, g - 94]], "pl-line s1 pl-thin");
      });
      S.waves(84, g - 88, 1, 4, 18);
      C.label(w / 2, g - 4, c.label || "12.5 kHz", "b", "c1");
    }
    return null;
  };

  /* 2. tone FM in time: the instantaneous frequency and the signal; beta = df/fm. cfg: { df, fm } in kHz */
  W.fmTone = function (host, cfg) {
    const fc = 16, ts = D.linspace(0, 2, 4001), pad = { l: 190, r: 90 };   // t in ms, f in kHz
    const F_ = App.plot(host, { w: App.BW, h: 150, x: [0, 2], y: [7, 25], xticks: [], yticks: [8, 16, 24], grid: false, xaxis: "bottom", pad: Object.assign({ t: 30, b: 8 }, pad) });
    F_.labelPx(0, 86, "$f_i(t)$ (kHz)", "l", "c1");
    F_.hline(fc, "sd pl-dash");
    const fi = F_.line(ts, ts, "s1");
    const Q = App.plot(host, { w: App.BW, h: 124, x: [0, 2], y: [-9, 9], xticks: [], yticks: [-8, 0, 8], xaxis: "zero", grid: false, pad: Object.assign({ t: 24, b: 6 }, pad) });
    Q.labelPx(0, 71, "$\\phi(t)$ (rad)", "l", "c4");
    const ph = Q.line(ts, ts, "s4");
    const S = App.plot(host, { w: App.BW, h: 110, x: [0, 2], y: [-1.15, 1.15], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], xaxis: "bottom", grid: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: Object.assign({ t: 10, b: 40 }, pad) });
    S.labelPx(0, 40, "$s(t)$", "l", "c1");
    const sp = S.line(ts, ts, "s1 pl-thin");
    const read = ui.read("");
    function draw(df, fm) {
      const b = df / fm;
      F_.set(fi, ts, ts.map((t) => fc + df * Math.cos(TAU * fm * t)));
      Q.set(ph, ts, ts.map((t) => b * Math.sin(TAU * fm * t)));
      S.set(sp, ts, ts.map((t) => Math.cos(TAU * fc * t + b * Math.sin(TAU * fm * t))));
      read.set("$\\beta = \\Delta f/f_m$ = <b class='c4'>" + num(b, 2) + "</b>");
    }
    const sD = ui.slider("$\\Delta f$ =", { min: 0, max: 8, step: 1, value: cfg.df == null ? 4 : cfg.df, digits: 0, unit: "kHz", w: 230 }, () => draw(sD.get(), sF.get()));
    const sF = ui.slider("$f_m$ =", { min: 1, max: 4, step: 0.5, value: cfg.fm || 1, fmt: (v) => num(v, 1), unit: "kHz", w: 230 }, () => draw(sD.get(), sF.get()));
    host.append(ui.row(sD, sF, read));
    draw(sD.get(), sF.get());
    return null;
  };

  /* 3. the spectrum of tone FM and Carson's band. cfg: { beta } */
  W.besselSpec = function (host, cfg) {
    const NL = 11;
    const P = App.plot(host, { w: App.BW, h: 372, x: [-NL - 0.6, NL + 0.6], y: [0, 1.08], xaxis: "bottom", yticks: [[0.5, "0.5"], [1, "1"]], ylabel: "height / $A_c$", xlabel: "$f$", xlabelAnchor: "bl", grid: false, pad: { l: 58, r: 60, t: 44, b: 44 },
      xticks: [-10, -5, -1, 0, 1, 5, 10].map((n) => [n, "<span class='c1'>" + (n === 0 ? "$f_c$" : "$" + (n < 0 ? "-" : "+") + (Math.abs(n) === 1 ? "" : Math.abs(n)) + "f_m$") + "</span>"]) });
    const band = P.area([0, 1], [1.06, 1.06], "f1"), g = P.layer(), lab = P.label(0, 1.02, "Carson's band", "t", "c1");
    const read = ui.read("");
    function draw(beta) {
      const xc = beta + 1, nc = Math.floor(xc + 1e-9);
      band.setAttribute("d", "M" + P.X(-xc) + "," + P.Y(0) + "L" + P.X(-xc) + "," + P.Y(1.06) + "L" + P.X(xc) + "," + P.Y(1.06) + "L" + P.X(xc) + "," + P.Y(0) + "Z");
      P.clear(g);
      let inside = 0, j0 = Math.abs(D.besselJ(0, beta));
      for (let n = -NL; n <= NL; n++) {
        const a = Math.abs(D.besselJ(n, beta));
        if (Math.abs(n) <= nc) inside += a * a;
        if (a > 0.05) P.stems([n], [a], "2", { arrow: true }, g);
        else if (a > 0.01) P.seg(n, 0, n, a, "s2", g);
      }
      // beside the carrier when its line is high
      P.move(lab, j0 > 0.85 ? Math.min(xc + 1.9, 9) : 0, 1.02);
      read.set("$B_T = 2(\\beta + 1)f_m$ = <b class='c1'>" + num(2 * xc, 1) + "$f_m$</b>, with <b class='c3'>" + num(100 * Math.min(inside, 0.999), 1) + "%</b> of the power");
    }
    const sB = ui.slider("$\\beta$ =", { min: 0.2, max: 8, step: 0.2, value: cfg.beta == null ? 4 : cfg.beta, fmt: (v) => num(v, 1), w: 300 }, () => draw(sB.get()));
    host.append(ui.row(sB, read));
    draw(sB.get());
    return null;
  };

  /* 4. the carrier (orange) and its two side lines (blue) as arrows, in a frame that turns with the carrier.
     AM: the sum stays on the carrier line. Narrowband FM: the sum stands at 90 degrees to it. cfg: { mode: am | fm, w, h } */
  W.sidePhasor = function (host, c) {
    const C = App.canvas(host, c.w, c.h), x0 = 40, y0 = c.h / 2, A = c.w - 214, a = 78, w = TAU * 0.13;
    const arrow = (x1, y1, x2, y2, cls, wide) => {
      const q = Math.atan2(y2 - y1, x2 - x1), k = 15, xe = x2 - k * Math.cos(q), ye = y2 - k * Math.sin(q), s = 7;
      C.add(sv("line", { x1, y1, x2: xe, y2: ye, class: "pl-line s" + cls, style: wide ? "stroke-width:5" : "" }));
      C.add(sv("path", { d: "M" + x2 + "," + y2 + " L" + (xe + s * Math.sin(q)) + "," + (ye - s * Math.cos(q)) + " L" + (xe - s * Math.sin(q)) + "," + (ye + s * Math.cos(q)) + "Z", class: "f" + cls }));
    };
    const am = c.mode === "am", X = x0 + A;
    // the path of the tip of the sum
    C.add(sv("line", am ? { x1: X - 2 * a, y1: y0, x2: X + 2 * a, y2: y0, class: "pl-line pl-thin sd pl-dash" } : { x1: X, y1: y0 - 2 * a + 60, x2: X, y2: y0 + 2 * a - 60, class: "pl-line pl-thin sd pl-dash" }));
    const u = am ? [Math.cos(w), Math.sin(w)] : [Math.sin(w * 2.1), Math.cos(w * 2.1)];
    const p1 = [X + a * u[0], y0 - a * (am ? u[1] : u[1])], p2 = am ? [X + 2 * a * u[0], y0] : [X, y0 - 2 * a * u[1]];
    if (!am) { p1[0] = X + a * 0.62; p1[1] = y0 - a * 0.42; p2[1] = y0 - a * 0.84; }
    arrow(x0, y0, X, y0, 2, true);
    arrow(X, y0, p1[0], p1[1], 1); arrow(p1[0], p1[1], p2[0], p2[1], 1);
    if (!am) arrow(x0, y0, p2[0], p2[1], 3);
    else { arrow(x0, y0 + 18, p2[0], y0 + 18, 3); }
    C.label(x0, am ? y0 - 8 : y0 + 8, "carrier", am ? "bl" : "tl", "c2");
    C.label(p1[0] + 10, p1[1] - 2, "side lines", "bl", "c1");
    C.label(am ? x0 : x0 + A * 0.42, am ? y0 + 26 : y0 - a * 0.84 * 0.5 - 12, "sum", am ? "tl" : "br", "c3");
    return null;
  };

  /* 5. an LC oscillator with a varactor diode: the message voltage changes the capacitance. cfg: { w, h } */
  W.vcoCircuit = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), yT = 30, yB = c.h - 18, xD = 116, xL = 186, xB = 232, bw = 122;
    C.label(0, yT, "$m(t)$", "l"); C.arrowLine(62, yT, xD - 4, yT);
    S.line([[xD, yT], [xB, yT]]); S.line([[xD, yB], [xB, yB]]);
    // varactor: a diode with a capacitor beside its bar
    const y = (yT + yB) / 2;
    S.line([[xD, yT], [xD, y - 20]]); S.line([[xD, y + 14], [xD, yB]]);
    S.add("path", { d: "M" + (xD - 16) + "," + (y + 14) + " h32 l-16,-24 z", class: "f0" });
    S.line([[xD - 18, y - 12], [xD + 18, y - 12]], "pl-line s0"); S.line([[xD - 18, y - 20], [xD + 18, y - 20]], "pl-line s0");
    C.label(xD - 26, y, "$C$", "r");
    // coil
    const n = 4, r = (yB - yT - 28) / (2 * n);
    S.line([[xL, yT], [xL, yT + 14]]); S.line([[xL, yB - 14], [xL, yB]]);
    S.add("path", { d: "M" + xL + "," + (yT + 14) + Array.from({ length: n }, () => " a" + r + "," + r + " 0 0 1 0," + 2 * r).join(""), class: "bd-wire" });
    C.label(xL - 10, y, "$L$", "r");
    // the amplifier that keeps the oscillation going
    S.rect(xB, yT - 14, bw, yB - yT + 28, "bd-box"); C.label(xB + bw / 2, y, "amplifier", "c");
    C.arrowLine(xB + bw, y, c.w - 48, y); C.label(c.w - 42, y, "$s(t)$", "l", "c1");
    return null;
  };

  /* 6. a phase-locked loop: phase detector, loop filter, VCO and the feedback. cfg: { w, h } */
  W.pllLoop = function (host, c) {
    const C = App.canvas(host, c.w, c.h), S = shapes(C), y1 = 38, y2 = c.h - 38, x1 = 70, bw = 126, x2 = x1 + bw + 44;
    C.label(0, y1 - 4, "input", "bl", "c1"); C.arrowLine(0, y1, x1 - 2, y1);
    C.box(x1, y1 - 34, bw, 68, "Phase<br>detector"); C.arrowLine(x1 + bw, y1, x2 - 2, y1);
    C.box(x2, y1 - 34, bw, 68, "Loop<br>filter");
    const xo = x2 + bw + 22;
    S.line([[x2 + bw, y1], [xo, y1], [xo, y2]]); C.arrowLine(xo, y2, x2 + bw + 2, y2); S.dot(xo, y1, 5, "bd-arrow");
    C.arrowLine(xo, y1, c.w - 2, y1); C.label(c.w - 2, y1 + 4, "$v$", "tr", "c2");
    C.box(x2, y2 - 30, bw, 60, "VCO");
    const xm = x1 + bw / 2;
    S.line([[x2, y2], [xm, y2]]); C.arrowLine(xm, y2, xm, y1 + 36);
    return null;
  };
})();
