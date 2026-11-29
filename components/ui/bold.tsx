'use client';

import { useEffect, useState, type ReactNode } from 'react';

import { useMotionOk } from '@/components/mdx/kit';
import { cn } from '@/lib/utils';

/* Shared building blocks for the big, full bleed pages (home, projects). */

/** Breaks out of the 920px column to the full viewport, minus a 12px gutter. */
export const BLEED = 'relative ml-[calc(50%_-_50vw_+_12px)] w-[calc(100vw_-_24px)]';
export const INNER = 'mx-auto max-w-[1240px] px-1 sm:px-6 lg:px-10';
export const EASE = 'cubic-bezier(0.22,1,0.36,1)';

/* ── Small pieces ─────────────────────────────────────────────────────── */

export const useCount = (to: number, go: boolean, dur = 1.4) => {
  const { ok } = useMotionOk();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!go) return;
    if (!ok) {
      setV(to);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / (dur * 1000));
      setV(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, go, ok, dur]);
  return Math.round(v);
};

/** A headline line that rises out of a mask (CSS, so it is instant under reduced motion). */
export const Rise = ({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) => (
  <span className={cn('-mb-[0.1em] block overflow-hidden pb-[0.14em]', className)}>
    <span className="block" style={{ animation: `nx-rise 1.1s ${EASE} both`, animationDelay: `${delay}s` }}>
      {children}
    </span>
  </span>
);
