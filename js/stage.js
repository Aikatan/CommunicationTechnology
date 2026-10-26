/* ============================================================
   stage.js - scales the 1280 x 720 stage to fit the deck area
   (letterboxed), fullscreen, and the nav bar peek in fullscreen.
   Pointer positions inside the stage: App.stagePoint(event).
   ============================================================ */
(function () {
  const W = 1280, H = 720;
  App.stageScale = 1;

  App.fitStage = function () {
    const stage = document.getElementById("stage");
    if (!stage) return;
    if (App.isStatic) { stage.style.transform = "none"; App.stageScale = 1; return; }
    const area = stage.parentElement;
    const aw = area.clientWidth, ah = area.clientHeight;
    const pad = document.body.classList.contains("fs") ? 0 : 12;
    const s = Math.max(0.1, Math.min((aw - 2 * pad) / W, (ah - 2 * pad) / H));
    const x = Math.round((aw - W * s) / 2), y = Math.round((ah - H * s) / 2);
    stage.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ")";
    App.stageScale = s;
    window.dispatchEvent(new CustomEvent("stagescale", { detail: { scale: s } }));
  };
  window.addEventListener("resize", App.fitStage);

  App.stagePoint = function (e) {
    const r = document.getElementById("stage").getBoundingClientRect();
    return { x: (e.clientX - r.left) / App.stageScale, y: (e.clientY - r.top) / App.stageScale };
  };

  App.toggleFullscreen = function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  };
  document.addEventListener("fullscreenchange", () => {
    document.body.classList.toggle("fs", !!document.fullscreenElement);
    requestAnimationFrame(App.fitStage);
  });

  // in fullscreen the nav bar is hidden; moving the mouse shows it for a moment
  let peekTimer = 0;
  document.addEventListener("mousemove", () => {
    if (!document.body.classList.contains("fs")) return;
    document.body.classList.add("nav-peek");
    clearTimeout(peekTimer);
    peekTimer = setTimeout(() => document.body.classList.remove("nav-peek"), 2200);
  });
})();
