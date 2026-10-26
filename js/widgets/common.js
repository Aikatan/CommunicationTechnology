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
    (c.dots || []).forEach(([x, y, cls]) => P.dot(x, y, cls));
    (c.labels || []).forEach(([x, y, html, anchor, cls]) => P.label(x, y, html, anchor, cls));
    return null;
  };

})();
