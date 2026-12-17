import { atlas } from "./atlas.ts";
export const libraryVersion = "casting-4";
export const representation = "depth-1";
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
	"cd914fd4",
	"d0fecfd1",
	"e5a64a37",
	"9e92b9d5",
	"471ff0a3",
	"27c07236",
	"740b17cc",
	"22823202",
	"5bd1a600",
	"0556c012",
	"ffac0d75",
	"38bda2ce",
	"d4cf8c94",
	"356d7552",
];
const additions = [
	0, 3, 4, 5, 8, 10, 12, 14, 16, 17, 19, 21, 22, 24, 25, 26, 29, 31, 32, 34, 35,
	37, 38, 40, 41, 44, 46, 48, 51, 52, 54, 55, 1, 2, 6, 7, 11, 13, 15, 18, 20,
	23, 27, 28, 30, 33, 36, 39, 43, 45, 50, 53,
];
export const library = Array.from({ length: 104 + atlas.length }, (_, id) => {
	if (id >= 104) {
		const { pool, sheet, cell } = atlas[id - 104];
		return {
			id,
			identityId: `casting-${id}`,
			setId: "women",
			path: `/portraits/${id}.webp`,
			width: 264,
			height: 400,
			revealPath: `/portraits/full/${id}.webp`,
			revealWidth: 324,
			revealHeight: 490,
			crop: {
				insetPixels: 9,
				verticalInsetPixels: 11,
				sourceWidth: 341,
				sourceHeight: 512,
			},
			reserved: pool === "reserve",
			visualRef: `${representation}/${id}`,
			provenance: `OpenAI ImageGen fictional adult exec-${sheet}, cell ${cell}`,
		};
	}
	const original = id < 16;
	const position =
		id >= 52
			? 40 + additions[id - 52]
			: (id === 21 ? 53 : id === 28 ? 55 : id) - 16;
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
		reserved: (id >= 40 && id < 52) || id >= 84,
		visualRef: `${representation}/${id}`,
		provenance: original
			? `OpenAI ImageGen fictional adult 27–36, sheet ${Math.floor(id / 4)} in filename order, quadrant ${id % 4}`
			: `OpenAI ImageGen fictional adult 28–40, exec-${sheets[Math.floor(position / 4)]}, quadrant ${position % 4}`,
	};
});
export const ids = library.map((p) => p.id);
export const casting = ids.slice(0, 104).filter((i) => !library[i].reserved);
export const reserve = ids.slice(0, 104).filter((i) => library[i].reserved);

export const editorial = ids.filter(
	(i) => atlas[i - 104]?.pool === "editorial",
);
export const studio = ids.filter(
	(i) => !library[i].reserved && !editorial.includes(i),
);
export const unseen = ids.filter((i) => library[i].reserved);
export const browsePool = studio.concat(editorial);
