import { describe, it, expect } from 'vitest';
import { keepOutlets } from '../scripts/lib/outlets.mjs';

const ok = (o) => o !== 'Gone Paper';
describe('stories from feeds we no longer read', () => {
  it('drops them, with their link', () => {
    expect(keepOutlets([{ title: 'A', link: 'g/1', outlet: 'Gone Paper' }, { title: 'B', link: 'k/1', outlet: 'Kept' }], ok)).toEqual([{ title: 'B', link: 'k/1', outlet: 'Kept' }]);
  });
  it('keeps a story another outlet also reported, under that outlet', () => {
    const [x] = keepOutlets([{ title: 'A', link: 'g/1', outlet: 'Gone Paper', state: 'NSW', also: [{ title: 'A2', link: 'k/2', outlet: 'Kept' }] }], ok);
    expect(x).toEqual({ title: 'A2', link: 'k/2', outlet: 'Kept', state: 'NSW', also: [] });
  });
  it('removes it from "also reported by" lists', () => {
    const [x] = keepOutlets([{ title: 'B', link: 'k/1', outlet: 'Kept', also: [{ title: 'A', link: 'g/1', outlet: 'Gone Paper' }] }], ok);
    expect(x.also).toEqual([]);
  });
});
