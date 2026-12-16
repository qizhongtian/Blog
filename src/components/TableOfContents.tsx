'use client';

import { useEffect, useState } from 'react';

type Heading = { id: string; text: string; level: 2 | 3 };

export default function TableOfContents() {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.prose-qzt h2[id], .prose-qzt h3[id]'));
    setHeadings(
      nodes.map((el) => ({
        id: el.id,
        text: (el.textContent ?? '').trim(),
        level: el.tagName === 'H2' ? 2 : 3,
      })),
    );

    let raf = 0;
    const update = () => {
      raf = 0;
      let current = '';
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= 150) current = node.id;
        else break;
      }
      setActiveId(current || nodes[0]?.id || '');
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  if (headings.length === 0) return null;

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 112;
    window.scrollTo({ top, behavior: 'smooth' });
    window.history.replaceState(null, '', `#${encodeURIComponent(id)}`);
  };

  return (
    <nav aria-label="文章目录" className="sticky top-28">
      <p className="eyebrow text-acid">[ ON THIS PAGE ]</p>
      <div className="mt-4 h-px w-full bg-white/10" />
      <ul className="mt-4 space-y-0.5 border-l border-white/10">
        {headings.map((heading) => {
          const active = activeId === heading.id;
          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  jump(heading.id);
                }}
                className={`-ml-px block border-l py-1.5 leading-snug transition-colors ${
                  heading.level === 2 ? 'pl-3.5 text-[12.5px]' : 'pl-7 text-[12px]'
                } ${
                  active
                    ? 'border-acid font-medium text-acid'
                    : 'border-transparent text-mute hover:border-white/30 hover:text-ink'
                }`}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-7 font-mono text-[9px] uppercase tracking-[0.18em] text-mute/55">END OF INDEX // QZT_LOG</p>
    </nav>
  );
}
