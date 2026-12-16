import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import CommandPalette from '@/components/CommandPalette';
import CursorGlow from '@/components/CursorGlow';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import SiteBackground from '@/components/SiteBackground';
import { site } from '@/data/site';
import { getPostMeta } from '@/lib/posts';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: site.titleTemplate,
  },
  description: site.description,
  keywords: [...site.keywords],
  authors: [{ name: site.author.name, url: site.github }],
  creator: site.author.name,
  publisher: site.author.name,
  applicationName: site.title,
  generator: 'Next.js',
  alternates: {
    canonical: `${site.url}/`,
    types: {
      'application/rss+xml': [{ url: `${site.url}/feed.xml`, title: `${site.title} RSS` }],
    },
  },
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    url: `${site.url}/`,
    siteName: site.title,
    title: site.title,
    description: site.description,
    images: [
      {
        url: `${site.url}/og.png`,
        width: 1200,
        height: 630,
        alt: `${site.title} — ${site.tagline}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
    images: [`${site.url}/og.png`],
  },
  icons: {
    icon: [{ url: `${site.basePath}/favicon.svg`, type: 'image/svg+xml' }],
    shortcut: `${site.basePath}/favicon.svg`,
    apple: `${site.basePath}/favicon.svg`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#05060a',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const palettePosts = getPostMeta().map((post) => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
    category: post.category,
    tags: post.tags,
    displayDate: post.displayDate,
  }));

  return (
    <html lang="zh-CN">
      <body className="min-h-screen">
        <SiteBackground />
        <CursorGlow />
        <Navbar />
        <CommandPalette posts={palettePosts} />
        <main className="relative z-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
