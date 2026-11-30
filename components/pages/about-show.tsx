'use client';

import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Plus, Trophy } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';

import { AttentionField } from '@/components/home/attention-field';
import { CollectionCard, LocationCard } from '@/components/home/bento-cards';
import { PlaylistCard } from '@/components/home/playlist-card';
import { useMotionOk } from '@/components/mdx/kit';
import { Outro } from '@/components/projects/projects-index';
import { BLEED, EASE, INNER, Rise } from '@/components/ui/bold';
import { profile } from '@/content/profile';
import { city, shortOrg, shortTitle } from '@/lib/experience';
import { cn } from '@/lib/utils';

const H2 = 'text-[clamp(2.9rem,8.5vw,7.5rem)] font-semibold leading-[0.86] tracking-[-0.06em]';

const Dot = () => <span className="text-accent">.</span>;

/* ── Hero ─────────────────────────────────────────────────────────────── */

const FACTS = [
  { label: 'Based in', value: profile.location },
  { label: 'Studying', value: 'Computer Science, NTU' },
  { label: 'Graduating', value: 'Aug 2027' },
  { label: 'Focus', value: 'ML systems · Agentic AI · Full stack' }
];

const Hero = () => (
  <section className={BLEED}>
    <div className={INNER}>
      <div className="flex flex-wrap items-center gap-2 text-[13px]" style={{ animation: `pj-fade 0.8s ${EASE} both` }}>
        <span className="card-label">About</span>
        <span className="rounded-full bg-card px-3 py-1.5 text-muted shadow-chip">AI engineer · NTU Singapore</span>
      </div>
      <h1 className="mt-6 text-[clamp(2.6rem,9.2vw,8.6rem)] font-semibold leading-[0.88] tracking-[-0.06em] sm:mt-8">
        <Rise delay={0.05}>Engineering with</Rise>
        <Rise delay={0.18}>
          <span className="text-accent">product taste.</span>
        </Rise>
      </h1>
      <p
        className="mt-10 max-w-3xl text-[clamp(1.15rem,2vw,1.6rem)] leading-[1.45] tracking-[-0.01em] text-fg/80"
        style={{ animation: `pj-fade 1s ${EASE} both`, animationDelay: '0.45s' }}
      >
        I&apos;m a Computer Science student at NTU Singapore who likes hard system constraints and user facing polish in
        the same product. Most of my work sits where applied ML and LLM systems meet full stack product engineering.
      </p>
      <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
        {FACTS.map((f, i) => (
          <div
            key={f.label}
            className="border-t border-black/15 pt-4"
            style={{ animation: `pj-fade 0.9s ${EASE} both`, animationDelay: `${0.55 + i * 0.08}s` }}
          >
            <dt className="font-mono text-[12px] text-subtle">{f.label}</dt>
            <dd className="mt-2 text-[clamp(1.2rem,2.1vw,1.75rem)] font-semibold leading-tight tracking-[-0.03em]">
              {f.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

/* ── How I work: titles fill with ink as they scroll through ─────────── */

const PRINCIPLES = [
  {
    t: 'Own it end to end.',
    d: 'Define the problem boundary, make the architecture calls, ship it, then measure what it actually does.'
  },
  {
    t: 'Constraints and polish, together.',
    d: 'Hard limits on latency, memory and cost belong in the same build as an interface that feels intentional.'
  },
  {
    t: 'Measure, then claim.',
    d: 'Fixed seeds, held out eval sets and numbers that survive a rerun, before anything goes in a slide.'
  }
];

const Principle = ({ i, t, d }: { i: number; t: string; d: string }) => {
  const ref = useRef<HTMLLIElement>(null);
  const { ok } = useMotionOk();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'start 35%'] });
  const pos = useTransform(scrollYProgress, [0, 1], ['100%', '0%']);
  return (
    <li ref={ref} className="grid gap-4 border-t border-black/10 py-10 sm:py-14 lg:grid-cols-[120px_1fr_0.8fr] lg:gap-10">
      <span className="font-mono text-[13px] text-subtle">{String(i + 1).padStart(2, '0')}</span>
      <motion.h3
        className="bg-clip-text text-[clamp(2rem,4.8vw,4.4rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-transparent"
        style={{
          backgroundImage: 'linear-gradient(90deg, hsl(var(--fg)) 0 50%, rgba(17,17,17,0.16) 50% 100%)',
          backgroundSize: '200% 100%',
          backgroundPositionX: ok ? pos : '0%'
        }}
      >
        {t}
      </motion.h3>
      <p className="self-end text-[16px] leading-relaxed text-muted sm:text-[18px]">{d}</p>
    </li>
  );
};

const HowIWork = () => (
  <section className={cn(BLEED, 'mt-28 sm:mt-36')} aria-labelledby="how">
    <div className={INNER}>
      <h2 id="how" className={H2}>
        How I<br />work<Dot />
      </h2>
      <ol className="mt-10 border-b border-black/10">
        {PRINCIPLES.map((p, i) => (
          <Principle key={p.t} i={i} {...p} />
        ))}
      </ol>
    </div>
  </section>
);

/* ── Experience in full: an accordion of giant rows ───────────────────── */

const Experience = () => {
  const [open, setOpen] = useState(0);
  const { ok } = useMotionOk();
  return (
    <section className={cn(BLEED, 'mt-28 sm:mt-36')} aria-labelledby="experience">
      <div className={INNER}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="experience" className={H2}>
            Experience,
            <br />
            in full<Dot />
          </h2>
          <p className="pb-2 font-mono text-[13px] text-subtle">({String(profile.timeline.length).padStart(2, '0')})</p>
        </div>
        <ol className="mt-10 border-b border-black/10">
          {profile.timeline.map((e, i) => {
            const isOpen = open === i;
            const id = `exp-${i}`;
            return (
              <li key={e.org + e.start} className="border-t border-black/10">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="focus-ring group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-6 text-left sm:py-8 md:grid-cols-[150px_minmax(0,1fr)_minmax(0,260px)_auto] md:gap-8"
                >
                  <span className="hidden font-mono text-[13px] text-subtle md:block">
                    {e.start}
                    <br />
                    {e.end}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        'block text-[clamp(1.8rem,4.6vw,4rem)] font-semibold leading-[0.95] tracking-[-0.05em] transition-colors duration-300',
                        isOpen ? 'text-fg' : 'text-fg/45 group-hover:text-fg'
                      )}
                    >
                      {shortOrg(e)}
                    </span>
                    <span className="mt-1.5 block text-[13px] text-muted md:hidden">
                      {shortTitle(e)} · {e.start} to {e.end}
                    </span>
                  </span>
                  <span className="hidden text-[15px] text-muted md:block">
                    {shortTitle(e)}
                    <br />
                    <span className="text-subtle">{city(e)}</span>
                  </span>
                  <span
                    className={cn(
                      'grid h-11 w-11 place-items-center rounded-full border transition-all duration-500 sm:h-12 sm:w-12',
                      isOpen ? 'rotate-45 border-transparent bg-accent text-white' : 'border-black/15 group-hover:border-fg'
                    )}
                  >
                    <Plus className="h-5 w-5" />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={id}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: ok ? 0.5 : 0, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-6 pb-10 md:grid-cols-[150px_minmax(0,1fr)] md:gap-8">
                        <span className="hidden md:block" />
                        <div className="max-w-3xl">
                          <p className="text-[15px] font-medium">
                            {e.title} · {e.location}
                          </p>
                          <ul className="mt-4 space-y-3">
                            {e.bullets.map((b, k) => (
                              <motion.li
                                key={b}
                                initial={ok ? { opacity: 0, x: -12 } : false}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.15 + k * 0.08, duration: 0.4 }}
                                className="flex gap-3 text-[15px] leading-relaxed text-fg/80 sm:text-[16px]"
                              >
                                <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                <span>{b}</span>
                              </motion.li>
                            ))}
                          </ul>
                          <ul className="mt-5 flex flex-wrap gap-1.5">
                            {e.tags.map((t) => (
                              <li key={t} className="chip">
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

/* ── What I'm exploring: three looping diagrams ───────────────────────── */

const loop = (run: boolean, d: number, extra = {}) =>
  run ? { duration: d, repeat: Infinity, ease: 'easeInOut' as const, ...extra } : { duration: 0 };

const QuantArt = ({ run }: { run: boolean }) => (
  <svg viewBox="0 0 300 170" className="h-full w-full" aria-hidden>
    {[
      ['FP32', 240, 0],
      ['FP16', 120, 0.15],
      ['INT8', 60, 0.3]
    ].map(([label, w, delay], k) => (
      <g key={label as string}>
        <text x="16" y={44 + k * 46} fontSize="12" fontWeight="600" fill="#fff" opacity="0.7" style={{ fontFamily: 'var(--font-mono)' }}>
          {label}
        </text>
        <rect x="64" y={30 + k * 46} width="220" height="20" rx="10" fill="#fff" fillOpacity="0.07" />
        <motion.rect
          x="64" y={30 + k * 46} height="20" rx="10" fill={k === 2 ? '#E8600F' : '#fff'} fillOpacity={k === 2 ? 1 : 0.35}
          initial={false}
          animate={run ? { width: [0, w as number, w as number, 0] } : { width: w as number }}
          transition={loop(run, 4.5, { delay: delay as number, times: [0, 0.3, 0.85, 1] })}
        />
      </g>
    ))}
  </svg>
);

const AgentArt = ({ run }: { run: boolean }) => {
  const nodes = [
    ['Plan', 50, 50],
    ['Act', 150, 50],
    ['Check', 250, 50],
    ['Recover', 150, 130]
  ] as const;
  return (
    <svg viewBox="0 0 300 170" className="h-full w-full" aria-hidden>
      <path d="M78 50H122M178 50H222M240 74L172 118M128 118L62 74" stroke="#fff" strokeOpacity="0.25" strokeWidth="1.5" fill="none" />
      {nodes.map(([n, x, y]) => (
        <g key={n}>
          <rect x={x - 32} y={y - 18} width="64" height="36" rx="18" fill={n === 'Recover' ? 'none' : '#fff'} fillOpacity="0.08" stroke="#fff" strokeOpacity={n === 'Recover' ? 0.35 : 0.2} strokeDasharray={n === 'Recover' ? '4 3' : undefined} />
          <text x={x} y={y + 4} fontSize="11" fontWeight="600" fill="#fff" textAnchor="middle">{n}</text>
        </g>
      ))}
      <motion.circle
        r="6" fill="#E8600F"
        initial={false}
        animate={run ? { cx: [50, 150, 250, 250, 150, 50, 50], cy: [50, 50, 50, 50, 130, 50, 50] } : { cx: 250, cy: 50 }}
        transition={loop(run, 6, { times: [0, 0.18, 0.36, 0.5, 0.68, 0.86, 1] })}
        style={{ filter: 'drop-shadow(0 0 6px #E8600F)' }}
      />
    </svg>
  );
};

const SpikeArt = ({ run }: { run: boolean }) => {
  const d = 'M10 130 C 40 125, 60 100, 80 70 L 82 20 L 84 132 C 110 128, 130 105, 150 72 L 152 20 L 154 132 C 180 128, 200 110, 225 80 L 227 20 L 229 132 C 250 130, 270 118, 290 100';
  return (
    <svg viewBox="0 0 300 170" className="h-full w-full" aria-hidden>
      <line x1="10" y1="62" x2="290" y2="62" stroke="#E8600F" strokeOpacity="0.6" strokeDasharray="4 4" />
      <text x="290" y="56" fontSize="9" fill="#fff" opacity="0.6" textAnchor="end" style={{ fontFamily: 'var(--font-mono)' }}>threshold</text>
      <motion.path
        d={d} fill="none" stroke="#fff" strokeWidth="2"
        initial={false}
        animate={run ? { pathLength: [0, 1, 1] } : { pathLength: 1 }}
        transition={loop(run, 4.2, { times: [0, 0.85, 1], ease: 'linear' })}
      />
      {[82, 152, 227].map((x, k) => (
        <motion.line
          key={x} x1={x} y1="146" x2={x} y2="162" stroke="#E8600F" strokeWidth="3" strokeLinecap="round"
          initial={false}
          animate={run ? { opacity: [0, 0, 1, 1, 0] } : { opacity: 1 }}
          transition={loop(run, 4.2, { times: [0, 0.24 + k * 0.24, 0.27 + k * 0.24, 0.9, 1] })}
        />
      ))}
    </svg>
  );
};

const RESEARCH = [
  {
    title: 'Efficient ML inference',
    desc: 'Transformer quantisation for edge deployment: INT8 and FP16 Pareto analysis, and latency and memory tradeoffs on constrained hardware.',
    Art: QuantArt
  },
  {
    title: 'Agentic system design',
    desc: 'Formal state machines for agent orchestration, capability registries, and fallback and recovery that hold up in production.',
    Art: AgentArt
  },
  {
    title: 'Neuromorphic computing',
    desc: 'Spiking neural networks (LIF neurons, STDP, surrogate gradients) and where they meet transformer sequence modelling.',
    Art: SpikeArt
  }
];

const ResearchCard = ({ r, i }: { r: (typeof RESEARCH)[number]; i: number }) => {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const { ok } = useMotionOk();
  const Art = r.Art;
  return (
    <li ref={ref} className={cn('flex flex-col text-white', i > 0 && 'border-t border-white/10 md:border-l md:border-t-0')}>
      <div className="aspect-[300/170] w-full border-b border-white/10 bg-[radial-gradient(120%_100%_at_50%_0%,#2a2a2a,#121212)]">
        <Art run={ok && inView} />
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <span className="font-mono text-[12px] text-white/50">{String(i + 1).padStart(2, '0')}</span>
        <h3 className="mt-3 text-[clamp(1.6rem,2.6vw,2.2rem)] font-semibold leading-[1] tracking-[-0.04em]">{r.title}</h3>
        <p className="mt-4 text-[15px] leading-relaxed text-white/65">{r.desc}</p>
      </div>
    </li>
  );
};

const Exploring = () => (
  <section className={cn(BLEED, 'mt-28 bg-[#121212] pt-20 text-white sm:mt-36 sm:pt-28')} aria-labelledby="exploring">
    <div className={INNER}>
      <h2 id="exploring" className={H2}>
        What I&apos;m
        <br />
        exploring<Dot />
      </h2>
    </div>
    <ul className="mt-12 grid grid-cols-1 border-t border-white/10 md:grid-cols-3">
      {RESEARCH.map((r, i) => (
        <ResearchCard key={r.title} r={r} i={i} />
      ))}
    </ul>
  </section>
);

/* ── Recognition and leadership ───────────────────────────────────────── */

const Recognition = () => {
  const award = profile.awards[0];
  return (
    <section className={cn(BLEED, 'mt-28 sm:mt-36')} aria-labelledby="recognition">
      <div className={INNER}>
        <h2 id="recognition" className={H2}>
          Wins and
          <br />
          roles<Dot />
        </h2>
      </div>
        <div className="mt-10 grid border-y border-black/10 lg:grid-cols-[1.4fr_1fr]">
          {award && (
            <div className="relative overflow-hidden bg-accent px-5 py-12 text-white sm:px-10 sm:py-16 lg:pl-[max(2.5rem,calc(50vw-620px))]">
              <Trophy aria-hidden className="absolute -right-6 -top-6 h-48 w-48 rotate-12 opacity-[0.12]" strokeWidth={1.2} />
              <p className="text-[clamp(5rem,13vw,10rem)] font-semibold leading-[0.8] tracking-[-0.07em]">1st</p>
              <p className="mt-6 text-[clamp(1.3rem,2.4vw,2rem)] font-semibold leading-tight tracking-[-0.03em]">
                {award.title}
              </p>
              {award.placement && <p className="mt-1 text-[15px] text-white/85">{award.placement}</p>}
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/85">{award.detail}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                {award.projectSlug && (
                  <Link
                    href={`/projects/${award.projectSlug}`}
                    className="focus-ring inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[14px] font-semibold text-accent transition hover:scale-[1.03]"
                  >
                    Read the case study <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
                {award.url && (
                  <a
                    href={award.url}
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-3 text-[14px] font-semibold transition hover:bg-white/10"
                  >
                    {award.source ?? 'Announcement'} <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          )}
          <ul className="flex flex-col">
            {profile.leadership.map((l, i) => (
              <li
                key={l.role + l.org}
                className={cn(
                  'group flex flex-1 flex-col justify-between px-5 py-10 sm:px-10 lg:pr-[max(2.5rem,calc(50vw-620px))]',
                  i > 0 && 'border-t border-black/10'
                )}
              >
                <span className="font-mono text-[12px] text-subtle">Leadership {String(i + 1).padStart(2, '0')}</span>
                <div className="mt-8">
                  <p className="text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-none tracking-[-0.045em] transition-colors group-hover:text-accent">
                    {l.role}
                  </p>
                  <p className="mt-2 text-[15px] text-muted">{l.org}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
    </section>
  );
};

/* ── Skills: chips pop in by group ────────────────────────────────────── */

const SkillGroup = ({ g, gi }: { g: { category: string; items: string[] }; gi: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const { ok, mounted } = useMotionOk();
  const show = seen || (mounted && !ok);
  return (
    <div ref={ref} className="border-t border-black/15 pt-5">
      <h3 className="font-mono text-[12px] text-subtle">
        {String(gi + 1).padStart(2, '0')} · {g.category}
      </h3>
      <ul className="mt-4 flex flex-wrap gap-2">
        {g.items.map((s, k) => (
          <motion.li
            key={s}
            initial={false}
            animate={show ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 14, scale: 0.9 }}
            transition={{ delay: ok ? k * 0.05 + gi * 0.08 : 0, type: 'spring', stiffness: 380, damping: 24 }}
            className="glass-chip cursor-default rounded-full px-4 py-2 text-[15px] font-medium transition-colors hover:text-accent sm:text-[16px]"
          >
            {s}
          </motion.li>
        ))}
      </ul>
    </div>
  );
};

const Skills = () => (
  <section className={cn(BLEED, 'mt-28 sm:mt-36')} aria-labelledby="skills">
    <div className={INNER}>
      <h2 id="skills" className={H2}>
        Skills<Dot />
      </h2>
      <div className="mt-10 grid gap-x-10 gap-y-10 md:grid-cols-2">
        {(profile.skillGroups ?? []).map((g, gi) => (
          <SkillGroup key={g.category} g={g} gi={gi} />
        ))}
      </div>
    </div>
  </section>
);

/* ── Outside of code ──────────────────────────────────────────────────── */

const Outside = () => (
  <section className={cn(BLEED, 'mt-28 sm:mt-36')} aria-labelledby="outside">
    <div className={INNER}>
      <h2 id="outside" className={H2}>
        Outside
        <br />
        of code<Dot />
      </h2>
    </div>
      <AttentionField className="hairline-grid mt-10 grid grid-cols-1 border-y border-black/10 lg:grid-cols-3">
        <PlaylistCard wave={0} />
        <CollectionCard wave={1} />
        <LocationCard wave={2} />
      </AttentionField>
  </section>
);

export const AboutShow = () => (
  <div>
    <Hero />
    <HowIWork />
    <Experience />
    <Exploring />
    <Recognition />
    <Skills />
    <Outside />
    <Outro />
  </div>
);
