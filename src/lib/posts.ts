import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import type { AccentKey } from '@/data/site';

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  displayDate: string;
  category: string;
  tags: string[];
  accent: AccentKey;
  featured: boolean;
  readingTime: number;
  wordCount: number;
};

export type Post = PostMeta & { content: string };

const POSTS_DIR = path.join(process.cwd(), 'src', 'content', 'posts');
const ACCENTS: AccentKey[] = ['acid', 'neon', 'pink', 'violet'];

function formatDate(date: Date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

function calcReadingTime(content: string) {
  const text = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const latin = text
    .replace(/[\u4e00-\u9fff]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.round(cjk / 320 + latin / 200));
  return { minutes, wordCount: cjk + latin };
}

let cache: Post[] | null = null;

export function getAllPosts(): Post[] {
  if (cache) return cache;
  if (!fs.existsSync(POSTS_DIR)) return [];

  const files = fs.readdirSync(POSTS_DIR).filter((file) => file.endsWith('.md'));
  const posts = files.map((file) => {
    const slug = file.replace(/\.md$/, '');
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
    const { data, content } = matter(raw);
    const date = new Date(String(data.date));
    const { minutes, wordCount } = calcReadingTime(content);
    const accent =
      typeof data.accent === 'string' && ACCENTS.includes(data.accent as AccentKey)
        ? (data.accent as AccentKey)
        : 'acid';

    return {
      slug,
      title: String(data.title ?? slug),
      description: String(data.description ?? ''),
      date: date.toISOString(),
      displayDate: formatDate(date),
      category: String(data.category ?? 'NOTES'),
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      accent,
      featured: Boolean(data.featured),
      readingTime: minutes,
      wordCount,
      content,
    } satisfies Post;
  });

  posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  cache = posts;
  return posts;
}

export function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}

export function getPostMeta(): PostMeta[] {
  return getAllPosts().map(({ content: _content, ...meta }) => meta);
}

export function getAllTags(): { tag: string; count: number }[] {
  const map = new Map<string, number>();
  for (const post of getAllPosts()) {
    for (const tag of post.tags) map.set(tag, (map.get(tag) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getAdjacentPosts(slug: string) {
  const posts = getAllPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  return {
    newer: index > 0 ? posts[index - 1] : null,
    older: index >= 0 && index < posts.length - 1 ? posts[index + 1] : null,
  };
}
