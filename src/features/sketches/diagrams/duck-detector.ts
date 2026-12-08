import type { Diagram, DiagramItem } from "../../../lib/diagram.ts";

const signals = ["bootloader", "root", "hook", "mount", "virtualization", "attestation"];

export default {
	caption: "Local inspection flow",
	description:
		"Block diagram: bootloader, root, hook, mount, virtualization, and attestation signals feed Kotlin checks and native C++ and ASM probes, which produce a local report on the device.",
	height: 236,
	width: 340,
	items: [
		{ dashed: true, h: 196, type: "frame", w: 332, x: 4, y: 4 },
		{ kind: "small", text: "On device", type: "text", x: 18, y: 26 },
		...signals.flatMap((signal, index): DiagramItem[] => [
			{ type: "check", x: 18, y: 42 + index * 23 },
			{ kind: "mono", text: signal, type: "text", x: 34, y: 50 + index * 23 },
		]),
		{ type: "brace", x: 134, y1: 38, y2: 170 },
		{
			points: [
				[147, 104],
				[154, 86],
				[162, 76],
			],
			type: "arrow",
		},
		{
			points: [
				[147, 104],
				[154, 122],
				[162, 134],
			],
			type: "arrow",
		},
		{ h: 46, label: "Kotlin", sub: "checks · Compose", type: "box", w: 104, x: 164, y: 50 },
		{ h: 46, label: "Native", sub: "C++ · ASM probes", type: "box", w: 104, x: 164, y: 114 },
		{
			points: [
				[269, 73],
				[278, 92],
			],
			type: "arrow",
		},
		{
			points: [
				[269, 137],
				[278, 118],
			],
			type: "arrow",
		},
		{ fill: true, h: 56, label: "Local", sub: "report", type: "box", w: 52, x: 279, y: 76 },
		{ anchor: "end", kind: "note", text: "analysis stays on the device", type: "text", x: 336, y: 226 },
		{
			accent: true,
			points: [
				[170, 222],
				[146, 218],
				[134, 204],
			],
			type: "arrow",
		},
	],
} satisfies Diagram;
