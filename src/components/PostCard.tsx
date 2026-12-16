import Link from 'next/link';
import type { CSSProperties } from 'react';
import { accentHex } from '@/data/site';
import type { PostMeta } from '@/lib/posts';

function TagList({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className="border border-white/10 bg-white/[0.02] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-mute transition-colors group-hover:border-acid/30 group-hover:text-ink/85"
        >
          #{tag}
        </span>
      ))}
    </div>
  );
}

export function FeaturedPostCard({ post, index }: { post: PostMeta; index: number }) {
  return (
    <article
      className="group panel corners card-hover relative overflow-hidden"
      style={{ '--card-accent': accentHex[post.accent] } as CSSProperties}
    >
      <Link href={`/posts/${post.slug}/`} className="grid lg:grid-cols-[1.3fr_0.7fr]" aria-label={`阅读精选文章：${post.title}`}>
        <div className="relative z-10 p-6 sm:p-8 md:p-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em]">
            <span className="inline-flex items-center gap-2 bg-acid px-2.5 py-1 font-semibold text-void">
              <span className="h-1 w-1 rounded-full bg-void" />
              FEATURED SIGNAL
            </span>
            <span className="text-ink/70">{post.category}</span>
            <span className="text-mute/40">//</span>
            <span className="text-mute">{post.displayDate}</span>
          </div>

          <h3 className="mt-6 font-display text-[1.8rem] font-bold leading-[1.14] tracking-[-0.03em] text-ink transition-colors duration-300 group-hover:text-acid sm:text-4xl lg:text-[2.55rem]">
            {post.title}
          </h3>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#a7b0c2] md:text-[15px]">{post.description}</p>

          <div className="mt-7">
            <TagList tags={post.tags} />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
            <span>
              {post.readingTime} MIN READ <span className="mx-1.5 text-mute/40">/</span> {post.wordCount} WORDS
            </span>
            <span className="inline-flex items-center gap-2 font-semibold text-ink transition-colors group-hover:text-acid">
              READ SIGNAL
              <span className="transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true">
                →
              </span>
            </span>
          </div>
        </div>

        <div className="relative hidden min-h-[320px] overflow-hidden border-l border-white/10 lg:block" aria-hidden="true">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.055) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
          <div
            className="absolute inset-0"
            style={{ background: 'radial-gradient(circle at 50% 48%, rgba(201,255,63,0.14), transparent 60%)' }}
          />
          <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 animate-spin-slow rounded-full border border-dashed border-acid/35" />
          <div className="absolute left-1/2 top-1/2 h-[214px] w-[214px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-neon/25" />
          <div className="absolute left-1/2 top-1/2 h-[126px] w-[126px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-acid/45" />
          <div className="absolute left-1/2 top-1/2 h-px w-full -translate-x-1/2 -translate-y-1/2 bg-white/10" />
          <div className="absolute left-1/2 top-1/2 h-full w-px -translate-x-1/2 -translate-y-1/2 bg-white/10" />
          <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-acid shadow-[0_0_24px_6px_rgba(201,255,63,0.65)]" />
          <div className="absolute left-1/2 top-[16%] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-neon shadow-[0_0_12px_2px_rgba(70,230,255,0.7)]" />
          <div className="absolute bottom-[18%] left-[22%] h-1.5 w-1.5 rounded-full bg-pink shadow-[0_0_12px_2px_rgba(255,61,154,0.7)]" />

          <div className="absolute left-4 top-4 font-mono text-[9px] uppercase tracking-[0.2em] text-mute">
            FIG. {String(index + 1).padStart(3, '0')} // SIGNAL MAP
          </div>
          <div className="absolute left-4 top-8 font-mono text-[9px] uppercase tracking-[0.2em] text-acid/80">
            STATUS: TRANSMITTING
          </div>
          <div className="absolute bottom-3 right-4 font-display text-[6.5rem] font-bold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(201,255,63,0.4)]">
            {String(index + 1).padStart(2, '0')}
          </div>
          <div className="absolute bottom-5 left-4 max-w-[130px] font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-mute">
            {post.category}
            <br />
            <span className="text-ink/60">{post.readingTime} MIN / {post.wordCount} W</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function PostCard({ post, index }: { post: PostMeta; index: number }) {
  return (
    <article className="group panel card-hover relative flex h-full flex-col overflow-hidden p-6 sm:p-7">
      <span
        className="absolute left-0 top-0 h-[2px] w-0 bg-gradient-to-r from-acid via-neon to-transparent transition-all duration-500 group-hover:w-full"
        aria-hidden="true"
      />
      <Link href={`/posts/${post.slug}/`} className="flex h-full flex-col" aria-label={`阅读文章：${post.title}`}>
        <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em]">
          <span className="text-acid">SIGNAL_{String(index + 1).padStart(3, '0')}</span>
          <span className="text-mute">{post.displayDate}</span>
        </div>

        <div className="mt-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
          <span className="h-1 w-1 rounded-full bg-neon" />
          {post.category}
        </div>

        <h3 className="mt-3 font-display text-[1.35rem] font-bold leading-[1.28] tracking-[-0.02em] text-ink transition-colors duration-300 group-hover:text-acid">
          {post.title}
        </h3>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-mute">{post.description}</p>

        <div className="mt-6">
          <TagList tags={post.tags.slice(0, 3)} />
        </div>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
          <span>{post.readingTime} MIN READ</span>
          <span className="flex h-8 w-8 items-center justify-center border border-white/12 text-ink transition-all duration-300 group-hover:border-acid group-hover:bg-acid group-hover:text-void">
            <span className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true">
              ↗
            </span>
          </span>
        </div>
      </Link>
    </article>
  );
}
