import { aesthetics, universe, result, v2, type Vote } from "./engine.ts";
import { browsePool, ids, libraryVersion, representation } from "./manifest.ts";
const browsing = () => ({
	version: 1,
	feedback: {} as Record<number, 1 | -1>,
	back: 0,
	pin: null as number | null,
	passed: [] as number[],
	saved: [] as number[],
});
export function fresh() {
	return {
		id: crypto.randomUUID(),
		browse: browsing(),
		seed: crypto.getRandomValues(new Uint32Array(1))[0],
		version: 3,
		libraryVersion,
		representation,
		setId: "women",
		created: Date.now(),
		events: [] as Vote[],
		editions: [] as ReturnType<typeof edition>[],
		target: 20,
		legacyChallenge: false,
		tests: [] as Vote[][],
		pending: null as null | { pair: number[]; prediction?: number },
	};
}
export type Mash = ReturnType<typeof fresh>;
const old = {
	version: 2,
	libraryVersion: "casting-2",
	representation: "review-1",
};
export function refine(m: Mash) {
	if (m.version !== 3)
		Object.assign(m, {
			version: 3,
			libraryVersion: "casting-3",
			representation,
		});
	m.target += 10;
}
export function edition(h: Vote[], version = 3, cast: string = libraryVersion) {
	return {
		...(version === 2
			? v2.result
			: cast === libraryVersion
				? aesthetics.result
				: cast === "casting-4"
					? universe.result
					: result)(h),
		count: h.length,
		id: crypto.randomUUID(),
		...(version === 2
			? old
			: { version, libraryVersion: cast, representation }),
		time: Date.now(),
	};
}
export const blank = () => ({
	schema: 5,
	...({} as { view?: string }),
	page: "home",
	active: 0,
	list: [] as Mash[],
});
export function parse(raw: string | null) {
	if (!raw) return blank();
	const d: ReturnType<typeof blank> = JSON.parse(raw);
	if (
		![1, 2, 3, 4, 5].includes(d.schema) ||
		!Array.isArray(d.list) ||
		![
			"home",
			"start",
			"play",
			"collection",
			"profile",
			"story",
			"explore",
			"saved",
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
		if (d.schema < 4) m.browse = browsing();
		if (d.schema === 4)
			m.browse = {
				...browsing(),
				passed: m.browse.passed,
				saved: m.browse.saved,
			};
		const { feedback, back, pin, passed } = m.browse;
		if (
			m.browse.version !== 1 ||
			!Number.isInteger(back) ||
			back < 0 ||
			back > passed.length ||
			(pin !== null && !browsePool.includes(pin)) ||
			!feedback ||
			Array.isArray(feedback) ||
			typeof feedback !== "object" ||
			Object.entries(feedback).some(
				([k, v]) =>
					!browsePool.includes(+k) || String(+k) !== k || ![1, -1].includes(v),
			)
		)
			throw Error();
		for (const list of [m.browse.passed, m.browse.saved]) {
			if (
				!Array.isArray(list) ||
				new Set(list).size !== list.length ||
				list.some((id) => !browsePool.includes(id))
			)
				throw Error();
		}
		if (
			![1, 2, 3].includes(m.version) ||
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
				![1, 2, 3].includes(e.version) ||
				e.w.length !== (e.version === 1 ? 16 : e.version === 2 ? 8 : 12) ||
				!e.w.every(Number.isFinite)
			)
				throw Error();
	}
	if (d.schema === 1) {
		for (const m of d.list) {
			const test = m.tests.at(-1);
			m.legacyChallenge = !!test && test.length < 10;
			for (const e of m.events.concat(m.tests.flat())) e.model = 1;
			Object.assign(m, old);
		}
		if (d.page === "studio") d.page = "profile";
	}
	d.schema = 5;
	return d;
}
export function remove(d: ReturnType<typeof blank>, reset: boolean) {
	d.list.splice(d.active, 1, ...(reset ? [fresh()] : []));
	d.active = Math.min(d.active, Math.max(0, d.list.length - 1));
	d.page = reset ? "play" : d.list.length ? "collection" : "home";
}
