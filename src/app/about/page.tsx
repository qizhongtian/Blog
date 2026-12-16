import type { Metadata } from 'next';
import Link from 'next/link';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { aboutBio, nowItems, openSlots, principles, site, toolbox } from '@/data/site';

export const metadata: Metadata = {
  title: '关于我',
  description: 'qizhongtian，前端工程师。关注 Vue、React、Cesium.js、OpenLayers、Three.js 与空间可视化，在工程与审美的交界处持续构建。',
  alternates: {
    canonical: `${site.url}/about/`,
  },
  openGraph: {
    title: `关于我 · ${site.title}`,
    description: 'qizhongtian，前端工程师。关注 Vue、React、Cesium.js、OpenLayers、Three.js 与空间可视化。',
    url: `${site.url}/about/`,
  },
};

const STATUS_DOT: Record<string, string> = {
  active: 'bg-acid shadow-[0_0_10px_rgba(201,255,63,0.7)]',
  open: 'bg-neon shadow-[0_0_10px_rgba(70,230,255,0.7)]',
  idle: 'bg-mute',
};

const STATUS_LABEL: Record<string, string> = {
  active: 'ACTIVE',
  open: 'OPEN',
  idle: 'IDLE',
};

export default function AboutPage() {
  return (
    <>
      {/* header */}
      <section className="relative overflow-hidden pb-12 pt-[118px] md:pb-16 md:pt-[150px]">
        <div className="container-x relative">
          <div className="flex items-center gap-4">
            <span className="eyebrow text-acid">[ ABOUT ]</span>
            <span className="eyebrow text-mute">HUMAN BEHIND THE SCREEN</span>
            <span className="hairline flex-1" />
          </div>

          <div className="mt-7 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <h1 className="font-display text-[2.9rem] font-bold leading-[1.0] tracking-[-0.055em] sm:text-6xl md:text-7xl">
              写代码，
              <br />
              也<span className="text-outline">画地图</span>，
              <br />
              偶尔<span className="text-acid">造星球</span>。
            </h1>
            <div className="lg:pb-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-acid">
                QIZHONGTIAN // FRONTEND ENGINEER
              </p>
              <p className="mt-4 max-w-sm text-sm leading-[1.9] text-mute">
                坐标之外，屏幕之内。这里记录一个前端工程师如何把地图、模型与想象渲染进浏览器，也记录代码之外的那些好奇。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* profile */}
      <section className="relative pb-20 md:pb-28">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
            <Reveal>
              <div className="panel corners relative overflow-hidden p-6 sm:p-7">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-acid" />
                    PROFILE_CARD
                  </span>
                  <span>ID // 001</span>
                </div>

                <div className="mt-8 flex items-end justify-between">
                  <div className="font-display text-[3.4rem] font-bold leading-none tracking-[-0.06em]">
                    QZT<span className="text-acid">://</span>
                  </div>
                  <span className="mb-1 inline-block h-7 w-3 animate-blink bg-acid" aria-hidden="true" />
                </div>

                <dl className="mt-8 divide-y divide-white/10 border-y border-white/10 text-sm">
                  {[
                    ['HANDLE', 'qizhongtian'],
                    ['ROLE', 'Frontend Engineer'],
                    ['BASE', 'Earth · UTC+8'],
                    ['STATUS', 'Open to interesting things'],
                  ].map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[88px_1fr] gap-3 py-3.5">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-mute">{label}</dt>
                      <dd className="text-ink/90">{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mute">FOCUS</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {['Spatial Web', '3D Visualization', 'Creative Coding', 'Design Engineering'].map((item) => (
                      <span key={item} className="border border-white/12 bg-white/[0.02] px-2.5 py-1 font-mono text-[10px] text-ink/80">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <a href={site.github} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-8 w-full">
                  GITHUB @QIZHONGTIAN <span className="btn-arrow" aria-hidden="true">↗</span>
                </a>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="flex h-full flex-col justify-center">
                <p className="eyebrow text-mute">[ HELLO, WORLD ]</p>
                <div className="mt-6 space-y-6">
                  {aboutBio.map((paragraph, index) => (
                    <p
                      key={paragraph.slice(0, 12)}
                      className={
                        index === 0
                          ? 'text-lg leading-[1.95] text-ink/90 md:text-xl md:leading-[1.9]'
                          : 'text-[15px] leading-[1.95] text-[#a8b1c3] md:text-base'
                      }
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                  <span className="text-acid">// NOT A RESUME</span>
                  <span>JUST A FRONTEND ENGINEER WHO LIKES MAPS &amp; SHADERS</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* principles */}
      <section className="relative border-t border-white/[0.07] py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              index="01"
              en="OPERATING PRINCIPLES"
              title={
                <>
                  做事的原则
                </>
              }
              desc="技术会过时，工具会更替。这几条是我做产品、写代码、调效果时反复回到的起点。"
            />
          </Reveal>
          <div className="grid gap-5 md:grid-cols-2">
            {principles.map((item, index) => (
              <Reveal key={item.index} delay={(index % 2) * 90} className="h-full">
                <article className="group panel card-hover relative flex h-full flex-col overflow-hidden p-6 sm:p-7">
                  <span className="absolute right-5 top-4 font-display text-6xl font-bold leading-none tracking-[-0.05em] text-white/[0.045] transition-colors group-hover:text-acid/10">
                    {item.index}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-acid">{item.index}</span>
                  <h3 className="mt-4 max-w-md font-display text-[1.45rem] font-bold leading-snug tracking-[-0.02em] text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-mute">{item.desc}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* toolbox */}
      <section className="relative border-t border-white/[0.07] py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              index="02"
              en="TOOLBOX / DAILY DRIVERS"
              title={
                <>
                  趁手的<span className="text-neon">工具</span>
                </>
              }
              desc="工具会变，但把问题拆开、把边界划清的习惯不会。以下是日常真正在用的技术伙伴。"
            />
          </Reveal>
          <div className="grid gap-5 md:grid-cols-2">
            {toolbox.map((group, index) => (
              <Reveal key={group.group} delay={(index % 2) * 90} className="h-full">
                <div className="panel h-full p-6 sm:p-7">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-acid">{group.group}</h3>
                    <span className="font-mono text-[10px] text-mute/60">{String(group.items.length).padStart(2, '0')} ITEMS</span>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="border border-white/12 bg-white/[0.025] px-3 py-1.5 text-[13px] text-ink/85 transition-colors hover:border-acid/45 hover:text-acid"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* now */}
      <section className="relative border-t border-white/[0.07] py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              index="03"
              en="NOW / CURRENT FOCUS"
              title={
                <>
                  此刻在做
                </>
              }
              desc="更新于 2026 年 12 月。比起一份静态的简历，我更愿意告诉你我最近在琢磨什么。"
            />
          </Reveal>
          <Reveal>
            <div className="border-y border-white/10">
              {nowItems.map((item) => (
                <div
                  key={item.label}
                  className="grid gap-3 border-b border-white/10 px-1 py-6 last:border-b-0 md:grid-cols-[150px_minmax(0,1fr)_auto] md:items-center md:gap-6 md:px-4"
                >
                  <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
                    <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[item.status]}`} aria-hidden="true" />
                    {item.label}
                  </div>
                  <p className="text-[15px] leading-relaxed text-ink/90">{item.value}</p>
                  <span
                    className={`w-fit border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] ${
                      item.status === 'open'
                        ? 'border-neon/35 text-neon'
                        : 'border-acid/35 text-acid'
                    }`}
                  >
                    {STATUS_LABEL[item.status]}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* open slots */}
      <section className="relative border-t border-white/[0.07] py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              index="04"
              en="OPEN SLOTS / WHAT'S NEXT"
              title={
                <>
                  持续<span className="text-pink">生长中</span>
                </>
              }
              desc="这个页面会持续生长：项目案例、阅读清单、演讲分享、留言板……都预留在未来的更新里。"
            />
          </Reveal>
          <div className="grid gap-5 md:grid-cols-3">
            {openSlots.map((slot, index) => (
              <Reveal key={slot.code} delay={index * 90} className="h-full">
                <article className="group flex h-full min-h-[240px] flex-col border border-dashed border-white/15 bg-white/[0.015] p-6 transition-colors duration-300 hover:border-acid/45 hover:bg-white/[0.025]">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
                    <span>{slot.code}</span>
                    <span className="flex h-7 w-7 items-center justify-center border border-white/15 text-base leading-none text-acid transition-transform duration-500 group-hover:rotate-90">
                      +
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-[1.45rem] font-bold leading-tight tracking-[-0.02em] text-ink">
                    {slot.title}
                  </h3>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-mute/70">{slot.en}</p>
                  <p className="mt-4 text-sm leading-relaxed text-mute">{slot.desc}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-white/10 pt-4 font-mono text-[9px] uppercase tracking-[0.16em]">
                    <span className="text-mute/70">{slot.tags.map((tag) => `#${tag}`).join(' ')}</span>
                    <span className="text-acid/80">SLOT OPEN</span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* contact */}
      <section className="relative pb-24 md:pb-32">
        <div className="container-x">
          <Reveal>
            <div className="panel corners relative overflow-hidden p-8 sm:p-10 md:p-12">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(60% 100% at 100% 0%, rgba(70,230,255,0.12), transparent 62%), radial-gradient(40% 80% at 0% 100%, rgba(201,255,63,0.09), transparent 65%)',
                }}
                aria-hidden="true"
              />
              <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="eyebrow text-acid">[ OPEN CHANNEL ]</p>
                  <h2 className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-[-0.04em] sm:text-4xl md:text-5xl">
                    想聊聊技术，或者别的？
                  </h2>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-mute">
                    我最好的联系方式是 GitHub。提 Issue、开 Discussion，或者只是来看看我最近在写什么，都欢迎。
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-3">
                  <a href={site.github} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                    GITHUB <span className="btn-arrow" aria-hidden="true">↗</span>
                  </a>
                  <Link href="/posts/" className="btn btn-ghost">
                    READ FIRST
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
