/* ============================================================
   anim.js - motion for widgets.
   App.anim.loop(fn)      fn(tSeconds, dtSeconds) every frame while running;
                          returns { start(), stop(), running }. Never runs in export mode.
   App.anim.stepper(o)    a row with a note, Prev / Next and "k / n". The deck's
                          forward/back keys step it first (returned step(dir)).
     o: { steps: [{ note, ... }], onStep(i, instant), start: 0 }
   App.anim.tween(from, to, ms, fn) -> promise; eases between two numbers.
   ============================================================ */
(function () {
  const h = App.h;
  const A = (App.anim = {});
  const reduce = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  A.ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  A.loop = function (fn) {
    let id = 0, last = 0, t = 0;
    const L = {
      running: false,
      start() {
        if (L.running || App.isStatic) return;
        L.running = true; last = 0;
        const tick = (ms) => {
          if (!L.running) return;
          const dt = last ? Math.min(0.05, (ms - last) / 1000) : 0;
          last = ms; t += dt;
          fn(t, dt);
          id = requestAnimationFrame(tick);
        };
        id = requestAnimationFrame(tick);
      },
      stop() { L.running = false; cancelAnimationFrame(id); },
      reset() { t = 0; },
    };
    return L;
  };

  A.tween = function (from, to, ms, fn) {
    return new Promise((resolve) => {
      if (App.isStatic || reduce() || ms <= 0) { fn(to, 1); resolve(); return; }
      const t0 = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / ms);
        fn(from + (to - from) * A.ease(k), k);
        if (k < 1) requestAnimationFrame(tick); else resolve();
      };
      requestAnimationFrame(tick);
    });
  };

  A.stepper = function (o) {
    const n = o.steps.length;
    let i = o.start || 0;
    const note = h("div", { class: "as-note" });
    const count = h("span", { class: "as-count" });
    const prev = App.ui.button("‹", () => go(i - 1, false));
    const next = App.ui.button("›", () => go(i + 1, false));
    const el = h("div", { class: "as-row" }, note, prev, next, count);
    function go(k, instant) {
      k = Math.max(0, Math.min(n - 1, k));
      i = k;
      note.innerHTML = App.rich(o.steps[i].note || "");
      count.textContent = (i + 1) + " / " + n;
      prev.disabled = App.isStatic || i === 0;
      next.disabled = App.isStatic || i === n - 1;
      o.onStep && o.onStep(i, instant || reduce());
    }
    const S = {
      el,
      get index() { return i; },
      go,
      // deck keys: returns true when the stepper used the key
      step(dir) {
        if (dir > 0 && i < n - 1) { go(i + 1, false); return true; }
        if (dir < 0 && i > 0) { go(i - 1, false); return true; }
        return false;
      },
      // arriving at the slide: forward starts at step 1, back shows the last step
      onShow(dir) { go(App.isStatic ? (o.staticStep != null ? o.staticStep : n - 1) : dir < 0 ? n - 1 : 0, true); },
    };
    go(i, true);
    return S;
  };
})();
