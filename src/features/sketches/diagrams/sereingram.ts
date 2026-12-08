import type { Diagram } from "../../../lib/diagram.ts";

export default {
	caption: "One-line hooks into upstream",
	description:
		"Block diagram: a Telegram Desktop call site reaches the serein/hooks facade through a one-line call; a registered module such as ghost mode, message history, or filters handles it, and with no handler the facade falls back to upstream's default behavior.",
	height: 232,
	width: 340,
	items: [
		{ h: 46, label: "Telegram Desktop", sub: "upstream call site", type: "box", w: 156, x: 12, y: 10 },
		{
			points: [
				[90, 58],
				[90, 92],
			],
			type: "arrow",
		},
		{ kind: "small", text: "one line", type: "text", x: 100, y: 79 },
		{ h: 46, label: "Hooks facade", sub: "serein/hooks", type: "box", w: 156, x: 12, y: 94 },
		{
			dashed: true,
			points: [
				[90, 142],
				[90, 176],
			],
			type: "arrow",
		},
		{ kind: "small", text: "no handler", type: "text", x: 100, y: 163 },
		{ h: 46, label: "Upstream default", sub: "same as Telegram", type: "box", w: 156, x: 12, y: 178 },
		{
			points: [
				[170, 117],
				[200, 117],
			],
			type: "arrow",
		},
		{ dashed: true, h: 130, type: "frame", w: 130, x: 202, y: 94 },
		{ kind: "small", text: "Modules", type: "text", x: 214, y: 113 },
		{ h: 28, label: "Ghost", type: "box", w: 106, x: 214, y: 124 },
		{ h: 28, label: "History", type: "box", w: 106, x: 214, y: 158 },
		{ h: 28, label: "Filters", type: "box", w: 106, x: 214, y: 192 },
		{ kind: "note", text: "every module", type: "text", x: 204, y: 40 },
		{ kind: "note", text: "starts switched off", type: "text", x: 204, y: 56 },
		{
			accent: true,
			points: [
				[286, 64],
				[294, 76],
				[284, 90],
			],
			type: "arrow",
		},
	],
} satisfies Diagram;
