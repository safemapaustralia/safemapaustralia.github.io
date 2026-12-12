// The feeds we read, and which outlet's home state may stand in for a story's place.
import { describe, expect, it } from 'vitest';
import { FEEDS, fallbackState } from '../scripts/media-feeds.mjs';

describe('media feeds', () => {
  it('reads only feeds whose terms allow it: none of the news outlets, no YouTube channel feeds', () => {
    expect(FEEDS.map((f) => f.outlet)).toEqual(['Australian Cyber Security Centre', 'Food Standards Australia New Zealand']);
    expect(FEEDS.some((f) => f.video || /youtube\.com\/feeds/.test(f.url))).toBe(false);
  });
  it('an outlet with no home state, or an unknown one: no fallback state', () => {
    expect(fallbackState('Australian Cyber Security Centre')).toBe('');
    expect(fallbackState('Nobody')).toBe('');
  });
});
