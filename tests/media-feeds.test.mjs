// Which outlet's home state may stand in for a story's place when the headline names none.
import { describe, expect, it } from 'vitest';
import { FEEDS, fallbackState } from '../scripts/media-feeds.mjs';

describe('fallbackState', () => {
  it('a local paper: its home state', () => {
    expect(fallbackState('Bendigo Advertiser')).toBe('VIC');
    expect(fallbackState('ABC Hobart')).toBe('TAS');
  });
  it('outlets that run national syndicated copy: none ("Pair charged over fatal shooting of former UFC fighter" in PerthNow is a Sydney story)', () => {
    expect(fallbackState('PerthNow')).toBe('');
    expect(fallbackState('The West Australian')).toBe('');
  });
  it('their own state is still known, for telling same-named suburbs apart', () => {
    expect(FEEDS.find((f) => f.outlet === 'PerthNow').state).toBe('WA');
  });
  it('an unknown outlet or a national one: none', () => {
    expect(fallbackState('Nobody')).toBe('');
    expect(fallbackState('7NEWS')).toBe('');
  });
});
