// Headlines that were sorted wrongly once. Add the failing headline here before changing a rule.
import { describe, expect, it } from 'vitest';
import { abroad, category, headlineFilter } from '../scripts/lib/classify.mjs';

const cases = [
  // [headline, expected category]
  ["'You can be my rabbi anytime': Trump shakes hands with Bondi attack hero", 'notice'],
  ['Hero dad fights off armed gunmen during home invasion', 'violence'],
  ['Driver caught speeding at 180km/h on the Hume', 'road'],
  ['Learner driver loses licence after drug-driving test', 'road'],
  ["'Emily is missing': police call for information for 37-year-old Wendouree woman", 'missing'],
  ['Search underway for missing man who jumped from Princes Bridge', 'missing'],
  ["Lawyer 'admits he misappropriated money' in missing deposits court case", 'other'],
  ['These are the documents missing from the Epstein files', 'other'],
  ['Scammers steal $40,000 from pensioner in fake bank call', 'scam'],
  ['Hackers stole personal data of millions of customers', 'cyber'],
  ['Man charged after stabbing in Parramatta', 'violence'],
  ['Thieves steal ute from driveway overnight', 'property'],
  ['Bushfire threatens homes in the Blue Mountains', 'fire'],
  ['Police seize drugs worth $2 million in raid', 'drugs'],
  ['Shark sighting closes Bondi Beach', 'wildlife'],
];

describe('category', () => {
  it.each(cases)('%s → %s', (headline, want) => {
    expect(category(headline)).toBe(want);
  });
  it('a tribute stays a notice, but not when it reports a new death', () => {
    expect(category('Community holds vigil for crash victims')).toBe('notice');
    expect(category('Man killed at memorial service shooting')).toBe('violence');
  });
});

describe('headlineFilter', () => {
  it('keeps clear safety headlines', () => {
    expect(headlineFilter('Man arrested after Melbourne stabbing')).toBe(null);
  });
  it('drops sport and markets', () => {
    expect(headlineFilter('Big Bash: Sixers crash to defeat')).toBe('topic');
    expect(headlineFilter('ASX shares fall on interest rates fear')).toBe('topic');
  });
  it('drops English titles with only broad words', () => {
    expect(headlineFilter('Court hears planning appeal for new tower')).toBe('weak');
  });
  it('reads other languages with their own words', () => {
    expect(headlineFilter('悉尼男子持刀抢劫被捕', 'zh')).toBe(null);
    expect(headlineFilter('경찰, 시드니 강도 용의자 체포', 'ko')).toBe(null);
  });
});

describe('abroad', () => {
  it('drops a story set overseas even when it says Australian', () => {
    expect(abroad('Daughter pays tribute to Australian veteran Shane Hudson killed in Pakistan following terror attack', { state: '' })).toBe(true);
  });
  it('keeps local stories that only mention a nationality', () => {
    expect(abroad('Indian student stabbed after night out', { state: '' })).toBe(false);
    expect(abroad('Chinese tourist scammed out of $20,000', { state: '' })).toBe(false);
  });
  it('keeps anything with an Australian state', () => {
    expect(abroad('Man from New Zealand charged over Sydney assault', { state: 'NSW' })).toBe(false);
  });
});

describe('headlineFilter: sport and figures of speech are not safety news', () => {
  it.each([
    'Perth Wildcats star Brandon Knight discusses his return from injury and interviewing Chris Hemsworth',
    'BMRCA: Cowaramup take the points in clash with undefeated Vasse as Dunsborough shoot to top spot after win',
    'Albanese cannot escape gas tax pressure as Labor MP breaks ranks',
    'Ex-Labor heavyweights quietly slip into CBD pub to drown their sorrows',
    "'So remarkable': Carina's ATAR success after missing four years of school",
    "A brutal road test rescued a dying season. Now the Hawks' real test begins",
  ])('drops: %s', (t) => expect(headlineFilter(t, 'en')).not.toBeNull());
  it.each([
    'Teen injured after disturbance at popular Adelaide beach',
    'Prisoner escaped from custody at Royal Adelaide Hospital',
    "This season's first bushfire threatens homes near Perth",
    'Missing Gold Coast teenager found on Brisbane mountain',
  ])('keeps: %s', (t) => expect(headlineFilter(t, 'en')).toBeNull());
});

describe('category: words that only look like crimes', () => {
  it('firearms in the text are not a fire; drugs win over fire', async () => {
    const { category } = await import('../scripts/lib/classify.mjs');
    expect(category('Third man charged over poaching attempt on farm, firearms seized')).not.toBe('fire');
    expect(category('Man allegedly earning $10,000 a week dealing drugs; fired at police')).toBe('drugs');
    expect(category('House fire in Brisbane')).toBe('fire');
    expect(category('Bushfire threatens homes')).toBe('fire');
  });
  it('"bird-killing" is not a killing', async () => {
    const { category } = await import('../scripts/lib/classify.mjs');
    expect(category('Cost to paint bird-killing sculpture leaves council out of options')).not.toBe('violence');
    expect(category('Man killed in Drouin')).toBe('violence');
  });
  it('car reviews are noise', async () => {
    const { NOISE } = await import('../scripts/lib/classify.mjs');
    expect(NOISE.test('2027 Genesis G90 facelift gains disappearing infotainment screen')).toBe(true);
  });
});

describe('stories from abroad and entertainment', () => {
  it('a Czech story is from abroad', async () => {
    const { abroad } = await import('../scripts/lib/classify.mjs');
    expect(abroad("Czech interior ministry faces 'serious' cyberattack", {})).toBe(true);
    expect(abroad('Perth man charged over cyberattack', { state: 'WA' })).toBe(false);
  });
  it('concert news is noise', async () => {
    const { NOISE } = await import('../scripts/lib/classify.mjs');
    expect(NOISE.test("Appetite for disruption: Tech issues plague start of Guns 'N' Roses' one Melbourne show")).toBe(true);
  });
});
