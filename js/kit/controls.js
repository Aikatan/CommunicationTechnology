/* ============================================================
   controls.js - sliders, buttons, segmented choices and read-outs
   for widgets. All at the slide text size. In export mode the controls
   are drawn disabled at their default values.
   ============================================================ */
(function () {
  const h = App.h;
  const ui = (App.ui = {});

  // label: HTML before the value (e.g. "$\\mu$ ="); fmt(v) -> value text; unit after the value
  ui.slider = function (label, o, onInput) {
    const val = h("b");
    // a range input snaps to min + k*step: move min (by less than one step) so the start value is exact
    let min = o.min, max = o.max;
    if (o.step && o.value != null) {
      // (rounded, so that float noise such as -1e-17 does not show as "−0.00")
      const tidy = (v) => +v.toFixed(10) + 0;
      min = tidy(o.value - Math.floor((o.value - o.min) / o.step + 1e-9) * o.step);
      max = tidy(min + Math.floor((o.max - min) / o.step + 1e-9) * o.step);
    }
    const input = h("input", { class: "w-range", type: "range", min, max, step: o.step || "any", value: o.value });
    input.style.width = (o.w || 220) + "px";
    const fmt = o.fmt || ((v) => App.fmt(v, o.digits == null ? 2 : o.digits));
    const el = h("label", { class: "w-slider" }, h("span", { html: App.rich(label) }), val, o.unit ? h("span", { html: App.rich(o.unit) }) : null, input);
    const show = () => { val.innerHTML = App.rich(fmt(+input.value)); };
    input.addEventListener("input", () => { show(); onInput && onInput(+input.value); });
    // keep the arrow keys for the deck: a focused slider gives the focus back on release
    input.addEventListener("change", () => input.blur());
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === " " || e.key === "PageUp" || e.key === "PageDown") { e.preventDefault(); input.blur(); }
    });
    if (App.isStatic) input.disabled = true;
    show();
    return { el, input, get: () => +input.value, set(v) { input.value = v; show(); } };
  };

  ui.button = function (text, onClick, o) {
    const b = h("button", { class: "w-btn" + (o && o.cls ? " " + o.cls : ""), type: "button", html: App.rich(text) });
    b.addEventListener("click", (e) => { onClick && onClick(e); b.blur(); });
    if (App.isStatic) b.disabled = true;
    return b;
  };

  // options: [[value, label], ...]
  ui.seg = function (options, value, onChange) {
    const el = h("div", { class: "w-seg" });
    let cur = value;
    const btns = options.map(([v, lab]) => {
      const b = h("button", { class: "w-btn" + (v === cur ? " on" : ""), type: "button", html: App.rich(lab) });
      b.addEventListener("click", () => { api.set(v); onChange && onChange(v); b.blur(); });
      if (App.isStatic) b.disabled = true;
      el.appendChild(b);
      return [v, b];
    });
    const api = { el, get: () => cur, set(v) { cur = v; btns.forEach(([x, b]) => b.classList.toggle("on", x === v)); } };
    return api;
  };

  ui.toggle = function (label, on, onChange) {
    const b = h("button", { class: "w-btn" + (on ? " on" : ""), type: "button", html: App.rich(label) });
    let st = !!on;
    b.addEventListener("click", () => { st = !st; b.classList.toggle("on", st); onChange && onChange(st); b.blur(); });
    if (App.isStatic) b.disabled = true;
    return { el: b, get: () => st, set(v) { st = !!v; b.classList.toggle("on", st); } };
  };

  ui.read = function (html) {
    const el = h("span", { class: "w-read", html: App.rich(html || "") });
    let last = null;
    return { el, set(x) { if (x !== last) { last = x; el.innerHTML = App.rich(x); } } };
  };

  ui.row = (...els) => h("div", { class: "w-ctrl" }, ...els.map((e) => (e && e.el) || e));
})();
