type Props = {
  visual: 'vue' | 'react' | 'cesium' | 'ol' | 'three' | 'design';
  index: string;
};

function VueVisual() {
  return (
    <svg width="122" height="112" viewBox="0 0 120 112" fill="none" aria-hidden="true">
      <circle cx="60" cy="56" r="48" stroke="rgba(201,255,63,0.22)" strokeDasharray="3 7" />
      <g className="animate-float">
        <polygon
          points="60,14 99,36 99,76 60,98 21,76 21,36"
          fill="rgba(201,255,63,0.045)"
          stroke="rgba(201,255,63,0.5)"
          strokeWidth="1.2"
        />
        <path d="M36 40 L60 82 L84 40" stroke="#c9ff3f" strokeWidth="4" strokeLinecap="square" />
        <path d="M48 40 L60 62 L72 40" stroke="#46e6ff" strokeWidth="2.4" strokeLinecap="square" />
        <circle cx="60" cy="14" r="3" fill="#c9ff3f" />
        <circle cx="99" cy="36" r="2" fill="#46e6ff" />
        <circle cx="21" cy="76" r="2" fill="#c9ff3f" />
      </g>
    </svg>
  );
}

function ReactVisual() {
  return (
    <svg width="132" height="112" viewBox="0 0 120 112" fill="none" aria-hidden="true">
      <circle cx="60" cy="56" r="50" stroke="rgba(70,230,255,0.2)" strokeDasharray="2 8" />
      <g className="animate-spin-slow" style={{ transformOrigin: '60px 56px' }}>
        <ellipse cx="60" cy="56" rx="46" ry="17" stroke="#46e6ff" strokeWidth="1.4" />
        <ellipse cx="60" cy="56" rx="46" ry="17" stroke="#46e6ff" strokeWidth="1.4" transform="rotate(60 60 56)" />
        <ellipse cx="60" cy="56" rx="46" ry="17" stroke="#46e6ff" strokeWidth="1.4" transform="rotate(120 60 56)" />
        <circle cx="106" cy="56" r="3" fill="#c9ff3f" />
        <circle cx="37" cy="16.2" r="2.2" fill="#ff3d9a" />
        <circle cx="37" cy="95.8" r="2.2" fill="#c9ff3f" />
      </g>
      <circle cx="60" cy="56" r="5" fill="#c9ff3f" className="animate-pulse-soft" style={{ transformOrigin: '60px 56px' }} />
    </svg>
  );
}

function CesiumVisual() {
  return (
    <svg width="126" height="112" viewBox="0 0 124 112" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="cesium-sphere" cx="34%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#15354f" />
          <stop offset="100%" stopColor="#060a13" />
        </radialGradient>
        <clipPath id="cesium-clip">
          <circle cx="62" cy="56" r="38" />
        </clipPath>
      </defs>
      <circle cx="62" cy="56" r="45" stroke="rgba(70,230,255,0.2)" strokeDasharray="2 6" />
      <ellipse cx="62" cy="56" rx="53" ry="18" stroke="rgba(201,255,63,0.55)" strokeWidth="1" transform="rotate(-24 62 56)" />
      <circle cx="62" cy="56" r="38" fill="url(#cesium-sphere)" stroke="rgba(70,230,255,0.75)" strokeWidth="1.2" />
      <g clipPath="url(#cesium-clip)" stroke="rgba(70,230,255,0.38)" strokeWidth="1">
        <ellipse cx="62" cy="56" rx="38" ry="12" />
        <ellipse cx="62" cy="56" rx="38" ry="25" />
        <ellipse cx="62" cy="56" rx="13" ry="38" />
        <ellipse cx="62" cy="56" rx="26" ry="38" />
        <line x1="62" y1="18" x2="62" y2="94" />
        <line x1="24" y1="56" x2="100" y2="56" />
      </g>
      <circle cx="62" cy="3" r="3" fill="#c9ff3f" className="animate-spin-slow" style={{ transformOrigin: '62px 56px' }} />
      <circle cx="77" cy="39" r="2.6" fill="#c9ff3f" />
      <circle cx="48" cy="69" r="2" fill="#46e6ff" />
    </svg>
  );
}

function OpenLayersVisual() {
  return (
    <svg width="142" height="112" viewBox="0 0 140 112" fill="none" aria-hidden="true">
      <g className="layer-slab">
        <polygon points="18,82 88,82 122,52 52,52" fill="rgba(139,108,255,0.08)" stroke="rgba(139,108,255,0.6)" />
      </g>
      <g className="layer-slab">
        <polygon points="18,69 88,69 122,39 52,39" fill="rgba(70,230,255,0.08)" stroke="rgba(70,230,255,0.7)" />
      </g>
      <g className="layer-slab">
        <polygon points="18,56 88,56 122,26 52,26" fill="rgba(201,255,63,0.1)" stroke="rgba(201,255,63,0.9)" />
        <path d="M70 42 L70 24" stroke="#c9ff3f" strokeWidth="1.2" />
        <circle cx="70" cy="42" r="3.2" fill="#c9ff3f" />
        <circle cx="70" cy="21" r="4" stroke="#c9ff3f" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

function ThreeVisual() {
  return (
    <div className="relative flex items-center justify-center">
      <div className="cube-wrap">
        <div className="cube">
          <div className="cube-face f1" />
          <div className="cube-face f2" />
          <div className="cube-face f3" />
          <div className="cube-face f4" />
          <div className="cube-face f5" />
          <div className="cube-face f6" />
        </div>
      </div>
      <span className="absolute -left-16 top-1/2 -translate-y-1/2 font-mono text-[9px] uppercase tracking-[0.16em] text-pink/80">x</span>
      <span className="absolute -right-16 top-1/2 -translate-y-1/2 font-mono text-[9px] uppercase tracking-[0.16em] text-neon/80">y</span>
      <span className="absolute -top-11 left-1/2 -translate-x-1/2 font-mono text-[9px] uppercase tracking-[0.16em] text-acid/80">z</span>
    </div>
  );
}

function DesignVisual() {
  return (
    <svg width="142" height="112" viewBox="0 0 140 112" fill="none" aria-hidden="true">
      <text x="18" y="62" fill="#eef2ea" fontFamily="var(--font-display)" fontWeight="700" fontSize="44" letterSpacing="-2">
        Aa
      </text>
      <rect x="20" y="79" width="18" height="6" fill="#c9ff3f" />
      <rect x="42" y="79" width="18" height="6" fill="#46e6ff" />
      <rect x="64" y="79" width="18" height="6" fill="#ff3d9a" />
      <rect x="86" y="79" width="18" height="6" fill="#8b6cff" />
      <g className="animate-float">
        <circle cx="108" cy="36" r="17" stroke="rgba(238,242,234,0.55)" fill="rgba(255,255,255,0.025)" />
        <path d="M108 12v11M108 49v11M84 36h11M121 36h11" stroke="rgba(238,242,234,0.5)" />
        <path d="M108 36l6 17 3.5-6.5 7-2.5z" fill="#c9ff3f" stroke="#05060a" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

export default function StackVisual({ visual, index }: Props) {
  const render = () => {
    switch (visual) {
      case 'vue':
        return <VueVisual />;
      case 'react':
        return <ReactVisual />;
      case 'cesium':
        return <CesiumVisual />;
      case 'ol':
        return <OpenLayersVisual />;
      case 'three':
        return <ThreeVisual />;
      case 'design':
        return <DesignVisual />;
    }
  };

  return (
    <div className="stack-visual flex items-center justify-center">
      {render()}
      <span className="absolute right-3 top-2.5 z-10 font-mono text-[9px] uppercase tracking-[0.2em] text-mute/60">
        {index}
      </span>
      <span className="absolute bottom-2.5 left-3 z-10 font-mono text-[8px] uppercase tracking-[0.2em] text-mute/50">
        RENDER // {visual.toUpperCase()}
      </span>
    </div>
  );
}
