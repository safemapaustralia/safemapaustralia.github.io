// The incident archive keeps media stories for 90 days: each run checks them against today's rules.
import { describe, expect, it } from 'vitest';
import { recheckArchived } from '../scripts/lib/archive.mjs';

const item = (o) => ({ title: 'Man charged after stabbing in Parramatta', link: 'https://a.com/1', date: '2026-12-01T00:00:00Z', category: 'violence', src: 'media', lang: 'en', place: '', state: 'NSW', ...o });

describe('recheckArchived', () => {
  it('re-sorts a story the rules now put in another crime category', () => {
    expect(recheckArchived(item({ title: "Gunnedah shopkeeper's dream turns to nightmare after Black Friday robbery and fire" })).category).toBe('property');
  });
  it('drops a story that is no longer safety news, or no longer a crime', () => {
    expect(recheckArchived(item({ title: 'Giddey up: Bulls bounce back as East big guns stalled' }))).toBeNull();
    expect(recheckArchived(item({ title: 'Bondi surfers gather for paddle-out one year after terror attack' }))).toBeNull();
  });
  it('keeps the stored category when the headline alone has no crime word', () => {
    expect(recheckArchived(item({ title: 'Man charged after incident in Footscray', category: 'violence' })).category).toBe('violence');
  });
  it('drops a story set overseas', () => {
    expect(recheckArchived(item({ title: 'Gunmen in Nigeria kidnap 25 students, kill teacher', state: 'WA' }))).toBeNull();
  });
  it('leaves police releases alone: they have their own categories', () => {
    const x = item({ src: 'police', title: 'Arrest – Domestic Violence – Alice Springs', category: 'violence' });
    expect(recheckArchived(x)).toBe(x);
  });
  it('keeps a story that still fits', () => {
    expect(recheckArchived(item())).toMatchObject({ category: 'violence' });
  });
});
