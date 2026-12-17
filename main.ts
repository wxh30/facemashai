import {
	compatible,
	visible,
	react,
	advance,
	sequence,
	bookmark,
	entryPhotos,
	introPhotos,
} from "./explore.ts";
import {
	point,
	fingerprint,
	storyPicks,
	tally,
	change,
	signature,
	snapshot,
	type Edition,
} from "./identity.ts";
import { select as legacySelect } from "./legacy.ts";
import { editorial, library } from "./manifest.ts";
import {
	aesthetics,
	universe,
	v2,
	result,
	select,
	type Vote,
} from "./engine.ts";
import { blank, parse, fresh, refine, edition, remove } from "./store.ts";
const root = document.querySelector("main") as HTMLElement,
	modal = document.querySelector("dialog") as HTMLDialogElement;
const key = "facemash-v3",
	logo = "/brand/facemash-logo.png";
// Limit live preloads to a single round of lookahead.
const cache = new Map<string, HTMLImageElement>();
function prepare(path: string) {
	let img = cache.get(path);
	if (!img) {
		img = new Image();
		img.src = path;
		img.decode().catch(() => cache.delete(path));
		cache.set(path, img);
		if (cache.size > 14) cache.delete(cache.keys().next().value!);
	}
	return img;
}
function schedule() {
	const m = current(),
		test = m.tests.at(-1),
		read = test && test.length < 10;
	return (
		read && m.legacyChallenge
			? legacySelect
			: m.version === 2
				? v2.select
				: m.libraryVersion === "casting-5"
					? aesthetics.select
					: m.libraryVersion === "casting-4"
						? universe.select
						: select
	)(
		m.seed,
		m.events,
		read ? test : null,
		undefined,
		read ? m.tests.slice(0, -1).flat() : [],
	);
}
function ahead() {
	const m = current(),
		pending = m.pending;
	if (!pending) return;
	for (const i of pending.pair) prepare(library[i].path);
	const test = m.tests.at(-1);
	if (test && test.length < 10) {
		if (test.length < 9) {
			const future = (
				m.legacyChallenge
					? legacySelect
					: m.version === 2
						? v2.select
						: m.libraryVersion === "casting-5"
							? aesthetics.select
							: m.libraryVersion === "casting-4"
								? universe.select
								: select
			)(
				m.seed,
				m.events,
				[...test, { ...pending, answer: 3, time: 0 }],
				undefined,
				m.tests.slice(0, -1).flat(),
			);
			for (const i of future.pair) prepare(library[i].path);
		}
		return;
	}
	for (const answer of [0, 1, 2, 3]) {
		const h = m.events.concat({ ...pending, answer, time: 0 });
		if (h.length === m.target)
			prepare(
				library[
					(m.version === 2
						? v2.result
						: m.libraryVersion === "casting-5"
							? aesthetics.result
							: m.libraryVersion === "casting-4"
								? universe.result
								: result)(h).portrait
				].revealPath,
			);
		else
			for (const i of (m.version === 2
				? v2.select
				: m.libraryVersion === "casting-5"
					? aesthetics.select
					: m.libraryVersion === "casting-4"
						? universe.select
						: select)(m.seed, h).pair)
				prepare(library[i].path);
	}
}
let d = blank(),
	locked = false,
	animate = false,
	volatile = false;
const current = () => d.list[d.active];
const btn = (action: string, title: string, cls = "") =>
	`<button class="${cls}" data-action="${action}">${title}</button>`;
const primary = (a: string, t: string) => btn(a, t, "primary");
const photo = (n: number) => `<img alt="" src="${library[n].path}">`;
const mark = `<img class="logo" src="${logo}" alt="FaceMash AI">`;
const arrow =
	'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const date = (n: number) =>
	new Date(n).toLocaleDateString("en", {
		month: "short",
		day: "numeric",
		year: "numeric",
	});
const pad = (n: number) => String(n).padStart(2, "0");
function tiles(count: number) {
	// Four by five pieces in artwork space, excluding the outer ivory margin.
	return `<div class="tiles" aria-hidden="true">${Array.from(
		{ length: 20 },
		(_, i) => {
			const n = (i * 7 + 5) % 20,
				x = n % 4,
				y = Math.floor(n / 4);
			const left = 9 + 21.5 * x,
				top = 16 + 15.6 * y;
			return `<img src="${logo}" alt="" class="${i < count ? "placed" : ""}" style="clip-path: inset(${top}% ${100 - left - 21.5}% ${100 - top - 15.6}% ${left}%);--dx:${(x - 1.5) * 8}px">`;
		},
	).join("")}</div>`;
}
function home() {
	return `<section class="opening">
<div class="mast">${mark} FaceMash <em>AI</em></div>
<div class="front" aria-hidden="true">${entryPhotos.map(photo).join("")}</div>
<div class="invitation"><h1>You have a type.<br><em>But do you know it?</em></h1>
<p>20 choices. One personal discovery.</p>
${primary("start", `Discover my type ${arrow}`)}
${d.list.length ? btn("collection", "My Mashes", "underline") : "<footer>Human attraction. <em>Digital intuition.</em></footer>"}</div></section>`;
}
function header(back = "collection", label = "My Mashes") {
	return `<header>${btn(back, `‹ &nbsp; ${label}`)}${mark}${btn("settings", "Settings")}</header>`;
}
function play() {
	const m = current(),
		test = m.tests.at(-1),
		read = test && test.length < 10,
		h = read ? test : m.events,
		total = read || m.target > 20 ? 10 : 20,
		n = read ? h.length : h.length - m.target + total;
	m.pending ??= schedule();
	const { pair } = m.pending;
	return `<section class="game"><header>${btn("collection", "× &nbsp; Exit")}${tiles(Math.floor((n * 20) / total))}<span aria-live="polite">${pad(n + 1)} / ${total}</span></header>
<h2>${read ? "Read Me" : "Who’s more <em>your type?</em>"}</h2>
<div class="pair">${pair.map((p, i) => `<button data-action="vote${i}" aria-label="Choose ${i ? "right" : "left"} portrait">${photo(p)}</button>`).join("")}</div>
<div class="row">${btn("vote2", "Too close to call", "outline")}${btn("vote3", "Neither", "outline")}</div>
<button data-action="undo" ${n ? "" : "disabled"}>↶ &nbsp; Undo</button><div class="wait" role="status"></div></section>`;
}
async function vote(answer: number, b: HTMLElement) {
	const m = current(),
		test = m.tests.at(-1),
		read = test && test.length < 10,
		h = read ? test : m.events;
	const game = root.querySelector<HTMLElement>(".game");
	if (!m.pending || locked || !game) return;
	locked = true;
	b.classList.add("snap");
	h.push({
		...m.pending,
		model: read && m.legacyChallenge ? 1 : m.version,
		answer,
		time: Date.now(),
	});
	m.pending = null;
	if (read && h.length === 10) {
		m.legacyChallenge = false;
		d.page = "report";
	} else if (!read && h.length === m.target) {
		m.editions.push(edition(h, m.version, m.libraryVersion));
		d.page = "cover";
		animate = true;
	} else m.pending = schedule();
	save();
	navigator.vibrate?.(animate ? 32 : 10);
	const paths = m.pending
		? m.pending.pair.map((i) => library[i].path)
		: animate
			? [library[m.editions.at(-1)!.portrait].revealPath]
			: [];
	const total = read || m.target > 20 ? 10 : 20;
	const done = read ? h.length : h.length - m.target + total;
	const mark = game.querySelector<HTMLElement>(".tiles")!;
	mark.querySelectorAll("img").forEach((tile, i) => {
		tile.classList.toggle("placed", i < (done * 20) / total);
	});
	mark.classList.toggle("complete", done === total);
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const delay = (ms: number) =>
		new Promise<void>((resolve) => setTimeout(resolve, ms));
	const notice = setTimeout(() => {
		if (game.isConnected)
			game.querySelector(".wait")!.textContent = "Loading portrait…";
	}, 480);
	const images = paths.map(prepare);
	let deadline = 0;
	try {
		await Promise.all([
			delay(reduced ? 80 : animate ? 180 : 108),
			Promise.race([
				Promise.all(images.map((img) => img.decode())),
				new Promise((_, reject) => {
					deadline = window.setTimeout(reject, 12000);
				}),
			]),
		]);
	} catch {
		if (game.isConnected) unavailable();
		return;
	} finally {
		clearTimeout(notice);
		clearTimeout(deadline);
	}
	if (!game.isConnected) return;
	game.querySelector(".wait")!.textContent = "";
	if (d.page === "play") {
		const counter = game.querySelector("header span")!;
		counter.textContent = `${pad(done + 1)} / ${total}`;
		game.querySelector<HTMLButtonElement>("[data-action=undo]")!.disabled =
			false;
		b.classList.remove("snap");
		const buttons = game.querySelectorAll(".pair button");
		buttons.forEach((button, i) => {
			const incoming = images[i].cloneNode() as HTMLImageElement;
			incoming.alt = "";
			incoming.className = "incoming";
			button.append(incoming);
		});
		if (!reduced) await delay(108);
		if (!game.isConnected) return;
		buttons.forEach((button) => {
			button.firstElementChild?.remove();
		});
		locked = false;
		const pending = m.pending;
		requestAnimationFrame(() => {
			if (game.isConnected && m.pending === pending) ahead();
		});
		return;
	}
	locked = false;
	if (!animate || reduced) {
		animate = false;
		render();
		return;
	}
	// Keep the previous frame mounted under the photographic reveal.
	const from = mark.getBoundingClientRect();
	game.inert = true;
	game.insertAdjacentHTML("afterend", cover());
	animate = false;
	const scene = root.querySelector<HTMLElement>(".motion")!;
	const flying = scene.querySelector<HTMLElement>(".flight")!;
	flying.style.setProperty("--startY", `${from.top + from.height / 2}px`);
	flying.style.setProperty("--startScale", String(from.width / 166));
	mark.style.visibility = "hidden";
	root.focus({ preventScroll: true });
	const finish = () => {
		if (!scene.isConnected || !scene.classList.contains("motion")) return;
		game.remove();
		scene.classList.remove("motion");
		scene.querySelector(".skip")?.remove();
		flying.remove();
		scene.querySelector<HTMLElement>(".caption")!.inert = false;
		root.focus({ preventScroll: true });
	};
	scene.querySelector(".skip")!.addEventListener("click", (event) => {
		event.stopPropagation();
		finish();
	});
	scene.querySelector(".caption")!.addEventListener("animationend", (event) => {
		if ((event as AnimationEvent).animationName === "continueIn") finish();
	});
	setTimeout(finish, 1850);
}
function unavailable() {
	locked = false;
	animate = false;
	root.innerHTML = `<article><h2>Portrait unavailable</h2><p>Reload to retry this portrait.</p>${primary("reload", "Retry")}${btn("collection", "My Mashes")}</article>`;
}
function cover() {
	const m = current(),
		e = m.editions.at(-1)!;
	return `<section class="cover ${animate ? "motion" : ""}"><img alt="Your fictional portrait" src="${library[e.portrait].revealPath}">${animate ? `<div class="flight">${mark}</div>` : ""}
<div class="caption" ${animate ? "inert" : ""}><small>Edition ${pad(m.editions.length)} · ${volatile ? "Temporary" : "Saved in My Mashes"} · Fictional AI portrait</small><h1>Meet your <em>Mash.</em></h1>
<p>${e.choices === 0 ? "No direct picks. This is a sample, not a prediction." : e.exploratory || e.choices < 5 ? "An exploratory pick. Refine for a clearer pattern." : e.count === 20 ? "Twenty choices. One discovery." : "Ten more choices shaped this edition."}</p>
${primary("profile", `See my discovery ${arrow}`)}<div class="row">${btn("share", "Share portrait")}</div></div>
${btn("collection", "‹ &nbsp; My Mashes", "leave")}
${animate ? btn("skip", "Skip motion", "skip") : ""}</section>`;
}
function viewing() {
	const m =
		d.list.find((item) => item.editions.some((e) => e.id === d.view)) ??
		current();
	const i = m.editions.findIndex((e) => e.id === d.view);
	return { m, ...snapshot(m, i < 0 ? m.editions.length - 1 : i) };
}
function receipt(v: Vote, n: number, read = false) {
	return `<figure class="record"><figcaption>Round ${pad(n)}${v.answer === 2 ? " · Too close to call" : v.answer === 3 ? " · Neither" : ""}${read ? ` · Predicted ${v.prediction ? "right" : "left"}` : ""}</figcaption>
<div class="duo replay">${v.pair.map((id, k) => `<div class="${v.answer === k ? "picked" : ""}"><img loading="lazy" src="${library[id].path}" alt="${k ? "Right" : "Left"} portrait">${v.answer === k ? "<span>✓ Your pick</span>" : ""}</div>`).join("")}</div></figure>`;
}
function receipts(
	h: Vote[],
	read = false,
	title = "All comparisons",
	source = h,
) {
	return `<details class="records"><summary>${title} · ${h.length}</summary>${h.map((v) => receipt(v, source.indexOf(v) + 1, read)).join("")}</details>`;
}
function compare(a: Edition, b: Edition, index: number) {
	const { same, pattern } = change(a, b);
	return `<section class="evolution"><small>Ten more comparisons</small><h3>${same ? "Your Mash stayed the same." : "A new portrait emerged."}</h3><div class="duo">${[a, b].map((e, _i) => btn(`edition:${index}:${d.list[index].editions.indexOf(e)}`, `${photo(e.portrait)}Edition ${pad(d.list[index].editions.indexOf(e) + 1)}`)).join("")}</div><p>${pattern}</p></section>`;
}
function profile() {
	const { m, e, history: h, index, previous } = viewing(),
		i = d.list.indexOf(m);
	const archived = index < m.editions.length - 1,
		test = m.tests.at(-1);
	const ongoing = m.pending || m.events.length < m.target;
	const challenge = test && test.length < 10;
	const picks = storyPicks(e, h);
	const {
		patterns: observations,
		heading,
		reading,
		report,
	} = signature(m, index);
	return `<div class="resultbar">${header()}</div><article class="identity"><div class="frontispiece">
<div class="folio"><small>${archived ? "From the archive" : `Mash ${pad(i + 1)}`} · Edition ${pad(index + 1)}</small><time>${date(e.time)}</time></div>
<div class="spread"><img src="${library[e.portrait].revealPath}" alt="Your fictional AI portrait"><div><h2>Your <em>Mash.</em></h2><p>${e.count} comparisons<br>${e.choices} direct picks</p>${btn("share", "Share portrait", "underline")}</div></div>
<nav aria-label="This edition">${btn("jump:signature", "Signature")}${btn("jump:patterns", "Patterns")}${btn("jump:archive", "Choices")}</nav></div><div class="chapters">
<section class="signature" tabindex="-1"><small>FaceMash AI &nbsp; / &nbsp; Edition ${pad(index + 1)}</small>
<h3>Your <em>Signature.</em></h3>
<div class="reading"><h4>${heading}</h4><p>${reading}</p></div>
<canvas width="960" height="960" role="img" aria-label="Contour artwork from your recorded choices in edition ${index + 1}"></canvas>
${report?.status === "unresolved" && report.evidence.length ? `<div class="unresolved">${receipts(report.evidence, false, "Revisit the contrasts", h)}</div>` : ""}
${report?.quip ? `<p class="aside">${report.quip}</p>` : ""}
${report && report.motif >= 0 ? `<div class="motif"><div class="strip" data-kind="${report.status}">${[...new Set((report.status === "paired" ? [report.support[0], report.support.at(-1)!] : report.support).map((v) => v.pair[v.answer]))].slice(0, 3).map(photo).join("")}</div><p>You picked ${report.status === "paired" ? "one of these looks" : "the pairing"} in ${report.support.length} of ${report.evidence.length} clear contrasts. Other details changed too.</p>${receipts(report.evidence, false, "See the pairs", h)}</div>` : ""}
${observations.length ? `<div class="trace"><small>Find a detail in the lines</small>${observations.map((o, j) => `<button aria-pressed="false" data-action="trace:${j}">${o.label}</button>`).join("")}<p role="status"></p></div>` : ""}
${primary("art", "Share Signature")}
<details><summary>How to read the lines</summary><p>The shape comes from the balance of your saved preferences. As that balance shifts, the contours bend and the marks move. The same edition always draws the same artwork.</p><p>This is a portrait of your choices. Its complexity doesn’t measure how rare your taste is.</p></details></section>
<section class="patterns"><h3>Your visual patterns</h3>
 ${observations.map((o) => `<div class="observation"><h4>${o.label}</h4><div class="strip">${o.examples.map(photo).join("")}</div><p>In ${o.hits} of ${o.evidence.length} direct picks with a clear difference, you chose the portrait with ${o.label}.</p>${receipts(o.evidence, false, "See all relevant pairs", h)}</div>`).join("")}
 <p class="note">${e.version === 1 ? "This early edition recorded individual portrait choices, so there’s no breakdown by visual detail." : observations.length ? "These details are subjective. Several things changed in each pair, so we can’t tell which one drew you in." : !e.choices ? "There were no direct picks. This portrait is an exploratory sample." : "No single detail cleared the evidence checks. A pair of details can still recur together."}</p></section>
<section class="archive"><h3>Your <em>choices.</em></h3>
${picks.length ? `<div class="proof">${picks.map((p) => `<figure><button data-action="pair:${p.round}" aria-label="Revisit round ${p.round}"><img src="${library[p.id].path}" alt=""><span>Round ${pad(p.round)}</span></button></figure>`).join("")}</div>` : ""}
<p class="note">${e.choices} direct picks · ${tally(h).ties} ties · ${tally(h).neither} neither</p>
${receipts(h)}</section>
${previous ? compare(previous, e, i) : ""}
<section class="continuation"><h3>${archived ? "More editions" : "What’s next?"}</h3>
${
	archived
		? primary(`edition:${i}:${m.editions.length - 1}`, "Latest edition")
		: ongoing
			? primary(`open:${i}`, challenge ? "Resume Read Me" : "Resume refinement")
			: `
<p>${report?.next ?? "Ten more choices create a new edition."} This edition stays yours.</p>
${m.version === 2 ? "<p>Refining uses the newer model.</p>" : ""}
${primary("refine", "Refine my Mash")}
${compatible(m) ? `${btn("explore", "Explore more portraits", "outline")}<p class="note">Browse without changing this Mash.</p>` : ""}
<details class="experiment"><summary>Read Me · Prediction experiment</summary><p>Can FaceMash predict your next ten picks? Your Mash stays frozen.</p>${btn("read", "Play Read Me", "outline")}${test?.length === 10 ? btn("report", "Last result") : ""}</details>`
}
${btn("jump:spread", "↑ Back to my Mash", "back")}</section></div></article>`;
}
function collection() {
	const order = d.list.map((_, i) => i);
	return `${header("home", "Home")}<article class="gallery43"><div class="folio"><h2>My Mashes</h2>${btn("start", "+ New Mash", "underline")}</div>
 <p class="note">A new Mash starts fresh. Refining adds an edition to the same discovery.</p>
 ${
		order
			.map((i) => {
				const m = d.list[i],
					e = m.editions.at(-1),
					test = m.tests.at(-1),
					read = test && test.length < 10;
				const unfinished = read || m.events.length < m.target;
				const action = read
					? `Resume Read Me · ${test.length}/10`
					: `Resume ${e ? "refinement" : "discovery"} · ${m.events.length - (e?.count ?? 0)}/${e ? 10 : 20}`;
				return `<section class="volume"><div class="folio"><small>Mash ${pad(i + 1)}</small><time>${date(m.created)}</time></div>
${e ? btn(unfinished ? `edition:${i}:${m.editions.length - 1}` : `open:${i}`, `${photo(e.portrait)}<span><small>Latest edition</small><strong>Nº ${pad(m.editions.length)}</strong>${e.count} comparisons<br>My discovery →</span>`, "feature") : "<h3>Discovery in progress</h3>"}
${compatible(m) ? `<div class="routes">${btn(`destination:${i}:explore`, "Explore ↓")}${btn(`destination:${i}:saved`, `Saved (${m.browse.saved.length})`)}</div>` : ""}
${unfinished ? primary(`open:${i}`, action) : ""}
${
	m.editions.length > 1
		? `<h3>Earlier editions</h3><div class="sheet">${m.editions
				.slice(0, -1)
				.map((v, j) =>
					btn(
						`edition:${i}:${j}`,
						`${photo(v.portrait)}Edition ${pad(j + 1)}<br>${date(v.time)}`,
					),
				)
				.join("")}</div>`
		: ""
}
 <details><summary>Reset or delete</summary>${btn(`reset:${i}`, "Reset")}${btn(`delete:${i}`, "Delete")}</details></section>`;
			})
			.join("") || "<h3>Your collection is empty.</h3>"
 }</article>`;
}
function report() {
	const h = viewing().m.tests.at(-1) ?? [],
		r = tally(h);
	return `${header("profile", "My Mash")}<article class="report"><small>Read Me · ${h.length} of 10</small><h2>${!r.complete ? "Still in play" : !r.eligible ? "No direct picks" : "How did I do?"}</h2>
 ${r.complete && r.eligible ? `<div class="result">${r.correct}<em> / ${r.eligible}</em></div><p>FaceMash predicted ${r.correct} of your ${r.eligible} direct picks.</p>` : ""}
 <p>${r.ties} ties and ${r.neither} neither responses excluded. ${r.complete && !r.eligible ? "No score this time." : "Only direct picks count."}</p>
 ${!r.complete ? primary("play", "Resume Read Me") : r.eligible ? primary("score", "Share result") : ""}
 ${r.complete ? btn("read", "Play again") : ""}${receipts(h, true, "Your picks & predictions")}</article>`;
}
const bookmarkIcon =
	'<svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true"><path d="M2 2h14v18l-7-5-7 5z" stroke="currentColor" stroke-width="1.5"/></svg>';
function explore() {
	const m = current(),
		{ saved, passed } = m.browse;
	const top = `<header>${btn("profile", "‹ My Mash")}${mark}${btn("saved", `Saved (${saved.length})`)}</header>`;
	const { back, feedback } = m.browse;
	const id = visible(m);
	const previous =
		back < passed.length ? btn("backplate", "↑ Previous") : "<span></span>";
	if (id === undefined)
		return `${top}<article class="finish">${saved.length ? `<div class="strip">${saved.slice(-3).map(photo).join("")}</div>` : ""}<h2>You’ve explored<br><em>this collection.</em></h2><p>Your edition is unchanged.</p>${previous}${saved.length ? primary("saved", "View saved portraits") : ""}${btn("profile", "Back to my Mash", "outline")}</article>`;
	if (!back) m.browse.pin = id;
	const markType = (n: number, label: string) =>
		`<button data-action="rate:${id}:${n}" aria-pressed="${feedback[id] === n}" disabled>${label}</button>`;
	return `<section class="explore">${top}
<div class="exTitle"><small>Explore · Mash ${pad(d.active + 1)}</small><h2>${editorial.includes(id) ? "On <em>location.</em>" : "In the <em>studio.</em>"}</h2></div>
<div class="plate" aria-live="polite"><span>Loading portrait…</span></div>
<div class="exControls"><div class="row">${previous}<small>AI portrait · ${pad(passed.length - back + 1)}</small><button data-action="next:${id}" class="forward">Next ↓</button></div>
<div class="controls">${markType(-1, "Not my type")}${markType(1, "My type")}<button data-action="bookmark:${id}" aria-pressed="${saved.includes(id)}" disabled>${bookmarkIcon}<span>${saved.includes(id) ? "Saved" : "Save"}</span></button></div>
<p role="status">${feedback[id] ? "Explore adjusted · Tap again to undo" : "Type choices tune Explore only. Save keeps a photo."}</p></div></section>`;
}
function loadPlate() {
	const plate = root.querySelector<HTMLElement>(".plate");
	if (!plate) return;
	const m = current(),
		id = visible(m)!,
		b = m.browse;
	const next =
		b.back > 1 ? b.passed.at(1 - b.back) : sequence(m, 2)[b.back ? 0 : 1];
	const image = prepare(library[id].revealPath);
	let timer = 0;
	Promise.race([
		image.decode(),
		new Promise((_, reject) => {
			timer = window.setTimeout(reject, 12000);
		}),
	])
		.then(() => {
			if (!plate.isConnected) return;
			image.alt = `Fictional adult portrait ${b.passed.length - b.back + 1}`;
			plate.replaceChildren(image);
			root
				.querySelectorAll<HTMLButtonElement>(".controls button")
				.forEach((b) => {
					b.disabled = false;
				});
			if (next !== undefined) prepare(library[next].revealPath);
		})
		.catch(() => {
			if (!plate.isConnected) return;
			cache.delete(library[id].revealPath);
			plate.innerHTML = `<div>Portrait unavailable${btn("explore", "Retry", "outline")}${btn(`next:${id}`, "Skip portrait")}</div>`;
		})
		.finally(() => clearTimeout(timer));
}
function savedPage() {
	const ids = current().browse.saved;
	return `<header>${btn("explore", "‹ Explore")}${mark}${btn("profile", "My Mash")}</header><article class="saved"><h2>Saved <em>portraits.</em></h2>
 <p>${ids.length ? "Tap a portrait to see it beside your first Mash." : "Save a portrait in Explore to see it here."}</p>
 <div class="savedGrid">${ids.map((id) => `<div><button data-action="inspect:${id}"><img loading="lazy" src="${library[id].path}" alt="Open saved portrait ${ids.indexOf(id) + 1}"></button>${btn(`remove:${id}`, "Remove")}</div>`).join("")}</div>${primary("explore", "Back to Explore")}</article>`;
}

function content() {
	switch (d.page) {
		case "explore":
			return explore();
		case "saved":
			return savedPage();
		case "home":
			return home();
		case "play":
			return play();

		case "cover":
			return cover();
		case "profile":
			return profile();
		case "collection":
			return collection();
		case "start":
			return `${header("home", "Home")}<article class="start"><h2>Go with <em>instinct.</em></h2><div class="strip">${introPhotos.map(photo).join("")}</div><h3>Two faces at a time.</h3><p>Tap the one who’s more your type. After 20 pairs, meet your Mash.</p><p class="note">All ${library.length} women are fictional, AI-generated adults. Your choices stay in this browser.</p><label><input type="checkbox" id="adult"> I’m 18 or older</label><button class="primary" disabled data-action="begin">Begin discovery ${arrow}</button></article>`;
		case "settings":
			return `${header("collection", "My Mashes").replace(btn("settings", "Settings"), "<span></span>")}<article><h2>Settings</h2><p>Choices, editions, Explore feedback, saved portraits and Read Me scores are stored only in this browser. Exported files remain separate.</p>${btn("clear", "Delete all local data", "outline")}</article>`;
		case "report":
			return report();
	}
	return home();
}
function save() {
	try {
		localStorage.setItem(key, JSON.stringify(d));
	} catch {
		volatile = true;
	}
}
let entrance: IntersectionObserver | undefined;
let returnScroll = 0;
function render() {
	entrance?.disconnect();
	if (d.page === "story") d.page = "profile";
	const focus = document.activeElement?.getAttribute("data-action");
	if (!["profile", "report"].includes(d.page)) delete d.view;
	if (
		["profile", "report", "cover"].includes(d.page) &&
		!current()?.editions.length &&
		!d.list.some((m) => m.editions.some((e) => e.id === d.view))
	)
		d.page = "collection";
	if (
		["explore", "saved"].includes(d.page) &&
		(!current() || !compatible(current()))
	)
		d.page = "collection";
	root.innerHTML = content();
	if (d.page === "explore") loadPlate();
	if (d.page === "play") {
		const pending = current().pending;
		requestAnimationFrame(() => {
			if (d.page === "play" && pending === current().pending) ahead();
		});
	}
	if (d.page === "profile" || d.page === "cover")
		prepare(library[viewing().e.portrait].revealPath);

	animate = false;
	save();
	if (volatile)
		root.insertAdjacentHTML(
			"afterbegin",
			"<strong>Storage unavailable. Temporary session only.</strong>",
		);
	const canvas = root.querySelector("canvas");
	if (canvas) {
		fingerprint(canvas.getContext("2d")!, viewing().e.w, canvas.width);
		if (
			!matchMedia("(prefers-reduced-motion: reduce)").matches &&
			"IntersectionObserver" in window
		) {
			entrance = new IntersectionObserver(
				([item], obs) => {
					if (item.isIntersecting) {
						canvas.classList.add("unfold");
						obs.disconnect();
					}
				},
				{ threshold: 0.12 },
			);
			entrance.observe(canvas);
		}
	}
	if (d.page === "play" && focus?.startsWith("vote"))
		root
			.querySelector<HTMLElement>(`[data-action="${focus}"]`)
			?.focus({ preventScroll: true });
	else root.focus({ preventScroll: true });
	window.scrollTo(0, d.page === "profile" ? returnScroll : 0);
	if (d.page === "profile") returnScroll = 0;
}
function dialog(html: string) {
	modal.innerHTML = html + btn("close", "Close");
	if (!modal.open) modal.showModal();
}
let shareFile: File | undefined;
async function share(kind: string) {
	const { m, e, index } = viewing();
	const r = tally(m.tests.at(-1) ?? []);
	if (kind === "score" && (!r.complete || !r.eligible)) return;
	shareFile = undefined;
	dialog(
		`<div class="formats">${kind === "score" ? "Read Me" : btn("share", "Portrait", kind === "share" ? "selected" : "") + btn("art", "Signature", kind === "art" ? "selected" : "")}</div><canvas width="1080" height="1920" aria-label="Image preview"></canvas><div class="send" role="status">Preparing preview…</div>`,
	);
	const canvas = modal.querySelector("canvas")!,
		ctx = canvas.getContext("2d")!;
	const image = prepare(library[e.portrait].revealPath),
		badge = prepare(logo);
	try {
		await Promise.all([
			badge.decode(),
			kind === "share" ? image.decode() : null,
			document.fonts.load("500 90px Playfair"),
			document.fonts.load("italic 500 90px Playfair"),
			document.fonts.load("32px Inter"),
		]);
		if (!canvas.isConnected) return;
		const ivory = "#F7F3ED",
			wine = "#6B1E3A";
		ctx.fillStyle = kind === "score" ? wine : ivory;
		ctx.fillRect(0, 0, 1080, 1920);
		ctx.textAlign = "center";
		function line(t: string, y: number, font: string, color = wine) {
			ctx.font = font;
			ctx.fillStyle = color;
			ctx.fillText(t, 540, y, 990);
		}
		const label = "500 34px Inter";
		if (kind === "share") {
			ctx.drawImage(badge, 54, 24, 109, 127.5);
			ctx.textAlign = "left";
			ctx.fillStyle = wine;
			ctx.font = "500 57px Playfair";
			ctx.fillText("FaceMash AI", 184, 112);
			ctx.textAlign = "right";
			ctx.font = "500 30px Inter";
			ctx.fillText(`EDITION   ${pad(index + 1)}`, 1018, 102);
			ctx.drawImage(image, 60, 178, 960, (960 * image.height) / image.width);
			ctx.textAlign = "left";
			ctx.fillStyle = wine;
			ctx.font = "italic 500 139px Playfair";
			ctx.fillText("My Mash.", 57, 1790);
			ctx.textAlign = "right";
			ctx.font = "500 32px Inter";
			ctx.fillText(date(e.time), 1018, 1778);
			ctx.fillRect(60, 1830, 960, 2);
			ctx.textAlign = "left";
			ctx.font = "500 27px Inter";
			ctx.fillText("FICTIONAL AI PORTRAIT", 60, 1881);
			ctx.textAlign = "right";
			ctx.fillText(`${e.count} COMPARISONS`, 1018, 1881);
		} else if (kind === "art" && e.libraryVersion === "casting-5") {
			const { heading, reading } = signature(m, index);
			ctx.drawImage(badge, 485.5, 72, 109, 127.5);
			line("F A C E M A S H    A I", 264, "500 31px Inter");
			line("My Signature.", 462, "italic 500 134px Playfair");
			ctx.save();
			ctx.translate(70, 442);
			fingerprint(ctx, e.w, 940);
			ctx.restore();
			line(heading, 1416, "italic 500 68px Playfair");
			const font = "400 40px Inter";
			ctx.font = font;
			const lines = [""];
			for (const word of reading.split(" ")) {
				const i = lines.length - 1,
					next = `${lines[i]} ${word}`.trim();
				if (ctx.measureText(next).width > 908) lines.push(word);
				else lines[i] = next;
			}
			lines.forEach((t, i) => {
				line(t, 1512 + i * 55, font);
			});
			ctx.fillStyle = "#D8C7B8";
			ctx.fillRect(106, 1764, 868, 2);
			line(
				`EDITION ${pad(index + 1)}   /   ${e.count} COMPARISONS`,
				1840,
				"500 30px Inter",
			);
		} else if (kind === "art") {
			ctx.drawImage(badge, 485.5, 68, 109, 127.5);
			line("F A C E M A S H    A I", 252, "500 30px Inter");
			ctx.fillStyle = "#D6C8FF";
			ctx.fillRect(430, 318, 220, 5);
			line("My Signature.", 531, "italic 500 142px Playfair");
			ctx.save();
			ctx.translate(0, 515);
			fingerprint(ctx, e.w, 1080);
			ctx.restore();
			line(
				e.choices ? "A portrait of my choices" : "A starting shape",
				1615,
				"500 57px Playfair",
			);
			ctx.fillStyle = "#D8C7B8";
			ctx.fillRect(106, 1710, 868, 2);
			line(
				`EDITION   ${pad(index + 1)}     /     ${e.count} COMPARISONS`,
				1803,
				"500 31px Inter",
			);
		} else {
			line("Read Me", 374, "italic 500 164px Playfair", ivory);
			line("I made the choices.", 538, "500 60px Playfair", ivory);
			line("FaceMash made the predictions.", 622, "500 60px Playfair", ivory);
			ctx.strokeStyle = "#D6C8FF";
			ctx.lineWidth = 2;
			for (let i = 0; i < 18; i++) {
				ctx.beginPath();
				ctx.ellipse(540, 1060, 420, 340, (i * Math.PI) / 18, 0, Math.PI * 2);
				ctx.stroke();
			}
			line(`${r.correct} / ${r.eligible}`, 1100, "500 174px Playfair", ivory);
			line("PREDICTED", 1200, label, ivory);
			line(
				`${10 - r.eligible} of 10 rounds excluded · Direct picks only`,
				1570,
				label,
				ivory,
			);
			ctx.fillStyle = ivory;
			ctx.fillRect(0, 1633, 1080, 287);
		}
		if (kind === "score") {
			ctx.drawImage(badge, 485.5, 1658, 109, 127.5);
			line("FACEMASH AI   /   READ ME", 1850, label);
		}
		const blob = await new Promise<Blob | null>((resolve) =>
			canvas.toBlob(resolve, "image/png"),
		);
		if (!blob) throw Error();
		if (!canvas.isConnected) return;
		shareFile = new File(
			[blob],
			`FaceMash-${kind === "art" ? "Signature" : kind}-${pad(index + 1)}.png`,
			{
				type: "image/png",
			},
		);
		const native = navigator.canShare?.({ files: [shareFile] });
		modal.querySelector(".send")!.innerHTML =
			(native ? primary("native", "Share image") : "") +
			btn("download", "Download PNG", native ? "" : "primary");
	} catch {
		if (canvas.isConnected) dialog("Preview unavailable. Close and try again.");
	}
}
modal.addEventListener(
	"error",
	(event) => {
		if (
			event.target instanceof HTMLImageElement &&
			modal.open &&
			d.page === "saved"
		)
			dialog("Portrait unavailable. Close and tap the portrait to retry.");
	},
	true,
);
document.onchange = () => {
	const adult = root.querySelector<HTMLInputElement>("#adult");
	if (adult)
		root.querySelector<HTMLButtonElement>("[data-action=begin]")!.disabled =
			!adult.checked;
};
document.onclick = (event) => {
	const b = (event.target as Element).closest("button");
	if (!b) return;
	if (locked && b.dataset.action !== "collection") return;
	if (locked) {
		locked = false;
		animate = false;
	}
	const [a, i, j] = (b.dataset.action || "").split(":"),
		m = current();
	if (a.startsWith("vote")) return vote(Number(a.at(-1)), b);
	switch (a) {
		case "trace": {
			const { m, e, index } = viewing(),
				o = signature(m, index).patterns[+i];
			if (!o) return;
			const active = b.getAttribute("aria-pressed") !== "true";
			root.querySelectorAll(".trace button").forEach((el) => {
				el.setAttribute("aria-pressed", String(active && el === b));
			});
			const c = root.querySelector("canvas")!,
				ctx = c.getContext("2d")!,
				size = c.width;
			ctx.clearRect(0, 0, size, size);
			fingerprint(ctx, e.w, size);
			root.querySelector(".trace p")!.textContent = active
				? `The ring marks the part shaped by ${o.label}. You chose that side in ${o.hits} of ${o.evidence.length} clear contrasts.`
				: "";
			if (active) {
				const [x, y] = point(e.w, o.axis / e.w.length, 1);
				ctx.beginPath();
				ctx.arc(
					size * (0.5 + x),
					size * (0.5 + y),
					size * 0.034,
					0,
					Math.PI * 2,
				);
				ctx.strokeStyle = "#6b1e3a";
				ctx.lineWidth = 7;
				ctx.stroke();
			}
			return;
		}
		case "jump": {
			const dest = root.querySelector<HTMLElement>(`.${i}`);
			if (dest) {
				dest.tabIndex = -1;
				dest.focus({ preventScroll: true });
				if (i === "spread") window.scrollTo(0, 0);
				else dest.scrollIntoView({ block: "start" });
			}
			return;
		}
		case "explore":
			if (d.page === "profile") {
				returnScroll = window.scrollY;
				d.active = d.list.indexOf(viewing().m);
			}
			d.page = "explore";
			break;
		case "inspect":
			if (m.browse.saved.includes(+i))
				dialog(
					`<div class="side"><div>${photo(m.editions[0].portrait)}First Mash</div><div><img src="${library[+i].revealPath}" alt="Saved fictional AI portrait">Saved</div></div>`,
				);
			return;
		case "remove":
			if (m.browse.saved.includes(+i)) bookmark(m, +i);
			break;
		case "bookmark": {
			if (visible(m) !== +i) return;
			bookmark(m, +i);
			const saved = m.browse.saved.includes(+i);
			b.setAttribute("aria-pressed", String(saved));
			b.querySelector("span")!.textContent = saved ? "Saved" : "Save";
			root.querySelector("[data-action=saved]")!.textContent =
				`Saved (${m.browse.saved.length})`;
			save();
			return;
		}
		case "destination":
			d.active = +i;
			returnScroll = 0;
			d.page = j;
			break;
		case "rate":
			react(m, +i, +j === 1 ? 1 : -1);
			root
				.querySelectorAll<HTMLButtonElement>('[data-action^="rate:"]')
				.forEach((el) => {
					el.setAttribute(
						"aria-pressed",
						String(
							Number(el.dataset.action!.split(":")[2]) ===
								m.browse.feedback[+i],
						),
					);
				});
			root.querySelector(".exControls p")!.textContent = m.browse.feedback[+i]
				? "Explore adjusted · Tap again to undo"
				: "Feedback removed · Your Mash is unchanged";
			save();
			return;
		case "backplate":
			if (m.browse.back < m.browse.passed.length) m.browse.back++;
			break;
		case "next":
			if (d.page !== "explore") return;
			advance(m, +i);
			break;
		case "pair": {
			const v = viewing().history[Number(i) - 1];
			if (!v || v.answer > 1) return;
			dialog(receipt(v, +i));
			return;
		}
		case "close":
			return modal.close();

		case "reload":
			return location.reload();
		case "share":
		case "score":
		case "art":
			return share(a);
		case "native":
			if (shareFile)
				navigator.share({ files: [shareFile] }).catch((err) => {
					if (err.name !== "AbortError")
						modal
							.querySelector(".send")
							?.insertAdjacentText(
								"afterbegin",
								"Sharing unavailable. Download the PNG instead.",
							);
				});
			return;
		case "download": {
			if (!shareFile) return;
			const link = document.createElement("a");
			link.download = shareFile.name;
			link.href = URL.createObjectURL(shareFile);
			setTimeout(() => URL.revokeObjectURL(link.href), 30000);
			return link.click();
		}
		case "edition":
			d.view = d.list[+i].editions[+j].id;
			d.page = "profile";
			break;

		case "begin":
			d.list.unshift(fresh());
			d.active = 0;
			d.page = "play";
			break;
		case "open":
			delete d.view;
			d.active = +i;
			d.page =
				current().pending || current().events.length < current().target
					? "play"
					: "profile";
			break;
		case "read":
		case "refine": {
			if (d.page === "profile" || d.page === "report")
				d.active = d.list.indexOf(viewing().m);
			const m = current();
			if (!m.pending && m.events.length === m.target) {
				if (a === "read") m.tests.push([]);
				else refine(m);
			}
			d.page = "play";
			break;
		}
		case "undo": {
			const test = m.tests.at(-1);
			const previous = (test && test.length < 10 ? test : m.events).pop();
			if (previous)
				m.pending = { pair: previous.pair, prediction: previous.prediction };
			break;
		}
		case "reset":
		case "delete":
		case "clear": {
			if (
				!confirm(
					a === "clear"
						? "Delete all Mashes, saved portraits, editions and choices from this browser?"
						: `${a === "reset" ? "Reset" : "Delete"} Mash ${pad(+i + 1)} and erase its choices, saved portraits, scores and editions?`,
				)
			)
				return;
			if (a === "clear") {
				d = blank();
				modal.close();
				try {
					localStorage.removeItem(key);
				} catch {
					volatile = true;
				}
				root.innerHTML = home();
				return;
			}
			const active = current();
			d.active = +i;
			remove(d, a === "reset");
			if (a === "delete" && d.list.includes(active))
				d.active = d.list.indexOf(active);
			break;
		}
		default:
			d.page = a;
	}
	render();
};
function turn(direction: number) {
	if (modal.open || d.page !== "explore") return;
	root
		.querySelector<HTMLButtonElement>(
			direction > 0 ? '[data-action^="next:"]' : "[data-action=backplate]",
		)
		?.click();
}
let startY: number | undefined,
	lastWheel = 0;
root.addEventListener(
	"touchstart",
	(e) => {
		startY =
			e.touches.length === 1 && (e.target as Element).closest(".plate")
				? e.touches[0].clientY
				: undefined;
	},
	{ passive: true },
);
root.addEventListener("touchend", (e) => {
	if (startY === undefined) return;
	const diff = startY - e.changedTouches[0].clientY;
	startY = undefined;
	if (Math.abs(diff) > 48) turn(diff);
});
root.addEventListener(
	"wheel",
	(e) => {
		if (!(e.target as Element).closest(".plate") || e.ctrlKey) return;
		const now = performance.now();
		if (now - lastWheel > 350 && Math.abs(e.deltaY) > 8) turn(e.deltaY);
		lastWheel = now;
	},
	{ passive: true },
);
document.onkeydown = (e) => {
	if (e.repeat || modal.open) return;
	if (
		d.page === "explore" &&
		["ArrowRight", "ArrowUp", "ArrowDown", "ArrowLeft"].includes(e.key)
	) {
		e.preventDefault();
		turn(["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1);
		return;
	}
	if (d.page !== "play") return;
	const n = ["ArrowLeft", "ArrowRight", "t", "n"].indexOf(e.key);
	if (n >= 0) {
		e.preventDefault();
		root.querySelector<HTMLButtonElement>(`[data-action=vote${n}]`)?.click();
	}
};
root.addEventListener(
	"error",
	(e) => {
		if (
			e.target instanceof HTMLImageElement &&
			e.target.src.includes("/portraits/") &&
			["cover", "play"].includes(d.page)
		) {
			unavailable();
		}
	},
	true,
);
try {
	let raw = null;
	try {
		raw = localStorage.getItem(key);
	} catch {
		volatile = true;
	}
	d = parse(raw);
	render();
} catch {
	root.innerHTML = `<article><h2>Local data unavailable</h2><p>This save could not be read. Retry or erase the incompatible save to start again.</p>${btn("reload", "Retry")}${btn("clear", "Delete local data")}</article>`;
}
