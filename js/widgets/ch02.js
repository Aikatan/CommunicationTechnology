/* ============================================================
   widgets/ch02.js - Chapter 2: Signal and System Analysis
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  // a number as short text: 1.5, 0.25, -2 (with a real minus sign)
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");
  const deg = (v) => num(v, 1) + "°";

  /* an arrow whose ends can move: returns { set(x1, y1, x2, y2), el } */
  function arrow(svg, cls) {
    const g = sv("g");
    const line = sv("line", { class: "pl-line " + cls });
    const head = sv("path", { class: "f" + cls.slice(1) });   // "s2" -> "f2"
    g.append(line, head);
    svg.appendChild(g);
    return {
      el: g,
      set(x1, y1, x2, y2) {
        const a = Math.atan2(y2 - y1, x2 - x1), L = Math.min(18, Math.hypot(x2 - x1, y2 - y1));
        const xe = x2 - L * Math.cos(a), ye = y2 - L * Math.sin(a);
        line.setAttribute("x1", x1); line.setAttribute("y1", y1); line.setAttribute("x2", xe); line.setAttribute("y2", ye);
        const s = L / 18 * 8;
        head.setAttribute("d", "M" + x2 + "," + y2 + " L" + (xe + s * Math.sin(a)) + "," + (ye - s * Math.cos(a)) + " L" + (xe - s * Math.sin(a)) + "," + (ye + s * Math.cos(a)) + " Z");
      },
    };
  }

  /* 1. classes of signals: two plots side by side */
  W.sigClasses = function (host, cfg) {
    const CAP = {
      ct: ["Continuous-time: a value at every $t$", "Discrete-time: a sample every 0.25 s"],
      per: ["Periodic: repeats every $T_0$ = 1 s", "Aperiodic: one pulse, no repetition"],
      det: ["Deterministic: $1.2\\cos(2\\pi t)$", "Random: noise"],
    };
    const seg = ui.seg([["ct", "Continuous / discrete"], ["per", "Periodic / aperiodic"], ["det", "Deterministic / random"]], cfg.start || "ct", (v) => show(v));
    host.appendChild(ui.row(seg));
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const opt = { w: (App.BW - 40) / 2, h: 360, x: [0, 4], y: [-2, 2], xticks: [0, 1, 2, 3, 4], yticks: [-1, 0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 16, b: 44 } };
    const mk = () => {
      const col = h("div", { class: "s-col", style: { gap: "4px" } });
      const cap = ui.read("");
      col.appendChild(cap.el);
      row.appendChild(col);
      const P = App.plot(col, opt);
      return { cap, P, g: P.layer() };
    };
    const A = mk(), B = mk();
    const xs = D.linspace(0, 4, 800);
    const smooth = (t) => 0.9 * Math.sin(TAU * 0.5 * t) + 0.45 * Math.sin(TAU * 1.3 * t + 0.5);
    const per = (t) => Math.cos(TAU * t) + 0.5 * Math.cos(2 * TAU * t + 1);
    const pulse = (t) => 1.6 * Math.exp(-Math.pow((t - 1.4) / 0.45, 2)) - 0.5 * Math.exp(-Math.pow((t - 2.2) / 0.35, 2));
    const r = D.rng(5);
    let s = 0;
    const noise = xs.map(() => (s = 0.55 * s + 0.45 * D.gauss(r)) * 1.5);
    function show(v) {
      A.P.clear(A.g); B.P.clear(B.g);
      A.cap.set(CAP[v][0]); B.cap.set(CAP[v][1]);
      if (v === "ct") {
        A.P.line(xs, xs.map(smooth), "s1", A.g);
        const ns = D.linspace(0, 4, 17);
        B.P.stems(ns, ns.map(smooth), "2", { zero: true }, B.g);
      } else if (v === "per") {
        A.P.line(xs, xs.map(per), "s1", A.g);
        B.P.line(xs, xs.map(pulse), "s2", B.g);
      } else {
        A.P.line(xs, xs.map((t) => 1.2 * Math.cos(TAU * t)), "s1", A.g);
        B.P.line(xs, noise, "s2", B.g);
      }
    }
    show(seg.get());
    return null;
  };

  /* 2. time shift, reversal and scaling of a pulse */
  W.timeOps = function (host, cfg) {
    const x = (t) => (t >= 0 && t <= 2 ? 1 - t / 2 : 0);
    const P = App.plot(host, { w: App.BW, h: 380, x: [-5, 5], y: [-0.2, 1.3], xticks: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 24, b: 44 } });
    const xs = D.linspace(-5, 5, 2001);
    P.line(xs, xs.map(x), "sd pl-dash");
    const path = P.line(xs, xs.map(x), "s1");
    const read = ui.read("");
    const sShift = ui.slider("$t_0$ =", { min: -3, max: 3, step: 0.5, value: 1.5, fmt: (v) => num(v, 1), unit: "s", w: 300 }, () => draw());
    const sScale = ui.slider("$a$ =", { min: 0.5, max: 3, step: 0.25, value: 2, fmt: (v) => num(v), w: 300 }, () => draw());
    const seg = ui.seg([["shift", "Shift"], ["rev", "Reverse"], ["scale", "Scale"]], cfg.start || "shift", () => draw());
    function draw() {
      const m = seg.get();
      sShift.el.style.display = m === "shift" ? "" : "none";
      sScale.el.style.display = m === "scale" ? "" : "none";
      let f, txt;
      if (m === "shift") {
        const t0 = sShift.get();
        f = (t) => x(t - t0);
        txt = t0 === 0 ? "$y(t) = x(t)$: no shift"
          : "$y(t) = x(t " + (t0 > 0 ? "-" : "+") + " " + num(Math.abs(t0), 1) + ")$: " + (t0 > 0 ? "a delay" : "an advance") + " of " + num(Math.abs(t0), 1) + " s";
      } else if (m === "rev") {
        f = (t) => x(-t);
        txt = "$y(t) = x(-t)$: the pulse is reflected about $t = 0$";
      } else {
        const a = sScale.get();
        f = (t) => x(a * t);
        txt = "$y(t) = x(" + num(a) + "t)$: " + (a > 1 ? "compressed by " + num(a) : a < 1 ? "expanded by " + num(1 / a) : "no change");
      }
      P.set(path, xs, xs.map(f));
      read.set(txt);
    }
    host.append(ui.row(seg, sShift, sScale), h("div", { class: "as-note" }, read.el));
    draw();
    return null;
  };

  /* 3. sinusoid builder: amplitude, frequency, phase */
  W.sinusoid = function (host, cfg) {
    const P = App.plot(host, { w: App.BW, h: 330, x: [0, 2], y: [-2.4, 2.4], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-2, -1, 0, 1, 2], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 100, t: 12, b: 44 } });
    const xs = D.linspace(0, 2, 1200);
    const ref = P.line(xs, xs, "sd pl-dash");
    const path = P.line(xs, xs, "s1");
    const g = P.layer();
    const tl = P.label(0, 0, "$t_0$", "bl");
    const read = ui.read("");
    const sA = ui.slider("$A$ =", { min: 0.5, max: 2, step: 0.1, value: cfg.A || 1.5, fmt: (v) => num(v, 1), w: 170 }, () => draw());
    const sF = ui.slider("$f$ =", { min: 0.5, max: 3, step: 0.25, value: cfg.f || 1, fmt: (v) => num(v), unit: "kHz", w: 170 }, () => draw());
    const sP = ui.slider("$\\phi$ =", { min: -180, max: 180, step: 15, value: cfg.ph == null ? -60 : cfg.ph, fmt: (v) => num(v, 0) + "°", w: 220 }, () => draw());
    function draw() {
      const A = sA.get(), f = sF.get(), ph = sP.get();
      P.set(ref, xs, xs.map((t) => A * Math.cos(TAU * f * t)));
      P.set(path, xs, xs.map((t) => A * Math.cos(TAU * f * t + D.deg(ph))));
      const t0 = ((((-ph / 360) % 1) + 1) % 1) / f;
      P.clear(g);
      P.seg(t0, 0, t0, A, "s2 pl-thin pl-dash", g);
      P.dot(t0, A, "f2 s2", 8, g);
      P.move(tl, t0, A);
      tl.style.transform = "translate(10px,-100%)";
      read.set("$T = 1/f$ = " + num(1 / f, 3) + " ms · first peak at $t_0$ = " + num(t0, 3) + " ms · $-360^\\circ f t_0$ = " + num(-360 * f * t0, 0) + "°");
    }
    host.append(ui.row(sA, sF, sP), ui.row(read));
    draw();
    return null;
  };

  /* 4. the turning phasor and its projection; two half phasors */
  W.phasor = function (host, cfg) {
    const row = h("div", { class: "s-row", style: { gap: "40px", alignItems: "center" } });
    host.appendChild(row);
    const S = 400, cx = 200, cy = 200, R = 150;
    const C = App.canvas(row, S, S);
    C.add(sv("circle", { cx, cy, r: R, class: "pl-grid", fill: "none" }));
    C.add(sv("line", { x1: 20, y1: cy, x2: S - 14, y2: cy, class: "pl-axis" }));
    C.add(sv("line", { x1: cx, y1: S - 20, x2: cx, y2: 14, class: "pl-axis" }));
    C.label(S - 14, cy + 6, "Re", "tr", "dim");
    C.label(cx + 10, 14, "Im", "tl", "dim");
    const proj = C.add(sv("line", { class: "pl-line pl-thin sd pl-dash" }));
    const v1 = arrow(C.svg, "s1"), v2 = arrow(C.svg, "s2"), v3 = arrow(C.svg, "s2");
    const pdot = C.add(sv("circle", { r: 9, class: "pl-dot f3 s3" }));
    const P = App.plot(row, { w: App.BW - S - 40, h: S, x: [0, 2], y: [-1.3, 1.3], xticks: [[0, "0"], [0.5, "$T/2$"], [1, "$T$"], [1.5, "$3T/2$"], [2, "$2T$"]], yticks: [-1, 0, 1], xaxis: "zero", pad: { l: 56, r: 24, t: 40, b: 44 }, ylabel: "$A\\cos(2\\pi f t + \\phi)$" });
    const xs = D.linspace(0, 2, 800);
    const full = P.line(xs, xs, "sd pl-dash pl-thin");
    const trace = P.line(xs, xs, "s3");
    const g = P.layer();
    let mode = cfg.mode || "one", u = cfg.u == null ? 0.3 : cfg.u;
    const sP = ui.slider("$\\phi$ =", { min: -180, max: 180, step: 15, value: cfg.ph == null ? 30 : cfg.ph, fmt: (v) => num(v, 0) + "°", w: 260 }, () => draw());
    const seg = ui.seg([["one", "One phasor"], ["two", "Two half phasors"]], mode, (v) => { mode = v; draw(); });
    const loop = App.anim.loop((t, dt) => { u = (u + dt * 0.25) % 2; draw(); });
    const btn = ui.button("Pause", () => { if (loop.running) { loop.stop(); btn.textContent = "Play"; } else { loop.start(); btn.textContent = "Pause"; } });
    function draw() {
      const ph = D.deg(sP.get()), th = TAU * u + ph;
      const X = (re) => cx + R * re, Y = (im) => cy - R * im;
      const re = Math.cos(th), im = Math.sin(th);
      if (mode === "one") {
        v1.set(cx, cy, X(re), Y(im));
        v1.el.style.display = ""; v2.el.style.display = "none"; v3.el.style.display = "none";
      } else {
        v1.el.style.display = "none"; v2.el.style.display = ""; v3.el.style.display = "";
        v2.set(cx, cy, X(re / 2), Y(im / 2));
        v3.set(X(re / 2), Y(im / 2), X(re), Y(0));
      }
      proj.setAttribute("x1", X(re)); proj.setAttribute("y1", Y(mode === "one" ? im : 0));
      proj.setAttribute("x2", X(re)); proj.setAttribute("y2", cy);
      pdot.setAttribute("cx", X(re)); pdot.setAttribute("cy", cy);
      P.set(full, xs, xs.map((t) => Math.cos(TAU * t + ph)));
      const part = xs.filter((t) => t <= u);
      P.set(trace, part, part.map((t) => Math.cos(TAU * t + ph)));
      P.clear(g);
      P.dot(u, re, "f3 s3", 8, g);
    }
    host.appendChild(ui.row(seg, sP, btn));
    draw();
    return { onShow: () => { if (btn.textContent === "Pause") loop.start(); }, onHide: () => loop.stop() };
  };

  /* 5. energy and power as areas under |x(t)|^2 */
  W.energyArea = function (host, cfg) {
    const SIG = {
      pulse: (t) => (Math.abs(t) < 0.5 ? 2 : 0),
      exp: (t) => (t >= 0 ? 2 * Math.exp(-t) : 0),
      sin: (t) => 2 * Math.cos(TAU * 0.5 * t),
    };
    const P = App.plot(host, { w: App.BW, h: 340, x: [-4, 4], y: [-2.3, 4.6], xticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], yticks: [-2, 0, 2, 4], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 16, b: 44 } });
    const xs = D.linspace(-4, 4, 1601);
    const gA = P.layer();
    const px = P.line(xs, xs, "sd pl-dash pl-thin");
    const p2 = P.line(xs, xs, "s2");
    const read = ui.read("");
    const seg = ui.seg([["pulse", "Pulse"], ["exp", "Exponential"], ["sin", "Sinusoid"]], cfg.start || "pulse", () => draw());
    const sT = ui.slider("$T$ =", { min: 1, max: 8, step: 0.5, value: cfg.T || 4, fmt: (v) => num(v, 1), unit: "s", w: 300 }, () => draw());
    function draw() {
      const f = SIG[seg.get()], T = sT.get();
      P.set(px, xs, xs.map(f));
      P.set(p2, xs, xs.map((t) => f(t) * f(t)));
      P.clear(gA);
      const win = xs.filter((t) => Math.abs(t) <= T / 2 + 1e-9);
      P.area(win, win.map((t) => f(t) * f(t)), "f2", 0, gA);
      P.vline(-T / 2, "sd pl-dash", gA); P.vline(T / 2, "sd pl-dash", gA);
      // energy in the window (trapezoid rule on a fine grid)
      const n = 8000, dt = T / n;
      let E = 0;
      for (let i = 0; i <= n; i++) { const t = -T / 2 + i * dt, v = f(t); E += (i === 0 || i === n ? 0.5 : 1) * v * v * dt; }
      read.set("energy in the window: <b>" + App.fmt(E, 2) + " J</b> · average power in the window: <b>" + App.fmt(E / T, 2) + " W</b>");
    }
    host.append(ui.row(seg, sT), ui.row(read));
    draw();
    return null;
  };

  /* 6. a narrow pulse of area 1 becomes an impulse (sifting) */
  W.deltaLimit = function (host, cfg) {
    const t0 = 1.5;
    const x = (t) => 1.2 + 0.5 * Math.sin(1.4 * t) + 0.25 * Math.cos(3.1 * t);
    const P = App.plot(host, { w: App.BW, h: 330, x: [-1, 4], y: [0, 6], xticks: [-1, 0, 1, [t0, "$t_0$"], 2, 3, 4], yticks: [0, 1, 2, 3, 4, 5], xlabel: "$t$", pad: { l: 56, r: 24, t: 16, b: 44 } });
    const xs = D.linspace(-1, 4, 1000);
    const g = P.layer();
    P.line(xs, xs.map(x), "s1");
    P.label(3.7, x(3.7) + 0.15, "$x(t)$", "b", "c1");
    const pl = P.label(0, 0, "", "l", "c2");
    const pr = P.label(0, 0, "$x(t)$ times the pulse", "r", "c3");
    const read = ui.read("");
    const sE = ui.slider("$\\epsilon$ =", { min: 0.3, max: 2, step: 0.05, value: cfg.eps || 0.5, fmt: (v) => num(v), unit: "s", w: 320 }, () => draw());
    function draw() {
      const e = sE.get(), a = t0 - e / 2, b = t0 + e / 2, H = 1 / e;
      P.clear(g);
      const ps = D.linspace(a, b, 200);
      P.area(ps, ps.map((t) => x(t) * H), "f3", 0, g);
      P.line([a, a, b, b], [0, H, H, 0], "s2", g);
      P.move(pl, b, H, "height $1/\\epsilon$ = " + num(H));
      P.move(pr, a, x(a) * H);
      pr.style.transform = "translate(-12px,-50%) translate(-100%,0)";
      pl.style.transform = "translate(12px,-50%)";
      // integral of x(t) times the pulse = the average of x over the pulse
      let s = 0;
      const n = 2000;
      for (let i = 0; i < n; i++) s += x(a + (i + 0.5) * e / n) * H * e / n;
      read.set("pulse area 1 · integral of $x(t)$ times the pulse = <b>" + num(s, 3) + "</b> · $x(t_0)$ = <b>" + num(x(t0), 3) + "</b>");
    }
    host.append(ui.row(sE), ui.row(read));
    draw();
    return null;
  };

  /* 7. a system block: x(t) -> system -> y(t) */
  W.sysBlock = function (host) {
    const C = App.canvas(host, App.BW, 120);
    C.box(410, 10, 300, 100, "System");
    C.arrowLine(250, 60, 404, 60);
    C.arrowLine(716, 60, 870, 60);
    C.label(236, 60, "input $x(t)$", "r");
    C.label(884, 60, "output $y(t)$", "l");
    return null;
  };

  /* 8. convolution: flip and slide */
  W.conv = function (host, cfg) {
    const hF = (t) => (t >= 0 ? 2 * Math.exp(-2 * t) : 0);
    const XF = { step: (t) => (t >= 0 ? 1 : 0), pulse: (t) => (t >= 0 && t < 1 ? 1 : 0) };
    const YF = {
      step: (t) => (t < 0 ? 0 : 1 - Math.exp(-2 * t)),
      pulse: (t) => (t < 0 ? 0 : t < 1 ? 1 - Math.exp(-2 * t) : (1 - Math.exp(-2)) * Math.exp(-2 * (t - 1))),
    };
    const ticks = [-2, -1, 0, 1, 2, 3, 4, 5];
    const A = App.plot(host, { w: App.BW, h: 190, x: [-2, 5], y: [0, 2.4], xticks: ticks, yticks: [0, 1, 2], xlabel: "$\\tau$", pad: { l: 56, r: 24, t: 14, b: 44 } });
    const B = App.plot(host, { w: App.BW, h: 190, x: [-2, 5], y: [0, 1.25], xticks: ticks, yticks: [0, [0.5, "0.5"], 1], xlabel: "$t$", pad: { l: 56, r: 24, t: 14, b: 44 } });
    const xs = D.linspace(-2, 5, 1401);
    const gA = A.layer();
    const px = A.line(xs, xs, "s1");
    const ph = A.line(xs, xs, "s2");
    const lx = A.label(4.2, 1, "$x(\\tau)$", "b", "c1");
    const lh = A.label(0, 2, "$h(t - \\tau)$", "r", "c2");
    const yfull = B.line(xs, xs, "sd pl-dash pl-thin");
    const ytr = B.line(xs, xs, "s3");
    const gB = B.layer();
    B.label(-1.9, 1.05, "$y(t)$", "bl", "c3");
    const read = ui.read("");
    const seg = ui.seg([["step", "Step input"], ["pulse", "Pulse input"]], cfg.start || "step", () => draw());
    const sT = ui.slider("$t$ =", { min: -1, max: 4.5, step: 0.05, value: cfg.t == null ? 0.5 : cfg.t, fmt: (v) => num(v), unit: "s", w: 240 }, (v) => { tc = v; draw(); });
    let playing = false, tc = sT.get();
    const loop = App.anim.loop((t, dt) => {
      tc = Math.min(4.5, tc + dt * 0.8);
      if (tc >= 4.5) { loop.stop(); playing = false; btn.textContent = "Play"; }
      sT.set(tc); draw();
    });
    const btn = ui.button("Play", () => {
      if (playing) { loop.stop(); playing = false; btn.textContent = "Play"; return; }
      if (tc >= 4.5) { tc = -1; sT.set(tc); }
      playing = true; btn.textContent = "Pause"; loop.start();
    });
    function draw() {
      const x = XF[seg.get()], y = YF[seg.get()], t = tc;
      A.set(px, xs, xs.map(x));
      A.set(ph, xs, xs.map((tau) => hF(t - tau)));
      A.clear(gA);
      A.area(xs, xs.map((tau) => x(tau) * hF(t - tau)), "f3", 0, gA);
      A.move(lh, t, 2.05);
      lh.style.transform = "translate(-12px,-50%) translate(-100%,0)";
      B.set(yfull, xs, xs.map(y));
      const part = xs.filter((v) => v <= t);
      B.set(ytr, part, part.map(y));
      B.clear(gB);
      B.dot(t, y(t), "f3 s3", 8, gB);
      read.set("$y(t)$ = <b>" + num(y(t), 3) + "</b>");
    }
    host.appendChild(ui.row(seg, sT, btn, read));
    draw();
    return { onHide: () => { loop.stop(); playing = false; btn.textContent = "Play"; } };
  };

  /* 9. two paths: constructive and destructive interference */
  W.multipath = function (host, cfg) {
    const a1 = 0.6, a2 = 0.4;
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const PW = App.BW - 340 - 40;
    const P = App.plot(row, { w: PW, h: 340, x: [0, 2], y: [-1.15, 1.15], xticks: [[0, "0"], [0.5, "$T/2$"], [1, "$T$"], [1.5, "$3T/2$"], [2, "$2T$"]], yticks: [-1, 0, 1], xaxis: "zero", pad: { l: 56, r: 24, t: 14, b: 44 } });
    const xs = D.linspace(0, 2, 800);
    const p1 = P.line(xs, xs, "s1 pl-dash");
    const p2 = P.line(xs, xs, "s2 pl-dash");
    const ps = P.line(xs, xs, "s3");
    const C = App.canvas(row, 340, 340);
    C.label(170, 4, "<span class='c1'>path 1</span> · <span class='c2'>path 2</span> · <span class='c3'>sum</span>", "t");
    const ox = 50, oy = 190, K = 220;
    C.add(sv("line", { x1: 20, y1: oy, x2: 330, y2: oy, class: "pl-grid" }));
    C.add(sv("circle", { cx: ox + a1 * K, cy: oy, r: a2 * K, class: "pl-grid", fill: "none" }));
    const v1 = arrow(C.svg, "s1"), v2 = arrow(C.svg, "s2"), v3 = arrow(C.svg, "s3");
    v1.set(ox, oy, ox + a1 * K, oy);
    const read = ui.read("");
    const sD = ui.slider("$\\Delta d$ =", { min: 0, max: 2, step: 0.05, value: cfg.dd == null ? 0.5 : cfg.dd, fmt: (v) => num(v), unit: "$\\lambda$", w: 300 }, () => draw());
    function draw() {
      const dd = sD.get(), dphi = TAU * dd;
      P.set(p1, xs, xs.map((u) => a1 * Math.cos(TAU * u)));
      P.set(p2, xs, xs.map((u) => a2 * Math.cos(TAU * u - dphi)));
      P.set(ps, xs, xs.map((u) => a1 * Math.cos(TAU * u) + a2 * Math.cos(TAU * u - dphi)));
      const ex = ox + a1 * K + a2 * K * Math.cos(-dphi), ey = oy - a2 * K * Math.sin(-dphi);
      v2.set(ox + a1 * K, oy, ex, ey);
      v3.set(ox, oy, ex, ey);
      const amp = Math.hypot(a1 + a2 * Math.cos(dphi), a2 * Math.sin(dphi));
      const pd = ((dd * 360) % 360 + 360) % 360;
      const kind = pd < 1e-6 || pd > 359.99 ? " · <b class='ok'>constructive</b>" : Math.abs(pd - 180) < 1e-6 ? " · <b class='bad'>destructive</b>" : "";
      read.set("phase difference " + num(pd, 0) + "° · amplitude of the sum <b>" + num(amp) + "</b>" + kind);
    }
    host.append(ui.row(sD), ui.row(read));
    draw();
    return null;
  };

  /* 10. the RC low-pass circuit */
  W.rcCircuit = function (host) {
    const C = App.canvas(host, 430, 300);
    const xL = 90, xR = 350, yT = 70, yB = 240, xC = 290;
    const wire = (pts) => C.add(sv("path", { d: "M" + pts.map((p) => p.join(",")).join(" L"), class: "bd-wire" }));
    // resistor from 130 to 230 on the top wire
    let z = "M130," + yT + " L140," + yT;
    for (let i = 0; i < 6; i++) z += " L" + (147 + i * 14) + "," + (yT + (i % 2 ? 14 : -14));
    z += " L224," + yT + " L230," + yT;
    wire([[xL, yT], [130, yT]]);
    C.add(sv("path", { d: z, class: "bd-wire" }));
    wire([[230, yT], [xR, yT]]);
    // capacitor from the top wire to the bottom wire
    wire([[xC, yT], [xC, 145]]);
    C.add(sv("line", { x1: xC - 34, y1: 145, x2: xC + 34, y2: 145, class: "bd-wire", style: "stroke-width:5" }));
    C.add(sv("line", { x1: xC - 34, y1: 165, x2: xC + 34, y2: 165, class: "bd-wire", style: "stroke-width:5" }));
    wire([[xC, 165], [xC, yB]]);
    wire([[xL, yB], [xR, yB]]);
    [[xL, yT], [xL, yB], [xR, yT], [xR, yB]].forEach(([x, y]) => C.add(sv("circle", { cx: x, cy: y, r: 7, class: "pl-dot fb sx" })));
    C.label(180, yT - 22, "$R$", "b");
    C.label(xC - 44, 155, "$C$", "r");
    C.label(xL - 14, (yT + yB) / 2, "$x(t)$", "r");
    C.label(xR + 14, (yT + yB) / 2, "$y(t)$", "l");
    return null;
  };

  /* 11. RC low-pass: amplitude response and the waveforms at one frequency */
  W.rcFilter = function (host, cfg) {
    const A = App.plot(host, { w: App.BW, h: 200, x: [-2, 2], y: [0, 1.15], xticks: [[-2, "$0.01f_c$"], [-1, "$0.1f_c$"], [0, "$f_c$"], [1, "$10f_c$"], [2, "$100f_c$"]], yticks: [0, [0.707, "0.707"], 1], pad: { l: 90, r: 64, t: 14, b: 44 } });
    A.label(1.2, 0.3, "$|H(f)|$", "bl", "c1");
    const ls = D.linspace(-2, 2, 400);
    const mag = (r) => 1 / Math.sqrt(1 + r * r);
    A.line(ls, ls.map((l) => mag(Math.pow(10, l))), "s1");
    A.hline(0.707, "sd pl-dash");
    const gA = A.layer();
    const B = App.plot(host, { w: App.BW, h: 180, x: [0, 2], y: [-1.25, 1.25], xticks: [[0, "0"], [0.5, "$T/2$"], [1, "$T$"], [1.5, "$3T/2$"], [2, "$2T$"]], yticks: [-1, 0, 1], xaxis: "zero", pad: { l: 90, r: 64, t: 10, b: 44 } });
    const xs = D.linspace(0, 2, 800);
    B.line(xs, xs.map((u) => Math.cos(TAU * u)), "sd pl-dash");
    const out = B.line(xs, xs, "s2");
    const read = ui.read("");
    const sR = ui.slider("$f/f_c$ =", { min: -2, max: 2, step: 0.01, value: Math.log10(cfg.r || 0.628), fmt: (v) => num(Math.pow(10, v), Math.pow(10, v) < 0.1 ? 3 : 2), w: 300 }, () => draw());
    function draw() {
      const r = Math.pow(10, sR.get()), m = mag(r), th = -Math.atan(r);
      A.clear(gA);
      A.dot(Math.log10(r), m, "f2 s2", 9, gA);
      B.set(out, xs, xs.map((u) => m * Math.cos(TAU * u + th)));
      read.set("$|H|$ = <b>" + num(m, 3) + "</b> (" + num(20 * Math.log10(m), 1) + " dB) · $\\theta$ = <b>" + deg(th * 180 / Math.PI) + "</b>");
    }
    host.appendChild(ui.row(sR, read));
    draw();
    return null;
  };

  /* 12. ideal filters acting on three tones */
  W.filter3 = function (host, cfg) {
    const tones = [[1, 1], [3, 0.7], [5, 0.5]];
    const F = {
      none: { pass: () => true, shape: null, txt: "no filter: all three tones" },
      lpf: { pass: (f) => f < 2, shape: [[0, 2, 2, 6.4], [1.15, 1.15, 0, 0]], txt: "LPF, $f_c$ = 2 kHz: passes 1 kHz" },
      hpf: { pass: (f) => f > 4, shape: [[0, 4, 4, 6.4], [0, 0, 1.15, 1.15]], txt: "HPF, $f_c$ = 4 kHz: passes 5 kHz" },
      bpf: { pass: (f) => f > 2 && f < 4, shape: [[0, 2, 2, 4, 4, 6.4], [0, 0, 1.15, 1.15, 0, 0]], txt: "BPF, 2 to 4 kHz: passes 3 kHz" },
      bsf: { pass: (f) => !(f > 2 && f < 4), shape: [[0, 2, 2, 4, 4, 6.4], [1.15, 1.15, 0, 0, 1.15, 1.15]], txt: "BSF, 2 to 4 kHz: stops 3 kHz" },
    };
    const A = App.plot(host, { w: App.BW, h: 190, x: [0, 6.5], y: [0, 1.35], xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 1], xlabel: "$f$ (kHz)", pad: { l: 56, r: 24, t: 14, b: 44 } });
    const gA = A.layer();
    const B = App.plot(host, { w: App.BW, h: 190, x: [0, 2], y: [-2.4, 2.4], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-2, 0, 2], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 100, t: 10, b: 44 } });
    const xs = D.linspace(0, 2, 1600);
    const sig = (t, keep) => tones.reduce((s, [f, a]) => s + (keep(f) ? a * Math.cos(TAU * f * t) : 0), 0);
    B.line(xs, xs.map((t) => sig(t, () => true)), "sd pl-dash pl-thin");
    const out = B.line(xs, xs, "s1");
    const read = ui.read("");
    const seg = ui.seg([["none", "None"], ["lpf", "LPF"], ["hpf", "HPF"], ["bpf", "BPF"], ["bsf", "BSF"]], cfg.start || "lpf", () => draw());
    function draw() {
      const k = F[seg.get()];
      A.clear(gA);
      if (k.shape) A.line(k.shape[0], k.shape[1], "s5 pl-dash", gA);
      tones.forEach(([f, a]) => A.stems([f], [a], k.pass(f) ? "1" : "d", {}, gA));
      B.set(out, xs, xs.map((t) => sig(t, k.pass)));
      read.set(k.txt);
    }
    host.appendChild(ui.row(seg, read));
    draw();
    return null;
  };

  /* 13. distortionless, amplitude distortion and phase distortion */
  W.distort = function (host, cfg) {
    const H = [1, 3, 5];
    const x = (u) => H.reduce((s, k) => s + Math.sin(TAU * k * u) / k, 0);
    const MODE = {
      none: { y: (u) => 0.8 * x(u - 0.1), txt: "Gain 0.8 and delay $0.1T$ for every harmonic: the shape is kept." },
      amp: { y: (u) => [1, 0.45, 0.2].reduce((s, g, i) => s + g * Math.sin(TAU * H[i] * u) / H[i], 0), txt: "Gains 1, 0.45 and 0.2 for the harmonics 1, 3 and 5: the edges become slow." },
      phase: { y: (u) => H.reduce((s, k) => s + Math.sin(TAU * k * u - Math.PI / 2) / k, 0), txt: "Gain 1, but a phase shift of $-90^\\circ$ for every harmonic: the shape changes." },
    };
    const P = App.plot(host, { w: App.BW, h: 360, x: [0, 2], y: [-1.6, 1.6], xticks: [[0, "0"], [0.5, "$T/2$"], [1, "$T$"], [1.5, "$3T/2$"], [2, "$2T$"]], yticks: [-1, 0, 1], xaxis: "zero", pad: { l: 56, r: 24, t: 14, b: 44 } });
    const xs = D.linspace(0, 2, 1200);
    P.line(xs, xs.map(x), "sd pl-dash");
    const out = P.line(xs, xs, "s1");
    const read = ui.read("");
    const seg = ui.seg([["none", "Distortionless"], ["amp", "Amplitude distortion"], ["phase", "Phase distortion"]], cfg.start || "phase", () => draw());
    function draw() {
      const m = MODE[seg.get()];
      P.set(out, xs, xs.map(m.y));
      read.set(m.txt);
    }
    host.append(ui.row(seg), h("div", { class: "as-note" }, read.el));
    draw();
    return null;
  };

  /* ---------- Section 4: line spectra ---------- */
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

  /* 14. a signal in the time domain and its amplitude spectrum */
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

  /* 15. one sinusoid: time waveform, amplitude spectrum and phase spectrum */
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

  /* 16. amplitude and phase spectra of a given sum of sinusoids */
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
})();
