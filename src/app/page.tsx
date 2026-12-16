import Link from 'next/link';
import Hero from '@/components/Hero';
import { FeaturedPostCard, PostCard } from '@/components/PostCard';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import StackVisual from '@/components/StackVisual';
import Terminal from '@/components/Terminal';
import Ticker from '@/components/Ticker';
import { accentHex, nowItems, openSlots, site, stack } from '@/data/site';
import { getAllPosts } from '@/lib/posts';

const TICKER_ITEMS = [
  'VUE 3',
  'REACT 19',
  'CESIUM.JS',
  'OPENLAYERS',
  'THREE.JS',
  'WEBGL',
  'TYPESCRIPT',
  'NEXT.JS',
  'GLSL',
  'SPATIAL COMPUTING',
];

const STATUS_DOT: Record<string, string> = {
  active: 'bg-acid shadow-[0_0_10px_rgba(201,255,63,0.7)]',
  open: 'bg-neon shadow-[0_0_10px_rgba(70,230,255,0.7)]',
  idle: 'bg-mute',
};

export default function HomePage() {
  const posts = getAllPosts();
  const featured = posts.find((post) => post.featured) ?? posts[0];
  const rest = posts.filter((post) => post.slug !== featured?.slug).slice(0, 3);

  return (
    <>
      <Hero postCount={posts.length} />

      <Ticker items={TICKER_ITEMS} />

      {/* ------------------------------------------------------------ */}
      {/* 01 — Selected signals                                         */}
      {/* ------------------------------------------------------------ */}
      <section id="signals" className="section-pad relative">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              index="01"
              en="SIGNAL ARCHIVE / SELECTED WRITING"
              title={
                <>
                  精选<span className="text-acid">信号</span>
                </>
              }
              desc="关于空间可视化、3D 图形与前端工程化的长文笔记。不追热点，只写真正跑通过、想清楚的东西。"
              action={
                <Link
                  href="/posts/"
                  className="link-underline shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-ink hover:text-acid"
                >
                  ALL SIGNALS <span aria-hidden="true">→</span>
                </Link>
              }
            />
          </Reveal>

          {featured ? (
            <Reveal>
              <FeaturedPostCard post={featured} index={0} />
            </Reveal>
          ) : null}

          {rest.length > 0 ? (
            <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((post, index) => (
                <Reveal key={post.slug} delay={index * 90} className="h-full">
                  <PostCard post={post} index={index + 1} />
                </Reveal>
              ))}
            </div>
          ) : null}

          <div className="mt-8 flex justify-center sm:hidden">
            <Link href="/posts/" className="btn btn-ghost">
              ALL SIGNALS <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* 02 — Capabilities                                             */}
      {/* ------------------------------------------------------------ */}
      <section id="stack" className="section-pad relative border-t border-white/[0.07]">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              index="02"
              en="CAPABILITIES / TECH RADAR"
              title={
                <>
                  我的<span className="text-neon">武器库</span>
                </>
              }
              desc="六块拼图，拼出一个偏执于细节与帧率的前端。点击任意卡片，查看这个方向上的实战笔记。"
            />
          </Reveal>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {stack.map((item, index) => (
              <Reveal key={item.id} delay={(index % 3) * 90} className="h-full">
                <Link
                  href={`/posts/?tag=${encodeURIComponent(item.filter)}`}
                  className="group panel card-hover relative flex h-full flex-col overflow-hidden"
                  aria-label={`${item.name} 相关文章：${item.cn}`}
                >
                  <StackVisual visual={item.visual} index={item.index} />
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-[1.6rem] font-bold leading-none tracking-[-0.03em] text-ink">
                          {item.name}
                        </h3>
                        <p className="mt-2 text-[13px] tracking-[0.04em]" style={{ color: accentHex[item.accent] }}>
                          {item.cn}
                        </p>
                      </div>
                      <span
                        className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center border border-white/12 font-mono text-xs text-mute transition-all duration-300 group-hover:border-acid group-hover:bg-acid group-hover:text-void"
                        aria-hidden="true"
                      >
                        <span className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-mute">{item.desc}</p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-white/10 bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] tracking-[0.04em] text-mute transition-colors group-hover:border-white/20 group-hover:text-ink/80"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                      <span>RELATED SIGNALS</span>
                      <span className="text-ink/70 transition-colors group-hover:text-acid">READ →</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* 03 — Terminal + Now                                           */}
      {/* ------------------------------------------------------------ */}
      <section id="tty" className="section-pad relative border-t border-white/[0.07]">
        <div className="container-x">
          <div className="grid items-start gap-10 lg:grid-cols-[0.86fr_1.14fr] lg:gap-14">
            <div>
              <Reveal>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="eyebrow shrink-0 whitespace-nowrap text-acid">[ 03 ]</span>
                  <span className="eyebrow text-mute">TTY SESSION / INTERACTIVE SHELL</span>
                  <span className="hairline hidden flex-1 sm:block" />
                </div>
                <h2 className="mt-5 font-display text-[2.15rem] font-bold leading-[1.08] tracking-[-0.04em] sm:text-5xl">
                  别只看，
                  <br />
                  <span className="text-acid">上手敲两行。</span>
                </h2>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-mute">
                  这是一个可以玩的迷你终端：输入 <code className="font-mono text-[12px] text-neon">help</code>{' '}
                  查看命令，或者用 <code className="font-mono text-[12px] text-neon">open posts</code> 直接跳转。技术人的浪漫，是把导航也做成 shell。
                </p>
              </Reveal>

              <Reveal delay={120}>
                <div className="mt-9 border-t border-white/10 pt-6">
                  <div className="flex items-center justify-between">
                    <p className="eyebrow text-mute">[ NOW / 最近在忙 ]</p>
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-mute/60">UPDATED 2026.12</span>
                  </div>
                  <ul className="mt-5 space-y-4">
                    {nowItems.map((item) => (
                      <li key={item.label} className="flex items-start gap-3.5">
                        <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT[item.status]}`} aria-hidden="true" />
                        <div className="min-w-0">
                          <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-mute">{item.label}</span>
                          <span className="mt-0.5 block text-sm leading-relaxed text-ink/85">{item.value}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>

            <Reveal delay={100} className="min-w-0">
              <Terminal posts={posts.map((post) => ({ slug: post.slug, title: post.title }))} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* 04 — Open slots                                               */}
      {/* ------------------------------------------------------------ */}
      <section id="slots" className="section-pad relative border-t border-white/[0.07]">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              index="04"
              en="OPEN SLOTS / KEEP GROWING"
              title={
                <>
                  留给未来的<span className="text-pink">延展位</span>
                </>
              }
              desc="博客不是一张完工的截图，而是一个持续生长的系统。这些位置先留白，交给下一次更新。"
            />
          </Reveal>

          <div className="grid gap-5 md:grid-cols-3">
            {openSlots.map((slot, index) => (
              <Reveal key={slot.code} delay={index * 90} className="h-full">
                <article className="group relative flex h-full min-h-[250px] flex-col border border-dashed border-white/15 bg-white/[0.015] p-6 transition-colors duration-300 hover:border-acid/45 hover:bg-white/[0.025]">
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
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-white/10 pt-4 font-mono text-[9px] uppercase tracking-[0.16em]">
                    <span className="flex gap-2 text-mute/70">
                      {slot.tags.map((tag) => (
                        <span key={tag}>#{tag}</span>
                      ))}
                    </span>
                    <span className="text-acid/80">SLOT OPEN</span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* 05 — CTA                                                      */}
      {/* ------------------------------------------------------------ */}
      <section className="relative pb-24 md:pb-32">
        <div className="container-x">
          <Reveal>
            <div className="panel corners relative overflow-hidden p-8 sm:p-12 md:p-16">
              <div
                className="pointer-events-none absolute inset-0 opacity-70"
                style={{
                  background:
                    'radial-gradient(60% 90% at 100% 0%, rgba(201,255,63,0.14), transparent 60%), radial-gradient(45% 80% at 0% 100%, rgba(70,230,255,0.1), transparent 65%)',
                }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
                  backgroundSize: '44px 44px',
                  maskImage: 'linear-gradient(90deg, transparent, #000 60%)',
                  WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 60%)',
                }}
                aria-hidden="true"
              />

              <div
                className="pointer-events-none absolute -right-10 top-1/2 hidden -translate-y-1/2 select-none font-display text-[15rem] font-bold leading-none tracking-[-0.08em] text-transparent opacity-60 [-webkit-text-stroke:1px_rgba(201,255,63,0.22)] lg:block"
                aria-hidden="true"
              >
                QZT
              </div>

              <div className="relative z-10 max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-acid" />
                  <span className="eyebrow text-acid">[ 05 ] // OPEN CHANNEL</span>
                </div>
                <h2 className="mt-5 font-display text-[2.3rem] font-bold leading-[1.05] tracking-[-0.045em] sm:text-5xl md:text-6xl">
                  有个想法？
                  <br />
                  一起把它<span className="text-acid">渲染出来</span>。
                </h2>
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-mute md:text-[15px]">
                  无论是空间可视化、3D 交互，还是一个你觉得很酷的前端实验，都欢迎来聊聊。代码在 GitHub，想法在终端里，咖啡在我手上。
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href={site.github} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                    FIND ME ON GITHUB
                    <span className="btn-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                  <Link href="/about/" className="btn btn-ghost">
                    MORE ABOUT ME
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
