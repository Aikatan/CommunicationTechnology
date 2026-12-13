/* ============================================================
   widgets/ch03.js - Chapter 3: Fourier Series and Fourier Transform
   The graphs of the chapter are fnplot figures (widgets/common.js).
   ============================================================ */
(function () {
  const W = App.widgets, sv = App.sv;

  /* a multiplier with its carrier from below, and an optional filter behind it
     cfg: { w, h, in, lo, out, lpf } (labels; lpf: the name in the filter box) */
  W.mixer = function (host, cfg) {
    const C = App.canvas(host, cfg.w, cfg.h), y = 36, r = 24, x = cfg.lpf ? 130 : cfg.w / 2;
    const left = 68, right = cfg.w - 78, boxW = 92, boxX = x + r + 40;
    C.label(0, y, cfg.in, "l");
    C.arrowLine(left, y, x - r, y);
    C.add(sv("circle", { cx: x, cy: y, r, class: "bd-box" }));
    const a = r * Math.SQRT1_2 * 0.8;
    [[-1, -1, 1, 1], [-1, 1, 1, -1]].forEach(([p, q, s, t]) => C.add(sv("line", { x1: x + p * a, y1: y + q * a, x2: x + s * a, y2: y + t * a, class: "bd-wire" })));
    C.arrowLine(x, cfg.h - 34, x, y + r);
    C.label(x, cfg.h, cfg.lo, "b", "c1");
    if (cfg.lpf) {
      C.arrowLine(x + r, y, boxX, y);
      C.box(boxX, y - 24, boxW, 48, cfg.lpf);
      C.arrowLine(boxX + boxW, y, right, y);
    } else C.arrowLine(x + r, y, right, y);
    C.label(right + 8, y, cfg.out, "l", "c2");
    return null;
  };

  /* an RC low-pass filter: R in series, C across the output. cfg: { w, h } */
  W.rcLow = function (host, cfg) {
    const C = App.canvas(host, cfg.w, cfg.h), yT = 40, yB = cfg.h - 14, xL = 66, xR = cfg.w - 80, xC = xR - 70, r0 = xL + 60, r1 = r0 + 90, yc = (yT + yB) / 2;
    const wire = (pts) => C.add(sv("path", { d: "M" + pts.map((q) => q.join(",")).join(" L"), class: "bd-wire" }));
    wire([[xL, yT], [r0, yT]]);
    C.add(sv("rect", { x: r0, y: yT - 13, width: r1 - r0, height: 26, class: "bd-box" }));
    wire([[r1, yT], [xR, yT]]);
    wire([[xC, yT], [xC, yc - 8]]);
    [yc - 8, yc + 8].forEach((y) => C.add(sv("line", { x1: xC - 26, y1: y, x2: xC + 26, y2: y, class: "bd-wire", style: "stroke-width:5" })));
    wire([[xC, yc + 8], [xC, yB]]);
    wire([[xL, yB], [xR, yB]]);
    [[xL, yT], [xL, yB], [xR, yT], [xR, yB]].forEach(([x, y]) => C.add(sv("circle", { cx: x, cy: y, r: 6, class: "pl-dot fb sx" })));
    C.label((r0 + r1) / 2, yT - 14, "$R$", "b");
    C.label(xC - 36, yc, "$C$", "r");
    C.label(xL - 12, yc, "in", "r");
    C.label(xR + 12, yc, "out", "l", "c2");
    return null;
  };
})();
