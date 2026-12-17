import { value, v2 } from "./engine.ts";
import {
	editorial,
	browsePool,
	casting,
	libraryVersion,
	representation,
} from "./manifest.ts";
import type { Mash } from "./store.ts";
import { appearance } from "./reading.ts";
import { depth, features } from "./visuals.ts";

export const entryPhotos = [2, 67, 0, 60],
	introPhotos = [6, 56, 71];
export function compatible(m: Mash) {
	const e = m.editions.at(-1);
	return (
		!!e &&
		((e.version === 3 &&
			e.representation === representation &&
			[libraryVersion, "casting-4", "casting-3"].includes(e.libraryVersion) &&
			e.w.length === 12) ||
			(e.version === 2 &&
				e.representation === "review-1" &&
				e.libraryVersion === "casting-2" &&
				e.w.length === 8))
	);
}

// Rank the remaining discovery pool against a frozen edition. No replay or fit.
export function sequence(m: Mash, limit = browsePool.length) {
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
	const latest = e.libraryVersion === libraryVersion;
	const expanded = latest || e.libraryVersion === "casting-4";
	const { feedback, pin } = m.browse;
	const ratings = Object.entries(feedback);
	const gap = (a: number, b: number) =>
		rows[a].reduce((s, x, k) => s + (x - rows[b][k]) ** 2, 0);
	const pool = (
		expanded ? browsePool.filter((i) => latest || i < 243) : casting
	)
		.filter((i) => (modern || i < 40) && !blocked.has(i))
		.map((id) => ({ id, s: score(e.w, id) }));
	const seen = new Set(m.browse.passed);
	const scores = pool.map((x) => x.s),
		span = Math.max(...scores) - Math.min(...scores) || 1;
	const candidates = pool
		.filter((x) => !seen.has(x.id))
		.map(({ id, s }) => {
			const delta =
				ratings.reduce(
					(sum, [j, y]) =>
						sum +
						y *
							Math.exp(
								-(latest
									? appearance[id].reduce(
											(sum, x, k) =>
												sum +
												(x - appearance[+j][k]) ** 2 * (k < 12 ? 0.8 : 0.5),
											0,
										)
									: gap(id, +j)) / 0.9,
							),
					0,
				) / Math.sqrt(ratings.length || 1);
			return {
				id,
				s: s / span + Math.max(-0.5, Math.min(0.5, delta)),
				outside: editorial.includes(id),
			};
		});
	const trail = m.browse.passed.slice(),
		out: number[] = [];
	while (candidates.length && out.length < limit) {
		const weight = trail.length % 4 === 3 ? 0.85 : 0.18;
		const outside = expanded && trail.length % 2 === 1;
		const rank = candidates.map(({ id, s, outside: isEditorial }) => {
			if (!out.length && pin === id) return Infinity;
			const novelty = trail.length
				? Math.min(...trail.slice(-3).map((j) => gap(id, j)))
				: 0;
			return (
				s + (outside && isEditorial ? 3 : 0) + weight * Math.min(1, novelty / 2)
			);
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
	else if (visible(m) === id) saved.push(id);
}

export function visible(m: Mash): number | undefined {
	const b = m.browse;
	return b.back ? b.passed.at(-b.back) : sequence(m, 1)[0];
}
export function react(m: Mash, id: number, answer: 1 | -1) {
	if (visible(m) !== id) return;
	const b = m.browse;
	if (!b.back) b.pin = id;
	if (b.feedback[id] === answer) delete b.feedback[id];
	else b.feedback[id] = answer;
}
export function advance(m: Mash, id: number) {
	if (visible(m) !== id) return;
	const b = m.browse;
	if (b.back) b.back--;
	else {
		b.passed.push(id);
		b.pin = null;
	}
}
