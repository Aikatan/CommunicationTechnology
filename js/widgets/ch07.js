/* ============================================================
   widgets/ch07.js - Chapter 7: Pulse Modulation and Baseband Coding
   The graphs of the chapter are fnplot figures (widgets/common.js). This file holds the
   figures with a slider (pulseModel, pwmComp, pcmStream, deltaMod), the line codes (lineRows)
   and two circuits (pwmCircuit, chopper).
   Colours as in the content: orange = height (PAM), blue = time (PWM), purple = shift (PPM),
   green = the quantized value and the staircase.
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");
  const frac = (x) => ((x % 1) + 1) % 1;
  // rectangular pulses [start, end, height] as one polyline on the zero line
  function pulsePath(list, x0, x1) {
    const xs = [x0], ys = [0];
    list.forEach(([a, b, v]) => { xs.push(a, a, b, b); ys.push(0, v, v, 0); });
    xs.push(x1); ys.push(0);
    return [xs, ys];
  }
  // draw pulses (a light area and the outline) into a layer
  function drawPulses(P, g, list, x0, x1, c) {
    const [xs, ys] = pulsePath(list, x0, x1);
    P.area(xs, ys, "f" + c, 0, g);
    P.line(xs, ys, "s" + c, g);
  }

  /* 1. the linear model for one pulse: height, width and position against the sample m.
     Above m_max = 4 V the modulator saturates. cfg: { m } */
  W.pulseModel = function (host, cfg) {
    const MAX = 4, ticks = [[0, "0"], [25, "25"], [50, "50"], [75, "75"], [100, "100"]];
    const common = { w: App.BW, x: [0, 100], yticks: [], yaxisLine: false, grid: false };
    const mk = (hh, y, xticks, b, xl) => App.plot(host, Object.assign({ h: hh, y, xticks, pad: { l: 90, r: 500, t: 8, b }, xlabel: xl, xlabelAnchor: "bl" }, common));
    const PA = mk(112, [0, 10], [], 6), PW = mk(96, [0, 1.25], [], 6), PP = mk(134, [0, 1.25], ticks, 44, "µs");
    const rows = [[PA, "PAM", 2], [PW, "PWM", 1], [PP, "PPM", 4]];
    const eqs = rows.map(([P, name, c]) => {
      const y = (P.H - P.pad.b + P.pad.t) / 2;
      P.labelPx(0, y, "<b>" + name + "</b>", "l", "c" + c);
      return P.labelPx(P.W - P.pad.r + 70, y, "", "l");
    });
    PA.seg(0, 5, 100, 5, "sd pl-dash pl-thin");
    PW.vline(50); PP.vline(50);
    const g = rows.map(([P]) => P.layer()), read = ui.read("");
    const sM = ui.slider("sample $m$ =", { min: -6, max: 6, step: 0.5, value: cfg.m == null ? 2 : cfg.m, fmt: (v) => num(v, 1), unit: "V", w: 360 }, () => draw());
    function draw() {
      const v = sM.get(), u = Math.max(-MAX, Math.min(MAX, v)), mm = (u < 0 ? "(" + num(u, 1) + ")" : num(u, 1));
      const A = 5 + u, tau = 50 + 10 * u, t = 50 + 10 * u;
      g.forEach((x, i) => rows[i][0].clear(x));
      drawPulses(PA, g[0], [[0, 40, A]], 0, 100, 2);
      drawPulses(PW, g[1], [[0, tau, 1]], 0, 100, 1);
      drawPulses(PP, g[2], [[t, t + 5, 1]], 0, 100, 4);
      eqs[0].innerHTML = App.rich("$A = 5 + 1 \\times " + mm + " = \\cH{" + num(A, 1) + "}$ V");
      eqs[1].innerHTML = App.rich("$\\tau = 50 + 10 \\times " + mm + " = \\cT{" + num(tau, 0) + "}$ µs");
      eqs[2].innerHTML = App.rich("$t_p = 50 + 10 \\times " + mm + " = \\cS{" + num(t, 0) + "}$ µs");
      read.set(Math.abs(v) > MAX ? "<b class='bad'>Saturation:</b> the pulse stays at the value for " + num(u, 0) + " V." : "The sample is inside the range.");
    }
    host.appendChild(ui.row(sM, read));
    draw();
    return null;
  };

  /* 2. a comparator with its two inputs and its output. cfg: { w, h } */
  W.pwmCircuit = function (host, cfg) {
    const C = App.canvas(host, cfg.w, cfg.h), xa = 176, xb = 272, y = cfg.h / 2, H = Math.min(62, y - 4), y1 = y - 30, y2 = y + 30;
    C.add(sv("path", { d: "M" + xa + "," + (y - H) + " L" + xb + "," + y + " L" + xa + "," + (y + H) + " Z", class: "bd-box" }));
    C.arrowLine(96, y1, xa, y1); C.arrowLine(96, y2, xa, y2); C.arrowLine(xb, y, 338, y);
    C.label(xa + 8, y1 + 2, "+", "l"); C.label(xa + 8, y2, "−", "l");
    C.label(88, y1, "$m(t)$", "r"); C.label(88, y2, "$c(t)$", "r", "c1");
    C.label(346, y, "PWM", "l", "c1");
    return null;
  };

  /* 3. a DC motor behind a transistor switch, with a diode. cfg: { w, h } */
  W.chopper = function (host, cfg) {
    const C = App.canvas(host, cfg.w, cfg.h), yt = 58, yb = cfg.h - 14, ym = (yt + yb) / 2, xs = 78, s1 = 146, s2 = 212, xd = 262, xm = 352;
    const wire = (pts) => C.add(sv("path", { d: "M" + pts.map((q) => q.join(",")).join(" L"), class: "bd-wire" }));
    const dot = (x, y) => C.add(sv("circle", { cx: x, cy: y, r: 5, class: "f0" }));
    // supply
    wire([[xs, ym - 9], [xs, yt], [s1, yt]]);
    wire([[xs, ym + 9], [xs, yb], [xm, yb], [xm, ym + 32]]);
    C.add(sv("line", { x1: xs - 24, y1: ym - 9, x2: xs + 24, y2: ym - 9, class: "bd-wire" }));
    C.add(sv("line", { x1: xs - 12, y1: ym + 9, x2: xs + 12, y2: ym + 9, class: "bd-wire", style: "stroke-width:7" }));
    C.label(xs - 32, ym, "$A$", "r", "c2");
    // switch
    C.add(sv("line", { x1: s1, y1: yt, x2: s2 - 8, y2: yt - 30, class: "pl-line s1" }));
    dot(s1, yt); dot(s2, yt);
    C.label((s1 + s2) / 2, yt + 6, "switch", "t", "c1");
    wire([[s2, yt], [xm, yt], [xm, ym - 32]]);
    // diode, cathode up
    wire([[xd, yt], [xd, yb]]); dot(xd, yt); dot(xd, yb);
    C.add(sv("path", { d: "M" + (xd - 17) + "," + (ym + 24) + " H" + (xd + 17) + " L" + xd + "," + (ym - 6) + " Z", class: "f0" }));
    C.add(sv("line", { x1: xd - 17, y1: ym - 6, x2: xd + 17, y2: ym - 6, class: "bd-wire", style: "stroke:var(--text)" }));
    C.label(xd - 24, ym + 10, "diode", "r");
    // motor
    C.add(sv("circle", { cx: xm, cy: ym, r: 32, class: "bd-box" }));
    C.label(xm, ym, "<b>M</b>", "c");
    C.label(xm + 40, ym, "$v$", "l", "c2");
    return null;
  };

  /* 4. the PWM comparator: m(t) against a sawtooth or a triangle. cfg: { kind, n } */
  W.pwmComp = function (host, cfg) {
    const m = (t) => 0.72 * Math.sin(TAU * t) + 0.15 * Math.sin(TAU * 3 * t);
    const ts = D.linspace(0, 0.99999, 6001), pad = { l: 90, r: 50, t: 12, b: 8 };
    const A = App.plot(host, { w: App.BW, h: 236, x: [0, 1], y: [-1.15, 1.15], xticks: [], yticks: [[-1, "$-V_c$"], [0, "0"], [1, "$V_c$"]], yaxisLine: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", grid: false, pad });
    const pc = A.line(ts, ts, "s1 pl-thin");
    A.line(ts, ts.map(m), "s0");
    const B = App.plot(host, { w: App.BW, h: 126, x: [0, 1], y: [0, 1.2], xticks: [], yticks: [[1, "$A$"]], yaxisLine: false, grid: false, xlabel: "$t$", xlabelAnchor: "bl", pad });
    const gB = B.layer();
    let kind = cfg.kind || "saw";
    const seg = ui.seg([["saw", "Sawtooth"], ["tri", "Triangle"]], kind, (v) => { kind = v; draw(); });
    const sN = ui.slider("pulses in one period of $m(t)$:", { min: 5, max: 30, step: 1, value: cfg.n || 12, digits: 0, w: 260 }, () => draw());
    function draw() {
      const N = sN.get(), xs = [], ys = [];
      const c = (t) => { const u = frac(t * N); return kind === "saw" ? -1 + 2 * u : Math.abs(4 * u - 2) - 1; };
      for (let n = 0; n < N; n++) {
        if (kind === "saw") { xs.push(n / N, (n + 1) / N); ys.push(-1, 1); }
        else { xs.push(n / N, (n + 0.5) / N, (n + 1) / N); ys.push(1, -1, 1); }
      }
      A.set(pc, xs, ys);
      const o = ts.map((t) => (m(t) > c(t) ? 1 : 0));
      B.clear(gB);
      B.area(ts, o, "f1", 0, gB);
      B.line(ts, o, "s1 pl-thin", gB);
    }
    host.appendChild(ui.row(seg, sN));
    draw();
    return null;
  };

  /* 5. PCM: samples, levels, codes and the serial bit stream for n bits. cfg: { n, name of the signal } */
  W.pcmStream = function (host, cfg) {
    const K = 8, x = (t) => 3.2 * Math.sin(TAU * t) + 0.6 * Math.sin(TAU * 2 * t + 0.4);   // t in ms, fs = 8 kSa/s
    const ts = D.linspace(0, 1, 401), tk = D.linspace(0, K - 1, K).map((k) => (k + 0.5) / K);
    const A = App.plot(host, { w: App.BW, h: 286, x: [0, 1], y: [-5.4, 5.8], xticks: [], yticks: [-4, 0, 4], ylabel: "$" + (cfg.name || "m") + "(t)$ and the levels (V)", xaxis: "zero", grid: false, pad: { l: 64, r: 24, t: 40, b: 8 } });
    const gL = A.layer();
    A.line(ts, ts.map(x), "sd pl-dash");
    const gQ = A.layer();
    const codes = tk.map((t) => A.label(t, -4.95, "", "c", "c3"));
    const B = App.plot(host, { w: App.BW, h: 110, x: [0, 1], y: [0, 1.25], xticks: [], yticks: [], yaxisLine: false, grid: false, pad: { l: 64, r: 24, t: 8, b: 8 } });
    B.labelPx(0, 55, "bits", "l", "c1");
    const gB = B.layer();
    for (let k = 1; k < K; k++) B.vline(k / K);
    const read = ui.read("");
    const sN = ui.slider("$n$ =", { min: 2, max: 5, step: 1, value: cfg.n || 3, digits: 0, unit: "bits", w: 200 }, () => draw());
    function draw() {
      const n = sN.get(), L = 1 << n, step = 8 / L;
      A.clear(gL); A.clear(gQ); B.clear(gB);
      if (L <= 16) for (let j = 0; j < L; j++) A.hline(-4 + (j + 0.5) * step, "pl-grid", gL);
      const q = tk.map((t) => D.quantize(x(t), n, -4, 4));
      A.stems(tk, q.map((r) => r.v), "3", {}, gQ);
      q.forEach((r, i) => (codes[i].innerHTML = "<b>" + D.bits(r.k, n) + "</b>"));
      // the level stays for the whole bit: a run of 1s is one pulse
      const bs = q.map((r) => D.bits(r.k, n)).join(""), Tb = 1 / (n * K), list = [];
      for (let j = 0; j < bs.length; j++) if (bs[j] === "1") {
        if (list.length && list[list.length - 1][1] > j * Tb - 1e-9) list[list.length - 1][1] = (j + 1) * Tb;
        else list.push([j * Tb, (j + 1) * Tb, 1]);
      }
      drawPulses(B, gB, list, 0, 1, 1);
      read.set("$R_b = nf_s$ = " + n + " × 8000 = <b>" + 8 * n + " kb/s</b>, one bit lasts $T_b$ = 125 µs / " + n + " = <b>" + num(125 / n, 1) + " µs</b>");
    }
    host.appendChild(ui.row(sN, read));
    draw();
    return null;
  };

  /* 6. line codes, one row each, for the same bits.
     cfg: { w, bits, rows: [code | [levels per half bit]], rowh, gap, top (height of the row of bits, 0 = none),
            blank (only the axes), nogrid (no lines between the bits), click (a click on a bit changes it) } */
  const CODE = {
    unrz: (bs) => bs.map((b) => (b ? [1, 1] : [0, 0])),
    pnrz: (bs) => bs.map((b) => (b ? [1, 1] : [-1, -1])),
    urz: (bs) => bs.map((b) => (b ? [1, 0] : [0, 0])),
    ami: (bs) => { let last = -1; return bs.map((b) => (b ? (last = -last, [last, last]) : [0, 0])); },
    man: (bs) => bs.map((b) => (b ? [-1, 1] : [1, -1])),
  };
  W.lineRows = function (host, cfg) {
    const bits = cfg.bits.split("").map(Number), n = bits.length, gap = cfg.gap || 0, top = cfg.top || 0, rh = cfg.rowh, rows = cfg.rows;
    const C = App.canvas(host, cfg.w, top + rows.length * rh + (rows.length - 1) * gap), x0 = 44, x1 = cfg.w - 8, dx = (x1 - x0) / n, H = rh / 2 - 17;
    const mids = rows.map((r, i) => top + i * (rh + gap) + rh / 2);
    if (!cfg.nogrid) for (let k = 0; k <= n; k++) mids.forEach((y) => C.add(sv("line", { x1: x0 + k * dx, y1: y - H - 9, x2: x0 + k * dx, y2: y + H + 9, class: "pl-grid" })));
    const paths = rows.map((r, i) => {
      C.add(sv("line", { x1: x0, y1: mids[i], x2: x1, y2: mids[i], class: "pl-line sx pl-thin" }));
      C.label(x0 - 8, mids[i] - H, "$A$", "r", "dim");
      if (r !== "unrz" && r !== "urz") C.label(x0 - 8, mids[i] + H, "$-A$", "r", "dim");
      return C.add(sv("path", { class: "pl-line s2", fill: "none" }));
    });
    const labs = top ? bits.map((b, k) => {
      const t = C.label(x0 + (k + 0.5) * dx, top / 2, "", "c");
      t.style.fontWeight = "700";
      if (cfg.click && !App.isStatic) { t.style.pointerEvents = "auto"; t.style.cursor = "pointer"; t.addEventListener("click", () => { bits[k] ^= 1; draw(); }); }
      return t;
    }) : [];
    function draw() {
      if (!cfg.blank) rows.forEach((r, i) => {
        const lv = [].concat(...(typeof r === "string" ? CODE[r](bits) : r.map((v) => (Array.isArray(v) ? v : [v, v]))));
        let d = "M" + x0 + "," + (mids[i] - H * lv[0]);
        lv.forEach((v, j) => { if (j) d += "V" + (mids[i] - H * v); d += "H" + (x0 + (j + 1) * dx / 2); });
        paths[i].setAttribute("d", d);
      });
      labs.forEach((t, k) => (t.textContent = bits[k]));
    }
    draw();
    return null;
  };

  /* 7. delta modulation: the staircase, the bits, slope overload and granular noise. cfg: { d, a } */
  W.deltaMod = function (host, cfg) {
    const fs = 32, K = 64;                                       // t in ms, fs = 32 kSa/s, fm = 1 kHz
    const ts = D.linspace(0, 2, 801);
    const A = App.plot(host, { w: App.BW, h: 216, x: [0, 2], y: [-2.3, 2.3], xticks: [], yticks: [-2, 0, 2], ylabel: "V", xaxis: "zero", grid: false, pad: { l: 64, r: 100, t: 36, b: 8 } });
    const pm = A.line(ts, ts, "s0 pl-dash");
    const pq = A.line(ts, ts, "s3");
    const B = App.plot(host, { w: App.BW, h: 104, x: [0, 2], y: [-1.3, 1.3], xticks: [0, 0.5, 1, 1.5, 2], yticks: [[-1, "0"], [1, "1"]], yaxisLine: false, xaxis: "bottom", grid: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 64, r: 100, t: 10, b: 42 } });
    const pb = B.line(ts, ts, "s1");
    const read = ui.read("");
    const sDl = ui.slider("step $\\delta$ =", { min: 0.05, max: 0.6, step: 0.01, value: cfg.d || 0.3, fmt: (v) => num(v, 2), unit: "V", w: 260 }, () => draw());
    const sA = ui.slider("$A_m$ =", { min: 0.5, max: 2, step: 0.1, value: cfg.a || 1.5, fmt: (v) => num(v, 1), unit: "V", w: 260 }, () => draw());
    function draw() {
      const dl = sDl.get(), Am = sA.get(), m = (t) => Am * Math.sin(TAU * t);
      A.set(pm, ts, ts.map(m));
      let q = 0;
      const qx = [], qy = [], bx = [], by = [];
      for (let k = 0; k < K; k++) {
        const t = k / fs, b = m(t) > q ? 1 : -1;
        q += b * dl;
        qx.push(t, (k + 1) / fs); qy.push(q, q);
        bx.push(t, (k + 1) / fs); by.push(b, b);
      }
      A.set(pq, qx, qy); B.set(pb, bx, by);
      const st = dl * fs, sl = TAU * Am;
      read.set("Staircase: at most $\\delta f_s$ = " + num(st, 1) + " V/ms. Message: at most $2\\pi f_mA_m$ = " + num(sl, 1) + " V/ms. " +
        (st < sl ? "<b class='bad'>Slope overload</b>" : st > 3 * sl ? "Large granular noise" : "<b class='ok'>It follows.</b>"));
    }
    host.append(ui.row(sDl, sA), ui.row(read));
    draw();
    return null;
  };
})();
