import { describe, it, expect } from 'vitest';
import { gazetteer } from '../scripts/lib/gazetteer.mjs';

const items = [['Geraldton', 'WA', -28.7774, 114.6149], ['Broome', 'WA', -17.9614, 122.2359], ['Mersey', 'TAS', -41.2, 146.3], ['Fraser', 'WA', -30, 120],
  ['Katherine', 'NT', -14.4652, 132.2635], ['Katherine', 'NT', -14.5, 132.3], ['Devonport', 'TAS', -41.18, 146.35], ['Geraldton', 'QLD', -17.5, 146], ['Beach', 'WA', -31, 115]];
const find = gazetteer(items, ['WA', 'TAS', 'NT']);

describe('town gazetteer for WA, TAS and NT', () => {
  it('finds a town in the wanted state', () => {
    expect(find('Geraldton teenager waits to be rescued as shark circles below', ['WA'])).toEqual({ place: 'Geraldton', state: 'WA', at: [-28.7774, 114.6149] });
    expect(find('Man charged after crash near Broome', ['WA'])?.place).toBe('Broome');
    expect(find('Crash in Devonport', ['TAS'])?.place).toBe('Devonport');
  });
  it('stays out of other states and covered states', () => {
    expect(find('Geraldton teenager rescued', ['TAS'])).toBeNull();
    expect(find('Geraldton teenager rescued', ['QLD'])).toBeNull();
  });
  it('skips names that are part of a longer name, a person, ambiguous or common words', () => {
    expect(find("Two rafters rescued from Mersey River in Tasmania's north", ['TAS'])).toBeNull();
    expect(find('Samantha Fraser charged', ['WA'])).toBeNull();
    expect(find('Flood warning for Katherine', ['NT'])).toBeNull();
    expect(find('Shark sighting closes Beach', ['WA'])).toBeNull();
  });
});
