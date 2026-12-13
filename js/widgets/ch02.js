/* ============================================================
   widgets/ch02.js - Chapter 2: Signal and System Analysis
   Widgets with several states take { start, fixed: true } for one state on its own slide
   (no buttons), and { all: true } for all states together on one slide (small multiples).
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

  /* 1. classes of signals: two plots side by side (one pair), or all three pairs */
  W.sigClasses = function (host, cfg) {
    const CAP = {
      ct: ["Continuous-time: a value at every $t$", "Discrete-time: a sample every 0.25 s"],
      per: ["Periodic: repeats every $T_0$ = 1 s", "Aperiodic: one pulse, no repetition"],
      det: ["Deterministic: $1.2\\cos(2\\pi t)$", "Random: noise"],
    };
    const SHORT = { ct: ["Continuous-time", "Discrete-time"], per: ["Periodic", "Aperiodic"], det: ["Deterministic", "Random"] };
    const xs = D.linspace(0, 4, 800);
    const smooth = (t) => 0.9 * Math.sin(TAU * 0.5 * t) + 0.45 * Math.sin(TAU * 1.3 * t + 0.5);
    const per = (t) => Math.cos(TAU * t) + 0.5 * Math.cos(2 * TAU * t + 1);
    const pulse = (t) => 1.6 * Math.exp(-Math.pow((t - 1.4) / 0.45, 2)) - 0.5 * Math.exp(-Math.pow((t - 2.2) / 0.35, 2));
    const r = D.rng(5);
    let s = 0;
    const noise = xs.map(() => (s = 0.55 * s + 0.45 * D.gauss(r)) * 1.5);
    // draws state v into the plots A (left) and B (right)
    function paint(v, A, B) {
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
    const mk = (row, opt, cap) => {
      const col = h("div", { class: "s-col", style: { gap: "4px" } });
      const c = ui.read(cap || "");
      col.appendChild(c.el);
      row.appendChild(col);
      const P = App.plot(col, opt);
      return { cap: c, P, g: P.layer() };
    };
    // all: the three pairs, one row each, with short captions
    if (cfg.all) {
      const opt = { w: (App.BW - 40) / 2, h: 92, x: [0, 4], y: [-2, 2], xticks: [], yticks: [], xaxis: "zero", grid: false, pad: { l: 16, r: 16, t: 6, b: 6 } };
      ["ct", "per", "det"].forEach((v) => {
        const row = h("div", { class: "s-row", style: { gap: "40px" } });
        host.appendChild(row);
        paint(v, mk(row, opt, SHORT[v][0]), mk(row, opt, SHORT[v][1]));
      });
      return null;
    }
    const seg = cfg.fixed ? null : ui.seg([["ct", "Continuous / discrete"], ["per", "Periodic / aperiodic"], ["det", "Deterministic / random"]], cfg.start || "ct", (v) => show(v));
    if (seg) host.appendChild(ui.row(seg));
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const opt = { w: (App.BW - 40) / 2, h: 360, x: [0, 4], y: [-2, 2], xticks: [0, 1, 2, 3, 4], yticks: [-1, 0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 16, b: 44 } };
    const A = mk(row, opt), B = mk(row, opt);
    function show(v) {
      A.P.clear(A.g); B.P.clear(B.g);
      A.cap.set(CAP[v][0]); B.cap.set(CAP[v][1]);
      paint(v, A, B);
    }
    show(seg ? seg.get() : cfg.start || "ct");
    if (cfg.fixed) annotate(cfg.start || "ct");
    return null;

    // one pair on its own slide: mark the sample spacing, the period or the amplitude
    function annotate(v) {
      const bracket = (P, g, xa, xb, y, html) => {
        P.seg(xa, y, xb, y, "s2", g); P.seg(xa, y - 0.12, xa, y + 0.12, "s2", g); P.seg(xb, y - 0.12, xb, y + 0.12, "s2", g);
        return P.label((xa + xb) / 2, y + 0.1, html, "b", "c2");
      };
      if (v === "ct") {
        let lab = null;
        const drawB = (ts) => {
          B.P.clear(B.g); if (lab) lab.remove();
          const ns = [];
          for (let t = 0; t <= 4 + 1e-9; t += ts) ns.push(t);
          B.P.stems(ns, ns.map(smooth), "2", { zero: true }, B.g);
          lab = bracket(B.P, B.g, ns[ns.length - 4], ns[ns.length - 3], 1.6, "$T_s$ = " + num(ts) + " s");
        };
        drawB(0.25);
        if (!App.isStatic) host.appendChild(ui.row(ui.slider("$T_s$ =", { min: 0.1, max: 0.5, step: 0.05, value: 0.25, fmt: (q) => num(q), unit: "s", w: 320 }, (ts) => drawB(ts))));
      } else if (v === "per") {
        bracket(A.P, A.g, 1, 2, 1.6, "$T_0$ = 1 s");
      } else {
        A.P.seg(1, 0, 1, 1.2, "s2", A.g);
        A.P.label(1, 1.3, "$A$ = 1.2", "b", "c2");
      }
    }
  };

  /* 2. time shift, reversal and scaling of a pulse.
     cfg.sig: "pulse" (default, from 0 to 2 s), "ex1" or "ex2" (exam-style signals with five breakpoints);
     cfg.only: draw the signal alone; otherwise with cfg.a and cfg.b draw x(t) dashed and x(at + b) solid. */
  const PW_SIG = {
    pulse: [[0, 1], [2, 0]],
    ex1: [[-1, 0], [0, 1], [1, 1], [2, -1], [3, 0]],
    ex2: [[-2, 0], [-2, 1], [-1, 1], [0, -1], [1, -1], [2, 0]],
  };
  // a piecewise-linear signal through the points, 0 outside them (two points at one t make a jump)
  const pwl = (pts) => (t) => {
    if (t < pts[0][0] || t > pts[pts.length - 1][0]) return 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [t0, v0] = pts[i], [t1, v1] = pts[i + 1];
      if (t >= t0 && t <= t1 && t1 > t0) return v0 + (v1 - v0) * (t - t0) / (t1 - t0);
    }
    return 0;
  };
  W.timeOps = function (host, cfg) {
    const pts = PW_SIG[cfg.sig || "pulse"];
    const x = pwl(pts);
    const t0f = cfg.t0 == null ? 1.5 : cfg.t0, af = cfg.a == null ? 2 : cfg.a;
    // exam-style signals: the signal alone, or the signal and x(at + b) with dots at the new breakpoints
    if (cfg.sig && cfg.sig !== "pulse") {
      const xr = cfg.x || (cfg.sig === "ex1" ? [-3, 4] : [-7, 3]);
      const ticks = [];
      for (let v = Math.ceil(xr[0]); v <= xr[1]; v++) ticks.push(v);
      const P = App.plot(host, { w: cfg.w || App.BW, h: cfg.h || 340, x: xr, y: [-1.4, 1.4], xticks: ticks, yticks: [-1, 0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 16, b: 44 } });
      const xs = D.linspace(xr[0], xr[1], 2801);
      if (cfg.only) {
        P.line(xs, xs.map(x), "s1");
        pts.forEach(([t, v]) => P.dot(t, v, "f1 s1", 7));
        return null;
      }
      const a = cfg.a, b = cfg.b;
      P.line(xs, xs.map(x), "sd pl-dash");
      P.line(xs, xs.map((t) => x(a * t + b)), "s2");
      pts.forEach(([tau, v]) => P.dot((tau - b) / a, v, "f2 s2", 7));
      return null;
    }
    const xs = D.linspace(-5, 5, 2001);
    // combined operation y(t) = x(-2t + 4) = x(-2(t - 2)) on the pulse: rearranged first, then
    // compress by |a| = 2, reflect (a < 0), and delay by t0 = 2 s
    if (cfg.combo) {
      const xc = D.linspace(-2, 3, 2001);
      [["1. compress, $|a| = 2$: $x(2t)$", (t) => x(t), (t) => x(2 * t)],
        ["2. reflect, $a < 0$: $x(-2t)$", (t) => x(2 * t), (t) => x(-2 * t)],
        ["3. delay, $t_0 = 2$ s: $x(-2(t - 2))$", (t) => x(-2 * t), (t) => x(-2 * t + 4)]].forEach(([lab, f0, f1]) => {
        const P = App.plot(host, { w: App.BW, h: 132, x: [-2, 3], y: [-0.2, 1.3], xticks: [-2, -1, 0, 1, 2, 3], yticks: [], xlabel: "$t$ (s)", xlabelAnchor: "bl", grid: false, pad: { l: 440, r: 80, t: 8, b: 40 } });
        P.line(xc, xc.map(f0), "sd pl-dash");
        P.line(xc, xc.map(f1), "s1");
        P.labelPx(0, 50, lab, "l");
      });
      return null;
    }
    // all: the three operations, one small plot each, with the expression at the left
    if (cfg.all) {
      [["$x(t - " + num(t0f, 1) + ")$", (t) => x(t - t0f)], ["$x(-t)$", (t) => x(-t)], ["$x(" + num(af) + "t)$", (t) => x(af * t)]].forEach(([lab, f], k) => {
        const P = App.plot(host, { w: App.BW, h: 132, x: [-5, 5], y: [-0.2, 1.3], xticks: [-4, -2, 0, 2, 4], yticks: [], xlabel: "$t$ (s)", xlabelAnchor: "bl", grid: false, pad: { l: 170, r: 80, t: 8, b: 40 } });
        P.line(xs, xs.map(x), "sd pl-dash");
        P.line(xs, xs.map(f), "s1");
        P.labelPx(0, 50, lab, "l");
        if (k === 0) { P.seg(0, 1.12, t0f, 1.12, "s2"); P.label(t0f / 2, 1.14, "$t_0$", "b", "c2"); }
        if (k === 1) P.vline(0, "s2 pl-dash");
        if (k === 2) { P.seg(0, 1.12, 2 / af, 1.12, "s2"); P.label(1 / af, 1.14, "width 2 s/$a$", "bl", "c2"); }
      });
      return null;
    }
    const P = App.plot(host, { w: App.BW, h: 380, x: [-5, 5], y: [-0.2, 1.3], xticks: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], yticks: [0, 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 24, b: 44 } });
    P.line(xs, xs.map(x), "sd pl-dash");
    const path = P.line(xs, xs.map(x), "s1");
    // one operation on its own slide: the figure marks the amount (t0, the mirror line or the new width);
    // on the web a slider changes it, the exported slide shows the start value
    if (cfg.fixed) {
      const m = cfg.start || "shift";
      const g = P.layer();
      let labs = [];
      const mark = (xa, xb, y, html) => {
        P.seg(xa, y, xb, y, "s2", g);
        P.seg(xa, y - 0.05, xa, y + 0.05, "s2", g);
        P.seg(xb, y - 0.05, xb, y + 0.05, "s2", g);
        labs.push(P.label((xa + xb) / 2, y + 0.08, html, "b", "c2"));
      };
      const draw = (v) => {
        labs.forEach((n) => n.remove()); labs = [];
        P.clear(g);
        if (m === "shift") {
          P.set(path, xs, xs.map((t) => x(t - v)));
          mark(0, v, 1.14, "$t_0$ = " + num(v, 1) + " s");
        } else if (m === "rev") {
          P.set(path, xs, xs.map((t) => x(-t)));
          P.vline(0, "s2 pl-dash", g);
          labs.push(P.label(0.1, 1.2, "mirror at $t = 0$", "l", "c2"));
        } else {
          P.set(path, xs, xs.map((t) => x(v * t)));
          mark(0, 2 / v, 1.14, "width $2/a$ = " + num(2 / v) + " s");
        }
      };
      let v0 = m === "scale" ? af : t0f;
      if (m !== "rev" && !App.isStatic) {
        const sl = m === "shift"
          ? ui.slider("$t_0$ =", { min: -3, max: 3, step: 0.5, value: t0f, fmt: (v) => num(v, 1), unit: "s", w: 320 }, (v) => draw(v))
          : ui.slider("$a$ =", { min: 0.5, max: 3, step: 0.25, value: af, fmt: (v) => num(v), w: 320 }, (v) => draw(v));
        host.appendChild(ui.row(sl));
      }
      draw(v0);
      return null;
    }
    const read = ui.read("");
    const sShift = ui.slider("$t_0$ =", { min: -3, max: 3, step: 0.5, value: t0f, fmt: (v) => num(v, 1), unit: "s", w: 300 }, () => draw());
    const sScale = ui.slider("$a$ =", { min: 0.5, max: 3, step: 0.25, value: af, fmt: (v) => num(v), w: 300 }, () => draw());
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
        txt = "$y(t) = x(" + num(a) + "t)$: " + (a > 1 ? num(a) + " times shorter" : a < 1 ? num(1 / a) + " times longer" : "no change");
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

  /* 4. the turning phasor and its projection; or two half phasors (mode "two") */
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
    const seg = cfg.fixed ? null : ui.seg([["one", "One phasor"], ["two", "Two half phasors"]], mode, (v) => { mode = v; draw(); });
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
    host.appendChild(seg ? ui.row(seg, sP, btn) : ui.row(sP, btn));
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
    const xs = D.linspace(-4, 4, 1601);
    const opt = (hh, top) => ({ w: App.BW, h: hh, x: [-4, 4], y: [-2.3, top || 4.6], xticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], yticks: [-2, 0, 2, 4], xlabel: "$t$ (s)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 80, t: 16, b: 44 } });
    // one signal with its window of width T; returns the energy in the window
    function paint(P, g, f, T) {
      P.clear(g);
      const win = xs.filter((t) => Math.abs(t) <= T / 2 + 1e-9);
      P.area(win, win.map((t) => f(t) * f(t)), "f2", 0, g);
      P.vline(-T / 2, "sd pl-dash", g); P.vline(T / 2, "sd pl-dash", g);
      const n = 8000, dt = T / n;
      let E = 0;
      for (let i = 0; i <= n; i++) { const t = -T / 2 + i * dt, v = f(t); E += (i === 0 || i === n ? 0.5 : 1) * v * v * dt; }
      return E;
    }
    // all: the pulse (an energy signal) above the sinusoid (a power signal), window T = 4 s
    if (cfg.all) {
      [["pulse", "One pulse: an energy signal"], ["sin", "A sinusoid: a power signal"]].forEach(([k, lab]) => {
        const P = App.plot(host, opt(212, 6.4));
        const g = P.layer();
        P.line(xs, xs.map(SIG[k]), "sd pl-dash pl-thin");
        P.line(xs, xs.map((t) => SIG[k](t) * SIG[k](t)), "s2");
        paint(P, g, SIG[k], cfg.T || 4);
        P.labelPx(P.X(-4) + 12, 6, lab, "tl");
      });
      return null;
    }
    const P = App.plot(host, opt(340));
    const gA = P.layer();
    const px = P.line(xs, xs, "sd pl-dash pl-thin");
    const p2 = P.line(xs, xs, "s2");
    // one signal on its own slide: no controls, the slide text gives the values
    if (cfg.fixed) {
      const f = SIG[cfg.start || "pulse"];
      P.set(px, xs, xs.map(f));
      P.set(p2, xs, xs.map((t) => f(t) * f(t)));
      paint(P, gA, f, cfg.T || 4);
      return null;
    }
    const read = ui.read("");
    const seg = ui.seg([["pulse", "Pulse"], ["exp", "Exponential"], ["sin", "Sinusoid"]], cfg.start || "pulse", () => draw());
    const sT = ui.slider("$T$ =", { min: 1, max: 8, step: 0.5, value: cfg.T || 4, fmt: (v) => num(v, 1), unit: "s", w: 300 }, () => draw());
    function draw() {
      const f = SIG[seg.get()], T = sT.get();
      P.set(px, xs, xs.map(f));
      P.set(p2, xs, xs.map((t) => f(t) * f(t)));
      const E = paint(P, gA, f, T);
      read.set("energy in the window: <b>" + App.fmt(E, 2) + " J</b> · average power in the window: <b>" + App.fmt(E / T, 2) + " W</b>");
    }
    host.append(ui.row(seg, sT), ui.row(read));
    draw();
    return null;
  };

  /* 6. a narrow pulse of area 1 becomes an impulse: three pulses of area 1 in one graph */
  W.deltaLimit = function (host, cfg) {
    const t0 = 1.5;
    const P = App.plot(host, { w: App.BW, h: cfg.h || 380, x: [0, 3], y: [0, 4.8], xticks: [0, 1, [t0, "$t_0$"], 2, 3], yticks: [0, 1, 2, 3, 4], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 16, b: 44 } });
    [[1, "1"], [0.5, "2"], [0.25, "3"]].forEach(([e, c]) => {
      const a = t0 - e / 2, b = t0 + e / 2, H = 1 / e;
      P.line([a, a, b, b], [0, H, H, 0], "s" + c);
      const n = P.label(b, H, "width " + num(e) + " s, height " + num(H), "l", "c" + c);
      n.style.transform = "translate(12px,-50%)";
    });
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
    A.label(4.2, 1, "$x(\\tau)$", "b", "c1");
    const lh = A.label(0, 2, "$h(t - \\tau)$", "r", "c2");
    const yfull = B.line(xs, xs, "sd pl-dash pl-thin");
    const ytr = B.line(xs, xs, "s3");
    const gB = B.layer();
    B.label(-1.9, 1.05, "$y(t)$", "bl", "c3");
    const read = ui.read("");
    const input = cfg.start || "step";
    const seg = cfg.fixed ? null : ui.seg([["step", "Step input"], ["pulse", "Pulse input"]], input, () => draw());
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
      const k = seg ? seg.get() : input, x = XF[k], y = YF[k], t = tc;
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
    host.appendChild(seg ? ui.row(seg, sT, btn, read) : ui.row(sT, btn, read));
    draw();
    return { onHide: () => { loop.stop(); playing = false; btn.textContent = "Play"; } };
  };

  /* 8b. convolution of two equal pulses: the overlap at three times, and the triangle y(t) */
  W.convRect = function (host) {
    const box = (t) => (t >= 0 && t <= 1 ? 1 : 0);
    const y = (t) => (t <= 0 || t >= 2 ? 0 : t < 1 ? t : 2 - t);
    const ts = [0.5, 1, 1.5];
    const xs = D.linspace(-1, 2.5, 701);
    const row = h("div", { class: "s-row", style: { gap: "30px" } });
    host.appendChild(row);
    const pw = (App.BW - 60) / 3;
    ts.forEach((t) => {
      const P = App.plot(row, { w: pw, h: 196, x: [-1, 2.5], y: [0, 1.5], xticks: [-1, 0, 1, 2], yticks: [], xlabel: "$\\tau$", grid: false, pad: { l: 20, r: 40, t: 44, b: 44 } });
      P.area(xs, xs.map((tau) => box(tau) * box(t - tau)), "f3", 0);
      P.line(xs, xs.map(box), "s1");
      P.line(xs, xs.map((tau) => box(t - tau)), "s2 pl-dash");
      P.labelPx(pw / 2, 0, "$t$ = " + num(t, 1) + " s: area " + num(y(t), 1), "t");
    });
    const B = App.plot(host, { w: App.BW, h: 220, x: [-1, 3], y: [0, 1.3], xticks: [-1, 0, 0.5, 1, 1.5, 2, 3], yticks: [0, [0.5, "0.5"], 1], xlabel: "$t$ (s)", xlabelAnchor: "bl", pad: { l: 56, r: 80, t: 14, b: 44 } });
    const ys = D.linspace(-1, 3, 801);
    B.line(ys, ys.map(y), "s3");
    ts.forEach((t) => B.dot(t, y(t), "f3 s3", 8));
    B.label(2.15, 0.9, "$y(t) = x(t) * h(t)$", "l", "c3");
    return null;
  };

  /* 8c. a tapped delay line: y[k] = g0 x[k] + g1 x[k-1] + g2 x[k-2] (cfg.g: the three gains as text) */
  W.tapLine = function (host, cfg) {
    const C = App.canvas(host, App.BW, 250);
    const yT = 60, yB = 190, xs = [190, 520, 850], r = 28;
    const g = cfg.g || null;
    C.label(20, yT, "$x[k]$", "l");
    C.add(sv("line", { x1: 110, y1: yT, x2: xs[0], y2: yT, class: "bd-wire" }));
    C.arrowLine(xs[0], yT, 300, yT);
    C.box(300, yT - 34, 110, 68, "D");
    C.arrowLine(410, yT, 630, yT);
    C.box(630, yT - 34, 110, 68, "D");
    C.add(sv("line", { x1: 740, y1: yT, x2: xs[2], y2: yT, class: "bd-wire" }));
    C.label(465, yT - 12, "$x[k-1]$", "b");
    C.label(795, yT - 12, "$x[k-2]$", "b");
    // the taps go down; tap 0 joins the first adder from the left, taps 1 and 2 from above
    xs.forEach((x) => C.add(sv("circle", { cx: x, cy: yT, r: 6, class: "pl-dot fb sx" })));
    C.add(sv("line", { x1: xs[0], y1: yT, x2: xs[0], y2: yB, class: "bd-wire" }));
    C.arrowLine(xs[0], yB, xs[1] - r, yB);
    C.arrowLine(xs[1], yT, xs[1], yB - r);
    C.arrowLine(xs[1] + r, yB, xs[2] - r, yB);
    C.arrowLine(xs[2], yT, xs[2], yB - r);
    C.arrowLine(xs[2] + r, yB, 1030, yB);
    [xs[1], xs[2]].forEach((x) => { C.add(sv("circle", { cx: x, cy: yB, r, class: "bd-box" })); C.label(x, yB, "+", "c"); });
    C.label(1040, yB, "$y[k]$", "l");
    if (g) xs.forEach((x, i) => C.label(x - 14, (yT + yB) / 2 + 6, g[i], "r", "c2"));
    return null;
  };

  /* 8d. convolution of samples: x[n], h[n] and y[n] = h * x as three stem plots */
  W.convDiscrete = function (host, cfg) {
    const x = cfg.x, hh = cfg.h;
    const y = new Array(x.length + hh.length - 1).fill(0);
    x.forEach((a, i) => hh.forEach((b, j) => { y[i + j] += a * b; }));
    const n = y.length, ns = y.map((_, i) => i);
    const big = Math.max(1, ...y.map(Math.abs), ...x.map(Math.abs), ...hh.map(Math.abs));
    // tick labels only under the last plot; each value is written to the right of its dot
    [["$x[n]$", x, "1"], ["$h[n]$", hh, "2"], ["$y[n]$", y, "3"]].forEach(([lab, v, c], row) => {
      const last = row === 2, hgt = last ? 170 : 126;
      const P = App.plot(host, { w: App.BW, h: hgt, x: [-0.6, n - 0.4], y: [-big * 1.3, big * 1.3], xticks: last ? ns : [], yticks: [], xlabel: last ? "$n$" : "", xaxis: last ? "bottom" : "zero", grid: false, yaxisLine: false, pad: { l: 130, r: 80, t: 6, b: last ? 44 : 6 } });
      if (last) P.hline(0, "sd");
      P.stems(v.map((_, i) => i), v, c, { zero: true });
      v.forEach((val, i) => { const L = P.label(i, val, num(val, 0), "l", "c" + c); L.style.transform += " translate(14px,0)"; });
      P.labelPx(0, (hgt - (last ? 38 : 0)) / 2, lab, "l");
    });
    return null;
  };

  /* 9. two paths: constructive and destructive interference */
  W.multipath = function (host, cfg) {
    const a1 = 0.6, a2 = 0.4;
    const amp = (dd) => Math.hypot(a1 + a2 * Math.cos(TAU * dd), a2 * Math.sin(TAU * dd));
    const xs = D.linspace(0, 2, 800);
    const draw3 = (P, dd) => {
      P.line(xs, xs.map((u) => a1 * Math.cos(TAU * u)), "s1 pl-dash");
      P.line(xs, xs.map((u) => a2 * Math.cos(TAU * u - TAU * dd)), "s2 pl-dash");
      P.line(xs, xs.map((u) => a1 * Math.cos(TAU * u) + a2 * Math.cos(TAU * u - TAU * dd)), "s3");
    };
    // all: three path differences side by side
    if (cfg.all) {
      const row = h("div", { class: "s-row", style: { gap: "30px" } });
      host.appendChild(row);
      const pw = (App.BW - 60) / 3;
      [[1, "$\\Delta d = \\lambda$"], [0.25, "$\\Delta d = \\lambda/4$"], [0.5, "$\\Delta d = \\lambda/2$"]].forEach(([dd, lab]) => {
        const col = h("div", { class: "s-col", style: { gap: "4px" } });
        col.appendChild(ui.read(lab + ": sum " + num(amp(dd))).el);
        row.appendChild(col);
        draw3(App.plot(col, { w: pw, h: 300, x: [0, 2], y: [-1.15, 1.15], xticks: [[0, "0"], [1, "$T$"], [2, "$2T$"]], yticks: [-1, 0, 1], xaxis: "zero", grid: false, pad: { l: 50, r: 24, t: 14, b: 44 } }), dd);
      });
      return null;
    }
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const PW = App.BW - 340 - 40;
    const P = App.plot(row, { w: PW, h: 340, x: [0, 2], y: [-1.15, 1.15], xticks: [[0, "0"], [0.5, "$T/2$"], [1, "$T$"], [1.5, "$3T/2$"], [2, "$2T$"]], yticks: [-1, 0, 1], xaxis: "zero", pad: { l: 56, r: 24, t: 14, b: 44 } });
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
    const sD = cfg.fixed ? null : ui.slider("$\\Delta d$ =", { min: 0, max: 2, step: 0.05, value: cfg.dd == null ? 0.5 : cfg.dd, fmt: (v) => num(v), unit: "$\\lambda$", w: 300 }, () => draw());
    function draw() {
      const dd = sD ? sD.get() : cfg.dd == null ? 0.5 : cfg.dd, dphi = TAU * dd;
      P.set(p1, xs, xs.map((u) => a1 * Math.cos(TAU * u)));
      P.set(p2, xs, xs.map((u) => a2 * Math.cos(TAU * u - dphi)));
      P.set(ps, xs, xs.map((u) => a1 * Math.cos(TAU * u) + a2 * Math.cos(TAU * u - dphi)));
      const ex = ox + a1 * K + a2 * K * Math.cos(-dphi), ey = oy - a2 * K * Math.sin(-dphi);
      v2.set(ox + a1 * K, oy, ex, ey);
      v3.set(ox, oy, ex, ey);
      const pd = ((dd * 360) % 360 + 360) % 360;
      const kind = pd < 1e-6 || pd > 359.99 ? " · <b class='ok'>constructive</b>" : Math.abs(pd - 180) < 1e-6 ? " · <b class='bad'>destructive</b>" : "";
      read.set("phase difference " + num(pd, 0) + "° · amplitude of the sum <b>" + num(amp(dd)) + "</b>" + kind);
    }
    // one path difference on its own slide: no slider, the slide text gives the values
    if (sD) host.append(ui.row(sD), ui.row(read));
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

  /* 11. RC low-pass: amplitude response and the waveforms at one frequency (or at three: all) */
  W.rcFilter = function (host, cfg) {
    const A = App.plot(host, { w: App.BW, h: 200, x: [-2, 2], y: [0, 1.15], xticks: [[-2, "$0.01f_c$"], [-1, "$0.1f_c$"], [0, "$f_c$"], [1, "$10f_c$"], [2, "$100f_c$"]], yticks: [0, [0.707, "0.707"], 1], pad: { l: 90, r: 64, t: 14, b: 44 } });
    A.label(1.2, 0.3, "$|H(f)|$", "bl", "c1");
    const ls = D.linspace(-2, 2, 400);
    const mag = (r) => 1 / Math.sqrt(1 + r * r);
    A.line(ls, ls.map((l) => mag(Math.pow(10, l))), "s1");
    A.hline(0.707, "sd pl-dash");
    const gA = A.layer();
    const xs = D.linspace(0, 2, 800);
    const outF = (r) => xs.map((u) => mag(r) * Math.cos(TAU * u - Math.atan(r)));
    // all: three frequencies marked on |H(f)|, and the three outputs side by side
    if (cfg.all) {
      const rs = [[0.1, "$0.1f_c$"], [1, "$f_c$"], [10, "$10f_c$"]];
      rs.forEach(([r]) => A.dot(Math.log10(r), mag(r), "f2 s2", 9, gA));
      const row = h("div", { class: "s-row", style: { gap: "30px" } });
      host.appendChild(row);
      const pw = (App.BW - 60) / 3;
      rs.forEach(([r, lab]) => {
        const P = App.plot(row, { w: pw, h: 210, x: [0, 2], y: [-1.25, 1.25], xticks: [], yticks: [], xaxis: "zero", grid: false, pad: { l: 16, r: 16, t: 44, b: 10 } });
        P.line(xs, xs.map((u) => Math.cos(TAU * u)), "sd pl-dash");
        P.line(xs, outF(r), "s2");
        P.labelPx(pw / 2, 0, "$f$ = " + lab + ": $|H|$ = " + num(mag(r), 3), "t");
      });
      return null;
    }
    const B = App.plot(host, { w: App.BW, h: 180, x: [0, 2], y: [-1.25, 1.25], xticks: [[0, "0"], [0.5, "$T/2$"], [1, "$T$"], [1.5, "$3T/2$"], [2, "$2T$"]], yticks: [-1, 0, 1], xaxis: "zero", pad: { l: 90, r: 64, t: 10, b: 44 } });
    B.line(xs, xs.map((u) => Math.cos(TAU * u)), "sd pl-dash");
    const out = B.line(xs, xs, "s2");
    const read = ui.read("");
    const r0 = cfg.r || 0.628;
    const sR = cfg.fixed ? null : ui.slider("$f/f_c$ =", { min: -2, max: 2, step: 0.01, value: Math.log10(r0), fmt: (v) => num(Math.pow(10, v), Math.pow(10, v) < 0.1 ? 3 : 2), w: 300 }, () => draw());
    function draw() {
      const r = sR ? Math.pow(10, sR.get()) : r0, m = mag(r), th = -Math.atan(r);
      A.clear(gA);
      A.dot(Math.log10(r), m, "f2 s2", 9, gA);
      B.set(out, xs, outF(r));
      read.set((sR ? "" : "$f$ = " + num(r, 2) + "$f_c$: ") + "$|H|$ = <b>" + num(m, 3) + "</b> (" + num(20 * Math.log10(m), 1) + " dB) · $\\theta$ = <b>" + deg(th * 180 / Math.PI) + "</b>");
    }
    host.appendChild(sR ? ui.row(sR, read) : ui.row(read));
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
    const xs = D.linspace(0, 2, 1600);
    const sig = (t, keep) => tones.reduce((s, [f, a]) => s + (keep(f) ? a * Math.cos(TAU * f * t) : 0), 0);
    const spec = (A, k, g) => {
      if (k.shape) A.line(k.shape[0], k.shape[1], "s5 pl-dash", g);
      tones.forEach(([f, a]) => A.stems([f], [a], k.pass(f) ? "1" : "d", {}, g));
    };
    // all: the four filters, one row each: the tones and the filter, then the output
    if (cfg.all) {
      [["lpf", "LPF"], ["hpf", "HPF"], ["bpf", "BPF"], ["bsf", "BSF"]].forEach(([key, lab]) => {
        const row = h("div", { class: "s-row", style: { gap: "30px" } });
        host.appendChild(row);
        const A = App.plot(row, { w: 470, h: 104, x: [0, 6.5], y: [0, 1.35], xticks: [], yticks: [], grid: false, pad: { l: 100, r: 10, t: 6, b: 6 } });
        spec(A, F[key]);
        A.labelPx(0, 52, lab, "l");
        const B = App.plot(row, { w: App.BW - 500, h: 104, x: [0, 2], y: [-2.4, 2.4], xticks: [], yticks: [], xaxis: "zero", grid: false, pad: { l: 10, r: 10, t: 6, b: 6 } });
        B.line(xs, xs.map((t) => sig(t, () => true)), "sd pl-dash pl-thin");
        B.line(xs, xs.map((t) => sig(t, F[key].pass)), "s1");
      });
      return null;
    }
    const A = App.plot(host, { w: App.BW, h: 190, x: [0, 6.5], y: [0, 1.35], xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 1], xlabel: "$f$ (kHz)", pad: { l: 56, r: 24, t: 14, b: 44 } });
    const gA = A.layer();
    const B = App.plot(host, { w: App.BW, h: 190, x: [0, 2], y: [-2.4, 2.4], xticks: [0, 0.5, 1, 1.5, 2], yticks: [-2, 0, 2], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", pad: { l: 56, r: 100, t: 10, b: 44 } });
    B.line(xs, xs.map((t) => sig(t, () => true)), "sd pl-dash pl-thin");
    const out = B.line(xs, xs, "s1");
    const read = ui.read("");
    const seg = cfg.fixed ? null : ui.seg([["none", "None"], ["lpf", "LPF"], ["hpf", "HPF"], ["bpf", "BPF"], ["bsf", "BSF"]], cfg.start || "lpf", () => draw());
    function draw() {
      const k = F[seg ? seg.get() : cfg.start || "lpf"];
      A.clear(gA);
      spec(A, k, gA);
      B.set(out, xs, xs.map((t) => sig(t, k.pass)));
      read.set(k.txt);
    }
    // one filter on its own slide: no buttons, the slide text names the filter
    if (seg) host.appendChild(ui.row(seg, read));
    draw();
    return null;
  };

  /* 13. distortionless, amplitude distortion and phase distortion */
  W.distort = function (host, cfg) {
    const H = [1, 3, 5];
    const x = (u) => H.reduce((s, k) => s + Math.sin(TAU * k * u) / k, 0);
    const MODE = {
      none: { y: (u) => 0.8 * x(u - 0.1), lab: "Distortionless", txt: "Gain 0.8 and delay $0.1T$ for every harmonic: the shape is kept." },
      amp: { y: (u) => [1, 0.45, 0.2].reduce((s, g, i) => s + g * Math.sin(TAU * H[i] * u) / H[i], 0), lab: "Amplitude", txt: "Gains 1, 0.45 and 0.2 for the harmonics 1, 3 and 5: the edges become slow." },
      phase: { y: (u) => H.reduce((s, k) => s + Math.sin(TAU * k * u - Math.PI / 2) / k, 0), lab: "Phase", txt: "Gain 1, but a phase shift of $-90^\\circ$ for every harmonic: the shape changes." },
    };
    const xs = D.linspace(0, 2, 1200);
    // all: the three channels one above the other, with the name at the left
    if (cfg.all) {
      ["none", "amp", "phase"].forEach((k) => {
        const P = App.plot(host, { w: App.BW, h: 140, x: [0, 2], y: [-1.6, 1.6], xticks: [], yticks: [], xaxis: "zero", grid: false, pad: { l: 230, r: 24, t: 6, b: 6 } });
        P.line(xs, xs.map(x), "sd pl-dash");
        P.line(xs, xs.map(MODE[k].y), "s1");
        P.labelPx(0, 70, MODE[k].lab, "l");
      });
      return null;
    }
    const P = App.plot(host, { w: App.BW, h: 360, x: [0, 2], y: [-1.6, 1.6], xticks: [[0, "0"], [0.5, "$T/2$"], [1, "$T$"], [1.5, "$3T/2$"], [2, "$2T$"]], yticks: [-1, 0, 1], xaxis: "zero", pad: { l: 56, r: 24, t: 14, b: 44 } });
    P.line(xs, xs.map(x), "sd pl-dash");
    const out = P.line(xs, xs, "s1");
    // one channel on its own slide: no buttons, the slide text explains it
    if (cfg.fixed) { P.set(out, xs, xs.map(MODE[cfg.start || "phase"].y)); return null; }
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

  /* ---------- Section 3: line spectra ---------- */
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
  W.timeFreq = function (host, cfg) {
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
    // the toggles exist only on the web: the exported slide shows all three sinusoids
    if (!(App.isStatic || (cfg && cfg.fixed))) {
      const tg = comps.map(([f], i) => ui.toggle(num(f) + " kHz", true, (v) => { on[i] = v; draw(); }));
      host.appendChild(ui.row(h("span", null, "Sinusoids:"), ...tg));
    }
    draw();
    return null;
  };

  /* 14b. the current of a six-pulse rectifier and its harmonics (a line spectrum) */
  W.rectHarmonics = function (host) {
    // harmonic number, peak current (A), phase (deg): typical values with commutation overlap
    const HS = [[1, 100, 0], [5, 19, 180], [7, 13, 0], [11, 7, 180], [13, 5, 0]];
    const f1 = 50;
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const TW = 560;
    const T = App.plot(row, { w: TW, h: 400, x: [0, 40], y: [-125, 125], xticks: [0, 10, 20, 30, 40], yticks: [-100, 0, 100], xlabel: "$t$ (ms)", xlabelAnchor: "bl", xaxis: "zero", ylabel: "$i(t)$ (A)", pad: { l: 76, r: 100, t: 48, b: 44 } });
    const xs = D.linspace(0, 40, 1600);
    T.line(xs, xs.map((t) => HS.reduce((s, [k, A, ph]) => s + A * Math.cos(TAU * k * f1 * t / 1000 + D.deg(ph)), 0)), "s1");
    const S = App.plot(row, { w: App.BW - TW - 40, h: 400, x: [0, 750], y: [0, 125], xticks: [0, 250, 500, 750], yticks: [], xlabel: "$f$ (Hz)", xlabelAnchor: "bl", grid: false, pad: { l: 30, r: 100, t: 48, b: 44 } });
    S.labelPx(0, 0, "Peak current (A)", "tl", "dim");
    HS.forEach(([k, A]) => { S.stems([k * f1], [A], "1", { arrow: true }); S.label(k * f1, A, String(A), "b", "c1"); });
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

  /* 16. amplitude and phase spectra of a given sum of sinusoids.
     all: the one-sided and the two-sided amplitude spectra, one above the other, on the same axis */
  W.lineSpec = function (host, cfg) {
    const box = h("div", { class: "s-col", style: { gap: "8px" } });
    host.appendChild(box);
    const ticks = cfg.comps.map((c) => c[0]).filter((f) => f > 0);
    let two = !!cfg.two;
    const big = Math.max(...cfg.comps.map((c) => Math.abs(c[1])));
    if (cfg.all) {
      const xt = [[0, "0"]].concat(ticks.map((f) => [f, num(f)]), ticks.map((f) => [-f, num(-f)]));
      [[false, "One-sided"], [true, "Two-sided"]].forEach(([tw, lab]) => {
        const A = App.plot(box, { w: App.BW, h: 214, x: [-cfg.fmax, cfg.fmax], xticks: xt, xlabel: "$f$ (" + (cfg.unit || "Hz") + ")", xlabelAnchor: "bl", yaxis: "zero", grid: false, y: [0, big * 1.3], yticks: [], yaxisLine: false, pad: { l: 92, r: 116, t: 44, b: 44 } });
        A.labelPx(0, 0, lab, "tl", "dim");
        lines(cfg.comps, tw).forEach(([f, a]) => { A.stems([f], [a], "1", { arrow: true }); A.label(f, a, num(a), "b", "c1"); });
      });
      return null;
    }
    function draw() {
      const S = specPair(box, { w: App.BW, ha: 200, hp: 190, fmax: cfg.fmax, two, ticks, unit: cfg.unit || "Hz", amax: big * 1.3 });
      drawSpec(S, lines(cfg.comps, two));
    }
    if (cfg.toggle && !cfg.fixed) host.appendChild(ui.row(ui.seg([["one", "One-sided"], ["two", "Two-sided"]], two ? "two" : "one", (v) => { two = v === "two"; draw(); })));
    draw();
    return null;
  };

  /* 16. a cosine as two arrows of length A/2 that turn in opposite directions; the sum stays on the
     real axis. On the web the arrows turn while the slide is open. cfg: { w } */
  W.turningPair = function (host, cfg) {
    const S = cfg.w, c = S / 2, R = S / 2 - 46;
    const C = App.canvas(host, S, S);
    C.add(sv("circle", { cx: c, cy: c, r: R / 2, class: "pl-line pl-thin sd", "stroke-dasharray": "6 6" }));
    C.add(sv("line", { x1: 8, y1: c, x2: S - 8, y2: c, class: "pl-axis" }));
    C.add(sv("line", { x1: c, y1: S - 8, x2: c, y2: 8, class: "pl-axis" }));
    C.label(S - 6, c + 4, "Re", "tr", "dim");
    C.label(c + 10, 4, "Im", "tl", "dim");
    const join = [0, 1].map(() => C.add(sv("line", { class: "pl-line pl-thin sd pl-dash" })));
    const sum = arrow(C.svg, "s2"), up = arrow(C.svg, "s1"), dn = arrow(C.svg, "s4");
    const lu = C.label(0, 0, "$+f$", "c", "c1"), ld = C.label(0, 0, "$-f$", "c", "c4"), ls = C.label(0, 0, "sum", "bl", "c2");
    const put = (n, x, y) => { n.style.left = x + "px"; n.style.top = y + "px"; };
    function draw(u) {
      const th = TAU * u, re = Math.cos(th) / 2, im = Math.sin(th) / 2, x = c + R * re, y = R * im, sx = c + 2 * R * re;
      up.set(c, c, x, c - y); dn.set(c, c, x, c + y); sum.set(c, c, sx, c);
      [[c - y], [c + y]].forEach(([yy], i) => { join[i].setAttribute("x1", x); join[i].setAttribute("y1", yy); join[i].setAttribute("x2", sx); join[i].setAttribute("y2", c); });
      put(lu, c + (R / 2 + 28) * Math.cos(th), c - (R / 2 + 28) * Math.sin(th));
      put(ld, c + (R / 2 + 28) * Math.cos(th), c + (R / 2 + 28) * Math.sin(th));
      put(ls, Math.max(10, Math.min(S - 70, sx + 4)), c - 6);
    }
    const loop = App.anim.loop((t) => draw(0.14 + t * 0.12));
    draw(0.14);
    return { onShow: () => loop.start(), onHide: () => loop.stop() };
  };
})();
