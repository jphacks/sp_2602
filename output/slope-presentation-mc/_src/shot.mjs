import { chromium } from "playwright";
// node shot.mjs <url> <outdir> [mid]  : 各 → の止まった所を撮る（mid があれば途中も）
const [,, url, out, mid] = process.argv;
import fs from "fs"; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + "/ms-playwright/chromium-1243/chrome-win64/chrome.exe" });
const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
const errs = []; p.on("pageerror", e => errs.push(String(e))); p.on("console", m => m.type() === "error" && errs.push(m.text()));
await p.goto(url); await p.waitForFunction(() => document.title === "ready", null, { timeout: 20000 });
await p.waitForTimeout(400);
let n = 0;
for (let k = 0; k < 40; k++) {
  const before = await p.evaluate(() => JSON.stringify(window.__deck.state()));
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(120);
  if (mid) { await p.waitForTimeout(Number(mid)); const st = await p.evaluate(() => window.__deck.state()); await p.screenshot({ path: `${out}/${String(++n).padStart(2,"0")}m_s${st.cur+1}b${st.beatIx}.png` }); }
  await p.waitForFunction(() => !window.__deck.state().busy, null, { timeout: 20000 });
  await p.waitForTimeout(300);
  const st = await p.evaluate(() => window.__deck.state());
  if (JSON.stringify(st) === before) break;
  await p.screenshot({ path: `${out}/${String(++n).padStart(2,"0")}_s${st.cur+1}b${st.beatIx}.png` });
}
console.log(errs.length ? errs : "no errors", n);
await b.close();
