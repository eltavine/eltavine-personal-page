import { expect, test } from "@playwright/test";

test("unknown pages get a title block that leads back to the paper", async ({ page }) => {
	const response = await page.goto("/definitely-not-a-page");
	expect(response?.status()).toBe(404);
	await expect(page.locator("#missing-title")).toHaveText("Page Not Found");
	await page.getByRole("link", { name: "Return to the first page" }).click();
	await expect(page.locator("#projects-title")).toBeAttached();
});

test("build-time artifacts are served", async ({ request }) => {
	const card = await request.get("/card.txt");
	expect(card.ok()).toBe(true);
	const text = await card.text();
	expect(text).toContain("46CC 2913 C0B6 460F F498");
	expect(text).toContain("[drunken bishop]");

	const og = await request.get("/og.png");
	expect(og.headers()["content-type"]).toContain("image/png");
	const image = await og.body();
	expect(image.byteLength).toBeGreaterThan(20_000);
	// PNG width and height sit right after the signature and the IHDR chunk header.
	expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);

	const touchIcon = await request.get("/apple-touch-icon.png");
	expect(touchIcon.headers()["content-type"]).toContain("image/png");
	expect((await touchIcon.body()).readUInt32BE(16)).toBe(180);
});

test.describe("print", () => {
	test.skip(
		({ browserName, viewport, isMobile }) =>
			browserName !== "chromium" || Boolean(isMobile) || (viewport?.width ?? 0) < 1080,
		"one PDF run is enough, and only Chromium prints to PDF",
	);

	test("prints as a two-column paper without the screen controls", async ({ page }) => {
		await page.route(/api\.github\.com/, (route) => route.abort());
		await page.goto("/", { waitUntil: "networkidle" });
		await page.emulateMedia({ media: "print" });
		await expect(page.locator(".columns").first()).toHaveCSS("column-count", "2");
		for (const control of [".running-nav", "[data-theme-toggle]", ".back-to-top"]) {
			await expect(page.locator(control)).toBeHidden();
		}
		// The address was never revealed, so its row stays off the paper; once revealed, it prints.
		const emailRow = page.locator(".contact-table tbody tr").first();
		await expect(emailRow).toBeHidden();
		await page.emulateMedia({ media: "screen" });
		await page.locator("[data-email-reveal]").click();
		await page.emulateMedia({ media: "print" });
		await expect(emailRow.locator('a[href^="mailto:"]')).toBeVisible();
		const pdf = await page.pdf({ format: "A4", printBackground: true });
		const pages = pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? [];
		// Figures never split across pages, so the count moves with the content; a runaway layout would blow past this.
		expect(pages.length).toBeGreaterThan(1);
		expect(pages.length).toBeLessThanOrEqual(8);
	});
});
