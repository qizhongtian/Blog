import type { Metadata } from 'next';
import PostsExplorer from '@/components/PostsExplorer';
import Reveal from '@/components/Reveal';
import { site } from '@/data/site';
import { getAllPosts, getAllTags } from '@/lib/posts';

export const metadata: Metadata = {
  title: '文章归档',
  description: '全部技术长文归档：Vue 3、React 19、Cesium.js、OpenLayers、Three.js、WebGL 与前端工程化实战笔记。',
  alternates: {
    canonical: `${site.url}/posts/`,
  },
  openGraph: {
    title: `文章归档 · ${site.title}`,
    description: '全部技术长文归档：Vue 3、React 19、Cesium.js、OpenLayers、Three.js、WebGL 与前端工程化实战笔记。',
    url: `${site.url}/posts/`,
  },
};

export default function PostsPage() {
  const posts = getAllPosts().map(({ content: _content, ...meta }) => meta);
  const tags = getAllTags();

  return (
    <>
      <section className="relative overflow-hidden pb-10 pt-[118px] md:pt-[150px]">
        <div className="container-x relative">
          <div className="flex items-center gap-4">
            <span className="eyebrow text-acid">[ ARCHIVE ]</span>
            <span className="eyebrow text-mute">ALL SIGNALS / {String(posts.length).padStart(2, '0')} POSTS</span>
            <span className="hairline flex-1" />
          </div>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h1 className="font-display text-[3.1rem] font-bold leading-[0.95] tracking-[-0.05em] sm:text-7xl md:text-8xl">
              文章<span className="text-acid">归档</span>
              <span className="text-pink">.</span>
            </h1>
            <p className="max-w-sm text-sm leading-relaxed text-mute md:pb-2 md:text-right">
              所有写过的长文都在这里。按标签筛选，或直接搜索关键词 —— 像在终端里 grep 一样。
            </p>
          </div>
        </div>
      </section>

      <section className="relative pb-24 md:pb-32">
        <div className="container-x">
          <Reveal>
            <PostsExplorer posts={posts} tags={tags} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
