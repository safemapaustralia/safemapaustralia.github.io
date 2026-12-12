# Changelog

## Unreleased
- Dark mode: follows the device, with an Auto / Light / Dark button in the header; the map darkens too.
- My places: save any searched suburb with ☆; News, Live, Roads and Transit show what is near each one, red when a warning is in force within 20 km.
- Near me on Live, Roads and Transit. Detail panels for Australia-wide items drop the empty map.
- Wider list ("Expand list"): header in two short rows, as many columns as the screen fits, Area safety ranking in columns.
- Reading one story no longer shrinks the list: closing the detail returns the map to where it was.
- Chinese titles for earthquakes and BoM warnings.
- Live: earthquakes in and around Australia from Geoscience Australia (magnitude 2.5 and up, or felt).
- Live: Bureau of Meteorology weather warnings beyond floods: heatwave, severe weather, thunderstorm, fire weather, marine wind, tropical cyclone; placed at the middle of the warning's districts.
- News: ACSC cyber security alerts under Cyber, Australia-wide.
- Place search data for every suburb and locality in Australia (ABS), in localities.json.
- Trains & buses: cancelled trips leave the list an hour after their departure; alerts whose time is over are dropped.
- Live: NSW beach water (Beachwatch pollution forecast and grade) as a map layer and card; on by default November to March.
- Search finds every suburb and town in Australia, not only those with crime figures, and says so when nothing matches.
- Share links keep the filters, the open suburb and the map view; a Share button copies the link or opens the phone's share sheet.
- Active filters show by name, each removable, with Clear all. An empty list says what emptied it and offers the way back.
- Hovering or focusing a card lifts its pin, or the bubble it sits in, on the map.
- Live is grouped by warning level. News adds Rescue and Courts categories; fewer stories land in Other.
- The list follows the map from the first view, after a suburb is cleared, and after a detail closes; chip counts match the list.
- Old data shows its date ("Updated 11 Dec, 6:19 pm"); hotspot ages count from now, not from when the file was built.
- Feeds that only matter by day (news, translation, roads) slow down between 1am and 6am Sydney time; emergencies never do.
- Keyboard: Enter on a card moves into its detail, Escape returns to the card. Phones: Back closes an open detail.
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
