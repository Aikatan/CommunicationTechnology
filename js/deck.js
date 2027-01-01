/* ============================================================
   deck.js - builds the slides of a chapter and runs the deck:
   navigation, fragments, answers, outline, black screen, export hooks.
   Slide numbers are 1-based and include the cover, so that the URL
   (#/c/05/12), the PowerPoint slide number and the PDF page agree.
   ============================================================ */
(function () {
  const h = App.h;

  App.KINDS = {
    concept: "Concept", visual: "Illustration", example: "Example", practice: "Practice", quick: "Quick calculation",
    summary: "Summary", formulas: "Key formulas", terms: "Key terms", review: "Review questions",
    homework: "Homework", divider: "Part", info: "Course guide",
  };

  /* ---- the slide list of a chapter: the cover, then the authored slides ---- */
  App.chapterSlides = function (ch) {
    const parts = [];
    ch.slides.forEach((s) => { if (s.part && !parts.includes(s.part)) parts.push(s.part); });
    const cover = { cover: true, kicker: "Chapter " + App.chNo(ch.id) + (ch.reserve ? " · Reserve chapter" : ch.week ? " · Week " + ch.week : ""), title: ch.title, parts: ch.coverParts || parts };
    return [cover].concat(ch.slides);
  };

  /* ---- the cover picture: a carrier whose amplitude follows a message (no text) ---- */
  function coverArt() {
    const sv = App.sv, W = 470, H = 330, mid = H / 2;
    const svg = sv("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, class: "cover-art" });
    const env = (x) => 0.55 + 0.4 * Math.sin(2 * Math.PI * x / W * 1.5 + 0.6);
    let up = "", lo = "", car = "";
    for (let x = 0; x <= W; x += 2) {
      const e = env(x) * (mid - 20);
      up += (x ? "L" : "M") + x + "," + (mid - e).toFixed(1);
      lo += (x ? "L" : "M") + x + "," + (mid + e).toFixed(1);
    }
    for (let x = 0; x <= W; x += 1) car += (x ? "L" : "M") + x + "," + (mid - env(x) * (mid - 20) * Math.cos(2 * Math.PI * x / 22)).toFixed(1);
    svg.append(
      sv("rect", { x: 0, y: 0, width: W, height: H, rx: 18, class: "cover-bg" }),
      sv("path", { d: car, class: "cover-car" }),
      sv("path", { d: up, class: "cover-env" }),
      sv("path", { d: lo, class: "cover-env" }));
    return h("div", { class: "cover-pic", "data-x": "widget" }, svg);
  }

  /* ---- one slide -> { el, frags, widgets, hasAnswer, setFrag(n), setAnswer(on) } ---- */
  App.renderSlide = function (s, ch, idx) {
    const ctx = { slide: s, widgets: [] };
    const el = h("div", { class: "slide" + (s.cover ? " cover" : "") + (s.kind ? " kind-" + s.kind : "") + (ch.pt && !s.cover ? " pt" + ch.pt : ""), "data-n": idx + 1 });
    const kick = s.kicker || ((App.KINDS[s.kind] || "") + (s.part ? " · " + s.part : ""));
    el.appendChild(h("div", { class: "s-head" },
      h("div", { class: "s-kicker", "data-x": "kicker" }, kick),
      h("div", { class: "s-num", "data-x": "num" }, "Ch " + ch.id.replace(/-(\d)$/, " ($1)").replace("-", "–") + " · " + (idx + 1))));
    el.appendChild(h("h2", { class: "s-title", "data-x": "title" }, s.title || ""));
    const body = h("div", { class: "s-body" });
    el.appendChild(body);

    if (s.cover) {
      const ol = h("ol", { class: "cover-map", "data-x": "list" });
      s.parts.forEach((p) => ol.appendChild(h("li", null, p)));
      body.appendChild(h("div", { class: "cover-grid" }, ol, coverArt()));
      body.appendChild(h("div", { class: "cover-foot", "data-x": "foot" },
        h("span", null, "010741104 Communication Technology"), h("span", null, "IEE KMUTNB")));
    } else {
      if (s.vcenter) body.classList.add("v-center");
      (s.top || []).forEach((b) => body.appendChild(App.renderBlock(b, ctx)));
      let colEls = null;
      if (s.cols) {
        const cols = h("div", { class: "s-cols" });
        if (s.colw) { cols.style.setProperty("--ca", s.colw[0] + "fr"); cols.style.setProperty("--cb", s.colw[1] + "fr"); }
        colEls = s.cols.map((list) => {
          const c = h("div", { class: "s-col" });
          list.forEach((b) => c.appendChild(App.renderBlock(b, ctx)));
          cols.appendChild(c);
          return c;
        });
        body.appendChild(cols);
      }
      (s.blocks || []).forEach((b) => body.appendChild(App.renderBlock(b, ctx)));
      (s.bottom || []).forEach((b) => body.appendChild(App.renderBlock(b, ctx)));
      // picture sources: small footnotes at the foot of the slide
      (s.src || []).forEach((b, i) => {
        const e = App.renderBlock(b, ctx);
        e.classList.add("foot");
        if (!i) e.classList.add("foot-first");
        body.appendChild(e);
      });
      if (s.answer) {
        const box = h("div", { class: "answer ans-hidden", "data-x": "answer" }, h("div", { class: "ans-lab" }, "Answer"));
        s.answer.forEach((b) => box.appendChild(App.renderBlock(b, ctx)));
        const target = (colEls && s.answerCol != null && colEls[s.answerCol]) || body;
        target.appendChild(box);
        // a worked answer (EX) is shown one step at a time with the step buttons: the labels
        // (Given, Find, Model, Solve, Check) stay, the step bodies count as answer steps
        box.querySelectorAll("[data-frag]").forEach((e) => {
          if (!e.classList.contains("st-lab")) e.dataset.astep = e.dataset.frag;
          delete e.dataset.frag;
        });
      }
    }

    const fragEls = [...el.querySelectorAll("[data-frag]")];
    const frags = fragEls.reduce((m, e) => Math.max(m, +e.dataset.frag), 0);
    const stepEls = [...el.querySelectorAll("[data-astep]")];
    const asteps = stepEls.reduce((m, e) => Math.max(m, +e.dataset.astep), 0);
    const hasAnswer = !!(s.answer || asteps || el.querySelector(".mcq-opt[data-right]"));
    return {
      el, frags, asteps, widgets: ctx.widgets, hasAnswer, frag: 0, astep: 0, answer: false,
      setFrag(n) {
        this.frag = n;
        fragEls.forEach((e) => e.classList.toggle("frag-off", +e.dataset.frag > n));
      },
      setAStep(n) {
        this.astep = Math.max(0, Math.min(asteps, n));
        stepEls.forEach((e) => e.classList.toggle("frag-off", +e.dataset.astep > this.astep));
      },
      setAnswer(on) {
        this.answer = on;
        el.querySelectorAll(".answer").forEach((a) => a.classList.toggle("ans-hidden", !on));
        el.querySelectorAll(".mcq-opt[data-right]").forEach((o) => o.classList.toggle("right", on));
        // a printed or exported answer shows every step; on screen the steps start hidden
        this.setAStep(on && App.isStatic ? asteps : 0);
      },
    };
  };

  /* ---- the running deck ---- */
  App.deck = null;

  App.openDeck = function (chId, n1) {
    const ch = App.getChapter(chId);
    const view = document.getElementById("view");
    view.innerHTML = "";
    if (!ch) { view.appendChild(h("div", { class: "home" }, h("p", null, "Chapter not found: " + chId))); return; }
    const slides = App.chapterSlides(ch);
    const area = h("div", { class: "deck-area" });
    const stage = h("div", { class: "stage", id: "stage" });
    area.appendChild(stage);
    view.appendChild(area);

    const prev = h("button", { class: "nav-btn", title: "Previous (←)" }, "‹ Prev");
    const outline = h("button", { class: "nav-btn", title: "Outline (O)" }, "☰ Outline");
    const loc = h("span", { class: "nav-loc" });
    const prog = h("div", { class: "nav-prog" }, h("span"));
    const count = h("span", { class: "nav-count" });
    const ansBtn = h("button", { class: "nav-btn", title: "Show or hide the answer (A)", hidden: true }, "Answer");
    const stepBack = h("button", { class: "nav-btn step", title: "Hide the last answer step ([)", hidden: true }, "‹ Step");
    const stepFwd = h("button", { class: "nav-btn step", title: "Show the next answer step (] or S)", hidden: true }, "Step ›");
    const next = h("button", { class: "nav-btn primary", title: "Next (→ or Space)" }, "Next ›");
    const nav = h("div", { class: "deck-nav" }, prev, outline, loc, prog, count, ansBtn, stepBack, stepFwd, next);
    view.appendChild(nav);

    const cache = [];
    const D = { ch, slides, i: 0, cur: null };
    App.deck = D;
    const top = document.getElementById("topLoc");
    if (top) top.textContent = "Chapter " + App.chNo(ch.id) + ". " + ch.title;

    function get(i) { if (!cache[i]) cache[i] = App.renderSlide(slides[i], ch, i); return cache[i]; }

    // dir > 0: arrived moving forward (fragments hidden); dir < 0: moving back (all shown)
    function draw(dir) {
      if (D.cur) D.cur.widgets.forEach((w) => w.onHide && w.onHide());
      const S = get(D.i);
      D.cur = S;
      stage.replaceChildren(S.el);
      S.setFrag(App.isStatic || dir < 0 ? S.frags : 0);
      S.setAnswer(App.isStatic ? App.mode.answers : false);
      S.widgets.forEach((w) => w.onShow && w.onShow(dir));
      count.textContent = (D.i + 1) + " / " + slides.length;
      prog.firstChild.style.width = ((D.i + 1) / slides.length * 100) + "%";
      const s = slides[D.i];
      loc.textContent = s.cover ? ch.title : (s.part || ch.title);
      ansBtn.hidden = !(App.instructor && S.hasAnswer);
      ansBtn.classList.toggle("primary", false);
      stepButtons();
      if (!App.isStatic) history.replaceState(null, "", "#/c/" + ch.id + "/" + (D.i + 1));
    }
    // the step buttons appear while a worked answer is open
    function stepButtons() {
      const S = D.cur, on = !!(App.instructor && S && S.answer && S.asteps);
      stepBack.hidden = stepFwd.hidden = !on;
      if (!on) return;
      stepBack.disabled = S.astep <= 0;
      stepFwd.disabled = S.astep >= S.asteps;
      stepFwd.textContent = S.astep >= S.asteps ? "Step " + S.asteps + "/" + S.asteps : "Step " + (S.astep + 1) + "/" + S.asteps + " ›";
    }
    D.answerStep = function (dir) {
      const S = D.cur;
      if (!App.instructor || !S.hasAnswer || !S.asteps) return;
      if (!S.answer) { S.setAnswer(true); S.setFrag(S.frags); ansBtn.classList.toggle("primary", true); }
      else S.setAStep(S.astep + dir);
      stepButtons();
    };
    D.draw = draw;
    D.redraw = () => { cache.length = 0; D.cur = null; draw(1); };

    function chapterStep(delta) {
      const all = App.openChapters(), k = all.indexOf(ch) + delta;
      if (k < 0 || k >= all.length) return;
      location.hash = "#/c/" + all[k].id + (delta < 0 ? "/9999" : "/1");
    }
    function goNext() { if (D.i < slides.length - 1) { D.i++; draw(1); } else chapterStep(1); }
    function goPrev() { if (D.i > 0) { D.i--; draw(-1); } else chapterStep(-1); }
    // forward/back key: a widget stepper first, then fragments, then the slide
    D.key = function (dir) {
      const S = D.cur;
      for (const w of S.widgets) if (w.step && w.step(dir)) return;
      if (dir > 0 && S.frag < S.frags) { S.setFrag(S.frag + 1); return; }
      if (dir < 0 && S.frag > 0) { S.setFrag(S.frag - 1); return; }
      if (dir > 0) goNext(); else goPrev();
    };
    D.toggleAnswer = function () {
      if (!App.instructor || !D.cur.hasAnswer) return;
      D.cur.setAnswer(!D.cur.answer);
      if (D.cur.answer) D.cur.setFrag(D.cur.frags);
      ansBtn.classList.toggle("primary", D.cur.answer);
      stepButtons();
    };
    D.jump = function (i) { D.i = Math.max(0, Math.min(slides.length - 1, i)); draw(1); };

    prev.addEventListener("click", () => D.key(-1));
    next.addEventListener("click", () => D.key(1));
    ansBtn.addEventListener("click", () => { D.toggleAnswer(); ansBtn.blur(); });
    stepBack.addEventListener("click", () => { D.answerStep(-1); stepBack.blur(); });
    stepFwd.addEventListener("click", () => { D.answerStep(1); stepFwd.blur(); });
    outline.addEventListener("click", () => openOutline());

    function openOutline() {
      if (document.querySelector(".outline")) return;
      const panel = h("div", { class: "outline-panel" });
      let part = null;
      slides.forEach((s, n) => {
        if (s.part && s.part !== part) { part = s.part; panel.appendChild(h("div", { class: "outline-part" }, s.part)); }
        const it = h("div", { class: "outline-item" + (n === D.i ? " cur" : "") },
          h("span", { class: "k" }, String(n + 1)), h("span", null, s.title || ""));
        it.addEventListener("click", () => { close(); D.jump(n); });
        panel.appendChild(it);
      });
      const ov = h("div", { class: "outline" }, panel);
      ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
      function close() { ov.remove(); document.removeEventListener("keydown", esc, true); }
      function esc(e) { if (e.key === "Escape" || e.key === "o" || e.key === "O") { e.preventDefault(); e.stopPropagation(); close(); } }
      document.addEventListener("keydown", esc, true);
      document.body.appendChild(ov);
      const cur = panel.querySelector(".cur");
      if (cur) cur.scrollIntoView({ block: "center" });
    }
    D.openOutline = openOutline;

    const start = n1 == null ? 0 : (n1 >= 9999 ? slides.length - 1 : n1 - 1);
    D.i = Math.max(0, Math.min(slides.length - 1, start));
    App.fitStage();
    draw(n1 >= 9999 ? -1 : 1);
  };

  /* ---- keyboard ---- */
  document.addEventListener("keydown", (e) => {
    const D = App.deck;
    if (!D || App.isStatic) return;
    if (document.querySelector(".outline, .instr-overlay")) return;
    const t = e.target;
    if (t && (t.tagName === "INPUT" && t.type !== "range" || t.tagName === "TEXTAREA")) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || (k === " " && !e.shiftKey)) { e.preventDefault(); D.key(1); }
    else if (k === "ArrowLeft" || k === "PageUp" || (k === " " && e.shiftKey)) { e.preventDefault(); D.key(-1); }
    else if (k === "Home") { e.preventDefault(); D.jump(0); }
    else if (k === "End") { e.preventDefault(); D.jump(D.slides.length - 1); }
    else if (k === "o" || k === "O" || k === "Escape") { if (k !== "Escape" || !document.fullscreenElement) { e.preventDefault(); D.openOutline(); } }
    else if (k === "a" || k === "A") { e.preventDefault(); D.toggleAnswer(); }
    else if (k === "]" || k === "s" || k === "S") { e.preventDefault(); D.answerStep(1); }
    else if (k === "[") { e.preventDefault(); D.answerStep(-1); }
    else if (k === "f" || k === "F") { e.preventDefault(); App.toggleFullscreen(); }
    else if (k === "b" || k === "B" || k === ".") { e.preventDefault(); App.toggleBlack(); }
  });

  App.toggleBlack = function () {
    const el = document.querySelector(".blackout");
    if (el) { el.remove(); return; }
    const b = h("div", { class: "blackout" });
    b.addEventListener("click", () => b.remove());
    document.body.appendChild(b);
  };

  /* ---- export hooks (tools/export.mjs, tools/audit.mjs) ---- */
  window.__EXPORT = {
    count: () => (App.deck ? App.deck.slides.length : 0),
    // show slide i (0-based) with every fragment; resolves when fonts, images and widgets are ready
    go: async function (i) {
      App.deck.jump(i);
      App.deck.cur.setFrag(App.deck.cur.frags);
      App.deck.cur.setAnswer(App.mode.answers);
      return __EXPORT.ready();
    },
    ready: async function () {
      await document.fonts.ready;
      const imgs = [...document.querySelectorAll(".stage img")];
      await Promise.all(imgs.map((im) => (im.complete ? Promise.resolve() : im.decode().catch(() => {}))));
      await Promise.all((App.deck && App.deck.cur ? App.deck.cur.widgets : []).map((w) => w.ready || Promise.resolve()));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return true;
    },
  };
})();
