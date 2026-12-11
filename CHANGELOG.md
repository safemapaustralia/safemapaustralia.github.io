# Changelog

## Unreleased
- New Trains & buses tab (/transit/): cancellations, detours and stop closures, split out of Roads.
- Live: routine incidents folded under one button; satellite hotspots show 6 hours by default.
- Roads: serious-crash heat map off by default and only downloaded when switched on.
- Area safety: crime rates and recent incidents are two views; the ranking follows the map when zoomed in.
- News: video clips join the story they cover; multi-story bulletins are not placed on the map.
- Incident archive: one entry per story.
- Air quality works again.
- Each data feed runs on its own interval (runs.json), whatever triggers the workflow.
- Smoother pages: lighter background prefetch, batched redraws, map thumbnails drawn when idle.
- Phones: shorter top-bar labels, the open tab scrolls into view, a fade shows more tabs.
- Fixed: transit alerts without a route type were all labelled tram.

- Anonymous visit counts (GoatCounter, no cookies); crawlers and automated browsers are not counted.
- Train, tram, bus and ferry disruptions for NSW and VIC, ready to switch on with free keys (TFNSW_KEY, TRANSPORT_VIC_KEY).
- Data now updates on schedule again (the 15-minute schedule never ran).
- Chinese pages at /zh/ (/zh/news/, ...) with Chinese titles and descriptions; every page names its other-language twin.
- Faster: the page paints before the map engine and fonts arrive; Area safety and Schools data load in the background; map thumbnails are kept between visits.
- News that only names a city shows as a circle around the city, not a pin. Stories set overseas are left out.
- A broken or missing data file empties only its own section.
- Area safety: click the open suburb again, or press Escape, to close it.
- Fixed: stories disappeared once they left the outlet's feed.

## 0.9.0-beta.1 (2026-12-10)

First public beta.

- News, live emergencies, roads and transport, suburb safety and schools on one map, in English and Chinese.
- Sources page with every feed, its terms and its last update; About page with a contact form.
- Headlines translated on the server, so every browser shows them in the reader's language.
- Feeds read on a schedule that fits each provider's limits; a failing source keeps its last good data.
- Per-page titles, descriptions and share images for search and link previews.
