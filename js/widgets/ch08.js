/* ============================================================
   widgets/ch08.js - Chapter 8: Multiplexing
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");
  const rect = (x, y, w, hh, cls, op) => { const r = sv("rect", { x, y, width: w, height: hh, rx: 4, class: cls }); if (op != null) r.style.fillOpacity = op; return r; };

  /* 1. four users in the time-frequency plane: FDM, TDM, CDMA and OFDMA */
  W.muxPlane = function (host, cfg) {
    const C = App.canvas(host, App.BW, 350);
    const x0 = 60, y0 = 20, w = 1000, hh = 300;
    C.arrowLine(x0, y0 + hh, x0 + w + 40, y0 + hh); C.arrowLine(x0, y0 + hh, x0, y0 - 14);
    C.label(x0 + w + 44, y0 + hh, "$t$", "l"); C.label(x0 - 14, y0 + 6, "$f$", "r");
    const g = C.add(sv("g"));
    const labs = [];
    const lab = (x, y, t, c) => labs.push(C.label(x, y, t, "c", c));
    const MODES = {
      fdm: "Each user has its own band all the time. Guard bands separate the bands.",
      tdm: "Each user has the whole band, but only in its own slot of every frame.",
      cdma: "All users send in the whole band all the time. Their codes separate them.",
      ofdma: "Each user gets groups of subcarriers for a short time.",
    };
    const read = ui.read("");
    Object.assign(read.el.style, { whiteSpace: "normal", flex: "1", minWidth: "0" });
    function draw(m) {
      g.replaceChildren(); labs.splice(0).forEach((n) => n.remove());
      const L = ["A", "B", "C", "D"];
      if (m === "fdm") for (let i = 0; i < 4; i++) {
        const y = y0 + (3 - i) * hh / 4 + 6;
        g.appendChild(rect(x0 + 4, y, w - 8, hh / 4 - 12, "pl-line f" + (i + 1) + " s" + (i + 1), 0.3));
        lab(x0 + w / 2, y + hh / 8 - 6, L[i], "c" + (i + 1));
      }
      if (m === "tdm") for (let j = 0; j < 12; j++) {
        const i = j % 4, x = x0 + j * w / 12 + 3;
        g.appendChild(rect(x, y0 + 4, w / 12 - 6, hh - 8, "pl-line f" + (i + 1) + " s" + (i + 1), 0.3));
        lab(x + w / 24 - 3, y0 + hh / 2, L[i], "c" + (i + 1));
      }
      if (m === "cdma") {
        for (let i = 0; i < 4; i++) g.appendChild(rect(x0 + 4 + 10 * i, y0 + 4 + 10 * i, w - 8 - 30, hh - 8 - 30, "pl-line f" + (i + 1) + " s" + (i + 1), 0.12));
        lab(x0 + w / 2, y0 + hh / 2, "A + B + C + D, each with its own code");
      }
      if (m === "ofdma") {
        const nt = 6, nf = 8, user = (r, c) => (Math.floor(r / 2) + 2 * Math.floor(c / 3) + (c % 3 === 2 ? 1 : 0)) % 4;
        for (let c = 0; c < nt; c++) for (let r = 0; r < nf; r++) {
          const i = user(r, c), x = x0 + c * w / nt + 3, y = y0 + (nf - 1 - r) * hh / nf + 3;
          g.appendChild(rect(x, y, w / nt - 6, hh / nf - 6, "pl-line f" + (i + 1) + " s" + (i + 1), 0.3));
          lab(x + w / nt / 2 - 3, y + hh / nf / 2 - 3, L[i], "c" + (i + 1));
        }
      }
      read.set(MODES[m]);
    }
    const seg = ui.seg([["fdm", "FDM"], ["tdm", "TDM"], ["cdma", "CDMA"], ["ofdma", "OFDMA"]], cfg.start || "fdm", (v) => draw(v));
    host.appendChild(ui.row(seg, read));
    draw(seg.get());
    return null;
  };

  /* 2. an FDM spectrum: N channels of 200 kHz and guard bands */
  W.fdmBuild = function (host, cfg) {
    const Bs = 200;
    const P = App.plot(host, { w: App.BW, h: 320, x: [0, 2400], y: [0, 1.35], xticks: [0, 400, 800, 1200, 1600, 2000, 2400], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$ (kHz)", xlabelAnchor: "bl", pad: { l: 30, r: 110, t: 20, b: 44 } });
    const g = P.layer();
    const read = ui.read("");
    const sN = ui.slider("$N$ =", { min: 2, max: 8, step: 1, value: cfg.n || 6, digits: 0, w: 220 }, () => draw());
    const sG = ui.slider("$B_g$ =", { min: 0, max: 100, step: 5, value: cfg.g == null ? 50 : cfg.g, digits: 0, unit: "kHz", w: 220 }, () => draw());
    function draw() {
      const N = sN.get(), Bg = sG.get();
      P.clear(g);
      for (let i = 0; i < N; i++) {
        const a = i * (Bs + Bg), c = String(i % 5 + 1);
        const xs = [a, a + 20, a + Bs - 20, a + Bs], ys = [0, 1, 1, 0];
        P.area(xs, ys, "f" + c, 0, g); P.line(xs, ys, "s" + c + " pl-thin", g);
        if (i < N - 1 && Bg > 0) P.area([a + Bs, a + Bs + Bg], [1.15, 1.15], "fd", 0, g);
      }
      labs.forEach((n) => n.remove()); labs.length = 0;
      for (let i = 0; i < N; i++) labs.push(P.label(i * (Bs + Bg) + Bs / 2, 1.02, String(i + 1), "b", "c" + (i % 5 + 1)));
      const BT = N * Bs + (N - 1) * Bg;
      read.set("$B_T$ = " + N + " × 200 + " + (N - 1) + " × " + Bg + " = <b>" + BT + " kHz</b>");
    }
    const labs = [];
    host.append(ui.row(sN, sG), ui.row(read));
    draw();
    return null;
  };

  /* 3. TDM of four messages: samples, interleaving and frames (stepper) */
  W.tdmSteps = function (host) {
    const N = 4, F = 3, ts = D.linspace(0, F, 601);
    const msg = [(t) => Math.sin(TAU * t / 3), (t) => 0.8 * Math.cos(TAU * t / 2.2), (t) => Math.sin(TAU * t / 4 + 2), (t) => 0.9 * Math.cos(TAU * t / 1.6 + 1)];
    const A = App.plot(host, { w: App.BW, h: 210, x: [0, F], y: [-0.55, 3.55], xticks: [], yticks: [], yaxisLine: false, grid: false, pad: { l: 80, r: 24, t: 6, b: 6 } });
    const gS = A.layer();
    msg.forEach((m, k) => {
      const base = 3 - k;
      A.seg(0, base, F, base, "pl-grid");
      A.line(ts, ts.map((t) => base + 0.42 * m(t)), "s" + (k + 1) + " pl-thin");
      A.labelPx(0, A.Y(base), "$m_" + (k + 1) + "$", "l", "c" + (k + 1));
      for (let j = 0; j < F; j++) { const t = j + (k + 0.4) / N; A.seg(t, base, t, base + 0.42 * m(t), "s" + (k + 1), gS); A.dot(t, base + 0.42 * m(t), "f" + (k + 1) + " s" + (k + 1), 6, gS); }
    });
    const B = App.plot(host, { w: App.BW, h: 140, x: [0, F], y: [-1.1, 1.25], xticks: [], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, pad: { l: 80, r: 24, t: 30, b: 6 } });
    B.labelPx(0, B.Y(0), "line", "l");
    const gO = B.layer(), gF = B.layer();
    for (let j = 0; j < F; j++) for (let k = 0; k < N; k++) {
      const a = j + (k + 0.4) / N - 0.08, v = msg[k](j + (k + 0.4) / N), c = String(k + 1);
      const xs = [a, a, a + 0.16, a + 0.16], ys = [0, v, v, 0];
      B.area(xs, ys, "f" + c, 0, gO); B.line(xs, ys, "s" + c + " pl-thin", gO);
    }
    for (let j = 0; j <= F; j++) B.vline(j, "sd pl-dash", gF);
    const fl = [0, 1, 2].map((j) => B.labelPx(B.X(j + 0.5), 2, "frame " + (j + 1), "t", "dim"));
    const notes = [
      "Four messages $m_1$ to $m_4$ must share one line.",
      "The commutator takes one sample from each message in turn: $m_1$, $m_2$, $m_3$, $m_4$, then $m_1$ again.",
      "The samples are sent one after another on the line (PAM-TDM). Each message has one slot of $T_f/4$.",
      "One sample of each message forms a frame of duration $T_f = 1/f_s$. The receiver uses the frame timing to separate the samples.",
    ];
    const S = App.anim.stepper({
      steps: notes.map((note) => ({ note })),
      onStep(i) {
        gS.style.display = i >= 1 ? "" : "none";
        gO.style.display = i >= 2 ? "" : "none";
        gF.style.display = i >= 3 ? "" : "none";
        fl.forEach((n) => (n.style.visibility = i >= 3 ? "visible" : "hidden"));
      },
    });
    host.appendChild(S.el);
    return S;
  };

  /* 4. the T1 and E1 frames, with one slot shown as 8 bits */
  W.frameView = function (host, cfg) {
    const C = App.canvas(host, App.BW, 300);
    const x0 = 10, x1 = 1110, y0 = 50, bh = 60;
    const g = C.add(sv("g"));
    const labs = [];
    const lab = (x, y, t, a, c) => labs.push(C.label(x, y, t, a, c));
    const read = ui.read("");
    function draw(m) {
      g.replaceChildren(); labs.splice(0).forEach((n) => n.remove());
      const bits = m === "t1" ? 193 : 256, px = (x1 - x0) / bits;
      const slots = [];
      if (m === "t1") { slots.push([0, 1, "5", "F"]); for (let k = 1; k <= 24; k++) slots.push([1 + 8 * (k - 1), 8, "1", String(k)]); }
      else for (let k = 0; k < 32; k++) slots.push([8 * k, 8, k === 0 ? "5" : k === 16 ? "4" : "1", String(k)]);
      slots.forEach(([b, n, c, name], i) => {
        const r = sv("rect", { x: x0 + b * px, y: y0, width: n * px, height: bh, class: "pl-line pl-thin f" + c + " s" + c });
        r.style.fillOpacity = c === "1" ? (i % 2 ? 0.15 : 0.35) : 0.7;
        g.appendChild(r);
      });
      const show = m === "t1" ? [[0, "F"], [1, "1"], [12, "12"], [24, "24"]] : [[0, "0"], [1, "1"], [16, "16"], [31, "31"]];
      show.forEach(([i, t]) => lab(x0 + (slots[i][0] + slots[i][1] / 2) * px, y0 + bh + 4, t, "t", "dim"));
      lab(x0, y0 - 8, "one frame: " + bits + " bits in 125 µs", "bl");
      // one slot (channel 1) opened up into its 8 bits
      const s = slots[1], zx = 300, zw = 520, zy = 190;
      g.appendChild(sv("path", { d: "M" + (x0 + s[0] * px) + "," + (y0 + bh) + " L" + zx + "," + zy + " M" + (x0 + (s[0] + 8) * px) + "," + (y0 + bh) + " L" + (zx + zw) + "," + zy, class: "pl-line pl-thin sd pl-dash", fill: "none" }));
      for (let k = 0; k < 8; k++) {
        const r = sv("rect", { x: zx + k * zw / 8, y: zy, width: zw / 8, height: 56, class: "pl-line pl-thin f1 s1" });
        r.style.fillOpacity = 0.25; g.appendChild(r);
        lab(zx + (k + 0.5) * zw / 8, zy + 28, "b" + (k + 1), "c");
      }
      lab(zx + zw + 20, zy + 28, "one 8-bit sample", "l");
      lab(x1, y0 - 8, m === "t1" ? "<span class='c5'>framing bit</span> · <span class='c1'>speech</span>" : "<span class='c5'>framing</span> · <span class='c4'>signalling</span> · <span class='c1'>speech</span>", "br");
      read.set(m === "t1" ? "T1: 24 × 8 + 1 = <b>193 bits</b>, × 8000 frames/s = <b>1.544 Mbit/s</b>" : "E1: 32 × 8 = <b>256 bits</b>, × 8000 frames/s = <b>2.048 Mbit/s</b>");
    }
    const seg = ui.seg([["t1", "T1"], ["e1", "E1"]], cfg.start || "e1", (v) => draw(v));
    host.appendChild(ui.row(seg, read));
    draw(seg.get());
    return null;
  };

  /* 5. the DWDM grid in the C band (1530 nm to 1565 nm) */
  W.wdmGrid = function (host, cfg) {
    const c = 3e8, fa = c / 1565e-9 / 1e12, fb = c / 1530e-9 / 1e12;
    const P = App.plot(host, { w: App.BW, h: 320, x: [191.3, 196.5], y: [0, 1.3], xticks: [192, 193, 194, 195, 196], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$ (THz)", xlabelAnchor: "bl", pad: { l: 30, r: 130, t: 50, b: 44 } });
    P.area([fa, fb], [1.12, 1.12], "f3");
    [[1565, fa], [1550, c / 1550e-9 / 1e12], [1530, fb]].forEach(([l, f]) => { P.seg(f, 1.12, f, 1.2, "s3 pl-thin"); P.label(f, 1.22, l + " nm", "b", "c3"); });
    const g = P.layer();
    const read = ui.read("");
    function draw(sp) {
      P.clear(g);
      const d = sp / 1000, k0 = Math.ceil((fa - 193.1) / d - 1e-9), k1 = Math.floor((fb - 193.1) / d + 1e-9);
      for (let k = k0; k <= k1; k++) P.seg(193.1 + k * d, 0, 193.1 + k * d, 1, k === 0 ? "s2" : "s1 pl-thin", g);
      const n = k1 - k0 + 1, dl = 1550e-9 * 1550e-9 * sp * 1e9 / c * 1e9;
      read.set("spacing " + sp + " GHz (" + num(dl, 2) + " nm): <b>" + n + " channels</b> · with 100 Gbit/s each: <b>" + num(n / 10, 1) + " Tbit/s</b>");
    }
    const seg = ui.seg([[200, "200 GHz"], [100, "100 GHz"], [50, "50 GHz"]], cfg.sp || 100, (v) => draw(v));
    host.append(ui.row(seg), ui.row(read));
    draw(seg.get());
    return null;
  };

  /* 6. two CDMA users with the Walsh codes c2 and c3 (stepper) */
  W.cdmaSteps = function (host) {
    const c2 = [1, -1, 1, -1], c3 = [1, 1, -1, -1], dA = [1, -1, 1], dB = [-1, -1, 1], N = 4, K = 12;
    const chips = (d, c) => d.flatMap((b) => c.map((x) => b * x));
    const sA = chips(dA, c2), sB = chips(dB, c3), r = sA.map((v, k) => v + sB[k]), p = r.map((v, k) => v * c2[k % N]);
    const steps = (v) => { const xs = [], ys = []; v.forEach((y, k) => { xs.push(k, k + 1); ys.push(y, y); }); return [xs, ys]; };
    const lane = (name, cls) => {
      const P = App.plot(host, { w: App.BW, h: 78, x: [0, K], y: [-2.4, 2.4], xticks: [], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, pad: { l: 110, r: 24, t: 4, b: 4 } });
      P.labelPx(0, 39, name, "l", cls);
      for (let k = 4; k < K; k += 4) P.vline(k);
      return P;
    };
    const L1 = lane("user A", "c1"), L2 = lane("user B", "c4"), L3 = lane("channel", "c2"), L4 = lane("× $c_2$", "c3");
    const g1 = L1.layer(), g2 = L2.layer(), g3 = L3.layer(), g4 = L4.layer();
    L1.line(...steps(dA.flatMap((b) => [b, b, b, b])), "sd pl-dash pl-thin", g1); L1.line(...steps(sA), "s1", g1);
    L2.line(...steps(dB.flatMap((b) => [b, b, b, b])), "sd pl-dash pl-thin", g2); L2.line(...steps(sB), "s4", g2);
    L3.line(...steps(r), "s2", g3);
    L4.line(...steps(p), "s3 pl-thin", g4);
    dA.forEach((b, j) => { L4.seg(4 * j, b, 4 * j + 4, b, "s3 pl-dash", g4); L4.label(4 * j + 2, b, (b > 0 ? "+1" : "−1"), b > 0 ? "b" : "t", "c3"); });
    const notes = [
      "User A spreads its bits +1, −1, +1 (dashed) with the code $c_2$. Each bit becomes 4 chips.",
      "User B spreads its bits −1, −1, +1 with the code $c_3$. Both users send at the same time in the same band.",
      "The channel carries the sum of both signals. The bits of A and B cannot be read from it directly.",
      "Receiver A multiplies the sum by $c_2$. The average over each bit (dashed) is +1, −1, +1: the bits of user A.",
    ];
    const S = App.anim.stepper({
      steps: notes.map((note) => ({ note })),
      onStep(i) {
        g2.style.display = i >= 1 ? "" : "none";
        g3.style.display = i >= 2 ? "" : "none";
        g4.style.display = i >= 3 ? "" : "none";
        L4.el.querySelectorAll(".pl-lab.c3").forEach((n) => (n.style.visibility = i >= 3 ? "visible" : "hidden"));
      },
    });
    host.appendChild(S.el);
    return S;
  };

  /* 7. OFDM subcarriers: sinc spectra, and interference from a frequency error */
  W.ofdmSub = function (host, cfg) {
    const K = 6, xs = D.linspace(-1.5, K + 0.5, 1201);
    const P = App.plot(host, { w: App.BW, h: 330, x: [-1.5, K + 0.5], y: [-0.32, 1.12], xticks: [0, 1, 2, 3, 4, 5].map((k) => [k, k ? k + "$\\Delta f$" : "0"]), yticks: [], yaxisLine: false, xaxis: "zero", grid: false, xlabel: "$f$", xlabelAnchor: "bl", pad: { l: 20, r: 60, t: 10, b: 44 } });
    for (let k = 0; k < K; k++) P.line(xs, xs.map((x) => D.sinc(x - k)), "s" + (k % 5 + 1) + " pl-thin");
    const g = P.layer();
    const read = ui.read("");
    const sE = ui.slider("frequency error $\\varepsilon$ =", { min: 0, max: 0.3, step: 0.01, value: cfg.e || 0, fmt: (v) => num(v, 2), unit: "$\\Delta f$", w: 280 }, () => draw());
    function draw() {
      const e = sE.get();
      P.clear(g);
      const x = 2 + e;
      P.vline(x, "sd pl-dash", g);
      for (let k = 0; k < K; k++) P.dot(x, D.sinc(x - k), k === 2 ? "f3 s3" : "f5 s5", k === 2 ? 8 : 6, g);
      let sig = Math.pow(D.sinc(e), 2), oth = 0;
      for (let k = -64; k <= 64; k++) if (k) oth += Math.pow(D.sinc(k + e), 2);
      read.set(e === 0 ? "At the centre of subcarrier 2, all other subcarriers are zero: <b class='ok'>no interference</b>."
        : "The other subcarriers are not zero there: interference <b class='bad'>" + num(10 * Math.log10(sig / oth), 1) + " dB</b> below the signal.");
    }
    host.append(ui.row(sE), ui.row(read));
    draw();
    return null;
  };
})();
