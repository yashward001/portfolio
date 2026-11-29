'use client';

import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue
} from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode
} from 'react';
import { createPortal } from 'react-dom';

import { useMotionOk } from '@/components/mdx/kit';
import { ProjectArt, paletteFor } from '@/components/projects/art';
import type { Project } from '@/lib/types';
import { cn } from '@/lib/utils';

const BLEED = 'relative ml-[calc(50%_-_50vw_+_12px)] w-[calc(100vw_-_24px)]';
const INNER = 'mx-auto max-w-[1240px] px-1 sm:px-6 lg:px-10';
const EASE = 'cubic-bezier(0.22,1,0.36,1)';

/* ── Copy ─────────────────────────────────────────────────────────────── */

type Feature = { slug: string; kicker: string; hook: string; stat: string; statLabel: string; tags: string[] };

const FEATURED: Feature[] = [
  {
    slug: 'farmora',
    kicker: '1st place · Singapore-India Hackathon 2026',
    hook: 'Export orders, grown reliably. Crop plans that spread every order across farms, districts and weather, so buyers can count on the harvest.',
    stat: '1st',
    statLabel: 'of 20 teams in the Sustainability and Climate Action track',
    tags: ['Next.js', 'InsForge', 'Climate risk']
  },
  {
    slug: 'soft-launch',
    kicker: 'Co-founder · Dating app',
    hook: 'A dating app for 18 to 25 year olds that ends in a booked table, not another chat thread.',
    stat: '1',
    statLabel: 'guaranteed match a week, and revenue only when real dates happen',
    tags: ['React Native', 'Supabase', 'Realtime']
  },
  {
    slug: 'atlas-agentic-desktop-automation',
    kicker: 'Systems Architect · Agentic automation',
    hook: 'Gave an LLM the ability to operate a computer without letting it write a single line of code.',
    stat: '<5s',
    statLabel: 'from voice command to an executed workflow across apps, behind a human approval gate',
    tags: ['Gemini', 'Google ADK', 'Playwright']
  },
  {
    slug: 'shrinking-shor',
    kicker: 'NTU quantum project · Team of 4',
    hook: "Steered an AI coding agent through 38 verified attempts to shrink the circuit behind Shor's attack on Bitcoin's curve.",
    stat: '85%',
    statLabel: 'cheaper: 2,715 to 1,404 qubits and 3.94M to 1.13M Toffoli gates',
    tags: ['Rust', 'Claude Code', 'Reversible circuits']
  },
  {
    slug: 'nanoexchange-trading-platform',
    kicker: 'Systems Engineer · Trading infrastructure',
    hook: 'A deterministic limit order book and matching engine. Replay any command stream and get the same final state hash.',
    stat: 'C++20',
    statLabel: 'matching engine with binary event logs and replay verification',
    tags: ['C++20', 'CMake', 'CTest']
  }
];

const NAMES: Record<string, string> = {
  'swee-ai-software-assistant': 'SWEE AI',
  'enterprise-rag-platform': 'Enterprise RAG Platform'
};

const shortName = (p: Project) =>
  NAMES[p.slug] ?? p.title.split(':')[0].replace(/\s*\(.*?\)/g, '').trim();

const plain = (s: string) => s.replace(/\s*-\s*/g, ' ');

/* ── Small pieces ─────────────────────────────────────────────────────── */

const useCount = (to: number, go: boolean, dur = 1.4) => {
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
const Rise = ({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) => (
  <span className={cn('-mb-[0.1em] block overflow-hidden pb-[0.14em]', className)}>
    <span className="block" style={{ animation: `nx-rise 1.1s ${EASE} both`, animationDelay: `${delay}s` }}>
      {children}
    </span>
  </span>
);

/* ── Hero ─────────────────────────────────────────────────────────────── */

const FAN = [
  { x: -1, y: 34, r: -13 },
  { x: -0.5, y: 12, r: -6.5 },
  { x: 0, y: 0, r: 0 },
  { x: 0.5, y: 12, r: 6.5 },
  { x: 1, y: 34, r: 13 }
];

const Fan = ({ projects }: { projects: Project[] }) => {
  const { ok } = useMotionOk();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [10, -10]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-14, 14]), { stiffness: 120, damping: 18 });
  const onMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!ok) return;
    const b = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - b.left) / b.width) * 2 - 1);
    my.set(((e.clientY - b.top) / b.height) * 2 - 1);
  };
  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="group/fan relative mx-auto h-[190px] w-full max-w-[520px] [perspective:1100px] sm:h-[250px]"
    >
      <motion.div style={ok ? { rotateX: rx, rotateY: ry } : undefined} className="absolute inset-0 [transform-style:preserve-3d]">
        {FEATURED.map((f, i) => {
          const project = projects.find((p) => p.slug === f.slug);
          if (!project) return null;
          const pos = FAN[i];
          return (
            <Link
              key={f.slug}
              href={`/projects/${f.slug}`}
              aria-label={`${shortName(project)} case study`}
              className="focus-ring absolute left-1/2 top-[18%] w-[42%] rounded-[14px] transition-[transform] duration-500 [--s:1] group-hover/fan:[--s:1.32] sm:rounded-[18px]"
              style={{
                transform: `translate(calc(-50% + ${pos.x} * 62% * var(--s)), ${pos.y}px) rotate(calc(${pos.r}deg * var(--s)))`,
                zIndex: i === 2 ? 5 : 4 - Math.abs(i - 2),
                transitionTimingFunction: EASE
              } as CSSProperties}
            >
              <span
                className="block transition-transform duration-300 hover:-translate-y-4 hover:scale-[1.06]"
                style={{ animation: `pj-deal 1s ${EASE} both`, animationDelay: `${0.45 + i * 0.09}s` }}
              >
                <ProjectArt
                  slug={f.slug}
                  className="aspect-[400/260] w-full rounded-[14px] shadow-[0_24px_50px_-18px_rgba(0,0,0,0.55)] ring-1 ring-black/10 sm:rounded-[18px]"
                />
              </span>
            </Link>
          );
        })}
      </motion.div>
    </div>
  );
};

const Stat = ({ to, label, suffix = '', text }: { to?: number; label: string; suffix?: string; text?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const v = useCount(to ?? 0, seen);
  return (
    <div ref={ref} className="border-t border-black/15 pt-4">
      <p className="text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-none tracking-[-0.05em]">
        <span aria-hidden>{text ?? `${v}${suffix}`}</span>
        <span className="sr-only">{text ?? `${to}${suffix}`}</span>
      </p>
      <p className="mt-2 max-w-[180px] text-[13px] leading-snug text-muted">{label}</p>
    </div>
  );
};

const Hero = ({ projects }: { projects: Project[] }) => {
  const tech = useMemo(() => new Set(projects.flatMap((p) => p.stack)).size, [projects]);
  const years = projects.map((p) => new Date(p.date).getFullYear());
  const span = `${Math.min(...years)} to ${Math.max(...years)}`;
  return (
    <section className={BLEED}>
      <div className={INNER}>
        <div className="flex flex-wrap items-center gap-2 text-[13px]" style={{ animation: `pj-fade 0.8s ${EASE} both` }}>
          <span className="card-label">Projects</span>
          <span className="rounded-full bg-card px-3 py-1.5 text-muted shadow-chip">
            {projects.length} case studies · {span}
          </span>
        </div>

        <div className="relative mt-6 sm:mt-8">
          <h1 className="text-[clamp(3.6rem,13.2vw,12.25rem)] font-semibold leading-[0.84] tracking-[-0.065em]">
            <Rise delay={0.05}>Things I&apos;ve</Rise>
            <Rise delay={0.18}>
              built<span className="text-accent">.</span>
            </Rise>
          </h1>
          <div className="mt-6 xl:absolute xl:bottom-[-4%] xl:right-0 xl:mt-0 xl:w-[50%]">
            <Fan projects={projects} />
          </div>
        </div>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[1fr_1.35fr] lg:items-end">
          <p
            className="max-w-md text-[17px] leading-relaxed text-muted sm:text-[19px]"
            style={{ animation: `pj-fade 1s ${EASE} both`, animationDelay: '0.5s' }}
          >
            ML systems, LLM tooling, trading infrastructure and full stack products.
            Each case study covers the problem, the constraints, the architecture and the tradeoffs.
          </p>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            <Stat to={projects.length} label="case studies, start to finish" />
            <Stat to={FEATURED.length} label="flagship builds, each in its own brand" />
            <Stat to={tech} label="tools and languages across the stack" />
            <Stat text="1st" label="place at the Singapore-India Hackathon 2026" />
          </div>
        </div>
      </div>
    </section>
  );
};

/* ── Marquee of every project ─────────────────────────────────────────── */

const Marquee = ({ projects }: { projects: Project[] }) => {
  const row = (copy: number) =>
    projects.map((p, i) => (
      <span key={`${copy}${p.slug}`} className="flex shrink-0 items-center gap-[0.35em] pr-[0.35em]">
        <span
          className={cn(i % 2 && 'text-transparent [-webkit-text-stroke:1.5px_hsl(var(--fg))]')}
        >
          {shortName(p)}
        </span>
        <ProjectArt slug={p.slug} play={false} className="h-[0.62em] w-[0.95em] shrink-0 rounded-[0.14em]" />
      </span>
    ));
  return (
    <div
      aria-hidden
      className={cn(BLEED, 'mt-20 overflow-hidden border-y border-black/10 py-5 sm:mt-28 sm:py-7')}
    >
      <div
        className="flex w-max text-[clamp(2.4rem,6.5vw,5.5rem)] font-semibold leading-none tracking-[-0.045em] hover:[animation-play-state:paused]"
        style={{ animation: 'pj-marquee 70s linear infinite' }}
      >
        {row(0)}
        {row(1)}
      </div>
    </div>
  );
};

/* ── Selected work: stacked, sticky showcase cards ───────────────────── */

const Preview = ({ f, ok }: { f: Feature; ok: boolean }) => {
  const p = paletteFor(f.slug);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [6, -6]), { stiffness: 140, damping: 20 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-8, 8]), { stiffness: 140, damping: 20 });
  const vid = useRef<HTMLVideoElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { amount: 0.3 });
  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (ok && inView) v.play().catch(() => {});
    else v.pause();
  }, [ok, inView]);

  return (
    <div
      ref={wrap}
      className="relative flex h-full items-center justify-center [perspective:1200px]"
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
    >
      <motion.div
        style={ok ? { rotateX: rx, rotateY: ry } : undefined}
        className="relative w-full overflow-hidden rounded-[18px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] ring-1 sm:rounded-[22px]"
      >
        <div
          className="flex items-center gap-1.5 px-3.5 py-2.5 sm:px-4 sm:py-3"
          style={{ background: p.dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', color: p.ink }}
        >
          {[0, 1, 2].map((k) => (
            <span key={k} className="h-2 w-2 rounded-full sm:h-2.5 sm:w-2.5" style={{ background: p.ink, opacity: 0.25 }} />
          ))}
          <span className="ml-3 truncate font-mono text-[10px] opacity-60 sm:text-[11px]">
            {f.slug === 'farmora' ? 'Recorded from the live demo · sample data' : 'Illustrative · how it works'}
          </span>
        </div>
        {f.slug === 'farmora' ? (
          <div className="relative aspect-[400/260] w-full bg-[#06110c]">
            <video
              ref={vid}
              src="/projects/farmora/compass.mp4"
              poster="/projects/farmora/compass.jpg"
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Farmora Compass demo recording"
              className="absolute inset-0 h-full w-full object-cover object-left-top"
            />
          </div>
        ) : (
          <ProjectArt slug={f.slug} className="aspect-[400/260] w-full" />
        )}
      </motion.div>
    </div>
  );
};

const StackCard = ({
  f,
  project,
  i,
  n,
  progress,
  ok
}: {
  f: Feature;
  project: Project;
  i: number;
  n: number;
  progress: MotionValue<number>;
  ok: boolean;
}) => {
  const p = paletteFor(f.slug);
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - 1 - i) * 0.04]);
  const shade = useTransform(progress, [i / n, 1], [0, (n - 1 - i) * 0.09]);
  return (
    <div
      className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center"
      style={{ '--off': `${i * 26}px` } as CSSProperties}
    >
      <motion.article
        style={ok ? { scale } : undefined}
        className="group relative w-full origin-top overflow-hidden rounded-[26px] lg:mt-[var(--off)] lg:h-[min(80vh,680px)] lg:rounded-[36px]"
      >
        <div className="grid h-full grid-cols-1 lg:grid-cols-[1fr_1.12fr]" style={{ background: p.bg, color: p.ink }}>
          <div className="flex min-w-0 flex-col p-6 sm:p-10 lg:p-12">
            <div className="flex items-center justify-between gap-4 text-[12px] sm:text-[13px]">
              <span className="shrink-0 whitespace-nowrap font-mono opacity-60">
                {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
              </span>
              <span
                className="truncate rounded-full px-3 py-1 font-medium"
                style={{ background: p.dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.07)' }}
              >
                {f.kicker}
              </span>
            </div>
            <h3
              className={cn(
                'mt-8 break-words font-semibold leading-[0.88] tracking-[-0.055em] lg:mt-10',
                shortName(project).length > 10
                  ? 'text-[clamp(2.4rem,4.6vw,4.4rem)]'
                  : 'text-[clamp(2.7rem,6.4vw,5.6rem)]'
              )}
            >
              <Link href={`/projects/${f.slug}`} className="focus-ring rounded-xl after:absolute after:inset-0">
                {shortName(project)}
              </Link>
            </h3>
            <p className="mt-5 max-w-[30rem] text-[15px] leading-relaxed opacity-80 sm:text-[17px]">{f.hook}</p>
            <ul className="mt-5 flex flex-wrap gap-1.5">
              {f.tags.map((t) => (
                <li
                  key={t}
                  className="rounded-full px-2.5 py-1 text-[12px]"
                  style={{ border: `1px solid ${p.dark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.15)'}` }}
                >
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap items-end justify-between gap-6 lg:mt-auto">
              <div>
                <p
                  className="text-[clamp(3.2rem,6.5vw,5.75rem)] font-semibold leading-[0.85] tracking-[-0.06em]"
                  style={{ color: f.slug === 'soft-launch' ? '#FFFFFF' : p.accent }}
                >
                  {f.stat}
                </p>
                <p className="mt-2 max-w-[260px] text-[13px] leading-snug opacity-75">{f.statLabel}</p>
              </div>
              <span
                className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-[14px] font-semibold transition-transform duration-300 group-hover:scale-105"
                style={{ background: p.ink, color: p.bg }}
              >
                Open case study
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
              </span>
            </div>
          </div>
          <div className="relative z-10 min-w-0 px-4 pb-5 sm:px-8 sm:pb-8 lg:py-10 lg:pl-0 lg:pr-10">
            <Preview f={f} ok={ok} />
          </div>
        </div>
        {ok && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 z-20 bg-black"
            style={{ opacity: shade }}
          />
        )}
      </motion.article>
    </div>
  );
};

const Showcase = ({ projects }: { projects: Project[] }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { ok } = useMotionOk();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const items = FEATURED.map((f) => ({ f, project: projects.find((p) => p.slug === f.slug) })).filter(
    (x): x is { f: Feature; project: Project } => Boolean(x.project)
  );
  return (
    <section className={cn(BLEED, 'mt-24 sm:mt-32')} aria-labelledby="selected-work">
      <div className={INNER}>
        <div className="flex items-end justify-between gap-6 border-b border-black/10 pb-6">
          <h2
            id="selected-work"
            className="text-[clamp(2.9rem,8.5vw,7.5rem)] font-semibold leading-[0.86] tracking-[-0.06em]"
          >
            Selected
            <br />
            work<span className="text-accent">.</span>
          </h2>
          <p className="max-w-[220px] pb-2 text-right text-[13px] leading-snug text-muted">
            Five builds with their own brand, motion and story. Scroll through them.
          </p>
        </div>
        <div ref={ref} className="mt-8 space-y-6 lg:mt-0 lg:space-y-0">
          {items.map(({ f, project }, i) => (
            <StackCard key={f.slug} f={f} project={project} i={i} n={items.length} progress={scrollYProgress} ok={ok} />
          ))}
        </div>
      </div>
    </section>
  );
};

/* ── The full index: filterable rows with a cursor following preview ── */

type SortBy = 'recent' | 'impact';

const FloatingPreview = ({
  slug,
  x,
  y,
  ok
}: {
  slug: string | null;
  x: MotionValue<number>;
  y: MotionValue<number>;
  ok: boolean;
}) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[60] w-[340px]"
      style={{ x, y }}
    >
      <AnimatePresence>
        {slug && (
          <motion.div
            key="frame"
            initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.6, rotate: 6 }}
            transition={ok ? { type: 'spring', stiffness: 320, damping: 26 } : { duration: 0 }}
            className="relative aspect-[400/260] w-full overflow-hidden rounded-[20px] shadow-[0_40px_80px_-24px_rgba(0,0,0,0.55)]"
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={slug}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: ok ? 0.35 : 0 }}
                className="absolute inset-0"
              >
                <ProjectArt slug={slug} className="h-full w-full" />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body
  );
};

const Row = ({
  project,
  index,
  onEnter
}: {
  project: Project;
  index: number;
  onEnter: (slug: string | null) => void;
}) => {
  const p = paletteFor(project.slug);
  const year = new Date(project.date).getFullYear();
  return (
    <Link
      href={`/projects/${project.slug}`}
      onMouseEnter={() => onEnter(project.slug)}
      onFocus={() => onEnter(null)}
      className="focus-ring group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 overflow-hidden border-t border-black/10 px-2 py-5 sm:grid-cols-[44px_minmax(0,1fr)_auto] sm:gap-6 sm:px-4 sm:py-6 md:grid-cols-[52px_minmax(0,1fr)_minmax(0,220px)_52px_auto]"
      style={{ '--pj-bg': p.bg, '--pj-ink': p.ink } as CSSProperties}
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-bottom scale-y-0 bg-[color:var(--pj-bg)] transition-transform duration-500 group-hover:scale-y-100"
        style={{ transitionTimingFunction: EASE }}
      />
      <span className="relative hidden font-mono text-[12px] text-subtle transition-colors duration-300 group-hover:text-[color:var(--pj-ink)] group-hover:opacity-60 sm:block">
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className="relative flex min-w-0 items-center gap-4">
        <ProjectArt
          slug={project.slug}
          className="aspect-[400/260] w-[92px] shrink-0 rounded-[10px] sm:w-[120px] [@media(hover:hover)]:hidden"
        />
        <span className="min-w-0">
          <span
            className="block text-[clamp(1.35rem,3.4vw,2.75rem)] font-semibold leading-[1.02] tracking-[-0.04em] transition-[transform,color] duration-500 group-hover:translate-x-3 group-hover:text-[color:var(--pj-ink)]"
            style={{ transitionTimingFunction: EASE }}
          >
            {shortName(project)}
          </span>
          <span className="mt-1.5 block truncate text-[13px] text-muted transition-colors duration-300 group-hover:text-[color:var(--pj-ink)] group-hover:opacity-70 md:hidden">
            {plain(project.role)} · {year}
          </span>
        </span>
      </span>
      <span className="relative hidden truncate text-[14px] text-muted transition-colors duration-300 group-hover:text-[color:var(--pj-ink)] group-hover:opacity-75 md:block">
        {plain(project.role)}
      </span>
      <span className="relative hidden font-mono text-[13px] text-muted transition-colors duration-300 group-hover:text-[color:var(--pj-ink)] group-hover:opacity-75 md:block">
        {year}
      </span>
      <span className="relative grid h-10 w-10 place-items-center rounded-full border border-black/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-[color:var(--pj-ink)] group-hover:text-[color:var(--pj-bg)] sm:h-12 sm:w-12">
        <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
      </span>
    </Link>
  );
};

const Archive = ({ projects }: { projects: Project[] }) => {
  const [tag, setTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortBy>('recent');
  const [hover, setHover] = useState<string | null>(null);
  const [canHover, setCanHover] = useState(false);
  const { ok } = useMotionOk();

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const set = () => setCanHover(mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 260, damping: 30, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 260, damping: 30, mass: 0.6 });

  const onMove = (e: ReactMouseEvent) => {
    const w = 340;
    const right = e.clientX + 36 + w < window.innerWidth;
    const x = right ? e.clientX + 36 : e.clientX - 36 - w;
    const y = Math.min(window.innerHeight - 240, Math.max(16, e.clientY - 110));
    if (!hover) {
      px.jump(x);
      py.jump(y);
      sx.jump(x);
      sy.jump(y);
    } else {
      px.set(x);
      py.set(y);
    }
  };

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return [...counts.entries()]
      .filter(([, n]) => n > 1)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([t]) => t);
  }, [projects]);

  const visible = useMemo(() => {
    const base = tag ? projects.filter((p) => p.tags.includes(tag)) : projects;
    return [...base].sort((a, b) =>
      sortBy === 'impact' ? b.sortImpact - a.sortImpact : new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [projects, tag, sortBy]);

  const pill = (active: boolean) =>
    cn(
      'focus-ring whitespace-nowrap rounded-full px-4 py-2 text-[14px] transition',
      active ? 'bg-fg text-white' : 'bg-card text-muted shadow-chip hover:text-fg'
    );

  return (
    <section className={cn(BLEED, 'mt-28 sm:mt-36')} aria-labelledby="every-project">
      <div className={INNER}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2
            id="every-project"
            className="text-[clamp(2.9rem,8.5vw,7.5rem)] font-semibold leading-[0.86] tracking-[-0.06em]"
          >
            Every
            <br />
            project<span className="text-accent">.</span>
          </h2>
          <p className="pb-2 font-mono text-[13px] text-subtle">({String(visible.length).padStart(2, '0')})</p>
        </div>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={tag === null} onClick={() => setTag(null)} className={pill(tag === null)}>
              All
            </button>
            {tags.map((t) => (
              <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(t)} className={pill(tag === t)}>
                {t}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Sort" className="flex shrink-0 self-start rounded-full bg-card p-1 shadow-chip">
            {(['recent', 'impact'] as SortBy[]).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={sortBy === s}
                onClick={() => setSortBy(s)}
                className={cn(
                  'focus-ring rounded-full px-3.5 py-1.5 text-[14px] capitalize transition',
                  sortBy === s ? 'bg-fg font-medium text-white' : 'text-muted hover:text-fg'
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {visible.length} projects shown
        </p>

        <motion.ul
          layout={ok}
          className="mt-8 border-b border-black/10"
          onMouseMove={canHover ? onMove : undefined}
          onMouseLeave={() => setHover(null)}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project, i) => (
              <motion.li
                key={project.slug}
                layout={ok}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: ok ? 0.3 : 0 }}
              >
                <Row project={project} index={i} onEnter={(s) => canHover && setHover(s)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
      {canHover && <FloatingPreview slug={hover} x={sx} y={sy} ok={ok} />}
    </section>
  );
};

/* ── Outro ────────────────────────────────────────────────────────────── */

const Outro = () => (
  <section className={cn(BLEED, 'mt-28 sm:mt-40')}>
    <div className={INNER}>
      <Link href="/contact" className="focus-ring group block rounded-[28px]">
        <p className="text-[13px] text-muted">Got an idea worth building?</p>
        <p className="mt-4 text-[clamp(3.2rem,11vw,10rem)] font-semibold leading-[0.86] tracking-[-0.065em]">
          Let&apos;s talk
          <span className="ml-[0.12em] inline-grid h-[0.78em] w-[0.78em] translate-y-[0.06em] place-items-center rounded-full bg-accent align-baseline text-white transition-transform duration-500 group-hover:-rotate-45 group-hover:scale-110">
            <ArrowRight className="h-[0.44em] w-[0.44em]" strokeWidth={2.4} />
          </span>
        </p>
      </Link>
    </div>
  </section>
);

export const ProjectsIndex = ({ projects }: { projects: Project[] }) => (
  <div>
    <Hero projects={projects} />
    <Marquee projects={projects} />
    <Showcase projects={projects} />
    <Archive projects={projects} />
    <Outro />
  </div>
);
