# V4.8 casting review

[Originals](contact0.jpg) · [104–183](contact104.jpg) · [184–242](contact184.jpg) · [Face Mesh alignment](landmarks.jpg)

243 fictional adult identities, one photograph each. 243 comparison/thumbnail WebPs plus 227 separate reveal files. The first 16 use the original at both sizes. The previous 104 identities, asset bytes and feature rows remain unchanged. No shared identity across presentations was verified. We deferred alternate photographs to avoid labeling similar faces as the same person.

## Acquisition and exclusions

Twenty original ImageGen 1024 × 1536 sheets of nine fictional adult women each. Studio groups hold hair, black clothing and backdrop broadly similar across faces, including close crops, grey bobs, curls, fringe, tied hair and copper waves. Editorial photographs cover bookshelves, seashore, streets, evening, conservatory, artists’ studios, autumn and architecture. Review considered eye alignment, age clarity, artifacts, skin texture, expression, framing and lookalikes across settings. Many subjects have similar expression and styling within a group. This was one visual pass plus measurement checks, with no independent identity audit. Some skin detail appears processed. No real-person source photographs, sensitive labels or public ratings.

Source prefixes in generation completion order

    a1f9fa08 ad36ddb1 a9633111 d6f99932 7013af47 d4854b11 8885b54f 9ac40785 c200b0bc f6e9ec5b
    80d074ff b4986d86 7a975fa0 60ca162e 0d6cad4d 3def1f58 06e9907c 30d3e761 06b94867 8363d007

Source index = 9 × sheet number + row-major cell, both zero based. Crops start at round(column × 1024 / 3) + 9, row × 512 + 11, width 324 height 490. Pillow WebP quality 95, 264 × 400 Lanczos thumbnail quality 86. Smaller than previous 500 × 756 reveals. Detail on high-density devices is limited. Only accepted crops ship. No upscaling of source files.

All 180 detected in original, flip and 350 × 529 resize. Rejected 37, 60, 81 and 129 for maximum cross-view range at least 1.5 candidate standard deviations on any raw ratio. Other visual exclusions for similar or redundant appearances across groups, coverage, occlusions and styling ambiguity

    4 7 25 30 33 35 39 44 53 54 56 58 61 62 63 66 67 70 71 82 83 86 92 96 97 105 116 126 127 128 131 134 138 142 149 155 178

139 accepted in order. Atlas index + 104 gives permanent ID. Each record binds source prefix, cell, pool, visually read ordinal row and maximum standardized range (spread, rounded). Rejected sources remain outside the repo. Re-running the screening statistic requires the source batch. Within studio sheets (source index + sheet number) divisible by three assigns the reserve. Future research-only photographs should stay outside the app manifest and public directory. Future alternate photos must share the parent identity, use distinct photo keys and be excluded by identity wherever the original is excluded. Current scheduler assumes one photograph per ID.

## Reviewed coverage

Ordinal low / middle / high counts from visuals.ts. Visible hair length may reflect an updo, lighting can affect apparent color, and brow readings are approximate. Copper is particularly coarse. Smile and face outline codes are unused by depth-1.

|Pool|Length|Lightness|Texture|Fringe|Copper|Brow|
|---|---|---|---|---|---|---|
|Original discovery|14/23/35|40/18/14|16/41/15|51/13/8|55/7/10|10/39/23|
|Added discovery|29/11/25|25/29/11|20/27/18|45/16/4|54/0/11|8/36/21|
|Added reserve|14/5/14|13/13/7|9/13/11|23/8/2|27/0/6|6/22/5|
|Editorial|5/24/12|23/11/7|6/15/20|36/3/2|38/0/3|3/33/5|

Run tools/geometry.py in a separate Python environment with mediapipe 0.10.21 and OpenCV, then format geometry.ts. The 72 original comparison identities still define center and scale. Across all 243 the original/flip correlations in script order were .94 .93 .84 .94 .94 .97 .98 .98. Original/resize correlations were .96–1.00. Eye spacing remains downweighted. No new axes. Reviewed alignment overlays. Absolute depth values at least .45 on jaw occurred in 10 of 65 added discovery photos versus 5 of 72 original discovery. Nose width reached that threshold in 22 of 41 editorial photographs versus zero of 65 added discovery. Camera distance, pose and generator effects could explain this shift. Treat editorial signals as photo-specific and never use them in formal fitting. A future matched-presentation study should test geometry attenuation. No anatomical ground truth or independent reviewer.
