// Pure parsing for the hazard feeds: Geoscience Australia earthquakes (quakes.mjs), Bureau of Meteorology
// CAP warnings (warnings.mjs) and Beachwatch NSW (beaches.mjs). No network, no files: tests/hazards.test.mjs.

const r4 = (n) => Math.round(n * 1e4) / 1e4;
export const STATES = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'];
// Rough middle of each state, for a warning that names no area we know (same points the page uses).
export const STATE_CENTRE = { NSW: [-32.5, 147], VIC: [-37, 144.5], QLD: [-22, 145], SA: [-31, 136], WA: [-26, 121], TAS: [-42, 146.6], ACT: [-35.4, 149.05], NT: [-19.5, 133.5] };
const STATE_NAMES = { 'New South Wales': 'NSW', Victoria: 'VIC', Queensland: 'QLD', 'South Australia': 'SA', 'Western Australia': 'WA', Tasmania: 'TAS', 'Northern Territory': 'NT', 'Australian Capital Territory': 'ACT' };

/** The first state abbreviation or name in a text ("24 km N of Coolgardie, WA" -> WA), or ''. */
export function stateIn(text = '') {
  const abbr = String(text).match(/\b(NSW|VIC|QLD|SA|WA|TAS|NT|ACT)\b/);
  if (abbr) return abbr[1];
  for (const [name, st] of Object.entries(STATE_NAMES)) if (String(text).includes(name)) return st;
  return '';
}

// ---------- geometry ----------
/** Ray casting: is [lon, lat] inside a ring of [lon, lat] points. */
export function inRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const ringArea = (ring) => { let a = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]; return a / 2; };

/**
 * A point that stands for an area: the area-weighted centre of its largest ring, or, when that falls outside
 * the shape (a long coastal strip, a crescent), the ring's vertex nearest to it. Rings are [lon, lat] lists;
 * returns [lat, lon] or null.
 */
export function areaCentre(rings) {
  const ring = [...(rings || [])].filter((r) => r.length >= 3).sort((a, b) => Math.abs(ringArea(b)) - Math.abs(ringArea(a)))[0];
  if (!ring) return null;
  const a = ringArea(ring);
  let cx = 0, cy = 0;
  if (Math.abs(a) > 1e-12) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
      cx += (ring[j][0] + ring[i][0]) * f; cy += (ring[j][1] + ring[i][1]) * f;
    }
    cx /= 6 * a; cy /= 6 * a;
  } else { cx = ring.reduce((s, p) => s + p[0], 0) / ring.length; cy = ring.reduce((s, p) => s + p[1], 0) / ring.length; }
  if (!inRing([cx, cy], ring)) [cx, cy] = ring.reduce((best, p) => (Math.hypot(p[0] - cx, p[1] - cy) < Math.hypot(best[0] - cx, best[1] - cy) ? p : best), ring[0]);
  return [r4(cy), r4(cx)];
}

/** Which state's polygon (GeoJSON FeatureCollection with properties.st) holds [lat, lon], or ''. */
export function stateAt(at, states) {
  for (const f of states?.features || []) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
    if (polys.some((p) => inRing([at[1], at[0]], p[0]) && !p.slice(1).some((h) => inRing([at[1], at[0]], h)))) return f.properties.st;
  }
  return '';
}

// ---------- Geoscience Australia earthquakes ----------
// Shown when GA locates it in Australia (onshore or just off the coast) and it is big enough to be noticed
// or people reported feeling it. Australia records several quakes a day below magnitude 2.5 that nobody feels.
export const QUAKE_MIN_MAG = 2.5;
// No agency issues warning levels for earthquakes; this scale only sorts them among the other live items.
export const quakeLevel = (mag) => (mag >= 6 ? 'emergency' : mag >= 5 ? 'watch' : 'advice');

/** One GA WFS feature -> a live item, or null when it isn't one we show. `states` is an optional fallback for the state. */
export function quakeItem(f, states) {
  const p = f?.properties || {};
  if (p.located_in_australia !== 'Y' || p.display_flag === 'N') return null;
  const mag = Number(p.preferred_magnitude);
  const felt = Number(p.felt_reports_count) || 0;
  if (!(mag >= QUAKE_MIN_MAG || felt > 0 || p.reported_felt === 'Y')) return null;
  const lat = Number(p.latitude ?? f.geometry?.coordinates?.[1]), lon = Number(p.longitude ?? f.geometry?.coordinates?.[0]);
  const time = Date.parse(p.origin_time);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isFinite(time) || !p.event_id) return null;
  const at = [r4(lat), r4(lon)];
  const where = String(p.description || p.nearby_place1 || '').trim();
  const state = stateIn(where) || stateIn(p.nearby_place1) || (states ? stateAt(at, states) : '');
  const m = Number.isFinite(mag) ? Math.round(mag * 10) / 10 : null;
  return {
    state, source: 'Geoscience Australia', title: [m != null ? `Magnitude ${m.toFixed(1)} earthquake` : 'Earthquake', where].filter(Boolean).join(' – '),
    kind: 'Earthquake', level: quakeLevel(m ?? 0), status: '',
    // "22 km W of Kalgoorlie-Boulder, WA" -> "Kalgoorlie-Boulder"; "Offshore Broome, WA" -> "Offshore Broome"
    place: where.replace(/^\d+\s*km\s+[NSEW]{1,3}\s+of\s+/i, '').replace(/,\s*(NSW|VIC|QLD|SA|WA|TAS|NT|ACT)\b.*$/, ''),
    at, date: new Date(time).toISOString(), link: `https://earthquakes.ga.gov.au/event/${encodeURIComponent(p.event_id)}`,
    mag: m, depth: Number.isFinite(+p.depth) ? Math.round(+p.depth) : null, felt,
  };
}

// ---------- Bureau of Meteorology warnings (CAP-AU) ----------
/** One line of the FTP directory listing -> { name, stamp } (stamp = size + modified time), or null. */
export function listingEntry(line) {
  const m = String(line).trim().match(/^[-d][rwxs-]{9}\s+\d+\s+\S+\s+\S+\s+(\d+)\s+(\w{3}\s+\d+\s+[\d:]+)\s+(\S+)$/);
  return m ? { name: m[3], stamp: `${m[1]} ${m[2].replace(/\s+/g, ' ')}` } : null;
}

const xmlText = (s) => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const tag = (x, k) => xmlText((String(x).match(new RegExp(`<${k}>([\\s\\S]*?)</${k}>`)) || [])[1]);
const all = (x, k) => [...String(x).matchAll(new RegExp(`<${k}>([\\s\\S]*?)</${k}>`, 'g'))].map((m) => m[1]);

/** What kind of warning a headline is: the words before " for ", in title case, without an issue number. */
export function warningKind(headline) {
  const k = String(headline).split(/\s+for\s+/i)[0].replace(/\s*(?:number|no\.?)\s*\d+\b.*$/i, '').trim();
  return k.replace(/\w\S*/g, (w) => (/^[A-Z]{2,}$/.test(w) ? w : w[0].toUpperCase() + w.slice(1).toLowerCase()));
}
// CAP severity to the site's warning levels. The Bureau's lowest marine warning (strong wind, for boats)
// is shown as a routine item so it doesn't crowd the list.
export function warningLevel(severity, kind) {
  if (/^strong wind warning$/i.test(kind)) return 'info';
  // Heat is serious but slow: even an extreme heatwave is "watch and act", not a bushfire-style emergency.
  if (/heatwave/i.test(kind)) return severity === 'Extreme' ? 'watch' : 'advice';
  return severity === 'Extreme' ? 'emergency' : severity === 'Severe' ? 'watch' : 'advice';
}

/**
 * A Bureau CAP file -> live items, one per <info> block (heatwave files carry one block per severity).
 * Floods are left to roads.mjs, which already shows them; cancellations, tests and expired blocks are dropped.
 *   name:  file name (IDQ21033.cap.xml), gives the product id and the state
 *   areas: { 'NSW_PW005': { at: [lat, lon] } } from scripts/lib/bom-areas.json
 */
export function capItems(xml, name, areas = {}, now = Date.now()) {
  const x = String(xml || '');
  if (tag(x, 'status') !== 'Actual' || /Cancel/i.test(tag(x, 'msgType'))) return [];
  const id = String(name).replace(/\..*$/, '');
  const fileState = { N: 'NSW', V: 'VIC', Q: 'QLD', S: 'SA', W: 'WA', T: 'TAS', D: 'NT' }[id[2]] || '';
  const sent = tag(x, 'sent');
  const out = [];
  for (const info of all(x, 'info')) {
    const event = tag(info, 'event'), headline = tag(info, 'headline');
    if (!headline || /flood/i.test(`${event} ${headline}`) || /^(Cancellation|Cancelled|Final)\b/i.test(headline)) continue;
    const expires = Date.parse(tag(info, 'expires'));
    if (Number.isFinite(expires) && expires < now) continue;
    const codes = [], descs = [];
    let state = '';
    for (const area of all(info, 'area')) {
      const d = tag(area, 'areaDesc'); if (d) descs.push(d);
      for (const g of all(area, 'geocode')) {
        const v = tag(g, 'value');
        if (/AMOC-AreaCode/i.test(tag(g, 'valueName'))) codes.push(v);
        else if (/^AU-([A-Z]+)$/.test(v) && STATES.includes(v.slice(3))) state ||= v.slice(3);
      }
    }
    state ||= stateIn(codes[0]?.split('_')[0]) || stateIn(descs[0]) || stateIn(headline) || fileState;
    // The middle of the areas we know; a warning for a whole state (or areas we can't place) goes in the state's middle.
    const pts = codes.map((c) => areas[c]?.at).filter(Boolean);
    const at = pts.length ? [r4(pts.reduce((s, p) => s + p[0], 0) / pts.length), r4(pts.reduce((s, p) => s + p[1], 0) / pts.length)] : STATE_CENTRE[state] || null;
    if (!at) continue;
    const kind = warningKind(headline);
    out.push({
      state, source: 'Bureau of Meteorology', title: headline, kind, level: warningLevel(tag(info, 'severity'), kind), status: '',
      // "New South Wales: Northern Rivers, Hunter, ... Districts." -> "Northern Rivers, Hunter, ... Districts"
      place: descs.join('; ').replace(/(^|;\s*)[A-Z][A-Za-z ]+:\s*/g, '$1').replace(/\.\s*$/, '').slice(0, 300),
      at, approx: true, date: sent ? new Date(Date.parse(sent)).toISOString() : null,
      until: Number.isFinite(expires) ? new Date(expires).toISOString() : null,
      // The Bureau's new site retired the old /products/ID*.shtml pages and has no per-warning address yet.
      link: 'https://www.bom.gov.au/weather-and-climate/warnings-and-alerts',
    });
  }
  return out;
}

// ---------- Beachwatch NSW ----------
/** One Beachwatch site feature -> { name, at, forecast, grade, date }, or null without a name or point. */
export function beachItem(f) {
  const p = f?.properties || {}, c = f?.geometry?.type === 'Point' ? f.geometry.coordinates : null;
  if (!p.siteName || !c || !Number.isFinite(+c[0]) || !Number.isFinite(+c[1])) return null;
  const forecast = /^(Unlikely|Possible|Likely)$/i.test(p.pollutionForecast || '') ? p.pollutionForecast[0].toUpperCase() + p.pollutionForecast.slice(1).toLowerCase() : null;
  const grade = /^(Good|Fair|Poor|Bad)$/i.test(p.latestResult || '') ? p.latestResult[0].toUpperCase() + p.latestResult.slice(1).toLowerCase() : null;
  const d = Date.parse(p.latestResultObservationDate);
  return { name: String(p.siteName).trim(), at: [r4(+c[1]), r4(+c[0])], forecast, grade, date: Number.isFinite(d) ? new Date(d).toISOString() : null };
}
