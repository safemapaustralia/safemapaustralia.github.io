// School names in the zone files use short forms (NSW "Grafton PS", QLD "Clarendon SS"); spell them out.
const SHORT = {
  NSW: [[/\bPS$/, 'Public School'], [/\bHS$/, 'High School'], [/\bSHS$/, 'Selective High School'], [/\bCS$/, 'Central School'], [/\bSC$/, 'Secondary College']],
  QLD: [[/\bSS$/, 'State School'], [/\bSHS$/, 'State High School'], [/\bSC$/, 'State College'], [/\bSSC$/, 'State Secondary College'], [/\bP-?12 SC$/i, 'P-12 State College']],
};
export function zoneName(st, raw) {
  let n = String(raw).replace(/\s+/g, ' ').trim();
  for (const [re, full] of SHORT[st] || []) if (re.test(n)) { n = n.replace(re, full); break; }
  return n;
}
