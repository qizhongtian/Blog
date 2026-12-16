'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { accentHex } from '@/data/site';
import type { PostMeta } from '@/lib/posts';

type Props = {
  posts: PostMeta[];
  tags: { tag: string; count: number }[];
};

const ALL = '全部';

export default function PostsExplorer({ posts, tags }: Props) {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState(ALL);
  const [sort, setSort] = useState<'new' | 'old'>('new');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tag = params.get('tag');
    const q = params.get('q');
    if (tag && tags.some((item) => item.tag === tag)) setActiveTag(tag);
    if (q) setQuery(q);
  }, [tags]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (typing) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return posts
      .filter((post) => {
        const tagOk = activeTag === ALL || post.tags.includes(activeTag);
        if (!tagOk) return false;
        if (tokens.length === 0) return true;
        const haystack = `${post.title} ${post.description} ${post.category} ${post.tags.join(' ')}`.toLowerCase();
        return tokens.every((token) => haystack.includes(token));
      })
      .sort((a, b) => (sort === 'new' ? (a.date < b.date ? 1 : -1) : a.date > b.date ? 1 : -1));
  }, [posts, query, activeTag, sort]);

  const reset = () => {
    setQuery('');
    setActiveTag(ALL);
    setSort('new');
    inputRef.current?.focus();
  };

  return (
    <div>
      <div className="panel corners p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <label className="group flex min-w-0 flex-1 items-center gap-3 border border-white/12 bg-black/35 px-4 py-3 transition-colors focus-within:border-acid/60">
            <span className="font-mono text-sm font-semibold text-acid" aria-hidden="true">
              &gt;
            </span>
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="grep 文章…"
              className="min-w-0 flex-1 bg-transparent font-mono text-base text-ink outline-none placeholder:text-mute/55 sm:text-sm"
              aria-label="搜索文章"
              autoComplete="off"
              spellCheck={false}
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute transition-colors hover:text-pink"
                aria-label="清空搜索"
              >
                CLEAR ✕
              </button>
            ) : (
              <kbd className="hidden border border-white/12 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9px] text-mute sm:inline">
                /
              </kbd>
            )}
          </label>

          <div className="flex items-center justify-between gap-3 lg:justify-end">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-mute" aria-live="polite">
              [ <span className="text-acid">{String(filtered.length).padStart(2, '0')}</span> / {String(posts.length).padStart(2, '0')} SIGNALS ]
            </span>
            <div className="flex border border-white/12">
              <button
                type="button"
                onClick={() => setSort('new')}
                className={`px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  sort === 'new' ? 'bg-acid text-void' : 'text-mute hover:text-ink'
                }`}
                aria-pressed={sort === 'new'}
              >
                NEWEST
              </button>
              <button
                type="button"
                onClick={() => setSort('old')}
                className={`border-l border-white/12 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  sort === 'old' ? 'bg-acid text-void' : 'text-mute hover:text-ink'
                }`}
                aria-pressed={sort === 'old'}
              >
                OLDEST
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 overflow-x-auto border-t border-white/10 pb-1 pt-4 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <span className="mr-1 hidden shrink-0 font-mono text-[9px] uppercase tracking-[0.18em] text-mute/70 sm:inline">FILTER:</span>
          <button
            type="button"
            onClick={() => setActiveTag(ALL)}
            className={`shrink-0 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
              activeTag === ALL
                ? 'border-acid bg-acid text-void'
                : 'border-white/12 text-mute hover:border-acid/40 hover:text-acid'
            }`}
            aria-pressed={activeTag === ALL}
          >
            {ALL} <span className="opacity-60">{posts.length}</span>
          </button>
          {tags.map(({ tag, count }) => {
            const active = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(active ? ALL : tag)}
                className={`shrink-0 border px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] transition-colors ${
                  active
                    ? 'border-acid bg-acid text-void'
                    : 'border-white/12 text-mute hover:border-acid/40 hover:text-acid'
                }`}
                aria-pressed={active}
              >
                #{tag} <span className="opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 border border-dashed border-white/15 px-6 py-20 text-center font-mono">
          <p className="text-sm text-pink">// NO SIGNAL FOUND</p>
          <p className="mt-3 text-xs leading-relaxed text-mute">
            没有找到匹配
            {query.trim() ? `「${query.trim()}」` : ''}
            {activeTag !== ALL ? ` + #${activeTag}` : ''} 的文章。
            <br />
            换个关键词，或者重置筛选条件。
          </p>
          <button type="button" onClick={reset} className="btn btn-ghost mt-7">
            RESET FILTERS
          </button>
        </div>
      ) : (
        <div className="mt-8 border-t border-white/10">
          {filtered.map((post, index) => (
            <Link
              key={post.slug}
              href={`/posts/${post.slug}/`}
              className="group relative grid gap-4 border-b border-white/10 px-4 py-7 transition-colors duration-300 hover:bg-acid hover:text-void sm:px-6 md:grid-cols-[64px_minmax(0,1fr)_auto] md:items-center md:gap-6"
            >
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-mute group-hover:text-void/70">
                <span className="h-2 w-2 shrink-0 rotate-45 transition-colors" style={{ backgroundColor: accentHex[post.accent] }} />
                <span className="text-ink/80 group-hover:text-void">{String(index + 1).padStart(2, '0')}</span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.18em] text-mute group-hover:text-void/70">
                  <span>{post.category}</span>
                  <span className="opacity-40">//</span>
                  <span>{post.displayDate}</span>
                  <span className="opacity-40">//</span>
                  <span>{post.readingTime} MIN READ</span>
                </div>
                <h2 className="mt-2.5 font-display text-[1.5rem] font-bold leading-[1.2] tracking-[-0.025em] text-ink transition-colors group-hover:text-void sm:text-[1.8rem]">
                  {post.title}
                </h2>
                <p className="mt-2.5 line-clamp-2 max-w-3xl text-sm leading-relaxed text-mute group-hover:text-void/75">
                  {post.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-white/10 px-2 py-0.5 font-mono text-[10px] tracking-[0.04em] text-mute transition-colors group-hover:border-black/20 group-hover:text-void/80"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 md:flex-col md:items-end md:justify-center">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute group-hover:text-void/70">
                  READ SIGNAL
                </span>
                <span className="flex h-11 w-11 items-center justify-center border border-white/15 text-lg text-ink transition-all duration-300 group-hover:border-void group-hover:bg-void group-hover:text-acid">
                  <span className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true">
                    ↗
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
