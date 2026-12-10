# SafeMap Australia

A map of safety news and information across Australia, in English and Chinese: police news, news media, live emergencies, roads and transport, suburb crime rates and schools. Every item links back to its original source.

## Run locally

```sh
npm install
npm run update     # fetch the data once (first run takes a few minutes)
npm start          # http://localhost:4400
npm test           # unit and site tests
```

`server.mjs` serves `public/` and the generated files in `data/`. It doesn't fetch anything unless started with `REFRESH=1`. How the code is organised, how to add a source or a section, and the rules for changes: [CONTRIBUTING.md](CONTRIBUTING.md).

## Data

The scripts in `scripts/` each write one file to `data/`:

| Script | Writes | Source |
|---|---|---|
| `fetch.mjs` | `news.json` | Police news feeds and state emergency services |
| `media.mjs` | `media.json` | News media RSS and YouTube feeds (headline and link only) |
| `incidents.mjs` | `incidents.json` | 90-day archive of crime reports from the two files above |
| `roads.mjs` | `roads.json`, `floodgeo.json` | QLDTraffic, TransLink, Adelaide Metro, BoM |
| `translate.mjs` | `translations.json` | Headline translations (Azure, DeepL, Google or MyMemory) |
| `hotspots.mjs` | `hotspots.json` | Digital Earth Australia hotspots |
| `air.mjs` | `air.json` | State air quality monitoring |
| `stats.mjs`, `areas.mjs` | `stats.json`, `areas.geojson` | State crime statistics agencies, ABS |
| `schools.mjs` | `schools.json` | State education departments |
| `crashes.mjs`, `cameras.mjs` | `crashes.json`, `cameras.json` | State road crash data, TfNSW cameras |
| `places.mjs` | `places.json` | OpenStreetMap police stations |

How often each source is read, its limits and the API keys: [docs/data-sources.md](docs/data-sources.md). The full list of sources, their terms and update status is on the site's `/sources` page.

## Logo and artwork

The logo is a simple low-poly Australia built from `public/states.geojson`. `node scripts/logo.mjs --png` rewrites `public/logo.svg` (header), `public/favicon.svg` and the PNG app icons (needs Google Chrome). `node scripts/au-poly.mjs` rewrites the background art on the About and Sources pages.

## Hosting

`.github/workflows/pages.yml` runs every 15 minutes on GitHub Actions:

1. `scripts/update.mjs` downloads the files the live site serves now (so the archives carry on), then refreshes what is due (intervals in [docs/data-sources.md](docs/data-sources.md)).
2. `scripts/build.mjs` puts `public/` and `data/` together in `dist/`, adds a page for each section path, `404.html`, `robots.txt` and `sitemap.xml`.
3. `dist/` is published to GitHub Pages.

On a push the workflow also runs `npm run check` first. API keys go in repository secrets, never in the code.

Set the repository variable `SITE_URL` to the site's address. The site must be served from the root of a domain (an organisation or user Pages site, or a custom domain), because it loads its files from `/`.
