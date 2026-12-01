import { chromium } from "playwright";
const [,, url] = process.argv;
const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + "/ms-playwright/chromium-1243/chrome-win64/chrome.exe" });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(url); await p.waitForFunction(() => document.title === "ready");
const out = await p.evaluate(async () => {
  const r = [];
  for (let k = 0; k < window.__deck.n(); k++) {
    Object.assign(window.__ds, { max: 0, sum: 0, n: 0 });
    window.__deck.next();
    await new Promise(ok => { const f = () => window.__deck.state().busy ? requestAnimationFrame(f) : ok(); requestAnimationFrame(f); });
    r.push(`beat${k}: draw avg ${(window.__ds.sum / window.__ds.n).toFixed(2)}ms max ${window.__ds.max.toFixed(1)}ms`);
  }
  return r;
});
console.log(out.join("\n")); await b.close();
