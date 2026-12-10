# Contributing

How the code is laid out, how to add things, and the rules every change follows.

## Setup

```sh
npm install
npm start            # http://localhost:4400, serves public/ and data/
npm run update       # refresh data/ once, with the same schedule as the live site
npm test             # unit and site tests (Vitest), about a second
npm run check        # syntax check of every script, then the tests
```

`npm start` doesn't fetch anything by itself, so a local server never spends the providers' quotas. `REFRESH=1 npm start` also runs `npm run update` every 15 minutes.

## How it fits together

```
scripts/*.mjs      one script per data source, each writes one file to data/
scripts/lib/       pure logic the scripts share (and the tests import)
scripts/update.mjs the schedule: which script runs when (local and on GitHub Actions)
scripts/build.mjs  public/ + data/ → dist/ for GitHub Pages, with per-page SEO tags
public/app.js      the whole front end: state, map, lists, detail view, pages
public/lib/        pure front-end helpers (no DOM, no app state), unit-tested
public/i18n.js     every piece of interface text, English and Chinese
public/style.css   all styles; tokens (colours, radius, shadow) at the top
server.mjs         local static server, same paths as the hosted site
tests/             Vitest tests
```

There is no framework and no bundler: the browser loads `public/app.js` as an ES module. Keep it that way unless a change really needs more.

## Rules for every change

- **Two languages, always.** Every visible string goes into both `en` and `zh-Hans` in `public/i18n.js`, with the same `{placeholders}`. `tests/i18n.test.mjs` fails otherwise. Write plainly, the way people talk.
- **No language mixing.** Chinese pages show Chinese, English pages show English. Agency free text (status lines, incident kinds) goes through the lookup tables in `public/lib/labels.js`; headlines are translated on the server (`scripts/translate.mjs`).
- **Respect every source.** Read only public feeds and open data, follow each provider's terms, keep headline + link for news (no article text, no images we don't have rights to), never use organisations' logos, never scrape sites that forbid it or use undocumented APIs.
- **Mind the quotas.** Before adding a feed or calling one more often, check its limit and add it to the table in [docs/data-sources.md](docs/data-sources.md). A failing source keeps its last good data; it must never empty the map or crash the run.
- **Fix the general rule.** A wrongly sorted headline means a rule is wrong: add the headline to `tests/classify.test.mjs`, then fix the words in `scripts/lib/classify.mjs`. No special cases for one story.
- **Comments in English**, saying why, not what.
- **Look at it.** UI changes get checked in a browser at 1440 and 390 wide, in English and Chinese: no console errors, no horizontal scroll.

## Adding things

### A data source

1. Write `scripts/<name>.mjs`: fetch with a timeout, check `res.ok`, write `data/<name>.json` with `updated` and `status`. If every request fails, exit non-zero without writing, so the last good file stays.
2. Add it to `JOBS` in `scripts/update.mjs` with an interval that fits how often the data changes and what the provider allows, and to `FILES` so the hosted run downloads the current file first.
3. Add a row to [docs/data-sources.md](docs/data-sources.md) and to the sources page (`renderSourcesPage` in `public/app.js`).
4. Load and show it in `public/app.js`; text goes into both languages.

### A section (tab)

1. Add it to `SECTIONS` at the top of `public/app.js` (accent colours) and a button in `public/index.html`.
2. Add the path to the route regex in `server.mjs`, to `SECTIONS` and `META` in `scripts/build.mjs` (title and description for search and link previews), and to the sitemap.
3. Add its hero text in both languages in `public/i18n.js`.

### A headline category

Add it to `CATS` in `scripts/lib/classify.mjs` (order matters: the first match wins), its colour `--c-<name>` in `style.css`, its name in both languages, and test cases.

## Tests

- `tests/classify.test.mjs`: headline filtering and categories, from real headlines that once went wrong.
- `tests/labels.test.mjs`: Chinese labels for agency text, distances.
- `tests/i18n.test.mjs`: both languages have the same keys and placeholders.
- `tests/translate.test.mjs`: which titles get translated into which language.
- `tests/site.test.mjs`: the server's routes, types and path safety; the build's pages, SEO tags, sitemap and icons.

Run related tests while working (`npx vitest run tests/classify.test.mjs`), and `npm run check` once before pushing. Browser checks (`npm run test:e2e`) need Playwright and a running server; run them for UI changes. `tests/e2e/smoke.mjs` loads every page in both languages; `tests/e2e/flows.mjs` clicks through what a visitor does and tries broken data, odd input and small screens (`npm run test:flows` runs it alone).

Page addresses: `/news/` and the other sections are English, `/zh/news/` and so on are Chinese. Use `urlFor(section)` in `app.js` for any new link or `history.pushState`, never a hard-coded path.

## Git

- Commit email is the GitHub noreply address; `.githooks/pre-push` blocks anything else (`git config core.hooksPath .githooks`).
- Small, focused commits with a plain message. `main` deploys straight to the live site, so run `npm run check` first.
- Note user-visible changes in [CHANGELOG.md](CHANGELOG.md).

## Visit counts

GoatCounter (https://safemapaustralia.goatcounter.com), no cookies. `public/lib/analytics.js` counts the page path only (no query string, no #fragment), and only after the visitor's first real tap, click, key or wheel; crawlers, AI agents, test browsers and UTC data-centre machines are never counted. `public/count.js` is a pinned copy of GoatCounter's script (same as PickMySubjects). Open the site with `#toggle-goatcounter` to stop counting your own browser (again to restart). Never send anything about a visitor or what they searched for.
