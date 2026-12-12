// Helpers for scripts/localities.mjs (tests/localities.test.mjs): ABS Suburbs and Localities (SAL) records
// to compact gazetteer rows [name, state, lat, lon].
import { areaCentre } from './hazards.mjs';

export const STATE_CODE = { 1: 'NSW', 2: 'VIC', 3: 'QLD', 4: 'SA', 5: 'WA', 6: 'TAS', 7: 'NT', 8: 'ACT' }; // 9 = Other Territories, left out
// The ABS adds the state to names found in more than one state ("Richmond (Vic.)") and the council area to
// names repeated within a state ("Albion (Brisbane - Qld)"). The state is its own column here, so it comes
// off: "Richmond", "Albion (Brisbane)". A bracket left in a name always means "one of several in this state".
const ST = 'NSW|N\\.S\\.W\\.|Vic\\.?|Qld|SA|S\\.A\\.|WA|W\\.A\\.|Tas\\.?|NT|N\\.T\\.|ACT|A\\.C\\.T\\.|OT';
const STATE_TAG = new RegExp(`\\s*\\((?:${ST})\\)$`), AREA_STATE_TAG = new RegExp(`\\s*-\\s*(?:${ST})\\)$`);
export const localityName = (n) => String(n || '').trim().replace(STATE_TAG, '').replace(AREA_STATE_TAG, ')').trim();

/** One ArcGIS JSON feature (attributes sal_name_2021, state_code_2021; polygon rings in lon/lat) -> row or null. */
export function salRow(f) {
  const a = f?.attributes || {};
  const state = STATE_CODE[a.state_code_2021];
  const name = localityName(a.sal_name_2021);
  if (!state || !name || /^(No usual address|Migratory)/i.test(name)) return null;
  const at = areaCentre(f.geometry?.rings || []);
  return at ? [name, state, at[0], at[1]] : null;
}
