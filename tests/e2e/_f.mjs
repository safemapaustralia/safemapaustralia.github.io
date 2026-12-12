import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', (e) => console.log('ERR', e.message));
const alive = async (label) => { const t = Date.now(); const r = await Promise.race([p.evaluate(() => 1), new Promise((r) => setTimeout(() => r('HUNG'), 8000))]); console.log(label, r === 'HUNG' ? 'HUNG' : `ok ${Date.now() - t}ms`); return r !== 'HUNG'; };
await p.goto('http://localhost:4400/news/'); await p.waitForTimeout(5000); await alive('loaded');
const steps = [
  ['safety', () => p.click('[data-tab="safety"]')],
  ['zoom', () => p.evaluate(() => __map.jumpTo({ center: [151.2, -33.87], zoom: 11 }))],
  ['open first ranked', () => p.evaluate(() => document.querySelector('#stats .rk[data-n]')?.click())],
  ['back', () => p.evaluate(() => document.querySelector('[data-back]')?.click())],
  ['zh', () => p.evaluate(() => [...document.querySelectorAll('.lang button')].find((b) => /中文/.test(b.innerText)).click())],
  ['news', () => p.evaluate(() => document.querySelector('[data-tab="news"]').click())],
  ['en', () => p.evaluate(() => [...document.querySelectorAll('.lang button')].find((b) => /EN/.test(b.innerText)).click())],
];
for (const [n, f] of steps) { await Promise.race([f(), new Promise((r) => setTimeout(r, 8000))]); await p.waitForTimeout(1500); if (!(await alive(n))) break; }
await p.waitForTimeout(5000); await alive('5s later');
process.exit(0);
