import { result, type Vote } from "./engine.ts";
import { ids } from "./manifest.ts";
export function fresh() {
	return {
		id: crypto.randomUUID(),
		seed: crypto.getRandomValues(new Uint32Array(1))[0],
		version: 1,
		setId: "women",
		created: Date.now(),
		events: [] as Vote[],
		editions: [] as ReturnType<typeof edition>[],
		target: 20,
		tests: [] as Vote[][],
		pending: null as null | { pair: number[]; prediction?: number },
	};
}
export type Mash = ReturnType<typeof fresh>;
export function edition(h: Vote[]) {
	return {
		...result(h),
		count: h.length,
		id: crypto.randomUUID(),
		version: 1,
		time: Date.now(),
	};
}
export const blank = () => ({
	schema: 1,
	page: "home",
	active: 0,
	list: [] as Mash[],
});
export function parse(raw: string | null) {
	if (!raw) return blank();
	const d: ReturnType<typeof blank> = JSON.parse(raw);
	if (
		d.schema !== 1 ||
		!Array.isArray(d.list) ||
		![
			"home",
			"start",
			"play",
			"collection",
			"profile",
			"cover",
			"report",
			"settings",
			"studio",
		].includes(d.page) ||
		(!d.list[d.active] &&
			!["home", "start", "collection", "settings"].includes(d.page))
	)
		throw Error();
	for (const m of d.list) {
		if (
			m.version !== 1 ||
			!Number.isInteger(m.seed) ||
			!Number.isInteger(m.target) ||
			m.target < 20 ||
			!Array.isArray(m.tests) ||
			!Array.isArray(m.editions) ||
			!Array.isArray(m.events)
		)
			throw Error();
		for (const e of [
			...m.events,
			...m.tests.flat(),
			...(m.pending ? [m.pending] : []),
		])
			if (e.pair.length !== 2 || !e.pair.every((i) => ids.includes(i)))
				throw Error();
		for (const e of m.events.concat(m.tests.flat()))
			if (![0, 1, 2, 3].includes(e.answer)) throw Error();
		for (const e of m.editions)
			if (
				!ids.includes(e.portrait) ||
				!Number.isInteger(e.count) ||
				!Number.isInteger(e.choices) ||
				!Array.isArray(e.w) ||
				e.w.length !== ids.length ||
				!e.w.every(Number.isFinite)
			)
				throw Error();
	}
	return d;
}
export function remove(d: ReturnType<typeof blank>, reset: boolean) {
	d.list.splice(d.active, 1, ...(reset ? [fresh()] : []));
	d.active = Math.min(d.active, Math.max(0, d.list.length - 1));
	d.page = reset ? "play" : d.list.length ? "collection" : "home";
}
