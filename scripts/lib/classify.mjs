// Which headlines are safety news, and which category each one goes under.
// Pure functions and word lists, shared by media.mjs and the tests (tests/classify.test.mjs).
// To change a rule: add the headline that went wrong to the test first, then adjust the words here.

// Crime / safety words per language. A headline must match one to be kept.
export const SAFETY = {
  en: /\b(police|polic(e|ing)|cops?\b|arrest|charged|charges laid|accused|stab|shoot|shot dead|murder|homicide|kill|assault|bash|robber|robbed|burglar|break-?in|theft|thie|steal|stole|carjack|missing|disappear|crash|collision|fatal|died|dies|dead|death|fire|blaze|bushfire|arson|flood|scam|fraud|drugs?\b|seiz|weapon|knife|machete|gun|siege|attack|riot|rape|sexual|abuse|stalk|abduct|kidnap|manhunt|fugitive|escape|court|jail|prison|custody|sentenced|guilty|bail|evacuat|emergency|injur|hospitalised|tragedy|rescue|drown|hit-?(and-?)?run|drink-?driv|legal limit|violence|violent|terror|p(a)?edophile|spy|deepfake|cyber-?attack)/i,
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
export const NOISE = /fire ants?|take the points|shoots? to (?:the )?top|undefeated|dying season|return from injury|missing (?:\w+ )?(?:years?|months?|weeks?) of|drown (?:their|his|her|our) sorrows|facelift|infotainment|Guns\W{0,3}N\W{0,3}Roses|concert|gig\b|music festival|tour (?:dates|kicks off)|setlist|price and specs|(?:car|drive|first) review|Big Bash|collision course|Test series|\bwatch .* live\b|\b(AFL|NRL|A-League|cricket|tennis|Socceroos|Matildas|ASX|shares|stocks|interest rates?|election|budget|Olympics)\b|股市|澳股|选举|大选/i;

export const STRONG = /police|polic|arrest|charged|stab|shoot|shot|murder|homicide|kill|assault|attack|robber|robbed|burglar|break-?in|theft|thie|steal|stolen|carjack|missing|crash|collision|smash|fatal|bushfire|blaze|arson|flood|evacuat|scam|fraud|drug|seiz|weapon|knife|machete|gun|firearm|siege|riot|rape|sexual|abuse|abduct|kidnap|manhunt|accused|bash|stalk|escaped? (?:from )?(?:custody|prison|jail|police)|escapee|tragedy|disappear|violen|hit-run|drink-?driv|legal limit|p(a)?edophile|custody|cyber-?attack|spy|deepfake|fire tears|house fire|rural fire|coast fire|smoke alarm|jailed|sentenced|guilty|bail|offender|victim|suspicious|unexplained|bod(y|ies) found|terror|hit-and-run|road toll|warning|alert|watch and act|emergency warning|rescue|drown|injured|killed/i;
export const CATS = [
  ['wildlife', /shark|crocodile|croc\b|snake|鲨鱼|鯊魚|鳄鱼|Cá mập/i],
  ['notice', /police presence|riot squad|hanukkah|光明节|reward for information|安全保障/i],
  // Scams first: a scam headline usually also says "stolen".
  ['scam', /scam|fraud|诈骗|詐騙|骗局/i],
  ['cyber', /cyber|hack(ed|er|ing)?\b|data breach|data (was |were )?stolen|personal data|ransomware|网络攻击|網絡攻擊|黑客|数据泄露/i],
  ['road', /crash|collision|head-on|speeding|speed camera|drink-?driv|drug-?driv|licence (suspended|cancelled)|road toll|pedestrian|cyclist|motorcyclist|车祸|車禍|撞车|相撞/i],
  ['violence', /suspicious\W{0,2} death|unexplained\W{0,2} death|bod(y|ies) (found|discovered)|terror|child abuse material|secret(ly)? film|stab|stomp|bashed|punch|unconscious|thrown down|machete|carjack|home invasion|domestic violence|shoot|shot|murder|homicide|(?<![a-z]-)kill|assault|attack|suspicious death|human remains|double-fatality|jailed|pedophile|paedophile|离世|死亡|weapon|knife|gun|siege|rape|sexual|abduct|kidnap|刺|枪|槍|谋杀|謀殺|杀|殺|袭击|襲擊|殴打|性侵|绑架/i],
  ['property', /robbery|robbed|burglar|break-?in|theft|thie|steal|stolen|carjack|抢劫|搶劫|盗窃|盜竊|偷|入室|闯空门|失窃/i],
  // Missing means a missing person: "documents missing" or "missing deposits" must not land here.
  ['missing', { test: (h) => /missing (man|woman|teen|girl|boy|person|child|kid|toddler|baby|hiker|swimmer|fisherman|bushwalker|pensioner|\d+-year-old)|search(ing)? for (a |the )?missing|manhunt|失踪|失蹤/i.test(h)
    || (/(is|are|went|gone|reported|been) missing|disappear/i.test(h) && /\b(man|woman|teen|girl|boy|person|child|kid|toddler|baby|schoolgirl|schoolboy|worker|hiker|\d+-year-old|police|family|loved ones|last seen|whereabouts)\b/i.test(h)) }],
  ['drugs', /drug|seiz|毒品|缉毒/i],
  // Whole words only: "firearm", "fired" and "firefighter pay" are not fires.
  ['fire', /\bfires?\b|\bblaze|bushfire|grassfire|arson|\bflood|evacuat|火|洪水/i],
];
// Stories about people after an event (heroes, tributes, memorials, anniversaries) are not a new incident:
// they go under notices unless the headline also reports a new charge, arrest or death.
export const AFTER = /\bhero(es)?\b|tribute|memorial|anniversary|vigil|commemorat|honou?r(ed|s)?\b|\baward|remember(s|ed)?\b|shakes hands/i;
export const NEW_EVENT = /charged|arrest|stabbed|shot dead|killed|murdered|died|dies\b|fights? off|home invasion|gunm[ae]n|armed\b|attacked/i;
export const category = (s, title = s) => (AFTER.test(title) && !NEW_EVENT.test(title) ? 'notice' : (CATS.find(([, re]) => re.test(s)) || ['other'])[0]);

// Whether an outlet's headline belongs on the site, and why not: 'topic' (not about safety, or sport and
// markets), 'weak' (English with only broad words like "death" or "court"). Place checks happen later.
// A story set in another country (an Australian killed overseas, say) is not a local safety event,
// even when the headline says "Australian". Only counts when no Australian state was found.
// Places only: "Indian man stabbed" or "Chinese student scammed" with no state can still be local news.
const FOREIGN_PLACE = /\b(White House|Austria|Switzerland|Portugal|Greece|Turkey|Türkiye|Poland|Czech|Czechia|Slovakia|Hungary|Romania|Bulgaria|Serbia|Croatia|Bosnia|Albania|Denmark|Norway|Sweden|Finland|Iceland|Estonia|Latvia|Lithuania|Belarus|Moldova|Georgia's|Armenia|Azerbaijan|Kazakhstan|Uzbekistan|Mongolia|Nepal|Bangladesh|Sri Lanka|Myanmar|Cambodia|Laos|Brunei|Timor-Leste|East Timor|Samoa|Tonga|Vanuatu|Solomon Islands|Nauru|Kiribati|Tuvalu|New Caledonia|Saudi|Qatar|Dubai|Abu Dhabi|UAE|Emirates|Kuwait|Bahrain|Oman|Yemen|Jordan|Egypt|Libya|Tunisia|Algeria|Morocco|Sudan|Ethiopia|Somalia|Uganda|Tanzania|Rwanda|Ghana|Senegal|Cameroon|Zimbabwe|Zambia|Mozambique|Angola|Namibia|Botswana|Madagascar|Argentina|Chile|Peru|Colombia|Venezuela|Ecuador|Bolivia|Uruguay|Paraguay|Cuba|Haiti|Jamaica|Puerto Rico|Guatemala|Honduras|Panama|Costa Rica|Nicaragua|El Salvador|Tokyo|Seoul|Shanghai|Bangkok|Manila|Jakarta|Kuala Lumpur|Delhi|Mumbai|Berlin|Rome|Madrid|Moscow|Kyiv|Kiev|Washington DC|Los Angeles|Chicago|Toronto|Vancouver|Wellington|Christchurch|America|USA|United States|New York|California|Texas|Florida|Carolina|Canada|Mexico|UK|Britain|England|London|Scotland|Ireland|France|Paris|Germany|Italy|Spain|Belgium|Netherlands|Europe|Russia|Ukraine|Gaza|Israel|Iran|Iraq|Syria|Lebanon|Afghanistan|Pakistan|India|China|Beijing|Hong Kong|Taiwan|Japan|Korea|Thailand|Vietnam|Philippines|Indonesia|Bali|Malaysia|Singapore|New Zealand|Auckland|Fiji|Papua New Guinea|Africa|Congo|Nigeria|Kenya|Brazil)\b/;
export const abroad = (title, loc) => !loc?.state && FOREIGN_PLACE.test(title || '');

export function headlineFilter(title, lang = 'en') {
  const re = SAFETY[lang] || SAFETY.en;
  if (!re.test(title) || NOISE.test(title)) return 'topic';
  if (lang === 'en' && !STRONG.test(title)) return 'weak';
  return null;
}
