import { describe, expect, it } from 'vitest';
import { carryOver } from '../scripts/lib/carry.mjs';

const now = Date.now();
const item = (n, extra = {}) => ({ title: `Story ${n}`, link: `https://x.test/${n}`, date: new Date(now - 864e5).toISOString(), ...extra });

describe('carryOver', () => {
  it('keeps a story that has left the live feed', () => {
    const out = carryOver([item(1)], { seen: new Set(), cutoff: now - 30 * 864e5 });
    expect(out.map((x) => x.title)).toEqual(['Story 1']);
  });
  it('skips stories already in the live feed, by link or title', () => {
    const seen = new Set(['https://x.test/1', 'story 2']);
    expect(carryOver([item(1), item(2)], { seen, cutoff: 0 })).toEqual([]);
  });
  it('drops stories older than the cutoff or rejected by the current rules', () => {
    const old = item(3, { date: new Date(now - 40 * 864e5).toISOString() });
    const out = carryOver([old, item(4)], { seen: new Set(), cutoff: now - 30 * 864e5, reject: (x) => x.title === 'Story 4' });
    expect(out).toEqual([]);
  });
  it('splits "also reported by" back into separate items and marks every link seen', () => {
    const seen = new Set();
    const out = carryOver([item(5, { also: [{ title: 'Other take', link: 'https://y.test/5', outlet: 'Y' }] })], { seen, cutoff: 0 });
    expect(out.map((x) => x.title).sort()).toEqual(['Other take', 'Story 5']);
    expect(seen.has('https://y.test/5')).toBe(true);
  });
  it('runs the fix-up on each kept story', () => {
    const out = carryOver([item(6)], { seen: new Set(), cutoff: 0, fix: (x) => { x.category = 'violence'; } });
    expect(out[0].category).toBe('violence');
  });
});
