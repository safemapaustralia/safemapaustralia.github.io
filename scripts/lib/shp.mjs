// Minimal readers for polygon shapefiles (.shp + .dbf) and KML polygons.
// Enough for the school zone files: geographic coordinates, Polygon (type 5) records only.

// Read a .dbf into an array of plain objects (strings, trimmed).
export function readDbf(buf) {
  const n = buf.readUInt32LE(4), headLen = buf.readUInt16LE(8), recLen = buf.readUInt16LE(10);
  const fields = [];
  for (let i = 32; buf[i] !== 0x0d; i += 32) {
    fields.push({ name: buf.toString('latin1', i, i + 11).replace(/\0.*$/, ''), len: buf[i + 16] });
  }
  const rows = [];
  for (let r = 0; r < n; r++) {
    let o = headLen + r * recLen + 1; // first byte is the deletion flag
    const row = {};
    for (const f of fields) { row[f.name] = buf.toString('latin1', o, o + f.len).trim(); o += f.len; }
    rows.push(row);
  }
  return rows;
}

// Read a polygon .shp into an array of rings lists: one entry per record, each a list of [[lon, lat], ...] rings.
export function readShp(buf) {
  const out = [];
  let o = 100;
  while (o + 8 <= buf.length) {
    const len = buf.readInt32BE(o + 4) * 2; // content length in 16-bit words
    const c = o + 8, type = buf.readInt32LE(c);
    const rings = [];
    if (type === 5 || type === 15 || type === 25) {
      const nParts = buf.readInt32LE(c + 36), nPts = buf.readInt32LE(c + 40);
      const parts = Array.from({ length: nParts }, (_, i) => buf.readInt32LE(c + 44 + i * 4));
      const p0 = c + 44 + nParts * 4;
      for (let i = 0; i < nParts; i++) {
        const end = i + 1 < nParts ? parts[i + 1] : nPts, ring = [];
        for (let k = parts[i]; k < end; k++) ring.push([buf.readDoubleLE(p0 + k * 16), buf.readDoubleLE(p0 + k * 16 + 8)]);
        rings.push(ring);
      }
    }
    out.push(rings);
    o = c + len;
  }
  return out;
}

// KML Placemarks with a name and polygon rings (outer and inner boundaries alike).
export function readKml(text) {
  const out = [];
  for (const pm of text.split('<Placemark>').slice(1)) {
    const name = (pm.match(/<name>(?:<!\[CDATA\[)?([^<\]]*)/) || [])[1]?.trim();
    const rings = [...pm.matchAll(/<coordinates>([^<]*)<\/coordinates>/g)].map((m) => m[1].trim().split(/\s+/).map((t) => t.split(',').slice(0, 2).map(Number)));
    if (name && rings.length) out.push({ name, rings });
  }
  return out;
}

// Douglas-Peucker on one ring, tolerance in degrees.
export function simplify(ring, tol) {
  if (ring.length < 5) return ring;
  const keep = new Uint8Array(ring.length); keep[0] = keep[ring.length - 1] = 1;
  const stack = [[0, ring.length - 1]], t2 = tol * tol;
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = ring[a], [bx, by] = ring[b], dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy;
    let best = -1, bi = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = ring[i];
      let t = d2 ? ((px - ax) * dx + (py - ay) * dy) / d2 : 0; t = Math.max(0, Math.min(1, t));
      const ex = ax + t * dx - px, ey = ay + t * dy - py, e = ex * ex + ey * ey;
      if (e > best) { best = e; bi = i; }
    }
    if (best > t2) { keep[bi] = 1; stack.push([a, bi], [bi, b]); }
  }
  return ring.filter((_, i) => keep[i]);
}

// Even-odd point in polygon over all rings (holes count as outside).
export function inRings(rings, x, y) {
  let inside = false;
  for (const r of rings) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

export function bbox(rings) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const r of rings) for (const [x, y] of r) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; }
  return [a, b, c, d];
}
