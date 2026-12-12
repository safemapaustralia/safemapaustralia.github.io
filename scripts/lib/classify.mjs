// Which headlines are safety news, and which category each one goes under.
// Pure functions and word lists, shared by media.mjs and the tests (tests/classify.test.mjs).
// To change a rule: add the headline that went wrong to the test first, then adjust the words here.

// Crime / safety words per language. A headline must match one to be kept.
export const SAFETY = {
  en: /\b(police|polic(e|ing)|cops?\b|arrest|charged|charges laid|accused|stab|shoot|shot dead|murder|homicide|kill|assault|bash|robber|robbed|burglar|break-?ins?\b|theft|thie|steal|stole|carjack|missing|disappear|crash|collision|fatal|died|dies|dead|death|fire|blaze|bushfire|arson|flood|scam|fraud|drugs?\b|seiz|weapon|knife|machete|\bgun|siege|attack|riot|rape|sexual|abuse|stalk|abduct|kidnap|manhunt|fugitive|escape|court|jail|prison|custody|sentenced|guilty|bail|evacuat|emergency|injur|hospitalised|tragedy|rescue|drown|hit-?(and-?)?run|drink-?driv|legal limit|violence|violent|terror|p(a)?edophile|spy|deepfake|cyber-?attack)/i,
  zh: /警方|警察|被捕|逮捕|起诉|指控|刺伤|持刀|枪击|开枪|谋杀|杀人|命案|身亡|死亡|袭击|殴打|抢劫|盗窃|偷窃|入室|闯空门|失窃|偷车|失踪|车祸|撞车|相撞|火灾|山火|纵火|洪水|诈骗|骗局|毒品|缉毒|武器|绑架|性侵|强奸|法庭|判刑|入狱|疏散|紧急|警報|警告|被捕|謀殺|搶劫|盜竊|車禍|詐騙|毒品|失蹤/,
  vi: /cảnh sát|bắt giữ|bị bắt|truy tố|đâm|bắn|giết|án mạng|tử vong|tấn công|cướp|trộm|đột nhập|mất tích|tai nạn|va chạm|cháy|hỏa hoạn|lũ|lừa đảo|ma túy|vũ khí|bắt cóc|tòa án|bỏ tù/i,
  ko: /경찰|체포|기소|흉기|칼부림|총격|살인|사망|폭행|강도|절도|도난|침입|실종|사고|충돌|화재|산불|방화|홍수|사기|마약|무기|납치|성폭행|법원|징역|대피/,
  ar: /الشرطة|اعتقال|القبض|اتهام|طعن|إطلاق نار|قتل|جريمة|وفاة|اعتداء|سرقة|سطو|اقتحام|مفقود|حادث|تصادم|حريق|حرائق|فيضان|احتيال|مخدرات|سلاح|اختطاف|محكمة|سجن|إخلاء/,
  hi: /पुलिस|गिरफ्तार|आरोप|चाकू|गोली|हत्या|मौत|हमला|लूट|चोरी|सेंध|लापता|दुर्घटना|हादसा|आग|बाढ़|धोखाधड़ी|ठगी|ड्रग्स|नशीले|हथियार|अपहरण|अदालत|जेल/,
  pa: /ਪੁਲਿਸ|ਗ੍ਰਿਫ਼ਤਾਰ|ਗ੍ਰਿਫਤਾਰ|ਦੋਸ਼|ਚਾਕੂ|ਗੋਲੀ|ਕਤਲ|ਮੌਤ|ਹਮਲਾ|ਲੁੱਟ|ਚੋਰੀ|ਲਾਪਤਾ|ਹਾਦਸਾ|ਅੱਗ|ਹੜ੍ਹ|ਧੋਖਾਧੜੀ|ਨਸ਼ੇ|ਅਦਾਲਤ|ਜੇਲ੍ਹ/,
  id: /polisi|ditangkap|penangkapan|didakwa|ditikam|penembakan|pembunuhan|tewas|meninggal|penyerangan|perampokan|pencurian|pembobolan|hilang|kecelakaan|tabrakan|kebakaran|banjir|penipuan|narkoba|senjata|penculikan|pengadilan|penjara|evakuasi/i,
  ja: /警察|逮捕|起訴|刺され|刃物|銃撃|殺人|死亡|暴行|強盗|窃盗|盗難|侵入|行方不明|事故|衝突|火災|山火事|放火|洪水|詐欺|麻薬|武器|誘拐|性的暴行|裁判|禁錮|避難/,
  th: /ตำรวจ|จับกุม|ถูกจับ|แทง|ยิง|ฆาตกรรม|เสียชีวิต|ทำร้าย|ปล้น|ขโมย|โจรกรรม|สูญหาย|อุบัติเหตุ|ชน|ไฟไหม้|ไฟป่า|น้ำท่วม|ฉ้อโกง|ยาเสพติด|อาวุธ|ลักพาตัว|ศาล|จำคุก/,
  es: /\b(policía|detenid[oa]s?|arrestad[oa]s?|acusad[oa]s?|apuñal|tiroteo|asesinat|homicidio|muert[oe]|agresión|robo|hurto|desaparecid|accidente|choque|incendio|inundaci|estafa|fraude|drogas|arma|secuestr|tribunal|cárcel)\b/i,
  el: /αστυνομ|σύλληψ|συνελήφθ|κατηγορ|μαχαίρ|πυροβολ|δολοφον|φόνο|νεκρ|επίθεσ|ληστεία|κλοπή|διάρρηξ|αγνοούμεν|τροχαίο|σύγκρουσ|φωτιά|πυρκαγιά|πλημμύρ|απάτη|ναρκωτικ|όπλο|απαγωγ|δικαστήρι|φυλακ/i,
  it: /\b(polizia|arrestat|accusat|accoltell|sparatoria|omicidio|ucciso|mort[oe]|aggression|rapina|furto|scomparso|incidente|scontro|incendio|alluvione|truffa|droga|arma|rapimento|tribunale|carcere)\b/i,
  ne: /प्रहरी|पक्राउ|आरोप|छुरा|गोली|हत्या|मृत्यु|आक्रमण|लुट|चोरी|बेपत्ता|दुर्घटना|आगलागी|बाढी|ठगी|लागुपदार्थ|अदालत|जेल/,
  tl: /\b(pulis|inaresto|kinasuhan|sinaksak|pamamaril|pinatay|patay|nasawi|pagnanakaw|holdap|nawawala|aksidente|sunog|baha|scam|droga|baril|dinukot|korte|kulong)\b/i,
};
// Words that look like safety news but usually aren't (sport, markets, politics).
export const FOREIGN = /\b(Trump|Biden|White House|America|American|US|USA|United States|New York|California|Texas|Florida|Carolina|Washington|Canada|Mexico|UK|Britain|British|England|London|Scotland|Ireland|France|French|Paris|Germany|German|Italy|Spain|Belgi(um|an)|Netherlands|Dutch|Europe|EU|Russia|Ukraine|Gaza|Israel|Iran|Iraq|Syria|Lebanon|Afghanistan|Taliban|Pakistan|India|Indian|China|Chinese|Beijing|Hong Kong|Taiwan|Japan|Korea|Thai(land)?|Vietnam|Philippines|Duterte|Indonesia|Bali|Malaysia|Singapore|New Zealand|NZ|Auckland|Fiji|PNG|Papua|Africa|Congo|Nigeria|Kenya|Brazil|Hague|NASA|Nvidia|Heathrow)\b/;
export const NOISE = /to the rescue|(?:big|young|top) guns?|smoking gun|jump(?:s|ed)? the gun|guns blazing|stick(?:s|ing)? to (?:his|her|their) guns|Grand Theft Auto|\bGTA\b|video games?|(?:TV|film|movie|book|album|theatre) reviews?|what to watch|\b(?:NBA|NFL|NHL|MLB)\b|\bFAQ\b|recruitment (?:seminar|drive|process|intake)|police recruitment|podcast|policing pathways|starting salary|\bmeet the (?:new|newest)\b|welcomes? (?:a )?new member|(?:shoppers|customers|buyers|fans|tributes|calls|complaints|messages|applications|orders) flood|利率|储行|儲行|央行|ਚੋਣ|चुनाव|\bzoo\b|\bmonkey\b|fire ants?|take the points|shoots? to (?:the )?top|undefeated|dying season|return from injury|missing (?:\w+ )?(?:years?|months?|weeks?) of|drown (?:their|his|her|our) sorrows|facelift|infotainment|Guns\W{0,3}N\W{0,3}Roses|concert|gig\b|music festival|tour (?:dates|kicks off)|setlist|price and specs|(?:car|drive|first) review|Big Bash|collision course|Test series|\bwatch .* live\b|\b(AFL|NRL|A-League|cricket|tennis|Socceroos|Matildas|ASX|shares|stocks|interest rates?|election|budget|Olympics)\b|股市|澳股|选举|大选/i;

export const STRONG = /police|polic|arrest|charged|stab|shoot|shot|murder|homicide|kill|assault|attack|robber|robbed|burglar|break-?ins?\b|theft|thie|steal|stolen|carjack|missing|crash|collision|smash|fatal|bushfire|blaze|arson|flood|evacuat|scam|fraud|drug|seiz|weapon|knife|machete|\bgun|firearm|siege|riot|rape|sexual|(?:child|sex|domestic|elder|family) abuse|abuse material|abus(?:e|ed|ing) (?:of )?(?:[\w'’-]+ ){0,2}(?:ex-)?(?:child|children|kids?|bab(?:y|ies)|toddlers?|students?|partner|wife|girlfriend|husband|patients?|residents)\b|racially abused|abduct|kidnap|manhunt|accused|bash|stalk|escaped? (?:from )?(?:custody|prison|jail|police)|escapee|tragedy|disappear|violen|hit-run|drink-?driv|legal limit|p(a)?edophile|custody|cyber-?attack|spy|deepfake|fire tears|house fire|rural fire|coast fire|smoke alarm|jailed|sentenced|guilty|bail|offender|victim|suspicious|unexplained|bod(y|ies) found|terror|hit-and-run|road toll|stomp|sets? fire|set alight|explosion|fire ?fight|(?:factory|yard|shed|warehouse|unit|building|car|scrub|grass|house) fire|warning|alert|watch and act|emergency warning|rescue|drown|injured|killed/i;
// Missing people: "missing man", "missing Gold Coast teenager", "man missing in Brisbane", "search for ... missing".
const PERSON = String.raw`(?:man|woman|men|women|teen(?:ager)?s?|girl|boy|person|child|kid|toddler|baby|hiker|swimmer|fisherman|bushwalker|pensioner|backpacker|tourist|prospector|camper|surfer|diver|kayaker|walker|schoolgirl|schoolboy|worker|\d+-year-old)`;
const MISSING_PERSON = new RegExp(String.raw`missing (?:[\w'’-]+ ){0,3}${PERSON}\b|\b${PERSON} (?:is |was |has been |goes |went )?missing\b|search(?:ing)? for (?:a |the )?missing|search (?:continues |underway |resumes |suspended )?for .{0,40}\bmissing\b|manhunt|失踪|失蹤`, 'i');
export const CATS = [
  ['wildlife', /shark|crocodile|croc\b|snake|dingo|jellyfish|bluebottle|irukandji|鲨鱼|鯊魚|鳄鱼|Cá mập/i],
  ['notice', /police presence|(step up|increase[ds]?|extra) patrols|on patrol|riot squad|hanukkah|光明节|reward for information|安全保障/i],
  // Scams first: a scam headline usually also says "stolen".
  ['scam', /scam|fraud|诈骗|詐騙|骗局|陷阱/i],
  ['cyber', /cyber|hack(ed|er|ing)?\b|phishing|data breach|data (was |were )?stolen|personal data|ransomware|网络攻击|網絡攻擊|黑客|数据泄露|tấn công mạng|사이버|해킹|サイバー|ਸਾਈਬਰ|ਡਾਟਾ ਚੋਰੀ/i],
  // Damage to property is property even when the headline calls it an "attack".
  ['property', /vandal|graffiti|shoplift|ram-?raid/i],
  // Sex offences and armed attacks are violence even when a car, a chase or a crash is part of the story.
  ['violence', /indecent|sexual|sex (crimes?|offen[cs]es?|abuse)|\brap(e|es|ed|ing|ist)\b|murder|(trying|tried|attempt\w*) to kill|stab|shooting|shot (dead|at)|\battack(ed)? by\b|brutal(ly)? (attack|bash|assault)|gunm[ae]n|\barmed\b|carjack|abduct|kidnap|assault|machete|home invasion|domestic violence/i],
  // A fire that kills someone is a fire, not violence (arson stays with violence or fire below).
  ['fire', /house fire|home fire|fire (rips|ripped|tears|tore|swept|sweeps) through|bushfire|grassfire/i],
  ['road', /crash|collision|collides?|hit[- ]?(and[- ])?run|hit by (a |an )?([\w-]+ ){0,2}(car|ute|truck|van|bus|motorcycle|motorbike|train|vehicle|driver)\b|struck by (a |an )?(car|ute|truck|vehicle|train)|(e-?bike|e-?scooter|e-?mobility|motorbike|motorcycle|scooter|quad bike) riders?|\briders? (killed|dies|died|injured|hurt)|oncoming|\bveers?\b|windscreen|(car|vehicle|ute|truck|bus|SUV) (plunges?|plunged|rolls?|rolled|flips?|flipped)|plunges? (off|down)|rollover|police (pursuit|chase)|\bpursuit\b|leads? police on|learner driver|[LP]-?plater|loses? (his |her |their )?licence|legal limit|head-on|speeding|speed camera|drink-?driv|drug-?driv|licence (suspended|cancelled)|road toll|road safety|highway safety|safety blitz|pedestrian|cyclist|motorcyclist|车祸|車禍|撞车|相撞|酒驾|酒後|酒后|危险驾驶|교통사고|추락|tai nạn giao thông|tài xế/i],
  ['violence', /bashing|sex crimes?|sex(ual)? (abuse|offen[cs]es?|assaults?)|child sex|sex dolls?|child (sex|exploitation) (abuse )?material|abus(e|ed|ing) (of )?([\w'’-]+ ){0,2}(ex-)?(child|children|kids?|bab(y|ies)|toddlers?|students?|partner|wife|girlfriend)\b|child abuse|brutal (death|bashing|assault)|racially abused|family violence|set upon|imprison(ed|ing)? (his|her)|suspicious\W{0,2} death|unexplained\W{0,2} death|bod(y|ies) (found|discovered)|terror|child abuse material|secret(ly)? film|stab|stomp|bashed|punch|unconscious|thrown down|machete|\bhammer\b|glass(ing|ed)\b|knifepoint|gunpoint|stalk|brawl|disturbance|violence\b|violent (attack|assault|crime|offend\w*|incident|brawl)|carjack|home invasion|domestic violence|shoot|shot|murder|homicide|(?<![a-z]-)\bkill|assault|attack|suspicious death|human remains|double-fatality|pedophile|paedophile|weapon|knife|\bgun(s|man|men|fire|point|shots?)?\b|shotgun|handgun|siege|rape|sexual|abduct|kidnap|刺|枪|槍|谋杀|謀殺|杀|殺|袭击|襲擊|殴打|性侵|绑架|持刀|伤人|砍|흉기|칼부림|총격|살인|폭행|무장|시신|몸통 발견|τρομοκρατ|επίθεσ|μαχαίρ|πυροβολ|δολοφον|φόνο/i],
  ['property', /poach|robbery|robbed|burglar|break-?ins?\b|broken into|theft|thie|steal|stolen|carjack|抢劫|搶劫|盗|盜|偷|入室|闯空门|失窃/i],
  // Missing means a missing person: "documents missing" or "missing deposits" must not land here.
  ['missing', { test: (h) => MISSING_PERSON.test(h)
    || (/(is|are|went|gone|reported|been) missing|disappear/i.test(h) && /\b(man|woman|teen|girl|boy|person|child|kid|toddler|baby|schoolgirl|schoolboy|worker|hiker|\d+-year-old|police|family|loved ones|last seen|whereabouts)\b/i.test(h)) }],
  ['drugs', /drug|seiz|cocaine|heroin|\bmeth(amphetamine)?\b|cannabis|毒品|缉毒/i],
  // People pulled out of water, bush or wrecks, and deaths in the water. "To the rescue" in sport is noise, filtered earlier.
  ['rescue', /rescued|rescue (crews?|helicopter|operation|mission)|winched|swept (away|off|into)|drown|capsiz|lifesav|surf rescue|boat(ing)? (tragedy|accident)|fishing accident|rock fishing|救援|获救|溺水/i],
  // Whole words only: "firearm", "fired" and "firefighter pay" are not fires.
  ['fire', /\bfires?\b|\bblaze|bushfire|grassfire|arson|\bflood|evacuat|火|洪水/i],
  // Court and justice news with no crime word above: sentencing, pleas, bail, inquiries, spying cases,
  // and arrests or charges that name no offence.
  ['court', /sentenced|pleads? (not )?guilty|guilty plea|\bplea\b|\bjail(ed)?\b|behind bars|on remand|\bbail\b|\bcourt\b|judge|jury|trial\b|inquest|\binquiry\b|tribunal|magistrate|coroner|parole|deaths? in custody|\bfined\b|royal commission|accused of|perjury|\bspying\b|\bspy (plot|ring|charges?|case)\b|alleged spy|espionage|foreign interference|\bcharged\b|charges laid|\barrest(ed|s)?\b|法庭|判刑|入狱|法院|被捕|逮捕|起诉|起訴|κατασκοπ|Σύλληψ|外國干預|外国干预/i],
  // Police asking the public for help, with no offence named.
  ['notice', /(want|wish|seek|hope)s? to (identify|speak|locate)|witnesses sought|appeal for (information|witnesses)|expiation/i],
];
// Stories about people after an event (heroes, tributes, memorials, anniversaries) are not a new incident:
// they go under notices unless the headline also reports a new charge, arrest or death.
export const AFTER = /\bhero(es)?\b|tribute|memorial|anniversary|vigil|commemorat|honou?r(ed|s)?\b|\baward|remember(s|ed)?\b|shakes hands|\bmourn|\b(one|a|two|three|five|ten|\d+) years? (on\b|after (the )?([\w-]+ ){0,2}(attack|shooting|terror|tragedy|bushfire|fire|flood))|周年|週年|纪念|紀念|追悼|悼念|から[1１一]年/i;
// "Killed in a training accident" says how someone died, not that a new crime happened.
export const NEW_EVENT = /charged|arrest|stabbed|shot dead|killed(?! in (\w+ )?accidents?)|murdered|died|dies\b|fights? off|home invasion|gunm[ae]n|armed\b|attacked/i;
export const category = (s, title = s) => (AFTER.test(title) && !NEW_EVENT.test(title) ? 'notice' : (CATS.find(([, re]) => re.test(s)) || ['other'])[0]);

// Whether an outlet's headline belongs on the site, and why not: 'topic' (not about safety, or sport and
// markets), 'weak' (English with only broad words like "death" or "court"). Place checks happen later.
// A story set in another country (an Australian killed overseas, say) is not a local safety event,
// even when the headline says "Australian". A foreign place counts only when no Australian state was found,
// unless the headline says the event happened there ("in Bali").
// Places only: "Indian man stabbed" or "Chinese student scammed" with no state can still be local news.
const FOREIGN_NAMES = String.raw`White House|Austria|Switzerland|Portugal|Greece|Turkey|Türkiye|Poland|Czech|Czechia|Slovakia|Hungary|Romania|Bulgaria|Serbia|Croatia|Bosnia|Albania|Denmark|Norway|Sweden|Finland|Iceland|Estonia|Latvia|Lithuania|Belarus|Moldova|Georgia's|Armenia|Azerbaijan|Kazakhstan|Uzbekistan|Mongolia|Nepal|Bangladesh|Sri Lanka|Myanmar|Cambodia|Laos|Brunei|Timor-Leste|East Timor|Samoa|Tonga|Vanuatu|Solomon Islands|Nauru|Kiribati|Tuvalu|New Caledonia|Saudi|Qatar|Dubai|Abu Dhabi|UAE|Emirates|Kuwait|Bahrain|Oman|Yemen|Jordan|Egypt|Libya|Tunisia|Algeria|Morocco|Sudan|Ethiopia|Somalia|Uganda|Tanzania|Rwanda|Ghana|Senegal|Cameroon|Zimbabwe|Zambia|Mozambique|Angola|Namibia|Botswana|Madagascar|Argentina|Chile|Peru|Colombia|Venezuela|Ecuador|Bolivia|Uruguay|Paraguay|Cuba|Haiti|Jamaica|Puerto Rico|Guatemala|Honduras|Panama|Costa Rica|Nicaragua|El Salvador|Tokyo|Seoul|Shanghai|Bangkok|Manila|Jakarta|Kuala Lumpur|Delhi|Mumbai|Berlin|Rome|Madrid|Moscow|Kyiv|Kiev|Washington DC|Los Angeles|Chicago|Toronto|Vancouver|Wellington|Christchurch|America|USA|United States|New York|California|Texas|Florida|Carolina|Canada|Mexico|UK|Britain|England|London|Scotland|Ireland|France|Paris|Germany|Italy|Spain|Belgium|Netherlands|Europe|Russia|Ukraine|Gaza|Israel|Iran|Iraq|Syria|Lebanon|Afghanistan|Pakistan|India|China|Beijing|Hong Kong|Taiwan|Japan|Korea|Thailand|Vietnam|Philippines|Indonesia|Bali|Malaysia|Singapore|New Zealand|Auckland|Fiji|Papua New Guinea|Africa|Congo|Nigeria|Kenya|Brazil|Seychelles|Mauritius|Maldives|Cyprus|US|U\.S\.`;
// Not part of an Australian name: "New England Highway", "Jordan Springs", "Paris Creek".
const FOREIGN_PLACE = new RegExp(String.raw`(?<!New )\b(${FOREIGN_NAMES})\b(?!\s+(?:Springs|Highway|Hwy|Street|St|Road|Rd|Park|Creek|Point|Hill|Island|Bay|Valley|River|Heights|Beach))`);
// "Charged in Bali", "killed in Pakistan": set overseas even when the person is from an Australian city.
// Not Wellington or Jordan: both are also Australian place names.
const IN_FOREIGN = new RegExp(String.raw`\b(?:in|at|off|near) (?:the )?(?!Wellington|Jordan)(?:${FOREIGN_NAMES})\b(?!\s+[A-Z])`);
// A foreign government, army or plant ("Thai PM", "Somali military", "Russian nuclear plant") is news from there.
const FOREIGN_GOV = /\b(?:US|American|British|Chinese|Russian|Ukrainian|Israeli|Iranian|Iraqi|Syrian|Thai|Somali|Indian|Indonesian|Pakistani|Afghan|French|German|Italian|Spanish|Japanese|(?:North |South )?Korean|Turkish|Egyptian|Saudi|Nigerian|Kenyan|Brazilian|Mexican|Canadian|Filipino|Vietnamese|Malaysian|Burmese|Sri Lankan|Bangladeshi|Nepalese|Taiwanese)\s+(?:military|army|navy|air force|troops|soldiers|government|PM|prime minister|president|minister|ministry|parliament|embassy|ambassador|nuclear|missile|air ?strikes?)\b/;
// The same in the other languages we read (Chinese, Greek, Punjabi, Thai). China is left out: Chinese-language
// outlets here name it in local stories ("spying for China", Chinese students).
const FOREIGN_OTHER = /美国|美國|英国|英國|巴基斯坦|俄罗斯|俄羅斯|乌克兰|烏克蘭|以色列|伊朗|加沙|欧洲|歐洲|日本|韩国|韓國|泰国|泰國|印尼|印度尼西亚|新西兰|紐西蘭|加拿大|法国|德国|意大利|Ελλάδα|Ουκρανία|Ρωσία|Ευρώπη|ΗΠΑ|Κύπρο|ਪਾਕਿਸਤਾਨ|ਭਾਰਤ|ਅਮਰੀਕਾ|ਨਿਊਜ਼ੀਲੈਂਡ|ਕੈਨੇਡਾ|ਪੰਜਾਬੀ ਡਾਇਰੀ|ข่าวไทย/;
// Foreign royals and Hollywood: their court cases are overseas news unless an Australian place is named.
const FOREIGN_FAME = /\b(?:Meghan|Markle|Prince (?:Harry|William|Andrew)|King Charles|Buckingham Palace|royal family|Duke of|Duchess of|Hollywood|Kardashian|Grammy|Oscar-winning|Emmy)\b/;
export const abroad = (title, loc) => {
  const t = title || '';
  // "in Toronto" is abroad unless the place lookup matched that very name to an Australian suburb
  // (Toronto NSW, Lake Macquarie): then the foreign reading is the wrong one.
  const m = t.match(IN_FOREIGN);
  if (m && !(loc?.place && m[0].toLowerCase().includes(String(loc.place).toLowerCase()))) return true;
  return !loc?.state && (FOREIGN_PLACE.test(t) || FOREIGN_GOV.test(t) || FOREIGN_OTHER.test(t) || FOREIGN_FAME.test(t));
};

// Someone was hurt or robbed: kept even when the story also names a concert or a sport ("fan bashed, robbed
// at Guns N' Roses concert"). Past-tense acts done to a person only, so "Big Bash" and "Sixers crash" stay out.
// History columns ("The Mercury on December 11, 2020: ...", "On this day", "20 years ago") retell old news.
const RETRO = /\bon (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2},? (?:19|20)\d{2}\b|\bon this day\b|from the archives|\b(?:\d+|ten|twenty|thirty|forty|fifty|a hundred) years ago\b/i;
const VICTIM = /\b(bashed|stabbed|robbed|assaulted|raped|murdered|shot dead)\b/i;
export function headlineFilter(title, lang = 'en') {
  const re = SAFETY[lang] || SAFETY.en;
  if (!re.test(title) || RETRO.test(title) || (NOISE.test(title) && !VICTIM.test(title))) return 'topic';
  if (lang === 'en' && !STRONG.test(title)) return 'weak';
  return null;
}
