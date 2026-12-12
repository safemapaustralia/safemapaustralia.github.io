// Media reports: crime and safety headlines from Australian news outlets' public RSS feeds,
// in several languages. Only headline, outlet, time and link
// are kept (no description, no images, no article text). Writes data/media.json.
import { readFile, writeFile } from 'node:fs/promises';
import { FEEDS, fallbackState } from './media-feeds.mjs';
import { FOREIGN, abroad, category, headlineFilter } from './lib/classify.mjs';
import { carryOver } from './lib/carry.mjs';
import { sameStory } from './lib/dedupe.mjs';
import { gazetteer } from './lib/gazetteer.mjs';
import { keepOutlets } from './lib/outlets.mjs';

// cyber.gov.au drops connections whose User-Agent carries a web address, so this one names the site only.
const UA = 'SafeMapAustralia/1.0';
const decode = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
  .replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, '&');
const text = (h) => decode(decode(h || '')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const tag = (xml, n) => (xml.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`)) || [])[1] || '';
const attr = (xml, n, a) => (xml.match(new RegExp(`<${n}[^>]*\\b${a}="([^"]+)"`)) || [])[1] || '';

// Places: Australian capitals and big towns in English and Chinese, then any suburb we know.
const CITIES = [
  ['Sydney', 'NSW', -33.8688, 151.2093, ['悉尼', '雪梨', '시드니', 'シドニー', 'سيدني', 'सिडनी', 'ซิดนีย์', 'Σίδνεϊ']], ['Melbourne', 'VIC', -37.8136, 144.9631, ['墨尔本', '墨爾本', '멜버른', 'メルボルン', 'ملبورن', 'मेलबर्न', 'เมลเบิร์น', 'Μελβούρνη']],
  ['Brisbane', 'QLD', -27.4698, 153.0251, ['布里斯班', '布里斯本', '브리즈번', 'ブリスベン', 'بريزبن', 'ब्रिसबेन', 'บริสเบน', 'Μπρισμπέιν']], ['Perth', 'WA', -31.9523, 115.8613, ['珀斯', '柏斯', '퍼스', 'パース', 'بيرث', 'पर्थ', 'เพิร์ท']],
  ['Adelaide', 'SA', -34.9285, 138.6007, ['阿德莱德', '阿德雷德', '阿德萊德', '애들레이드', 'アデレード', 'أديلايد', 'एडिलेड', 'แอดิเลด', 'Αδελαΐδα']], ['Hobart', 'TAS', -42.8821, 147.3272, ['霍巴特', '荷伯特']],
  ['Darwin', 'NT', -12.4634, 130.8456, ['达尔文', '達爾文']], ['Canberra', 'ACT', -35.2809, 149.13, ['堪培拉', '坎培拉']],
  ['Gold Coast', 'QLD', -28.0167, 153.4, ['黄金海岸', '黃金海岸']], ['Newcastle', 'NSW', -32.9283, 151.7817, ['纽卡斯尔', '紐卡索']],
  ['Wollongong', 'NSW', -34.4278, 150.8931, ['卧龙岗', '臥龍崗']], ['Geelong', 'VIC', -38.1499, 144.3617, ['吉朗']],
  ['Cairns', 'QLD', -16.9186, 145.7781, ['凯恩斯', '凱恩斯']], ['Townsville', 'QLD', -19.259, 146.8169, ['汤斯维尔', '湯斯維爾']],
  ['Sunshine Coast', 'QLD', -26.65, 153.0667, ['阳光海岸', '陽光海岸']], ['Alice Springs', 'NT', -23.698, 133.8807, ['爱丽丝泉', '愛麗斯泉']],
  ['Launceston', 'TAS', -41.4332, 147.1441, ['朗塞斯顿', '朗塞斯頓']], ['Ballarat', 'VIC', -37.5622, 143.8503, ['巴拉瑞特']],
  ['Bendigo', 'VIC', -36.757, 144.2794, ['本迪戈']], ['Toowoomba', 'QLD', -27.5598, 151.9507, ['图文巴', '圖旺巴']],
];
const STATE_WORDS = { NSW: /\bNSW\b|New South Wales|新州|新南威尔士/, VIC: /\bVictoria(n)?\b|\bVic\b|维州|維州|维多利亚/, QLD: /Queensland|\bQld\b|昆州|昆士兰/,
  WA: /Western Australia|\bWA\b|西澳/, SA: /South Australia|\bSA\b|南澳/, TAS: /Tasmania|\bTas\b|塔州|塔斯马尼亚/, NT: /Northern Territory|\bNT\b|北领地|北領地/, ACT: /\bACT\b|首都领地|首都領地/ };
// Regions that sit in one state: "horror Riverina crash" is NSW even when the outlet is in Canberra.
// They decide the state like a state name does, but give no map point.
const REGION_WORDS = { NSW: /\b(Riverina|Illawarra|Hunter Valley|Central Coast|Northern Rivers|Blue Mountains|Hawkesbury|Northern Beaches|Southern Highlands|Shoalhaven|Mid North Coast)\b/,
  VIC: /\b(Gippsland|Mornington Peninsula|Bellarine|Macedon Ranges|Yarra Valley|Surf Coast|Wimmera|Grampians)\b/, QLD: /\b(Lockyer Valley|Whitsundays?|Darling Downs|Wide Bay|Fraser Coast|K['’]gari|Scenic Rim|Far North Queensland|Moreton Bay|Surfers Paradise)\b/,
  WA: /\b(Kimberley|Pilbara|Wheatbelt|Eastern Goldfields|Gascoyne)\b/, SA: /\b(Barossa|Fleurieu|Riverland|Eyre Peninsula|Yorke Peninsula|Adelaide Hills|Clare Valley|Limestone Coast|Kangaroo Island)\b/,
  NT: /\b(Top End|Arnhem Land|Kakadu|Tiwi Islands)\b/ };
// A state named outright wins over a region ("Tasmania's Central Coast" is not the NSW one).
const statesIn = (s) => {
  const states = Object.keys(STATE_WORDS).filter((st) => STATE_WORDS[st].test(s));
  return states.length ? states : Object.keys(REGION_WORDS).filter((st) => REGION_WORDS[st].test(s));
};

const stats = JSON.parse(await readFile(new URL('../data/stats.json', import.meta.url), 'utf8').catch(() => '{"suburbs":[]}'));
// Suburb names longer than one short word, so "Bell" or "Hill" don't match everything.
const SUBURBS = stats.suburbs.filter((s) => s.name.length >= 6 && !/\(/.test(s.name) && s.pop >= 2000)
  // Not before another capitalised word: "Fitzroy Crossing" is another place. (The word before is checked in locate().)
  .sort((a, b) => b.name.length - a.name.length).map((s) => ({ name: s.name, state: s.state, re: new RegExp(`\\b${s.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b(?!\\s+[A-Z])`) }));
// Places everyone knows by name and that exist in one state only: "shooting tragedy at Bondi" is NSW
// even from a Victorian or WA outlet.
const FAMOUS = new Set(['Bondi', 'Bondi Beach', 'Bondi Junction', 'Manly', 'Noosa', 'St Kilda', 'Kings Cross', 'Surfers Paradise', 'Byron Bay', 'Fortitude Valley']);
// Short suburb names (4-5 letters) only right after "in", "at", "near"...: "stabbed in Logan", "at Bondi".
// Not the ones that are also common words or first names ("in Young", "at City", "near Page").
const SHORT_COMMON = new Set('City Page Young Cook Sale Banks Bruce Casey Lucas Isaac Holt Berry Ruse Raby Greta Flynn Duffy Lyons Forde Evatt Melba Clyde Sturt Hove Lara Skye Eden Como Mardi Kelso Busby Epsom Crace Moana Clare'.split(' '));
SUBURBS.push(...stats.suburbs.filter((s) => s.name.length >= 4 && s.name.length < 6 && !/\(/.test(s.name) && s.pop >= 2000 && !SHORT_COMMON.has(s.name))
  .map((s) => ({ name: s.name, state: s.state, re: new RegExp(`${FAMOUS.has(s.name) ? '' : '(?<=\\b(?:[Ii]n|[Aa]t|[Nn]ear|[Ff]rom|[Oo]utside|[Oo]ff) )'}\\b${s.name}\\b(?!\\s+[A-Z])`) })));
const areas = JSON.parse(await readFile(new URL('../data/areas.geojson', import.meta.url), 'utf8').catch(() => '{"features":[]}'));
const centreOf = new Map();
for (const f of areas.features) {
  const ring = f.geometry.type === 'Polygon' ? f.geometry.coordinates[0] : f.geometry.coordinates[0][0];
  centreOf.set(`${f.properties.n}|${f.properties.st}`, [ring.reduce((a, p) => a + p[1], 0) / ring.length, ring.reduce((a, p) => a + p[0], 0) / ring.length]);
}

// Words that may sit before a place name in a headline, including Title Case ones ("Crash In Penrith").
const BEFORE_PLACE = new Set('in at near from to of over into outside around across off on for and the after before western eastern northern southern inner outer greater north south east west central regional rural suburban'.split(' '));
// "Samantha Fraser" is a person, not the suburb Fraser: a capitalised word right before the match
// must be one of the words above (a match at the very start of the headline is fine).
function standsAlone(s, re) {
  const m = re.exec(s);
  if (!m) return false;
  const before = s.slice(0, m.index).match(/([A-Za-z'’-]+)\s*$/);
  if (!before || !/^[A-Z]/.test(before[1])) return true;
  if (BEFORE_PLACE.has(before[1].toLowerCase())) return true;
  return false;
}

const CAPITALS = new Set(['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Hobart', 'Darwin', 'Canberra']);
const CBD = /\bCBD\b|city cent(re|er)|central business district/i;
const UNCOVERED = new Set(['WA', 'TAS', 'NT']); // states without suburb boundaries in stats.json
// Their towns come from the ABS localities list instead; the big cities keep their own entry in CITIES.
const town = gazetteer(JSON.parse(await readFile(new URL('../data/localities.json', import.meta.url), 'utf8').catch(() => '{"items":[]}')).items
  .filter(([n]) => !CITIES.some(([en]) => en === n)), [...UNCOVERED]);
// feedState: the outlet's home, which helps tell same-named suburbs apart. fallback: the state to give a story
// that names no place at all (none for outlets that also run national copy, see `syndicated` in media-feeds.mjs).
function locate(s, feedState, fallback = feedState) {
  // A state named in the text wins over a same-named suburb elsewhere.
  const named = statesIn(s);
  // For a suburb name that exists in several states, a city named in the text decides too:
  // "Northbridge attack ... Perth Airport" is Northbridge WA, not NSW.
  const cityStates = CITIES.filter(([en, , , , zh]) => new RegExp(`\\b${en}\\b`).test(s) || zh.some((z) => s.includes(z))).map(([, st]) => st);
  const hits = SUBURBS.filter((x) => standsAlone(s, x.re) && (!named.length || named.includes(x.state)) && !(CAPITALS.has(x.name) && !CBD.test(s)));
  const pick = hits.find((x) => hits.some((y) => y !== x && y.name === x.name) ? cityStates.includes(x.state) || x.state === feedState : true) || hits[0];
  // "Melbourne man charged" names the city, not the CBD suburb: capital names count as a city-level place
  // unless the text actually says CBD / city centre (filtered above).
  // Our suburb list has no WA, TAS or NT suburbs: when the outlet's state or a city in the text points there
  // (The West Australian, "Perth Airport"), a same-named suburb in another state is likely the wrong one.
  const hint = named.length ? [] : [feedState, ...cityStates].filter((st) => UNCOVERED.has(st));
  for (const x of (pick ? [pick, ...hits] : hits).filter((y) => !hint.length || hint.includes(y.state) || FAMOUS.has(y.name))) {
    const c = centreOf.get(`${x.name}|${x.state}`);
    if (c) return { place: x.name, state: x.state, at: c.map((v) => Number(v.toFixed(4))) };
  }
  // A town in WA, TAS or NT, when the text or the outlet points to that state.
  const want = (named.length ? named : [feedState, ...cityStates]).filter((st) => UNCOVERED.has(st));
  const t = want.length ? town(s, want) : null;
  if (t) return t;
  for (const [en, st, lat, lon, zh] of CITIES) if (new RegExp(`\\b${en}\\b`).test(s) || zh.some((z) => s.includes(z))) return { place: en, state: st, at: [lat, lon], approx: true }; // a city name only: the point is the city centre
  if (named.length) return { place: '', state: named[0], at: null };
  if (AU_WORDS.test(s)) return { place: '', state: '', at: null, national: true };
  return { place: '', state: fallback || '', at: null, fromFeed: true }; // only the outlet's home state
}
// "Australia" in the languages we read: keeps national stories from SBS language programs that name no state.
const AU_WORDS = /Australia|Úc|澳洲|澳大利亚|澳大利亞|호주|オーストラリア|أستراليا|ऑस्ट्रेलिया|ਆਸਟ੍ਰੇਲੀਆ|अष्ट्रेलिया|ออสเตรเลีย|Αυστραλία|Australya/i;


function firstSentence(s) {
  const m = s.match(/^.{20,220}?[.!?。！？](\s|$)/);
  return (m ? m[0] : s.slice(0, 200)).trim();
}

async function read(feed) {
  const res = await fetch(feed.url, { headers: { 'User-Agent': UA, Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(String(res.status));
  const xml = await res.text();
  const blocks = [...xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/g)].map((m) => m[0]);
  return blocks.map((b) => {
    const title = text(tag(b, 'title'));
    const link = text(tag(b, 'link')) || attr(b, 'link', 'href') || text(tag(b, 'guid'));
    const desc = text(tag(b, 'description') || tag(b, 'summary'));
    const d = new Date(text(tag(b, 'pubDate')) || text(tag(b, 'published')) || text(tag(b, 'updated')) || text(tag(b, 'dc:date')));
    const video = text(tag(b, 'yt:videoId'));
    return { title, link, desc: desc || text(tag(b, 'media:description')).slice(0, 300), date: isNaN(d) ? null : d.toISOString(), video };
  });
}

const out = [], status = [], drop = { old: 0, topic: 0, weak: 0, notAu: 0 }, dropped = [];
const seen = new Set();
const cutoff = Date.now() - 30 * 864e5; // last 30 days: city feeds reach back about a month, and a week hid most of it
const prevFile = JSON.parse(await readFile(new URL('../data/media.json', import.meta.url), 'utf8').catch(() => '{}'));
// Feeds with a fixed category (government advisories, see media-feeds.mjs), by outlet.
const fixedCategory = (x) => FEEDS.find((f) => f.outlet === x.outlet && f.category)?.category;
for (const feed of FEEDS) {
  // A feed with `every` is read at most that often: until then its last status stands and its items come
  // back with the carried-over ones below.
  const last = feed.every && (prevFile.status || []).find((s) => s.outlet === feed.outlet && s.ok && s.at);
  if (last && Date.now() - Date.parse(last.at) < (feed.every - 5) * 60e3) { status.push({ ...last, skipped: true }); continue; }
  try {
    const items = await read(feed);
    let kept = 0;
    for (const it of items) {
      if (!it.title || !it.link || seen.has(it.link) || seen.has(it.title.toLowerCase())) continue;
      if (it.date && new Date(it.date) < cutoff) { drop.old++; continue; }
      if (feed.category) {
        // An official advisory: national, its own category, no place lookup, kept out of the incident archive.
        seen.add(it.link); seen.add(it.title.toLowerCase());
        out.push({ title: it.title, link: it.link, date: it.date, outlet: feed.outlet, lang: feed.lang, place: '', state: '', at: null, national: true, category: feed.category, advisory: true });
        kept++; continue;
      }
      const hay = `${it.title} ${it.desc}`;
      // Title must be about safety; English titles need a clearly safety-related word, not only broad
      // ones ("death", "court", "fire") that pull in obituaries, hospitals and planning cases.
      const why = headlineFilter(it.title, feed.lang);
      if (why) { drop[why]++; if (feed.lang === 'en' && !it.video) dropped.push(`${why === 'weak' ? 'W ' : ''}${it.title}`); continue; }
      seen.add(it.link); seen.add(it.title.toLowerCase());
      const loc = locate(hay, feed.state, feed.syndicated ? '' : feed.state);
      // No Australian place named: from an Australian outlet it is still a local story unless the title names
      // another country (world desks run plenty of foreign crime). Shown as Australia-wide, never placed on the map.
      // The outlet's home state is no evidence the story is Australian: "Czech ministry hit" in PerthNow is still abroad.
      const fromFeed = loc.fromFeed; delete loc.fromFeed;
      if (abroad(it.title, fromFeed ? {} : loc)) { drop.notAu++; dropped.push('A ' + it.title); continue; }
      if (!loc.state && !loc.national && !FOREIGN.test(hay)) Object.assign(loc, { national: true });
      if (!loc.state && !loc.national) { drop.notAu++; dropped.push('A ' + it.title); continue; } // keep Australian stories only (world news has no Australian place)
      // No description: many crime stories are wire copy whose terms forbid republishing text.
      // Video titles often end with " | 9 News Australia": the outlet is shown anyway.
      const title = it.video ? it.title.replace(/\s+[|–-]\s+[^|–-]{2,32}$/, '').replace(/\s+#\S+/g, '').trim() : it.title;
      out.push({ title, link: it.link, date: it.date, outlet: feed.outlet, lang: feed.lang,
        ...loc, category: category(hay, it.title), ...(it.video ? { video: it.video } : {}), ...(feed.police ? { police: true } : {}) });
      kept++;
    }
    status.push({ outlet: feed.outlet, lang: feed.lang, ok: true, total: items.length, kept, ...(feed.every && { at: new Date().toISOString() }) });
  } catch (e) {
    status.push({ outlet: feed.outlet, lang: feed.lang, ok: false, error: String(e.message || e) });
  }
}
// Feeds only list their newest 15-50 entries, so keep what earlier runs found (still inside the window):
// otherwise a story vanishes from the site as soon as it scrolls off the outlet's feed.
const READ = new Set(FEEDS.map((f) => f.outlet));
const prev = keepOutlets(prevFile.items || [], (o) => READ.has(o)); // a removed feed's stories go too
const homeOf = (x) => FEEDS.find((f) => f.outlet === x.outlet)?.state;
// A kept story's state is evidence it is Australian only when the text gave it: a place, or a state other
// than the outlet's home. Otherwise "Gunmen in Nigeria..." from PerthNow would pass as a WA story.
const evidence = (x) => (x.place || (x.state && x.state !== homeOf(x)) ? x : {});
const kept = carryOver(prev, {
  seen, cutoff,
  // The rules may have changed since it was kept; advisories are exempt from the headline rules.
  reject: (x) => {
    if (fixedCategory(x)) return false;
    const fresh = locate(x.title, homeOf(x), fallbackState(x.outlet));
    return abroad(x.title, fresh.state && !fresh.fromFeed ? fresh : evidence(x)) || !!headlineFilter(x.title, x.lang);
  },
  fix: (x) => {
    const fixed = fixedCategory(x);
    if (fixed) { x.category = fixed; return; }
    x.category = category(x.title);
    // Place again too, but only to fix a wrong state: the title alone knows less than the original text did.
    // The outlet's home state is never a reason to move a story ("shooting at Bondi" in a Bendigo paper).
    const fresh = locate(x.title, homeOf(x), fallbackState(x.outlet));
    if (!fresh.fromFeed && fresh.state && fresh.state !== x.state) { delete x.approx; delete x.national; Object.assign(x, fresh); }
  },
});
out.push(...kept);
const carried = kept.length;
// Second pass for stories with no known place: "in Mount Druitt", "at Narre Warren". Looked up in the ABS
// Suburbs and Localities list (data/localities.json, CC BY 4.0), locally: no online geocoder. A name is used
// in the story's state, or anywhere when it is the only place with that name in Australia.
const ABS = new Map();
for (const [n, st, lat, lon] of (JSON.parse(await readFile(new URL('../data/localities.json', import.meta.url), 'utf8').catch(() => '{"items":[]}')).items || [])) {
  const k = n.toLowerCase();
  if (!ABS.has(k)) ABS.set(k, []);
  ABS.get(k).push({ state: st, at: [Number(lat.toFixed(4)), Number(lon.toFixed(4))] });
}
const NOT_PLACE = /^(New South Wales|Victoria|Queensland|South Australia|Western Australia|Tasmania|Northern Territory|(North|South|East|West)(ern)?(\s(West|East|Coast|Side))?$|Court|Australia|Christmas|January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Police|Parliament|Hospital|Custody|Jail|Prison|Labor|Liberal|Greens|The|A|His|Her|Their|Our|Home|Supreme|District|Magistrates|County|Federal|High|Woolworths|Coles|NAB|ANZ|Westpac|Optus|Telstra)\b/;
// Big cities and regions that aren't in CITIES: an item naming only these is shown as an area, not a point.
const BIG_AREAS = /^(Gold Coast|Sunshine Coast|Central Coast|Hunter|Illawarra|Newcastle|Wollongong|Geelong|Townsville|Cairns|Toowoomba|Ballarat|Bendigo|Launceston|Mackay|Rockhampton|Bundaberg|Logan|Ipswich|Moreton Bay|Western Sydney|South East Queensland|Far North Queensland|Top End|Kimberley|Pilbara|Riverina|Gippsland)$/;
function findPlace(title, state) {
  for (const m of title.matchAll(/\b(?:in|at|near|from|off|outside)\s+((?:[A-Z][a-z'’]+)(?:\s(?:[A-Z][a-z'’]+)){0,2})/g)) {
    const name = m[1].replace(/['’]s$/, '');
    if (NOT_PLACE.test(name) || FOREIGN.test(name) || name.length < 4) continue;
    const hits = ABS.get(name.toLowerCase()) || [];
    const inState = hits.filter((h) => !state || h.state === state);
    const v = inState.length === 1 ? inState[0] : null;
    // A whole city or region ("in Gold Coast") is only an area: its centre point is not where it happened.
    if (v) return { ...v, name, approx: BIG_AREAS.test(name) };
  }
  return null;
}
for (const x of out) {
  if (x.place || x.lang !== 'en' || x.advisory) continue;
  const f = findPlace(x.title, x.state);
  if (f?.state) Object.assign(x, { place: f.name, state: f.state, at: f.at, national: undefined, ...(f.approx && { approx: true }) });
}
for (const x of out) if (x.at && BIG_AREAS.test(x.place || '')) x.approx = true; // also items carried from earlier runs
// News bulletins ("Bunnings cyber attack; Perth's summer storm; TikTok cops fine") cover several stories:
// a place named in one of them is not where the others happened, so a bulletin gets no map position.
const bulletin = (t) => /;\s|\s\|\s/.test(t || '');
for (const x of out) if (bulletin(x.title) && x.at) { delete x.at; delete x.place; delete x.approx; }
if (process.env.MEDIA_DEBUG) { console.log(drop, 'carried', carried); console.log(dropped.join('\n')); }
out.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

// Merge the same event reported by several outlets into one item with "also reported by" links.
// English headlines only: shared distinctive words, same state, within two days.
const STOP = new Set('after about with from that this have been were into over their they police says said will year years more than also when what where while woman women child children people australia australian'.split(' '));
const words = (t) => new Set(t.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter((w) => w.length >= 4 && !STOP.has(w)));
const precise = (x) => (x.at && !x.approx ? 2 : x.at ? 1 : 0);
const merged = [];
for (const x of out) {
  // The same outlet posting one story twice (a short and the full clip, two links to one article): keep one,
  // a written article over a video, and the more exact place.
  const dup = merged.find((m) => sameStory(m, x));
  if (dup) {
    const keep = dup.video && !x.video ? { ...x, _w: dup._w, also: dup.also } : dup;
    if (precise(x) > precise(keep)) Object.assign(keep, { place: x.place, state: x.state, at: x.at, approx: x.approx });
    merged[merged.indexOf(dup)] = keep;
    continue;
  }
  // Videos join a story too (a TV clip of the same event), but bulletins covering several stories don't.
  if (x.lang !== 'en' || bulletin(x.title) || x.advisory) { merged.push(x); continue; }
  const w = words(x.title);
  const twin = merged.find((m) => m.lang === 'en' && m._w && m.outlet !== x.outlet && (!m.state || !x.state || m.state === x.state)
    && Math.abs(new Date(m.date) - new Date(x.date)) < 2 * 864e5 && (() => {
      const mw = m._w; let n = 0; for (const k of w) if (mw.has(k)) n++;
      return n >= 3 && n / Math.min(w.size, mw.size) >= 0.5;
    })());
  if (!twin) { x._w = w; merged.push(x); continue; }
  // A written article leads over a video clip: it can be read, and it carries the summary.
  if (twin.video && !x.video) {
    const i = merged.indexOf(twin), lead = { ...x, _w: twin._w, also: [{ outlet: twin.outlet, link: twin.link, title: twin.title, video: true }, ...(twin.also || [])] };
    if (precise(twin) > precise(lead)) Object.assign(lead, { place: twin.place, state: twin.state, at: twin.at, approx: twin.approx });
    merged[i] = lead; continue;
  }
  twin.also = [...(twin.also || []), { outlet: x.outlet, link: x.link, title: x.title, ...(x.video && { video: true }) }];
  // Keep the more exact place among the reports.
  if (precise(x) > precise(twin)) Object.assign(twin, { place: x.place, state: x.state, at: x.at, approx: x.approx });
}
for (const m of merged) delete m._w;
out.length = 0; out.push(...merged);
// Every feed failing means we're offline (or blocked), not that the news stopped: keep the last good file.
// Feeds skipped this run (read less often, `every`) neither worked nor failed. The kept file still drops
// outlets we no longer read, so a removed feed can't come back through an outage.
const tried = status.filter((x) => !x.skipped);
if (tried.length && !tried.some((x) => x.ok)) {
  // The feed list and status are this run's: the old file's lists still name outlets we no longer read.
  const feeds = FEEDS.map(({ outlet, lang, home, group, state }) => ({ outlet, lang, home, ...(group && { group, state }) }));
  await writeFile(new URL('../data/media.json', import.meta.url), JSON.stringify({ ...prevFile, items: prev, feeds, status }));
  console.error('every feed failed; keeping the previous file'); process.exit(1);
}
await writeFile(new URL('../data/media.json', import.meta.url), JSON.stringify({ updated: new Date().toISOString(), status, feeds: FEEDS.map(({ outlet, lang, home, group, state }) => ({ outlet, lang, home, ...(group && { group, state }) })), items: out }));
console.log(status.map((s) => `${s.outlet} [${s.lang}]: ${s.ok ? `${s.kept}/${s.total}` : 'FAILED ' + s.error}`).join('\n'));
