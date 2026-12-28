/* ============================================================
   export.js - in-page helpers for tools/audit.mjs and tools/export.mjs.
   __AUDIT.check()  -> problems of the current slide (fit, font sizes, math)
   __EXPORT.dump()  -> the current slide as boxes for PowerPoint:
       text (paragraphs of runs), table, rect (fills and borders), image (crop)
   All coordinates are stage pixels (export mode draws the stage at 0,0, scale 1).
   ============================================================ */
(function () {
  const STAGE_W = 1280, STAGE_H = 720;
  // the two font sizes (css/stage.css --fs, --fs-t): 20 pt and 28 pt in PowerPoint
  const FS = 28, FS_T = 40;
  const near = (fs, v) => Math.abs(parseFloat(fs) - v) < 0.05;

  function stageRect() { return document.getElementById("stage").getBoundingClientRect(); }
  function rel(r, s) { return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; }
  const visible = (el) => el && getComputedStyle(el).visibility !== "hidden" && el.getClientRects().length > 0;
  const inKatex = (el) => !!(el.closest && el.closest(".katex"));
  function label(el) {
    const t = (el.textContent || "").trim().replace(/\s+/g, " ");
    return (el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] + " " : el.tagName.toLowerCase() + " ") + JSON.stringify(t.slice(0, 40));
  }

  /* ================= audit ================= */
  window.__AUDIT = {
    check() {
      const issues = [];
      const slide = document.querySelector("#stage .slide");
      if (!slide) return ["no slide"];
      const s = stageRect();
      const base = parseFloat(getComputedStyle(slide).fontSize);   // 28, or the size of the chapter (pt in registerChapter)
      const all = [slide, ...slide.querySelectorAll("*")];
      for (const el of all) {
        if (!visible(el)) continue;
        if (el.closest(".katex-mathml")) continue;
        const r = rel(el.getBoundingClientRect(), s);
        if (r.w === 0 && r.h === 0) continue;
        // inside the stage
        const clipped = el instanceof SVGElement && el.closest("[clip-path]");
        if (!clipped && (r.x < -1 || r.y < -1 || r.x + r.w > STAGE_W + 1 || r.y + r.h > STAGE_H + 1)) {
          if (!inKatex(el) || el.classList.contains("katex")) issues.push("outside stage: " + label(el) + " " + JSON.stringify([Math.round(r.x), Math.round(r.y), Math.round(r.w), Math.round(r.h)]));
        }
        // font size of every element that has its own text
        const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
        if (ownText && !inKatex(el)) {
          const fs = getComputedStyle(el).fontSize;
          // the one exception: picture sources, as small footnotes at the foot of the slide (css/stage.css)
          const foot = el.closest(".foot") && near(fs, 16);
          if (!near(fs, base) && !near(fs, FS_T) && !foot) issues.push("font " + fs + ": " + label(el));
          if (near(fs, FS_T) && !el.closest(".s-title")) issues.push("title size outside the title: " + label(el));
        }
        if (el.classList.contains("katex") && !el.closest(".katex-display")) {
          const pf = getComputedStyle(el.parentElement).fontSize, kf = getComputedStyle(el).fontSize;
          if (pf !== kf) issues.push("math size " + kf + " in text " + pf + ": " + label(el));
        }
      }
      // clipped content: the body, the title, the kicker, any element that hides overflow
      const body = slide.querySelector(".s-body");
      if (body && body.scrollHeight > body.clientHeight + 1) issues.push("body overflow by " + (body.scrollHeight - body.clientHeight) + "px");
      const title = slide.querySelector(".s-title");
      if (title && title.scrollWidth > title.clientWidth + 1) issues.push("title too long by " + (title.scrollWidth - title.clientWidth) + "px");
      const kick = slide.querySelector(".s-kicker");
      if (kick && kick.scrollWidth > kick.clientWidth + 1) issues.push("kicker too long by " + (kick.scrollWidth - kick.clientWidth) + "px");
      slide.querySelectorAll(".b-math, .s-col, .b-table td, .b-table th, .b-text, .b-list, .b-note, .answer, .mcq-opt, .w").forEach((el) => {
        if (!visible(el)) return;
        if (el.scrollWidth > el.clientWidth + 2) issues.push("too wide by " + (el.scrollWidth - el.clientWidth) + "px: " + label(el));
      });
      // text lines that are cut at the bottom of a column
      slide.querySelectorAll(".s-col, .qk-cell").forEach((c) => { if (c.scrollHeight > c.clientHeight + 1) issues.push("column overflow by " + (c.scrollHeight - c.clientHeight) + "px"); });
      (App.mathErrors || []).forEach((e) => issues.push("math error: " + e.src + " :: " + e.msg));
      App.mathErrors = [];
      // writing rules (AUTHORING.md)
      const txt = slide.innerText || "";
      if (/—/.test(txt)) issues.push("em dash in text");
      return issues;
    },
  };

  /* ================= dump for PowerPoint ================= */
  const COMPLEX = { complex: true };
  function hex(c) {
    const m = String(c).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
    if (!m) return null;
    if (m[4] != null && +m[4] === 0) return null;
    return [m[1], m[2], m[3]].map((v) => (+v).toString(16).padStart(2, "0")).join("");
  }
  function style(el) {
    const cs = getComputedStyle(el);
    return { b: +cs.fontWeight >= 600, i: cs.fontStyle === "italic", color: hex(cs.color), size: parseFloat(cs.fontSize) };
  }

  // KaTeX MathML -> simple runs (identifiers italic, scripts raised or lowered)
  function mathRuns(math, base) {
    const out = [];
    function walk(n, pos, color) {
      const t = n.localName;
      if (t === "annotation") return;
      if (t === "math" || t === "semantics" || t === "mrow" || t === "mpadded" || t === "mphantom") { [...n.children].forEach((c) => walk(c, pos, color)); return; }
      // a large formula inside a sentence (\displaystyle: an integral with its limits) becomes a picture, as a display formula does
      if (t === "mstyle" && n.getAttribute("displaystyle") === "true") throw COMPLEX;
      if (t === "mstyle") { const c = n.getAttribute("mathcolor"); [...n.children].forEach((ch) => walk(ch, pos, c ? hexName(c) : color)); return; }
      if (t === "msub" || t === "msup") { walk(n.children[0], pos, color); walk(n.children[1], t === "msup" ? "sup" : "sub", color); return; }
      if (t === "msubsup") { walk(n.children[0], pos, color); walk(n.children[1], "sub", color); walk(n.children[2], "sup", color); return; }
      if (t === "mspace") { out.push({ t: " ", math: 1, pos }); return; }
      if (t === "mi" || t === "mn" || t === "mo" || t === "mtext") {
        if (n.children.length) throw COMPLEX;
        let s = n.textContent;
        const variant = n.getAttribute("mathvariant");
        const ital = t === "mi" && variant !== "normal" && s.length === 1;
        // a sign at the start, or after an operator or an open bracket, is unary: no spaces
        const prev = out.length ? out[out.length - 1].t.trim() : "";
        const unary = (s === "+" || s === "−") && (!prev || /[=<>≤≥≪≫≈≠+−×÷→↔⇒±(,]$/.test(prev));
        if (t === "mo" && /^[=<>≤≥≪≫≈≠+−×÷→↔⇒]$/.test(s) && !unary) s = " " + s + " ";
        // a function name (log, sin, cos) gets a space after the symbol before it, as in KaTeX
        // (not at the start of a subscript, as in V_min)
        if (t === "mi" && s.length > 1 && out.length && out[out.length - 1].pos === pos && /[^\s(]$/.test(out[out.length - 1].t)) s = " " + s;
        out.push({ t: s, math: t !== "mtext" ? 1 : 0, i: ital, b: variant === "bold", pos, color: color || base.color, size: base.size });
        return;
      }
      throw COMPLEX;
    }
    walk(math, null, null);
    return out;
  }
  // PowerPoint draws inline math in Cambria, which is narrower than KaTeX. Letter spacing on the
  // runs of one formula makes it as wide as on the web, so PowerPoint breaks lines at the same words.
  // (PowerPoint draws a raised or lowered run at about 2/3 of the size.)
  const cv = document.createElement("canvas").getContext("2d");
  // A formula never wraps (css/stage.css), so its spaces become no-break spaces in PowerPoint too.
  function fitMath(runs, el) {
    runs.forEach((r) => { r.t = r.t.replace(/ /g, " "); });
    const want = el.getBoundingClientRect().width, size = parseFloat(getComputedStyle(el).fontSize) || FS;
    let w = 0, n = 0;
    runs.forEach((r) => {
      cv.font = (r.i ? "italic " : "") + (r.b ? "bold " : "") + size * (r.pos ? 2 / 3 : 1) + "px " + (r.math ? "Cambria" : "Arimo");
      w += cv.measureText(r.t).width;
      n += [...r.t].length;
    });
    if (n && want > 0) { const d = (want - w) / n; runs.forEach((r) => { r.spc = (r.spc || 0) + d; }); }
    return runs;
  }
  function hexName(c) { const d = document.createElement("span"); d.style.color = c; document.body.appendChild(d); const v = hex(getComputedStyle(d).color); d.remove(); return v; }

  function runsOf(node, out) {
    for (const n of node.childNodes) {
      if (n.nodeType === 3) {
        // white space collapses as in HTML: only space, tab and line breaks; a no-break space (U+00A0)
        // and the wide spaces (U+2002, U+2003) stay, so PowerPoint keeps them too
        const t = n.data.replace(/[ \t\n\r\f]+/g, " ");
        if (t) out.push(Object.assign({ t }, style(n.parentElement)));
      } else if (n.nodeType === 1) {
        if (n.tagName === "BR") out.push({ br: 1 });
        else if (n.classList.contains("katex")) out.push(...fitMath(mathRuns(n.querySelector("math"), style(n)), n));
        else if (getComputedStyle(n).display === "none") continue;
        else runsOf(n, out);
      }
    }
    return out;
  }
  function trimRuns(runs) {
    while (runs.length && runs[0].t && !runs[0].t.trim()) runs.shift();
    if (runs.length && runs[0].t) runs[0].t = runs[0].t.replace(/^\s+/, "");
    while (runs.length && runs[runs.length - 1].t != null && !runs[runs.length - 1].t.trim()) runs.pop();
    if (runs.length && runs[runs.length - 1].t) runs[runs.length - 1].t = runs[runs.length - 1].t.replace(/\s+$/, "");
    return runs;
  }
  function lineCount(el) {
    const r = document.createRange(); r.selectNodeContents(el);
    const tops = new Set([...r.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top)));
    return Math.max(1, tops.size);
  }
  // Where a paragraph wraps, in stage x: fitR = the right end of its longest line, fitNeed = the
  // smallest right end that a line would need to take the first word of the next line as well.
  // PowerPoint gets a box width between the two, so it breaks the lines at the same words.
  function wrapFit(el) {
    const s = stageRect(), lh = parseFloat(getComputedStyle(el).lineHeight) || 36;
    const items = [];   // {l, r, cy, sp, br, hy}: one character, or one KaTeX group (a line can break after it, and after a hyphen in a word)
    let br = false;     // the next item follows a <br>: its line was not wrapped, so it sets no limit
    const add = (q, sp, hy) => { items.push({ l: q.left - s.left, r: q.right - s.left, cy: (q.top + q.bottom) / 2 - s.top, sp, br, hy }); br = false; };
    (function walk(n) {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) {
          for (let i = 0; i < c.data.length; i++) {
            const rg = document.createRange(); rg.setStart(c, i); rg.setEnd(c, i + 1);
            const q = rg.getBoundingClientRect(), sp = /[^\S\u00a0]/.test(c.data[i]);
            if (q.width || sp) add(q, sp, c.data[i] === "-" && /[a-z]/i.test(c.data[i - 1] || "") && /[a-z]/i.test(c.data[i + 1] || ""));
          }
        } else if (c.nodeType === 1 && getComputedStyle(c).display !== "none") {
          if (c.classList.contains("katex")) { const q = c.querySelector(".katex-html").getBoundingClientRect(); add(q, false); add({ left: q.right, right: q.right, top: q.top, bottom: q.bottom }, true); }
          else if (c.tagName === "BR") br = true;
          else walk(c);
        }
      }
    })(el);
    const lines = [];
    items.forEach((it) => { const L = lines[lines.length - 1]; if (L && !it.br && Math.abs(it.cy - L.cy) < lh / 2) L.items.push(it); else lines.push({ cy: it.cy, br: it.br, items: [it] }); });
    let fitR = -1e9, fitNeed = 1e9, spaceW = 0;
    items.forEach((it) => { if (it.sp && it.r - it.l > spaceW) spaceW = it.r - it.l; });
    lines.forEach((L, i) => {
      const ink = L.items.filter((it) => !it.sp);
      if (!ink.length) return;
      L.left = Math.min(...ink.map((it) => it.l)); L.right = Math.max(...ink.map((it) => it.r));
      fitR = Math.max(fitR, L.right);
      const P = lines[i - 1];
      if (P && P.right != null && !L.br) {
        let k = 0, wr = L.left;
        // a space carried over from the end of the line above (after a formula) is not the first word
        while (k < L.items.length && L.items[k].sp) k++;
        while (k < L.items.length && !L.items[k].sp) { wr = Math.max(wr, L.items[k].r); if (L.items[k++].hy) break; }
        fitNeed = Math.min(fitNeed, P.right + spaceW + (wr - L.left));
      }
    });
    return { fitR, fitNeed };
  }
  function para(el, extra) {
    const cs = getComputedStyle(el);
    const runs = trimRuns(runsOf(el, []));
    if (cs.textTransform === "uppercase") runs.forEach((r) => { if (r.t && !r.math) r.t = r.t.toUpperCase(); });
    const spc = parseFloat(cs.letterSpacing);
    if (spc) runs.forEach((r) => { r.spc = (r.spc || 0) + spc; });
    return Object.assign({ runs, align: cs.textAlign === "center" ? "c" : cs.textAlign === "right" ? "r" : "l", lh: parseFloat(cs.lineHeight) || 36, lines: lineCount(el) }, wrapFit(el), extra || {});
  }
  function contentBox(el, s) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight), pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom);
    const bl = parseFloat(cs.borderLeftWidth), br = parseFloat(cs.borderRightWidth), bt = parseFloat(cs.borderTopWidth), bb = parseFloat(cs.borderBottomWidth);
    return { x: r.left - s.left + pl + bl, y: r.top - s.top + pt + bt, w: r.width - pl - pr - bl - br, h: r.height - pt - pb - bt - bb };
  }

  function dumpSlide() {
    const s = stageRect();
    const slide = document.querySelector("#stage .slide");
    const items = [];
    const image = (el, box) => items.push(Object.assign({ kind: "image", id: "img" + items.length }, box || rel(el.getBoundingClientRect(), s)));
    // fit: the range of box widths that wraps every paragraph at the same words as the browser
    const text = (el, paras, box) => {
      const b = box || contentBox(el, s);
      const fit = [Math.max(...paras.map((p) => p.fitR)) - b.x, Math.min(...paras.map((p) => p.fitNeed)) - b.x];
      // each paragraph keeps its own range (for checking a slide whose lines break differently)
      paras.forEach((p) => { p.fit = [p.fitR - b.x, p.fitNeed - b.x]; delete p.fitR; delete p.fitNeed; });
      items.push(Object.assign({ kind: "text", paras, fit }, b));
    };
    function rectOf(el, o) {
      const cs = getComputedStyle(el), r = rel(el.getBoundingClientRect(), s);
      const fill = hex(cs.backgroundColor);
      const bw = parseFloat(cs.borderTopWidth), bc = bw ? hex(cs.borderTopColor) : null;
      const lw = parseFloat(cs.borderLeftWidth);
      if (fill || bc) items.push(Object.assign({ kind: "rect", fill, line: bc, lw: bw, dash: cs.borderTopStyle === "dashed", radius: parseFloat(cs.borderTopLeftRadius) || 0 }, r, o));
      if (lw > bw + 1) items.push({ kind: "rect", fill: hex(cs.borderLeftColor), x: r.x, y: r.y, w: lw, h: r.h, radius: 0 });
    }
    // writing can stand outside the frame of its figure (numbers under an axis): the picture shows it too
    function figureBox(el) {
      const R = el.getBoundingClientRect();
      let left = R.left, top = R.top, right = R.right, bottom = R.bottom, c;
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), rg = document.createRange();
      while ((c = tw.nextNode())) {
        const e = c.parentElement;
        if (!c.data.trim() || e.closest(".katex-mathml, title, style, [clip-path]")) continue;
        const cs = getComputedStyle(e);
        if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) continue;
        rg.selectNodeContents(c);
        const q = rg.getBoundingClientRect(), h = parseFloat(cs.fontSize) / 2, m = q.top + q.height / 2;
        if (!q.width || !q.height) continue;
        left = Math.min(left, q.left - 1); right = Math.max(right, q.right + 1);
        top = Math.min(top, m - h); bottom = Math.max(bottom, m + h);
      }
      return rel({ left, top, right, bottom, width: right - left, height: bottom - top }, s);
    }
    function textBlock(el) {
      try { text(el, [para(el)]); } catch (e) { if (e === COMPLEX) image(el); else throw e; }
    }
    function listBlock(el) {
      try {
        const ordered = el.tagName === "OL";
        const start = +(el.getAttribute("start") || 1);
        const cs = getComputedStyle(el);
        const indent = parseFloat(cs.paddingLeft);
        const paras = [...el.children].map((li, k) => para(li, { bullet: ordered ? { num: start + k, color: hex(getComputedStyle(li, "::marker").color) } : { char: "•", color: hex(getComputedStyle(li, "::before").color) }, indent, spaceBefore: k ? Math.max(0, li.getBoundingClientRect().top - el.children[k - 1].getBoundingClientRect().bottom) : 0 }));
        const r = rel(el.getBoundingClientRect(), s);
        text(el, paras, { x: r.x, y: r.y, w: r.w, h: r.h });
      } catch (e) { if (e === COMPLEX) image(el); else throw e; }
    }
    function tableBlock(el) {
      try {
        const r = rel(el.getBoundingClientRect(), s);
        const rows = [...el.rows].map((tr) => ({
          h: tr.getBoundingClientRect().height,
          cells: [...tr.cells].map((td) => {
            const cs = getComputedStyle(td);
            return { paras: [para(td)], fill: hex(cs.backgroundColor), pad: [parseFloat(cs.paddingTop), parseFloat(cs.paddingRight), parseFloat(cs.paddingBottom), parseFloat(cs.paddingLeft)], span: td.colSpan || 1 };
          }),
        }));
        const first = [...el.rows].find((tr) => [...tr.cells].every((c) => c.colSpan === 1));
        const cols = [...first.cells].map((c) => c.getBoundingClientRect().width);
        const bc = hex(getComputedStyle(el.rows[0].cells[0]).borderTopColor);
        items.push(Object.assign({ kind: "table", rows, cols, border: bc }, r));
      } catch (e) { if (e === COMPLEX) image(el); else throw e; }
    }
    function mathBlock(el) {
      // a tight crop around the formulas
      const ks = [...el.querySelectorAll(".katex-html")];
      if (!ks.length) return;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      ks.forEach((k) => { const q = k.getBoundingClientRect(); x0 = Math.min(x0, q.left); y0 = Math.min(y0, q.top); x1 = Math.max(x1, q.right); y1 = Math.max(y1, q.bottom); });
      const pad = 4;
      image(el, { x: x0 - s.left - pad, y: y0 - s.top - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad });
    }
    function block(el) {
      if (!visible(el)) return;
      const x = el.dataset.x;
      if (x === "text") return textBlock(el);
      if (x === "list") return listBlock(el);
      if (x === "note") { rectOf(el); return textBlock2(el); }
      if (x === "table") return tableBlock(el);
      if (x === "math") return mathBlock(el);
      if (x === "img" || x === "widget") return image(el, figureBox(el));
      if (x === "answer" || x === "keyeq" || x === "fill") { rectOf(el); return children(el); }
      if (x === "box") { rectOf(el); return textBlock2(el); }
      if (x === "rule") return rectOf(el);
      if (x === "mcq") { [...el.children].forEach((c) => (c.classList.contains("mcq-opts") ? [...c.children].forEach((o) => block(o)) : block(c))); return; }
      if (x === "mcqopt") { rectOf(el); return optBlock(el); }
      if (x === "steps" || x === "group" || x === "prob" || x === "flow" || x === "draw" || x === "parts" || x === "defs") return children(el);
      if (x === "space") return;
      children(el);
    }
    // a text box inside a box with padding: the content box
    function textBlock2(el) {
      try { text(el, [para(el)], contentBox(el, s)); } catch (e) { if (e === COMPLEX) image(el); else throw e; }
    }
    // an MCQ option: the letter and the text have a 14px gap in a flex row = one en space at 28px
    function optBlock(el) {
      try { const p = para(el); if (p.runs.length) p.runs[0].t += " "; text(el, [p], contentBox(el, s)); } catch (e) { if (e === COMPLEX) image(el); else throw e; }
    }
    function children(el) {
      [...el.children].forEach((c) => {
        if (c.dataset && c.dataset.x) block(c);
        else if (c.classList.contains("st-lab") || c.classList.contains("ans-lab")) { if (visible(c)) textBlock(c); }
        else children(c);
      });
    }

    // a slide with its own background (a divider)
    const ground = hex(getComputedStyle(slide).backgroundColor);
    if (ground) items.push({ kind: "rect", fill: ground, x: 0, y: 0, w: STAGE_W, h: STAGE_H, radius: 0 });
    // head
    ["kicker", "num", "title"].forEach((k) => { const el = slide.querySelector('[data-x="' + k + '"]'); if (el && el.textContent.trim()) textBlock(el); });
    const body = slide.querySelector(".s-body");
    if (slide.classList.contains("cover")) {
      listBlock(body.querySelector(".cover-map"));
      image(body.querySelector(".cover-pic"));
      const foot = body.querySelector(".cover-foot");
      const fr = rel(foot.getBoundingClientRect(), s);
      items.push({ kind: "rect", fill: hex(getComputedStyle(foot).borderTopColor), x: fr.x, y: fr.y, w: fr.w, h: 2, radius: 0 });
      [...foot.children].forEach((c) => textBlock(c));
    } else children(body);
    return { n: +slide.dataset.n, items };
  }

  window.__EXPORT = window.__EXPORT || {};
  window.__EXPORT.dump = dumpSlide;
})();
