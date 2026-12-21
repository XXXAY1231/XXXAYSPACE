import { test } from "node:test";
import assert from "node:assert/strict";
import { configuredArticleCategories, resolveArticleCategory, matchesArticleCategory } from "../src/utils/article-categories.ts";

test("all 15 configured category identities exist before posts are added", () => {
  const categories = configuredArticleCategories();
  assert.equal(categories.length, 15);
  assert.equal(new Set(categories.map(category => category.id)).size, 15);
  assert.deepEqual([...new Set(categories.map(category => category.section))], ["garden", "life", "love", "media"]);
});

test("category key and display label are distinct; scoped moments are independent", () => {
  assert.equal(resolveArticleCategory("garden", "research").name, "科研随笔");
  assert.equal(resolveArticleCategory("media", "games").name, "游戏体验");
  assert.equal(resolveArticleCategory("garden", "科研随笔").id, "garden/research");
  assert.notEqual(resolveArticleCategory("life", "moments").id, resolveArticleCategory("love", "moments").id);
  assert.equal(matchesArticleCategory("life", "moments", "life/moments"), true);
  assert.equal(matchesArticleCategory("love", "moments", "life/moments"), false);
  assert.equal(matchesArticleCategory("life", "moments", "love/moments"), false);
  assert.equal(matchesArticleCategory("love", "moments", "love/moments"), true);
  assert.equal(matchesArticleCategory("garden", "research", "research"), true);
});
