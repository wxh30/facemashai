# The Universe · review guide

[20 choices through Explore and Saved](discovery.mp4) · [Casting](CASTING.md) · [Simulation](simulation.txt)

| Review | V4.7 | V4.8 |
|---|---|---|
| First encounter | [Entry](../v47/entry390.jpg) | [Entry](entry390.jpg) · [Studio](early.jpg) · [Round nine](choice.jpg) |
| The Moment | [Reveal](../v47/reveal.jpg) | [Reveal](reveal.jpg) · [Desktop](desktop-reveal.jpg) |
| Discovery | [Profile](../v47/navigation.jpg) | [Profile](navigation.jpg) · [Receipts](patterns.jpg) · [Desktop](discovery1440.jpg) |
| Signature | [Static reading](../v47/signature-evidence.jpg) | [Trace](trace.jpg) · [Weak evidence](taking-shape.jpg) |
| Explore | [Portrait](../v47/explore390.jpg) | [Phone](explore390.jpg) · [Desktop](explore1440.jpg) · [Feedback](feedback.jpg) · [End](completion.jpg) |
| Return | [Collection](../v47/collection.jpg) | [Collection](collection.jpg) · [Saved](saved.jpg) · [Side by side](alongside.jpg) |
| Evolve | [Refinement](../v47/refinement.jpg) | [Refinement](refinement.jpg) · [Archive](historical.jpg) |

Contrasting synthetic histories, identical exposed pairs with opposite direct answers. The second comparison in this study negates the fitted vector for the reversed answers. Only the Explore route is evaluated.

![First history](light0.jpg) ![Second history](dark0.jpg)

## Research protocol

Run node research/universe.ts with Node 24. Config universe-1 has 24 deterministic seeds per scenario, 20 adaptive choices each. Compare casting-3 to casting-4 on the identical 496 held-out pair panel. Both use depth-1, the same ridge prior and selection objective. Enlarging the discovery pool changes the selected pairs. This comparison estimates their joint effect. Fixed histories have identical weights. The 2080-pair panel includes all 65 reserved faces, never used to fit. Pair agreement excludes target ties, giving half credit for predicted ties. All pairs reuse identities, so treating pairs as independent trials would understate uncertainty.

Shape, style and mixed functions are deliberately model-friendly, two modes uses a nonlinear maximum. Mixed answers are flipped at 20% or 42%, reversed after ten, or replaced by ties and Neither on alternate rounds. Random and fixed-left have no real target. Their agreement with the arbitrary mixed rule is a negative control. Expanded casting improves styling .823 → .873, shape .879 → .897 and mixed .842 → .868. Modes barely change .765 → .766. Weak declines .592 → .579. All conflicts were exploratory but only 45.8% of random histories were, so caution is especially important with inconsistent users. Retain the existing fit. No human accuracy claim.

Compare the same mixed first photo with negative, absent or positive feedback. The next ten mean squared feature distances from it were 1.625, 1.075 and .744. Pairwise diversity fell from 1.213 neutral to .940 positive. Five editorial slots on average in each condition. This is evidence of directional response with a narrowing cost. Long-run repeated feedback may concentrate further. The alternating editorial opportunity and every-fourth novelty boost are hypotheses for broader discovery. No claims about enjoyment, engagement or return rates.

## Reproduction and next independent checks

- Casting reviewer checks source mappings, contact sheets, cross-batch lookalikes and overlays. Re-annotate blind to recommendations and compare agreement before adding cues.
- Model engineer runs universe.ts and signature.ts independently of the UI. Preserve seeds and report negatives. An independent evaluator should freeze new identities and test interactions outside these cue functions before tuning.
- Science review separates published evidence, licensing, cohort validity and uncertainty. See ../SIGNATURE.md. No external data ingested.
- Optional founder-only workflow from repo root with python research/founder.py. Open the generated .private/founder.html locally. The standalone file embeds only comparison images, uses fixed ID order, and keeps responses in memory until explicit JSON export. Keep exports private outside source control. Each tuple is photo ID and positive 1, negative -1 or null for skip. Undo removes the last response. Never import responses as formal votes. A single observer and fixed order cannot calibrate a population.
- Serve dist on loopback port 4545 for research/transitions.py sample48, research/metrics48.py and research/record48.py. Linux Chromium, Playwright and ffmpeg required. Use a disposable workspace as captures overwrite review files. These use synthetic test state only.
