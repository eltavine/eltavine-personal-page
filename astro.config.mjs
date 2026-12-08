// @ts-check
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";

const site = process.env.SITE_URL ?? "https://eltavine.com";

// The copy is English: printable ASCII plus the few marks it uses. Anything outside this set still renders,
// just in the fallback face (the generated unicode-range tells the browser where to look).
const siteGlyphs = [
	...Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)),
	..."—–’“”©†",
];

// https://astro.build/config
export default defineConfig({
	site,
	build: {
		inlineStylesheets: "always",
	},
	integrations: [mdx(), sitemap({ filter: (page) => !/\/(card\.txt|og\.png)$/.test(page) })],
	fonts: [
		{
			// A Times-style face cut for scientific publishing; the only web font on the page.
			provider: fontProviders.google(),
			name: "STIX Two Text",
			cssVariable: "--font-serif",
			weights: ["400 700"],
			styles: ["normal", "italic"],
			fallbacks: ["Times New Roman", "Times", "serif"],
			options: { experimental: { glyphs: siteGlyphs } },
		},
	],
});
