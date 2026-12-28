/* ============================================================
   blocks.js - slide content blocks.
   Content files build slides from these constructors (App.B):
     T(html)                 a paragraph ($...$ = inline math)
     L(items, {ordered})     a bullet list (or numbered)
     N(html, tone)           a note box; tone "key" | "ok" | undefined
     TB(head, rows, opts)    a table; opts {full, center:[col indexes], widths:[px]}
     M(tex | [tex], opts)    display math, one line per array item; opts {center}
     IMG(src, opts)          a picture; opts {w, h, alt, marks:[[x%, y%, label]], credit}
     W(name, cfg)            an interactive widget from App.widgets
     F(n, block | [blocks])  fragment: shown at step n of the slide
     G(blocks, {gap})        blocks side by side
     EX(rows, opts)          worked example steps: [["Given", item...], ...]; every row is a fragment
     Q(question, options, answerIndex, {one})   multiple-choice question
   Every rendered block root carries data-x (its export type: text, list, note, table,
   math, img, widget, steps, mcq, group) for tools/export.mjs.
   ============================================================ */
(function () {
  const h = App.h;

  const B = (App.B = {});
  B.T = (html, o) => Object.assign({ type: "text", html }, o);
  B.L = (items, o) => Object.assign({ type: "list", items }, o);
  B.N = (html, tone, o) => Object.assign({ type: "note", html, tone }, o);
  B.TB = (head, rows, o) => ({ type: "table", head, rows, opts: o || {} });
  B.M = (tex, o) => Object.assign({ type: "math", tex }, o);
  B.IMG = (src, o) => Object.assign({ type: "img", src }, o);
  B.W = (name, cfg) => ({ type: "widget", name, cfg: cfg || {} });
  B.F = (n, b) => (Array.isArray(b) ? { type: "group", blocks: b, col: true, frag: n } : Object.assign({}, b, { frag: n }));
  B.G = (blocks, o) => Object.assign({ type: "group", blocks }, o);
  B.EX = (rows, o) => Object.assign({ type: "steps", rows }, o);
  B.Q = (q, options, ans, o) => Object.assign({ type: "mcq", q, options, ans }, o);
  B.SP = (px) => ({ type: "space", px });
  // the source line under a picture from the internet: "Source: <url> (<author, licence>)"
  // a picture source, for the slide's src list (small footnote): SRC(url, "author, licence", { lab: "Left" })
  B.SRC = (url, by, o) => {
    const { lab, ...rest } = o || {};
    return Object.assign({ type: "text", cls: "src", html: (lab || "Source") + ": <a href=\"" + url + "\" target=\"_blank\" rel=\"noopener\">" + url.replace(/^https?:\/\//, "") + "</a>" + (by ? " (" + by + ")" : "") }, rest);
  };

  const R = {};

  R.text = (b) => h("p", { class: "b-text" + (b.cls ? " " + b.cls : ""), html: App.rich(b.html) });

  R.list = (b) => {
    const el = h(b.ordered ? "ol" : "ul", { class: "b-list" + (b.cls ? " " + b.cls : "") });
    if (b.start) el.setAttribute("start", b.start);
    b.items.forEach((it) => el.appendChild(h("li", { html: App.rich(it) })));
    return el;
  };

  R.note = (b) => h("div", { class: "b-note" + (b.tone ? " " + b.tone : ""), html: App.rich(b.html) });

  R.table = (b) => {
    const o = b.opts, center = new Set(o.center || []);
    const t = h("table", { class: "b-table" + (o.full ? " full" : "") });
    if (o.widths) {
      const cg = h("colgroup");
      o.widths.forEach((w) => cg.appendChild(h("col", { style: w ? { width: w + "px" } : null })));
      t.appendChild(cg);
    }
    if (b.head) t.appendChild(h("thead", null, h("tr", null, b.head.map((c, j) => h("th", { class: center.has(j) ? "c" : null, html: App.rich(c) })))));
    t.appendChild(h("tbody", null, b.rows.map((r) => h("tr", null, r.map((c, j) => h("td", { class: center.has(j) ? "c" : null, html: App.rich(c) }))))));
    return t;
  };

  R.math = (b) => {
    const lines = Array.isArray(b.tex) ? b.tex : [b.tex];
    return h("div", { class: "b-math" + (b.center ? " center" : "") },
      lines.map((s) => h("div", { class: "eq-line", html: App.tex(s, true) })));
  };

  R.img = (b) => {
    const fig = h("figure", { class: "b-fig", style: { width: (b.w || 560) + "px", height: (b.h || 373) + "px" } },
      h("img", { src: b.src, alt: b.alt || "", decoding: "async" }));
    (b.marks || []).forEach((m) => fig.appendChild(h("span", { class: "mark", style: { left: m[0] + "%", top: m[1] + "%" } }, String(m[2]))));
    return fig;
  };

  R.widget = (b, ctx) => {
    // cfg.fixed: one state of the widget on its own slide; its choice buttons and slider
    // tracks are hidden (the read-outs stay), so the slide works the same in PowerPoint
    const host = h("div", { class: "w" + (b.cfg.framed ? " framed" : "") + (b.cfg.fixed ? " w-fixed" : "") });
    if (b.cfg.w) host.style.width = b.cfg.w + "px";
    const fn = App.widgets[b.name];
    if (!fn) { host.appendChild(h("p", { class: "bad" }, "Unknown widget: " + b.name)); return host; }
    try {
      const api = fn(host, b.cfg, { static: App.isStatic, slide: ctx.slide });
      if (api) ctx.widgets.push(api);
    } catch (e) {
      console.error("widget " + b.name, e);
      host.appendChild(h("p", { class: "bad" }, "Widget error: " + b.name));
    }
    return host;
  };

  R.group = (b, ctx) => {
    const el = h("div", { class: b.col ? "s-col" : "s-row" });
    if (b.gap != null) el.style.gap = b.gap + "px";
    if (b.align) el.style.alignItems = b.align;
    b.blocks.forEach((x) => el.appendChild(render(x, ctx)));
    return el;
  };

  // one row: a label and its items; a string item is rich text, an object is a block
  R.steps = (b, ctx) => {
    const el = h("div", { class: "b-steps" });
    if (b.labelw) el.style.gridTemplateColumns = b.labelw + "px 1fr";
    let n = b.start || 1;
    b.rows.forEach((row) => {
      const [label, ...items] = row;
      const lab = h("div", { class: "st-lab" }, label);
      const body = h("div", { class: "st-body" });
      items.forEach((it) => body.appendChild(render(typeof it === "string" ? { type: "text", html: it } : it, ctx)));
      if (b.frag !== false) { lab.dataset.frag = n; body.dataset.frag = n; n++; }
      el.append(lab, body);
    });
    return el;
  };

  R.mcq = (b) => {
    const el = h("div", { class: "b-mcq" });
    el.appendChild(h("p", { class: "b-text", "data-x": "text", html: App.rich(b.q) }));
    const opts = h("div", { class: "mcq-opts" + (b.one ? " one" : "") });
    b.options.forEach((o, j) => {
      const op = h("div", { class: "mcq-opt", "data-x": "mcqopt" }, h("span", { class: "let" }, "ABCDEFG"[j]), h("span", { html: App.rich(o) }));
      op.addEventListener("click", () => op.classList.add(j === b.ans ? "right" : "wrong"));
      if (j === b.ans) op.dataset.right = "1";
      opts.appendChild(op);
    });
    el.appendChild(opts);
    return el;
  };

  /* ---- the compact problem layout ----
     PB(given, find)       the problem: the statement in a light band, what to find in a dark one
     FL(rows, {labelw, start, num, guide, rowh, gap})   the working: numbered circles on a line, a short label, the equations;
                           a row ["ans", ...] is the green answer
     DRAW(blank, done)     empty axes for the student, the finished graph in the answer
     PARTS(names, now)     the list of parts on a divider slide (kind: "divider")
     KEY(tex)              the equation of a lesson in a frame
     DEF(rows)             [symbol, colour, name, meaning or a block, value]: one coloured tab per quantity
     QUICK(part, title, cells, {cols})   a whole slide with 1 to 4 short calculations in frames (2 x 2, or cols: 1 for rows), with
                           space to write. A cell: [question, line...]; each line is one answer step (instructor mode only) */
  B.PB = (given, find, o) => Object.assign({ type: "prob", given, find }, o);
  B.FL = (rows, o) => Object.assign({ type: "flow", rows }, o);
  B.KEY = (tex, o) => Object.assign({ type: "keyeq", tex }, o);
  B.DEF = (rows, o) => Object.assign({ type: "defs", rows }, o);

  B.QUICK = (part, title, cells, { cols = 2 } = {}) => ({ kind: "quick", part, title: "Quick calculation: " + title, blocks: [{ type: "quick", cells, cols }] });

  // a number stays on the same line as its unit
  const keepUnit = (s) => s.replace(/(\d\$?) (?=(?:[µmkMGTn]?(?:V|W|Hz|s|m|A|Ω|b\/s|Sa\/s|Bd|chip\/s)|dB\w*|per|bits?|°)(?![A-Za-z]))/g, "$1\u00a0");
  R.quick = (b, ctx) => {
    let step = 0;
    return h("div", { class: "b-quick" + (b.cols === 1 ? " qk-rows" : "") }, b.cells.map(([q, ...items], i) => {
      const lines = h("div", { class: "qk-lines", "data-x": "group" }), ans = h("div", { class: "qk-ans", "data-x": "group" }, lines);
      items.forEach((it) => {
        const fig = it.type === "widget", el = render(typeof it === "string" ? { type: "math", tex: it } : it.html ? Object.assign({}, it, { html: keepUnit(it.html) }) : it, ctx);
        el.dataset.astep = fig ? step + 1 : ++step;   // a figure comes with the next line
        (fig ? ans : lines).appendChild(el);
      });
      return h("div", { class: "qk-cell", "data-x": "fill" },
        h("div", { class: "qk-q", "data-x": "group" }, mark("step", "abcd"[i]), h("p", { "data-x": "text", html: App.rich(keepUnit(q)) })), ans);
    }));
  };

  R.prob = (b) => h("div", { class: "b-prob" },
    h("div", { class: "pb-given", "data-x": "box", html: App.rich(b.given) }),
    b.find ? h("div", { class: "pb-find", "data-x": "fill" }, h("p", { "data-x": "text", html: "<b>Find</b> " + App.rich(b.find) })) : null);

  // the circle of a step, and the line to the step before it and after it
  const mark = (k, n) => h("div", { class: "fl-mark", "data-x": "box" }, k === "ans" ? "\u2713" : String(n));
  const rule = (c) => h("div", { class: "fl-line " + c, "data-x": "rule" });
  const TAG = { ans: "Answer" };

  // guide: a practice. Students see an empty space; the rows are answer steps (instructor mode only)
  R.flow = (b, ctx) => {
    const el = h("div", { class: "b-flow" + (b.labelw ? "" : " nolab") });
    if (b.labelw) el.style.setProperty("--lw", b.labelw + "px");
    if (b.gap != null) { el.style.gap = b.gap + "px"; el.style.paddingTop = "0"; }
    b.rows.forEach((row, i) => {
      const [label, ...items] = row, k = TAG[label] ? label : "step", name = TAG[label] || label;
      const body = h("div", { class: "fl-body", "data-x": k === "ans" ? "fill" : "group" });
      items.forEach((it) => body.appendChild(render(typeof it === "string" ? { type: "math", tex: it } : it, ctx)));
      const lab = name ? h("div", { class: "fl-lab", "data-x": "text", html: App.rich(name) }) : null;
      if (lab && !b.labelw) body.prepend(lab);
      const r = h("div", { class: "fl-row k-" + k }, i ? rule("up") : null, i < b.rows.length - 1 ? rule("dn") : null, mark(k, b.letters ? "abcdefg"[i] : i + (b.num || 1)), b.labelw ? lab || h("div") : null, body);
      if (b.rowh) { r.style.height = b.rowh + "px"; r.classList.add("tall"); }
      if (b.guide) r.dataset.astep = i + 1;
      else if (b.frag !== false) r.dataset.frag = i + (b.start || 1);
      el.appendChild(r);
    });
    return el;
  };

  // DRAW: empty axes for the student; the finished graph lies over them and is answer step o.step
  B.DRAW = (blank, done, o) => Object.assign({ type: "draw", blank, done, step: 1 }, o);
  R.draw = (b, ctx) => {
    const el = h("div", { class: "b-draw" }), top = render(b.done, ctx);
    top.dataset.astep = b.step;
    el.append(render(b.blank, ctx), top);
    return el;
  };

  // PARTS: the parts of the chapter on a divider slide; the part that starts now is marked
  B.PARTS = (names, now, o) => Object.assign({ type: "parts", names, now }, o);
  R.parts = (b) => h("div", { class: "b-flow b-parts" }, b.names.map((name, i) => h("div", { class: "fl-row " + (i < b.now ? "p-done" : i === b.now ? "p-now" : "p-next") },
    i ? rule("up") : null, i < b.names.length - 1 ? rule("dn") : null, mark("step", i + 1), h("div", { class: "fl-lab", "data-x": "text" }, name))));

  R.keyeq = (b) => h("div", { class: "b-key" + (b.tone ? " " + b.tone : "") }, h("div", { class: "b-math", "data-x": "math" }, [].concat(b.tex).map((s) => h("div", { class: "eq-line", html: App.tex(s, true) }))));

  R.defs = (b, ctx) => {
    const el = h("div", { class: "b-defs" }, b.rows.map(([sym, c, name, txt, val]) => h("div", { class: "df-row d" + c, style: b.rowh ? { height: b.rowh + "px" } : null },
      h("div", { class: "df-sym", "data-x": "fill" }, h("p", { "data-x": "text", html: App.rich(sym) })),
      h("div", { class: "df-txt", "data-x": "fill" }, typeof txt === "object" ? h("div", { "data-x": "group" }, h("p", { "data-x": "text", html: "<b>" + App.rich(name) + "</b>" }), render(txt, ctx)) : h("p", { "data-x": "text", html: "<b>" + App.rich(name) + "</b><br>" + App.rich(txt) })),
      val ? h("div", { class: "df-val", "data-x": "fill" }, h("p", { "data-x": "text", html: App.rich(val) })) : null)));
    if (b.gap != null) el.style.gap = b.gap + "px";
    return el;
  };

  R.space = (b) => h("div", { style: { height: b.px + "px", flex: "none" } });

  function render(b, ctx) {
    const fn = R[b.type];
    if (!fn) return h("p", { class: "bad" }, "Unknown block: " + b.type);
    const el = fn(b, ctx);
    el.dataset.x = b.type;
    if (b.frag) el.dataset.frag = b.frag;
    if (b.style) Object.assign(el.style, b.style);
    return el;
  }
  App.renderBlock = render;
})();
