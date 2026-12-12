// Police media releases (fetch.mjs): a rough category and the place named in the title.
// The title says what happened; the summary often mentions other things (a car, a fire, a search), so it
// only decides when the title has no word from the lists below.

const CATEGORIES = [
  ['notice', /\bPSPA\b|revoked|declaration|honoured|award|christmas|community|marine rescue|rescue legacy|statement from|recruit/i],
  ['rescue', /\brescued\b|winched|search and rescue/i],
  ['missing', /\bmissing\b|\bconcern for\b/i],
  ['road', /\bcrash|collision|traffic|driv(er|ing)|vehicle|motorcycl|pedestrian|hit and run|e-?bike|road\b|speeding/i],
  ['fire', /\bfire\b|arson|blaze/i],
  ['violence', /indecent|sexual|assault|stab|shooting|murder|homicide|violence|attack|weapon|knife|robbery|armed|suspicious death|human remains|fatality/i],
  ['property', /burglar|steal|stolen|theft|break.?in|shoplift|damage|ram.?raid/i],
  ['drugs', /\bdrug|cannabis|methyl|cocaine|trafficking/i],
  ['scam', /scam|fraud|cyber/i],
];
const match = (s) => (CATEGORIES.find(([, re]) => re.test(s || '')) || ['other'])[0];

/** Category from the title, or from the summary when the title has no category word. */
export function policeCategory(title, summary = '') {
  const t = match(title);
  return t !== 'other' ? t : match(summary);
}

// An offence or a status at the end of a title ("Notice to Appear - Excessive speeding") is not a place.
const NOT_PLACE = /\b(speeding|driving|assault|arrest|murder|harm|charges?|update|robbery|theft|offen[cs]es?|crash|appear)\b/i;
/** Place at the end of the title: QLD titles end with ", Place", NT titles with "– Place". Every word capitalised. */
export function policePlace(title, state) {
  let p = '';
  if (state === 'QLD') p = (title.match(/,\s*([^,]+)$/) || [])[1]?.trim() || '';
  if (state === 'NT') p = (title.match(/[–-]\s*([^–-]+)$/) || [])[1]?.trim() || '';
  if (!p || NOT_PLACE.test(p) || !p.split(/\s+/).every((w) => /^[A-Z]/.test(w) || /^(and|of|the)$/.test(w))) return '';
  return p;
}
