// Whether a road or transit alert is over, so it isn't shown as current (tests/stale.test.mjs).
// Transit feeds keep "6:15pm route 741 cancelled" alerts open long after the bus would have left, and a
// source that fails keeps its last items for hours: both are checked here.

export const TZ = { QLD: 'Australia/Brisbane', SA: 'Australia/Adelaide', NSW: 'Australia/Sydney', VIC: 'Australia/Melbourne', ACT: 'Australia/Sydney', TAS: 'Australia/Hobart', WA: 'Australia/Perth', NT: 'Australia/Darwin' };
const HOUR = 3600e3;

/** The departure time a cancelled-trip alert names ("6:15pm route 741 ... cancelled", "18:15 ... cancelled"), as { h, m }, or null. */
export function departureTime(text) {
  const s = String(text || '');
  if (!/\bcancel+ed\b|\bcancellation\b|\bwill not run\b|\bnot running\b/i.test(s)) return null;
  const times = [...s.matchAll(/\b(1[0-2]|0?[1-9])[:.]([0-5]\d)\s*([ap])\.?m\.?(?![a-z])/gi)].map((x) => ({ h: (+x[1] % 12) + (/p/i.test(x[3]) ? 12 : 0), m: +x[2] }));
  if (!times.length) for (const x of s.matchAll(/\b([01]?\d|2[0-3]):([0-5]\d)\b/g)) times.push({ h: +x[1], m: +x[2] });
  if (!times.length) return null;
  // "between 9:00am and 3:00pm": a window, not one trip. The alert lasts until its last time.
  const t = /\bbetween\b|\buntil\b|\bfrom\b.*\bto\b|\d\s*[–-]\s*\d/i.test(s) ? times[times.length - 1] : times[0];
  return /\btomorrow\b/i.test(s) ? { ...t, tomorrow: true } : t;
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
  // A second pass: near a daylight-saving change the offset at the guess differs from the one at the answer.
  const t = guess - offset, w2 = wall(t, tz);
  const offset2 = Date.UTC(w2.year, w2.month - 1, w2.day, w2.hour, w2.minute) - t;
  return offset2 === offset ? t : guess - offset2;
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
  if (t.tomorrow) at += 24 * HOUR;
  // Posted after that time of day: it means the next one ("7:05am services cancelled", posted at 10am).
  // A short grace keeps "6:15pm cancelled" posted at 6:20pm on the same day.
  else if (Number.isFinite(start) && at < start - 30 * 60e3) at += 24 * HOUR;
  // No start date, read in the small hours: a late-evening time is last night's ("11:50pm cancelled" read at
  // 12:30am). Anything else stays today ("10:15pm cancelled" read at 7am is tonight's).
  else if (!Number.isFinite(start) && w.hour < 6 && t.h >= 18 && at > now) at -= 24 * HOUR;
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
  if (Number.isFinite(until) && until >= now) return false; // the agency says it is still in effect
  const dep = departureAt(item, now);
  return dep != null && now - dep > HOUR;
}
