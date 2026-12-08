import { describe, expect, it } from "vitest";
import {
	arrowHeadPath,
	ellipsePath,
	polylinePath,
	rectPath,
	renderDiagram,
	roundedRectPath,
	splinePath,
	type Diagram,
} from "../../src/lib/diagram.ts";
import type { CatalogEntry } from "../../src/features/projects/catalog.ts";
import { figurePanels } from "../../src/features/projects/figures.ts";
import { diagrams, getDiagram } from "../../src/features/sketches/registry.ts";

const sample: Diagram = {
	description: "sample",
	height: 120,
	items: [
		{ h: 30, label: "A", type: "box", w: 60, x: 10, y: 10 },
		{
			points: [
				[70, 25],
				[110, 25],
			],
			type: "arrow",
		},
		{ fill: true, h: 30, label: "B", sub: "sub", type: "box", w: 60, x: 110, y: 10 },
		{
			dashed: true,
			points: [
				[10, 90],
				[60, 70],
				[150, 90],
			],
			type: "arrow",
		},
		{ type: "check", x: 10, y: 50 },
		{ h: 8, type: "bar", w: 40, x: 30, y: 50 },
		{ kind: "small", text: "note", type: "text", x: 5, y: 110 },
	],
	width: 180,
};

describe("path helpers", () => {
	it("writes plain shapes with short numbers", () => {
		expect(rectPath(1, 2, 30, 4.123)).toBe("M1 2h30v4.12h-30z");
		expect(roundedRectPath(0, 0, 20, 10, 3)).toBe(
			"M3 0h14a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h-14a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3z",
		);
		expect(ellipsePath(10, 10, 4, 2)).toBe("M6 10a4 2 0 1 0 8 0a4 2 0 1 0 -8 0z");
		expect(
			polylinePath(
				[
					[0, 0],
					[5, 5],
				],
				true,
			),
		).toBe("M0 0L5 5z");
	});

	it("never rounds a corner past half a side", () => {
		expect(roundedRectPath(0, 0, 4, 20, 3)).toContain("a2 2 ");
	});

	it("threads a spline through every point", () => {
		const d = splinePath([
			[0, 0],
			[10, 10],
			[20, 0],
		]);
		expect(d.startsWith("M0 0C")).toBe(true);
		expect(d).toContain(" 10 10C");
		expect(d.endsWith(" 20 0")).toBe(true);
		expect(splinePath([])).toBe("");
	});

	it("points an arrow head at its tip", () => {
		expect(arrowHeadPath([10, 0], 0)).toMatch(/^M10 0L3\.\d+ 2\.\d+L3\.\d+ -2\.\d+z$/);
	});
});

describe("diagram renderer", () => {
	const rendered = renderDiagram(sample);

	it("is a pure function of the diagram", () => {
		expect(renderDiagram(sample)).toEqual(rendered);
		expect(rendered).toMatchObject({ height: 120, width: 180 });
	});

	it("outlines boxes and washes the filled ones", () => {
		expect(rendered.paths[0]).toEqual({ accent: false, d: "M10 10h60v30h-60z", kind: "stroke", width: 1.1 });
		expect(rendered.paths.filter((path) => path.kind === "tint")).toEqual([
			{ accent: true, d: "M110 10h60v30h-60z", kind: "tint", width: 0 },
		]);
		expect(rendered.texts.filter((entry) => entry.onFill).map((entry) => entry.text)).toEqual(["B", "sub"]);
		expect(rendered.texts.find((entry) => entry.text === "A")).toMatchObject({ anchor: "middle", x: 40 });
	});

	it("draws an arrow as a shaft that stops inside a solid head", () => {
		const shaft = rendered.paths.find((path) => path.d.startsWith("M70 25"));
		expect(shaft).toMatchObject({ d: "M70 25L105.8 25", kind: "stroke" });
		expect(rendered.paths.filter((path) => path.kind === "solid")).toHaveLength(2);
	});

	it("curves an arrow that has more than two points and keeps it dashed", () => {
		const curved = rendered.paths.find((path) => path.kind === "dashed");
		expect(curved?.d.startsWith("M10 90C")).toBe(true);
	});

	it("keeps colour for the tick and grey for placeholder bars", () => {
		expect(rendered.paths.filter((path) => path.accent && path.kind === "stroke")).toHaveLength(1);
		expect(rendered.paths.find((path) => path.kind === "muted")).toMatchObject({
			d: "M30 50h40v8h-40z",
			width: 0,
		});
		expect(rendered.texts.find((entry) => entry.kind === "small")).toMatchObject({
			anchor: "start",
			text: "note",
		});
	});
});

describe("registered diagrams", () => {
	it.each(Object.entries(diagrams))("%s is described and keeps its text on the sheet", (_key, diagram) => {
		expect(diagram.description.length).toBeGreaterThan(20);
		const { texts } = renderDiagram(diagram);
		expect(texts.length).toBeGreaterThan(0);
		for (const entry of texts) {
			expect(entry.x, entry.text).toBeGreaterThanOrEqual(0);
			expect(entry.x, entry.text).toBeLessThanOrEqual(diagram.width);
			expect(entry.y, entry.text).toBeGreaterThan(0);
			expect(entry.y, entry.text).toBeLessThanOrEqual(diagram.height);
		}
	});

	it("names the file to add for an unknown key", () => {
		expect(() => getDiagram("nope")).toThrow(/diagrams\/nope\.ts/);
	});
});

describe("figure panels", () => {
	const [sketch = "", wireframe = ""] = Object.keys(diagrams);
	const entry = (repo?: { stars: number; points: number }) =>
		({
			data: { sketch, wireframe },
			repo: repo && {
				fetchedAt: "2026-10-02T00:00:00Z",
				history: Array.from({ length: repo.points }, (_, index) => ({
					date: `2026-0${index + 1}-01T00:00:00Z`,
					stars: Math.round((repo.stars * (index + 1)) / repo.points),
				})),
				stars: repo.stars,
			},
		}) as unknown as CatalogEntry;

	it("pairs the design with the interface sketch when there is no star history worth plotting", () => {
		for (const panels of [
			figurePanels(entry()),
			figurePanels(entry({ points: 8, stars: 40 })),
			figurePanels(entry({ points: 4, stars: 202 })),
		]) {
			expect(panels.map((panel) => panel.label)).toEqual(["a", "b"]);
			expect(panels[1]?.diagram).toBe(getDiagram(wireframe));
		}
	});

	it("shows the star history instead once a project has one", () => {
		const panels = figurePanels(entry({ points: 6, stars: 501 }));
		expect(panels[0]?.diagram).toBe(getDiagram(sketch));
		expect(panels[1]?.caption).toBe("GitHub stars over time, as of Oct. 2026");
	});
});
