// Node 24. No consumer state or external data. Fixed simulations, version 1.
import { select, universe, replay, value, type Vote } from "../engine.ts";
import { depth } from "../visuals.ts";
import { reserve, unseen, editorial, studio } from "../manifest.ts";
import { sequence, react, advance } from "../explore.ts";
import { fresh, edition } from "../store.ts";
const seeds = 24;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const metrics = (a: number[][]) =>
	a[0].map((_, i) => +mean(a.map((x) => x[i])).toFixed(3));
const gap = (a: number, b: number) =>
	depth[a].reduce((s, x, k) => s + (x - depth[b][k]) ** 2, 0);
const panel = (ids: number[]) =>
	ids.flatMap((a, i) => ids.slice(i + 1).map((b) => [a, b]));
const small = panel(reserve),
	large = panel(unseen);
const truth = (id: number, kind: string) => {
	const [len, light, curl, , , brow, face, jaw, eyes, nose, , lip] = depth[id];
	const shape = face - jaw * 0.65 + eyes * 0.7 + lip * 0.4 - nose * 0.5;
	const style = light + len * 0.6 - curl * 0.45;
	return kind === "shape"
		? shape
		: kind === "style"
			? style
			: kind === "modes"
				? Math.max(style, shape)
				: style * 0.6 + shape + brow * 0.25;
};
function session(seed: number, kind: string, expanded: boolean) {
	const h: Vote[] = [];
	let r = seed;
	function rand() {
		r = (Math.imul(r, 1664525) + 1013904223) >>> 0;
		return r / 2 ** 32;
	}
	for (let i = 0; i < 20; i++) {
		const { pair } = (expanded ? universe.select : select)(seed, h);
		const d = truth(pair[0], kind) - truth(pair[1], kind);
		let answer = Number(d < 0);
		if (kind === "random") answer = Number(rand() < 0.5);
		if (kind === "left") answer = 0;
		if (
			(kind === "conflict" && i >= 10) ||
			(kind === "noise" && rand() < 0.2) ||
			(kind === "weak" && rand() < 0.42)
		)
			answer = 1 - answer;
		if (kind === "abstain" && i % 2 === 0) answer = i % 4 ? 2 : 3;
		h.push({ pair, answer, time: i, model: 3 });
	}
	return h;
}
function agreement(
	pairs: number[][],
	a: (i: number) => number,
	b: (i: number) => number,
) {
	return mean(
		pairs
			.filter(([i, j]) => b(i) !== b(j))
			.map(([i, j]) =>
				a(i) === a(j) ? 0.5 : Number(a(i) > a(j) === b(i) > b(j)),
			),
	);
}
console.log(
	"universe-1 seeds",
	seeds,
	"holdout pairs",
	small.length,
	large.length,
	"studio",
	studio.length,
);
console.log(
	"scenario | old fit, new fit (same holdout), new fit larger holdout | independent new-fit agreement small, large | expanded exploratory fraction",
);
const shifts: number[][] = [];
for (const kind of [
	"shape",
	"style",
	"mixed",
	"modes",
	"noise",
	"weak",
	"conflict",
	"abstain",
	"random",
	"left",
]) {
	const runs = [];
	for (let i = 0; i < seeds; i++) {
		const seed = 131 + i * 977;
		const h = session(seed, kind, true);
		const w = replay(h),
			old = replay(session(seed, kind, false)),
			repeat = replay(session(seed + 31, kind, true));
		const a = (id: number) => value(w, id),
			b = (id: number) => value(repeat, id),
			t = (id: number) => truth(id, kind);
		const e = universe.result(h);
		runs.push([
			agreement(small, (id) => value(old, id), t),
			agreement(small, a, t),
			agreement(large, a, t),
			agreement(small, a, b),
			agreement(large, a, b),
			Number(e.exploratory),
		]);
		if (kind === "mixed") {
			const m = fresh();
			m.events = h;
			m.editions = [edition(h)];
			const id = sequence(m, 1)[0];
			const row = [];
			for (const y of [-1, 0, 1] as const) {
				const copy = structuredClone(m);
				if (y) react(copy, id, y);
				advance(copy, id);
				const ids = sequence(copy, 10);
				row.push(
					mean(ids.map((j) => gap(id, j))),
					mean(panel(ids).map(([a, b]) => gap(a, b))),
					ids.filter((j) => editorial.includes(j)).length,
				);
			}
			shifts.push(row);
		}
	}
	console.log(kind, metrics(runs).join(" "));
}
console.log(
	"Mixed first photo negative / neutral / positive. Each triple = mean squared distance from first, pair diversity, editorial count (next ten)",
	metrics(shifts),
);
