/* ============================================================
   core.js - namespace, chapter registry, DOM helpers, page mode,
   instructor mode (same login scheme as the Computer Programming site).
   ============================================================ */
window.App = window.App || {};
App.CHAPTERS = [];
App.widgets = {};

/* ---- page mode from the query string ----
   ?export=1      one slide, unscaled at (0,0), no chrome, light theme, fragments shown,
                  widgets in their static state (tools/export.mjs, tools/audit.mjs)
   ?export=print  every slide of the chapter, one per printed page (PDF)
   &answers=1     answers shown (instructor export) */
(function () {
  const q = new URLSearchParams(location.search);
  App.mode = {
    export: q.get("export") || "",
    answers: q.get("answers") === "1",
    audit: q.get("audit") === "1",
  };
  App.isStatic = !!App.mode.export;
  // the slide body: 1280 x 720 stage minus the slide padding (css/stage.css .slide: 40px 80px)
  App.BW = 1280 - 2 * 80;   // 1120 px; widgets use this width
})();

/* ---- Chapters 6 to 8 in two versions ----
   true:  the course uses the two short chapters 06-08-1 and 06-08-2 (weeks 6 and 7); Chapters 6, 7 and 8 are reserve chapters.
   false: the course uses Chapters 6, 7 and 8 (weeks 6, 7 and 9); the two short chapters are reserve chapters.
   The home page, the schedule of Chapter 0 and the covers follow this one value. */
App.SHORT_6_8 = true;
App.registerChapter = function (ch) {
  if ((App.SHORT_6_8 ? ["06", "07", "08"] : ["06-08-1", "06-08-2"]).includes(ch.id)) ch.reserve = true;
  ch.slides = ch.slides || [];
  App.CHAPTERS.push(ch);
};
App.buildIndex = function () {
  App.CHAPTERS.sort((a, b) => (a.reserve ? 1 : 0) - (b.reserve ? 1 : 0) || a.id.localeCompare(b.id));
};
App.getChapter = (id) => App.CHAPTERS.find((c) => c.id === id);
// "01" -> "1", "11-12" -> "11–12" (one chapter that takes the place of two), "06-08-2" -> "6–8 (2)" (the second of two chapters for three)
App.chNo = (id) => { const p = id.split("-").map(Number); return p.slice(0, 2).join("–") + (p[2] ? " (" + p[2] + ")" : ""); };
// a reserve chapter (reserve: true) is not in the course plan. It opens only after the switch in the settings is on, in this browser
App.reserveOn = (() => { try { return localStorage.getItem("ct_reserve") === "1"; } catch (e) { return false; } })();
App.setReserve = function (on) { App.reserveOn = !!on; try { localStorage.setItem("ct_reserve", on ? "1" : "0"); } catch (e) {} };
// the chapters that the next and previous keys reach
App.openChapters = () => App.CHAPTERS.filter((c) => !c.reserve || App.reserveOn || App.isStatic);

/* ---- DOM helpers ---- */
App.h = function (tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "html") el.innerHTML = v;
    else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  kids.flat().forEach((c) => { if (c == null || c === false) return; el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c); });
  return el;
};
App.SVGNS = "http://www.w3.org/2000/svg";
App.sv = function (tag, attrs, ...kids) {
  const el = document.createElementNS(App.SVGNS, tag);
  for (const k in attrs || {}) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
  kids.flat().forEach((c) => c && el.appendChild(c));
  return el;
};
App.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
App.pad2 = (n) => String(n).padStart(2, "0");

/* ---- number formatting used by widgets and examples ---- */
App.fmt = function (x, d) {
  if (!isFinite(x)) return String(x);
  if (d == null) d = 2;
  const s = Number(x).toFixed(d);
  return s.replace(/^-/, "−");
};

/* ---- instructor mode ----
   The lecturer signs in (top bar). Answers then become available on the slides (key A or
   the Answer button). The state lasts until the tab closes. It only hides: the answers
   stay in the page source. App.INSTRUCTOR_SALT / App.INSTRUCTOR_HASH are in js/instructor.js. */
App.instructor = false;
try { App.instructor = sessionStorage.getItem("ct_instructor") === "1"; } catch (e) {}

App.setInstructor = function (on) {
  on = !!on;
  const changed = on !== App.instructor;
  App.instructor = on;
  try { if (on) sessionStorage.setItem("ct_instructor", "1"); else sessionStorage.removeItem("ct_instructor"); } catch (e) {}
  document.body.classList.toggle("instructor-mode", on);
  if (changed) document.dispatchEvent(new CustomEvent("instructorchange", { detail: { on } }));
};

// Resolves to "ok", "wrong", "unset" (no hash in js/instructor.js) or "nocrypto".
App.checkInstructorLogin = async function (username, password) {
  const want = String(App.INSTRUCTOR_HASH || "").trim().toLowerCase();
  if (!want) return "unset";
  if (!window.crypto || !crypto.subtle) return "nocrypto";
  const text = String(username) + ":" + String(password) + ":" + String(App.INSTRUCTOR_SALT || "");
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return hex === want ? "ok" : "wrong";
};
