export type Point = [number, number];
export type TextKind = "label" | "sub" | "small" | "mono" | "note";
export type TextAnchor = "start" | "middle" | "end";

export type DiagramItem = { accent?: boolean } & (
	| {
			type: "box";
			x: number;
			y: number;
			w: number;
			h: number;
			label?: string;
			sub?: string;
			fill?: boolean;
			dashed?: boolean;
	  }
	| { type: "frame"; x: number; y: number; w: number; h: number; dashed?: boolean }
	| { type: "window"; x: number; y: number; w: number; h: number; title?: string }
	| { type: "phone"; x: number; y: number; w: number; h: number; fill?: boolean }
	| { type: "check"; x: number; y: number }
	| { type: "brace"; x: number; y1: number; y2: number }
	| { type: "line"; points: Point[]; dashed?: boolean; weight?: number }
	| { type: "arrow"; points: Point[]; dashed?: boolean }
	| { type: "ellipse"; cx: number; cy: number; w: number; h: number; fill?: boolean }
	| { type: "polygon"; points: Point[]; fill?: boolean }
	| { type: "bar"; x: number; y: number; w: number; h: number }
	| { type: "dot"; cx: number; cy: number; r: number }
	| { type: "text"; x: number; y: number; text: string; kind: TextKind; anchor?: TextAnchor }
);

export interface Diagram {
	width: number;
	height: number;
	description: string;
	caption?: string;
	items: DiagramItem[];
}

/** `tint` is an accent wash behind a shape, `muted` a grey placeholder, `solid` full ink. */
export type PathKind = "stroke" | "dashed" | "tint" | "muted" | "solid";

export interface DiagramPath {
	d: string;
	kind: PathKind;
	width: number;
	accent: boolean;
}

export interface DiagramText {
	x: number;
	y: number;
	text: string;
	kind: TextKind;
	anchor: TextAnchor;
	onFill: boolean;
}

export interface RenderedDiagram {
	width: number;
	height: number;
	paths: DiagramPath[];
	texts: DiagramText[];
}

const STROKE = 1.1;
const RADIUS = 3;
const HEAD = 7;
const HEAD_SPREAD = 0.36;

const n = (value: number) => String(Math.round(value * 100) / 100);

export function rectPath(x: number, y: number, w: number, h: number): string {
	return `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
}

export function roundedRectPath(x: number, y: number, w: number, h: number, radius = RADIUS): string {
	const r = Math.min(radius, w / 2, h / 2);
	const corner = (dx: number, dy: number) => `a${n(r)} ${n(r)} 0 0 1 ${n(dx * r)} ${n(dy * r)}`;
	return `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}${corner(1, 1)}v${n(h - 2 * r)}${corner(-1, 1)}h${n(2 * r - w)}${corner(-1, -1)}v${n(2 * r - h)}${corner(1, -1)}z`;
}

export function ellipsePath(cx: number, cy: number, rx: number, ry: number): string {
	return `M${n(cx - rx)} ${n(cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(rx * 2)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-rx * 2)} 0z`;
}

export function polylinePath(points: Point[], closed = false): string {
	const d = points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${n(x)} ${n(y)}`).join("");
	return closed ? `${d}z` : d;
}

/** Catmull-Rom spline through every point, written as cubic Bézier segments. */
export function splinePath(points: Point[]): string {
	const [first, ...rest] = points;
	if (!first) {
		return "";
	}
	let d = `M${n(first[0])} ${n(first[1])}`;
	rest.forEach((p2, index) => {
		const p1 = points[index]!;
		const p0 = points[index - 1] ?? p1;
		const p3 = points[index + 2] ?? p2;
		const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
		const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
		d += `C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`;
	});
	return d;
}

export function arrowHeadPath([x, y]: Point, angle: number): string {
	const corner = (spread: number): Point => [
		x - HEAD * Math.cos(angle + spread),
		y - HEAD * Math.sin(angle + spread),
	];
	return polylinePath([[x, y], corner(-HEAD_SPREAD), corner(HEAD_SPREAD)], true);
}

export function renderDiagram(diagram: Diagram): RenderedDiagram {
	const paths: DiagramPath[] = [];
	const texts: DiagramText[] = [];

	for (const item of diagram.items) {
		const accent = Boolean(item.accent);
		const path = (d: string, kind: PathKind, options: { accent?: boolean; width?: number } = {}) =>
			paths.push({
				accent: options.accent ?? accent,
				d,
				kind,
				width: kind === "stroke" || kind === "dashed" ? (options.width ?? STROKE) : 0,
			});
		/** Outline of a shape, washed with the accent first when the item is filled. */
		const shape = (d: string, { fill = false, dashed = false } = {}) => {
			if (fill) {
				path(d, "tint", { accent: true });
			}
			path(d, dashed ? "dashed" : "stroke");
		};
		const text = (entry: Pick<DiagramText, "x" | "y" | "text" | "kind"> & Partial<DiagramText>) =>
			texts.push({ anchor: "start", onFill: false, ...entry });

		switch (item.type) {
			case "box": {
				shape(rectPath(item.x, item.y, item.w, item.h), item);
				const x = item.x + item.w / 2;
				const cy = item.y + item.h / 2;
				const onFill = Boolean(item.fill);
				if (item.label && item.sub) {
					text({ anchor: "middle", kind: "label", onFill, text: item.label, x, y: cy - 2 });
					text({ anchor: "middle", kind: "sub", onFill, text: item.sub, x, y: cy + 12 });
				} else if (item.label) {
					text({ anchor: "middle", kind: "label", onFill, text: item.label, x, y: cy + 4.2 });
				}
				break;
			}
			case "frame":
				shape(roundedRectPath(item.x, item.y, item.w, item.h), item);
				break;
			case "window":
				path(roundedRectPath(item.x, item.y, item.w, item.h), "stroke");
				path(
					polylinePath([
						[item.x, item.y + 16],
						[item.x + item.w, item.y + 16],
					]),
					"stroke",
				);
				for (const offset of [9, 17, 25]) {
					path(ellipsePath(item.x + offset, item.y + 8, 2, 2), "stroke");
				}
				if (item.title) {
					text({
						anchor: "middle",
						kind: "small",
						text: item.title,
						x: item.x + item.w / 2,
						y: item.y + 11.5,
					});
				}
				break;
			case "phone":
				shape(roundedRectPath(item.x, item.y, item.w, item.h), item);
				path(
					polylinePath([
						[item.x + item.w * 0.36, item.y + 5],
						[item.x + item.w * 0.64, item.y + 5],
					]),
					"stroke",
				);
				break;
			case "check":
				path(rectPath(item.x, item.y, 9, 9), "stroke");
				path(
					polylinePath([
						[item.x + 1.5, item.y + 4],
						[item.x + 4, item.y + 7.5],
						[item.x + 10.5, item.y - 1.5],
					]),
					"stroke",
					{ accent: true, width: 1.5 },
				);
				break;
			case "brace": {
				const { x, y1, y2 } = item;
				const mid = (y1 + y2) / 2;
				path(
					`M${n(x)} ${n(y1)}Q${n(x + 5)} ${n(y1)} ${n(x + 5)} ${n(y1 + 8)}V${n(mid - 8)}Q${n(x + 5)} ${n(mid)} ${n(x + 10)} ${n(mid)}Q${n(x + 5)} ${n(mid)} ${n(x + 5)} ${n(mid + 8)}V${n(y2 - 8)}Q${n(x + 5)} ${n(y2)} ${n(x)} ${n(y2)}`,
					"stroke",
				);
				break;
			}
			case "line":
				path(polylinePath(item.points), item.dashed ? "dashed" : "stroke", { width: item.weight });
				break;
			case "arrow": {
				const tail = item.points.at(-2);
				const tip = item.points.at(-1);
				if (!tail || !tip) {
					break;
				}
				const angle = Math.atan2(tip[1] - tail[1], tip[0] - tail[0]);
				// The shaft stops inside the head so its round cap never pokes past the point.
				const shaft: Point[] = [
					...item.points.slice(0, -1),
					[tip[0] - HEAD * 0.6 * Math.cos(angle), tip[1] - HEAD * 0.6 * Math.sin(angle)],
				];
				path(shaft.length > 2 ? splinePath(shaft) : polylinePath(shaft), item.dashed ? "dashed" : "stroke");
				path(arrowHeadPath(tip, angle), "solid");
				break;
			}
			case "ellipse":
				shape(ellipsePath(item.cx, item.cy, item.w / 2, item.h / 2), item);
				break;
			case "polygon":
				shape(polylinePath(item.points, true), item);
				break;
			case "bar":
				path(rectPath(item.x, item.y, item.w, item.h), "muted");
				break;
			case "dot":
				path(ellipsePath(item.cx, item.cy, item.r, item.r), "solid");
				break;
			case "text":
				text({ anchor: item.anchor ?? "start", kind: item.kind, text: item.text, x: item.x, y: item.y });
				break;
		}
	}

	return { height: diagram.height, paths, texts, width: diagram.width };
}
