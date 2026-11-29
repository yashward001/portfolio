'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type RefObject } from 'react';

import { Glass, type GlassTone } from '@/components/ui/glass';
import { profile } from '@/content/profile';
import { cn } from '@/lib/utils';

const NAV: Array<{ href: Route; label: string }> = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
  { href: '/about', label: 'About' },
  { href: '/resume', label: 'Resume' },
  { href: '/contact', label: 'Contact' }
];

/* Liquid glass adapts to what is behind it: find the first painted background under the bar. */
const useToneBehind = (ref: RefObject<HTMLElement>): GlassTone => {
  const [tone, setTone] = useState<GlassTone>('light');
  const pathname = usePathname();
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const bar = ref.current;
      if (!bar) return;
      const b = bar.getBoundingClientRect();
      const y = b.top + b.height / 2;
      let dark = 0;
      const xs = [b.left + 30, b.left + b.width / 2, b.right - 30];
      xs.forEach((x) => {
        const el = document.elementsFromPoint(x, y).find((n) => !bar.contains(n) && !n.contains(bar));
        let n: Element | null = el ?? null;
        while (n) {
          const c = getComputedStyle(n).backgroundColor;
          const m = c.match(/[\d.]+/g);
          if (m && (m.length < 4 || Number(m[3]) > 0.5)) {
            const [r, g, bl] = m.map(Number);
            if (0.2126 * r + 0.7152 * g + 0.0722 * bl < 110) dark += 1;
            break;
          }
          n = n.parentElement;
        }
      });
      setTone(dark >= 2 ? 'dark' : 'light');
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    const t = setTimeout(check, 400);
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
  }, [ref, pathname]);
  return tone;
};

export const SiteHeader = () => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<Route | null>(null);

  // Close on navigation
  useEffect(() => setOpen(false), [pathname]);

  // Close on Escape / outside click
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !panelRef.current?.contains(target) &&
        !buttonRef.current?.contains(target)
      )
        setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  const tone = useToneBehind(barRef);
  const dark = tone === 'dark';
  const activeHref = NAV.slice(1).find((n) => pathname === n.href || pathname.startsWith(`${n.href}/`))?.href;
  const lensAt = hovered ?? activeHref;

  return (
    <header className="relative z-40">
      {/* Holds the space the floating bar used to take in the flow */}
      <div aria-hidden className="pointer-events-none h-[76px] sm:h-[72px]" />
      <div ref={barRef} className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4">
        <Glass
          tone={tone}
          blur={12}
          className={cn(
            'mx-auto flex h-14 w-full max-w-[960px] items-center justify-between pl-5 pr-2 transition-colors duration-500',
            dark ? 'text-white' : 'text-fg'
          )}
        >
          <div className="flex min-w-0 items-center gap-4">
            <Link href="/" aria-label="Home" className="focus-ring flex items-end gap-1 rounded-lg">
              <span className="text-[22px] font-bold leading-none tracking-[-0.06em]">yst</span>
              <span className="mb-[3px] h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            </Link>
            <a
              href={`mailto:${profile.email}`}
              className={cn(
                'focus-ring hidden truncate rounded text-[14px] transition-colors lg:inline',
                dark ? 'text-white/60 hover:text-white' : 'text-muted hover:text-fg'
              )}
            >
              {profile.email}
            </a>
          </div>

          <nav aria-label="Primary" className="flex items-center">
            <ul className="hidden items-center md:flex" onPointerLeave={() => setHovered(null)}>
              {NAV.slice(1).map((item) => {
                const active = item.href === activeHref;
                return (
                  <li key={item.href} className="relative">
                    {lensAt === item.href && (
                      <motion.span
                        layoutId="nav-lens"
                        aria-hidden
                        transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }}
                        className="absolute inset-0 rounded-full"
                        style={{
                          background: dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.85)',
                          boxShadow: dark
                            ? 'inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -1px 0 rgba(255,255,255,0.05)'
                            : 'inset 0 1px 0 #fff, 0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.05)'
                        }}
                      />
                    )}
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      onPointerEnter={() => setHovered(item.href)}
                      onFocus={() => setHovered(item.href)}
                      onBlur={() => setHovered(null)}
                      className={cn(
                        'focus-ring relative block rounded-full px-4 py-2 text-[14px] font-medium transition-colors',
                        active || lensAt === item.href
                          ? dark
                            ? 'text-white'
                            : 'text-fg'
                          : dark
                            ? 'text-white/60'
                            : 'text-muted'
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <button
              ref={buttonRef}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
              className={cn(
                'focus-ring grid h-10 w-10 place-items-center rounded-full transition md:hidden',
                dark ? 'bg-white/10 hover:bg-white/20' : 'bg-white/70 hover:bg-white'
              )}
            >
              <span className="relative block h-3 w-4" aria-hidden>
                <span className={cn('absolute left-0 top-0 h-[1.5px] w-4 rounded bg-current transition', open && 'top-[5px] rotate-45')} />
                <span className={cn('absolute left-0 top-[5px] h-[1.5px] w-4 rounded bg-current transition', open && 'opacity-0')} />
                <span className={cn('absolute left-0 top-[10px] h-[1.5px] w-2.5 rounded bg-current transition-all', open && 'top-[5px] w-4 -rotate-45')} />
              </span>
            </button>
          </nav>
        </Glass>

        <AnimatePresence>
          {open && (
            <motion.div
              ref={panelRef}
              id="site-menu"
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute right-3 top-full mt-2 w-64 origin-top-right md:hidden"
            >
              <Glass tone={tone} radius={26} blur={16} className={cn('p-2', dark ? 'text-white' : 'text-fg')}>
                <ul>
                  {NAV.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          'focus-ring flex rounded-2xl px-4 py-2.5 text-[16px] transition',
                          dark ? 'hover:bg-white/10' : 'hover:bg-white/70',
                          pathname === item.href ? 'font-semibold' : dark ? 'text-white/70' : 'text-muted'
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className={cn('mt-2 border-t px-4 pb-2 pt-3', dark ? 'border-white/10' : 'border-black/10')}>
                  <a href={`mailto:${profile.email}`} className={cn('block truncate text-sm', dark ? 'text-white/60' : 'text-muted')}>
                    {profile.email}
                  </a>
                  <div className="mt-2 flex gap-4 text-sm">
                    <a href={profile.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 hover:text-accent">
                      LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a href={profile.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 hover:text-accent">
                      GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </Glass>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
