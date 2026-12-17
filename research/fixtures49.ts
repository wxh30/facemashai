import { studio } from "../manifest.ts";
import { aesthetics } from "../engine.ts";
import { fresh, edition, blank } from "../store.ts";
import { appearance, affinity } from "../reading.ts";
import { insights, signature } from "../identity.ts";
const kinds = [
	"understated",
	"alternative",
	"soft",
	"striking",
	"styling",
	"geometry",
	"combination",
	"modes",
	"balanced",
	"weak",
	"unresolved",
	"random",
	"sparse",
	"tentative",
	"editorial",
];
export function fixture(kind: string, seed: number) {
	const m = fresh();
	m.seed = seed;
	m.created = 1700000000000;
	let r = seed + 1000;
	const random = () =>
		(r = (Math.imul(1664525, r) + 1013904223) >>> 0) / 2 ** 32;
	function score(i: number) {
		const x = appearance[i],
			a = affinity[i];
		switch (kind) {
			case "understated":
				return -x[15] - x[16];
			case "alternative":
				return x[3] + x[15] + x[16] - x[1];
			case "soft":
				return x[1] - x[15] - x[16] - x[7];
			case "striking":
				return x[15] + x[16] + x[5];
			case "geometry":
				return x[6] - x[7] + 0.5 * x[8];
			case "balanced":
			case "modes":
				return Math.max(a[5], a[4]);
			case "combination":
			case "tentative":
				return a[seed % 12];
			default:
				return x[1] + x[0] * 0.4;
		}
	}
	for (let t = 0; t < 20; t++) {
		let { pair } = aesthetics.select(seed, m.events);
		if (kind === "balanced") {
			const strong = studio.filter((i) => affinity[i][4 + (t % 2)] >= 0.12);
			const other = studio.filter(
				(i) => Math.max(affinity[i][4], affinity[i][5]) <= 0,
			);
			pair = [strong[Math.floor(t / 2)], other[t]];
			if (t % 4 > 1) pair.reverse();
		}
		let answer = Number(score(pair[0]) < score(pair[1]));
		if (kind === "random" || (kind === "weak" && random() < 0.85))
			answer = Number(random() < 0.5);
		if (kind === "unresolved" && t >= 10) answer = 1 - answer;
		if (kind === "sparse" && t % 5 !== 0) answer = t % 2 ? 2 : 3;
		m.events.push({ pair, answer, time: t, model: 3 });
	}
	if (kind === "tentative") m.events[19].answer = 1 - m.events[19].answer;
	const e = edition(m.events);
	e.time = m.created;
	m.editions = [e];
	const s = signature(m, 0);
	return {
		state: { ...blank(), list: [m], page: "profile" },
		kind,
		seed,
		original: insights(e, m.events).length,
		patterns: s.patterns.length,
		report: s.report,
	};
}
if (import.meta.main) {
	const out = [];
	for (const kind of kinds) {
		let d;
		for (let seed = 1; seed <= 180; seed++) {
			d = fixture(kind, seed);
			if (
				kind === "combination"
					? d.report?.status === "combination" && !d.original
					: kind === "tentative"
						? d.report?.status === "tentative"
						: kind === "editorial"
							? !!d.report?.quip
							: kind === "unresolved"
								? d.report?.status === "unresolved"
								: true
			)
				break;
		}
		console.error(kind, d.seed, d.patterns, d.report.status, d.report.heading);
		out.push(d);
	}
	console.log(JSON.stringify(out));
}
