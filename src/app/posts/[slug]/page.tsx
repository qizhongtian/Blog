import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import ReadingProgress from '@/components/ReadingProgress';
import TableOfContents from '@/components/TableOfContents';
import { accentHex, site } from '@/data/site';
import { getAllPosts, getAdjacentPosts, getPostBySlug } from '@/lib/posts';

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: '文章未找到' };

  const url = `${site.url}/posts/${post.slug}/`;
  return {
    title: post.title,
    description: post.description,
    keywords: [...post.tags, post.category, site.author.name],
    authors: [{ name: site.author.name, url: site.github }],
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'article',
      url,
      title: post.title,
      description: post.description,
      siteName: site.title,
      locale: 'zh_CN',
      publishedTime: post.date,
      authors: [site.github],
      tags: post.tags,
      images: [
        {
          url: `${site.url}/og.png`,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [`${site.url}/og.png`],
    },
  };
}

export default async function PostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const all = getAllPosts();
  const index = all.findIndex((item) => item.slug === slug);
  const { newer, older } = getAdjacentPosts(slug);
  const accent = accentHex[post.accent];

  return (
    <div id="top" className="relative z-10 pb-24 pt-[104px] md:pb-32 md:pt-[128px]">
      <ReadingProgress />

      <div className="container-x">
        {/* breadcrumb */}
        <nav aria-label="面包屑导航" className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
          <Link href="/" className="transition-colors hover:text-acid">
            INDEX
          </Link>
          <span className="text-mute/40">/</span>
          <Link href="/posts/" className="transition-colors hover:text-acid">
            ARCHIVE
          </Link>
          <span className="text-mute/40">/</span>
          <span className="text-ink/75">SIGNAL_{String(index + 1).padStart(3, '0')}</span>
        </nav>

        {/* header */}
        <header className="relative mt-8 border-b border-white/10 pb-10 md:mt-10 md:pb-12">
          <div
            className="pointer-events-none absolute -top-10 right-0 hidden select-none font-display text-[11rem] font-bold leading-none tracking-[-0.07em] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.07)] xl:block"
            aria-hidden="true"
          >
            {String(index + 1).padStart(2, '0')}
          </div>

          <div className="relative z-10 max-w-4xl">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em]">
              <span
                className="inline-flex items-center gap-2 border px-2.5 py-1 font-semibold"
                style={{ color: accent, borderColor: `${accent}55`, backgroundColor: `${accent}12` }}
              >
                <span className="h-1 w-1 rounded-full" style={{ backgroundColor: accent }} />
                {post.category}
              </span>
              <span className="text-mute">{post.displayDate}</span>
              <span className="text-mute/40">//</span>
              <span className="text-mute">{post.readingTime} MIN READ</span>
              <span className="text-mute/40">//</span>
              <span className="text-mute">{post.wordCount} WORDS</span>
            </div>

            <h1 className="mt-6 font-display text-[2.15rem] font-bold leading-[1.12] tracking-[-0.04em] text-ink sm:text-5xl lg:text-[3.7rem]">
              {post.title}
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-[1.85] text-[#a9b2c4] md:text-[17px]">{post.description}</p>

            <div className="mt-7 flex flex-wrap items-center gap-2">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/posts/?tag=${encodeURIComponent(tag)}`}
                  className="border border-white/12 bg-white/[0.02] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-mute transition-colors hover:border-acid/50 hover:text-acid"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </div>
        </header>

        {/* body + toc */}
        <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_236px] xl:gap-20">
          <article id="article-body" className="min-w-0">
            <MarkdownRenderer content={post.content} />

            <div className="mt-16 flex flex-col items-center gap-4 border-t border-white/10 pt-10 text-center">
              <span className="flex h-9 w-9 items-center justify-center border border-acid/40 font-mono text-xs text-acid" aria-hidden="true">
                ◆
              </span>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-mute">END OF SIGNAL // 感谢阅读</p>
              <p className="max-w-md text-sm leading-relaxed text-mute">
                如果这篇文章对你有帮助，欢迎到 GitHub 交流；也可以回到归档，继续下一条信号。
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                <a href={site.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  GITHUB <span aria-hidden="true">↗</span>
                </a>
                <a href="#top" className="btn btn-ghost">
                  BACK TO TOP <span aria-hidden="true">↑</span>
                </a>
              </div>
            </div>
          </article>

          <aside className="hidden lg:block">
            <TableOfContents />
          </aside>
        </div>

        {/* prev / next */}
        <nav aria-label="相邻文章" className="mt-16 grid gap-4 border-t border-white/10 pt-8 md:grid-cols-2">
          {older ? (
            <Link href={`/posts/${older.slug}/`} className="group panel card-hover flex flex-col p-6">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">← PREVIOUS SIGNAL / 更早</span>
              <span className="mt-3 font-display text-xl font-bold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-acid">
                {older.title}
              </span>
              <span className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                {older.displayDate} · {older.readingTime} MIN READ
              </span>
            </Link>
          ) : (
            <div className="panel flex flex-col justify-center p-6 opacity-60">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">← PREVIOUS SIGNAL</span>
              <span className="mt-3 text-sm text-mute">已经是最早的一篇了。</span>
            </div>
          )}

          {newer ? (
            <Link href={`/posts/${newer.slug}/`} className="group panel card-hover flex flex-col p-6 md:text-right">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">NEXT SIGNAL / 更新 →</span>
              <span className="mt-3 font-display text-xl font-bold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-acid">
                {newer.title}
              </span>
              <span className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                {newer.displayDate} · {newer.readingTime} MIN READ
              </span>
            </Link>
          ) : (
            <div className="panel flex flex-col justify-center p-6 opacity-60 md:text-right">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">NEXT SIGNAL →</span>
              <span className="mt-3 text-sm text-mute">已经是最新的一篇了，下一篇正在路上。</span>
            </div>
          )}
        </nav>
      </div>
    </div>
  );
}
