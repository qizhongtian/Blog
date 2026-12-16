/**
 * 站点全局配置 —— 想改名字、链接、简介、首页文案，从这里开始。
 * 所有组件都只读取这里的字段，不需要在页面里到处查找替换。
 */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/Blog';

export const site = {
  name: 'QZT',
  handle: 'qizhongtian',
  title: 'QZT // 坐标之外',
  titleTemplate: '%s · QZT // 坐标之外',
  shortTitle: 'QZT://LOG',
  tagline: 'CODE BEYOND THE MAP.',
  description:
    'qizhongtian 的个人技术博客：记录 Vue、React、Cesium.js、OpenLayers、Three.js 与 WebGL 的实战思考，探索空间可视化、3D 图形与前端工程的交界。',
  keywords: ['前端开发', 'Vue', 'React', 'Cesium.js', 'OpenLayers', 'Three.js', 'WebGL', 'WebGIS', '空间可视化'],
  url: `https://qizhongtian.github.io${basePath}`,
  basePath,
  github: 'https://github.com/qizhongtian',
  repo: 'https://github.com/qizhongtian/Blog',
  locale: 'zh-CN',
  author: {
    name: 'qizhongtian',
    role: 'Frontend Engineer · Spatial Web & Creative Coding',
  },
  /** 首屏介绍，可自由改写 */
  hero: {
    eyebrow: 'QIZHONGTIAN // FRONTEND ENGINEER',
    lede: '用 Vue、React 与 WebGL，把地理、模型和想象渲染进浏览器。这里记录空间可视化、3D 图形与前端工程化的实战思考。',
    focus: ['SPATIAL WEB', 'CREATIVE CODING', '3D VISUALIZATION', 'OPEN SOURCE'],
  },
} as const;

export type AccentKey = 'acid' | 'neon' | 'pink' | 'violet';

export const accentHex: Record<AccentKey, string> = {
  acid: '#c9ff3f',
  neon: '#46e6ff',
  pink: '#ff3d9a',
  violet: '#8b6cff',
};

export type StackItem = {
  id: string;
  index: string;
  name: string;
  cn: string;
  desc: string;
  tags: string[];
  accent: AccentKey;
  visual: 'vue' | 'react' | 'cesium' | 'ol' | 'three' | 'design';
  /** 对应文章标签，点击卡片可以跳到筛选后的文章列表 */
  filter: string;
};

export const stack: StackItem[] = [
  {
    id: 'vue',
    index: 'S-01',
    name: 'Vue 3',
    cn: '响应式之外的工程感',
    desc: '把复杂交互拆成可组合、可测试、可回收的单元，让三维场景也能优雅地接入响应式世界。',
    tags: ['Composition API', 'Pinia', 'Vue Router', 'Vite'],
    accent: 'acid',
    visual: 'vue',
    filter: 'Vue',
  },
  {
    id: 'react',
    index: 'S-02',
    name: 'React 19',
    cn: '面向界面与并发的构图',
    desc: '在组件边界里思考数据流，让服务端渲染、静态导出与客户端交互各司其职。',
    tags: ['React 19', 'Next.js', 'RSC', 'TypeScript'],
    accent: 'neon',
    visual: 'react',
    filter: 'React',
  },
  {
    id: 'cesium',
    index: 'S-03',
    name: 'Cesium.js',
    cn: '把行星装进浏览器',
    desc: '三维地球、地形与空间分析，在真实的坐标系里组织场景、图层与时间。',
    tags: ['3D Tiles', 'Terrain', 'Entity', 'Camera'],
    accent: 'acid',
    visual: 'cesium',
    filter: 'Cesium',
  },
  {
    id: 'openlayers',
    index: 'S-04',
    name: 'OpenLayers',
    cn: '二维地图的秩序感',
    desc: '从瓦片到矢量管线，用稳定的抽象承载图层、投影与交互，把地图做成可维护的产品。',
    tags: ['Layer', 'Source', 'Projection', 'Vector'],
    accent: 'neon',
    visual: 'ol',
    filter: 'OpenLayers',
  },
  {
    id: 'three',
    index: 'S-05',
    name: 'Three.js',
    cn: '可计算的视觉叙事',
    desc: '粒子、着色器与后处理，在 GPU 上编排光、运动与空间，把想象渲染成每一帧。',
    tags: ['WebGL', 'GLSL', 'Shader', 'Postprocessing'],
    accent: 'pink',
    visual: 'three',
    filter: 'Three.js',
  },
  {
    id: 'design',
    index: 'S-06',
    name: 'Design Engineering',
    cn: '工程与审美的交叉口',
    desc: '既追问好不好看，也追问为什么卡、对谁可用；让设计系统、动效与性能说同一种语言。',
    tags: ['Design Tokens', 'Motion', 'A11y', 'Performance'],
    accent: 'violet',
    visual: 'design',
    filter: '设计',
  },
];

export type NowItem = { label: string; value: string; status: 'active' | 'open' | 'idle' };

export const nowItems: NowItem[] = [
  { label: 'BUILDING', value: '这个博客本身 —— 你正在看的 3D 终端', status: 'active' },
  { label: 'LEARNING', value: 'WebGPU、Three.js Shading Language 与实时渲染', status: 'active' },
  { label: 'WRITING', value: '把空间可视化里的踩坑，整理成可复用的方法论', status: 'active' },
  { label: 'OPEN_TO', value: '有趣的前端合作、技术交流与开源', status: 'open' },
];

/** 首页 / 关于页的「延展位」：未来可以放 Side Project、阅读清单、演讲分享等 */
export type OpenSlot = {
  code: string;
  title: string;
  en: string;
  desc: string;
  tags: string[];
};

export const openSlots: OpenSlot[] = [
  {
    code: 'SLOT_01',
    title: 'LAB / 实验项目',
    en: 'SIDE PROJECTS',
    desc: '留给未来的开源小工具、WebGL 实验与地图可视化 Demo。这里会放可运行的链接和拆解笔记。',
    tags: ['OPEN SOURCE', 'WEBGL'],
  },
  {
    code: 'SLOT_02',
    title: 'NOTES / 阅读与灵感',
    en: 'READING LOG',
    desc: '技术书、设计随笔与那些让人停下来想一会儿的文章。不定期更新，只记真正有触动的部分。',
    tags: ['READING', 'THINKING'],
  },
  {
    code: 'SLOT_03',
    title: 'STAGE / 分享与对谈',
    en: 'TALKS & WRITING',
    desc: '留给未来的技术分享、播客对谈或社区活动。如果你有有意思的议题，欢迎从 GitHub 找到我。',
    tags: ['TALKS', 'COMMUNITY'],
  },
];

export const principles = [
  {
    index: 'P.01',
    title: '先跑通，再跑快，最后跑得漂亮',
    desc: '性能优化不是起点。先确认需求与正确性，再用数据定位瓶颈，最后才谈极致的体验。',
  },
  {
    index: 'P.02',
    title: '把复杂度关进边界里',
    desc: 'Composable、Hook、Loader、Shader Material —— 好的边界让上层保持简单，让底层可以替换。',
  },
  {
    index: 'P.03',
    title: '效果服务于表达',
    desc: '动效和 3D 不是装饰堆砌。每一次运动都应该解释状态、引导视线，或者制造恰到好处的惊喜。',
  },
  {
    index: 'P.04',
    title: '写给三个月后的自己',
    desc: '代码是写给人看的。命名、注释、文档和提交记录，都是给未来的自己留下的路标。',
  },
];

export const toolbox = [
  {
    group: 'LANGUAGES',
    items: ['TypeScript', 'JavaScript', 'HTML / CSS', 'Sass', 'GLSL'],
  },
  {
    group: 'FRAMEWORKS',
    items: ['Vue 3', 'React 19', 'Next.js', 'Vite', 'Pinia', 'Vue Router'],
  },
  {
    group: 'SPATIAL & 3D',
    items: ['Cesium.js', 'OpenLayers', 'Three.js', 'WebGL', '3D Tiles', 'GeoJSON', 'Mapbox GL', 'proj4'],
  },
  {
    group: 'ENGINEERING',
    items: ['Tailwind CSS', 'UnoCSS', 'ECharts', 'Naive UI', 'Element Plus', 'Vitest', 'GitHub Actions'],
  },
];

export const aboutBio = [
  '我是 qizhongtian，一名前端工程师。我的日常工作围绕浏览器展开：用 Vue 3 和 React 搭界面，用 Cesium.js、OpenLayers 处理地图与空间数据，用 Three.js 和着色器把三维场景做得更有生命力。',
  '我喜欢「工程」与「审美」交界的地方 —— 既关心一个场景为什么掉帧、一个组件为什么重复渲染，也在意一行标题的字距、一次转场的缓动。这个博客是我的公开笔记：记录技术方案、踩坑复盘，也记录一个前端如何持续长出新的触角。',
  '工作之外，我在补 WebGPU 与实时渲染的课，偶尔写点实验性的小东西。如果你也对这些感兴趣，欢迎在 GitHub 找到我。',
];
