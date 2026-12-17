const ids = Array.from({ length: 16 }, (_, id) => id);
export type Vote = {
	pair: number[];
	answer: number;
	model?: number;
	prediction?: number;
	time: number;
};
export const binary = (e: Vote) => e.answer === 0 || e.answer === 1;
export function replay(events: Vote[]) {
	const w = Array.from(
		{
			length: Math.max(16, ...events.flatMap((e) => e.pair.map((i) => i + 1))),
		},
		() => 0,
	);
	for (const {
		pair: [a, b],
		answer,
	} of events) {
		if (answer === 3) continue;
		const delta =
			0.5 *
			(answer === 2 ? 0.2 : 1) *
			((answer === 2 ? 0.5 : 1 - answer) - 1 / (1 + Math.exp(w[b] - w[a])));
		w[a] = 0.98 * w[a] + delta;
		w[b] = 0.98 * w[b] - delta;
	}
	return w;
}
export function select(
	seed: number,
	h: Vote[],
	challenge: Vote[] | null = null,
	pool = ids,
	priorTests: Vote[] = [],
) {
	if (pool.length < 3) throw Error("Need three portraits");
	const all = priorTests.concat(h).concat(challenge || []),
		w = replay(h),
		phase = Math.min(3, Math.floor(h.length / 5));
	let s = seed + all.length * 12347;
	const random = () => {
		s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
		return s / 4294967296;
	};
	const counts = pool.map(
		(i) => all.slice(-20).filter((e) => e.pair.includes(i)).length,
	);
	let best = -Infinity,
		pair: number[] = [];
	for (const [i, a] of pool.entries())
		for (const [j, b] of pool.entries()) {
			if (j <= i) continue;
			const same = (e: Vote) => e.pair.includes(a) && e.pair.includes(b);
			if (all.length && same(all[all.length - 1])) continue;
			const score =
				random() -
				(counts[i] + counts[j]) * [2, 0.48, 0.32, 0.38][phase] -
				Math.max(0, counts[i] - 3, counts[j] - 3) * 6 +
				(w[a] + w[b]) * [0, 0.8, 0.45, 1.15][phase] -
				Math.abs(w[a] - w[b]) * [0, 0.2, 1, 0.45][phase] -
				all.slice(-120).filter(same).length * 10 -
				(challenge?.some(same) ? 100 : 0);
			if (score > best) {
				best = score;
				pair = [a, b];
			}
		}
	if (random() < 0.5) pair.reverse();
	return {
		pair,
		prediction: challenge
			? w[pair[0]] === w[pair[1]]
				? Number(random() < 0.5)
				: Number(w[pair[1]] > w[pair[0]])
			: undefined,
	};
}
export function result(h: Vote[]) {
	const w = replay(h),
		wins = h.filter(binary).map((e) => e.pair[e.answer]);
	return {
		w,
		portrait: wins.sort((a, b) => w[b] - w[a])[0] ?? h[0].pair[0],
		choices: wins.length,
	};
}
