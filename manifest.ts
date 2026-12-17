export const libraryVersion = "casting-2";
export const representation = "review-1";
const sheets = [
	"b28af008",
	"65bb8c32",
	"7c0946ed",
	"06793a25",
	"cd535d2b",
	"2a9390c5",
	"5227fc1e",
	"d88f8025",
	"0bb15958",
	"f6c30cf5",
];
export const library = Array.from({ length: 52 }, (_, id) => {
	const original = id < 16;
	const position = (id === 21 ? 53 : id === 28 ? 55 : id) - 16;
	const path = `/portraits/${id}.webp`;
	return {
		id,
		identityId: `casting-${id}`,
		setId: "women",
		path,
		width: original ? 500 : 400,
		height: original ? 756 : 605,
		revealPath: original ? path : `/portraits/full/${id}.webp`,
		revealWidth: 500,
		revealHeight: 756,
		crop: { insetPixels: 6, sourceWidth: 512, sourceHeight: 768 },
		reserved: id >= 40,
		visualRef: `${representation}/${id}`,
		provenance: original
			? `OpenAI ImageGen fictional adult 27–36, sheet ${Math.floor(id / 4)} in filename order, quadrant ${id % 4}`
			: `OpenAI ImageGen fictional adult 28–40, exec-${sheets[Math.floor(position / 4)]}, quadrant ${position % 4}`,
	};
});
export const ids = library.map((p) => p.id);
export const casting = ids.filter((i) => !library[i].reserved);
export const reserve = ids.filter((i) => library[i].reserved);
