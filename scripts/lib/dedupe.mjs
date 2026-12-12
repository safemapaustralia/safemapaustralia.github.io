// One entry per story in the incident archive. The same story turns up under several links
// (tracking parameters differ between feeds of one outlet) and from several outlets (syndication),
// and counting it twice would double the crimes on the map and in the counts.

const TRACKING = /^(utm_|ref$|fbclid$|gclid$|cmp$|cid$)/i;
/** The link without tracking parameters or a #fragment: two feeds' copies of one page match. */
export function linkKey(link) {
  try {
    const u = new URL(link);
    for (const k of [...u.searchParams.keys()]) if (TRACKING.test(k)) u.searchParams.delete(k);
    u.hash = '';
    return u.toString().replace(/\?$/, '');
  } catch { return link || ''; }
}

/** Headline reduced to its words, so punctuation and case differences ("Mum's" vs "Mums") don't matter. */
export const titleKey = (t) => (t || '').toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// Which copy to keep: police over media, a located one over one without, then the earliest.
const better = (a, b) => (a.src === 'police') - (b.src === 'police') || !!a.at - !!b.at || b.date.localeCompare(a.date);

/** Keeps one item per story (same cleaned link, or same headline). Short headlines (under 4 words) only match by link. */
export function dedupeStories(items) {
  const out = [], byKey = new Map();
  for (const x of items) {
    const keys = [`l:${linkKey(x.link)}`];
    const tk = titleKey(x.title); if (tk.split(' ').length >= 4) keys.push(`t:${tk}`);
    const hit = keys.map((k) => byKey.get(k)).find((i) => i !== undefined);
    if (hit === undefined) { const i = out.push(x) - 1; for (const k of keys) byKey.set(k, i); continue; }
    if (better(x, out[hit]) > 0) out[hit] = x;
    for (const k of keys) byKey.set(k, hit);
  }
  return out;
}

/** One outlet posting the same story twice (a YouTube short and the full clip, two URLs for one article):
 *  the same cleaned headline from the same outlet within two days. Headlines under 12 characters never match. */
export function sameStory(a, b) {
  const k = titleKey(a.title);
  return a.outlet === b.outlet && k.length >= 12 && k === titleKey(b.title)
    && Math.abs(new Date(a.date) - new Date(b.date)) < 2 * 864e5;
}

/**
 * Feed items repeated by their own agency: same source and title within `km` of each other (or both
 * without a point). Keeps the newest of each group, in the original order. Different spots that merely
 * share a title (a big fire with several warning points) are kept. `alike(a, b)` can demand more in common.
 */
export function dropRepeats(items, km = 0.5, alike = () => true) {
  const near = (a, b) => (!a && !b) || (a && b && Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos((a[0] * Math.PI) / 180)) * 111 <= km);
  const t = (x) => Date.parse(x.date) || 0;
  const kept = [];
  for (const x of items) {
    const i = kept.findIndex((k) => k.source === x.source && titleKey(k.title) === titleKey(x.title) && near(k.at, x.at) && alike(k, x));
    if (i < 0) kept.push(x);
    else if (t(x) > t(kept[i])) kept[i] = x;
  }
  return kept;
}
