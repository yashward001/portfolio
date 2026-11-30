'use client';

import { AnimatePresence, motion, useInView, useScroll, useTransform, type MotionValue } from 'framer-motion';
import {
  ArrowUpRight,
  CalendarCheck,
  Check,
  Compass,
  Heart,
  MapPin,
  MessageCircle,
  Music,
  Radio,
  SlidersHorizontal,
  Soup,
  Sunset,
  User,
  X
} from 'lucide-react';
import { Space_Grotesk } from 'next/font/google';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { useMotionOk, useTimeline } from '../kit';

/* Soft Launch, in its own brand: warm rose, Space Grotesk, romantic and editorial.
   Hero = a dictionary entry plus a story post that "hard launches" into a booked table.
   Then the incentive problem as raining hearts, one week of the product as a deck of
   stacking cards, the revenue model as a printing receipt, the market as rings, and the team.
   Only shipped features are shown as built; booking and venue data are labelled stubbed. */

const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap' });

const ROSE = '#FF2E63';
const DEEP = '#C00047';
const INK = '#140A0E';
const GRAD = 'bg-[linear-gradient(120deg,#FF2E63_0%,#C00047_100%)]';
const GRAD_TEXT = 'bg-[linear-gradient(100deg,#FF2E63_0%,#FF7A3D_55%,#C00047_100%)] bg-clip-text text-transparent';
/* Edge to edge, square: brand bands run the full width of the screen. */
const BLEED = 'relative ml-[calc(50%_-_50vw)] w-screen';
const WIDE = 'lg:ml-[calc(50%_-_min(590px,_50vw_-_40px))] lg:w-[min(1180px,_100vw_-_80px)]';

/** Runs a little sequence each time `play` turns true. Reduced motion: final step. */
const usePlay = (times: number[], play: boolean) => {
  const { mounted, ok } = useMotionOk();
  const [step, setStep] = useState(-1);
  useEffect(() => {
    if (!ok || !play) return;
    setStep(-1);
    const ts = times.map((t, i) => setTimeout(() => setStep(i), t * 1000));
    return () => ts.forEach(clearTimeout);
    // times are constant per screen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok, play]);
  return { step: mounted && !ok ? times.length - 1 : step, ok };
};

export const LogoMark = ({ size = 24, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="13 7 82 82" fill="none" aria-hidden className={cn('shrink-0', className)}>
    <defs>
      <linearGradient id="sl-mark" x1="20" y1="10" x2="86" y2="92" gradientUnits="userSpaceOnUse">
        <stop stopColor={ROSE} />
        <stop offset="1" stopColor={DEEP} />
      </linearGradient>
    </defs>
    <g transform="translate(58 40) rotate(-135) scale(1.22)">
      <path d="M0 17.5 C-9.5 12.5 -18 5.5 -18 -4.5 A10.8 10.8 0 0 1 0 -9.2 A10.8 10.8 0 0 1 18 -4.5 C18 5.5 9.5 12.5 0 17.5 Z" fill="url(#sl-mark)" />
    </g>
    <g stroke="url(#sl-mark)" strokeLinecap="round" strokeWidth="8.5">
      <path d="M22 64 L33 53" />
      <path d="M23.5 78.5 L42 60" />
      <path d="M35.5 84 L48 71.5" />
    </g>
  </svg>
);

const Status = ({ kind }: { kind: 'built' | 'stubbed' }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]',
      kind === 'built' ? 'bg-[#E7F8EE] text-[#0F7A3D]' : 'bg-[#FFF1D6] text-[#9A5B00]'
    )}
  >
    <span className={cn('h-1.5 w-1.5 rounded-full', kind === 'built' ? 'bg-[#16A34A]' : 'bg-[#F59E0B]')} />
    {kind === 'built' ? 'Built' : 'Stubbed'}
  </span>
);

/* ─── hero ──────────────────────────────────────────────────────────── */

export const SlHero = ({ meta, pitch, deck }: { meta: string; pitch?: string; deck?: string }) => (
  <header className={cn(BLEED, grotesk.className, 'mt-8 overflow-hidden bg-[#FFF4EF] text-[#140A0E]')}>
    <Aurora />
    <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-12 px-5 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10 lg:px-14 lg:py-16">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex items-center gap-2 text-[17px] font-semibold tracking-[-0.02em]">
            <LogoMark size={26} /> soft launch
          </span>
          <span className="rounded-full border border-[#140A0E]/15 bg-white/60 px-3 py-1 text-[12px] font-medium text-[#6A585F]">
            {meta}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#C00047] shadow-[0_6px_20px_-8px_rgba(192,0,71,0.45)]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF2E63]" /> Now building
          </span>
        </div>

        <h1 className="mt-8 text-[clamp(3.6rem,11.5vw,9.4rem)] font-semibold leading-[0.86] tracking-[-0.055em]">
          <span className="block">soft</span>
          <span className={cn('block pb-[0.08em]', GRAD_TEXT)}>launch</span>
          <span className="sr-only">: a dating app that ends in a booked table</span>
        </h1>
        <p className="mt-4 flex flex-wrap items-baseline gap-x-3 text-[#6A585F]">
          <span className="text-[17px]">/sɒft lɔːntʃ/</span>
          <span className="text-[15px] italic">noun</span>
        </p>

        <ol className="mt-7 max-w-[600px] space-y-4">
          <li className="flex gap-4">
            <span className="mt-1 text-[14px] font-semibold text-[#A2909A]">1.</span>
            <p className="text-[17px] leading-snug text-[#6A585F]">
              Posting the hand, not the face. Hinting there’s someone before making it official.
            </p>
          </li>
          <li className="flex gap-4">
            <span className="mt-1 text-[14px] font-semibold text-[#C00047]">2.</span>
            <p className="text-[clamp(1.25rem,2.4vw,1.6rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              A dating app for 18 to 25 year olds in Delhi NCR that ends in a{' '}
              <span className="text-[#C00047]">booked table</span>, not another chat thread.
            </p>
          </li>
        </ol>

        <div className="mt-8 flex flex-wrap gap-3">
          {pitch && (
            <a
              href={pitch}
              target="_blank"
              rel="noreferrer"
              className={cn(
                'focus-ring inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-semibold text-white shadow-[0_14px_30px_-12px_rgba(192,0,71,0.7)] transition hover:-translate-y-0.5',
                GRAD
              )}
            >
              Read the pitch <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
          {deck && (
            <a
              href={deck}
              target="_blank"
              rel="noreferrer"
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-[#140A0E]/15 bg-white px-5 py-3 text-[15px] font-semibold transition hover:-translate-y-0.5"
            >
              Investor deck <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>

      <div className="flex min-w-0 justify-center lg:justify-end">
        <StoryPost />
      </div>
    </div>

    <div className="relative border-t border-[#140A0E]/10 px-5 py-5 text-center sm:px-10">
      <p className="text-[clamp(1.1rem,2.6vw,1.6rem)] font-semibold tracking-[-0.02em]">
        You can’t soft launch someone you’ve <span className="text-[#C00047]">never met.</span>
      </p>
    </div>
  </header>
);

const Aurora = () => {
  const { ok } = useMotionOk();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {[
        { c: 'rgba(255,46,99,0.28)', x: '70%', y: '10%', s: 560, d: 14 },
        { c: 'rgba(255,149,0,0.18)', x: '90%', y: '70%', s: 460, d: 18 },
        { c: 'rgba(192,0,71,0.16)', x: '10%', y: '90%', s: 520, d: 16 }
      ].map((b, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full blur-3xl"
          style={{ left: b.x, top: b.y, width: b.s, height: b.s, background: b.c, translateX: '-50%', translateY: '-50%' }}
          animate={ok ? { x: [0, 40, -30, 0], y: [0, -30, 20, 0], scale: [1, 1.08, 0.95, 1] } : undefined}
          transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
};

/** A story post: cropped tight on two hands and two coffees, then it pulls back to the booked table. */
const StoryPost = () => {
  const { ref, step, ok } = useTimeline([0.4, 3.6, 7.6], 10.5, 0.3);
  const reveal = step >= 1;
  return (
    <div ref={ref} className="relative">
      <div className="absolute -inset-6 rounded-[44px] bg-[radial-gradient(circle,rgba(255,46,99,0.35),transparent_70%)] blur-2xl" aria-hidden />
      <div className="relative aspect-[9/16] w-[250px] overflow-hidden rounded-[30px] border-[5px] border-white bg-[#E9B596] shadow-[0_40px_80px_-30px_rgba(192,0,71,0.6)] sm:w-[290px]">
        <motion.svg
          viewBox="0 0 360 640"
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="A story post: two hands and two coffees, then the view widens to a reserved table for two"
          initial={false}
          animate={{ scale: reveal ? 1 : 2.5 }}
          style={{ transformOrigin: '50% 56%' }}
          transition={{ duration: ok ? 1.8 : 0, ease: [0.65, 0, 0.35, 1] }}
        >
          <Scene />
        </motion.svg>

        {/* story chrome */}
        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/35 to-transparent px-3 pb-8 pt-3">
          <div className="flex gap-1">
            {[0, 1].map((k) => (
              <span key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/40">
                <motion.span
                  className="block h-full origin-left bg-white"
                  initial={false}
                  animate={{ scaleX: k === 0 ? (step >= 0 ? 1 : 0) : reveal ? 1 : 0 }}
                  transition={{ duration: ok ? (k === 0 ? 3.2 : 3.6) : 0, ease: 'linear' }}
                />
              </span>
            ))}
          </div>
          <div className="mt-2.5 flex items-center gap-2 text-white">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-white">
              <LogoMark size={16} />
            </span>
            <span className="text-[12.5px] font-semibold">aarav</span>
            <span className="text-[12px] text-white/70">2h</span>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={reveal ? 'wide' : 'tight'}
            initial={ok ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-x-3 bottom-4 rounded-2xl bg-white/90 px-3.5 py-2.5 text-[12.5px] leading-snug shadow-lg backdrop-blur"
          >
            {reveal ? (
              <>
                <span className="font-semibold">table for two, booked.</span>
                <span className="block text-[#6A585F]">planned inside soft launch</span>
              </>
            ) : (
              <>
                <span className="font-semibold">no tags. no faces.</span>
                <span className="block text-[#6A585F]">deniable, for now</span>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="mt-3 text-center text-[11.5px] text-[#A2909A]">Illustration</p>
    </div>
  );
};

const Scene = () => (
  <g>
    <defs>
      <linearGradient id="sl-wood" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F2C4A6" />
        <stop offset="1" stopColor="#D98F6E" />
      </linearGradient>
    </defs>
    <rect width="360" height="640" fill="url(#sl-wood)" />
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M0 ${40 + i * 74} C120 ${30 + i * 74} 240 ${58 + i * 74} 360 ${44 + i * 74}`} stroke="#B9714F" strokeOpacity={0.18} strokeWidth={2} fill="none" />
    ))}

    {/* phone on the table */}
    <g transform="translate(40 92) rotate(-14)">
      <rect width="96" height="190" rx="18" fill={INK} />
      <rect x="6" y="8" width="84" height="174" rx="13" fill="#FFF4EF" />
      <rect x="16" y="26" width="64" height="64" rx="12" fill={ROSE} />
      <path d="M38 58 l7 7 l14 -16" stroke="white" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="16" y="104" width="64" height="9" rx="4.5" fill={INK} />
      <rect x="16" y="120" width="44" height="7" rx="3.5" fill="#A2909A" />
      <rect x="16" y="150" width="64" height="20" rx="10" fill={DEEP} />
    </g>

    {/* reserved tent card */}
    <g transform="translate(214 432) rotate(8)">
      <rect width="118" height="96" rx="10" fill="white" />
      <rect x="0" y="0" width="118" height="26" rx="10" fill={DEEP} />
      <rect x="0" y="14" width="118" height="12" fill={DEEP} />
      <text x="59" y="18" textAnchor="middle" fill="white" style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>
        RESERVED
      </text>
      <text x="59" y="52" textAnchor="middle" fill={INK} style={{ fontSize: 13, fontWeight: 600 }}>
        table for two
      </text>
      <text x="59" y="72" textAnchor="middle" fill="#6A585F" style={{ fontSize: 11 }}>
        Thu · 7:30 PM
      </text>
    </g>

    {/* two coffees */}
    {[
      { x: 128, y: 330 },
      { x: 236, y: 380 }
    ].map((c, i) => (
      <g key={i} transform={`translate(${c.x} ${c.y})`}>
        <ellipse cx="4" cy="8" rx="62" ry="60" fill="#000" opacity="0.08" />
        <circle r="58" fill="white" />
        <circle r="42" fill="#F7EEE8" />
        <circle r="33" fill="#7A4A32" />
        <path d="M0 14 C-8 8 -14 3 -14 -4 A7 7 0 0 1 0 -7 A7 7 0 0 1 14 -4 C14 3 8 8 0 14 Z" fill="#F3E2D3" />
        <rect x={i === 0 ? -76 : 46} y="-9" width="30" height="18" rx="9" fill="white" />
      </g>
    ))}

    {/* two hands reaching in, almost touching */}
    <g>
      <path d="M-40 600 L120 420" stroke={ROSE} strokeWidth="64" strokeLinecap="round" />
      <path d="M-40 600 L80 464" stroke={DEEP} strokeOpacity="0.25" strokeWidth="64" strokeLinecap="round" />
      <rect x="116" y="384" width="62" height="44" rx="22" transform="rotate(-48 147 406)" fill="#E3A584" />
      <rect x="150" y="372" width="34" height="16" rx="8" transform="rotate(-48 167 380)" fill="#E3A584" />
    </g>
    <g>
      <path d="M400 230 L250 328" stroke={INK} strokeWidth="60" strokeLinecap="round" />
      <rect x="196" y="320" width="60" height="42" rx="21" transform="rotate(-34 226 341)" fill="#C98A68" />
      <rect x="182" y="350" width="32" height="15" rx="7.5" transform="rotate(-34 198 357)" fill="#C98A68" />
    </g>
  </g>
);

/* ─── the incentive problem ─────────────────────────────────────────── */

const COLS = 8;
const ROWS = 4;
const DOTS = COLS * ROWS;
// illustrative: most likes pile onto a handful of profiles
const TOP: Record<number, number> = { 3: 9, 10: 8, 21: 7, 28: 6 };
const SPREAD = [1, 6, 13, 17, 24, 30];
const TYPICAL = [
  ...Object.entries(TOP).flatMap(([d, n]) => Array.from({ length: n }, () => Number(d))),
  ...SPREAD
];

export const SlFlip = () => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.35 });
  const { mounted, ok } = useMotionOk();
  const [mode, setMode] = useState<'typical' | 'ours'>('typical');
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!ok || !visible) return;
    const id = setTimeout(() => {
      setMode((m) => (m === 'typical' ? 'ours' : 'typical'));
      setCycle((c) => c + 1);
    }, 6000);
    return () => clearTimeout(id);
  }, [ok, visible, mode, cycle]);

  const shown = mounted && !ok ? 'ours' : mode;
  const targets = shown === 'typical' ? TYPICAL : Array.from({ length: DOTS }, (_, i) => i);
  const count = (d: number) => targets.filter((t) => t === d).length;
  const pos = (d: number) => ({ x: 40 + (d % COLS) * 70, y: 40 + Math.floor(d / COLS) * 70 });

  return (
    <section ref={ref} className={cn(WIDE, grotesk.className, 'not-prose my-16 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center')}>
      <div className="min-w-0">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#C00047]">The problem</p>
        <h2 className="mt-4 text-[clamp(2.1rem,4.6vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-[#140A0E]">
          Most apps earn more the longer you stay <span className={GRAD_TEXT}>single.</span>
        </h2>
        <p className="mt-5 max-w-[480px] text-[17px] leading-relaxed text-[#6A585F]">
          Likes pile up on a few profiles. Everyone else swipes for weeks, hears nothing back, and gets sold boosts. A couple
          that meets and deletes the app is lost revenue.
        </p>
        <p className="mt-5 text-[clamp(1.2rem,2.2vw,1.5rem)] font-semibold leading-snug tracking-[-0.02em] text-[#140A0E]">
          Soft Launch flips it: we only earn when people actually meet.
        </p>
      </div>

      <div className="min-w-0 rounded-[30px] bg-white p-5 shadow-[0_30px_60px_-30px_rgba(192,0,71,0.35)] sm:p-7">
        <div className="flex gap-1 rounded-full bg-[#FFF4EF] p-1 text-[13px] font-semibold" role="tablist">
          {(['typical', 'ours'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={shown === m}
              onClick={() => {
                setMode(m);
                setCycle((c) => c + 1);
              }}
              className={cn(
                'focus-ring relative flex-1 rounded-full px-3 py-2 transition-colors',
                shown === m ? 'text-white' : 'text-[#6A585F]'
              )}
            >
              {shown === m && (
                <motion.span layoutId="sl-flip-pill" className={cn('absolute inset-0 rounded-full', m === 'ours' ? GRAD : 'bg-[#140A0E]')} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
              )}
              <span className="relative">{m === 'typical' ? 'A typical week elsewhere' : 'A week on Soft Launch'}</span>
            </button>
          ))}
        </div>

        <svg viewBox="0 0 560 300" className="mt-5 block w-full" role="img" aria-label={shown === 'typical' ? 'Likes concentrate on four profiles' : 'Every profile gets one guaranteed match'}>
          {Array.from({ length: DOTS }, (_, d) => {
            const { x, y } = pos(d);
            const n = count(d);
            const hot = shown === 'typical' && n >= 6;
            return (
              <g key={d}>
                <circle cx={x} cy={y} r={22} fill={hot ? '#FFD7E3' : '#FFF4EF'} stroke={hot ? ROSE : '#E9D9DE'} strokeWidth={2} />
                <circle cx={x} cy={y - 5} r={6.5} fill={hot ? DEEP : '#CDB9C0'} />
                <path d={`M${x - 11} ${y + 13} q11 -12 22 0`} fill={hot ? DEEP : '#CDB9C0'} />
                {n > 0 && (
                  <motion.g
                    key={`${shown}-${cycle}-${d}`}
                    initial={ok ? { scale: 0, opacity: 0 } : false}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: ok ? 1.3 + (shown === 'typical' ? 0.2 : d * 0.02) : 0, type: 'spring', stiffness: 500, damping: 20 }}
                    style={{ transformOrigin: `${x + 17}px ${y - 17}px` }}
                  >
                    <circle cx={x + 17} cy={y - 17} r={11} fill={shown === 'ours' ? '#16A34A' : ROSE} />
                    <text x={x + 17} y={y - 13} textAnchor="middle" fill="white" style={{ fontSize: 12, fontWeight: 700 }}>
                      {n}
                    </text>
                  </motion.g>
                )}
              </g>
            );
          })}
          {/* hearts flying in from below */}
          {ok &&
            targets.map((d, k) => {
              const { x, y } = pos(d);
              return (
                <motion.path
                  key={`${shown}-${cycle}-${k}`}
                  d="M0 6 C-3.5 4 -7 1.5 -7 -2 A4 4 0 0 1 0 -3.5 A4 4 0 0 1 7 -2 C7 1.5 3.5 4 0 6 Z"
                  fill={ROSE}
                  initial={{ x: 280, y: 320, opacity: 0, scale: 1.4 }}
                  animate={{ x, y, opacity: [0, 1, 1, 0], scale: [1.4, 1.2, 1, 0.6] }}
                  transition={{ duration: 1.1, delay: k * (shown === 'typical' ? 0.025 : 0.03), ease: [0.22, 1, 0.36, 1] }}
                />
              );
            })}
        </svg>
        <p className="mt-3 flex items-center justify-between gap-3 text-[13px] text-[#6A585F]">
          <span>
            {shown === 'typical'
              ? 'Four profiles collect most of the likes.'
              : 'Everyone gets one guaranteed match a week. No paywall.'}
          </span>
          <span className="shrink-0 text-[11px] text-[#A2909A]">Illustrative</span>
        </p>
      </div>
    </section>
  );
};

/* ─── one week, as a deck of stacking cards ─────────────────────────── */

type Step = {
  day: string;
  title: string;
  body: string;
  status: 'built' | 'stubbed';
  theme: string;
  dark?: boolean;
  Screen: (p: { play: boolean }) => JSX.Element;
};

const STEPS: Step[] = [
  {
    day: 'Monday',
    title: 'Your match drops',
    body: 'Everyone gets one guaranteed match a week, not just the top profiles, and there’s no paywall. It’s a real match, so the chat works straight away.',
    status: 'built',
    theme: 'bg-[linear-gradient(135deg,#FF2E63_0%,#C00047_100%)] text-white',
    dark: true,
    Screen: (p) => <WeeklyScreen {...p} />
  },
  {
    day: 'Tuesday',
    title: 'Matched on what you love',
    body: 'Interests come first: food, music, nights out. The swipe deck only shows people whose preferences match both ways, filtered right inside Postgres.',
    status: 'built',
    theme: 'bg-white text-[#140A0E]',
    Screen: (p) => <InterestScreen {...p} />
  },
  {
    day: 'Wednesday',
    title: 'We plan the date',
    body: 'When you match, the app suggests venues ranked by the interests you actually share. Venue data is stubbed for now.',
    status: 'built',
    theme: 'bg-[#FFD7E3] text-[#140A0E]',
    Screen: (p) => <VenueScreen {...p} />
  },
  {
    day: 'Wednesday night',
    title: 'Propose. Accept. Done.',
    body: 'Either of you proposes a place and a time. The other accepts or declines, and both phones update live over Supabase Realtime.',
    status: 'built',
    theme: 'bg-[#140A0E] text-white',
    dark: true,
    Screen: (p) => <ProposeScreen {...p} />
  },
  {
    day: 'Thursday, 7:30 PM',
    title: 'The table is booked',
    body: 'This is where we earn: a fixed fee from the venue for every table booked, with a discount for you. Payments and real venue inventory come next, so booking is stubbed in the prototype.',
    status: 'stubbed',
    theme: 'bg-[#FFF4EF] text-[#140A0E]',
    Screen: (p) => <BookedScreen {...p} />
  },
  {
    day: 'Saturday',
    title: 'Soft launch it',
    body: 'After the date, turn it into a faceless story card (a matchbook, a receipt or a film frame) to hint there’s someone without showing who.',
    status: 'built',
    theme: 'bg-[linear-gradient(135deg,#FFE6DD_0%,#FFD7E3_100%)] text-[#140A0E]',
    Screen: (p) => <ShareScreen {...p} />
  }
];

export const SlWeek = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <section className={cn(WIDE, grotesk.className, 'not-prose my-20')}>
      <div className="mb-8 max-w-[720px]">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#C00047]">How it works</p>
        <h2 className="mt-4 text-[clamp(2.1rem,4.6vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-[#140A0E]">
          One week, from match to <span className={GRAD_TEXT}>table for two.</span>
        </h2>
        <p className="mt-4 text-[17px] text-[#6A585F]">Keep scrolling. Each day stacks on the last, like a deck of cards.</p>
      </div>
      <div ref={ref} className="relative">
        {STEPS.map((s, i) => (
          <StackCard key={s.day} s={s} i={i} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  );
};

const StackCard = ({ s, i, progress }: { s: Step; i: number; progress: MotionValue<number> }) => {
  const ref = useRef<HTMLDivElement>(null);
  const play = useInView(ref, { amount: 0.55 });
  const { ok } = useMotionOk();
  const n = STEPS.length;
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - 1 - i) * 0.035]);
  return (
    <div className="sticky pb-6" style={{ top: `calc(12px + ${i} * clamp(8px, 1.6vw, 18px))` }}>
      <motion.article
        ref={ref}
        style={ok ? { scale, transformOrigin: '50% 0%' } : undefined}
        className={cn(
          'relative grid grid-cols-1 items-center gap-4 overflow-hidden rounded-[28px] p-5 shadow-[0_-12px_40px_-18px_rgba(20,10,14,0.35)] sm:min-h-[min(84svh,660px)] sm:gap-6 sm:rounded-[32px] sm:p-10 lg:grid-cols-[1fr_auto] lg:gap-12 lg:p-14',
          s.theme
        )}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className={cn('text-[13px] font-semibold uppercase tracking-[0.16em]', s.dark ? 'text-white/70' : 'text-[#C00047]')}>
              {String(i + 1).padStart(2, '0')} · {s.day}
            </span>
            <Status kind={s.status} />
          </div>
          <h3 className="mt-3 text-[clamp(1.8rem,5vw,4.2rem)] font-semibold leading-[0.98] tracking-[-0.045em] sm:mt-4">{s.title}</h3>
          <p className={cn('mt-3 max-w-[460px] text-[14.5px] leading-relaxed sm:mt-4 sm:text-[17px]', s.dark ? 'text-white/75' : 'text-[#6A585F]')}>
            {s.body}
          </p>
        </div>
        {/* phones are drawn at a fixed size; on phones they are scaled down so the whole card fits on screen */}
        <div className="-my-[30px] flex scale-[0.84] justify-center sm:my-0 sm:scale-100">{s.Screen({ play })}</div>
      </motion.article>
    </div>
  );
};

/* phone + screens */

const Phone = ({ children, dark }: { children: ReactNode; dark?: boolean }) => (
  <div
    className={cn(
      'relative aspect-[9/18.5] w-[176px] shrink-0 overflow-hidden rounded-[32px] border-[6px] bg-white text-[#140A0E] sm:w-[224px]',
      dark ? 'border-white/90 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]' : 'border-[#140A0E] shadow-[0_30px_60px_-24px_rgba(192,0,71,0.55)]'
    )}
  >
    <span className="absolute left-1/2 top-2 z-20 h-[16px] w-[62px] -translate-x-1/2 rounded-full bg-[#140A0E]" />
    <div className="absolute inset-0 flex flex-col px-2.5 pb-2.5 pt-8 text-[10px] sm:px-3 sm:text-[11px]">{children}</div>
  </div>
);

const TabBar = ({ active }: { active: number }) => (
  <div className="mt-auto flex justify-around border-t border-[#140A0E]/10 pt-2 text-[#A2909A]">
    {[Compass, MapPin, Heart, MessageCircle, User].map((I, k) => (
      <I key={k} className={cn('h-3.5 w-3.5 sm:h-4 sm:w-4', k === active && 'text-[#FF2E63]')} />
    ))}
  </div>
);

const Avatar = ({ letter, size = 34 }: { letter: string; size?: number }) => (
  <span
    className={cn('grid shrink-0 place-items-center rounded-full font-semibold text-white', GRAD)}
    style={{ width: size, height: size, fontSize: size * 0.42 }}
  >
    {letter}
  </span>
);

const SHARED = ['Ramen', 'Indie gigs', 'Rooftops'];

const WeeklyScreen = ({ play }: { play: boolean }) => {
  const { step, ok } = usePlay([0.25, 0.9, 1.5], play);
  return (
    <Phone dark>
      <p className="text-[13px] font-semibold sm:text-[15px]">Matches</p>
      <motion.div
        initial={false}
        animate={{ y: step >= 0 ? 0 : -24, opacity: step >= 0 ? 1 : 0 }}
        transition={ok ? { type: 'spring', stiffness: 320, damping: 22 } : { duration: 0 }}
        className="relative mt-2.5 rounded-2xl p-[2px]"
        style={{ background: `linear-gradient(120deg, ${ROSE}, #FF9500, ${DEEP})` }}
      >
        {step >= 1 && ok && (
          <motion.span
            className="absolute -inset-1 rounded-[18px] border-2 border-[#FF2E63]"
            initial={{ opacity: 0.9, scale: 1 }}
            animate={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 1.1, repeat: 2 }}
          />
        )}
        <div className="rounded-[14px] bg-white p-2.5">
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-[#C00047] sm:text-[9px]">Match of the week</p>
          <div className="mt-2 flex items-center gap-2">
            <Avatar letter="R" />
            <div>
              <p className="font-semibold">Riya, 22</p>
              <p className="text-[#6A585F]">3 shared interests</p>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {SHARED.map((s, k) => (
              <motion.span
                key={s}
                initial={false}
                animate={{ opacity: step >= 2 ? 1 : 0, scale: step >= 2 ? 1 : 0.6 }}
                transition={{ delay: ok ? k * 0.08 : 0 }}
                className="rounded-full bg-[#FFD7E3] px-1.5 py-0.5 text-[9px] font-medium text-[#C00047]"
              >
                {s}
              </motion.span>
            ))}
          </div>
          <p className="mt-2 rounded-full bg-[#140A0E] py-1 text-center text-[9.5px] font-semibold text-white">Say hi</p>
        </div>
      </motion.div>
      <div className="mt-3 space-y-2 opacity-50">
        {[0, 1, 2].map((k) => (
          <div key={k} className="flex items-center gap-2">
            <span className="h-7 w-7 rounded-full bg-[#F1E4E8]" />
            <span className="h-2 flex-1 rounded-full bg-[#F1E4E8]" />
          </div>
        ))}
      </div>
      <TabBar active={3} />
    </Phone>
  );
};

const INTERESTS = ['Ramen', 'Pottery', 'Indie gigs', 'Rooftops', 'Hiking'];

const InterestScreen = ({ play }: { play: boolean }) => {
  const { step, ok } = usePlay([0.3, 0.8, 1.3, 1.9, 2.5], play);
  const lit = (s: string) => SHARED.indexOf(s) >= 0 && step >= 1 + SHARED.indexOf(s);
  return (
    <Phone>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold sm:text-[15px]">Discover</p>
        <SlidersHorizontal className="h-3.5 w-3.5 text-[#6A585F]" />
      </div>
      <motion.div
        initial={false}
        animate={{ rotate: step >= 4 && ok ? [0, 3, 0] : 0 }}
        transition={{ duration: 0.5 }}
        className="relative mt-2 flex-1 overflow-hidden rounded-2xl"
        style={{ background: `linear-gradient(160deg, #FFB199 0%, ${ROSE} 55%, ${DEEP} 100%)` }}
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full opacity-25" aria-hidden>
          <circle cx="50" cy="38" r="16" fill="white" />
          <path d="M20 100 C24 70 76 70 80 100 Z" fill="white" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-2.5 text-white">
          <p className="text-[13px] font-semibold">Riya, 22</p>
          <p className="text-[9.5px] text-white/80">
            {step >= 3 ? <span className="font-semibold text-white">3 interests in common</span> : 'Hauz Khas · 4 km'}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {INTERESTS.map((s) => (
              <motion.span
                key={s}
                initial={false}
                animate={{ scale: lit(s) && ok ? [1, 1.18, 1] : 1 }}
                transition={{ duration: 0.35 }}
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-medium transition-colors duration-300',
                  lit(s) ? 'bg-white text-[#C00047]' : 'bg-white/20 text-white'
                )}
              >
                {lit(s) && <Check className="h-2.5 w-2.5" />}
                {s}
              </motion.span>
            ))}
          </div>
        </div>
      </motion.div>
      <div className="mt-2 flex justify-center gap-4">
        <span className="grid h-8 w-8 place-items-center rounded-full border border-[#140A0E]/15 text-[#6A585F]">
          <X className="h-4 w-4" />
        </span>
        <motion.span
          initial={false}
          animate={{ scale: step >= 4 && ok ? [1, 1.25, 1] : 1 }}
          className={cn('grid h-8 w-8 place-items-center rounded-full text-white', GRAD)}
        >
          <Heart className="h-4 w-4 fill-white" />
        </motion.span>
      </div>
      <TabBar active={0} />
    </Phone>
  );
};

const VENUES = [
  { id: 'roof', name: 'Rooftop lounge', area: 'Connaught Place', shared: 1, Icon: Sunset, price: '₹₹₹' },
  { id: 'cafe', name: 'Live music café', area: 'Shahpur Jat', shared: 1, Icon: Music, price: '₹₹' },
  { id: 'ramen', name: 'Ramen bar', area: 'Hauz Khas', shared: 2, Icon: Soup, price: '₹₹' }
];

const VenueScreen = ({ play }: { play: boolean }) => {
  const { step, ok } = usePlay([0.3, 1.1, 1.8], play);
  const list = step >= 1 ? [...VENUES].sort((a, b) => b.shared - a.shared) : VENUES;
  return (
    <Phone>
      <p className="text-[13px] font-semibold sm:text-[15px]">Plan the date</p>
      <p className="text-[#6A585F]">with Riya</p>
      <motion.p
        initial={false}
        animate={{ opacity: step >= 1 ? 1 : 0 }}
        className="mt-2 inline-flex w-fit items-center gap-1 rounded-full bg-[#FFD7E3] px-2 py-0.5 text-[9px] font-semibold text-[#C00047]"
      >
        <Heart className="h-2.5 w-2.5 fill-[#C00047]" /> ranked by what you share
      </motion.p>
      <ul className="mt-2 space-y-1.5">
        {list.map((v, k) => (
          <motion.li
            key={v.id}
            layout={ok}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className={cn('flex items-center gap-2 rounded-xl border p-1.5', k === 0 && step >= 1 ? 'border-[#FF2E63] bg-[#FFF4EF]' : 'border-[#140A0E]/10')}
          >
            <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white', k === 0 && step >= 1 ? GRAD : 'bg-[#CDB9C0]')}>
              <v.Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{v.name}</span>
              <span className="block truncate text-[9px] text-[#6A585F]">
                {v.area} · {v.price}
              </span>
            </span>
            <span className="text-[9px] font-semibold text-[#C00047]">{v.shared}♥</span>
          </motion.li>
        ))}
      </ul>
      <motion.p
        initial={false}
        animate={{ opacity: step >= 2 ? 1 : 0, y: step >= 2 ? 0 : 6 }}
        className={cn('mt-auto rounded-full py-1.5 text-center text-[10px] font-semibold text-white', GRAD)}
      >
        Propose Ramen bar
      </motion.p>
      <TabBar active={1} />
    </Phone>
  );
};

const ProposeScreen = ({ play }: { play: boolean }) => {
  const { step, ok } = usePlay([0.25, 0.8, 1.5, 2.6, 3.2], play);
  const pop = (on: boolean, from: 'l' | 'r') => ({
    initial: false as const,
    animate: { opacity: on ? 1 : 0, x: on ? 0 : from === 'l' ? -10 : 10 },
    transition: { duration: ok ? 0.3 : 0 }
  });
  return (
    <Phone dark>
      <div className="flex items-center gap-2 border-b border-[#140A0E]/10 pb-2">
        <Avatar letter="R" size={24} />
        <p className="font-semibold">Riya</p>
        <motion.span
          initial={false}
          animate={{ opacity: step >= 4 ? 1 : 0 }}
          className="ml-auto inline-flex items-center gap-1 text-[8.5px] font-semibold text-[#16A34A]"
        >
          <Radio className="h-2.5 w-2.5" /> live
        </motion.span>
      </div>
      <div className="mt-2 flex flex-1 flex-col gap-1.5">
        <motion.p {...pop(step >= 0, 'r')} className="max-w-[80%] self-end rounded-2xl rounded-br-md bg-[#140A0E] px-2 py-1 text-white">
          found a ramen place we’d both like
        </motion.p>
        <motion.p {...pop(step >= 1, 'l')} className="max-w-[80%] rounded-2xl rounded-bl-md bg-[#F4ECEF] px-2 py-1">
          omg yes. when?
        </motion.p>
        <motion.div {...pop(step >= 2, 'r')} className="mt-1 self-end rounded-2xl border border-[#FF2E63]/40 bg-[#FFF4EF] p-2">
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.12em] text-[#C00047]">You proposed</p>
          <p className="mt-0.5 font-semibold">Ramen bar, Hauz Khas</p>
          <p className="text-[#6A585F]">Thu · 7:30 PM</p>
          <div className="mt-1.5 flex gap-1">
            <AnimatePresence mode="wait" initial={false}>
              {step >= 3 ? (
                <motion.span
                  key="ok"
                  initial={ok ? { scale: 0.6, opacity: 0 } : false}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#16A34A] py-1 text-[9.5px] font-semibold text-white"
                >
                  <Check className="h-3 w-3" /> Riya accepted
                </motion.span>
              ) : (
                <motion.span key="wait" exit={{ opacity: 0 }} className="flex-1 rounded-full bg-[#140A0E]/10 py-1 text-center text-[9.5px] text-[#6A585F]">
                  waiting for Riya…
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
      <TabBar active={3} />
    </Phone>
  );
};

const BookedScreen = ({ play }: { play: boolean }) => {
  const { step, ok } = usePlay([0.3, 1.1, 1.7], play);
  return (
    <Phone>
      <p className="text-[13px] font-semibold sm:text-[15px]">Your dates</p>
      <motion.div
        initial={false}
        animate={{ y: step >= 0 ? 0 : 30, opacity: step >= 0 ? 1 : 0 }}
        transition={ok ? { type: 'spring', stiffness: 260, damping: 22 } : { duration: 0 }}
        className="relative mt-3 overflow-hidden rounded-2xl text-white"
      >
        <div className={cn('p-3', GRAD)}>
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.16em] text-white/75">Table for two</p>
          <p className="mt-1 text-[15px] font-semibold leading-tight sm:text-[17px]">Ramen bar</p>
          <p className="text-white/80">Hauz Khas</p>
          <div className="mt-2 flex items-center gap-1.5 text-[10px]">
            <CalendarCheck className="h-3.5 w-3.5" /> Thu · 7:30 PM
          </div>
        </div>
        <div className="relative h-0 border-t-2 border-dashed border-white/80" />
        <div className="bg-white p-3 text-[#140A0E]">
          <div className="flex items-center justify-between">
            <span className="text-[#6A585F]">with Riya</span>
            <span className="rounded-full bg-[#FFD7E3] px-1.5 py-0.5 text-[8.5px] font-semibold text-[#C00047]">date discount</span>
          </div>
          <div className="mt-2 flex h-6 gap-[2px]" aria-hidden>
            {Array.from({ length: 26 }, (_, k) => (
              <span key={k} className="h-full bg-[#140A0E]" style={{ width: (k * 7) % 3 === 0 ? 3 : 1.5 }} />
            ))}
          </div>
        </div>
        <motion.span
          initial={false}
          animate={{ opacity: step >= 1 ? 1 : 0, scale: step >= 1 ? 1 : 2, rotate: -14 }}
          transition={ok ? { type: 'spring', stiffness: 420, damping: 16 } : { duration: 0 }}
          className="absolute right-2 top-9 rounded-md border-2 border-white px-1.5 py-0.5 text-[11px] font-bold tracking-[0.14em] text-white"
        >
          BOOKED
        </motion.span>
      </motion.div>
      <motion.p initial={false} animate={{ opacity: step >= 2 ? 1 : 0 }} className="mt-3 text-center text-[#6A585F]">
        added to both calendars
      </motion.p>
      <TabBar active={1} />
    </Phone>
  );
};

const ShareScreen = ({ play }: { play: boolean }) => {
  const { step, ok } = usePlay([0.2, 0.6, 1.0], play);
  const cards = [
    { k: 'matchbook', r: -12, x: -70, el: <Matchbook /> },
    { k: 'receipt', r: 0, x: 0, el: <Receipt /> },
    { k: 'film', r: 12, x: 70, el: <Film /> }
  ];
  return (
    <div className="relative h-[330px] w-[290px] sm:h-[400px] sm:w-[360px]" role="img" aria-label="Three faceless story cards: a matchbook, a receipt and a film frame">
      {cards.map((c, i) => (
        <motion.div
          key={c.k}
          initial={false}
          animate={{
            x: step >= i ? c.x : 0,
            rotate: step >= i ? c.r : 0,
            y: step >= i ? (i === 1 ? -10 : 10) : 30,
            opacity: step >= i ? 1 : 0
          }}
          transition={ok ? { type: 'spring', stiffness: 220, damping: 20 } : { duration: 0 }}
          className="absolute left-1/2 top-1/2 -ml-[70px] -mt-[124px] h-[248px] w-[140px] sm:-ml-[85px] sm:-mt-[150px] sm:h-[300px] sm:w-[170px]"
          style={{ zIndex: i === 1 ? 3 : 1 }}
        >
          {c.el}
        </motion.div>
      ))}
    </div>
  );
};

const Matchbook = () => (
  <div className="flex h-full flex-col justify-between rounded-[18px] bg-[#C00047] p-3 text-white shadow-xl">
    <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-white/75">Soft launch · matchbook №01</p>
    <div>
      <p className="text-[18px] font-semibold leading-[1.05] sm:text-[22px]">somewhere in the city</p>
      <p className="mt-1 text-[10px] italic text-white/80">we struck a match</p>
      <div className="mt-3 space-y-1" aria-hidden>
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className="block h-[3px] rounded-full bg-white/30" style={{ width: `${90 - k * 12}%` }} />
        ))}
      </div>
    </div>
    <p className="flex justify-between text-[8px] text-white/70">
      <span>THU</span>
      <span>soft launch</span>
    </p>
  </div>
);

const Receipt = () => (
  <div className="flex h-full flex-col rounded-[6px] bg-white p-3 font-mono text-[8.5px] text-[#140A0E] shadow-xl sm:text-[9.5px]">
    <p className="text-center text-[11px] font-bold tracking-[0.2em]">SOFT LAUNCH</p>
    <p className="text-center text-[#6A585F]">· date receipt ·</p>
    <div className="my-2 border-t border-dashed border-[#140A0E]/30" />
    {[
      ['2 × ramen', '♥'],
      ['1 × long talk', '♥'],
      ['shared dessert', '♥'],
      ['walk after', '♥']
    ].map(([a, b]) => (
      <p key={a} className="flex justify-between">
        <span>{a}</span>
        <span className="text-[#C00047]">{b}</span>
      </p>
    ))}
    <div className="my-2 border-t border-dashed border-[#140A0E]/30" />
    <p className="flex justify-between font-bold">
      <span>TOTAL</span>
      <span>worth it</span>
    </p>
    <p className="mt-auto text-center text-[#6A585F]">thank you, come again</p>
  </div>
);

const Film = () => (
  <div className="flex h-full flex-col rounded-[10px] bg-[#140A0E] p-2 text-white shadow-xl">
    <div className="flex justify-between px-1" aria-hidden>
      {Array.from({ length: 7 }, (_, k) => (
        <span key={k} className="h-2 w-2.5 rounded-[2px] bg-white/25" />
      ))}
    </div>
    <div className="mt-2 grid flex-1 place-items-center rounded-[6px] bg-[linear-gradient(160deg,#FFB199,#FF2E63_60%,#C00047)] p-2 text-center text-[8px] font-semibold uppercase leading-tight tracking-[0.14em] text-white/90">
      your photo
      <br />
      hands · cups · cropped
    </div>
    <p className="mt-2 flex justify-between px-1 font-mono text-[8px] text-white/60">
      <span>SL·35MM</span>
      <span>soft launch</span>
    </p>
    <div className="mt-1.5 flex justify-between px-1" aria-hidden>
      {Array.from({ length: 7 }, (_, k) => (
        <span key={k} className="h-2 w-2.5 rounded-[2px] bg-white/25" />
      ))}
    </div>
  </div>
);

/* ─── business model, as a receipt that prints ──────────────────────── */

const LINES: { item: string; how: string; strong?: boolean }[] = [
  { item: 'Table for two, booked', how: 'venue pays a fixed fee' },
  { item: 'Flowers and gifts', how: 'partner commission' },
  { item: 'Venue spotlight', how: 'paid placement in date plans' },
  { item: 'Premium extras', how: 'optional' }
];

export const SlReceipt = () => {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.4 });
  const { mounted, ok } = useMotionOk();
  const go = mounted && (!ok || seen);
  return (
    <section ref={ref} className={cn(WIDE, grotesk.className, 'not-prose my-20 grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_auto] lg:gap-16')}>
      <div className="min-w-0">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#C00047]">Business model</p>
        <h2 className="mt-4 text-[clamp(2.1rem,4.6vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-[#140A0E]">
          Revenue grows with dates, <span className={GRAD_TEXT}>not with frustration.</span>
        </h2>
        <p className="mt-5 max-w-[460px] text-[17px] leading-relaxed text-[#6A585F]">
          Every line on this receipt depends on two people actually meeting. Everything you need to get a date stays free.
        </p>
      </div>

      <div className="relative mx-auto w-full max-w-[380px]">
        {/* printer slot */}
        <div className="relative z-10 h-5 rounded-full bg-[#140A0E] shadow-[0_10px_20px_-8px_rgba(20,10,14,0.6)]" />
        <div className="-mt-2.5 overflow-hidden px-4">
          <motion.div
            initial={false}
            animate={{ y: go ? 0 : '-101%' }}
            transition={{ duration: ok ? 2.2 : 0, ease: [0.45, 0, 0.2, 1] }}
            className="relative bg-white px-6 pb-8 pt-8 font-mono text-[12.5px] text-[#140A0E] shadow-[0_30px_50px_-30px_rgba(192,0,71,0.5)] [mask-image:linear-gradient(-45deg,transparent_8px,black_0),linear-gradient(45deg,transparent_8px,black_0)] [mask-position:bottom] [mask-repeat:repeat-x] [mask-size:16px_100%] sm:text-[13.5px]"
          >
            <p className="text-center text-[16px] font-bold tracking-[0.24em]">SOFT LAUNCH</p>
            <p className="mt-1 text-center text-[#6A585F]">· how we earn ·</p>
            <div className="my-4 border-t border-dashed border-[#140A0E]/30" />
            <ul className="space-y-3">
              {LINES.map((l, i) => (
                <motion.li
                  key={l.item}
                  initial={false}
                  animate={{ opacity: go ? 1 : 0 }}
                  transition={{ delay: ok ? 0.6 + i * 0.3 : 0 }}
                >
                  <p className="flex items-baseline gap-2 font-semibold">
                    <span className="shrink-0">{l.item}</span>
                    <span className="min-w-0 flex-1 overflow-hidden whitespace-nowrap text-[#140A0E]/25">
                      ·························································
                    </span>
                  </p>
                  <p className="text-right text-[#6A585F]">{l.how}</p>
                </motion.li>
              ))}
            </ul>
            <div className="my-4 border-t border-dashed border-[#140A0E]/30" />
            <p className="flex items-baseline justify-between text-[15px] font-bold">
              <span>Getting a date</span>
              <span className="rounded bg-[#FFD7E3] px-2 text-[#C00047]">FREE</span>
            </p>
            <p className="mt-5 text-center text-[#6A585F]">we earn when you meet</p>
            <p className="text-center text-[#6A585F]">thank you, come again</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

/* ─── market, as rings closing in on Delhi NCR ──────────────────────── */

const RINGS = [
  { r: 200, value: 17, unit: 'M', label: 'Tier 1 India, aged 18 to 25' },
  { r: 150, value: 25, unit: '%', label: 'use dating apps', mult: true },
  { r: 104, value: 17.5, unit: '%', label: 'upper income', mult: true },
  { r: 62, value: 750, unit: 'K', label: 'intentional daters (SAM)' },
  { r: 30, value: 205, unit: 'K', label: 'reachable in Delhi NCR, year one (SOM)' }
];

export const SlRings = () => {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const { mounted, ok } = useMotionOk();
  const go = mounted && (!ok || seen);
  return (
    <section ref={ref} className={cn(BLEED, grotesk.className, 'not-prose my-20 overflow-hidden bg-[#140A0E] text-white')}>
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-10 px-5 py-12 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:px-14 lg:py-16">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#FF7A9C]">Market</p>
          <h2 className="mt-4 text-[clamp(2.1rem,4.6vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            Start small. <span className={GRAD_TEXT}>Start in Delhi.</span>
          </h2>
          <p className="mt-6 text-[clamp(3.6rem,9vw,6.5rem)] font-semibold leading-none tracking-[-0.05em]">
            $<Count to={1.4} go={go} decimals={1} />B
          </p>
          <p className="mt-2 max-w-[380px] text-[15px] text-white/60">India’s dating app market, projected for 2030.</p>
          <p className="mt-6 max-w-[420px] text-[15px] leading-relaxed text-white/60">
            Bottom up, we start with 18 to 25 year olds in Delhi NCR: the city we live in, and the people we are.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <svg viewBox="0 0 440 440" className="mx-auto block w-full max-w-[400px]" role="img" aria-label="Market rings narrowing from 17 million to 205 thousand">
            {RINGS.map((g, i) => (
              <motion.circle
                key={g.r}
                cx={220}
                cy={220}
                r={g.r}
                initial={false}
                animate={{ scale: go ? 1 : 0.2, opacity: go ? 1 : 0 }}
                transition={{ delay: ok ? i * 0.35 : 0, duration: ok ? 0.9 : 0, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: '220px 220px' }}
                fill={i === RINGS.length - 1 ? ROSE : i === RINGS.length - 2 ? 'rgba(255,46,99,0.28)' : 'none'}
                stroke={i < 3 ? 'rgba(255,255,255,0.28)' : ROSE}
                strokeWidth={i < 3 ? 1.5 : 2}
                strokeDasharray={i === 1 || i === 2 ? '5 7' : undefined}
              />
            ))}
            {go && ok && (
              <motion.circle
                cx={220}
                cy={220}
                r={30}
                fill="none"
                stroke={ROSE}
                strokeWidth={2}
                initial={{ scale: 1, opacity: 0.8 }}
                animate={{ scale: 2.2, opacity: 0 }}
                transition={{ delay: 2, duration: 1.6, repeat: Infinity, repeatDelay: 0.6 }}
                style={{ transformOrigin: '220px 220px' }}
              />
            )}
            <g transform="translate(220 220)">
              <MapPin x={-9} y={-11} width={18} height={18} color="white" />
            </g>
          </svg>

          <ol className="space-y-3">
            {RINGS.map((g, i) => (
              <motion.li
                key={g.label}
                initial={false}
                animate={{ opacity: go ? 1 : 0, x: go ? 0 : 12 }}
                transition={{ delay: ok ? 0.3 + i * 0.35 : 0 }}
                className="flex items-baseline gap-3"
              >
                <span className={cn('w-[86px] shrink-0 text-right text-[22px] font-semibold tracking-[-0.03em]', i >= 3 ? 'text-[#FF2E63]' : 'text-white')}>
                  {g.mult ? '×' : ''}
                  <Count to={g.value} go={go} decimals={g.value % 1 ? 1 : 0} />
                  {g.unit}
                </span>
                <span className="text-[13.5px] leading-snug text-white/60">{g.label}</span>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

const Count = ({ to, go, decimals = 0 }: { to: number; go: boolean; decimals?: number }) => {
  const { mounted, ok } = useMotionOk();
  const [v, setV] = useState(to);
  const started = useRef(false);
  useEffect(() => {
    if (!go || !ok || started.current) return;
    started.current = true;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const u = Math.min(1, (now - t0) / 1400);
      setV(to * (1 - Math.pow(1 - u, 3)));
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    setV(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [go, ok, to]);
  return <>{(mounted && !ok ? to : v).toFixed(decimals)}</>;
};

/* ─── team ──────────────────────────────────────────────────────────── */

export const SlTeam = ({ pitch, deck }: { pitch?: string; deck?: string }) => (
  <section className={cn(BLEED, grotesk.className, 'not-prose relative my-20 overflow-hidden text-white', GRAD)}>
    <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 opacity-20">
      <LogoMark size={420} className="[&_path]:!fill-white [&_path]:!stroke-white" />
    </div>
    <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 gap-10 px-5 py-12 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:px-14 lg:py-16">
      <div className="min-w-0">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/75">The team</p>
        <h2 className="mt-4 text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[1] tracking-[-0.045em]">
          Built by the people it’s for.
        </h2>
        <p className="mt-5 max-w-[480px] text-[17px] leading-relaxed text-white/80">
          We’re Gen Z daters ourselves, from the exact group we’re building for. We know what makes our generation download,
          stay and actually show up.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {[
            { n: 'Tushar Kapoor', i: 'TK' },
            { n: 'Yashwardhan Singh Tomar', i: 'YS' }
          ].map((f) => (
            <div key={f.n} className="flex items-center gap-3 rounded-2xl bg-white/[0.14] p-3 backdrop-blur">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-[15px] font-bold text-[#C00047]">{f.i}</span>
              <span>
                <span className="block text-[15px] font-semibold leading-tight">{f.n}</span>
                <span className="block text-[13px] text-white/70">Co-founder</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="min-w-0 rounded-[28px] bg-white p-6 text-[#140A0E] shadow-[0_30px_60px_-24px_rgba(20,10,14,0.5)] sm:p-8">
        <p className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold leading-tight tracking-[-0.03em]">We’re raising.</p>
        <p className="mt-2 text-[15px] leading-relaxed text-[#6A585F]">The pitch and the investor deck have the full story.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {pitch && (
            <a href={pitch} target="_blank" rel="noreferrer" className={cn('focus-ring inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-semibold text-white', GRAD)}>
              Read the pitch <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
          {deck && (
            <a href={deck} target="_blank" rel="noreferrer" className="focus-ring inline-flex items-center gap-2 rounded-full border border-[#140A0E]/15 px-5 py-3 text-[15px] font-semibold">
              Investor deck <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  </section>
);

/** MDX can't pass props, so the team section carries its own links (the same public pitch and deck). */
export const SlTeamLinks = () => <SlTeam pitch="https://soft-launch-pitch.vercel.app" deck="https://soft-launch-deck.vercel.app" />;
