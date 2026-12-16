import Link from 'next/link';
import { site } from '@/data/site';
import GlobeStage from './GlobeStage';

export default function Hero({ postCount }: { postCount: number }) {
  return (
    <section className="relative overflow-hidden pb-8 pt-[104px] sm:pb-12 lg:flex lg:min-h-[100svh] lg:items-center lg:pb-0 lg:pt-[96px]">
      <div className="grid-floor" aria-hidden="true" />

      <div className="container-x relative z-10 w-full">
        <div className="grid items-center gap-4 lg:grid-cols-[1.06fr_0.94fr] lg:gap-2">
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-acid opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-acid" />
              </span>
              <p className="eyebrow text-ink/80">{site.hero.eyebrow}</p>
            </div>

            <h1 className="hero-title mt-6">
              <span className="block text-ink">CODE</span>
              <span className="text-outline glitch block" data-text="BEYOND">
                BEYOND
              </span>
              <span className="block text-acid">
                THE MAP<span className="text-pink">.</span>
              </span>
            </h1>

            <p className="mt-7 max-w-[34rem] text-[15px] leading-[1.9] text-[#b3bccd] md:text-base">{site.hero.lede}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/posts/" className="btn btn-primary">
                EXPLORE ARCHIVE
                <span className="btn-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
              <Link href="/about/" className="btn btn-ghost">
                WHOAMI
                <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
              <span>
                <strong className="font-semibold text-ink">{String(postCount).padStart(2, '0')}</strong> SIGNALS
              </span>
              <span>
                <strong className="font-semibold text-ink">05</strong> CORE STACKS
              </span>
              <span>
                <strong className="font-semibold text-ink">3D</strong> / WEBGL
              </span>
              <span className="hidden items-center gap-2 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-acid" />
                OPEN SOURCE
              </span>
            </div>
          </div>

          <div className="relative min-w-0">
            <GlobeStage />
          </div>
        </div>
      </div>
    </section>
  );
}
