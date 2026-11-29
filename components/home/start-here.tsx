'use client';

import { ArrowUpRight, Download, Mail } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';

import { BLEED, EASE, INNER } from '@/components/ui/bold';
import { profile } from '@/content/profile';
import { cn } from '@/lib/utils';

/* The practical half of the home page: four clear doors and the facts people come for. */

const FACTS: { k: string; v: string; href?: Route }[] = [
  { k: 'Based in', v: 'Singapore' },
  { k: 'Studying', v: 'CS at NTU' },
  { k: 'Building', v: 'Soft Launch', href: '/projects/soft-launch' as Route },
  { k: 'Looking for', v: 'ML and software roles' }
];

export const StartHere = ({ projectCount }: { projectCount: number }) => {
  const DOORS: { n: string; label: string; href: Route; d: string; c: string }[] = [
    {
      n: '01',
      label: 'Projects',
      href: '/projects',
      d: `${projectCount} case studies across agents, quant systems, ML research and products.`,
      c: '#E8600F'
    },
    { n: '02', label: 'About', href: '/about', d: 'Experience, how I work, what I am exploring, life outside code.', c: '#121212' },
    { n: '03', label: 'Résumé', href: '/resume', d: 'One page. Read it here or download the PDF.', c: '#3B5BDB' },
    { n: '04', label: 'Contact', href: '/contact', d: 'Email, LinkedIn, GitHub or a quick form. Email is fastest.', c: '#16A34A' }
  ];

  return (
    <section className={cn(BLEED, 'mt-16 sm:mt-24')} aria-labelledby="start-here">
      <div className={INNER}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="start-here" className="text-[clamp(3rem,8vw,7rem)] font-semibold leading-[0.86] tracking-[-0.065em]">
            Start here<span className="text-accent">.</span>
          </h2>
          <p className="max-w-sm text-[15px] leading-relaxed text-muted sm:pb-2 sm:text-right">
            Skip the show and go straight to what you came for.
          </p>
        </div>

        <ul className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
          {DOORS.map((d) => (
            <li key={d.href}>
              <Link
                href={d.href}
                className="focus-ring group relative flex h-full min-h-[200px] flex-col overflow-hidden rounded-[26px] bg-card p-6 shadow-chip sm:min-h-[260px] sm:p-7"
                style={{ '--c': d.c } as CSSProperties}
              >
                <span
                  aria-hidden
                  className="absolute inset-0 origin-bottom scale-y-0 bg-[color:var(--c)] transition-transform duration-500 group-hover:scale-y-100"
                  style={{ transitionTimingFunction: EASE }}
                />
                <span className="relative flex items-start justify-between">
                  <span className="font-mono text-[12px] text-muted transition-colors duration-300 group-hover:text-white/70">{d.n}</span>
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-black/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-white group-hover:text-[color:var(--c)]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
                <span className="relative mt-auto pt-10">
                  <span className="block text-[clamp(2rem,3.4vw,2.9rem)] font-semibold leading-none tracking-[-0.05em] transition-colors duration-300 group-hover:text-white">
                    {d.label}
                  </span>
                  <span className="mt-3 block text-[14px] leading-relaxed text-muted transition-colors duration-300 group-hover:text-white/80">
                    {d.d}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-3 grid gap-6 rounded-[26px] bg-card p-6 shadow-chip sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
            {FACTS.map((f) => (
              <div key={f.k} className="min-w-0">
                <dt className="text-[12px] text-muted">{f.k}</dt>
                <dd className="mt-1 text-[clamp(1.05rem,1.6vw,1.3rem)] font-semibold leading-tight tracking-[-0.03em]">
                  {f.href ? (
                    <Link href={f.href} className="focus-ring rounded underline decoration-accent/40 decoration-2 underline-offset-4 hover:decoration-accent">
                      {f.v}
                    </Link>
                  ) : (
                    f.v
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-2">
            <a href={`mailto:${profile.email}`} className="btn-primary focus-ring">
              <Mail className="h-4 w-4" /> Email me
            </a>
            <a href={profile.resumeUrl} download className="btn-secondary focus-ring">
              <Download className="h-4 w-4" /> Résumé PDF
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
