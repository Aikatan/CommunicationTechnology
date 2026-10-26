// tools/lint.mjs - source checks for content and widget files.   node tools/lint.mjs
// 1. A TeX command in a JS string needs two backslashes ("\\lambda"). With one backslash
//    JavaScript reads an escape: "\beta" -> backspace + "eta", "\nu" -> newline + "u".
// 2. No Math.random (widgets must be deterministic), no em dash, no font size in content.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dirs = ["js/content", "js/widgets"];
let bad = 0;
const report = (where, msg) => { bad++; console.log(where + "  " + msg); };
for (const d of dirs) for (const f of fs.readdirSync(path.join(ROOT, d)).filter((x) => x.endsWith(".js"))) {
  const lines = fs.readFileSync(path.join(ROOT, d, f), "utf8").split(/\r?\n/);
  lines.forEach((l, i) => {
    const where = d + "/" + f + ":" + (i + 1);
    const code = l.replace(/^\s*\/\/.*$/, "").replace(/\/\*.*?\*\//g, "");
    // a backslash before a letter that is not itself escaped
    const noUni = code.replace(/(^|[^\\])\\u[0-9a-fA-F]{4}/g, "$1").replace(/(^|[^\\])\\x[0-9a-fA-F]{2}/g, "$1");
    if (/(^|[^\\])\\[A-Za-z]/.test(noUni) && /["'`]/.test(code)) report(where, "single backslash: " + l.trim().slice(0, 90));
    if (/Math\.random/.test(code)) report(where, "Math.random");
    if (/—/.test(l)) report(where, "em dash");
    if (d === "js/content" && /font-size|fontSize/.test(code)) report(where, "font size in content");
  });
}
console.log(bad ? bad + " problem(s)" : "lint: no problems");
process.exitCode = bad ? 1 : 0;
