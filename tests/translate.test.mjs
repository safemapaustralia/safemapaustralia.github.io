import { describe, expect, it } from 'vitest';
import { wanted } from '../scripts/translate.mjs';

describe('wanted', () => {
  it('asks Chinese for English titles and English for other languages', () => {
    const w = wanted([{ title: 'Man arrested' }, { title: '悉尼发生车祸', lang: 'zh' }, { title: 'Cảnh sát bắt giữ', lang: 'vi' }]);
    expect(w.map((x) => x.key)).toEqual(['zh|Man arrested', 'en|悉尼发生车祸', 'zh|Cảnh sát bắt giữ', 'en|Cảnh sát bắt giữ']);
  });
  it('treats untagged CJK titles as Chinese', () => {
    expect(wanted([{ title: '警方逮捕两人' }]).map((x) => x.to)).toEqual(['en']);
  });
  it('skips items without a title', () => {
    expect(wanted([{}, null, { title: '' }])).toEqual([]);
  });
});
