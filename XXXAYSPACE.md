# XXXAY SPACE · 第一版开发说明

基于 Shirone 2.0.5（上游提交 fd376dc），保留 MIT 许可、Astro、Svelte 和已有主题组件。现在是本地预览稿，尚未发布。

## 本地运行

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

生产构建：`pnpm build`；生产预览：`pnpm preview`。

## 内容维护

- `src/config/siteConfig.ts`：站名、域名、主色、语言、横幅；
- `src/config/profileConfig.ts`：昵称、简介、头像、联系方式；
- `src/data/projects.ts`：项目卡片与详情简介；`src/config/projectsConfig.ts`：项目分类；
- `src/content/posts/`：公开长文，frontmatter 的 section（garden/life/media）决定栏目，category 决定子类；
- `src/content/moments/`：公开生活动态；
- `src/content/spec/about.md`：个人介绍与经历；
- `docs/upstream-demo-content/`：保留的原版示例，不进入内容集合。

新增文章的最小 frontmatter：

```yaml
---
title: "文章标题"
published: 2026-12-20
description: "文章摘要"
section: garden
category: technology
tags: [Agent]
draft: true
---
```

先确认公开范围再将 draft 改为 false。默认文章永久链接使用 section/slug。不要把任何私人恋爱原文、未经许可的项目材料、患者信息和真实私密照片放入公开集合或 public 目录。

## 第一版边界

首页、项目分类和简介详情、Garden/Life/Media 分类路由、独立搜索、About 已搭建。
Love 仅是尚未开放的空入口，没有认证服务或私密数据。Media 暂以文章分类展示，后续增加状态、评分、封面与收藏数据。项目封面、正式个人简历、头像和正式配色需要本人确认。
