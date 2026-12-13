// Renders the Wordless explainer to video, after jeffries/design-site/promo/render.mjs. It opens the
// film page in its own headless Chrome windows, awaits seek(t) for each frame (so footage frames are
// loaded first) and pipes the pictures to ffmpeg. Nothing on the desktop is touched.
//   node render.mjs URL WORKDIR OUT.mp4 MUSIC.wav [workers] [from] [to]
//   node render.mjs URL WORKDIR --stills 12,90,300   (PNG stills into WORKDIR)
// URL is the film page served over http with ?capture. WORKDIR holds scratch files and is safe to delete.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { once } from "node:events";

const args = process.argv.slice(2);
const [url, work] = args;
const stills = args[2] === "--stills" ? args[3].split(",").map(Number) : null;
const [out, music, workersArg = "6", fromArg = "0", toArg = "600"] = stills ? [] : args.slice(2);
const FPS = 30, CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
mkdirSync(work, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function open(n) {
  const port = 9440 + n;
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${work}/chrome-${n}`, "--window-size=1920,1080", "--hide-scrollbars", "--force-device-scale-factor=1", "--no-first-run", "about:blank"], { stdio: "ignore" });
  let page;
  for (let i = 0; i < 80 && !page; i++) { await sleep(250); try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(p => p.type === "page"); } catch {} }
  if (!page) throw new Error("Chrome did not start");
  const ws = new WebSocket(page.webSocketDebuggerUrl); await once(ws, "open");
  let id = 0; const waiting = new Map();
  ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } });
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; waiting.set(i, m => m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result)); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url });
  for (let i = 0; ; i++) { await sleep(250); const r = await send("Runtime.evaluate", { expression: "window.READY === true" }); if (r.result.value) break; if (i > 1200) throw new Error("the film page did not become ready"); }
  const shot = async t => {
    const r = await send("Runtime.evaluate", { expression: `seek(${t})`, awaitPromise: true });
    if (r.result.value !== true) console.log(`warning: frames still missing at ${t.toFixed(3)} s`);
    return Buffer.from((await send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true })).data, "base64");
  };
  return { shot, close: () => { ws.close(); chrome.kill(); } };
}

if (stills) {
  const p = await open(0);
  for (const t of stills) writeFileSync(`${work}/still-${String(t).padStart(5, "0")}.png`, await p.shot(t));
  p.close(); console.log(`${stills.length} stills -> ${work}`);
} else {
  const first = Math.round(+fromArg * FPS), last = Math.round(+toArg * FPS), workers = +workersArg;
  const worker = async (n, a, b) => {
    const seg = `${work}/seg-${String(n).padStart(2, "0")}.mp4`; await sleep(n * 8000); const p = await open(n);
    const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-r", String(FPS), seg], { stdio: ["pipe", "inherit", "inherit"] });
    for (let f = a; f < b; f++) {
      const png = await p.shot(f / FPS);
      if (!ff.stdin.write(png)) await once(ff.stdin, "drain");
      if ((f - a) % 600 === 0) console.log(`worker ${n}: ${f - a} of ${b - a} frames`);
    }
    ff.stdin.end(); await once(ff, "close"); p.close(); return seg;
  };
  const total = last - first, share = Math.ceil(total / workers), started = Date.now();
  const segs = await Promise.all(Array.from({ length: workers }, (_, n) => worker(n, first + n * share, Math.min(last, first + (n + 1) * share))));
  writeFileSync(`${work}/list.txt`, segs.map(s => `file '${s}'`).join("\n") + "\n");
  const a = ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${work}/list.txt`];
  if (music && music !== "-") a.push("-ss", fromArg, "-i", music, "-c:a", "aac", "-b:a", "256k", "-shortest");
  const join = spawn("ffmpeg", [...a, "-c:v", "copy", "-movflags", "+faststart", out], { stdio: "inherit" });
  await once(join, "close");
  console.log(`rendered ${total} frames in ${Math.round((Date.now() - started) / 1000)} s -> ${out}`);
}
