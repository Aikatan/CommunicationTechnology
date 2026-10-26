/* ============================================================
   app.js - course plan, home page, router, theme, instructor sign-in,
   print view (PDF export).
   ============================================================ */
(function () {
  const h = App.h;

  App.PLAN = [
    { id: "00", week: 1, title: "Course Guide", blurb: "Course information, schedule, assessment and how to use this website." },
    { id: "01", week: 1, title: "Fundamentals of Communication Systems", blurb: "Elements of a communication system, channel impairments, limits, modulation and frequency bands." },
    { id: "02", week: 2, title: "Signal and System Analysis", blurb: "Signal models, phasors, energy and power, special signals, LTI systems, convolution and filters." },
    { id: "03", week: 3, title: "Signal Spectrum", blurb: "Line spectra, two-sided spectra, Fourier series, power spectrum and bandwidth." },
    { id: "04", week: 4, title: "Fourier Transform and Applications", blurb: "Fourier transform pairs and properties, modulation theorem and filtering." },
    { id: "05", week: 5, title: "Sampling and Quantization", blurb: "Nyquist sampling theorem, aliasing, reconstruction, quantization and SQNR." },
    { id: "06", week: 6, title: "Amplitude Modulation", blurb: "AM, DSB-SC, SSB and VSB, power, envelope detection and the superheterodyne receiver." },
    { id: "07", week: 7, title: "Angle Modulation", blurb: "FM and PM, frequency deviation, modulation index, Bessel spectrum and Carson's rule." },
    { sep: "Week 8: Midterm examination" },
    { id: "08", week: 9, title: "Pulse Modulation and Baseband Coding", blurb: "PAM, PWM, PPM, PCM, delta modulation and line coding." },
    { id: "09", week: 10, title: "Multiplexing", blurb: "FDM, TDM, the T1 and E1 hierarchy, WDM, CDMA and OFDM." },
    { id: "10", week: 11, title: "Noise: Spectrum and Power", blurb: "Thermal noise, power spectral density, SNR, noise figure and cascaded stages." },
    { id: "11", week: 12, title: "Digital Modulation", blurb: "ASK, FSK, PSK, QPSK and QAM, constellations, bandwidth and bit errors." },
    { id: "12", week: 13, title: "Radio Wave Propagation", blurb: "Antennas, propagation modes, radio horizon, multipath, path loss and link budget." },
    { id: "13", week: 13, title: "Microwave, Satellite and Fibre-Optic Communication", blurb: "Microwave links, satellite orbits and links, optical fibre and power budget." },
    { sep: "Week 14: Presentations · Week 15: Review · Week 16: Final examination" },
  ];

  /* ---------- home ---------- */
  function renderHome() {
    App.deck = null;
    const view = document.getElementById("view");
    view.innerHTML = "";
    document.getElementById("topLoc").textContent = "";
    const grid = h("div", { class: "ch-grid" });
    App.PLAN.forEach((p) => {
      if (p.sep) { grid.appendChild(h("div", { class: "ch-sep" }, p.sep)); return; }
      const ready = !!App.getChapter(p.id);
      grid.appendChild(h("a", { class: "ch-card" + (ready ? "" : " soon"), href: ready ? "#/c/" + p.id : null },
        h("span", { class: "num" }, "Chapter " + Number(p.id) + " · Week " + p.week + (ready ? "" : " · in preparation")),
        h("h3", null, p.title),
        h("p", null, p.blurb)));
    });
    view.appendChild(h("div", { class: "home" }, h("div", { class: "home-in" },
      h("h1", null, "Communication Technology"),
      h("p", { class: "sub" }, "010741104 · Lecture slides with interactive figures. Open a chapter and use → / ← (or a presenter remote) to move through the slides. Press F for full screen and O for the outline."),
      grid)));
  }

  /* ---------- print view: every slide of a chapter, one per page (PDF) ---------- */
  function renderPrint(chId) {
    const ch = App.getChapter(chId);
    const view = document.getElementById("view");
    view.innerHTML = "";
    if (!ch) return;
    const slides = App.chapterSlides(ch);
    const pages = h("div", { class: "print-pages" });
    slides.forEach((s, i) => {
      const S = App.renderSlide(s, ch, i);
      S.setFrag(S.frags);
      S.setAnswer(App.mode.answers);
      const st = h("div", { class: "stage print-stage" }, S.el);
      pages.appendChild(h("div", { class: "print-page" }, st));
    });
    view.appendChild(pages);
  }

  /* ---------- router ---------- */
  function route() {
    const hash = location.hash || "#/";
    const m = hash.match(/^#\/c\/(\d\d)(?:\/(\d+))?$/);
    if (App.mode.export === "print" && m) { renderPrint(m[1]); return; }
    if (m) App.openDeck(m[1], m[2] ? +m[2] : 1);
    else renderHome();
  }

  /* ---------- theme ---------- */
  function setTheme(t) { document.body.dataset.theme = t; }
  if (App.isStatic) setTheme("light");
  else { let t = null; try { t = localStorage.getItem("ct_theme"); } catch (e) {} setTheme(t || "light"); }
  document.getElementById("themeBtn").addEventListener("click", (e) => {
    const next = document.body.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem("ct_theme", next); } catch (err) {}
    e.currentTarget.blur();
    window.dispatchEvent(new CustomEvent("themechange"));
  });
  document.getElementById("fsBtn").addEventListener("click", (e) => { App.toggleFullscreen(); e.currentTarget.blur(); });

  /* ---------- instructor sign-in (as on the Computer Programming site) ---------- */
  const instrBtn = document.getElementById("instrBtn");
  function syncInstr() {
    const on = App.instructor;
    instrBtn.classList.toggle("on", on);
    instrBtn.querySelector(".instr-label").textContent = on ? "Instructor: on" : "Instructor";
    instrBtn.title = on ? "Instructor mode is on. Click to sign out." : "Instructor sign-in";
    document.body.classList.toggle("instructor-mode", on);
  }
  function openInstrDialog() {
    if (document.querySelector(".instr-overlay")) return;
    const user = h("input", { class: "instr-input", type: "text", autocomplete: "username", autocapitalize: "none", spellcheck: "false", id: "instrUser" });
    const pass = h("input", { class: "instr-input", type: "password", autocomplete: "current-password", id: "instrPass" });
    const msg = h("div", { class: "instr-msg", role: "alert" });
    const signIn = h("button", { class: "nav-btn primary", type: "submit" }, "Sign in");
    const cancel = h("button", { class: "nav-btn", type: "button" }, "Cancel");
    const form = h("form", { class: "instr-dialog", role: "dialog", "aria-modal": "true", novalidate: "" },
      h("h2", { class: "instr-title" }, "Instructor sign-in"),
      h("label", { class: "instr-field", for: "instrUser" }, "Username"), user,
      h("label", { class: "instr-field", for: "instrPass" }, "Password"), pass,
      msg, h("div", { class: "instr-actions" }, cancel, signIn));
    const overlay = h("div", { class: "instr-overlay" }, form);
    function close() { overlay.remove(); document.removeEventListener("keydown", onKey, true); instrBtn.blur(); }
    function onKey(e) { if (e.key === "Escape") { e.preventDefault(); close(); } }
    document.addEventListener("keydown", onKey, true);
    overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });
    cancel.addEventListener("click", close);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      signIn.disabled = true;
      let res = "wrong";
      try { res = await App.checkInstructorLogin(user.value.trim(), pass.value); } catch (err) { res = "nocrypto"; }
      signIn.disabled = false;
      if (res === "ok") { close(); App.setInstructor(true); return; }
      msg.textContent = res === "nocrypto" ? "This page cannot check the login. Open the site with https or on localhost."
        : res === "unset" ? "The instructor login is not set. Run tools/set-instructor-login.py."
        : "The username or the password is not correct.";
      pass.value = ""; pass.focus();
    });
    document.body.appendChild(overlay);
    user.focus();
  }
  instrBtn.addEventListener("click", () => { if (App.instructor) { App.setInstructor(false); instrBtn.blur(); } else openInstrDialog(); });
  document.addEventListener("instructorchange", () => { syncInstr(); if (App.deck) App.deck.redraw(); });
  syncInstr();

  /* ---------- go ---------- */
  App.buildIndex();
  if (App.isStatic) document.body.classList.add("export");
  window.addEventListener("hashchange", route);
  route();
})();
