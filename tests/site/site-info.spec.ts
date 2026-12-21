import { expect, test } from "@playwright/test";
import { resolveUmamiOptions, umamiConfig } from "../../src/config/umamiConfig";

const resolvedUmami = resolveUmamiOptions(umamiConfig);
const umamiEnabled = Boolean(resolvedUmami?.shareUrl);
const POST_PATH = "/garden/site-start/";

function getShareApi(shareUrl: string) {
	const url = new URL(shareUrl);
	const parts = url.pathname.split("/").filter(Boolean);
	const shareIndex = parts.indexOf("share");
	if (shareIndex < 0 || shareIndex >= parts.length - 1) {
		throw new Error(`Invalid Umami share URL: ${shareUrl}`);
	}
	const prefix = parts.slice(0, shareIndex).join("/");
	return {
		apiBase: `${url.origin}${prefix ? `/${prefix}` : ""}/api`,
		shareId: parts[shareIndex + 1],
	};
}

const SHARE_API = resolvedUmami?.shareUrl
	? getShareApi(resolvedUmami.shareUrl)
	: null;
const CORS_HEADERS = {
	"access-control-allow-origin": "*",
	"access-control-allow-headers": "*",
	"access-control-allow-methods": "GET, OPTIONS",
};

type Box = { x: number; y: number; width: number; height: number } | null;

function expectStableBox(before: Box, after: Box) {
	expect(before).not.toBeNull();
	expect(after).not.toBeNull();
	expect(after?.x).toBeCloseTo(before?.x ?? 0, 4);
	expect(after?.y).toBeCloseTo(before?.y ?? 0, 4);
	expect(after?.width).toBeCloseTo(before?.width ?? 0, 4);
	expect(after?.height).toBeCloseTo(before?.height ?? 0, 4);
}

async function waitForVisualReady(page: import("@playwright/test").Page) {
	await page.waitForLoadState("load");
	await page.waitForFunction(() =>
		getComputedStyle(document.documentElement)
			.getPropertyValue("--mc-primary")
			.trim()
			.startsWith("#"),
	);
	await page.waitForFunction(() =>
		[...document.querySelectorAll(".onload-animation")].every((element) => {
			if ((element as HTMLElement).offsetParent === null) return true;
			return getComputedStyle(element).opacity === "1";
		}),
	);
}

test.describe("homepage site info card", () => {
	test.beforeEach(async ({ page }) => {
		await page.route("https://cloud.umami.is/script.js", (route) =>
			route.fulfill({ contentType: "application/javascript", body: "" }),
		);
		await page.route("https://gateway.umami.is/**", (route) => route.abort());
	});

	test("sits directly below the avatar card with four key-value rows", async ({
		page,
	}) => {
		await page.goto("/", { waitUntil: "networkidle" });
		await waitForVisualReady(page);

		const profile = page.locator(".m3-profile").first();
		const card = page.locator(".m3-site-info");
		await expect(profile).toBeVisible();
		await expect(card).toBeVisible();
		await expect(
			card.getByRole("heading", { level: 2, name: "网站信息" }),
		).toBeVisible();
		await expect(card.locator("dt")).toHaveText([
			"文章数目",
			"本站访客数",
			"本站总浏览量",
			"最后更新",
		]);

		const values = card.locator("dd");
		await expect(values.nth(0)).toHaveText(/^\d+$/);
		expect(Number(await values.nth(0).textContent())).toBeGreaterThan(0);
		await expect(values.nth(3)).toHaveText(/^(今天|昨天|\d+ 天前)$/);
		await expect(card.locator("time")).toHaveAttribute(
			"datetime",
			/^\d{4}-\d{2}-\d{2}T/,
		);

		const profileBox = await profile.boundingBox();
		const cardBox = await card.boundingBox();
		expect(profileBox).not.toBeNull();
		expect(cardBox).not.toBeNull();
		expect(cardBox?.x).toBeCloseTo(profileBox?.x ?? 0, 1);
		expect(cardBox?.width).toBeCloseTo(profileBox?.width ?? 0, 1);
		const gap =
			(cardBox?.y ?? 0) - ((profileBox?.y ?? 0) + (profileBox?.height ?? 0));
		expect(gap).toBeGreaterThanOrEqual(12);
		expect(gap).toBeLessThanOrEqual(20);
	});

	test("is limited to home and follows Swup navigation", async ({ page }) => {
		await page.goto("/archive/", { waitUntil: "networkidle" });
		await waitForVisualReady(page);
		const card = page.locator(".m3-site-info");
		await expect(card).toBeHidden();
		await expect(page.locator("#swup-container")).toHaveAttribute(
			"data-current-page",
			"archive",
		);

		await page.waitForFunction(() => Boolean(window.swup?.navigate));
		await page.evaluate(() => window.swup?.navigate("/"));
		await expect(page).toHaveURL(/\/$/);
		await expect(card).toBeVisible();

		await page.evaluate((path) => window.swup?.navigate(path), POST_PATH);
		await expect(page).toHaveURL(/\/garden\/site-start\/?$/);
		await expect(card).toBeHidden();

		await page.evaluate(() => window.swup?.navigate("/"));
		await expect(page).toHaveURL(/\/$/);
		await expect(card).toBeVisible();
	});

	test("disabled analytics keeps zero runtime DOM or requests", async ({
		page,
	}) => {
		test.skip(
			umamiEnabled,
			"This assertion covers the analytics-disabled mode",
		);
		const analyticsRequests: string[] = [];
		page.on("request", (request) => {
			const url = new URL(request.url());
			if (
				/oddmisc/i.test(url.href) ||
				url.pathname.startsWith("/api/") ||
				url.pathname.startsWith("/share/") ||
				/umami/i.test(url.hostname)
			) {
				analyticsRequests.push(request.url());
			}
		});

		await page.goto("/", { waitUntil: "domcontentloaded" });
		await page.waitForTimeout(400);

		const card = page.locator(".m3-site-info");
		await expect(card).toBeVisible();
		await expect(card).not.toHaveAttribute("data-shirone-umami", /.*/);
		await expect(card.locator("[data-shirone-umami-value]")).toHaveCount(0);
		await expect(card.locator("dd").nth(1)).toHaveText("—");
		await expect(card.locator("dd").nth(2)).toHaveText("—");
		await expect(page.locator("[data-shirone-umami]")).toHaveCount(0);
		await expect(page.locator("style[data-shirone-umami-runtime]")).toHaveCount(
			0,
		);
		expect(analyticsRequests).toEqual([]);
	});

	test("enabled Umami fills visitors and pageviews in place", async ({
		page,
	}) => {
		test.skip(
			!umamiEnabled,
			"Enable Umami with the documented local test URL to run this assertion",
		);
		if (!SHARE_API) throw new Error("Umami share URL is not configured");
		let releaseStats: (() => void) | undefined;
		const statsGate = new Promise<void>((resolve) => {
			releaseStats = resolve;
		});
		await page.addInitScript(() => localStorage.clear());
		await page.route(`${SHARE_API.apiBase}/**`, async (route) => {
			if (route.request().method() === "OPTIONS") {
				await route.fulfill({ status: 204, headers: CORS_HEADERS });
				return;
			}
			const requestUrl = new URL(route.request().url());
			if (requestUrl.pathname.endsWith(`/share/${SHARE_API.shareId}`)) {
				await route.fulfill({
					status: 200,
					headers: { ...CORS_HEADERS, "content-type": "application/json" },
					body: JSON.stringify({
						websiteId: "website-test",
						token: "test-token",
					}),
				});
				return;
			}
			if (requestUrl.pathname.endsWith("/websites/website-test/stats")) {
				await statsGate;
				await route.fulfill({
					status: 200,
					headers: { ...CORS_HEADERS, "content-type": "application/json" },
					body: JSON.stringify({
						pageviews: 98_765,
						visitors: 3_210,
						visits: 4_321,
					}),
				});
				return;
			}
			await route.abort();
		});

		await page.goto("/", { waitUntil: "domcontentloaded" });
		const card = page.locator(".m3-site-info");
		const visitorsValue = card.locator("[data-shirone-umami-visitors]");
		const pageViewsValue = card.locator("[data-shirone-umami-pageviews]");
		await expect(visitorsValue).toHaveText("--");
		await expect(pageViewsValue).toHaveText("--");
		await waitForVisualReady(page);
		const before = await card.boundingBox();

		releaseStats?.();
		await expect(card).toHaveAttribute("data-umami-loaded", "true");
		await expect(visitorsValue).toHaveText("3210");
		await expect(visitorsValue).toHaveAttribute("title", "3210");
		await expect(pageViewsValue).toHaveText("98765");
		await expect(pageViewsValue).toHaveAttribute("title", "98765");
		await expect(card.locator("[data-shirone-umami-display]")).toHaveAttribute(
			"aria-busy",
			"false",
		);
		await page.evaluate(() => new Promise(requestAnimationFrame));
		expectStableBox(before, await card.boundingBox());
	});
});
