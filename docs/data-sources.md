# Data sources and how often we read them

Every hosted run (GitHub Actions, every 15 minutes) calls only what is due. Intervals are set in `JOBS` in `scripts/update.mjs`; change them there and here together. Calls per day assume the hosted site only: a local `npm start` fetches nothing unless `REFRESH=1` is set.

| Script | Source | Key | Interval | Calls a day | Limit / notes |
|---|---|---|---|---|---|
| `fetch.mjs` | Police RSS (QLD, TAS, NT), emergency feeds (NSW RFS, VicEmergency, QFD, DFES, TasALERT, ACT ESA) | none | 15 min | ~1,400 (15 feeds × 96) | Public feeds, no published limit. Nominatim lookups cached in `geocache.json`, 1 request a second. |
| `media.mjs` | 60 news and YouTube RSS feeds | none | 30 min | ~2,900 (60 × 48) | Headline + link only. Up to 120 Nominatim lookups a run, cached. |
| `media.mjs` | ACSC (ASD's Australian Cyber Security Centre) alerts RSS, `https://www.cyber.gov.au/rss/alerts` | none | 60 min (`every: 60` in `media-feeds.mjs`) | 24 | CC BY 4.0. Shown in News under Cyber, national (no map position), not archived as incidents. |
| `incidents.mjs` | reads `news.json` + `media.json` | — | 30 min | 0 | Local only. |
| `roads.mjs` | QLDTraffic events v2 | `QLDTRAFFIC_KEY` | 15 min | 96 | The shared key from the docs runs out (HTTP 429). Ask QLDTraffic@tmr.qld.gov.au for our own key. |
| `roads.mjs` | Transport for NSW GTFS-realtime alerts (trains, buses, light rail, ferries, Metro) | `TFNSW_KEY` | 15 min | 96 | Off until a key is set. Free key: register at opendata.transport.nsw.gov.au, add an application. |
| `roads.mjs` | Transport Victoria GTFS-realtime service alerts (metro trains, trams, buses) | `TRANSPORT_VIC_KEY` | 15 min | 288 (3 feeds) | Off until a key is set. Free key from the Transport Victoria Open Data Portal (opendata.transport.vic.gov.au); limit about 24 calls a minute. |
| `roads.mjs` | TransLink SEQ, Adelaide Metro (GTFS-realtime alerts), BoM flood warnings | none | 15 min | ~290 | Open feeds. |
| `hotspots.mjs` | Digital Earth Australia hotspots | none | 30 min | 48 | Satellite passes are hours apart. |
| `quakes.mjs` | Geoscience Australia earthquakes WFS, `earthquakes:earthquakes_seven_days` (GeoJSON) | none | 30 min | 48 | CC BY 4.0. One request a run. Keeps quakes GA locates in Australia with magnitude ≥ 2.5 or felt reports. |
| `warnings.mjs` | BoM weather warnings (CAP-AU `*.cap.xml` on `ftp://ftp.bom.gov.au/anon/gen/fwo/`): severe weather, severe thunderstorm, heatwave, fire weather, marine wind, tropical cyclone | none | 15 min | ~100–300 (96 listings + changed files only; at most 60 files a run) | Public anonymous FTP, © Bureau of Meteorology, attribution. Floods stay in `roads.mjs`. Areas placed from `scripts/lib/bom-areas.json` (made once by `node scripts/bom-areas.mjs` from the Bureau's spatial data, `anon/home/adfd/spatial/`). |
| `beaches.mjs` | Beachwatch NSW API, `https://api.beachwatch.nsw.gov.au/public/sites/geojson` (Swagger at `/swagger/`) | none | 3 hours | 8 | CC BY (DCCEEW NSW). One request a run. Forecast issued daily, samples weekly. |
| `air.mjs` | NSW, QLD, ACT air quality | none | 60 min | ~100 | Hourly averages. |
| `translate.mjs` | Translation provider (see below) | one of the keys | 30 min | only new titles | `TRANSLATE_BUDGET` caps characters a run. |
| `stats.mjs`, `areas.mjs` | State crime statistics, ABS boundaries | none | daily | a few | Published quarterly. |
| `places.mjs` | OpenStreetMap Overpass (police stations) | none | weekly | 1 | |
| `localities.mjs` | ABS ASGS 2021 Suburbs and Localities (SAL), ArcGIS REST `geo.abs.gov.au/arcgis/rest/services/ASGS2021/SAL/MapServer/0` | none | 30 days | 8 a run (~0.3 a day) | CC BY 4.0. Pages of 2,000, simplified shapes, only a centre kept. |
| `crashes.mjs`, `schools.mjs`, `cameras.mjs` | State open data | none | weekly | a few | Published yearly. |

## Quiet hours

Between 1am and 6am Sydney time (10pm/11pm to 3am/4am in Perth) `media.mjs`, `incidents.mjs` and `translate.mjs` wait four times their interval, and `roads.mjs` twice, except on Friday and Saturday nights. Emergencies, BoM warnings, quakes, hotspots and air never slow down. Rule and tests: `scripts/lib/schedule.mjs`, `tests/schedule.test.mjs`.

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
- `quakes.mjs`, `warnings.mjs` and `beaches.mjs` exit without writing when their source fails, so the previous file stays. `fetch.mjs` only takes the still-current items from `quakes.json` (last 7 days) and `warnings.json` (not past `expires`) into the Live list, so an old file never shows ended warnings. A single BoM file that fails to download keeps what it said last run.
- `update.mjs` carries on past a failed script; the file downloaded from the live site at the start of the run stays in place.

## The 15-minute timer

During the beta this is not set up: the data is updated whenever a change is pushed (every push runs the workflow), or by hand from the Actions tab (Run workflow). The Worker below is for the full launch.

`pages.yml` has no `schedule:` (GitHub's own cron fired only once for this repository anyway), so a Cloudflare Worker starts the workflow instead: `ops/trigger/`. It runs at :07, :22, :37 and :52, skips if a run is already queued or running, and asks GitHub to run `pages.yml` (workflow_dispatch). It has no public URL.

Set up once:
1. GitHub → Settings → Developer settings → Fine-grained tokens → new token. Resource owner: safemapaustralia. Only this repository. Permission: Actions → Read and write. Nothing else.
2. `cd ops/trigger && npx wrangler login && npx wrangler secret put GH_TOKEN` (paste the token), then `npx wrangler deploy`.
3. Check: Cloudflare dashboard → Workers → safemap-trigger → Logs, and new `workflow_dispatch` runs in the Actions tab.

Renew the token before it expires (the Worker logs `dispatch failed: HTTP 401` when it has).

## File shapes for the hazard sources

Earthquakes and weather warnings are Live items: `quakes.mjs` and `warnings.mjs` write their own files, and `fetch.mjs` adds the current ones to `live` in `news.json` (with a `status` entry `{ name, live: true, ok, count, updated }`), so the Live tab shows them as it shows the state emergency feeds.

`data/quakes.json` `{ updated, status, items }`, each item:

```json
{ "state": "WA", "source": "Geoscience Australia", "title": "Magnitude 2.8 earthquake – 24 km N of Coolgardie, WA",
  "kind": "Earthquake", "level": "advice", "status": "", "place": "Coolgardie", "at": [-30.7373, 121.207],
  "date": "2026-12-07T23:58:21.842Z", "link": "https://earthquakes.ga.gov.au/event/ga2026yfvkke", "mag": 2.8, "depth": 4, "felt": 72 }
```

`level` by magnitude (no agency issues earthquake warning levels; this only sorts them among other live items): below 5 `advice`, 5 to 5.9 `watch`, 6 and over `emergency`. `depth` in km, `felt` = felt reports.

`data/warnings.json` `{ updated, status, items, files }` (`files` is the download cache: file name → listing stamp and parsed items), each item:

```json
{ "state": "NSW", "source": "Bureau of Meteorology", "title": "Severe heatwave warning for New South Wales",
  "kind": "Severe Heatwave Warning", "level": "watch", "status": "", "place": "Northern Rivers, Hunter, … Districts",
  "at": [-33.091, 148.9931], "approx": true, "date": "2026-12-11T03:47:07.000Z", "until": "2026-12-12T03:47:07.000Z",
  "link": "https://www.bom.gov.au/weather-and-climate/warnings-and-alerts" }
```

One item per CAP `<info>` block. `at` is the middle of the warning's forecast districts, or the state's middle when no district is known; always `approx`. `level` from CAP severity: Extreme → `emergency`, Severe → `watch`, otherwise `advice`; the lowest marine warning (Strong Wind Warning) is `info`. `kind` names are translated in `public/lib/labels.js` (`KIND_WORDS`).

`data/beaches.json` (not shown on the site yet) `{ updated, source, link, items }`, each item:

```json
{ "name": "One Mile Beach", "at": [-32.7793, 152.1165], "forecast": "Unlikely", "grade": "Good", "date": "2026-12-05T00:00:00.000Z" }
```

- `forecast`: today's pollution forecast, `Unlikely` | `Possible` | `Likely`, or `null` where the site has none ("Forecast not available").
- `grade`: the latest Beachwatch result from water samples, `Good` | `Fair` | `Poor` | `Bad`, or `null`.
- `date`: when that sample was taken. The forecast is as of the file's `updated`.

`data/localities.json` (for the place search) `{ updated, source, fields: ["name","state","lat","lon"], items: [["Chermside","QLD",-27.385,153.0323], ...] }`: about 15,300 rows, sorted by name, ~600 KB (~200 KB gzipped). Look a name up case-insensitively on `name`; the same name in several states gives one row per state ("Richmond" NSW, SA, TAS, VIC). A bracket in a name means the name repeats within that state and names the council area: "Albion (Brisbane)", "Albion (Richmond)"; match on the part before " (" too. The point is inside the locality. Other Territories (Christmas Island, Norfolk Island, Jervis Bay) are left out.

`data/hotspots.json` points are `[lat, lon, powerMW, hoursAgo, state, seen]`: `hoursAgo` counts from `updated`, `seen` is the observation time in Unix seconds, so hours ago now = `(Date.now() / 1000 - seen) / 3600`.

Road and transit items in `roads.json` carry `until` (end of the active window, or a road event's planned end) when the feed gives one. `roads.mjs` leaves out alerts that are over (`scripts/lib/stale.mjs`): an ended window, and a cancelled trip whose title names its departure ("6:15pm route 741 ... cancelled") once that time is an hour past, in the state's time zone. A QLDTraffic event updated after its planned end is kept (it is still published as current). QLDTraffic also carries larger NSW Live Traffic events (council field "Nsw"); those are labelled NSW. A transit alert that started more than 120 days ago with no end is a permanent change and is left out. The Bureau's new website retired the old `/products/ID*.shtml` pages, so BoM items link to its warnings page. Items kept from a failed run go through the same check.

ACSC alerts are ordinary `media.json` items with `national: true`, `category: "cyber"`, `advisory: true` and `outlet: "Australian Cyber Security Centre"`.
