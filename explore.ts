import { value, v2 } from "./engine.ts";
import { casting, libraryVersion, representation } from "./manifest.ts";
import type { Mash } from "./store.ts";
import { depth, features } from "./visuals.ts";

export const entryPhotos = [2, 67, 0, 60],
	introPhotos = [6, 56, 71];
export function compatible(m: Mash) {
	const e = m.editions.at(-1);
	return (
		!!e &&
		((e.version === 3 &&
			e.representation === representation &&
			e.libraryVersion === libraryVersion &&
			e.w.length === 12) ||
			(e.version === 2 &&
				e.representation === "review-1" &&
				e.libraryVersion === "casting-2" &&
				e.w.length === 8))
	);
}

// Rank the remaining discovery pool against a frozen edition. No replay or fit.
export function sequence(m: Mash, limit = casting.length) {
	const e = m.editions.at(-1);
	if (!e || !compatible(m)) return [];
	const modern = e.version === 3;
	const score = modern ? value : v2.value,
		rows = modern ? depth : features;
	const blocked = new Set([
		...entryPhotos,
		...introPhotos,
		...m.events.concat(m.tests.flat()).flatMap((v) => v.pair),
		...(m.pending?.pair ?? []),
		...m.editions.map((x) => x.portrait),
	]);
	const pool = casting
		.filter((i) => (modern || i < 40) && !blocked.has(i))
		.map((id) => ({ id, s: score(e.w, id) }));
	const candidates = pool.filter(({ id }) => !m.browse.passed.includes(id));
	const scores = pool.map((x) => x.s),
		span = Math.max(...scores) - Math.min(...scores) || 1;
	const trail = m.browse.passed.slice(),
		out: number[] = [];
	while (candidates.length && out.length < limit) {
		const weight = trail.length % 4 === 3 ? 0.85 : 0.18;
		const rank = candidates.map(({ id, s }) => {
			const novelty = trail.length
				? Math.min(
						...trail
							.slice(-3)
							.map((j) =>
								rows[id].reduce((sum, x, k) => sum + (x - rows[j][k]) ** 2, 0),
							),
					)
				: 0;
			return s / span + weight * Math.min(1, novelty / 2);
		});
		const [{ id }] = candidates.splice(rank.indexOf(Math.max(...rank)), 1);
		out.push(id);
		trail.push(id);
	}
	return out;
}
export function bookmark(m: Mash, id: number) {
	const saved = m.browse.saved;
	const i = saved.indexOf(id);
	if (i >= 0) saved.splice(i, 1);
	else if (sequence(m, 1)[0] === id) saved.push(id);
}
