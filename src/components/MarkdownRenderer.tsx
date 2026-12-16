'use client';

import { isValidElement, useState, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import glsl from 'highlight.js/lib/languages/glsl';
import typescript from 'highlight.js/lib/languages/typescript';
import javascript from 'highlight.js/lib/languages/javascript';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import css from 'highlight.js/lib/languages/css';
import xml from 'highlight.js/lib/languages/xml';
import markdown from 'highlight.js/lib/languages/markdown';
import yaml from 'highlight.js/lib/languages/yaml';

/**
 * 显式注册文章里用到的语法。
 * 注意：一旦传入 languages 选项，rehype-highlight 不会自动带上 common 语言集，
 * 所以这里要把 ts / bash / json 等一并列全，否则代码块只有 hljs 类名、没有高亮 token。
 */
const highlightLanguages = {
  glsl,
  typescript,
  javascript,
  bash,
  json,
  css,
  xml,
  vue: xml,
  markdown,
  yaml,
};

const LANG_LABEL: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'TSX',
  typescript: 'TypeScript',
  js: 'JavaScript',
  javascript: 'JavaScript',
  jsx: 'JSX',
  json: 'JSON',
  bash: 'Shell',
  sh: 'Shell',
  shell: 'Shell',
  glsl: 'GLSL',
  css: 'CSS',
  html: 'HTML',
  xml: 'XML',
  md: 'Markdown',
  markdown: 'Markdown',
  yaml: 'YAML',
  yml: 'YAML',
  diff: 'Diff',
  text: 'Plain text',
};

function extractText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (isValidElement(node)) {
    return extractText((node.props as { children?: ReactNode }).children);
  }
  return '';
}

function CodeBlock({ language, className, children }: { language: string; className?: string; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const label = LANG_LABEL[language.toLowerCase()] ?? (language ? language.toUpperCase() : 'CODE');

  const copy = async () => {
    const text = extractText(children);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="code-block">
      <div className="code-head">
        <span className="code-lang">{label}</span>
        <button type="button" onClick={copy} className="code-copy" aria-label={copied ? '代码已复制' : '复制代码'}>
          {copied ? '✓ COPIED' : '⧉ COPY'}
        </button>
      </div>
      <pre>
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
}

const components: Components = {
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const match = /language-([\w-]+)/.exec(className ?? '');
    const raw = extractText(children);
    const isBlock = Boolean(match) || raw.includes('\n');
    if (!isBlock) {
      return <code className={className}>{children}</code>;
    }
    return (
      <CodeBlock language={match?.[1] ?? ''} className={className}>
        {children}
      </CodeBlock>
    );
  },
  a: ({ href, children }) => {
    const external = Boolean(href && /^https?:\/\//.test(href));
    return (
      <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
        {external ? (
          <span className="ml-0.5 font-mono text-[0.72em] text-mute" aria-hidden="true">
            ↗
          </span>
        ) : null}
      </a>
    );
  },
};

export default function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="prose-qzt">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, [rehypeHighlight, { detect: false, ignoreMissing: true, languages: highlightLanguages }]]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
