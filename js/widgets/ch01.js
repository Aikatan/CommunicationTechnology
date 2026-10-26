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
    C.label(547, 20, "noise, distortion, interference", "c", "dim");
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
  W.impair = function (host, cfg) {
    const bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 0];
    const N = 1000, T = bits.length;
    const ts = D.linspace(0, T, N);
    const ideal = ts.map((t) => (bits[Math.min(T - 1, Math.floor(t))] ? 1 : -1));
    const r = D.rng(11), noise = ts.map(() => D.gauss(r));
    const make = {
      ideal: () => ideal,
      atten: () => ideal.map((v) => 0.35 * v),
      dist: () => { let y = -1; const tau = 0.35, dt = T / N; return ideal.map((v) => (y += (v - y) * dt / tau)); },
      interf: () => ideal.map((v, i) => v + 0.45 * Math.sin(TAU * 2.6 * ts[i])),
      noise: () => ideal.map((v, i) => v + 0.32 * noise[i]),
    };
    const NOTE = {
      ideal: "The transmitted binary signal: +1 for a 1 and −1 for a 0.",
      atten: "<b>Attenuation</b>: the whole signal becomes smaller. An amplifier restores the size.",
      dist: "<b>Distortion</b>: the channel changes the shape. The edges become slow and round.",
      interf: "<b>Interference</b>: another signal (here a sine wave) adds to the message signal.",
      noise: "<b>Noise</b>: a random signal adds to the message signal. It cannot be removed completely.",
    };
    const P = App.plot(host, { w: App.BW, h: 360, x: [0, T], y: [-1.7, 1.7], xticks: [[0, "0"], [2, "2"], [4, "4"], [6, "6"], [8, "8"], [10, "10"]], yticks: [-1, 0, 1], xlabel: "bit", xaxis: "zero", pad: { l: 64, r: 24, t: 16, b: 44 } });
    P.line(ts, ideal, "sd pl-dash pl-thin");
    const path = P.line(ts, ideal, "s1");
    const note = ui.read("");
    const seg = ui.seg([["ideal", "Ideal"], ["atten", "Attenuation"], ["dist", "Distortion"], ["interf", "Interference"], ["noise", "Noise"]], cfg.start || "noise", (v) => show(v));
    function show(v) { P.set(path, ts, make[v]()); note.set(NOTE[v]); }
    host.append(ui.row(seg), h("div", { class: "as-note" }, note.el));
    show(seg.get());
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
    const P = App.plot(host, { w: App.BW, h: 380, x: [0, 12], y: [-0.4, 1.4], xticks: [0, 2, 4, 6, 8, 10, 12], yticks: [0, 1], xlabel: "$t$ (ms)", pad: { l: 64, r: 24, t: 16, b: 44 } });
    P.line(ts, x, "sd pl-dash pl-thin");
    const path = P.line(ts, x, "s1");
    const read = ui.read("");
    const sl = ui.slider("$B$ =", { min: 125, max: 3000, step: 125, value: cfg.B || 500, fmt: (v) => App.fmtHz(v), w: 340 }, (v) => draw(v));
    function draw(B) {
      const re = x.slice(), im = new Array(N).fill(0);
      D.fft(re, im);
      for (let k = 0; k < N; k++) { const f = (k <= N / 2 ? k : N - k) * fs / N; if (f > B) { re[k] = 0; im[k] = 0; } }
      D.fft(re, im, true);
      P.set(path, ts, re);
      read.set(B < 500 ? "$B < r/2$ = 500 Hz: <span class='bad'>the pulses run together</span>" : B < 1000 ? "$B \\ge r/2$ = 500 Hz: the bits can be read" : "$B \\ge r$ = 1000 Hz: the pulses keep their shape");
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
      note.set(NOTE[v]);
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
    host.append(ui.row(h("span", null, "Tune the receiver to station"), seg, note));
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
