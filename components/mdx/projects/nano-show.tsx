'use client';

import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll } from 'framer-motion';
import { Check, Github } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { useMotionOk, useTimeline } from '../kit';
import { COMMANDS, RECORD, REPLAY, cmdText, evText, type Book, type Cmd, type Ev } from './nanoexchange';

/* NanoExchange, told as a dark trading-floor piece: a hero where the toy engine records, replays
   and flips two 64-bit hashes on a split-flap board, then a pinned sideways tape that follows
   one command stream through the engine. Every number comes from the toy engine in
   nanoexchange.tsx, which really runs in the page. */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

const N = COMMANDS.length;
const LEVELS = [103, 102, 101, 100, 99];
const HEX = '0123456789abcdef';
const BLANK = `0x${'·'.repeat(16)}`;
const SAME_EVENTS = RECORD.frames.map((f, i) => JSON.stringify(f.events) === JSON.stringify(REPLAY.frames[i]!.events));
const MATCH = RECORD.hash === REPLAY.hash;

/** 12px gutter each side, full viewport width otherwise. */
const BLEED = 'relative ml-[calc(50%_-_50vw_+_12px)] w-[calc(100vw_-_24px)]';
const INK = 'bg-[#0c0c0d]';

const levelQty = (book: Book | null, px: number) => {
  const bids = book?.bids.get(px) ?? [];
  const asks = book?.asks.get(px) ?? [];
  return { side: bids.length ? 'B' : asks.length ? 'S' : null, orders: bids.length ? bids : asks };
};

/* ─── hero ──────────────────────────────────────────────────────────── */

// steps: 0..N-1 record · N record hash · N+1..2N replay · 2N+1 replay hash · 2N+2 match
const HERO_T = [
  ...COMMANDS.map((_, i) => 0.9 + i * 0.5),
  0.9 + N * 0.5 + 0.4,
  ...COMMANDS.map((_, i) => 0.9 + N * 0.5 + 1.9 + i * 0.13),
  0.9 + N * 0.5 + 1.9 + N * 0.13 + 0.3,
  0.9 + N * 0.5 + 1.9 + N * 0.13 + 1.2
];
const LINES = ['Same commands.', 'Same events.', 'Same hash.'];

export const NanoHero = ({ meta, stack, repo }: { meta: string; stack: string[]; repo?: string }) => {
  const { ref, step, ok } = useTimeline(HERO_T, HERO_T[HERO_T.length - 1]! + 4, 0.2);
  const replaying = step > N;
  const idx = step < 0 ? -1 : step < N ? step : step === N ? N - 1 : Math.min(step - N - 1, N - 1);
  const run = replaying ? REPLAY : RECORD;
  const frame = idx >= 0 ? run.frames[idx]! : null;
  const fills = (frame?.events.filter((e) => e.t === 'Fill') ?? []) as Extract<Ev, { t: 'Fill' }>[];
  const recHash = step >= N;
  const repHash = step >= 2 * N + 1;
  const matched = step >= 2 * N + 2;

  return (
    <header className={cn(BLEED, INK, 'mt-8 overflow-hidden rounded-[32px] text-white')}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_25%_15%,black,transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,hsl(var(--accent)/0.22),transparent_65%)]"
      />

      <div
        ref={ref}
        className="relative mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-5 pb-8 pt-9 sm:px-10 sm:pt-12 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:px-14 lg:pb-12 lg:pt-16"
      >
        <div className="min-w-0">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-white/45">{meta}</p>
          <h1 className="mt-6">
            <span className="block font-mono text-[15px] font-semibold uppercase tracking-[0.24em] text-accent">
              NanoExchange
            </span>
            <span className="mt-4 block text-[clamp(2.8rem,7.2vw,6.2rem)] font-bold leading-[0.95] tracking-[-0.045em]">
              {LINES.map((l, i) => (
                <span key={l} className="block overflow-hidden pb-[0.06em]">
                  <span
                    className={cn('block', i === 2 && 'text-accent')}
                    style={{ animation: `nx-rise 0.9s cubic-bezier(0.22,1,0.36,1) ${0.1 + i * 0.13}s both` }}
                  >
                    {l}
                  </span>
                </span>
              ))}
            </span>
          </h1>
          <p className="mt-6 max-w-[520px] text-[17px] leading-relaxed text-white/60">
            A deterministic C++20 limit order book and matching engine. Record a market, replay it through a fresh
            engine, and prove it ends in exactly the same state.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2">
            {repo && (
              <a
                href={repo}
                target="_blank"
                rel="noreferrer"
                className="focus-ring mr-2 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#0c0c0d] transition hover:bg-white/85"
              >
                <Github className="h-4 w-4" /> View code
              </a>
            )}
            {stack.map((s) => (
              <span key={s} className="rounded-full border border-white/15 px-3 py-1 font-mono text-[12px] text-white/60">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* the board */}
        <div className="min-w-0 rounded-[26px] border border-white/10 bg-white/[0.035] p-4 backdrop-blur sm:p-5">
          <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.16em]">
            <span className={cn('inline-flex items-center gap-2', matched ? 'text-success' : replaying ? 'text-white' : 'text-accent')}>
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  matched ? 'bg-success' : replaying ? 'bg-white' : 'bg-accent',
                  ok && !matched && step >= 0 && 'animate-pulse'
                )}
              />
              {matched ? 'verified' : replaying ? 'replay · fresh engine' : step >= N ? 'recorded' : 'recording'}
            </span>
            <span className="text-white/40">cmd {String(Math.max(0, idx + 1)).padStart(2, '0')}/{N}</span>
          </div>

          <Depth book={frame?.book ?? null} fills={fills} flashKey={`${replaying ? 'r' : 'w'}${idx}`} ok={ok} />

          <div className="mt-4 space-y-2.5">
            <FlapRow label="record" value={RECORD.hash} on={recHash} ok={ok} seed={3} />
            <FlapRow label="replay" value={REPLAY.hash} on={repHash} ok={ok} seed={11} />
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="font-mono text-[10.5px] leading-snug text-white/35">toy engine, running in your browser</span>
            <motion.span
              initial={false}
              animate={{ opacity: matched ? 1 : 0, scale: matched ? 1 : 0.7 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18 }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-success px-3 py-1 text-[12px] font-semibold"
            >
              <Check className="h-3.5 w-3.5" /> {MATCH ? 'hash OK' : 'mismatch'}
            </motion.span>
          </div>
        </div>
      </div>

      <Ticker ok={ok} />
    </header>
  );
};

/** Mirrored depth skyline: one column per price, bids green, asks orange, stacked FIFO. */
const Depth = ({
  book,
  fills,
  flashKey,
  ok
}: {
  book: Book | null;
  fills: Extract<Ev, { t: 'Fill' }>[];
  flashKey: string;
  ok: boolean;
}) => {
  const W = 520;
  const base = 168;
  const col = (i: number) => 26 + i * 98;
  const prices = [...LEVELS].reverse(); // 99 … 103 left to right
  const bestBid = Math.max(...prices.filter((p) => book?.bids.get(p)?.length));
  const bestAsk = Math.min(...prices.filter((p) => book?.asks.get(p)?.length));
  return (
    <svg viewBox={`0 0 ${W} 212`} className="mt-4 block w-full" role="img" aria-label="Order book depth">
      <line x1={10} x2={W - 10} y1={base + 0.5} y2={base + 0.5} stroke="white" strokeOpacity={0.15} />
      {prices.map((px, i) => {
        const { side, orders } = levelQty(book, px);
        let y = base;
        const filled = fills.some((f) => f.px === px);
        return (
          <g key={px}>
            <AnimatePresence initial={false}>
              {orders.map((o) => {
                const h = o.qty * 14;
                y -= h + 2;
                return (
                  <motion.g
                    key={o.id}
                    initial={ok ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  >
                    <motion.rect
                      x={col(i)}
                      width={74}
                      rx={5}
                      initial={false}
                      animate={{ y, height: h }}
                      transition={{ duration: ok ? 0.35 : 0, ease: [0.22, 1, 0.36, 1] }}
                      fill={side === 'B' ? 'hsl(var(--success))' : 'hsl(var(--accent))'}
                      fillOpacity={0.85}
                    />
                    {h >= 22 && (
                      <motion.text
                        x={col(i) + 37}
                        initial={false}
                        animate={{ y: y + h / 2 + 4 }}
                        transition={{ duration: ok ? 0.35 : 0 }}
                        textAnchor="middle"
                        className="fill-white font-mono"
                        style={{ fontSize: 11, fontWeight: 600 }}
                      >
                        #{o.id}·{o.qty}
                      </motion.text>
                    )}
                  </motion.g>
                );
              })}
            </AnimatePresence>
            {filled && ok && (
              <motion.rect
                key={flashKey}
                x={col(i) - 6}
                y={20}
                width={86}
                height={base - 20}
                rx={8}
                fill="white"
                initial={{ opacity: 0.45 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              />
            )}
            <text x={col(i) + 37} y={base + 22} textAnchor="middle" className="fill-white font-mono" style={{ fontSize: 13 }} opacity={0.55}>
              {px}
            </text>
          </g>
        );
      })}
      <text x={12} y={204} className="fill-white font-mono" style={{ fontSize: 11 }} opacity={0.4}>
        {Number.isFinite(bestBid) ? `best bid ${bestBid}` : 'no bids'} · {Number.isFinite(bestAsk) ? `best ask ${bestAsk}` : 'no asks'}
      </text>
      <text x={W - 12} y={204} textAnchor="end" className="fill-white font-mono" style={{ fontSize: 11 }} opacity={0.4}>
        int64 ticks · lots
      </text>
    </svg>
  );
};

/** One split-flap row: scrambles, then settles left to right on the real hash. */
const FlapRow = ({ label, value, on, ok, seed }: { label: string; value: string; on: boolean; ok: boolean; seed: number }) => {
  const [shown, setShown] = useState(BLANK);
  useEffect(() => {
    if (!on) {
      setShown(BLANK);
      return;
    }
    if (!ok) {
      setShown(value);
      return;
    }
    let f = 0;
    const id = setInterval(() => {
      f++;
      const s = value
        .split('')
        .map((c, i) => (i < 2 || f > 3 + i * 1.1 ? c : HEX[(f * 7 + i * 13 + seed) % 16]!))
        .join('');
      setShown(s);
      if (s === value) clearInterval(id);
    }, 45);
    return () => clearInterval(id);
  }, [on, ok, value, seed]);

  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/45 sm:w-12">{label}</span>
      <span className="flex min-w-0 gap-[2px] sm:gap-[3px]" aria-label={on ? value : 'not computed yet'}>
        {shown.split('').map((c, i) => (
          <Flap key={i} c={c} dim={i < 2} ok={ok} />
        ))}
      </span>
    </div>
  );
};

const Flap = ({ c, dim, ok }: { c: string; dim: boolean; ok: boolean }) => (
  <span
    className={cn(
      'relative grid h-8 w-[13px] place-items-center overflow-hidden rounded-[3px] bg-white/[0.07] font-mono text-[12.5px] font-semibold [perspective:200px] min-[400px]:w-[15px] sm:h-9 sm:w-[19px] sm:rounded-[4px] sm:text-[16px]',
      dim ? 'text-white/40' : 'text-white'
    )}
    aria-hidden
  >
    <motion.span
      key={c}
      initial={ok ? { rotateX: -80, opacity: 0.3 } : false}
      animate={{ rotateX: 0, opacity: 1 }}
      transition={{ duration: 0.09 }}
      className="block"
    >
      {c}
    </motion.span>
    <span className="absolute inset-x-0 top-1/2 h-px bg-black/60" />
  </span>
);

const TAPE = RECORD.frames.flatMap((f) => f.events);
const Ticker = ({ ok }: { ok: boolean }) => (
  <div className="relative border-t border-white/10 py-3" aria-hidden>
    <motion.div
      className="flex w-max gap-8 whitespace-nowrap font-mono text-[12px]"
      animate={ok ? { x: ['0%', '-50%'] } : undefined}
      transition={{ duration: 38, ease: 'linear', repeat: Infinity }}
    >
      {[0, 1].map((k) => (
        <span key={k} className="flex gap-8 pl-8">
          {TAPE.map((e, i) => (
            <span
              key={i}
              className={cn(e.t === 'Fill' ? 'text-success' : e.t === 'Reject' ? 'text-accent' : 'text-white/45')}
            >
              {evText(e)}
            </span>
          ))}
        </span>
      ))}
    </motion.div>
    <span className={cn('pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#0c0c0d] to-transparent')} />
    <span className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#0c0c0d] to-transparent" />
  </div>
);

/* ─── the tape: a pinned, sideways journey ──────────────────────────── */

type Panel = { key: string; label: string; title: string; body: ReactNode; G: (p: { p: number }) => JSX.Element };

const PANELS: Panel[] = [
  {
    key: 'command',
    label: 'Command',
    title: 'Every command has the same shape',
    body: 'New, Cancel and Modify are fixed-width, trivially copyable structs. Prices and quantities are int64 ticks and lots, so there’s no floating-point drift to make two runs disagree.',
    G: (p) => <CommandG {...p} />
  },
  {
    key: 'match',
    label: 'Match',
    title: 'Best price first, then first in line',
    body: 'Price-time priority. A buy for 6 at 101 takes the oldest order at the best price, then the next one in that queue. The 102 level is above its limit, so it’s never touched.',
    G: (p) => <MatchG {...p} />
  },
  {
    key: 'events',
    label: 'Events',
    title: 'Nothing happens without an event',
    body: 'Every command produces explicit events: Ack, Reject, Fill, Cancelled, Modified. A cancel for #9 arrives before #9 exists, so it’s rejected, and the reject is recorded too.',
    G: (p) => <EventsG {...p} />
  },
  {
    key: 'log',
    label: 'Log',
    title: 'Written once, in binary',
    body: 'The stream goes into a binary log framed by an NXLG header and an NXTL trailer. Fixed-width records mean the bytes written are exactly the bytes read back.',
    G: (p) => <LogG {...p} />
  },
  {
    key: 'replay',
    label: 'Replay',
    title: 'A fresh engine, the same log',
    body: 'Replay feeds the same log into a brand-new engine. Command by command, it emits exactly the events the original run did.',
    G: (p) => <ReplayG {...p} />
  },
  {
    key: 'hash',
    label: 'Hash',
    title: 'One number proves it',
    body: 'The final book is serialised in a fixed order (asks low to high, bids high to low, FIFO within each level) and hashed to 64 bits. Record and replay have to match exactly.',
    G: (p) => <HashG {...p} />
  }
];
const PN = PANELS.length;

export const NanoTape = () => {
  const root = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const { mounted, ok } = useMotionOk();
  const { scrollYProgress } = useScroll({ target: root, offset: ['start start', 'end end'] });
  const [u, setU] = useState(0);
  const [shift, setShift] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setU(v * PN));

  useEffect(() => {
    const m = () => setShift(Math.max(0, (track.current?.scrollWidth ?? 0) - (view.current?.clientWidth ?? 0)));
    m();
    window.addEventListener('resize', m);
    return () => window.removeEventListener('resize', m);
  }, [mounted]);

  // reduced motion: no pinning, no sideways travel, every panel at its finished frame
  if (mounted && !ok) {
    return (
      <div ref={root} className={cn(BLEED, INK, 'not-prose my-14 rounded-[32px] text-white')}>
        {PANELS.map((pn, i) => (
          <div key={pn.key} className="border-b border-white/10 py-4 last:border-0 lg:px-12">
            <PanelBody pn={pn} i={i} p={1} />
          </div>
        ))}
      </div>
    );
  }

  // each panel plays over 0.7 of a unit, then the track slides to the next one
  const i0 = Math.min(PN - 2, Math.max(0, Math.floor(u)));
  const pos = i0 + ease(seg(u, i0 + 0.7, i0 + 1));
  const active = Math.round(pos);

  return (
    <div ref={root} className={cn(BLEED, INK, 'not-prose my-14 rounded-[32px] text-white')} style={{ height: `${PN * 95}svh` }}>
      <div ref={view} className={cn(INK, 'sticky top-0 h-[100svh] overflow-hidden rounded-[32px]')}>
        {/* progress */}
        <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-4 px-5 pt-5 sm:px-10 sm:pt-7">
          <ol className="flex flex-1 gap-1.5 sm:gap-3">
            {PANELS.map((pn, i) => (
              <li key={pn.key} className="min-w-0 flex-1">
                <span
                  className={cn(
                    'hidden truncate font-mono text-[10.5px] uppercase tracking-[0.16em] transition-colors sm:block',
                    i === active ? 'text-white' : 'text-white/35'
                  )}
                >
                  {pn.label}
                </span>
                <span className="mt-2 block h-[3px] overflow-hidden rounded-full bg-white/10">
                  <span
                    className="block h-full origin-left rounded-full bg-accent"
                    style={{ transform: `scaleX(${clamp01(u - i)})` }}
                  />
                </span>
              </li>
            ))}
          </ol>
          <span className="shrink-0 font-mono text-[11px] text-white/45">
            {String(active + 1).padStart(2, '0')} / {String(PN).padStart(2, '0')}
          </span>
        </div>

        <div
          ref={track}
          className="flex h-full lg:gap-10 lg:px-[max(48px,calc((100vw_-_24px_-_min(1080px,78vw))/2))]"
          style={{ transform: `translate3d(${-(pos / (PN - 1)) * shift}px,0,0)` }}
        >
          {PANELS.map((pn, i) => (
            <div
              key={pn.key}
              className={cn(
                'h-full w-[calc(100vw_-_24px)] flex-none transition-opacity duration-500 lg:w-[min(1080px,78vw)]',
                Math.abs(i - pos) > 0.6 ? 'lg:opacity-30' : 'opacity-100'
              )}
              aria-hidden={i !== active}
            >
              <PanelBody pn={pn} i={i} p={clamp01((u - i) / 0.7)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const PanelBody = ({ pn, i, p }: { pn: Panel; i: number; p: number }) => (
  <section className="flex h-full flex-col justify-center gap-5 px-5 pb-6 pt-16 sm:px-10 lg:grid lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-12 lg:px-2 lg:pt-20">
    <div>
      <p
        className="font-mono text-[clamp(3rem,8vw,6.5rem)] font-bold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1.5px_hsl(var(--accent))]"
        aria-hidden
      >
        {String(i + 1).padStart(2, '0')}
      </p>
      <h3 className="!mt-3 !mb-0 text-[clamp(1.55rem,3.2vw,2.6rem)] font-bold leading-[1.05] tracking-[-0.03em] !text-white">{pn.title}</h3>
      <p className="mt-3 max-w-[460px] text-[14.5px] leading-relaxed text-white/60 sm:text-[16px]">{pn.body}</p>
    </div>
    <div className="min-h-0">{pn.G({ p })}</div>
  </section>
);

const Stage = ({ children, label }: { children: ReactNode; label: string }) => (
  <svg viewBox="0 0 640 420" className="block max-h-[52svh] w-full lg:max-h-[64svh]" role="img" aria-label={label}>
    {children}
  </svg>
);

const T = ({ x, y, children, size = 13, anchor = 'start', o = 1, className }: { x: number; y: number; children: ReactNode; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; className?: string }) => (
  <text x={x} y={y} textAnchor={anchor} opacity={o} style={{ fontSize: size }} className={cn('fill-white font-mono', className)}>
    {children}
  </text>
);

/* 01 · command → fixed-width struct */

const FIELDS = [
  { name: 'type', v: 'New', w: 84 },
  { name: 'OrderId', v: '6', w: 108 },
  { name: 'Side', v: 'BUY', w: 84 },
  { name: 'Price', sub: 'int64 ticks', v: '101', w: 172 },
  { name: 'Qty', sub: 'int64 lots', v: '6', w: 112 }
];
const FX = FIELDS.map((_, k) => 40 + FIELDS.slice(0, k).reduce((a, f) => a + f.w, 0));
// "New #6 BUY 6@101" in 30px mono: 18px per character, centred
const TOKENS = [
  { s: 'New', at: 0, f: 0 },
  { s: '#6', at: 4, f: 1 },
  { s: 'BUY', at: 7, f: 2 },
  { s: '6', at: 11, f: 4 },
  { s: '@101', at: 12, f: 3 }
];
const kindColor = (c: Cmd) => (c.t === 'Cancel' ? 'hsl(var(--accent))' : c.t === 'Modify' ? 'hsl(var(--success))' : 'white');

const CommandG = ({ p }: { p: number }) => {
  const frame = seg(p, 0, 0.12);
  return (
    <Stage label="A command becoming a fixed-width struct">
      {TOKENS.map((tk, k) => {
        const u = ease(seg(p, 0.12 + k * 0.06, 0.42 + k * 0.06));
        const sx = 176 + tk.at * 18 + (tk.s.length * 18) / 2;
        const f = FIELDS[tk.f]!;
        const tx = FX[tk.f]! + f.w / 2;
        return (
          <text
            key={tk.s}
            x={lerp(sx, tx, u)}
            y={lerp(66, 212, u)}
            textAnchor="middle"
            style={{ fontSize: lerp(30, 22, u), fontWeight: 600 }}
            className="fill-white font-mono"
          >
            {u > 0.98 ? f.v : tk.s}
          </text>
        );
      })}
      <T x={320} y={104} anchor="middle" o={0.4 * (1 - seg(p, 0.1, 0.3))} size={12}>
        as typed
      </T>

      {FIELDS.map((f, k) => {
        const landed = seg(p, 0.36 + k * 0.06, 0.46 + k * 0.06);
        return (
          <g key={f.name} opacity={frame}>
            <rect
              x={FX[k]! + 2}
              y={172}
              width={f.w - 4}
              height={64}
              rx={10}
              fill="hsl(var(--accent))"
              fillOpacity={0.06 + landed * 0.16}
              stroke="hsl(var(--accent))"
              strokeOpacity={0.35 + landed * 0.5}
              strokeWidth={1.5}
            />
            <T x={FX[k]! + 10} y={162} size={12} o={0.55}>
              {f.name}
            </T>
            {f.sub && (
              <T x={FX[k]! + 10} y={254} size={11} o={0.4}>
                {f.sub}
              </T>
            )}
          </g>
        );
      })}

      <g opacity={seg(p, 0.58, 0.66)}>
        <T x={40} y={290} size={12} o={0.55}>
          {N} commands, one record size
        </T>
        <T x={600} y={290} anchor="end" size={12}>
          <tspan opacity={0.6}>New</tspan>
          <tspan dx={10} className="fill-accent">
            Cancel
          </tspan>
          <tspan dx={10} className="fill-success">
            Modify
          </tspan>
        </T>
      </g>
      {COMMANDS.map((c, r) => {
        const u = ease(seg(p, 0.6 + r * 0.025, 0.7 + r * 0.025));
        return (
          <g key={r} opacity={u} transform={`translate(${lerp(-30, 0, u)} 0)`}>
            {FIELDS.map((f, k) => (
              <rect
                key={k}
                x={FX[k]! + 2}
                y={302 + r * 9.4}
                width={f.w - 4}
                height={6.4}
                rx={2}
                fill={kindColor(c)}
                fillOpacity={k === 0 ? 0.9 : 0.28}
              />
            ))}
          </g>
        );
      })}
    </Stage>
  );
};

/* 02 · price-time priority, using the toy engine's command 6 */

const ROW_Y = (px: number) => 66 + LEVELS.indexOf(px) * 62;
const CW = (q: number) => 34 + q * 15;

const MatchG = ({ p }: { p: number }) => {
  const arrive = ease(seg(p, 0.02, 0.2));
  const q1 = Math.round(lerp(5, 0, ease(seg(p, 0.28, 0.46))));
  const slide = ease(seg(p, 0.48, 0.56));
  const q3 = Math.round(lerp(2, 1, ease(seg(p, 0.6, 0.72))));
  const taker = 6 - (5 - q1) - (2 - q3);
  const takerGone = seg(p, 0.74, 0.82);
  const beam1 = p >= 0.22 && p < 0.47;
  const beam3 = p >= 0.57 && p < 0.73;
  const w1 = CW(q1) * (q1 ? 1 : 1 - seg(p, 0.44, 0.48));
  const x3 = lerp(372 + CW(5) + 6, 372, slide);
  const Chip = ({ x, y, q, id, side, w }: { x: number; y: number; q: number; id: number; side: 'B' | 'S'; w?: number }) => (
    <g>
      <rect x={x} y={y - 17} width={w ?? CW(q)} height={34} rx={8} fill={side === 'B' ? 'hsl(var(--success))' : 'hsl(var(--accent))'} fillOpacity={0.9} />
      {(w ?? CW(q)) > 40 && (
        <T x={x + (w ?? CW(q)) / 2} y={y + 5} anchor="middle" size={13} className="font-semibold">
          #{id}·{q}
        </T>
      )}
    </g>
  );
  return (
    <Stage label="Price-time priority matching">
      <T x={190} y={26} anchor="middle" size={11} o={0.45}>
        BIDS
      </T>
      <T x={450} y={26} anchor="middle" size={11} o={0.45}>
        ASKS · oldest on the left
      </T>
      {LEVELS.map((px) => (
        <g key={px}>
          <line x1={20} x2={620} y1={ROW_Y(px)} y2={ROW_Y(px)} stroke="white" strokeOpacity={0.06} />
          <rect x={290} y={ROW_Y(px) - 17} width={60} height={34} rx={8} fill="white" fillOpacity={px === 101 && p > 0.15 && p < 0.8 ? 0.16 : 0.05} />
          <T x={320} y={ROW_Y(px) + 5} anchor="middle" size={15} className="font-semibold">
            {px}
          </T>
        </g>
      ))}
      {/* resting book before command 6 */}
      <Chip x={270 - CW(6)} y={ROW_Y(100)} q={6} id={5} side="B" />
      <Chip x={270 - CW(4)} y={ROW_Y(99)} q={4} id={4} side="B" />
      <Chip x={372} y={ROW_Y(102)} q={3} id={2} side="S" />
      {w1 > 1 && <Chip x={372} y={ROW_Y(101)} q={q1} id={1} side="S" w={w1} />}
      <Chip x={x3} y={ROW_Y(101)} q={q3} id={3} side="S" />

      {/* beams */}
      {beam1 && <line x1={262} x2={372} y1={ROW_Y(101)} y2={ROW_Y(101)} stroke="white" strokeWidth={3} strokeDasharray="6 5" strokeDashoffset={-p * 300} />}
      {beam3 && <line x1={262} x2={x3} y1={ROW_Y(101)} y2={ROW_Y(101)} stroke="white" strokeWidth={3} strokeDasharray="6 5" strokeDashoffset={-p * 300} />}

      {/* the taker */}
      <g opacity={arrive * (1 - takerGone)} transform={`translate(${lerp(-60, 0, arrive)} 0)`}>
        <rect x={96} y={ROW_Y(101) - 20} width={166} height={40} rx={20} fill="white" />
        <T x={179} y={ROW_Y(101) + 5} anchor="middle" size={14} className="fill-[#0c0c0d] font-semibold">
          BUY #6 · {taker} @101
        </T>
      </g>

      {/* callouts */}
      <g opacity={seg(p, 0.24, 0.3) * (1 - seg(p, 0.5, 0.56))}>
        <T x={372} y={ROW_Y(101) - 28} size={12} className="fill-accent">
          ↓ first in line fills first
        </T>
      </g>
      <g opacity={seg(p, 0.76, 0.84)}>
        <T x={372} y={ROW_Y(102) - 26} size={12} o={0.6}>
          102 is above the limit: untouched
        </T>
      </g>

      {/* receipts */}
      {[
        { at: 0.46, text: 'Fill #1←#6 5@101' },
        { at: 0.72, text: 'Fill #3←#6 1@101' }
      ].map((r, k) => {
        const u = ease(seg(p, r.at, r.at + 0.08));
        return (
          <g key={k} opacity={u} transform={`translate(0 ${lerp(10, 0, u)})`}>
            <rect x={40 + k * 290} y={372} width={270} height={34} rx={17} fill="hsl(var(--success))" fillOpacity={0.16} />
            <T x={175 + k * 290} y={394} anchor="middle" size={13} className="fill-success font-semibold">
              {r.text}
            </T>
          </g>
        );
      })}
    </Stage>
  );
};

/* 03 · events, for the whole stream */

const KINDS: Ev['t'][] = ['Ack', 'Reject', 'Fill', 'Cancelled', 'Modified'];

const EventsG = ({ p }: { p: number }) => {
  const c = Math.min(N - 1, Math.floor(seg(p, 0.05, 0.9) * N));
  const evs = RECORD.frames.slice(0, c + 1).flatMap((f, i) => f.events.map((e, j) => ({ e, i, key: `${i}-${j}` })));
  const seq = evs.map((x, k) => ({ ...x, n: k + 1 }));
  const recent = seq.slice(-7).reverse();
  return (
    <div className="font-mono text-[11.5px] sm:text-[13px]" role="img" aria-label="Commands and the events they produce">
      <div className="grid grid-cols-[1fr_1.15fr] gap-4 sm:gap-8">
        <ol className="space-y-[3px]">
          {COMMANDS.map((cmd, i) => (
            <li
              key={i}
              className={cn(
                'truncate rounded-md px-2 py-[3px] transition-colors duration-200',
                i === c ? 'bg-white text-[#0c0c0d]' : i < c ? 'text-white/60' : 'text-white/20'
              )}
            >
              {cmdText(cmd)}
            </li>
          ))}
        </ol>
        <div>
          <p className="text-[10.5px] uppercase tracking-[0.16em] text-white/40">event stream</p>
          <ul className="mt-2 space-y-[5px]">
            <AnimatePresence initial={false}>
              {recent.map(({ e, key, n }, k) => (
                <motion.li
                  key={key}
                  layout
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1 - k * 0.11, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className={cn(
                    'flex gap-2 truncate rounded-md px-2 py-[3px]',
                    e.t === 'Fill' && 'bg-success/15 text-success',
                    e.t === 'Reject' && 'bg-accent/20 text-accent',
                    e.t !== 'Fill' && e.t !== 'Reject' && 'text-white/80'
                  )}
                >
                  <span className="text-white/35">{String(n).padStart(2, '0')}</span>
                  {evText(e)}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </div>
      <ul className="mt-5 flex flex-wrap gap-1.5">
        {KINDS.map((k) => {
          const count = evs.filter((x) => x.e.t === k).length;
          return (
            <li
              key={k}
              className={cn(
                'rounded-full border px-2.5 py-1 text-[11px] transition-colors',
                count ? 'border-white/30 text-white' : 'border-white/10 text-white/30'
              )}
            >
              {k} <span className="text-accent">{count}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/* 04 · the binary log */

const short = (c: Cmd) =>
  c.t === 'New' ? `NEW #${c.id} ${c.side} ${c.qty}@${c.px}` : c.t === 'Cancel' ? `CXL #${c.id}` : `MOD #${c.id} q${c.qty}`;

const LogG = ({ p }: { p: number }) => {
  const head = ease(seg(p, 0, 0.1));
  const writ = seg(p, 0.12, 0.74) * N;
  const tail = ease(seg(p, 0.76, 0.84));
  const back = seg(p, 0.86, 0.98);
  return (
    <Stage label="Binary log with NXLG header and NXTL trailer">
      <rect x={30} y={22} width={580} height={346} rx={18} fill="white" fillOpacity={0.03} stroke="white" strokeOpacity={0.12} />
      <T x={46} y={46} size={11} o={0.4}>
        demo.nxlog
      </T>

      <g opacity={head} transform={`translate(0 ${lerp(-10, 0, head)})`}>
        <rect x={50} y={60} width={540} height={44} rx={10} fill="hsl(var(--accent))" fillOpacity={0.9} />
        <T x={66} y={88} size={17} className="font-bold">
          NXLG
        </T>
        <T x={574} y={88} anchor="end" size={14} o={0.85}>
          4E 58 4C 47 · header
        </T>
      </g>

      {COMMANDS.map((c, k) => {
        const u = clamp01(writ - k);
        const x = 50 + (k % 4) * 137;
        const y = 118 + Math.floor(k / 4) * 62;
        const head2 = writ > k && writ < k + 1;
        return (
          <g key={k}>
            <rect x={x} y={y} width={129} height={52} rx={9} fill="white" fillOpacity={0.04} stroke="white" strokeOpacity={0.08} />
            <rect x={x} y={y} width={129 * u} height={52} rx={9} fill={kindColor(c)} fillOpacity={0.16} />
            <g opacity={u}>
              <T x={x + 10} y={y + 20} size={10} o={0.45}>
                record {String(k + 1).padStart(2, '0')}
              </T>
              <T x={x + 10} y={y + 39} size={12} className="font-semibold">
                {short(c)}
              </T>
            </g>
            {head2 && <rect x={x + 129 * u - 1.5} y={y - 4} width={3} height={60} rx={1.5} fill="hsl(var(--accent))" />}
          </g>
        );
      })}

      <g opacity={tail} transform={`translate(0 ${lerp(10, 0, tail)})`}>
        <rect x={50} y={310} width={540} height={44} rx={10} fill="hsl(var(--accent))" fillOpacity={0.9} />
        <T x={66} y={338} size={17} className="font-bold">
          NXTL
        </T>
        <T x={574} y={338} anchor="end" size={14} o={0.85}>
          4E 58 54 4C · trailer
        </T>
      </g>

      <g opacity={back}>
        <T x={46} y={400} size={13} o={0.7}>
          write {N} records
        </T>
        <line x1={196} x2={196 + 150 * back} y1={396} y2={396} stroke="hsl(var(--accent))" strokeWidth={2} />
        <T x={360} y={400} size={13} o={0.7}>
          read back
        </T>
        <T x={600} y={400} anchor="end" size={13} className="fill-success font-semibold">
          {back > 0.95 ? '✓ byte for byte' : ''}
        </T>
      </g>
    </Stage>
  );
};

/* 05 · replay through a fresh engine, events compared per command */

const MiniBook = ({ cx, book, title, o = 1 }: { cx: number; book: Book | null; title: string; o?: number }) => (
  <g opacity={o}>
    <T x={cx} y={70} anchor="middle" size={12} o={0.6}>
      {title}
    </T>
    {LEVELS.map((px, k) => {
      const y = 104 + k * 40;
      const { side, orders } = levelQty(book, px);
      const q = orders.reduce((a, b) => a + b.qty, 0);
      const w = q * 10;
      return (
        <g key={px}>
          <T x={cx} y={y + 5} anchor="middle" size={12} o={0.55}>
            {px}
          </T>
          {side && (
            <rect
              x={side === 'B' ? cx - 24 - w : cx + 24}
              y={y - 11}
              width={w}
              height={22}
              rx={5}
              fill={side === 'B' ? 'hsl(var(--success))' : 'hsl(var(--accent))'}
              fillOpacity={0.85}
            />
          )}
        </g>
      );
    })}
  </g>
);

const ReplayG = ({ p }: { p: number }) => {
  const idx = p < 0.08 ? -1 : Math.min(N - 1, Math.floor(seg(p, 0.08, 0.86) * N));
  return (
    <Stage label="Replay in a fresh engine, compared with the recorded run">
      {/* log feed */}
      {COMMANDS.map((_, k) => (
        <rect
          key={k}
          x={200 + k * 20.5}
          y={18}
          width={17}
          height={20}
          rx={4}
          fill={k <= idx ? 'hsl(var(--accent))' : 'white'}
          fillOpacity={k <= idx ? 0.9 : 0.1}
        />
      ))}
      <T x={190} y={33} anchor="end" size={11} o={0.45}>
        same log
      </T>

      <MiniBook cx={160} book={idx >= 0 ? RECORD.frames[idx]!.book : null} title="recorded run" o={0.75} />
      <MiniBook cx={480} book={idx >= 0 ? REPLAY.frames[idx]!.book : null} title="replay · fresh engine" />

      {/* per-command comparison */}
      {COMMANDS.map((_, k) => {
        const on = k <= idx;
        const x = 302 + (k % 2) * 22;
        const y = 92 + Math.floor(k / 2) * 34;
        return (
          <g key={k}>
            <circle cx={x + 7} cy={y} r={8} fill={on ? 'hsl(var(--success))' : 'white'} fillOpacity={on ? 0.9 : 0.08} />
            {on && SAME_EVENTS[k] && <path d={`M${x + 3},${y} l3,3 l5,-6`} fill="none" stroke="white" strokeWidth={2} />}
          </g>
        );
      })}

      <T x={320} y={348} anchor="middle" size={14} className="font-semibold">
        events identical
      </T>
      <T x={320} y={380} anchor="middle" size={30} className="font-bold">
        <tspan className="fill-success">{Math.max(0, idx + 1)}</tspan>
        <tspan opacity={0.4}> / {N}</tspan>
      </T>
    </Stage>
  );
};

/* 06 · canonical snapshot → 64-bit hash */

const FINAL = RECORD.frames[N - 1]!.book;
const CANON = [
  ...[...FINAL.asks.keys()].sort((a, b) => a - b).flatMap((px) => FINAL.asks.get(px)!),
  ...[...FINAL.bids.keys()].sort((a, b) => b - a).flatMap((px) => FINAL.bids.get(px)!)
];
const ASKS_N = [...FINAL.asks.values()].reduce((a, q) => a + q.length, 0);

const flapText = (value: string, p: number, from: number, salt: number) =>
  value
    .split('')
    .map((c, i) => {
      if (i < 2) return c;
      if (p < from) return '·';
      return p >= from + 0.02 + i * 0.008 ? c : HEX[(Math.floor(p * 900) + i * 7 + salt) % 16]!;
    })
    .join('');

const HashG = ({ p }: { p: number }) => {
  const line = ease(seg(p, 0.14, 0.46));
  const fold = ease(seg(p, 0.5, 0.62));
  const ok = p >= 0.9;
  // where each order sits on the mini ladder
  const home = (o: (typeof CANON)[number]) => {
    const lvl = (o.side === 'S' ? FINAL.asks : FINAL.bids).get(o.px)!;
    const k = lvl.indexOf(o);
    const y = 54 + LEVELS.indexOf(o.px) * 26;
    // FIFO front sits next to the price on both sides
    return o.side === 'S' ? { x: 352 + k * 92, y } : { x: 290 - 84 - k * 92, y };
  };
  return (
    <Stage label="Canonical snapshot hashed to 64 bits for both runs">
      {LEVELS.map((px, k) => (
        <g key={px} opacity={1 - line * 0.6}>
          <T x={320} y={58 + k * 26} anchor="middle" size={12} o={0.5}>
            {px}
          </T>
        </g>
      ))}
      <T x={320} y={26} anchor="middle" size={11} o={0.4 * (1 - line)}>
        final book
      </T>

      {CANON.map((o, k) => {
        const h = home(o);
        const tx = 48 + k * 140;
        const x = lerp(h.x, tx, line);
        const y = lerp(h.y - 11, 196, line);
        const w = lerp(84, 128, line) * (1 - fold * 0.9);
        const fx = lerp(x, 224 + k * 60, fold);
        return (
          <g key={o.id} opacity={1 - seg(p, 0.6, 0.66)}>
            <rect x={fx} y={y} width={w} height={lerp(22, 40, line)} rx={7} fill={o.side === 'B' ? 'hsl(var(--success))' : 'hsl(var(--accent))'} fillOpacity={0.88} />
            <T x={fx + w / 2} y={y + lerp(15, 25, line)} anchor="middle" size={lerp(11, 14, line)} className="font-semibold" o={1 - fold}>
              #{o.id}·{o.qty}@{o.px}
            </T>
            <g opacity={seg(p, 0.3, 0.42) * (1 - fold)}>
              <T x={tx + 64} y={258} anchor="middle" size={12} o={0.5}>
                {k + 1}
              </T>
            </g>
          </g>
        );
      })}
      <g opacity={seg(p, 0.34, 0.44) * (1 - fold)}>
        <line x1={48} x2={48 + ASKS_N * 140 - 12} y1={176} y2={176} stroke="hsl(var(--accent))" strokeWidth={2} />
        <T x={48} y={166} size={12} className="fill-accent">
          asks, low to high
        </T>
        <line x1={48 + ASKS_N * 140} x2={48 + CANON.length * 140 - 12} y1={176} y2={176} stroke="hsl(var(--success))" strokeWidth={2} />
        <T x={48 + ASKS_N * 140} y={166} size={12} className="fill-success">
          bids, high to low · FIFO
        </T>
      </g>

      {/* the fold into one bar */}
      <g opacity={seg(p, 0.56, 0.62)}>
        <rect x={200} y={196} width={240} height={40} rx={20} fill="white" fillOpacity={0.1} stroke="white" strokeOpacity={0.3} />
        <T x={320} y={221} anchor="middle" size={13} className="font-semibold">
          64-bit state hash
        </T>
      </g>

      {[
        { label: 'record', v: RECORD.hash, from: 0.62, y: 290 },
        { label: 'replay', v: REPLAY.hash, from: 0.7, y: 340 }
      ].map((row, r) => (
        <g key={row.label} opacity={seg(p, row.from - 0.04, row.from)}>
          <T x={60} y={row.y + 6} size={12} o={0.5}>
            {row.label}
          </T>
          {flapText(row.v, p, row.from, r * 5)
            .split('')
            .map((ch, i) => (
              <g key={i}>
                <rect x={140 + i * 25} y={row.y - 18} width={22} height={34} rx={4} fill="white" fillOpacity={0.08} />
                <line x1={140 + i * 25} x2={162 + i * 25} y1={row.y - 1} y2={row.y - 1} stroke="black" strokeOpacity={0.6} />
                <T x={151 + i * 25} y={row.y + 6} anchor="middle" size={17} className="font-semibold" o={i < 2 ? 0.45 : 1}>
                  {ch}
                </T>
              </g>
            ))}
        </g>
      ))}

      <g opacity={ok ? 1 : 0} transform={`translate(320 396) scale(${ok ? 1 : 0.7})`}>
        <rect x={-74} y={-17} width={148} height={34} rx={17} fill="hsl(var(--success))" />
        <T x={0} y={5} anchor="middle" size={14} className="font-sans font-bold">
          {MATCH ? '✓ hash OK' : 'mismatch'}
        </T>
      </g>
    </Stage>
  );
};

/* ─── repo map ──────────────────────────────────────────────────────── */

const REPO = [
  {
    dir: 'src/core',
    files: [
      ['command.h', 'New, Cancel, Modify'],
      ['event.h', 'Ack, Reject, Fill, Cancelled, Modified'],
      ['order_book.*', 'price levels, FIFO queues, ID index'],
      ['matching_engine.*', 'handles commands, emits events'],
      ['state_hash.*', '64-bit deterministic hash'],
      ['types.h', 'OrderId, Price, Qty, Side']
    ]
  },
  { dir: 'src/io', files: [['binary_log.*', 'writer and reader, NXLG header, NXTL trailer']] },
  {
    dir: 'tools',
    files: [
      ['record_demo.cpp', 'reproducible stream generator and logger'],
      ['replay.cpp', 'replay and final hash check']
    ]
  },
  {
    dir: 'tests/unit',
    files: [['unit tests', 'wire types, order book, matching fills, engine events, hashing, log round trip']]
  }
];

export const NanoRepo = () => {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const { mounted, ok } = useMotionOk();
  const show = mounted && (!ok || seen);
  return (
    <div ref={ref} className="not-prose my-8 grid gap-3 sm:grid-cols-2">
      {REPO.map((d, i) => (
        <motion.div
          key={d.dir}
          initial={false}
          animate={{ opacity: show || !mounted ? 1 : 0, y: show || !mounted ? 0 : 16 }}
          transition={{ duration: ok ? 0.5 : 0, delay: ok ? i * 0.08 : 0, ease: [0.22, 1, 0.36, 1] }}
          className={cn('rounded-[22px] p-5', i === 0 ? `${INK} text-white sm:row-span-3` : 'card')}
        >
          <p className={cn('font-mono text-[13px] font-semibold', i === 0 ? 'text-accent' : 'text-accent')}>{d.dir}/</p>
          <ul className="mt-3 space-y-2.5">
            {d.files.map(([f, what]) => (
              <li key={f}>
                <span className={cn('block font-mono text-[13px] font-medium', i === 0 ? 'text-white' : 'text-fg')}>{f}</span>
                <span className={cn('block text-[13px] leading-snug', i === 0 ? 'text-white/50' : 'text-muted')}>{what}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      ))}
    </div>
  );
};
