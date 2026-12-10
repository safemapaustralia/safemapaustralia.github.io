import { describe, expect, it } from 'vitest';
import { looksAutomated, referrerFallback } from '../public/lib/analytics.js';

const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const person = { userAgent: mac, languages: ['en-AU'], webdriver: false };
const win = { outerWidth: 1440, outerHeight: 900 };

describe('looksAutomated', () => {
  it('counts an ordinary browser in Sydney', () => {
    expect(looksAutomated(person, win, 'Australia/Sydney', true)).toBe(false);
  });
  it.each([
    ['a crawler user agent', { ...person, userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1)' }, win, 'Australia/Sydney', true],
    ['an AI agent', { ...person, userAgent: `${mac} ClaudeBot` }, win, 'Australia/Sydney', true],
    ['webdriver', { ...person, webdriver: true }, win, 'Australia/Sydney', true],
    ['a UTC machine', person, win, 'Etc/UTC', true],
    ['headless (no window)', person, { outerWidth: 0, outerHeight: 0 }, 'Australia/Sydney', true],
    ['no languages', { ...person, languages: [] }, win, 'Australia/Sydney', true],
    ['desktop "Chrome" without window.chrome', person, win, 'Australia/Sydney', false],
  ])('skips %s', (_, nav, w, tz, chrome) => expect(looksAutomated(nav, w, tz, chrome)).toBe(true));
  it('does not flag phone in-app browsers that lack window.chrome', () => {
    const wechat = { ...person, userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/130.0 Mobile Safari/537.36 MicroMessenger/8.0' };
    expect(looksAutomated(wechat, win, 'Australia/Melbourne', false)).toBe(false);
  });
});

describe('referrerFallback', () => {
  it('leaves a real referrer to count.js', () => expect(referrerFallback('https://google.com/', mac, '')).toBeUndefined());
  it('uses a short ?ref= tag', () => expect(referrerFallback('', mac, '?ref=xhs')).toBe('xhs'));
  it('names the in-app browser', () => expect(referrerFallback('', 'Mozilla/5.0 MicroMessenger/8.0', '')).toBe('wechat'));
  it('ignores anything that is not a short plain tag', () => expect(referrerFallback('', mac, '?ref=<script>')).toBe('direct'));
});
