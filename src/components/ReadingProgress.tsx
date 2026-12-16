'use client';

import { useEffect, useRef } from 'react';

export default function ReadingProgress({ targetId = 'article-body' }: { targetId?: string }) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const el = document.getElementById(targetId);
      const bar = barRef.current;
      if (!el || !bar) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(rect.height - window.innerHeight + 220, 1);
      const passed = Math.min(Math.max(-rect.top + 120, 0), total);
      bar.style.transform = `scaleX(${Math.min(1, passed / total).toFixed(4)})`;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [targetId]);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[95] h-[2px] origin-left scale-x-0 bg-gradient-to-r from-acid via-neon to-pink"
    />
  );
}
