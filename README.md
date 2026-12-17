# FaceMash AI V4.8 — The Universe

[Anonymous V4.8 sandbox](https://facemash-48-0a05e2a7a9caa0d9.whiggins1515.chatgpt.site/) · [Recording](docs/v48/discovery.mp4) · [Review and research](docs/v48/) · [Casting](docs/v48/CASTING.md)

Use Node 24, npm ci, npm run dev. The Vite client requires localhost or HTTPS for Web Crypto. No account or API keys. Run npm run typecheck, npm run lint, npm test, npm run build and sha256sum -c docs/references/SHA256SUMS. Serve with python -m http.server 4173 --bind 127.0.0.1 -d dist. In a second terminal run python browser.py and python explore_browser.py with Python Playwright and /usr/bin/chromium. The scripts replace review captures in docs/v48. Run node research/universe.ts for the offline study. Read DEVELOPMENT_STATE.md for schema compatibility and limits. The V4.7 material below is historical.

---

## Historical V4.7 — Signature

20 choices. Meet your Mash. Refine it forever.

Use Node 24 and npm. Run `npm ci`, then `npm run dev` and visit the printed localhost address. Use localhost or HTTPS for Web Crypto. Vite bundles TypeScript, custom CSS and Latin variable fonts into a static client. There are no API keys, analytics or server-side sessions.

Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` and `sha256sum -c docs/references/SHA256SUMS`. Serve the resulting build with `python -m http.server 4173 --bind 127.0.0.1 -d dist`. Open http://127.0.0.1:4173 or run `python browser.py` in a second terminal with Python Playwright and /usr/bin/chromium installed. The test uses a disposable browser context and rewrites docs/v47 with synthetic sessions. View entry390, choice, frame0–6, reveal, discovery390, revisit, continuation, profile-full, historical, refinement, collection and the three share PNGs there.

The Playfair Display and Inter font licenses are in docs/licenses. Reference PNGs stay at their specified paths. See DEVELOPMENT_STATE.md for the current model, evaluation and limits. The V3 notes in docs record the baseline.

[Play V4.7](https://facemash-47-0fce69167ecaaecd.whiggins1515.chatgpt.site/) · [See the full discovery and Signature recording](docs/v47/discovery.mp4)

Run `python explore_browser.py` against the same server to exercise pattern examples, receipts, Explore, failure recovery and local bookmarks. It runs `node explore-fixture.ts` to generate a synthetic history. Both scripts accept FACEMASH_TEST_URL. No personal data is required.

Read [Signature research](docs/SIGNATURE.md) and run `node research/signature.ts` to reproduce the offline synthetic reference tests. The public app displays no rarity tier. The simulation never reads stored Mashes.
