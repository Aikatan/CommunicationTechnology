// tools/audit.mjs - checks every slide in headless Chrome and saves screenshots.
//   node tools/audit.mjs            all chapters
//   node tools/audit.mjs 01 02      some chapters
//   --noshots                       no screenshots / contact sheets
// Output: out/shots/chNN/sNNN.png, out/sheets/chNN-k.png, a report on stdout.
import { launch } from "./cdp.mjs";
import { serve } from "./serve.mjs";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
const args = process.argv.slice(2);
const shots = !args.includes("--noshots");
let chapters = args.filter((a) => /^\d\d(-\d\d)?(-\d)?$/.test(a));
// a free port, so that several sessions can run the tools at the same time
const server = await serve(0);
const PORT = server.address().port;
const browser = await launch();
let total = 0;
try {
  const p = await browser.page({ width: 1280, height: 720, dpr: 1 });
  const base = "http://127.0.0.1:" + PORT + "/index.html";
  if (!chapters.length) { await p.goto(base + "?export=1&k=home#/"); chapters = await p.eval("App.CHAPTERS.map(c => c.id)"); }
  for (const ch of chapters) {
    await p.goto(base + "?export=1&answers=1&audit=1&k=" + ch + "#/c/" + ch + "/1");
    const n = await p.eval("__EXPORT.count()");
    const dir = path.join(OUT, "shots", "ch" + ch);
    if (shots) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
    const flagged = {};
    for (let i = 0; i < n; i++) {
      await p.eval("__EXPORT.go(" + i + ")");
      const issues = await p.eval("__AUDIT.check()");
      if (issues.length) { flagged[i + 1] = issues; total += issues.length; }
      if (shots) await p.screenshot(path.join(dir, "s" + String(i + 1).padStart(3, "0") + ".png"));
    }
    if (p.errors.length) { flagged.page = p.errors.splice(0); total += flagged.page.length; }
    console.log("Chapter " + ch + ": " + n + " slides, " + Object.keys(flagged).length + " with problems");
    for (const k in flagged) for (const m of flagged[k]) console.log("  slide " + k + ": " + m);
    if (shots) {
      fs.writeFileSync(path.join(dir, "flagged.json"), JSON.stringify(flagged, null, 1));
      execFileSync("python", [path.join(ROOT, "tools", "contact_sheet.py"), dir, path.join(OUT, "sheets"), "ch" + ch], { stdio: "inherit" });
    }
  }
} finally {
  await browser.close();
  server.close();
}
console.log(total ? total + " problem(s)." : "No problems.");
process.exitCode = total ? 1 : 0;
