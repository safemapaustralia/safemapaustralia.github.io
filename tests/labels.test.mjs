import { describe, expect, it } from 'vitest';
import { km, zhKind, zhStatus, zhImpact } from '../public/lib/labels.js';
import { zhYears, zhPeriod, yearTo, nswLevel } from '../public/lib/labels.js';

describe('zhStatus', () => {
  it.each([
    ['Under Control', '已受控'], ['Complete', '已结束'], ['On Scene', '已到场'], ['Request For Assistance', '请求协助'],
    ['Being controlled', '正在控制'], ['Watch and Act', null],
  ])('%s', (en, zh) => expect(zhStatus(en)).toBe(zh));
  it('translates each part of a joined status', () => {
    expect(zhStatus('Complete · Avoid the area')).toBe('已结束 · 避开该区域');
  });
  it('asks the fallback for parts it does not know, and gives up if any stays English', () => {
    expect(zhStatus('Closed · Avoid the area', (p) => (p === 'Closed' ? '封闭' : null))).toBe('封闭 · 避开该区域');
    expect(zhStatus('Something new · Avoid the area')).toBe(null);
  });
});

describe('zhKind', () => {
  it('translates usual words and refuses half translations', () => {
    expect(zhKind('Structure Fire')).toBe('建筑火灾');
    expect(zhKind('Medical')).toBe('医疗急救');
    expect(zhKind('Grass fire near overpass')).toBe(null);
  });
  it.each([
    ['Severe Thunderstorm Warning', '强雷暴警告'], ['Severe Weather Warning', '恶劣天气警告'], ['Fire Weather Warning', '火险天气警告'],
    ['Extreme Heatwave Warning', '极端热浪警告'], ['Low-intensity Heatwave Warning', '低强度热浪警告'], ['Strong Wind Warning', '强风警告'],
    ['Gale Warning', '大风警告'], ['Storm Force Wind Warning', '暴风级大风警告'], ['Tropical Cyclone Watch And Warning', '热带气旋观察和警告'],
    ['Hazardous Surf Warning', '危险海浪警告'], ['Earthquake', '地震'],
  ])('Bureau warning name %s', (en, zh) => expect(zhKind(en)).toBe(zh));
});

describe('zhImpact', () => {
  it('handles patterned impacts only', () => {
    expect(zhImpact('Reduced speed limit (40km/h)')).toBe('限速 40 公里');
    expect(zhImpact('Subject to a 4.5 tonne GVM limit')).toBe('限重 4.5 吨');
    expect(zhImpact('Lane closed')).toBe(null);
  });
});

describe('km', () => {
  it('measures Sydney to Melbourne', () => {
    expect(Math.round(km([-33.8688, 151.2093], [-37.8136, 144.9631]))).toBe(713);
  });
});

describe('zhYears', () => {
  it('translates the year ranges states publish', () => {
    expect(zhYears('Kindergarten to Year 6')).toBe('学前班到 6 年级');
    expect(zhYears('Prep Year–12')).toBe('预备班到 12 年级');
    expect(zhYears('Year 7 to Year 12')).toBe('7–12 年级');
    expect(zhYears('7–10')).toBe('7–10 年级');
  });
  it('gives null for text it does not know, so the page leaves it out', () => {
    expect(zhYears('Diagnostic remedial reading assesment')).toBeNull();
    expect(zhYears(undefined)).toBeNull();
  });
});

describe('zhPeriod', () => {
  it.each([
    ['Jul 2025 – Jun 2026', '2025 年 7 月 至 2026 年 6 月'],
    ['June 2026', '2026 年 6 月'],
    ['FY 2025-26', '2025–26 财年'],
    ['2024 Q3 – 2025 Q2', '2024 年第 3 季度 至 2025 年第 2 季度'],
    ['Oct 2025 – Sept 2026', '2025 年 10 月 至 2026 年 9 月'],
  ])('%s', (a, b) => expect(zhPeriod(a)).toBe(b));
});

describe('yearTo', () => {
  it.each([
    ['June 2026', 'Jul 2025 – Jun 2026'],
    ['December 2025', 'Jan 2025 – Dec 2025'],
    ['Sept 2026', 'Oct 2025 – Sep 2026'],
    ['Jul 2025 – Jun 2026', 'Jul 2025 – Jun 2026'],
    ['FY 2025-26', 'FY 2025-26'],
  ])('%s', (a, b) => expect(yearTo(a)).toBe(b));
});

describe('nswLevel', () => {
  it.each([
    ['other', 'Medium / High Support needs', 'special'],
    ['other', 'Hospital School', 'special'],
    ['other', 'Intensive Learning Support (Behaviour)', 'special'],
    ['other', 'Year 7 to Year 12', 'secondary'],
    ['other', 'Environmental Education Centre (formerly Field Studies Centres)', 'other'],
    ['primary', 'Kindergarten to Year 6', 'primary'],
  ])('%s / %s', (l, y, out) => expect(nswLevel(l, y)).toBe(out));
});
