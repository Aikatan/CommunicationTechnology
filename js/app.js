/* ============================================================
   app.js - course plan, home page, router, theme, instructor sign-in,
   print view (PDF export).
   ============================================================ */
(function () {
  const h = App.h;

  // Chapters 6 to 8: two short chapters, or the three long ones (App.SHORT_6_8 in core.js)
  const SHORT = [
    { id: "06-08-1", week: 6, title: "Sampling, Quantization and PCM", blurb: "The sampling theorem, aliasing, sample and hold, quantization, pulse code modulation and line codes." },
    { id: "06-08-2", week: 7, title: "Pulse Modulation and Multiplexing", blurb: "PAM, PWM and PPM, PWM for motors, and how signals share a channel: FDM, TDM, WDM, CDMA and OFDM." },
  ];
  const LONG = [
    { id: "06", week: 6, title: "Sampling and Quantization", blurb: "The sampling theorem, aliasing, sample and hold, reconstruction, quantization, SQNR and companding." },
    { id: "07", week: 7, title: "Pulse Modulation and Baseband Coding", blurb: "PAM, PWM and PPM, PWM for motors and inverters, PCM, line codes and delta modulation." },
    { id: "08", week: 9, title: "Multiplexing", blurb: "FDM, TDM, E1 and T1 lines, WDM, CDMA, OFDM, and the choice of a method." },
  ];
  const noWeek = ({ week, ...c }) => c;

  App.PLAN = [
    { id: "00", week: 1, title: "Course Guide", blurb: "Course information, schedule, assessment and how to use this website." },
    { id: "01", week: 1, title: "Fundamentals of Communication Systems", blurb: "Elements of a communication system, channel impairments, limits, modulation and frequency bands." },
    { id: "02", week: 2, title: "Signal and System Analysis", blurb: "Shift and scale, sinusoids and standard form, line spectra, two waves of the same frequency, energy and power, and the impulse." },
    { id: "03", week: 3, title: "Fourier Series and Fourier Transform", blurb: "What a spectrum is, the Fourier series, the Fourier transform of a pulse, bandwidth, and how a carrier moves the spectrum." },
    { id: "04", week: 4, title: "Amplitude Modulation", blurb: "The AM signal, its spectrum and power, the envelope detector, DSB-SC, SSB and VSB, power line carrier and the superheterodyne receiver." },
    { id: "05", week: 5, title: "Angle Modulation", blurb: "FM and PM, the modulation index, Carson's rule, transmitters and receivers, noise, and the choice between AM, FM and PM." },
    ...(App.SHORT_6_8 ? SHORT.concat({ sep: "Week 8: Midterm examination · Week 9: Time to finish the chapters" })
      : [LONG[0], LONG[1], { sep: "Week 8: Midterm examination" }, LONG[2]]),
    { id: "09", week: 10, title: "Noise and Digital Modulation", blurb: "Noise in a receiver; ASK, FSK, PSK and QAM, bandwidth, bit errors, and the choice of a method." },
    { id: "10", week: 11, title: "Radio Wave Propagation", blurb: "Antennas, free-space path loss, the link budget, ground and sky wave, line of sight, several paths and the Fresnel zone." },
    { id: "11-12", week: 12, title: "Transmission Lines, Microwave, Satellite and Fibre", blurb: "Transmission lines and reflection, microwave links in rain, satellite orbits, optical fibre, and the choice of the medium." },
    { sep: "Week 13: Time to finish the chapters · Week 14: Presentations · Week 15: Review · Week 16: Final examination" },
  ];
  // the other versions of Chapters 6–8 and 11–12. They are shown only when the switch in the settings is on
  App.RESERVE = [
    { sep: "Reserve chapters: not part of the course plan" },
    ...(App.SHORT_6_8 ? LONG : SHORT).map(noWeek),
    { id: "11", title: "Transmission Lines and Microwave Links", blurb: "Transmission lines, reflection and matching, cable loss and waveguides, dishes, planning a microwave hop, and the choice of a medium." },
    { id: "12", title: "Satellite and Fibre-Optic Communication", blurb: "Satellite orbits GEO, MEO and LEO, satellite links, optical fibre, power budget and choosing a medium." },
  ];

  /* ---------- home ---------- */
  function renderHome() {
    App.deck = null;
    const view = document.getElementById("view");
    view.innerHTML = "";
    document.getElementById("topLoc").textContent = "";
    const grid = h("div", { class: "ch-grid" });
    App.PLAN.concat(App.reserveOn ? App.RESERVE : []).forEach((p) => {
      if (p.sep) { grid.appendChild(h("div", { class: "ch-sep" }, p.sep)); return; }
      const ready = !!App.getChapter(p.id);
      grid.appendChild(h("a", { class: "ch-card" + (ready ? "" : " soon"), href: ready ? "#/c/" + p.id : null },
        h("span", { class: "num" }, "Chapter " + App.chNo(p.id) + (p.week ? " · Week " + p.week : " · Reserve") + (ready ? "" : " · in preparation")),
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

  /* ---------- a reserve chapter while the switch is off ---------- */
  function renderClosed(ch) {
    App.deck = null;
    document.getElementById("topLoc").textContent = "";
    // [what the course uses, the chapters to go to]
    const [use, ids] = /^1/.test(ch.id) ? ["Chapter 11–12, which covers both chapters in one week", ["11-12"]]
      : App.SHORT_6_8 ? ["two shorter chapters, which cover Chapters 6 to 8 in two weeks", ["06-08-1", "06-08-2"]]
      : ["Chapters 6, 7 and 8, which take three weeks", ["06", "07", "08"]];
    const open = h("button", { class: "nav-btn primary", type: "button" }, "Open the settings");
    open.addEventListener("click", openSettings);
    document.getElementById("view").replaceChildren(h("div", { class: "home" }, h("div", { class: "home-in" },
      h("h1", null, "Chapter " + App.chNo(ch.id) + " is a reserve chapter"),
      h("p", { class: "sub" }, "The course uses " + use + ". To open Chapter " + App.chNo(ch.id) + ", turn on the reserve chapters in the settings."),
      h("p", { class: "closed-row" }, open, ids.map((id) => h("a", { href: "#/c/" + id }, "Go to Chapter " + App.chNo(id)))))));
  }

  /* ---------- router ---------- */
  function route() {
    const hash = location.hash || "#/";
    const m = hash.match(/^#\/c\/(\d\d(?:-\d\d)?(?:-\d)?)(?:\/(\d+))?$/), ch = m && App.getChapter(m[1]);
    if (App.mode.export === "print" && m) { renderPrint(m[1]); return; }
    if (ch && ch.reserve && !App.reserveOn && !App.isStatic) renderClosed(ch);
    else if (m) App.openDeck(m[1], m[2] ? +m[2] : 1);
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

  /* ---------- settings: one switch, kept in this browser ---------- */
  const setBtn = document.getElementById("setBtn");
  function openSettings() {
    if (document.querySelector(".instr-overlay")) return;
    const box = h("input", { type: "checkbox", id: "setReserve" });
    box.checked = App.reserveOn;
    const done = h("button", { class: "nav-btn primary", type: "button" }, "Close");
    const overlay = h("div", { class: "instr-overlay" }, h("div", { class: "instr-dialog", role: "dialog", "aria-modal": "true", "aria-label": "Settings" },
      h("h2", { class: "instr-title" }, "Settings"),
      h("label", { class: "set-row", for: "setReserve" }, box, h("span", null, "Show the reserve chapters")),
      h("p", { class: "set-note" }, (App.SHORT_6_8 ? "The course uses two short chapters for Chapters 6 to 8, and one for Chapters 11 and 12. The separate chapters 6, 7, 8, 11 and 12 are longer and have more calculations." : "The course uses Chapter 11–12. The reserve chapters are 11 and 12, which are longer, and a short version of Chapters 6 to 8 in two parts.") + " This setting is kept in this browser only."),
      h("div", { class: "instr-actions" }, done)));
    function close() { overlay.remove(); document.removeEventListener("keydown", onKey, true); setBtn.blur(); if (box.checked !== was) route(); }
    function onKey(e) { if (e.key === "Escape") { e.preventDefault(); close(); } }
    const was = App.reserveOn;
    box.addEventListener("change", () => App.setReserve(box.checked));
    document.addEventListener("keydown", onKey, true);
    overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });
    done.addEventListener("click", close);
    document.body.appendChild(overlay);
    box.focus();
  }
  setBtn.addEventListener("click", openSettings);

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
