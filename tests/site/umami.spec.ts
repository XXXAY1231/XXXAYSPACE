import { expect, test } from "@playwright/test";
import { resolveUmamiOptions, umamiConfig } from "../../src/config/umamiConfig";
import type { UmamiConfig } from "../../src/types/umamiConfig";

const umamiEnabled = resolveUmamiOptions(umamiConfig) !== null;
const POST_PATH = "/garden/site-start/";

test.describe("Umami analytics", () => {
	test.beforeEach(async ({ page }) => {
		await page.route("https://cloud.umami.is/script.js", (route) =>
			route.fulfill({ contentType: "application/javascript", body: "" }),
		);
		await page.route("https://gateway.umami.is/**", (route) => route.abort());
	});

	test("resolver rejects disabled and incomplete configuration", () => {
		const disabled: UmamiConfig = {
			enable: false,
			shareUrl: "http://127.0.0.1:4321/share/test-share",
		};
		const incomplete: UmamiConfig = { enable: true, shareUrl: "" };

		expect(resolveUmamiOptions(disabled)).toBeNull();
		expect(resolveUmamiOptions(incomplete)).toBeNull();
	});

	test("resolver trims enabled configuration", () => {
		const resolved = resolveUmamiOptions({
			enable: true,
			shareUrl: "  http://127.0.0.1:4321/share/test-share  ",
			websiteId: "  website-test  ",
			scriptUrl: "  http://127.0.0.1:4321/script.js  ",
		});

		expect(resolved).toEqual({
			shareUrl: "http://127.0.0.1:4321/share/test-share",
			websiteId: "website-test",
			scriptUrl: "http://127.0.0.1:4321/script.js",
		});
	});

	test("tracking credentials do not require public statistics", () => {
		expect(
			resolveUmamiOptions({
				enable: true,
				shareUrl: "",
				websiteId: "site-id",
				scriptUrl: "https://example.test/script.js",
			}),
		).toEqual({
			shareUrl: undefined,
			websiteId: "site-id",
			scriptUrl: "https://example.test/script.js",
		});
	});

	test("disabled mode has no analytics DOM, runtime, or requests", async ({
		page,
	}) => {
		test.skip(umamiEnabled, "This assertion covers the default disabled mode");
		const analyticsRequests: string[] = [];
		page.on("request", (request) => {
			if (/oddmisc|127\.0\.0\.1:4321\/api/i.test(request.url())) {
				analyticsRequests.push(request.url());
			}
		});

		await page.goto("/", { waitUntil: "domcontentloaded" });
		await page.waitForTimeout(500);

		await expect(page.locator("[data-shirone-umami]")).toHaveCount(0);
		await expect(page.locator("style[data-shirone-umami-runtime]")).toHaveCount(
			0,
		);
		await expect(
			page.locator('script[src*="umami"], script[src*="oddmisc"]'),
		).toHaveCount(0);
		expect(analyticsRequests).toEqual([]);
		expect(await page.evaluate(() => Boolean(window.oddmisc))).toBe(false);
	});

	test("homepage keeps traffic stats in the site info card and articles show none", async ({
		page,
	}) => {
		test.skip(
			!umamiEnabled,
			"Enable Umami with a valid shareUrl to run this assertion",
		);
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto("/", { waitUntil: "domcontentloaded" });

		await expect(page.locator(".m3-profile [data-shirone-umami]")).toHaveCount(
			0,
		);
		const card = page.locator(".m3-site-info");
		await expect(card).toHaveAttribute("data-shirone-umami", "");
		await expect(card.locator("[data-shirone-umami-visitors]")).toBeVisible();
		await expect(card.locator("[data-shirone-umami-pageviews]")).toBeVisible();
		await expect(
			page.locator('script[src="https://cloud.umami.is/script.js"]'),
		).toHaveCount(1);

		await page.goto(POST_PATH, { waitUntil: "domcontentloaded" });
		await expect(
			page.locator("#swup-container [data-shirone-umami]"),
		).toHaveCount(0);
		await expect(page.locator("#swup-container")).not.toContainText("页面浏览");

		await page.goto("/", { waitUntil: "networkidle" });
		await page.waitForFunction(() => Boolean(window.swup?.navigate));
		await page.evaluate((path) => window.swup?.navigate(path), POST_PATH);
		await expect(page).toHaveURL(/\/garden\/site-start\/?$/);
		await expect(
			page.locator("#swup-container [data-shirone-umami]"),
		).toHaveCount(0);
		await expect(page.locator("#swup-container")).not.toContainText("页面浏览");
	});
});
