// English and Chinese must have the same keys, the same {placeholders} and the same list lengths:
// a key missing in one language shows "undefined" on the page.
import { describe, expect, it } from 'vitest';
import { T } from '../public/i18n.js';

// Lookup tables that only Chinese needs: English shows the agency's own words (see kindName, impactName, stName).
const ZH_ONLY = new Set(['.kinds', '.impacts', '.states']);
function walk(a, b, path, out) {
  if (ZH_ONLY.has(path)) return;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const p = `${path}.${k}`, x = a[k], y = b[k];
    if (x === undefined || y === undefined) { out.push(`${p}: missing in ${x === undefined ? 'en' : 'zh-Hans'}`); continue; }
    if (typeof x !== typeof y || Array.isArray(x) !== Array.isArray(y)) { out.push(`${p}: different types`); continue; }
    if (Array.isArray(x) && x.length !== y.length) out.push(`${p}: ${x.length} vs ${y.length} entries`);
    if (typeof x === 'object' && x) walk(x, y, p, out);
    if (typeof x === 'string') {
      const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
      if (ph(x) !== ph(y)) out.push(`${p}: placeholders {${ph(x)}} vs {${ph(y)}}`);
    }
  }
}

describe('i18n', () => {
  it('has both languages', () => expect(Object.keys(T).sort()).toEqual(['en', 'zh-Hans']));
  it('en and zh-Hans match key for key', () => {
    const out = []; walk(T.en, T['zh-Hans'], '', out);
    expect(out).toEqual([]);
  });
  it('no Chinese text is left empty', () => {
    const empty = [];
    const scan = (o, p) => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'string' && !v.trim() && !(Array.isArray(o) && k === '0')) empty.push(`${p}.${k}`); else if (v && typeof v === 'object') scan(v, `${p}.${k}`); } };
    scan(T['zh-Hans'], 'zh');
    expect(empty).toEqual([]);
  });
});
