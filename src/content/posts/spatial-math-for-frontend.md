---
title: "前端工程师的地图数学：坐标系、相机与插值"
description: "从经纬度到 ECEF、从 ENU 到四元数、从大圆航线到相机漫游：做 GIS 与 3D 可视化真正需要的那一小套数学。"
date: 2026-09-06
category: "Graphics / Math"
tags: ["WebGL", "坐标系", "数学", "Three.js"]
accent: violet
featured: false
---

做地图和 3D 时，很多"玄学 bug"本质上是坐标系没对齐：点飘到别处、模型整体歪掉、相机飞着飞着翻了个面。解决它们不需要成为数学系学生，但需要一套清晰的**最小坐标模型**。

这篇笔记只讲五件事：坐标空间、经纬度到三维、ECEF 与 ENU、四元数旋转、球面与相机插值。

## 一、五个坐标空间

| 坐标空间 | 单位 | 原点 / 含义 | 常见用途 |
| --- | --- | --- | --- |
| WGS84 经纬度（EPSG:4326） | 度 | 地球表面，经度 ±180°、纬度 ±90° | 业务数据、接口、GeoJSON |
| Web Mercator（EPSG:3857） | 米 | 平面展开，赤道处 1 米 = 1 投影米 | 二维瓦片地图 |
| ECEF | 米 | 地心为原点，随地球一起转 | Cesium、三维地球 |
| ENU（东北天） | 米 | 以某点为原点的局部切平面 | 放局部模型、相机、倾斜模型 |
| 屏幕 / NDC | 像素 / [-1, 1] | 投影变换之后 | 渲染管线、拾取 |

数据在它们之间流动：接口给经纬度 → 转成视图投影或 ECEF → 在局部 ENU 里摆模型 → 经过相机投影到屏幕。

## 二、经纬度 → 三维球面

在 Three.js 这类 Y 轴朝上的场景里，一个常见的转换是：

```ts
import * as THREE from 'three';

export function latLonToVec3(latDeg: number, lonDeg: number, radius = 1) {
  const lat = THREE.MathUtils.degToRad(latDeg);
  const lon = THREE.MathUtils.degToRad(lonDeg);
  return new THREE.Vector3(
    radius * Math.cos(lat) * Math.cos(lon),
    radius * Math.sin(lat),
    radius * Math.cos(lat) * Math.sin(lon),
  );
}
```

三个可以心算的检查点：

- `lat = 0, lon = 0` → `(r, 0, 0)`：赤道与本初子午线交点；
- `lat = 90` → `(0, r, 0)`：北极；
- `lat = 0, lon = 90` → `(0, 0, r)`：赤道上东经 90°。

**经纬度是角度，不是长度。** 1° 纬度大约 111 km；1° 经度在赤道约 111 km，到了纬度 60° 只剩约 55.6 km（乘 `cos(lat)`）。这就是为什么在经纬度平面上直接量距离一定会错。

## 三、Web Mercator 的"变形"从哪来

Web Mercator 的投影公式（以弧度计）：

```text
x = R · λ
y = R · ln(tan(π/4 + φ/2))
```

其中 λ 是经度、φ 是纬度。这个投影保角、保局部形状，但**面积变形随纬度急剧增大**：格陵兰岛在 Web Mercator 上看起来和非洲差不多大，实际面积只有非洲的约十四分之一。

所以：

- 瓦片地图、导航底图用 Web Mercator 没问题，因为它是保角的，局部形状和方向看起来自然；
- 面积统计、缓冲区分析、距离量算不能直接在 EPSG:3857 上做，要用测地线算法或等积投影；
- 纬度接近 ±90° 时 `y` 趋于无穷，所以 Web Mercator 的纬度范围通常截断在约 ±85.05°。

## 四、ECEF 与 ENU：把模型放到地球上的正确位置

Cesium 使用 ECEF：原点在地心，Z 轴指向北极，X 轴指向赤道与本初子午线的交点。一个经纬度点对应的 ECEF 坐标可以直接由 `Cartesian3.fromDegrees` 得到。

但我们要在地球表面放一栋楼、一段管线或一个相机时，更自然的是 **ENU 局部坐标系**：以某个点为原点，East（东）、North（北）、Up（天）三个轴互相垂直。

```ts
import * as Cesium from 'cesium';

const origin = Cesium.Cartesian3.fromDegrees(114.3, 30.5, 0);
const enuToFixed = Cesium.Transforms.eastNorthUpToFixedFrame(origin);

// 在局部坐标系里：向东 30 米、向北 20 米、向上 10 米
const local = new Cesium.Cartesian3(30, 20, 10);
const world = Cesium.Matrix4.multiplyByPoint(enuToFixed, local, new Cesium.Cartesian3());
```

`eastNorthUpToFixedFrame` 返回的是一个从 ENU 到 ECEF 的 4×4 矩阵。它的实际作用是把"模型自己的局部坐标"变换到"地球的世界坐标"：模型只需要按局部坐标建模，摆放时交给这个矩阵。

Three.js 里没有内置 ENU，但可以用同样的思路自己构造基向量：先求原点处的东、北、天三个单位向量，拼成旋转矩阵，再把局部坐标变换过去。

## 五、旋转：欧拉角的坑与四元数

欧拉角（`rotation.x / y / z`）直观，但有两个问题：**旋转顺序会影响结果**，而且在某些角度下会出现**万向锁**（两个轴重合，丢失一个自由度）。相机姿态用欧拉角做插值时，经常出现抖动或翻转。

四元数用四个数表示三维旋转，没有万向锁，适合做插值：

```ts
import * as THREE from 'three';

const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, 0.4, 0));
const q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, 1.2, 0.2));

camera.quaternion.slerpQuaternions(q0, q1, easeInOutCubic(t));
```

Cesium 中对应的 API 是 `Cesium.Quaternion.slerp(start, end, t, result)`。无论用哪个库，记住：参与插值的四元数应当是**单位四元数**，否则结果会出现缩放或扭曲。

## 六、大圆航线：球面线性插值

地球上的最短路径是大圆航线，不是经纬度平面上的直线。把两个方向向量做球面线性插值（slerp），就能得到沿大圆的均匀路径：

```ts
import * as THREE from 'three';

export function slerpDirection(a: THREE.Vector3, b: THREE.Vector3, t: number) {
  const omega = Math.acos(THREE.MathUtils.clamp(a.dot(b), -1, 1));
  if (omega < 1e-5) return a.clone().lerp(b, t).normalize();

  const sinOmega = Math.sin(omega);
  const wa = Math.sin((1 - t) * omega) / sinOmega;
  const wb = Math.sin(t * omega) / sinOmega;
  return a.clone().multiplyScalar(wa).addScaledVector(b, wb).normalize();
}
```

常见的一个误区是直接 `a.lerp(b, t).normalize()`：路径形状是对的（它落在大圆平面上），但**参数不是匀速的**，t 在中点附近移动得更快。做数据飞线、飞行轨迹时，用 slerp 更均匀；再叠加 `sin(πt)` 的抬升，就能得到漂亮的弧线。

## 七、相机漫游：位置用样条，朝向用四元数

想要一段平滑的相机路径，可以把"位置"和"看向的目标点"分别做成两条样条曲线，再按同一个 `t` 采样：

```ts
const positionCurve = new THREE.CatmullRomCurve3(positionWaypoints, false, 'catmullrom', 0.5);
const targetCurve = new THREE.CatmullRomCurve3(targetWaypoints, false, 'catmullrom', 0.5);

function updateCamera(t: number) {
  const eased = easeInOutCubic(t);

  // getPointAt 按弧长均匀采样；getPoint 按控制点参数采样
  const position = positionCurve.getPointAt(eased);
  const target = targetCurve.getPointAt(eased);

  camera.position.copy(position);
  camera.lookAt(target);
}
```

几个细节：

- `getPointAt(t)` 使用弧长参数化，速度更均匀；`getPoint(t)` 受控制点间距影响，可能会在密集处变慢；
- Catmull-Rom 会经过每一个控制点，`tension`（第四个参数）控制弯曲程度，0.5 是常用值；
- 相机朝向如果需要在两个姿态间精确插值，用四元数 `slerp`，不要对欧拉角直接线性插值；
- Cesium 里对应的能力是 `Cesium.CatmullRomSpline`，可以用时间数组和位置点数组构造，再按时间采样。

## 八、最小验证方法

数学代码最怕"看起来差不多"。几个低成本的验证习惯：

1. **用已知点做单元测试。** 赤道、本初子午线、北极点、南极点是天然的断言用例；
2. **把坐标轴画出来。** 在东、北、天方向各放一小段红绿蓝线段，歪没歪一眼就能看出来；
3. **先验证手性再调参数。** 确认坐标系是右手系、Y 轴还是 Z 轴朝上、相机默认看向哪个方向，比盲目改符号快得多；
4. **把中间结果打印成数值。** 经纬度、单位向量、ECEF、矩阵，每一层都对一遍，错误不会跑出那一层。

地图数学并不神秘，它只是要求我们对"现在在哪个坐标系、单位是什么、朝向哪边"保持诚实。把这几件事说清楚，大多数 3D 和 GIS 的 bug 都会自己现形。
