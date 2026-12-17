import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { replay, select, result, rays, score, type Vote } from "./engine.ts";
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
