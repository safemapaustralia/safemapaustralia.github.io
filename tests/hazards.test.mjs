import { describe, expect, it } from 'vitest';
import { areaCentre, beachItem, capItems, inRing, listingEntry, quakeItem, quakeLevel, stateAt, stateIn, warningKind, warningLevel, STATE_CENTRE } from '../scripts/lib/hazards.mjs';

// Trimmed from real Geoscience Australia WFS features (December 2026).
const quake = (p) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [p.longitude, p.latitude] }, properties: {
  event_id: 'ga2026yfvkke', located_in_australia: 'Y', display_flag: 'Y', preferred_magnitude: 2.81, felt_reports_count: 0, reported_felt: null,
  latitude: -30.7373, longitude: 121.207, depth: 4.1, origin_time: '2026-12-07T23:58:21.842Z', epicentral_time: '2026-12-08T07:58:21.842Z',
  description: '24 km N of Coolgardie, WA', nearby_place1: '24 km N of Coolgardie, WA', ...p } });

describe('quakeItem', () => {
  it('maps an Australian quake to a live item', () => {
    expect(quakeItem(quake({}))).toEqual({
      state: 'WA', source: 'Geoscience Australia', title: 'Magnitude 2.8 earthquake – 24 km N of Coolgardie, WA', kind: 'Earthquake',
      level: 'advice', status: '', place: 'Coolgardie', at: [-30.7373, 121.207], date: '2026-12-07T23:58:21.842Z',
      link: 'https://earthquakes.ga.gov.au/event/ga2026yfvkke', mag: 2.8, depth: 4, felt: 0,
    });
  });
  it('keeps a small quake people felt, drops a small one nobody felt', () => {
    expect(quakeItem(quake({ preferred_magnitude: 1.4, felt_reports_count: 4 }))?.mag).toBe(1.4);
    expect(quakeItem(quake({ preferred_magnitude: 2.0, description: 'Offshore SA, Southern Ocean' }))).toBe(null);
  });
  it('drops quakes outside Australia and hidden ones', () => {
    expect(quakeItem(quake({ located_in_australia: 'N', preferred_magnitude: 6.1, description: 'South Indian Ocean' }))).toBe(null);
    expect(quakeItem(quake({ display_flag: 'N' }))).toBe(null);
    expect(quakeItem(quake({ origin_time: 'nonsense' }))).toBe(null);
  });
  it('names the place for offshore quakes and falls back to the state outline', () => {
    expect(quakeItem(quake({ description: 'Offshore Broome, WA' })).place).toBe('Offshore Broome');
    const square = { features: [{ properties: { st: 'SA' }, geometry: { type: 'Polygon', coordinates: [[[130, -40], [140, -40], [140, -25], [130, -25], [130, -40]]] } }] };
    expect(quakeItem(quake({ description: 'Somewhere', nearby_place1: '', latitude: -31, longitude: 135 }), square).state).toBe('SA');
  });
  it('scales the level with magnitude', () => {
    expect([2.5, 4.9, 5, 5.9, 6, 7.2].map(quakeLevel)).toEqual(['advice', 'advice', 'watch', 'watch', 'emergency', 'emergency']);
  });
});

describe('stateIn', () => {
  it('finds abbreviations and full names', () => {
    expect(stateIn('59 km NE of Hawker, SA')).toBe('SA');
    expect(stateIn('New South Wales: Coffs Coast')).toBe('NSW');
    expect(stateIn('Southern Ocean')).toBe('');
  });
});

describe('listingEntry', () => {
  it('reads name, size and time from an FTP listing line', () => {
    expect(listingEntry('-rw-rw-r--    1 1050     1502         2497 Dec 11 19:42 IDQ21033.cap.xml')).toEqual({ name: 'IDQ21033.cap.xml', stamp: '2497 Dec 11 19:42' });
    expect(listingEntry('-rw-rw-r--    1 1050     1502         2666 Dec 08  2025 IDQ20831.cap.xml')?.stamp).toBe('2666 Dec 08 2025');
    expect(listingEntry('total 12')).toBe(null);
  });
});

// Shaped like the Bureau's CAP-AU files on ftp://ftp.bom.gov.au/anon/gen/fwo/.
const area = (desc, ...codes) => `<area><areaDesc>${desc}</areaDesc>${codes.map((c) => `<geocode><valueName>${/^AU-/.test(c) ? 'http://www.iso.org/iso/country_codes.html' : 'AMOC-AreaCode'}</valueName><value>${c}</value></geocode>`).join('')}</area>`;
const info = ({ event = 'Extreme Heat', severity = 'Severe', expires = '2099-01-01T00:00:00+00:00', headline, areas = '' }) =>
  `<info><event>${event}</event><severity>${severity}</severity><expires>${expires}</expires><headline>${headline}</headline>${areas}</info>`;
const cap = (infos, { status = 'Actual', msgType = 'Alert' } = {}) =>
  `<?xml version="1.0"?><alert><sent>2026-12-11T03:47:07+00:00</sent><status>${status}</status><msgType>${msgType}</msgType>${infos.join('')}</alert>`;
const AREAS = { NSW_PW002: { at: [-31.3, 152.4] }, NSW_PW004: { at: [-33, 150] }, NSW_MW007: { at: [-30.39, 153.63] } };

describe('capItems', () => {
  it('makes one item per warning block, placed at the middle of its districts', () => {
    const xml = cap([
      info({ severity: 'Extreme', headline: 'Extreme heatwave warning for New South Wales', areas: area('New South Wales: Mid North Coast District.', 'AU-NSW', 'NSW_PW002') }),
      info({ headline: 'Severe heatwave warning for New South Wales', areas: area('New South Wales: Mid North Coast and Hunter Districts.', 'AU-NSW', 'NSW_PW002', 'NSW_PW004') }),
      info({ severity: 'Moderate', headline: 'Cancellation of heatwave warning for New South Wales', areas: area('New South Wales: Riverina', 'NSW_PW004') }),
    ]);
    const out = capItems(xml, 'IDN21013.cap.xml', AREAS, Date.parse('2026-12-11T05:00:00Z'));
    expect(out).toHaveLength(2);
    expect(out[0]).toEqual({
      state: 'NSW', source: 'Bureau of Meteorology', title: 'Extreme heatwave warning for New South Wales', kind: 'Extreme Heatwave Warning',
      level: 'watch', status: '', place: 'Mid North Coast District', at: [-31.3, 152.4], approx: true,
      date: '2026-12-11T03:47:07.000Z', until: '2099-01-01T00:00:00.000Z', link: 'https://www.bom.gov.au/weather-and-climate/warnings-and-alerts',
    });
    expect(out[1]).toMatchObject({ level: 'advice', at: [-32.15, 151.2], place: 'Mid North Coast and Hunter Districts' });
  });
  it('places a warning with no known district at its state', () => {
    const xml = cap([info({ event: 'Thunderstorm', headline: 'Severe Thunderstorm Warning for Peninsula forecast district', areas: area('Queensland: Peninsula', 'QLD_PW999') })]);
    expect(capItems(xml, 'IDQ21033.cap.xml', AREAS)[0]).toMatchObject({ state: 'QLD', at: STATE_CENTRE.QLD, kind: 'Severe Thunderstorm Warning', level: 'watch' });
  });
  it('shows the lowest marine warning as a routine item', () => {
    const xml = cap([info({ event: 'Wind', severity: 'Moderate', headline: 'Strong Wind Warning for coastal waters between Wooli and Smoky Cape for 13 December', areas: area('New South Wales: Coffs Coast', 'NSW_MW007') })]);
    expect(capItems(xml, 'IDN20400.cap.xml', AREAS)[0]).toMatchObject({ level: 'info', place: 'Coffs Coast', at: [-30.39, 153.63] });
  });
  it('leaves out floods, cancellations, tests and expired warnings', () => {
    const flood = info({ event: 'Riverine Flood', severity: 'Minor', headline: 'Minor Flood Warning for Paroo River (NSW)' });
    const storm = info({ event: 'Thunderstorm', headline: 'Severe Thunderstorm Warning for Hunter' });
    expect(capItems(cap([flood]), 'IDN36632.cap.xml', AREAS)).toEqual([]);
    expect(capItems(cap([storm], { msgType: 'Cancel' }), 'IDN28000.cap.xml', AREAS)).toEqual([]);
    expect(capItems(cap([storm], { status: 'Test' }), 'IDN28000.cap.xml', AREAS)).toEqual([]);
    expect(capItems(cap([info({ headline: 'Severe heatwave warning for Victoria', expires: '2020-01-01T00:00:00+00:00' })]), 'IDV21013.cap.xml', AREAS)).toEqual([]);
  });
});

describe('warningKind and warningLevel', () => {
  it('takes the warning name from the headline', () => {
    expect(warningKind('Severe heatwave warning for South Australia')).toBe('Severe Heatwave Warning');
    expect(warningKind('Tropical Cyclone Advice Number 12 for Tropical Cyclone Alfred')).toBe('Tropical Cyclone Advice');
    expect(warningKind('Severe Weather Warning for DAMAGING WINDS for people in Central')).toBe('Severe Weather Warning');
  });
  it('maps CAP severity to the site levels', () => {
    expect(['Extreme', 'Severe', 'Moderate', 'Minor', 'Unknown'].map((s) => warningLevel(s, 'Gale Warning'))).toEqual(['emergency', 'watch', 'advice', 'advice', 'advice']);
    expect(warningLevel('Moderate', 'Strong Wind Warning')).toBe('info');
    expect(['Extreme', 'Severe'].map((s) => warningLevel(s, 'Heatwave Warning'))).toEqual(['watch', 'advice']);
  });
});

describe('areaCentre', () => {
  it('gives the centre of a square, as [lat, lon]', () => {
    expect(areaCentre([[[150, -34], [152, -34], [152, -32], [150, -32], [150, -34]]])).toEqual([-33, 151]);
  });
  it('uses the largest ring and stays on a C-shaped area', () => {
    const c = [[0, 0], [10, 0], [10, 2], [2, 2], [2, 8], [10, 8], [10, 10], [0, 10], [0, 0]];
    const [lat, lon] = areaCentre([[[50, 50], [51, 50], [51, 51], [50, 50]], c]);
    expect(lon).toBeLessThan(11);
    // The area centre of a C is in its open middle; the point must be on the shape itself.
    expect(inRing([lon, lat], c) || c.some(([x, y]) => x === lon && y === lat)).toBe(true);
  });
  it('is null without a ring', () => expect(areaCentre([])).toBe(null));
});

describe('stateAt', () => {
  it('finds the state polygon holding a point', () => {
    const states = { features: [{ properties: { st: 'TAS' }, geometry: { type: 'MultiPolygon', coordinates: [[[[144, -44], [149, -44], [149, -40], [144, -40], [144, -44]]]] } }] };
    expect(stateAt([-42, 147], states)).toBe('TAS');
    expect(stateAt([-30, 147], states)).toBe('');
  });
});

describe('beachItem', () => {
  it('keeps name, point, forecast, grade and sample date', () => {
    const f = { geometry: { type: 'Point', coordinates: [152.116518, -32.779284] }, properties: { siteName: 'One Mile Beach', pollutionForecast: 'Unlikely',
      pollutionForecastTimeStamp: '2026-12-11T19:00:00.15+00:00', latestResult: 'Good', latestResultRating: 4, latestResultObservationDate: '2026-12-05T11:00:00+11:00' } };
    expect(beachItem(f)).toEqual({ name: 'One Mile Beach', at: [-32.7793, 152.1165], forecast: 'Unlikely', grade: 'Good', date: '2026-12-05T00:00:00.000Z' });
  });
  it('turns "Forecast not available" and unknown grades into null, and skips sites without a point', () => {
    const p = { siteName: 'Lake Munmorah Baths', pollutionForecast: 'Forecast not available', latestResult: '', latestResultObservationDate: null };
    expect(beachItem({ geometry: { type: 'Point', coordinates: [151.6, -33.2] }, properties: p })).toMatchObject({ forecast: null, grade: null, date: null });
    expect(beachItem({ geometry: null, properties: p })).toBe(null);
  });
});
