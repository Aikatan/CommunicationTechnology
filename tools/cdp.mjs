// tools/cdp.mjs - drives the installed Google Chrome (headless) over the DevTools protocol.
// No packages: Node 22+ has fetch and WebSocket built in.
//   const b = await launch(); const p = await b.page({ width: 1280, height: 720, dpr: 2 });
//   await p.goto(url); await p.eval("1+1"); await p.screenshot(file); await b.close();
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CANDIDATES = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].filter(Boolean);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch() {
  const exe = CANDIDATES.find((p) => fs.existsSync(p));
  if (!exe) throw new Error("Chrome not found; set CHROME=path");
  // an own profile folder: without it Chrome joins the user's running browser
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ct-chrome-"));
  const proc = spawn(exe, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir,
    "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--mute-audio",
    "--disable-extensions", "--font-render-hinting=none", "about:blank"], { stdio: "ignore" });
  const portFile = path.join(dir, "DevToolsActivePort");
  for (let i = 0; i < 200 && !fs.existsSync(portFile); i++) await sleep(50);
  await sleep(100);
  const port = fs.readFileSync(portFile, "utf8").trim().split(/\r?\n/)[0];

  const pages = [];
  return {
    async page(opt = {}) {
      const res = await fetch("http://127.0.0.1:" + port + "/json/new?about:blank", { method: "PUT" });
      const t = await res.json();
      const p = await connect(t.webSocketDebuggerUrl);
      pages.push(p);
      await p.send("Page.enable");
      await p.send("Runtime.enable");
      await p.send("Log.enable");
      await p.size(opt.width || 1280, opt.height || 720, opt.dpr || 1);
      // close a tab when it is done: a tab behind another one gets no animation frames, so
      // widgets and screenshots in it wait for ever
      p.close = async () => { pages.splice(pages.indexOf(p), 1); p.ws.close(); await fetch("http://127.0.0.1:" + port + "/json/close/" + t.id); };
      return p;
    },
    async close() {
      pages.forEach((p) => p.ws.close());
      proc.kill();
      for (let i = 0; i < 20; i++) { try { fs.rmSync(dir, { recursive: true, force: true }); break; } catch (e) { await sleep(150); } }
    },
  };
}

async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const wait = new Map(), listeners = [];
  const errors = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && wait.has(msg.id)) {
      const { res, rej } = wait.get(msg.id); wait.delete(msg.id);
      if (msg.error) rej(new Error(msg.error.message)); else res(msg.result);
      return;
    }
    if (msg.method === "Runtime.exceptionThrown") errors.push("exception: " + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") errors.push("console: " + msg.params.args.map((a) => a.value ?? a.description).join(" "));
    if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") errors.push("log: " + msg.params.entry.text + " " + (msg.params.entry.url || ""));
    listeners.forEach((l) => l(msg));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; wait.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const once = (method) => new Promise((res) => { const l = (m) => { if (m.method === method) { listeners.splice(listeners.indexOf(l), 1); res(m.params); } }; listeners.push(l); });
  const P = {
    ws, send, errors,
    async size(width, height, dpr) {
      P.w = width; P.h = height;
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: dpr, mobile: false });
    },
    async goto(u) {
      const loaded = once("Page.loadEventFired");
      await send("Page.navigate", { url: u });
      await loaded;
    },
    async eval(expr) {
      const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error("eval: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    },
    async screenshot(file, clip) {
      const r = await send("Page.captureScreenshot", Object.assign({ format: "png" }, clip ? { clip: Object.assign({ scale: 1 }, clip) } : {}));
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, Buffer.from(r.data, "base64"));
    },
    async pdf(file, opt = {}) {
      const r = await send("Page.printToPDF", Object.assign({ printBackground: true, preferCSSPageSize: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 }, opt));
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, Buffer.from(r.data, "base64"));
    },
  };
  return P;
}
