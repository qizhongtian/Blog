# QZT // 坐标之外

> `CODE BEYOND THE MAP.` —— 一个前端工程师的技术博客：3D 粒子地球、赛博朋克终端、空间可视化与前端工程化长文。

在线访问：**https://qizhongtian.github.io/Blog/**

---

## ✦ 这是什么

这是 [qizhongtian](https://github.com/qizhongtian) 的个人博客，围绕 **Vue 3、React 19、Cesium.js、OpenLayers、Three.js、WebGL** 与前端工程化展开。它不只是文章列表，更是一个可以玩的 3D 终端：

- **Three.js 粒子地球**：2,600 个粒子、经纬网格、数据弧线与流动光点、轨道卫星、菲涅尔大气辉光；支持鼠标视差、拖拽旋转（带惯性）、滚动视差，离屏 / 标签页隐藏自动暂停。
- **可交互终端**：输入 `help`、`whoami`、`stack`、`ls posts`、`cat now.md`、`open posts` 等命令，支持历史记录与快捷指令。
- **命令面板**：`⌘K` / `Ctrl+K` 打开，搜索文章或跳转页面，全键盘可用。
- **文章系统**：Markdown 驱动，带语法高亮、代码复制、阅读进度条、自动目录、上下篇导航、标签筛选与关键词搜索。
- **可延展的个人空间**：首页与关于页预留了 `LAB / NOTES / STAGE` 三个「延展位」，未来可放 Side Project、阅读清单、演讲分享等。
- **赛博朋克视觉系统**：酸性青柠绿主色 + 电光青 + 品红点缀，故障文字、HUD 角标、扫描线、噪点、网格透视；完整支持 `prefers-reduced-motion` 与移动端适配。
- **静态导出 + GitHub Pages**：Next.js `output: 'export'`，RSS、sitemap、robots、Open Graph 一应俱全。

## ✦ 技术栈

| 类别 | 选型 |
| --- | --- |
| 框架 | Next.js 16（App Router / 静态导出）、React 19、TypeScript |
| 样式 | Tailwind CSS v4、自定义 CSS 设计令牌与动画 |
| 3D | Three.js（原生 WebGLRenderer + 自定义 GLSL 着色器） |
| 内容 | Markdown + gray-matter、react-markdown、remark-gfm、rehype-highlight |
| 字体 | `@fontsource-variable/space-grotesk`、`@fontsource-variable/jetbrains-mono`（本地打包，不请求第三方） |
| 部署 | GitHub Actions → GitHub Pages |

## ✦ 本地运行

环境要求：Node.js ≥ 20.9（推荐 22）。

```bash
npm install
npm run dev        # http://localhost:3000/Blog/
```

> 注意：`basePath` 默认为 `/Blog`，开发环境也请访问 `/Blog/`。

生产构建与本地预览：

```bash
npm run build      # 生成 out/，并自动执行 postbuild 修正脚本
npm run preview    # http://127.0.0.1:4173/Blog/
npm run typecheck  # TypeScript 类型检查
```

## ✦ 目录结构

```text
.
├─ .github/workflows/deploy.yml   # 推送到 main 自动构建并部署到 GitHub Pages
├─ public/
│  ├─ favicon.svg
│  ├─ og.svg / og.png             # Open Graph 分享图（1200×630）
│  └─ .nojekyll                   # 允许 GitHub Pages 提供 _next 目录
├─ scripts/
│  ├─ fix-static-export.mjs       # 修正 Next 16 在 Windows 下的 RSC payload 路径问题
│  └─ preview.mjs                 # 带 /Blog 前缀的本地静态预览服务器
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx               # 全局布局、SEO 元数据、导航 / 页脚 / 命令面板
│  │  ├─ page.tsx                 # 首页
│  │  ├─ posts/page.tsx           # 文章归档（搜索 + 标签筛选 + 排序）
│  │  ├─ posts/[slug]/page.tsx    # 文章详情（静态生成）
│  │  ├─ about/page.tsx           # 关于我
│  │  ├─ not-found.tsx            # 404
│  │  ├─ feed.xml/route.ts        # RSS
│  │  ├─ sitemap.ts / robots.ts
│  │  └─ globals.css              # 设计令牌、基础样式、组件样式、文章排版、高亮主题
│  ├─ components/
│  │  ├─ GlobeCanvas.tsx          # Three.js 粒子地球（全部场景与交互）
│  │  ├─ GlobeStage.tsx           # 3D 舞台：动态加载 + HUD 叠层
│  │  ├─ Hero.tsx / Ticker.tsx
│  │  ├─ Navbar.tsx / Footer.tsx
│  │  ├─ CommandPalette.tsx       # ⌘K 命令面板
│  │  ├─ Terminal.tsx             # 可交互终端
│  │  ├─ PostsExplorer.tsx        # 归档页筛选 / 搜索
│  │  ├─ MarkdownRenderer.tsx     # Markdown 渲染 + 代码块复制
│  │  ├─ ReadingProgress.tsx / TableOfContents.tsx
│  │  ├─ PostCard.tsx / StackVisual.tsx / SectionHeading.tsx
│  │  ├─ CursorGlow.tsx / Reveal.tsx / SiteBackground.tsx
│  ├─ content/posts/*.md          # 文章（7 篇长文）
│  ├─ data/site.ts                # 站点信息、技术栈、Now、延展位、关于页数据
│  └─ lib/posts.ts                # 文章读取、排序、阅读时间、标签统计
├─ next.config.ts
└─ package.json
```

## ✦ 写一篇新文章

在 `src/content/posts/` 下新建 `your-slug.md`：

```md
---
title: "文章标题"
description: "一句话摘要，会用于卡片、SEO 和 RSS。"
date: 2026-12-20
category: "Vue / Cesium"
tags: ["Vue", "Cesium", "TypeScript"]
accent: acid        # acid | neon | pink | violet
featured: false     # 设为 true 会成为首页精选
---

正文从这里开始，支持 GFM 表格、列表、引用、代码块等。
```

提交并推送到 `main`，GitHub Actions 会自动重新构建并部署。路由、RSS、sitemap、归档页筛选标签全部自动更新，无需改任何代码。

## ✦ 个性化配置

大部分站点内容都集中在 **`src/data/site.ts`**：

- `site`：名字、标题、简介、GitHub 链接、首屏文案；
- `stack`：首页「武器库」六张卡片与对应文章标签；
- `nowItems`：首页 / 关于页的「最近在忙」；
- `openSlots`：留给未来的延展位；
- `principles` / `toolbox` / `aboutBio`：关于页内容。

其他可改项：

- **配色 / 字体 / 动效**：`src/app/globals.css` 顶部的 `@theme` 变量与 `:root` 风格变量；
- **部署路径**：`next.config.ts` 的 `NEXT_PUBLIC_BASE_PATH`（默认 `/Blog`）；绑定自定义域名后设为空字符串 `""` 即可；
- **站点域名**：`src/data/site.ts` 中的 `site.url`（影响 canonical、RSS、sitemap、OG）；
- **分享图**：修改 `public/og.svg` 后用任意 SVG → PNG 工具重新导出 1200×630 的 `public/og.png`。

## ✦ 部署到 GitHub Pages

仓库已包含 `.github/workflows/deploy.yml`，流程如下：

1. 推送到 `main` 分支（或手动触发 workflow）；
2. Actions 使用 Node 22 执行 `npm ci && npm run build`；
3. 通过 `actions/configure-pages`、`actions/upload-pages-artifact` 上传 `out/`；
4. `actions/deploy-pages` 发布到 GitHub Pages。

首次使用需要在仓库 **Settings → Pages → Build and deployment** 中将 **Source** 设为 **GitHub Actions**（本仓库已通过 API 开启）。

### 关于 Windows 本地构建的说明

Next.js 16 在 Windows 上执行 `output: 'export'` 时存在一个已知问题：RSC payload 会生成到 `__next.posts/__PAGE__.txt` 这样的嵌套目录，而客户端预取的是 `__next.posts.__PAGE__.txt`，导致控制台出现 404（页面仍可访问，但会退化为整页跳转）。Linux / macOS 构建不受影响。

`scripts/fix-static-export.mjs` 会在 `postbuild` 阶段自动把嵌套目录扁平化，因此 Windows 本地构建的 `out/` 也可以直接部署；在 Linux 上运行时它是幂等的空操作。

## ✦ 内容与隐私

- 本站只讨论技术与个人思考，**不包含任何具体项目名称、业务数据、接口地址、账号或密钥**。
- 示例代码均为通用技术示例；文中的性能数字为示意值，请以实际项目测量为准。
- 页面只使用 GitHub 作为公开联系方式，没有收集访客信息，也没有接入第三方统计或追踪脚本。

## ✦ License

文章与视觉内容版权归作者所有；代码部分可自由参考学习。欢迎在 GitHub 交流。
