// Official police sources. `feed` is a public RSS feed we read; states without
// one only get links to their own news and statistics pages.
export const SOURCES = [
  { state: 'NSW', name: 'NSW Police Force', news: 'https://www.police.nsw.gov.au/news',
    stats: 'https://www.bocsar.nsw.gov.au/' },
  { state: 'VIC', name: 'Victoria Police', news: 'https://www.police.vic.gov.au/news',
    stats: 'https://www.crimestatistics.vic.gov.au/' },
  { state: 'QLD', name: 'Queensland Police Service', news: 'https://mypolice.qld.gov.au/news/',
    stats: 'https://www.police.qld.gov.au/maps-and-statistics', feed: 'https://mypolice.qld.gov.au/feed/' },
  { state: 'WA', name: 'WA Police Force', news: 'https://www.police.wa.gov.au/News',
    stats: 'https://www.police.wa.gov.au/Crime/CrimeStatistics' },
  { state: 'SA', name: 'SA Police', news: 'https://www.police.sa.gov.au/sa-police-news-assets',
    stats: 'https://data.sa.gov.au/data/dataset/crime-statistics' },
  { state: 'TAS', name: 'Tasmania Police', news: 'https://www.police.tas.gov.au/news/',
    stats: 'https://www.police.tas.gov.au/about-us/corporate-documents/crime-statistics-supplement/', feed: 'https://www.police.tas.gov.au/feed/' },
  { state: 'ACT', name: 'ACT Policing', news: 'https://www.police.act.gov.au/news',
    stats: 'https://www.police.act.gov.au/about-us/publications/crime-statistics' },
  { state: 'NT', name: 'NT Police', news: 'https://www.pfes.nt.gov.au/newsroom',
    stats: 'https://www.pfes.nt.gov.au/police/community-safety/nt-crime-statistics', feed: 'https://www.pfes.nt.gov.au/news.rss' },
];
