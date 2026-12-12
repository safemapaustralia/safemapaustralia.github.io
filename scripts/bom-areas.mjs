// Makes scripts/lib/bom-areas.json: a centre point for every Bureau of Meteorology warning area code
// (AMOC-AreaCode, e.g. NSW_PW005), so warnings.mjs can place a warning on the map without any lookups.
// Run once by hand (node scripts/bom-areas.mjs) when the Bureau changes its districts; the output is committed.
// Source: the Bureau's spatial data on its anonymous FTP (ftp://ftp.bom.gov.au/anon/home/adfd/spatial/,
// see the user guide there): IDM00001 public weather districts (PW), IDM00003 coastal waters (MW),
// IDM00007 fire weather districts (FW), IDM00014 metropolitan areas (ME). About 30 MB, downloaded once.
import { writeFile, mkdtemp, readFile, rm } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { areaCentre } from './lib/hazards.mjs';

const run = promisify(execFile);
const BASE = 'ftp://ftp.bom.gov.au/anon/home/adfd/spatial/';
const SETS = ['IDM00001', 'IDM00003', 'IDM00007', 'IDM00014'];

// dBase table: one object per record, fields trimmed.
function readDbf(b) {
  const n = b.readUInt32LE(4), hl = b.readUInt16LE(8), rl = b.readUInt16LE(10), fields = [];
  for (let o = 32; b[o] !== 0x0d; o += 32) fields.push({ name: b.toString('latin1', o, o + 11).replace(/\0.*$/, ''), len: b[o + 16] });
  const rows = [];
  for (let i = 0; i < n; i++) {
    let o = hl + i * rl + 1; const r = {};
    for (const f of fields) { r[f.name] = b.toString('latin1', o, o + f.len).trim(); o += f.len; }
    rows.push(r);
  }
  return rows;
}
// Polygon shapefile: for each record, its rings as [[lon, lat], ...] (null shapes give []).
function readShp(b) {
  const out = [];
  for (let o = 100; o < b.length;) {
    const len = b.readInt32BE(o + 4) * 2, c = o + 8;
    const type = b.readInt32LE(c), rings = [];
    if (type === 5 || type === 15 || type === 25) {
      const np = b.readInt32LE(c + 36), npts = b.readInt32LE(c + 40);
      const parts = Array.from({ length: np }, (_, i) => b.readInt32LE(c + 44 + i * 4));
      const p0 = c + 44 + np * 4;
      for (let i = 0; i < np; i++) {
        const ring = [];
        for (let k = parts[i]; k < (parts[i + 1] ?? npts); k++) ring.push([b.readDoubleLE(p0 + k * 16), b.readDoubleLE(p0 + k * 16 + 8)]);
        rings.push(ring);
      }
    }
    out.push(rings);
    o = c + len;
  }
  return out;
}

const dir = await mkdtemp(join(tmpdir(), 'bom-areas-'));
const table = {};
try {
  for (const id of SETS) {
    for (const ext of ['dbf', 'shp']) await run('curl', ['-s', '-f', '-m', '300', '-o', join(dir, `${id}.${ext}`), `${BASE}${id}.${ext}`]);
    const rows = readDbf(await readFile(join(dir, `${id}.dbf`)));
    const shapes = readShp(await readFile(join(dir, `${id}.shp`)));
    let n = 0;
    rows.forEach((r, i) => {
      const at = r.AAC && areaCentre(shapes[i] || []);
      if (at) { table[r.AAC] = { at, name: r.DIST_NAME || '' }; n++; }
    });
    console.log(id, n);
  }
} finally { await rm(dir, { recursive: true, force: true }); }
const sorted = Object.fromEntries(Object.entries(table).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(new URL('./lib/bom-areas.json', import.meta.url), JSON.stringify(sorted, null, 0).replace(/},"/g, '},\n"') + '\n');
console.log('areas', Object.keys(sorted).length);
