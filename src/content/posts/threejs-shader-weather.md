---
title: "Three.js 着色器笔记：在三维场景里写一场会呼吸的天气"
description: "从菲涅尔大气到程序化雨幕与涟漪，再到 Bloom 后处理：把时间、噪声和空间交给 GPU，同时守住帧率与视觉克制。"
date: 2026-11-02
category: "Three.js / WebGL"
tags: ["Three.js", "WebGL", "GLSL", "Shader"]
accent: pink
featured: false
---

在三维场景里，"天气"是很好的着色器练习：它没有固定形状，由时间、噪声、光和大量重复的小事件组成。用 CPU 粒子硬堆也能做，但一旦想要"氛围"和"密度"，GPU 会更从容。

这篇笔记拆解四个常用积木：**菲涅尔大气、程序化雨幕、GPU 雨丝、Bloom 后处理**，最后聊聊怎么让它们不把帧率吃光。

## 一、先约定三件事：坐标系、uniform、颜色空间

写 Shader 之前，把约定固定下来，后面调试会轻松很多。

1. **几何体与 UV。** 地面用一个 `PlaneGeometry`，默认躺在 XY 平面，需要 `mesh.rotation.x = -Math.PI / 2` 让它水平；`vUv` 从 0 到 1，方便按密度切格子。
2. **时间只从外部传入。** 所有动画共用一个 `uTime`，由外部时钟累加后写入 uniform。不要在 Shader 里取系统时间，否则暂停、减速、时间倒流都做不到。
3. **颜色空间只转换一次。** 较新的 Three.js 默认 `renderer.outputColorSpace = THREE.SRGBColorSpace`。如果使用后处理链，让最后的 `OutputPass` 统一完成色调映射与色彩空间转换，不要自己再写一次 `pow(color, 1/2.2)`。

一个通用的地面天气材质骨架：

```ts
import * as THREE from 'three';

const weatherMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uIntensity: { value: 0.8 },
    uColor: { value: new THREE.Color('#46e6ff') },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    varying vec3 vWorldPos;
    void main() {
      vUv = uv;
      vec4 world = modelMatrix * vec4(position, 1.0);
      vWorldPos = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform float uTime;
    uniform float uIntensity;
    uniform vec3 uColor;
    varying vec2 vUv;
    // ... 具体的天气函数
    void main() {
      gl_FragColor = vec4(uColor * uIntensity, 1.0);
    }
  `,
  transparent: true,
  depthWrite: false,
});
```

## 二、菲涅尔大气层：让球体边缘发光

菲涅尔效应的直觉是：视线越贴着表面，反射越强。放在球体上，就是边缘亮、中间透明的一圈光晕。

```glsl
// vertex
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPosition.xyz);
  gl_Position = projectionMatrix * mvPosition;
}
```

```glsl
// fragment
uniform vec3 uColor;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewDir)));
  float intensity = pow(clamp(rim, 0.0, 1.0), 2.8);
  gl_FragColor = vec4(uColor * intensity, intensity * 0.9);
}
```

配合下面的材质参数，把光晕画在球体背面，只留下边缘：

```ts
const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(radius + 0.22, 64, 48),
  new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color('#3bdcff') } },
    vertexShader,
    fragmentShader,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
);
```

这里有两个容易踩的点：

- **`depthWrite: false` 很关键。** 否则透明大气层会写入深度，把后面的粒子或模型挡掉。
- **指数 2.8 决定光晕的"厚度"。** 数值越大，亮边越窄；想更柔和就用 2.0 左右，想更"霓虹"就调到 3.5。

## 三、程序化雨幕：用噪声和格子写"很多场小雨"

与其模拟每一滴雨，不如反过来想：把地面切成很多小格子，每个格子根据随机数决定"什么时候落下一圈涟漪、扩散多快"，然后用一个随时间变化的相位画出圆环。

```glsl
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform float uIntensity;
uniform vec3 uColor;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float ripples(vec2 uv, float t) {
  vec2 cell = floor(uv);
  vec2 local = fract(uv) - 0.5;

  float rnd = hash21(cell);
  float phase = fract(t * (0.35 + rnd * 0.4) + rnd);
  vec2 center = (vec2(hash21(cell + 3.1), hash21(cell + 7.7)) - 0.5) * 0.45;

  float d = length(local - center);
  float ring = smoothstep(0.05, 0.0, abs(d - phase * 0.42));
  return ring * (1.0 - phase);
}

void main() {
  // 9 × 16 个涟漪格子：横向稀、纵向密，配合透视看起来更自然
  vec2 uv = vUv * vec2(9.0, 16.0);
  float r = ripples(uv, uTime) + 0.6 * ripples(uv * 1.7 + 3.0, uTime * 1.15);

  float grain = noise(vUv * uResolution * 0.02 + uTime * 0.15);
  vec3 base = mix(vec3(0.02, 0.05, 0.09), vec3(0.04, 0.12, 0.16), grain);
  vec3 color = base + uColor * r * uIntensity;

  gl_FragColor = vec4(color, 0.86);
}
```

思路拆解：

- `hash21(cell)` 给每个格子一个稳定的随机数，保证同一格子的雨滴不会"跳来跳去"；
- `phase` 随时间循环，`ring` 是半径不断扩大的细环，`(1.0 - phase)` 让涟漪扩散时逐渐变淡；
- 叠两层不同密度、不同速度的 `ripples()`，比单层更有"雨下得密"的感觉；
- `smoothstep(0.05, 0.0, ...)` 的反向写法用来得到"中心亮、边缘软"的环。

把 `uIntensity` 从 `0.0` 平滑过渡到 `1.0`，天气就有"从毛毛雨到暴雨"的状态变化，而不需要换材质。

## 四、GPU 雨丝：把下落交给顶点着色器

地面涟漪有了，天空还需要雨丝。用 `Points` 做一批点精灵，在顶点着色器里根据种子和时间计算下落位置，在片元着色器里把每个方形精灵画成一条竖向亮线：

```glsl
// vertex
uniform float uTime;
attribute float aSpeed;
attribute float aSeed;
varying float vLife;

void main() {
  vec3 p = position;
  float fall = mod(aSeed * 37.0 + uTime * aSpeed, 1.0);
  p.y = mix(22.0, 0.0, fall);
  p.x += sin(uTime * 0.6 + aSeed * 20.0) * 0.6;

  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (320.0 / -mvPosition.z) * (0.7 + aSpeed * 0.5);
  gl_Position = projectionMatrix * mvPosition;
  vLife = fall;
}
```

```glsl
// fragment
varying float vLife;

void main() {
  vec2 uv = gl_PointCoord;
  float streak = smoothstep(0.5, 0.0, abs(uv.x - 0.5) * 6.0)
               * smoothstep(0.0, 0.2, uv.y)
               * smoothstep(1.0, 0.55, uv.y);
  if (streak < 0.01) discard;
  float fade = smoothstep(0.0, 0.15, vLife) * smoothstep(1.0, 0.8, vLife);
  gl_FragColor = vec4(vec3(0.55, 0.85, 1.0), streak * fade * 0.5);
}
```

要点：

- **所有运动都是 `uTime` 的纯函数。** 想暂停天气，只要停止累加 `uTime`，不需要保存和恢复每个粒子的状态。
- `gl_PointSize` 在不同 GPU 上有上限，点精灵也不适合几千条以上的超长雨丝；更大规模可以换成 instanced quad 或 `LineSegments`。
- `aSeed`、`aSpeed` 作为 `BufferAttribute` 传入，每个顶点不同；配合 `transparent: true`、`depthWrite: false`、`blending: THREE.AdditiveBlending`。

## 五、后处理：让光"溢出来"，但要克制

雨幕和大气层画完后，加一点 Bloom 会让霓虹和高光更有空气感。较新的 Three.js 用 `EffectComposer` 组织后处理链：

```ts
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const composer = new EffectComposer(
  renderer,
  new THREE.WebGLRenderTarget(width, height, {
    type: THREE.HalfFloatType,
    samples: 4,
  }),
);

composer.addPass(new RenderPass(scene, camera));

const bloom = new UnrealBloomPass(
  new THREE.Vector2(width, height),
  0.55, // strength：整体强度
  0.5,  // radius：扩散范围
  0.82, // threshold：只让足够亮的像素参与
);
composer.addPass(bloom);
composer.addPass(new OutputPass());
```

三个经验值：

1. **阈值比强度更重要。** 如果 `threshold` 太低，整个画面都会发糊；把它设在 0.8 附近，只让自发光元素和高光溢出。
2. **HDR 渲染目标。** 用 `HalfFloatType` 保存高亮信息，Bloom 才有东西可"溢"；`samples: 4` 同时保留 MSAA 抗锯齿。
3. **尺寸变化要同步。** `renderer.setSize(w, h)` 之后调用 `composer.setSize(w, h)`，否则后处理链还在用旧分辨率。

## 六、帧率与降级：Shader 的"性能预算"

全屏透明着色器最大的敌人是 **overdraw（过度绘制）**：每一层雨幕、雾、后处理都在把同一批像素重新算一遍。几条实用的约束：

- **限制全屏层数。** 地面雨幕 + 天空雨丝 + Bloom 已经足够；不要叠五六层全屏透明面片。
- **移动端降低像素比。** `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))`，视觉差异很小，片元着色器压力能降一大截。
- **离屏即暂停。** 用 `IntersectionObserver` 和 `document.hidden` 控制 `requestAnimationFrame`，别让用户滚走之后 GPU 还在下雨。
- **首帧预编译。** 材质都加入场景后调用一次 `renderer.compile(scene, camera)`，把编译开销挪到显示之前，减少第一次出现时的卡顿。
- **准备降级方案。** `prefers-reduced-motion` 下把 `uTime` 增速降为 0 或直接降低 `uIntensity`；WebGL 创建失败时显示静态渐变背景。炫酷是加分项，可用性是底线。

## 七、调试清单

| 现象 | 优先检查 |
| --- | --- |
| 材质全黑 | 是否缺少 `varying` 传递、uniform 是否拼错、`precision` 是否声明 |
| 边缘光晕把物体挡住 | `depthWrite: false`、`transparent: true` 是否设置 |
| 整体颜色发灰 | 是否在后处理链外又做了一次 gamma / tone mapping |
| 移动端帧率骤降 | DPR 是否封顶、全屏透明层是否过多、`gl_PointSize` 是否过大 |
| 首次出现卡一下 | 是否在首帧才编译 Shader，可尝试 `renderer.compile()` |

着色器最迷人的地方，是它把"时间"变成了可以书写的材料。下一场雨不需要粒子系统，只需要一个 `uTime` 和几行噪声函数 —— 但要让这场雨在任何设备上都下得流畅、下得好看，靠的仍然是工程上的克制。

下一篇换个视角：从 WebGL 回到页面本身，聊聊怎么用 React 19 和 Next.js 把一个带 3D 场景的博客静态导出，并且首屏依然轻快。
