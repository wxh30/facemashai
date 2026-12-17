import { model } from "../engine.ts";
import { signature, insights } from "../identity.ts";
import { appearance } from "../reading.ts";
import { depth } from "../visuals.ts";
import { sequence, react, advance } from "../explore.ts";
import { fixture } from "./fixtures49.ts";
const count: Record<string, number> = {};
for (let seed = 200; seed < 300; seed++) {
	const m = fixture("random", seed).state.list[0],
		s = signature(m, 0),
		status = s.report!.status;
	count[status] = (count[status] ?? 0) + 1;
	if (insights(m.editions[0], m.events).length)
		count.raw = (count.raw ?? 0) + 1;
	if (s.report?.quip) count.quip = (count.quip ?? 0) + 1;
}
console.log("100 additional random runs", count);
const history = fixture("styling", 1).state.list[0].events;
for (const rows of [depth, appearance]) {
	const m = model(rows, true, true, true);
	for (let i = 0; i < 20; i++) m.replay(history);
	const start = performance.now();
	for (let i = 0; i < 500; i++) m.replay(history);
	console.log(
		"replay ms",
		rows[0].length,
		((performance.now() - start) / 500).toFixed(3),
	);
}
for (const vote of [-1, 0, 1] as const) {
	let total = 0,
		change = 0;
	for (let seed = 10; seed < 30; seed++) {
		const m = fixture("styling", seed).state.list[0];
		const id = sequence(m, 1)[0];
		if (vote) react(m, id, vote);
		advance(m, id);
		const next = sequence(m, 10);
		m.editions[0].libraryVersion = "casting-4";
		const old = sequence(m, 10);
		change += next.filter((id, i) => id !== old[i]).length;
		for (const j of next)
			total += appearance[j].reduce(
				(s, x, k) => s + (x - appearance[id][k]) ** 2,
				0,
			);
	}
	console.log(
		"vote, mean squared distance, positions changed of 200",
		vote,
		(total / 200).toFixed(3),
		change,
	);
}
