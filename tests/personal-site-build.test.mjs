import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const routes=["","projects","garden","life","love","media","search","about","projects/xxxayspace","garden/technology","garden/site-start","life/moments","media/films","media/games","media/game-notes-sample","love/journal","love/little-moments-sample","friends","projects/gomoku","projects/autobattler","life/winter-sample","garden/research-sample"];
const html=(route)=>readFileSync(new URL(`../dist/${route ? route+"/" : ""}index.html`,import.meta.url),"utf8");
test("public site routes are generated",()=>{for(const route of routes){assert.ok(html(route).includes("<html"),route);}});
test("homepage uses the personal portfolio and original example posts are absent",()=>{
 const home=html(""); assert.match(home,/XXXAY \/ SPACE/);assert.match(home,/ICD 自动编码研究/);
 assert.match(home,/知识花园/);assert.match(home,/进行中的主线任务：找自己/);assert.match(home,/五子棋/);assert.match(home,/自走棋/);assert.doesNotMatch(home,/开放游戏环境多模态智能体|术前辅助具身智能体/);assert.doesNotMatch(home,/FolkPatch|KernelPatch/);
 assert.equal(existsSync(new URL("../dist/posts/markdown/index.html",import.meta.url)),false);
});
test("Love is public and linked to sample content",()=>{
 const page=html("love");assert.doesNotMatch(page,/私人空间尚未开放/);assert.match(page,/把普通日子写成小小的纪念/);
 assert.match(html("love/little-moments-sample"),/示例内容/);
 assert.match(html("friends"),/https:\/\/zylatent.com\//);assert.match(html("friends"),/寒枝别苑/);assert.match(html("friends"),/hanzhi.jpg/);
 assert.match(html("projects/gomoku"),/skill-gomoku-web/);
});
test("search is indexed, and sample albums are not routed",()=>{
 assert.equal(existsSync(new URL("../dist/pagefind/pagefind.js",import.meta.url)),true);
 assert.equal(existsSync(new URL("../dist/albums/EncryptedExample/index.html",import.meta.url)),false);
});
