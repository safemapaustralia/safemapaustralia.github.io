// Turns rows from the WA and SA road layers (ArcGIS, see roads.mjs) into road items. `at` is [lat, lon].

// "12/12/2026 13:56:16", Perth time (WA has no daylight saving) → ISO.
export function waTime(s) {
  const m = String(s || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2})(?::(\d{2}))?/);
  return m ? new Date(Date.UTC(+m[3], m[2] - 1, +m[1], m[4] - 8, +m[5], +(m[6] || 0))).toISOString() : null;
}
// Main Roads WA: the incidents layer (crashes, breakdowns, potholes, floods) and the closures layer.
// Both can list one event; the second copy (same place and wording) is dropped.
export function waItem(p, at) {
  const what = `${p.IncidentTy || ''}`, impact = p.ClosureTyp || p.TrafficCon || '';
  const closed = /road closed|closed$/i.test(impact);
  const type = /flood/i.test(what) ? 'flood' : closed ? 'closure' : /crash|break ?down|animal|livestock|debris|fire/i.test(what) ? 'incident' : 'hazard';
  const place = String(p.Suburb || '').replace(/^Shire of |^City of |^Town of /, '');
  return {
    type, kind: what.replace(/ \/ .*/, '') || 'Road event', title: [p.Road || p.LocalRoadName, place].filter(Boolean).join(', ') || p.Location,
    status: [impact, String(p.TrafficImp || '').replace(/\s+/g, ' ').trim()].filter(Boolean).join(' · '),
    place, state: 'WA', at, date: waTime(p.UpdateDate) || waTime(p.EntryDate), since: waTime(p.EntryDate), until: null,
    desc: p.Location || '', lga: p.Region || '', source: 'Main Roads WA', link: 'https://www.mainroads.wa.gov.au/travelmap/',
  };
}
// SA outback roads: status 5 closed; "4WD" is 4WD under 3 tonnes with no towing, "4WD / HV" is 4WD and
// heavy vehicles (DIT's map legend). "Open with warnings" (2) covers
// most of the network most of the time, so it is left out. The layer has no times: it is the state now.
export function outbackItem(p, at) {
  const st = +p.STATUS;
  if (st < 3) return null;
  return {
    type: st >= 5 ? 'closure' : 'hazard', kind: 'Outback road', title: p.ROAD_SECTION || p.AREA_NAME,
    status: st >= 5 ? 'Road closed' : /HV/.test(p.DESCRIPTION) ? '4WD and heavy vehicles only' : '4WD under 3 t only, no towing', place: p.AREA_NAME || '', state: 'SA', at,
    desc: String(p.COMMENTS || '').trim(), source: 'SA Outback Road Warnings', link: 'https://www.dit.sa.gov.au/outbackroads',
  };
}
