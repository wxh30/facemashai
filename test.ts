import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { replay, result } from "./legacy.ts";
import { select, rays, score, type Vote } from "./engine.ts";
import { blank, fresh, parse, remove, edition } from "./store.ts";
import { library, ids } from "./manifest.ts";
const event = (answer: number) => ({
	pair: [0, 1],
	answer,
	time: 1,
	prediction: 0,
});
test("item utilities, weak tie and neither", () => {
	const w = replay([event(0)]);
	assert.equal(w[0], 0.25);
	assert.equal(w[1], -0.25);
	assert.equal(w[2], 0);
	assert.ok(replay([event(0), event(2)])[0] < w[0]);
	assert.deepEqual(replay([event(0), event(3)]), w);
	assert.equal(result([event(1)]).portrait, 1);
	assert.equal(result([event(3)]).choices, 0);
});
test("adaptive coverage, deterministic undo, insufficient library", () => {
	const h: Vote[] = [];
	for (let i = 0; i < 20; i++) {
		const pair = select(789, h).pair;
		assert.ok(!h.some((e) => pair.every((n) => e.pair.includes(n))));
		h.push({ ...event(0), pair });
	}
	const last = h.pop();
	assert.deepEqual(last?.pair, select(789, h).pair);
	assert.throws(() => select(1, [], null, [0, 1]));
	assert.deepEqual(
		rays(replay(h)),
		rays(replay(JSON.parse(JSON.stringify(h)))),
	);
	assert.notDeepEqual(rays(replay(h)), rays(replay([])));
});
test("independent Mashes, edition snapshots, storage and incompatible saves", () => {
	const d = blank(),
		a = fresh(),
		b = fresh();
	d.list = [a, b];
	assert.notEqual(a.seed, b.seed);
	a.events = Array.from({ length: 20 }, () => event(0));
	a.editions.push(edition(a.events));
	a.events.push(event(1));
	assert.equal(a.editions[0].count, 20);
	assert.equal(b.events.length, 0);
	assert.deepEqual(parse(JSON.stringify(d)), d);
	assert.throws(() => parse("{"));
	assert.throws(() => parse('{"schema":0}'));
	remove(d, true);
	assert.notEqual(d.list[0].id, a.id);
	remove(d, false);
	assert.deepEqual(d.list, [b]);
});
test("precommitted predictions and actual eligible denominator", () => {
	const h = [event(0)],
		p = select(1, h, []);
	assert.equal(typeof p.prediction, "number");
	assert.equal(score([0, 1, 2, 3].map(event)), "1 / 2");
	assert.equal(score([event(2)]), "0 / 0");
});
test("unique ids and actual VP8 WebP dimensions", () => {
	assert.equal(new Set(ids).size, library.length);
	for (const p of library) {
		const data = readFileSync(`public${p.path}`);
		assert.equal(data.toString("ascii", 12, 16), "VP8 ");
		assert.equal(data.readUInt16LE(26), p.width);
		assert.equal(data.readUInt16LE(28), p.height);
		assert.ok(p.provenance && p.setId);
	}
});

import { replay as learn, result as recommend, value } from "./engine.ts";
import { reserve, casting } from "./manifest.ts";
import { features } from "./visuals.ts";
test("visual evidence, indifference and abstention", () => {
	const w = learn([event(0)]);
	const gap = (z: number[]) => value(z, 0) - value(z, 1);
	assert.ok(gap(w) > 0);
	assert.ok(gap(learn([event(0), event(2)])) < gap(w));
	assert.deepEqual(w, learn([event(0), event(3)]));
	assert.deepEqual(learn([event(2)]), learn([]));
	assert.ok(recommend(Array(20).fill(event(3))).exploratory);
	assert.ok(
		recommend(
			Array(10)
				.fill([event(0), event(1)])
				.flat(),
		).exploratory,
	);
	assert.ok(rays(w).every(Number.isFinite));
});
test("disjoint casting, replay, recommendation and frozen tests", () => {
	const outcomes = new Set<number>();
	for (const sign of [-1, 1]) {
		const h: Vote[] = [];
		for (let i = 0; i < 20; i++) {
			const { pair } = select(41, h);
			assert.ok(
				pair.every((n) => casting.includes(n) && !h.at(-1)?.pair.includes(n)),
			);
			assert.ok(!h.some((v) => pair.every((n) => v.pair.includes(n))));
			const [a, b] = pair;
			h.push({
				...event(Number(sign * (features[a][1] - features[b][1]) < 0)),
				pair,
			});
		}
		const e = recommend(h);
		assert.ok(reserve.includes(e.portrait));
		outcomes.add(e.portrait);
		assert.deepEqual(e, recommend(structuredClone(h)));
		const test: Vote[] = [];
		for (let i = 0; i < 10; i++) {
			const next = select(41, h, test);
			assert.ok(
				![...h, ...test].some((v) =>
					next.pair.every((n) => v.pair.includes(n)),
				),
			);
			assert.deepEqual(
				next,
				select(
					41,
					h,
					test.map((v) => ({ ...v, answer: 1 })),
				),
			);
			test.push({ ...event(0), ...next });
		}
	}
	assert.equal(outcomes.size, 2);
});
test("legacy edition and pending challenge survive schema change and refinement", () => {
	const m = fresh();
	m.events = Array(20).fill(event(0));
	const previous = {
		...result(m.events),
		count: 20,
		id: "legacy",
		version: 1,
		time: 1,
	};
	const raw = {
		...blank(),
		schema: 1,
		list: [
			{
				...m,
				version: 1,
				tests: [[event(0)]],
				pending: { pair: [4, 9], prediction: 1 },
				editions: [previous],
			},
		],
	};
	const d = parse(JSON.stringify(raw)),
		a = d.list[0];
	assert.equal(d.schema, 3);
	assert.deepEqual(a.editions[0], previous);
	assert.ok(a.legacyChallenge);
	assert.equal(a.pending?.prediction, 1);
	a.events.push(...Array(10).fill(event(0)));
	a.editions.push(edition(a.events));
	assert.deepEqual(
		parse(JSON.stringify(d)).list[0].editions.map((e) => e.w.length),
		[16, 12],
	);
});
test("complete, distinct identities and reveal files", () => {
	assert.equal(new Set(library.map((p) => p.identityId)).size, 104);
	assert.equal(features.length, 104);
	for (const p of library) {
		assert.equal(features[p.id].length, 8);
		const data = readFileSync(`public${p.revealPath}`);
		assert.equal(data.readUInt16LE(26), p.revealWidth);
		assert.equal(data.readUInt16LE(28), p.revealHeight);
	}
});

import { point, insights, change, tally, snapshot } from "./identity.ts";
test("archive keeps the selected snapshot and history, regardless of later refinements", () => {
	const m = fresh();
	m.events = Array.from({ length: 20 }, () => event(0));
	const first = edition(m.events);
	m.editions.push(first);
	m.events.push(...Array.from({ length: 10 }, () => event(1)));
	const second = edition(m.events);
	m.editions.push(second);
	const saved = JSON.stringify(m);
	const view = snapshot(m, 0);
	assert.equal(view.e, first);
	assert.equal(view.history.length, 20);
	assert.equal(snapshot(m).previous, first);
	assert.equal(JSON.stringify(m), saved);
	assert.ok(change(first, { ...second, portrait: first.portrait }).same);
	assert.ok(!change(first, { ...second, portrait: first.portrait + 1 }).same);
	assert.notEqual(change(first, first).pattern, change(first, second).pattern);
});
test("fingerprint is stable for legacy and current vectors, continuous and responsive", () => {
	for (const n of [8, 16]) {
		const w = Array(n).fill(0);
		const xy = point(w, 0, 0.5);
		assert.deepEqual(xy, point([...w], 0, 0.5));
		w[0] = 0.001;
		assert.ok(Math.abs(point(w, 0, 0.5)[0] - xy[0]) < 0.001);
		w[0] = 1;
		assert.ok(Math.abs(point(w, 0, 0.5)[0] - xy[0]) > 0.02);
	}
});
test("pattern evidence requires a consistent direction across different pairs", () => {
	const h: Vote[] = [];
	for (let i = 0; i < 20; i++) {
		const pair = select(72, h).pair;
		h.push({
			...event(Number(features[pair[0]][1] < features[pair[1]][1])),
			pair,
		});
	}
	const e = edition(h);
	const light = insights(e, h).find((o) => o.label === "lighter hair");
	assert.ok(light);
	assert.equal(light.hits, light.evidence.length);
	assert.equal(
		light.hits,
		h.filter((v) => features[v.pair[0]][1] !== features[v.pair[1]][1]).length,
	);
	assert.deepEqual(insights({ ...e, version: 1 }, h), []);
	assert.deepEqual(insights(e, h.slice(0, 3)), []);
	assert.deepEqual(insights(e, Array(20).fill(event(0))), []);
	assert.deepEqual(
		insights(
			e,
			h.map((v) => ({ ...v, answer: 3 })),
		),
		[],
	);
});
test("Read Me eligibility excludes abstentions and distinguishes unfinished play", () => {
	assert.deepEqual(tally([event(0), event(1), event(2), event(3)]), {
		correct: 1,
		eligible: 2,
		ties: 1,
		neither: 1,
		complete: false,
	});
	assert.deepEqual(tally(Array(10).fill(event(3))), {
		correct: 0,
		eligible: 0,
		ties: 0,
		neither: 10,
		complete: true,
	});
});
import { v2 } from "./engine.ts";
import { depth } from "./visuals.ts";
import { refine } from "./store.ts";
test("Depth coverage, evidence and exposure", () => {
	assert.equal(casting.length, 72);
	assert.equal(reserve.length, 32);
	assert.equal(depth.length, 104);
	for (const x of depth) {
		assert.equal(x.length, 12);
		assert.ok(x.every((n) => Number.isFinite(n) && Math.abs(n) <= 0.5));
	}
	const h: Vote[] = [];
	for (let i = 0; i < 20; i++) {
		const { pair } = select(1, h);
		h.push({ ...event(Number(depth[pair[0]][6] < depth[pair[1]][6])), pair });
	}
	assert.ok(h.some((v) => v.pair.some((i) => i >= 52)));
	const e = edition(h);
	const observed = insights(e, h);
	assert.ok(observed.some((o) => o.label.includes("longer face")));
	assert.ok(observed.every((o) => !o.label.includes("smile")));
	assert.notEqual(
		e.portrait,
		edition(h.map((v) => ({ ...v, answer: 1 - v.answer }))).portrait,
	);
	assert.ok(
		recommend([...Array(12).fill(event(0)), ...Array(8).fill(event(1))])
			.exploratory,
	);
});
test("V2 pending prediction, receipt and archived vector survive V3 refinement", () => {
	const m = fresh();
	for (let i = 0; i < 20; i++) {
		const { pair } = v2.select(81, m.events);
		assert.ok(pair.every((id) => id < 40));
		m.events.push({ ...event(i % 2), pair });
	}
	const saved = edition(m.events, 2);
	assert.equal(saved.w.length, 8);
	assert.ok(saved.portrait < 52);
	const pending = v2.select(81, m.events, []);
	const raw = {
		...blank(),
		schema: 2,
		page: "play",
		list: [
			{
				...m,
				seed: 81,
				version: 2,
				libraryVersion: "casting-2",
				representation: "review-1",
				editions: [saved],
				pending,
				tests: [[]],
			},
		],
	};
	const next = parse(JSON.stringify(raw)).list[0];
	assert.deepEqual(next.pending, pending);
	assert.equal(next.version, 2);
	next.tests[0] = Array(10).fill({ ...event(0), ...pending });
	next.pending = null;
	refine(next);
	next.events.push(...Array(10).fill(event(1)));
	next.editions.push(edition(next.events, next.version));
	const copy = parse(JSON.stringify({ ...blank(), list: [next] })).list[0];
	assert.deepEqual(copy.editions[0], saved);
	assert.deepEqual(snapshot(copy, 0).history, m.events);
	assert.deepEqual(
		copy.editions.map((v) => v.w.length),
		[8, 12],
	);
	assert.deepEqual(
		point(copy.editions[0].w, 0.4, 0.5),
		point(saved.w, 0.4, 0.5),
	);
});
test("Suppress a structural cue when every clear pick shares another change", () => {
	const h: Vote[] = [];
	for (let i = 0; i < 20; i++) {
		const { pair } = select(315, h);
		h.push({ ...event(Number(depth[pair[0]][6] < depth[pair[1]][6])), pair });
	}
	const evidence = h.filter(
		(v) => Math.abs(depth[v.pair[0]][6] - depth[v.pair[1]][6]) >= 0.3,
	);
	assert.equal(evidence.length, 8);
	assert.ok(
		depth[0].some(
			(_, k) =>
				k !== 6 &&
				Math.abs(
					evidence.reduce(
						(s, v) =>
							s +
							Math.sign(
								depth[v.pair[v.answer]][k] - depth[v.pair[1 - v.answer]][k],
							),
						0,
					),
				) === 8,
		),
	);
	assert.deepEqual(insights(edition(h), h), []);
});
import { storyPicks } from "./identity.ts";
test("Story uses distinct direct picks within the saved edition only", () => {
	const h = [
		event(2),
		event(0),
		event(3),
		event(0),
		event(1),
		{ ...event(1), pair: [7, 8] },
		{ ...event(0), pair: [6, 4] },
	];
	const e = edition(h);
	assert.deepEqual(storyPicks(e, h), [
		{ id: 0, round: 2 },
		{ id: 1, round: 5 },
		{ id: 6, round: 7 },
	]);
	assert.deepEqual(storyPicks(e, [...h, event(1)]), storyPicks(e, h));
	assert.deepEqual(storyPicks(e, [event(2), event(3)]), []);
	assert.deepEqual(storyPicks(e, [event(1), event(1)]), [{ id: 1, round: 1 }]);
	assert.deepEqual(storyPicks({ ...e, portrait: 1 }, [event(1)]), []);
});
