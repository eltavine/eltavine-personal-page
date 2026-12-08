import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import sharp from "sharp";
import { profile, site, themeColors } from "../../config/site.ts";

const PAPER = themeColors.light;
const INK = "#111111";
const FAMILY = "STIX Two Text";

/** The avatar on paper: iOS fills a transparent home-screen icon with black. */
export async function appleTouchIcon() {
	return sharp(join(process.cwd(), "public/eltavine.png"))
		.flatten({ background: PAPER })
		.resize(180, 180)
		.png({ compressionLevel: 9 })
		.toBuffer();
}

type Node = {
	type: string;
	props: { style?: Record<string, unknown>; children?: unknown; [key: string]: unknown };
};
const h = (type: string, props: Node["props"], ...children: unknown[]): Node => ({
	props: { ...props, children: children.length === 1 ? children[0] : children },
	type,
});

// Satori reads WOFF but not WOFF2, so the share image takes its faces from the package rather than the page's subset.
const FACES = [
	{ file: "400-normal", style: "normal", weight: 400 },
	{ file: "400-italic", style: "italic", weight: 400 },
	{ file: "700-normal", style: "normal", weight: 700 },
	{ file: "700-italic", style: "italic", weight: 700 },
] as const;

const fontFile = (face: string) =>
	readFile(
		join(process.cwd(), `node_modules/@fontsource/stix-two-text/files/stix-two-text-latin-${face}.woff`),
	);

/** The share image is the paper's own title block: running head, title, author, abstract. */
export async function ogImage() {
	const fonts = await Promise.all(
		FACES.map(async ({ file, style, weight }) => ({
			data: await fontFile(file),
			name: FAMILY,
			style,
			weight,
		})),
	);

	const [firstWord = "", ...words] = profile.lead.split(" ");

	const tree = h(
		"div",
		{
			style: {
				alignItems: "center",
				backgroundColor: PAPER,
				color: INK,
				display: "flex",
				flexDirection: "column",
				fontFamily: FAMILY,
				height: 630,
				padding: "44px 96px 0",
				width: 1200,
			},
		},
		h(
			"div",
			{
				style: {
					borderBottom: `2px solid ${INK}`,
					display: "flex",
					fontSize: 21,
					justifyContent: "space-between",
					letterSpacing: 3,
					paddingBottom: 12,
					textTransform: "uppercase",
					width: "100%",
				},
			},
			h("div", {}, profile.name),
			h("div", {}, new URL(site.url).host),
		),
		h("div", { style: { fontSize: 88, lineHeight: 1.1, marginTop: 70 } }, profile.headline),
		h("div", { style: { fontSize: 38, marginTop: 34 } }, profile.name),
		h("div", { style: { fontSize: 29, fontStyle: "italic", marginTop: 4 } }, profile.role),
		// Satori lays text out as flex items, so mixing an italic lead-in into a paragraph means wrapping word by word.
		h(
			"div",
			{
				style: {
					columnGap: 7,
					display: "flex",
					flexWrap: "wrap",
					fontSize: 27,
					fontWeight: 700,
					lineHeight: 1.36,
					marginTop: 48,
					width: "100%",
				},
			},
			h(
				"div",
				{ style: { display: "flex" } },
				h("div", { style: { fontStyle: "italic" } }, "Abstract"),
				h("div", {}, `—${firstWord}`),
			),
			...words.map((word) => h("div", {}, word)),
		),
	);

	const svg = await satori(tree as never, { fonts: [...fonts], height: 630, width: 1200 });
	return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
