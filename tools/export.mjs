// tools/export.mjs - exports chapters to PowerPoint and PDF.
//   node tools/export.mjs 01 02      some chapters
//   node tools/export.mjs --all      every chapter
// For each chapter:
//   out/chNN-student.pptx     answers hidden (for students)
//   out/chNN-instructor.pptx  answers shown
//   out/chNN.pdf              the student slides, one per page
// Steps: headless Chrome draws every slide in export mode (stage at 0,0, scale 1, device
// pixel ratio 2), __EXPORT.dump() gives the boxes, a screenshot gives the pictures,
// tools/build_pptx.py writes the .pptx, Page.printToPDF writes the PDF.
import { launch } from "./cdp.mjs";
import { serve } from "./serve.mjs";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
const args = process.argv.slice(2);
let chapters = args.filter((a) => /^\d\d(-\d\d)?(-\d)?$/.test(a));
// a free port, so that several sessions can run the tools at the same time
const server = await serve(0);
const PORT = server.address().port;
const browser = await launch();
try {
  const base = "http://127.0.0.1:" + PORT + "/index.html";
  const p = await browser.page({ width: 1280, height: 720, dpr: 2 });
  if (!chapters.length || args.includes("--all")) { await p.goto(base + "?export=1&k=home#/"); chapters = await p.eval("App.CHAPTERS.map(c => c.id)"); }
  for (const ch of chapters) {
    for (const variant of ["student", "instructor"]) {
      const dir = path.join(OUT, "build", "ch" + ch + "-" + variant);
      fs.rmSync(dir, { recursive: true, force: true });
      fs.mkdirSync(dir, { recursive: true });
      await p.goto(base + "?export=1&answers=" + (variant === "instructor" ? 1 : 0) + "&k=" + ch + variant + "#/c/" + ch + "/1");
      const n = await p.eval("__EXPORT.count()");
      const slides = [];
      for (let i = 0; i < n; i++) {
        await p.eval("__EXPORT.go(" + i + ")");
        const d = await p.eval("__EXPORT.dump()");
        d.png = "s" + String(i + 1).padStart(3, "0") + ".png";
        d.notes = await p.eval("(App.deck.slides[" + i + "].notes || '')");
        await p.screenshot(path.join(dir, d.png));
        slides.push(d);
      }
      const title = await p.eval("App.deck.ch.title");
      fs.writeFileSync(path.join(dir, "slides.json"), JSON.stringify({ chapter: ch, title, variant, scale: 2, slides }, null, 0));
      const file = path.join(OUT, "ch" + ch + "-" + variant + ".pptx");
      execFileSync("python", [path.join(ROOT, "tools", "build_pptx.py"), dir, file], { stdio: "inherit" });
      if (p.errors.length) console.log("  page errors: " + p.errors.splice(0).join(" | "));
    }
    // PDF of the student slides
    const pp = await browser.page({ width: 1280, height: 720, dpr: 1 });
    await pp.goto(base + "?export=print&answers=0&k=pdf" + ch + "#/c/" + ch);
    await pp.eval("document.fonts.ready.then(() => new Promise(r => setTimeout(r, 300)))");
    await pp.pdf(path.join(OUT, "ch" + ch + ".pdf"));
    await pp.close();
    await p.send("Page.bringToFront");
    console.log("ch" + ch + ": pptx (student, instructor) and pdf written to " + OUT);
  }
} finally {
  await browser.close();
  server.close();
}
