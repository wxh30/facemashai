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
