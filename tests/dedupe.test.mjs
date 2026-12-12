import { describe, it, expect } from 'vitest';
import { linkKey, titleKey, dedupeStories, sameStory, dropRepeats } from '../scripts/lib/dedupe.mjs';

const s = (o) => ({ title: 'Men arrested after fatal shooting of fighter', link: 'https://a.com/x', date: '2026-12-10T05:00:00Z', src: 'media', at: null, ...o });

describe('linkKey', () => {
  it('drops tracking parameters and fragments, keeps real ones', () => {
    expect(linkKey('https://a.com/p?ref=rss&utm_medium=rss&utm_source=rss_feed')).toBe('https://a.com/p');
    expect(linkKey('https://a.com/p?id=4&utm_source=x#top')).toBe('https://a.com/p?id=4');
    expect(linkKey('not a url')).toBe('not a url');
  });
});
describe('titleKey', () => {
  it('ignores case, apostrophes and punctuation', () => expect(titleKey("'No forgiveness': Mum's death")).toBe(titleKey('No forgiveness: mums death')));
  it('keeps Chinese text', () => expect(titleKey('悉尼 发生 枪击')).toBe('悉尼 发生 枪击'));
});
describe('dedupeStories', () => {
  it('one story from two feeds of one outlet is one item', () => {
    expect(dedupeStories([s({ link: 'https://a.com/x?utm_source=feed' }), s({ link: 'https://a.com/x?utm_source=vic', title: 'Other words here entirely' })])).toHaveLength(1);
  });
  it('one story from two outlets is one item, keeping the located or police copy', () => {
    const r = dedupeStories([s({ link: 'https://b.com/1' }), s({ link: 'https://c.com/2', at: [-33, 151] })]);
    expect(r).toHaveLength(1); expect(r[0].at).toEqual([-33, 151]);
    expect(dedupeStories([s({ link: 'https://b.com/1', at: [-33, 151] }), s({ link: 'https://p.gov/2', src: 'police' })])[0].src).toBe('police');
  });
  it('short generic headlines only match by link', () => {
    expect(dedupeStories([s({ title: 'Police update', link: 'https://p.gov/1' }), s({ title: 'Police update', link: 'https://p.gov/2' })])).toHaveLength(2);
  });
  it('different stories stay apart', () => {
    expect(dedupeStories([s({}), s({ title: 'Bikie accused seeks bail in court', link: 'https://a.com/y' })])).toHaveLength(2);
  });
});

describe('sameStory: one outlet posting the same story twice', () => {
  const v = (o) => ({ title: "Major bushfire blazes in Sydney's southwest", outlet: '7NEWS', date: '2026-12-10T21:40:34Z', link: 'https://www.youtube.com/shorts/a', video: true, ...o });
  it('the same headline from the same outlet within two days is one story (a short and a full video)', () => {
    expect(sameStory(v(), v({ link: 'https://www.youtube.com/watch?v=b', date: '2026-12-10T19:00:32Z' }))).toBe(true);
  });
  it('not across outlets, days apart, or for very short headlines', () => {
    expect(sameStory(v(), v({ outlet: '9 News' }))).toBe(false);
    expect(sameStory(v(), v({ date: '2026-12-01T00:00:00Z' }))).toBe(false);
    expect(sameStory(v({ title: 'Crash' }), v({ title: 'Crash' }))).toBe(false);
  });
});

describe('dropRepeats', () => {
  const a = { source: 'CFA', title: 'Road Accident – Coghills Creek', at: [-37.4, 143.7], date: '2026-12-12T01:00:00Z' };
  it('keeps the newest of the same item at the same spot', () => {
    const b = { ...a, at: [-37.4001, 143.7001], date: '2026-12-12T01:06:00Z' };
    expect(dropRepeats([a, b])).toEqual([b]);
  });
  it('keeps same-titled items at different spots and from other sources', () => {
    const far = { ...a, at: [-37.5, 143.7] }, other = { ...a, source: 'SES' };
    expect(dropRepeats([a, far, other])).toHaveLength(3);
  });
});
