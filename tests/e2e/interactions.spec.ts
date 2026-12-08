import { expect, test } from "@playwright/test";
import { assembleEmail } from "../../src/lib/format.ts";
import { contact } from "../../src/config/site.ts";

const githubApi = /api\.github\.com/;

test.beforeEach(async ({ page }) => {
	await page.route(githubApi, (route) => route.abort());
});

test("the theme toggle flips the theme and remembers it", async ({ page }) => {
	await page.goto("/");
	const root = page.locator("html");
	const toggle = page.locator("[data-theme-toggle]");
	const before = await root.getAttribute("data-theme");
	const after = before === "dark" ? "light" : "dark";
	await expect(toggle).toHaveAccessibleName(`Switch to ${after} theme`);
	await toggle.click();
	await expect(root).toHaveAttribute("data-theme", after);
	await expect(toggle).toHaveAccessibleName(`Switch to ${before} theme`);
	await page.reload();
	await expect(root).toHaveAttribute("data-theme", after);
});

test("the email stays out of the page until one press reveals it", async ({ page }) => {
	const address = assembleEmail(contact.emailParts);
	await page.goto("/");
	const button = page.locator("[data-email-reveal]");
	await expect(button).toBeVisible();
	expect(await page.content()).not.toContain(address);
	await button.focus();
	await page.keyboard.press("Enter");
	const link = page.locator(`email-reveal a[href="mailto:${address}"]`);
	await expect(link).toHaveText(address);
	await expect(link).toBeFocused();
	await expect(button).toHaveCount(0);
});

test("a working rule cites the figure panel that backs it", async ({ page }) => {
	await page.goto("/");
	const citation = page.locator('#about a[href^="#fig-"]').first();
	const target = await citation.getAttribute("href");
	expect(target).toMatch(/^#fig-\d+[ab]$/);
	await citation.click();
	await expect(page).toHaveURL(new RegExp(`${target}$`));
	const panel = page.locator(target ?? "");
	await expect(panel).toBeInViewport();
	// The landing spot is marked the way a PDF reader flashes a link target: its label takes the link colour.
	const linkColor = await citation.evaluate((link) => getComputedStyle(link).color);
	await expect(panel.locator(".panel-label")).toHaveCSS("color", linkColor);
});

test("a citation in Table I jumps to its reference", async ({ page }) => {
	await page.goto("/");
	await page.locator('.project-table a[href="#ref-1"]').click();
	await expect(page).toHaveURL(/#ref-1$/);
	const reference = page.locator("#ref-1");
	await expect(reference).toBeInViewport();
	await expect(reference.locator('a[href^="https://github.com/"]')).toBeVisible();
});

test.describe("clipboard", () => {
	test.skip(
		({ browserName }) => browserName !== "chromium",
		"only Chromium grants clipboard access to a test",
	);
	test.use({ permissions: ["clipboard-read", "clipboard-write"] });

	test("the fingerprint copies in one press", async ({ page }) => {
		await page.goto("/");
		const button = page.locator("copy-button button");
		await expect(button).toHaveAccessibleName("Copy fingerprint");
		await button.click();
		await expect(page.locator("[data-copy-status]")).toHaveText("Fingerprint copied to clipboard.");
		expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(contact.fingerprint);
	});
});

test("live numbers replace the build-time ones when the API answers", async ({ page }) => {
	await page.route(githubApi, (route) =>
		route.fulfill({
			headers: { "access-control-allow-origin": "*" },
			json: { forks_count: 12, stargazers_count: 4321 },
		}),
	);
	await page.goto("/");
	const row = page.locator("tr[data-repo]").first();
	await expect(row.locator("[data-stars]")).toHaveText("4,321", { timeout: 15_000 });
	await expect(row.locator("[data-forks]")).toHaveText("12");
	await expect(page.locator("[data-asof]")).toHaveText("today");
});
