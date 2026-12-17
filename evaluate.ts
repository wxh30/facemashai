// Node 24. Same histories, same 66 held-out pairs for every predictor.
import { v2, replay, value, dot, binary, type Vote } from "./engine.ts";
import { features, depth } from "./visuals.ts";
import { ratios } from "./geometry.ts";
import { casting, reserve } from "./manifest.ts";
const common = reserve.filter((i) => i < 52);
console.log(
	"scenario | neutral | V2 | similarity | V3 | V3 top rank (12 / 32)",
);
for (const scenario of [
	"structure",
	"style",
	"mixed",
	"noisy",
	"weak",
	"two modes",
	"unrelated",
	"abstain",
	"omitted ratios",
	"conflict",
]) {
	const totals = [0, 0, 0, 0, 0, 0];
	const runs = 400;
	for (let seed = 1; seed <= runs; seed++) {
		let state = seed * 90557;
		function random() {
			state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
			return state / 4294967296;
		}
		const coeff = () => random() * 2 - 1;
		const shape = ratios[0].map(coeff),
			style = features[0].slice(0, 5).map(coeff);
		const a = Math.floor(random() * 40),
			b = Math.floor(random() * 40);
		const utility = features.map((x, i) => {
			const f = dot(shape, ratios[i]),
				s = dot(style, x);
			switch (scenario) {
				case "structure":
					return f;
				case "style":
					return s;
				case "omitted ratios":
					return ratios[i][3] * shape[3] + ratios[i][7] * shape[7];
				case "two modes":
					return -Math.min(
						...[a, b].map((j) =>
							x.reduce((sum, z, k) => sum + Math.abs(z - features[j][k]), 0),
						),
					);
				case "unrelated":
					return random();
				default:
					return f + s;
			}
		});
		const pool = casting.filter((i) => i < 40);
		const draw = () => pool.splice(Math.floor(random() * pool.length), 1)[0];
		const h: Vote[] = [];
		while (pool.length) {
			const pair = [draw(), draw()],
				diff = utility[pair[0]] - utility[pair[1]];
			const flip = scenario === "noisy" ? 0.25 : scenario === "weak" ? 0.45 : 0;
			let answer = Number(diff < 0);
			if (random() < flip || (scenario === "conflict" && h.length >= 10))
				answer = 1 - answer;
			if (scenario === "abstain")
				answer = random() < 0.2 ? 3 : Math.abs(diff) < 0.45 ? 2 : answer;
			h.push({ pair, answer, time: 0 });
		}
		const old = v2.replay(h),
			w = replay(h);
		const scores = reserve.map((i) => {
			const sim = (j: number) =>
				Math.exp(
					-depth[i].reduce((sum, x, k) => sum + (x - depth[j][k]) ** 2, 0),
				);
			return [
				0,
				v2.value(old, i),
				h
					.filter(binary)
					.reduce(
						(sum, v) => sum + sim(v.pair[v.answer]) - sim(v.pair[1 - v.answer]),
						0,
					),
				value(w, i),
			];
		});
		const hits = [0, 0, 0, 0];
		let pairs = 0;
		for (const [j, i] of common.entries())
			for (let l = 0; l < j; l++) {
				const diff = utility[i] - utility[common[l]];
				if (!diff) continue;
				pairs++;
				scores[j].forEach((s, k) => {
					hits[k] += (1 + Math.sign(diff * (s - scores[l][k]))) / 2;
				});
			}
		for (const [k, ids] of [common, reserve].entries()) {
			const best = Math.max(...ids.map((i) => value(w, i)));
			const tied = ids.filter((i) => value(w, i) === best);
			for (const i of tied)
				for (const j of reserve)
					if (i !== j)
						totals[4 + k] +=
							(1 + Math.sign(utility[i] - utility[j])) / 2 / 31 / tied.length;
		}
		// Normalize per run even when the target assigns identical utility.
		if (pairs === 0) throw Error("degenerate target");
		for (let k = 0; k < 4; k++) totals[k] += hits[k] / pairs;
	}
	console.log(
		scenario,
		totals.map((x) => ((100 * x) / runs).toFixed(1)).join(" "),
	);
}
