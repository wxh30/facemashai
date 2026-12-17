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
	assert.equal(d.schema, 5);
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
	assert.equal(new Set(library.map((p) => p.identityId)).size, library.length);
	assert.equal(features.length, library.length);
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
	assert.equal(depth.length, library.length);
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
import {
	sequence,
	bookmark,
	compatible,
	entryPhotos,
	introPhotos,
} from "./explore.ts";
function taste(sign: number) {
	const m = fresh();
	for (let i = 0; i < 20; i++) {
		const pair = [i, i + 20];
		m.events.push({
			...event(Number(sign * (depth[i][1] - depth[i + 20][1]) < 0)),
			pair,
		});
	}
	m.editions.push(edition(m.events));
	return m;
}
test("Frozen ranking changes for opposite histories on the same candidate set", () => {
	const a = taste(1),
		b = taste(-1);
	const x = sequence(a),
		y = sequence(b);
	assert.deepEqual(new Set(x), new Set(y));
	assert.deepEqual(x, sequence(structuredClone(a)));
	assert.ok(
		x.slice(0, 5).filter((i) => !y.slice(0, 5).includes(i)).length >= 3,
	);
	const w = a.editions[0].w;
	assert.equal(value(w, x[0]), Math.max(...x.map((i) => value(w, i))));
	const sorted = x.slice().sort((i, j) => value(w, j) - value(w, i));
	assert.notDeepEqual(x, sorted);
	const gap = (i: number, j: number) =>
		depth[i].reduce((s, n, k) => s + (n - depth[j][k]) ** 2, 0);
	const minGap = (i: number) =>
		Math.min(...x.slice(0, 3).map((j) => gap(i, j)));
	assert.ok(
		minGap(x[3]) >= minGap(sorted.find((i) => !x.slice(0, 3).includes(i))!),
	);
});
test("Explore excludes exposures, stays finite and keeps saves separate", () => {
	const m = taste(1);
	m.tests = [[{ ...event(0), pair: [52, 53] }]];
	m.pending = { pair: [54, 55] };
	const before = structuredClone(m);
	const list = sequence(m);
	assert.ok(list.length > 0);
	const banned = [...entryPhotos, ...introPhotos, ...reserve, 52, 53, 54, 55];
	assert.ok(list.every((i) => i >= 52 && !banned.includes(i)));
	assert.equal(new Set(list).size, list.length);
	for (const id of list) {
		assert.equal(sequence(m, 1)[0], id);
		bookmark(m, id);
		m.browse.passed.push(id);
	}
	assert.deepEqual(sequence(m), []);
	assert.deepEqual(m.browse.saved, list);
	bookmark(m, list[0]);
	assert.deepEqual(m.browse.saved, list.slice(1));
	assert.deepEqual({ ...m, browse: before.browse }, before);
});
test("Schema 3 migrates locally, saves stay with their own Mash and clear on reset or deletion", () => {
	const m = taste(1),
		n = taste(-1);
	const d = parse(
		JSON.stringify({
			...blank(),
			schema: 3,
			list: [m, n].map((v) => ({ ...v, browse: undefined })),
		}),
	);
	assert.deepEqual(d.list, [m, n]);
	bookmark(d.list[0], sequence(m)[0]);
	assert.equal(d.list[1].browse.saved.length, 0);
	assert.deepEqual(parse(JSON.stringify(d)), d);
	remove(d, true);
	assert.equal(d.list[0].browse.saved.length, 0);
	d.active = 1;
	bookmark(d.list[1], sequence(n)[0]);
	remove(d, false);
	assert.equal(d.list.length, 1);
	assert.equal(d.list[0].browse.saved.length, 0);
	d.list[0].browse.saved.push(40);
	assert.throws(() => parse(JSON.stringify(d)));
});
test("Legacy editions cannot be scored with a different feature space", () => {
	const m = taste(1);
	m.editions = [edition(m.events.slice(0, 5), 2)];
	m.events = m.events.slice(0, 5);
	assert.ok(compatible(m) && sequence(m).every((i) => i < 40));
	m.editions[0].representation = "depth-1";
	assert.deepEqual(sequence(m), []);
	m.editions[0].version = 1;
	assert.equal(compatible(m), false);
});
test("Pattern examples are aligned choices and receipts retain exceptions", () => {
	const m = taste(1);
	const h = m.events;
	const o = insights(m.editions[0], h).find((x) => x.label === "lighter hair");
	assert.ok(o);
	for (const id of o.examples)
		assert.ok(
			o.evidence.some(
				(v) =>
					v.pair[v.answer] === id &&
					depth[id][1] > depth[v.pair[1 - v.answer]][1],
			),
		);
	assert.equal(
		o.evidence.length,
		h.filter((v) => depth[v.pair[0]][1] !== depth[v.pair[1]][1]).length,
	);
});
import { signature } from "./identity.ts";
import { detector, probes, stable } from "./research/signature.ts";
test("Signature binds the archived prefix, leaves history untouched and abstains on weak evidence", () => {
	const m = taste(1),
		copy = structuredClone(m);
	const first = signature(m, 0);
	assert.deepEqual(m, copy);
	assert.equal(first.classification, null);
	assert.equal(first.edition, m.editions[0].id);
	m.events.push(...Array(10).fill(event(3)));
	m.editions.push(edition(m.events));
	assert.deepEqual(signature(m, 0), first);
	for (const answer of [2, 3]) {
		const sparse = fresh();
		sparse.events = Array(20).fill(event(answer));
		sparse.editions.push(edition(sparse.events));
		assert.equal(signature(sparse, 0).heading, "No direct picks");
		assert.equal(signature(sparse, 0).classification, null);
		assert.ok(!stable(sparse.events));
	}
});
test("A common result does not define a common Signature", () => {
	const a = taste(1),
		e = a.editions[0];
	const other = a.events
		.map((v, i) => {
			const h = structuredClone(a.events);
			h[i].answer = 1 - v.answer;
			return edition(h);
		})
		.find((x) => x.portrait === e.portrait && x.w.some((z, k) => z !== e.w[k]));
	assert.ok(other);
	assert.notDeepEqual(probes(other.w), probes(e.w));
	assert.notDeepEqual(point(other.w, 0.3, 0.6), point(e.w, 0.3, 0.6));
});
test("Experimental distances reproduce and abstain for sparse, one-sided and contradictory histories", () => {
	const h = taste(1).events;
	const x = probes(learn(h)),
		ref = [x, probes(learn(h.slice(0, 8))), probes(learn([]))];
	assert.equal(detector(ref)(x), detector(structuredClone(ref))(x));
	assert.ok(!stable(h.slice(0, 10)));
	for (const side of [0, 1])
		assert.ok(!stable(h.map((v) => ({ ...v, answer: side }))));
	assert.ok(!stable(h.concat(h.map((v) => ({ ...v, answer: 1 - v.answer })))));
});

import { advance, react, visible } from "./explore.ts";
import { universe } from "./engine.ts";
import { studio, unseen, editorial, browsePool } from "./manifest.ts";
import { atlas } from "./atlas.ts";

test("Casting 4 partitions the atlas and protects unseen portraits", () => {
	assert.deepEqual(
		[library.length, studio.length, unseen.length, editorial.length],
		[
			243 + atlas.slice(139).length,
			137 + atlas.slice(139).filter((a) => a.pool === "studio").length,
			65 + atlas.slice(139).filter((a) => a.pool === "reserve").length,
			41,
		],
	);
	assert.equal(
		new Set([...studio, ...unseen, ...editorial]).size,
		library.length,
	);
	assert.ok(atlas.every((a) => /^[012]{8}$/.test(a.row) && a.spread < 1.5));
	const h: Vote[] = [];
	for (let i = 0; i < 30; i++) {
		const { pair } = universe.select(425, h);
		assert.ok(pair.every((id) => studio.includes(id)));
		h.push({ ...event(i % 2), pair });
	}
	assert.ok(h.some((v) => v.pair.some((id) => id >= 104)));
	assert.ok(unseen.includes(universe.result(h).portrait));
	assert.ok(browsePool.every((i) => !unseen.includes(i)));
});
test("Schema 4 keeps V4.7 pair sequence, portrait, saved discovery and refinement casting", () => {
	const m = fresh();
	m.libraryVersion = "casting-3";
	m.seed = 425;
	const fixture = [
		[82, 33],
		[32, 64],
		[12, 75],
		[71, 78],
		[73, 56],
		[65, 3],
		[55, 63],
		[79, 6],
		[28, 68],
		[74, 15],
		[81, 36],
		[37, 2],
		[29, 19],
		[53, 26],
		[83, 76],
		[23, 13],
		[21, 22],
		[17, 62],
		[1, 10],
		[0, 5],
	];
	for (const pair of fixture) {
		assert.deepEqual(select(m.seed, m.events).pair, pair);
		m.events.push({ ...event(m.events.length % 2), pair });
	}
	m.editions.push(edition(m.events, 3, m.libraryVersion));
	assert.equal(m.editions[0].portrait, 46);
	const id = sequence(m, 1)[0];
	bookmark(m, id);
	const old = { ...m, browse: { passed: [id], saved: [id] } };
	const migrated = parse(JSON.stringify({ ...blank(), schema: 4, list: [old] }))
		.list[0];
	assert.deepEqual(migrated.browse.saved, [id]);
	refine(migrated);
	assert.equal(migrated.libraryVersion, "casting-3");
	assert.ok(sequence(migrated).every((i) => casting.includes(i) && i !== id));
});
test("Explicit signals are reversible, independent of bookmarks, movement and archived fits", () => {
	const m = taste(1),
		initial = structuredClone(m),
		id = visible(m)!;
	const base = sequence(m, 12);
	bookmark(m, id);
	assert.deepEqual(sequence(m, 12), base);
	react(m, id, 1);
	assert.equal(visible(m), id);
	const liked = sequence(m, 12);
	react(m, id, -1);
	assert.notDeepEqual(sequence(m, 12), liked);
	react(m, id, -1);
	assert.deepEqual(sequence(m, 12), base);
	advance(m, id);
	assert.deepEqual(m.browse.feedback, {});
	m.browse.back++;
	react(m, id, 1);
	const d = parse(
		JSON.stringify({ ...blank(), page: "explore", list: [m, taste(-1)] }),
	);
	assert.equal(visible(d.list[0]), id);
	assert.deepEqual(d.list[1].browse.feedback, {});
	assert.deepEqual({ ...m, browse: initial.browse }, initial);
	d.list[0].browse.feedback[40] = 1;
	assert.throws(() => parse(JSON.stringify(d)));
});

import { fixture } from "./research/fixtures49.ts";
import { appearance, affinity, replicated } from "./reading.ts";
import { measured } from "./aestheticData.ts";
test("Aesthetic rows preserve depth and exclude unstable additional readings", () => {
	assert.equal(measured.length, library.length);
	for (const [i, row] of appearance.entries()) {
		assert.equal(row.length, 17);
		assert.ok(row.every(Number.isFinite));
		assert.deepEqual(row.slice(0, 12), depth[i]);
		if (measured[i][5] > 1.5) assert.ok(row.slice(12).every((v) => v === 0));
		assert.equal(affinity[i].length, 12);
	}
});
test("No original individual cue, replicated combination, reversible evidence and no leakage", () => {
	const d = fixture("combination", 21);
	const m = d.state.list[0];
	assert.equal(d.original, 0);
	const s = signature(m, 0);
	assert.equal(s.report?.status, "combination");
	assert.equal(s.report?.support.length, 9);
	assert.ok(
		s.report?.support.every(
			(v) => affinity[v.pair[v.answer]][s.report!.motif] >= 0.12,
		),
	);
	const id = visible(m)!;
	react(m, id, 1);
	bookmark(m, id);
	advance(m, id);
	m.events.push(...Array(10).fill(event(2)));
	m.editions.push(edition(m.events));
	assert.deepEqual(signature(m, 0), s);
	const t = fixture("tentative", 21).report!;
	assert.equal(t.status, "tentative");
	assert.equal(t.exceptions.length, 1);
	assert.equal(t.quip, "");
});
test("Two observed ends require support for each and no extrapolation from a simulated motive", () => {
	assert.equal(fixture("balanced", 1).report?.status, "paired");
	assert.notEqual(fixture("modes", 1).report?.status, "paired");
});
test("Silence humor and rarity with sparse evidence, side bias, reversals and random fixture", () => {
	for (const kind of ["sparse", "unresolved", "random", "weak"]) {
		const m = fixture(kind, 1).state.list[0];
		const s = signature(m, 0);
		assert.equal(s.report?.status, "unresolved");
		assert.equal(s.classification, null);
		assert.equal(s.report?.quip, "");
	}
	const m = taste(1);
	m.events.forEach((v) => {
		v.answer = 0;
	});
	m.editions = [edition(m.events)];
	assert.deepEqual(replicated(m.events, insights(m.editions[0], m.events)), []);
	assert.equal(signature(m, 0).report?.status, "unresolved");
	assert.ok(fixture("editorial", 1).report?.quip);
});
test("casting-4 retains V4.8 readings, pools, result and archived vector", () => {
	const m = fresh();
	m.libraryVersion = "casting-4";
	m.seed = 425;
	for (let t = 0; t < 20; t++) {
		const { pair } = universe.select(m.seed, m.events);
		assert.ok(pair.every((i) => i < 243));
		m.events.push({ ...event(t % 2), pair });
	}
	m.editions = [edition(m.events, 3, m.libraryVersion)];
	const prev = signature(m, 0);
	assert.equal(m.editions[0].portrait, 86);
	assert.equal(prev.report, null);
	const clone = parse(JSON.stringify({ ...blank(), list: [m] })).list[0];
	refine(clone);
	assert.equal(clone.libraryVersion, "casting-4");
	assert.deepEqual(signature(clone, 0), prev);
	assert.ok(sequence(clone).every((i) => i < 243));
});
