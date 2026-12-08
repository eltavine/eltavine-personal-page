import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import { sectionNumber } from "../../config/site.ts";
import { letter, roman } from "../../lib/format.ts";

export interface CatalogEntry {
	id: string;
	data: CollectionEntry<"projects">["data"];
	/** Subsection letter under the projects section; also the project's mark in the stack table. */
	letter: string;
	/** "I-A": how the rest of the page refers to the project's subsection. */
	section: string;
	figure: number;
	/** Number in the reference list; public projects only. */
	citation: number | undefined;
	repo: CollectionEntry<"repos">["data"] | undefined;
}

/** Every project in page order, with the numbers the paper refers to it by. */
export async function loadCatalog(): Promise<CatalogEntry[]> {
	const projects = (await getCollection("projects")).sort((a, b) => a.data.order - b.data.order);
	const numeral = roman(sectionNumber("projects"));
	const catalog: CatalogEntry[] = [];
	let citations = 0;
	for (const [index, { data, id }] of projects.entries()) {
		const mark = letter(index + 1);
		catalog.push({
			citation: data.github ? ++citations : undefined,
			data,
			figure: index + 1,
			id,
			letter: mark,
			repo: data.github ? (await getEntry("repos", data.github))?.data : undefined,
			section: `${numeral}-${mark}`,
		});
	}
	return catalog;
}
