// Keeps a rolling 90-day archive of crime-related stories from police and media feeds.
// The feeds themselves only reach back about a week, so "last 30 / 90 days" needs this store.
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abroad } from './lib/classify.mjs';
import { dedupeStories } from './lib/dedupe.mjs';
import { CRIME, recheckArchived } from './lib/archive.mjs';
import { keepOutlets } from './lib/outlets.mjs';
import { FEEDS } from './media-feeds.mjs';

const data = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const KEEP_DAYS = 90;
const read = async (f, d) => { try { return JSON.parse(await readFile(join(data, f), 'utf8')); } catch { return d; } };

const store = await read('incidents.json', { items: [] });
// Archived media stories are checked against today's rules first: a rule fixed since they were archived
// drops them or moves them to their new category (stories still in the feeds are replaced below anyway).
// Media stories from a feed we no longer read are dropped (lib/outlets.mjs); police items are not media.
const READ = new Set(FEEDS.map((f) => f.outlet));
const archived = [...store.items.filter((x) => x.src !== 'media'), ...keepOutlets(store.items.filter((x) => x.src === 'media'), (o) => READ.has(o))];
const byLink = new Map(archived.map(recheckArchived).filter(Boolean).map((x) => [x.link, x]));
const add = (x, src) => {
  if (x.link && !CRIME.has(x.category)) byLink.delete(x.link); // re-classified since it was archived
  // Official advisories (ACSC alerts) are warnings, not incidents that happened somewhere.
  if (!x.link || !x.date || !CRIME.has(x.category) || x.video || x.advisory) return;
  // Only the fields the page needs; summaries are trimmed to a short excerpt.
  byLink.set(x.link, { title: x.title, link: x.link, date: x.date, category: x.category, place: x.place || '', state: x.state || '',
    at: x.at || null, approx: !!x.approx, lang: x.lang || 'en', src, outlet: x.outlet || x.source || '', summary: (x.summary || '').slice(0, 280), ...(x.also ? { also: x.also } : {}), ...(x.verbatim ? { verbatim: true } : {}) });
};
for (const x of (await read('news.json', { items: [] })).items) add(x, 'police');
for (const x of keepOutlets((await read('media.json', { items: [] })).items, (o) => READ.has(o))) add(x, x.police ? 'police' : 'media');

const cutoff = Date.now() - KEEP_DAYS * 864e5;
const items = dedupeStories([...byLink.values()].filter((x) => +new Date(x.date) >= cutoff && !(x.src === 'media' && abroad(x.title, x.place ? x : {})) /* no place found: a state alone may be the outlet's home */)).sort((a, b) => b.date.localeCompare(a.date));
await writeFile(join(data, 'incidents.json'), JSON.stringify({ updated: new Date().toISOString(), days: KEEP_DAYS, items }));
console.log(`incidents: ${items.length} kept (${KEEP_DAYS} days)`);
