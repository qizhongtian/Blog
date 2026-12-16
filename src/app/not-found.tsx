import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '404 — 信号丢失',
  description: '这条坐标不存在。',
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-[82vh] items-center overflow-hidden pb-20 pt-[110px]">
      <div className="grid-floor opacity-40" aria-hidden="true" />
      <div className="container-x relative z-10 text-center">
        <p className="eyebrow text-acid">[ ERR_404 ] // SIGNAL LOST</p>
        <h1 className="hero-title glitch mx-auto mt-6 inline-block text-[clamp(6rem,24vw,15rem)]" data-text="404">
          <span className="text-outline">404</span>
        </h1>
        <h2 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] sm:text-3xl">这条坐标不存在</h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-mute">
          你访问的页面可能已经漂移到了另一个轨道，或者从未被渲染出来。
          <br />
          别担心，信号还在，换个坐标重新进入。
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            BACK TO HOME <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
          <Link href="/posts/" className="btn btn-ghost">
            OPEN ARCHIVE
          </Link>
        </div>
      </div>
    </div>
  );
}
