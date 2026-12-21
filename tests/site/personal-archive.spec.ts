import { expect, test } from "@playwright/test";

test("archive displays Chinese category labels and all four section trees", async ({ page }) => {
	await page.goto("/archive/");
	await expect(page.locator(".archive-panel .m3-blog-archive__cat").filter({ hasText: "科研随笔" })).toBeVisible();
	await expect(page.locator(".archive-panel .m3-blog-archive__cat").filter({ hasText: "游戏体验" })).toBeVisible();
	await page.getByText("按分类", { exact: true }).click();
	const tree = page.locator(".archive-category-tree");
	await expect(tree.locator(".archive-category-heading h2")).toHaveText(["知识花园", "生活", "恋爱", "影音鉴赏"]);
	await expect(tree.locator(".m3-blog-archive__group")).toHaveCount(15);
	await expect(tree.getByRole("button", { name: /论文阅读.*0/ })).toBeDisabled();
	await expect(tree.getByRole("button", { name: /生活动态.*0/ })).toBeDisabled();
	await expect(tree.getByRole("button", { name: /恋爱动态.*0/ })).toBeDisabled();
	await page.getByText("按年份", { exact: true }).click();
	await expect(page.locator(".archive-panel .m3-blog-archive__group-title").first()).toHaveText("2026");
});

test("category index has both scoped empty Moments links and scoped filters", async ({ page }) => {
	await page.goto("/categories/");
	const index = page.locator(".category-index");
	await expect(index.locator(".category-index__section h2")).toHaveText(["知识花园", "生活", "恋爱", "影音鉴赏"]);
	await expect(index.locator(".category-index__row")).toHaveCount(15);
	const life = index.getByRole("link", { name: /生活动态/ });
	const love = index.getByRole("link", { name: /恋爱动态/ });
	await expect(life).toHaveAttribute("href", "/archive/?category=life%2Fmoments");
	await expect(love).toHaveAttribute("href", "/archive/?category=love%2Fmoments");
	await life.click();
	await expect(page.locator(".archive-panel__crumb-value")).toHaveText("生活动态");
	await expect(page.locator(".archive-panel__empty")).toBeVisible();
	await page.goto("/archive/?category=garden%2Fresearch");
	await expect(page.locator(".archive-panel__crumb-value")).toHaveText("科研随笔");
	await expect(page.locator(".archive-panel .m3-blog-archive__title-text")).toHaveCount(1);
});

test("two-level category tree fits on mobile", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/archive/");
	await page.getByText("按分类", { exact: true }).click();
	const tree = page.locator(".archive-category-tree");
	await expect(tree).toBeVisible();
	expect(await tree.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
