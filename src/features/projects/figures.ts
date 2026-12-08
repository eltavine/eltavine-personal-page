import type { Diagram } from "../../lib/diagram.ts";
import { formatMonthYear } from "../../lib/format.ts";
import { starChartDiagram } from "../../lib/star-chart.ts";
import { getDiagram } from "../sketches/registry.ts";
import type { CatalogEntry } from "./catalog.ts";

export type PanelLabel = "a" | "b";

export interface FigurePanel {
	label: PanelLabel;
	diagram: Diagram;
	caption: string;
}

/** Stargazers are sampled once per hundred, so a curve only has a shape worth a panel after a few hundred stars. */
const MIN_STARS = 100;
const MIN_POINTS = 6;

/** Panel (a) is the design; panel (b) is the public star history when there is one, else the interface sketch. */
export function figurePanels({ data, repo }: CatalogEntry): FigurePanel[] {
	const panels: Omit<FigurePanel, "label">[] = [];
	if (data.sketch) {
		const diagram = getDiagram(data.sketch);
		panels.push({ caption: diagram.caption ?? diagram.description, diagram });
	}
	const chart =
		repo && repo.stars >= MIN_STARS && repo.history.length >= MIN_POINTS
			? starChartDiagram(repo.history, "Stars")
			: null;
	if (chart && repo) {
		panels.push({
			caption: `GitHub stars over time, as of ${formatMonthYear(repo.fetchedAt)}`,
			diagram: chart,
		});
	} else if (data.wireframe) {
		const diagram = getDiagram(data.wireframe);
		panels.push({ caption: diagram.caption ?? diagram.description, diagram });
	}
	return panels.map((panel, index) => ({ ...panel, label: index === 0 ? "a" : "b" }));
}
