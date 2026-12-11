import { chromium } from 'playwright';
const base = process.argv[2];
const b = await chromium.launch();
for (const path of ['/news/', '/roads/', '/safety/']) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.addInitScript(() => { window.__lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => __lt.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: true }); });
  await p.goto(base + path); await p.waitForTimeout(12000);
  const lt = await p.evaluate(() => __lt);
  const t0 = Date.now(); await p.click('[data-tab="safety"]'); await p.waitForFunction(() => document.querySelector('#stats .rk'), null, { timeout: 20000 }).catch(() => {}); const sw = Date.now() - t0;
  console.log(path, 'long tasks', lt.length, 'total', lt.reduce((a, x) => a + x, 0), 'ms, max', Math.max(0, ...lt), '| switch to safety', sw, 'ms');
  await p.close();
}
await b.close();
