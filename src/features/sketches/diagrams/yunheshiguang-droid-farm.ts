import type { Diagram, DiagramItem } from "../../../lib/diagram.ts";

const fleet = [216, 254, 292].flatMap((x) => [154, 208].map((y) => ({ x, y })));

export default {
	caption: "Fleet control path",
	description:
		"Block diagram: a Tauri shell with a React and TypeScript UI calls Rust commands through generated Protobuf contracts, and those commands drive ADB and scrcpy across a fleet of Android devices in batches.",
	height: 272,
	width: 340,
	items: [
		{ h: 46, label: "Tauri shell", sub: "React · TypeScript UI", type: "box", w: 156, x: 12, y: 10 },
		{
			points: [
				[90, 58],
				[90, 96],
			],
			type: "arrow",
		},
		{ kind: "small", text: "generated protobuf", type: "text", x: 100, y: 80 },
		{ h: 46, label: "Rust commands", sub: "devices · groups · tasks", type: "box", w: 156, x: 12, y: 98 },
		{
			points: [
				[90, 146],
				[90, 182],
			],
			type: "arrow",
		},
		{ h: 40, label: "ADB · scrcpy", type: "box", w: 156, x: 12, y: 184 },
		{
			points: [
				[170, 204],
				[200, 196],
			],
			type: "arrow",
		},
		{ dashed: true, h: 140, type: "frame", w: 130, x: 202, y: 124 },
		{ kind: "small", text: "Fleet", type: "text", x: 214, y: 143 },
		...fleet.map(({ x, y }, index): DiagramItem => ({
			fill: index === 2,
			h: 44,
			type: "phone",
			w: 26,
			x,
			y,
		})),
		{ kind: "note", text: "one action,", type: "text", x: 214, y: 66 },
		{ kind: "note", text: "the whole batch", type: "text", x: 214, y: 82 },
		{
			accent: true,
			points: [
				[280, 90],
				[290, 104],
				[280, 120],
			],
			type: "arrow",
		},
	],
} satisfies Diagram;
