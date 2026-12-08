import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const githubApi = /api\.github\.com/;
/** Prose runs in two columns from this width (48rem) up. */
const TWO_COLUMNS = 768;
/** Table II turns its rows into stacked blocks below this width (40rem). */
const STACKED_TABLE = 640;

test.beforeEach(async ({ page }) => {
	// The live star refresh is an optional enhancement; tests run against the build-time numbers.
	await page.route(githubApi, (route) => route.abort());
});

test("renders every section without horizontal overflow", async ({ page }) => {
	await page.goto("/");
	for (const id of ["projects", "about", "stack", "contact", "references"]) {
		await expect(page.locator(`#${id}`)).toBeAttached();
	}
	const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
	expect(overflow).toBeLessThanOrEqual(0);
});

test("numbers sections, subsections, tables and figures like a paper", async ({ page }) => {
	await page.goto("/");
	await expect(page.locator(".section-title")).toHaveText([
		"I. Projects",
		"II. About",
		"III. Stack",
		"IV. Contact",
		"References",
	]);
	const subsections = await page.locator(".project .subsection-title").allTextContents();
	expect(subsections.length).toBeGreaterThan(0);
	subsections.forEach((title, index) => {
		expect(title.trim().startsWith(`${String.fromCharCode(65 + index)}. `), title).toBe(true);
	});
	await expect(page.locator(".table-caption > :first-child")).toHaveText([
		"TABLE I",
		"TABLE II",
		"TABLE III",
	]);
	const captions = await page.locator(".figure .caption").allTextContents();
	expect(captions.length).toBeGreaterThan(0);
	captions.forEach((caption, index) => {
		expect(caption.trim().startsWith(`Fig. ${index + 1}. `), caption).toBe(true);
	});
});

test("every in-page link has something to land on", async ({ page }) => {
	await page.goto("/");
	const dangling = await page
		.locator('a[href^="#"]')
		.evaluateAll((links) =>
			links
				.map((link) => link.getAttribute("href") ?? "")
				.filter((href) => !document.getElementById(href.slice(1))),
		);
	expect(dangling).toEqual([]);
});

test("keeps all rendered HTML text at 11px or larger", async ({ page }) => {
	await page.goto("/");
	const tooSmall = await page.evaluate(() => {
		const offenders: string[] = [];
		const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
		while (walker.nextNode()) {
			const node = walker.currentNode as Text;
			const element = node.parentElement;
			if (!node.textContent?.trim() || !element || element.closest("svg, .sr-only, template")) {
				continue;
			}
			const style = getComputedStyle(element);
			if (style.visibility === "hidden" || element.getClientRects().length === 0) {
				continue;
			}
			const size = Number.parseFloat(style.fontSize);
			if (size < 10.95) {
				offenders.push(`${size}px "${node.textContent.trim().slice(0, 30)}" in .${element.className}`);
			}
		}
		return offenders;
	});
	expect(tooSmall).toEqual([]);
});

test("applies cascade layers in the declared order", async ({ page }) => {
	await page.goto("/");
	// A feature rule (the running head is set in ink) must beat the base-layer default (links take the accent).
	const color = (selector: string) =>
		page
			.locator(selector)
			.first()
			.evaluate((element) => getComputedStyle(element).color);
	const ink = await color("body");
	expect(await color(".prose a")).not.toBe(ink);
	expect(await color(".running-nav a")).toBe(ink);
});

test("links carry no underline until they are pointed at or focused", async ({ page }) => {
	await page.goto("/");
	const link = page.locator(".prose a").first();
	await expect(link).toHaveCSS("text-decoration-line", "none");
	await link.focus();
	await expect(link).toHaveCSS("text-decoration-line", "underline");
});

test("sets prose in two columns once the page is wide enough", async ({ page }) => {
	await page.goto("/");
	const wide = (page.viewportSize()?.width ?? 0) >= TWO_COLUMNS;
	const counts = await page
		.locator(".columns")
		.evaluateAll((blocks) => blocks.map((block) => getComputedStyle(block).columnCount));
	expect(counts.length).toBeGreaterThan(0);
	expect(new Set(counts)).toEqual(new Set([wide ? "2" : "auto"]));
});

test("narrow screens stack Table II and scroll Table I inside its own region", async ({ page }) => {
	await page.goto("/");
	const width = page.viewportSize()?.width ?? 0;
	const cell = page.locator(".stack-table tbody th").first();
	expect(await cell.evaluate((element) => getComputedStyle(element).display)).toBe(
		width < STACKED_TABLE ? "block" : "table-cell",
	);
	// Stacked or not, assistive technology still gets a table.
	await expect(page.getByRole("table", { name: /Tools by Layer/i })).toBeVisible();
	await expect(page.getByRole("columnheader", { name: "Tools" })).toBeAttached();

	const region = page.getByRole("region", { name: /Projects at a Glance/i });
	const [scroll, client] = await region.evaluate((element) => [element.scrollWidth, element.clientWidth]);
	if (width < STACKED_TABLE) {
		expect(scroll).toBeGreaterThan(client ?? 0);
	} else {
		expect(scroll).toBe(client);
	}
});

test("nothing on the page is animated", async ({ page }) => {
	await page.goto("/", { waitUntil: "networkidle" });
	expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test("loads nothing from third parties and logs no errors", async ({ baseURL, page }) => {
	const origin = new URL(baseURL ?? "http://127.0.0.1:4321").origin;
	const foreign: string[] = [];
	const errors: string[] = [];
	page.on("request", (request) => {
		const url = new URL(request.url());
		if (!url.href.startsWith("data:") && url.origin !== origin && !githubApi.test(url.href)) {
			foreign.push(url.href);
		}
	});
	page.on("console", (message) => {
		if (message.type() === "error" && !/Failed to load resource/.test(message.text())) {
			errors.push(message.text());
		}
	});
	page.on("pageerror", (error) => errors.push(String(error)));
	await page.goto("/", { waitUntil: "networkidle" });
	await page.waitForTimeout(1500);
	expect(foreign).toEqual([]);
	expect(errors).toEqual([]);
});

for (const colorScheme of ["light", "dark"] as const) {
	test.describe(`${colorScheme} theme`, () => {
		test.use({ colorScheme });

		test("passes an axe accessibility scan", async ({ page }) => {
			await page.goto("/");
			await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
			const results = await new AxeBuilder({ page }).analyze();
			expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.length}`)).toEqual([]);
		});
	});
}
