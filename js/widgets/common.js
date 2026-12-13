/* ============================================================
   widgets/common.js - general widgets used in several chapters.
   ============================================================ */
(function () {
  const W = App.widgets, D = App.dsp;

  /* fnplot: a static plot of functions and lines.
     cfg: { w, h, x, y, xticks, yticks, xlabel, ylabel, xaxis, pad, grid,
            curves: [{ f(x), cls, n, x:[a,b] }], stems: [{ x:[...], y:[...], cls, arrow }],
            labels: [[x, y, html, anchor, cls]], vlines: [[x, cls]], hlines: [[y, cls]] } */
  W.fnplot = function (host, c) {
    const P = App.plot(host, c);
    (c.curves || []).forEach((cv) => {
      const [a, b] = cv.x || c.x, n = cv.n || 600;
      const xs = D.linspace(a, b, n);
      if (cv.fill) P.area(xs, xs.map(cv.f), cv.fill, cv.base || 0);
      if (cv.cls !== "none") P.line(xs, xs.map(cv.f), cv.cls || "s1");
    });
    (c.vlines || []).forEach(([x, cls]) => P.vline(x, cls));
    (c.hlines || []).forEach(([y, cls]) => P.hline(y, cls));
    (c.stems || []).forEach((s) => P.stems(s.x, s.y, s.cls || "1", { arrow: s.arrow }));
    // dimension arrows: spans [x0, x1, y, colour 1-5, label] lie flat, rises [x, y0, y1, colour, label] stand up
    const arrow = (x0, y0, x1, y1, k) => {
      const g = P.layer(), L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, a = Math.min(14, L / 2.4);
      const head = (x, y, s) => "M" + x + "," + y + " L" + (x + s * a * ux - 7 * uy) + "," + (y + s * a * uy + 7 * ux) + " L" + (x + s * a * ux + 7 * uy) + "," + (y + s * a * uy - 7 * ux) + "Z";
      g.append(App.sv("line", { x1: x0 + a * ux, y1: y0 + a * uy, x2: x1 - a * ux, y2: y1 - a * uy, class: "pl-line s" + k, "stroke-linecap": "butt" }),
        App.sv("path", { d: head(x0, y0, 1), class: "f" + k }), App.sv("path", { d: head(x1, y1, -1), class: "f" + k }));
    };
    (c.spans || []).forEach(([a, b, y, k, lab, an]) => { arrow(P.X(a), P.Y(y), P.X(b), P.Y(y), k); if (lab) P.labelPx((P.X(a) + P.X(b)) / 2, P.Y(y) + (an === "t" ? 4 : -2), lab, an || "b", "c" + k); });
    (c.rises || []).forEach(([x, a, b, k, lab, an]) => { arrow(P.X(x), P.Y(a), P.X(x), P.Y(b), k); if (lab) P.labelPx(P.X(x) + (an === "r" ? -10 : 10), (P.Y(a) + P.Y(b)) / 2, lab, an || "l", "c" + k); });
    // arrows: [x0, y0, x1, y1, colour], one head at (x1, y1)
    (c.arrows || []).forEach(([x0, y0, x1, y1, k]) => {
      const a = P.X(x0), b = P.Y(y0), x = P.X(x1), y = P.Y(y1), L = Math.hypot(x - a, y - b), ux = (x - a) / L, uy = (y - b) / L, g = P.layer();
      g.append(App.sv("line", { x1: a, y1: b, x2: x - 12 * ux, y2: y - 12 * uy, class: "pl-line s" + k }),
        App.sv("path", { d: "M" + x + "," + y + " L" + (x - 18 * ux - 9 * uy) + "," + (y - 18 * uy + 9 * ux) + " L" + (x - 18 * ux + 9 * uy) + "," + (y - 18 * uy - 9 * ux) + "Z", class: "f" + k }));
    });
    (c.dots || []).forEach(([x, y, cls]) => P.dot(x, y, cls));
    (c.labels || []).forEach(([x, y, html, anchor, cls]) => P.label(x, y, html, anchor, cls));
    return null;
  };

})();
