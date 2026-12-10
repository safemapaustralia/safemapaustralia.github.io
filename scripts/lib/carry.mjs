// Stories from the last run that have scrolled off their outlet's feed are kept until they are older
// than the cutoff, otherwise they vanish from the site within hours. Each kept story is checked against
// today's rules (a story the rules now reject is dropped) and re-classified.
//   prev:   items from the previous media.json
//   seen:   Set of links and lower-cased titles already taken from the live feeds (updated in place)
//   reject: (item) => true to drop it under the current rules
//   fix:    (item) => void, re-classify / re-place in place
// Returns the items to add, "also reported by" entries split back into their own items.
export function carryOver(prev, { seen, cutoff, reject = () => false, fix = () => {} }) {
  const out = [];
  for (const x of prev) {
    const links = [x.link, ...(x.also || []).map((a) => a.link)];
    if (links.some((l) => seen.has(l)) || seen.has(x.title.toLowerCase()) || !x.date || new Date(x.date) < cutoff) continue;
    if (reject(x)) continue;
    for (const a of x.also || []) out.push({ ...x, title: a.title, link: a.link, outlet: a.outlet, also: undefined });
    const item = { ...x }; delete item.also;
    fix(item);
    out.push(item);
    links.forEach((l) => seen.add(l));
  }
  return out;
}
