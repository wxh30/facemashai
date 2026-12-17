import { measured } from "./aestheticData.ts";
import { binary, type Vote } from "./engine.ts";
import { depth } from "./visuals.ts";
import type { Edition, insights } from "./identity.ts";

export const appearance = depth.map((row, i) => [
	...row,
	...measured[i].slice(0, 5).map((v) => (measured[i][5] > 1.5 ? 0 : v)),
]);
// A small fixed vocabulary. Both components must be visible on the same image.
export const motifs = [
	[
		"Short cuts, strong contrast",
		"short hair and pronounced contrast around the eyes",
		0,
		-1,
		15,
		1,
	],
	[
		"Light meets dark",
		"lighter hair and strong contrast around the eyes",
		1,
		1,
		15,
		1,
	],
	[
		"A quieter contrast",
		"lighter hair and softer contrast around the eyes",
		1,
		1,
		15,
		-1,
	],
	[
		"A dark frame",
		"dark hair and stronger contrast around the lips",
		1,
		-1,
		16,
		1,
	],
	[
		"A study in contrast",
		"strong contrast around both the eyes and lips",
		15,
		1,
		16,
		1,
	],
	["Soft definition", "low contrast around both eyes and lips", 15, -1, 16, -1],
	["A close frame", "short hair and a broader jaw", 0, -1, 7, 1],
	["Length and texture", "long hair with pronounced texture", 0, 1, 2, 1],
	["A longer silhouette", "long hair and a longer face outline", 0, 1, 6, 1],
	["A wider frame", "a broader jaw and a wider chin", 7, 1, 12, 1],
	["A tapered outline", "a narrower jaw and a narrower chin", 7, -1, 12, -1],
	[
		"A strong brow line",
		"fuller brows and pronounced contrast around the eyes",
		5,
		1,
		15,
		1,
	],
] as const;
export const affinity = appearance.map((row) =>
	motifs.map(([, , a, x, b, y]) => Math.min(row[a] * x, row[b] * y)),
);
type Patterns = ReturnType<typeof insights>;
type Status =
	"paired" | "combination" | "individual" | "tentative" | "unresolved";
export function interpret(e: Edition, history: Vote[], patterns: Patterns) {
	const direct = history.slice(0, e.count).filter(binary);
	const n = direct.length,
		side = direct.filter((v) => v.answer === 0).length;
	const half = Math.floor(n / 2);
	function report(
		status: Status,
		heading: string,
		reading: string,
		evidence: Vote[] = [],
		support: Vote[] = [],
		motif = -1,
	) {
		const strong = status === "combination" || status === "individual";
		const quip =
			strong &&
			support.length >= 8 &&
			support.length >= 0.85 * evidence.length &&
			(e.portrait + evidence.length + support.length) % 4 === 0
				? "Apparently, instinct keeps a shortlist."
				: "";
		return {
			version: "reading-1",
			status,
			heading,
			reading,
			evidence,
			support,
			exceptions: evidence.filter((v) => !support.includes(v)),
			motif,
			quip,
			next:
				status === "combination"
					? "Ten more pairs can show whether this combination keeps catching your eye."
					: status === "individual"
						? "See whether that detail holds up across different faces."
						: "Ten more pairs vary styling and facial proportions. A clearer thread may emerge.",
		};
	}
	if (n < 5)
		return report(
			"unresolved",
			n ? "A few first impressions" : "No direct picks",
			n
				? `You made ${n} direct ${n === 1 ? "pick" : "picks"} across ${e.count} pairs. That leaves too little to describe a recurring look.`
				: "You didn’t pick a winner in any pair. The portrait is a sample and the lines show the starting shape.",
		);
	if (Math.min(side, n - side) < Math.ceil(n * 0.15))
		return report(
			"unresolved",
			"One side kept winning",
			`You chose the same side in ${Math.max(side, n - side)} of ${n} picks. It’s hard to separate position from appearance here.`,
		);
	// Independent descriptive check for opposite ends of the same two measurements.
	const ends = [4, 5].map((k) => {
		const evidence = direct.filter((v) => {
			const [a, b] = v.pair.map((i) => affinity[i][k]);
			return (
				Math.max(a, b) >= 0.12 &&
				Math.min(a, b) <= 0 &&
				v.pair.every(
					(i) =>
						Math.max(affinity[i][4], affinity[i][5]) < 0.12 ||
						affinity[i][k] >= 0.12,
				)
			);
		});
		const support = evidence.filter(
			(v) => affinity[v.pair[v.answer]][k] >= 0.12,
		);
		return { evidence, support };
	});
	if (
		ends.every(
			({ support, evidence }) =>
				new Set(support.map((v) => v.pair[v.answer])).size >= 6 &&
				support.length / evidence.length >= 0.9 &&
				[direct.slice(0, half), direct.slice(half)].every(
					(part) => part.filter((v) => support.includes(v)).length >= 2,
				),
		)
	) {
		const evidence = ends.flatMap((x) => x.evidence),
			support = ends.flatMap((x) => x.support);
		return report(
			"paired",
			"Two sides of contrast",
			`You returned to both ends of the scale. Contrast around eyes and lips was strong in ${ends[0].support.length} picks and soft in ${ends[1].support.length} others.`,
			evidence,
			support,
			12,
		);
	}
	const matches = motifs
		.map(([heading, label], k) => {
			const evidence = direct.filter((v) => {
				const [a, b] = v.pair.map((i) => affinity[i][k]);
				return (
					Math.max(a, b) >= 0.12 &&
					Math.min(a, b) <= 0 &&
					Math.abs(a - b) >= 0.24
				);
			});
			const support = evidence.filter(
				(v) => affinity[v.pair[v.answer]][k] >= 0.12,
			);
			const distinct = new Set(support.map((v) => v.pair[v.answer])).size;
			const repeats = [direct.slice(0, half), direct.slice(half)].every(
				(part) => {
					const hits = part.filter((v) => support.includes(v)).length;
					return (
						hits >= 3 &&
						hits >= 0.75 * part.filter((v) => evidence.includes(v)).length
					);
				},
			);
			return {
				heading,
				label,
				k,
				evidence,
				support,
				distinct,
				repeats,
				margin: 2 * support.length - evidence.length,
			};
		})
		.sort((a, b) => b.margin - a.margin || b.support.length - a.support.length);
	const best = matches.find(
		(x) =>
			x.repeats &&
			x.distinct >= 7 &&
			x.margin >= 8 &&
			x.support.length >= 0.85 * x.evidence.length,
	);
	if (best && n >= 12 && !e.exploratory) {
		const { heading, label, evidence, support, k } = best;
		return report(
			"combination",
			heading,
			`From early picks to late ones, you kept pairing ${label}.`,
			evidence,
			support,
			k,
		);
	}
	if (patterns.length) {
		const o = patterns[0];
		const second = patterns[1];
		if (second)
			return report(
				"individual",
				"Two recurring details",
				`Two details kept catching your eye — ${o.label} and ${second.label}. Each came up in both halves of your picks.`,
				o.evidence,
				o.support,
			);
		const across = (
			[
				[0, "short cuts", "long hair"],
				[1, "dark hair", "light hair"],
				[2, "smooth hair", "highly textured hair"],
			] as const
		).find(
			([k]) =>
				k !== o.axis &&
				[-1, 1].every(
					(sign) =>
						new Set(
							o.support
								.filter((v) => depth[v.pair[v.answer]][k] * sign > 0.3)
								.map((v) => v.pair[v.answer]),
						).size >= 2,
				),
		);
		return report(
			"individual",
			across ? "One thread, different looks" : "From first picks to last",
			across
				? `You kept choosing ${o.label}. That held across portraits with ${across[1]} and others with ${across[2]}.`
				: `You came back to ${o.label} in both halves of this edition, across different faces.`,
			o.evidence,
			o.support,
		);
	}
	const tentative = matches.find(
		(x) => x.repeats && x.distinct >= 6 && x.margin >= 6,
	);
	if (tentative && !e.exploratory && n >= 12)
		return report(
			"tentative",
			"A possible pairing",
			`Several picks paired ${tentative.label}. There’s only early evidence for that combination.`,
			tentative.evidence,
			tentative.support,
			tentative.k,
		);
	const ties = history.filter((v) => v.answer === 2).length;
	if (n < 12)
		return report(
			"unresolved",
			"A partial picture",
			`You made ${n} direct picks and called ${ties} pairs close. Too few clear contrasts repeated to describe a look.`,
		);
	const shifts = (
		[
			[0, "longer hair", "shorter hair"],
			[1, "lighter hair", "darker hair"],
			[2, "more texture", "smoother hair"],
			[7, "broader jaws", "more tapered jaws"],
		] as const
	)
		.map(([k, high, low]) => {
			const pairs = direct.filter(
				(v) => Math.abs(depth[v.pair[0]][k] - depth[v.pair[1]][k]) >= 0.3,
			);
			const split = [direct.slice(0, half), direct.slice(half)].map((part) =>
				part
					.filter((v) => pairs.includes(v))
					.reduce(
						(s, v) =>
							s +
							Math.sign(
								depth[v.pair[v.answer]][k] - depth[v.pair[1 - v.answer]][k],
							),
						0,
					),
			);
			return { pairs, split, high, low };
		})
		.find(
			(x) =>
				x.split[0] * x.split[1] < 0 && Math.min(...x.split.map(Math.abs)) >= 3,
		);
	if (shifts)
		return report(
			"unresolved",
			"A change of direction",
			`In clear contrasts, you picked ${shifts.split[0] > 0 ? shifts.high : shifts.low} more often early on and ${shifts.split[1] > 0 ? shifts.high : shifts.low} more often later. That split could be chance.`,
			shifts.pairs,
		);
	const different = direct.filter(
		(v) => Math.abs(depth[v.pair[0]][0] - depth[v.pair[1]][0]) > 0.5,
	);
	const shorter = different.filter(
		(v) => depth[v.pair[v.answer]][0] < 0,
	).length;
	if (shorter >= 2 && different.length - shorter >= 2)
		return report(
			"unresolved",
			"Both ends of the spectrum",
			`When short and long hair went head to head, short won ${shorter} times and long won ${different.length - shorter}. No reliable combination emerged across the other details.`,
			different,
		);
	return report(
		"unresolved",
		"An open question",
		`Your ${n} direct picks covered ${new Set(direct.map((v) => v.pair[v.answer])).size} different portraits. No measured look repeated clearly enough to explain those choices.`,
		direct,
	);
}

// Conservative descriptive screen for the original single-cue candidates.
// The sign tail is a filter, not an inferential p-value under adaptive exposure.
export function replicated(history: Vote[], patterns: Patterns) {
	const picks = history.filter(binary);
	const mid = Math.floor(picks.length / 2);
	const left = picks.filter((v) => !v.answer).length;
	if (Math.min(left, picks.length - left) < Math.ceil(0.15 * picks.length))
		return [];
	return patterns.filter((o) => {
		const n = o.evidence.length;
		let term = 2 ** -n,
			tail = term;
		for (let k = 1; k <= n - o.hits; k++) {
			term *= (n - k + 1) / k;
			tail += term;
		}
		return (
			2 * tail <= 0.01 &&
			[picks.slice(0, mid), picks.slice(mid)].every((part) => {
				const wins = o.support.filter((v) => part.includes(v)).length;
				return (
					wins >= 3 &&
					wins >= 0.75 * o.evidence.filter((v) => part.includes(v)).length
				);
			})
		);
	});
}
