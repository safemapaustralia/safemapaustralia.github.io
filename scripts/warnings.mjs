// Bureau of Meteorology weather warnings other than floods: severe weather, severe thunderstorm, heatwave,
// fire weather, marine wind, tropical cyclone and the rest. Read from the Bureau's anonymous FTP
// (ftp://ftp.bom.gov.au/anon/gen/fwo/, the documented public data channel) in CAP-AU format (*.cap.xml):
// every warning product there has a CAP file, forecasts don't. Floods stay in roads.mjs.
// Node's fetch has no FTP, so curl does the transfer, as in roads.mjs.
//
// Per run: one directory listing, then only the CAP files that are new or whose size or time in the listing
// changed since the last run (at most MAX_DOWNLOADS; the rest wait for the next run). Unchanged files reuse
// the items parsed last time. A warning sits at the middle of its forecast districts (scripts/lib/bom-areas.json,
// approx: true), or of its state when it names none we know.
// Writes data/warnings.json { updated, status, items: [live item], files: { name: { stamp, items } } };
// fetch.mjs adds the items still in force to the Live tab. If the listing fails nothing is written.
import { readFile, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { capItems, listingEntry } from './lib/hazards.mjs';

const run = promisify(execFile);
const BOM = 'ftp://ftp.bom.gov.au/anon/gen/fwo/';
const MAX_DOWNLOADS = 60;
// Bump when capItems changes what it writes, so cached files are parsed again instead of reused.
const PARSER = 2;
const out = new URL('../data/warnings.json', import.meta.url);
const areas = JSON.parse(await readFile(new URL('./lib/bom-areas.json', import.meta.url), 'utf8'));
const prev = await readFile(out, 'utf8').then(JSON.parse, () => ({}));
const cache = prev.files || {};

let listing;
try { listing = (await run('curl', ['-s', '-S', '-m', '30', BOM], { maxBuffer: 1 << 24 })).stdout; }
catch (e) { console.error(`warnings: listing failed: ${String(e.message).split('\n')[0]}`); process.exit(1); }
const caps = listing.split('\n').map(listingEntry).filter((x) => x && /^ID[A-Z]\d{5}\.cap\.xml$/.test(x.name));
if (!caps.length) { console.error('warnings: no CAP files in the listing'); process.exit(1); }

const files = {};
let downloads = 0, failed = 0, waiting = 0;
for (const { name, stamp } of caps) {
  const old = cache[name];
  if (old && old.stamp === stamp && old.v === PARSER) { files[name] = old; continue; }
  if (downloads >= MAX_DOWNLOADS) { waiting++; if (old) files[name] = old; continue; }
  downloads++;
  try {
    const { stdout } = await run('curl', ['-s', '-S', '-f', '-m', '20', BOM + name], { maxBuffer: 1 << 22 });
    files[name] = { stamp, v: PARSER, items: capItems(stdout, name, areas) };
  } catch {
    // Keep what this file said last time (still filtered by expiry below); try again next run.
    failed++; if (old) files[name] = old;
  }
}
// A file that has left the listing is a warning that has ended: it is not carried over.
const now = Date.now();
const items = Object.values(files).flatMap((f) => f.items).filter((x) => !x.until || Date.parse(x.until) > now)
  .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
await writeFile(out, JSON.stringify({
  updated: new Date().toISOString(),
  status: { name: 'Bureau of Meteorology warnings', ok: true, n: items.length, files: caps.length, downloads, failed, waiting },
  items, files,
}));
console.log(`warnings: ${items.length} in force from ${caps.length} CAP files (${downloads} downloaded, ${failed} failed, ${waiting} left for next run)`);
