'use client';

import { useEffect, useRef } from 'react';

/** 跟随鼠标的柔光 + 精准定位环。触屏与「减少动态效果」环境下自动关闭。 */
export default function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const glow = glowRef.current;
    const ring = ringRef.current;
    if (!glow || !ring) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let x = targetX;
    let y = targetY;
    let raf = 0;
    let shown = false;

    const render = () => {
      raf = 0;
      x += (targetX - x) * 0.14;
      y += (targetY - y) * 0.14;
      glow.style.transform = `translate3d(${x - 280}px, ${y - 280}px, 0)`;
      ring.style.transform = `translate3d(${targetX - 14}px, ${targetY - 14}px, 0)`;
      if (Math.abs(targetX - x) > 0.4 || Math.abs(targetY - y) > 0.4) {
        raf = window.requestAnimationFrame(render);
      }
    };

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!shown) {
        shown = true;
        x = targetX;
        y = targetY;
        glow.style.opacity = '1';
        ring.style.opacity = '1';
      }
      if (!raf) raf = window.requestAnimationFrame(render);
    };

    const onLeave = () => {
      shown = false;
      glow.style.opacity = '0';
      ring.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[30] h-[560px] w-[560px] rounded-full opacity-0 mix-blend-screen transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(circle, rgba(70,230,255,0.075) 0%, rgba(201,255,63,0.04) 38%, transparent 66%)',
        }}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[75] hidden h-7 w-7 rounded-full border border-acid/50 opacity-0 mix-blend-difference transition-opacity duration-300 md:block"
      >
        <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-acid" />
      </div>
    </>
  );
}
