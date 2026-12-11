// Places a transit alert at the suburb its title names ("Stop 33 Frederick Rd - Seaton - Friday",
// "Pine Road, Richlands - temporary stop closure"), using the suburb shapes in data/areas.geojson.
// The point is the middle of the suburb's bounding box: a suburb centre, like the other dots on the map.

/** name|state -> [lat, lon] for every suburb in a GeoJSON FeatureCollection with properties n (name) and st (state). */
export function suburbCentres(geo) {
  const out = new Map();
  for (const f of geo?.features || []) {
    const { n, st } = f.properties || {};
    if (!n || !st) continue;
    let x0 = 180, y0 = 90, x1 = -180, y1 = -90;
    const walk = (c) => { if (typeof c[0] === 'number') { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); y0 = Math.min(y0, c[1]); y1 = Math.max(y1, c[1]); } else c.forEach(walk); };
    walk(f.geometry.coordinates);
    out.set(`${n.toLowerCase()}|${st}`, [Math.round(((y0 + y1) / 2) * 1e4) / 1e4, Math.round(((x0 + x1) / 2) * 1e4) / 1e4]);
  }
  return out;
}

/** The first suburb of the state that starts a title part (parts split on " - ", commas, "to", "from", "at"), or null. */
export function suburbIn(title, state, centres) {
  const parts = (title || '').split(/\s[-–]\s|,|\b(?:to|from|at|in|near)\b/i).map((p) => p.trim()).filter(Boolean);
  for (const p of parts) {
    // The suburb starts the part but may be followed by other words ("Brisbane City cancelled"): longest first.
    const w = p.replace(/\s+(station|interchange|bus station)\b.*$/i, '').split(/\s+/);
    for (let n = Math.min(4, w.length); n >= 1; n--) {
      const name = w.slice(0, n).join(' ');
      const at = centres.get(`${name.toLowerCase()}|${state}`);
      if (at) return { place: name, at };
    }
  }
  return null;
}
