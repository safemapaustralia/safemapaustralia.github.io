// RSS feeds read by media.mjs. `state` is used when a feed is local and the headline names no place;
// `syndicated` marks feeds that also carry national copy (their state only tells same-named suburbs apart).
// We show headline + outlet + time + link only.
// Only feeds whose own licence or terms clearly allow reading them automatically and showing their
// headlines with a link on a public website. Checked Dec 2026; none of the news outlets passed, so none is read:
// - ABC: "personal, non-commercial use only", republishing needs written permission; no RSS terms page.
// - SBS: material may not be reproduced or communicated to the public; the language feeds are audio podcasts.
// - Nine (SMH, The Age, Brisbane Times, WAtoday): RSS "for personal use and only in news reader applications".
// - Seven West (The West Australian, PerthNow): no public display without written permission. 7NEWS: terms unreadable.
// - Australian Community Media papers: no automated reading, no linking without consent.
// - News Corp: automated collection prohibited. Riotact/Region, 1688澳洲新闻网: no republishing.
// - Pulse Tasmania: no terms at all, so no permission.
// - YouTube channel feeds: robots.txt disallows /feeds/videos.xml.
// A publisher that gives written permission (or a syndication licence) can be added back here.
// `category` fixes the News category and skips the headline filter; advisories are national, never placed
// on the map, and not archived as incidents. `every` (minutes) reads the feed less often than the job runs.
export const FEEDS = [
  // Government advisories (CC BY 4.0).
  { outlet: 'Australian Cyber Security Centre', lang: 'en', url: 'https://www.cyber.gov.au/rss/alerts', home: 'https://www.cyber.gov.au/alerts-and-advisories', category: 'cyber', every: 60 },
  // Food recalls across Australia (FSANZ, CC BY 4.0: foodstandards.gov.au/legal-policies/copyright).
  { outlet: 'Food Standards Australia New Zealand', lang: 'en', url: 'https://www.foodstandards.gov.au/food-recalls-rss.xml', home: 'https://www.foodstandards.gov.au/food-recalls', category: 'recall', every: 180 },
];

/** The state to assume for a story whose text names no place: the outlet's home, unless it is national or syndicated. */
export function fallbackState(outlet) {
  const f = FEEDS.find((x) => x.outlet === outlet && x.state);
  return f && !f.syndicated ? f.state : '';
}
