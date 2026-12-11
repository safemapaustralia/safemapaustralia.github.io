import { describe, it, expect } from 'vitest';
import { suburbCentres, suburbIn } from '../scripts/lib/suburb-at.mjs';

const sq = (n, st, x, y) => ({ type: 'Feature', properties: { n, st }, geometry: { type: 'Polygon', coordinates: [[[x, y], [x + 0.02, y], [x + 0.02, y + 0.02], [x, y + 0.02], [x, y]]] } });
const c = suburbCentres({ features: [sq('Seaton', 'SA', 138.5, -34.9), sq('Richlands', 'QLD', 152.95, -27.6), sq('Brisbane City', 'QLD', 153.02, -27.47), sq('Richlands', 'NSW', 150, -34)] });

describe('suburbIn', () => {
  it('finds the suburb between dashes', () => expect(suburbIn('Stop closure - Stop 33 Frederick Rd - East side - Seaton - Friday 11 December 2026', 'SA', c)).toEqual({ place: 'Seaton', at: [-34.89, 138.51] }));
  it('finds the suburb after a comma, in the right state', () => expect(suburbIn('Pine Road, Richlands - temporary stop closure', 'QLD', c)?.at).toEqual([-27.59, 152.96]));
  it('finds a destination', () => expect(suburbIn('9:20am route 345 to Brisbane City cancelled', 'QLD', c)?.place).toBe('Brisbane City'));
  it('gives null when no suburb is named', () => expect(suburbIn('Summer holiday bus timetables', 'SA', c)).toBeNull());
});
