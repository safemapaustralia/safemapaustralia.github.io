import { describe, expect, it } from 'vitest';
import { departureAt, departureTime, isOver, zonedTime } from '../scripts/lib/stale.mjs';

const H = 3600e3;

describe('departureTime', () => {
  it.each([
    ['6:15pm route 741 to Coomera cancelled', { h: 18, m: 15 }],
    ['4:14pm route 534 to Browns Plains cancelled', { h: 16, m: 14 }],
    ['12:05am route 66 cancelled', { h: 0, m: 5 }],
    ['12:30 pm Beenleigh train cancelled', { h: 12, m: 30 }],
    ['The 18:15 Gawler Central service is cancelled', { h: 18, m: 15 }],
    ['5.10pm Coopers Plains to Central train cancelled', { h: 17, m: 10 }],
  ])('%s', (t, want) => expect(departureTime(t)).toEqual(want));
  it('ignores times in alerts that are not cancellations', () => {
    expect(departureTime('Stop 12 closed until 6:00pm')).toBe(null);
    expect(departureTime('Route 333 cancelled')).toBe(null);
  });
});

describe('zonedTime', () => {
  it('turns local wall time into UTC for zones with and without daylight saving', () => {
    expect(new Date(zonedTime(2026, 12, 11, 18, 15, 'Australia/Brisbane')).toISOString()).toBe('2026-12-11T08:15:00.000Z'); // UTC+10
    expect(new Date(zonedTime(2026, 12, 11, 18, 15, 'Australia/Adelaide')).toISOString()).toBe('2026-12-11T07:45:00.000Z'); // UTC+10:30 in summer
    expect(new Date(zonedTime(2026, 6, 11, 18, 15, 'Australia/Adelaide')).toISOString()).toBe('2026-06-11T08:45:00.000Z'); // UTC+9:30 in winter
  });
});

describe('isOver', () => {
  const trip = { state: 'QLD', title: '6:15pm route 741 to Coomera cancelled', date: '2026-12-11T08:15:00.000Z' }; // 6:15pm Brisbane
  it('keeps a cancelled trip until an hour after its departure, then drops it', () => {
    expect(isOver(trip, Date.parse('2026-12-11T08:00:00Z'))).toBe(false);
    expect(isOver(trip, Date.parse('2026-12-11T09:10:00Z'))).toBe(false);
    expect(isOver(trip, Date.parse('2026-12-11T09:20:00Z'))).toBe(true);
    expect(isOver(trip, Date.parse('2026-12-12T00:20:00Z'))).toBe(true); // the next morning, as QA saw it
  });
  it('uses the state time zone (Adelaide is half an hour behind Brisbane in summer)', () => {
    const sa = { state: 'SA', title: '6:15pm Gawler Central train cancelled', date: '2026-12-11T07:40:00.000Z' };
    expect(departureAt(sa)).toBe(Date.parse('2026-12-11T07:45:00Z'));
  });
  it('puts an after-midnight departure on the next day', () => {
    const late = { state: 'QLD', title: '12:20am route 66 cancelled', date: '2026-12-11T13:50:00.000Z' }; // posted 11:50pm
    expect(departureAt(late)).toBe(Date.parse('2026-12-11T14:20:00Z'));
  });
  it('uses today when the alert has no start', () => {
    const now = Date.parse('2026-12-11T02:00:00Z'); // noon in Brisbane
    expect(isOver({ state: 'QLD', title: '9:00am route 1 cancelled', date: null }, now)).toBe(true);
    expect(isOver({ state: 'QLD', title: '6:00pm route 1 cancelled', date: null }, now)).toBe(false);
  });
  it('keeps a window of cancellations until its end, and anything the agency says is still in effect', () => {
    const now = Date.parse('2026-12-11T02:00:00Z'); // noon in Brisbane
    const win = { state: 'QLD', title: 'Trains cancelled between 9:00am and 3:00pm due to trackwork', date: '2026-12-10T22:00:00Z' };
    expect(isOver(win, now)).toBe(false);
    expect(isOver({ ...win, until: '2026-12-11T05:00:00Z' }, now)).toBe(false);
    expect(isOver(win, Date.parse('2026-12-11T06:10:00Z'))).toBe(true); // 4:10pm
  });
  it('puts a departure earlier than the post, or marked tomorrow, on the next day', () => {
    const now = Date.parse('2026-12-11T00:30:00Z'); // 10:30am Brisbane
    expect(isOver({ state: 'QLD', title: 'Route 61 7:05am services cancelled', date: '2026-12-11T00:00:00Z' }, now)).toBe(false);
    expect(isOver({ state: 'QLD', title: '9:00am route 61 cancelled tomorrow', date: '2026-12-11T00:00:00Z' }, now)).toBe(false);
  });
  it('keeps tonight\'s departure with no start when read in the morning', () => {
    // 7:00am Brisbane: "10:15pm" is tonight, not last night.
    expect(isOver({ state: 'QLD', title: '10:15pm route 100 cancelled', date: null }, Date.parse('2026-12-11T21:00:00Z'))).toBe(false);
  });
  it('keeps "tomorrow" with no start', () => {
    // 6:00pm Sydney: tomorrow's 7:05am service is still ahead.
    expect(isOver({ state: 'NSW', title: "Tomorrow's 7:05am service cancelled", date: null }, Date.parse('2026-12-11T07:00:00Z'))).toBe(false);
  });
  it('reads a late-night time with no start as last night', () => {
    const now = Date.parse('2026-12-11T14:30:00Z'); // 12:30am Brisbane
    expect(isOver({ state: 'QLD', title: '11:50pm route 100 cancelled', date: null }, now)).toBe(false); // left 40 min ago
    expect(isOver({ state: 'QLD', title: '10:50pm route 100 cancelled', date: null }, now)).toBe(true);
  });
  it('drops an alert whose active window has ended', () => {
    const now = Date.parse('2026-12-12T00:00:00Z');
    expect(isOver({ title: 'Stop closed', date: '2026-12-10T00:00:00Z', until: '2026-12-11T00:00:00Z' }, now)).toBe(true);
    expect(isOver({ title: 'Stop closed', date: '2026-12-10T00:00:00Z', until: '2026-12-13T00:00:00Z' }, now)).toBe(false);
    expect(isOver({ title: 'Stop closed', date: '2026-12-10T00:00:00Z', until: null }, now)).toBe(false);
  });
  it('keeps a road event the agency updated after its planned end', () => {
    const now = Date.parse('2026-12-12T00:00:00Z');
    expect(isOver({ title: 'Hazard', date: '2026-12-08T08:24:02+10:00', until: '2026-10-31T07:23:00+10:00' }, now)).toBe(false);
    expect(isOver({ title: 'Roadworks', date: '2026-11-04T16:59:59+10:00', until: '2026-11-04T17:00:00+10:00' }, now)).toBe(true);
  });
});

describe('zonedTime across daylight saving', () => {
  it('reads the small hours of the changeover night in the offset still in force', () => {
    // Sydney moves to AEDT at 2:00am on 4 Oct 2026: 1:30am is still AEST (+10).
    expect(new Date(zonedTime(2026, 10, 4, 1, 30, 'Australia/Sydney')).toISOString()).toBe('2026-10-03T15:30:00.000Z');
    expect(new Date(zonedTime(2026, 10, 4, 3, 0, 'Australia/Sydney')).toISOString()).toBe('2026-10-03T16:00:00.000Z');
    // Winter (AEST) and summer (AEDT) days.
    expect(new Date(zonedTime(2026, 6, 12, 10, 0, 'Australia/Sydney')).toISOString()).toBe('2026-06-12T00:00:00.000Z');
    expect(new Date(zonedTime(2026, 12, 12, 10, 0, 'Australia/Sydney')).toISOString()).toBe('2026-12-11T23:00:00.000Z');
  });
});
