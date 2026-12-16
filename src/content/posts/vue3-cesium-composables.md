---
title: "Vue 3 × Cesium：把三维地球拆成可维护的 Composables"
description: "Cesium 是命令式的，Vue 是声明式的。用 shallowRef、Composable 与 effectScope 把 Viewer、图层、事件和渲染循环收进可审查的生命周期里。"
date: 2026-12-08
category: "Vue / Cesium"
tags: ["Vue", "Cesium", "TypeScript", "架构"]
accent: acid
featured: true
---

很多人第一次在 Vue 项目里用 Cesium，写出来的组件大致是这样：`onMounted` 里 `new Viewer`，然后图层、事件、弹窗、相机飞行全堆在同一个文件里，几百行起步。等到切换路由，控制台开始报 `This object was destroyed`，或者内存曲线一路向上。

问题往往不在于 Cesium 难用，而在于我们把两个生命周期模型硬拧在了一起：**Vue 是声明式的，组件销毁由框架负责；Cesium 是命令式的，对象需要显式 `destroy()`**。

这篇笔记整理一套在 Vue 3 里组织 Cesium 场景的方式：用 Composable 管资源、用 `shallowRef` 隔离响应式、用 effect scope 处理回收。目标不是封装一个万能组件，而是让三维场景像普通前端状态一样可预测。

## 一、先划清边界：Vue 管界面，Cesium 管场景

在动手写代码之前，先把职责分成三层：

| 层 | 负责什么 | 允许依赖 |
| --- | --- | --- |
| 展示层（Vue 组件） | 工具栏、面板、弹窗、加载态 | Vue、普通 JSON 数据 |
| 适配层（Composables） | 把命令式 API 包成响应式接口，管理创建与销毁 | Vue + Cesium |
| 场景层（Cesium 对象） | Viewer、Layer、DataSource、Entity、Camera | Cesium |

只有适配层可以同时 `import vue` 和 `import cesium`。展示层组件不直接 `new Cesium.Viewer`，业务代码也不直接操作 Cesium 内部对象。这条边界一旦立住，后面所有问题都会简单很多。

## 二、第一条铁律：Cesium 对象不要进深度响应式

`ref()` 会把对象包成 `Proxy`，而 Cesium 内部有大量私有字段、矩阵缓存和循环引用。深度代理不仅带来额外开销，还可能触发一些难以排查的异常行为。

```ts
// 正确：只追踪引用的替换，不代理 Cesium 内部结构
const viewer = shallowRef<Cesium.Viewer | null>(null);

// 错误：不要用 ref 深度代理整个 Viewer
const viewer = ref<Cesium.Viewer | null>(null);
```

如果需要在多个组件间共享同一个实例，用 `provide / inject` 注入这个 `shallowRef`，或者把它放进模块级单例。无论哪种方式，都不要把 Viewer 塞进 `reactive()` 或 Pinia 的 state 里。

需要强制标记某个对象为原始值时，`markRaw()` 也是一个选择；但在场景里，`shallowRef` 的语义更清晰：**我只关心"有没有实例"，不关心实例内部的字段变化**。

## 三、useCesiumViewer：让挂载和销毁成对出现

把 Viewer 的创建、尺寸监听和销毁封装到一个 Composable 里：

```ts
// src/composables/useCesiumViewer.ts
import { onBeforeUnmount, shallowRef, type Ref, type ShallowRef } from 'vue';
import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';

export function useCesiumViewer(container: Ref<HTMLElement | null>) {
  const viewer: ShallowRef<Cesium.Viewer | null> = shallowRef(null);
  let resizeObserver: ResizeObserver | null = null;

  function mount() {
    if (!container.value || viewer.value) return;

    const instance = new Cesium.Viewer(container.value, {
      animation: false,
      timeline: false,
      baseLayerPicker: false,
      geocoder: false,
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      fullscreenButton: false,
      infoBox: false,
      selectionIndicator: false,
      baseLayer: false,
      requestRenderMode: true,
      maximumRenderTimeChange: Infinity,
    });

    instance.scene.globe.depthTestAgainstTerrain = true;
    viewer.value = instance;

    resizeObserver = new ResizeObserver(() => instance.resize());
    resizeObserver.observe(container.value);
  }

  function unmount() {
    resizeObserver?.disconnect();
    resizeObserver = null;

    const instance = viewer.value;
    if (instance && !instance.isDestroyed()) instance.destroy();
    viewer.value = null;
  }

  onBeforeUnmount(unmount);

  return { viewer, mount, unmount };
}
```

几个容易被忽略的细节：

- **用 `ResizeObserver` 而不是监听 `window.resize`。** 侧边栏折叠、分屏、Tab 切换都不会触发 `window.resize`，但容器尺寸确实变了。Cesium 不会自动感知容器变化，需要调用 `viewer.resize()`。
- **按需关闭默认控件。** `requestRenderMode: true` 让 Cesium 只在场景发生变化时渲染，这对静态展示和后台标签页非常友好。代价是数据更新后需要主动调用 `viewer.scene.requestRender()`。
- **暴露 `mount / unmount` 而不是只依赖 `onMounted`。** 在 `<KeepAlive>`、条件渲染或手动切换显示的场景里，你可以明确控制生命周期，而不是猜框架什么时候调用钩子。

在组件里使用：

```vue
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useCesiumViewer } from '@/composables/useCesiumViewer';

const containerRef = ref<HTMLElement | null>(null);
const { viewer, mount } = useCesiumViewer(containerRef);

onMounted(mount);
</script>

<template>
  <div ref="containerRef" class="cesium-host" />
</template>

<style scoped>
.cesium-host {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 320px;
  overflow: hidden;
}
</style>
```

## 四、把图层当成"可回收资源"：useGeoJsonLayer

图层是最容易泄漏的部分：异步加载、重复加载、加载回来时组件已经销毁。下面这个 Composable 用 `disposed` 和 `requestId` 两道检查处理竞态：

```ts
// src/composables/useGeoJsonLayer.ts
import { onScopeDispose, shallowRef, type ShallowRef } from 'vue';
import * as Cesium from 'cesium';

export function useGeoJsonLayer(viewer: ShallowRef<Cesium.Viewer | null>, url: string) {
  const layer = shallowRef<Cesium.GeoJsonDataSource | null>(null);
  let disposed = false;
  let requestId = 0;

  async function load() {
    const current = viewer.value;
    if (!current || current.isDestroyed()) return;

    const id = ++requestId;
    const dataSource = await Cesium.GeoJsonDataSource.load(url, {
      clampToGround: true,
      stroke: Cesium.Color.fromCssColorString('#c9ff3f'),
      strokeWidth: 2,
    });

    // 异步返回时，组件或 viewer 可能已经销毁，也可能有更新的请求
    if (disposed || id !== requestId || current.isDestroyed()) return;

    const previous = layer.value;
    if (previous) current.dataSources.remove(previous, true);

    await current.dataSources.add(dataSource);
    layer.value = dataSource;
    current.scene.requestRender();
  }

  function dispose() {
    disposed = true;
    const current = viewer.value;
    if (current && !current.isDestroyed() && layer.value) {
      // 第二个参数为 true：同时销毁数据源里的实体
      current.dataSources.remove(layer.value, true);
    }
    layer.value = null;
  }

  onScopeDispose(dispose);

  return { layer, load, dispose };
}
```

这里有三个设计点：

1. **`onScopeDispose` 而不是 `onBeforeUnmount`。** Composable 可能被用在组件里，也可能被手动创建的 `effectScope()` 管理。`onScopeDispose` 在两种情况下都能正确触发，复用得更好。
2. **`requestId` 处理乱序请求。** 用户快速切换筛选条件时，先发出的慢请求可能后回来；只靠 `disposed` 不够，还要确认自己仍然是最新的一次加载。
3. **`remove(dataSource, true)` 才会销毁实体。** 只从集合里移除而不销毁，实体持有的几何和材质仍然占着内存。Cesium 对象不会自动被垃圾回收"照顾"。

## 五、事件与渲染循环：最后 1% 的泄漏

场景销毁时，Cesium 会清理自己内部的资源；但你自己注册的定时器、DOM 监听和 Cesium 事件处理器，需要手动收尾。推荐三种统一模式：

```ts
// 1. Cesium 事件处理器：显式 destroy
export function useClickPicker(
  viewer: ShallowRef<Cesium.Viewer | null>,
  onPick: (position: Cesium.Cartesian3) => void,
) {
  let handler: Cesium.ScreenSpaceEventHandler | null = null;

  function bind() {
    const current = viewer.value;
    if (!current || handler) return;

    handler = new Cesium.ScreenSpaceEventHandler(current.scene.canvas);
    handler.setInputAction((event: { position: Cesium.Cartesian2 }) => {
      const scene = viewer.value?.scene;
      if (!scene) return;
      const picked = scene.pick(event.position);
      if (picked?.position) onPick(picked.position);
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
  }

  onScopeDispose(() => {
    handler?.destroy();
    handler = null;
  });

  return { bind };
}
```

```ts
// 2. Cesium 的 addEventListener 会返回移除函数，保存它
const removePostRender = viewer.scene.postRender.addEventListener(() => {
  // 每帧逻辑
});
onScopeDispose(() => removePostRender());
```

```ts
// 3. DOM 监听统一交给 AbortController
const controller = new AbortController();
canvas.addEventListener('pointermove', onPointerMove, { signal: controller.signal });
onScopeDispose(() => controller.abort());
```

再加一条：任何 `setInterval`、`setTimeout`、`requestAnimationFrame`、Web Worker，都像对待 DOM 监听一样对待它 —— 创建的地方，就要能看到销毁的代码。

## 六、一个可以复制的目录结构

```text
src/
├─ cesium/
│  ├─ useCesiumViewer.ts
│  ├─ useGeoJsonLayer.ts
│  ├─ useClickPicker.ts
│  └─ useCameraFlyTo.ts
├─ components/
│  ├─ CesiumScene.vue      # 只负责挂载容器，并 provide viewer
│  └─ LayerPanel.vue       # 只调用 Composable，不 import cesium
└─ views/
   └─ MapPage.vue
```

组件之间的 props 和 emits 只传普通 JSON 数据（字符串、数字、数组、对象），不要跨组件传 Cesium 实例。如果某个深层子组件确实需要访问场景，用 `inject` 拿到同一个 `shallowRef`，并在 Composable 内部完成所有 Cesium 调用。

## 七、上线前自检清单

| 检查项 | 推荐做法 | 常见问题 |
| --- | --- | --- |
| 实例保存 | `shallowRef` 或 `markRaw` | 用 `ref` 深度代理，卡顿或异常 |
| 挂载销毁 | `mount / unmount` 成对出现 | 路由切换后定时器仍访问 Viewer |
| 异步加载 | `disposed` + `requestId` 双重检查 | 慢请求返回时 Viewer 已销毁 |
| 事件监听 | `destroy()` / 移除函数 / `AbortController` | 监听器重复绑定 |
| 渲染模式 | `requestRenderMode` + 主动 `requestRender()` | 画面不更新，或空转耗电 |
| 容器尺寸 | `ResizeObserver` + `viewer.resize()` | 侧栏折叠后画面拉伸 |

Composable 的价值不是"少写几行代码"，而是把**创建—使用—销毁**的完整生命周期收进一个可以被审查的单元。当每个三维资源都有明确的负责人，场景再复杂也不会失控。

下一篇，我们把 Cesium、OpenLayers 和 Three.js 放进同一个项目，聊聊怎么让首屏不为 3D 买单。
