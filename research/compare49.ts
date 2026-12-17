// Paired deterministic lab. Frozen histories across candidates, no user data.
import { model, aesthetics, type Vote } from "../engine.ts";
import { studio, unseen } from "../manifest.ts";
import { depth } from "../visuals.ts";
import { ratios } from "../geometry.ts";
import { appearance, affinity } from "../reading.ts";
import { edition } from "../store.ts";
import { insights } from "../identity.ts";
import { interpret, replicated } from "../reading.ts";
const mean = (xs: number[]) => xs.reduce((x, y) => x + y, 0) / xs.length;
const gap = (a: number[], b: number[]) =>
	a.reduce((s, x, k) => s + (x - b[k]) ** 2, 0);
const centers = Array.from({ length: 14 }, (_, i) => studio[i * 7]);
const vectors = [
	depth,
	appearance,
	appearance.map((v, i) => [...v, ...affinity[i].map((x) => 0.6 * x)]),
	appearance.map((v) =>
		centers.map((i) => Math.exp(-gap(v, appearance[i]) / 2)),
	),
];
const models = vectors.map((v) => model(v, true, true, true));
const scenarios = [
	"linear",
	"style",
	"shape",
	"contrast",
	"interaction",
	"local",
	"modes",
	"weak",
	"noise",
	"conflict",
	"random",
	"left",
	"ties",
	"neither",
	"sparse",
	"change",
];
const scenariosOut = [];
for (const kind of scenarios) {
	const totals = new Map<string, number[][]>();
	for (let seed = 1; seed <= 12; seed++) {
		const truth = (i: number) => {
			const x = appearance[i],
				shape = x[6] - x[7] + 0.4 * x[9],
				style = x[1] + 0.6 * x[0];
			const similarity = (j: number) =>
				-gap(x, appearance[j]) + 0.5 * ratios[i][7];
			switch (kind) {
				case "style":
					return style;
				case "shape":
					return shape;
				case "interaction":
					return x[0] * x[7] - x[1] * x[2] + 0.2 * ratios[i][3];
				case "contrast":
					return x[15] + 0.7 * x[16];
				case "local":
					return similarity(seed);
				case "modes":
					return Math.max(similarity(seed), similarity(seed + 52));
				default:
					return style + shape;
			}
		};
		for (const adaptive of [true, false]) {
			let r = seed * 7841;
			const rand = () =>
				(r = (Math.imul(1664525, r) + 1013904223) >>> 0) / 2 ** 32;
			const h: Vote[] = [];
			for (let i = 0; i < 50; i++) {
				const pair = adaptive
					? aesthetics.select(seed, h).pair
					: [
							studio[(i * 2 + seed * 13) % studio.length],
							studio[(i * 2 + seed * 13 + 1) % studio.length],
						];
				let answer = Number(truth(pair[0]) < truth(pair[1]));
				if (
					(kind === "conflict" && i % 20 >= 10) ||
					(kind === "change" && i >= 20) ||
					(kind === "noise" && rand() < 0.2) ||
					(kind === "weak" && rand() < 0.42)
				)
					answer = 1 - answer;
				if (kind === "random") answer = Number(rand() < 0.5);
				if (kind === "left") answer = 0;
				if (kind === "ties") answer = 2;
				if (kind === "neither" || (kind === "sparse" && i % 7 !== 0))
					answer = 3;
				h.push({ answer, pair, time: i });
				if (![10, 20, 30, 50].includes(h.length)) continue;
				const actual = unseen.map(
					(j) => truth(j) * (kind === "change" && i >= 20 ? -1 : 1),
				);
				const e = edition(h),
					raw = insights(e, h),
					p = replicated(h, raw),
					s = interpret(e, h, p);
				const results = models.flatMap((m, k) => {
					const w = m.replay(h),
						scores = unseen.map((j) => m.value(w, j));
					const removed = m.replay(h.slice(1)),
						drop = unseen.map((j) => m.value(removed, j));
					const perturbed = unseen.map((j) =>
						w.reduce(
							(a, b, l) =>
								a + b * vectors[k][j][l] * (l === 15 || l === 16 ? 0.5 : 1),
							0,
						),
					);
					function agreement(x: number[], y: number[]) {
						let count = 0,
							total = 0;
						for (let a = 0; a < x.length; a++)
							for (let b = a + 1; b < x.length; b++) {
								const t = Math.sign(y[a] - y[b]);
								if (!t) continue;
								total++;
								count += (1 + t * Math.sign(x[a] - x[b])) / 2;
							}
						return total ? count / total : 0.5;
					}
					const best = actual[scores.indexOf(Math.max(...scores))];
					return [
						agreement(scores, actual),
						mean(actual.map((v) => Number(v <= best))),
						agreement(drop, scores),
						agreement(perturbed, scores),
					];
				});
				const key = [kind, adaptive ? "adaptive" : "fixed", i + 1].join(",");
				const data = totals.get(key) ?? [];
				data.push([
					...results,
					Number(raw.length > 0),
					Number(p.length > 0),
					Number(s.status === "combination"),
					Number(s.status === "paired"),
					Number(s.status === "tentative"),
					Number(!!s.quip),
				]);
				totals.set(key, data);
			}
		}
	}
	for (const [key, arr] of totals)
		scenariosOut.push(
			key +
				"," +
				arr[0].map((_, i) => mean(arr.map((x) => x[i])).toFixed(3)).join(","),
		);
	console.error(kind);
}
console.log(
	"scenario,schedule,n," +
		["base", "extended", "joint", "kernel"]
			.flatMap((k) =>
				["accuracy", "top", "stability", "attenuation"].map((m) => k + "_" + m),
			)
			.join(",") +
		",raw,individual,combo,paired,tentative,joke",
);
console.log(scenariosOut.join("\n"));
