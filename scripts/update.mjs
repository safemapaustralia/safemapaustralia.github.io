// One update run for the hosted site (GitHub Actions, every 15 minutes).
// Each run starts with an empty data/ folder, so it first downloads the files the live site serves now:
// the 90-day incident archive, the 30-day news window and the place cache carry on from there.
// Then it refreshes what is due (see JOBS for each feed's interval).
// A file that is missing (first deploy, or the live site was down) is always rebuilt.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const SITE = (process.env.SITE_URL || '').replace(/\/$/, '');
const data = new URL('../data/', import.meta.url);
mkdirSync(data, { recursive: true });

const FILES = ['news.json', 'media.json', 'incidents.json', 'geocache.json', 'roads.json', 'hotspots.json', 'air.json',
  'translations.json', 'stats.json', 'areas.geojson', 'floodgeo.json', 'places.json', 'crashes.json', 'schools.json', 'cameras.json'];
if (SITE) await Promise.all(FILES.map(async (f) => {
  if (existsSync(new URL(f, data))) return;
  try {
    const r = await fetch(`${SITE}/${f}`, { headers: { 'Cache-Control': 'no-cache' } });
    if (r.ok) writeFileSync(new URL(f, data), Buffer.from(await r.arrayBuffer()));
  } catch { /* rebuilt below */ }
}));
const have = (f) => existsSync(new URL(f, data));

// How often each feed is read, in minutes. Set from how fast the data really changes and what each
// provider allows: a 15-minute cron with everything every run used up the QLDTraffic key in a day.
// Every run is 15 minutes apart, so a job with interval N runs when the run's slot is a multiple of N/15.
const now = new Date();
const slot = Math.floor((now.getUTCHours() * 60 + now.getUTCMinutes()) / 15); // 0..95 in a day
const force = process.env.FORCE === 'all';
const every = (minutes) => force || slot % Math.round(minutes / 15) === 0;
const daily = force || slot === 68; // 17:00 UTC, about 3-4 am in eastern Australia
const weekly = daily && (force || now.getUTCDay() === 0);

// [script, due now, files it writes]; order matters: areas reads stats, media reads both, translate reads the rest.
const JOBS = [
  ['stats.mjs', daily, ['stats.json']],
  ['areas.mjs', daily, ['areas.geojson']],
  ['places.mjs', weekly, ['places.json']],
  ['crashes.mjs', weekly, ['crashes.json']],
  ['schools.mjs', weekly, ['schools.json']],
  ['cameras.mjs', weekly, ['cameras.json']],
  ['fetch.mjs', every(15), ['news.json']], // police news + live emergencies: fires and floods need to be current
  ['media.mjs', every(30), ['media.json']], // 60 outlet RSS feeds
  ['incidents.mjs', every(30), ['incidents.json']],
  ['roads.mjs', every(15), ['roads.json', 'floodgeo.json']], // QLDTraffic events: 96 calls a day
  ['hotspots.mjs', every(30), ['hotspots.json']], // satellite passes are hours apart
  ['air.mjs', every(60), ['air.json']], // hourly averages
  ['translate.mjs', every(30), ['translations.json']], // new headlines only, capped by TRANSLATE_BUDGET
];
let failed = 0;
for (const [script, due, out] of JOBS) {
  if (!due && out.every(have)) continue;
  const t = Date.now();
  try {
    execFileSync(process.execPath, [new URL(script, import.meta.url).pathname], { stdio: ['ignore', 'ignore', 'inherit'], maxBuffer: 1 << 26, timeout: 15 * 60e3 });
    console.log(`${script} ${((Date.now() - t) / 1000).toFixed(0)}s`);
  } catch (e) {
    // One broken feed must not stop the rest; the previous file (downloaded above) stays in place.
    failed++; console.log(`${script} FAILED: ${String(e.message).split('\n')[0]}`);
  }
}
const missing = FILES.filter((f) => !have(f) && f !== 'floodgeo.json');
if (missing.length) console.log(`missing: ${missing.join(', ')}`);
console.log(`done, ${failed} failed`);
