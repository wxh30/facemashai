# FaceMash AI V4.9 — Aesthetics

[Open the no-login sandbox](https://facemash-49-98029a4c31e97e91.whiggins1515.chatgpt.site/) · [Review, recording and study](docs/v49/) · [Before](docs/v49/before.jpg) · [After](docs/v49/combination.jpg)

Branch development/v4.9-aesthetics from 3cdb09a3390f388e2270ace23f46cfc7c845b6d9. Node 24 and npm ci, then npm run dev. Check with npm run typecheck, npm run lint, npm test, npm run build and sha256sum -c docs/references/SHA256SUMS. Serve dist locally on port 4173 for python browser.py and python explore_browser.py with Playwright and Chromium. These replace docs/v49 captures. Historical release notes below refer to earlier versions.

New casting-5 sessions use reading-1 in reading.ts via identity.ts, with the unchanged depth-1 pair fit and contour geometry. The atlas extends interpretation and explicit Explore feedback. main.ts leads with a personal reading, provides evidence and puts it into local Signature exports. store.ts retains schema 5. Prior sessions preserve their casting version, readings and coefficients through refinement. The original 243 identities remain the shipped set. Sixty extra local-only studio candidates are excluded from Git and the preview. See docs/v49/ATLAS.md.

No remote inference, tracking or cross-origin data import. Browser choices stay private. Anyone with the preview link can retrieve its bundled files. Noindex is advisory. Previous previews remain independent.

33 unit tests, both Chromium suites and 15 simulated result renders passed. One local 390 × 844 run loaded four portraits, 583436 resource bytes and a 308 ms load event. Median decode after load was 4.35 ms. Median seed 425 comparison transition measured 234.3 ms versus 235.1 ms on V4.8. Two Explore runs took 15.35 and 16.15 ms to the first sampled decoded image. The JavaScript bundle is 28.87 kB gzip. No physical iPhone measurements or real-user efficacy data.

---

# FaceMash AI V4.8 — The Universe

[Anonymous V4.8 sandbox](https://facemash-48-0a05e2a7a9caa0d9.whiggins1515.chatgpt.site/) · [Recording](docs/v48/discovery.mp4) · [Review and research](docs/v48/) · [Casting](docs/v48/CASTING.md)

Branch development/v4.8-the-universe from ceb97a514a08d823e50859729d8b1885ef5a04bc. Earlier sections describe their own releases. The separate static preview requests no indexing. It has a fresh origin and cannot read older preview storage. Anyone with its URL can retrieve the fictional portraits. No production change or merge.

## Source map and compatibility

- index.html, style.css and main.ts implement the local Vite app. The first twenty pairs, Snap, tile progress, reveal, profile, Signature, exports and optional ten-pair refinement retain their order. Entry and comparisons remain light. My Mashes offers direct per-Mash Explore and Saved access. Read Me remains an optional experiment.
- manifest.ts partitions the 243 entries. atlas.ts gives immutable IDs 104–242 by offset, source and quality. visuals.ts and geometry.ts supply depth-1. tools/geometry.py reruns extraction. The original 104 rows and all old files remain intact. 137 studio, 65 reserve, 41 editorial. Studio and editorial feed Explore, which excludes promotional, pending, formal and challenge exposures plus previously passed photos. Reserve is segregated across all normal browsing. Novelty is per Mash, with possible repeats across independent Mashes and editions.
- engine.ts adds universe for casting-4 with unchanged ridge fit and expanded selection and result pools. Casting-3 retains 72 and 32. legacy.ts and the v2 engine serve earlier histories. store.ts migrates schemas 1–4 to 5 in facemash-v3. Old bookmarks and passes survive. Casting-3 stays pinned during refinement. The previous v2 to v3 upgrade still leads to casting-3. The V4.7 seed 425 regression reproduces every pair and result 46. Do not downgrade schema 5 in place.
- explore.ts stores per-Mash version 1 feedback keyed by photo, a pinned frontier, a passed list, backward offset and independent saves. One photo per identity for now. Feedback is optional and reversible. Positive and negative examples locally increase or decrease similar-photo rank. No synthetic pairs. Refining replaces the underlying latest prediction for future browsing, while feedback remains local to that Mash. No synchronization, tracking or dwell signal. The static host can see ordinary image requests. Browser data can be lost when cleared. Exported PNGs and private research files require separate deletion.
- identity.ts supplies receipts and the indexed contour formula. main.ts draws a temporary ring for supported dimensions. No rarity tier or scientific population estimate. No social backend or generated romantic profiles. See docs/SIGNATURE.md.
- research/ is offline and excluded from dist. No founder responses, raw source sheets, credentials or generated site archives belong in Git. Optional founder file generation was smoke-tested. No human judgments collected.

## Verification

28 Node tests, typecheck, lint, Vite build and both reference hashes passed. Both browser suites passed in disposable Chromium contexts including all 134 eligible Explore photos in one fixture. The published URL returned HTTP 200 anonymously and completed 20 picks, Signature preview, feedback and advancement. Mobile emulation covers touch and small screens. Native iOS Safari, OS sharing, device memory pressure and long-term retention remain unverified.

Portrait directory size including filesystem directory entries rose from 13.13 to 22.57 MB. Production JS 22.79 kB gzip. One 390 × 844 loopback Chromium entry load 219 ms, four portrait resources and roughly 566 kB total resource transfer excluding document. New full-size decode after load median 4.2 ms over 20 photos. Seed 425 median click to incoming comparison over 19 transitions rose from 221 to 232 ms and synchronous handler from 1.4 to 2.3 ms. Two 12-step Explore runs had median click to first sampled decoded image 12.65 and 7.2 ms, maximum 21.1 ms, excluding motion. The app holds at most 14 prepared image references and warms one Explore successor. Browser cache, DOM and GPU allocations are separate. These single-machine samples cannot predict mobile network performance.

---

## Historical V4.7 — Signature

[Open the no-login preview](https://facemash-47-0fce69167ecaaecd.whiggins1515.chatgpt.site/) · [Recording](docs/v47/discovery.mp4) · [Screens](docs/v47/) · [Research and release gate](docs/SIGNATURE.md)

Branch `development/v4.7-signature` continues 180cf8a. V4.5 led into story but split the interpretation across pages. V4.6 promoted Explore before and inside the profile. V4.7 gives the reveal one primary route, **See my discovery**. The saved portrait, pattern evidence, Signature and supporting pairs now belong to one edition. Explore and Read Me come after the result. Tap a collection portrait to open it or Resume to continue a pending session. Destructive actions still require confirmation.

## Implementation

- main.ts renders a single result, maps older story saves to that result and restores the return position from Explore during the session. Reload reopens the correct edition at the top. Opening an archived edition preserves the active session. Refinement and browsing use the intended latest Mash. The artwork is also available to older editions. The two layout studies and motion notes are in DESIGN.md and MOTION.md under docs.
- identity.ts binds the existing contour function to the saved edition ID, version, coefficient vector and comparison prefix. The interpretation describes a supported pattern across halves when possible. It does not imply that a single feature caused a pick. Sparse, exploratory and empty histories retain art with qualified language. The artwork remains deterministic, independent of the research model. Classification and reference are null. Historical schemas and keys are unchanged. The old fingerprint export is now a 1080 × 1920 Signature, and the portrait export is preserved.
- research/signature.ts is a standalone synthetic experiment. It is absent from the production bundle. The sensitivity and false-positive checks failed to support public rarity labels. No population rarity, human accuracy or repeat engagement was established.
- No change to storage schema 4, game engine, visual features, original assets, Read Me predictions or finite Explore scheduler. No accounts, analytics, network inference or automatic sharing. A new preview origin starts empty. Anyone with the link can retrieve its bundled portraits.

## Navigation audit

Taps from a settled screen, excluding scroll and optional inspection. The V4.6 counts use its shortest available route.

| Journey | V4.6 | V4.7 |
|---|---:|---:|
| Reveal to patterns | 1 | 1 |
| Reveal to artwork | 2 | 1 by scrolling, 2 with jump |
| Collection to a completed Mash | 1 | 1 |
| Collection to archived edition | 1 | 1 |
| Latest discovery to refinement | 1 | 1 |
| Unfinished discovery to resume | 1 | 1 |
| Reveal to Explore | 1 | 2 |
| Completed analysis to Explore | 1 | 1 |

Most routes already took one tap. The change is in priority and wording. Explore deliberately costs one additional tap from the reveal. The former five reveal actions have become one primary and a share link, plus collection access. The longer scroll can still be noticeable with two patterns or expanded receipts. The founder should assess whether the second discovery is compelling, especially with sparse evidence.

## Checks

A fresh mobile Chromium session received HTTP 200 and noindex without signing in, finished all 20 rounds and opened the hosted Signature export preview.

Typecheck, lint, 25 Node tests, Vite build and both immutable PNG checks passed. The V4.6 Git archive matched all replay vectors and ordered pairs over 12 seeds through 30 choices and recommendations at 20 and 30. browser.py and explore_browser.py passed with synthetic sessions in Chromium. Tests include an inactive history, archived and current editions, two unfinished sessions, intended refinement, interrupted challenges, local bookmark persistence, exhaustion, image failure, reset and deletion. Archived portrait and Signature exports matched original PNG bytes. Browser request checks allowed only local origin and blob URLs. Simulation output matched a second run byte for byte. The mobile captures, comparison studies, desktop views and recording were visually inspected. Physical iPhone Safari, native share sheet and subjective consumer validation remain open.

---

# FaceMash AI V4.6 — Beyond the Reveal

[No-login sandbox](https://facemash-46-964578ab66375e2e.whiggins1515.chatgpt.site/) · [Recording](docs/v46/discovery.mp4) · [Review captures](docs/v46/) · [Roadmap](docs/PRODUCT.md)

Branch `development/v4.6-beyond-the-reveal` starts at V4.5 commit 71c0836. The model, geometry, library, portrait assets and selection engine remain unchanged. This sandbox has separate origin storage. Anyone with its URL can access the bundled assets. The noindex tag requests exclusion from search results.

## Consumer flow

The original twenty rounds lead to a complete reveal. Explore opens from there, the current completed profile or the active collection entry. Story, Patterns, Refine and Share are still available directly. My Mash returns to the profile. Saved opens a separate bookmark grid. Refine adds ten comparisons, whereas Explore never trains. An unfinished Mash retains its resume path. The artwork and Read Me are secondary profile disclosures.

In identity.ts, existing thresholds and counts are unchanged. Examples are distinct aligned winners ordered by the strength of the visual cue in the supported direction. The second pattern prefers unused examples. The main.ts receipt includes every relevant comparison, including exceptions. The same component serves story, historical evidence, full histories and prediction results.

## Explore and local storage

- explore.ts calls the edition’s original value function. V3 uses the current discovery IDs, V2 uses its original first 40 and V1 requires explicit refinement. Unknown representation combinations cannot browse. All 32 reserve identities, entry and intro portraits, both sides of recorded comparisons and challenges, pending pairs, prior editions and advanced portraits are ineligible.
- The deterministic order uses the saved score divided by the eligible score range, with a fallback divisor of one. A diversity bonus uses the minimum squared feature distance from the last three advanced portraits divided by two and capped at one. Its weight is 0.18, rising to 0.85 every fourth portrait. Equal scores follow library order. With no signal the order is exploratory. The collection ends without looping.
- store.ts schema 4 initializes empty passed and saved ID arrays per Mash for schemas 1–3. Next, Finish or an explicit skip advances the cursor. Reopening resumes the current photograph. Refinement and Read Me may shrink the remaining pool. Saves persist separately until removed, reset or deleted. No dwell data, preference feedback, analytics or uploads. The current edition, votes and challenge predictions remain frozen.
- main.ts decodes one full portrait, then preloads one successor within the bounded cache. Disconnected callbacks are ignored. Decode failure or timeout permits retry or skip. Saved uses lazy thumbnails and opens an individual full portrait. Local storage loss, browser clearing or switching origins prevents access to old saves.

## Verification

A clean mobile-sized browser opened the hosted sandbox with HTTP 200 and no login, confirmed noindex, completed 20 rounds, explored two portraits and retrieved one local bookmark after reload.

Typecheck, lint, 22 Node tests, production build, browser.py, explore_browser.py and the immutable PNG checks passed. The original browser suite completes discovery, refinement, Read Me, exports and historical navigation without Explore. The second fixture exercised 30 eligible portraits, tie and Neither receipts, a counterexample, double clicks, keyboard, failed loading, retry, save, removal, reload, exhaustion and reset. Captures cover 320 × 568 through 430 × 932 and 1440 × 900. The recording is a separate simulated touch run.

Compared the V4.5 engine archive against V4.6 across 12 seeds, 30 ordered pairs per seed and results at 20 and 30. All matched. A Chromium replay with seed 425 also matched all 20 pairs, 12 coefficients and portrait 46. On identical comparisons pairing IDs 0–19 with 20–39, opposing synthetic hair-lightness choices produced first six Explore IDs 82, 75, 81, 63, 70, 57 versus 73, 54, 66, 74, 80, 61. This checks responsiveness only. Return interest, human prediction accuracy, real iPhone Safari behavior and native sharing remain unverified.

---

# FaceMash AI V4.5 — Renaissance

[Open the no-login preview](https://facemash-45-eff5d398cc4d4553.whiggins1515.chatgpt.site/) · [Recorded journey](docs/v45/discovery.mp4) · [Screenshots and exports](docs/v45/)

Branch `development/v4.5-renaissance` continues V4.4 commit a3066729. No change to the 104 portraits, IDs, geometry, scoring, scheduling, historical vectors or fingerprints. Each preview has its own browser storage. The sandbox requests no indexing. Anyone with its URL can access the files. Choices remain on-device.

## Journey

See docs/DESIGN.md for two 390 × 844 studies and docs/MOTION.md for feedback timing. The landing diptych leads into the same adult confirmation. The question and equal edge-to-edge pair share a persistent shell. Progress marks answer from the selected side. The full-screen reveal leads to an optional story, with direct refinement, profile, sharing and collection access. Compact landscape now fits the portrait beside the caption. The original desktop composition remains.

In identity.ts, storyPicks uses only the selected edition’s event prefix. It samples the first, last and lower middle direct choices, using the closest remaining eligible round when a face repeats. It skips the result itself, ties and Neither. Up to three distinct examples appear chronologically. Sampling across time avoids choosing only portraits that resemble the result. Tap any round to see both faces and the recorded pick. The single optional pattern comes from the existing evidence filter across the full history. Weak evidence stays exploratory. Without direct picks the story omits examples and calls the result a sample.

main.ts uses the existing edition pointer for story, profile and exports. store.ts accepts the additional page in schema 3. Opening a story writes no new comparison. Archive and unfinished sessions omit refinement in the story. Sharing renders the selected edition’s full reveal image into a 1080 × 1920 PNG. Fingerprint and Read Me stay in the detailed profile.

## Verification

- Typecheck, Biome lint, all 17 Node tests, Vite production build, browser.py and both reference checksums passed. Chromium covered mobile sizes down to 320 × 568 and desktop 1440 × 900, reload, delayed and failed loads, skip, rotation, reduced motion, history, undo, abstentions, Read Me, export, reset and deletion. The recording uses simulated touch and a separate synthetic run.
- Compared directly against the V4.4 Git archive for eight seeds with mixed responses. All 30 pairs, results at 20 and 30, and ten Read Me predictions per seed matched. An independent Chromium run on both production builds with seed 425 and alternating left/right choices matched all 20 ordered pairs, 12 coefficients and portrait 46.
- On that loopback run, median synchronous click time across the first 19 rounds was 1.3 ms in V4.4 and 1.6 ms in V4.5. Median click to the first animation frame after pair replacement was 230.2 and 233.5 ms respectively. This single local comparison does not establish a speed change. The next answer remains locked during decoding and transition.
- A clean mobile-sized Chromium session reached the hosted site without login, received HTTP 200 and the noindex tag, recorded all 20 answers and opened the original pair from the story. A fixed 320 ms tap interval had timed out on the first attempt. Waiting for each decoded pair succeeded.
- Physical iPhone Safari, native share sheet and human preference for either design remain untested. A founder side-by-side trial is the next useful check. Separate origins prevent automatic carryover of previous sandbox saves.

---

# FaceMash AI V4.4 — Depth

[Play the no-login sandbox](https://facemash-44-015954d1200c352d.whiggins1515.chatgpt.site/) · [Validation and casting notes](docs/v44/README.md) · [Contact sheet](docs/v44/contact.jpg)

Branch `development/v4.4-depth` builds on V4.3 at 1f9c4a2. The older notes below describe those releases. This static preview requests no indexing. Anyone with the link can download the playable portraits. Choices stay in localStorage on the current origin. A separate sandbox starts empty and cannot access earlier sites’ saves.

## Implementation

- `manifest.ts` preserves IDs 0–51 and adds 52–103. Discovery uses 0–39 and 52–83. Recommendations use 40–51 and 84–103. Promotional imagery stays in the original discovery set.
- `visuals.ts` combines reviewed styling and brows with offline measurements from `geometry.ts`. Engine V3 in `engine.ts` fits 12 coefficients with neutral initialization, ridge penalty 2 and 24 deterministic logistic gradient steps. Ties get one fifth weight at target 0.5. Neither affects exposure alone. Replay reconstructs the fit after undo. The top unseen reserve score wins, including on refinement. Exact ties favor the first eligible ID. Fewer than five picks, a score range below 0.15 or opposing first/second half fits after ten direct picks yield exploratory wording. This heuristic can miss noise.
- Scheduling keeps the existing four phases, seeded variety, diagonal information estimate and exposure penalties. Rounds 6, 9, 12, 15 and 18 favor alternately similar styling or similar structure and brows while retaining overall contrast. These are soft preferences. Cached per-round scores and numeric identity keys keep pair search small. Read Me uses only discovery IDs and commits predictions before input. Its votes never train the model.
- `identity.ts` shows at most two patterns, with receipts. A difference of 0.30 or more, absolute weight at least 0.25, five direct comparisons, four distinct supporting pairs and 70% agreement are required. A second cue moving consistently with all supporting picks suppresses the observation. Expression is excluded from V3 and from historical profile copy. Associations can still reflect pose, styling or lighting.
- `store.ts` reads schemas 1–3 and retains the original V1/V2 vectors, receipts, results and fingerprint inputs. Old work continues with the previous scheduler, including the V1 pending challenge bridge in `legacy.ts`. Starting another refinement in `main.ts` upgrades to casting-3 and depth-1, replaying choices only for the new edition. Cross-version patterns are marked incomparable. `style.css` fits the entire portrait beside the caption on landscape desktops from 1000 × 600.
- The Vite app still has no runtime inference or account dependency. Development commands are in README.md. The validation notes cover synthetic trade-offs and remaining device checks.

---

# FaceMash AI V4.3 — Identity

[Play the no-login V4.3 sandbox](https://facemash-43-cc8e648d731933c1.whiggins1515.chatgpt.site/) · [Mobile review and PNG exports](docs/v43/)

Branch development/v4.3-identity continues V4.2 c8dd694 through e7c8b26, retaining the subsequent sandbox instructions. This separate sandbox uses the previously approved portrait files. Browser saves are origin-specific. V4.2 history remains on that host and does not transfer automatically to this one.

## Edition and navigation model

main.ts renders an edition from its original saved portrait, timestamp, vector and event prefix. The optional view ID in store.ts is a navigation bookmark within schema 2. It resolves against existing editions without duplicating results or replacing the active Mash. No migration or new preference storage is required. Open a saved edition to browse, or explicitly activate a discovery to continue it. Manage controls contain confirmed reset and deletion. Settings is also available before discovery. Refinement compares consecutive portrait IDs and exact stored vectors, with a separate message for incompatible versions.

Read Me uses the same scheduling and frozen predictions. An unfinished challenge resumes from the saved pair. The last result belongs to its Mash, not a particular historical edition. Only direct picks contribute to the denominator. No valid picks means no score or score export.

## Reading the profile

identity.ts uses the existing eight ordinal cues. Up to three associations appear for non-exploratory v2 editions. Require absolute weight at least 0.25, five direct comparisons differing in that cue, at least four distinct aligned pairs and at least 70% agreement with the saved weight direction. Suppress a cue when another cue always varies in one direction across aligned picks. Rank by absolute weight times square root of aligned count. Expand an observation to see all qualifying pairs, including counterexamples. These are descriptive heuristics. Confounding and selection effects remain. Legacy item weights do not support trait statements.

The same canvas function draws 48 closed contours for screen and export. Eight v2 cue weights or sixteen v1 item utilities occupy ordered angular sectors. Tanh bounds each signed weight. Cosine interpolation blends neighbours. The local value shifts radius, twist and wave phase continuously. Small squares track sector strength. The art is abstract and deterministic for the snapshot. Browser rasterization can vary.

## Sharing and validation

Preview-only rendering uses the approved logo, local fonts and highest available portrait. A deliberate action shares a PNG file where supported or downloads it locally. Portrait, fingerprint and Read Me files are 1080 × 1920. Enlarging a 500 × 756 source adds no photographic detail. No receipts or raw model values are embedded.

Typecheck, lint, all 13 unit tests, production build, both original hashes and Chromium browser.py passed. Compared 24 fixed histories directly with c8dd694. Scheduled pairs and 20/30-round result objects were identical. Seventeen kept the same recommendation after refinement and seven changed. This checks parity only. The browser test exercised discovery, interrupted challenges, zero eligible responses, refinement, old and inactive editions, byte-identical historical portrait export, reproducible fingerprint, legacy migration, reset and deletion. Review captures use synthetic histories. Physical iPhone Safari, native file sharing and cross-browser rendering remain unverified.

# FaceMash AI V4.2 — The Moment

Branch development/v4.2-the-moment starts at c088ee5. Main and the V4.1 site remain the comparison baseline. [Play the V4.2 sandbox](https://facemash-42-4d8ecb84537762ff.whiggins1515.chatgpt.site/) without signing in. The private Cloud preview uses a separate /v42/ path and storage key so preview choices do not affect the older preview.

Founder preference for subsequent FaceMash versions — provide a separate, randomized, no-login sandbox link with the approved bundled assets, request no indexing, verify anonymous access and retain earlier versions. Keep player choices on-device and keep previews separate from production releases.

Start with [motion notes](docs/MOTION.md), [mobile captures](docs/v42/) and [the recording](docs/v42/discovery.mp4). main.ts handles persistent comparison controls, bounded image decoding, reversible progress, final edition persistence and transition cleanup. style.css controls framing, the Snap, the travelling mark, the photographic aperture and staggered typography. Onboarding keeps adult confirmation and disclosure with less copy. The result now has a direct My Mashes exit. No library, model, recommendation, persistence format or dependency changes.

## V4.2 verification

- Completed the V4.1 browser discovery before changes. On V4.2, npm run typecheck, npm run lint, npm test (9 tests), npm run build and both reference checks passed. node evaluate.ts reproduced the results below. Compared the original and current engines over 24 seeded histories of 20 answers. Pair sequences and result objects matched exactly.
- browser.py exercises rapid duplicate clicks, stable question and pair geometry, tie, neither, undo, resume, twenty fragments, unseen portrait, skip, reload mid-animation, delayed decoding and exit, rotation, reduced-motion refinement, frozen predictions, sharing, independent histories, reset, deletion, missing portrait retry and legacy migration. Run against the built site at localhost port 4173 or set FACEMASH_TEST_URL. Captures write only to docs/v42.
- Reviewed Chromium at 320×568, 375×812, 390×844, 430×932, 844×390 and 1440×900. In one local touch simulation with screencast active, a MutationObserver measured a median 218.6 ms and maximum 219.9 ms from click dispatch through outgoing image removal across 19 ordinary transitions. This includes deliberate animation time. It does not measure INP or frame rate.
- WebKit was unavailable. Check real iPhone Safari, dynamic toolbar and notch insets, VoiceOver, physical haptics and constrained-network performance before launch. Screens and video use synthetic sessions only.

# FaceMash AI V4.1 — Recognition

Branch development/v4.1-recognition starts at V3 commit 76fe507. AGENTS.md and docs/DESIGN.md govern the identity. [Play V4.1](https://facemash-41-11145b27b03679ee.whiggins1515.chatgpt.site/). The V3 site remains separate. GitHub pushes do not deploy either site.

## Casting

[Contact sheet](docs/v41/contact.jpg) shows IDs 0–39 for discovery and the final two rows of 12 held-out portraits for reveals. Keep this review material out of the public app. The single set now contains 52 fictional adults. No original IDs, files or provenance changed. OpenAI ImageGen produced ten additional 1024×1536 sheets of four fictional women prompted at ages 28–40. Four similar-looking candidates were excluded in visual review. Identity separation is editorial, not biometric.

manifest.ts records the source generation ID prefix and zero-based quadrant in reading order. After trimming six pixels per edge, new portraits use 500×756 WebP in public/portraits/full and 400×605 gameplay derivatives in public/portraits. Original 0–15 use the original 500×756 files. These remain moderate resolution. Visual similarity, crop and eye-line variation are still possible.

## Engine and UI

- visuals.ts contains eight manually reviewed ordinal observations per ID scaled to −0.5, 0 or 0.5. They cover visible hair length, lightness, texture, fringe, copper tones, smile, face outline and brow fullness. These subjective cues emphasize styling. There are no inferred demographics, pixel backgrounds, lighting values, external embeddings or runtime services.
- engine.ts fits a neutral, ridge-regularized pairwise logistic model to recorded choices with 24 deterministic full-batch steps. Ridge strength is 2. Ties use a half target at 0.2 weight. Neither has no update. Replaying all events avoids incremental undo drift.
- select scores candidate pairs with a diagonal information approximation, predicted relevance, visual distance, recent identity counts, strong pair and immediate repetition penalties, and seeded jitter and side assignment. Five-round blocks shift emphasis from broad exploration to relevance, uncertainty and challenge. Read Me excludes its answers from training and saves each pending prediction before input.
- result filters by fictional identity and ranks reserved IDs by learned utility. The pool is never scheduled or promoted. Refinements can repeat a result. Novelty is per discovery, not across independent Mashes. Equal scores use manifest order. Without direct picks the first held-out portrait is a labeled sample. Fewer than five picks or score range below 0.15 triggers exploratory wording. These thresholds are heuristics.
- main.ts keeps the previous screens, controls, reveal timing and exports. It preloads one step ahead over possible responses with a 14-image reference cap, requests full results near completion, and waits for decoding with a deadline. Browser cache eviction is independent. style.css remains unchanged. Studio has been removed.
- store.ts keeps the facemash-v3 localStorage key, upgrading schema 1 to 2. Existing version 1 editions retain the exact 16 utilities, portrait and counts. Version 2 editions save eight weights, casting-2 and review-1. Pending pairs survive, undo restores recorded pair order, and legacy.ts completes in-progress legacy challenges using the old model. New predictions and refinements replay recorded comparisons with v2. No browser data is uploaded. Single-tab, origin-specific storage has no cross-device recovery.

## Validation

Node 24. npm run typecheck, npm run lint, npm test (9 tests), npm run build and sha256sum -c docs/references/SHA256SUMS passed. Local Chromium ran browser.py against the production output with FACEMASH_TEST_URL=http://127.0.0.1:4174. It exercised rapid input, undo, reload, 20 comparisons, unseen reveal, rotation, Read Me, export, reduced-motion refinement, independent creation, reset/delete, image failure and retry, and migration/refinement of a simulated old save. [Screens](docs/v41/) include 375, 390, 430 and desktop widths and sequential frames. V3 captures remain in docs/screens. Physical Safari and haptics remain unverified.

Run node evaluate.ts to repeat 32 fixed seeds per scenario. Each uses twenty scheduled comparisons from the 40 training portraits and all 66 pairs among the 12 reserved identities. Entries are percent correct over 2,112 pair decisions per row, with half credit for prediction ties. These pairs share identities and simulated users. They are not independent trials. The item baseline has no observations for held-out items. Similarity uses proximity to the centroid of directly selected portraits.

| Synthetic preference | Neutral | Item v1 | Similarity | V2 |
|---|---:|---:|---:|---:|
| Linear cue weights |50|50|66.9|84.4|
| Distance to ideal |50|50|69.8|80.5|
| 20% flipped choices |50|50|62.3|73.3|
| Reversed halfway |50|50|53.0|55.4|
| Only ties and neither |50|50|50|50|
| Independent random utilities |50|50|46.5|43.8|

Simulated preferences based on the same cues favor transfer. Inconsistent or unrelated preferences remove that advantage. The unrelated control fell below chance in this run. This is an implementation check, not evidence of real human prediction accuracy. The next useful validation is a consented comparison of recommendations against unseen alternatives with actual players.
