// Town names from the ABS Suburbs and Localities list (data/localities.json), for states whose suburbs
// are not in stats.json (WA, TAS, NT): "Geraldton teenager rescued" can then go on the map at Geraldton.
// Careful by design, since a wrong pin is worse than none:
// - only in the states given (the state the text names, or the outlet's home state);
// - names of 5 letters or more, not common words, and unique within that state;
// - the name must stand alone: not part of a longer capitalised name ("Mersey River" is not "Mersey"),
//   and not right after a capitalised word that isn't a place word ("Samantha Fraser").
const COMMON = new Set('Alexander Arthur Beach Bridge Brook Brookton Coral Creek Darling Dover Forest Garden Grove Harbour Heights Hill Island Lake Lakes Major Marble Mount Ocean Paradise Park Point Ridge River Rocky Sandy Shelley Spring Springs Station Stuart Summit Valley Victoria Village Waterloo Wellington Wilson'.split(' '));
const BEFORE = new Set('in at near from to of over into outside around across off on for and the after before north south east west western eastern northern southern central regional remote outback'.split(' '));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function gazetteer(items, states) {
  const by = new Map();
  for (const [name, state, lat, lon] of items) {
    if (!states.includes(state) || name.length < 5 || COMMON.has(name) || /\(/.test(name)) continue;
    const k = `${name}|${state}`;
    by.set(k, by.has(k) ? null : { name, state, at: [Number(lat.toFixed(4)), Number(lon.toFixed(4))] }); // same name twice in a state: ambiguous
  }
  const list = [...by.values()].filter(Boolean).sort((a, b) => b.name.length - a.name.length)
    .map((x) => ({ ...x, re: new RegExp(`\\b${esc(x.name)}\\b(?!['’]?s? +[A-Z])(?![-’'][A-Za-z])`) }));
  // The first town named in `text` that is in one of `want` states, or null.
  return (text, want) => {
    for (const x of list) {
      if (!want.includes(x.state)) continue;
      const m = x.re.exec(text);
      if (!m) continue;
      const before = text.slice(0, m.index).match(/([A-Za-z'’-]+)\s*$/);
      if (before && /^[A-Z]/.test(before[1]) && !BEFORE.has(before[1].toLowerCase())) continue;
      return { place: x.name, state: x.state, at: x.at };
    }
    return null;
  };
}
