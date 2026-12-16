'use client';

import type { ReactNode } from 'react';

export default function PaletteTrigger({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event('qzt:open-palette'))}>
      {children}
    </button>
  );
}
