import { select as legacySelect } from "./legacy.ts";
import { library } from "./manifest.ts";
import { binary, result, select, rays, score, type Vote } from "./engine.ts";
import { blank, parse, fresh, edition, remove } from "./store.ts";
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
	return (read && m.legacyChallenge ? legacySelect : select)(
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
			const future = (m.legacyChallenge ? legacySelect : select)(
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
		if (h.length === m.target) prepare(library[result(h).portrait].revealPath);
		else for (const i of select(m.seed, h).pair) prepare(library[i].path);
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
	return `<section class="home"><div class="intro">${mark}<h1>You have a type.<br><em>But do you know it?</em></h1><p>20 choices. One discovery.</p>${primary("start", `Discover my type${arrow}`)}
${d.list.length ? btn("collection", "My Mashes") : `<small><svg width="15" height="16" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="8" width="12" height="9" rx="2"/><path d="M5 8V5a3 3 0 016 0v3M8 11v3"/></svg> Private by design</small>`}</div>
<div class="gallery" aria-hidden="true">${[
		[6, 4, 8],
		[2, 1, 7],
		[11, 0, 14],
	]
		.map((col) => `<div>${col.map(photo).join("")}</div>`)
		.join("")}</div>
<footer>Human attraction. <em>Digital intuition.</em></footer></section>`;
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
<h2>${read ? "Read Me" : "Who’s more your type?"}</h2>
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
		model: read && m.legacyChallenge ? 1 : 2,
		answer,
		time: Date.now(),
	});
	m.pending = null;
	if (read && h.length === 10) {
		m.legacyChallenge = false;
		d.page = "report";
	} else if (!read && h.length === m.target) {
		m.editions.push(edition(h));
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
<div class="caption" ${animate ? "inert" : ""}><small>Fictional AI portrait · ${volatile ? "Temporary session" : "Saved on this device"}</small><h1>Meet your <em>Mash.</em></h1>
<p>${e.choices === 0 ? "No direct picks. This is a sample, not a prediction." : e.exploratory || e.choices < 5 ? "An exploratory pick. Refine for a clearer pattern." : e.count === 20 ? "Twenty choices brought you here." : "Ten more choices shaped this edition."}</p>
${primary("refine", `Refine my Mash${arrow}`)}<div class="row">${btn("profile", "Explore my profile")}${btn("share", "Share")}</div></div>
${btn("collection", "‹ &nbsp; My Mashes", "leave")}
${animate ? btn("skip", "Skip motion", "skip") : ""}</section>`;
}
function fingerprint(ctx: CanvasRenderingContext2D, w: number[], size: number) {
	ctx.save();
	ctx.translate(size / 2, size / 2);
	rays(w).forEach((r, i) => {
		ctx.rotate(Math.PI / 72);
		ctx.fillStyle = ["#6B1E3A", "#A76A88", "#6B1E3A", "#D6C8FF"][i % 4];
		ctx.fillRect(0, size * 0.13, size * 0.007, size * r * 0.39);
	});
	ctx.restore();
}
function receipts(h: Vote[], read = false) {
	return `<details><summary>Comparison receipts (${h.length})</summary>${h.map((v, i) => `<div class="receipt">${pad(i + 1)} ${v.pair.map(photo).join("")}<span>${read ? `Predicted ${v.prediction ? "right" : "left"} · ` : ""}${["Picked left", "Picked right", "Tie", "Neither"][v.answer]}</span></div>`).join("")}</details>`;
}
function profile() {
	const m = current(),
		e = m.editions.at(-1)!,
		h = m.events.slice(0, e.count),
		seen = h.filter((v) => v.pair.includes(e.portrait)),
		wins = seen.filter((v) => v.pair[v.answer] === e.portrait);
	return `${header()}<article><small>Edition ${pad(m.editions.length)} · ${date(e.time)}</small><h2>Your profile</h2><div class="duo">${photo(e.portrait)}<canvas width="640" height="640" aria-label="Abstract fingerprint"></canvas></div>
<h3>Your attraction fingerprint</h3><p>${e.version === 1 ? "An abstract map of your original portrait choices." : "An abstract map of the visual patterns in your choices."}</p>
<p>${e.choices} direct picks in ${e.count} comparisons. ${e.choices < 5 || e.exploratory ? "There’s little evidence yet. Try another round." : e.version === 2 ? "Your Mash comes from a separate set of portraits. Your choices shaped how we compared them." : `You picked this portrait ${wins.length} of the ${seen.length} times it appeared.`}</p>
${receipts(h)}${primary("refine", "Refine my Mash · 10 more")}${btn("share", "Share edition")}
<h3>Read Me</h3><p>Can your profile predict ten picks? Predictions lock before each choice. Your profile stays frozen.</p>${btn("read", "Play Read Me", "outline")}${m.tests.length ? btn("report", "Last score") : ""}</article>`;
}
function collection() {
	return `${header("home", "Home")}<article><h2>My Mashes</h2>${primary("start", "+ New Mash")}
${d.list
	.map((m, i) => {
		const e = m.editions.at(-1);
		return `<section class="item"><small>Mash ${pad(i + 1)} ${i === d.active ? " · Active" : ""} · ${date(m.created)}</small><h3>${m.events.length} comparisons · ${m.events.filter(binary).length} picks</h3>
<div class="sheet">${m.editions.map((v, j) => btn(`edition:${i}:${j}`, `${photo(v.portrait)}Edition ${pad(j + 1)}<br>${v.count} rounds<br>${date(v.time)}`)).join("")}</div>
${btn(`open:${i}`, !e || m.pending ? "Resume" : "Your profile", "outline")}${btn(`reset:${i}`, "Reset")}${btn(`delete:${i}`, "Delete")}</section>`;
	})
	.join("")}</article>`;
}
function content() {
	const m = current();
	switch (d.page) {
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
			return `${header("home", "Home")}<article class="start"><h2>Before you begin</h2><div class="strip">${[4, 1, 2].map(photo).join("")}</div><h3>Women · ${library.length} portraits</h3><p>Our first collection features fictional, AI-generated adults. Pick who’s more your type in each pair.</p><p>Your choices stay in this browser.</p><label><input type="checkbox" id="adult"> I’m 18 or older</label><button class="primary" disabled data-action="begin">Begin discovery ${arrow}</button></article>`;
		case "settings":
			return `${header()}<article><h2>Settings</h2><p>Choices, editions and Read Me scores are stored only in this browser. Exported files remain separate.</p>${btn("clear", "Delete all local data", "outline")}</article>`;
		case "report": {
			const h = m.tests.at(-1)!;
			return `${header("profile", "Profile")}<article><small>Read Me · frozen predictions</small><h2>${score(h)} correct</h2><p>${h.filter((v) => !binary(v)).length} excluded. Only direct picks count. Ten rounds are a small sample.</p>${receipts(h, true)}${primary("score", "Preview score card")}</article>`;
		}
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
function render() {
	const focus = document.activeElement?.getAttribute("data-action");
	root.innerHTML = content();
	if (d.page === "play") {
		const pending = current().pending;
		requestAnimationFrame(() => {
			if (d.page === "play" && pending === current().pending) ahead();
		});
	}
	if (d.page === "profile" || d.page === "cover")
		prepare(library[current().editions.at(-1)!.portrait].revealPath);

	animate = false;
	save();
	if (volatile)
		root.insertAdjacentHTML(
			"afterbegin",
			"<strong>Storage unavailable. Temporary session only.</strong>",
		);
	const canvas = root.querySelector("canvas");
	if (canvas)
		fingerprint(canvas.getContext("2d")!, current().editions.at(-1)!.w, 640);
	if (d.page === "play" && focus?.startsWith("vote"))
		root
			.querySelector<HTMLElement>(`[data-action="${focus}"]`)
			?.focus({ preventScroll: true });
	else root.focus({ preventScroll: true });
	window.scrollTo(0, 0);
}
function dialog(html: string) {
	modal.innerHTML = html + btn("close", "Close");
	if (!modal.open) modal.showModal();
}
async function share(kind: string) {
	const m = current(),
		e = m.editions.at(-1)!;
	dialog(
		`<h3>Preview export</h3><canvas width="800" height="1100"></canvas>${btn("share", "Portrait")}${btn("art", "Fingerprint")}${m.tests.at(-1)?.length === 10 ? btn("score", "Read Me") : ""}${primary("download", "Download PNG")}`,
	);
	const ctx = modal.querySelector("canvas")!.getContext("2d")!;
	ctx.fillStyle = "#F7F3ED";
	ctx.fillRect(0, 0, 800, 1100);
	ctx.fillStyle = "#6B1E3A";
	ctx.textAlign = "center";
	ctx.font = "64px Playfair";
	if (kind === "share") {
		const img = prepare(library[e.portrait].revealPath);
		const download = modal.querySelector<HTMLButtonElement>(
			"[data-action=download]",
		)!;
		download.disabled = true;
		try {
			await img.decode();
		} catch {
			if (download.isConnected)
				return dialog("Portrait unavailable. Reload to retry.");
		}
		if (!download.isConnected) return;
		download.disabled = false;
		if (!img.naturalWidth)
			return dialog("Portrait unavailable. Reload to retry.");
		ctx.drawImage(img, 0, 0, 500, 556, 0, 0, 800, 890);
	} else if (kind === "art") fingerprint(ctx, e.w, 800);
	else ctx.fillText(`${score(m.tests.at(-1)!)} correct`, 400, 460);
	ctx.fillText(
		kind === "share"
			? "Meet my Mash."
			: kind === "art"
				? "My fingerprint"
				: "Read Me",
		400,
		990,
	);
	ctx.font = "28px Inter";
	ctx.fillText(
		`FaceMash AI  ·  ${kind === "share" ? "Fictional portrait" : kind === "art" ? "Abstract choice pattern" : "Direct picks only"}`,
		400,
		1050,
	);
}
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
		case "close":
			return modal.close();

		case "reload":
			return location.reload();
		case "share":
		case "score":
		case "art":
			return share(a);
		case "download": {
			const link = document.createElement("a");
			link.download = "FaceMash.png";
			link.href = modal.querySelector("canvas")!.toDataURL();
			return link.click();
		}
		case "edition": {
			const e = d.list[+i].editions[+j];
			return dialog(
				`${photo(e.portrait)}<p>Edition ${pad(+j + 1)} · ${e.choices} direct picks</p>${btn(`replay:${i}`, "Latest Mash")}`,
			);
		}
		case "replay":
			modal.close();
			d.active = +i;
			d.page = "cover";
			break;
		case "begin":
			d.list.unshift(fresh());
			d.active = 0;
			d.page = "play";
			break;
		case "open":
			d.active = +i;
			d.page =
				current().pending || current().events.length < current().target
					? "play"
					: "profile";
			break;
		case "read":
		case "refine":
			if (!m.pending && m.events.length === m.target) {
				if (a === "read") m.tests.push([]);
				else m.target += 10;
			}
			d.page = "play";
			break;
		case "undo": {
			const test = m.tests.at(-1);
			const previous = (test && test.length < 10 ? test : m.events).pop();
			if (previous)
				m.pending = { pair: previous.pair, prediction: previous.prediction };
			break;
		}
		case "reset":
		case "delete":
		case "clear":
			if (
				!confirm(
					a === "clear"
						? "Delete all Mashes, editions and choices from this browser?"
						: `${a === "reset" ? "Reset" : "Delete"} Mash ${pad(+i + 1)} and erase its choices, scores and editions?`,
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
			d.active = +i;
			remove(d, a === "reset");
			break;
		default:
			d.page = a;
	}
	render();
};
document.onkeydown = (e) => {
	if (d.page !== "play" || e.repeat || modal.open) return;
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
