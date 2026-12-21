import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { siteSections } from "../src/data/site-sections.ts";

const sections = Object.keys(siteSections);
const routes = [
  "", "projects", "search", "about", "friends",
  "projects/xxxayspace", "projects/gomoku", "projects/autobattler",
  ...sections.flatMap(section => [section, ...siteSections[section].categories.map(category => `${section}/${category.key}`)]),
];
const html = route => readFileSync(new URL(`../dist/${route ? route + "/" : ""}index.html`, import.meta.url), "utf8");

function readArticleMetadata(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return readArticleMetadata(path);
    if (!/\.(md|mdx)$/i.test(entry.name)) return [];
    const source = readFileSync(path, "utf8");
    const frontmatter = source.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    assert.ok(frontmatter, `Article has no frontmatter: ${entry.name}`);
    return [parse(frontmatter[1])];
  });
}

const articles = readArticleMetadata(fileURLToPath(new URL("../src/content/posts/", import.meta.url)));
const routeFromHref = href => decodeURIComponent(new URL(href, "https://xxxayspace.me/").pathname).replace(/^\/+|\/+$/g, "");

test("public site routes are generated", () => {
  for (const route of routes) assert.ok(html(route).includes("<html"), route);
});

test("each section lists the current public articles and links to generated pages", () => {
  for (const section of sections) {
    const expected = articles.filter(post => (post.section ?? "garden") === section && !post.draft && !post.hidden && !post.encrypted);
    const page = html(section);
    const cards = [...page.matchAll(/<a\b[^>]*\bclass="[^"]*\bsection-post\b[^"]*"[^>]*>/g)];
    const articleRoutes = cards.map(([tag]) => {
      const href = tag.match(/\bhref="([^"]+)"/)?.[1];
      assert.ok(href, `${section}: article card should have a link`);
      return routeFromHref(href);
    });
    assert.equal(articleRoutes.length, expected.length, `${section}: listed articles should match current Markdown files`);
    assert.equal(new Set(articleRoutes).size, articleRoutes.length, `${section}: duplicate article links`);
    for (const route of articleRoutes) assert.ok(html(route).includes("<html"), `${section}: broken article link ${route}`);
    for (const article of expected) {
      if (article.permalink?.trim()) {
        const route = article.permalink.trim().normalize().split("/").filter(Boolean).join("/");
        assert.ok(articleRoutes.includes(route), `${section}: missing article ${route}`);
      }
    }
  }
});

test("homepage uses the personal portfolio and original upstream examples are absent", () => {
  const home = html("");
  assert.match(home, /XXXAY \/ SPACE/);
  assert.match(home, /ICD \u81ea\u52a8\u7f16\u7801\u7814\u7a76/);
  assert.match(home, /\u77e5\u8bc6\u82b1\u56ed/);
  assert.match(home, /\u8fdb\u884c\u4e2d\u7684\u4e3b\u7ebf\u4efb\u52a1\uff1a\u627e\u81ea\u5df1/);
  assert.match(home, /\u4e94\u5b50\u68cb/);
  assert.match(home, /\u81ea\u8d70\u68cb/);
  assert.doesNotMatch(home, /\u5f00\u653e\u6e38\u620f\u73af\u5883\u591a\u6a21\u6001\u667a\u80fd\u4f53|\u672f\u524d\u8f85\u52a9\u5177\u8eab\u667a\u80fd\u4f53/);
  assert.doesNotMatch(home, /FolkPatch|KernelPatch/);
  assert.equal(existsSync(new URL("../dist/posts/markdown/index.html", import.meta.url)), false);
});

test("Love is public and personal links are present", () => {
  assert.doesNotMatch(html("love"), /\u79c1\u4eba\u7a7a\u95f4\u5c1a\u672a\u5f00\u653e/);
  const friends = html("friends");
  assert.match(friends, /https:\/\/zylatent.com\//);
  assert.match(friends, /\u67f3\u542b\u77e5\u7684\u8d5b\u535a\u522b\u82d1/);
  assert.match(friends, /hanzhi.jpg/);
  assert.match(html("projects/gomoku"), /skill-gomoku-web/);
  for (const route of ["projects", "projects/xxxayspace"]) {
    assert.match(html(route), /https:\/\/github\.com\/XXXAY1231\/XXXAYSPACE/);
  }
});

test("search is indexed, and sample albums are not routed", () => {
  assert.equal(existsSync(new URL("../dist/pagefind/pagefind.js", import.meta.url)), true);
  assert.equal(existsSync(new URL("../dist/albums/EncryptedExample/index.html", import.meta.url)), false);
});
