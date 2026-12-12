// Live road events and public transport alerts from feeds that are open without a key.
// QLD roads: QLDTraffic API v2 (TMR, CC BY 4.0). Set QLDTRAFFIC_KEY to our own key(s); the fallback is the
// shared key from the API docs, which runs out of quota when many sites use it (HTTP 429).
// WA roads: Main Roads WA WebEOC incidents and closures (ArcGIS, CC BY 4.0, no key).
// SA outback roads: DIT Outback Road Warnings (ArcGIS, CC BY, no key): closed and 4WD-only sections.
// Transit alerts (GTFS-realtime): TransLink SEQ, Adelaide Metro. (BoM flood warnings are not used: the Bureau's
// FTP terms allow personal use only.)
// NSW and VIC need a free API key: set TFNSW_KEY / TRANSPORT_VIC_KEY in the environment to add them later.
// Writes data/roads.json { updated, status, items: [{ type, kind, title, status, place, state, at, date, until, source, link }] }.
// `until` is when the alert's active window (or a road event's planned duration) ends, when the feed gives one.
// Alerts that are over (lib/stale.mjs) are left out: ended windows, and cancelled trips an hour after departure.
import { writeFile } from 'node:fs/promises';
import GtfsRt from 'gtfs-realtime-bindings';
import { suburbCentres, suburbIn } from './lib/suburb-at.mjs';
import { dropRepeats } from './lib/dedupe.mjs';
import { isOver } from './lib/stale.mjs';
import { waItem, outbackItem } from './lib/road-feeds.mjs';
import { readFile } from 'node:fs/promises';

const UA = { 'User-Agent': 'SafeMapAustralia/1.0 (+https://safemapaustralia.github.io)' };
// QLDTRAFFIC_KEY holds one key or several, comma-separated (a GitHub secret, never in the repo). Runs take
// turns between keys, and a key that answers 429 (over quota) hands over to the next.
const keys = (v) => (v || '').split(',').map((k) => k.trim()).filter(Boolean);
const TFNSW_KEYS = keys(process.env.TFNSW_KEY), VIC_KEYS = keys(process.env.TRANSPORT_VIC_KEY);
// Try each key in turn (starting from a different one each quarter hour) until one works.
async function withKeys(list, fn) {
  const start = Math.floor(Date.now() / 900e3) % list.length;
  let err;
  for (let i = 0; i < list.length; i++) { try { return await fn(list[(start + i) % list.length]); } catch (e) { err = e; } }
  throw err;
}
const QLD_KEYS = (process.env.QLDTRAFFIC_KEY || '3e83add325cbb69ac4d8e5bf433d770b').split(',').map((k) => k.trim()).filter(Boolean);
const keyStart = Math.floor(Date.now() / 900e3) % QLD_KEYS.length;
// JSON or a clear error: a quota or server error must fail the source, not crash halfway through it.
async function getJson(url) {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
  return res.json();
}
async function qldJson(path) {
  let last;
  for (let i = 0; i < QLD_KEYS.length; i++) {
    try { return await getJson(`https://api.qldtraffic.qld.gov.au${path}?apikey=${QLD_KEYS[(keyStart + i) % QLD_KEYS.length]}`); }
    catch (e) { last = e; if (e.status !== 429) throw e; }
  }
  throw last;
}
const items = [], status = [];
const r4 = (n) => Math.round(n * 1e4) / 1e4;

// A representative point for a GeoJSON geometry: the middle vertex of the first line, or the point.
function point(g) {
  if (!g) return null;
  const c = g.type === 'Point' ? g.coordinates : g.type === 'MultiPoint' ? g.coordinates[0]
    : g.type === 'LineString' ? g.coordinates[Math.floor(g.coordinates.length / 2)]
    : g.type === 'MultiLineString' ? g.coordinates[0][Math.floor(g.coordinates[0].length / 2)]
    : g.type === 'GeometryCollection' ? point(g.geometries[0]) && [point(g.geometries[0])[1], point(g.geometries[0])[0]] : null;
  return c ? [r4(c[1]), r4(c[0])] : null;
}

async function qld() {
  const d = await qldJson('/v2/events');
  let n = 0;
  for (const f of d.features) {
    const p = f.properties;
    if (p.status !== 'Published') continue;
    const closed = /closure/i.test(p.impact?.impact_type || '');
    // "incident" is something that just happened on the road; long-running damage and conditions are "hazard".
    const now = /crash|stationary|signal fault|emergency roadworks|poor visibility|debris|animal|fire/i.test(`${p.event_type} ${p.event_subtype}`);
    const type = p.event_type === 'Roadworks' ? 'roadworks' : p.event_type === 'Flooding' ? 'flood' : p.event_type === 'Special event' ? 'event'
      : now ? 'incident' : closed ? 'closure' : 'hazard';
    const rs = p.road_summary || {};
    const nsw = /^(nsw|new south wales)$/i.test(String(rs.local_government_area || '').trim());
    const end = Date.parse(p.duration?.end);
    const item = {
      type, kind: p.event_subtype && p.event_subtype !== 'N/A' ? p.event_subtype : p.event_type,
      title: [rs.road_name, rs.locality].map((s) => String(s || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(', ') || p.event_type,
      status: [p.impact?.impact_subtype, p.advice].filter(Boolean).join(' · '),
      // QLDTraffic also carries NSW Live Traffic events; their council field just says "Nsw".
      place: rs.locality || '', state: nsw ? 'NSW' : 'QLD', at: point(f.geometry),
      date: p.last_updated || p.duration?.start, since: p.duration?.start, until: Number.isFinite(end) ? new Date(end).toISOString() : null,
      // Extra detail for the item page: direction, where exactly, expected delay, council area, official photo.
      dir: [p.impact?.direction, p.impact?.towards && `→ ${p.impact.towards}`].filter((v) => v && v !== 'N/A').join(' '),
      desc: p.description || '', delay: p.impact?.delay || '', lga: nsw ? '' : rs.local_government_area || '', img: typeof p.image === 'string' ? p.image : '',
      source: 'QLDTraffic', link: 'https://qldtraffic.qld.gov.au/',
    };
    if (isOver(item)) continue;
    // Planned works that start later (more than 2 hours away) are not a road condition today.
    if (Date.parse(item.since) > Date.now() + 2 * 36e5) continue;
    items.push(item);
    n++;
  }
  return n;
}

// An ArcGIS layer as GeoJSON in WGS84: every feature, every field.
const arcgis = (layer) => getJson(`${layer}/query?where=1%3D1&outFields=*&outSR=4326&f=geojson`).then((d) => {
  if (d.error || !Array.isArray(d.features)) throw new Error(d.error?.message || 'no features');
  return d.features;
});

async function wa() {
  const base = 'https://services2.arcgis.com/cHGEnmsJ165IBJRM/ArcGIS/rest/services/WebEocFeatureLayerViewPRD/FeatureServer';
  const [inc, close] = await Promise.all([arcgis(`${base}/1`), arcgis(`${base}/4`)]);
  const seen = new Set();
  let n = 0;
  for (const f of [...close, ...inc]) {
    const p = f.properties || {};
    if (p.publishExt && p.publishExt !== 'Yes') continue;
    const key = `${p.Location}|${p.IncidentTy}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const item = waItem(p, point(f.geometry));
    if (!item.at) continue;
    items.push(item); n++;
  }
  return n;
}
async function outback() {
  let n = 0;
  for (const f of await arcgis('https://maps.sa.gov.au/arcgis/rest/services/DPTIExtTransport/FNRR2/MapServer/0')) {
    const item = outbackItem(f.properties || {}, point(f.geometry));
    if (item?.at) { items.push(item); n++; }
  }
  return n;
}

// GTFS route_type when the feed gives it (0 tram/light rail, 1 metro, 2 train, 3 bus, 4 ferry), else words.
const ROUTE_TYPE = { 0: 'tram', 1: 'train', 2: 'train', 3: 'bus', 4: 'ferry', 700: 'bus', 900: 'tram', 100: 'train', 400: 'train', 1000: 'ferry' };
const MODE = (text, route, routeType) => ROUTE_TYPE[routeType] || (/ferry|citycat/i.test(text) ? 'ferry' : /tram|g:link|light rail/i.test(text) || /^GCLR|^GLNELG|^BTANIC/i.test(route) ? 'tram'
  : /train|rail|line\b|station/i.test(text) || /^(BR|GAW|SEAFRD|OUTHA|BEL|GRNG|FLNDRS|PTDOCK)/.test(route) ? 'train' : 'bus');
// At most this many alerts per feed (in feed order): NSW publishes thousands of small bus changes.
const ALERTS_MAX = 300;
async function gtfsAlerts(url, state, source, home, headers = {}) {
  const res = await fetch(url, { headers: { ...UA, ...headers }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const feed = GtfsRt.transit_realtime.FeedMessage.decode(buf);
  const now = Date.now() / 1000;
  let n = 0;
  for (const e of feed.entity) {
    const a = e.alert;
    if (!a) continue;
    const per = a.activePeriod || [];
    const active = !per.length || per.some((p) => (!+p.start || +p.start <= now) && (!+p.end || +p.end >= now));
    if (!active) continue;
    const title = a.headerText?.translation?.[0]?.text?.trim();
    if (!title) continue;
    const route = a.informedEntity?.[0]?.routeId || '';
    // Only a route type the feed actually sent: protobuf fills a missing one with 0, which means tram.
    const routeType = a.informedEntity?.find((x) => Object.prototype.hasOwnProperty.call(x, 'routeType'))?.routeType;
    // The window that is on now (an alert can list later windows too, e.g. a parade on the 23rd);
    // never a date in the future.
    const nowWin = per.find((p) => (!+p.start || +p.start <= now) && (!+p.end || +p.end >= now));
    const start = nowWin && +nowWin.start ? nowWin.start : null;
    const end = nowWin && +nowWin.end ? nowWin.end : null;
    // Open-ended alerts that began months ago ("Stop change from Friday 28 Feb") describe a permanent
    // change, not a disruption today.
    if (start && !end && now - start > 120 * 86400) continue;
    if (n >= ALERTS_MAX) break;
    const item = {
      type: MODE(title, route, routeType), kind: '', title, status: '', place: '', state, at: null,
      date: start ? new Date(+start * 1000).toISOString() : null, until: end ? new Date(+end * 1000).toISOString() : null,
      source, link: a.url?.translation?.[0]?.text || home,
    };
    // Feeds leave "4:14pm route 534 cancelled" open for a day or more: gone an hour after the departure.
    if (isOver(item)) continue;
    items.push(item);
    n++;
  }
  return n;
}

const jobs = [
  ['QLDTraffic', qld],
  ['Main Roads WA', wa],
  ['SA Outback Road Warnings', outback],
  ['TransLink', () => gtfsAlerts('https://gtfsrt.api.translink.com.au/api/realtime/SEQ/alerts', 'QLD', 'TransLink', 'https://translink.com.au/updates')],
  // NSW (Transport for NSW) and VIC (Transport Victoria) need a free key each; without one the job is
  // left out rather than shown as failing. Several keys may be given, comma-separated.
  ...(TFNSW_KEYS.length ? [['Transport for NSW', () => withKeys(TFNSW_KEYS, (k) => gtfsAlerts('https://api.transport.nsw.gov.au/v2/gtfs/alerts/all', 'NSW', 'Transport for NSW', 'https://transportnsw.info/alerts', { Authorization: `apikey ${k}` }))]] : []),
  ...(VIC_KEYS.length ? [['Transport Victoria', async () => {
    let n = 0;
    for (const m of ['metro', 'tram', 'bus']) n += await withKeys(VIC_KEYS, (k) => gtfsAlerts(`https://api.opendata.transport.vic.gov.au/opendata/public-transport/gtfs/realtime/v1/${m}/service-alerts`, 'VIC', 'Transport Victoria', 'https://www.ptv.vic.gov.au/disruptions/', { 'Ocp-Apim-Subscription-Key': k }));
    return n;
  }]] : []),
  ['Adelaide Metro', () => gtfsAlerts('https://gtfs.adelaidemetro.com.au/v1/realtime/service_alerts', 'SA', 'Adelaide Metro', 'https://www.adelaidemetro.com.au/service-disruptions')],
];
// A source that fails keeps its items from the last good run for up to 6 hours, marked stale, so one
// outage or quota error doesn't empty the map. `last` is when the source last worked.
const SOURCE_OF = { QLDTraffic: 'QLDTraffic', TransLink: 'TransLink', 'Adelaide Metro': 'Adelaide Metro',
  'Transport for NSW': 'Transport for NSW', 'Transport Victoria': 'Transport Victoria', 'Main Roads WA': 'Main Roads WA', 'SA Outback Road Warnings': 'SA Outback Road Warnings' };
const prev = await readFile(new URL('../data/roads.json', import.meta.url), 'utf8').then(JSON.parse, () => ({ status: [], items: [] }));
const now = new Date().toISOString();
for (const [name, fn] of jobs) {
  const before = prev.status?.find((x) => x.name === name);
  try { const n = await fn(); status.push({ name, ok: true, n, last: now }); console.log(name, n); }
  catch (e) {
    const last = before?.last || (before?.ok ? prev.updated : null);
    const fresh = last && Date.now() - Date.parse(last) < 6 * 3600e3;
    const kept = fresh && SOURCE_OF[name] ? prev.items.filter((x) => x.source === SOURCE_OF[name] && !isOver(x)) : [];
    items.push(...kept.map((x) => ({ ...x, stale: true })));
    status.push({ name, ok: false, last, n: kept.length || undefined, error: e.message });
    console.log(`${name} failed: ${e.message}${kept.length ? ` (kept ${kept.length} from ${last})` : ''}`);
  }
}
// Transit alerts carry no coordinates: place each at the suburb its title names, when it names one.
const centres = suburbCentres(await readFile(new URL('../data/areas.geojson', import.meta.url), 'utf8').then(JSON.parse, () => null));
for (const x of items) if (!x.at && ['train', 'tram', 'bus', 'ferry'].includes(x.type)) {
  const hit = suburbIn(x.title, x.state, centres);
  if (hit) Object.assign(x, { at: hit.at, place: hit.place }); // a suburb centre, like every other dot on the map
}
// Queensland's crime areas are regions, not suburbs, so its stops are placed from the ABS Suburbs and
// Localities list (data/localities.json, CC BY 4.0), looked up locally: no online geocoder.
const QLOC = new Map();
for (const [n, st, lat, lon] of (JSON.parse(await readFile(new URL('../data/localities.json', import.meta.url), 'utf8').catch(() => '{"items":[]}')).items || [])) {
  if (st !== 'QLD') continue;
  const k = n.toLowerCase();
  QLOC.set(k, QLOC.has(k) ? null : [r4(lat), r4(lon)]); // a name twice in QLD: unknown
}
for (const x of items) {
  if (x.at || x.state !== 'QLD' || !['train', 'tram', 'bus', 'ferry'].includes(x.type)) continue;
  // "Pine Road, Richlands - temporary stop closure" -> Richlands; "Moorooka station - extended closure" -> Moorooka
  const name = x.title.match(/,\s*([A-Z][\w' ]{2,30}?)\s+[-–]\s/)?.[1] || x.title.match(/^([A-Z][\w' ]{2,30}?) station\b/)?.[1];
  if (!name || /^Central$/i.test(name)) continue;
  const at = QLOC.get(name.toLowerCase());
  if (at) Object.assign(x, { at, place: name });
}
// The same event listed twice at one spot (same kind, direction and wording) shows once.
const same = (a, b) => a.type === b.type && a.kind === b.kind && (a.dir || '') === (b.dir || '') && (a.status || '') === (b.status || '');
await writeFile(new URL('../data/roads.json', import.meta.url), JSON.stringify({ updated: new Date().toISOString(), status, items: dropRepeats(items, 0.05, same) }));
