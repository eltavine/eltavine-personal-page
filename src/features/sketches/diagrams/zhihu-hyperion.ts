import type { Diagram, DiagramItem } from "../../../lib/diagram.ts";

const feed = [
	{ kept: true, text: "answer" },
	{ kept: false, text: "ad" },
	{ kept: true, text: "article" },
	{ kept: false, text: "promoted" },
	{ kept: false, text: "paywalled" },
	{ kept: true, text: "video" },
];

export default {
	caption: "Feed filtered on the device",
	description:
		"Block diagram: answers, articles, and videos from the Zhihu feed pass through on-device filters for rules, quality, and an optional ONNX semantic model, while ads, promoted posts, and paywalled columns, drawn dashed, are dropped before the feed reaches the screen.",
	height: 286,
	width: 340,
	items: [
		{ kind: "small", text: "Zhihu feed", type: "text", x: 12, y: 24 },
		...feed.flatMap(({ kept, text }, index): DiagramItem[] => {
			const x = 12 + (index % 3) * 108;
			const y = 34 + Math.floor(index / 3) * 30;
			return [
				{ dashed: !kept, h: 22, type: "frame", w: 100, x, y },
				{ anchor: "middle", kind: kept ? "mono" : "small", text, type: "text", x: x + 50, y: y + 14.5 },
			];
		}),
		{
			points: [
				[12, 102],
				[328, 102],
				[222, 156],
				[118, 156],
			],
			type: "polygon",
		},
		{ anchor: "middle", kind: "label", text: "Filters", type: "text", x: 170, y: 124 },
		{ anchor: "middle", kind: "sub", text: "rules · quality · ONNX", type: "text", x: 170, y: 140 },
		{
			points: [
				[170, 158],
				[170, 184],
			],
			type: "arrow",
		},
		{ h: 78, type: "phone", w: 56, x: 142, y: 186 },
		...[204, 218, 232].map((y): DiagramItem => ({ h: 8, type: "bar", w: 38, x: 151, y })),
		{ anchor: "middle", kind: "small", text: "Feed", type: "text", x: 170, y: 279 },
		{ kind: "note", text: "filtered on", type: "text", x: 222, y: 212 },
		{ kind: "note", text: "the device,", type: "text", x: 222, y: 228 },
		{ kind: "note", text: "no telemetry", type: "text", x: 222, y: 244 },
		{
			accent: true,
			points: [
				[218, 224],
				[201, 224],
			],
			type: "arrow",
		},
	],
} satisfies Diagram;
