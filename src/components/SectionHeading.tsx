import type { ReactNode } from 'react';

type Props = {
  index: string;
  en: string;
  title: ReactNode;
  desc?: ReactNode;
  action?: ReactNode;
};

export default function SectionHeading({ index, en, title, desc, action }: Props) {
  return (
    <div className="mb-12 md:mb-16">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="eyebrow shrink-0 whitespace-nowrap text-acid">[ {index} ]</span>
        <span className="eyebrow min-w-0 text-mute">{en}</span>
        <span className="hairline hidden min-w-6 flex-1 sm:block" />
        {action ? <span className="hidden shrink-0 sm:inline-flex">{action}</span> : null}
      </div>
      <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <h2 className="font-display text-[2.15rem] font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl md:text-6xl">
          {title}
        </h2>
        {desc ? <p className="max-w-md text-sm leading-relaxed text-mute md:pb-1.5 md:text-right">{desc}</p> : null}
      </div>
    </div>
  );
}
