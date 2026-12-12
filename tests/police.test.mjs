// Police media releases (fetch.mjs): category and place from the title. Add the failing title here first.
import { describe, expect, it } from 'vitest';
import { policeCategory, policePlace } from '../scripts/lib/police.mjs';

describe('policeCategory: the title decides, the summary only when the title says nothing', () => {
  it.each([
    // The summaries of these mention a car, a fire or a search; the titles say what happened.
    ['Arrest – Domestic Violence – Alice Springs', 'The offender drove off in a vehicle before police arrived.', 'violence'],
    ['Domestic violence-related incident, Tugun', 'Firefighters attended a house fire at Tugun.', 'violence'],
    ['Walker rescued after a cold night on West Coast', 'Police were concerned for the missing walker.', 'rescue'],
    ['Armed robbery and unlawful use charges, Rockhampton City', 'A stolen vehicle was driven from the scene.', 'violence'],
    ['Cash, drugs, and firearms seized, Glenella', 'Police stopped a vehicle on the highway.', 'drugs'],
    ['Notice to Appear - Excessive speeding', '', 'road'],
    ['Fatal traffic crash, Townsville', '', 'road'],
    ['Cooktown marine rescue volunteers join MRQ', '', 'notice'],
    ['Missing girl, Redcliffe', '', 'missing'],
  ])('%s → %s', (title, summary, want) => expect(policeCategory(title, summary)).toBe(want));
  it('falls back to the summary for a title with no crime word', () => {
    expect(policeCategory('Statement from Sergeant Michael Preshaw', '')).toBe('notice');
    expect(policeCategory('Update 2 – Crime Command', 'A man has been charged with assault.')).toBe('violence');
  });
});

describe('policePlace', () => {
  it('reads the place at the end of QLD and NT titles', () => {
    expect(policePlace('Fatal traffic crash, Townsville', 'QLD')).toBe('Townsville');
    expect(policePlace('Arrest – Domestic Violence – Alice Springs', 'NT')).toBe('Alice Springs');
    expect(policePlace('UPDATE: Charges - Murder - Malak', 'NT')).toBe('Malak');
  });
  it('an offence at the end of the title is not a place', () => {
    expect(policePlace('Notice to Appear - Excessive speeding', 'NT')).toBe('');
    expect(policePlace('Arrest - Drink Driving', 'NT')).toBe('');
  });
});
