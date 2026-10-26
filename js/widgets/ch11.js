/* ============================================================
   widgets/ch11.js - Chapter 11: Digital Modulation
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
  const clickable = (n, f) => { n.style.pointerEvents = "auto"; n.style.cursor = "pointer"; n.addEventListener("click", f); return n; };

  /* constellations with Gray-coded labels [bits, I, Q]. PSK points lie on the radius sqrt(10), so every
     method has the average symbol energy Es = 10 of 16-QAM with the levels -3, -1, 1, 3. */
  const GRAY4 = { "00": -3, "01": -1, "11": 1, "10": 3 };
  const R10 = Math.sqrt(10);
  const CONST = {
    bpsk: { k: 1, name: "BPSK", pts: [["1", R10, 0], ["0", -R10, 0]] },
    qpsk: { k: 2, name: "QPSK", pts: ["11", "01", "00", "10"].map((b, i) => [b, R10 * Math.cos(TAU * (2 * i + 1) / 8), R10 * Math.sin(TAU * (2 * i + 1) / 8)]) },
    "8psk": { k: 3, name: "8-PSK", pts: ["000", "001", "011", "010", "110", "111", "101", "100"].map((b, i) => [b, R10 * Math.cos(TAU * (2 * i + 1) / 16), R10 * Math.sin(TAU * (2 * i + 1) / 16)]) },
    "16qam": { k: 4, name: "16-QAM", pts: [] },
  };
  Object.keys(GRAY4).forEach((a) => Object.keys(GRAY4).forEach((b) => CONST["16qam"].pts.push([a + b, GRAY4[a], GRAY4[b]])));
  const MODES = [["bpsk", "BPSK"], ["qpsk", "QPSK"], ["8psk", "8-PSK"], ["16qam", "16-QAM"]];

  // bit error rate against x = Eb/N0 (a ratio): exact for BPSK, DPSK and FSK, Gray-code approximation for M-QAM
  const qamB = (M) => { const k = Math.log2(M); return (x) => 4 / k * (1 - 1 / Math.sqrt(M)) * D.Q(Math.sqrt(3 * k * x / (M - 1))); };
  const BER = {
    bpsk: (x) => D.Q(Math.sqrt(2 * x)), qam16: qamB(16), qam64: qamB(64), qam256: qamB(256),
    dpsk: (x) => 0.5 * Math.exp(-x), fsk: (x) => D.Q(Math.sqrt(x)), ncfsk: (x) => 0.5 * Math.exp(-x / 2),
  };
  // Eb/N0 in dB that gives the bit error rate p
  const need = (f, p) => { let lo = -5, hi = 40; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(undb(m)) > p) lo = m; else hi = m; } return lo; };

  /* 1. the same bits grouped into symbols of k bits; each symbol is one of M = 2^k levels */
  W.bitsSymbols = function (host, cfg) {
    const bits = (cfg.bits || "101101001110").split("").map(Number), nb = bits.length;
    const X0 = 160, BWd = 80, Y0 = 24, Yv = 82, mid = 216, amp = 92;
    const C = App.canvas(host, App.BW, 320);
    C.label(0, Y0, "bits", "l"); C.label(0, Yv, "symbol", "l"); C.label(0, mid, "signal", "l");
    const g = C.add(sv("g")), wave = C.add(sv("path", { class: "pl-line s1" })), labs = [];
    const bl = bits.map((b, j) => {
      const n = clickable(C.label(X0 + (j + 0.5) * BWd, Y0, "", "c"), () => { bits[j] ^= 1; draw(); });
      n.style.fontWeight = "700";
      return n;
    });
    const read = ui.read("");
    const seg = ui.seg([[1, "1 bit"], [2, "2 bits"], [3, "3 bits"], [4, "4 bits"]], cfg.k || 2, () => draw());
    function draw() {
      const k = seg.get(), M = 1 << k, ns = nb / k, lev = (v) => mid - amp * (2 * v - (M - 1)) / (M - 1);
      g.replaceChildren(); labs.splice(0).forEach((n) => n.remove());
      bl.forEach((n, j) => (n.textContent = bits[j]));
      for (let v = 0; v < M; v++) g.appendChild(sv("line", { x1: X0, y1: lev(v), x2: X0 + nb * BWd, y2: lev(v), class: "pl-grid" }));
      let d = "";
      for (let s = 0; s < ns; s++) {
        const x0 = X0 + s * k * BWd, x1 = x0 + k * BWd;
        let v = 0;
        for (let j = 0; j < k; j++) v = 2 * v + bits[s * k + j];
        g.appendChild(sv("rect", { x: x0 + 5, y: Y0 - 20, width: k * BWd - 10, height: 40, rx: 10, class: "pl-box" }));
        g.appendChild(sv("line", { x1: x0, y1: mid - amp - 16, x2: x0, y2: mid + amp + 16, class: "pl-grid" }));
        labs.push(C.label((x0 + x1) / 2, Yv, String(v), "c", "c1"));
        d += (s ? "V" + lev(v) : "M" + x0 + "," + lev(v)) + "H" + x1;
      }
      g.appendChild(sv("line", { x1: X0 + nb * BWd, y1: mid - amp - 16, x2: X0 + nb * BWd, y2: mid + amp + 16, class: "pl-grid" }));
      wave.setAttribute("d", d);
      read.set("$M$ = " + M + " values, " + (k === 1 ? "$T_s = T_b$, $R_s = R_b$" : "$T_s = " + k + "T_b$, $R_s = R_b/" + k + "$"));
    }
    host.appendChild(ui.row(seg, read));
    draw();
    return null;
  };

  /* 2. one bit stream sent with ASK, FSK and BPSK (click a bit to change it) */
  W.keying = function (host, cfg) {
    const bits = (cfg.bits || "10110010").split("").map(Number), nb = bits.length;
    const X0 = 160, BWd = 120, top = 46, LH = 96, Am = 34, fc = 2, f1 = 3, f0 = 1;
    const C = App.canvas(host, App.BW, top + 4 * LH);
    const ROWS = ["data", "ASK", "FSK", "BPSK"];
    for (let k = 0; k <= nb; k++) C.add(sv("line", { x1: X0 + k * BWd, y1: top, x2: X0 + k * BWd, y2: top + 4 * LH, class: "pl-grid" }));
    const paths = ROWS.map((name, i) => {
      const mid = top + i * LH + LH / 2;
      C.add(sv("line", { x1: X0, y1: mid, x2: X0 + nb * BWd, y2: mid, class: "pl-grid" }));
      C.label(0, mid, name, "l", "c" + (i + 1));
      return C.add(sv("path", { class: "pl-line s" + (i + 1) + (i ? " pl-thin" : "") }));
    });
    const labs = bits.map((b, k) => {
      const n = clickable(C.label(X0 + (k + 0.5) * BWd, top / 2, "", "c"), () => { bits[k] ^= 1; draw(); });
      n.style.fontWeight = "700";
      return n;
    });
    function draw() {
      const mids = ROWS.map((r, i) => top + i * LH + LH / 2);
      let d = "";
      bits.forEach((b, k) => { const y = mids[0] - Am * (b ? 1 : -1); d += (k ? "V" + y : "M" + X0 + "," + y) + "H" + (X0 + (k + 1) * BWd); });
      paths[0].setAttribute("d", d);
      const da = [], df = [], dp = [];
      let ph = 0;
      for (let px = 0; px <= nb * BWd; px++) {
        const t = px / BWd, b = bits[Math.min(nb - 1, Math.floor(t))], x = (X0 + px).toFixed(1);
        const c = Math.cos(TAU * fc * t);
        da.push(x + "," + (mids[1] - Am * (b ? c : 0)).toFixed(1));
        df.push(x + "," + (mids[2] - Am * Math.cos(ph)).toFixed(1));
        dp.push(x + "," + (mids[3] - Am * (b ? c : -c)).toFixed(1));
        ph += TAU * (b ? f1 : f0) / BWd;   // continuous phase
      }
      paths[1].setAttribute("d", "M" + da.join("L"));
      paths[2].setAttribute("d", "M" + df.join("L"));
      paths[3].setAttribute("d", "M" + dp.join("L"));
      labs.forEach((n, k) => (n.textContent = bits[k]));
    }
    draw();
    return null;
  };

  /* 3. power spectral density of ASK, BPSK and FSK with rectangular pulses */
  W.keySpec = function (host, cfg) {
    const F = 5;
    const P = App.plot(host, { w: App.BW, h: 300, x: [-F, F], y: [0, 1.5], xticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], yticks: [], yaxisLine: false, grid: false, xlabel: "$(f - f_c)/R_b$", pad: { l: 40, r: 60, t: 10, b: 44 } });
    const g = P.layer(), labs = [];
    const read = ui.read("");
    const seg = ui.seg([["ask", "ASK"], ["bpsk", "BPSK"], ["fsk", "FSK"]], cfg.mode || "bpsk", () => draw());
    const sD = ui.slider("$|f_1 - f_0|$ =", { min: 1, max: 4, step: 0.5, value: cfg.df || 2, digits: 1, unit: "$R_b$", w: 200 }, () => draw());
    const s2 = (x) => { const s = D.sinc(x); return s * s; };
    function draw() {
      const m = seg.get(), d = sD.get(), xs = D.linspace(-F, F, 1001);
      sD.el.style.visibility = m === "fsk" ? "visible" : "hidden";
      P.clear(g); labs.splice(0).forEach((n) => n.remove());
      // FSK is two OOK signals, at f0 and at f1; each OOK signal has a carrier line
      const cs = m === "fsk" ? [-d / 2, d / 2] : [0];
      let ys = xs.map((x) => cs.reduce((a, c) => a + s2(x - c), 0));
      const mx = Math.max(...ys);
      ys = ys.map((y) => y / mx);
      P.area(xs, ys, "f1", 0, g); P.line(xs, ys, "s1", g);
      if (m !== "bpsk") P.stems(cs, cs.map(() => 1.12), "2", { arrow: true }, g);
      const lo = cs[0] - 1, hi = cs[cs.length - 1] + 1, yb = 1.26;
      P.seg(lo, 0, lo, yb, "sd pl-thin pl-dash", g); P.seg(hi, 0, hi, yb, "sd pl-thin pl-dash", g);
      P.seg(lo, yb, hi, yb, "sx pl-thin", g);
      labs.push(P.label((lo + hi) / 2, yb + 0.02, "$B_T$", "b"));
      read.set(m === "fsk" ? "$B_T \\approx |f_1 - f_0| + 2R_b$ = <b>" + num(d + 2, 1) + "$R_b$</b>"
        : "$B_T = 2R_b$. " + (m === "ask" ? "Half of the power is in the carrier line." : "There is no carrier line."));
    }
    host.append(ui.row(seg, sD), ui.row(read));
    draw();
    return null;
  };

  /* 4. a constellation point and the carrier of that symbol: amplitude A and phase phi */
  W.iqPoint = function (host, cfg) {
    const L = 4.6, row = pair(host);
    const tk = [[-3, "−3"], [-1, "−1"], [1, "1"], [3, "3"]];
    const C = App.plot(row, { w: 380, h: 380, x: [-L, L], y: [-L, L], xticks: tk, yticks: tk, grid: false, xaxis: "zero", yaxis: "zero", xlabel: "$I$", ylabel: "$Q$", pad: { l: 56, r: 20, t: 38, b: 38 } });
    const P = App.plot(row, { w: App.BW - 396, h: 380, x: [0, 1], y: [-4.8, 4.8], xticks: [[0, "0"], [1, "$T_s$"]], yticks: [], yaxisLine: false, xaxis: "zero", grid: false, xlabel: "$t$", pad: { l: 30, r: 60, t: 14, b: 44 } });
    const gC = C.layer(), gP = P.layer(), labs = [];
    const ts = D.linspace(0, 1, 601), fc = 3;
    P.line(ts, ts.map((t) => Math.cos(TAU * fc * t)), "sd pl-thin pl-dash");
    const wave = P.line([], [], "s1");
    const read = ui.read("");
    let pick = cfg.pick || null;
    const seg = ui.seg(MODES, cfg.mode || "16qam", () => { pick = null; draw(); });
    function draw() {
      const m = CONST[seg.get()];
      if (!pick || !m.pts.some((p) => p[0] === pick)) pick = m.pts[0][0];
      gC.replaceChildren(); P.clear(gP); labs.splice(0).forEach((n) => n.remove());
      const [, I, Q] = m.pts.find((p) => p[0] === pick), A = Math.hypot(I, Q), phi = Math.atan2(Q, I);
      C.seg(0, 0, I, Q, "s2 pl-thin", gC);
      m.pts.forEach(([b, x, y]) => {
        const on = b === pick, dot = C.dot(x, y, on ? "f2 s2" : "f1 s1", on ? 11 : 8, gC);
        dot.style.cursor = "pointer";
        dot.addEventListener("click", () => { pick = b; draw(); });
        if (m.k < 4) {
          // bit labels outside the circle (above the points for BPSK)
          const a = Math.atan2(y, x), lx = m.k === 1 ? x : x + 1.05 * Math.cos(a), ly = m.k === 1 ? y + 0.95 : y + 1.05 * Math.sin(a);
          labs.push(C.label(lx, ly, b, "c", on ? "c2" : ""));
        }
      });
      P.set(wave, ts, ts.map((t) => I * Math.cos(TAU * fc * t) - Q * Math.sin(TAU * fc * t)));
      P.hline(A, "s2 pl-dash", gP); P.hline(-A, "s2 pl-dash", gP);
      labs.push(P.label(1, A, "$A$", "l", "c2"));
      read.set("<b>" + pick + "</b>: $(I, Q)$ = (" + num(I) + ", " + num(Q) + "), $A$ = " + fix(A, 2) + ", $\\phi$ = " + fix(phi * 180 / Math.PI, 1) + "°");
    }
    host.appendChild(ui.row(seg, read));
    draw();
    return null;
  };

  /* 5. coherent BPSK detection: received signal, product with the carrier, integrate and dump */
  W.corrDetect = function (host, cfg) {
    const bits = (cfg.bits || "10110100").split("").map(Number), nb = bits.length, spb = 64, NS = nb * spb, fc = 3;
    // white noise limited to the receiver band fc - 2Rb .. fc + 2Rb, scaled to unit power
    const re = gaussian(NS, cfg.seed || 7), im = new Array(NS).fill(0);
    D.fft(re, im);
    for (let k = 0; k < NS; k++) { const f = Math.abs(k < NS / 2 ? k : k - NS) / nb; if (f < fc - 2 || f > fc + 2) { re[k] = 0; im[k] = 0; } }
    D.fft(re, im, true);
    const pw = Math.sqrt(re.reduce((a, v) => a + v * v, 0) / NS), nz = re.map((v) => v / pw);
    const car = Array.from({ length: NS }, (_, i) => Math.cos(TAU * fc * (i + 0.5) / spb));
    const xs = Array.from({ length: NS }, (_, i) => (i + 0.5) / spb);
    const ticks = Array.from({ length: nb + 1 }, (_, k) => [k, ""]);
    const mk = (hh, y, pad, name) => {
      const P = App.plot(host, { w: App.BW, h: hh, x: [0, nb], y: [-y, y], xticks: ticks, yticks: [], yaxisLine: false, xaxis: "zero", grid: true, pad: Object.assign({ l: 150, r: 30 }, pad) });
      P.labelPx(140, P.Y(0), name, "r");
      return P;
    };
    const A = mk(136, 3.2, { t: 40, b: 4 }, "$r(t)$"), B = mk(86, 2.5, { t: 4, b: 4 }, "product"), Cp = mk(136, 2, { t: 6, b: 40 }, "integrator");
    A.labelPx(140, 20, "sent", "r", "dim"); Cp.labelPx(140, 136 - 20, "decided", "r", "dim");
    bits.forEach((b, k) => A.labelPx(A.X(k + 0.5), 2, String(b), "t"));
    const wr = A.line([], [], "s1 pl-thin"), wp = B.line([], [], "s3 pl-thin"), wi = Cp.line([], [], "s4");
    const gC = Cp.layer(), labs = [];
    const read = ui.read("");
    const sE = ui.slider("$E_b/N_0$ =", { min: -2, max: 14, step: 1, value: cfg.eb == null ? 6 : cfg.eb, digits: 0, unit: "dB", w: 300 }, () => draw());
    function draw() {
      const s = Math.sqrt(2 / undb(sE.get()));
      const r = xs.map((x, i) => (bits[Math.floor(i / spb)] ? 1 : -1) * car[i] + s * nz[i]);
      const p = r.map((v, i) => v * car[i]);
      // integrate over each bit, normalized so that the output is +1 or -1 without noise
      const ix = [], iy = [], z = [];
      let acc = 0;
      p.forEach((v, i) => {
        if (i % spb === 0) { acc = 0; ix.push(i / spb, i / spb); iy.push(null, 0); }
        acc += v / (spb / 2);
        ix.push((i + 1) / spb); iy.push(acc);
        if ((i + 1) % spb === 0) z.push(acc);
      });
      A.set(wr, xs, r.map((v) => clamp(v, 3.1)));
      B.set(wp, xs, p.map((v) => clamp(v, 2.45)));
      Cp.set(wi, ix, iy.map((v) => (v == null ? null : clamp(v, 1.95))));
      Cp.clear(gC); labs.splice(0).forEach((n) => n.remove());
      let err = 0;
      z.forEach((v, k) => {
        const dec = v > 0 ? 1 : 0, bad = dec !== bits[k];
        if (bad) err++;
        Cp.dot(k + 1, clamp(v, 1.95), bad ? "f2 s2" : "f4 s4", 7, gC);
        const n = Cp.labelPx(Cp.X(k + 0.5), 136 - 2, String(dec), "b", bad ? "c2" : "");
        if (bad) n.style.fontWeight = "700";
        labs.push(n);
      });
      read.set("bit errors: <b>" + err + "</b> of " + nb);
    }
    host.appendChild(ui.row(sE, read));
    draw();
    return null;
  };

  /* 6. received constellation points with Gaussian noise, decision boundaries and symbol errors */
  W.constNoise = function (host, cfg) {
    const N = 1000, L = 5.6, rn = D.rng(41), sym = Array.from({ length: N }, () => rn()), nI = gaussian(N, 53), nQ = gaussian(N, 59);
    const row = pair(host);
    const P = App.plot(row, { w: 400, h: 400, x: [-L, L], y: [-L, L], xticks: [], yticks: [], grid: false, xaxis: "zero", yaxis: "zero", xlabel: "$I$", ylabel: "$Q$", pad: { l: 16, r: 26, t: 26, b: 16 } });
    const g = P.layer();
    const side = h("div", { style: { display: "flex", flexDirection: "column", justifyContent: "center", gap: "20px" } });
    row.appendChild(side);
    const r1 = ui.read(""), r2 = ui.read(""), r3 = ui.read("");
    const seg = ui.seg(MODES, cfg.mode || "16qam", () => draw());
    const sE = ui.slider("$E_b/N_0$ =", { min: 0, max: 20, step: 1, value: cfg.eb == null ? 10 : cfg.eb, digits: 0, unit: "dB", w: 300 }, () => draw());
    const pct = (p) => { const v = 100 * p; return (v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v >= 0.1 ? v.toFixed(2) : v.toFixed(3)) + " %"; };
    // symbol error rate against Es/N0 (a ratio)
    const SER = {
      bpsk: (e) => D.Q(Math.sqrt(2 * e)),
      qpsk: (e) => { const p = D.Q(Math.sqrt(e)); return 1 - (1 - p) * (1 - p); },
      "8psk": (e) => 2 * D.Q(Math.sqrt(2 * e) * Math.sin(Math.PI / 8)),
      "16qam": (e) => { const p = 1.5 * D.Q(Math.sqrt(e / 5)); return 1 - (1 - p) * (1 - p); },
    };
    function draw() {
      const key = seg.get(), m = CONST[key], k = m.k, M = m.pts.length, es = k * undb(sE.get());
      const s = Math.sqrt(10 / (2 * es));   // noise rms on each axis; Es = 10
      P.clear(g);
      // decision boundaries
      const bd = { bpsk: [0], qpsk: [0, 90], "8psk": [0, 45, 90, 135], "16qam": [] }[key];
      bd.forEach((a) => { const c = Math.cos(a * Math.PI / 180), sn = Math.sin(a * Math.PI / 180), t = L / Math.max(Math.abs(c), Math.abs(sn)); P.seg(-t * sn, t * c, t * sn, -t * c, "sd pl-thin pl-dash", g); });
      if (key === "16qam") [-2, 0, 2].forEach((v) => { P.seg(v, -L, v, L, "sd pl-thin pl-dash", g); P.seg(-L, v, L, v, "sd pl-thin pl-dash", g); });
      let ok = "", bad = "", err = 0;
      for (let i = 0; i < N; i++) {
        const p = m.pts[Math.floor(sym[i] * M)], x = p[1] + s * nI[i], y = p[2] + s * nQ[i];
        let best = p, bdd = Infinity;
        m.pts.forEach((q) => { const dd = (q[1] - x) * (q[1] - x) + (q[2] - y) * (q[2] - y); if (dd < bdd) { bdd = dd; best = q; } });
        const c = "M" + (P.X(clamp(x, L - 0.1)) - 3).toFixed(1) + "," + P.Y(clamp(y, L - 0.1)).toFixed(1) + "a3,3 0 1,0 6,0a3,3 0 1,0 -6,0";
        if (best !== p) { err++; bad += c; } else ok += c;
      }
      g.appendChild(sv("path", { d: ok, class: "f1" })).style.fillOpacity = 0.45;
      g.appendChild(sv("path", { d: bad, class: "f2" }));
      m.pts.forEach((q) => { P.dot(q[1], q[2], "sx", 6, g).style.fill = "var(--axis)"; });
      r1.set("$E_s/N_0 = kE_b/N_0$ = " + fix(db(es), 1) + " dB");
      const ps = SER[key](es);
      r2.set("symbol errors: <b>" + err + "</b> of " + N + (err ? " (" + pct(err / N) + ")" : ""));
      r3.set("theory: $P_s$ " + (ps < 1e-5 ? "< 0.001 %" : "= " + pct(ps)));
    }
    side.append(ui.row(seg), ui.row(sE), ui.row(r1), ui.row(r2), ui.row(r3));
    draw();
    return null;
  };

  /* 7. raised-cosine pulses: the spectrum for the roll-off alpha, and pulses with no ISI at the sampling instants */
  W.raisedCos = function (host, cfg) {
    const T = App.plot(host, { w: App.BW, h: 150, x: [-1.15, 1.15], y: [0, 1.3], xticks: [[-1, "$-R_s$"], [-0.5, "$-R_s/2$"], [0, "0"], [0.5, "$R_s/2$"], [1, "$R_s$"]], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$", pad: { l: 150, r: 150, t: 10, b: 44 } });
    T.labelPx(140, T.Y(0.5), "spectrum", "r");
    T.line([-0.5, -0.5, 0.5, 0.5], [0, 1, 1, 0], "sd pl-thin pl-dash");
    const B = App.plot(host, { w: App.BW, h: 200, x: [-1.5, 8.5], y: [-1.9, 1.9], xticks: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [k, ""]), yticks: [], yaxisLine: false, xaxis: "zero", grid: true, xlabel: "$t$", pad: { l: 150, r: 40, t: 8, b: 8 } });
    B.labelPx(140, B.Y(0), "pulses", "r");
    const gT = T.layer(), gB = B.layer();
    const a8 = cfg.symbols || [1, 1, -1, 1, -1, -1, 1, -1];
    const read = ui.read("");
    const sA = ui.slider("$\\alpha$ =", { min: 0, max: 1, step: 0.05, value: cfg.a == null ? 0.35 : cfg.a, digits: 2, w: 220 }, () => draw());
    // f in units of Rs, t in units of Ts
    const H = (f, a) => { const u = Math.abs(f), f1 = (1 - a) / 2; return u <= f1 ? 1 : u > (1 + a) / 2 ? 0 : 0.5 * (1 + Math.cos(Math.PI / a * (u - f1))); };
    const p = (t, a) => { const q = 2 * a * t; return Math.abs(Math.abs(q) - 1) < 1e-6 ? Math.PI / 4 * D.sinc(1 / (2 * a)) : D.sinc(t) * Math.cos(Math.PI * a * t) / (1 - q * q); };
    function draw() {
      const a = sA.get(), fs = D.linspace(-1.15, 1.15, 921), ts = D.linspace(-1.5, 8.5, 801);
      T.clear(gT); B.clear(gB);
      const Hs = fs.map((f) => H(f, a));
      T.area(fs, Hs, "f1", 0, gT); T.line(fs, Hs, "s1", gT);
      T.dot(-(1 + a) / 2, 0, "f2 s2", 7, gT); T.dot((1 + a) / 2, 0, "f2 s2", 7, gT);
      const sum = ts.map(() => 0);
      a8.forEach((v, k) => {
        const ys = ts.map((t) => v * p(t - k, a));
        ys.forEach((y, i) => (sum[i] += y));
        B.line(ts, ys, "sd pl-thin", gB);
      });
      B.line(ts, sum.map((v) => clamp(v, 1.85)), "s1", gB);
      a8.forEach((v, k) => B.dot(k, v, "f2 s2", 7, gB));
      read.set("$B = (1 + \\alpha)R_s/2$ = <b>" + num((1 + a) / 2, 3) + "$R_s$</b>, on a carrier $B_T$ = " + num(1 + a, 2) + "$R_s$");
    }
    host.appendChild(ui.row(sA, read));
    draw();
    return null;
  };

  /* 8. bit error rate against Eb/N0 (log scale); the segmented buttons double as the legend */
  W.berCurves = function (host, cfg) {
    const SETS = {
      mary: { x: 24, ticks: [0, 4, 8, 12, 16, 20, 24], c: [["bpsk", "BPSK, QPSK"], ["qam16", "16-QAM"], ["qam64", "64-QAM"], ["qam256", "256-QAM"]] },
      binary: { x: 16, ticks: [0, 2, 4, 6, 8, 10, 12, 14, 16], c: [["bpsk", "BPSK"], ["dpsk", "DPSK"], ["fsk", "coherent FSK"], ["ncfsk", "noncoherent FSK"]] },
    };
    const S = SETS[cfg.set || "mary"], X = S.x;
    const yt = [[0, "1"]].concat([1, 2, 3, 4, 5, 6, 7].map((e) => [-e, "$10^{-" + e + "}$"]));
    const P = App.plot(host, { w: App.BW, h: 320, x: [0, X], y: [-7, 0], xticks: S.ticks, yticks: yt, grid: true, ylabel: "$P_b$", pad: { l: 100, r: 60, t: 30, b: 44 } });
    // the axis name sits at the lower left, where no curve passes
    P.labelPx(P.X(0) + 14, P.Y(-7) - 6, "$E_b/N_0$ (dB)", "bl");
    const xs = D.linspace(0, X, 481), g = P.layer();
    const curves = S.c.map(([key], i) => P.line(xs, xs.map((x) => { const y = Math.log10(BER[key](undb(x))); return y < -7.05 ? null : Math.min(0, y); }), "s" + (i + 1) + " pl-thin"));
    const read = ui.read("");
    const seg = ui.seg(S.c, cfg.mode || S.c[0][0], () => draw());
    Array.from(seg.el.children).forEach((b, i) => (b.style.boxShadow = "inset 0 -6px 0 var(--c" + (i + 1) + ")"));
    const sE = ui.slider("$E_b/N_0$ =", { min: 0, max: X, step: 0.1, value: cfg.eb == null ? 9.6 : cfg.eb, digits: 1, unit: "dB", w: 320 }, () => draw());
    function draw() {
      const key = seg.get(), i = S.c.findIndex((c) => c[0] === key), eb = sE.get(), pb = BER[key](undb(eb));
      curves.forEach((c, j) => c.setAttribute("class", "pl-line s" + (j + 1) + (j === i ? "" : " pl-thin")));
      P.clear(g);
      P.vline(eb, "sd pl-dash", g);
      if (Math.log10(pb) >= -7) P.dot(eb, Math.log10(pb), "f" + (i + 1) + " s" + (i + 1), 8, g);
      read.set(S.c[i][1] + " at " + fix(eb, 1) + " dB: $P_b$ = <b>" + sci(pb, 1) + "</b>");
    }
    host.append(ui.row(seg), ui.row(sE, read));
    draw();
    return null;
  };

  /* 9. adaptive modulation: the fastest uncoded method with Pb = 1e-6 at each SNR (B = Rs), and the Shannon limit */
  W.adaptive = function (host, cfg) {
    const X = 36;
    const MCS = [["BPSK", 1, "bpsk"], ["QPSK", 2, "bpsk"], ["16-QAM", 4, "qam16"], ["64-QAM", 6, "qam64"], ["256-QAM", 8, "qam256"]]
      .map(([n, k, f]) => [n, k, need(BER[f], 1e-6) + db(k)]);   // SNR = k Eb/N0 when B = Rs
    const P = App.plot(host, { w: App.BW, h: 320, x: [0, X], y: [0, 10], xticks: [0, 5, 10, 15, 20, 25, 30, 35], yticks: [0, 2, 4, 6, 8, 10], xlabel: "SNR (dB)", ylabel: "bit/s/Hz", pad: { l: 70, r: 60, t: 30, b: 44 } });
    const xs = D.linspace(0, X, 361);
    P.line(xs, xs.map((x) => { const c = Math.log2(1 + undb(x)); return c > 10.2 ? null : c; }), "s3 pl-dash");
    P.label(7.6, Math.log2(1 + undb(8)) + 0.2, "Shannon limit", "br", "c3");
    const sx = [0], sy = [0];
    MCS.forEach(([n, k, t]) => { sx.push(t, t); sy.push(sy[sy.length - 1], k); P.label(t + 0.08, k + 0.1, n, "bl", "c1"); });
    sx.push(X); sy.push(8);
    P.line(sx, sy, "s1");
    const g = P.layer();
    const read = ui.read("");
    const sS = ui.slider("SNR =", { min: 0, max: 35, step: 0.5, value: cfg.snr == null ? 18 : cfg.snr, digits: 1, unit: "dB", w: 300 }, () => draw());
    function draw() {
      const snr = sS.get(), best = MCS.filter((m) => m[2] <= snr).pop(), c = Math.log2(1 + undb(snr));
      P.clear(g);
      P.vline(snr, "sd pl-dash", g);
      P.dot(snr, c, "f3 s3", 7, g);
      P.dot(snr, best ? best[1] : 0, "f2 s2", 8, g);
      read.set((best ? "<b>" + best[0] + "</b>: " + best[1] + " bit/s/Hz" : "no method reaches $P_b = 10^{-6}$") + "; Shannon limit: " + fix(c, 1) + " bit/s/Hz");
    }
    host.append(ui.row(sS), ui.row(read));
    draw();
    return null;
  };
})();
