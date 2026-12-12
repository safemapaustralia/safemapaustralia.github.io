// Reads the public police RSS feeds and writes data/news.json.
// Only title, date, link, place and a short excerpt are kept; the full text
// stays on the police site.
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { SOURCES } from './sources.mjs';
import { policeCategory, policePlace } from './lib/police.mjs';
import { dropRepeats } from './lib/dedupe.mjs';
import { zonedTime } from './lib/stale.mjs';

const UA = 'au-safety-news/0.1 (reads public police RSS feeds)';

const decode = (s) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&#8217;/g, '’').replace(/&amp;/g, '&');

const text = (html) => decode(decode(html)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const tag = (xml, name) => (xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)) || [])[1] || '';

// First one or two sentences, max ~260 chars, cut on a word boundary.
function excerpt(s) {
  const sentences = s.match(/[^.!?]+[.!?]+/g) || [s];
  let out = sentences[0];
  if (out.length < 120 && sentences[1]) out += sentences[1];
  if (out.length > 260) out = out.slice(0, 260).replace(/\s+\S*$/, '') + '…';
  return out.trim();
}

// Fallback: "in/at/around/near/from/over <Capitalised Place>" in the title, then the text.
// The geocoder later throws away anything that is not a real town or suburb.
const NOT_PLACE = /^(Police|Tasmania|Northern|Queensland|Emergency|Crime|Woolworths|Coles|The)\b/;
function guessPlace(...texts) {
  for (const s of texts) {
    for (const m of s.matchAll(/\b(?:in|at|around|near|from|over)\s+((?:[A-Z][a-z]+)(?:\s+[A-Z][a-z]+){0,2})/g)) {
      const p = m[1].replace(/\s+(Street|Road|Highway|Avenue|Drive|Police|Station)\b.*$/, '');
      if (p && !NOT_PLACE.test(p) && !/\b(Street|Road|Highway)$/.test(m[1])) return p;
    }
  }
  return '';
}

// Suburb-centre coordinates from OpenStreetMap Nominatim (max 1 request a second,
// results cached in data/geocache.json so each place is looked up once).
const STATE_NAME = { QLD: 'Queensland', TAS: 'Tasmania', NT: 'Northern Territory', NSW: 'New South Wales', VIC: 'Victoria', SA: 'South Australia', WA: 'Western Australia', ACT: 'Australian Capital Territory' };
const cacheUrl = new URL('../data/geocache.json', import.meta.url);
const cache = JSON.parse(await readFile(cacheUrl, 'utf8').catch(() => '{}'));
async function geocode(name, state) {
  const key = `${name}|${state}`;
  if (key in cache) return cache[key];
  await new Promise((r) => setTimeout(r, 1100));
  const q = new URLSearchParams({ q: `${name}, ${STATE_NAME[state]}, Australia`, format: 'jsonv2', limit: '1', countrycodes: 'au', featureType: 'settlement' });
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, { headers: { 'User-Agent': UA } });
    if (!res.ok) return null; // rate-limited or down: not "no such place", so don't cache it
    const [hit] = await res.json();
    cache[key] = hit ? [Number((+hit.lat).toFixed(4)), Number((+hit.lon).toFixed(4))] : null;
  } catch {
    return null; // network trouble: don't cache, try again next run
  }
  return cache[key];
}

async function readFeed(src) {
  const res = await fetch(src.feed, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${src.state} ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const title = text(tag(item, 'title'));
    const body = text(tag(item, 'content:encoded') || tag(item, 'description'));
    const date = new Date(text(tag(item, 'pubDate')) || text(tag(item, 'dc:date')));
    const summary = excerpt(body);
    return {
      state: src.state, source: src.name, title, summary,
      place: policePlace(title, src.state) || guessPlace(title, summary),
      guessed: !policePlace(title, src.state),
      // Rough category, for filtering only: from the title, the summary only when the title has no category word.
      category: policeCategory(title, summary),
      date: isNaN(date) ? null : date.toISOString(),
      link: text(tag(item, 'link')),
    };
  }).filter((x) => x.title && x.link);
}

const items = [];
const status = [];
// The previous file: a feed that fails this run keeps what it said last time (police news for a day,
// emergencies for 3 hours), instead of that state's items vanishing until the feed answers again.
const prevNews = await readFile(new URL('../data/news.json', import.meta.url), 'utf8').then(JSON.parse, () => null);
const prevAge = prevNews?.updated ? Date.now() - Date.parse(prevNews.updated) : Infinity;
for (const src of SOURCES.filter((s) => s.feed)) {
  try {
    const got = await readFeed(src);
    items.push(...got);
    status.push({ state: src.state, ok: true, count: got.length });
  } catch (e) {
    const kept = prevAge < 864e5 ? (prevNews?.items || []).filter((x) => x.state === src.state) : [];
    items.push(...kept);
    status.push({ state: src.state, ok: false, error: String(e.message || e), ...(kept.length ? { kept: kept.length } : {}) });
  }
}

// ---------- live emergency incidents (fire, flood, storm, rescue) ----------
// Official emergency-service feeds that update every few minutes.
function centre(g) {
  if (!g) return null;
  if (g.type === 'Point') return [g.coordinates[1], g.coordinates[0]];
  if (g.type === 'GeometryCollection') {
    const pt = g.geometries.find((x) => x.type === 'Point');
    return centre(pt || g.geometries[0]);
  }
  const ring = g.type === 'Polygon' ? g.coordinates[0] : g.type === 'MultiPolygon' ? g.coordinates[0][0] : null;
  if (!ring) return null;
  const lon = ring.reduce((a, c) => a + c[0], 0) / ring.length, lat = ring.reduce((a, c) => a + c[1], 0) / ring.length;
  return [lat, lon];
}
const round = (p) => p && [Number(p[0].toFixed(4)), Number(p[1].toFixed(4))];
const level = (s = '') => /emergency warning/i.test(s) ? 'emergency' : /watch and act/i.test(s) ? 'watch' : /advice/i.test(s) ? 'advice' : 'info';
const getJson = async (u) => (await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) })).json();

const LIVE = {
  async NSW() {
    const j = await getJson('https://www.rfs.nsw.gov.au/feeds/majorIncidents.json');
    return j.features.map((f) => {
      const p = f.properties, d = p.description || '';
      const pick = (k) => (d.match(new RegExp(`${k}:\\s*([^<]+)`)) || [])[1]?.trim() || '';
      const upd = pick('UPDATED');
      return { state: 'NSW', source: 'NSW Rural Fire Service', title: titleCase(p.title), kind: pick('TYPE') || 'Fire',
        level: level(p.category), status: pick('STATUS'), at: round(centre(f.geometry)),
        date: upd ? sydneyTime(upd) : null, link: 'https://www.rfs.nsw.gov.au/fire-information/fires-near-me' };
    });
  },
  async VIC() {
    const j = await getJson('https://emergency.vic.gov.au/public/events-geojson.json');
    return j.features.filter((f) => f.properties.feedType !== 'burn-area').map((f) => {
      const p = f.properties; // note: carries agency contact details, which we never copy
      return { state: 'VIC', source: p.sourceOrg === 'EMV' ? 'Emergency Management Victoria' : p.sourceOrg || 'VicEmergency',
        title: [p.cap?.event || p.category2, String(p.location || '').replace(/^\s*unknown\s*-?\s*,?\s*/i, '')].filter(Boolean).join(' – '), kind: p.cap?.event || p.category2 || '',
        level: level(p.category1 || p.name), status: p.status || '', at: round(centre(f.geometry)),
        date: p.updated ? new Date(p.updated).toISOString() : null, link: 'https://emergency.vic.gov.au/respond/' };
    });
  },
  async QLD() {
    const j = await getJson('https://publiccontent-gis-psba-qld-gov-au.s3.amazonaws.com/content/Feeds/BushfireCurrentIncidents/bushfireAlert.json');
    return j.features.map((f) => {
      const p = f.properties;
      // "Information - BLACKALL" items are plain call-outs: several can share a town, so name the road too.
      const info = /^Information\s*-/i.test(p.WarningTitle || '');
      const where = [p.Location, p.Locality].filter((v) => v && !/^unknown$/i.test(v)).map(titleCase).join(', ') || titleCase(p.WarningArea || '');
      const title = info ? `${p.SubType ? titleCase(p.SubType) + ' fire' : 'Fire'}${where ? ` – ${where}` : ''}` : (p.WarningTitle || '').replace(/\s+-\s+fire as at.*$/i, '');
      // PublishDate is when the whole feed was written; the item's own time is ItemDateTime.
      const when = p.ItemDateTimeLocal_ISO || p.PublishDateLocal_ISO || p.PublishDate;
      return { state: 'QLD', source: 'Queensland Fire Department', title,
        kind: 'Bushfire', level: level(p.WarningLevel), status: info ? titleCase(p.CurrentStatus || '') : p.CallToAction || '', at: round(centre(f.geometry)),
        date: when && Number.isFinite(Date.parse(when)) ? new Date(when).toISOString() : null,
        link: 'https://www.fire.qld.gov.au/current-incidents' };
    });
  },
  async WA() {
    // Emergency WA public feed (DFES): warnings first, then incidents not already covered by a warning.
    const [w, i] = await Promise.all([getJson('https://api.emergency.wa.gov.au/v1/warnings'), getJson('https://api.emergency.wa.gov.au/v1/incidents')]);
    const pt = (x) => { const g = x['geo-source']?.features?.find((f) => f.geometry?.type === 'Point'); return g ? round([g.geometry.coordinates[1], g.geometry.coordinates[0]]) : x.location ? round([x.location.latitude, x.location.longitude]) : null; };
    const place = (x) => titleCase((x.suburbs || [])[0] || x.location?.value || x.headline || '');
    const warned = new Set((w.warnings || []).map((x) => x.event));
    return [
      ...(w.warnings || []).map((x) => ({ state: 'WA', source: 'DFES (Emergency WA)', title: `${x['warning-type'] || 'Warning'} – ${place(x)}`, kind: x['warning-type'] || x['cap-category'] || '',
        level: level(x['warning-type']), status: x['action-statement'] || '', at: pt(x), date: x['published-date-time'] ? new Date(x['published-date-time']).toISOString() : null, link: 'https://www.emergency.wa.gov.au/' })),
      ...(i.incidents || []).filter((x) => !warned.has(x.event)).map((x) => ({ state: 'WA', source: 'DFES (Emergency WA)', title: `${x['incident-type'] || x.name} – ${place(x)}`, kind: x['incident-type'] || x.name || '',
        level: 'info', status: x['incident-status'] || '', at: pt(x), date: x['updated-date-time'] ? new Date(x['updated-date-time']).toISOString() : null, link: 'https://www.emergency.wa.gov.au/' })),
    ];
  },
  async TAS() {
    // TasALERT public feed: warnings carry an alert level; incidents are plain call-outs.
    const j = await getJson('https://alert.tas.gov.au/data/data.geojson');
    const firstPt = (g) => { const gs = g?.type === 'GeometryCollection' ? g.geometries : [g]; const p = gs.find((x) => x?.type === 'Point'); return p ? round([p.coordinates[1], p.coordinates[0]]) : round(centre(gs.find((x) => /Polygon/.test(x?.type)) || {})); };
    return j.features.filter((f) => f.properties.feedType !== 'burn-area').map((f) => {
      const p = f.properties, kind = (p.category1 || p.type)?.name || '';
      const lv = { emergency_warning: 'emergency', watch_and_act: 'watch', advice: 'advice' }[p.alertLevel] || 'info';
      // `location` is a point object; `address` is "25 SOME CRESCENT,BERRIEDALE,7011". Only the suburb is shown,
      // never a house address.
      const suburb = typeof p.location === 'string' ? p.location : titleCase((String(p.address || '').split(',').at(-2) || '').trim());
      return { state: 'TAS', source: 'TasALERT', title: p.feedType === 'incident' ? [kind || p.title, suburb].filter(Boolean).join(' – ') : p.title.replace(/\s+/g, ' '),
        kind, level: lv, status: typeof p.status === 'string' ? p.status : p.status?.name || '', at: firstPt(f.geometry),
        date: p.changed ? new Date(p.changed).toISOString() : null, link: 'https://alert.tas.gov.au/' };
    }).filter((x) => !/grant|recovery/i.test(x.title)); // assistance notices are not live events
  },
  async ACT() {
    const res = await fetch('https://www.esa.act.gov.au/feeds/currentincidents.xml', { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`ACT ${res.status}`); // an error page is not "no incidents"
    const xml = await res.text();
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
      const agency = text(tag(it, 'agency'));
      const pt = (tag(it, 'georss:point') || '').trim().split(/\s+/).map(Number);
      return { state: 'ACT', source: 'ACT Emergency Services Agency', title: titleCase(text(tag(it, 'title'))), kind: text(tag(it, 'type')),
        agency, level: 'info', status: ((text(tag(it, 'description')).match(/Status:\s*([^\n]+?)\s+Suburb:/) || [])[1] || '').replace(/&#x?[0-9a-f]+;/gi, '').trim(),
        at: pt.length === 2 && pt[0] ? round(pt) : null, date: actDate(text(tag(it, 'pubDate'))), link: 'https://esa.act.gov.au/' };
    }).filter((x) => x.agency !== 'Ambulance'); // medical call-outs are private and not about safety
  },
};
// RFS writes Sydney wall time, "12 Dec 2026 11:38": AEDT in summer, AEST in winter.
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
export function sydneyTime(s) {
  const m = String(s).match(/^(\d{1,2}) ([A-Za-z]{3})\w* (\d{4}) (\d{1,2}):(\d{2})/); const mo = m && MON[m[2].toLowerCase()];
  return mo ? new Date(zonedTime(+m[3], mo, +m[1], +m[4], +m[5], 'Australia/Sydney')).toISOString() : null;
}
// ESA writes "2026-12-12 12:54 AEDT".
const actDate = (s) => { const m = String(s).match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d) (AEDT|AEST)$/); return m ? new Date(`${m[1]}T${m[2]}:00${m[3] === 'AEDT' ? '+11:00' : '+10:00'}`).toISOString() : null; };
const titleCase = (s) => s.toLowerCase().replace(/(^|[\s\-'(])\p{L}/gu, (c) => c.toUpperCase());

const live = [];
for (const [state, fn] of Object.entries(LIVE)) {
  try {
    const got = dropRepeats((await fn()).filter((x) => x.title && x.at));
    live.push(...got);
    status.push({ state, live: true, ok: true, count: got.length });
  } catch (e) {
    const kept = prevAge < 3 * 36e5 ? (prevNews?.live || []).filter((x) => x.state === state && !/Bureau of Meteorology|Geoscience/.test(x.source)) : [];
    live.push(...kept);
    status.push({ state, live: true, ok: false, error: String(e.message || e), ...(kept.length ? { kept: kept.length } : {}) });
  }
}

// National hazards written by their own jobs on their own intervals: earthquakes (quakes.mjs) and Bureau of
// Meteorology weather warnings (warnings.mjs). Only what is still current joins the list, so a job that has
// been failing for a while can't leave old items up: quakes from the last 7 days, warnings not yet expired.
const HAZARDS = [
  ['quakes.json', 'Geoscience Australia earthquakes', (x) => Date.now() - Date.parse(x.date) < 7 * 864e5],
  ['warnings.json', 'Bureau of Meteorology warnings', (x) => (x.until ? Date.parse(x.until) > Date.now() : Date.now() - Date.parse(x.date) < 864e5)],
];
for (const [file, name, current] of HAZARDS) {
  const d = await readFile(new URL(`../data/${file}`, import.meta.url), 'utf8').then(JSON.parse, () => null);
  if (!d) continue; // that job hasn't run yet
  const got = (d.items || []).filter((x) => x.title && x.at && current(x));
  live.push(...got);
  status.push({ name, live: true, ok: true, count: got.length, updated: d.updated });
}

for (const i of items) {
  i.at = i.place ? await geocode(i.place, i.state) : null;
  // A guessed name that is not a real place (e.g. a person's name) is dropped.
  if (i.guessed && !i.at) i.place = '';
  delete i.guessed;
}
await writeFile(cacheUrl, JSON.stringify(cache));
items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

await mkdir(new URL('../data/', import.meta.url), { recursive: true });
// Every feed failing means we're offline (or blocked), not that the news stopped: keep the last good file.
// (The hazard files read above are local, so they don't count as a feed that worked.)
if (status.length && !status.some((x) => x.ok && !x.name)) { console.error('every feed failed; keeping the previous file'); process.exit(1); }
await writeFile(new URL('../data/news.json', import.meta.url),
  JSON.stringify({ updated: new Date().toISOString(), status, sources: SOURCES, items, live }, null, 1));
console.log(status.map((s) => `${s.state || s.name}${s.live ? ' live' : ''}: ${s.ok ? s.count : 'FAILED ' + s.error}`).join('\n'));
