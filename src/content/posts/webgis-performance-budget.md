---
title: "WebGIS 首屏瘦身：Cesium、OpenLayers 与 Three.js 的按需加载策略"
description: "当三个图形引擎同时出现在依赖里，首屏 JavaScript 很容易膨胀到几 MB。从拆包、加载时机、静态资源到按需渲染，一套可落地的 WebGIS 性能方案。"
date: 2026-11-21
category: "Performance"
tags: ["性能优化", "Cesium", "OpenLayers", "Three.js", "Vite"]
accent: neon
featured: false
---

空间可视化项目有一个绕不开的矛盾：Cesium、OpenLayers、Three.js 任何一个都不算"小"，三个同时出现在依赖里时，首屏 JavaScript 很容易膨胀到几 MB。用户打开页面只想先看到一张地图或一个标题，却要等浏览器下载、解析、执行完一整套三维引擎。

"按需加载"听起来简单，真正做对需要同时处理四件事：**拆包、加载时机、静态资源路径、渲染预算**。下面是我在 Vite + Vue / React 项目里反复验证过的一套做法。

## 一、先量化，再优化：别凭感觉拆包

在改任何配置之前，先拿到三个数字：首屏 JS（gzip 后）体积、LCP、主线程长任务。工具不用多：

- `vite-bundle-visualizer` 或 `rollup-plugin-visualizer`：看每个 chunk 到底装了什么；
- Chrome DevTools Performance：看解析、编译、执行各占多少毫秒；
- Lighthouse：在移动端节流下看 LCP 和 TBT。

然后给项目定一条**预算线**。下面是一组示例值，具体数字按业务调整：

| 指标 | 示例预算 | 观测工具 |
| --- | --- | --- |
| 首屏关键 JS（gzip） | ≤ 180 KB | bundle visualizer |
| 3D 引擎 chunk | 不阻塞 LCP，异步加载 | Network / Performance |
| LCP（移动端节流） | ≤ 2.5 s | Lighthouse |
| 首屏长任务 | 尽量为 0，单次 < 50 ms | Performance |

预算的意义不是做一张好看的报表，而是让"再加一个库"变成一次需要讨论的决策。

## 二、拆包：让 3D 引擎进入独立 chunk

Vite 默认会按动态导入自动切分，但如果静态 `import` 了引擎，它仍然会进入入口依赖图。下面是一份显式的分组配置：

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('/cesium/')) return 'engine-cesium';
          if (id.includes('/three/')) return 'engine-three';
          if (id.includes('/ol/')) return 'engine-ol';
        },
      },
    },
  },
});
```

几个实践要点：

- **按引擎拆，而不是把所有依赖塞进一个 `vendor`。** 引擎体积大、更新频率低，单独成块后缓存命中率更高，也不会因为改了一个小工具库就让整个 vendor 失效。
- **动态导入的模块不会被静态入口引用。** 拆分只是第一步，真正让首屏不加载它们的是下一步 —— 不要再在入口文件顶部 `import * as Cesium from 'cesium'`。
- **注意构建器差异。** 上面是 Rollup 风格的 `manualChunks`；在 Vite 8 的 Rolldown 构建链路中，可以关注 `advancedChunks` 之类的分组能力，思路一致：让每个引擎成为独立、可缓存、可延迟的 chunk。

## 三、加载器：把"什么时候 import"做成可复用的状态机

页面里往往有多个入口需要同一个引擎：地图按钮、弹窗、快捷键。每次都写 `await import('cesium')` 虽然浏览器会复用模块，但自己维护一个带缓存的加载器更清晰，也方便处理失败重试：

```ts
// src/engines/loadCesium.ts
type CesiumModule = typeof import('cesium');

let pending: Promise<CesiumModule> | null = null;

export function loadCesium(): Promise<CesiumModule> {
  if (!pending) {
    pending = import('cesium').catch((error) => {
      pending = null; // 网络失败时允许下次重试
      throw error;
    });
  }
  return pending;
}
```

```ts
// 使用：点击按钮之后才真正加载并创建场景
async function openScene() {
  const Cesium = await loadCesium();
  const viewer = new Cesium.Viewer(container.value, {
    baseLayer: false,
    requestRenderMode: true,
    maximumRenderTimeChange: Infinity,
  });
  // ...
}
```

如果某个组件本身只服务于一个引擎，可以用 `defineAsyncComponent(() => import('./CesiumScene.vue'))` 或 `React.lazy`，把"组件代码 + 引擎代码"一起延迟。

## 四、触发时机：不要一进页面就预加载全部

按用户意图的确定性，从高到低排：

1. **路由级**：地图页本身懒加载，`() => import('./views/MapPage.vue')`。用户没进地图页，就不加载引擎。
2. **交互级**：按钮 hover、focus、touchstart 时预热，点击时直接挂载。
3. **空闲级**：首屏稳定后（`requestIdleCallback` 或 LCP 之后的 `setTimeout`）预热最可能用到的那一个引擎。
4. **不要做的事**：给非关键引擎加 `<link rel="preload">`。它会和首屏关键资源抢带宽，LCP 反而更差。

交互级预热的写法：

```ts
const warmup = () => {
  void loadCesium();
};

// 在按钮上：onMouseenter={warmup} onFocus={warmup} onClick={openScene}
```

注意预热只加载代码，不创建场景。真正创建 `Viewer` 仍然放在点击之后，避免在用户还没决定要看地球时就开始下载地形和瓦片。

## 五、静态资源：Cesium 的体积大头其实不只在 JS

Cesium 运行时依赖 `Workers`、`ThirdParty`、`Assets`、`Widgets` 等静态资源。`CESIUM_BASE_URL` 配置不对时，常见表现是控制台 404、地球不显示或者控件样式丢失。

Vite 里通常有两种做法：

- 使用 `vite-plugin-cesium`：自动复制静态资源并注入 `CESIUM_BASE_URL`；
- 使用 `vite-plugin-static-copy` 手动把 `node_modules/cesium/Build/Cesium/{Workers,ThirdParty,Assets,Widgets}` 复制到 `public/cesium/`，并在入口手动设置：

```ts
// main.ts —— 手动托管静态资源时，要在创建 Viewer 之前设置
declare global {
  interface Window {
    CESIUM_BASE_URL: string;
  }
}

window.CESIUM_BASE_URL = `${import.meta.env.BASE_URL}cesium/`;
```

最后一行值得注意：用 `import.meta.env.BASE_URL` 而不是写死 `/`，部署到子路径（比如 GitHub Pages 的项目站点）时才不会 404。

另外，Cesium 的 JS 经过 gzip / brotli 后体积会明显下降，但 Workers 和 Assets 仍然需要真实下载。给这些带 hash 的静态资源配置长期缓存，并在部署流水线里统计它们的实际大小，比拍脑袋估一个数字可靠得多。

## 六、渲染也要"按需"：懒加载解决下载，按需渲染解决耗电

代码晚点加载只是前半场，场景跑起来之后还要避免空转。

**Cesium：**

- 开启 `requestRenderMode: true`，数据更新后调用 `viewer.scene.requestRender()`；
- 低端设备上适当提高 `scene.globe.maximumScreenSpaceError`（默认 2），减少同时加载的瓦片数量；
- 不需要大气、雾效、太阳时，可以关闭 `scene.skyAtmosphere.show`、`scene.fog.enabled`、`scene.sun.show`，但要接受视觉上的取舍；
- 标签页不可见或容器滚出视口时，暂停自定义的动画循环。

**OpenLayers：**

- 矢量数据量大时优先考虑 `VectorTile` 或 `Cluster`，不要在首屏一次性把几万个要素塞进 `VectorSource`；
- 样式函数要缓存 `Style` 对象，避免每帧为每个要素重新创建；
- 标签层按需开启 `declutter`，它会让渲染更干净，但也会增加 CPU 开销；
- 容器尺寸变化后调用 `map.updateSize()`。

**Three.js：**

- `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`，高分屏上别盲目按 3 倍渲染；
- 用 `IntersectionObserver` 和 `document.hidden` 暂停离屏 / 后台的 `requestAnimationFrame`；
- 几何体、材质、纹理、RenderTarget 在卸载时逐个 `dispose()`，不要只移除 canvas。

## 七、给首屏定一条"准入线"

| 引擎 | 首屏策略 | 运行期策略 | 常见坑 |
| --- | --- | --- | --- |
| Cesium | 异步 chunk + 点击后创建 Viewer | `requestRenderMode` + 主动刷新 | `CESIUM_BASE_URL` 未设置 |
| OpenLayers | 模块化导入，路由懒加载 | 聚合 / 矢量瓦片 + 样式缓存 | 全量 GeoJSON 阻塞主线程 |
| Three.js | 动态 import，骨架屏占位 | DPR 上限 + 离屏暂停 + dispose | 忘记释放 GPU 资源 |

把这几条写进 Code Review 清单：入口 chunk 里不能出现引擎代码；LCP 元素不能是 WebGL canvas；字体和首屏关键资源本地化；每次合并前跑一次构建分析。性能不是上线前的一次冲刺，而是每次提交时对预算的尊重。

按需加载的本质，不是把代码切碎，而是把**用户意图、网络请求和渲染工作**对齐到同一条时间线上。下一篇我们钻进 WebGL 内部，用 Three.js 着色器写一场会呼吸的天气。
