'use client';

import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, Download, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { useMotionOk } from '@/components/mdx/kit';
import { BLEED, EASE, INNER, Rise } from '@/components/ui/bold';
import { profile } from '@/content/profile';
import { cn } from '@/lib/utils';

/* ── Hero: name in giant type, the real PDF as a tilting sheet ────────── */

const Sheet = () => {
  const { ok } = useMotionOk();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [8, -8]), { stiffness: 140, damping: 18 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-10, 10]), { stiffness: 140, damping: 18 });
  return (
    <a
      href={profile.resumeUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Open the résumé PDF"
      className="focus-ring group relative mx-auto block w-full max-w-[420px] rounded-[10px] [perspective:1200px]"
      onMouseMove={(e) => {
        if (!ok) return;
        const b = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - b.left) / b.width) * 2 - 1);
        my.set(((e.clientY - b.top) / b.height) * 2 - 1);
      }}
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      style={{ animation: `pj-deal 1.1s ${EASE} both`, animationDelay: '0.35s' }}
    >
      <span aria-hidden className="absolute inset-0 translate-x-4 translate-y-4 rotate-[4deg] rounded-[10px] bg-black/[0.06]" />
      <span aria-hidden className="absolute inset-0 translate-x-2 translate-y-2 rotate-[2deg] rounded-[10px] bg-black/[0.08]" />
      <motion.span
        style={ok ? { rotateX: rx, rotateY: ry } : undefined}
        className="relative block -rotate-[3deg] overflow-hidden rounded-[10px] bg-white shadow-[0_40px_80px_-30px_rgba(17,17,17,0.45)] ring-1 ring-black/10 transition-transform duration-500 group-hover:rotate-0"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/resume/preview.jpg" alt="First page of the résumé" width={900} height={1166} className="block h-auto w-full" />
        <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-2 bg-fg py-3 text-[14px] font-medium text-white transition-transform duration-300 group-hover:translate-y-0">
          Open the PDF <ExternalLink className="h-4 w-4" />
        </span>
      </motion.span>
    </a>
  );
};

const Hero = () => (
  <section className={BLEED}>
    <div className={cn(INNER, 'grid items-center gap-14 lg:grid-cols-[1.25fr_0.75fr]')}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-[13px]" style={{ animation: `pj-fade 0.8s ${EASE} both` }}>
          <span className="card-label">Resume</span>
          <span className="rounded-full bg-card px-3 py-1.5 text-muted shadow-chip">One page · PDF</span>
        </div>
        <h1 className="mt-6 text-[clamp(2.9rem,7vw,6.4rem)] font-semibold leading-[0.86] tracking-[-0.065em] sm:mt-8">
          <Rise delay={0.05}>Yashwardhan</Rise>
          <Rise delay={0.16}>
            Singh Tomar<span className="text-accent">.</span>
          </Rise>
        </h1>
        <div
          className="mt-8 text-[17px] text-muted sm:text-[19px]"
          style={{ animation: `pj-fade 1s ${EASE} both`, animationDelay: '0.4s' }}
        >
          <span className="flex flex-wrap gap-x-2">
            <span>{profile.location} ·</span>
            <a href={`mailto:${profile.email}`} className="link-underline text-fg">
              {profile.email}
            </a>
          </span>
        </div>
        <div className="mt-7 flex flex-wrap gap-3" style={{ animation: `pj-fade 1s ${EASE} both`, animationDelay: '0.5s' }}>
          <a href={profile.resumeUrl} download className="btn-primary focus-ring">
            <Download className="h-4 w-4" /> Download PDF
          </a>
          <a href={profile.resumeUrl} target="_blank" rel="noreferrer" className="btn-secondary focus-ring">
            Open in new tab <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
      <Sheet />
    </div>
  </section>
);

/* ── Body: sticky index on the left, the résumé on the right ──────────── */

const SECTIONS = [
  { id: 'education', label: 'Education' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'awards', label: 'Awards' }
];

const Block = ({
  id,
  title,
  onActive,
  children
}: {
  id: string;
  title: string;
  onActive: (id: string) => void;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLElement>(null);
  const mid = useInView(ref, { margin: '-40% 0px -55% 0px' });
  useEffect(() => {
    if (mid) onActive(id);
  }, [mid, id, onActive]);
  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t border-black/10 py-12 first:border-t-0 first:pt-0 sm:py-16">
      <h2 id={`${id}-h`} className="text-[clamp(2.4rem,5.6vw,4.8rem)] font-semibold leading-[0.9] tracking-[-0.055em]">
        {title}
        <span className="text-accent">.</span>
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  );
};

const Reveal = ({ children, i = 0 }: { children: ReactNode; i?: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.2 });
  const { ok, mounted } = useMotionOk();
  const show = seen || (mounted && !ok);
  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: ok ? 0.6 : 0, delay: ok ? i * 0.06 : 0, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

const Entry = ({ e, i }: { e: (typeof profile.timeline)[number]; i: number }) => (
  <Reveal i={i}>
    <article className="grid gap-3 border-t border-black/10 pt-6 first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,1fr)_auto] md:gap-8">
      <div className="min-w-0">
        <h3 className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-semibold leading-[1.05] tracking-[-0.04em]">{e.org}</h3>
        <p className="mt-1 text-[15px] text-muted">
          {e.title} · {e.location}
        </p>
      </div>
      <p className="font-mono text-[13px] text-subtle md:pt-2 md:text-right">
        {e.start} to {e.end}
      </p>
      <ul className="space-y-2.5 md:col-span-2">
        {e.bullets.map((b) => (
          <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-fg/80 sm:text-[16px]">
            <span aria-hidden className="mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            <span>{b}</span>
          </li>
        ))}
      </ul>
    </article>
  </Reveal>
);

const Body = () => {
  const [active, setActive] = useState('education');
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 30%', 'end 70%'] });
  const jobs = profile.timeline.filter((e) => !e.education);
  const edu = profile.timeline.filter((e) => e.education);
  const award = profile.awards;

  return (
    <div className={cn(BLEED, 'mt-24 sm:mt-32')}>
      <div ref={ref} className={cn(INNER, 'grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16')}>
        <nav
          aria-label="Résumé sections"
          className="no-scrollbar sticky top-[84px] z-20 flex gap-0.5 overflow-x-auto rounded-full p-1 max-lg:glass-chip sm:top-[88px] lg:top-28 lg:block lg:self-start lg:overflow-visible lg:rounded-none lg:p-0"
        >
          <div className="relative hidden lg:mb-6 lg:block">
            <div className="h-1 w-full rounded-full bg-black/10" />
            <motion.div className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-accent" style={{ scaleX: scrollYProgress }} />
          </div>
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={cn(
                'focus-ring relative flex shrink-0 items-center gap-3 rounded-full px-4 py-2 text-[14px] font-medium transition-colors lg:rounded-lg lg:px-0 lg:py-2 lg:text-[17px] lg:font-normal',
                active === s.id ? 'text-white lg:font-semibold lg:text-fg' : 'text-muted hover:text-fg'
              )}
            >
              {active === s.id && (
                <motion.span
                  layoutId="resume-lens"
                  aria-hidden
                  transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }}
                  className="absolute inset-0 rounded-full bg-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] lg:hidden"
                />
              )}
              <span
                className={cn(
                  'hidden h-px bg-current transition-all duration-500 lg:block',
                  active === s.id ? 'w-10 bg-accent' : 'w-4'
                )}
              />
              <span className="relative">{s.label}</span>
            </a>
          ))}
        </nav>

        <div className="min-w-0">
          <Block id="education" title="Education" onActive={setActive}>
            {edu.map((e, i) => (
              <Entry key={e.org} e={e} i={i} />
            ))}
          </Block>
          <Block id="experience" title="Experience" onActive={setActive}>
            <div className="space-y-10">
              {jobs.map((e, i) => (
                <Entry key={e.org + e.start} e={e} i={i} />
              ))}
            </div>
          </Block>
          <Block id="skills" title="Skills" onActive={setActive}>
            <dl className="grid gap-6 sm:grid-cols-2">
              {(profile.skillGroups ?? []).map((g, i) => (
                <Reveal key={g.category} i={i}>
                  <dt className="font-mono text-[12px] text-subtle">{g.category}</dt>
                  <dd className="mt-3 flex flex-wrap gap-1.5">
                    {g.items.map((s) => (
                      <span key={s} className="chip !text-[13px]">
                        {s}
                      </span>
                    ))}
                  </dd>
                </Reveal>
              ))}
            </dl>
          </Block>
          <Block id="leadership" title="Leadership" onActive={setActive}>
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.leadership.map((l, i) => (
                <Reveal key={l.role + l.org} i={i}>
                  <div className="border-t border-black/15 pt-5">
                    <p className="text-[clamp(1.4rem,2.2vw,1.9rem)] font-semibold leading-tight tracking-[-0.035em]">{l.role}</p>
                    <p className="mt-1 text-[15px] text-muted">{l.org}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </Block>
          <Block id="awards" title="Awards" onActive={setActive}>
            {award.map((a) => (
              <Reveal key={a.title}>
                <div className="flex flex-col gap-6 bg-[#121212] p-7 text-white sm:flex-row sm:items-end sm:justify-between sm:p-9">
                  <div className="max-w-xl">
                    <p className="text-[clamp(3.5rem,8vw,6rem)] font-semibold leading-[0.8] tracking-[-0.07em] text-accent">1st</p>
                    <p className="mt-5 text-[clamp(1.2rem,2vw,1.6rem)] font-semibold leading-tight">{a.title}</p>
                    {a.placement && <p className="mt-1 text-[14px] text-white/70">{a.placement}</p>}
                    <p className="mt-3 text-[15px] leading-relaxed text-white/70">{a.detail}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                    <span className="font-mono text-[13px] text-white/60">{a.date}</span>
                    {a.projectSlug && (
                      <Link href={`/projects/${a.projectSlug}`} className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-fg">
                        Case study <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    )}
                    {a.url && (
                      <a href={a.url} target="_blank" rel="noreferrer" className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-2 text-[14px] font-semibold">
                        {a.source ?? 'Announcement'} <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </Block>
        </div>
      </div>
    </div>
  );
};

/* ── Take it with you ─────────────────────────────────────────────────── */

const TakeIt = () => (
  <section className={cn(BLEED, 'mt-24 sm:mt-32')}>
      <a
        href={profile.resumeUrl}
        download
        className="focus-ring group relative block overflow-hidden bg-[#121212] py-16 text-white sm:py-24"
      >
        <span className={cn(INNER, 'relative block')}>
        <span
          aria-hidden
          className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-700 group-hover:scale-y-100"
          style={{ transitionTimingFunction: EASE }}
        />
        <span className="relative block font-mono text-[13px] text-white/60">PDF · one page</span>
        <span className="relative mt-4 flex flex-wrap items-end justify-between gap-6">
          <span className="text-[clamp(3rem,9vw,8rem)] font-semibold leading-[0.86] tracking-[-0.065em]">
            Take it
            <br />
            with you.
          </span>
          <span className="grid h-20 w-20 place-items-center rounded-full bg-white text-fg transition-transform duration-500 group-hover:translate-y-2 sm:h-28 sm:w-28">
            <Download className="h-8 w-8 sm:h-10 sm:w-10" />
          </span>
        </span>
        </span>
      </a>
  </section>
);

export const ResumeShow = () => (
  <div>
    <Hero />
    <Body />
    <TakeIt />
  </div>
);
