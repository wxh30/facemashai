# FaceMash AI V3 development state

This snapshot captures the working browser prototype. Start with AGENTS.md and docs/DESIGN.md. The visual board guides the design. The original logo in public/brand/facemash-logo.png is authoritative. Run `sha256sum -c docs/references/SHA256SUMS` before and after edits.

## Architecture and source map

- **index.html** loads the TypeScript entry and stylesheet. Vite serves and bundles this client-only app. There is no backend, authentication, analytics or API key requirement.
- **main.ts** renders each view into the main element and handles navigation, keyboard input, voting, reveal timing, receipt presentation and canvas exports. Follow play → vote → cover → profile to trace a discovery session.
- **style.css** contains the local Fontsource font declarations, responsive layouts, progress tiles, reveal masks and reduced-motion rules. See docs/MOTION.md and docs/screens for the reviewed states.
- **manifest.ts** maps stable numeric IDs to 16 local WebP files in public/portraits. The four original sheets in generated_images document their source. See docs/PRODUCT.md before adding images or changing ID order.
- **engine.ts** replays ordered votes to compute regularized item utilities. Seeded pair selection balances exposure and relevance. Direct picks determine eligible results, ties supply weak evidence, and neither supplies no preference update. The fingerprint is an abstract rendering of weights. See docs/ENGINE.md.
- **store.ts** defines schema 1, creates independent Mashes and snapshots editions. main.ts reads and writes the facemash-v3 localStorage key. The pending pair and Read Me prediction survive reload. The model can be reconstructed from the recorded events.

## What works

Adult confirmation precedes a 20-comparison discovery. Undo restores the prior pair within a batch. The assembled mark leads into a full-screen reveal. Refinement adds ten comparisons to the same history and preserves previous editions. My Mashes supports separate discoveries, resume, reset and deletion. Settings can erase all local data.

Profiles expose actual counts and receipts. Read Me freezes the model for ten predictions and scores direct picks only. Users can preview and download portrait, fingerprint or score PNGs. Studio is a concept preview with no payments or generation.

## Limits and verification

- One small fictional adult portrait set means repeat appearances and 500×756 reveal resolution. Item scores cannot predict unseen identities, facial traits or distinct preference clusters. With zero direct picks the reveal is a sample.
- Saves are unencrypted and specific to the browser and origin. Changing hosts does not transfer them. No cross-device sync, multi-tab conflict handling or older schema migration is provided.
- Physical iPhone Safari behavior, haptics, assistive technology and real-world input latency remain unverified.
- README.md covers Node 24, npm ci, local serving and checks. package.json and package-lock.json define dependencies. test.ts covers model, storage and asset invariants. browser.py requires Python Playwright and Chromium, expects the app on port 4173 and overwrites review screenshots.
- GitHub contains the editable source. The separately published static Site has an additional noindex directive in its served HTML. A push here does not update that deployment. No build or deployment was run for this handoff.
