/* ============================================================
   math.js - KaTeX rendering.
   App.tex(src, display)  -> HTML string
   App.rich(html)         -> the same HTML with every $...$ rendered inline
   Inline math must stay simple (letters, numbers, operators, sub/superscripts):
   fractions, roots and sums go in a display block M() (see AUTHORING.md).
   Errors are collected in App.mathErrors (tools/audit.mjs reports them).
   ============================================================ */
(function () {
  const MACROS = {
    "\\rect": "\\operatorname{rect}",
    "\\sinc": "\\operatorname{sinc}",
    "\\sgn": "\\operatorname{sgn}",
    "\\SNR": "\\mathrm{SNR}",
    "\\SQNR": "\\mathrm{SQNR}",
    "\\BW": "\\mathrm{BW}",
    "\\dB": "\\,\\mathrm{dB}",
    "\\dBm": "\\,\\mathrm{dBm}",
    "\\Hz": "\\,\\mathrm{Hz}",
    "\\kHz": "\\,\\mathrm{kHz}",
    "\\MHz": "\\,\\mathrm{MHz}",
    "\\GHz": "\\,\\mathrm{GHz}",
    "\\ms": "\\,\\mathrm{ms}",
    "\\us": "\\,\\mu\\mathrm{s}",
    "\\V": "\\,\\mathrm{V}",
    "\\W": "\\,\\mathrm{W}",
    "\\km": "\\,\\mathrm{km}",
    "\\m": "\\,\\mathrm{m}",
    // one colour per meaning (css .c2 .c1 .c4 .c3): height, time and frequency, shift and phase, result
    "\\cH": "\\textcolor{e8590c}{#1}",
    "\\cT": "\\textcolor{1c7ed6}{#1}",
    "\\cS": "\\textcolor{7048e8}{#1}",
    "\\cR": "\\textcolor{2b8a3e}{#1}",
    "\\deg": "^{\\circ}",
  };
  const cache = new Map();
  App.mathErrors = [];

  App.tex = function (src, display) {
    const key = (display ? "D:" : "I:") + src;
    if (cache.has(key)) return cache.get(key);
    let out;
    try {
      out = katex.renderToString(src, { displayMode: !!display, throwOnError: true, strict: "ignore", macros: MACROS, output: "htmlAndMathml" });
    } catch (e) {
      App.mathErrors.push({ src, msg: String(e.message || e) });
      out = '<span class="bad">[math error: ' + App.esc(src) + "]</span>";
    }
    cache.set(key, out);
    return out;
  };

  // $...$ inside an HTML string; \$ is a literal dollar sign
  App.rich = function (html) {
    if (html == null) return "";
    html = String(html);
    if (html.indexOf("$") < 0) return html;
    return html
      .replace(/\\\$/g, "\u0000")
      .replace(/\$([^$]+)\$/g, (m, t) => App.tex(t, false))
      .replace(/\u0000/g, "$");
  };
})();
