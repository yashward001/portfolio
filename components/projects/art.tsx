'use client';

import { motion, useInView, type Transition } from 'framer-motion';
import { useRef, type CSSProperties, type ReactNode } from 'react';

import { rng, useMotionOk } from '@/components/mdx/kit';
import { cn } from '@/lib/utils';

/* Animated preview scenes for the projects index. One small SVG world per project,
   drawn in a 400 x 260 box so it scales from a thumbnail up to a showcase card. */

export type Palette = { bg: string; ink: string; accent: string; dark: boolean };

export const PALETTE: Record<string, Palette> = {
  farmora: { bg: '#06110c', ink: '#F4FAF0', accent: '#DCE96C', dark: true },
  'soft-launch': { bg: '#FF2E63', ink: '#FFFFFF', accent: '#140A0E', dark: true },
  'atlas-agentic-desktop-automation': { bg: '#121212', ink: '#F5F5F3', accent: '#E8600F', dark: true },
  'shrinking-shor': { bg: '#0F0C24', ink: '#EEEAFF', accent: '#A78BFA', dark: true },
  'nanoexchange-trading-platform': { bg: '#0C0C0D', ink: '#F4F4F5', accent: '#22C55E', dark: true },
  'swee-ai-software-assistant': { bg: '#0F172A', ink: '#E2E8F0', accent: '#38BDF8', dark: true },
  'credit-default-risk-modelling': { bg: '#1C1917', ink: '#FAFAF9', accent: '#FBBF24', dark: true },
  'enterprise-rag-platform': { bg: '#052E2B', ink: '#ECFDF5', accent: '#2DD4BF', dark: true },
  'fetchmehome-pet-platform': { bg: '#FFF1E6', ink: '#3B1D0A', accent: '#EA580C', dark: false },
  'internship-application-manager': { bg: '#E9ECFF', ink: '#1E1B4B', accent: '#4F46E5', dark: false },
  'market-regime-volatility-forecasting': { bg: '#111827', ink: '#F9FAFB', accent: '#F472B6', dark: true },
  'options-pricing-risk-engine': { bg: '#1E1B4B', ink: '#EEF2FF', accent: '#FACC15', dark: true },
  'quant-research-data-pipeline': { bg: '#0B1324', ink: '#E2E8F0', accent: '#7DD3FC', dark: true },
  'straddle-ai-options-strategy': { bg: '#18181B', ink: '#FAFAFA', accent: '#A3E635', dark: true },
  'stock-market-trend-predictor': { bg: '#0A0A0A', ink: '#F5F5F5', accent: '#60A5FA', dark: true },
  'loop-ai-email-dashboard': { bg: '#F3EEFF', ink: '#2E1065', accent: '#7C3AED', dark: false }
};

export const paletteFor = (slug: string): Palette =>
  PALETTE[slug] ?? { bg: '#121212', ink: '#F5F5F3', accent: '#E8600F', dark: true };

type M = { run: boolean; p: Palette };

/** Looping transition while running; instant otherwise. */
const lp = (run: boolean, duration: number, o: Transition = {}): Transition =>
  run ? { duration, repeat: Infinity, ease: 'easeInOut', ...o } : { duration: 0 };

const MONO: CSSProperties = { fontFamily: 'var(--font-mono), ui-monospace, monospace' };

const Svg = ({ children, bg }: { children: ReactNode; bg: string }) => (
  <svg
    viewBox="0 0 400 260"
    preserveAspectRatio="xMidYMid slice"
    className="absolute inset-0 h-full w-full"
    aria-hidden
  >
    <rect width="400" height="260" fill={bg} />
    {children}
  </svg>
);

/* ── Farmora: the real demo, slowly drifting ───────────────────────────── */
const Farmora = ({ run }: M) => (
  <>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <motion.img
      src="/projects/farmora/compass.jpg"
      alt=""
      className="absolute inset-0 h-full w-full object-cover object-left-top"
      initial={false}
      animate={run ? { scale: [1.02, 1.12], x: ['0%', '-3%'] } : { scale: 1.02 }}
      transition={run ? { duration: 9, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' } : { duration: 0 }}
    />
    <span className="absolute inset-0 bg-gradient-to-t from-[#06110c]/70 via-transparent to-transparent" />
  </>
);

/* ── Soft Launch: swipe, match, venue, booked ─────────────────────────── */
const Soft = ({ run, p }: M) => {
  const T = [0, 0.18, 0.3, 0.94, 1];
  const show = (from: number) => ({
    animate: run ? { opacity: [0, 0, 1, 1, 0], y: [8, 8, 0, 0, 8] } : { opacity: 1, y: 0 },
    transition: lp(run, 6.5, { times: [0, from, from + 0.07, 0.94, 1], ease: 'easeOut' })
  });
  return (
    <Svg bg={p.bg}>
      <defs>
        <linearGradient id="sl-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFB199" />
          <stop offset="0.55" stopColor="#FF2E63" />
          <stop offset="1" stopColor="#C00047" />
        </linearGradient>
        <radialGradient id="sl-glow" cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#FF6B93" />
          <stop offset="1" stopColor="#FF2E63" />
        </radialGradient>
      </defs>
      <rect width="400" height="260" fill="url(#sl-glow)" />
      {[0, 1, 2, 3, 4].map((k) => (
        <motion.path
          key={k}
          d="M0 3C0-1 6-1 6 3 6-1 12-1 12 3 12 8 6 11 6 12 6 11 0 8 0 3Z"
          fill="#fff"
          opacity={0.5}
          initial={false}
          animate={run ? { y: [250, -20], opacity: [0, 0.7, 0] } : { y: 40 + k * 40, opacity: 0.25 }}
          transition={lp(run, 5 + k, { delay: k * 1.1, ease: 'linear' })}
          style={{ x: [40, 320, 80, 350, 30][k], scale: 1 + (k % 3) * 0.4 }}
        />
      ))}
      <rect x="138" y="12" width="124" height="236" rx="22" fill="#140A0E" />
      <rect x="143" y="17" width="114" height="226" rx="18" fill="#FFF7F9" />
      <text x="154" y="38" fontSize="10" fontWeight="700" fill="#140A0E">Discover</text>
      <rect x="156" y="48" width="88" height="124" rx="12" fill="#FFD7E3" />
      <motion.g
        initial={false}
        animate={run ? { x: [0, 0, 170, 170, 0], rotate: [0, 0, 18, 18, 0], opacity: [1, 1, 0, 0, 1] } : { x: 170, opacity: 0 }}
        transition={lp(run, 6.5, { times: T })}
        style={{ transformBox: 'fill-box', originX: '50%', originY: '100%' }}
      >
        <rect x="150" y="45" width="100" height="130" rx="12" fill="url(#sl-card)" />
        <circle cx="200" cy="88" r="17" fill="#fff" opacity="0.3" />
        <path d="M168 175c3-26 61-26 64 0Z" fill="#fff" opacity="0.3" />
        <text x="160" y="150" fontSize="12" fontWeight="700" fill="#fff">Riya, 22</text>
        <text x="160" y="163" fontSize="7.5" fill="#fff" opacity="0.85">3 shared interests</text>
      </motion.g>
      <motion.g initial={false} {...show(0.3)}>
        <rect x="150" y="45" width="100" height="130" rx="12" fill="#140A0E" />
        <path
          d="M188 92c0-9 12-9 12 0 0-9 12-9 12 0 0 10-12 15-12 18 0-3-12-8-12-18Z"
          fill="#FF2E63"
        />
        <text x="200" y="134" fontSize="12" fontWeight="800" fill="#fff" textAnchor="middle">It&apos;s a match</text>
        <text x="200" y="148" fontSize="7.5" fill="#FFB3C8" textAnchor="middle">Match of the week</text>
      </motion.g>
      <motion.g initial={false} {...show(0.5)}>
        <rect x="150" y="182" width="100" height="24" rx="12" fill="#FFD7E3" />
        <text x="200" y="197" fontSize="7.5" fontWeight="600" fill="#C00047" textAnchor="middle">Ramen bar · Hauz Khas</text>
      </motion.g>
      <motion.g initial={false} {...show(0.68)}>
        <rect x="150" y="212" width="100" height="24" rx="12" fill="#140A0E" />
        <text x="200" y="228" fontSize="8" fontWeight="700" fill="#fff" textAnchor="middle">Table booked ✓</text>
      </motion.g>
    </Svg>
  );
};

/* ── ATLAS: voice command, plan, approval gate, executed ──────────────── */
const Atlas = ({ run, p }: M) => {
  const steps = ['“Send the weekly report”', 'Plan · 4 steps', 'Approve?', 'Done in under 5 s'];
  const at = [0.04, 0.22, 0.42, 0.72];
  const cur = { x: [300, 300, 222, 222, 330, 330, 262, 262, 300], y: [200, 200, 70, 70, 150, 150, 190, 190, 200] };
  return (
    <Svg bg={p.bg}>
      {steps.map((s, k) => (
        <motion.g
          key={s}
          initial={false}
          animate={run ? { opacity: [0.18, 0.18, 1, 1, 0.18] } : { opacity: 1 }}
          transition={lp(run, 7, { times: [0, at[k], at[k] + 0.05, 0.95, 1] })}
        >
          <circle cx="30" cy={56 + k * 44} r="7" fill={k === 2 ? p.accent : 'none'} stroke={p.accent} strokeWidth="1.6" />
          {k !== 2 && <path d={`M26.5 ${56 + k * 44}l2.5 2.5 4.5-5`} stroke={p.accent} strokeWidth="1.6" fill="none" />}
          <text x="46" y={60 + k * 44} fontSize="11" fontWeight={k === 3 ? 700 : 500} fill={p.ink}>{s}</text>
          {k < 3 && <line x1="30" y1={66 + k * 44} x2="30" y2={90 + k * 44} stroke="#ffffff" strokeOpacity="0.15" />}
        </motion.g>
      ))}
      <rect x="182" y="20" width="204" height="220" rx="14" fill="#1E1E1E" stroke="#ffffff" strokeOpacity="0.08" />
      <g>
        <rect x="194" y="34" width="122" height="88" rx="8" fill="#2A2A2A" />
        <rect x="194" y="34" width="122" height="14" rx="7" fill="#353535" />
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={202 + c * 36} y={56 + r * 15} width="30" height="9" rx="2" fill="#ffffff" fillOpacity="0.08" />
          ))
        )}
        <motion.rect
          x="202" y="71" width="30" height="9" rx="2" fill={p.accent}
          initial={false}
          animate={run ? { opacity: [0, 0, 1, 1, 0] } : { opacity: 1 }}
          transition={lp(run, 7, { times: [0, 0.27, 0.3, 0.9, 1] })}
        />
      </g>
      <g>
        <rect x="254" y="110" width="122" height="116" rx="8" fill="#2F2F2F" />
        <rect x="254" y="110" width="122" height="14" rx="7" fill="#3A3A3A" />
        {[0, 1, 2].map((r) => (
          <motion.rect
            key={r} x="264" y={136 + r * 13} height="6" rx="3" fill="#ffffff" fillOpacity="0.25"
            initial={false}
            animate={run ? { width: [0, 0, [92, 70, 80][r], [92, 70, 80][r], 0] } : { width: [92, 70, 80][r] }}
            transition={lp(run, 7, { times: [0, 0.5 + r * 0.05, 0.56 + r * 0.05, 0.95, 1] })}
          />
        ))}
        <motion.g
          initial={false}
          animate={run ? { opacity: [0, 0, 1, 1, 0] } : { opacity: 1 }}
          transition={lp(run, 7, { times: [0, 0.68, 0.72, 0.95, 1] })}
        >
          <rect x="300" y="200" width="66" height="18" rx="9" fill={p.accent} />
          <text x="333" y="212" fontSize="8" fontWeight="700" fill="#fff" textAnchor="middle">Sent ✓</text>
        </motion.g>
      </g>
      <motion.g
        initial={false}
        animate={run ? cur : { x: 300, y: 200 }}
        transition={lp(run, 7)}
      >
        <path d="M0 0l0 16 4.5-4 3 7 3-1.4-3-6.8 6-.4Z" fill="#fff" stroke="#000" strokeWidth="0.8" />
      </motion.g>
    </Svg>
  );
};

/* ── Shrinking Shor: wires vanish, numbers drop ──────────────────────── */
const Shor = ({ run, p }: M) => {
  const r = rng(11);
  const gates = Array.from({ length: 12 }, () =>
    Array.from({ length: 4 }, () => 34 + Math.floor(r() * 19) * 11)
  );
  const fade = (w: number) => ({
    initial: false as const,
    animate: run ? { opacity: [1, 1, 0.06, 0.06, 1] } : { opacity: w >= 6 ? 0.06 : 1 },
    transition: lp(run, 7, { times: [0, 0.2 + (w - 6) * 0.03, 0.4 + (w - 6) * 0.03, 0.92, 1] })
  });
  const swap = (a: string, b: string, y: number, size: number) => (
    <g>
      <motion.text
        x="282" y={y} fontSize={size} fontWeight="800" fill={p.ink} style={MONO}
        initial={false}
        animate={run ? { opacity: [1, 1, 0, 0, 1] } : { opacity: 0 }}
        transition={lp(run, 7, { times: [0, 0.4, 0.48, 0.92, 1] })}
      >{a}</motion.text>
      <motion.text
        x="282" y={y} fontSize={size} fontWeight="800" fill="#67E8F9" style={MONO}
        initial={false}
        animate={run ? { opacity: [0, 0, 1, 1, 0] } : { opacity: 1 }}
        transition={lp(run, 7, { times: [0, 0.44, 0.5, 0.92, 1] })}
      >{b}</motion.text>
    </g>
  );
  return (
    <Svg bg={p.bg}>
      {gates.map((g, w) => {
        const y = 34 + w * 17;
        const body = (
          <>
            <line x1="20" y1={y} x2="252" y2={y} stroke={p.accent} strokeOpacity="0.55" strokeWidth="1.2" />
            {g.map((x, k) => (
              <rect key={k} x={x} y={y - 5} width="10" height="10" rx="2" fill={k % 2 ? '#67E8F9' : p.accent} />
            ))}
          </>
        );
        return w >= 6 ? <motion.g key={w} {...fade(w)}>{body}</motion.g> : <g key={w}>{body}</g>;
      })}
      {[60, 126, 192].map((x, k) => (
        <line key={k} x1={x + 5} y1={34 + k * 17} x2={x + 5} y2={34 + (k + 4) * 17} stroke="#67E8F9" strokeOpacity="0.6" />
      ))}
      <text x="282" y="40" fontSize="8" letterSpacing="1.5" fill={p.ink} opacity="0.6">QUBITS</text>
      {swap('2,715', '1,404', 68, 24)}
      <text x="282" y="104" fontSize="8" letterSpacing="1.5" fill={p.ink} opacity="0.6">TOFFOLI</text>
      {swap('3.94M', '1.13M', 132, 24)}
      <text x="282" y="172" fontSize="8" letterSpacing="1.5" fill={p.ink} opacity="0.6">COST</text>
      <rect x="282" y="182" width="100" height="10" rx="5" fill="#ffffff" fillOpacity="0.1" />
      <motion.rect
        x="282" y="182" height="10" rx="5" fill="#67E8F9"
        initial={false}
        animate={run ? { width: [100, 100, 15, 15, 100] } : { width: 15 }}
        transition={lp(run, 7, { times: [0, 0.4, 0.6, 0.92, 1] })}
      />
      <text x="282" y="214" fontSize="12" fontWeight="700" fill={p.ink}>85% cheaper</text>
    </Svg>
  );
};

/* ── NanoExchange: live ladder, scrolling event log, replay check ────── */
const LOG = [
  ['NEW ', '#1042 BUY  50 @ 101.20', '#22C55E'],
  ['FILL', '#1038 x20 @ 101.25', '#F4F4F5'],
  ['NEW ', '#1043 SELL 30 @ 101.30', '#EF4444'],
  ['CXL ', '#1031', '#A1A1AA'],
  ['NEW ', '#1044 BUY  12 @ 101.15', '#22C55E'],
  ['FILL', '#1043 x30 @ 101.30', '#F4F4F5'],
  ['NEW ', '#1045 SELL 80 @ 101.35', '#EF4444'],
  ['MOD ', '#1040 qty 40', '#A1A1AA']
];
const Nano = ({ run, p }: M) => {
  const rows = (side: 'ask' | 'bid') =>
    [0, 1, 2, 3, 4].map((k) => {
      const y = side === 'ask' ? 30 + k * 16 : 140 + k * 16;
      const base = [46, 72, 38, 90, 60][side === 'ask' ? k : 4 - k];
      const col = side === 'ask' ? '#EF4444' : '#22C55E';
      const price = side === 'ask' ? (101.5 - k * 0.05).toFixed(2) : (101.2 - k * 0.05).toFixed(2);
      return (
        <g key={side + k}>
          <text x="20" y={y + 9} fontSize="9" fill={col} style={MONO}>{price}</text>
          <motion.rect
            x="70" y={y} height="12" rx="2" fill={col} fillOpacity="0.32"
            initial={false}
            animate={run ? { width: [base, base * 1.35, base * 0.7, base] } : { width: base }}
            transition={lp(run, 2.2 + k * 0.37 + (side === 'bid' ? 0.2 : 0))}
          />
        </g>
      );
    });
  return (
    <Svg bg={p.bg}>
      <text x="20" y="20" fontSize="8" letterSpacing="1.5" fill="#A1A1AA">ORDER BOOK</text>
      {rows('ask')}
      <text x="20" y="130" fontSize="13" fontWeight="800" fill={p.ink} style={MONO}>101.25</text>
      <line x1="80" y1="126" x2="180" y2="126" stroke="#ffffff" strokeOpacity="0.15" strokeDasharray="3 3" />
      {rows('bid')}
      <rect x="198" y="14" width="186" height="196" rx="10" fill="#18181B" />
      <text x="210" y="32" fontSize="8" letterSpacing="1.5" fill="#A1A1AA">EVENT LOG</text>
      <clipPath id="nx-clip"><rect x="198" y="40" width="186" height="164" /></clipPath>
      <g clipPath="url(#nx-clip)">
        <motion.g
          initial={false}
          animate={run ? { y: [0, -LOG.length * 18] } : { y: 0 }}
          transition={lp(run, 9, { ease: 'linear' })}
        >
          {[...LOG, ...LOG, ...LOG].map(([a, b, c], k) => (
            <text key={k} x="210" y={56 + k * 18} fontSize="8.5" fill={c} style={MONO}>
              <tspan fill="#71717A">{a}</tspan> {b}
            </text>
          ))}
        </motion.g>
      </g>
      <rect x="198" y="220" width="186" height="26" rx="13" fill="#22C55E" fillOpacity="0.14" />
      <motion.circle
        cx="214" cy="233" r="4" fill="#22C55E"
        initial={false}
        animate={run ? { opacity: [1, 0.25, 1] } : { opacity: 1 }}
        transition={lp(run, 1.4)}
      />
      <text x="226" y="236.5" fontSize="9" fontWeight="600" fill="#22C55E">Replay: state hash matches</text>
    </Svg>
  );
};

/* ── SWEE AI: code writes itself, agents pass the baton ──────────────── */
const Swee = ({ run, p }: M) => {
  const lines = [120, 168, 96, 190, 140, 70, 158, 112, 84];
  const cols = [p.accent, '#A78BFA', '#94A3B8', '#94A3B8', p.accent, '#F472B6', '#94A3B8', '#A78BFA', '#94A3B8'];
  return (
    <Svg bg={p.bg}>
      <rect x="18" y="18" width="262" height="224" rx="12" fill="#111C33" stroke="#ffffff" strokeOpacity="0.06" />
      {[0, 1, 2].map((k) => <circle key={k} cx={32 + k * 11} cy="31" r="3.5" fill={['#F87171', '#FBBF24', '#34D399'][k]} />)}
      {lines.map((w, k) => (
        <g key={k}>
          <text x="30" y={60 + k * 19} fontSize="8" fill="#475569" style={MONO}>{k + 1}</text>
          <motion.rect
            x={48 + (k % 3 === 1 ? 14 : k % 3 === 2 ? 28 : 0)} y={53 + k * 19} height="8" rx="4" fill={cols[k]} fillOpacity="0.85"
            initial={false}
            animate={run ? { width: [0, 0, w, w, 0] } : { width: w }}
            transition={lp(run, 7, { times: [0, k * 0.06, k * 0.06 + 0.06, 0.94, 1], ease: 'easeOut' })}
          />
        </g>
      ))}
      {['Plan', 'Code', 'Review'].map((s, k) => (
        <g key={s}>
          <circle cx="338" cy={60 + k * 70} r="22" fill="#111C33" stroke={p.accent} strokeOpacity="0.5" />
          <text x="338" y={64 + k * 70} fontSize="9" fontWeight="600" fill={p.ink} textAnchor="middle">{s}</text>
        </g>
      ))}
      <line x1="338" y1="82" x2="338" y2="108" stroke={p.accent} strokeOpacity="0.4" />
      <line x1="338" y1="152" x2="338" y2="178" stroke={p.accent} strokeOpacity="0.4" />
      <motion.circle
        cx="338" r="5" fill={p.accent}
        initial={false}
        animate={run ? { cy: [38, 38, 130, 130, 200, 200, 38] } : { cy: 200 }}
        transition={lp(run, 7)}
        style={{ filter: `drop-shadow(0 0 6px ${p.accent})` }}
      />
    </Svg>
  );
};

/* ── Credit default: two distributions, a sweeping cut-off ────────────── */
const Credit = ({ run, p }: M) => {
  const bars = Array.from({ length: 26 }, (_, k) => {
    const x = k / 25;
    const good = Math.exp(-((x - 0.3) ** 2) / 0.03) * 120;
    const bad = Math.exp(-((x - 0.7) ** 2) / 0.025) * 70;
    return { good, bad };
  });
  return (
    <Svg bg={p.bg}>
      <text x="24" y="30" fontSize="8" letterSpacing="1.5" fill={p.ink} opacity="0.6">RISK SCORE DISTRIBUTION</text>
      {bars.map((b, k) => (
        <g key={k}>
          <rect x={24 + k * 13.6} y={220 - b.good} width="11" height={b.good} rx="2" fill="#78716C" fillOpacity="0.7" />
          <rect x={24 + k * 13.6} y={220 - b.bad} width="11" height={b.bad} rx="2" fill={p.accent} fillOpacity="0.75" />
        </g>
      ))}
      <line x1="20" y1="221" x2="380" y2="221" stroke="#ffffff" strokeOpacity="0.2" />
      <motion.g
        initial={false}
        animate={run ? { x: [0, 120, 40, 0] } : { x: 60 }}
        transition={lp(run, 6)}
      >
        <rect x="200" y="44" width="200" height="177" fill={p.accent} fillOpacity="0.08" />
        <line x1="200" y1="44" x2="200" y2="226" stroke={p.ink} strokeWidth="1.5" strokeDasharray="4 3" />
        <rect x="170" y="38" width="60" height="16" rx="8" fill={p.ink} />
        <text x="200" y="49" fontSize="7.5" fontWeight="700" fill={p.bg} textAnchor="middle">threshold</text>
      </motion.g>
      <text x="24" y="244" fontSize="8" fill="#A8A29E">repaid</text>
      <rect x="54" y="238" width="8" height="8" rx="2" fill="#78716C" />
      <text x="74" y="244" fontSize="8" fill="#A8A29E">default</text>
      <rect x="106" y="238" width="8" height="8" rx="2" fill={p.accent} />
    </Svg>
  );
};

/* ── Enterprise RAG: documents to vectors to a cited answer ──────────── */
const Rag = ({ run, p }: M) => {
  const docs = [50, 110, 170];
  return (
    <Svg bg={p.bg}>
      {docs.map((y, k) => (
        <g key={k}>
          <rect x="22" y={y - 22} width="44" height="54" rx="5" fill="#0B4A44" stroke={p.accent} strokeOpacity="0.35" />
          {[0, 1, 2, 3].map((l) => <rect key={l} x="29" y={y - 13 + l * 9} width={l === 3 ? 18 : 30} height="3" rx="1.5" fill={p.accent} fillOpacity="0.5" />)}
        </g>
      ))}
      {Array.from({ length: 25 }, (_, k) => (
        <motion.circle
          key={k} cx={150 + (k % 5) * 20} cy={90 + Math.floor(k / 5) * 20} r="3.5" fill={p.accent}
          initial={false}
          animate={run ? { opacity: [0.25, 1, 0.25] } : { opacity: [3, 7, 12, 18].includes(k) ? 1 : 0.3 }}
          transition={lp(run, 2.4, { delay: ((k * 7) % 11) * 0.2 })}
        />
      ))}
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <motion.circle
          key={k} r="3" fill="#fff"
          initial={false}
          animate={run ? { cx: [66, 190, 300], cy: [docs[k % 3], 130, 120], opacity: [0, 1, 0] } : { cx: 66, cy: 0, opacity: 0 }}
          transition={lp(run, 2.6, { delay: k * 0.45, ease: 'easeInOut' })}
        />
      ))}
      <rect x="282" y="66" width="104" height="128" rx="14" fill="#ECFDF5" />
      <text x="294" y="86" fontSize="8" fontWeight="700" fill="#052E2B">Answer</text>
      {[70, 80, 60, 76, 50].map((w, k) => (
        <motion.rect
          key={k} x="294" y={96 + k * 13} height="5" rx="2.5" fill="#052E2B" fillOpacity="0.45"
          initial={false}
          animate={run ? { width: [0, 0, w, w, 0] } : { width: w }}
          transition={lp(run, 6, { times: [0, 0.2 + k * 0.08, 0.28 + k * 0.08, 0.95, 1] })}
        />
      ))}
      {['[1]', '[3]'].map((s, k) => (
        <g key={s}>
          <rect x={294 + k * 26} y="168" width="22" height="14" rx="7" fill={p.accent} />
          <text x={305 + k * 26} y="178" fontSize="7.5" fontWeight="700" fill="#052E2B" textAnchor="middle">{s}</text>
        </g>
      ))}
      <text x="200" y="236" fontSize="9" letterSpacing="1.5" fill={p.ink} opacity="0.6" textAnchor="middle">INGEST · RETRIEVE · RANK · ANSWER</text>
    </Svg>
  );
};

/* ── FetchMeHome: a map, a lost pin, a found pin ──────────────────────── */
const Pin = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g>
    <path d={`M${x} ${y}c-8-9-12-14-12-20a12 12 0 0 1 24 0c0 6-4 11-12 20Z`} fill={c} />
    <circle cx={x} cy={y - 20} r="4.5" fill="#fff" />
  </g>
);
const Fetch = ({ run, p }: M) => (
  <Svg bg={p.bg}>
    {[40, 95, 150, 205].map((y) => <line key={y} x1="0" y1={y} x2="400" y2={y + 18} stroke="#FED7AA" strokeWidth="9" />)}
    {[70, 160, 250, 340].map((x) => <line key={x} x1={x} y1="0" x2={x - 30} y2="260" stroke="#FED7AA" strokeWidth="9" />)}
    <rect x="270" y="150" width="70" height="48" rx="6" fill="#BBF7D0" opacity="0.7" />
    <motion.path
      d="M96 196 C 140 190, 150 120, 210 128 S 290 90, 306 78"
      fill="none" stroke={p.accent} strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round"
      initial={false}
      animate={run ? { pathLength: [0, 1, 1, 0] } : { pathLength: 1 }}
      transition={lp(run, 5, { times: [0, 0.55, 0.9, 1] })}
    />
    <Pin x={96} y={206} c="#9A3412" />
    {run && [0, 1].map((k) => (
      <motion.circle
        key={k} cx="306" cy="66" r="10" fill="none" stroke={p.accent} strokeWidth="2"
        initial={{ scale: 0.6, opacity: 0.8 }}
        animate={{ scale: 2.6, opacity: 0 }}
        transition={{ duration: 2, repeat: Infinity, delay: k, ease: 'easeOut' }}
        style={{ transformBox: 'fill-box', originX: '50%', originY: '50%' }}
      />
    ))}
    <Pin x={306} y={88} c={p.accent} />
    <motion.g
      initial={false}
      animate={run ? { opacity: [0, 0, 1, 1, 0], y: [6, 6, 0, 0, 6] } : { opacity: 1 }}
      transition={lp(run, 5, { times: [0, 0.55, 0.62, 0.92, 1] })}
    >
      <rect x="248" y="14" width="118" height="24" rx="12" fill={p.ink} />
      <text x="307" y="30" fontSize="9" fontWeight="700" fill="#fff" textAnchor="middle">Possible match nearby</text>
    </motion.g>
    <rect x="20" y="222" width="96" height="22" rx="11" fill="#fff" />
    <text x="68" y="237" fontSize="8.5" fontWeight="600" fill="#9A3412" textAnchor="middle">Last seen here</text>
  </Svg>
);

/* ── Internship manager: a card moves across the board ───────────────── */
const Intern = ({ run, p }: M) => {
  const cols = ['Applied', 'Interview', 'Offer'];
  return (
    <Svg bg={p.bg}>
      {cols.map((c, k) => (
        <g key={c}>
          <rect x={18 + k * 124} y="18" width="116" height="224" rx="12" fill="#fff" fillOpacity="0.6" />
          <text x={30 + k * 124} y="38" fontSize="9" fontWeight="700" fill={p.ink}>{c}</text>
          {[0, 1, 2].slice(0, 3 - k).map((r) => (
            <g key={r}>
              <rect x={28 + k * 124} y={150 + r * 30 - (k ? 0 : 0)} width="96" height="24" rx="6" fill="#fff" />
              <rect x={36 + k * 124} y={158 + r * 30} width={[50, 64, 40][r]} height="4" rx="2" fill={p.ink} fillOpacity="0.2" />
              <rect x={36 + k * 124} y={166 + r * 30} width="30" height="3" rx="1.5" fill={p.ink} fillOpacity="0.12" />
            </g>
          ))}
        </g>
      ))}
      <motion.g
        initial={false}
        animate={run ? { x: [0, 0, 124, 124, 248, 248, 0] } : { x: 248 }}
        transition={lp(run, 7, { times: [0, 0.18, 0.32, 0.55, 0.7, 0.94, 1] })}
      >
        <rect x="28" y="50" width="96" height="64" rx="8" fill="#fff" stroke={p.accent} strokeWidth="1.5" />
        <rect x="28" y="50" width="5" height="64" rx="2.5" fill={p.accent} />
        <text x="40" y="68" fontSize="9" fontWeight="700" fill={p.ink}>SWE Intern</text>
        <rect x="40" y="76" width="60" height="4" rx="2" fill={p.ink} fillOpacity="0.2" />
        <rect x="40" y="94" width="48" height="12" rx="6" fill={p.accent} fillOpacity="0.15" />
        <text x="64" y="103" fontSize="6.5" fontWeight="700" fill={p.accent} textAnchor="middle">auto tracked</text>
      </motion.g>
      <rect x="290" y="222" width="94" height="22" rx="11" fill={p.ink} />
      <text x="337" y="236.5" fontSize="8" fontWeight="600" fill="#fff" textAnchor="middle">On device AI</text>
    </Svg>
  );
};

/* ── Path helpers for the market scenes ───────────────────────────────── */
const walk = (seed: number, n: number, x0: number, x1: number, y0: number, amp: number, vol?: (i: number) => number) => {
  const r = rng(seed);
  let y = y0;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    y += (r() - 0.5) * amp * (vol ? vol(i) : 1);
    y = Math.max(40, Math.min(210, y));
    pts.push(`${(x0 + ((x1 - x0) * i) / n).toFixed(1)} ${y.toFixed(1)}`);
  }
  return { d: 'M' + pts.join(' L'), last: y };
};

/* ── Market regimes: calm and volatile bands under the price ──────────── */
const Regime = ({ run, p }: M) => {
  const bands = [[20, 120, 0], [120, 200, 1], [200, 300, 0], [300, 380, 1]] as const;
  const { d } = walk(7, 90, 20, 380, 130, 14, (i) => ((i > 27 && i < 45) || i > 70 ? 2.6 : 0.8));
  return (
    <Svg bg={p.bg}>
      {bands.map(([a, b, v], k) => (
        <g key={k}>
          <rect x={a} y="30" width={b - a} height="196" fill={v ? p.accent : '#34D399'} fillOpacity={v ? 0.14 : 0.07} />
          <text x={a + 8} y="46" fontSize="7.5" letterSpacing="1.2" fill={v ? p.accent : '#34D399'}>{v ? 'VOLATILE' : 'CALM'}</text>
        </g>
      ))}
      <motion.path
        d={d} fill="none" stroke={p.ink} strokeWidth="1.8" strokeLinejoin="round"
        initial={false}
        animate={run ? { pathLength: [0, 1, 1] } : { pathLength: 1 }}
        transition={lp(run, 6, { times: [0, 0.8, 1], ease: 'linear' })}
      />
      <line x1="20" y1="226" x2="380" y2="226" stroke="#ffffff" strokeOpacity="0.15" />
    </Svg>
  );
};

/* ── Options engine: price curves by volatility, greeks light up ──────── */
const Options = ({ run, p }: M) => {
  const curve = (s: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const x = i / 40;
      const intrinsic = Math.max(0, x - 0.5);
      const y = Math.sqrt(intrinsic ** 2 + (s * 0.12) ** 2 * Math.exp(-((x - 0.5) ** 2) / 0.08)) + intrinsic * 0.2;
      pts.push(`${(30 + x * 340).toFixed(1)} ${(210 - y * 260).toFixed(1)}`);
    }
    return 'M' + pts.join(' L');
  };
  return (
    <Svg bg={p.bg}>
      <line x1="30" y1="210" x2="370" y2="210" stroke="#ffffff" strokeOpacity="0.2" />
      <path d="M30 210 L200 210 L370 81" fill="none" stroke="#ffffff" strokeOpacity="0.3" strokeDasharray="4 4" />
      {[1, 2, 3, 4].map((s, k) => (
        <motion.path
          key={s} d={curve(s)} fill="none" stroke={p.accent} strokeOpacity={0.35 + k * 0.2} strokeWidth="2"
          initial={false}
          animate={run ? { pathLength: [0, 0, 1, 1, 0] } : { pathLength: 1 }}
          transition={lp(run, 6, { times: [0, k * 0.12, k * 0.12 + 0.3, 0.94, 1] })}
        />
      ))}
      {['Δ', 'Γ', 'ν', 'Θ'].map((g, k) => (
        <motion.g
          key={g}
          initial={false}
          animate={run ? { opacity: [0.25, 0.25, 1, 1, 0.25] } : { opacity: 1 }}
          transition={lp(run, 6, { times: [0, 0.5 + k * 0.08, 0.55 + k * 0.08, 0.94, 1] })}
        >
          <rect x={30 + k * 40} y="26" width="32" height="24" rx="8" fill={p.accent} fillOpacity="0.15" stroke={p.accent} strokeOpacity="0.5" />
          <text x={46 + k * 40} y="43" fontSize="13" fontWeight="700" fill={p.accent} textAnchor="middle">{g}</text>
        </motion.g>
      ))}
      <text x="370" y="232" fontSize="8" letterSpacing="1.2" fill={p.ink} opacity="0.6" textAnchor="end">SPOT</text>
    </Svg>
  );
};

/* ── Data pipeline: packets flow through stages ───────────────────────── */
const Pipe = ({ run, p }: M) => {
  const stages = ['Ingest', 'Validate', 'Features'];
  return (
    <Svg bg={p.bg}>
      <line x1="10" y1="110" x2="390" y2="110" stroke={p.accent} strokeOpacity="0.25" strokeWidth="10" strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <motion.rect
          key={k} y="104" width="12" height="12" rx="3" fill={k % 2 ? p.accent : '#A78BFA'}
          initial={false}
          animate={run ? { x: [0, 390] } : { x: 30 + k * 62 }}
          transition={lp(run, 4.2, { delay: k * 0.7, ease: 'linear' })}
        />
      ))}
      {stages.map((s, k) => (
        <g key={s}>
          <rect x={38 + k * 120} y="76" width="84" height="68" rx="12" fill="#13213D" stroke={p.accent} strokeOpacity="0.5" />
          <text x={80 + k * 120} y="114" fontSize="10" fontWeight="700" fill={p.ink} textAnchor="middle">{s}</text>
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((k) => (
        <motion.rect
          key={k} x={150 + k * 22} width="16" rx="3" fill={p.accent} fillOpacity="0.7"
          initial={false}
          animate={run ? { height: [6, 6 + ((k * 13) % 30) + 18, 6], y: [234, 228 - ((k * 13) % 30) - 18, 234] } : { height: 30, y: 210 }}
          transition={lp(run, 3, { delay: k * 0.25 })}
        />
      ))}
      <text x="200" y="182" fontSize="8" letterSpacing="1.5" fill={p.ink} opacity="0.6" textAnchor="middle">REPRODUCIBLE RUNS</text>
    </Svg>
  );
};

/* ── StraddleAI: price rides the V ────────────────────────────────────── */
const Straddle = ({ run, p }: M) => {
  const xs = [70, 130, 200, 270, 330, 270, 200, 130, 70];
  const ys = xs.map((x) => 70 + (130 * (130 - Math.min(130, Math.abs(x - 200)))) / 130);
  return (
    <Svg bg={p.bg}>
      <rect x="20" y="30" width="360" height="120" fill={p.accent} fillOpacity="0.06" />
      <line x1="20" y1="150" x2="380" y2="150" stroke="#ffffff" strokeOpacity="0.25" strokeDasharray="4 4" />
      <text x="26" y="44" fontSize="7.5" letterSpacing="1.2" fill={p.accent}>PROFIT</text>
      <text x="26" y="166" fontSize="7.5" letterSpacing="1.2" fill="#F87171">LOSS</text>
      <path d="M40 40 L200 200 L360 40" fill="none" stroke={p.accent} strokeWidth="3" strokeLinejoin="round" />
      <line x1="200" y1="200" x2="200" y2="226" stroke="#ffffff" strokeOpacity="0.3" />
      <text x="200" y="240" fontSize="8" fill={p.ink} opacity="0.6" textAnchor="middle">strike</text>
      <motion.circle
        r="8" stroke={p.bg} strokeWidth="3"
        initial={false}
        animate={run ? { cx: xs, cy: ys, fill: ys.map((y) => (y < 150 ? p.accent : '#F87171')) } : { cx: 300, cy: 100, fill: p.accent }}
        transition={lp(run, 7, { ease: 'easeInOut' })}
      />
      <rect x="276" y="214" width="104" height="24" rx="12" fill={p.accent} fillOpacity="0.15" />
      <text x="328" y="229.5" fontSize="8" fontWeight="600" fill={p.accent} textAnchor="middle">RL + sentiment</text>
    </Svg>
  );
};

/* ── LSTM trend: history, then a dashed forecast with a cone ──────────── */
const Lstm = ({ run, p }: M) => {
  const h = walk(3, 60, 20, 260, 150, 12);
  const f = `M260 ${h.last.toFixed(1)} C 300 ${(h.last - 10).toFixed(1)}, 330 ${(h.last - 30).toFixed(1)}, 380 ${(h.last - 46).toFixed(1)}`;
  return (
    <Svg bg={p.bg}>
      <path d={h.d} fill="none" stroke={p.ink} strokeOpacity="0.85" strokeWidth="1.8" />
      <line x1="260" y1="30" x2="260" y2="226" stroke="#ffffff" strokeOpacity="0.2" />
      <text x="266" y="42" fontSize="7.5" letterSpacing="1.2" fill={p.ink} opacity="0.6">FORECAST</text>
      <motion.path
        d={`M260 ${h.last} L380 ${h.last - 90} L380 ${h.last + 4} Z`}
        fill={p.accent} fillOpacity="0.12"
        initial={false}
        animate={run ? { opacity: [0, 0, 1, 1, 0] } : { opacity: 1 }}
        transition={lp(run, 5, { times: [0, 0.35, 0.6, 0.92, 1] })}
      />
      <motion.path
        d={f} fill="none" stroke={p.accent} strokeWidth="2.4" strokeDasharray="5 4"
        initial={false}
        animate={run ? { pathLength: [0, 0, 1, 1, 0] } : { pathLength: 1 }}
        transition={lp(run, 5, { times: [0, 0.2, 0.6, 0.92, 1] })}
      />
      <motion.g
        initial={false}
        animate={run ? { opacity: [0, 0, 1, 1, 0] } : { opacity: 1 }}
        transition={lp(run, 5, { times: [0, 0.6, 0.66, 0.92, 1] })}
      >
        <rect x="314" y="196" width="66" height="24" rx="12" fill={p.accent} />
        <text x="347" y="211.5" fontSize="9" fontWeight="700" fill="#0A0A0A" textAnchor="middle">▲ Up</text>
      </motion.g>
    </Svg>
  );
};

/* ── Loop.AI: emails get sorted and summarised ────────────────────────── */
const Loop = ({ run, p }: M) => {
  const tags: [string, string][] = [['Deadline', '#EF4444'], ['Course', p.accent], ['Club', '#0EA5E9'], ['Course', p.accent], ['Ignore', '#A1A1AA'], ['Deadline', '#EF4444']];
  return (
    <Svg bg={p.bg}>
      <rect x="18" y="18" width="232" height="224" rx="14" fill="#fff" />
      <text x="32" y="40" fontSize="10" fontWeight="700" fill={p.ink}>Inbox</text>
      {tags.map(([t, c], k) => (
        <g key={k}>
          <circle cx="40" cy={64 + k * 30} r="8" fill={p.ink} fillOpacity="0.1" />
          <rect x="54" y={58 + k * 30} width={[90, 70, 84, 60, 76, 66][k]} height="5" rx="2.5" fill={p.ink} fillOpacity="0.28" />
          <rect x="54" y={67 + k * 30} width="50" height="4" rx="2" fill={p.ink} fillOpacity="0.12" />
          <motion.g
            initial={false}
            animate={run ? { opacity: [0, 0, 1, 1, 0], x: [10, 10, 0, 0, 10] } : { opacity: 1, x: 0 }}
            transition={lp(run, 6.5, { times: [0, 0.08 + k * 0.08, 0.13 + k * 0.08, 0.94, 1] })}
          >
            <rect x="180" y={56 + k * 30} width="58" height="16" rx="8" fill={c} fillOpacity="0.15" />
            <text x="209" y={67 + k * 30} fontSize="7.5" fontWeight="700" fill={c} textAnchor="middle">{t}</text>
          </motion.g>
        </g>
      ))}
      <rect x="262" y="18" width="120" height="150" rx="14" fill={p.ink} />
      <text x="276" y="40" fontSize="10" fontWeight="700" fill="#fff">Today</text>
      {[84, 70, 90, 56, 76].map((w, k) => (
        <motion.rect
          key={k} x="276" y={54 + k * 16} height="5" rx="2.5" fill="#fff" fillOpacity="0.55"
          initial={false}
          animate={run ? { width: [0, 0, w, w, 0] } : { width: w }}
          transition={lp(run, 6.5, { times: [0, 0.55 + k * 0.05, 0.6 + k * 0.05, 0.94, 1] })}
        />
      ))}
      <rect x="262" y="180" width="120" height="62" rx="14" fill={p.accent} />
      <text x="276" y="204" fontSize="18" fontWeight="800" fill="#fff">2 due</text>
      <text x="276" y="224" fontSize="8" fill="#fff" opacity="0.8">this week</text>
    </Svg>
  );
};

const Fallback = ({ run, p }: M) => (
  <Svg bg={p.bg}>
    <motion.circle
      cx="200" cy="130" r="40" fill={p.accent}
      initial={false}
      animate={run ? { r: [36, 48, 36] } : { r: 40 }}
      transition={lp(run, 3)}
    />
  </Svg>
);

const MOTIFS: Record<string, (m: M) => JSX.Element> = {
  farmora: Farmora,
  'soft-launch': Soft,
  'atlas-agentic-desktop-automation': Atlas,
  'shrinking-shor': Shor,
  'nanoexchange-trading-platform': Nano,
  'swee-ai-software-assistant': Swee,
  'credit-default-risk-modelling': Credit,
  'enterprise-rag-platform': Rag,
  'fetchmehome-pet-platform': Fetch,
  'internship-application-manager': Intern,
  'market-regime-volatility-forecasting': Regime,
  'options-pricing-risk-engine': Options,
  'quant-research-data-pipeline': Pipe,
  'straddle-ai-options-strategy': Straddle,
  'stock-market-trend-predictor': Lstm,
  'loop-ai-email-dashboard': Loop
};

/** Animated preview for a project. Plays only while on screen and when motion is allowed. */
export const ProjectArt = ({
  slug,
  play = true,
  className
}: {
  slug: string;
  play?: boolean;
  className?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.15 });
  const { ok } = useMotionOk();
  const p = paletteFor(slug);
  const Motif = MOTIFS[slug] ?? Fallback;
  return (
    <div ref={ref} className={cn('relative overflow-hidden', className)} style={{ background: p.bg }}>
      <Motif run={ok && play && inView} p={p} />
    </div>
  );
};
