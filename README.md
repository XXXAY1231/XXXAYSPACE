# XXXAY SPACE

记录邢瑶的成长思考、生活碎片与学习经历。

**进行中的主线任务：找自己。**

网站地址：[https://xxxayspace.me/](https://xxxayspace.me/)

## 网站内容

- **项目**：ICD 自动编码、XXXAYSPACE、五子棋、自走棋。
- **知识花园**：科研随笔、论文阅读、技术知识与课程笔记。
- **生活**：生活随笔、动态与年度复盘。
- **恋爱空间**：公开的随笔、动态、纪念日和相册。
- **影音鉴赏**：电影、剧集、动画和游戏体验的图文分享。
- **友链与关于**：个人介绍、联系方式与朋友的网站。

## 本地开发

环境：Node.js 26.13.0 或以上，pnpm 11。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

本地预览：[http://localhost:4321/](http://localhost:4321/)

```bash
pnpm build
pnpm preview
```

## 日常维护

| 内容 | 位置 |
| --- | --- |
| 文章 | `src/content/posts/` |
| 个人介绍 | `src/content/spec/about.md` |
| 头像与联系方式 | `src/config/profileConfig.ts` |
| 项目 | `src/data/projects.ts` |
| 友链 | `src/data/friends.ts` |
| 站点配置 | `src/config/siteConfig.ts` |
| 个人素材 | `public/assets/personal/` |

写作与发布步骤：[文章发布指南](docs/文章发布指南.md)。

## 技术与许可

Astro、Svelte、TypeScript、Markdown、Pagefind。

本网站基于 [Shirone](https://github.com/LyraVoid/Shirone) 开源主题进行个性化开发，感谢原作者及维护者。保留原项目 [MIT License](LICENSE)；个人照片、文章及其他第三方素材不自动适用软件许可。
