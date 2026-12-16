type Props = {
  items: string[];
  reverse?: boolean;
  className?: string;
  tone?: 'acid' | 'neon' | 'plain';
};

const toneClass: Record<NonNullable<Props['tone']>, string> = {
  acid: 'text-acid',
  neon: 'text-neon',
  plain: 'text-ink/80',
};

export default function Ticker({ items, reverse = false, className = '', tone = 'plain' }: Props) {
  const sequence = [...items, ...items];
  return (
    <div className={`marquee border-y border-white/10 bg-black/25 py-4 ${className}`} aria-label={items.join(' · ')}>
      {[0, 1].map((track) => (
        <div key={track} className={`marquee-track ${reverse ? 'reverse' : ''}`} aria-hidden={track === 1}>
          {sequence.map((item, index) => (
            <span
              key={`${track}-${item}-${index}`}
              className={`flex shrink-0 items-center gap-10 font-mono text-[11px] font-medium uppercase tracking-[0.26em] ${toneClass[tone]}`}
            >
              <span>{item}</span>
              <span className="text-acid/70" aria-hidden="true">
                ✦
              </span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
