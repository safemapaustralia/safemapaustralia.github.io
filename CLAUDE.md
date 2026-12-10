# Working on SafeMap Australia

Notes for AI coding agents (and anyone else). [CONTRIBUTING.md](CONTRIBUTING.md) is the guide to the code and the rules; read it first. This file adds how changes get checked and shipped.

- Every visible string in both languages (`public/i18n.js`, `en` and `zh-Hans`). No language mixing on a page.
- Pure logic goes in `scripts/lib/` or `public/lib/` with a test in `tests/`. `public/app.js` is the UI; don't grow it with logic that can be tested on its own.
- Before calling any API more often, or adding one, check its quota and update [docs/data-sources.md](docs/data-sources.md). Quotas have run out before.
- Never weaken source rules: public feeds and open data only, headline + link for news, no logos, no scraping of sites that forbid it, no undocumented APIs.
- Checks while working: the related test file. Before pushing, once: `npm run check`, then look at changed pages at 1440 and 390 wide in English and Chinese (`npm run test:e2e` with `npm start` running).
- `main` deploys to the live site. Commit email is the noreply address (`.githooks/pre-push` checks).
- Comments in English.
