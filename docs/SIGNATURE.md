# Signature research · V4.7

**Release decision C · Artwork and interpretation only.** Reference assumptions reversed the conclusion for a deliberately consistent preference. No defensible human frequency or robust model-relative tier emerged. The app never runs the outlier detector. Its curves depend only on the saved coefficients. A complex curve, a rarely recommended portrait and an unusual preference are three different things.

## Evidence and data suitability

Reviewed papers and dataset descriptions only. No participant files, external portraits or ratings were imported. Publication access does not grant product rights.

- [Germine et al., Current Biology (2015)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4629915/?report=classic) studied 547 identical and 214 same-sex nonidentical twin pairs from the Australian Twin Registry, with informed consent. Ratings of 200 faces showed substantial aggregate agreement alongside reproducible individual variation, attributed mainly to individual environments in this design. The comparison to group means used individual judgments. I did not verify an openly reusable rating matrix, matching FaceMash features, or permission for commercial use or redistribution. A twin cohort rating photographs cannot calibrate our adaptive choices.
- [Ibáñez-Berganza, Amico and Loreto (2019)](https://arxiv.org/pdf/1903.07526) used landmark-based manipulation of reference portraits. In the first experiment 95 adults sculpted preferred variants, with six returning for repeated trials. The authors report distinguishable regions and correlated dimensions. Individual geometry differs from our representation. Participants consented to the study. Data and analysis code are by request. No commercial or redistribution permission established. Limited starting portraits constrain transfer.
- [SCUT-FBP5500 paper](https://arxiv.org/pdf/1801.06345) and [publisher repository](https://github.com/HCIILAB/SCUT-FBP5500-Database-Release) describe 5,500 frontal photographs, 60 volunteers aged 18–27, 1–5 ratings and 86 landmarks. Images came largely from the internet. Subject consent for commercial reuse was not established. The terms limit use to noncommercial research. No permission for product redistribution established. [Lin et al., MetaFBP (2023)](https://arxiv.org/pdf/2311.13929) used individual labels in personalized tasks, adapting a predictor to a rater from a small support set and reporting improvements over meta-learning baselines. Availability of those individual records on suitable terms was not verified. Absolute ratings by young volunteers, different image provenance and missing matching styling cues limit transfer.
- [Todorov and Porter (2014), abstract](https://doi.org/10.1177/0956797614532474) report substantial variation in first impressions across images of the same person. This concerns social judgments, not direct validation of attraction. Treat a selected photo as one presentation, retain contradictory pairs and avoid causal claims.

## Inference choices

[Shah et al.](https://arxiv.org/pdf/1505.01462) analyze paired item estimation under models including Bradley–Terry and Thurstone. Error bounds depend on comparison structure. Our adaptive feature fits are different, but the result motivates matching exposure and round count. [Chen et al., PAL](https://arxiv.org/pdf/2406.08469) use ideal points and mixtures in a common latent space for heterogeneous comparison preferences and few-shot generalization. [Response Time Enhances Alignment with Heterogeneous Preferences](https://arxiv.org/pdf/2605.06987) discusses identification failures for pooled binary preferences under heterogeneous rewards and proposes additional data under a drift-diffusion model. These alignment studies motivate stress tests, not monitoring response times. No timing signal enters the app.

[Hierarchical logistic regression](https://mc-stan.org/docs/stan-users-guide/regression.html) could partially pool sparse individual histories with an independently estimated cohort prior. No suitable cohort exists here. Twenty choices and regularization can pull very different users toward zero. A common forecast panel tests whether differences matter for predicted choices despite correlated features.

A standardized distance treats dimensions independently. [Mahalanobis distance](https://scikit-learn.org/stable/auto_examples/covariance/plot_mahalanobis_distances.html) accounts for correlation but a small reference and highly redundant forecasts make inverse covariance fragile. A future comparison should use shrinkage and held-out evaluation. [Kernel density](https://scikit-learn.org/stable/modules/density.html) depends on bandwidth. [Mixtures](https://scikit-learn.org/stable/modules/mixture.html) allow multiple centers but require defensible component weights and count. Density rank is not the fraction of people with similar tastes. A single fitted vector can also hide several genuine modes within one person.

## Offline experiment

Run `node research/signature.ts` with Node 24. [All results](v47/simulation.txt) are counts from deterministic synthetic cases. Configuration model-check-1 runs 15 scenarios, 32 seeds each, at 10, 20, 30 and 50 adaptive rounds. Each of three reference groups uses 96 separate seeds. Their means are deliberately hypothetical. Centered adds independent uniform noise of ±0.7 to the fixed vector in the source, broad doubles that width and mixture reverses the center with probability 0.35. Reference answers follow logistic choice with four times the utility difference. Test scenarios include deterministic choices, a nearest-of-two-prototypes rule, alternating reversals, fixed side, abstention, random responses, 30% flips and a reversal after round 20.

Compare mean squared standardized displacement from reference means in 12 fitted coefficients and in 36 predicted margins (twice the predicted probability minus one), pairing the first 36 discovery IDs with the remaining 36. This is a common panel, not held-out accuracy. Each coordinate uses its reference variance with a numerical floor. Flag displacement above the in-sample 95th percentile at the same round count. The experimental gate additionally requires agreement across all three groups, 15 direct picks, at least 20% on each side and cosine similarity above 0.45 between the two direct-pick half fits on the panel. Cutoffs are engineering hypotheses. The side test can exclude legitimate users. The halves have different exposures, and neither this check nor a fixed-history bootstrap reconstructs uncertainty in the entire adaptive trajectory.

### Findings at 20 rounds

| Synthetic case | Raw centered | Panel centered | Panel broad | Panel mixture | Panel after gate |
|---|---:|---:|---:|---:|---:|
| Center preference | 0 | 0 | 0 | 0 | 0 |
| Opposite center | 32 | 32 | 32 | 0 | 0 |
| Mixed signs | 32 | 29 | 16 | 14 | 10 |
| Geometry only | 32 | 32 | 28 | 32 | 27 |
| Two modes | 8 | 2 | 0 | 0 | 0 |
| Random | 13 | 11 | 0 | 0 | 0 |
| Always left | 17 | 11 | 1 | 1 | 0 |

One random raw fit survived the full gate at 20. No random panel fit did in these runs. That does not bound the real false-positive rate tightly. All ties, all Neither, sparse and fixed-side histories abstained. At 50 rounds only 5 opposite-center cases passed the panel gate, while 32 geometry-only cases passed. A change after round 20 failed split stability at 30 and 50. The panel reduced some noisy flags but did not solve prior sensitivity. A distant fit can simply conflict with a styling-heavy prior. More answers need not increase distinctiveness.

## Next research

Separate library feature rarity, model-relative preference distance and empirical frequency in a defined cohort. A future portrait atlas could record landmark repeatability, pose, framing and feature neighborhoods independently of appeal. Consensus and specialization need voluntary judgments and exposure correction. Keep reference versions, uncertainty, cohort definition and original assessments immutable if released. Compare repeated-session prediction stability, leave-one-out influence, posterior predictive checks, small perturbations to priors and held-out participant calibration before reconsidering the gate. Founder judgments can test one person’s personalization only.

## V4.8 — Follow a detail

[Rendered example](v48/trace.jpg). Each supported observation carries its true coefficient index k. Selecting one rings point(w, k / w.length, 1), the existing outer square. At that parameter the interpolation weight on the next coefficient is zero. Neighbouring contours blend weights. This locates a contribution to the drawing and reports its observed fraction of clear contrasts. It cannot identify the cause of a choice. The same gates for direct evidence, conflicts and confounds apply. The overlay never enters the export or historical vector.

The larger common forecast panel did not reliably stabilize independent 20-choice sessions. Under the same underlying rule and two different pair schedules, mean agreement on 496 versus 2080 held-out pairs changed from .913 to .906 for shape, .873 to .885 for styling, .892 to .885 for mixed, and .849 to .827 for two modes. Random changed from .483 to .475. See [full simulations](v48/simulation.txt). Pairs share faces. These are repeatability diagnostics under simulation, without persistently sampled human raters. They do not estimate human reliability.

Keep the prior gate closed. The earlier studies above still supply no verified commercially usable cohort aligned with this task. No new participant dataset was licensed or used. A defensible next study would match exposure and presentation, measure repeat sessions, fit a partially pooled cohort model, propagate posterior uncertainty into held-out predictions and compare calibration across priors and independent participants. Until then the personal fractions and contour trace carry the interpretation.

## V4.9 Aesthetics

[Reading rules](v49/INTERPRETATION.md) and [controlled comparisons](v49/EXPERIMENTS.md). The additional measurements support separate observations. They do not change the saved 12-axis drawing. Only supported original axes can be traced. Previously saved editions retain original export content. The new artifact carries its descriptive sentence without identifiers, history or inferred rarity. The earlier reference gate stays closed. Visual occurrence in an atlas, model distance, and the frequency of a preference among people require different denominators. The random runs still produced false readings. No human cohort, independent calibration or stable population reference has been established.
