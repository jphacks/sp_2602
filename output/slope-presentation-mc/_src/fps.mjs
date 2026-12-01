import { chromium } from "playwright";
// 演出の最中のコマの速さを測る（4倍に遅いCPUでも測る）
const [,, url] = process.argv;
const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + "/ms-playwright/chromium-1243/chrome-win64/chrome.exe" });
for (const slow of [1, 4]) {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const c = await p.context().newCDPSession(p); await c.send("Emulation.setCPUThrottlingRate", { rate: slow });
  await p.goto(url); await p.waitForFunction(() => document.title === "ready", null, { timeout: 30000 });
  const r = await p.evaluate(async () => {
    const res = [];
    for (let k = 0; k < (window.__deck.n ? window.__deck.n() : 2); k++) {
      window.__deck.next(); const ts = []; const t0 = performance.now();
      await new Promise(ok => { const f = t => { ts.push(t); window.__deck.state().busy ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
      const d = ts.slice(1).map((t, i) => t - ts[i]); d.sort((a, b) => a - b);
      res.push({ frames: ts.length, avgFps: +(1000 * (ts.length - 1) / (ts.at(-1) - ts[0])).toFixed(1), p95ms: +d[Math.floor(d.length * .95)].toFixed(1), maxms: +d.at(-1).toFixed(1) });
    }
    return res;
  });
  console.log(`CPU x${slow}`, "worst p95", Math.max(...r.map(x=>x.p95ms)), "min avgFps", Math.min(...r.map(x=>x.avgFps)), "max frame", Math.max(...r.map(x=>x.maxms))); r.forEach((x,i)=>{ if (x.maxms>34) console.log("  beat", i, JSON.stringify(x)); }); await p.close();
}
await b.close();
