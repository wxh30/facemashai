// Offline only. These comparisons are simulated and never read browser histories.
import { select, replay, value, dot, binary, type Vote } from "../engine.ts";
import { casting } from "../manifest.ts";
import { depth } from "../visuals.ts";
export const config = {
	version: "model-check-1",
	sizes: [10, 20, 30, 50],
	reference: 96,
	trials: 32,
	tail: 0.95,
	minimum: 15,
	minSide: 0.2,
	cosine: 0.45,
};
const center = [1, 0.65, -0.5, -0.4, 0.35, 0.25, 0.25, -0.25, 0, 0.2, 0, 0.2];
const references = ["centered", "broad", "mixture"];
const scenarios = [
	"ordinary",
	"opposite",
	"combination",
	"style",
	"geometry",
	"two-modes",
	"contradictory",
	"random",
	"left",
	"right",
	"tie",
	"neither",
	"sparse",
	"noisy",
	"changed",
];
const pairs = casting.slice(0, 36).map((i, k) => [i, casting[k + 36]]);
export function probes(w: number[]) {
	return pairs.map(([i, j]) => Math.tanh((value(w, i) - value(w, j)) / 2));
}
export function stable(h: Vote[]) {
	const picks = h.filter(binary),
		n = picks.length,
		side = picks.filter((v) => v.answer === 0).length;
	if (n < config.minimum || Math.min(side, n - side) < n * config.minSide)
		return false;
	const mid = Math.floor(n / 2),
		a = probes(replay(picks.slice(0, mid))),
		b = probes(replay(picks.slice(mid)));
	return dot(a, b) > config.cosine * Math.sqrt(dot(a, a) * dot(b, b));
}
function sample(name: string, seed: number) {
	let state = Math.imul(seed, 2654435761) >>> 0;
	function rand() {
		state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
		return state / 2 ** 32;
	}
	const scale = name === "broad" ? 1.4 : 0.7,
		side = name === "mixture" && rand() < 0.35 ? -1 : 1;
	const w = center.map((x, i) => {
		if (references.includes(name)) return side * x + scale * (2 * rand() - 1);
		if ((name === "style" && i >= 5) || (name === "geometry" && i < 6))
			return 0;
		return (
			x *
			(name === "opposite" || (name === "combination" && i % 2 === 0) ? -1 : 1)
		);
	});
	const data: Vote[] = [];
	const modes = (i: number) =>
		-Math.min(
			...[0, 12].map((j) =>
				depth[i].reduce((s, x, k) => s + (x - depth[j][k]) ** 2, 0),
			),
		);
	const utility = (i: number) =>
		name === "two-modes" ? modes(i) : value(w, i);
	const snapshots = [];
	for (let k = 0; k < 50; k++) {
		const { pair } = select(seed, data);
		const diff = utility(pair[0]) - utility(pair[1]);
		let answer = Number(diff < 0);
		if (references.includes(name))
			answer = Number(rand() > 1 / (1 + Math.exp(-4 * diff)));
		if (name === "random") answer = Number(rand() < 0.5);
		if (name === "left") answer = 0;
		if (name === "right") answer = 1;
		if (name === "tie") answer = 2;
		if (name === "neither" || (name === "sparse" && k % 5 !== 0)) answer = 3;
		if (
			(name === "changed" && k >= 20) ||
			(name === "contradictory" && k % 2 === 1) ||
			(name === "noisy" && rand() < 0.3)
		)
			answer = 1 - answer;
		data.push({ pair, answer, time: k });
		if (config.sizes.includes(k + 1)) {
			const fit = replay(data);
			snapshots.push({ raw: fit, panel: probes(fit), pass: stable(data) });
		}
	}
	return snapshots;
}
export function detector(ref: number[][]) {
	const mean = ref[0].map(
		(_, k) => ref.reduce((s, x) => s + x[k], 0) / ref.length,
	);
	const variance = mean.map(
		(m, k) => ref.reduce((s, x) => s + (x[k] - m) ** 2, 0) / ref.length,
	);
	const distance = (x: number[]) =>
		x.reduce(
			(s, z, k) => s + (z - mean[k]) ** 2 / Math.max(variance[k], 1e-8),
			0,
		) / x.length;
	const cutoff = ref.map(distance).sort((a, b) => a - b)[
		Math.ceil(ref.length * config.tail) - 1
	];
	return (x: number[]) => distance(x) > cutoff;
}
export function experiment() {
	console.log(JSON.stringify(config));
	const sets = references.map((name) =>
		Array.from({ length: config.reference }, (_, i) => sample(name, 1000 + i)),
	);
	const models = config.sizes.map((_, k) =>
		sets.map((set) => ({
			raw: detector(set.map((x) => x[k].raw)),
			panel: detector(set.map((x) => x[k].panel)),
		})),
	);
	console.log(
		"scenario n stable raw_center panel_center panel_broad panel_mixture disagree gated_raw_all gated_panel_all",
	);
	for (const name of scenarios) {
		const group = Array.from({ length: config.trials }, (_, i) =>
			sample(name, i + 1),
		);
		config.sizes.forEach((n, k) => {
			const counts = Array(8).fill(0);
			for (const run of group) {
				const { raw, panel, pass } = run[k],
					r = models[k].map((m) => m.raw(raw)),
					p = models[k].map((m) => m.panel(panel));
				[
					pass,
					r[0],
					...p,
					p.some(Boolean) && !p.every(Boolean),
					pass && r.every(Boolean),
					pass && p.every(Boolean),
				].forEach((flag, i) => {
					counts[i] += Number(flag);
				});
			}
			console.log(name, n, ...counts);
		});
	}
}
if (import.meta.main) experiment();
