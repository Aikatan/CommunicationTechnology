/* ============================================================
   widgets/ch07.js - Chapter 7: Pulse Modulation and Baseband Coding
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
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
    P.line(xs, ys, "s" + c + " pl-thin", g);
  }

  /* 1. one message, three kinds of analog pulse modulation */
  W.pulseTypes = function (host, cfg) {
    const m = (t) => 0.7 * Math.sin(TAU * t) + 0.25 * Math.sin(TAU * 2 * t + 1);
    const ts = D.linspace(0, 1, 801);
    const common = { w: App.BW, x: [0, 1], xticks: [], yticks: [], yaxisLine: false, grid: false, pad: { l: 110, r: 24, t: 6, b: 4 } };
    const PM = App.plot(host, Object.assign({ h: 90, y: [-1.1, 1.1], xaxis: "zero" }, common));
    PM.labelPx(0, 45, "$m(t)$", "l", "c2");
    PM.line(ts, ts.map(m), "s2");
    const gM = PM.layer();
    const PA = App.plot(host, Object.assign({ h: 110, y: [0, 2.2] }, common));
    PA.labelPx(0, 55, "PAM", "l", "c1");
    const gA = PA.layer();
    const PW = App.plot(host, Object.assign({ h: 90, y: [0, 1.25] }, common));
    PW.labelPx(0, 45, "PWM", "l", "c3");
    const gW = PW.layer();
    const PP = App.plot(host, Object.assign({ h: 90, y: [0, 1.25] }, common));
    PP.labelPx(0, 45, "PPM", "l", "c4");
    const gP = PP.layer();
    const sN = ui.slider("pulses in one period of $m(t)$:", { min: 6, max: 20, step: 1, value: cfg.n || 10, digits: 0, w: 300 }, () => draw());
    function draw() {
      const N = sN.get(), T = 1 / N;
      const tn = D.linspace(0, N - 1, N).map((n) => n * T);
      [[PM, gM], [PA, gA], [PW, gW], [PP, gP]].forEach(([P, g]) => P.clear(g));
      tn.forEach((t) => { PM.seg(t, 0, t, m(t), "s2 pl-thin", gM); PM.dot(t, m(t), "f2 s2", 6, gM); });
      drawPulses(PA, gA, tn.map((t) => [t, t + 0.4 * T, 1.15 + m(t)]), 0, 1, 1);
      drawPulses(PW, gW, tn.map((t) => [t, t + (0.5 + 0.45 * m(t)) * T, 1]), 0, 1, 3);
      tn.forEach((t) => PP.seg(t + 0.5 * T, 0, t + 0.5 * T, 1.15, "sd pl-dash pl-thin", gP));
      drawPulses(PP, gP, tn.map((t) => { const p = t + (0.5 + 0.45 * m(t)) * T; return [p, p + 0.07 * T, 1]; }), 0, 1, 4);
    }
    host.appendChild(ui.row(sN));
    draw();
    return null;
  };

  /* 2. the linear model for one pulse: amplitude, width and position against the sample */
  W.pulseModel = function (host, cfg) {
    const ticks = [[0, "0"], [25, "25"], [50, "50"], [75, "75"], [100, "100 µs"]];
    const common = { w: App.BW, x: [0, 100], yticks: [], yaxisLine: false, grid: false };
    const mk = (hh, y, xticks, b) => App.plot(host, Object.assign({ h: hh, y, xticks, pad: { l: 100, r: 400, t: 10, b } }, common));
    const PA = mk(110, [0, 10], [], 6), PW = mk(110, [0, 1.3], [], 6), PP = mk(150, [0, 1.3], ticks, 44);
    const rows = [[PA, "PAM", "c1"], [PW, "PWM", "c3"], [PP, "PPM", "c4"]];
    const eqs = rows.map(([P, name, c]) => {
      P.labelPx(0, (P.H - P.pad.b + P.pad.t) / 2, name, "l", c);
      return P.labelPx(P.W - P.pad.r + 30, (P.H - P.pad.b + P.pad.t) / 2, "", "l");
    });
    PA.seg(0, 5, 100, 5, "sd pl-dash pl-thin");
    PW.vline(50); PP.vline(50);
    const g = rows.map(([P]) => P.layer());
    const sM = ui.slider("sample $m$ =", { min: -4, max: 4, step: 0.5, value: cfg.m == null ? 1.5 : cfg.m, fmt: (v) => num(v, 1), unit: "V", w: 360 }, () => draw());
    function draw() {
      const v = sM.get(), mm = num(v, 1);
      const A = 5 + v, tau = 50 + 10 * v, t = 50 + 10 * v;
      g.forEach((x, i) => rows[i][0].clear(x));
      drawPulses(PA, g[0], [[0, 40, A]], 0, 100, 1);
      drawPulses(PW, g[1], [[0, tau, 1]], 0, 100, 3);
      drawPulses(PP, g[2], [[t, t + 5, 1]], 0, 100, 4);
      eqs[0].innerHTML = App.rich("$A = 5 + 1 \\times (" + mm + ") = " + num(A, 1) + "$ V");
      eqs[1].innerHTML = App.rich("$\\tau = 50 + 10 \\times (" + mm + ") = " + num(tau, 0) + "$ µs");
      eqs[2].innerHTML = App.rich("$t = 50 + 10 \\times (" + mm + ") = " + num(t, 0) + "$ µs");
    }
    host.appendChild(ui.row(sM));
    draw();
    return null;
  };

  /* 3. PAM through a low-pass filter: the output is tau/Ts times the message */
  W.pamRecon = function (host, cfg) {
    const N = 2048, span = 2, fs = 8, Ts = 1 / fs;                // t in ms, two message periods
    const m = (t) => 0.75 * Math.cos(TAU * t) + 0.3 * Math.sin(TAU * 2 * t);
    const ts = D.linspace(0, span, N + 1).slice(0, N);
    const P = App.plot(host, { w: App.BW, h: 360, x: [0, 2], y: [-1.25, 1.25], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 20, r: 100, t: 10, b: 44 } });
    const gP = P.layer();
    P.line(ts, ts.map(m), "sd pl-dash pl-thin");
    const out = P.line(ts, ts, "s3");
    const read = ui.read("");
    const sD = ui.slider("$\\tau/T_s$ =", { min: 0.1, max: 1, step: 0.05, value: cfg.d || 0.4, fmt: (v) => num(v, 2), w: 260 }, () => draw());
    function draw() {
      const d = sD.get(), tau = d * Ts;
      const p = ts.map((t) => { const n = Math.floor(t / Ts + 1e-9); return t - n * Ts < tau ? m(n * Ts) : 0; });
      P.clear(gP);
      const list = [];
      for (let n = 0; n < span * fs; n++) list.push([n * Ts, n * Ts + tau, m(n * Ts)]);
      drawPulses(P, gP, list, 0, span, 1);
      // ideal low-pass filter with the cutoff fs/2 (bin k is k/span kHz)
      const re = p.slice(), im = new Array(N).fill(0);
      D.fft(re, im);
      const kc = Math.round(fs / 2 * span);
      for (let k = 0; k < N; k++) if (k >= kc && k <= N - kc) { re[k] = 0; im[k] = 0; }
      D.fft(re, im, true);
      P.set(out, ts, re);
      read.set("output ≈ <b>" + num(d, 2) + "</b> × $m(t)$, delayed by $\\tau/2$");
    }
    host.appendChild(ui.row(sD, read));
    draw();
    return null;
  };

  /* 4. the PWM comparator: m(t) against a sawtooth or a triangle */
  W.pwmComp = function (host, cfg) {
    const m = (t) => 0.75 * Math.sin(TAU * t) + 0.15 * Math.sin(TAU * 3 * t);
    const ts = D.linspace(0, 1, 6001);
    const A = App.plot(host, { w: App.BW, h: 230, x: [0, 1], y: [-1.15, 1.15], xticks: [], yticks: [[-1, "$-V_c$"], [0, "0"], [1, "$V_c$"]], yaxisLine: false, xaxis: "zero", grid: false, pad: { l: 90, r: 24, t: 8, b: 8 } });
    const pc = A.line(ts, ts, "s1 pl-thin");
    A.line(ts, ts.map(m), "s2");
    const B = App.plot(host, { w: App.BW, h: 130, x: [0, 1], y: [-0.08, 1.2], xticks: [], yticks: [], yaxisLine: false, grid: false, pad: { l: 90, r: 24, t: 8, b: 8 } });
    B.labelPx(0, 65, "PWM", "l", "c3");
    const gB = B.layer();
    let kind = cfg.kind || "saw";
    const seg = ui.seg([["saw", "Sawtooth"], ["tri", "Triangle"]], kind, (v) => { kind = v; draw(); });
    const sN = ui.slider("pulses per period of $m(t)$:", { min: 5, max: 20, step: 1, value: cfg.n || 10, digits: 0, w: 260 }, () => draw());
    function draw() {
      const N = sN.get();
      const c = (t) => { const u = frac(t * N); return kind === "saw" ? -1 + 2 * u : Math.abs(4 * u - 2) - 1; };
      const xs = [], ys = [];
      for (let n = 0; n < N; n++) {
        if (kind === "saw") { xs.push(n / N, (n + 1) / N); ys.push(-1, 1); }
        else { xs.push(n / N, (n + 0.5) / N, (n + 1) / N); ys.push(1, -1, 1); }
      }
      A.set(pc, xs, ys);
      const o = ts.map((t) => (m(t) > c(t) ? 1 : 0));
      B.clear(gB);
      B.area(ts, o, "f3", 0, gB);
      B.line(ts, o, "s3 pl-thin", gB);
    }
    host.appendChild(ui.row(seg, sN));
    draw();
    return null;
  };

  /* 5. duty cycle: the average, the RMS value and the power of a PWM signal; a lamp */
  W.pwmAvg = function (host, cfg) {
    const Vp = 12, R = 6;
    const row = h("div", { class: "s-row", style: { gap: "40px", alignItems: "center" } });
    host.appendChild(row);
    const P = App.plot(row, { w: App.BW - 240, h: 300, x: [0, 4], y: [0, 14.5], xticks: [[0, "0"], [1, "$T_s$"], [2, "$2T_s$"], [3, "$3T_s$"], [4, "$4T_s$"]], yticks: [0, 4, 8, 12], ylabel: "V", grid: false, pad: { l: 64, r: 130, t: 40, b: 44 } });
    const g = P.layer();
    const avg = P.line([0, 4], [0, 0], "s2 pl-dash");
    const lab = P.labelPx(0, 0, "$V_{\\text{avg}}$", "l", "c2");
    const C = App.canvas(row, 200, 260);
    const glow = C.add(sv("circle", { cx: 100, cy: 110, r: 95, class: "f2" }));
    const bulb = C.add(sv("circle", { cx: 100, cy: 110, r: 62, class: "f2" }));
    C.add(sv("circle", { cx: 100, cy: 110, r: 62, class: "pl-line sd pl-thin", fill: "none" }));
    C.add(sv("rect", { x: 76, y: 176, width: 48, height: 40, rx: 6, class: "fd" }));
    const sD = ui.slider("$D$ =", { min: 0, max: 1, step: 0.05, value: cfg.d == null ? 0.35 : cfg.d, fmt: (v) => Math.round(v * 100) + " %", w: 320 }, () => draw());
    const read = ui.read("");
    function draw() {
      const d = sD.get(), va = d * Vp;
      P.clear(g);
      drawPulses(P, g, [0, 1, 2, 3].map((n) => [n, n + d, Vp]), 0, 4, 1);
      P.set(avg, [0, 4], [va, va]);
      lab.style.left = (P.W - P.pad.r + 12) + "px"; lab.style.top = P.Y(va) + "px";
      bulb.style.opacity = 0.08 + 0.92 * d; glow.style.opacity = 0.25 * d;
      read.set("$V_{\\text{avg}}$ = <b>" + num(va, 2) + " V</b> · $V_{\\text{rms}}$ = <b>" + num(Vp * Math.sqrt(d), 2) + " V</b> · $P$ = <b>" + num(d * Vp * Vp / R, 2) + " W</b>");
    }
    host.append(ui.row(sD), ui.row(read));
    draw();
    return null;
  };

  /* 6. from PWM to PPM: trailing edges, then pulses of fixed width (stepper) */
  W.ppmGen = function (host) {
    const N = 10, T = 1 / N;
    const m = (t) => 0.75 * Math.sin(TAU * t) + 0.15 * Math.sin(TAU * 3 * t);
    const ts = D.linspace(0, 1, 801);
    // trailing edge in slot n: where the sawtooth -1 + 2N(t - nT) reaches m(t) (bisection)
    const edges = D.linspace(0, N - 1, N).map((n) => {
      let a = n * T, b = (n + 1) * T;
      const f = (t) => -1 + 2 * N * (t - n * T) - m(t);
      for (let k = 0; k < 40; k++) { const c = (a + b) / 2; if (f(c) < 0) a = c; else b = c; }
      return (a + b) / 2;
    });
    const common = { w: App.BW, x: [0, 1], xticks: [], yticks: [], yaxisLine: false, grid: false, pad: { l: 110, r: 24, t: 6, b: 4 } };
    const PM = App.plot(host, Object.assign({ h: 90, y: [-1.1, 1.1], xaxis: "zero" }, common));
    PM.labelPx(0, 45, "$m(t)$", "l", "c2");
    PM.line(ts, ts.map(m), "s2");
    const PW = App.plot(host, Object.assign({ h: 120, y: [0, 1.25] }, common));
    PW.labelPx(0, 60, "PWM", "l", "c1");
    const gW = PW.layer();
    drawPulses(PW, gW, edges.map((e, n) => [n * T, e, 1]), 0, 1, 1);
    const gE = PW.layer();
    edges.forEach((e) => PW.dot(e, 0, "f5 s5", 7, gE));
    const PP = App.plot(host, Object.assign({ h: 120, y: [0, 1.25] }, common));
    PP.labelPx(0, 60, "PPM", "l", "c4");
    const gR = PP.layer(), gP = PP.layer();
    edges.forEach((e, n) => PP.seg((n + 0.5) * T, 0, (n + 0.5) * T, 1.15, "sd pl-dash pl-thin", gR));
    drawPulses(PP, gP, edges.map((e) => [e, e + 0.008, 1]), 0, 1, 4);
    const notes = [
      "PWM from a sawtooth comparator. Each pulse starts at the start of its slot, and its width follows $m(t)$.",
      "The trailing edges (dots) move with the message. A differentiator gives a short spike at each edge.",
      "A monostable circuit starts a pulse of fixed width at each trailing edge. These pulses are the PPM signal.",
      "Dashed: the rest positions $t_0 = T_s/2$. Each pulse is shifted from its rest position by $k_t m$.",
    ];
    const S = App.anim.stepper({
      steps: notes.map((note) => ({ note })),
      onStep(i) {
        gW.style.opacity = i >= 2 ? 0.35 : 1;
        gE.style.display = i >= 1 ? "" : "none";
        gP.style.display = i >= 2 ? "" : "none";
        gR.style.display = i >= 3 ? "" : "none";
      },
    });
    host.appendChild(S.el);
    return S;
  };

  /* 7. PCM: samples, levels, codes and the serial bit stream for n bits */
  W.pcmStream = function (host, cfg) {
    const K = 8, x = (t) => 3.2 * Math.sin(TAU * t) + 0.6 * Math.sin(TAU * 2 * t + 0.4);   // t in ms, fs = 8 kHz
    const ts = D.linspace(0, 1, 401), tk = D.linspace(0, K - 1, K).map((k) => (k + 0.5) / K);
    const A = App.plot(host, { w: App.BW, h: 250, x: [0, 1], y: [-5, 4.4], xticks: [], yticks: [-4, 0, 4], ylabel: "V", xaxis: "zero", grid: false, pad: { l: 64, r: 24, t: 40, b: 8 } });
    const gL = A.layer();
    A.line(ts, ts.map(x), "sd pl-dash pl-thin");
    const gQ = A.layer();
    const codes = tk.map((t) => A.label(t, -4.55, "", "c", "c3"));
    const B = App.plot(host, { w: App.BW, h: 110, x: [0, 1], y: [-0.1, 1.25], xticks: [], yticks: [], yaxisLine: false, grid: false, pad: { l: 64, r: 24, t: 8, b: 8 } });
    B.labelPx(0, 55, "bits", "l", "c1");
    const gB = B.layer();
    for (let k = 1; k < K; k++) B.vline(k / K);
    const read = ui.read("");
    const sN = ui.slider("$n$ =", { min: 2, max: 5, step: 1, value: cfg.n || 3, digits: 0, unit: "bits", w: 200 }, () => draw());
    function draw() {
      const n = sN.get(), L = 1 << n;
      A.clear(gL); A.clear(gQ); B.clear(gB);
      const step = 8 / L;
      if (L <= 16) for (let j = 0; j < L; j++) A.hline(-4 + (j + 0.5) * step, "pl-grid", gL);
      const q = tk.map((t) => D.quantize(x(t), n, -4, 4));
      A.stems(tk, q.map((r) => r.v), "3", {}, gQ);
      q.forEach((r, i) => (codes[i].innerHTML = App.rich(D.bits(r.k, n))));
      // NRZ: a run of 1s is one pulse
      const bs = q.map((r) => D.bits(r.k, n)).join(""), Tb = 1 / (n * K), list = [];
      for (let j = 0; j < bs.length; j++) if (bs[j] === "1") {
        if (list.length && list[list.length - 1][1] > j * Tb - 1e-9) list[list.length - 1][1] = (j + 1) * Tb;
        else list.push([j * Tb, (j + 1) * Tb, 1]);
      }
      drawPulses(B, gB, list, 0, 1, 1);
      read.set("$R_b = nf_s$ = " + n + " × 8 kHz = <b>" + 8 * n + " kbit/s</b> · $T_b$ = <b>" + num(1000 / (8 * n), 1) + " µs</b>");
    }
    host.appendChild(ui.row(sN, read));
    draw();
    return null;
  };

  /* 8. five line codes for the same bits; a click on a bit changes it */
  W.lineCodes = function (host, cfg) {
    const nb = 10, X0 = 230, BWd = 88, top = 46, LH = 76, Am = 26;
    const C = App.canvas(host, App.BW, top + 5 * LH);
    const bits = (cfg.bits || "1011000110").split("").map(Number);
    const CODES = [
      ["Unipolar NRZ", (b) => (b ? [1, 1] : [0, 0])],
      ["Polar NRZ", (b) => (b ? [1, 1] : [-1, -1])],
      ["Unipolar RZ", (b) => (b ? [1, 0] : [0, 0])],
      ["AMI", null],
      ["Manchester", (b) => (b ? [-1, 1] : [1, -1])],
    ];
    for (let k = 0; k <= nb; k++) C.add(sv("line", { x1: X0 + k * BWd, y1: top, x2: X0 + k * BWd, y2: top + 5 * LH, class: "pl-grid" }));
    const paths = CODES.map(([name], i) => {
      const mid = top + i * LH + LH / 2;
      C.add(sv("line", { x1: X0, y1: mid, x2: X0 + nb * BWd, y2: mid, class: "pl-grid" }));
      C.label(0, mid, name, "l", "c" + (i + 1));
      return C.add(sv("path", { class: "pl-line pl-thin s" + (i + 1), fill: "none" }));
    });
    const labs = bits.map((b, k) => {
      const n = C.label(X0 + (k + 0.5) * BWd, top / 2, "", "c");
      n.style.pointerEvents = "auto"; n.style.cursor = "pointer"; n.style.fontWeight = "700";
      n.addEventListener("click", () => { bits[k] ^= 1; draw(); });
      return n;
    });
    function draw() {
      let last = -1;
      const ami = bits.map((b) => (b ? (last = -last, [last, last]) : [0, 0]));
      CODES.forEach(([, f], i) => {
        const mid = top + i * LH + LH / 2;
        const lv = [].concat(...bits.map((b, k) => (f ? f(b) : ami[k])));
        let d = "M" + X0 + "," + (mid - Am * lv[0]);
        lv.forEach((v, j) => {
          const y = mid - Am * v;
          if (j) d += "V" + y;
          d += "H" + (X0 + (j + 1) * BWd / 2);
        });
        paths[i].setAttribute("d", d);
      });
      labs.forEach((n, k) => (n.textContent = bits[k]));
    }
    draw();
    return null;
  };

  /* 9. delta modulation: the staircase, the bits, slope overload and granular noise */
  W.deltaMod = function (host, cfg) {
    const fs = 32, K = 64;                                       // t in ms, fs = 32 kHz, fm = 1 kHz
    const ts = D.linspace(0, 2, 801);
    const A = App.plot(host, { w: App.BW, h: 226, x: [0, 2], y: [-2.3, 2.3], xticks: [], yticks: [-2, -1, 0, 1, 2], ylabel: "V", xaxis: "zero", grid: false, pad: { l: 64, r: 100, t: 40, b: 8 } });
    const pm = A.line(ts, ts, "s2");
    const pq = A.line(ts, ts, "s1 pl-thin");
    const B = App.plot(host, { w: App.BW, h: 110, x: [0, 2], y: [-1.3, 1.3], xticks: [0, 0.5, 1, 1.5, 2], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 64, r: 100, t: 8, b: 44 } });
    B.labelPx(0, 37, "bits", "l", "c3");
    const pb = B.line(ts, ts, "s3 pl-thin");
    const read = ui.read("");
    const sDl = ui.slider("$\\delta$ =", { min: 0.05, max: 0.4, step: 0.01, value: cfg.d || 0.15, fmt: (v) => num(v, 2), unit: "V", w: 260 }, () => draw());
    const sA = ui.slider("$A_m$ =", { min: 0.5, max: 2, step: 0.1, value: cfg.a || 1.5, fmt: (v) => num(v, 1), unit: "V", w: 260 }, () => draw());
    function draw() {
      const dl = sDl.get(), Am = sA.get(), m = (t) => Am * Math.sin(TAU * t);
      A.set(pm, ts, ts.map(m));
      let q = 0;
      const qx = [], qy = [], bx = [], by = [];
      for (let k = 0; k < K; k++) {
        const t = k / fs, b = m(t) >= q ? 1 : -1;
        q += b * dl;
        qx.push(t, (k + 1) / fs); qy.push(q, q);
        bx.push(t, (k + 1) / fs); by.push(b, b);
      }
      A.set(pq, qx, qy); B.set(pb, bx, by);
      const st = dl * fs, sl = TAU * Am;
      read.set("$\\delta f_s$ = " + num(st, 2) + " V/ms, largest slope $2\\pi f_m A_m$ = " + num(sl, 2) + " V/ms: " +
        (st < sl ? "<b class='bad'>slope overload</b>" : "<b class='ok'>no slope overload</b>"));
    }
    host.append(ui.row(sDl, sA), ui.row(read));
    draw();
    return null;
  };
})();
