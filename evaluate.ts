// Run with Node 24. Predictions are evaluated only on the 12 held-out identities.
import { select, replay, value, binary, type Vote } from "./engine.ts";
import { features } from "./visuals.ts";
import { reserve, casting } from "./manifest.ts";
import { replay as itemReplay } from "./legacy.ts";
const distance = (a: number[], b: number[]) =>
	a.reduce((s, x, k) => s + (x - b[k]) ** 2, 0);
for (const scenario of [
	"linear",
	"ideal point",
	"noisy",
	"conflict",
	"abstain",
	"unrelated",
]) {
	const correct = [0, 0, 0, 0];
	let total = 0;
	for (let seed = 1; seed <= 32; seed++) {
		let s = seed * 90557;
		function uniform() {
			s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
			return s / 4294967296;
		}
		const target = features[0].map(() => uniform() - 0.5);
		const utility = features.map((x, i) =>
			scenario === "unrelated"
				? uniform()
				: scenario === "ideal point"
					? -distance(x, target)
					: value(target, i),
		);
		const h: Vote[] = [];
		for (let t = 0; t < 20; t++) {
			const { pair } = select(seed, h);
			const [a, b] = pair;
			if (!casting.includes(a) || !casting.includes(b)) throw Error("leakage");
			let answer = Number(utility[b] > utility[a]);
			if (scenario === "noisy" && uniform() < 0.2) answer = 1 - answer;
			if (scenario === "conflict" && t >= 10) answer = 1 - answer;
			if (scenario === "abstain" || uniform() < 0.12) answer = t % 2 ? 2 : 3;
			h.push({ pair, answer, time: t });
		}
		const w = replay(h),
			item = itemReplay(h);
		const wins = h.filter(binary).map((e) => features[e.pair[e.answer]]);
		const center = target.map(
			(_, k) =>
				wins.reduce((sum, x) => sum + x[k], 0) / Math.max(1, wins.length),
		);
		const predict = (id: number) => [
			0,
			item[id] ?? 0,
			wins.length ? -distance(features[id], center) : 0,
			value(w, id),
		];
		for (const a of reserve)
			for (const b of reserve) {
				if (a >= b || utility[a] === utility[b]) continue;
				total++;
				const y = predict(b);
				predict(a).forEach((p, j) => {
					const margin = (p - y[j]) * (utility[a] - utility[b]);
					correct[j] += margin === 0 ? 0.5 : Number(margin > 0);
				});
			}
	}
	console.log(
		scenario,
		total,
		correct.map((n) => ((100 * n) / total).toFixed(1)).join(" "),
	);
}
