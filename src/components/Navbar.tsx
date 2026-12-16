'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { site } from '@/data/site';

const links = [
  { href: '/', label: '首页', en: 'INDEX', code: '01' },
  { href: '/posts/', label: '文章', en: 'ARCHIVE', code: '02' },
  { href: '/about/', label: '关于', en: 'ABOUT', code: '03' },
];

function isActive(pathname: string, href: string) {
  const current = pathname.replace(/\/+$/, '') || '/';
  if (href === '/') return current === '/';
  return current === href.replace(/\/$/, '') || current.startsWith(href);
}

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const openPalette = () => window.dispatchEvent(new Event('qzt:open-palette'));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[80] transition-all duration-300 ${
          scrolled || menuOpen ? 'border-b border-white/10 bg-void/80 backdrop-blur-xl' : 'border-b border-transparent'
        }`}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-6">
          <Link
            href="/"
            className="group flex shrink-0 items-center font-display text-[1.35rem] font-bold leading-none tracking-[-0.04em]"
            aria-label="QZT 首页"
          >
            <span className="text-ink">QZT</span>
            <span className="text-acid transition-colors duration-300 group-hover:text-neon">://</span>
            <span className="ml-0.5 inline-block h-[1.05em] w-[0.48em] animate-blink bg-acid" aria-hidden="true" />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
            {links.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`group relative flex items-baseline gap-2 px-4 py-2.5 text-[13px] tracking-[0.08em] transition-colors ${
                    active ? 'text-ink' : 'text-mute hover:text-ink'
                  }`}
                >
                  <span className={`font-mono text-[10px] ${active ? 'text-acid' : 'text-mute/60 group-hover:text-acid'}`}>
                    {link.code}
                  </span>
                  <span>{link.label}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-mute/50">{link.en}</span>
                  <span
                    className={`absolute inset-x-4 -bottom-[1px] h-[2px] origin-left bg-acid transition-transform duration-300 ${
                      active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
                    }`}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={openPalette}
              className="group hidden h-9 items-center gap-2 border border-white/12 bg-white/[0.03] px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-mute transition-colors hover:border-acid/50 hover:text-acid sm:flex"
              aria-label="打开命令面板搜索文章"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <span className="hidden lg:inline">SEARCH</span>
              <kbd className="hidden border border-white/12 bg-black/40 px-1.5 py-0.5 text-[9px] text-ink/70 lg:inline">⌘K</kbd>
            </button>

            <a
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="访问 GitHub 主页"
              className="flex h-9 w-9 items-center justify-center border border-white/12 bg-white/[0.03] text-mute transition-colors hover:border-acid/50 hover:text-acid"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14 0 1.54-.01 2.78-.01 3.16 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-9 w-9 items-center justify-center border border-white/12 bg-white/[0.03] text-ink transition-colors hover:border-acid/50 hover:text-acid md:hidden"
              aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h10" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div
          id="mobile-menu"
          className="menu-enter fixed inset-0 z-[75] flex flex-col overflow-y-auto bg-[#05060a]/97 px-6 pb-10 pt-[92px] backdrop-blur-xl md:hidden"
        >
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-acid">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-acid" />
            NAVIGATION // SELECT A COORDINATE
          </div>
          <nav className="mt-8 flex flex-col" aria-label="移动端导航">
            {links.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex items-baseline gap-4 border-b border-white/10 py-6"
                >
                  <span className="font-mono text-xs text-acid">{link.code}</span>
                  <span
                    className={`font-display text-[2.6rem] font-bold leading-none tracking-[-0.04em] ${
                      active ? 'text-acid' : 'text-ink'
                    }`}
                  >
                    {link.label}
                  </span>
                  <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.2em] text-mute">{link.en}</span>
                  <span className="font-mono text-xs text-mute transition-transform duration-300 group-hover:translate-x-1 group-hover:text-acid">
                    ↗
                  </span>
                  {active ? <span className="sr-only">（当前页面）</span> : null}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto space-y-4 pt-10">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openPalette();
              }}
              className="btn btn-ghost w-full"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              搜索文章 / COMMAND PALETTE
            </button>
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
              <a href={site.github} target="_blank" rel="noopener noreferrer" className="text-ink transition-colors hover:text-acid">
                GITHUB ↗
              </a>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-acid" />
                SYSTEM ONLINE
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
