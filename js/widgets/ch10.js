/* ============================================================
   widgets/ch10.js - Chapter 10: Noise
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;
  const num = (v, d) => String(+v.toFixed(d == null ? 2 : d)).replace("-", "−");
  const fix = (v, d) => v.toFixed(d).replace("-", "−");
  const db = (x) => 10 * Math.log10(x), undb = (d) => Math.pow(10, d / 10);
  // a x 10^e as inline math, with d digits after the point
  const sci = (v, d) => {
    let e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (+m.toFixed(d) >= 10) { m /= 10; e += 1; }
    return "$" + m.toFixed(d) + " \\times 10^{" + e + "}$";
  };
  const gaussian = (n, seed) => { const r = D.rng(seed), o = new Array(n); for (let i = 0; i < n; i++) o[i] = D.gauss(r); return o; };
  const clamp = (v, a) => Math.max(-a, Math.min(a, v));
  const pair = (host) => { const el = h("div", { style: { display: "flex", gap: "16px" } }); host.appendChild(el); return el; };

  /* 1. Gaussian noise: the waveform and its histogram on the same amplitude axis */
  W.noiseHist = function (host, cfg) {
    const n = gaussian(4000, 11), M = 300, Y = 5, bw = 0.25;
    const row = pair(host), pad = { t: 24, b: 16 };
    const A = App.plot(row, { w: 700, h: 320, x: [0, M], y: [-Y, Y], xticks: [], yticks: [-4, -2, 0, 2, 4], grid: false, xaxis: "zero", xlabel: "$t$", ylabel: "$n(t)$ (V)", pad: Object.assign({ l: 60, r: 80 }, pad) });
    const B = App.plot(row, { w: 404, h: 320, x: [0, 1.1], y: [-Y, Y], xticks: [], yticks: [], grid: false, pad: Object.assign({ l: 20, r: 20 }, pad) });
    B.labelPx(B.X(0.25), B.Y(Y) + 4, "histogram", "tl", "dim");
    const gA = A.layer(), gB = B.layer();
    const wave = A.line([], [], "s1 pl-thin"), pdf = B.line([], [], "s2");
    const lp = A.label(M, 0, "", "l"), lm = A.label(M, 0, "", "l");
    const read = ui.read("");
    const sS = ui.slider("rms value $\\sigma$ =", { min: 0.4, max: 1.6, step: 0.1, value: cfg.s || 1, digits: 1, unit: "V", w: 220 }, () => draw());
    const seg = ui.seg([[1, "$\\pm\\sigma$"], [2, "$\\pm2\\sigma$"], [3, "$\\pm3\\sigma$"]], cfg.k || 1, () => draw());
    const share = (k) => n.filter((v) => Math.abs(v) <= k).length / n.length;
    function draw() {
      const s = sS.get(), k = seg.get(), xs = D.linspace(0, M, M + 1);
      A.clear(gA); B.clear(gB);
      A.area([0, M], [k * s, k * s], "f3", -k * s, gA);
      B.area([0, 1.1], [k * s, k * s], "f3", -k * s, gB);
      A.set(wave, xs, xs.map((i) => clamp(s * n[i], Y - 0.05)));
      // histogram bars, drawn sideways so that they share the amplitude axis with the waveform
      const nb = Math.ceil(Y / bw), cnt = new Array(2 * nb).fill(0);
      n.forEach((v) => { const j = Math.floor(s * v / bw) + nb; if (j >= 0 && j < 2 * nb) cnt[j]++; });
      cnt.forEach((c, j) => {
        if (!c) return;
        const y0 = (j - nb) * bw, d = c / n.length / bw;
        const r = sv("rect", { x: B.X(0), y: B.Y(y0 + bw), width: B.X(d) - B.X(0), height: B.Y(y0) - B.Y(y0 + bw), class: "pl-line pl-thin f1 s1" });
        r.style.fillOpacity = 0.3; gB.appendChild(r);
      });
      const ys = D.linspace(-Y, Y, 201);
      B.set(pdf, ys.map((y) => Math.exp(-y * y / (2 * s * s)) / (Math.sqrt(TAU) * s)), ys);
      const t = k === 1 ? "\\sigma" : k + "\\sigma";
      A.move(lp, M, k * s, "$+" + t + "$"); A.move(lm, M, -k * s, "$-" + t + "$");
      read.set("inside $\\pm" + t + "$: <b>" + fix(100 * share(k), 1) + " %</b> of the samples (Gaussian: " + ["68.3", "95.4", "99.7"][k - 1] + " %)");
    }
    host.append(ui.row(sS, seg), ui.row(read));
    draw();
    return null;
  };

  /* 2. white noise through an ideal or an RC low-pass filter: the PSD and the output noise */
  W.psdFilter = function (host, cfg) {
    const NS = 4096, fs = 40, N0 = 4e-21, F = 10;
    const x = gaussian(NS, 23), re = x.slice(), im = new Array(NS).fill(0);
    D.fft(re, im);
    const fk = (k) => (k < NS / 2 ? k : k - NS) * fs / NS;
    const T = App.plot(host, { w: App.BW, h: 200, x: [-F, F], y: [0, 1.45], xticks: [-10, -5, 0, 5, 10], yticks: [[1, "$N_0/2$"]], grid: false, xlabel: "$f$ (kHz)", pad: { l: 110, r: 60, t: 14, b: 44 } });
    T.hline(1, "sd pl-dash");
    const gT = T.layer();
    const B = App.plot(host, { w: App.BW, h: 150, x: [0, 10], y: [-3, 3], xticks: [], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, xlabel: "$t$", pad: { l: 110, r: 60, t: 6, b: 6 } });
    B.labelPx(100, B.Y(0), "output", "r");
    const wave = B.line([], [], "s1 pl-thin");
    const read = ui.read("");
    const seg = ui.seg([["ideal", "ideal"], ["rc", "RC"]], cfg.mode || "ideal", () => draw());
    const sB = ui.slider("$B$ =", { min: 0.5, max: 9, step: 0.5, value: cfg.b || 4, digits: 1, unit: "kHz", w: 180 }, () => draw());
    function draw() {
      const rc = seg.get() === "rc", b = sB.get();
      sB.el.firstChild.innerHTML = App.rich(rc ? "$f_c$ =" : "$B$ =");
      const H = rc ? (f) => { const u = f / b, d = 1 + u * u; return [1 / d, -u / d]; } : (f) => (Math.abs(f) <= b ? [1, 0] : [0, 0]);
      T.clear(gT);
      const fx = D.linspace(-F, F, 801), H2 = fx.map((f) => { const [a, c] = H(f); return a * a + c * c; });
      T.area(fx, H2, "f1", 0, gT); T.line(fx, H2, "s1", gT);
      const BN = rc ? Math.PI * b / 2 : b;
      if (rc) T.line([-BN, -BN, BN, BN], [0, 1, 1, 0], "s2 pl-dash", gT);
      // filter the stored white noise in the frequency domain
      const r2 = new Array(NS), i2 = new Array(NS);
      for (let k = 0; k < NS; k++) { const [a, c] = H(fk(k)); r2[k] = re[k] * a - im[k] * c; i2[k] = re[k] * c + im[k] * a; }
      D.fft(r2, i2, true);
      const ts = D.linspace(0, 10, 401);
      B.set(wave, ts, ts.map((t, i) => clamp(Math.SQRT2 * r2[i], 2.95)));
      const N = sci(N0 * BN * 1e3, 1) + " W";
      read.set(rc ? "$B_N$ = " + num(BN, 2) + " kHz, $N$ = " + N : "$N = N_0B$ = " + N);
    }
    host.appendChild(ui.row(seg, sB, read));
    draw();
    return null;
  };

  /* 3. the thermal noise floor N = kTB in dBm against the bandwidth */
  W.ktbLine = function (host, cfg) {
    const k = 1.38e-23;
    const P = App.plot(host, { w: App.BW, h: 320, x: [3, 9], y: [-160, -80], xticks: [[3, "1 kHz"], [4, "10 kHz"], [5, "100 kHz"], [6, "1 MHz"], [7, "10 MHz"], [8, "100 MHz"], [9, "1 GHz"]], yticks: [-160, -140, -120, -100, -80], ylabel: "$N$ (dBm)", xlabel: "$B$", pad: { l: 90, r: 60, t: 40, b: 44 } });
    const floor = (lb, T) => db(k * T * Math.pow(10, lb) / 1e-3);
    P.line([3, 9], [floor(3, 290), floor(9, 290)], "sd pl-dash");
    [["voice", 3.1e3], ["FM radio", 200e3], ["GPS", 2e6], ["Wi-Fi", 20e6], ["5G", 100e6]].forEach(([name, b]) => {
      const lb = Math.log10(b), y = floor(lb, 290);
      P.dot(lb, y, "fd sd", 6);
      P.labelPx(P.X(lb) - 8, P.Y(y) - 8, name, "br", "dim");
    });
    const g = P.layer();
    const line = P.line([], [], "s1", g);
    const read = ui.read("");
    const fmtB = (v) => { const b = Math.pow(10, v); return b < 1e6 ? num(b / 1e3, b < 1e4 ? 2 : b < 1e5 ? 1 : 0) + " kHz" : b < 1e9 ? num(b / 1e6, b < 1e7 ? 2 : b < 1e8 ? 1 : 0) + " MHz" : "1 GHz"; };
    const sB = ui.slider("$B$ =", { min: 3, max: 9, step: 0.1, value: cfg.b || 5.3, fmt: (v) => fmtB(v), w: 240 }, () => draw());
    const sT = ui.slider("$T$ =", { min: 50, max: 600, step: 10, value: cfg.t || 290, digits: 0, unit: "K", w: 240 }, () => draw());
    let dot = null;
    function draw() {
      const lb = sB.get(), T = sT.get(), N = floor(lb, T);
      P.set(line, [3, 9], [floor(3, T), floor(9, T)]);
      if (dot) dot.remove();
      dot = P.dot(lb, N, "f2 s2", 9, g);
      read.set("$N = kTB$ = <b>" + fix(N, 1) + " dBm</b> = " + sci(k * T * Math.pow(10, lb), 1) + " W");
    }
    host.append(ui.row(sB, sT), ui.row(read));
    draw();
    return null;
  };

  /* 4. a sine wave with S = 1 W plus Gaussian noise at a chosen SNR */
  W.snrScope = function (host, cfg) {
    const M = 1000, nz = gaussian(M + 1, 5), ts = D.linspace(0, 4, M + 1);
    const P = App.plot(host, { w: App.BW, h: 360, x: [0, 4], y: [-4.6, 4.6], xticks: [], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, xlabel: "$t$", pad: { l: 30, r: 40, t: 10, b: 10 } });
    const sig = ts.map((t) => Math.SQRT2 * Math.cos(TAU * t));
    const wave = P.line([], [], "s1 pl-thin");
    P.line(ts, sig, "s2");
    const read = ui.read("");
    const sR = ui.slider("SNR =", { min: 0, max: 40, step: 1, value: cfg.snr == null ? 10 : cfg.snr, digits: 0, unit: "dB", w: 300 }, () => draw());
    function draw() {
      const snr = sR.get(), N = undb(-snr), s = Math.sqrt(N);
      P.set(wave, ts, ts.map((t, i) => clamp(sig[i] + s * nz[i], 4.55)));
      read.set("$S$ = 1 W, $N$ = " + (N >= 0.01 ? num(N, N >= 1 ? 2 : 3) : sci(N, 1)) + " W");
    }
    host.appendChild(ui.row(sR, read));
    draw();
    return null;
  };

  /* 5. signal and noise levels at the input and the output of one amplifier */
  W.ampNF = function (host, cfg) {
    const Sin = -90, Nin = -114, ripple = gaussian(121, 31).map((v) => 0.8 * v);
    const row = pair(host);
    const mk = (title) => {
      const P = App.plot(row, { w: 552, h: 320, x: [0, 1], y: [-130, -40], xticks: [], yticks: [-120, -100, -80, -60, -40], ylabel: "dBm", grid: false, pad: { l: 90, r: 30, t: 30, b: 16 } });
      P.labelPx(P.X(0.98), 6, title, "tr", "dim");
      const g = P.layer();
      return { P, g };
    };
    const I = mk("amplifier input"), O = mk("amplifier output");
    const read = ui.read("");
    const sG = ui.slider("$G$ =", { min: 0, max: 30, step: 1, value: cfg.g == null ? 20 : cfg.g, digits: 0, unit: "dB", w: 240 }, () => draw());
    const sF = ui.slider("NF =", { min: 0, max: 15, step: 0.5, value: cfg.nf == null ? 6 : cfg.nf, digits: 1, unit: "dB", w: 240 }, () => draw());
    const labs = [];
    function panel(o, S, N) {
      const { P, g } = o;
      P.clear(g);
      const xs = D.linspace(0, 1, 121);
      P.area(xs, xs.map((x, i) => N + ripple[i]), "f2", -130, g);
      P.line(xs, xs.map((x, i) => N + ripple[i]), "s2 pl-thin", g);
      P.seg(0.2, N, 0.2, S, "s1", g); P.dot(0.2, S, "f1 s1", 7, g);
      P.seg(0.75, N, 0.75, S, "sd pl-thin", g);
      labs.push(P.label(0.2, S + 2, fix(S, 0) + " dBm", "b", "c1"), P.label(0.3, N - 2, fix(N, 1) + " dBm", "tl", "c2"), P.label(0.77, (S + N) / 2, fix(S - N, 1) + " dB", "l"));
    }
    function draw() {
      const G = sG.get(), NF = sF.get();
      labs.splice(0).forEach((n) => n.remove());
      panel(I, Sin, Nin);
      panel(O, Sin + G, Nin + G + NF);
      read.set("$\\SNR_{\\text{in}}$ = 24.0 dB, $\\SNR_{\\text{out}}$ = 24.0 − " + num(NF, 1) + " = <b>" + fix(24 - NF, 1) + " dB</b>");
    }
    host.append(ui.row(sG, sF), ui.row(read));
    draw();
    return null;
  };

  /* 6. a receiver chain: the order of the stages and the Friis formula */
  W.cascade = function (host, cfg) {
    const Sin = -90, Nin = -114;
    const C = App.canvas(host, App.BW, 100);
    const P = App.plot(host, { w: App.BW, h: 210, x: [0, 3], y: [-120, -30], xticks: [], yticks: [[-120, ""], [-90, ""], [-60, ""], [-30, ""]], grid: false, pad: { l: 130, r: 150, t: 24, b: 12 } });
    const xs = [0, 1, 2, 3].map((k) => P.X(k));
    C.add(sv("path", { d: "M40,50 V14 M24,2 L40,18 L56,2", class: "bd-wire" }));
    C.arrowLine(40, 50, 1090, 50);
    const gC = C.add(sv("g")), labs = [];
    const g = P.layer(), plabs = [];
    const read = ui.read("");
    const seg = ui.seg([["lna", "LNA first"], ["cable", "cable first"]], cfg.order || "lna", () => draw());
    const sG = ui.slider("LNA gain", { min: 0, max: 30, step: 1, value: cfg.g == null ? 20 : cfg.g, digits: 0, unit: "dB", w: 200 }, () => draw());
    function draw() {
      const G1 = sG.get();
      const stages = { lna: ["LNA", "NF 1 dB", G1, 1], cable: ["cable", "loss 3 dB", -3, 3], rx: ["receiver", "NF 10 dB", 30, 10] };
      const order = (seg.get() === "lna" ? ["lna", "cable", "rx"] : ["cable", "lna", "rx"]).map((n) => stages[n]);
      gC.replaceChildren(); labs.splice(0).forEach((n) => n.remove());
      order.forEach(([name, sub], i) => {
        const cx = (xs[i] + xs[i + 1]) / 2;
        gC.appendChild(sv("rect", { x: cx - 110, y: 8, width: 220, height: 84, rx: 12, class: "bd-box" + (name === "LNA" ? " hot" : "") }));
        labs.push(C.label(cx, 50, "<b>" + name + "</b><br>" + sub, "c"));
      });
      // levels after each stage; the noise follows the noise figure of the cascade so far
      let Gc = 1, F = 0;
      const S = [Sin], N = [Nin], terms = [];
      order.forEach(([, , gdb, nf], i) => {
        const t = i === 0 ? undb(nf) : (undb(nf) - 1) / Gc;
        terms.push(t); F += t; Gc *= undb(gdb);
        S.push(Sin + db(Gc)); N.push(Nin + db(Gc) + db(F));
      });
      P.clear(g); plabs.splice(0).forEach((n) => n.remove());
      P.line([0, 1, 2, 3], S, "s1", g); P.line([0, 1, 2, 3], N, "s2", g);
      for (let k = 0; k < 4; k++) { P.dot(k, S[k], "f1 s1", 6, g); P.dot(k, N[k], "f2 s2", 6, g); }
      P.seg(0, N[0], 0, S[0], "sd pl-thin pl-dash", g); P.seg(3, N[3], 3, S[3], "sd pl-thin pl-dash", g);
      plabs.push(P.labelPx(P.X(0) - 12, P.Y((S[0] + N[0]) / 2), fix(S[0] - N[0], 1) + " dB", "r"),
        P.labelPx(P.X(3) + 12, P.Y((S[3] + N[3]) / 2), fix(S[3] - N[3], 1) + " dB", "l"),
        P.label(1.5, (S[1] + S[2]) / 2 + 3, "signal", "b", "c1"), P.label(1.5, (N[1] + N[2]) / 2 + 2, "noise", "b", "c2"));
      const shown = terms.map((t) => +t.toFixed(3));
      read.set("$F$ = " + shown.map((t) => t.toFixed(3)).join(" + ") + " = " + shown.reduce((a, b) => a + b, 0).toFixed(3) + ", NF = <b>" + fix(db(F), 2) + " dB</b>");
    }
    host.append(ui.row(seg, sG), ui.row(read));
    draw();
    return null;
  };

  /* 7. detected SNR against gamma for DSB/SSB, AM and FM (with the FM threshold) */
  W.modSnr = function (host, cfg) {
    const P = App.plot(host, { w: App.BW, h: 320, x: [0, 50], y: [-10, 80], xticks: [0, 10, 20, 30, 40, 50], yticks: [0, 20, 40, 60, 80], xlabel: "$\\gamma$ (dB)", ylabel: "$(S/N)_D$ (dB)", pad: { l: 70, r: 80, t: 30, b: 44 } });
    const xs = D.linspace(0, 50, 401);
    P.line(xs, xs, "s1"); P.line(xs, xs.map((x) => x + db(1 / 3)), "s3");
    P.label(12, 12, "DSB, SSB", "br", "c1");
    P.label(36, 36 + db(1 / 3), "AM ($\\mu$ = 1)", "tl", "c3");
    const g = P.layer();
    const fm = P.line([], [], "s2", g);
    const lFM = P.label(50, 0, "FM", "l", "c2");
    const read = ui.read("");
    const sB = ui.slider("$\\beta$ =", { min: 1, max: 10, step: 1, value: cfg.beta || 5, digits: 0, w: 260 }, () => draw());
    // tone message: 1.5 beta^2 gamma / (1 + (12/pi) beta gamma exp(-gamma / (2 (beta + 1))))
    const out = (b, x) => { const gm = undb(x); return db(1.5 * b * b * gm / (1 + 12 / Math.PI * b * gm * Math.exp(-gm / (2 * (b + 1))))); };
    let dot = null;
    function draw() {
      const b = sB.get(), th = db(20 * (b + 1));
      // the approximation holds near and above the threshold, so the curve starts 6 dB below it
      P.set(fm, xs, xs.map((x) => (x < th - 6 ? null : out(b, x))));
      if (dot) dot.remove();
      dot = P.dot(th, out(b, th), "f2 s2", 8, g);
      P.move(lFM, 50, out(b, 50));
      read.set("FM gain $1.5\\beta^2$ = " + fix(db(1.5 * b * b), 1) + " dB, threshold $\\gamma_{\\text{th}}$ = " + fix(th, 1) + " dB, $B_T$ = " + 2 * (b + 1) + "$W$");
    }
    host.append(ui.row(sB), ui.row(read));
    draw();
    return null;
  };
})();
