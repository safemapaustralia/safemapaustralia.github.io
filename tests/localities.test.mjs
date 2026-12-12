import { describe, expect, it } from 'vitest';
import { localityName, salRow } from '../scripts/lib/localities.mjs';

describe('localityName', () => {
  it.each([
    ['Chermside', 'Chermside'], ['Richmond (Vic.)', 'Richmond'], ['Abbotsford (NSW)', 'Abbotsford'], ['Kingston (Tas.)', 'Kingston'],
    ['Albion (Brisbane - Qld)', 'Albion (Brisbane)'], ['Back Creek (Queanbeyan-Palerang Regional - NSW)', 'Back Creek (Queanbeyan-Palerang Regional)'],
  ])('%s', (abs, want) => expect(localityName(abs)).toBe(want));
});

describe('salRow', () => {
  const ring = [[153.0316, -27.3935], [153.0201, -27.394], [153.0238, -27.3744], [153.0462, -27.378], [153.0316, -27.3935]];
  it('gives [name, state, lat, lon] with a point inside the locality', () => {
    const [name, state, lat, lon] = salRow({ attributes: { sal_name_2021: 'Chermside', state_code_2021: '3' }, geometry: { rings: [ring] } });
    expect([name, state]).toEqual(['Chermside', 'QLD']);
    expect(lat).toBeGreaterThan(-27.395); expect(lat).toBeLessThan(-27.374);
    expect(lon).toBeGreaterThan(153.02); expect(lon).toBeLessThan(153.047);
  });
  it('skips other territories, non-places and records without a shape', () => {
    expect(salRow({ attributes: { sal_name_2021: 'Christmas Island', state_code_2021: '9' }, geometry: { rings: [ring] } })).toBe(null);
    expect(salRow({ attributes: { sal_name_2021: 'No usual address (Qld)', state_code_2021: '3' }, geometry: null })).toBe(null);
    expect(salRow({ attributes: { sal_name_2021: 'Toowong', state_code_2021: '3' }, geometry: null })).toBe(null);
  });
});
