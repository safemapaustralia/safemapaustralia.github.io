// Public RSS feeds of Australian news outlets. `state` is used when a feed is local
// and the headline names no place. `syndicated` marks outlets whose feed also carries national wire copy:
// their state still tells same-named suburbs apart, but is not used as the place of a story that names none. Add feeds here; media.mjs does the rest.
// We show headline + outlet + time + link only. Several publishers' terms limit reuse to
// personal, non-commercial use: get written permission before the site goes public or earns money.
export const FEEDS = [
  // English: public broadcasters
  { outlet: 'ABC News', lang: 'en', url: 'https://www.abc.net.au/news/feed/51120/rss.xml', home: 'https://www.abc.net.au/news' },
  { outlet: 'ABC News', lang: 'en', url: 'https://www.abc.net.au/news/feed/45910/rss.xml', home: 'https://www.abc.net.au/news' },
  { outlet: 'ABC Melbourne', lang: 'en', state: 'VIC', url: 'https://www.abc.net.au/news/feed/8057136/rss.xml', home: 'https://www.abc.net.au/melbourne' },
  { outlet: 'ABC Adelaide', lang: 'en', state: 'SA', url: 'https://www.abc.net.au/news/feed/8057540/rss.xml', home: 'https://www.abc.net.au/adelaide' },
  { outlet: 'ABC Darwin', lang: 'en', state: 'NT', url: 'https://www.abc.net.au/news/feed/8057648/rss.xml', home: 'https://www.abc.net.au/darwin' },
  { outlet: 'ABC Perth', lang: 'en', state: 'WA', url: 'https://www.abc.net.au/news/feed/8057096/rss.xml', home: 'https://www.abc.net.au/perth' },
  { outlet: 'SBS News', lang: 'en', url: 'https://www.sbs.com.au/news/topic/australia/feed', home: 'https://www.sbs.com.au/news' },
  { outlet: 'SBS News', lang: 'en', url: 'https://www.sbs.com.au/news/topic/latest/feed', home: 'https://www.sbs.com.au/news' },
  // English: commercial outlets
  { outlet: '7NEWS', lang: 'en', url: 'https://7news.com.au/news/crime/feed', home: 'https://7news.com.au' },
  { outlet: '7NEWS', lang: 'en', url: 'https://7news.com.au/news/rss', home: 'https://7news.com.au' },
  { outlet: 'Sydney Morning Herald', lang: 'en', state: 'NSW', url: 'https://www.smh.com.au/rss/national/nsw.xml', home: 'https://www.smh.com.au' },
  { outlet: 'The Age', lang: 'en', url: 'https://www.theage.com.au/rss/feed.xml', home: 'https://www.theage.com.au' },
  { outlet: 'ABC Sydney', lang: 'en', state: 'NSW', url: 'https://www.abc.net.au/news/feed/8055316/rss.xml', home: 'https://www.abc.net.au/news/sydney' },
  { outlet: 'ABC Brisbane', lang: 'en', state: 'QLD', url: 'https://www.abc.net.au/news/feed/8053540/rss.xml', home: 'https://www.abc.net.au/news/brisbane' },
  { outlet: 'ABC Hobart', lang: 'en', state: 'TAS', url: 'https://www.abc.net.au/news/feed/8054562/rss.xml', home: 'https://www.abc.net.au/news/hobart' },
  { outlet: 'Newcastle Herald', lang: 'en', state: 'NSW', url: 'https://www.newcastleherald.com.au/rss.xml', home: 'https://www.newcastleherald.com.au' },
  { outlet: 'Illawarra Mercury', lang: 'en', state: 'NSW', url: 'https://www.illawarramercury.com.au/rss.xml', home: 'https://www.illawarramercury.com.au' },
  { outlet: 'Daily Advertiser', lang: 'en', state: 'NSW', url: 'https://www.dailyadvertiser.com.au/rss.xml', home: 'https://www.dailyadvertiser.com.au' },
  { outlet: 'The Area News', lang: 'en', state: 'NSW', url: 'https://www.areanews.com.au/rss.xml', home: 'https://www.areanews.com.au' },
  { outlet: 'The Border Mail', lang: 'en', url: 'https://www.bordermail.com.au/rss.xml', home: 'https://www.bordermail.com.au' },
  { outlet: 'Bendigo Advertiser', lang: 'en', state: 'VIC', url: 'https://www.bendigoadvertiser.com.au/rss.xml', home: 'https://www.bendigoadvertiser.com.au' },
  { outlet: 'The Courier (Ballarat)', lang: 'en', state: 'VIC', url: 'https://www.thecourier.com.au/rss.xml', home: 'https://www.thecourier.com.au' },
  { outlet: 'The Examiner', lang: 'en', state: 'TAS', url: 'https://www.examiner.com.au/rss.xml', home: 'https://www.examiner.com.au' },
  { outlet: 'The Advocate', lang: 'en', state: 'TAS', url: 'https://www.theadvocate.com.au/rss.xml', home: 'https://www.theadvocate.com.au' },
  { outlet: 'Pulse Tasmania', lang: 'en', state: 'TAS', url: 'https://www.pulsetasmania.com.au/feed/', home: 'https://www.pulsetasmania.com.au' },
  { outlet: 'PerthNow', lang: 'en', state: 'WA', syndicated: true, url: 'https://www.perthnow.com.au/news/rss', home: 'https://www.perthnow.com.au' },
  { outlet: 'The West Australian', lang: 'en', state: 'WA', syndicated: true, url: 'https://www.thewest.com.au/rss', home: 'https://www.thewest.com.au' },
  { outlet: 'Northern Daily Leader', lang: 'en', state: 'NSW', url: 'https://www.northerndailyleader.com.au/rss.xml', home: 'https://www.northerndailyleader.com.au' },
  { outlet: 'Western Advocate', lang: 'en', state: 'NSW', url: 'https://www.westernadvocate.com.au/rss.xml', home: 'https://www.westernadvocate.com.au' },
  { outlet: 'Central Western Daily', lang: 'en', state: 'NSW', url: 'https://www.centralwesterndaily.com.au/rss.xml', home: 'https://www.centralwesterndaily.com.au' },
  { outlet: 'Port Macquarie News', lang: 'en', state: 'NSW', url: 'https://www.portnews.com.au/rss.xml', home: 'https://www.portnews.com.au' },
  { outlet: 'The Standard (Warrnambool)', lang: 'en', state: 'VIC', url: 'https://www.standard.net.au/rss.xml', home: 'https://www.standard.net.au' },
  { outlet: 'Katherine Times', lang: 'en', state: 'NT', url: 'https://www.katherinetimes.com.au/rss.xml', home: 'https://www.katherinetimes.com.au' },
  { outlet: 'Riotact', lang: 'en', state: 'ACT', url: 'https://the-riotact.com/feed', home: 'https://the-riotact.com' },
  { outlet: '7NEWS', lang: 'en', url: 'https://7news.com.au/rss', home: 'https://7news.com.au' },
  { outlet: '7NEWS Melbourne', lang: 'en', state: 'VIC', url: 'https://7news.com.au/news/melbourne/rss', home: 'https://7news.com.au/news/melbourne' },
  { outlet: '7NEWS Sydney', lang: 'en', state: 'NSW', url: 'https://7news.com.au/news/sydney/rss', home: 'https://7news.com.au/news/sydney' },
  { outlet: '7NEWS Brisbane', lang: 'en', state: 'QLD', url: 'https://7news.com.au/news/brisbane/rss', home: 'https://7news.com.au/news/brisbane' },
  { outlet: '7NEWS Adelaide', lang: 'en', state: 'SA', url: 'https://7news.com.au/news/adelaide/rss', home: 'https://7news.com.au/news/adelaide' },
  { outlet: '7NEWS Perth', lang: 'en', state: 'WA', url: 'https://7news.com.au/news/perth/rss', home: 'https://7news.com.au/news/perth' },
  { outlet: 'The Age', lang: 'en', state: 'VIC', url: 'https://www.theage.com.au/rss/national/victoria.xml', home: 'https://www.theage.com.au' },
  { outlet: 'Brisbane Times', lang: 'en', state: 'QLD', url: 'https://www.brisbanetimes.com.au/rss/feed.xml', home: 'https://www.brisbanetimes.com.au' },
  { outlet: 'WAtoday', lang: 'en', state: 'WA', url: 'https://www.watoday.com.au/rss/feed.xml', home: 'https://www.watoday.com.au' },
  { outlet: 'The Canberra Times', lang: 'en', state: 'ACT', url: 'https://www.canberratimes.com.au/rss.xml', home: 'https://www.canberratimes.com.au' },
  // Other languages: SBS language services (program feeds, very long; media.mjs keeps 7 days)
  { outlet: 'SBS Mandarin', lang: 'zh', url: 'https://feeds.sbs.com.au/sbs-mandarin', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Cantonese', lang: 'zh', url: 'https://feeds.sbs.com.au/sbs-cantonese', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Vietnamese', lang: 'vi', url: 'https://feeds.sbs.com.au/sbs-vietnamese', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Korean', lang: 'ko', url: 'https://feeds.sbs.com.au/sbs-korean', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Hindi', lang: 'hi', url: 'https://feeds.sbs.com.au/sbs-hindi', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Punjabi', lang: 'pa', url: 'https://feeds.sbs.com.au/sbs-punjabi', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Nepali', lang: 'ne', url: 'https://feeds.sbs.com.au/sbs-nepali', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Indonesian', lang: 'id', url: 'https://feeds.sbs.com.au/sbs-indonesian', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Greek', lang: 'el', url: 'https://feeds.sbs.com.au/sbs-greek', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Italian', lang: 'it', url: 'https://feeds.sbs.com.au/sbs-italian', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Spanish', lang: 'es', url: 'https://feeds.sbs.com.au/sbs-spanish', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Filipino', lang: 'tl', url: 'https://feeds.sbs.com.au/sbs-filipino', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Japanese', lang: 'ja', url: 'https://feeds.sbs.com.au/sbs-japanese', home: 'https://www.sbs.com.au/language' },
  { outlet: 'SBS Thai', lang: 'th', url: 'https://feeds.sbs.com.au/sbs-thai', home: 'https://www.sbs.com.au/language' },
  // News Corp feeds (Herald Sun, Courier-Mail, NT News, Mercury) answer automated requests with an empty body: not used.
  // Community media
  { outlet: '1688澳洲新闻网', lang: 'zh', url: 'https://www.1688.com.au/feed', home: 'https://www.1688.com.au' },
  // El Telegraph (empty body) and Korean Herald AU ("Not Acceptable" to automated requests): not used.
  // Government advisories (CC BY 4.0). `category` fixes the News category and skips the headline filter
  // (advisory titles like "Critical vulnerabilities in PHP" carry no crime words); they are national, never
  // placed on the map, and not archived as incidents. `every` (minutes) reads the feed less often than the job runs.
  { outlet: 'Australian Cyber Security Centre', lang: 'en', url: 'https://www.cyber.gov.au/rss/alerts', home: 'https://www.cyber.gov.au/alerts-and-advisories', category: 'cyber', every: 60 },
  // Video: YouTube's public channel feeds (youtube.com/feeds/videos.xml), official police and news channels.
  // Videos are shown with YouTube's own thumbnail and played in YouTube's embedded player.
  ...[
    ['Victoria Police', 'UCQuJcx_P1YL59QaIyoquYDQ', 'VIC', true], ['Queensland Police', 'UC5633OxdVBlaDNO9oAulVpg', 'QLD', true],
    ['SA Police', 'UCiK-SibgVl1RYy8qzsMg7ng', 'SA', true], ['Tasmania Police', 'UCBT96AIPrG21-yfyxBXXfSA', 'TAS', true],
    ['ACT Policing', 'UCBgFmPFNpfKICFUWhJL2NBQ', 'ACT', true],
    ['7NEWS', 'UC5T7D-Dh1eDGtsAFCuwv_Sw'], ['9 News', 'UCIYLOcEUX6TbBo7HQVF2PKA'], ['ABC News', 'UCVgO39Bk5sMo66-6o6Spn6Q'],
    ['SBS News', 'UCuuTCooIMbBFHNbPcSS70uw'], ['10 News', 'UC64A-bbH15b5kN5A32CErOA'],
  ].map(([outlet, id, state, police]) => ({ outlet, lang: 'en', state, police, video: true, url: `https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, home: `https://www.youtube.com/channel/${id}` })),
];

/** The state to assume for a story whose text names no place: the outlet's home, unless it is national or syndicated. */
export function fallbackState(outlet) {
  const f = FEEDS.find((x) => x.outlet === outlet && x.state);
  return f && !f.syndicated ? f.state : '';
}
