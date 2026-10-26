/* ============================================================
   dsp.js - signal helpers for the widgets (browser: App.dsp; Node: module.exports,
   used by tools/test-dsp.mjs). Deterministic: random numbers come from a seeded generator.
   ============================================================ */
(function (root) {
  const D = {};
  const PI = Math.PI, TAU = 2 * Math.PI;

  D.linspace = (a, b, n) => { const o = new Array(n); for (let i = 0; i < n; i++) o[i] = a + (b - a) * i / (n - 1); return o; };
  D.map = (xs, f) => xs.map(f);
  D.deg = (d) => d * PI / 180;

  // A cos(2 pi f t + phase), phase in degrees
  D.tone = (t, A, f, phDeg) => A * Math.cos(TAU * f * t + D.deg(phDeg || 0));
  D.sinc = (x) => (Math.abs(x) < 1e-12 ? 1 : Math.sin(PI * x) / (PI * x));
  D.rect = (x) => (Math.abs(x) < 0.5 ? 1 : Math.abs(x) === 0.5 ? 0.5 : 0);
  D.tri = (x) => Math.max(0, 1 - Math.abs(x));
  D.step = (x) => (x >= 0 ? 1 : 0);
  D.square = (t, f, duty) => { const p = ((t * f) % 1 + 1) % 1; return p < (duty == null ? 0.5 : duty) ? 1 : -1; };

  /* ---- decibels ---- */
  D.db = (ratio) => 10 * Math.log10(ratio);
  D.undb = (db) => Math.pow(10, db / 10);
  D.dbm = (watts) => 10 * Math.log10(watts / 1e-3);
  D.fromDbm = (dbm) => 1e-3 * Math.pow(10, dbm / 10);

  /* ---- seeded random numbers ---- */
  D.rng = function (seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // one standard normal number (Box-Muller)
  D.gauss = function (r) { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };

  /* ---- FFT (radix 2, in place) ---- */
  D.fft = function (re, im, inverse) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (inverse ? 1 : -1) * TAU / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const ar = re[i + k], ai = im[i + k];
          const br = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
          const bi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
          re[i + k] = ar + br; im[i + k] = ai + bi;
          re[i + k + len / 2] = ar - br; im[i + k + len / 2] = ai - bi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
    if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  };
  // two-sided amplitude spectrum of real samples x (length 2^k) taken at rate fs:
  // returns { f: [...], mag: [...] } with f from -fs/2 to fs/2; a cosine of amplitude A gives A/2 at +-f
  D.spectrum = function (x, fs) {
    const n = x.length, re = x.slice(), im = new Array(n).fill(0);
    D.fft(re, im);
    const f = [], mag = [];
    for (let k = -n / 2; k < n / 2; k++) {
      const j = (k + n) % n;
      f.push(k * fs / n);
      mag.push(Math.hypot(re[j], im[j]) / n);
    }
    return { f, mag };
  };

  /* ---- Bessel function of the first kind, integer order ----
     J_n(x) = (1/pi) * integral_0^pi cos(n t - x sin t) dt (trapezoid rule; the integrand is
     periodic, so the rule converges fast and stays accurate for large x) */
  D.besselJ = function (n, x) {
    if (n < 0) return (n % 2 ? -1 : 1) * D.besselJ(-n, x);
    const N = 256;
    let s = 0;
    for (let k = 0; k <= N; k++) {
      const t = PI * k / N, w = k === 0 || k === N ? 0.5 : 1;
      s += w * Math.cos(n * t - x * Math.sin(t));
    }
    return s / N;
  };

  /* ---- uniform quantizer ----
     n bits, range [vmin, vmax], L = 2^n levels, step = (vmax - vmin) / L, mid-rise:
     level k (0..L-1) represents vmin + (k + 0.5) * step. Returns { k, v, step }. */
  D.quantize = function (x, n, vmin, vmax) {
    const L = Math.pow(2, n), step = (vmax - vmin) / L;
    let k = Math.floor((x - vmin) / step);
    k = Math.max(0, Math.min(L - 1, k));
    return { k, v: vmin + (k + 0.5) * step, step };
  };
  D.bits = (k, n) => k.toString(2).padStart(n, "0");

  // mu-law compressor, x in [-1, 1]
  D.muLaw = (x, mu) => Math.sign(x) * Math.log(1 + mu * Math.abs(x)) / Math.log(1 + mu);

  /* ---- convolution of sampled signals: y = (a * b) dt ---- */
  D.convolve = function (a, b, dt) {
    const y = new Array(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) y[i + j] += a[i] * b[j] * (dt || 1);
    return y;
  };

  /* ---- error function and the Q function ---- */
  D.erfc = function (x) {
    // Numerical Recipes erfcc (fractional error < 1.2e-7)
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
      t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  };
  D.Q = (x) => 0.5 * D.erfc(x / Math.SQRT2);

  /* ---- radio ---- */
  D.C = 3e8;   // the course uses c = 3 x 10^8 m/s
  D.lambda = (f) => D.C / f;
  // free-space path loss in dB, f in MHz, d in km
  D.fspl = (fMHz, dKm) => 32.44 + 20 * Math.log10(fMHz) + 20 * Math.log10(dKm);
  // radius of the n-th Fresnel zone (m): lambda in m, d1 and d2 in m
  D.fresnel = (n, lam, d1, d2) => Math.sqrt(n * lam * d1 * d2 / (d1 + d2));
  // radio horizon in km for antenna heights in m (k = 4/3)
  D.horizon = (h1, h2) => 4.12 * (Math.sqrt(h1) + Math.sqrt(h2 || 0));
  // thermal noise power in W: k T B
  D.kB = 1.380649e-23;
  D.thermal = (T, B) => D.kB * T * B;

  if (typeof module !== "undefined" && module.exports) module.exports = D;
  else { root.App = root.App || {}; root.App.dsp = D; }
})(typeof window !== "undefined" ? window : globalThis);
