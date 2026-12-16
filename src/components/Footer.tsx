import Link from 'next/link';
import { site } from '@/data/site';
import { getAllPosts } from '@/lib/posts';
import PaletteTrigger from './PaletteTrigger';

const navLinks = [
  { href: '/', label: '首页', en: 'INDEX' },
  { href: '/posts/', label: '文章归档', en: 'ARCHIVE' },
  { href: '/about/', label: '关于我', en: 'ABOUT' },
];

export default function Footer() {
  const latest = getAllPosts().slice(0, 3);
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 mt-auto overflow-hidden border-t border-white/10 bg-[#04050a]/70">
      <div className="container-x pb-10 pt-16 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-baseline font-display text-3xl font-bold tracking-[-0.05em]">
              <span>QZT</span>
              <span className="text-acid">://</span>
              <span className="ml-1 text-base font-medium text-mute">LOG</span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-mute">
              {site.tagline}
              <br />
              一个前端工程师的公开笔记：关于空间可视化、3D 图形，以及把界面做得更有生命力这件事。
            </p>
            <div className="mt-6 inline-flex items-center gap-2 border border-acid/25 bg-acid/[0.05] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-acid">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-acid" />
              SYSTEM ONLINE · {year}
            </div>
          </div>

          <div>
            <p className="eyebrow text-mute">[ NAVIGATE ]</p>
            <ul className="mt-5 space-y-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="link-underline text-sm text-ink/85 hover:text-acid">
                    {link.label}
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-mute">{link.en}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow text-mute">[ LATEST SIGNALS ]</p>
            <ul className="mt-5 space-y-4">
              {latest.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/posts/${post.slug}/`}
                    className="group block text-sm leading-snug text-ink/85 transition-colors hover:text-acid"
                  >
                    <span className="mb-1 block font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
                      {post.displayDate} // {post.category}
                    </span>
                    <span className="line-clamp-2">{post.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow text-mute">[ ELSEWHERE ]</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <a href={site.github} target="_blank" rel="noopener noreferrer" className="link-underline text-ink/85 hover:text-acid">
                  GitHub <span className="font-mono text-[10px] text-mute">↗</span>
                </a>
              </li>
              <li>
                <a href={`${site.basePath}/feed.xml`} target="_blank" rel="noopener noreferrer" className="link-underline text-ink/85 hover:text-acid">
                  RSS Feed <span className="font-mono text-[10px] text-mute">↗</span>
                </a>
              </li>
              <li>
                <a href={`${site.basePath}/sitemap.xml`} target="_blank" rel="noopener noreferrer" className="link-underline text-ink/85 hover:text-acid">
                  Sitemap <span className="font-mono text-[10px] text-mute">↗</span>
                </a>
              </li>
              <li>
                <PaletteTrigger className="link-underline text-ink/85 hover:text-acid">
                  Command Palette <span className="font-mono text-[10px] text-mute">⌘K</span>
                </PaletteTrigger>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.handle} // ALL SIGNALS RESERVED
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>BUILT WITH NEXT.JS × THREE.JS</span>
            <span className="text-acid">/</span>
            <span>DEPLOYED ON GITHUB PAGES</span>
          </p>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none whitespace-nowrap pb-3 text-center font-display text-[13.1vw] font-bold leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(238,242,234,0.09)]"
      >
        STAY CURIOUS
      </div>
    </footer>
  );
}
