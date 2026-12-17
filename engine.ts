import { studio, unseen, casting, library, reserve } from "./manifest.ts";
import { features as original, depth } from "./visuals.ts";
import { binary, type Vote } from "./legacy.ts";
export { binary, type Vote };
export const dot = (a: number[], b: number[]) =>
	a.reduce((s, x, i) => s + x * b[i], 0);
export function model(
	features: number[][],
	modern: boolean,
	expanded = false,
	latest = false,
) {
	const candidatesForDiscovery = expanded
		? latest
			? studio
			: studio.filter((i) => i < 243)
		: casting;
	const value = (w: number[], i: number) => dot(w, features[i]);
	const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
	const difference = (a: number, b: number) =>
		features[a].map((x, k) => x - features[b][k]);

	// Ridge logistic MAP. The Hessian bound gives a stable step for any batch size.
	function replay(h: Vote[]) {
		const data = h
			.filter((e) => e.answer !== 3)
			.map(({ pair: [a, b], answer }) => ({
				x: difference(a, b),
				target: answer === 2 ? 0.5 : 1 - answer,
				mass: answer === 2 ? 0.2 : 1,
			}));
		const ridge = 2;
		const step =
			1 /
			(ridge + data.reduce((s, { x, mass }) => s + (mass * dot(x, x)) / 4, 0));
		let w = features[0].map(() => 0);
		for (let pass = 0; pass < 24; pass++) {
			const g = w.map((v) => -ridge * v);
			for (const { x, target, mass } of data) {
				const err = mass * (target - sigmoid(dot(w, x)));
				for (let k = 0; k < x.length; k++) g[k] += err * x[k];
			}
			w = w.map((v, i) => v + step * g[i]);
		}
		return w;
	}

	const identity = (id: number) => library[id].identityId;
	// One stable numeric index per fictional identity, independent of image path.
	const indices = new Map(
		[...new Set(library.map((p) => p.identityId))].map((id, i) => [id, i]),
	);
	const indexOf = library.map((p) => indices.get(p.identityId) ?? p.id);
	const key = (a: number, b: number) =>
		Math.min(indexOf[a], indexOf[b]) * library.length +
		Math.max(indexOf[a], indexOf[b]);
	function select(
		seed: number,
		h: Vote[],
		challenge: Vote[] | null = null,
		pool = modern ? candidatesForDiscovery : casting.filter((i) => i < 40),
		priorTests: Vote[] = [],
	) {
		const all = priorTests.concat(h, challenge ?? []);
		const last = all.at(-1)?.pair.map(identity) ?? [];
		const candidates = pool.filter(
			(i) => candidatesForDiscovery.includes(i) && !library[i].reserved,
		);
		if (new Set(candidates.map(identity)).size < 3)
			throw Error("Need three comparison identities");
		const w = replay(h),
			phase = Math.min(3, Math.floor(h.length / 5));
		const counts = new Map<string, number>(),
			pairs = new Set<number>();
		for (const {
			pair: [a, b],
		} of all.slice(-180))
			pairs.add(key(a, b));
		for (const i of all.slice(-20).flatMap((e) => e.pair))
			counts.set(identity(i), (counts.get(identity(i)) ?? 0) + 1);
		const precision = w.map(() => 2);
		for (const e of h) {
			if (e.answer === 3) continue;
			const dx = difference(e.pair[0], e.pair[1]);
			const p = sigmoid(dot(w, dx));
			dx.forEach((x, k) => {
				precision[k] += x * x * p * (1 - p) * (binary(e) ? 1 : 0.2);
			});
		}
		let state = (seed ^ Math.imul(all.length + 1, 0x9e3779b9)) >>> 0;
		function random() {
			state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
			return state / 4294967296;
		}
		let best = -Infinity,
			pair: number[] = [];
		const scores = library.map((p) => value(w, p.id));
		const recent = library.map((p) => counts.get(p.identityId) ?? 0);
		const probe = modern && !challenge && h.length >= 5 && h.length % 3 === 2;
		for (const [index, a] of candidates.entries())
			for (const b of candidates.slice(index + 1)) {
				if (identity(a) === identity(b)) continue;
				const u = scores[a],
					v = scores[b],
					p = sigmoid(u - v);
				let style = 0,
					shape = 0,
					uncertainty = 0;
				for (let k = 0; k < w.length; k++) {
					const delta = features[a][k] - features[b][k],
						sq = delta * delta;
					uncertainty += sq / precision[k];
					if (k < 5) style += sq;
					else shape += sq;
				}
				const gain = p * (1 - p) * uncertainty;
				const exposure = recent[a] + recent[b];
				// Alternate the group held broadly similar on occasional diagnostic pairs.
				const bonus = probe
					? 1.35 * Math.exp(-6 * (h.length % 2 ? style : shape))
					: 0;
				const rank =
					bonus +
					random() * 0.65 +
					gain * [3, 2, 5, 2][phase] +
					Math.min(1, style + shape) * 0.5 +
					(Math.tanh(u) + Math.tanh(v)) * [0, 0.28, 0.22, 0.55][phase] -
					exposure * [3, 2, 1.6, 1.25][phase] -
					(pairs.has(key(a, b)) ? 100 : 0) -
					(last.includes(identity(a)) || last.includes(identity(b)) ? 200 : 0);
				if (rank > best) {
					best = rank;
					pair = [a, b];
				}
			}
		if (random() < 0.5) pair.reverse();
		const margin = value(w, pair[0]) - value(w, pair[1]);
		return {
			pair,
			prediction: challenge
				? margin === 0
					? Number(random() < 0.5)
					: Number(margin < 0)
				: undefined,
		};
	}
	function result(h: Vote[]) {
		const w = replay(h),
			choices = h.filter(binary).length;
		const seen = new Set(h.flatMap((v) => v.pair.map(identity)));
		const eligible = (
			expanded ? (latest ? unseen : unseen.filter((i) => i < 243)) : reserve
		).filter((id) => (modern || id < 52) && !seen.has(identity(id)));
		if (!eligible.length) throw Error("No unseen identity available");
		const ranked = eligible.sort((a, b) => value(w, b) - value(w, a));
		// Guard against directional reversals even if the pooled scores have spread.
		const direct = h.filter(binary);
		const mid = Math.floor(direct.length / 2);
		const conflicting =
			modern &&
			choices >= 10 &&
			dot(replay(direct.slice(0, mid)), replay(direct.slice(mid))) < 0;
		const spread = value(w, ranked[0]) - value(w, ranked[ranked.length - 1]);
		return {
			w,
			choices,
			portrait: ranked[0],
			exploratory: conflicting || choices < 5 || spread < 0.15,
		};
	}
	return { value, replay, select, result };
}
export const v2 = model(original, false);
export const { value, replay, select, result } = model(depth, true);
export function score(h: Vote[]) {
	const valid = h.filter(binary);
	return `${valid.filter((e) => e.answer === e.prediction).length} / ${valid.length}`;
}
export function rays(w: number[]) {
	return Array.from(
		{ length: 144 },
		(_, i) =>
			0.22 +
			0.7 *
				Math.abs(
					Math.sin(w[i % w.length] * 7 + i * 17) *
						Math.cos(i * 0.19 + w[Math.floor(i / 9) % w.length]),
				),
	);
}
export const universe = model(depth, true, true);
export const aesthetics = model(depth, true, true, true);
