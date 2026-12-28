/* ============================================================
   plot.js - small SVG plotting kit. Shapes are SVG in stage pixels;
   every label is HTML at the slide size (28px), so tick labels and
   axis names never shrink. KaTeX is allowed in labels ($...$).

   const P = App.plot(host, { w, h, x:[x0,x1], y:[y0,y1],
     pad: {l,r,t,b}, xticks:[v | [v,label]], yticks:[...], xlabel, ylabel,
     xaxis: "zero" | "bottom" (where the x axis line is drawn) | "none", grid: true });
   P.line(xs, ys, cls) / P.set(path, xs, ys) / P.stems(xs, ys, cls) / P.area(...)
   P.vline(x, cls) / P.hline(y, cls) / P.dot(x, y, cls) / P.label(x, y, html, anchor)
   P.layer() -> an SVG group for shapes redrawn by a widget; P.clear(group)
   anchor: c, l, r, t, b, tl, tr, bl, br (the side of the label that touches the point)
   ============================================================ */
(function () {
  const h = App.h, sv = App.sv;
  const ANCH = {
    c: "translate(-50%,-50%)", l: "translate(0,-50%)", r: "translate(-100%,-50%)",
    t: "translate(-50%,0)", b: "translate(-50%,-100%)",
    tl: "translate(0,0)", tr: "translate(-100%,0)", bl: "translate(0,-100%)", br: "translate(-100%,-100%)",
  };
  App.labelAnchor = ANCH;

  App.plot = function (host, o) {
    const W = o.w, H = o.h;
    const pad = Object.assign({ l: 70, r: 24, t: 14, b: 44 }, o.pad || {});
    const el = h("div", { class: "plot", style: { width: W + "px", height: H + "px" } });
    const svg = sv("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H });
    el.appendChild(svg);
    host.appendChild(el);
    const P = { el, svg, W, H, pad };
    let [x0, x1] = o.x, [y0, y1] = o.y;
    P.X = (v) => pad.l + (v - x0) / (x1 - x0) * (W - pad.l - pad.r);
    P.Y = (v) => H - pad.b - (v - y0) / (y1 - y0) * (H - pad.t - pad.b);
    P.inner = { x: pad.l, y: pad.t, w: W - pad.l - pad.r, h: H - pad.t - pad.b };

    const gGrid = sv("g"), gAxes = sv("g"), gData = sv("g");
    // data shapes are clipped to the plot area (a little margin for dots and arrow heads)
    const cid = "pclip" + (++App._plotN || (App._plotN = 1));
    svg.appendChild(sv("defs", null, sv("clipPath", { id: cid }, sv("rect", { x: pad.l - 12, y: 0, width: W - pad.l - pad.r + 24, height: H }))));
    gData.setAttribute("clip-path", "url(#" + cid + ")");
    svg.append(gGrid, gAxes, gData);
    const labels = [];

    P.labelPx = function (px, py, html, anchor, cls) {
      const n = h("div", { class: "pl-lab" + (cls ? " " + cls : ""), html: App.rich(html) });
      n.style.left = px + "px"; n.style.top = py + "px"; n.style.transform = ANCH[anchor || "c"];
      el.appendChild(n); labels.push(n);
      return n;
    };
    P.label = (x, y, html, anchor, cls) => P.labelPx(P.X(x), P.Y(y), html, anchor, cls);
    P.move = function (n, x, y, html) {
      n.style.left = P.X(x) + "px"; n.style.top = P.Y(y) + "px";
      if (html != null && n._html !== html) { n._html = html; n.innerHTML = App.rich(html); }
    };

    const tick = (t) => (Array.isArray(t) ? t : [t, App.fmt(t, Number.isInteger(t) ? 0 : 1)]);
    P.axes = function () {
      gGrid.replaceChildren(); gAxes.replaceChildren();
      labels.splice(0).forEach((n) => n.remove());
      const L = pad.l, R = W - pad.r, T = pad.t, Bm = H - pad.b;
      const yAxisX = o.yaxis === "zero" && x0 < 0 && x1 > 0 ? P.X(0) : L;
      const xAxisY = o.xaxis === "zero" && y0 < 0 && y1 > 0 ? P.Y(0) : Bm;
      (o.xticks || []).forEach((t) => {
        const [v, lab] = tick(t), px = P.X(v);
        if (o.grid !== false) gGrid.appendChild(sv("line", { x1: px, y1: T, x2: px, y2: Bm, class: "pl-grid" }));
        gAxes.appendChild(sv("line", { x1: px, y1: xAxisY - 6, x2: px, y2: xAxisY + 6, class: "pl-axis" }));
        if (lab !== "") P.labelPx(px, Bm + 4, lab, "t", "tick");
      });
      (o.yticks || []).forEach((t) => {
        const [v, lab] = tick(t), py = P.Y(v);
        if (o.grid !== false) gGrid.appendChild(sv("line", { x1: L, y1: py, x2: R, y2: py, class: "pl-grid" }));
        gAxes.appendChild(sv("line", { x1: yAxisX - 6, y1: py, x2: yAxisX + 6, y2: py, class: "pl-axis" }));
        if (lab !== "") P.labelPx(L - 10, py, lab, "r", "tick");
      });
      if (o.xaxis !== "none") {
        gAxes.appendChild(sv("line", { x1: L, y1: xAxisY, x2: R + 10, y2: xAxisY, class: "pl-axis" }));
        gAxes.appendChild(sv("path", { d: "M" + (R + 18) + "," + xAxisY + " l-12,-6 v12 z", class: "pl-arrow" }));
        // o.xbreaks: places where a part of the x axis is left out, drawn as //
        (o.xbreaks || []).forEach((v) => {
          const px = P.X(v);
          gAxes.appendChild(sv("line", { x1: px - 4, y1: xAxisY, x2: px + 4, y2: xAxisY, class: "pl-gap" }));
          [-4, 4].forEach((d) => gAxes.appendChild(sv("line", { x1: px + d - 3, y1: xAxisY + 8, x2: px + d + 3, y2: xAxisY - 8, class: "pl-axis" })));
        });
      }
      if (o.yaxisLine !== false) {
        gAxes.appendChild(sv("line", { x1: yAxisX, y1: Bm, x2: yAxisX, y2: T - 6, class: "pl-axis" }));
        gAxes.appendChild(sv("path", { d: "M" + yAxisX + "," + (T - 14) + " l-6,12 h12 z", class: "pl-arrow" }));
      }
      if (o.xlabel) P.labelPx(R + 18, xAxisY + (o.xlabelDy == null ? -4 : o.xlabelDy), o.xlabel, o.xlabelAnchor || "br");
      if (o.ylabel) P.labelPx(yAxisX + 12, T - 10, o.ylabel, "tl");
    };
    P.rescale = function (xr, yr) { if (xr) [x0, x1] = xr; if (yr) [y0, y1] = yr; P.axes(); };

    const pathD = (xs, ys) => {
      let d = "";
      for (let i = 0; i < xs.length; i++) {
        const y = ys[i];
        if (y == null || !isFinite(y)) continue;
        d += (d && ys[i - 1] != null && isFinite(ys[i - 1]) ? "L" : "M") + P.X(xs[i]).toFixed(1) + "," + P.Y(y).toFixed(1);
      }
      return d;
    };
    P.layer = () => { const g = sv("g"); gData.appendChild(g); return g; };
    P.clear = (g) => g.replaceChildren();
    P.line = (xs, ys, cls, g) => (g || gData).appendChild(sv("path", { d: pathD(xs, ys), class: "pl-line " + (cls || "s1") }));
    P.set = (path, xs, ys) => path.setAttribute("d", pathD(xs, ys));
    P.area = (xs, ys, cls, base, g) => {
      const b = base || 0;
      let d = "M" + P.X(xs[0]) + "," + P.Y(b);
      for (let i = 0; i < xs.length; i++) d += "L" + P.X(xs[i]).toFixed(1) + "," + P.Y(ys[i]).toFixed(1);
      d += "L" + P.X(xs[xs.length - 1]) + "," + P.Y(b) + "Z";
      return (g || gData).appendChild(sv("path", { d, class: "pl-area " + (cls || "f1") }));
    };
    // spectral lines: a vertical line from 0 with an arrow head or a dot
    P.stems = function (xs, ys, cls, opt, g) {
      opt = opt || {};
      const grp = sv("g");
      const c = cls || "1";
      xs.forEach((x, i) => {
        const y = ys[i];
        if (!y && !opt.zero) return;
        const px = P.X(x), p0 = P.Y(opt.base || 0), p1 = P.Y(y);
        grp.appendChild(sv("line", { x1: px, y1: p0, x2: px, y2: p1, class: "pl-line s" + c }));
        if (opt.arrow) {
          const dir = p1 < p0 ? 1 : -1;
          grp.appendChild(sv("path", { d: "M" + px + "," + p1 + " l-8," + (14 * dir) + " h16 z", class: "f" + c }));
        } else grp.appendChild(sv("circle", { cx: px, cy: p1, r: 7, class: "pl-dot fb s" + c }));
      });
      (g || gData).appendChild(grp);
      return grp;
    };
    P.vline = (x, cls, g) => (g || gData).appendChild(sv("line", { x1: P.X(x), y1: pad.t, x2: P.X(x), y2: H - pad.b, class: "pl-line pl-thin " + (cls || "sd pl-dash") }));
    P.hline = (y, cls, g) => (g || gData).appendChild(sv("line", { x1: pad.l, y1: P.Y(y), x2: W - pad.r, y2: P.Y(y), class: "pl-line pl-thin " + (cls || "sd pl-dash") }));
    P.dot = (x, y, cls, r, g) => (g || gData).appendChild(sv("circle", { cx: P.X(x), cy: P.Y(y), r: r || 7, class: "pl-dot " + (cls || "f1 s1") }));
    P.seg = (xa, ya, xb, yb, cls, g) => (g || gData).appendChild(sv("line", { x1: P.X(xa), y1: P.Y(ya), x2: P.X(xb), y2: P.Y(yb), class: "pl-line " + (cls || "s1") }));

    P.axes();
    return P;
  };

  // a plain SVG drawing area with an HTML label overlay (block diagrams, scenes)
  App.canvas = function (host, w, hgt) {
    const el = h("div", { class: "plot", style: { width: w + "px", height: hgt + "px" } });
    const svg = sv("svg", { width: w, height: hgt, viewBox: "0 0 " + w + " " + hgt });
    el.appendChild(svg);
    host.appendChild(el);
    const C = { el, svg, W: w, H: hgt };
    C.add = (node) => svg.appendChild(node);
    C.label = function (x, y, html, anchor, cls) {
      const n = h("div", { class: "pl-lab" + (cls ? " " + cls : ""), html: App.rich(html) });
      n.style.left = x + "px"; n.style.top = y + "px"; n.style.transform = ANCH[anchor || "c"];
      el.appendChild(n);
      return n;
    };
    C.arrowLine = function (x1, y1, x2, y2, cls) {
      const g = sv("g");
      const a = Math.atan2(y2 - y1, x2 - x1), L = 16;
      const xe = x2 - L * Math.cos(a), ye = y2 - L * Math.sin(a);
      g.appendChild(sv("line", { x1, y1, x2: xe, y2: ye, class: "bd-wire" + (cls ? " " + cls : "") }));
      const px = (d) => [x2 - L * Math.cos(a) + d * 8 * Math.sin(a), y2 - L * Math.sin(a) - d * 8 * Math.cos(a)];
      const [ax, ay] = px(1), [bx, by] = px(-1);
      g.appendChild(sv("path", { d: "M" + x2 + "," + y2 + " L" + ax + "," + ay + " L" + bx + "," + by + " Z", class: "bd-arrow" }));
      svg.appendChild(g);
      return g;
    };
    C.box = function (x, y, w2, h2, html, cls) {
      const r = sv("rect", { x, y, width: w2, height: h2, rx: 12, class: "bd-box" + (cls ? " " + cls : "") });
      svg.appendChild(r);
      const lab = html != null ? C.label(x + w2 / 2, y + h2 / 2, html, "c") : null;
      return { r, lab };
    };
    return C;
  };
})();
