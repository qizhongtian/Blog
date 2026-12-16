'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { nowItems, site } from '@/data/site';

type LineKind = 'accent' | 'muted' | 'output' | 'error' | 'ok' | 'input' | 'help';

type Line = {
  id: number;
  kind: LineKind;
  text?: string;
  cmd?: string;
  desc?: string;
};

type TerminalPost = { slug: string; title: string };

const HELP_ITEMS: Array<{ cmd: string; desc: string }> = [
  { cmd: 'help', desc: '显示所有可用命令' },
  { cmd: 'whoami', desc: '我是谁' },
  { cmd: 'stack', desc: '查看常用技术栈' },
  { cmd: 'ls [posts]', desc: '列出站点目录 / 文章 slug' },
  { cmd: 'cat now.md', desc: '最近在忙什么' },
  { cmd: 'open <target>', desc: '打开 posts / about / github / <slug>' },
  { cmd: 'date', desc: '显示当前时间' },
  { cmd: 'clear', desc: '清空终端' },
  { cmd: 'sudo', desc: '试试看' },
];

const QUICK_COMMANDS = ['help', 'whoami', 'stack', 'ls posts', 'cat now.md', 'open posts'];

export default function Terminal({ posts }: { posts: TerminalPost[] }) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([
    { id: 1, kind: 'accent', text: 'QZT.OS v2.6.0 // GUEST SESSION — SECURE SHELL' },
    { id: 2, kind: 'muted', text: '欢迎来到 qizhongtian 的终端。输入 help 查看可用命令，或点击下方快捷指令。' },
    { id: 3, kind: 'ok', text: '[ OK ] WebGL ready · 07 signals indexed · 0 cookies tracked' },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const idRef = useRef(10);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const nextId = () => {
    idRef.current += 1;
    return idRef.current;
  };

  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [lines]);

  const runCommand = (raw: string) => {
    const cmdline = raw.trim();
    setInput('');
    setHistoryIndex(-1);

    if (cmdline) {
      setHistory((prev) => [cmdline, ...prev.filter((item) => item !== cmdline)].slice(0, 40));
    }

    if (cmdline.toLowerCase() === 'clear') {
      setLines([]);
      return;
    }

    const promptLine: Line = { id: nextId(), kind: 'input', text: cmdline };
    const out: Line[] = [];

    if (!cmdline) {
      setLines((prev) => [...prev.slice(-140), promptLine]);
      return;
    }

    const [rawCmd, ...args] = cmdline.split(/\s+/);
    const cmd = rawCmd.toLowerCase();

    switch (cmd) {
      case 'help': {
        HELP_ITEMS.forEach((item) => out.push({ id: nextId(), kind: 'help', cmd: item.cmd, desc: item.desc }));
        break;
      }
      case 'whoami': {
        out.push({ id: nextId(), kind: 'accent', text: 'qizhongtian — Frontend Engineer' });
        out.push({ id: nextId(), kind: 'output', text: 'Vue · React · Cesium.js · OpenLayers · Three.js · WebGL' });
        out.push({ id: nextId(), kind: 'muted', text: '坐标之外，屏幕之内。把地图、模型与想象渲染进浏览器。' });
        break;
      }
      case 'stack': {
        out.push({ id: nextId(), kind: 'output', text: 'FRAMEWORKS   Vue 3 / React 19 / Next.js / Vite / TypeScript' });
        out.push({ id: nextId(), kind: 'output', text: 'SPATIAL      Cesium.js / OpenLayers / 3D Tiles / GeoJSON' });
        out.push({ id: nextId(), kind: 'output', text: 'GRAPHICS     Three.js / WebGL / GLSL / Postprocessing' });
        out.push({ id: nextId(), kind: 'muted', text: '完整工具箱 → open about' });
        break;
      }
      case 'ls': {
        if (args[0] === 'posts') {
          posts.forEach((post) => {
            out.push({ id: nextId(), kind: 'output', text: `${post.slug}/  —  ${post.title}` });
          });
          out.push({ id: nextId(), kind: 'muted', text: `共 ${posts.length} 篇文章。使用 open <slug> 打开。` });
        } else if (args[0] === 'about') {
          out.push({ id: nextId(), kind: 'output', text: 'bio.md  principles.md  toolbox.md  now.md  slots/' });
        } else {
          out.push({ id: nextId(), kind: 'output', text: 'about/    posts/    feed.xml    sitemap.xml    github ↗' });
        }
        break;
      }
      case 'cat': {
        const target = args[0] ?? '';
        if (target === 'now.md' || target === 'now') {
          out.push({ id: nextId(), kind: 'muted', text: '# now.md — last updated 2026.12' });
          nowItems.forEach((item) => {
            out.push({ id: nextId(), kind: 'output', text: `${item.status === 'open' ? '○' : '●'} ${item.label.padEnd(9, ' ')} ${item.value}` });
          });
        } else if (target === 'about.md' || target === 'about') {
          out.push({ id: nextId(), kind: 'output', text: '一名前端工程师的公开笔记：空间可视化、3D 图形与前端工程化。' });
          out.push({ id: nextId(), kind: 'muted', text: '完整内容 → open about' });
        } else {
          out.push({ id: nextId(), kind: 'error', text: `cat: ${target || '(缺少文件名)'}: 没有这个文件。试试 cat now.md` });
        }
        break;
      }
      case 'open': {
        const target = (args[0] ?? '').toLowerCase();
        if (!target) {
          out.push({ id: nextId(), kind: 'error', text: 'open: 缺少目标。用法：open posts | about | github | <文章 slug>' });
        } else if (target === 'posts' || target === 'archive') {
          out.push({ id: nextId(), kind: 'ok', text: '→ 正在打开文章归档 /posts/ …' });
          router.push('/posts/');
        } else if (target === 'about' || target === 'me') {
          out.push({ id: nextId(), kind: 'ok', text: '→ 正在打开关于页面 /about/ …' });
          router.push('/about/');
        } else if (target === 'github') {
          out.push({ id: nextId(), kind: 'ok', text: '→ 正在新标签页打开 github.com/qizhongtian …' });
          window.open(site.github, '_blank', 'noopener,noreferrer');
        } else {
          const post = posts.find((item) => item.slug === target) ?? posts.find((item) => item.slug.startsWith(target));
          if (post) {
            out.push({ id: nextId(), kind: 'ok', text: `→ 正在打开 /posts/${post.slug}/ …` });
            router.push(`/posts/${post.slug}/`);
          } else {
            out.push({ id: nextId(), kind: 'error', text: `open: 未找到 "${args[0]}"。试试 posts / about / github，或输入 ls posts 查看全部文章。` });
          }
        }
        break;
      }
      case 'date': {
        out.push({ id: nextId(), kind: 'output', text: new Date().toLocaleString('zh-CN', { hour12: false }) });
        break;
      }
      case 'echo': {
        out.push({ id: nextId(), kind: 'output', text: args.join(' ') });
        break;
      }
      case 'sudo': {
        out.push({ id: nextId(), kind: 'error', text: '权限不足：你已经是 guest 了。不过好奇心已获得 root 权限。' });
        break;
      }
      case 'cd': {
        out.push({ id: nextId(), kind: 'muted', text: '这里没有目录，只有坐标。' });
        break;
      }
      case 'pwd': {
        out.push({ id: nextId(), kind: 'output', text: '/home/guest/beyond-the-map' });
        break;
      }
      default: {
        out.push({ id: nextId(), kind: 'error', text: `command not found: ${rawCmd} — 输入 help 查看可用命令` });
      }
    }

    setLines((prev) => [...prev.slice(-140), promptLine, ...out]);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runCommand(input);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(history.length - 1, historyIndex + 1);
      setHistoryIndex(next);
      setInput(history[next] ?? '');
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
        return;
      }
      const next = historyIndex - 1;
      setHistoryIndex(next);
      setInput(history[next] ?? '');
    } else if (event.key === 'l' && event.ctrlKey) {
      event.preventDefault();
      setLines([]);
    }
  };

  return (
    <div className="terminal h-full min-h-[430px]">
      <div className="terminal-bar">
        <span className="terminal-dot red" />
        <span className="terminal-dot yellow" />
        <span className="terminal-dot green" />
        <span className="ml-2 truncate">guest@qzt: ~/beyond-the-map</span>
        <span className="ml-auto hidden text-[10px] text-mute/70 sm:inline">bash — 80×24</span>
      </div>

      <div
        ref={bodyRef}
        className="terminal-body"
        onClick={() => {
          if (window.getSelection()?.toString()) return;
          inputRef.current?.focus();
        }}
      >
        <div className="space-y-1" aria-live="polite">
          {lines.map((line) => {
            if (line.kind === 'input') {
              return (
                <div key={line.id} className="flex gap-2 pt-2">
                  <span className="shrink-0 text-acid">guest@qzt:~$</span>
                  <span className="break-all text-ink">{line.text}</span>
                </div>
              );
            }
            if (line.kind === 'help') {
              return (
                <div key={line.id} className="grid grid-cols-[128px_1fr] gap-3 sm:grid-cols-[176px_1fr]">
                  <span className="whitespace-pre text-acid">{line.cmd}</span>
                  <span className="text-mute">{line.desc}</span>
                </div>
              );
            }
            const tone =
              line.kind === 'error'
                ? 'text-pink'
                : line.kind === 'accent'
                  ? 'font-semibold text-acid'
                  : line.kind === 'ok'
                    ? 'text-neon'
                    : line.kind === 'muted'
                      ? 'text-mute'
                      : 'text-[#c6cfde]';
            return (
              <div key={line.id} className={`whitespace-pre-wrap break-words ${tone}`}>
                {line.text}
              </div>
            );
          })}
        </div>

        <form onSubmit={onSubmit} className="mt-2 flex items-center gap-2">
          <span className="shrink-0 text-acid">guest@qzt:~$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            className="min-w-0 flex-1 bg-transparent font-mono text-base text-ink caret-acid outline-none placeholder:text-mute/40 sm:text-[13px]"
            placeholder="输入命令…"
            aria-label="终端命令输入"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </form>
      </div>

      <div className="relative z-[2] flex flex-wrap items-center gap-2 border-t border-white/10 bg-white/[0.02] px-4 py-3">
        <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.18em] text-mute/70">TRY:</span>
        {QUICK_COMMANDS.map((command) => (
          <button
            key={command}
            type="button"
            onClick={() => runCommand(command)}
            className="border border-white/10 bg-black/30 px-2 py-1 font-mono text-[10px] text-mute transition-colors hover:border-acid/50 hover:text-acid"
          >
            {command}
          </button>
        ))}
      </div>
    </div>
  );
}
