// tools/test-dsp.mjs - checks js/kit/dsp.js against known values.  node tools/test-dsp.mjs
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const D = require("../js/kit/dsp.js");
let bad = 0;
const near = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log((ok ? "ok   " : "FAIL ") + name + ": " + got.toFixed(6) + " (want " + want + ")"); };

// FFT: a cosine of amplitude 3 at bin 8 gives 1.5 at +-8
const n = 64, fs = 64, x = Array.from({ length: n }, (_, i) => 3 * Math.cos(2 * Math.PI * 8 * i / fs));
const sp = D.spectrum(x, fs);
near("FFT line at +8 Hz", sp.mag[sp.f.indexOf(8)], 1.5, 1e-9);
near("FFT line at -8 Hz", sp.mag[sp.f.indexOf(-8)], 1.5, 1e-9);
// Bessel
near("J0(2.405)", D.besselJ(0, 2.405), 0, 1e-3);
near("J1(1.8412)", D.besselJ(1, 1.8412), 0.5819, 1e-4);
near("J0(5)", D.besselJ(0, 5), -0.177597, 1e-6);
near("J2(10)", D.besselJ(2, 10), 0.254630, 1e-6);
// quantizer: SQNR of a full-scale sine ~ 6.02 n + 1.76 dB
for (const bits of [4, 8]) {
  let ps = 0, pe = 0; const N = 20000;
  for (let i = 0; i < N; i++) { const s = Math.sin(2 * Math.PI * i / N * 37.3); const q = D.quantize(s, bits, -1, 1).v; ps += s * s; pe += (s - q) * (s - q); }
  near("SQNR " + bits + " bits", 10 * Math.log10(ps / pe), 6.02 * bits + 1.76, 0.6);   // the formula assumes a uniform error; 4 bits is ~0.5 dB lower
}
// radio (values from the 2025-2 decks)
near("FSPL 100 MHz 2 km", D.fspl(100, 2), 78.46, 0.01);
near("FSPL 2400 MHz 0.01 km", D.fspl(2400, 0.01), 60.04, 0.01);
near("Fresnel r1 2.4 GHz 1 km", D.fresnel(1, 0.125, 500, 500), 5.59, 0.01);
near("Q(0)", D.Q(0), 0.5, 1e-7);
near("Q(3)", D.Q(3), 0.0013499, 1e-6);
near("kTB 290 K 1 MHz (dBm)", D.dbm(D.thermal(290, 1e6)), -113.98, 0.02);
console.log(bad ? bad + " failed" : "all passed");
process.exitCode = bad ? 1 : 0;
