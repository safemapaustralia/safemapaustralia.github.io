// GDA94 / SA Lambert (EPSG:3107) to latitude/longitude. Lambert Conformal Conic, two standard parallels, GRS80.
const a = 6378137, f = 1 / 298.257222101, e = Math.sqrt(2 * f - f * f), d = Math.PI / 180;
const lat0 = -32 * d, lon0 = 135 * d, p1 = -28 * d, p2 = -36 * d, FE = 1000000, FN = 2000000;
const m = (p) => Math.cos(p) / Math.sqrt(1 - e * e * Math.sin(p) ** 2);
const tt = (p) => Math.tan(Math.PI / 4 - p / 2) / ((1 - e * Math.sin(p)) / (1 + e * Math.sin(p))) ** (e / 2);
const n = (Math.log(m(p1)) - Math.log(m(p2))) / (Math.log(tt(p1)) - Math.log(tt(p2)));
const F = m(p1) / (n * tt(p1) ** n), r0 = a * F * tt(lat0) ** n;
export function saLambert(x, y) {
  const dx = x - FE, dy = r0 - (y - FN);
  const r = Math.sign(n) * Math.hypot(dx, dy), t = (r / (a * F)) ** (1 / n);
  let lat = Math.PI / 2 - 2 * Math.atan(t);
  for (let i = 0; i < 8; i++) lat = Math.PI / 2 - 2 * Math.atan(t * ((1 - e * Math.sin(lat)) / (1 + e * Math.sin(lat))) ** (e / 2));
  const s = Math.sign(n), lon = Math.atan2(s * dx, s * dy) / n + lon0;
  return [lat / d, lon / d];
}
