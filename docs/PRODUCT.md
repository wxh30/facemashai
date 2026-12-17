# V4.7 · Your taste has a signature

Finish the personal result before suggesting another activity. A Mash is the photographic recommendation. Signature translates this edition’s recorded preference vector into art. Patterns provide supporting and contrary examples. Rarity remains a research question. [Review the release gate](SIGNATURE.md).

## Product references

These are first-party descriptions, not independent performance tests.

- [MyType](https://mytype.fyi/about) describes selecting faces from groups and comparing personal picks to broader preferences. Keep the two-photo rhythm and require genuine data before making collective comparisons.
- [The Face Report](https://thefacereport.com/tools/find-your-type) describes six grids, adaptive replacements and a shareable result without signup. Retain direct access and sharing without scoring the person playing.
- [Krillion FAQ](https://krillion.io/faq) describes word/name frequency in a familiarity database for some questions and language-model assistance plus manual review for others. Its special answer can also reflect editorial appeal. Those baselines do not translate to the frequency of human preferences.
- [Tellingly](https://tellingly.com/) described voice stories when checked. I could not verify a prediction game there. [Paired](https://www.paired.com/) describes prompts and quizzes as conversation starters. Future Know My Type could invite a consensual guess followed by a comparison to a recorded pick. No relationship judgments.
- [Spotify Wrapped Archive](https://engineering.atspotify.com/2026/3/inside-the-archive-2025-wrapped) selects specific listening moments. FaceMash uses actual early and late picks and local templates, with optional pair review.

Future community distributions need voluntary participation, a defined reference cohort, sufficient independent participants, uncertainty, exposure correction and versioned assessment records. No consent for research is implied by playing. Keep the existing deferred roadmap below. Nothing here adds public rankings, real-person uploads or a social backend.

---

# V4.6 product and roadmap

The twenty-choice discovery is complete at the reveal. Explore offers a limited selection based on an existing edition. Saving is private bookmarking. Refinement takes ten more comparisons and creates another edition. No social or research data is gathered.

## Deferred work

- **Mash Rarity** would require a defined similarity measure, adequate consenting sample, reference population and uncertainty estimates. Portrait frequency cannot establish rarity. Uncommon preferences have no superior status.
- **Mash 10.0 and Hall of Fame** could reflect voluntary community preferences among fictional adults, with fair exposure, abuse resistance and transparent methods. No objective beauty rankings or real-person uploads. Comparisons and results stay nameless. Potential names for recurring community portraits remain separate.
- **Know My Type** could let friends predict recorded picks without inferring compatibility. No invitations or remote participation exist today.
- **Intelligence Lab and Type Lab** could evaluate competing models, founder judgments, simulated preferences, alternative representations and multiple preference modes. Any consumer contribution requires separate informed consent. A larger catalog and evidence from actual use would inform future Infinite Mash experiments.

---

> V3 baseline. See [DEVELOPMENT_STATE.md](../DEVELOPMENT_STATE.md) for V4.1 changes.

# Private discovery

The single available set contains 16 fictional adult women. It is a small photographic pilot. The adult confirmation is self-attested. The set selection conveys no information about user identity. Each left, right, tie or neither counts toward completion. Use arrow keys, T or N, or activate the labeled buttons. Undo is available inside the current batch. Refine adds ten rounds and an edition even when the portrait stays the same. Exit through My Mashes to resume or create an independent Mash. Reset replaces only the selected history. Delete removes it. Settings can erase the browser's whole collection after confirmation.

Profile counts are computed from the edition history. Read Me compares precommitted predictions with direct picks. Export requires preview and an explicit PNG download. Studio is an unavailable concept with hypothetical pricing. No external sharing, payment processing, research collection, accounts or custom generation occurs. Future research would require a separate opt-in, purpose, retention period and withdrawal mechanism.

## Portrait production and import

Four OpenAI ImageGen 1024×1536 sheets in generated_images were made for this project. Each contains four fictional adults prompted at ages 27–36, eye contact, neutral expression, warm taupe seamless studio lighting, black tops, natural texture and distinct styling. The sheets were visually reviewed and split in lexical filename order, row-major, trimming 6 px from each edge to avoid seams and encoding WebP quality 93. Each delivered portrait is 500×756. The board supplied no comparison pixels. High-density and desktop reveals can look soft.

Next obtain 150–300 individually reviewed portraits at 1500×2250 or higher with consistent eye lines, room for typography and comparable crops. Review adult appearance, artifacts, identity duplication and rights. Keep originals and provenance, place WebP derivatives under public/portraits, append stable sequential IDs in manifest.ts with actual dimensions and set, and never reorder existing IDs. Version the schema and migrate old snapshots before changing vector length. Update pilot counts, selector, validation and preloading strategy before scaling. Use a rolling decode window with candidate previews and separate full-size reveal assets. No demographic classification.

## V4.8 — The Universe

Discovery is complete after twenty choices. The Moment leads to one discovery with receipts, Signature and optional next steps. Returning visitors can go directly from a volume in My Mashes to Explore or Saved, including when another Mash is unfinished. Explore is finite and navigable both ways. Each save can be removed or compared with the first Mash. Tapping a selected type choice again clears that feedback. Skips, saves and time do not train a model. Formal editions change only through comparison rounds.

Explore v1 adds the sum of signed radial similarities exp(−squared feature distance / .9) divided by the square root of the rating count, clipped to ±.5, to the edition score scaled by its eligible range. This is a local heuristic for similarity to explicit photo feedback. A distance bonus to the nearest of the last three photos rises from .18 to .85 every fourth slot. Every second slot prioritizes editorial when available for casting-4. Other slots are open to either environment. Further effects, risks and synthetic evidence are in [the review](v48/README.md). No claim about return visits, identity preference across photographs or human prediction accuracy.

## V4.9 Aesthetics

Signature now opens the discovery reading. Visual Patterns follows with specific evidence, then receipts and optional refinement. Ten new pairs use the existing adaptive scheduler. The invitation explains what further choices might clarify. No promise of improvement. Explore uses the additional atlas cues only for explicit feedback distance, weighting old dimensions .8 and new dimensions .5. No new save or timing signal. For future collections scope every pool and norm to setId, bind the set to independent Mashes, version the atlas, independently validate coverage and let the user select a collection without an orientation question. Only the existing collection is available today.
