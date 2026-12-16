---
title: "React 19 × Next.js：静态导出的 3D 个人站，如何既炫酷又不拖慢首屏"
description: "RSC 负责内容，客户端岛屿负责 WebGL。用 Next.js 静态导出部署 GitHub Pages，处理 basePath、3D 生命周期、字体与元数据，让炫酷和性能不再互斥。"
date: 2026-10-15
category: "React / Next.js"
tags: ["React", "Next.js", "Three.js", "静态站点"]
accent: neon
featured: false
---

个人博客和作品集是"既要又要"的典型：想要 3D 粒子地球、想要终端交互、想要赛博朋克氛围，同时又希望它 SEO 友好、首屏够快、部署不花钱。

Next.js 的静态导出（`output: 'export'`）+ 岛屿式 3D，是一个很务实的组合：**构建时把内容变成静态 HTML，客户端只在水合后加载真正需要 WebGL 的那一小块**。这篇笔记记录这套方案在 GitHub Pages 上落地的关键细节。

## 一、为什么是静态导出

静态导出会在 `next build` 时生成完整的 HTML、CSS、JS 和静态资源，`out/` 目录可以直接丢给任何静态托管：

- **没有 Node 运行时。** GitHub Pages 只负责发文件，成本为零，也没有服务器维护问题；
- **内容在构建时确定。** 文章用 Markdown 管理，路由、RSS、sitemap 全部在构建时生成，爬虫拿到的是完整 HTML；
- **交互仍然可以是"重"的。** 3D 场景、命令面板、终端这些能力通过客户端组件按需加载，不影响文章页的静态内容。

`next.config.ts` 的核心配置：

```ts
import type { NextConfig } from 'next';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/Blog';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
```

`images.unoptimized` 是静态导出的硬性要求：没有服务端，就没有 Next.js 的图片优化服务。

## 二、边界：RSC 写内容，Client Island 写 3D

App Router 里，组件默认是 Server Component。把边界画清楚：

- **Server Component**：布局、文章正文、文章列表、SEO 元数据、页脚。它们不进入客户端 bundle。
- **Client Component**：3D 场景、命令面板、终端、阅读进度条、筛选器。它们以独立 chunk 的形式加载。

Three.js 场景需要 `window`、`document` 和 WebGL 上下文，不能在服务端预渲染。正确姿势是用 `next/dynamic` 并关闭 SSR，但注意：**在 App Router 中，`ssr: false` 只能在 Client Component 里使用**。所以包一层客户端壳：

```tsx
'use client';

import dynamic from 'next/dynamic';

const GlobeCanvas = dynamic(() => import('./GlobeCanvas'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-neon/70">
        INITIALIZING WEBGL…
      </span>
    </div>
  ),
});

export default function GlobeStage() {
  return (
    <div className="stage-frame" role="img" aria-label="可拖动旋转的粒子地球三维场景">
      <GlobeCanvas />
    </div>
  );
}
```

两个细节值得强调：

1. **占位容器保持最终尺寸。** `.stage-frame` 用 `aspect-ratio: 1 / 1` 锁定比例，3D 加载前后不会发生布局跳动，CLS 更稳。
2. **语义交给外层。** canvas 本身是装饰性的（`aria-hidden`），用外层容器的 `role="img"` 和 `aria-label` 告诉辅助技术"这里有一个可交互的地球"，而不是让读屏器去读一堆无意义的 canvas。

## 三、部署到 GitHub Pages 的四个坑

**坑 1：`basePath` 无处不在。** 项目站点部署在 `https://<user>.github.io/Blog/`，所有资源都要带 `/Blog` 前缀。`next/link` 和 `next/navigation` 会自动处理路由前缀，但以下内容需要你手动拼：

- `public/` 下的静态资源（favicon、og 图、RSS 链接）；
- `metadata.icons` 里的图标路径；
- 自己拼接的 `<a href>` 或 `window.open` 地址。

一个简单的辅助函数：

```ts
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/Blog';
export const asset = (path: string) => `${basePath}${path}`;
```

**坑 2：`_next` 目录被 Jekyll 忽略。** GitHub Pages 默认用 Jekyll 处理分支内容，以下划线开头的目录不会被打包。在 `public/` 放一个空的 `.nojekyll` 文件，构建时会复制到 `out/` 根目录。

**坑 3：子路由刷新 404。** 开启 `trailingSlash: true` 后，`/posts/hello/` 会输出为 `posts/hello/index.html`，GitHub Pages 能直接命中；同时 Next 会生成 `404.html`，未知路径自动走自定义 404 页面。

**坑 4：CI 里的 Pages 配置。** 使用官方 Actions 部署，需要给工作流 `pages: write` 和 `id-token: write` 权限：

```yaml
permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
        env:
          NEXT_PUBLIC_BASE_PATH: /Blog
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: out

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

推送到 `main` 就自动构建部署，以后每写一篇文章也只需要 `git push`。

## 四、3D 场景的 React 生命周期

React 的 `useEffect` 在开发环境的 Strict Mode 下会执行两次（挂载 → 清理 → 再挂载），所以清理逻辑必须完整，否则会出现两个 canvas 或两个渲染循环。

```tsx
'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function GlobeCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      mount.dataset.webgl = 'off'; // 让 CSS 降级背景接管
      return;
    }

    // ... 构建 scene / camera / 几何体

    let raf = 0;
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(mount);

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      // 更新 uniform、旋转、渲染
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      // 逐个 dispose geometry / material / texture / renderer
    };
  }, []);

  return <div ref={mountRef} className="globe-canvas" aria-hidden="true" />;
}
```

几条在 React 里特别重要的习惯：

- **不要每帧 `setState`。** 动画状态放在 `useRef` 或闭包变量里，由 `requestAnimationFrame` 直接改 Three.js 对象；React 只负责挂载和卸载。
- **清理要彻底。** 取消 rAF、断开观察器、移除事件监听、释放 GPU 资源、调用 `renderer.dispose()`。少一步，路由来回切换几次就会泄漏。
- **`prefers-reduced-motion` 要处理。** 命中时只渲染一帧静态画面，不启动循环，也不绑定拖拽。
- **WebGL 创建失败要有退路。** `try/catch` 包住 `WebGLRenderer` 构造，失败时保留 CSS 渐变球体作为视觉兜底。

## 五、首屏：把"重"的东西排到 LCP 之后

3D 站点的 LCP 元素应该是**标题文字**，而不是 canvas。围绕这个目标做几件事：

1. **Three.js 不进首屏关键路径。** 动态 import 后，引擎代码只在浏览器空闲后加载；首屏 HTML 里已经有完整标题、简介和按钮。
2. **字体本地化。** 用 `@fontsource-variable/*` 这类包把字体文件打进产物，避免在构建或运行时请求第三方字体服务；同时用 `font-display: swap` 保证文字尽快可见。
3. **装饰动效用 CSS。** 跑马灯、故障文字、光标闪烁这类效果全部用 CSS 动画完成，不占用主线程 JS。
4. **静态导出下的元数据。** 每个页面用 `generateMetadata` 输出独立的 title、description、canonical 和 Open Graph；文章页在构建时通过 `generateStaticParams` 展开所有 slug。

```ts
export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  return {
    title: post?.title,
    description: post?.description,
    alternates: { canonical: `${site.url}/posts/${slug}/` },
  };
}
```

注意 Next.js 15+ 里 `params` 是 Promise，需要 `await`；静态导出时 `generateStaticParams` 必须返回全部 slug，并设置 `dynamicParams = false`，避免运行时生成不存在的路径。

## 六、内容流水线：新增一篇文章需要做什么

把内容也当成代码来管理：

```text
src/content/posts/
├─ vue3-cesium-composables.md
├─ webgis-performance-budget.md
└─ threejs-shader-weather.md
```

每篇文章只需要一个带 frontmatter 的 Markdown 文件：

```yaml
---
title: "文章标题"
description: "一句话摘要，会用于卡片、SEO 和 RSS。"
date: 2026-10-15
category: "React / Next.js"
tags: ["React", "Next.js", "Three.js"]
accent: neon
featured: false
---
```

构建脚本读取目录、解析 frontmatter、计算阅读时间，然后：

- 首页取最新文章与精选文章；
- `/posts/` 把所有元数据交给客户端筛选组件；
- `/posts/[slug]/` 用 `generateStaticParams` 生成静态页面；
- `/feed.xml` 和 `/sitemap.xml` 通过 `force-static` 的路由处理器输出。

写完文件、提交、推送，GitHub Actions 自动构建并部署。没有数据库，没有后台，也没有"忘记重新生成"的缓存问题。

## 结语：静态不等于静止

静态导出约束了运行时的形态，却换来了更简单的心智模型：**内容归构建，交互归岛屿，重活归 GPU**。3D 场景依然可以很炫，但它不再需要整个站点为它买单。

如果你也在搭自己的站点，不妨从"LCP 元素是什么、首屏 JS 里有什么、3D 什么时候才加载"这三个问题开始。
