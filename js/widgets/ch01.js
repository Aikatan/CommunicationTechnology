/* ============================================================
   widgets/ch01.js - Chapter 1: Fundamentals of Communication Systems
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp, h = App.h, sv = App.sv, ui = App.ui;
  const TAU = 2 * Math.PI;

  /* ---- unit formatting ---- */
  const trim = (x, d) => { let s = x.toFixed(d); if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, ""); return s; };
  const sig3 = (x) => trim(x, x >= 100 ? 0 : x >= 10 ? 1 : 2);
  App.fmtHz = (f) => (f >= 1e9 ? sig3(f / 1e9) + " GHz" : f >= 1e6 ? sig3(f / 1e6) + " MHz" : f >= 1e3 ? sig3(f / 1e3) + " kHz" : sig3(f) + " Hz");
  App.fmtLen = (m) => (m >= 1000 ? sig3(m / 1000) + " km" : m >= 1 ? sig3(m) + " m" : m >= 0.01 ? sig3(m * 100) + " cm" : sig3(m * 1000) + " mm");
  App.fmtRate = (b) => (b >= 1e9 ? sig3(b / 1e9) + " Gb/s" : b >= 1e6 ? sig3(b / 1e6) + " Mb/s" : b >= 1e3 ? sig3(b / 1e3) + " kb/s" : sig3(b) + " b/s");

  const head = (txt) => h("div", { class: "w-cap", html: App.rich(txt) });

  /* 1. analog and digital messages: one day of temperature */
  W.msgTypes = function (host) {
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const temp = (t) => 28 + 4 * Math.sin(TAU * (t - 9) / 24) + 1.1 * Math.sin(TAU * t / 5.3);
    const opt = { w: (App.BW - 40) / 2, h: 380, x: [0, 24], y: [20, 36], xticks: [0, 6, 12, 18, 24], yticks: [20, 28, 36], xlabel: "hour", ylabel: "$T$ (°C)", pad: { l: 64, r: 80, t: 44, b: 44 }, xlabelAnchor: "bl" };
    const a = h("div", { class: "s-col", style: { gap: "4px" } }, head("Analog: a smooth waveform"));
    const b = h("div", { class: "s-col", style: { gap: "4px" } }, head("Digital: one symbol per hour"));
    row.append(a, b);
    const P1 = App.plot(a, opt);
    const xs = D.linspace(0, 24, 400);
    P1.line(xs, xs.map(temp), "s1");
    const P2 = App.plot(b, opt);
    const hrs = D.linspace(0, 24, 25);
    P2.stems(hrs, hrs.map((t) => Math.round(temp(t))), "2", { base: 20 });
    return null;
  };

  /* 2. transducers: source -> input transducer -> system -> output transducer -> destination */
  W.transducers = function (host) {
    const C = App.canvas(host, App.BW, 250);
    const boxes = [[0, 124, "Source"], [168, 196, "Input<br>transducer"], [408, 250, "Communication<br>system"], [702, 196, "Output<br>transducer"], [942, 178, "Destination"]];
    const ex = ["voice", "microphone", "", "loudspeaker", "listener"];
    boxes.forEach(([x, w, t], i) => {
      C.box(x, 20, w, 120, t, i === 2 ? "alt" : "");
      if (ex[i]) C.label(x + w / 2, 190, ex[i], "c", "dim");
      if (i < 4) C.arrowLine(x + w + 4, 80, boxes[i + 1][0] - 4, 80);
    });
    return null;
  };

  /* 3. signal flow through a communication system (stepper) */
  W.sysFlow = function (host) {
    const C = App.canvas(host, App.BW, 330);
    const B = [[0, 124, "Source"], [205, 186, "Transmitter"], [472, 150, "Channel"], [703, 150, "Receiver"], [934, 186, "Destination"]];
    const y = 170, bh = 100;
    const rects = B.map(([x, w, t]) => C.box(x, y, w, bh, t));
    for (let i = 0; i < 4; i++) C.arrowLine(B[i][0] + B[i][1] + 4, y + bh / 2, B[i + 1][0] - 4, y + bh / 2);
    // noise into the channel
    C.arrowLine(547, 38, 547, y - 6, "");
    C.label(547, 20, "noise, interference", "c", "dim");
    // small waveforms above the arrows: message, modulated, received, recovered
    const glyph = (x0, kind) => {
      let d = "";
      const r = D.rng(7);
      for (let k = 0; k <= 80; k++) {
        const t = k / 80;
        let v = 0;
        if (kind === 0 || kind === 3) v = Math.sin(TAU * t) * 0.8 + (kind === 3 ? 0.06 * D.gauss(r) : 0);
        if (kind === 1) v = (0.55 + 0.4 * Math.sin(TAU * t)) * Math.cos(TAU * 9 * t);
        if (kind === 2) v = 0.45 * (0.55 + 0.4 * Math.sin(TAU * t)) * Math.cos(TAU * 9 * t) + 0.12 * D.gauss(r);
        d += (k ? "L" : "M") + (x0 + k).toFixed(1) + "," + (115 - v * 34).toFixed(1);
      }
      return C.add(sv("path", { d, class: "pl-line pl-thin " + ["s1", "s2", "s5", "s3"][kind] }));
    };
    const gl = [glyph(124, 0), glyph(391, 1), glyph(622, 2), glyph(853, 3)];
    const notes = [
      "<b>Source</b>: produces the message, for example the voice signal from a microphone.",
      "<b>Transmitter</b>: changes the message into a signal that suits the channel (modulation, coding, amplification).",
      "<b>Channel</b>: carries the signal over the distance. The signal loses power and picks up noise and interference.",
      "<b>Receiver</b>: amplifies and filters the signal, then demodulates it to recover the message.",
      "<b>Destination</b>: receives a copy of the message. The copy is close to the original, but not equal to it.",
    ];
    const S = App.anim.stepper({
      steps: notes.map((note) => ({ note })),
      onStep(i) {
        rects.forEach((b, k) => b.r.classList.toggle("hot", k === i));
        gl.forEach((g, k) => (g.style.opacity = k < i ? 1 : 0.08));
      },
    });
    host.appendChild(S.el);
    return S;
  };

  /* 4. impairments on a binary signal */
  // a second-order low-pass (damping 0.6, natural frequency wn in rad per bit): the response of
  // filters and amplifiers with limited bandwidth. Round edges and about 10 % overshoot.
  const lowpass2 = (x, dtBit, wn, zeta) => {
    const sub = 8, dt = dtBit / sub;
    let y = x[0], v = 0;
    return x.map((u) => { for (let k = 0; k < sub; k++) { v += (wn * wn * (u - y) - 2 * zeta * wn * v) * dt; y += v * dt; } return y; });
  };
  const IMP = (function () {
    const bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 0];
    const N = 1000, T = bits.length;
    const ts = D.linspace(0, T, N);
    const ideal = ts.map((t) => (bits[Math.min(T - 1, Math.floor(t))] ? 1 : -1));
    const r = D.rng(11), noise = ts.map(() => D.gauss(r));
    // modest sizes, as in a working link: each impairment is easy to see, none hides the bits
    const A = Math.pow(10, -4 / 20), IA = 0.2, IF = 2, NS = 0.08;   // loss 4 dB
    const dist = () => lowpass2(ideal, T / (N - 1), TAU * 2.5, 0.65);
    const make = {
      ideal: () => ideal,
      atten: () => ideal.map((v) => A * v),
      dist,
      interf: () => ideal.map((v, i) => v + IA * Math.sin(TAU * IF * ts[i])),
      noise: () => ideal.map((v, i) => v + NS * noise[i]),
      // all four at once: smaller, round edges, plus the sine wave and the noise
      all: () => dist().map((v, i) => A * v + IA * Math.sin(TAU * IF * ts[i]) + NS * noise[i]),
    };
    return { T, ts, ideal, noise, make };
  })();
  const IMP_NOTE = {
    ideal: "The transmitted binary signal: +1 for a 1 and −1 for a 0.",
    atten: "<b>Attenuation</b>: the whole signal becomes smaller. An amplifier restores the size.",
    dist: "<b>Distortion</b>: the equipment changes the shape. The edges become round.",
    interf: "<b>Interference</b>: another signal (here a sine wave) adds to the message signal.",
    noise: "<b>Noise</b>: a random signal adds to the message signal. It cannot be removed completely.",
    all: "<b>All four</b>: smaller, round edges, a sine wave and a little noise. Each bit can still be read.",
  };
  W.impair = function (host, cfg) {
    const { T, ts, ideal, make } = IMP;
    const P = App.plot(host, { w: App.BW, h: cfg.h || 360, x: [0, T], y: [-1.5, 1.5], xticks: [[0, "0"], [2, "2"], [4, "4"], [6, "6"], [8, "8"], [10, "10"]], yticks: [-1, 0, 1], xlabel: "bit", xaxis: "zero", pad: { l: 64, r: 24, t: 16, b: 44 } });
    P.line(ts, ideal, "sd pl-dash pl-thin");
    const path = P.line(ts, ideal, "s1");
    // one impairment on its own slide: no buttons, the slide text explains it
    if (cfg.fixed) { P.set(path, ts, make[cfg.start || "noise"]()); return null; }
    const note = ui.read("");
    const seg = ui.seg([["ideal", "Ideal"], ["atten", "Attenuation"], ["dist", "Distortion"], ["interf", "Interference"], ["noise", "Noise"], ["all", "All four"]], cfg.start || "noise", (v) => show(v));
    function show(v) { P.set(path, ts, make[v]()); note.set(IMP_NOTE[v]); }
    host.append(ui.row(seg), h("div", { class: "as-note" }, note.el));
    show(seg.get());
    return null;
  };

  /* 4b. the four impairments on one received signal, each with its own slider (a summary figure).
     Export shows the start values: attenuation 4 dB, distortion from a bandwidth of 2.5 x bit rate, 0.2 V sine, 0.08 V rms noise. */
  W.impairMix = function (host, cfg) {
    const { T, ts, ideal, noise } = IMP;
    const P = App.plot(host, { w: App.BW, h: cfg.h || 320, x: [0, T], y: [-1.5, 1.5], xticks: [[0, "0"], [2, "2"], [4, "4"], [6, "6"], [8, "8"], [10, "10"]], yticks: [-1, 0, 1], xlabel: "bit", xaxis: "zero", pad: { l: 64, r: 24, t: 12, b: 44 } });
    P.line(ts, ideal, "sd pl-dash pl-thin");
    const path = P.line(ts, ideal, "s1");
    // one slider per impairment, each worse to the right. Distortion is set by the bandwidth of the
    // equipment, so its slider runs from wide (8 x bit rate) to narrow (0.8 x bit rate).
    const sL = ui.slider("Attenuation:", { min: 0, max: 12, step: 1, value: 4, digits: 0, unit: "dB", w: 170 }, () => draw());
    const sB = ui.slider("Distortion: bandwidth", { min: -8, max: -0.8, step: 0.1, value: -2.5, fmt: (v) => (-v).toFixed(1), unit: "× bit rate", w: 170 }, () => draw());
    const sI = ui.slider("Interference:", { min: 0, max: 0.5, step: 0.02, value: 0.2, digits: 2, unit: "V", w: 170 }, () => draw());
    const sN = ui.slider("Noise:", { min: 0, max: 0.3, step: 0.01, value: 0.08, digits: 2, unit: "V rms", w: 170 }, () => draw());
    function draw() {
      const a = Math.pow(10, -sL.get() / 20), wn = TAU * -sB.get(), ia = sI.get(), ns = sN.get();
      const d = lowpass2(ideal, T / (ts.length - 1), wn, 0.65);
      P.set(path, ts, d.map((v, i) => a * v + ia * Math.sin(TAU * 2 * ts[i]) + ns * noise[i]));
    }
    host.append(ui.row(sL, sB), ui.row(sI, sN));
    draw();
    return null;
  };

  /* 4c. two kinds of distortion in equipment: too little bandwidth, and a non-linear amplifier */
  W.distortKinds = function (host) {
    const row = h("div", { class: "s-row", style: { gap: "40px" } });
    host.appendChild(row);
    const w = (App.BW - 40) / 2;
    const a = h("div", { class: "s-col", style: { gap: "4px" } }, head("Too little bandwidth: round edges"));
    const b = h("div", { class: "s-col", style: { gap: "4px" } }, head("Amplifier driven too hard: flat tops"));
    row.append(a, b);
    // left: five bits through the low-pass response of 4.
    const bits = [1, 0, 1, 1, 0], N = 500;
    const ts = D.linspace(0, bits.length, N);
    const x = ts.map((t) => (bits[Math.min(bits.length - 1, Math.floor(t))] ? 1 : -1));
    const P1 = App.plot(a, { w, h: 330, x: [0, 5], y: [-1.6, 1.6], xticks: [[0, ""], [5, ""]], yticks: [[-1, "−1"], [1, "1"]], xaxis: "zero", pad: { l: 52, r: 24, t: 12, b: 12 } });
    P1.line(ts, x, "sd pl-dash pl-thin");
    P1.line(ts, lowpass2(x, 5 / (N - 1), 14, 0.6), "s1");
    // right: a sine wave through an amplifier that saturates at +-1
    const tt = D.linspace(0, 2, N);
    const vin = tt.map((t) => 1.5 * Math.sin(TAU * t));
    const P2 = App.plot(b, { w, h: 330, x: [0, 2], y: [-1.6, 1.6], xticks: [[0, ""], [2, ""]], yticks: [[-1, "−1"], [1, "1"]], xaxis: "zero", pad: { l: 52, r: 24, t: 12, b: 12 } });
    P2.line(tt, vin, "sd pl-dash pl-thin");
    P2.line(tt, vin.map((v) => Math.max(-1, Math.min(1, v))), "s2");
    return null;
  };

  /* 5. analog repeaters (amplify) and digital repeaters (regenerate) */
  W.repeater = function (host, cfg) {
    const bits = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1];
    const T = bits.length, N = 600;
    const ts = D.linspace(0, T, N);
    const ideal = ts.map((t) => (bits[Math.min(T - 1, Math.floor(t))] ? 1 : -1));
    const SIG = 0.16;
    const noiseOf = (hop) => { const r = D.rng(100 + hop); return ts.map(() => SIG * D.gauss(r)); };
    const opt = (lab) => ({ w: App.BW, h: 164, x: [0, T], y: [-2, 2], xticks: [[0, ""], [T, ""]], yticks: [[-1, "−1"], [1, "1"]], xaxis: "zero", pad: { l: 64, r: 24, t: 8, b: 8 }, ylabel: lab });
    host.appendChild(head("Analog link: each repeater amplifies the signal and the noise"));
    const a = App.plot(host, opt(""));
    a.line(ts, ideal, "sd pl-dash pl-thin");
    const pa = a.line(ts, ideal, "s2");
    host.appendChild(head("Digital link: each repeater decides 1 or 0 and sends a new clean pulse"));
    const b = App.plot(host, opt(""));
    b.line(ts, ideal, "sd pl-dash pl-thin");
    const pb = b.line(ts, ideal, "s1");
    const read = ui.read("");
    const sl = ui.slider("Repeaters:", { min: 1, max: 8, step: 1, value: cfg.hops || 4, digits: 0, w: 300 }, (v) => draw(v));
    function draw(n) {
      let an = ideal.slice(), dg = ideal.slice();
      for (let k = 1; k <= n; k++) {
        const nz = noiseOf(k);
        an = an.map((v, i) => v + nz[i]);
        const rx = dg.map((v, i) => v + nz[i]);
        // decide each bit at its centre
        dg = ts.map((t) => { const j = Math.min(T - 1, Math.floor(t)); const c = Math.round((j + 0.5) / T * (N - 1)); return rx[c] >= 0 ? 1 : -1; });
      }
      a.set(pa, ts, an); b.set(pb, ts, dg);
      read.set("rms noise of the analog output: " + App.fmt(SIG * Math.sqrt(n), 2));
    }
    host.append(ui.row(sl, read));
    draw(sl.get());
    return null;
  };

  /* 6. simplex, half-duplex, full-duplex (dots move along the link) */
  W.duplex = function (host) {
    const C = App.canvas(host, App.BW, 430);
    const rows = [["Simplex", "radio and TV broadcast"], ["Half-duplex", "walkie-talkie"], ["Full-duplex", "telephone call"]];
    const BW = 150, AX = 380, BX = App.BW - BW, L0 = AX + BW + 14, L1 = BX - 14;
    const lanes = [];
    rows.forEach(([name, ex], i) => {
      const y = 20 + i * 140;
      C.label(0, y + 34, "<b>" + name + "</b>", "l");
      C.label(0, y + 76, ex, "l", "dim");
      C.box(AX, y + 10, BW, 92, "A");
      C.box(BX, y + 10, BW, 92, "B", "alt");
      if (i === 0) lanes.push({ y: y + 56, dir: [1], arrows: [C.arrowLine(L0, y + 56, L1, y + 56)] });
      if (i === 1) lanes.push({ y: y + 56, dir: [1, -1], alt: true, arrows: [C.arrowLine(L0, y + 40, L1, y + 40), C.arrowLine(L1, y + 72, L0, y + 72)] });
      if (i === 2) lanes.push({ y: y + 56, dir: [1, -1], arrows: [C.arrowLine(L0, y + 40, L1, y + 40), C.arrowLine(L1, y + 72, L0, y + 72)] });
    });
    // dots
    const dots = [];
    lanes.forEach((ln, li) => {
      ln.dir.forEach((d, k) => {
        const yy = ln.dir.length === 1 ? ln.y : ln.y - 16 + 32 * k;
        for (let j = 0; j < 3; j++) dots.push({ li, k, d, j, y: yy, el: C.add(sv("circle", { r: 9, cy: yy, cx: 0, class: d > 0 ? "f1" : "f3" })) });
      });
    });
    const place = (t) => {
      dots.forEach((o) => {
        const ln = lanes[o.li];
        let ph = (t * 0.45 + o.j / 3) % 1;
        let on = true;
        if (ln.alt) { const turn = Math.floor(t / 3) % 2; on = (o.k === turn); }
        const x = o.d > 0 ? L0 + 10 + ph * (L1 - L0 - 40) : L1 - 10 - ph * (L1 - L0 - 40);
        o.el.setAttribute("cx", x.toFixed(1));
        o.el.style.opacity = on ? 1 : 0;
      });
      lanes[1].arrows.forEach((a, k) => (a.style.opacity = (Math.floor(t / 3) % 2) === k ? 1 : 0.25));
    };
    place(0.6);
    const loop = App.anim.loop((t) => place(t + 0.6));
    return { onShow: () => loop.start(), onHide: () => loop.stop() };
  };

  /* 7. bandwidth: a pulse train through an ideal low-pass channel */
  W.bwPulse = function (host, cfg) {
    const bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0];
    const nb = bits.length, spb = 64, N = nb * spb, r = 1000, fs = r * spb;
    const ts = D.linspace(0, nb, N).map((_, i) => i / spb);   // time in ms (one bit = 1 ms)
    const x = ts.map((t) => (bits[Math.floor(t)] ? 1 : 0));
    const lp = (B) => {
      const re = x.slice(), im = new Array(N).fill(0);
      D.fft(re, im);
      for (let k = 0; k < N; k++) { const f = (k <= N / 2 ? k : N - k) * fs / N; if (f > B) { re[k] = 0; im[k] = 0; } }
      D.fft(re, im, true);
      return re;
    };
    const verdict = (B) => (B < 500 ? "$B < r/2$ = 500 Hz: <span class='bad'>the pulses run together</span>" : B < 1000 ? "$B \\ge r/2$ = 500 Hz: the bits can be read" : "$B \\ge r$ = 1000 Hz: the pulses keep their shape");
    // all: three bandwidths one above the other, for a slide without buttons
    if (cfg.all) {
      (cfg.all.length ? cfg.all : [250, 500, 1500]).forEach((B) => {
        const P = App.plot(host, { w: App.BW, h: 140, x: [0, 12], y: [-0.4, 1.4], xticks: [[0, ""], [12, ""]], yticks: [], pad: { l: 24, r: 190, t: 6, b: 6 }, grid: false, yaxisLine: false });
        P.line(ts, x, "sd pl-dash pl-thin");
        P.line(ts, lp(B), "s1");
        P.labelPx(App.BW, 70, "$B$ = " + App.fmtHz(B), "r");
      });
      return null;
    }
    const P = App.plot(host, { w: App.BW, h: 380, x: [0, 12], y: [-0.4, 1.4], xticks: [0, 2, 4, 6, 8, 10, 12], yticks: [0, 1], xlabel: "$t$ (ms)", pad: { l: 64, r: 24, t: 16, b: 44 } });
    P.line(ts, x, "sd pl-dash pl-thin");
    const path = P.line(ts, x, "s1");
    const read = ui.read("");
    const sl = ui.slider("$B$ =", { min: 125, max: 3000, step: 125, value: cfg.B || 500, fmt: (v) => App.fmtHz(v), w: 340 }, (v) => draw(v));
    function draw(B) {
      P.set(path, ts, lp(B));
      read.set(verdict(B));
    }
    host.append(ui.row(sl, read));
    draw(sl.get());
    return null;
  };

  /* 8. Shannon capacity */
  W.capacity = function (host, cfg) {
    const P = App.plot(host, { w: App.BW, h: 340, x: [-10, 40], y: [0, 14], xticks: [-10, 0, 10, 20, 30, 40], yticks: [0, 4, 8, 12], xlabel: "SNR (dB)", ylabel: "$C/B$ (b/s per Hz)", pad: { l: 64, r: 24, t: 48, b: 44 } });
    const xs = D.linspace(-10, 40, 300);
    P.line(xs, xs.map((d) => Math.log2(1 + D.undb(d))), "s1");
    const g = P.layer();
    const read = ui.read("");
    const sB = ui.slider("$B$ =", { min: 3, max: 8, step: 0.01, value: Math.log10(cfg.B || 3100), fmt: (v) => App.fmtHz(Math.pow(10, v)), w: 220 }, () => draw());
    const sS = ui.slider("SNR =", { min: -10, max: 40, step: 1, value: cfg.snr == null ? 30 : cfg.snr, fmt: (v) => v.toFixed(0), unit: "dB", w: 220 }, () => draw());
    function draw() {
      const B = Math.pow(10, sB.get()), d = sS.get(), e = Math.log2(1 + D.undb(d));
      P.clear(g);
      P.dot(d, e, "f2 s2", 9, g);
      read.set("$C$ = " + App.fmtRate(B * e));
    }
    host.append(ui.row(sB, sS, read));
    draw();
    return null;
  };

  /* 9. AM, FM and PM of one message */
  W.modTypes = function (host, cfg) {
    const N = 2000, T = 2;
    const ts = D.linspace(0, T, N);
    const m = ts.map((t) => Math.sin(TAU * t));
    const fc = 10;
    const am = ts.map((t, i) => (1 + 0.6 * m[i]) * Math.cos(TAU * fc * t));
    let ph = 0;
    const fm = ts.map((t, i) => { const v = Math.cos(ph); ph += TAU * (fc + 6 * m[i]) * (T / (N - 1)); return v; });
    const pm = ts.map((t, i) => Math.cos(TAU * fc * t + 2.2 * m[i]));
    // all: the message and the three modulated carriers one above the other
    if (cfg.all) {
      const row = (ys, hgt, lab, cls) => {
        const P = App.plot(host, { w: App.BW, h: hgt, x: [0, T], y: [-1.8, 1.8], xticks: [[0, ""], [T, ""]], yticks: [], xaxis: "zero", pad: { l: 110, r: 24, t: 4, b: 4 }, grid: false });
        P.line(ts, ys, cls);
        P.labelPx(0, hgt / 2, lab, "l");
        return P;
      };
      row(m.map((v) => 1.4 * v), 92, "$m(t)$", "s2");
      const pa = row(am, 118, "AM", "s1 pl-thin");
      pa.line(ts, m.map((v) => 1 + 0.6 * v), "s2 pl-dash pl-thin");
      row(fm, 118, "FM", "s1 pl-thin");
      row(pm, 118, "PM", "s1 pl-thin");
      return null;
    }
    const P1 = App.plot(host, { w: App.BW, h: 150, x: [0, T], y: [-1.3, 1.3], xticks: [[0, ""], [T, ""]], yticks: [], xaxis: "zero", ylabel: "", pad: { l: 64, r: 24, t: 8, b: 8 }, grid: false });
    P1.line(ts, m, "s2");
    P1.labelPx(0, 75, "$m(t)$", "l");
    const P2 = App.plot(host, { w: App.BW, h: 230, x: [0, T], y: [-1.8, 1.8], xticks: [[0, ""], [T, ""]], yticks: [], xaxis: "zero", pad: { l: 64, r: 24, t: 8, b: 8 }, grid: false });
    const env = P2.layer();
    const path = P2.line(ts, am, "s1 pl-thin");
    P2.labelPx(0, 115, "$s(t)$", "l");
    const note = ui.read("");
    const NOTE = {
      am: "<b>AM</b>: the amplitude of the carrier follows the message.",
      fm: "<b>FM</b>: the frequency of the carrier follows the message: highest where $m(t)$ is largest.",
      pm: "<b>PM</b>: the phase follows the message: the frequency is highest where $m(t)$ rises fastest.",
    };
    const seg = ui.seg([["am", "AM"], ["fm", "FM"], ["pm", "PM"]], cfg.start || "am", (v) => show(v));
    function show(v) {
      P2.set(path, ts, v === "am" ? am : v === "fm" ? fm : pm);
      P2.clear(env);
      if (v === "am") { P2.line(ts, m.map((x) => 1 + 0.6 * x), "s2 pl-dash pl-thin", env); P2.line(ts, m.map((x) => -(1 + 0.6 * x)), "s2 pl-dash pl-thin", env); }
      if (!cfg.fixed) note.set(NOTE[v]);
    }
    host.append(ui.row(seg, note));
    show(seg.get());
    return null;
  };

  /* 10. antenna length (quarter wavelength) against the size of familiar objects */
  W.antenna = function (host, cfg) {
    const C = App.canvas(host, App.BW, 280);
    const lo = -3, hi = 6, X0 = 60, X1 = App.BW - 60;
    const X = (m) => X0 + (Math.log10(m) - lo) / (hi - lo) * (X1 - X0);
    const y = 130;
    C.add(sv("line", { x1: X0, y1: y, x2: X1, y2: y, class: "pl-axis" }));
    [[-3, "1 mm"], [-1, "10 cm"], [1, "10 m"], [3, "1 km"], [5, "100 km"]].forEach(([e, t]) => {
      const x = X(Math.pow(10, e));
      C.add(sv("line", { x1: x, y1: y - 8, x2: x, y2: y + 8, class: "pl-axis" }));
      C.label(x, y + 12, t, "t", "tick");
    });
    const objs = [[0.15, "phone", 0], [1.7, "person", 1], [105, "football field", 0], [8849, "Mount Everest", 1], [147000, "Bangkok to Pattaya", 0]];
    objs.forEach(([m, t, row]) => {
      const x = X(m);
      C.add(sv("circle", { cx: x, cy: y, r: 7, class: "fd" }));
      C.label(x, row ? 236 : 192, t, "t", "dim");
    });
    const mark = C.add(sv("path", { d: "", class: "f2" }));
    const ml = C.label(0, 0, "", "b");
    const read = ui.read("");
    const sl = ui.slider("$f$ =", { min: 2, max: 10, step: 0.01, value: Math.log10(cfg.f || 1e8), fmt: (v) => App.fmtHz(Math.pow(10, v)), w: 420 }, () => draw());
    function draw() {
      const f = Math.pow(10, sl.get()), lam = D.C / f, q = lam / 4, x = X(q);
      mark.setAttribute("d", "M" + x + "," + (y - 6) + " l-14,-26 h28 z");
      ml.style.left = Math.max(110, Math.min(App.BW - 110, x)) + "px"; ml.style.top = (y - 36) + "px";
      ml.innerHTML = App.rich("$\\lambda/4$ = " + App.fmtLen(q));
      read.set("$\\lambda = c/f$ = " + App.fmtLen(lam));
    }
    host.append(ui.row(sl, read));
    draw();
    return null;
  };

  /* 10b. a quarter-wave antenna and the wave it sends, drawn to scale next to an object of known
     size. The antenna always has the same height in pixels (it is always lambda/4); the object
     shows how large lambda/4 really is. */
  const ANT = {
    am: { f: 1e6, name: "AM radio", m: 60, obj: "building", lab: "a 20-storey building, 60 m", short: "building, 60 m" },
    fm: { f: 1e8, name: "FM radio", m: 1.7, obj: "person", lab: "a person, 1.7 m", short: "person, 1.7 m" },
    mob: { f: 9e8, name: "Mobile phone", m: 0.15, obj: "phone", lab: "a phone, 15 cm", short: "phone, 15 cm" },
    wifi: { f: 2.4e9, name: "Wi-Fi", m: 0.026, obj: "coin", lab: "a 10-baht coin, 26 mm", short: "coin, 26 mm" },
  };
  function antScene(host, key, o) {
    const p = ANT[key], lam = D.C / p.f, k = o.L / (lam / 4);   // pixels per metre
    const C = App.canvas(host, o.w, o.h);
    const g = o.h - o.bottom, ax = o.ax;
    C.add(sv("line", { x1: 0, y1: g, x2: o.w, y2: g, class: "bd-wire" }));
    // the object, standing on the ground at the right
    const hp = p.m * k, ox = o.w - o.objW;
    if (p.obj === "building") {
      const bw = Math.max(40, hp * 0.45), bx = ox + (o.objW - bw) / 2;
      C.add(sv("rect", { x: bx, y: g - hp, width: bw, height: hp, class: "bd-box" }));
      for (let y = g - hp + 8; y < g - 10; y += 12) C.add(sv("line", { x1: bx + 8, y1: y, x2: bx + bw - 8, y2: y, class: "pl-line sd pl-thin", style: "stroke-dasharray:6 6" }));
    } else if (p.obj === "person") {
      const cx = ox + o.objW / 2, u = hp / 8;   // head = 1/8 of the height
      C.add(sv("circle", { cx, cy: g - hp + u / 2, r: u / 2, class: "fd" }));
      C.add(sv("path", { d: "M" + cx + "," + (g - hp + u * 1.1) + " V" + (g - u * 3.8) + " M" + (cx - u * 1.2) + "," + (g - hp + u * 3.2) + " L" + cx + "," + (g - hp + u * 1.8) + " L" + (cx + u * 1.2) + "," + (g - hp + u * 3.2) + " M" + (cx - u * 0.8) + "," + g + " L" + cx + "," + (g - u * 3.8) + " L" + (cx + u * 0.8) + "," + g, class: "pl-line sd", style: "stroke-width:" + Math.max(4, u * 0.45) + ";stroke-linecap:round;stroke-linejoin:round;fill:none" }));
    } else if (p.obj === "phone") {
      const pw = hp * 0.47, px = ox + (o.objW - pw) / 2;
      C.add(sv("rect", { x: px, y: g - hp, width: pw, height: hp, rx: pw * 0.15, class: "bd-box" }));
      C.add(sv("rect", { x: px + pw * 0.1, y: g - hp + hp * 0.08, width: pw * 0.8, height: hp * 0.8, rx: 4, class: "f1", style: "opacity:.18" }));
    } else {
      C.add(sv("circle", { cx: ox + o.objW / 2, cy: g - hp / 2, r: hp / 2, class: "f2", style: "opacity:.3" }));
      C.add(sv("circle", { cx: ox + o.objW / 2, cy: g - hp / 2, r: hp / 2, class: "pl-line s2 pl-thin", style: "fill:none" }));
    }
    C.label(o.w, g + 6, o.small ? p.short : p.lab, "tr", "dim");
    // the wave that leaves the antenna: one wavelength is 4 antenna heights
    const yc = g - o.L / 2, A = o.L * 0.42, lpx = 4 * o.L, x0 = ax + 12, x1 = ox - 24;
    const wave = C.add(sv("path", { d: "", class: "pl-line s1 pl-thin" }));
    const draw = (ph) => {
      let d = "";
      for (let x = x0; x <= x1; x += 2) d += (d ? "L" : "M") + x + "," + (yc - A * Math.sin(TAU * (x - x0) / lpx - ph)).toFixed(1);
      wave.setAttribute("d", d);
    };
    // the antenna on its feed point
    C.add(sv("line", { x1: ax, y1: g, x2: ax, y2: g - o.L, class: "pl-line s2", style: "stroke-width:8;stroke-linecap:round" }));
    C.add(sv("path", { d: "M" + (ax - 10) + "," + g + " l10,-14 l10,14 z", class: "f2" }));
    if (o.small) {
      C.label(0, 0, "<b>" + p.name + ", " + App.fmtHz(p.f) + "</b>: $\\lambda/4$ = " + App.fmtLen(lam / 4), "tl");
    } else {
      C.label(ax - 18, g - o.L / 2, "$\\lambda/4$ = " + App.fmtLen(lam / 4), "r");
      const by = yc - A - 26;
      C.add(sv("path", { d: "M" + x0 + "," + (by + 8) + " V" + by + " H" + (x0 + lpx) + " V" + (by + 8), class: "pl-line sd pl-thin", style: "fill:none" }));
      C.label(x0 + lpx / 2, by - 4, "$\\lambda$ = " + App.fmtLen(lam), "b");
    }
    draw(0);
    return draw;
  }
  W.antennaWave = function (host, cfg) {
    const keys = cfg.all ? ["am", "fm", "mob", "wifi"] : [cfg.start || "fm"];
    let draws;
    if (cfg.all) {
      const grid = h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px 40px" } });
      host.appendChild(grid);
      grid.style.gap = "8px 40px";
      draws = keys.map((k) => { const cell = h("div"); grid.appendChild(cell); return antScene(cell, k, { w: (App.BW - 40) / 2, h: 204, L: 56, bottom: 40, ax: 60, objW: 110, small: true }); });
    } else {
      draws = [antScene(host, keys[0], { w: App.BW, h: 400, L: 110, bottom: 48, ax: 250, objW: 150 })];
    }
    const loop = App.anim.loop((t) => draws.forEach((d) => d(TAU * 0.6 * t)));
    return { onShow: () => loop.start(), onHide: () => loop.stop() };
  };

  /* 11. frequency assignment: stations side by side; a band-pass filter selects one */
  W.fdmBands = function (host, cfg) {
    const P = App.plot(host, { w: App.BW, h: 330, x: [0, 10], y: [0, 1.5], xticks: [[2, "$f_1$"], [4, "$f_2$"], [6, "$f_3$"], [8, "$f_4$"]], yticks: [], xlabel: "$f$", pad: { l: 30, r: 24, t: 54, b: 44 }, grid: false, yaxisLine: false });
    const cols = ["1", "2", "3", "4"];
    [2, 4, 6, 8].forEach((fc, i) => {
      P.area([fc - 0.7, fc - 0.55, fc + 0.55, fc + 0.7], [0, 0.8, 0.8, 0], "f" + cols[i]);
      P.line([fc - 0.7, fc - 0.55, fc + 0.55, fc + 0.7], [0, 0.8, 0.8, 0], "s" + cols[i]);
      P.label(fc, 0.8, "station " + (i + 1), "b");
    });
    const g = P.layer();
    const seg = ui.seg([[1, "1"], [2, "2"], [3, "3"], [4, "4"]], cfg.start || 2, (v) => show(v));
    const note = ui.read("");
    function show(k) {
      P.clear(g);
      const fc = 2 * k;
      P.line([fc - 0.9, fc - 0.9, fc + 0.9, fc + 0.9], [0, 1.15, 1.15, 0], "s5 pl-dash", g);
      note.set("Dashed: the band-pass filter at $f_" + k + "$.");
    }
    host.append(App.isStatic || cfg.fixed ? ui.row(note) : ui.row(h("span", null, "Tune the receiver to station"), seg, note));
    show(seg.get());
    return null;
  };

  /* 12. the radio spectrum: ITU bands on a log axis */
  App.BANDS = [
    ["VLF", 3e3, "ground wave", "navigation, submarine communication"],
    ["LF", 3e4, "ground wave", "navigation beacons, time signals"],
    ["MF", 3e5, "ground wave", "AM radio broadcast"],
    ["HF", 3e6, "sky wave (ionosphere)", "shortwave radio, amateur radio"],
    ["VHF", 3e7, "line of sight", "FM radio, aircraft radio"],
    ["UHF", 3e8, "line of sight", "TV, mobile phones, Wi-Fi 2.4 GHz, GPS"],
    ["SHF", 3e9, "line of sight", "microwave links, satellite, Wi-Fi 5 GHz, radar"],
    ["EHF", 3e10, "line of sight", "5G millimeter wave, radar, radio astronomy"],
  ];
  W.spectrumBar = function (host, cfg) {
    const C = App.canvas(host, App.BW, 210);
    const X0 = 60, X1 = App.BW - 74, lo = Math.log10(3e3), hi = Math.log10(3e11);
    const X = (f) => X0 + (Math.log10(f) - lo) / (hi - lo) * (X1 - X0);
    const fills = ["f4", "f5", "f2", "f3", "f1", "f4", "f5", "f2"];
    const rects = App.BANDS.map((b, i) => {
      const x0 = X(b[1]), x1 = X(b[1] * 10);
      const r = C.add(sv("rect", { x: x0, y: 60, width: x1 - x0, height: 70, class: fills[i], style: "opacity:.28" }));
      C.add(sv("line", { x1: x0, y1: 60, x2: x0, y2: 140, class: "pl-axis" }));
      C.label((x0 + x1) / 2, 95, b[0], "c");
      return r;
    });
    C.add(sv("line", { x1: X1, y1: 60, x2: X1, y2: 140, class: "pl-axis" }));
    ["3 kHz", "", "300 kHz", "", "30 MHz", "", "3 GHz", "", "300 GHz"].forEach((t, i) => { if (t) C.label(X(3e3 * Math.pow(10, i)), 146, t, "t", "tick"); });
    const mark = C.add(sv("path", { d: "", class: "f2" }));
    const read1 = ui.read(""), read2 = ui.read("");
    const sl = ui.slider("$f$ =", { min: lo + 0.001, max: hi - 0.001, step: 0.005, value: Math.log10(cfg.f || 1e8), fmt: (v) => App.fmtHz(Math.pow(10, v)), w: 300 }, () => draw());
    function draw() {
      const f = Math.pow(10, sl.get());
      const k = Math.max(0, Math.min(7, Math.floor(Math.log10(f / 3e3))));
      const b = App.BANDS[k], x = X(f);
      mark.setAttribute("d", "M" + x + ",56 l-13,-30 h26 z");
      rects.forEach((r, i) => (r.style.opacity = i === k ? 0.6 : 0.22));
      read1.set("$\\lambda$ = " + App.fmtLen(D.C / f) + " · band <b>" + b[0] + "</b> · " + b[2]);
      read2.set("Uses: " + b[3]);
    }
    host.append(ui.row(sl, read1), h("div", { class: "w-ctrl" }, read2.el));
    draw();
    return null;
  };
})();
