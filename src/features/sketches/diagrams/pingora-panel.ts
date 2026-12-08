import type { Diagram } from "../../../lib/diagram.ts";

export default {
	caption: "Config pipeline and release safety",
	description:
		"Block diagram: a versioned DSL goes through the compiler to an engine-neutral IR and ports and adapters, then through CAS activation with atomic snapshots into the Pingora data plane, with a Last Known Good snapshot as the rollback path.",
	height: 300,
	width: 340,
	items: [
		{ h: 34, label: "Versioned DSL", type: "box", w: 156, x: 12, y: 10 },
		{
			points: [
				[90, 46],
				[90, 64],
			],
			type: "arrow",
		},
		{ h: 34, label: "Compiler", type: "box", w: 156, x: 12, y: 66 },
		{
			points: [
				[90, 102],
				[90, 120],
			],
			type: "arrow",
		},
		{ h: 34, label: "Engine-neutral IR", type: "box", w: 156, x: 12, y: 122 },
		{
			points: [
				[90, 158],
				[90, 176],
			],
			type: "arrow",
		},
		{ h: 34, label: "Ports & adapters", type: "box", w: 156, x: 12, y: 178 },
		{
			points: [
				[170, 195],
				[194, 195],
			],
			type: "arrow",
		},
		{ h: 46, label: "Activation", sub: "CAS · atomic snapshots", type: "box", w: 136, x: 196, y: 172 },
		{
			points: [
				[264, 220],
				[264, 246],
			],
			type: "arrow",
		},
		{ fill: true, h: 46, label: "Pingora", sub: "data plane", type: "box", w: 136, x: 196, y: 248 },
		{ h: 46, label: "Last known good", sub: "rollback snapshot", type: "box", w: 156, x: 12, y: 248 },
		{
			dashed: true,
			points: [
				[170, 271],
				[194, 271],
			],
			type: "arrow",
		},
		{ kind: "note", text: "drains gracefully,", type: "text", x: 204, y: 74 },
		{ kind: "note", text: "fails closed", type: "text", x: 204, y: 90 },
		{
			accent: true,
			points: [
				[276, 98],
				[286, 132],
				[272, 166],
			],
			type: "arrow",
		},
	],
} satisfies Diagram;
