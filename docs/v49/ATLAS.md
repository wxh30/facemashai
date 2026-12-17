# Aesthetic Atlas 1

The shipped library contains 243 previously approved fictional adult identities and one presentation per ID. It has 470 WebP files including reveal derivatives. Of those identities 137 enter formal comparisons, 65 are reserved, and 41 are editorial. See [V4.8 casting records](../v48/CASTING.md). IDs index manifest.ts, visuals.ts, geometry.ts and aestheticData.ts. No changes to their original photographs.

The older contact sheets showed many similar studio headshots, few very short light cuts or strong graphic eye and lip combinations, and limited independent variation of presentation within a hairstyle. Clothing, lighting and scene would confound aesthetic judgments. Consequently the engine avoids naming a subculture or assigning any person a style identity.

## Local casting study

Generated eight sheets of nine fictional adult headshots. Bare cropped hair, platinum pixies, strong eyeliner with dark bobs, natural bobs, softer styling, dramatic curls, buzz cuts and muted creative color were casting directions. Compared results visually, including apparent age, eyes, framing, lighting, unnatural texture and lookalikes. Excluded source positions 21 and 71 for cross-view range above 1.5 standard deviations and 7, 11, 26, 32, 34, 36, 37, 42, 48 and 55 for visual redundancy or quality. Positions are zero based, row major, across sheets dce309a0, f1c1a3fb, 52e88cfa, be526331, 9af2a36d, ff81a552, 4acf7071, ffa95565. Same crop recipe as V4.8. No verified alternate identities. One visual reviewer, no inter-rater estimate.

The 60 accepted photos, 45 comparison and 15 reserved, are **local study material only**. The working copy at /workspace/local49 contains separate metadata, contact sheet and alignment in docs/v49 and its own simulation. These assets have no V4.9 publication exception. Provisional IDs 243–302 must use a fresh casting version if promoted, with frozen normalization and separate historical schedules. No dependency on these files in the shipped build.

## Measurement

Run python tools/aesthetics.py in the same isolated MediaPipe 0.10.21 environment as tools/geometry.py. Format aestheticData.ts with Biome. No new pretrained network, third-party photos or runtime inference. Only numeric observations are distributed. Brow clearance, chin width and eye length use landmarks. Local luminance contrast uses the 8th and 92nd percentiles around iris centers and mouth, with 20 added to the denominator to damp near-black patches. These measurements cannot establish makeup use. Shadows and lighting can produce the same readings.

In file order the five columns are chin span, brow clearance, eye length, eye contrast, lip contrast. The sixth is maximum cross-view range in original reference SD. Original vs flip correlations were .892, .969, .924, .998, .997. Resize correlations were .993, .996, .986, .992, .995. Average over three views, standardize on the original 72 discovery identities, clip to ±2 and divide by four. Above 1.5 range all five additions are neutralized. Reliability under image transformation cannot establish semantic accuracy. The neighborhood vector has 17 coordinates. Only chin and contrast participate in new verbal descriptions. Additional hair, gender, ethnicity, makeup and personality classifications were not inferred.
