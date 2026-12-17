import { aesthetics } from "./engine.ts";
import { depth } from "./visuals.ts";
import { fresh, blank, edition } from "./store.ts";
import { signature } from "./identity.ts";
import { sequence } from "./explore.ts";
for (let seed = 1; seed <= 100; seed++) {
	const m = fresh();
	m.seed = seed;
	for (let i = 0; i < 20; i++) {
		const { pair } = aesthetics.select(seed, m.events);
		let answer =
			i === 1 ? 2 : i === 2 ? 3 : Number(depth[pair[0]][1] < depth[pair[1]][1]);
		if (i === 9) answer = 1 - answer;
		m.events.push({ pair, answer, time: i, model: 3 });
	}
	const e = edition(m.events);
	m.editions.push(e);
	const patterns = signature(m, 0).patterns;
	if (
		patterns[0]?.label === "lighter hair" &&
		patterns[0].hits < patterns[0].evidence.length
	) {
		console.log(
			JSON.stringify({
				state: { ...blank(), list: [m], page: "profile" },
				patterns,
				ids: sequence(m),
			}),
		);
		break;
	}
}
