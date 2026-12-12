import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { travelSlugs, travelFiles, travelPage, travelList } from '../scripts/travel.mjs';

const dir = new URL('../content/travel/', import.meta.url);
const read = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
const iso = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

describe('travel content', () => {
  const holidays = read('holidays.json'), hazards = read('hazards.json'), climate = read('climate.json');
  it('has holidays for every state, with valid dates in order', () => {
    expect(Object.keys(holidays).sort()).toEqual(['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA']);
    for (const [st, h] of Object.entries(holidays)) {
      for (const [a, b] of h.school) { expect(iso(a) && iso(b), `${st} ${a}`).toBe(true); expect(a <= b, `${st} ${a}–${b}`).toBe(true); }
      for (const row of h.public) { expect(iso(row[0]), `${st} ${row[0]}`).toBe(true); expect(row[1] && row[2]).toBeTruthy(); }
      expect(h.sources.length).toBeGreaterThan(0);
    }
  });
  it('regional holidays only name real places', () => {
    const slugs = new Set(travelFiles());
    for (const h of Object.values(holidays)) for (const row of h.public) for (const s of row[3]?.only || []) expect(slugs.has(s), s).toBe(true);
  });
  it('every hazard has months, both languages and a source link', () => {
    for (const [k, h] of Object.entries(hazards)) {
      expect(h.months.every((m) => m >= 1 && m <= 12), k).toBe(true);
      expect(h.name.en && h.name.zh && h.text.en && h.text.zh, k).toBeTruthy();
      expect(h.source.url, k).toMatch(/^https:\/\//);
    }
  });
  it('every place has a photo credit, climate and known hazards', () => {
    for (const slug of travelFiles()) {
      const d = read(`${slug}.json`);
      expect(d.photo.author && d.photo.licence && d.photo.source, slug).toBeTruthy();
      expect(climate[slug]?.hi?.length, slug).toBe(12);
      for (const x of d.hazards || []) if (typeof x === 'string') expect(hazards[x], `${slug}: ${x}`).toBeTruthy();
    }
  });
});

describe('travel features on every place', () => {
  const H = JSON.parse(readFileSync(new URL('../content/travel/highlights.json', import.meta.url), 'utf8'));
  const P = JSON.parse(readFileSync(new URL('../content/travel/parkpages.json', import.meta.url), 'utf8'));
  it('every place links to its park agency\'s alerts page', () => {
    for (const s of travelFiles()) {
      const d = JSON.parse(readFileSync(new URL(`../content/travel/${s}.json`, import.meta.url), 'utf8'));
      const p = P.byPlace?.[s] || P[d.state];
      expect(p?.name?.en && p?.name?.zh && /^https:/.test(p.url), s).toBeTruthy();
    }
  });
  it('every highlight names real places, months and an https source', () => {
    const all = new Set(travelFiles());
    for (const [k, x] of Object.entries(H)) {
      expect(x.places.every((p) => all.has(p)), k).toBe(true);
      expect(x.months.length && x.months.every((m) => m >= 1 && m <= 12), k).toBeTruthy();
      expect(x.name.en && x.name.zh && x.text.en && x.text.zh && /^https:/.test(x.source.url), k).toBeTruthy();
    }
  });
  it('every place except Namadgi has something to see (ACT gives no months for it)', () => {
    const none = travelFiles().filter((s) => !Object.values(H).some((x) => x.kind !== 'caution' && x.places.includes(s)));
    expect(none).toEqual(['namadgi']);
  });
});

describe('travel pages', () => {
  const now = new Date('2026-07-05T00:00:00Z');
  it('renders every place in both languages', () => {
    for (const slug of travelSlugs()) for (const lang of ['en', 'zh']) {
      const html = travelPage(slug, lang, { site: 'https://example.org', now });
      expect(html).toContain(`<link rel="canonical" href="https://example.org${lang === 'zh' ? '/zh' : ''}/travel/${slug}/">`);
      expect((html.match(/class="tv-month[ "]/g) || []).length).toBe(12);
      expect(html).not.toMatch(/undefined|NaN/);
    }
  });
  it('the Travel section lists every place with a verdict, high and rain for each month', () => {
    const { places } = travelList();
    expect(places.map((p) => p.slug)).toEqual(travelSlugs());
    for (const p of places) {
      for (const k of ['v', 'hi', 'rain']) expect(p[k]).toHaveLength(12);
      expect(p.v.every((v) => ['best', 'good', 'wet', 'hot', 'cool'].includes(v))).toBe(true);
      expect(p.name.zh && p.name.en && p.img && p.credit.licenceUrl).toBeTruthy();
      expect(p.at).toHaveLength(2);
    }
  });
  it('shows only the regional holidays that apply to the place', () => {
    const html = travelPage('cairns', 'en', { now });
    expect(html).toContain('Cairns Show holiday');
    expect(html).not.toContain('Ekka');
  });
});
