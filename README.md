# Q饼的技术小站

一个基于 Next.js 的 Markdown 静态博客，主要记录逆向分析，也覆盖编程开发、安全研究、工具效率和读书笔记，部署到 GitHub Pages。

## 本地开发

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。

## 写文章

把 Markdown 文件放进 `content/posts/`。文件名会变成文章 URL，例如：

```text
content/posts/2026-12-12-hello-world.md -> /posts/2026-12-12-hello-world/
```

文件头需要 frontmatter：

```yaml
---
title: "文章标题"
description: "文章摘要"
date: 2026-12-12
category: "逆向分析"
tags: [逆向, x64dbg]
---
```

分类使用固定分类页，标签会保持中文显示并自动生成 ASCII slug。分类定义在
`src/lib/categories.ts`，常用标签映射在 `src/lib/posts.ts`。

文章中的本地图片统一放到 `public/images/`，在 Markdown 中用
`/images/文件名` 引用。外链会自动在新标签页打开，站内链接使用 `/` 开头的路径。

昵称、头像和个人介绍写在 `content/profile.md`，头像放在
`public/images/avatar.jpg`，修改 `profile.md` 后重新构建即可。

站点结构包括首页、文章、分类、标签、归档、站内搜索和关于页。

## 构建与部署

本地构建：

```bash
npm run build
```

GitHub Pages 会在推送到 `main` 分支后自动构建部署。默认站点路径为 `https://<username>.github.io/blog/`。
