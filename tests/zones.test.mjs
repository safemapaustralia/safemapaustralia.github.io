import { describe, it, expect } from 'vitest';
import { simplify, inRings, bbox, readKml } from '../scripts/lib/shp.mjs';
import { zoneName } from '../scripts/lib/zones.mjs';

const square = [[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]];
const hole = [[4, 4], [6, 4], [6, 6], [4, 6], [4, 4]];

describe('school zones', () => {
  it('finds points inside a zone, and treats a hole as outside', () => {
    expect(inRings([square], 1, 1)).toBe(true);
    expect(inRings([square], 11, 1)).toBe(false);
    expect(inRings([square, hole], 5, 5)).toBe(false);
  });
  it('simplifies a ring but keeps its corners', () => {
    const wobbly = [[0, 0], [5, 0.00001], [10, 0], [10, 10], [0, 10], [0, 0]];
    expect(simplify(wobbly, 0.001)).toEqual(square);
    expect(bbox([square])).toEqual([0, 0, 10, 10]);
  });
  it('spells out short school names', () => {
    expect(zoneName('NSW', 'Grafton PS')).toBe('Grafton Public School');
    expect(zoneName('NSW', 'Chatswood HS')).toBe('Chatswood High School');
    expect(zoneName('QLD', 'Sunnybank SHS')).toBe('Sunnybank State High School');
    expect(zoneName('VIC', 'Box Hill High School')).toBe('Box Hill High School');
  });
  it('reads KML placemarks', () => {
    const kml = '<Placemark><name><![CDATA[Griffin SS]]></name><coordinates>1,2,0 3,4,0 5,6,0</coordinates></Placemark>';
    expect(readKml(kml)).toEqual([{ name: 'Griffin SS', rings: [[[1, 2], [3, 4], [5, 6]]] }]);
  });
});
