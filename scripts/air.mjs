// Air quality stations, latest hourly PM2.5 (the pollutant bushfire smoke shows up in).
// NSW: Air Quality API (DCCEEW NSW, CC BY 4.0). QLD: DESI air data XML feed (CC BY 4.0).
// ACT: ACT Health air quality monitoring on data.act.gov.au (CC BY 4.0).
// Rated with the NSW 1-hour PM2.5 categories so stations from all states compare on one scale.
// Writes data/air.json { updated, points: [{ name, state, at, pm25, cat, time, link }] }.
import { writeFile } from 'node:fs/promises';

const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; au-safety-news/0.1)' };
// Instruments sometimes report small negative values around zero; those readings are dropped.
const CAT = (v) => (v == null || v < 0 ? null : v < 25 ? 1 : v < 50 ? 2 : v < 100 ? 3 : v < 300 ? 4 : 5); // good, fair, poor, very poor, extremely poor
const points = [];
const r4 = (n) => Math.round(n * 1e4) / 1e4;
const title = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

async function nsw() {
  const sites = await (await fetch('https://data.airquality.nsw.gov.au/api/Data/get_SiteDetails', { headers: UA })).json();
  const day = (d) => new Date(d.getTime() + 10 * 36e5).toISOString().slice(0, 10); // AEST date
  // The API is slow with many sites at once, so ask in small batches.
  const obs = [];
  for (let i = 0; i < sites.length; i += 8) {
    const ids = sites.slice(i, i + 8).map((s) => s.Site_Id);
    for (let attempt = 0; attempt < 2; attempt++) try {
      obs.push(...await (await fetch('https://data.airquality.nsw.gov.au/api/Data/get_Observations', {
        method: 'POST', headers: { ...UA, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(60000),
        body: JSON.stringify({ Parameters: ['PM2.5'], Sites: ids, StartDate: day(new Date()), EndDate: day(new Date(Date.now() + 864e5)), Categories: ['Averages'], SubCategories: ['Hourly'], Frequency: ['Hourly average'] }),
      })).json());
      break;
    } catch { /* slow or failed: one retry, then skip this batch and keep the rest */ }
  }
  const last = new Map();
  for (const o of obs) if (o.Value != null && (!last.get(o.Site_Id) || o.Hour > last.get(o.Site_Id).Hour)) last.set(o.Site_Id, o);
  let n = 0;
  for (const s of sites) {
    const o = last.get(s.Site_Id); if (!o || !s.Latitude || o.Value < 0) continue;
    points.push({ name: title(s.SiteName), state: 'NSW', at: [r4(s.Latitude), r4(s.Longitude)], pm25: Math.round(o.Value * 10) / 10, cat: CAT(o.Value), time: `${o.Date}T${String(o.Hour).padStart(2, '0')}:00:00+10:00`, link: 'https://www.airquality.nsw.gov.au/' });
    n++;
  }
  return n;
}
async function qld() {
  const x = await (await fetch('https://apps.des.qld.gov.au/air-quality/xml/feed.php?category=1&region=ALL', { headers: UA })).text();
  let n = 0;
  for (const m of x.matchAll(/<station name="([^"]+)" information="([^"]+)" longitude="([-\d.]+)" latitude="([-\d.]+)" measurementhour="(\d+)" measurementdate="([\d-]+)">([\s\S]*?)<\/station>/g)) {
    const pm = m[7].match(/name="Particle PM2\.5"[^>]*>([\d.]+)</);
    if (!pm || +pm[1] < 0) continue;
    const v = +pm[1];
    points.push({ name: m[1], state: 'QLD', at: [r4(+m[4]), r4(+m[3])], pm25: v, cat: CAT(v), time: `${m[6]}T${m[5].padStart(2, '0')}:00:00+10:00`, link: m[2].replace(/&amp;/g, '&') });
    n++;
  }
  return n;
}
async function act() {
  const rows = await (await fetch('https://www.data.act.gov.au/resource/94a5-zqnn.json?$limit=30&$order=datetime%20DESC', { headers: UA })).json();
  const seen = new Set(); let n = 0;
  for (const r of rows) {
    if (seen.has(r.name) || r.pm2_5_1_hr == null || +r.pm2_5_1_hr < 0 || !r.gps) continue;
    seen.add(r.name);
    const v = +r.pm2_5_1_hr;
    points.push({ name: r.name, state: 'ACT', at: [r4(+r.gps.latitude), r4(+r.gps.longitude)], pm25: v, cat: CAT(v), time: `${r.datetime}+10:00`, link: 'https://www.act.gov.au/health/topics/environment-and-health/air-quality' });
    n++;
  }
  return n;
}
const status = [];
for (const [name, fn] of [['NSW', nsw], ['QLD', qld], ['ACT', act]]) {
  try { status.push({ name, ok: true, n: await fn() }); } catch (e) { status.push({ name, ok: false }); console.log(`air ${name} failed: ${e.message}`); }
}
await writeFile(new URL('../data/air.json', import.meta.url), JSON.stringify({ updated: new Date().toISOString(), status, points }));
console.log('air', status.map((s) => `${s.name} ${s.ok ? s.n : 'x'}`).join(', '));
