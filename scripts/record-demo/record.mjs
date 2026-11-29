// Records the home-page film, the same way every time: a fixed script, example data, a scripted assistant (no AI),
// a seeded Math.random, explicit frame delays and no real-time dependence in the output. Run it through ./run.sh.
// The film is out/demo.mp4; out/demo.gif is made from it. Both need ffmpeg. DUMP=n also writes every nth frame to out/frames.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { BASE, setup } from "./setup.mjs";

const OUT = new URL("./out/", import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });
const W = 1440, H = 860;
if (spawnSync("ffmpeg", ["-version"]).status !== 0) { console.error("ffmpeg is needed to write the film"); process.exit(1); }
// a small picture to attach in the chat: only its name is shown
const PICTURE = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAHElEQVR42mNkaPhfz0ABYBw1YNSAUQNGDRguBgBY9R/x3S3pHQAAAABJRU5ErkJggg==", "base64");

const frames = [];
// frames are captured at 2x and scaled down, so text and card edges stay sharp
const demo = await setup({ width: W, height: H, tiers: true, addInitScript: () => {
  // seeded random numbers: ids and anything else that draws on Math.random come out the same each run
  let a = 20261123;
  Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // a visible cursor and click ripple, so the recording reads as a person using the app
  // freeze everything that depends on time (transitions, spinners, the blinking caret), so each frame is the final state
  const freeze = document.createElement("style");
  freeze.textContent = "*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important;caret-color:transparent!important}";
  const mount = () => {
    if (!freeze.isConnected) document.head.appendChild(freeze);
    if (document.getElementById("__cur")) return;
    const c = document.createElement("div");
    c.id = "__cur";
    c.style.cssText = "position:fixed;left:0;top:0;width:26px;height:26px;z-index:2147483647;pointer-events:none;transform:translate(-100px,-100px);filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))";
    c.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 2l15 9-6.5 1.6L9.4 19z" fill="#0a3b33" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(c);
    window.__cur = (x, y) => { c.style.transform = `translate(${x}px,${y}px)`; window.__pos = [x, y]; };
    window.__ripple = () => {
      const [x, y] = window.__pos || [0, 0];
      const r = document.createElement("div");
      r.style.cssText = `position:fixed;left:${x - 18}px;top:${y - 18}px;width:36px;height:36px;border-radius:50%;border:3px solid #f5b301;z-index:2147483646;pointer-events:none;opacity:.9;transition:transform .45s ease-out,opacity .45s ease-out`;
      document.documentElement.appendChild(r);
      requestAnimationFrame(() => { r.style.transform = "scale(2.1)"; r.style.opacity = "0"; });
      setTimeout(() => r.remove(), 600);
    };
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
} });
const { ctx } = demo;
try {
const page = await ctx.newPage();

// ---- frame capture ----
async function snap(delay) {
  // wait until fonts are loaded and two frames have been painted, so the capture does not depend on timing
  await page.evaluate(async () => { await document.fonts.ready; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
  frames.push({ shot: await page.screenshot({ type: "png" }), delay });
}
// hold: stay on the current view for ms
async function hold(ms) {
  await page.waitForTimeout(260);
  return snap(ms);
}

// ---- helpers ----
let cur = [W / 2, H / 2];
async function moveTo(x, y) {
  const n = 8;
  for (let i = 1; i <= n; i++) {
    const t = i / n, e = t * t * (3 - 2 * t);
    await page.evaluate(([x, y]) => window.__cur(x, y), [cur[0] + (x - cur[0]) * e, cur[1] + (y - cur[1]) * e]);
    await snap(50);
  }
  cur = [x, y];
}
const centre = async (loc) => { const bb = await loc.boundingBox(); return [bb.x + bb.width / 2, bb.y + bb.height / 2]; };
async function click(loc, { after = 700 } = {}) {
  await loc.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await moveTo(...(await centre(loc)));
  await page.evaluate(() => window.__ripple());
  await loc.click();
  await page.mouse.move(W - 3, H - 3); // park the real pointer so no tooltip or hover state lingers in the frame
  if (after > 0) await hold(after);
}
// scrolls a part of the page into the middle of its scrolling area, in a few steps
async function reveal(loc) {
  const steps = 6;
  for (let i = 1; i <= steps; i++) {
    await loc.evaluate((el, [i, steps]) => {
      let box = el.parentElement;
      while (box && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
      box ??= document.scrollingElement;
      const view = box === document.scrollingElement ? { top: 0, height: window.innerHeight } : box.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const most = box.scrollHeight - box.clientHeight;
      const want = Math.max(0, Math.min(most, box.scrollTop + r.top - view.top - Math.max(16, (view.height - r.height) / 2)));
      box.scrollTop += (want - box.scrollTop) / (steps - i + 1);
    }, [i, steps]);
    await snap(60);
  }
}
async function type(loc, text) {
  await loc.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const bb = await loc.boundingBox();
  await moveTo(bb.x + Math.min(bb.width - 12, 60), bb.y + bb.height / 2);
  await loc.click();
  for (let i = 0; i < text.length; i += 3) { await page.keyboard.type(text.slice(i, i + 3)); await snap(80); }
  await hold(500);
}
// a button by its exact name, within a part of the page when given
const btn = (name, within = page) => within.getByRole("button", { name, exact: true }).first();
const settle = async () => {
  await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {}); // an open chat keeps a connection, so this may not come
  await page.getByText("Loading…").first().waitFor({ state: "detached" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
};
async function visit(url, ms) {
  await page.goto(BASE + url);
  await settle();
  await page.evaluate(([x, y]) => window.__cur(x, y), cur);
  await hold(ms);
}

// ---- the story: an idea becomes a checked post and its card, then the library, the dashboard and the assistant's settings ----
await visit("/studio/", 500);
await click(btn("New"), { after: 900 });

// Chat: a greeting, with a picture attached
await click(btn("Greeting", page.getByRole("group", { name: "What to write" })), { after: 700 });
await click(btn("Attach"), { after: 700 });
const chooser = page.waitForEvent("filechooser");
await click(page.getByRole("menuitem", { name: "Attach a file" }), { after: 0 });
await (await chooser).setFiles({ name: "team-photo.png", mimeType: "image/png", buffer: PICTURE });
await page.getByText("team-photo.png").first().waitFor();
await hold(900);
const message = page.getByLabel("Message", { exact: true });
await type(message, "Write a short Thanksgiving greeting to our readers.");
await click(btn("Send"), { after: 0 });
await page.getByText("Score 88% (pass mark 80%)").first().waitFor({ timeout: 30000 });
await settle();
await hold(2600);

// the scorecard: each point and why it was lost
await click(page.getByText("Scorecard", { exact: true }), { after: 600 });
await reveal(page.getByRole("table", { name: "Scorecard" }));
await hold(3600);

// pick another headline on the whole card, and keep it
await click(page.getByRole("switch", { name: /Feed preview/ }), { after: 1100 });
await click(page.getByRole("radio", { name: /Giving Thanks/ }), { after: 2000 });
await click(btn("Save as version"), { after: 1500 });

// the score in the library and on the dashboard
await visit("/library/", 600);
await moveTo(...(await centre(page.getByText("88%").first())));
await hold(3000);
await visit("/dashboard/", 1500);
await reveal(page.getByRole("region", { name: "Draft checks" }));
await hold(3000);

// the assistant's settings: tiers, a brand's checks and budget, and its writing guide
const settings = page.getByRole("dialog", { name: "Settings" });
await visit("/settings/assistant/", 3000);
await click(btn("Brand assistant", settings), { after: 3400 });
await click(btn("Writing guides", settings), { after: 1800 });
await click(page.getByRole("radio", { name: "Split" }), { after: 3400 });
await click(page.getByRole("tab", { name: /Greetings/ }), { after: 2600 });
await visit("/studio/", 1800);

console.log("length", (frames.reduce((n, f) => n + f.delay, 0) / 1000).toFixed(1) + " s");
writeVideo();
} finally {
  await demo.close();
}

// The film at full quality, then the animation for the home page made from it.
function writeVideo() {
  // frames that did not change are merged into the one before
  const seq = [];
  for (const f of frames) {
    const last = seq[seq.length - 1];
    if (last && last.shot.equals(f.shot)) last.delay += f.delay; else seq.push({ ...f });
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cardpress-video-"));
  const list = seq.map((f, i) => { fs.writeFileSync(`${dir}/${i}.png`, f.shot); return `file '${i}.png'\nduration ${f.delay / 1000}`; });
  list.push(`file '${seq.length - 1}.png'`); // the last frame is named again, or its duration is ignored (it is then shown twice as long)
  fs.writeFileSync(`${dir}/list.txt`, list.join("\n"));
  if (process.env.DUMP) {
    fs.rmSync(OUT + "frames", { recursive: true, force: true });
    fs.mkdirSync(OUT + "frames", { recursive: true });
    seq.forEach((f, i) => { if (i % Number(process.env.DUMP) === 0) fs.writeFileSync(`${OUT}frames/${String(i).padStart(4, "0")}.png`, f.shot); });
  }
  const ffmpeg = (...args) => { if (spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" }).status !== 0) throw new Error("ffmpeg failed"); };
  ffmpeg("-f", "concat", "-safe", "0", "-i", `${dir}/list.txt`, "-vf", "scale=1920:-2:flags=lanczos,fps=30", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${OUT}demo.mp4`);
  fs.rmSync(dir, { recursive: true, force: true });
  // one palette for the whole film; only the part of a frame that changed is written
  ffmpeg("-i", `${OUT}demo.mp4`, "-vf", "fps=12,scale=1000:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle", "-loop", "0", `${OUT}demo.gif`);
  const mb = (f) => (fs.statSync(OUT + f).size / 1e6).toFixed(1) + " MB";
  console.log("wrote out/demo.mp4", mb("demo.mp4"), "and out/demo.gif", mb("demo.gif"), "from", seq.length, "frames");
}
