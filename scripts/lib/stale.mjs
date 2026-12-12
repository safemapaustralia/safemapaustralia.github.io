// Whether a road or transit alert is over, so it isn't shown as current (tests/stale.test.mjs).
// Transit feeds keep "6:15pm route 741 cancelled" alerts open long after the bus would have left, and a
// source that fails keeps its last items for hours: both are checked here.

export const TZ = { QLD: 'Australia/Brisbane', SA: 'Australia/Adelaide', NSW: 'Australia/Sydney', VIC: 'Australia/Melbourne', ACT: 'Australia/Sydney', TAS: 'Australia/Hobart', WA: 'Australia/Perth', NT: 'Australia/Darwin' };
const HOUR = 3600e3;

/** The departure time a cancelled-trip alert names ("6:15pm route 741 ... cancelled", "18:15 ... cancelled"), as { h, m }, or null. */
export function departureTime(text) {
  const s = String(text || '');
  if (!/\bcancel+ed\b|\bcancellation\b|\bwill not run\b|\bnot running\b/i.test(s)) return null;
  const ap = s.match(/\b(1[0-2]|0?[1-9])[:.]([0-5]\d)\s*([ap])\.?m\.?(?![a-z])/i);
  if (ap) return { h: (+ap[1] % 12) + (/p/i.test(ap[3]) ? 12 : 0), m: +ap[2] };
  const h24 = s.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  return h24 ? { h: +h24[1], m: +h24[2] } : null;
}

// Year, month, day, hour, minute of an instant on the wall clock of a time zone.
function wall(ms, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
    .formatToParts(ms).filter((x) => x.type !== 'literal').map((x) => [x.type, +x.value]));
  return p;
}
/** The instant of a wall-clock time in a time zone (the zone's offset found by one correction step). */
export function zonedTime(y, mo, d, h, mi, tz) {
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const w = wall(guess, tz);
  const offset = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute) - guess;
  return guess - offset;
}

/**
 * When the cancelled departure named in the title left, or null. The day is the local day of the alert's
 * start (`date`), or today's when it has none; a time well before the start is the next day (after midnight).
 */
export function departureAt(item, now = Date.now()) {
  const t = departureTime(item?.title);
  if (!t) return null;
  const tz = TZ[item.state] || 'Australia/Sydney';
  const start = Date.parse(item.date);
  const base = Number.isFinite(start) ? start : now;
  const w = wall(base, tz);
  let at = zonedTime(w.year, w.month, w.day, t.h, t.m, tz);
  if (Number.isFinite(start) && at < start - 6 * HOUR) at += 24 * HOUR;
  return at;
}

/**
 * True when an alert is over: its active window ended (`until`), or it is a cancelled trip whose departure
 * was more than an hour ago. A road event the agency updated (`date`) after its end time is still going:
 * only its end time is stale (QLDTraffic keeps such hazards published).
 */
export function isOver(item, now = Date.now()) {
  const until = Date.parse(item?.until);
  if (Number.isFinite(until) && until < now) {
    const updated = Date.parse(item.date);
    if (!(Number.isFinite(updated) && updated > until)) return true;
  }
  const dep = departureAt(item, now);
  return dep != null && now - dep > HOUR;
}
