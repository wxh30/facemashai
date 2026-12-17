import { interpret, replicated } from "./reading.ts";
import { binary, type Vote } from "./engine.ts";
import type { Mash } from "./store.ts";
import { features as original, depth } from "./visuals.ts";
export type Edition = Mash["editions"][number];
export function snapshot(m: Mash, index = m.editions.length - 1) {
	const e = m.editions[index];
	return {
		e,
		index,
		history: m.events.slice(0, e.count),
		previous: m.editions[index - 1],
	};
}
export function change(a: Edition, b: Edition) {
	const same = a.portrait === b.portrait;
	const pattern =
		a.version !== b.version
			? "This edition uses a newer model, so the patterns aren’t directly comparable."
			: a.w.every((x, k) => x === b.w[k])
				? "Your recorded pattern stayed the same."
				: "Your recorded pattern shifted.";
	return { same, pattern };
}
export function tally(h: Vote[]) {
	const picks = h.filter(binary);
	return {
		eligible: picks.length,
		correct: picks.filter((e) => e.answer === e.prediction).length,
		ties: h.filter((e) => e.answer === 2).length,
		neither: h.filter((e) => e.answer === 3).length,
		complete: h.length === 10,
	};
}
const labels = [
	["shorter hair", "longer hair"],
	["darker hair", "lighter hair"],
	["smoother hair", "more textured hair"],
	["less fringe", "more fringe"],
	["fewer copper tones", "more copper tones"],
	["", ""],
	["a shorter face outline", "a longer face outline"],
	["finer brows", "fuller brows"],
];
export function insights(e: Edition, h: Vote[]) {
	const features = e.version === 3 ? depth : original;
	const names =
		e.version === 3
			? [
					...labels.slice(0, 5),
					labels[7],
					[
						"a shorter face relative to its width",
						"a longer face relative to its width",
					],
					["a more tapered jaw", "a broader jaw"],
					["closer-set eyes", "wider-set eyes"],
					["a narrower nose", "a wider nose"],
					["a shorter nose", "a longer nose"],
					["finer lips", "fuller lips"],
				]
			: labels;
	if (e.version === 1 || e.choices < 5 || e.exploratory) return [];
	const shown = new Set<number>();
	return e.w
		.flatMap((weight, k) => {
			if (e.version === 2 && k === 5) return [];
			if (Math.abs(weight) < 0.25) return [];
			const evidence = h
				.slice(0, e.count)
				.filter(
					(v) =>
						binary(v) &&
						Math.abs(features[v.pair[0]][k] - features[v.pair[1]][k]) >= 0.3,
				);
			const aligned = evidence.filter(
				(v) =>
					weight *
						(features[v.pair[v.answer]][k] -
							features[v.pair[1 - v.answer]][k]) >
					0,
			);
			const pairs = new Set(aligned.map((v) => [...v.pair].sort().join("/")));
			if (
				evidence.length < 5 ||
				pairs.size < 4 ||
				aligned.length / evidence.length < 0.7
			)
				return [];
			// Suppress cues always bundled with the same other change.
			if (
				features[0].some(
					(_, j) =>
						j !== k &&
						Math.abs(
							aligned.reduce(
								(s, v) =>
									s +
									Math.sign(
										features[v.pair[v.answer]][j] -
											features[v.pair[1 - v.answer]][j],
									),
								0,
							),
						) === aligned.length,
				)
			)
				return [];
			return [
				{
					axis: k,
					label: names[k][Number(weight > 0)],
					hits: aligned.length,
					support: aligned,
					examples: [...new Set(aligned.map((v) => v.pair[v.answer]))].sort(
						(a, b) => Math.sign(weight) * (features[b][k] - features[a][k]),
					),
					evidence,
					strength: Math.abs(weight) * Math.sqrt(aligned.length),
				},
			];
		})
		.sort((a, b) => b.strength - a.strength)
		.slice(0, 2)
		.map((o) => {
			const examples = o.examples
				.sort((a, b) => Number(shown.has(a)) - Number(shown.has(b)))
				.slice(0, 3);
			for (const id of examples) shown.add(id);
			return { ...o, examples };
		});
}

// A family of 48 closed contours. Each sector blends its neighbours smoothly.
export function point(w: number[], t: number, u: number) {
	const n = w.length,
		tau = 2 * Math.PI,
		phase = t * n;
	const k = Math.floor(phase),
		mix = (1 - Math.cos(tau * (phase - k))) / 2;
	const a = Math.tanh(w[k % n]),
		b = Math.tanh(w[(k + 1) % n]);
	const v = a + (b - a) * mix;
	const curl = Math.sin(Math.PI * u);
	const angle = tau * t - Math.PI / 2 + 0.43 * (u - 0.5) + 0.27 * curl * v;
	const radius =
		0.135 +
		0.224 * u +
		0.074 * v +
		(0.042 + 0.045 * curl) * Math.cos(tau * phase + u * 3.4 + v * 2.8);
	return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}
export function fingerprint(
	ctx: CanvasRenderingContext2D,
	w: number[],
	size: number,
) {
	ctx.save();
	ctx.translate(size / 2, size / 2);
	ctx.scale(size, size);
	for (let i = 0; i < 48; i++) {
		ctx.beginPath();
		for (let j = 0; j <= 720; j++) {
			const [x, y] = point(w, j / 720, i / 47);
			ctx.lineTo(x, y);
		}
		ctx.closePath();
		ctx.strokeStyle = i % 9 === 0 ? "#a76a88" : i < 9 ? "#D6C8FF" : "#6B1E3A";
		ctx.globalAlpha = i % 9 === 0 ? 0.92 : 0.68;
		ctx.lineWidth = i % 9 === 0 ? 0.0025 : 0.0015;
		ctx.stroke();
	}
	ctx.globalAlpha = 1;
	w.forEach((weight, i) => {
		const [x, y] = point(w, i / w.length, 1);
		ctx.fillStyle = weight < 0 ? "#A76A88" : "#6B1E3A";
		const s = 0.009 + Math.abs(Math.tanh(weight)) * 0.01;
		ctx.fillRect(x - s / 2, y - s / 2, s, s);
	});
	ctx.restore();
}

// Sample the timeline, without cherry-picking faces that look like the result.
export function storyPicks(e: Edition, h: Vote[]) {
	const direct = h
		.slice(0, e.count)
		.flatMap((v, i) =>
			binary(v) ? [{ id: v.pair[v.answer], round: i + 1 }] : [],
		);
	const unique = new Set<number>();
	const selected: typeof direct = [];
	for (const target of [0, direct.length - 1, (direct.length - 1) / 2]) {
		const pick = direct
			.filter((p) => !unique.has(p.id) && p.id !== e.portrait)
			.sort(
				(a, b) =>
					Math.abs(a.round - (direct[Math.floor(target)]?.round ?? 0)) -
					Math.abs(b.round - (direct[Math.floor(target)]?.round ?? 0)),
			)[0];
		if (!pick) break;
		unique.add(pick.id);
		selected.push(pick);
	}
	return selected.sort((a, b) => a.round - b.round);
}

// Edition-bound descriptive reading. No population or reference-model inference.
export function signature(m: Mash, index: number) {
	const { e, history } = snapshot(m, index);
	const candidates = insights(e, history);
	const patterns =
		e.libraryVersion === "casting-5"
			? replicated(history, candidates)
			: candidates;
	const report =
		e.libraryVersion === "casting-5" ? interpret(e, history, patterns) : null;
	const early = e.exploratory || e.choices < 5;
	const heading = early
		? "Taking shape"
		: e.version === 1
			? "An early edition"
			: "Drawn from your choices";
	let reading =
		e.choices === 0
			? "With no direct picks, these curves show the starting shape."
			: early
				? "This edition holds a first impression. More comparisons may bring a pattern into focus."
				: e.version === 1
					? "The contours follow your original portrait choices."
					: "The curves combine your choices across the whole edition. No single detail stood out consistently.";
	if (patterns.length) {
		const o = patterns[0];
		const halfway = Math.floor(history.length / 2);
		const first = o.support.filter((v) => history.indexOf(v) < halfway).length;
		reading =
			first && first < o.hits
				? `One thread runs through both halves of this edition. You picked portraits with ${o.label} in ${first} early and ${o.hits - first} later comparisons where that detail differed clearly.`
				: `One detail in this edition was ${o.label}. Your picks leaned that way in ${o.hits} of ${o.evidence.length} comparisons with a clear difference.`;
	}
	return {
		mash: m.id,
		edition: e.id,
		version: e.version,
		representation: e.representation,
		art: "contours-1",
		reference: null,
		classification: null,
		report,
		heading: report?.heading ?? heading,
		reading: report?.reading ?? reading,
		patterns,
	};
}
