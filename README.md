# 我的博客

基于 [Astro](https://astro.build) 的个人博客。纯静态输出（默认零 JS），文章用 Markdown/MDX 撰写，含 sitemap、RSS、Open Graph 与 Article 结构化数据。刻意不内置评论区——交流走邮件或 GitHub Issue，避免维护与审核负担（想了解取舍见 `src/content/blog/hello.md`）。

## 常用命令

```sh
pnpm install      # 安装依赖
pnpm dev          # 本地开发 http://localhost:4321
pnpm build        # 构建到 dist/
pnpm preview      # 本地预览构建产物
```

## 上线前要替换的地方

| 位置 | 内容 |
|---|---|
| `src/consts.ts` | `SITE_TITLE` / `SITE_DESCRIPTION` / `SITE_AUTHOR` |
| `astro.config.mjs` | `site` 改成真实域名（sitemap、canonical、RSS 都依赖它） |
| `src/pages/about.astro` | 自我介绍、邮箱、GitHub 链接（文件里有 `TODO` 标记） |
| `public/favicon.svg` `public/favicon.ico` | 换成自己的图标 |
| `src/layouts/BlogPost.astro` | 如果以后加了头像等，可扩展 |

## 写文章

文章放在 `src/content/blog/`，一篇一个 `.md` 文件，**文件名即 URL**：

```md
---
title: '标题'
description: '列表页与搜索引擎摘要'
pubDate: '2026-09-08'
# updatedDate: '2026-09-15'      # 可选：内容有重大更新时
# heroImage: '../../assets/xx.jpg'  # 可选：头图，需放 src/assets 内
---
正文…
```

需要交互组件（动画、小工具、图表）时把该篇后缀改成 `.mdx` 并直接引用组件，参考示例 `src/content/blog/mdx-interactive.mdx` 与 `src/components/LikeButton.tsx`。组件必须带 `client:load` 或 `client:visible` 指令才会在浏览器激活；站点其它页面仍然零 JS。

## 部署（GitHub + Vercel）

1. 在 GitHub 建仓库，push 本目录
2. Vercel 里 `Import Project` 选择该仓库——Astro 会自动识别，无需额外配置
3. 项目 Settings → Domains 绑定你的域名
4. 以后 `git push` 即自动构建发布

### 大陆访问加速（可选，免备案）

站点托管在 Vercel，大陆直连可能偏慢。想提速且不想备案：在你的香港/海外服务器上跑 Caddy 反代 + 缓存本域名到 Vercel，DNS 做线路解析（大陆→香港节点，海外→Vercel）。服务器在海外即无备案义务。当前阶段不需要，等真有大陆读者觉得慢再上。

## SEO

已内置：sitemap（`/sitemap-index.xml`）、RSS（`/rss.xml`）、canonical URL、Open Graph/Twitter Card、文章页 Article JSON-LD、语义化 HTML、零 JS 静态输出。上线后在 Google Search Console 验证域名并提交 sitemap 即可；百度可在其资源平台同样提交（海外无备案站点可收录，权重与收录速度弱于备案站）。

## 目录速览

```
src/
├── components/      # Header/Footer/LikeButton 等
├── content/blog/    # 全部文章（.md / .mdx）
├── layouts/         # 页面骨架
├── pages/           # 路由：首页 / blog / about / rss.xml
├── styles/          # 全局样式
└── consts.ts        # 站点信息（最常改）
astro.config.mjs     # 站点配置
pnpm-workspace.yaml  # pnpm 构建脚本白名单
```
