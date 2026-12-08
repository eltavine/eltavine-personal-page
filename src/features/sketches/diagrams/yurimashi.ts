import type { Diagram } from "../../../lib/diagram.ts";

export default {
	caption: "Runtime layers",
	description:
		"Block diagram: a Flutter UI for Android, iOS, macOS, Windows, and Linux talks through Buf-managed Protobuf contracts to a Rust runtime with an agent core, AI and TTS provider adapters, and an encrypted store built on CAS and SQLCipher.",
	height: 292,
	width: 340,
	items: [
		{ h: 40, label: "Flutter UI", type: "box", w: 316, x: 12, y: 10 },
		{
			anchor: "middle",
			kind: "mono",
			text: "android · ios · macos · windows · linux",
			type: "text",
			x: 170,
			y: 68,
		},
		{ anchor: "middle", kind: "small", text: "Protobuf contracts · Buf", type: "text", x: 170, y: 91 },
		{
			dashed: true,
			points: [
				[12, 98],
				[328, 98],
			],
			type: "line",
		},
		{
			points: [
				[40, 76],
				[40, 116],
			],
			type: "arrow",
		},
		{
			points: [
				[300, 116],
				[300, 76],
			],
			type: "arrow",
		},
		{ h: 132, type: "frame", w: 316, x: 12, y: 120 },
		{ kind: "small", text: "Rust runtime", type: "text", x: 22, y: 141 },
		{ h: 56, label: "Agent", sub: "core services", type: "box", w: 96, x: 22, y: 156 },
		{ h: 56, label: "Providers", sub: "AI · TTS", type: "box", w: 96, x: 122, y: 156 },
		{ fill: true, h: 56, label: "Store", sub: "CAS · SQLCipher", type: "box", w: 96, x: 222, y: 156 },
		{ anchor: "end", kind: "note", text: "local-first, encrypted at rest", type: "text", x: 332, y: 284 },
		{
			accent: true,
			points: [
				[300, 270],
				[292, 244],
				[276, 216],
			],
			type: "arrow",
		},
	],
} satisfies Diagram;
