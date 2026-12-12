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
  ["Lawyer 'admits he misappropriated money' in missing deposits court case", 'court'],
  ['Two rafters rescued from Mersey River in Tasmania\'s north', 'rescue'],
  ['Man sentenced over vandalism at sacred site', 'property'],
  ['Disgraced player suspended after his guilty plea to sex crimes', 'violence'],
  ['Learner driver allegedly leads police on chase through busy Adelaide street', 'road'],
  ['Police to step up patrols on Hobart waterfront', 'notice'],
  ['Former CFMEU boss accused of perjury, taking bribes', 'court'],
  ["Pregnant 14yo avoids jail over fatal bashing of Sunshine grocer", 'violence'],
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

describe('abroad: a matched Australian suburb wins', () => {
  it('keeps Toronto NSW, drops Toronto with no Australian match', () => {
    expect(abroad('Man stabbed in Toronto', { state: 'NSW', place: 'Toronto' })).toBe(false);
    expect(abroad('Man stabbed in Toronto', {})).toBe(true);
    expect(abroad('Sydney man charged in Bali', { state: 'NSW', place: 'Sydney' })).toBe(true);
  });
});
describe('headlineFilter', () => {
  it('drops zoo animals and sport rescues', () => {
    expect(headlineFilter('Punch the monkey has died, breaking hearts worldwide')).toBe('topic');
    expect(headlineFilter('Rocciccholi to the rescue: late strike gives Australia hope after police escort')).toBe('topic');
  });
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

// Audit of the stored media items (December 2026): headlines that landed in the wrong place.
describe('category: audit of stored headlines', () => {
  it.each([
    // Word parts that only look like crimes: "Tungkillo" has "kill", "Gunnedah" has "gun".
    ['Mercury hits 45C in SA centres as CFS responds to Tungkillo fire', 'fire'],
    ["Gunnedah shopkeeper's dream turns to nightmare after Black Friday robbery and fire", 'property'],
    // A sex offence or an armed attack is violence even when a car or a chase is in the story.
    ['South Australian driving instructor charged over alleged indecent assaults of teenage learner driver', 'violence'],
    ['Man accused of smothering, threatening to kill woman arrested after armed carjackings and Broome police chase', 'violence'],
    ['Shooting plunges Whittlesea Primary School into lockdown as Victoria Police chase comes to dramatic end', 'violence'],
    // Road stories without the word "crash".
    ['Dog killed, owner injured in alleged Melbourne CBD hit-run', 'road'],
    ['Lawyer who left woman injured after hit-run loses practising certificate', 'road'],
    ['Woman critical after being hit by allegedly stolen motorcycle', 'road'],
    ['Two e-mobility riders killed in separate incidents in Queensland', 'road'],
    ['Woman killed after truck trailer veers into oncoming traffic in Brisbane', 'road'],
    ['Adelaide P-plater loses licence after blowing nearly six times the legal limit in car stopped in middle of road', 'road'],
    ['Perilous mission to rescue survivors after family car plunges off Blue Mountains cliff in Sydney', 'road'],
    ['Urgent police appeal issued alongside major highway safety blitz', 'road'],
    ['【SBS早新闻】杨兰兰就酒后危险驾驶指控认罪', 'road'],
    // A house fire that kills someone is a fire, not violence; vandalism is property, not an attack.
    ['Father-of-two tragically killed in house fire in Mandurah', 'fire'],
    ['Family-run circus heartbroken after costly vandal attacks in Sydney’s Northern Beaches', 'property'],
    // Missing people with a place or a name between "missing" and the person.
    ['Missing Singleton woman| live updates', 'missing'],
    ['German backpacker missing for more than a week found safe', 'missing'],
    ['Simon Thuijs: West Australian man missing in Brisbane since weekend', 'missing'],
    ['Urgent search continues for Dean Buchanan missing in WA bushland', 'missing'],
    ['Missing Gold Coast teenager missing for a day found on Brisbane mountain', 'missing'],
    // Violence said in other words.
    ['Former police officer charged over historical sex abuse', 'violence'],
    ['Melbourne high school teacher charged with child sex offences', 'violence'],
    ['Charges laid against couple after alleged ‘persistent’ abuse of two children in Perth’s south', 'violence'],
    ['22-year-old charged after hammer pulled on Woolworths checkout staff', 'violence'],
    ['Teenager hospitalised after violence erupts at crowded Henley Beach gathering', 'violence'],
    ['WA police officers allegedly set upon while attending family violence incident in Fitzroy Crossing', 'violence'],
    ['Former Victorian policeman Timothy Wilson admits stalking 27 victims with Apple AirTags', 'violence'],
    ['【SBS早新闻】墨尔本再发持刀伤人事件 24岁男子重伤送医', 'violence'],
    ['시드니 레인코브 버려진 소파에서 사람 몸통 발견…경찰 수사 착수', 'violence'],
    // Anniversaries and mourning are notices.
    ['Bondi surfers gather for paddle-out one year after terror attack', 'notice'],
    ["'So very lucky': special flight brings joy to kids one year on from bushfire", 'notice'],
    ['澳大利亚人如何纪念邦迪袭击事件一周年', 'notice'],
    ["'A national tragedy' community unites to mourn victims of violence", 'notice'],
    // Other kinds of news.
    ['Sensitive court documents accessed in \'sophisticated\' phishing attack', 'cyber'],
    ['플라이트센터 해킹 의심 사고...일부 고객 여권·개인정보 유출 가능성', 'cyber'],
    ['New dingo warnings to tourists almost one year after teenager’s death on K’gari', 'wildlife'],
    ['Twenty-three-year-old man one of two dead in Barwon Heads boating tragedy', 'rescue'],
    ['Company fined $935k after botched welding led to fatal roof collapse', 'court'],
    ["'Overwhelming force': Magistrate's scathing rebuke of Bendigo police", 'court'],
    ['Fernando Shen once had harbour views. Now he is in a cell on spying charges', 'court'],
    ['Nazi flags flying outside SA home lead to arrest, police say', 'court'],
    ['Police want to identify pair at Glenelg', 'notice'],
    ['涉嫌盗取福利金250万澳元 三名悉尼华人被起诉', 'property'],
  ])('%s → %s', (headline, want) => expect(category(headline)).toBe(want));
  it('a death alone is not violence, and a killing in an accident is not a new crime', () => {
    expect(category('【每9人1人患哮喘】澳洲哮喘死亡個案十年最多 女性佔近三份之二')).toBe('other');
    expect(category('Australian War Memorial launches push to honour ADF personnel killed in training accidents')).toBe('notice');
  });
  it('a word that only contains "break-in" is not a burglary', () => {
    expect(category('Man charged after break-in at Midland Gate')).toBe('property');
    expect(category('Electrical Trades Union takes Built Group to court after Mandurah Hospital groundbreaking')).not.toBe('property');
  });
});

describe('headlineFilter: audit of stored headlines', () => {
  it.each([
    'Giddey up: Bulls bounce back as East big guns stalled',
    'Eastern Goldfields Hockey Association young guns strut their stuff in Perth',
    'What To Watch TV Reviews: Ray Gunn, a Jane Austen and Bondi doco, Bookish and Scales',
    'Grand Theft Auto VI caps record run with awards win',
    'Coles quadruples delivery capacity as shoppers flood website amid Woolworths online outage',
    'Winter defends breaking Labor\'s stadium stance so he \'can sleep at night\'',
    'The schools with the most perfect ATARs and the ones breaking VCE records',
    'QPS FAQ: Starting salary and benefits for Queensland police officers',
    'Queensland Police Recruitment Seminar',
    'We’re back for season five of our official podcast Police Life: The Experts. Episode 1 is out today.',
    'Zaire Wade: Son of NBA legend Dwyane Wade charged with attempted murder and animal cruelty',
    '【SBS新闻快报】澳洲利率维持4.85% 储行警告通胀压力未消',
  ])('drops: %s', (t) => expect(headlineFilter(t, /[一-龥]/.test(t) ? 'zh' : 'en')).not.toBeNull());
  it.each([
    "Gunnedah shopkeeper's dream turns to nightmare after Black Friday robbery and fire",
    'Police hunt for gunman after man shot during confrontation in Drouin, Victoria',
    'Recruit charged over assault at police academy',
  ])('keeps: %s', (t) => expect(headlineFilter(t, 'en')).toBeNull());
});

describe('abroad: audit of stored headlines', () => {
  it.each([
    ['Somali military helicopter crash kills all 13 on board', {}],
    ['Thai PM survives vote after abuse of power claims', {}],
    ['Six killed in Russian nuclear plant blast identified', {}],
    ['Two dead, including gunman, in US mosque shooting', {}],
    // A story set overseas is abroad even when the person is from an Australian city.
    ['Arron Robert Brokenshire: Sydney music tech set to be charged in Bali over alleged drug bust', { state: 'NSW' }],
    ['【SBS早新闻】巴基斯坦金矿人质危机致一名澳洲人死亡', {}],
    ['Ουκρανία: 24 νεκροί από ρωσικές επιθέσεις – Προειδοποίησεις για επέκταση του πολέμου', {}],
  ])('abroad: %s', (t, loc) => expect(abroad(t, loc)).toBe(true));
  it.each([
    ['Man from New Zealand charged over Sydney assault', { state: 'NSW' }],
    ['Man stabbed in Jordan Springs', { state: 'NSW' }],
    ['Crash in Wellington leaves two injured', { state: 'NSW' }],
    ['US national charged over Sydney stabbing', { state: 'NSW' }],
    ['【SBS早新闻】被控为中国国安进行监视活动 一名澳洲公民被捕', {}],
  ])('local: %s', (t, loc) => expect(abroad(t, loc)).toBe(false));
});

describe('category: after "jailed" stopped meaning violence', () => {
  it.each([
    ['NSW police officer jailed for years-long abuse of ex-wife', 'violence'],
    ['Former school teacher jailed for 18 months over child abuse offences', 'violence'],
    ["Former detective jailed for trading 'bags of cocaine for breaches of trust'", 'drugs'],
    ["'You are entirely to blame': Irish national jailed over fugitive escape plot", 'court'],
    ['悉尼华人一家四口相继离世 警方调查 民众悼念', 'notice'],
  ])('%s → %s', (headline, want) => expect(category(headline)).toBe(want));
});

describe('archived headlines checked against the new rules', () => {
  it('a victim of a crime is kept even when a concert is named', () => {
    expect(headlineFilter("Melbourne music fan visiting Adelaide for Guns n’ Roses concert allegedly bashed, robbed")).toBeNull();
    expect(headlineFilter('Big Bash: Sixers crash to defeat')).toBe('topic');
  });
  it.each([
    'Man set to front court over alleged priest stomping',
    'Nineteen-year-old allegedly set fire to pub, causing $18,000 in damage',
    'Explosions, toxic smoke as massive Williamstown wreckers yard fire sparks peak-hour chaos',
    "Fire fighting on Tasmania's East Coast, Flinders Island disrupted by high winds",
  ])('keeps: %s', (t) => expect(headlineFilter(t)).toBeNull());
  it.each([
    'SA Housing Trust under fire as tenants receive emergency accommodation',
    'Euro trip lights fire in rising Wanderers star',
    "‘It’s very precious’: Objectors fire up over Chinatown Square revamp",
  ])('still weak: %s', (t) => expect(headlineFilter(t)).toBe('weak'));
  it('an attack by an e-bike rider is violence, not a road story', () => {
    expect(category('Manhunt continues as elderly priest recovers from surgery after brutal attack by e-bike rider')).toBe('violence');
  });
});

describe('QA: history columns, verbal abuse, foreign celebrities', () => {
  it.each([
    "The Mercury on December 11, 2020: Driver's threat to shoot roadworker",
    'On this day: man stabbed in Hobart pub brawl',
    'From the archives, 1987: police hunt bank robbers',
    'Twenty years ago: the night the gunman came to town',
  ])('a history column is not news: %s', (t) => expect(headlineFilter(t)).not.toBeNull());
  it.each([
    "Greta Thunberg says misogynistic abuse is a 'tool' to silence women",
    'Sia accuses estranged husband of emotional abuse',
    "'Unacceptable': new powers to lock out residents who abuse workers",
  ])('abuse that is not a crime against a person: %s', (t) => expect(headlineFilter(t)).toBe('weak'));
  it.each([
    'Charges laid against couple after alleged ‘persistent’ abuse of two children in Perth’s south',
    'Couple racially abused in Melbourne carpark decline woman’s in-person apology offer',
    'Teacher jailed for child abuse offences',
  ])('abuse that is: %s', (t) => expect(headlineFilter(t)).toBeNull());
  it('a story about foreign royals or Hollywood is from abroad when no Australian place is named', () => {
    expect(abroad('Meghan Markle’s estranged father Thomas pleads not guilty to child sex abuse material', {})).toBe(true);
    expect(abroad('Markle to face court on child sexual abuse charges', {})).toBe(true);
    expect(abroad('Hollywood producer charged over assault', {})).toBe(true);
    expect(abroad('Former Bachelor star Sam Wood again denied bail on allegations of assaulting wife', {})).toBe(false);
    expect(abroad('Hollywood star charged over Sydney assault', { state: 'NSW' })).toBe(false);
  });
});
