'use client';

import { AnimatePresence, motion, useInView, useScroll } from 'framer-motion';
import { ArrowUpRight, CloudLightning, Play, Sprout, Trophy } from 'lucide-react';
import { Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { EASE, rng, useMotionOk, useSeen, useTimeline } from '../kit';
import { INDIA } from './farmora-geo';

/* Farmora, in its own brand: deep field green, lime, Plus Jakarta Sans and Space Grotesk.
   Hero = a live order card over a field of growing crops. The problem is a wall of giant
   numbers. The five tools grow along a vine that draws itself as you scroll, each next to
   a real clip recorded from the demo. Then 3,400 simulated harvests, pricing as terraces,
   the 90 second film and the win. Product numbers come from the demo (sample farmers). */

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], display: 'swap' });
const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600', '700'], display: 'swap' });
const G = grotesk.className;

const BLEED = 'relative ml-[calc(50%_-_50vw_+_12px)] w-[calc(100vw_-_24px)]';
const INNER = 'mx-auto max-w-[1240px] px-5 sm:px-10 lg:px-14';

const LIME = '#DCE96C';
const MINT = '#6FD08C';
const CORAL = '#FF8A70';
const RED = '#E4584B';
const DEEP = '#14382b';

const LINKS = {
  live: 'https://farmora.insforge.site',
  pitch: 'https://farmora-pitch.vercel.app',
  deck: 'https://farmora-investor.vercel.app',
  smu: 'https://news.smu.edu.sg/news/2026/11/18/singapore-india-hackathon-2026-names-four-winning-ideas-better-future',
  music: 'https://budgetpixel.com/background-music/minimal-corporate-pulse-b1649623'
};

/** Counts toward `to` once `go` is true, easing from wherever it currently is. */
const useCount = (to: number, go: boolean, dur = 1.3) => {
  const { ok } = useMotionOk();
  const [v, setV] = useState(0);
  const cur = useRef(0);
  useEffect(() => {
    if (!go) return;
    if (!ok) {
      cur.current = to;
      setV(to);
      return;
    }
    const from = cur.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / (dur * 1000));
      cur.current = from + (to - from) * (1 - Math.pow(1 - k, 3));
      setV(cur.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, go, ok, dur]);
  return v;
};

const Eyebrow = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn(G, 'text-[12px] font-bold uppercase tracking-[0.2em]', className)}>{children}</p>
);

const Logo = ({ size = 34 }: { size?: number }) => (
  <span
    className="inline-flex shrink-0 items-center justify-center rounded-[10px] bg-[#DCE96C] text-[#14382b]"
    style={{ width: size, height: size }}
  >
    <Sprout style={{ width: size * 0.6, height: size * 0.6 }} strokeWidth={2.4} />
  </span>
);

const LinkBtn = ({ href, children, solid }: { href: string; children: ReactNode; solid?: boolean }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className={cn(
      'focus-ring inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-bold transition',
      solid
        ? 'bg-[#DCE96C] text-[#14382b] hover:bg-[#e8f28c]'
        : 'border border-white/25 hover:bg-white/10'
    )}
  >
    {children} <ArrowUpRight className="h-4 w-4" />
  </a>
);

/* ─── hero ──────────────────────────────────────────────────────────── */

type Sp = { x: number; d: number; sway: number };
const FIELD_ROWS = (() => {
  const r = rng(11);
  return [
    { y: 64, s: 0.5, n: 44, c: '#24503a' },
    { y: 102, s: 0.78, n: 32, c: '#3f7d52' },
    { y: 150, s: 1.15, n: 22, c: MINT }
  ].map((row, ri) => ({
    ...row,
    sprouts: Array.from({ length: row.n }, (_, i): Sp => ({
      x: ((i + 0.3 + r() * 0.4) / row.n) * 1200,
      d: 0.15 + ri * 0.25 + r() * 0.9,
      sway: 2.6 + r() * 2
    }))
  }));
})();

const Field = () => (
  <svg
    aria-hidden
    className="pointer-events-none absolute inset-x-0 bottom-0 h-[110px] w-full sm:h-[160px]"
    viewBox="0 0 1200 170"
    preserveAspectRatio="xMidYMax slice"
  >
    <defs>
      <linearGradient id="fm-soil" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#06110c" stopOpacity="0" />
        <stop offset="1" stopColor="#0f261e" />
      </linearGradient>
    </defs>
    <rect x="0" y="40" width="1200" height="130" fill="url(#fm-soil)" />
    {FIELD_ROWS.map((row) => (
      <g key={row.y} fill={row.c} stroke={row.c}>
        <rect x="0" y={row.y} width="1200" height={1.5 * row.s} fill="#2c4a3d" stroke="none" />
        {row.sprouts.map((p, i) => (
          <g key={i} transform={`translate(${p.x.toFixed(1)} ${row.y}) scale(${row.s})`}>
            <g className="fm-sprout" style={{ animation: `fm-grow 1.1s ${p.d.toFixed(2)}s cubic-bezier(0.22,1,0.36,1) both` }}>
              <g
                className="fm-sprout"
                style={{ animation: `fm-sway ${p.sway.toFixed(2)}s ${(p.d + 1).toFixed(2)}s ease-in-out infinite` }}
              >
                <path d="M0 0V-20" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                <path d="M0 -12C0 -19 -5 -23 -12 -23C-12 -16 -7 -12 0 -12Z" stroke="none" />
                <path d="M0 -16C0 -23 5 -27 12 -27C12 -20 7 -16 0 -16Z" stroke="none" />
              </g>
            </g>
          </g>
        ))}
      </g>
    ))}
  </svg>
);

const RANKED = [
  { n: 'Ramesh Gowda', s: 'KA', r: 7 },
  { n: 'Selvi Pillai', s: 'TN', r: 12 },
  { n: 'Meena Velu', s: 'TN', r: 13 },
  { n: 'Prakash Shinde', s: 'MH', r: 13 }
];
// 13 farmers, nobody above 8% (2.4 t) of the 30 t order
const SLICES = [2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.2, 2.2, 2.2, 2.1, 2.1];
const RING = 2 * Math.PI * 34;

const OrderCard = () => {
  const { ref, step } = useTimeline([0, 0.9, 2.1, 3.7, 5.1, 6.5], 11, 0.4);
  const odds = step >= 5 ? 88 : step >= 3 ? 72 : 0;
  const shown = useCount(odds, step >= 3 || odds === 0, 1.1);
  return (
    <div
      ref={ref}
      className="relative w-full max-w-[420px] rounded-[26px] border border-[#2c4a3d] bg-[#0f261e]/90 p-5 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] backdrop-blur sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <Eyebrow className="text-[#DCE96C]">New order · Singapore</Eyebrow>
          <p className={cn(G, 'mt-1.5 whitespace-nowrap text-[30px] font-bold leading-none tracking-[-0.03em] sm:text-[34px]')}>Mango · 30 t</p>
        </div>
        <span className="mt-1 hidden whitespace-nowrap rounded-full bg-[#173328] px-2.5 py-1 text-[11px] font-semibold text-[#8FB7A0] sm:inline">275 farmers</span>
      </div>

      <div className="mt-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8FB7A0]">Ranked by climate risk</p>
        <ul className="mt-2 space-y-1.5">
          {RANKED.map((f, i) => (
            <motion.li
              key={f.n}
              initial={false}
              animate={{ opacity: step >= 1 ? 1 : 0, x: step >= 1 ? 0 : -14 }}
              transition={{ duration: 0.45, delay: step >= 1 ? i * 0.12 : 0, ease: EASE }}
              className="flex items-center justify-between rounded-xl bg-[#0b1d16] px-3 py-2 text-[14px]"
            >
              <span>
                <span className="mr-2 text-[#6f9580]">{i + 1}</span>
                {f.n} <span className="text-[#8FB7A0]">· {f.s}</span>
              </span>
              <span className={cn(G, 'font-bold text-[#6FD08C]')}>{f.r}</span>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="mt-5">
        <div className="flex h-4 gap-[2px] overflow-hidden rounded-full bg-[#0b1d16]">
          {SLICES.map((s, i) => (
            <motion.span
              key={i}
              className="h-full origin-left"
              style={{ width: `${(s / 30) * 100}%`, background: i % 2 ? '#c5d65a' : LIME }}
              initial={false}
              animate={{ scaleX: step >= 2 ? 1 : 0 }}
              transition={{ duration: 0.3, delay: step >= 2 ? i * 0.07 : 0, ease: EASE }}
            />
          ))}
        </div>
        <p className="mt-2 text-[13px] text-[#C9DCCF]">
          <b className="text-[#F4FAF0]">13 farmers</b> across <b className="text-[#F4FAF0]">9 districts</b>, nobody above 8%
        </p>
      </div>

      <div className="mt-5 flex items-center gap-4 rounded-2xl bg-[#0b1d16] p-3.5">
        <div className="relative h-[84px] w-[84px] shrink-0">
          <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90">
            <circle cx="42" cy="42" r="34" fill="none" stroke="#173328" strokeWidth="9" />
            <motion.circle
              cx="42"
              cy="42"
              r="34"
              fill="none"
              stroke={step >= 5 ? LIME : MINT}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={RING}
              initial={false}
              animate={{ strokeDashoffset: RING * (1 - odds / 100) }}
              transition={{ duration: 1.1, ease: EASE }}
            />
          </svg>
          <span className={cn(G, 'absolute inset-0 flex items-center justify-center text-[22px] font-bold')}>
            {Math.round(shown)}%
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold leading-snug text-[#C9DCCF]">chance of full delivery</p>
          <motion.p
            initial={false}
            animate={{ opacity: step >= 4 ? 1 : 0, y: step >= 4 ? 0 : 6 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="mt-2 inline-block rounded-2xl rounded-bl-md bg-[#DCE96C] px-3 py-1.5 text-[13px] font-bold text-[#14382b]"
          >
            “plant 10% extra”
          </motion.p>
        </div>
      </div>
      <p className="mt-3 text-[11px] text-[#6f9580]">From the demo, with sample farmers</p>
    </div>
  );
};

export const FmHero = ({
  meta,
  live,
  pitch,
  deck
}: {
  meta: string;
  live?: string;
  pitch?: string;
  deck?: string;
}) => (
  <header className={cn(BLEED, jakarta.className, 'mt-8 overflow-hidden rounded-[36px] bg-[#06110c] text-[#F4FAF0]')}>
    <div
      aria-hidden
      className="absolute inset-0 bg-[radial-gradient(55%_45%_at_85%_8%,rgba(220,233,108,0.16),transparent_70%),radial-gradient(40%_40%_at_5%_100%,rgba(111,208,140,0.14),transparent_70%)]"
    />
    <div className={cn(INNER, 'relative pb-[130px] pt-10 sm:pb-[180px] sm:pt-14 lg:pt-16')}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className={cn(G, 'inline-flex items-center gap-2.5 text-[20px] font-bold tracking-[-0.02em]')}>
          <Logo /> Farmora
        </span>
        <span className="rounded-full border border-[#2c4a3d] px-3 py-1 text-[12px] font-medium text-[#8FB7A0]">{meta}</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE96C] px-3 py-1 text-[12px] font-bold text-[#14382b]">
          <Trophy className="h-3.5 w-3.5" /> 1st place · Singapore-India Hackathon 2026
        </span>
      </div>

      <h1 className={cn(G, 'mt-10 text-[clamp(2.9rem,8.2vw,7.4rem)] font-bold leading-[0.9] tracking-[-0.05em]')}>
        <span className="block">Export orders,</span>
        <span className="block text-[#DCE96C]">grown reliably.</span>
      </h1>

      <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-14">
        <div className="min-w-0">
          <p className="max-w-[560px] text-[clamp(1.15rem,2vw,1.45rem)] font-medium leading-snug text-[#C9DCCF]">
            Weather smart crop planning for India’s farmer groups. A buyer in Singapore orders 30 tonnes of mango;
            Farmora works out which farmers grow it, how much land each one gives, and how likely the order is to
            arrive in full.
          </p>
          <dl className="mt-8 grid max-w-[520px] grid-cols-3 gap-4">
            {[
              ['36 h', 'to build it'],
              ['5', 'tools, one order'],
              ['1st', 'of 20 teams']
            ].map(([k, v]) => (
              <div key={k} className="border-t border-[#2c4a3d] pt-3">
                <dt className={cn(G, 'text-[clamp(1.9rem,4vw,2.8rem)] font-bold leading-none tracking-[-0.04em] text-[#DCE96C]')}>{k}</dt>
                <dd className="mt-1.5 text-[13px] font-medium text-[#8FB7A0]">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            {live && (
              <LinkBtn href={live} solid>
                Try the live demo
              </LinkBtn>
            )}
            {pitch && <LinkBtn href={pitch}>Mobile pitch</LinkBtn>}
            {deck && <LinkBtn href={deck}>Investor deck</LinkBtn>}
          </div>
        </div>
        <div className="flex min-w-0 justify-center lg:justify-end">
          <OrderCard />
        </div>
      </div>
    </div>
    <Field />
  </header>
);

/* ─── the problem, as a wall of numbers ─────────────────────────────── */

const Slab = ({
  value,
  decimals = 0,
  prefix = '',
  tone,
  text,
  source,
  children
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  tone: string;
  text: ReactNode;
  source: string;
  children?: (go: boolean) => ReactNode;
}) => {
  const { ref, go } = useSeen(0.45);
  const v = useCount(value, go, 1.5);
  return (
    <div
      ref={ref}
      className="grid grid-cols-1 gap-6 border-t border-[#0b1d16]/15 py-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:py-12"
    >
      <p
        className={cn(G, 'min-w-0 text-[clamp(5rem,16vw,12rem)] font-bold tabular-nums leading-[0.8] tracking-[-0.065em]')}
        style={{ color: tone }}
      >
        <span className="sr-only">
          {prefix}
          {value}%
        </span>
        <span aria-hidden>
          {prefix}
          {v.toFixed(decimals)}%
        </span>
      </p>
      <div className="min-w-0">
        <p className="text-[clamp(1.3rem,2.4vw,1.85rem)] font-bold leading-[1.18] tracking-[-0.02em]">{text}</p>
        {children && <div className="mt-6">{children(go)}</div>}
        <p className="mt-4 text-[13px] font-medium text-[#0b1d16]/55">{source}</p>
      </div>
    </div>
  );
};

const MiniPlates = ({ go }: { go: boolean }) => (
  <div className="flex flex-wrap items-center gap-2">
    {Array.from({ length: 10 }, (_, i) => (
      <motion.span
        key={i}
        className={cn('h-9 w-9 rounded-[10px]', i < 9 ? 'bg-[#14382b]' : 'border-2 border-dashed border-[#14382b]/40')}
        initial={false}
        animate={{ scale: go ? 1 : 0.3, opacity: go ? 1 : 0 }}
        transition={{ duration: 0.4, delay: go ? i * 0.07 : 0, ease: EASE }}
      />
    ))}
    <span className="ml-2 text-[13px] font-semibold text-[#0b1d16]/60">9 in 10 imported</span>
  </div>
);

const MiniRoute = ({ go }: { go: boolean }) => (
  <svg viewBox="40 60 1180 1160" className="h-[210px] w-auto max-w-full" role="img" aria-label="A shipping route from India's east coast to Singapore">
    <path d={INDIA} fill="#14382b" />
    <motion.path
      d="M392 772 C 600 860, 860 960, 1110 1140"
      fill="none"
      stroke={RED}
      strokeWidth="14"
      strokeLinecap="round"
      initial={false}
      animate={{ pathLength: go ? 1 : 0 }}
      transition={{ duration: 1.6, ease: EASE, delay: 0.2 }}
    />
    <circle cx="392" cy="772" r="22" fill={RED} />
    <motion.g initial={false} animate={{ scale: go ? 1 : 0 }} transition={{ delay: 1.7, duration: 0.4 }}>
      <circle cx="1110" cy="1140" r="34" fill={RED} />
      <circle cx="1110" cy="1140" r="60" fill="none" stroke={RED} strokeWidth="8" opacity="0.4" />
    </motion.g>
    <text x="1080" y="1050" textAnchor="end" fontSize="64" fontWeight="700" fill="#14382b">
      Singapore
    </text>
  </svg>
);

const PEOPLE = (() => {
  const r = rng(5);
  const idx = Array.from({ length: 100 }, (_, i) => i);
  for (let i = 99; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const kind = Array<0 | 1 | 2>(100).fill(0);
  idx.slice(0, 40).forEach((i) => (kind[i] = 1));
  kind[idx[40]] = 2;
  const delay = Array<number>(100).fill(0);
  idx.slice(0, 41).forEach((i, k) => (delay[i] = k * 0.03));
  return { kind, delay };
})();

const MiniPeople = ({ go }: { go: boolean }) => (
  <div>
    <div className="grid w-full max-w-[250px] grid-cols-10 gap-1">
      {PEOPLE.kind.map((k, i) => (
        <motion.span
          key={i}
          className="aspect-square rounded-full"
          initial={false}
          animate={{ backgroundColor: go && k === 1 ? '#C2410C' : go && k === 2 ? '#16A34A' : 'rgba(11,29,22,0.13)' }}
          transition={{ duration: 0.3, delay: go ? PEOPLE.delay[i] + (k === 2 ? 0.5 : 0) : 0 }}
        />
      ))}
    </div>
    <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] font-semibold text-[#0b1d16]/60">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#C2410C]" /> prices from traders
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" /> sells via an FPO or online
      </span>
    </p>
  </div>
);

const MiniStorm = ({ go }: { go: boolean }) => {
  const v = useCount(go ? 41 : 100, true, 1.8);
  const pct = go ? v : 100;
  return (
    <div className="max-w-[420px] rounded-2xl bg-[#0b1d16] p-4 text-[#F4FAF0]">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8FB7A0]">Order delivered</span>
        <span className={cn(G, 'text-[28px] font-bold tabular-nums leading-none')} style={{ color: pct < 70 ? CORAL : MINT }}>
          {Math.round(pct)}%
        </span>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#173328]">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct < 70 ? RED : MINT }} />
      </div>
      <p className="mt-3 flex items-center gap-2 text-[12px] text-[#8FB7A0]">
        <CloudLightning className="h-4 w-4 text-[#FF8A70]" /> All farms in Muzaffarpur, one bad season
      </p>
    </div>
  );
};

export const FmNumbers = () => (
  <section className={cn(BLEED, jakarta.className, 'not-prose my-16 overflow-hidden rounded-[36px] bg-[#F4FAF0] text-[#0b1d16]')}>
    <div className={cn(INNER, 'py-14 lg:py-20')}>
      <Eyebrow className="text-[#C2410C]">The problem</Eyebrow>
      <h2 className={cn(G, 'mt-4 text-[clamp(2.6rem,7vw,6.2rem)] font-bold leading-[0.92] tracking-[-0.05em]')}>
        <span className="block">Farmers sell blind.</span>
        <span className="block text-[#C2410C]">Buyers can’t count on it.</span>
      </h2>
      <div className="mt-12">
        <Slab value={90} prefix=">" tone={DEEP} text="of Singapore’s food is imported." source="Singapore Food Agency, 2025">
          {(go) => <MiniPlates go={go} />}
        </Slab>
        <Slab value={35.3} decimals={1} tone={DEEP} text="of its rice comes from India." source="World Bank WITS, 2024">
          {(go) => <MiniRoute go={go} />}
        </Slab>
        <Slab
          value={40}
          tone="#C2410C"
          text={
            <>
              of Indian farmers rely on traders for prices. Only <span className="text-[#16A34A]">1%</span> sell through
              farmer groups or online.
            </>
          }
          source="NABARD Research Study 41, 1,583 farmers"
        >
          {(go) => <MiniPeople go={go} />}
        </Slab>
        <Slab
          value={59}
          tone={RED}
          text="of a mango order lost when every farm sits in one district and that district has one bad season."
          source="Real weather data, Muzaffarpur, 2012 to 2013 season (estimated)"
        >
          {(go) => <MiniStorm go={go} />}
        </Slab>
      </div>
      <p className={cn(G, 'mt-6 max-w-[900px] border-t border-[#0b1d16]/15 pt-10 text-[clamp(1.6rem,3.6vw,2.8rem)] font-bold leading-[1.08] tracking-[-0.035em]')}>
        Singapore doesn’t need more farms. <span className="text-[#3f7d52]">It needs farms it can count on.</span>
      </p>
    </div>
  </section>
);

/* ─── the five tools, along a growing vine ──────────────────────────── */

const Browser = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="overflow-hidden rounded-[18px] border border-[#2c4a3d] bg-[#0b1d16] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
    <div className="flex items-center gap-1.5 border-b border-[#2c4a3d] px-4 py-2.5">
      <span className="h-2.5 w-2.5 rounded-full bg-[#FF8A70]/70" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#F5B83D]/70" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#6FD08C]/70" />
      <span className="ml-3 truncate text-[11px] font-semibold text-[#8FB7A0]">{title}</span>
    </div>
    {children}
  </div>
);

/** Muted looping product clip that only plays while on screen (poster only under reduced motion). */
const Clip = ({ name, label }: { name: string; label: string }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const { mounted, ok } = useMotionOk();
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (ok && inView) v.play().catch(() => {});
    else v.pause();
  }, [ok, inView]);
  return (
    <video
      ref={ref}
      className="block aspect-[16/10] w-full bg-[#06110c] object-cover"
      src={`/projects/farmora/${name}.mp4`}
      poster={`/projects/farmora/${name}.jpg`}
      muted
      loop
      playsInline
      preload="none"
      controls={mounted && !ok}
      aria-label={label}
    />
  );
};

const Mini = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn('mt-7 w-full max-w-[440px] rounded-[20px] border border-[#2c4a3d] bg-[#0f261e] p-4 sm:p-5', className)}>
    {children}
  </div>
);

// Muzaffarpur, then ten districts the plan spreads to (pitch map coordinates)
const MUZ = [528.9, 358.7];
const TO = [
  [344.2, 773.3],
  [528.9, 358.7],
  [86, 513.3],
  [305.3, 762.2],
  [175.6, 643.1],
  [246.6, 185.2],
  [383.6, 647.5],
  [314.1, 805],
  [397.8, 337.4],
  [618.2, 399.1]
];
const FROM = TO.map((_, k) => {
  const a = (k / TO.length) * Math.PI * 2;
  return [MUZ[0] + Math.cos(a) * 46, MUZ[1] + Math.sin(a) * 46];
});

const MiniSpread = () => {
  const { ref, go } = useSeen(0.6);
  const worst = useCount(go ? 17 : 59, true, 2);
  const w = go ? worst : 59;
  return (
    <div ref={ref}>
      <Mini>
        <div className="flex items-center gap-4 sm:gap-5">
          <svg viewBox="0 0 900 1004" className="h-[124px] w-auto shrink-0 sm:h-[170px]" role="img" aria-label="Ten farmers move from one district to ten districts across India">
            <path d={INDIA} fill="#163a2b" stroke={LIME} strokeWidth="5" strokeOpacity="0.6" />
            {TO.map((p, k) => (
              <motion.circle
                key={k}
                r="24"
                initial={false}
                animate={{ cx: go ? p[0] : FROM[k][0], cy: go ? p[1] : FROM[k][1], fill: go ? LIME : CORAL }}
                transition={{ duration: 1.4, delay: go ? 0.3 + k * 0.06 : 0, ease: EASE }}
                stroke="#06110c"
                strokeWidth="6"
              />
            ))}
          </svg>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8FB7A0]">Worst season</p>
            <p className={cn(G, 'mt-1 text-[clamp(2.3rem,5vw,3.4rem)] font-bold tabular-nums leading-none')} style={{ color: w < 40 ? LIME : CORAL }}>
              {Math.round(w)}%
            </p>
            <p className="mt-2 text-[13px] text-[#C9DCCF]">
              {go ? '10 districts' : '1 district'}, {go ? 'spread out' : 'everyone nearby'}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5 text-[12px] font-semibold">
          <span className="rounded-full bg-[#173328] px-2.5 py-1 text-[#C9DCCF]">≤ 8% per farmer</span>
          <span className="rounded-full bg-[#173328] px-2.5 py-1 text-[#C9DCCF]">≤ 25% per district</span>
          <span className="rounded-full bg-[#DCE96C] px-2.5 py-1 text-[#14382b]">17 seasons of NASA weather</span>
        </div>
      </Mini>
    </div>
  );
};

const FARMS = [
  { n: 'Selvi', acres: 3.5, spare: 2 },
  { n: 'Murugan', acres: 5.2, spare: 1.4 },
  { n: 'Senthil', acres: 2.6, spare: 0.9 },
  { n: 'Ramesh', acres: 6.7, spare: 1.1 },
  { n: 'Padma', acres: 4.1, spare: 1.3 }
];
const MAXA = 6.7;

const MiniSlices = () => {
  const { ref, go } = useSeen(0.6);
  return (
    <div ref={ref}>
      <Mini>
        <div className="flex items-baseline justify-between">
          <p className="text-[13px] font-semibold text-[#C9DCCF]">
            <b className="text-[#F4FAF0]">275 farmers</b> · 604 ac free
          </p>
          <span className="text-[11px] text-[#6f9580]">sample farms</span>
        </div>
        <ul className="mt-3 space-y-2">
          {FARMS.map((f, i) => (
            <li key={f.n} className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3 text-[12px] text-[#8FB7A0]">
              {f.n}
              <span className="flex h-3.5 overflow-hidden rounded-full" style={{ width: `${(f.acres / MAXA) * 100}%` }}>
                <span className="h-full bg-[#2c4a3d]" style={{ flex: f.acres - f.spare }} />
                <motion.span
                  className="h-full origin-left bg-[#DCE96C]"
                  style={{ flex: f.spare }}
                  initial={false}
                  animate={{ scaleX: go ? 1 : 0 }}
                  transition={{ duration: 0.5, delay: go ? 0.2 + i * 0.15 : 0, ease: EASE }}
                />
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8FB7A0]">Mango order · 30 t</p>
        <div className="mt-2 flex h-6 gap-[3px] overflow-hidden rounded-lg bg-[#0b1d16] p-[3px]">
          {SLICES.map((s, i) => (
            <motion.span
              key={i}
              className="h-full origin-bottom rounded-[4px]"
              style={{ width: `${(s / 30) * 100}%`, background: i < 5 ? LIME : '#9fb14a' }}
              initial={false}
              animate={{ scaleY: go ? 1 : 0, opacity: go ? 1 : 0 }}
              transition={{ duration: 0.35, delay: go ? 1 + i * 0.09 : 0, ease: EASE }}
            />
          ))}
        </div>
        <p className="mt-2 text-[12px] text-[#C9DCCF]">
          <span className="inline-block h-2 w-2 rounded-sm bg-[#2c4a3d]" /> their own crops stay ·{' '}
          <span className="inline-block h-2 w-2 rounded-sm bg-[#DCE96C]" /> spare land stacks into the order
        </p>
      </Mini>
    </div>
  );
};

type Msg = { me?: boolean; body: ReactNode };
const CHAT: Msg[] = [
  {
    body: (
      <>
        New order for your farm 🥭
        <br />
        <b>Mango · 1.2 acres</b>
        <br />
        ₹70/kg · harvest by 20 May
      </>
    )
  },
  { me: true, body: '✅ Accept' },
  {
    body: (
      <>
        Your 6 month plan 📋
        <br />
        Dec · flower care
        <br />
        Mar · fruit fly traps
        <br />
        May · harvest and pack
      </>
    )
  },
  {
    me: true,
    body: (
      <span className="flex items-center gap-2">
        <Play className="h-3.5 w-3.5 fill-current" />
        <span className="flex items-center gap-[2px]">
          {[6, 10, 14, 8, 12, 16, 9, 13, 7, 11, 5, 9].map((h, i) => (
            <span key={i} className="w-[2px] rounded-full bg-current" style={{ height: h }} />
          ))}
        </span>
        0:07
      </span>
    )
  },
  {
    body: (
      <>
        <span lang="kn">ಸರಿ! ಈ ವಾರ ಹಣ್ಣಿನ ನೊಣದ ಬಲೆಗಳನ್ನು ಹಾಕಿ.</span>
        <br />
        <span className="text-[#8FB7A0]">Okay! Put up fruit fly traps this week.</span>
      </>
    )
  }
];

const MiniChat = () => {
  const { ref, step } = useTimeline([0.2, 1.3, 2.4, 3.8, 5], 10, 0.5);
  return (
    <div ref={ref}>
      <Mini className="p-0 sm:p-0">
        <div className="flex items-center gap-3 rounded-t-[20px] border-b border-[#2c4a3d] bg-[#173328] px-4 py-3">
          <Logo size={30} />
          <div>
            <p className="text-[14px] font-bold leading-tight">Kisan Saathi</p>
            <p className="text-[11px] text-[#6FD08C]">online · on WhatsApp</p>
          </div>
        </div>
        <div className="flex h-[300px] flex-col justify-end gap-2 overflow-hidden px-3.5 py-3">
          <AnimatePresence initial={false}>
            {CHAT.slice(0, step + 1).map((m, i) => (
              <motion.div
                key={i}
                layout
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, ease: EASE }}
                className={cn(
                  'max-w-[82%] shrink-0 rounded-2xl px-3 py-2 text-[13px] leading-snug',
                  m.me ? 'self-end rounded-br-md bg-[#DCE96C] font-semibold text-[#14382b]' : 'self-start rounded-bl-md bg-[#173328] text-[#F4FAF0]'
                )}
              >
                {m.body}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </Mini>
    </div>
  );
};

const STAGES = ['Flower', 'Fruit set', 'Growing', 'Mature', 'Harvest', 'Packed'];

const MiniCalendar = () => {
  const { ref, go } = useSeen(0.6);
  return (
    <div ref={ref}>
      <Mini>
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[14px] font-bold">Mango 30 t · Gulf Fruit Link</p>
          <span className="rounded-full bg-[#F5B83D]/15 px-2 py-0.5 text-[11px] font-bold text-[#F5B83D]">Watch</span>
        </div>
        <div className="relative mt-8 h-2 rounded-full bg-[#173328]">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-[#F5B83D]"
            initial={false}
            animate={{ width: go ? '17%' : '0%' }}
            transition={{ duration: 1.2, delay: 0.3, ease: EASE }}
          />
          <motion.div
            className="absolute -top-6 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#DCE96C] px-1.5 py-0.5 text-[10px] font-bold text-[#14382b]"
            initial={false}
            animate={{ left: go ? '25%' : '0%' }}
            transition={{ duration: 1.2, delay: 0.3, ease: EASE }}
          >
            Today
          </motion.div>
          <motion.div
            className="absolute -top-1 h-4 w-[3px] -translate-x-1/2 rounded bg-[#DCE96C]"
            initial={false}
            animate={{ left: go ? '25%' : '0%' }}
            transition={{ duration: 1.2, delay: 0.3, ease: EASE }}
          />
        </div>
        <div className="mt-2 grid grid-cols-6 text-[9px] font-semibold text-[#8FB7A0] sm:text-[10px]">
          {STAGES.map((s) => (
            <span key={s} className="truncate">
              {s}
            </span>
          ))}
        </div>
        <motion.p
          initial={false}
          animate={{ opacity: go ? 1 : 0 }}
          transition={{ delay: 1.4, duration: 0.4 }}
          className="mt-4 text-[13px] text-[#C9DCCF]"
        >
          Should be at fruit set. Farmers report flowering: <b className="text-[#F5B83D]">8 points behind</b>.
        </motion.p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            ['4/15', 'reporting'],
            ['6', 'open issues'],
            ['28.5 t', 'forecast of 30']
          ].map(([k, v], i) => (
            <motion.div
              key={v}
              initial={false}
              animate={{ opacity: go ? 1 : 0, y: go ? 0 : 8 }}
              transition={{ delay: go ? 1.7 + i * 0.12 : 0, duration: 0.4, ease: EASE }}
              className="rounded-xl bg-[#0b1d16] px-2.5 py-2"
            >
              <p className={cn(G, 'text-[19px] font-bold leading-none')}>{k}</p>
              <p className="mt-1 text-[10.5px] text-[#8FB7A0]">{v}</p>
            </motion.div>
          ))}
        </div>
      </Mini>
    </div>
  );
};

const BUYERS = [
  { c: 'Dubai', t: 660 },
  { c: 'Kuala Lumpur', t: 640 },
  { c: 'Kandy', t: 420 },
  { c: 'Penang', t: 360 },
  { c: 'Singapore', t: 270 }
];

const MiniCrates = () => {
  const { ref, go } = useSeen(0.6);
  const ex = useCount(go ? 14 : 0, go, 1.2);
  const co = useCount(go ? 8 : 0, go, 1.2);
  return (
    <div ref={ref}>
      <Mini>
        <p className={cn(G, 'text-[26px] font-bold leading-none tracking-[-0.02em]')}>
          <span className="tabular-nums text-[#DCE96C]">{Math.round(ex)}</span> exporters ·{' '}
          <span className="tabular-nums text-[#DCE96C]">{Math.round(co)}</span> countries
        </p>
        <div className="mt-5 grid grid-cols-5 items-end gap-2">
          {BUYERS.map((b, i) => {
            const n = Math.round(b.t / 60);
            return (
              <div key={b.c} className="flex min-w-0 flex-col items-center">
                <div className="flex flex-col-reverse gap-[3px]">
                  {Array.from({ length: n }, (_, k) => (
                    <motion.span
                      key={k}
                      className="block h-[9px] w-[26px] rounded-[2px] bg-[#c0703c]"
                      style={{ boxShadow: 'inset 0 -2px 0 rgba(0,0,0,0.25)' }}
                      initial={false}
                      animate={{ opacity: go ? 1 : 0, y: go ? 0 : -16 }}
                      transition={{ duration: 0.3, delay: go ? 0.2 + i * 0.1 + k * 0.05 : 0 }}
                    />
                  ))}
                </div>
                <p className="mt-2 w-full truncate text-center text-[10.5px] font-semibold text-[#C9DCCF]">{b.c}</p>
                <p className="text-[10px] text-[#6f9580]">{b.t} t/yr</p>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] text-[#6f9580]">Crate stacks = tonnes bought each year, sample buyers</p>
      </Mini>
    </div>
  );
};

const STOPS = [
  {
    id: 'compass',
    name: 'Compass',
    hook: 'Picks who grows it.',
    body: 'Compass stacks NASA daily weather, government crop yields and each farmer’s own profile, then scores every farmer on where they farm. It spreads the order so that no farmer carries more than 8% of it and no district more than a quarter.',
    Mini: MiniSpread
  },
  {
    id: 'clusters',
    name: 'Clusters',
    hook: 'Only the land they can spare.',
    body: 'Each farmer offers only the land they can spare, so their own crops stay safe. Small slices from many farms stack up into one 30 tonne export order, and every farmer’s export share is tracked in their profile.',
    Mini: MiniSlices
  },
  {
    id: 'assistant',
    name: 'Assistant',
    hook: 'WhatsApp, in their language.',
    body: 'Kisan Saathi lives on WhatsApp, so there is no app to install. Farmers get the order, accept with one tap and report progress with a voice note or a photo, in any of 9 Indian languages.',
    Mini: MiniChat
  },
  {
    id: 'progress',
    name: 'Progress',
    hook: 'Flags farms falling behind.',
    body: 'Every report is checked against the crop calendar. Farmora flags who is behind, who has gone quiet and who is fighting pests, so the farmer group can step in early.',
    Mini: MiniCalendar
  },
  {
    id: 'network',
    name: 'Network',
    hook: 'Buyers meet exporters.',
    body: 'Network shows what each exporter buys, how much and at what price. Each crop pack unlocks every exporter who buys that crop, so a farmer group knows where its harvest can go before it plants.',
    Mini: MiniCrates
  }
];

const STEM = (() => {
  let d = 'M20 0';
  for (let y = 0; y < 1000; y += 100) {
    const dir = (y / 100) % 2 === 0 ? 1 : -1;
    d += ` C ${20 + dir * 10} ${y + 33}, ${20 + dir * 10} ${y + 67}, 20 ${y + 100}`;
  }
  return d;
})();

const Node = ({ on }: { on: boolean }) => (
  <div aria-hidden className="absolute left-[26px] top-[66px] z-10 -translate-x-1/2 lg:left-1/2 lg:top-1/2 lg:-translate-y-1/2">
    <div className="relative h-[22px] w-[22px]">
      <motion.svg
        className="absolute bottom-[12px] right-[12px] h-[22px] w-[36px] lg:h-[30px] lg:w-[50px]"
        viewBox="0 0 50 30"
        initial={false}
        animate={{ scale: on ? 1 : 0, rotate: on ? 0 : 35 }}
        style={{ originX: 1, originY: 1 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <path d="M50 30 C 38 8, 16 0, 0 4 C 10 20, 28 30, 50 30Z" fill={MINT} />
        <path d="M50 30 C 36 18, 20 10, 6 6" stroke="#06110c" strokeWidth="1.5" fill="none" opacity="0.5" />
      </motion.svg>
      <motion.svg
        className="absolute bottom-[12px] left-[12px] hidden h-[30px] w-[50px] lg:block"
        viewBox="0 0 50 30"
        initial={false}
        animate={{ scale: on ? 1 : 0, rotate: on ? 0 : -35 }}
        style={{ originX: 0, originY: 1 }}
        transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
      >
        <path d="M0 30 C 12 8, 34 0, 50 4 C 40 20, 22 30, 0 30Z" fill="#4fbf72" />
        <path d="M0 30 C 14 18, 30 10, 44 6" stroke="#06110c" strokeWidth="1.5" fill="none" opacity="0.5" />
      </motion.svg>
      <span className="absolute inset-0 rounded-full border-[3px] border-[#DCE96C] bg-[#06110c]" />
      <motion.span
        className="absolute inset-[6px] rounded-full bg-[#DCE96C]"
        initial={false}
        animate={{ scale: on ? 1 : 0 }}
        transition={{ duration: 0.4, ease: EASE }}
      />
    </div>
  </div>
);

const Stop = ({ s, i }: { s: (typeof STOPS)[number]; i: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reached = useInView(ref, { amount: 0.35, once: true });
  const { mounted, ok } = useMotionOk();
  const on = mounted && (!ok || reached);
  const flip = i % 2 === 1;
  return (
    <div
      ref={ref}
      className="relative grid grid-cols-1 gap-8 py-14 pl-[54px] sm:pl-[72px] lg:grid-cols-2 lg:gap-x-[140px] lg:py-24 lg:pl-0"
    >
      <Node on={on} />
      <div className={cn('min-w-0 lg:self-center', flip && 'lg:order-2')}>
        <p
          className={cn(G, 'text-[clamp(3.4rem,7vw,6rem)] font-bold leading-[0.8] tracking-[-0.04em] text-transparent')}
          style={{ WebkitTextStroke: `1.5px ${LIME}` }}
          aria-hidden
        >
          0{i + 1}
        </p>
        <h3 className={cn(G, 'mt-4 text-[clamp(2.6rem,5.4vw,4.6rem)] font-bold leading-[0.9] tracking-[-0.05em] text-[#F4FAF0]')}>
          {s.name}
        </h3>
        <p className="mt-3 text-[clamp(1.2rem,2vw,1.5rem)] font-bold leading-tight text-[#DCE96C]">{s.hook}</p>
        <p className="mt-4 max-w-[470px] text-[16px] leading-relaxed text-[#C9DCCF]">{s.body}</p>
        <s.Mini />
      </div>
      <div className={cn('min-w-0 lg:self-center', flip && 'lg:order-1')}>
        <Browser title={`Farmora · ${s.name}`}>
          <Clip name={s.id} label={`Screen recording of Farmora's ${s.name} tool`} />
        </Browser>
        <p className="mt-3 text-[12px] text-[#6f9580]">Recorded from the demo · sample data</p>
      </div>
    </div>
  );
};

export const FmVine = () => {
  const vine = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: vine, offset: ['start 70%', 'end 75%'] });
  const { mounted, ok } = useMotionOk();
  return (
    <section className={cn(BLEED, jakarta.className, 'not-prose my-16 overflow-hidden rounded-[36px] bg-[#06110c] text-[#F4FAF0]')}>
      <div className={cn(INNER, 'pt-14 lg:pt-20')}>
        <div className="lg:text-center">
          <span className="inline-flex lg:justify-center">
            <Logo size={46} />
          </span>
          <h2 className={cn(G, 'mt-6 text-[clamp(2.8rem,7.4vw,6.6rem)] font-bold leading-[0.9] tracking-[-0.05em]')}>
            <span className="block">Meet Farmora.</span>
            <span className="block text-[#DCE96C]">Five tools. One order.</span>
          </h2>
          <p className="mt-6 max-w-[620px] text-[clamp(1.05rem,1.6vw,1.25rem)] leading-relaxed text-[#C9DCCF] lg:mx-auto">
            Follow one order from a buyer in Singapore to the farms that grow it. Each tool picks up where the last
            one stops.
          </p>
        </div>

        <div ref={vine} className="relative mt-8 lg:mt-12">
          <svg
            aria-hidden
            className="absolute inset-y-0 left-[26px] h-full w-[40px] -translate-x-1/2 lg:left-1/2"
            viewBox="0 0 40 1000"
            preserveAspectRatio="none"
          >
            <path d={STEM} fill="none" stroke="#173328" strokeWidth="4" />
            {mounted && (
              <motion.path
                d={STEM}
                fill="none"
                stroke={MINT}
                strokeWidth="4"
                strokeLinecap="round"
                style={{ pathLength: ok ? scrollYProgress : 1 }}
              />
            )}
          </svg>
          {STOPS.map((s, i) => (
            <Stop key={s.id} s={s} i={i} />
          ))}
        </div>
      </div>
      <div className="relative bg-[linear-gradient(180deg,transparent,#0f261e)] pb-14 pt-4 lg:pb-20">
        <div className={cn(INNER, 'flex flex-col items-start gap-5 pl-[25px] sm:pl-[60px] lg:items-center lg:pl-14 lg:text-center')}>
          <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#DCE96C] text-[#14382b] shadow-[0_0_0_10px_rgba(220,233,108,0.12)]">
            <Sprout className="h-7 w-7" strokeWidth={2.4} />
          </span>
          <p className={cn(G, 'text-[clamp(1.8rem,4vw,3rem)] font-bold leading-[1] tracking-[-0.04em]')}>
            From Indian fields <span className="text-[#DCE96C]">to global shelves.</span>
          </p>
        </div>
      </div>
    </section>
  );
};

/* ─── honest odds: 3,400 simulated harvests ─────────────────────────── */

const N = 3400;
const HARVESTS = (() => {
  const r = rng(42);
  const rank = new Float32Array(N);
  const delay = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    rank[i] = r();
    delay[i] = r() * 1.3;
  }
  return { rank, delay };
})();

const HarvestField = ({ pct, go, ok }: { pct: number; go: boolean; ok: boolean }) => {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const st = useRef({ t0: 0, cFrom: pct / 100, cTo: pct / 100, c0: 0, cut: pct / 100, raf: 0, kick: () => {} });

  useEffect(() => {
    const c = cv.current;
    const w = wrap.current;
    if (!c || !w) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const s = st.current;
    let cols = 68;
    let cell = 8;

    const draw = (now: number) => {
      if (go && !s.t0) s.t0 = now;
      const t = !go ? -1 : ok ? (now - s.t0) / 1000 : 99;
      const k = ok && s.c0 ? Math.min(1, (now - s.c0) / 900) : 1;
      s.cut = s.cFrom + (s.cTo - s.cFrom) * (1 - Math.pow(1 - k, 3));
      ctx.clearRect(0, 0, c.width, c.height);
      const dpr = c.width / w.clientWidth;
      const sz = Math.max(1, cell * 0.74) * dpr;
      const pad = ((cell - cell * 0.74) / 2) * dpr;
      const passes: [string, (i: number) => boolean][] = [
        ['rgba(20,56,43,0.12)', (i) => HARVESTS.delay[i] > t],
        [DEEP, (i) => HARVESTS.delay[i] <= t && HARVESTS.rank[i] < s.cut],
        [RED, (i) => HARVESTS.delay[i] <= t && HARVESTS.rank[i] >= s.cut]
      ];
      for (const [color, test] of passes) {
        ctx.fillStyle = color;
        for (let i = 0; i < N; i++) {
          if (!test(i)) continue;
          ctx.fillRect((i % cols) * cell * dpr + pad, Math.floor(i / cols) * cell * dpr + pad, sz, sz);
        }
      }
      if ((go && t < 1.5) || k < 1) s.raf = requestAnimationFrame(draw);
      else s.raf = 0;
    };
    s.kick = () => {
      if (!s.raf) s.raf = requestAnimationFrame(draw);
    };

    const size = () => {
      const width = w.clientWidth;
      cols = width >= 520 ? 68 : 50;
      cell = width / cols;
      const rows = Math.ceil(N / cols);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(width * dpr);
      c.height = Math.round(rows * cell * dpr);
      c.style.height = `${rows * cell}px`;
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.kick();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(w);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [go, ok]);

  useEffect(() => {
    const s = st.current;
    if (s.cTo === pct / 100) return;
    s.cFrom = s.cut;
    s.cTo = pct / 100;
    s.c0 = performance.now();
    s.kick();
  }, [pct]);

  return (
    <div ref={wrap} className="w-full">
      <canvas ref={cv} className="block w-full" role="img" aria-label={`3,400 simulated harvests, ${pct}% of them deliver the full order`} />
    </div>
  );
};

export const FmOdds = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const { mounted, ok } = useMotionOk();
  const [extra, setExtra] = useState(false);
  const [auto, setAuto] = useState(true);
  const go = mounted && (inView || !ok);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (go) setSeen(true);
  }, [go]);
  useEffect(() => {
    if (!ok || !inView || !auto) return;
    const t = setInterval(() => setExtra((e) => !e), 4200);
    return () => clearInterval(t);
  }, [ok, inView, auto]);
  const pct = extra ? 88 : 72;
  const shown = useCount(pct, seen, 0.9);
  const pick = (v: boolean) => {
    setAuto(false);
    setExtra(v);
  };

  return (
    <section
      ref={ref}
      className={cn(BLEED, jakarta.className, 'not-prose my-16 overflow-hidden rounded-[36px] bg-[#DCE96C] text-[#0b1d16]')}
    >
      <div className={cn(INNER, 'grid grid-cols-1 gap-10 py-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14 lg:py-20')}>
        <div className="min-w-0">
          <Eyebrow className="text-[#3f7d52]">Compass, stress tested</Eyebrow>
          <h2 className={cn(G, 'mt-4 text-[clamp(3rem,7.6vw,6.6rem)] font-bold leading-[0.88] tracking-[-0.055em]')}>
            Honest odds.
          </h2>
          <p className="mt-5 max-w-[460px] text-[17px] font-medium leading-relaxed text-[#14382b]/80">
            Compass replays 17 seasons of NASA weather for every farm in the plan, 200 times each. That is 3,400
            simulated harvests behind one number. An honest number, not a promise.
          </p>
          <p className={cn(G, 'mt-8 text-[clamp(5rem,13vw,9.5rem)] font-bold tabular-nums leading-[0.8] tracking-[-0.06em]')}>
            {seen ? Math.round(shown) : pct}%
          </p>
          <p className="mt-2 text-[15px] font-bold">chance the full order arrives</p>
          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Plan">
            {[
              [false, 'Plant exactly the contract'],
              [true, 'Plant 10% extra']
            ].map(([v, label]) => (
              <button
                key={String(v)}
                type="button"
                onClick={() => pick(v as boolean)}
                aria-pressed={extra === v}
                className={cn(
                  'focus-ring rounded-full px-4 py-2.5 text-[14px] font-bold transition',
                  extra === v ? 'bg-[#14382b] text-[#DCE96C]' : 'bg-[#14382b]/10 text-[#14382b] hover:bg-[#14382b]/20'
                )}
              >
                {label as string}
              </button>
            ))}
          </div>
          <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-semibold text-[#14382b]/75">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px] bg-[#14382b]" /> full order delivered
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px] bg-[#E4584B]" /> falls short
            </span>
          </p>
        </div>
        <div className="min-w-0 lg:self-center">
          <HarvestField pct={pct} go={seen} ok={ok} />
          <p className="mt-4 text-[12px] font-medium text-[#14382b]/65">
            Each square is one simulated harvest. The 72% and 88% come from the demo; which squares fall short is
            illustrative.
          </p>
        </div>
      </div>
    </section>
  );
};

/* ─── who pays: pricing as terraces ─────────────────────────────────── */

const TIERS = [
  { who: 'Singapore supermarket chains', tier: 'Enterprise', price: 'S$2,000', per: '/mo' },
  { who: 'Singapore licensed importers', tier: 'Starter · Growth', price: 'S$400 to 900', per: '/mo' },
  { who: 'Indian exporters', tier: 'Free · Verified', price: '₹4,999', per: '/mo' },
  { who: 'Farmer groups (FPOs)', tier: 'Free · Pro', price: '₹1,499', per: '/mo' },
  { who: 'Farmers', tier: 'Always', price: 'Free', per: '' }
];
const SHADES = ['#0b1d16', '#14382b', '#24503a', '#3f7d52', LIME];

export const FmTerraces = () => {
  const { ref, go } = useSeen(0.35);
  return (
    <section className={cn(BLEED, jakarta.className, 'not-prose my-16 overflow-hidden rounded-[36px] bg-[#F4FAF0] text-[#0b1d16]')}>
      <div ref={ref} className={cn(INNER, 'py-14 lg:py-20')}>
        <Eyebrow className="text-[#3f7d52]">Business model</Eyebrow>
        <h2 className={cn(G, 'mt-4 text-[clamp(2.8rem,7.4vw,6.4rem)] font-bold leading-[0.9] tracking-[-0.055em]')}>
          <span className="block">Buyers pay.</span>
          <span className="block text-[#3f7d52]">Farmers never do.</span>
        </h2>
        <p className="mt-6 max-w-[640px] text-[17px] font-medium leading-relaxed text-[#0b1d16]/75">
          Built for three people: the farmer gets a buyer before planting, the farmer group delivers what it
          promised, and the buyer gets supply it can count on. The ones who need reliability most fund it.
        </p>
        <div className="mt-10 space-y-2">
          {TIERS.map((t, i) => {
            const light = i === TIERS.length - 1;
            return (
              <motion.div
                key={t.who}
                className="flex min-h-[78px] w-[var(--wm)] origin-left flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-r-[24px] px-5 py-3 sm:w-[var(--w)] sm:px-7"
                style={
                  {
                    background: SHADES[i],
                    color: light ? DEEP : '#F4FAF0',
                    '--w': `${58 + i * 10.5}%`,
                    '--wm': `${80 + i * 5}%`
                  } as CSSProperties
                }
                initial={false}
                animate={{ scaleX: go ? 1 : 0.2, opacity: go ? 1 : 0 }}
                transition={{ duration: 0.7, delay: go ? i * 0.12 : 0, ease: EASE }}
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-bold leading-tight sm:text-[17px]">{t.who}</p>
                  <p className={cn('text-[12.5px] font-semibold', light ? 'text-[#14382b]/70' : 'text-[#8FB7A0]')}>{t.tier}</p>
                </div>
                <p className={cn(G, 'text-[clamp(1.4rem,2.8vw,2.2rem)] font-bold leading-none tracking-[-0.03em]')}>
                  {t.price}
                  <span className="text-[14px] font-semibold opacity-60">{t.per}</span>
                </p>
              </motion.div>
            );
          })}
        </div>
        <p className="mt-6 text-[13px] font-medium text-[#0b1d16]/55">Proposed prices. Subscriptions only, no trade commissions.</p>
      </div>
    </section>
  );
};

/* ─── the film and the win ──────────────────────────────────────────── */

const DemoPlayer = () => {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const start = () => {
    setPlaying(true);
    ref.current?.play().catch(() => {});
  };
  return (
    <div className="relative overflow-hidden rounded-[22px] border border-[#2c4a3d] bg-black shadow-[0_40px_100px_-40px_rgba(0,0,0,0.9)]">
      <video
        ref={ref}
        className="block aspect-video w-full"
        src="/projects/farmora/demo.mp4"
        poster="/projects/farmora/demo-poster.jpg"
        playsInline
        preload="none"
        controls={playing}
        aria-label="Farmora 90 second demo film"
      />
      {!playing && (
        <button
          type="button"
          onClick={start}
          className="focus-ring group absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(6,17,12,0.2),rgba(6,17,12,0.65))]"
        >
          <span className="flex items-center gap-3 rounded-full bg-[#DCE96C] py-3 pl-3 pr-6 text-[16px] font-bold text-[#14382b] shadow-[0_20px_50px_-15px_rgba(220,233,108,0.6)] transition group-hover:scale-105">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#14382b] text-[#DCE96C]">
              <Play className="h-5 w-5 fill-current" />
            </span>
            Play the 90 second demo
          </span>
        </button>
      )}
    </div>
  );
};

const TEAM = [
  ['Ananya Redhu', 'Nanyang Technological University'],
  ['Tham Kei Lok', 'National University of Singapore'],
  ['Yashwardhan Singh Tomar', 'Nanyang Technological University'],
  ['Akshaya Gomathy Sankar', 'Rathinam Technical Campus'],
  ['Deepika Chandramohan', 'Rathinam Technical Campus'],
  ['Samarth Vijay Chaudhari', 'MIT Academy of Engineering, Alandi']
];

export const FmFinale = () => {
  const { ref, go } = useSeen(0.4);
  return (
    <section className={cn(BLEED, jakarta.className, 'not-prose my-16 overflow-hidden rounded-[36px] bg-[#06110c] text-[#F4FAF0]')}>
      <div className={cn(INNER, 'py-14 lg:py-20')}>
        <Eyebrow className="text-[#DCE96C]">See it run</Eyebrow>
        <h2 className={cn(G, 'mt-4 text-[clamp(2.6rem,6.6vw,5.6rem)] font-bold leading-[0.92] tracking-[-0.05em]')}>
          The whole thing, <span className="text-[#DCE96C]">in 90 seconds.</span>
        </h2>
        <div className="mt-10">
          <DemoPlayer />
          <p className="mt-3 text-[12px] text-[#6f9580]">
            Music:{' '}
            <a href={LINKS.music} target="_blank" rel="noreferrer" className="underline decoration-[#2c4a3d] underline-offset-2 hover:text-[#C9DCCF]">
              “Minimal Corporate Pulse” by BudgetPixel AI
            </a>
            , CC BY 4.0
          </p>
        </div>

        <div ref={ref} className="mt-16 grid grid-cols-1 items-end gap-8 border-t border-[#2c4a3d] pt-14 lg:mt-24 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-14">
          <motion.p
            className={cn(G, 'flex items-start text-[clamp(7rem,24vw,17rem)] font-bold leading-[0.78] tracking-[-0.07em] text-[#DCE96C]')}
            initial={false}
            animate={{ opacity: go ? 1 : 0, y: go ? 0 : 40 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            1st
            <Trophy className="ml-3 mt-2 h-[0.22em] w-[0.22em] text-[#F5B83D]" strokeWidth={2.2} />
          </motion.p>
          <div className="min-w-0 pb-2">
            <p className={cn(G, 'text-[clamp(1.7rem,3.4vw,2.7rem)] font-bold leading-[1.05] tracking-[-0.035em]')}>
              Sustainability and Climate Action track
            </p>
            <p className="mt-3 max-w-[560px] text-[16px] leading-relaxed text-[#C9DCCF]">
              Singapore-India Hackathon 2026 at SMU, 15 to 17 November. 20 teams, 120 students, 36 hours. The track
              was set by Singapore’s Ministry of Trade and Industry.
            </p>
          </div>
        </div>

        <h3 className={cn(G, 'mt-16 text-[clamp(1.8rem,3.6vw,2.8rem)] font-bold tracking-[-0.04em]')}>Team Holy Crop</h3>
        <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM.map(([n, u]) => {
            const me = n.startsWith('Yashwardhan');
            return (
              <li
                key={n}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border p-4',
                  me ? 'border-[#DCE96C]/60 bg-[#DCE96C]/10' : 'border-[#2c4a3d] bg-[#0f261e]'
                )}
              >
                <span className={cn(G, 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#173328] text-[16px] font-bold text-[#DCE96C]')}>
                  {n
                    .split(' ')
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')}
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-bold leading-tight">{n}</span>
                  <span className="block text-[12.5px] text-[#8FB7A0]">{u}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-[12px] text-[#6f9580]">
          Source:{' '}
          <a href={LINKS.smu} target="_blank" rel="noreferrer" className="underline decoration-[#2c4a3d] underline-offset-2 hover:text-[#C9DCCF]">
            SMU Newsroom, 18 November 2026
          </a>
        </p>

        <div className="mt-12 flex flex-wrap gap-3 text-[#F4FAF0]">
          <LinkBtn href={LINKS.live} solid>
            Try the live demo
          </LinkBtn>
          <LinkBtn href={LINKS.pitch}>Mobile pitch</LinkBtn>
          <LinkBtn href={LINKS.deck}>Investor deck</LinkBtn>
        </div>
      </div>
    </section>
  );
};
