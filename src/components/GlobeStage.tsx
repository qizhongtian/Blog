'use client';

import dynamic from 'next/dynamic';

const GlobeCanvas = dynamic(() => import('./GlobeCanvas'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-neon/70">INITIALIZING WEBGL…</span>
    </div>
  ),
});

export default function GlobeStage() {
  return (
    <div className="stage-frame" role="img" aria-label="可拖动旋转的粒子地球三维场景">
      <div className="hero-aura" aria-hidden="true" />
      <div className="stage-ring ring-a" aria-hidden="true" />
      <div className="stage-ring ring-b" aria-hidden="true" />
      <div className="stage-cross h" aria-hidden="true" />
      <div className="stage-cross v" aria-hidden="true" />

      <div className="globe-fallback" aria-hidden="true" />
      <GlobeCanvas />

      {/* HUD: top-left */}
      <div className="pointer-events-none absolute left-1 top-1 z-10 select-none font-mono text-[9px] uppercase leading-relaxed tracking-[0.18em] text-ink/75 sm:left-2 sm:top-2 sm:text-[10px]">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-acid shadow-[0_0_8px_rgba(201,255,63,0.9)]" />
          OBJ // EARTH-01
        </div>
        <div className="mt-1 pl-3.5 text-mute">PARTICLE SHELL · LIVE</div>
      </div>

      {/* HUD: top-right */}
      <div className="pointer-events-none absolute right-1 top-1 z-10 select-none text-right font-mono text-[9px] uppercase leading-relaxed tracking-[0.18em] text-mute sm:right-2 sm:top-2 sm:text-[10px]">
        <div>
          THREE.JS <span className="text-acid">r187</span>
        </div>
        <div className="mt-1">RENDER // REALTIME</div>
      </div>

      {/* HUD: bottom-left */}
      <div className="pointer-events-none absolute bottom-12 left-1 z-10 hidden select-none font-mono text-[9px] uppercase leading-relaxed tracking-[0.18em] text-mute sm:left-2 sm:block sm:text-[10px]">
        <div>
          <span className="text-ink/80">2,600</span> NODES / <span className="text-ink/80">09</span> ARCS
        </div>
        <div className="mt-1">
          <span className="text-ink/80">03</span> SATS · ADDITIVE BLENDING
        </div>
      </div>

      {/* HUD: drag hint */}
      <div className="pointer-events-none absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 border border-white/10 bg-black/35 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/70 backdrop-blur-sm">
        <svg width="12" height="14" viewBox="0 0 12 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <rect x="1" y="1" width="10" height="14" rx="5" />
          <path d="M6 4v3" />
        </svg>
        DRAG TO ROTATE
      </div>

      {/* rotating badge */}
      <div className="pointer-events-none absolute bottom-0 right-0 z-10 hidden h-[104px] w-[104px] select-none sm:block" aria-hidden="true">
        <svg viewBox="0 0 120 120" className="orbit-badge h-full w-full">
          <defs>
            <path id="qzt-badge-circle" d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" />
          </defs>
          <circle cx="60" cy="60" r="57" fill="rgba(5,6,10,0.72)" stroke="rgba(255,255,255,0.1)" />
          <text fill="#c9ff3f" fontFamily="var(--font-mono)" fontSize="8.6" letterSpacing="1.9" fontWeight="600">
            <textPath href="#qzt-badge-circle" startOffset="0">
              SPATIAL WEB · CREATIVE CODING · THREE.JS ·
            </textPath>
          </text>
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-bold tracking-[-0.02em] text-ink">
          QZT<span className="text-acid">↗</span>
        </span>
      </div>
    </div>
  );
}
