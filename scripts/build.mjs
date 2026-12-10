// Builds dist/ for GitHub Pages: public/ plus the data files at the site root (same paths as server.mjs),
// one copy of index.html per section path (/news, /live, ...) so those links open directly,
// 404.html for anything else, and robots.txt + sitemap.xml for SITE_URL.
import { cpSync, mkdirSync, rmSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { T } from '../public/i18n.js';

const SITE = (process.env.SITE_URL || '').replace(/\/$/, '');
const dist = new URL('../dist/', import.meta.url), pub = new URL('../public/', import.meta.url), data = new URL('../data/', import.meta.url);
rmSync(dist, { recursive: true, force: true });
cpSync(pub, dist, { recursive: true });
if (existsSync(data)) for (const f of readdirSync(data)) if (/\.(geo)?json$/.test(f)) cpSync(new URL(f, data), new URL(f, dist));
const SECTIONS = ['news', 'live', 'roads', 'safety', 'schools', 'sources', 'about'];
// Link previews (WhatsApp, WeChat, Facebook, X) and search snippets don't run JavaScript, so each page
// carries its own English title, description, canonical link and share image in the HTML itself.
const E = T.en;
const META = {
  '': [E.title, `${E.tagline}. ${E.ab.lead}`],
  news: [`${E.hero.news[0]} · ${E.title}`, 'Police releases and news reports about crime, crashes, fires and missing people across Australia, on a map and updated through the day.'],
  live: [`${E.hero.live[0]} · ${E.title}`, 'Current bushfires, floods, storms and other emergency incidents from state emergency services, with warning levels, on one map.'],
  roads: [`${E.hero.roads[0]} · ${E.title}`, 'Road closures, crashes, roadworks and hazards right now, plus serious crash history and speed cameras.'],
  safety: [`${E.hero.safety[0]} · ${E.title}`, 'Recorded crime rates for suburbs in NSW, VIC, QLD, SA and ACT from official statistics, compared with the rest of each state.'],
  schools: [`${E.hero.schools[0]} · ${E.title}`, 'Government, Catholic and independent schools in NSW, VIC and QLD from open data, with the crime rate and news around each one.'],
  sources: [`${E.spTitle} · ${E.title}`, E.spLead],
  about: [E.ab.title, E.ab.lead],
};
const page = readFileSync(new URL('index.html', pub), 'utf8');
const attr = (x) => x.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function jsonLd(key, title, desc, url) {
  const org = { '@type': 'Organization', '@id': `${SITE}/#org`, name: E.title, url: `${SITE}/`, logo: `${SITE}/icon-512.png`,
    sameAs: ['https://github.com/safemapaustralia/safemapaustralia.github.io'] };
  const site = { '@type': 'WebSite', '@id': `${SITE}/#site`, name: E.title, alternateName: T['zh-Hans'].title, url: `${SITE}/`,
    description: `${E.tagline}.`, inLanguage: ['en', 'zh-Hans'], publisher: { '@id': `${SITE}/#org` } };
  const pageType = key === 'about' ? 'AboutPage' : key === '' ? 'WebPage' : 'CollectionPage';
  const webPage = { '@type': pageType, '@id': `${url}#page`, url, name: title, description: desc, isPartOf: { '@id': `${SITE}/#site` },
    inLanguage: 'en', spatialCoverage: { '@type': 'Country', name: 'Australia' } };
  return { '@context': 'https://schema.org', '@graph': [org, site, webPage] };
}
function withMeta(key) {
  const [title, desc] = META[key];
  const url = `${SITE}/${key}${key ? '/' : ''}`; // trailing slash: GitHub Pages 301s the bare form
  const tags = [`<meta name="description" content="${attr(desc)}">`, `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${attr(E.title)}">`, `<meta property="og:title" content="${attr(title)}">`,
    `<meta property="og:description" content="${attr(desc)}">`, `<meta name="twitter:card" content="summary_large_image">`];
  if (SITE) tags.push(`<link rel="canonical" href="${url}">`, `<meta property="og:url" content="${url}">`, `<meta property="og:image" content="${SITE}/og.png">`,
    `<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`);
  // Structured data: tells search engines the site's name, logo, languages and what the page is.
  if (SITE) tags.push(`<script type="application/ld+json">${JSON.stringify(jsonLd(key, title, desc, url)).replace(/</g, '\\u003c')}</script>`);
  return page.replace(/<title>[^<]*<\/title>/, `<title>${attr(title)}</title>\n  ${tags.join('\n  ')}`);
}
writeFileSync(new URL('index.html', dist), withMeta(''));
for (const s of SECTIONS) { mkdirSync(new URL(`${s}/`, dist), { recursive: true }); writeFileSync(new URL(`${s}/index.html`, dist), withMeta(s)); }
cpSync(new URL('index.html', pub), new URL('404.html', dist));
writeFileSync(new URL('.nojekyll', dist), '');
if (SITE) {
  writeFileSync(new URL('robots.txt', dist), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
  const today = new Date().toISOString().slice(0, 10);
  writeFileSync(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...SECTIONS].map((k) => `  <url><loc>${SITE}/${k}${k ? '/' : ''}</loc><lastmod>${today}</lastmod><changefreq>${['sources', 'about'].includes(k) ? 'weekly' : 'hourly'}</changefreq></url>`).join('\n')}\n</urlset>\n`);
  // llms.txt: a plain summary for AI assistants and answer engines (llmstxt.org), from the same text as the pages.
  writeFileSync(new URL('llms.txt', dist), [`# ${E.title}`, '', `> ${E.ab.lead}`, '',
    'Every item links to its original source: police, state emergency services, transport agencies, state crime statistics, education departments and established news outlets. Headlines only; the full story is on the source\'s site. Interface in English and Simplified Chinese (澳洲治安地图).', '',
    '## Sections', '', ...['news', 'live', 'roads', 'safety', 'schools'].map((k) => `- [${META[k][0].split(' · ')[0]}](${SITE}/${k}/): ${META[k][1]}`), '',
    '## About', '', `- [Where the data comes from](${SITE}/sources/): ${E.spLead}`, `- [About](${SITE}/about/): who made it and why, and how to get in touch.`, '',
    '## Data files', '', `Updated every 15 to 60 minutes: ${SITE}/news.json (police and emergencies), ${SITE}/media.json (news headlines), ${SITE}/roads.json, ${SITE}/stats.json (crime by suburb).`, ''].join('\n'));
}
console.log(`dist ready: ${readdirSync(dist).length} entries`);
