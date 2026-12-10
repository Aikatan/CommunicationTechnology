/* ============================================================
   widgets/ch04.js - Chapter 4: Amplitude Modulation
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");
  // spectral lines with value labels: lines [[f, a], ...] into the group g; returns the labels
  function lines(P, ls, cls, g, d) {
    return ls.filter(([, a]) => Math.abs(a) > 1e-9).map(([f, a]) => {
      P.stems([f], [a], cls, { arrow: true }, g);
      return P.label(f, a, num(a, d), "b", "c" + cls);
    });
  }
  // the output of an ideal diode envelope detector: the capacitor charges to the input
  // and discharges through R between the peaks (dt and RC in the same unit)
  function detector(s, dt, RC) {
    const k = Math.exp(-dt / RC);
    let v = s[0];
    return s.map((x) => (v = Math.max(x, v * k)));
  }

  /* 1. message, carrier and AM signal (stepper) */
  W.amParts = function (host) {
    const fc = 16, Ac = 1;                          // t in ms, fm = 1 kHz
    const m = (t) => 0.45 * Math.sin(TAU * t) + 0.2 * Math.sin(TAU * 2 * t + 0.8);
    const ts = D.linspace(0, 2, 2401);
    const common = { w: App.BW, x: [0, 2], xticks: [], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, pad: { l: 110, r: 40, t: 6, b: 6 } };
    const P1 = App.plot(host, Object.assign({ h: 104, y: [-0.75, 0.75] }, common));
    P1.labelPx(0, 52, "$m(t)$", "l", "c2");
    P1.line(ts, ts.map(m), "s2");
    const P2 = App.plot(host, Object.assign({ h: 104, y: [-1.3, 1.3] }, common));
    P2.labelPx(0, 52, "carrier", "l", "c4");
    P2.line(ts, ts.map((t) => Ac * Math.cos(TAU * fc * t)), "s4 pl-thin");
    const P3 = App.plot(host, Object.assign({ h: 150, y: [-1.8, 1.8] }, common, { xlabel: "$t$", pad: { l: 110, r: 40, t: 6, b: 6 } }));
    P3.labelPx(0, 75, "$s(t)$", "l", "c1");
    const env = ts.map((t) => Ac + m(t));
    P3.line(ts, ts.map((t, i) => env[i] * Math.cos(TAU * fc * t)), "s1 pl-thin");
    const gE = P3.layer();
    P3.line(ts, env, "s2 pl-dash", gE); P3.line(ts, env.map((v) => -v), "s2 pl-dash", gE);
    const notes = [
      "The message $m(t)$: a low-frequency signal, for example the voice signal from a microphone.",
      "The carrier $A_c\\cos(2\\pi f_c t)$: a sinusoid with a constant amplitude $A_c$ and a frequency $f_c$ much higher than the message frequencies.",
      "The AM signal $s(t) = [A_c + m(t)]\\cos(2\\pi f_c t)$. Its envelope (dashed) is $A_c + m(t)$, which has the shape of the message.",
    ];
    const S = App.anim.stepper({
      steps: notes.map((note) => ({ note })),
      onStep(i) { [P1, P2, P3].forEach((P, k) => (P.el.style.opacity = k <= i ? 1 : 0.1)); },
    });
    host.appendChild(S.el);
    return S;
  };

  /* 2. the modulation index: under-, full and overmodulation.
     fixed: one value of mu, no slider (one slide per state); all: [mu, ...] one above the other */
  W.amIndex = function (host, cfg) {
    const Ac = 10, fc = 16;                         // t in ms, fm = 1 kHz, fc = 16 kHz
    const ts = D.linspace(0, 2, 3201);
    // the AM signal, A_c + m(t) dashed, and above mu = 1 the real envelope |A_c + m(t)|, which folds
    function curves(P, g, mu) {
      const env = ts.map((t) => Ac * (1 + mu * Math.cos(TAU * t)));
      P.line(ts, ts.map((t, i) => env[i] * Math.cos(TAU * fc * t)), "s1 pl-thin", g);
      P.line(ts, env, "s2 pl-dash", g); P.line(ts, env.map((v) => -v), "s2 pl-dash", g);
      if (mu > 1 + 1e-9) { P.line(ts, env.map(Math.abs), "s5", g); P.line(ts, env.map((v) => -Math.abs(v)), "s5", g); }
    }
    if (cfg.all) {
      const mus = cfg.all.length ? cfg.all : [0.5, 1, 1.3];
      mus.forEach((mu, k) => {
        const last = k === mus.length - 1, hh = last ? 164 : 120;
        const P = App.plot(host, { w: App.BW, h: hh, x: [0, 2], y: [-25, 25], xticks: last ? [0, 0.5, 1, 1.5, 2] : [[0, ""], [2, ""]], yticks: [], yaxisLine: false, xlabel: last ? "$t$ (ms)" : "", xlabelAnchor: "bl", xaxis: "zero", grid: false, pad: { l: 170, r: 100, t: 4, b: last ? 44 : 4 } });
        curves(P, P.layer(), mu);
        P.labelPx(0, (hh - (last ? 40 : 0)) / 2, "$\\mu$ = " + num(mu, 1), "l");
      });
      return null;
    }
    const P = App.plot(host, { w: App.BW, h: cfg.fixed ? 400 : 380, x: [0, 2], y: [-27, 27], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-20, -10, 0, 10, 20], xlabel: "$t$ (ms)", xlabelAnchor: "bl", ylabel: "V", xaxis: "zero", pad: { l: 72, r: 100, t: 30, b: 44 } });
    if (cfg.fixed) { curves(P, P.layer(), cfg.mu == null ? 0.5 : cfg.mu); return null; }
    const sp = P.line(ts, ts, "s1 pl-thin");
    const eP = P.line(ts, ts, "s2 pl-dash"), eN = P.line(ts, ts, "s2 pl-dash");
    const dP = P.line(ts, ts, "s5"), dN = P.line(ts, ts, "s5");
    const read = ui.read("");
    const sM = ui.slider("$\\mu$ =", { min: 0, max: 1.5, step: 0.1, value: cfg.mu == null ? 0.5 : cfg.mu, fmt: (v) => num(v, 1), w: 260 }, () => draw());
    function draw() {
      const mu = sM.get();
      const env = ts.map((t) => Ac * (1 + mu * Math.cos(TAU * t)));
      P.set(sp, ts, ts.map((t, i) => env[i] * Math.cos(TAU * fc * t)));
      P.set(eP, ts, env); P.set(eN, ts, env.map((v) => -v));
      // above mu = 1 the real envelope |Ac + m(t)| folds where Ac + m(t) < 0
      const over = mu > 1 + 1e-9;
      [dP, dN].forEach((p) => (p.style.display = over ? "" : "none"));
      if (over) { P.set(dP, ts, env.map(Math.abs)); P.set(dN, ts, env.map((v) => -Math.abs(v))); }
      if (mu < 1e-9) read.set("no modulation: the carrier only");
      else if (mu < 1 - 1e-9) read.set("envelope " + num(Ac * (1 - mu), 0) + " V to " + num(Ac * (1 + mu), 0) + " V: <b>undermodulation</b>");
      else if (!over) read.set("the envelope reaches 0 V: <b>full modulation</b> (100 %)");
      else read.set("<b class='bad'>overmodulation</b>: the envelope (solid) is distorted");
    }
    host.appendChild(ui.row(sM, read));
    draw();
    return null;
  };

  /* 3. tone-modulated AM in time and its one-sided amplitude spectrum */
  W.amSpec = function (host, cfg) {
    const Ac = 10, fc = 20;
    const T = App.plot(host, { w: App.BW, h: 150, x: [0, 2], y: [-22, 22], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-20, 0, 20], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 72, r: 100, t: 10, b: 44 } });
    const ts = D.linspace(0, 2, 4001);
    const sp = T.line(ts, ts, "s1 pl-thin");
    const eP = T.line(ts, ts, "s2 pl-dash pl-thin"), eN = T.line(ts, ts, "s2 pl-dash pl-thin");
    const S = App.plot(host, { w: App.BW, h: 196, x: [0, 30], y: [0, 12.5], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [], yaxisLine: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 72, r: 110, t: 44, b: 44 } });
    S.labelPx(0, 0, "amplitudes (V)", "tl", "dim");
    const g = S.layer();
    let labs = [];
    const read = ui.read("");
    const sM = ui.slider("$\\mu$ =", { min: 0, max: 1, step: 0.1, value: cfg.mu == null ? 0.6 : cfg.mu, fmt: (v) => num(v, 1), w: 260 }, () => draw());
    const sF = ui.slider("$f_m$ =", { min: 1, max: 5, step: 0.5, value: cfg.fm || 2, fmt: (v) => num(v, 1), unit: "kHz", w: 260 }, () => draw());
    function draw() {
      const mu = sM.get(), fm = sF.get();
      const env = ts.map((t) => Ac * (1 + mu * Math.cos(TAU * fm * t)));
      T.set(sp, ts, ts.map((t, i) => env[i] * Math.cos(TAU * fc * t)));
      T.set(eP, ts, env); T.set(eN, ts, env.map((v) => -v));
      S.clear(g); labs.forEach((n) => n.remove());
      labs = lines(S, [[fc, Ac]], "1", g).concat(lines(S, [[fc - fm, mu * Ac / 2], [fc + fm, mu * Ac / 2]], "3", g));
      read.set("lines at " + num(fc - fm, 1) + ", " + fc + " and " + num(fc + fm, 1) + " kHz · bandwidth $2f_m$ = <b>" + num(2 * fm, 1) + " kHz</b>");
    }
    host.append(ui.row(sM, sF), ui.row(read));
    draw();
    return null;
  };

  /* 4. power in the carrier and in the sidebands; efficiency against mu */
  W.amPower = function (host, cfg) {
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const B = App.plot(row, { w: 520, h: 370, x: [0.4, 4.6], y: [0, 1.75], xticks: [[1, "carrier"], [2, "LSB"], [3, "USB"], [4, "total"]], yticks: [0, 0.5, 1, 1.5], ylabel: "W", grid: false, pad: { l: 72, r: 20, t: 40, b: 44 } });
    const bars = [1, 2, 3, 4].map((x, i) => B.area([x - 0.3, x + 0.3], [0, 0], "f" + [2, 3, 3, 1][i]));
    const tops = [1, 2, 3, 4].map((x, i) => B.label(x, 0, "", "b", "c" + [2, 3, 3, 1][i]));
    const E = App.plot(row, { w: App.BW - 520 - 40, h: 370, x: [0, 1.08], y: [0, 40], xticks: [0, 0.2, 0.4, 0.6, 0.8, 1], yticks: [0, 10, 20, 30, 40], xlabel: "$\\mu$", ylabel: "$\\eta$ (%)", pad: { l: 72, r: 50, t: 40, b: 44 } });
    const mus = D.linspace(0, 1, 201);
    E.line(mus, mus.map((u) => 100 * u * u / (2 + u * u)), "s3");
    const gD = E.layer();
    const read = ui.read("");
    const sM = ui.slider("$\\mu$ =", { min: 0, max: 1, step: 0.1, value: cfg.mu == null ? 0.5 : cfg.mu, fmt: (v) => num(v, 1), w: 260 }, () => draw());
    function draw() {
      const mu = sM.get(), Pc = 1, Ps = mu * mu * Pc / 4, PT = Pc + 2 * Ps, eta = 2 * Ps / PT;
      [Pc, Ps, Ps, PT].forEach((v, i) => {
        const x = i + 1;
        bars[i].setAttribute("d", "M" + B.X(x - 0.3) + "," + B.Y(0) + "L" + B.X(x - 0.3) + "," + B.Y(v) + "L" + B.X(x + 0.3) + "," + B.Y(v) + "L" + B.X(x + 0.3) + "," + B.Y(0) + "Z");
        bars[i].style.opacity = 0.75;
        B.move(tops[i], x, v, num(v, 3));
      });
      E.clear(gD);
      E.dot(mu, 100 * eta, "f3 s3", 9, gD);
      read.set("$P_T$ = " + num(PT, 3) + " W · sidebands: $\\eta$ = <b>" + num(100 * eta, 1) + " %</b> of the total");
    }
    host.appendChild(ui.row(sM, read));
    draw();
    return null;
  };

  /* 5. the envelope detector, step by step: circuit and waveforms.
     fixed: one step (start = 0 to 3) without the stepper, for one slide per step */
  W.envSteps = function (host, cfg) {
    const row = h("div", { class: "s-row", style: { gap: "24px" } });
    host.appendChild(row);
    const CW = 500, CH = 340;
    const C = App.canvas(row, CW, CH);
    const top = 110, bot = 290;
    const wire = (pts, g) => (g || C.svg).appendChild(sv("path", { d: "M" + pts.map((p) => p.join(",")).join("L"), class: "bd-wire" }));
    const part = () => { const g = sv("g"); C.add(g); return g; };
    // input terminals and the ground rail
    const gIn = part();
    [top, bot].forEach((y) => gIn.appendChild(sv("circle", { cx: 24, cy: y, r: 7, class: "bd-wire", fill: "none" })));
    wire([[31, bot], [463, bot]]);
    C.label(28, 200, "$s(t)$", "l");
    // diode
    const gD = part();
    wire([[31, top], [96, top]], gD);
    gD.appendChild(sv("path", { d: "M96," + (top - 22) + " L96," + (top + 22) + " L140," + top + " Z", class: "bd-wire", fill: "none" }));
    gD.appendChild(sv("path", { d: "M140," + (top - 22) + " L140," + (top + 22), class: "bd-wire" }));
    C.label(118, 62, "D", "c");
    // C and R in parallel
    const gC = part();
    wire([[140, top], [330, top]]);
    wire([[200, top], [200, 192]], gC); wire([[176, 192], [224, 192]], gC); wire([[176, 208], [224, 208]], gC); wire([[200, 208], [200, bot]], gC);
    C.label(234, 200, "$C$", "l");
    const gR = part();
    wire([[300, top], [300, 160]], gR);
    gR.appendChild(sv("rect", { x: 288, y: 160, width: 24, height: 80, class: "bd-wire", fill: "none" }));
    wire([[300, 240], [300, bot]], gR);
    C.label(322, 200, "$R$", "l");
    // series capacitor and output
    const gO = part();
    wire([[330, top], [392, top]], gO); wire([[392, top - 24], [392, top + 24]], gO); wire([[406, top - 24], [406, top + 24]], gO); wire([[406, top], [456, top]], gO);
    [top, bot].forEach((y) => gO.appendChild(sv("circle", { cx: 463, cy: y, r: 7, class: "bd-wire", fill: "none" })));
    C.label(399, 62, "$C_2$", "c");
    C.label(463, 200, "out", "c");
    // waveforms: fm = 1 kHz, fc = 40 kHz, mu = 0.5, RC = 0.2 ms
    const P = App.plot(row, { w: App.BW - CW - 24, h: CH, x: [0, 1], y: [-1.7, 1.7], xticks: [0, 0.5, 1], yticks: [], yaxisLine: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", grid: false, pad: { l: 20, r: 100, t: 10, b: 44 } });
    const ts = D.linspace(0, 1, 8001), mu = 0.5, fc = 40;
    const s = ts.map((t) => (1 + mu * Math.cos(TAU * t)) * Math.cos(TAU * fc * t));
    const vC = detector(s, ts[1] - ts[0], 0.2);
    const mean = vC.reduce((a, b) => a + b, 0) / vC.length;
    const pS = P.line(ts, s, "s1 pl-thin");
    const pR = P.line(ts, s.map((v) => Math.max(v, 0)), "s2 pl-thin");
    const pC = P.line(ts, vC, "s3");
    const pM = P.line(ts, ts.map((t) => mu * Math.cos(TAU * t)), "sd pl-dash");
    const pO = P.line(ts, vC.map((v) => v - mean), "s4");
    const color = (g, c) => g.querySelectorAll("path,circle,rect").forEach((n) => (n.style.stroke = c || ""));
    const notes = [
      "The input is the AM signal $s(t)$, here with $\\mu$ = 0.5.",
      "The diode D conducts only in the positive half-cycles. The negative half-cycles are removed.",
      "C charges to each positive peak and discharges slowly through R between the peaks. Its voltage follows the envelope $A_c + m(t)$.",
      "$C_2$ removes the DC value $A_c$. The output is the message $m(t)$ (dashed), with a small ripple at $f_c$.",
    ];
    function show(i) {
      pS.style.opacity = i === 0 ? 1 : 0.25;
      pR.style.display = i >= 1 ? "" : "none"; pR.style.opacity = i === 1 ? 1 : 0.3;
      pC.style.display = i >= 2 ? "" : "none"; pC.style.opacity = i === 2 ? 1 : 0.35;
      pM.style.display = pO.style.display = i === 3 ? "" : "none";
      color(gIn, i === 0 ? "var(--c1)" : ""); color(gD, i === 1 ? "var(--c2)" : "");
      color(gC, i === 2 ? "var(--c3)" : ""); color(gR, i === 2 ? "var(--c3)" : ""); color(gO, i === 3 ? "var(--c4)" : "");
    }
    if (cfg.fixed) { show(cfg.start == null ? 3 : cfg.start); return null; }
    const S = App.anim.stepper({ steps: notes.map((note) => ({ note })), onStep: show });
    host.appendChild(S.el);
    return S;
  };

  /* 6. the time constant RC: ripple when too small, diagonal clipping when too large.
     fixed: one RC (cfg.rc in ms) and mu, no sliders; all: [rc, ...] one above the other */
  W.envRC = function (host, cfg) {
    const RCS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 1];   // ms
    const fc = 50;                                           // kHz, fm = 1 kHz
    const ts = D.linspace(0, 2, 10001), dt = ts[1] - ts[0];
    // the AM signal (thin), its envelope (dashed) and the detector output (solid)
    function curves(P, g, RC, mu) {
      const env = ts.map((t) => 1 + mu * Math.cos(TAU * t));
      const s = ts.map((t, i) => env[i] * Math.cos(TAU * fc * t));
      P.line(ts, s, "s1 pl-thin", g).style.opacity = 0.45;
      P.line(ts, env, "s2 pl-dash", g);
      P.line(ts, detector(s, dt, RC), "s3", g);
    }
    if (cfg.all) {
      const rcs = cfg.all.length ? cfg.all : [0.02, 0.2, 1];
      rcs.forEach((RC, k) => {
        const last = k === rcs.length - 1, hh = last ? 164 : 120;
        const P = App.plot(host, { w: App.BW, h: hh, x: [0, 2], y: [-1.6, 1.6], xticks: last ? [0, 0.5, 1, 1.5, 2] : [[0, ""], [2, ""]], yticks: [], yaxisLine: false, xlabel: last ? "$t$ (ms)" : "", xlabelAnchor: "bl", xaxis: "zero", grid: false, pad: { l: 250, r: 100, t: 4, b: last ? 44 : 4 } });
        curves(P, P.layer(), RC, cfg.mu || 0.5);
        P.labelPx(0, (hh - (last ? 40 : 0)) / 2, "$RC$ = " + num(RC, 2) + " ms", "l");
      });
      return null;
    }
    const P = App.plot(host, { w: App.BW, h: cfg.fixed ? 400 : 340, x: [0, 2], y: [-2, 2], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], yaxisLine: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", grid: false, pad: { l: 20, r: 100, t: 10, b: 44 } });
    if (cfg.fixed) { curves(P, P.layer(), cfg.rc == null ? 0.2 : cfg.rc, cfg.mu || 0.5); return null; }
    const sp = P.line(ts, ts, "s1 pl-thin");
    sp.style.opacity = 0.45;
    const ep = P.line(ts, ts, "s2 pl-dash");
    const out = P.line(ts, ts, "s3");
    const read = ui.read("");
    const k0 = RCS.indexOf(cfg.rc == null ? 0.2 : cfg.rc);
    const sR = ui.slider("$RC$ =", { min: 0, max: RCS.length - 1, step: 1, value: k0 < 0 ? 4 : k0, fmt: (k) => num(RCS[k], 2), unit: "ms", w: 260 }, () => draw());
    const sM = ui.slider("$\\mu$ =", { min: 0.3, max: 0.9, step: 0.1, value: cfg.mu || 0.5, fmt: (v) => num(v, 1), w: 220 }, () => draw());
    function draw() {
      const RC = RCS[sR.get()], mu = sM.get();
      const env = ts.map((t) => 1 + mu * Math.cos(TAU * t));
      const s = ts.map((t, i) => env[i] * Math.cos(TAU * fc * t));
      P.set(sp, ts, s); P.set(ep, ts, env);
      P.set(out, ts, detector(s, dt, RC));
      const rcMax = Math.sqrt(1 - mu * mu) / (TAU * mu);     // ms, for fm = 1 kHz
      const res = RC < 5 / fc ? "<b class='bad'>large ripple</b>: $RC$ is too small"
        : RC > rcMax ? "<b class='bad'>diagonal clipping</b>: $RC$ is too large"
        : "<b class='ok'>the output follows the envelope</b>";
      read.set("$1/f_c$ = 0.02 ms · $RC_{\\max}$ = " + num(rcMax, 2) + " ms · " + res);
    }
    host.append(ui.row(sR, sM), ui.row(read));
    draw();
    return null;
  };

  /* 7. coherent detection with a phase error or a frequency error in the local carrier.
     fixed: one case (cfg.phi in degrees, cfg.df in Hz), no sliders; all: [[phi, df], ...] one above the other */
  W.cohErr = function (host, cfg) {
    const fm = 0.25;                                          // kHz, t in ms
    const ts = D.linspace(0, 40, 4001);
    const mt = ts.map((t) => Math.cos(TAU * fm * t));
    const outp = (phi, df) => ts.map((t, i) => mt[i] * Math.cos(TAU * (df / 1000) * t + phi * Math.PI / 180));
    if (cfg.all) {
      const cases = cfg.all.length ? cfg.all : [[0, 0], [60, 0], [90, 0], [0, 25]];
      cases.forEach(([phi, df], k) => {
        const last = k === cases.length - 1, hh = last ? 140 : 96;
        const P = App.plot(host, { w: App.BW, h: hh, x: [0, 40], y: [-1.3, 1.3], xticks: last ? [0, 10, 20, 30, 40] : [[0, ""], [40, ""]], yticks: [], yaxisLine: false, xlabel: last ? "$t$ (ms)" : "", xlabelAnchor: "bl", xaxis: "zero", grid: false, pad: { l: 250, r: 100, t: 4, b: last ? 44 : 4 } });
        P.line(ts, mt, "sd pl-dash pl-thin");
        P.line(ts, outp(phi, df), "s3");
        P.labelPx(0, (hh - (last ? 40 : 0)) / 2, df ? "$\\Delta f$ = " + df + " Hz" : "$\\phi$ = " + phi + "°", "l");
      });
      return null;
    }
    const P = App.plot(host, { w: App.BW, h: cfg.fixed ? 400 : 330, x: [0, 40], y: [-1.3, 1.3], xticks: [0, 10, 20, 30, 40], yticks: [-1, 0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 72, r: 100, t: 14, b: 44 } });
    P.line(ts, mt, "sd pl-dash pl-thin");
    if (cfg.fixed) { P.line(ts, outp(cfg.phi || 0, cfg.df || 0), "s3"); return null; }
    const out = P.line(ts, ts, "s3");
    const read = ui.read("");
    const sP = ui.slider("$\\phi$ =", { min: 0, max: 180, step: 15, value: cfg.phi == null ? 60 : cfg.phi, digits: 0, unit: "°", w: 260 }, () => draw());
    const sF = ui.slider("$\\Delta f$ =", { min: 0, max: 50, step: 5, value: cfg.df || 0, digits: 0, unit: "Hz", w: 260 }, () => draw());
    function draw() {
      const ph = sP.get() * Math.PI / 180, df = sF.get() / 1000;
      P.set(out, ts, ts.map((t, i) => mt[i] * Math.cos(TAU * df * t + ph)));
      if (df > 0) read.set("the output amplitude rises and falls $2\\Delta f$ = <b>" + num(2 * df * 1000, 0) + " times per second</b>");
      else {
        const c = Math.cos(ph);
        read.set("output amplitude $\\cos\\phi$ = <b>" + num(c, 3) + "</b>" + (Math.abs(c) > 1e-6 ? " (" + num(20 * Math.log10(Math.abs(c)), 1) + " dB)" : ": <b class='bad'>no output</b>"));
      }
    }
    host.append(ui.row(sP, sF), ui.row(read));
    draw();
    return null;
  };

  /* 8. AM, DSB-SC, SSB and VSB of one two-tone message: waveform and spectrum.
     fixed: one method (cfg.start), no buttons; all: [method, ...] one row each, waveform left and spectrum right */
  W.amModes = function (host, cfg) {
    const fc = 20, tones = [[1, 0.5], [2, 0.3]];               // kHz; m(t) = 0.5cos(2pi t) + 0.3cos(2pi 2t)
    const fv = 1.5;                                              // the vestige of the VSB filter
    const vsb = (f) => Math.min(1, Math.max(0, 0.5 + (f - fc) / (2 * fv)));
    const MODES = {
      am: { lab: "AM", lines: () => [[fc, 1]].concat(...tones.map(([f, a]) => [[fc - f, a / 2], [fc + f, a / 2]])), note: "carrier and both sidebands · bandwidth $2W$ = <b>4 kHz</b>" },
      dsb: { lab: "DSB-SC", lines: () => [].concat(...tones.map(([f, a]) => [[fc - f, a / 2], [fc + f, a / 2]])), note: "both sidebands, no carrier · bandwidth $2W$ = <b>4 kHz</b>" },
      usb: { lab: "SSB", lines: () => tones.map(([f, a]) => [fc + f, a / 2]), filt: (f) => (f >= fc ? 1 : 0), note: "upper sideband only · bandwidth $W$ = <b>2 kHz</b>" },
      lsb: { lab: "LSB", lines: () => tones.map(([f, a]) => [fc - f, a / 2]), filt: (f) => (f <= fc ? 1 : 0), note: "lower sideband only · bandwidth $W$ = <b>2 kHz</b>" },
      vsb: { lab: "VSB", lines: () => [].concat(...tones.map(([f, a]) => [[fc - f, a / 2 * vsb(fc - f)], [fc + f, a / 2 * vsb(fc + f)]])), filt: vsb, note: "upper sideband and a vestige of the lower · bandwidth $W + f_v$ = <b>3.5 kHz</b>" },
    };
    const ts = D.linspace(0, 2, 4001);
    const m = (t) => tones.reduce((acc, [f, a]) => acc + a * Math.cos(TAU * f * t), 0);
    // waveform (scaled to the same height in every method), its envelope |sum a e^{j2pi(f - fc)t}|,
    // and for DSB-SC a dot where the carrier phase reverses (m(t) crosses zero)
    function drawWave(T, g, k) {
      const ls = MODES[k].lines();
      const s = ts.map((t) => ls.reduce((acc, [f, a]) => acc + a * Math.cos(TAU * f * t), 0));
      const env = ts.map((t) => Math.hypot(ls.reduce((acc, [f, a]) => acc + a * Math.cos(TAU * (f - fc) * t), 0), ls.reduce((acc, [f, a]) => acc + a * Math.sin(TAU * (f - fc) * t), 0)));
      const pk = Math.max(...env) * 1.02;
      T.line(ts, s.map((v) => v / pk), "s1 pl-thin", g);
      T.line(ts, env.map((v) => v / pk), "s2 pl-dash pl-thin", g); T.line(ts, env.map((v) => -v / pk), "s2 pl-dash pl-thin", g);
      if (k === "dsb") for (let i = 1; i < ts.length; i++) if (m(ts[i - 1]) * m(ts[i]) < 0) T.dot(ts[i], 0, "f5 s5", 8, g);
    }
    // spectrum: the carrier line, the sideband lines (with values when withLabels), and the sideband filter (dashed)
    function drawSpec(S, g, k, withLabels) {
      const md = MODES[k], ls = md.lines();
      if (md.filt) {
        const fs = D.linspace(15, 25, 1001);
        S.line(fs, fs.map((f) => md.filt(f)), "sd pl-dash pl-thin", g);
      }
      const car = ls.filter(([f]) => f === fc), side = ls.filter(([f]) => f !== fc);
      if (withLabels) return lines(S, car, "1", g).concat(lines(S, side, "3", g, 3));
      car.forEach(([f, a]) => S.stems([f], [a], "1", { arrow: true }, g));
      side.forEach(([f, a]) => S.stems([f], [a], "3", { arrow: true }, g));
      return [];
    }
    if (cfg.all) {
      const keys = cfg.all.length ? cfg.all : ["am", "dsb", "usb", "vsb"];
      const half = (App.BW - 40) / 2;
      keys.forEach((k, i) => {
        const last = i === keys.length - 1, hh = last ? 140 : 96;
        const row = h("div", { class: "s-row", style: { gap: "40px" } });
        host.appendChild(row);
        const T = App.plot(row, { w: half, h: hh, x: [0, 2], y: [-1.2, 1.2], xticks: last ? [0, 1, 2] : [[0, ""], [2, ""]], yticks: [], yaxisLine: false, xlabel: last ? "$t$ (ms)" : "", xlabelAnchor: "bl", xaxis: "zero", grid: false, pad: { l: 140, r: 90, t: 4, b: last ? 44 : 4 } });
        drawWave(T, T.layer(), k);
        T.labelPx(0, (hh - (last ? 40 : 0)) / 2, MODES[k].lab, "l");
        const S = App.plot(row, { w: half, h: hh, x: [15, 25], y: [0, 1.15], xticks: last ? [15, 20, 25] : [[15, ""], [25, ""]], yticks: [], yaxisLine: false, xlabel: last ? "$f$ (kHz)" : "", xlabelAnchor: "bl", grid: false, pad: { l: 20, r: 130, t: 4, b: last ? 44 : 4 } });
        drawSpec(S, S.layer(), k, false);
      });
      return null;
    }
    const fixed = cfg.fixed;
    const T = App.plot(host, { w: App.BW, h: fixed ? 160 : 140, x: [0, 2], y: [-1.2, 1.2], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], yaxisLine: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", grid: false, pad: { l: 30, r: 100, t: 10, b: 44 } });
    const gT = T.layer();
    const S = App.plot(host, { w: App.BW, h: fixed ? 230 : 196, x: [15, 25], y: [0, 1.25], xticks: D.linspace(15, 25, 11), yticks: [], yaxisLine: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 30, r: 110, t: 44, b: 44 } });
    const gS = S.layer();
    let labs = [];
    const read = ui.read("");
    function draw(k) {
      T.clear(gT); S.clear(gS); labs.forEach((n) => n.remove());
      drawWave(T, gT, k);
      labs = drawSpec(S, gS, k, true);
      read.set(MODES[k].note);
    }
    if (fixed) { draw(cfg.start || "am"); return null; }
    const keys = cfg.modes || Object.keys(MODES);
    const seg = ui.seg(keys.map((k) => [k, MODES[k].lab]), cfg.start || keys[0], (v) => draw(v));
    host.append(ui.row(seg), ui.row(read));
    draw(seg.get());
    return null;
  };

  /* 9. the superheterodyne receiver: block diagram, and the frequencies when it is tuned */
  W.superhet = function (host, cfg) {
    const IF = 455;
    const C = App.canvas(host, App.BW, 150);
    const y = 6, bh = 60;
    // antenna
    C.add(sv("path", { d: "M20," + (y + bh / 2) + " L20,4 M4,4 L20,22 L36,4", class: "bd-wire", fill: "none" }));
    const B = [[60, 150, "RF amp"], [266, 136, "Mixer"], [458, 150, "IF amp"], [664, 168, "Detector"], [888, 190, "Audio amp"]];
    C.arrowLine(20, y + bh / 2, 56, y + bh / 2);
    B.forEach(([x, w, t], i) => {
      C.box(x, y, w, bh, t, i === 1 ? "alt" : "");
      if (i < B.length - 1) C.arrowLine(x + w + 4, y + bh / 2, B[i + 1][0] - 4, y + bh / 2);
    });
    C.box(266, 88, 136, 58, "LO", "alt");
    C.arrowLine(334, 86, 334, y + bh + 4);
    // loudspeaker
    C.arrowLine(1082, y + bh / 2, 1094, y + bh / 2);
    C.add(sv("path", { d: "M1096," + (y + 20) + " h8 v20 h-8 z M1104," + (y + 20) + " l14,-12 v44 l-14,-12", class: "bd-wire", fill: "none" }));
    const P = App.plot(host, { w: App.BW, h: 224, x: [0, 2600], y: [0, 1.3], xticks: [0, 500, 1000, 1500, 2000, 2500], yticks: [], yaxisLine: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 30, r: 110, t: 40, b: 44 } });
    P.area([531, 1602], [1.22, 1.22], "f3");
    const fs = D.linspace(0, 2600, 1301);
    const filt = P.line(fs, fs, "sd pl-dash pl-thin");
    const g = P.layer();
    const L = { rf: P.label(0, 0, "$f_{\\text{RF}}$", "b", "c1"), lo: P.label(0, 0, "$f_{\\text{LO}}$", "b", "c2"), im: P.label(0, 0, "image", "b", "c5") };
    // the IF label sits left of its line, clear of the RF line at the low end of the band
    P.labelPx(P.X(IF) - 6, P.Y(0.4), "$f_{\\text{IF}}$", "br", "c3");
    const read = ui.read("");
    const sF = ui.slider("tuned to", { min: 531, max: 1602, step: 9, value: cfg.f || 1080, digits: 0, unit: "kHz", w: 300 }, () => draw());
    function draw() {
      const f = sF.get(), lo = f + IF, im = f + 2 * IF, Q = 8;
      P.set(filt, fs, fs.map((x) => (x > 1 ? 1.1 / Math.sqrt(1 + Q * Q * Math.pow(x / f - f / x, 2)) : null)));
      P.clear(g);
      P.stems([f], [1.1], "1", { arrow: true }, g);
      P.stems([lo], [0.7], "2", { arrow: true }, g);
      P.stems([im], [0.7], "5", { arrow: true }, g);
      P.stems([IF], [0.4], "3", { arrow: true }, g);
      P.move(L.rf, f, 1.1); P.move(L.lo, lo, 0.7); P.move(L.im, im, 0.7);
      read.set("$f_{\\text{LO}}$ = <b>" + lo + " kHz</b> · image = <b>" + im + " kHz</b>");
    }
    host.append(ui.row(sF, read));
    draw();
    return null;
  };

  /* 10. a power line carrier link between two substations: line traps, coupling capacitors, terminals */
  W.plcLink = function (host) {
    const C = App.canvas(host, App.BW, 300);
    const yL = 96, xA = 24, xB = App.BW - 24;
    const wire = (d, col) => { const n = C.add(sv("path", { d, class: "bd-wire" })); if (col) n.style.stroke = "var(--" + col + ")"; return n; };
    // busbars of the two substations
    [xA, xB].forEach((x) => wire("M" + x + "," + (yL - 44) + " V" + (yL + 44)).style.strokeWidth = 9);
    C.label(xA, yL - 52, "substation A", "bl");
    C.label(xB, yL - 52, "substation B", "br");
    // line traps: a coil in series with the line, next to each busbar
    const coil = (x0) => "M" + x0 + "," + yL + " a10,10 0 0 1 20,0 a10,10 0 0 1 20,0 a10,10 0 0 1 20,0 a10,10 0 0 1 20,0";
    const tA = 70, tB = xB - 46 - 80;
    wire("M" + xA + "," + yL + " H" + tA);
    wire(coil(tA), "c5");
    wire("M" + (tA + 80) + "," + yL + " H" + tB);
    wire(coil(tB), "c5");
    wire("M" + (tB + 80) + "," + yL + " H" + xB);
    C.label(tA + 40, yL + 18, "line trap", "t", "c5");
    C.label(tB + 40, yL + 18, "line trap", "t", "c5");
    C.label(App.BW / 2, yL - 12, "high-voltage line", "b");
    // coupling capacitors from the line down to the PLC terminals
    const cA = 270, cB = App.BW - 270, y1 = 168, y2 = 182, bw = 220, by = 228, bh = 64;
    [cA, cB].forEach((x) => {
      wire("M" + x + "," + yL + " V" + y1 + " M" + (x - 24) + "," + y1 + " H" + (x + 24) + " M" + (x - 24) + "," + y2 + " H" + (x + 24) + " M" + x + "," + y2 + " V" + by, "c3");
      C.add(sv("circle", { cx: x, cy: yL, r: 6, class: "bd-arrow" }));
      C.box(x - bw / 2, by, bw, bh, "PLC terminal", "alt");
    });
    C.label(cA + 36, (y1 + y2) / 2, "coupling capacitor", "l", "c3");
    C.label(cB - 36, (y1 + y2) / 2, "coupling capacitor", "r", "c3");
    return null;
  };
})();
