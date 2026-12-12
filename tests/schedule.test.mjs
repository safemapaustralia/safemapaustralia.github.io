import { describe, expect, it } from 'vitest';
import { nightFactor } from '../scripts/lib/schedule.mjs';

// Times in UTC; December is AEDT (UTC+11).
const at = (iso) => new Date(iso);
describe('nightFactor', () => {
  it('runs everything at full speed in the day', () => {
    expect(nightFactor('news', at('2026-12-15T01:00:00Z'))).toBe(1); // Tue 12pm Sydney
    expect(nightFactor('roads', at('2026-12-15T07:00:00Z'))).toBe(1); // Tue 6pm
  });
  it('slows news 4x and roads 2x between 1am and 6am Sydney time', () => {
    expect(nightFactor('news', at('2026-12-15T16:00:00Z'))).toBe(4); // Wed 3am
    expect(nightFactor('roads', at('2026-12-15T16:00:00Z'))).toBe(2);
  });
  it('never slows emergencies', () => {
    expect(nightFactor('urgent', at('2026-12-15T16:00:00Z'))).toBe(1);
  });
  it('keeps roads at full speed on Friday and Saturday nights', () => {
    expect(nightFactor('roads', at('2026-12-18T16:00:00Z'))).toBe(1); // Sat 3am = Friday night
    expect(nightFactor('roads', at('2026-12-19T16:00:00Z'))).toBe(1); // Sun 3am = Saturday night
    expect(nightFactor('news', at('2026-12-18T16:00:00Z'))).toBe(4);
  });
  it('follows standard time in winter (AEST, UTC+10)', () => {
    expect(nightFactor('news', at('2026-06-16T15:30:00Z'))).toBe(4); // Wed 1:30am AEST
    expect(nightFactor('news', at('2026-06-16T20:30:00Z'))).toBe(1); // Wed 6:30am AEST
  });
});
