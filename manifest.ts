export const library = Array.from({ length: 16 }, (_, id) => ({
	id,
	path: `/portraits/${id}.webp`,
	setId: "women",
	width: 500,
	height: 756,
	provenance: `OpenAI ImageGen fictional adult 27–36, sheet ${Math.floor(id / 4)} in filename order, quadrant ${id % 4}`,
}));
export const ids = library.map((p) => p.id);
