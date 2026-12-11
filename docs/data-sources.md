# Data sources and how often we read them

Every hosted run (GitHub Actions, every 15 minutes) calls only what is due. Intervals are set in `JOBS` in `scripts/update.mjs`; change them there and here together. Calls per day assume the hosted site only: a local `npm start` fetches nothing unless `REFRESH=1` is set.

| Script | Source | Key | Interval | Calls a day | Limit / notes |
|---|---|---|---|---|---|
| `fetch.mjs` | Police RSS (QLD, TAS, NT), emergency feeds (NSW RFS, VicEmergency, QFD, DFES, TasALERT, ACT ESA) | none | 15 min | ~1,400 (15 feeds × 96) | Public feeds, no published limit. Nominatim lookups cached in `geocache.json`, 1 request a second. |
| `media.mjs` | 60 news and YouTube RSS feeds | none | 30 min | ~2,900 (60 × 48) | Headline + link only. Up to 120 Nominatim lookups a run, cached. |
| `incidents.mjs` | reads `news.json` + `media.json` | — | 30 min | 0 | Local only. |
| `roads.mjs` | QLDTraffic events v2 | `QLDTRAFFIC_KEY` | 15 min | 96 | The shared key from the docs runs out (HTTP 429). Ask QLDTraffic@tmr.qld.gov.au for our own key. |
| `roads.mjs` | Transport for NSW GTFS-realtime alerts (trains, buses, light rail, ferries, Metro) | `TFNSW_KEY` | 15 min | 96 | Off until a key is set. Free key: register at opendata.transport.nsw.gov.au, add an application. |
| `roads.mjs` | Transport Victoria GTFS-realtime service alerts (metro trains, trams, buses) | `TRANSPORT_VIC_KEY` | 15 min | 288 (3 feeds) | Off until a key is set. Free key from the Transport Victoria Open Data Portal (opendata.transport.vic.gov.au); limit about 24 calls a minute. |
| `roads.mjs` | TransLink SEQ, Adelaide Metro (GTFS-realtime alerts), BoM flood warnings | none | 15 min | ~290 | Open feeds. |
| `hotspots.mjs` | Digital Earth Australia hotspots | none | 30 min | 48 | Satellite passes are hours apart. |
| `air.mjs` | NSW, QLD, ACT air quality | none | 60 min | ~100 | Hourly averages. |
| `translate.mjs` | Translation provider (see below) | one of the keys | 30 min | only new titles | `TRANSLATE_BUDGET` caps characters a run. |
| `stats.mjs`, `areas.mjs` | State crime statistics, ABS boundaries | none | daily | a few | Published quarterly. |
| `places.mjs` | OpenStreetMap Overpass (police stations) | none | weekly | 1 | |
| `crashes.mjs`, `schools.mjs`, `cameras.mjs` | State open data | none | weekly | a few | Published yearly. |

## Keys (repository secrets)

Set in GitHub: Settings → Secrets and variables → Actions → Secrets. All optional; without them the site still builds.

| Secret | Used by | Free tier |
|---|---|---|
| `QLDTRAFFIC_KEY` | `roads.mjs` | Free on request from TMR. |
| `TFNSW_KEY` | `roads.mjs` | Free, Transport for NSW Open Data Hub. Comma-separate several. |
| `TRANSPORT_VIC_KEY` | `roads.mjs` | Free, Transport Victoria Open Data Portal. Comma-separate several. |
| `AZURE_TRANSLATOR_KEY`, `AZURE_TRANSLATOR_REGION` | `translate.mjs` | 2M characters a month (F0). First choice. |
| `DEEPL_KEY` | `translate.mjs` | 500k characters a month. |
| `GOOGLE_TRANSLATE_KEY` | `translate.mjs` | 500k characters a month. |
| `MYMEMORY_EMAIL` | `translate.mjs` | Without any key MyMemory is used: ~5k characters a day, ~50k with an email. |
| `TFNSW_KEY`, `VIC_KEY` | not wired yet | Free; would add NSW and VIC live traffic. |

## When a source fails

- `fetch.mjs` and `media.mjs` exit without writing when every feed fails (offline or blocked): the previous file stays.
- `roads.mjs` keeps a failed source's items from its last good run for up to 6 hours, marked `stale`, and records `last` (when it last worked). The sources page shows "not reachable" with that time.
- `update.mjs` carries on past a failed script; the file downloaded from the live site at the start of the run stays in place.

## The 15-minute timer

During the beta this is not set up: the data is updated twice a day (08:00 and 18:00 Melbourne time) by a launchd job on the maintainer's Mac that runs `gh workflow run pages.yml`, plus on every push. The Worker below is for the full launch.

GitHub's own schedule (`cron` in `pages.yml`) has not fired for this repository, so a Cloudflare Worker starts the workflow instead: `ops/trigger/`. It runs at :07, :22, :37 and :52, skips if a run is already queued or running, and asks GitHub to run `pages.yml` (workflow_dispatch). It has no public URL.

Set up once:
1. GitHub → Settings → Developer settings → Fine-grained tokens → new token. Resource owner: safemapaustralia. Only this repository. Permission: Actions → Read and write. Nothing else.
2. `cd ops/trigger && npx wrangler login && npx wrangler secret put GH_TOKEN` (paste the token), then `npx wrangler deploy`.
3. Check: Cloudflare dashboard → Workers → safemap-trigger → Logs, and new `workflow_dispatch` runs in the Actions tab.

Renew the token before it expires (the Worker logs `dispatch failed: HTTP 401` when it has).
