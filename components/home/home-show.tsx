'use client';

import { AnimatePresence, motion, useInView } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Download, Mail } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { AttentionField } from '@/components/home/attention-field';
import { Avatar } from '@/components/home/avatar';
import { CollectionCard, LocationCard } from '@/components/home/bento-cards';
import { PlaylistCard } from '@/components/home/playlist-card';
import { useMotionOk } from '@/components/mdx/kit';
import { ProjectArt } from '@/components/projects/art';
import { Fan, Outro } from '@/components/projects/projects-index';
import { BLEED, EASE, INNER, Rise, useCount } from '@/components/ui/bold';
import { profile } from '@/content/profile';
import { city, shortOrg, shortTitle } from '@/lib/experience';
import type { Project } from '@/lib/types';
import { cn } from '@/lib/utils';

const ACCENT = '#E8600F';

/* ── Hero: a giant line whose last word is sampled like a next token ── */

const WORDS: { w: string; probe: [string, number][] }[] = [
  { w: 'ships.', probe: [['ships', 0.87], ['scales', 0.09], ['demos', 0.04]] },
  { w: 'scales.', probe: [['scales', 0.81], ['ships', 0.12], ['stalls', 0.07]] },
  { w: 'works.', probe: [['works', 0.78], ['ships', 0.15], ['guesses', 0.07]] }
];
const GLYPHS = 'abcdefghijklmnopqrstuvwxyz';

/** Letters flicker through random glyphs and lock in from left to right. */
const useScramble = (target: string, ok: boolean) => {
  const [text, setText] = useState(target);
  useEffect(() => {
    if (!ok) {
      setText(target);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const locked = Math.floor((t - t0) / 55);
      setText(
        target
          .split('')
          .map((c, i) => (i < locked || c === '.' ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join('')
      );
      if (locked < target.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ok]);
  return text;
};

const Probe = ({ k }: { k: number }) => {
  const word = WORDS[k];
  return (
    <div className="w-full max-w-[360px] rounded-[22px] bg-card p-5 lg:w-[360px] shadow-[0_30px_60px_-30px_rgba(17,17,17,0.35)] ring-1 ring-black/[0.05]">
      <div className="flex items-center justify-between gap-4 font-mono text-[11px] text-subtle">
        <span>next token</span>
        <span>temperature 0.7</span>
      </div>
      <p className="mt-3 text-[15px] text-muted">
        I build AI that <span className="rounded bg-accent/10 px-1 font-medium text-accent">___</span>
      </p>
      <ul className="mt-4 space-y-2.5">
        {word.probe.map(([t, p], i) => (
          <li key={t} className="grid grid-cols-[64px_1fr_40px] items-center gap-3 text-[13px]">
            <span className={cn('font-medium', i === 0 ? 'text-fg' : 'text-subtle')}>{t}</span>
            <span className="h-2 overflow-hidden rounded-full bg-black/[0.06]">
              <motion.span
                className="block h-full rounded-full"
                style={{ background: i === 0 ? ACCENT : 'rgba(17,17,17,0.25)' }}
                initial={false}
                animate={{ width: `${p * 100}%` }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
            </span>
            <span className="text-right font-mono text-[12px] text-subtle">{p.toFixed(2)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const Hero = () => {
  const { ok } = useMotionOk();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [k, setK] = useState(0);
  useEffect(() => {
    if (!ok || !inView) return;
    const id = setTimeout(() => setK((v) => (v + 1) % WORDS.length), 3800);
    return () => clearTimeout(id);
  }, [ok, inView, k]);
  const word = useScramble(WORDS[k].w, ok);

  return (
    <section ref={ref} className={BLEED} aria-labelledby="hero-title">
      <div className={INNER}>
        <div
          className="flex flex-wrap items-center gap-x-4 gap-y-3 text-[clamp(1.35rem,2.6vw,2.1rem)] font-semibold tracking-[-0.035em]"
          style={{ animation: `pj-fade 0.8s ${EASE} both` }}
        >
          <span>
            Hi, I&apos;m <Avatar className="mx-1" /> Yashwardhan.
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-[13px] font-medium tracking-normal shadow-chip">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping-soft absolute inset-0 rounded-full bg-success" />
              <span className="relative h-2 w-2 rounded-full bg-success" />
            </span>
            {profile.availability} · {profile.location}
          </span>
        </div>

        <h1
          id="hero-title"
          aria-label="I build AI that ships."
          className="mt-6 text-[clamp(3.6rem,13.4vw,12.5rem)] font-semibold leading-[0.84] tracking-[-0.065em] sm:mt-8"
        >
          <Rise delay={0.08}>
            <span aria-hidden>I build AI</span>
          </Rise>
          <Rise delay={0.2}>
            <span aria-hidden>
              that <span className="text-accent">{word}</span>
            </span>
          </Rise>
        </h1>

        <div className="mt-12 grid gap-10 lg:mt-14 lg:grid-cols-[1fr_auto] lg:items-end">
          <div style={{ animation: `pj-fade 1s ${EASE} both`, animationDelay: '0.45s' }}>
            <p className="max-w-xl text-[18px] leading-relaxed text-muted sm:text-[21px]">
              AI engineer studying CS at NTU. Most recently ML at Panasonic Research, and co-founding{' '}
              {profile.venture?.name}. I like systems that are measurable, fast and honest about what they
              don&apos;t know.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={profile.resumeUrl} className="btn-primary focus-ring">
                <Download className="h-4 w-4" aria-hidden /> Download résumé
              </a>
              <Link href="/about" className="btn-secondary focus-ring">
                More about me <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div style={{ animation: `pj-fade 1s ${EASE} both`, animationDelay: '0.6s' }}>
            <Probe k={k} />
          </div>
        </div>
      </div>
    </section>
  );
};

/* ── Ticker ───────────────────────────────────────────────────────────── */

const Spark = () => (
  <svg viewBox="0 0 24 24" className="h-[0.55em] w-[0.55em] shrink-0 animate-[spin_8s_linear_infinite] text-accent" aria-hidden>
    <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="currentColor" />
  </svg>
);

const TICKER = [
  'ML Intern at Panasonic Research',
  `Co-founding ${profile.venture?.name ?? 'a startup'}`,
  'Computer Science at NTU',
  '1st at the Singapore-India Hackathon 2026',
  'Based in Singapore'
];

const Ticker = () => {
  const row = (c: number) =>
    TICKER.map((t, i) => (
      <span key={`${c}${i}`} className="flex shrink-0 items-center gap-[0.4em] pr-[0.4em]">
        <span className={cn(i % 2 && 'text-transparent [-webkit-text-stroke:1.5px_hsl(var(--fg))]')}>{t}</span>
        <Spark />
      </span>
    ));
  return (
    <div aria-hidden className={cn(BLEED, 'mt-20 overflow-hidden border-y border-black/10 py-5 sm:mt-28 sm:py-7')}>
      <div
        className="flex w-max text-[clamp(2.2rem,5.6vw,4.75rem)] font-semibold leading-none tracking-[-0.045em]"
        style={{ animation: 'pj-marquee 60s linear infinite' }}
      >
        {row(0)}
        {row(1)}
      </div>
    </div>
  );
};

/* ── The short version: numbers over a field of dots that follow the cursor ── */

const DotField = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { ok, mounted } = useMotionOk();
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !mounted) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const GAP = 24;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (t: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;
      ctx.clearRect(0, 0, w, h);
      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          const d = Math.hypot(x - pointer.x, y - pointer.y);
          const near = Math.max(0, 1 - d / 190);
          const wave = ok ? (Math.sin(x * 0.012 + y * 0.008 - t * 0.0012) + 1) / 2 : 0.4;
          const r = 0.9 + near * 2.6 + wave * 0.5;
          ctx.fillStyle = near > 0.02 ? `rgba(232,96,15,${0.25 + near * 0.75})` : `rgba(255,255,255,${0.07 + wave * 0.1})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (ok && visible) raf = requestAnimationFrame(draw);
    };
    size();
    draw(0);
    const ro = new ResizeObserver(() => {
      size();
      if (!ok) draw(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && ok) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    const host = canvas.parentElement;
    const move = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - b.left;
      pointer.ty = e.clientY - b.top;
      if (!ok) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
        draw(0);
      }
    };
    const leave = () => {
      pointer.tx = -9999;
      pointer.ty = -9999;
      if (!ok) {
        pointer.x = pointer.y = -9999;
        draw(0);
      }
    };
    host?.addEventListener('pointermove', move);
    host?.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host?.removeEventListener('pointermove', move);
      host?.removeEventListener('pointerleave', leave);
    };
  }, [ok, mounted]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
};

const BigStat = ({ to, text, label, delay = 0 }: { to?: number; text?: string; label: string; delay?: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const v = useCount(to ?? 0, seen, 1.6 + delay);
  return (
    <div ref={ref} className="border-t border-white/15 pt-5">
      <p className="text-[clamp(4rem,10vw,9rem)] font-semibold leading-[0.82] tracking-[-0.07em]">
        <span aria-hidden>{text ?? v}</span>
        <span className="sr-only">{text ?? to}</span>
      </p>
      <p className="mt-4 max-w-[220px] text-[14px] leading-snug text-white/60">{label}</p>
    </div>
  );
};

const ShortVersion = ({ count }: { count: number }) => {
  const internships = profile.timeline.filter((t) => !t.education).length;
  return (
    <section className={cn(BLEED, 'mt-24 sm:mt-32')} aria-labelledby="short-version">
      <div className="relative overflow-hidden rounded-[28px] bg-[#121212] text-white sm:rounded-[40px]">
        <DotField />
        <div className={cn(INNER, 'relative py-16 sm:py-24')}>
          <h2
            id="short-version"
            className="text-[clamp(2.9rem,8.5vw,7.5rem)] font-semibold leading-[0.86] tracking-[-0.06em]"
          >
            The short
            <br />
            version<span className="text-accent">.</span>
          </h2>
          <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-12 sm:mt-20 lg:grid-cols-4">
            <BigStat to={internships} label="internships, from chip benchmarks to production LLMs" />
            <BigStat to={count} label="projects written up as full case studies" delay={0.2} />
            <BigStat text="1st" label="place at the Singapore-India Hackathon 2026" />
            <BigStat to={profile.leadership.length} label="leadership roles at NTU" delay={0.4} />
          </div>
        </div>
      </div>
    </section>
  );
};

/* ── Where I've worked: a sticky year that rolls as the roles go by ── */

const ONE_LINE: Record<string, string> = {
  'Panasonic Research': 'Time series foundation models for driver assistance, and classifiers for seven semiconductor bonding defects.',
  SBF: 'Copilot Studio assistants on a RAG pipeline used across internal teams, plus workflow automation with live telemetry.',
  'Gigin.ai': 'Hardened a document integrity ML pipeline and calibrated its ensemble thresholds for a production rollout.',
  'Proplens AI': 'Shipped a production LLM chatbot with confidence gating, human hand off and knowledge graph grounding.',
  STMicroelectronics: 'INT8 and FP16 quantisation of transformers, with a benchmark harness that made latency numbers trustworthy.',
  NTU: 'Computer Science with a Minor in Business. Machine learning, systems and a lot of side projects.'
};

const Experience = () => {
  const items = profile.timeline;
  const [active, setActive] = useState(0);
  const year = items[active].start.split(' ').pop();
  return (
    <section className={cn(BLEED, 'mt-28 sm:mt-36')} aria-labelledby="worked">
      <div className={INNER}>
        <h2 id="worked" className="text-[clamp(2.9rem,8.5vw,7.5rem)] font-semibold leading-[0.86] tracking-[-0.06em]">
          Where I&apos;ve
          <br />
          worked<span className="text-accent">.</span>
        </h2>
        <div className="mt-10 grid gap-10 lg:mt-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="hidden lg:block">
            <div className="sticky top-[22vh]">
              <div className="relative h-[clamp(7rem,14vw,13rem)] overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={year}
                    initial={{ y: '100%' }}
                    animate={{ y: '0%' }}
                    exit={{ y: '-100%' }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[clamp(7rem,14vw,13rem)] font-semibold leading-[0.9] tracking-[-0.07em] text-accent"
                  >
                    {year}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="mt-8 flex gap-1.5">
                {items.map((it, i) => (
                  <span
                    key={it.org}
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-500',
                      i === active ? 'w-10 bg-fg' : 'w-4 bg-black/15'
                    )}
                  />
                ))}
              </div>
              <p className="mt-4 text-[14px] text-muted">
                {String(active + 1).padStart(2, '0')} of {String(items.length).padStart(2, '0')} · {shortOrg(items[active])}
              </p>
            </div>
          </div>
          <ol>
            {items.map((it, i) => (
              <Role key={it.org} i={i} active={active === i} onActive={setActive}>
                <p className="font-mono text-[12px] text-subtle sm:text-[13px]">
                  {it.start} to {it.end} · {city(it)}
                </p>
                <h3 className="mt-3 text-[clamp(2.1rem,4.6vw,4rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
                  {shortOrg(it)}
                </h3>
                <p className="mt-2 text-[17px] font-medium sm:text-[19px]">{shortTitle(it)}</p>
                <p className="mt-3 max-w-[34rem] text-[15px] leading-relaxed text-muted sm:text-[16px]">
                  {ONE_LINE[shortOrg(it)] ?? it.bullets[0]}
                </p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {it.tags.slice(0, 4).map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
                </ul>
              </Role>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

const Role = ({
  i,
  active,
  onActive,
  children
}: {
  i: number;
  active: boolean;
  onActive: (i: number) => void;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLLIElement>(null);
  const inMiddle = useInView(ref, { margin: '-45% 0px -50% 0px' });
  useEffect(() => {
    if (inMiddle) onActive(i);
  }, [inMiddle, i, onActive]);
  return (
    <li
      ref={ref}
      className={cn(
        'border-t border-black/10 py-9 transition-opacity duration-500 sm:py-12 lg:min-h-[42vh]',
        active ? 'lg:opacity-100' : 'lg:opacity-30'
      )}
    >
      {children}
    </li>
  );
};

/* ── Now building ─────────────────────────────────────────────────────── */

const NowBuilding = () => {
  const v = profile.venture;
  if (!v) return null;
  return (
    <section className={cn(BLEED, 'mt-24 sm:mt-32')} aria-labelledby="now-building">
      <div
        className="group relative overflow-hidden rounded-[28px] text-white sm:rounded-[40px]"
        style={{ background: 'radial-gradient(120% 120% at 15% 10%, #FF6B93 0%, #FF2E63 45%, #C00047 100%)' }}
      >
        <div className={cn(INNER, 'grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr]')}>
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-medium">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> Now building · {v.role}
            </span>
            <h2
              id="now-building"
              className="mt-6 text-[clamp(3.2rem,9vw,8rem)] font-semibold leading-[0.84] tracking-[-0.065em]"
            >
              {v.name}
            </h2>
            <p className="mt-5 text-[clamp(1.4rem,2.6vw,2.2rem)] font-semibold leading-tight tracking-[-0.03em]">
              {v.tagline}
            </p>
            <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/80">
              A dating app for 18 to 25 year olds in Delhi NCR that ends in a booked table. One guaranteed match a week,
              and revenue only when real dates happen.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/projects/${v.slug}`}
                className="focus-ring inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[15px] font-semibold text-[#C00047] transition hover:scale-[1.03]"
              >
                Read the case study <ArrowUpRight className="h-4 w-4" />
              </Link>
              {v.pitchUrl && (
                <a
                  href={v.pitchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-3 text-[15px] font-semibold transition hover:bg-white/10"
                >
                  See the pitch <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="transition-transform duration-700 group-hover:-rotate-1 group-hover:scale-[1.02]" style={{ transitionTimingFunction: EASE }}>
              <ProjectArt
                slug="soft-launch"
                className="aspect-[400/260] w-full rounded-[22px] shadow-[0_40px_80px_-30px_rgba(60,0,20,0.7)] ring-1 ring-white/20"
              />
            </div>
            <p className="mt-3 text-center font-mono text-[11px] text-white/60">Illustrative · the loop from match to booked table</p>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ── A light look at the work ─────────────────────────────────────────── */

const WorkTeaser = ({ projects }: { projects: Project[] }) => (
  <section className={cn(BLEED, 'mt-28 sm:mt-36')} aria-labelledby="built">
    <div className={cn(INNER, 'grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]')}>
      <div>
        <h2 id="built" className="text-[clamp(2.9rem,7.5vw,6.5rem)] font-semibold leading-[0.86] tracking-[-0.06em]">
          Things I&apos;ve
          <br />
          built<span className="text-accent">.</span>
        </h2>
        <p className="mt-6 max-w-md text-[17px] leading-relaxed text-muted">
          {projects.length} case studies across ML systems, LLM tooling, trading infrastructure and products. Each one
          covers the problem, the constraints and the tradeoffs.
        </p>
        <Link href="/projects" className="btn-primary focus-ring group mt-7">
          See all projects <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>
      </div>
      <Fan projects={projects} />
    </div>
  </section>
);

/* ── Toolbox: four rows of skills drifting in opposite directions ─────── */

const GROUPS = profile.skillGroups ?? [];

const Toolbox = () => (
  <section className={cn(BLEED, 'mt-28 sm:mt-36')} aria-labelledby="toolbox">
    <div className={INNER}>
      <h2 id="toolbox" className="text-[clamp(2.9rem,8.5vw,7.5rem)] font-semibold leading-[0.86] tracking-[-0.06em]">
        Toolbox<span className="text-accent">.</span>
      </h2>
    </div>
    <ul className="sr-only">
      {GROUPS.map((g) => (
        <li key={g.category}>
          {g.category}: {g.items.join(', ')}
        </li>
      ))}
    </ul>
    <div aria-hidden className="mt-10 space-y-3 sm:space-y-4">
      {GROUPS.map((g, gi) => {
        const items = [...g.items, ...g.items];
        return (
          <div
            key={g.category}
            className="relative overflow-hidden border-t border-black/10 py-3 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] sm:py-4"
          >
            <div
              className="flex w-max gap-[0.6em] text-[clamp(1.7rem,4.2vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]"
              style={{
                animation: `pj-marquee ${38 + gi * 6}s linear infinite`,
                animationDirection: gi % 2 ? 'reverse' : 'normal'
              }}
            >
              {[...items, ...items].map((s, i) => (
                <span key={i} className="flex shrink-0 items-center gap-[0.6em]">
                  <span className={cn(i % 3 === 1 && 'text-accent', i % 3 === 2 && 'text-subtle')}>{s}</span>
                  <span className="h-[0.18em] w-[0.18em] rounded-full bg-black/20" />
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
    <div className={cn(INNER, 'mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[12px] text-subtle')}>
      {GROUPS.map((g) => (
        <span key={g.category}>{g.category}</span>
      ))}
    </div>
  </section>
);

/* ── Off the clock ────────────────────────────────────────────────────── */

const OffClock = () => (
  <section className={cn(BLEED, 'mt-28 sm:mt-36')} aria-labelledby="off-clock">
    <div className={INNER}>
      <h2 id="off-clock" className="text-[clamp(2.9rem,8.5vw,7.5rem)] font-semibold leading-[0.86] tracking-[-0.06em]">
        Off the
        <br />
        clock<span className="text-accent">.</span>
      </h2>
      <AttentionField className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <PlaylistCard wave={0} />
        <CollectionCard wave={1} />
        <LocationCard wave={2} />
      </AttentionField>
    </div>
  </section>
);

export const HomeShow = ({ projects }: { projects: Project[] }) => (
  <div>
    <Hero />
    <Ticker />
    <ShortVersion count={projects.length} />
    <Experience />
    <NowBuilding />
    <WorkTeaser projects={projects} />
    <Toolbox />
    <OffClock />
    <Outro>
      <div className="mt-10 flex flex-col gap-5 border-t border-black/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-[15px] text-muted">
          Open to ML and software engineering roles. Happy to chat about anything AI systems.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={`mailto:${profile.email}`} className="btn-primary focus-ring">
            <Mail className="h-4 w-4" aria-hidden /> Email me
          </a>
          <a href={profile.resumeUrl} className="btn-secondary focus-ring">
            <Download className="h-4 w-4" aria-hidden /> Résumé
          </a>
        </div>
      </div>
    </Outro>
  </div>
);
