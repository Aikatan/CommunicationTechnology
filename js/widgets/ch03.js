/* ============================================================
   widgets/ch03.js - Chapter 3: Signal Spectrum
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "\u2212");
  const degTick = [[-180, "−180°"], [0, "0"], [180, "180°"]];

  /* Amplitude and phase spectra of a sum of sinusoids, one-sided or two-sided.
     comps: [[f, A, phaseDeg], ...]; f = 0 is the DC term (A may be negative). */
  function lines(comps, two) {
    const out = [];
    comps.forEach(([f, A, ph]) => {
      if (f === 0) { out.push([0, Math.abs(A), A < 0 ? 180 : 0]); return; }
      if (!A) return;
      if (two) { out.push([f, A / 2, ph]); out.push([-f, A / 2, ph === 180 ? 180 : -ph]); } else out.push([f, A, ph]);
    });
    return out;
  }
  // draws the two plots into box; o: { w, ha, hp, fmax, two, ticks, unit, amax }
  function specPair(box, o) {
    box.replaceChildren();
    const xr = o.two ? [-o.fmax, o.fmax] : [-o.fmax * 0.02, o.fmax];
    const pos = o.ticks.filter((f) => f > 0);
    const xt = [[0, "0"]].concat(pos.map((f) => [f, num(f)]), o.two ? pos.map((f) => [-f, num(-f)]) : []);
    const common = { w: o.w, x: xr, xticks: xt, xlabel: "$f$ (" + o.unit + ")", xlabelAnchor: "bl", yaxis: "zero", grid: false };
    const A = App.plot(box, Object.assign({ h: o.ha, y: [0, o.amax], yticks: [], yaxisLine: false, pad: { l: 92, r: 116, t: 44, b: 44 } }, common));
    const P = App.plot(box, Object.assign({ h: o.hp, y: [-200, 200], yticks: degTick, xaxis: "zero", pad: { l: 92, r: 116, t: 30, b: 44 } }, common));
    A.labelPx(0, 0, "Amplitude", "tl", "dim");
    P.labelPx(P.X(0) + 14, 0, "Phase", "tl", "dim");
    return { A, P, gA: A.layer(), gP: P.layer(), labs: [] };
  }
  function drawSpec(S, ls, cls) {
    S.A.clear(S.gA); S.P.clear(S.gP);
    S.labs.splice(0).forEach((n) => n.remove());
    ls.forEach(([f, a, ph]) => {
      S.A.stems([f], [a], cls || "1", { arrow: true }, S.gA);
      S.labs.push(S.A.label(f, a, num(a), "b", "c" + (cls || "1")));
      S.P.stems([f], [ph], "2", { zero: true }, S.gP);
      if (ph) { const n = S.P.label(f, ph, num(ph, 0) + "°", "l", "c2"); n.style.transform = "translate(14px,-50%)"; S.labs.push(n); }
    });
  }

  /* 1. a signal in the time domain and its amplitude spectrum */
  W.timeFreq = function (host) {
    const comps = [[1, 1.0, 0], [2, 0.6, -90], [4, 0.4, 45]];
    const on = [true, true, true];
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const TW = 680;
    const T = App.plot(row, { w: TW, h: 380, x: [0, 2], y: [-2.2, 2.2], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-2, -1, 0, 1, 2], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 100, t: 14, b: 44 } });
    const xs = D.linspace(0, 2, 1200);
    const path = T.line(xs, xs, "s1");
    const S = App.plot(row, { w: App.BW - TW - 40, h: 380, x: [0, 5], y: [0, 1.3], xticks: [0, 1, 2, 3, 4, 5], yticks: [], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", grid: false, pad: { l: 30, r: 110, t: 44, b: 44 } });
    S.labelPx(0, 0, "Amplitude", "tl", "dim");
    const g = S.layer();
    let labs = [];
    function draw() {
      labs.forEach((n) => n.remove()); labs = [];
      T.set(path, xs, xs.map((t) => comps.reduce((s, [f, A, ph], i) => s + (on[i] ? D.tone(t, A, f, ph) : 0), 0)));
      S.clear(g);
      comps.forEach(([f, A], i) => { if (on[i]) { S.stems([f], [A], String(i + 3), { arrow: true }, g); labs.push(S.label(f, A, num(A), "b", "c" + (i + 3))); } });
    }
    const tg = comps.map(([f], i) => ui.toggle(num(f) + " kHz", true, (v) => { on[i] = v; draw(); }));
    host.appendChild(ui.row(h("span", null, "Sinusoids:"), ...tg));
    draw();
    return null;
  };

  /* 2. one sinusoid: time waveform, amplitude spectrum and phase spectrum */
  W.specBuilder = function (host, cfg) {
    const row = h("div", { class: "s-row", style: { gap: "30px" } });
    host.appendChild(row);
    const TW = 470;
    const T = App.plot(row, { w: TW, h: 350, x: [0, 2], y: [-2.2, 2.2], xticks: [0, 1, 2], yticks: [-2, -1, 0, 1, 2], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 96, t: 14, b: 44 } });
    const xs = D.linspace(0, 2, 1000);
    const path = T.line(xs, xs, "s1");
    const box = h("div", { class: "s-col", style: { gap: "6px" } });
    row.appendChild(box);
    let two = false, S = null;
    const sA = ui.slider("$A$ =", { min: 0.5, max: 2, step: 0.1, value: cfg.A || 1.5, fmt: (v) => num(v, 1), w: 170 }, () => draw());
    const sF = ui.slider("$f$ =", { min: 1, max: 4, step: 0.5, value: cfg.f || 2, fmt: (v) => num(v, 1), unit: "kHz", w: 170 }, () => draw());
    const sP = ui.slider("$\\phi$ =", { min: -180, max: 180, step: 15, value: cfg.ph == null ? -60 : cfg.ph, fmt: (v) => num(v, 0) + "°", w: 220 }, () => draw());
    const seg = ui.seg([["one", "One-sided"], ["two", "Two-sided"]], "one", (v) => { two = v === "two"; build(); draw(); });
    function build() { S = specPair(box, { w: App.BW - TW - 30, ha: 172, hp: 172, fmax: 5, two, ticks: [1, 2, 3, 4, 5], unit: "kHz", amax: 2.6 }); }
    function draw() {
      const A = sA.get(), f = sF.get(), ph = sP.get();
      T.set(path, xs, xs.map((t) => D.tone(t, A, f, ph)));
      drawSpec(S, lines([[f, A, ph]], two));
    }
    host.append(ui.row(sA, sF, sP), ui.row(seg));
    build(); draw();
    return null;
  };

  /* 3. amplitude and phase spectra of a given sum of sinusoids */
  W.lineSpec = function (host, cfg) {
    const box = h("div", { class: "s-col", style: { gap: "8px" } });
    host.appendChild(box);
    const ticks = cfg.comps.map((c) => c[0]).filter((f) => f > 0);
    let two = !!cfg.two;
    const big = Math.max(...cfg.comps.map((c) => Math.abs(c[1])));
    function draw() {
      const S = specPair(box, { w: App.BW, ha: 200, hp: 190, fmax: cfg.fmax, two, ticks, unit: cfg.unit || "Hz", amax: big * 1.3 });
      drawSpec(S, lines(cfg.comps, two));
    }
    if (cfg.toggle) host.appendChild(ui.row(ui.seg([["one", "One-sided"], ["two", "Two-sided"]], two ? "two" : "one", (v) => { two = v === "two"; draw(); })));
    draw();
    return null;
  };

  /* 4. a square wave built from its odd harmonics */
  W.harmonics = function (host, cfg) {
    const T = App.plot(host, { w: App.BW, h: 230, x: [0, 2], y: [-1.45, 1.45], xticks: [[0, "0"], [0.5, "$T_0/2$"], [1, "$T_0$"], [1.5, "$3T_0/2$"], [2, "$2T_0$"]], yticks: [-1, 0, 1], xaxis: "zero", pad: { l: 56, r: 24, t: 10, b: 44 } });
    const xs = D.linspace(0, 2, 2000);
    T.line(xs, xs.map((t) => D.square(t, 1)), "sd pl-dash");
    const path = T.line(xs, xs, "s1");
    const S = App.plot(host, { w: App.BW, h: 160, x: [0, 26], y: [0, 1.6], xticks: [[1, "$f_0$"], [5, "$5f_0$"], [10, "$10f_0$"], [15, "$15f_0$"], [20, "$20f_0$"], [25, "$25f_0$"]], yticks: [], grid: false, pad: { l: 56, r: 24, t: 10, b: 44 } });
    const g = S.layer();
    const read = ui.read("");
    const sN = ui.slider("$N$ =", { min: 1, max: 25, step: 2, value: cfg.N || 5, digits: 0, w: 320 }, () => draw());
    function draw() {
      const N = sN.get();
      const ns = []; for (let n = 1; n <= N; n += 2) ns.push(n);
      const ys = xs.map((t) => ns.reduce((s, n) => s + 4 / (n * Math.PI) * Math.sin(TAU * n * t), 0));
      T.set(path, xs, ys);
      S.clear(g);
      for (let n = 1; n <= 25; n += 2) S.stems([n], [4 / (n * Math.PI)], n <= N ? "1" : "d", {}, g);
      const peak = Math.max(...ys), pw = ns.reduce((s, n) => s + 8 / (n * n * Math.PI * Math.PI), 0);
      read.set("peak <b>" + num(peak, 2) + "</b> \u00b7 power <b>" + num(pw * 100, 1) + " %</b> of the square wave");
    }
    host.appendChild(ui.row(sN, read));
    draw();
    return null;
  };

  /* 5. rectangular pulse train: duty cycle and the lines c_n under the sinc envelope */
  W.pulseTrain = function (host, cfg) {
    const T = App.plot(host, { w: App.BW, h: 160, x: [-1.5, 1.5], y: [-0.2, 1.3], xticks: [-1.5, -1, -0.5, 0, 0.5, 1, 1.5], yticks: [0, 1], xlabel: "$t$ (ms)", xlabelAnchor: "bl", pad: { l: 56, r: 100, t: 10, b: 44 } });
    const xs = D.linspace(-1.5, 1.5, 3001);
    const path = T.line(xs, xs, "s1");
    const S = App.plot(host, { w: App.BW, h: 230, x: [-12.5, 12.5], y: [-0.13, 0.55], xticks: [-12, -8, -4, 0, 4, 8, 12], yticks: [0, [0.5, "0.5"]], xlabel: "$f$ (kHz)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 110, t: 10, b: 44 } });
    const fs = D.linspace(-12.5, 12.5, 1001);
    const env = S.line(fs, fs, "sd pl-dash pl-thin");
    const g = S.layer();
    const read = ui.read("");
    const sD = ui.slider("$d$ =", { min: 0.05, max: 0.5, step: 0.05, value: cfg.d || 0.25, fmt: (v) => num(v), w: 260 }, () => draw());
    function draw() {
      const d = sD.get();
      T.set(path, xs, xs.map((t) => { const u = ((t % 1) + 1.5) % 1 - 0.5; return Math.abs(u) < d / 2 ? 1 : 0; }));
      S.set(env, fs, fs.map((f) => d * D.sinc(f * d)));
      S.clear(g);
      for (let n = -12; n <= 12; n++) { const c = d * D.sinc(n * d); if (Math.abs(c) > 1e-9) S.stems([n], [c], "2", {}, g); }
      read.set("$\\tau$ = " + num(d, 2) + " ms \u00b7 $c_0$ = " + num(d) + " \u00b7 first zero at <b>" + num(1 / d, 1) + " kHz</b>");
    }
    host.appendChild(ui.row(sD, read));
    draw();
    return null;
  };

  /* 6. power of each harmonic as a percent of the total power (Parseval) */
  W.parseval = function (host, cfg) {
    const SIG = {
      // one-sided power of line n (n = 0 is DC) and the total power
      square: { p: (n) => (n % 2 ? 8 / (n * n * Math.PI * Math.PI) : 0), P: 1 },
      pulse: { p: (n) => { const c = 0.25 * D.sinc(0.25 * n); return n ? 2 * c * c : c * c; }, P: 0.25 },
    };
    const P = App.plot(host, { w: App.BW, h: 350, x: [-0.6, 15.6], y: [0, 90], xticks: D.linspace(0, 15, 16), yticks: [0, 20, 40, 60, 80], xlabel: "$n$", pad: { l: 64, r: 30, t: 44, b: 44 } });
    const g = P.layer();
    let labs = [];
    const read = ui.read("");
    const seg = ui.seg([["square", "Square wave"], ["pulse", "Pulse train, $d = 0.25$"]], cfg.start || "square", () => draw());
    const sN = ui.slider("$N$ =", { min: 0, max: 15, step: 1, value: cfg.N == null ? 5 : cfg.N, digits: 0, w: 260 }, () => draw());
    function draw() {
      const s = SIG[seg.get()], N = sN.get();
      P.clear(g);
      labs.forEach((n) => n.remove()); labs = [];
      let sum = 0;
      for (let n = 0; n <= 15; n++) {
        const pc = 100 * s.p(n) / s.P;
        if (n <= N) sum += pc;
        if (pc < 0.01) continue;
        const x0 = P.X(n - 0.32), x1 = P.X(n + 0.32), y0 = P.Y(0), y1 = P.Y(Math.min(pc, 90));
        g.appendChild(sv("rect", { x: x0, y: y1, width: x1 - x0, height: y0 - y1, class: n <= N ? "f1" : "fd", style: n <= N ? "" : "opacity:.35" }));
        if (pc >= 1) labs.push(P.label(n, Math.min(pc, 90), num(pc, pc < 10 ? 1 : 0), "b", n <= N ? "c1" : "dim"));
      }
      read.set("lines $n = 0$ to " + N + " carry <b>" + num(sum, 1) + " %</b> of the power");
    }
    host.append(ui.row(seg, sN), ui.row(read));
    draw();
    return null;
  };
})();
