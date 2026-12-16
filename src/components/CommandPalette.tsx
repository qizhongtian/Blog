'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { site } from '@/data/site';

export type PalettePost = {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  displayDate: string;
};

type Item = {
  id: string;
  group: 'NAVIGATE' | 'SIGNALS';
  label: string;
  hint: string;
  keywords: string;
  glyph: string;
  external?: boolean;
  run: () => void;
};

export default function CommandPalette({ posts }: { posts: PalettePost[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [notice, setNotice] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    setQuery('');
    setNotice('');
    const previous = restoreFocusRef.current;
    if (previous && typeof previous.focus === 'function') {
      window.setTimeout(() => previous.focus(), 0);
    }
  };

  const go = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  const openExternal = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
    close();
  };

  const copyCurrentUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice('已复制当前页面链接到剪贴板');
    } catch {
      setNotice('复制失败，请手动复制地址栏链接');
    }
    window.setTimeout(() => setNotice(''), 1800);
  };

  const items = useMemo<Item[]>(() => {
    const actions: Item[] = [
      {
        id: 'nav-home',
        group: 'NAVIGATE',
        label: '首页',
        hint: '返回首页 / INDEX',
        keywords: 'home index 首页 start',
        glyph: '01',
        run: () => go('/'),
      },
      {
        id: 'nav-posts',
        group: 'NAVIGATE',
        label: '文章归档',
        hint: '浏览全部文章 / ARCHIVE',
        keywords: 'posts archive blog 文章 归档 博客',
        glyph: '02',
        run: () => go('/posts/'),
      },
      {
        id: 'nav-about',
        group: 'NAVIGATE',
        label: '关于我',
        hint: '经历、技术栈与延展位 / ABOUT',
        keywords: 'about me 关于 我 技术栈',
        glyph: '03',
        run: () => go('/about/'),
      },
      {
        id: 'ext-github',
        group: 'NAVIGATE',
        label: 'GitHub @qizhongtian',
        hint: '在新标签页打开 GitHub 主页',
        keywords: 'github source code 源码',
        glyph: '↗',
        external: true,
        run: () => openExternal(site.github),
      },
      {
        id: 'ext-rss',
        group: 'NAVIGATE',
        label: 'RSS 订阅',
        hint: '/feed.xml · 用阅读器订阅更新',
        keywords: 'rss feed subscribe 订阅',
        glyph: 'R',
        external: true,
        run: () => openExternal(`${site.url}/feed.xml`),
      },
      {
        id: 'copy-url',
        group: 'NAVIGATE',
        label: '复制当前页面链接',
        hint: 'COPY CURRENT URL',
        keywords: 'copy url share 复制 链接 分享',
        glyph: '⧉',
        run: () => void copyCurrentUrl(),
      },
    ];

    const signals: Item[] = posts.map((post) => ({
      id: `post-${post.slug}`,
      group: 'SIGNALS',
      label: post.title,
      hint: `${post.displayDate} · ${post.category} · ${post.tags.join(' / ')}`,
      keywords: `${post.slug} ${post.title} ${post.description} ${post.category} ${post.tags.join(' ')}`,
      glyph: 'S',
      run: () => go(`/posts/${post.slug}/`),
    }));

    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const match = (item: Item) => {
      if (tokens.length === 0) return true;
      const haystack = `${item.label} ${item.hint} ${item.keywords}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    };

    return [...actions, ...signals].filter(match);
  }, [posts, query]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => {
          if (!current) {
            restoreFocusRef.current = document.activeElement as HTMLElement | null;
          }
          return !current;
        });
      } else if (event.key === 'Escape') {
        setOpen((current) => {
          if (current) {
            setQuery('');
          }
          return false;
        });
      }
    };
    const onOpen = () => {
      restoreFocusRef.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('qzt:open-palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('qzt:open-palette', onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const el = document.getElementById(`palette-item-${active}`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  if (!open) return null;

  const move = (delta: number) => {
    if (items.length === 0) return;
    setActive((current) => (current + delta + items.length) % items.length);
  };

  const onPanelKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      items[active]?.run();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      inputRef.current?.focus();
    }
  };

  let lastGroup = '';

  return (
    <div className="fixed inset-0 z-[120] flex items-start justify-center px-4 pt-[10vh] sm:pt-[13vh]" role="presentation">
      <button
        type="button"
        aria-label="关闭命令面板"
        onClick={close}
        className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-sm"
        tabIndex={-1}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="命令面板"
        onKeyDown={onPanelKeyDown}
        className="menu-enter relative w-full max-w-2xl overflow-hidden border border-white/15 bg-[#070a12]/98 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.95),0_0_80px_-30px_rgba(201,255,63,0.25)]"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
          <span className="font-mono text-sm font-semibold text-acid" aria-hidden="true">
            &gt;
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="输入关键词搜索文章，或跳转到页面…"
            className="min-w-0 flex-1 bg-transparent font-mono text-base text-ink outline-none placeholder:text-mute/60 sm:text-sm"
            aria-label="搜索命令与文章"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={items[active] ? `palette-item-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="hidden border border-white/12 bg-black/40 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-mute sm:inline">
            ESC
          </kbd>
        </div>

        <div ref={listRef} id="palette-list" role="listbox" aria-label="搜索结果" className="max-h-[52vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="px-4 py-12 text-center font-mono text-xs leading-relaxed text-mute">
              <p className="text-pink">// NO SIGNAL FOUND</p>
              <p className="mt-3">没有找到匹配「{query.trim()}」的内容。</p>
              <p className="mt-1">试试：Cesium / Vue / 性能 / Three.js / OpenLayers</p>
            </div>
          ) : (
            items.map((item, index) => {
              const showHeader = item.group !== lastGroup;
              lastGroup = item.group;
              const selected = index === active;
              return (
                <div key={item.id}>
                  {showHeader ? (
                    <p className="px-3 pb-2 pt-3 font-mono text-[9px] uppercase tracking-[0.22em] text-mute/70">
                      {item.group === 'NAVIGATE' ? '// NAVIGATE — 页面与链接' : '// SIGNALS — 文章'}
                    </p>
                  ) : null}
                  <div
                    id={`palette-item-${index}`}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setActive(index)}
                    onClick={() => item.run()}
                    className={`group flex cursor-pointer items-center gap-3.5 px-3 py-2.5 transition-colors ${
                      selected ? 'bg-acid text-[#05060a]' : 'text-ink/85 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center border font-mono text-[10px] font-semibold ${
                        selected ? 'border-black/25 bg-black/10 text-[#05060a]' : 'border-white/12 bg-white/[0.03] text-acid'
                      }`}
                      aria-hidden="true"
                    >
                      {item.glyph}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{item.label}</span>
                      <span className={`mt-0.5 block truncate font-mono text-[10px] ${selected ? 'text-black/60' : 'text-mute'}`}>
                        {item.hint}
                      </span>
                    </span>
                    <span className={`shrink-0 font-mono text-xs transition-transform ${selected ? 'translate-x-0' : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'}`} aria-hidden="true">
                      ↵
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-white/[0.02] px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.12em] text-mute sm:px-5">
          {notice ? (
            <span className="text-acid">✓ {notice}</span>
          ) : (
            <span className="flex items-center gap-3">
              <span>
                <kbd className="text-ink/80">↑↓</kbd> 选择
              </span>
              <span>
                <kbd className="text-ink/80">↵</kbd> 打开
              </span>
              <span className="hidden sm:inline">
                <kbd className="text-ink/80">ESC</kbd> 关闭
              </span>
            </span>
          )}
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-acid" />
            {items.length} RESULTS
          </span>
        </div>
      </div>
    </div>
  );
}
