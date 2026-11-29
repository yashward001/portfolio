'use client';

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, Download, Pause, Play, RotateCcw } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type MutableRefObject } from 'react';

import { rng, useMotionOk } from '@/components/mdx/kit';
import { Glass } from '@/components/ui/glass';
import { profile } from '@/content/profile';
import { cn } from '@/lib/utils';

/* The home page is one forward pass of a toy language model.
   Prompt: "Who is Yashwardhan?". It plays by itself in about fifteen seconds: tokenize, embed, attend,
   decode, act. It never hijacks the scroll, it can be paused, skipped or scrubbed by stage, and it comes
   to rest on a plain answer with links.
   Everything here is illustrative: the token ids and weights are made up, the facts are not. */

/* Edge to edge, square, and down to the bottom of the first screen. */
const FULL = 'relative ml-[calc(50%_-_50vw)] w-screen';
const SPRING = { type: 'spring', stiffness: 260, damping: 30, mass: 0.8 } as const;

const DURATION = 14;
/* Where each stage starts when you jump to it, and a still frame for each under reduced motion. */
const START = [0, 0.13, 0.33, 0.57, 1];
const REST = [0.1, 0.3, 0.45, 0.83, 1];

const seg = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/* ── Data ─────────────────────────────────────────────────────────────── */

const PROMPT = [
  { t: 'Who', id: 8241 },
  { t: ' is', id: 374 },
  { t: ' Yash', id: 76314 },
  { t: 'ward', id: 2752 },
  { t: 'han', id: 9802 },
  { t: '?', id: 30 }
];
const PROMPT_TEXT = PROMPT.map((p) => p.t).join('');

const GROUPS = [
  { name: 'Work', color: '#FF7A2F', c: [-0.6, -0.15, 0.25] },
  { name: 'Builds', color: '#DCE96C', c: [0.55, -0.35, -0.15] },
  { name: 'Stack', color: '#7CB8FF', c: [0.15, 0.5, 0.45] },
  { name: 'Life', color: '#FF7EB6', c: [-0.35, 0.55, -0.5] }
] as const;

type Concept = { label: string; g: number; href: string; pos: [number, number, number] };

const RAW: [string, number, string][] = [
  ['Panasonic Research', 0, '/about'],
  ['SBF', 0, '/about'],
  ['Gigin.ai', 0, '/about'],
  ['Proplens AI', 0, '/about'],
  ['STMicroelectronics', 0, '/about'],
  ['NTU', 0, '/about'],
  ['Farmora', 1, '/projects/farmora'],
  ['Soft Launch', 1, '/projects/soft-launch'],
  ['ATLAS', 1, '/projects/atlas-agentic-desktop-automation'],
  ['NanoExchange', 1, '/projects/nanoexchange-trading-platform'],
  ['Shrinking Shor', 1, '/projects/shrinking-shor'],
  ['Loop.AI', 1, '/projects/loop-ai-email-dashboard'],
  ['PyTorch', 2, '/about'],
  ['C++20', 2, '/about'],
  ['Python', 2, '/about'],
  ['RAG', 2, '/about'],
  ['Gemini', 2, '/about'],
  ['FastAPI', 2, '/about'],
  ['INT8', 2, '/about'],
  ['Agents', 2, '/about'],
  ['Singapore', 3, '/contact'],
  ['Hot Wheels', 3, '/about'],
  ['Playlist', 3, '/about'],
  ['1st place', 3, '/projects/farmora'],
  ['Media Lead', 3, '/about']
];

const CONCEPTS: Concept[] = (() => {
  const r = rng(42);
  return RAW.map(([label, g, href]) => {
    const c = GROUPS[g].c;
    return {
      label,
      g,
      href,
      pos: [c[0] + (r() - 0.5) * 0.8, c[1] + (r() - 0.5) * 0.62, c[2] + (r() - 0.5) * 0.8]
    };
  });
})();

type Tok = { t: string; br?: boolean; c?: string; alts?: [string, number][] };
const ANSWER: Tok[] = [
  { t: "I'm" },
  { t: ' an' },
  { t: ' AI', alts: [['AI', 0.87], ['ML', 0.09], ['systems', 0.04]] },
  { t: ' engineer', alts: [['engineer', 0.91], ['researcher', 0.06], ['tinkerer', 0.03]] },
  { t: ' studying' },
  { t: ' CS' },
  { t: ' at' },
  { t: ' NTU.', c: 'NTU', br: true },
  { t: 'Most' },
  { t: ' recently' },
  { t: ' ML' },
  { t: ' at' },
  { t: ' Panasonic', c: 'Panasonic Research', alts: [['Panasonic', 0.94], ['STMicro', 0.04], ['SBF', 0.02]] },
  { t: ' Research.', br: true },
  { t: 'Now' },
  { t: ' building', alts: [['building', 0.78], ['shipping', 0.17], ['dreaming', 0.05]] },
  { t: ' Soft', c: 'Soft Launch' },
  { t: ' Launch.', br: true },
  { t: 'Open', alts: [['Open', 0.82], ['Available', 0.15], ['Free', 0.03]] },
  { t: ' to' },
  { t: ' work' },
  { t: ' in' },
  { t: ' Singapore.', c: 'Singapore' }
];

const ACTIONS: { label: string; href: Route; p: number; note: string }[] = [
  { label: 'Projects', href: '/projects', p: 0.41, note: '16 case studies' },
  { label: 'About', href: '/about', p: 0.27, note: 'the long version' },
  { label: 'Contact', href: '/contact', p: 0.19, note: 'say hi' },
  { label: 'Résumé', href: '/resume', p: 0.13, note: 'one page' }
];

const STAGES = [
  {
    n: 'Tokenize',
    d: 'Every answer starts as a prompt. First it gets cut into tokens.'
  },
  {
    n: 'Embed',
    d: "Each token becomes a vector. This is the neighbourhood around mine: where I've worked, what I've built, what I build with."
  },
  {
    n: 'Attend',
    d: 'Attention decides what matters. Move your cursor through the space and it becomes the query.'
  },
  { n: 'Decode', d: 'Then the answer comes out, one token at a time.' },
  { n: 'Act', d: 'And the most likely next step is yours.' }
];

/* Attention matrix for the HUD: rows are prompt tokens, columns are the four groups. */
const MATRIX = (head: number) =>
  PROMPT.map((_, r) => {
    const focus = r >= 2 && r <= 4 ? 0.7 : r === 0 ? 0.35 : 0.15;
    return GROUPS.map((__, c) => (c === head ? focus + 0.25 : (1 - focus) / 3 + ((r * 7 + c * 3) % 5) * 0.02));
  });

/* ── Discrete state from scroll progress ──────────────────────────────── */

type Phase = { stage: number; tok: 'prompt' | 'tokens' | 'column' | 'hidden'; head: number; dec: number };
const phaseOf = (v: number): Phase => ({
  stage: v < 0.12 ? 0 : v < 0.32 ? 1 : v < 0.56 ? 2 : v < 0.84 ? 3 : 4,
  tok: v < 0.035 ? 'prompt' : v < 0.13 ? 'tokens' : v < 0.57 ? 'column' : 'hidden',
  head: Math.min(3, Math.floor(seg(v, 0.32, 0.56) * 4)),
  dec: Math.round(seg(v, 0.57, 0.82) * ANSWER.length)
});

/* ── Canvas: the embedding space, attention arcs, flashes ─────────────── */

type Proj = { x: number; y: number; r: number; i: number };

const Space = ({
  progress,
  pointer,
  flashes,
  projected,
  hover,
  ok
}: {
  progress: MotionValue<number>;
  pointer: MutableRefObject<{ x: number; y: number; in: boolean }>;
  flashes: MutableRefObject<Record<string, number>>;
  projected: MutableRefObject<Proj[]>;
  hover: MutableRefObject<number>;
  ok: boolean;
}) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const fam = getComputedStyle(document.body).fontFamily;
    let W = 0;
    let H = 0;
    let raf = 0;
    let visible = true;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      const p = progress.get();
      const time = ok ? t : 0;
      const mobile = W < 760;
      ctx.clearRect(0, 0, W, H);

      // Weight grid: a faint shimmering lattice behind everything.
      const G = mobile ? 26 : 32;
      for (let y = G / 2; y < H; y += G) {
        for (let x = G / 2; x < W; x += G) {
          const s = ok ? (Math.sin(x * 0.03 + y * 0.05 + time * 0.0015) + 1) / 2 : 0.5;
          ctx.fillStyle = `rgba(255,255,255,${0.035 + s * 0.045})`;
          ctx.fillRect(x, y, 1.2, 1.2);
        }
      }

      const appear = seg(p, 0.12, 0.27);
      if (appear <= 0) {
        projected.current = [];
        return;
      }
      const dim = 1 - seg(p, 0.57, 0.66) * 0.86 - seg(p, 0.84, 0.9) * 0.08;
      const att = seg(p, 0.31, 0.35) * (1 - seg(p, 0.55, 0.59));
      const head = Math.min(3, Math.floor(seg(p, 0.32, 0.56) * 4));

      const cx = mobile ? W * 0.5 : W * 0.6;
      const cy = mobile ? H * 0.67 : H * 0.55;
      const zoom = 1 + seg(p, 0.3, 0.42) * 0.08 - seg(p, 0.57, 0.7) * 0.1;
      const S = (mobile ? Math.min(W * 0.52, H * 0.3) : Math.min(W * 0.31, H * 0.47)) * zoom;
      const qx = mobile ? W * 0.5 : W * 0.15;
      const qy = mobile ? H * 0.39 : H * 0.52;
      const th = time * 0.00006 + p * 2.6;
      const tilt = 0.32;
      const ct = Math.cos(th);
      const st = Math.sin(th);

      const pts = CONCEPTS.map((c, i) => {
        const [x, y, z] = c.pos;
        const x1 = x * ct + z * st;
        const z1 = -x * st + z * ct;
        const y1 = y * Math.cos(tilt) - z1 * Math.sin(tilt);
        const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt);
        const k = 1.9 / (2.6 - z2);
        const e = Math.min(1, Math.max(0, appear * 1.7 - (i / CONCEPTS.length) * 0.7));
        const ee = 1 - Math.pow(1 - e, 3);
        const sx = cx + x1 * S * k;
        const sy = cy + y1 * S * k;
        return { i, c, x: qx + (sx - qx) * ee, y: qy + (sy - qy) * ee, depth: (z2 + 1) / 2, e: ee };
      });

      // Attention weights: the cursor is the query when it is inside, otherwise the current head.
      const P = pointer.current;
      const useCursor = P.in && att > 0.2;
      const scores = pts.map((q) =>
        useCursor
          ? -Math.hypot(q.x - P.x, q.y - P.y) / 70
          : (q.c.g === head ? 2.4 : 0) + Math.sin(time * 0.002 + q.i * 1.7) * 0.25
      );
      const mx = Math.max(...scores);
      const ex = scores.map((s) => Math.exp(s - mx));
      const sum = ex.reduce((a, b) => a + b, 0);
      const w = ex.map((v) => v / sum);
      const rank = w.map((_, i) => i).sort((a, b) => w[b] - w[a]);
      const top = new Set(rank.slice(0, 3));
      const qX = useCursor ? P.x : qx;
      const qY = useCursor ? P.y : qy;

      // Arcs
      if (att > 0) {
        pts.forEach((q) => {
          const a = Math.min(1, w[q.i] * 5) * att;
          if (a < 0.02) return;
          const mxp = (qX + q.x) / 2;
          const myp = (qY + q.y) / 2;
          const dx = q.x - qX;
          const dy = q.y - qY;
          const cxp = mxp - dy * 0.18;
          const cyp = myp + dx * 0.18;
          ctx.strokeStyle = GROUPS[q.c.g].color;
          ctx.globalAlpha = a * 0.85;
          ctx.lineWidth = 0.6 + w[q.i] * 9;
          ctx.beginPath();
          ctx.moveTo(qX, qY);
          ctx.quadraticCurveTo(cxp, cyp, q.x, q.y);
          ctx.stroke();
          if (top.has(q.i) && ok) {
            const u = (time * 0.0007 + q.i * 0.21) % 1;
            const bx = (1 - u) * (1 - u) * qX + 2 * (1 - u) * u * cxp + u * u * q.x;
            const by = (1 - u) * (1 - u) * qY + 2 * (1 - u) * u * cyp + u * u * q.y;
            ctx.globalAlpha = att;
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        });
        ctx.globalAlpha = 1;
        // the query
        ctx.strokeStyle = '#fff';
        ctx.globalAlpha = att;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(qX, qY, useCursor ? 16 : 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = `500 11px ${fam}`;
        ctx.fillStyle = '#fff';
        ctx.fillText(useCursor ? 'query: you' : 'query', qX + 20, qY + 4);
        ctx.globalAlpha = 1;
      }

      // Points and labels, back to front
      const now = performance.now();
      const order = [...pts].sort((a, b) => a.depth - b.depth);
      const proj: Proj[] = [];
      order.forEach((q) => {
        const col = GROUPS[q.c.g].color;
        const fl = Math.max(0, 1 - (now - (flashes.current[q.c.label] ?? -1e9)) / 1100);
        const hov = hover.current === q.i;
        const lit = att > 0 ? 0.25 + Math.min(1, w[q.i] * 6) * 0.75 : 1;
        const alpha = Math.max(fl, (0.35 + q.depth * 0.65) * q.e * dim * lit);
        const r = 2 + q.depth * 3.2 + fl * 7 + (hov ? 3 : 0);
        if (fl > 0) {
          ctx.globalAlpha = fl * 0.5;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(q.x, q.y, r + 14 * (1 - fl) + 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
        ctx.fill();
        if (q.e > 0.6 && (!mobile || q.depth > 0.45 || fl > 0 || top.has(q.i))) {
          const fs = (mobile ? 10 : 11) + q.depth * (mobile ? 3 : 5) + (hov ? 2 : 0);
          ctx.font = `${hov || fl > 0 ? 700 : 500} ${fs}px ${fam}`;
          ctx.globalAlpha = Math.max(fl, alpha * (0.55 + q.depth * 0.45));
          ctx.fillStyle = hov || fl > 0 ? '#fff' : 'rgba(255,255,255,0.86)';
          ctx.fillText(q.c.label, q.x + r + 6, q.y + fs * 0.35);
          if (att > 0.3 && top.has(q.i)) {
            const lw = ctx.measureText(q.c.label).width;
            ctx.font = `600 ${fs - 1}px ${fam}`;
            ctx.fillStyle = col;
            ctx.fillText(w[q.i].toFixed(2), q.x + r + 12 + lw, q.y + fs * 0.35);
          }
          if (hov) {
            ctx.font = `500 11px ${fam}`;
            ctx.fillStyle = col;
            ctx.fillText('open ↗', q.x + r + 6, q.y + fs * 0.35 + 16);
          }
        }
        proj.push({ x: q.x, y: q.y, r, i: q.i });
      });
      ctx.globalAlpha = 1;
      projected.current = dim > 0.5 ? proj : [];
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [progress, pointer, flashes, projected, hover, ok]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
};

/* ── DOM layers ───────────────────────────────────────────────────────── */

const useTyped = (ok: boolean, mounted: boolean) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!mounted) return;
    if (!ok) {
      setN(PROMPT_TEXT.length);
      return;
    }
    let i = 0;
    const start = setTimeout(function tick() {
      i += 1;
      setN(i);
      if (i < PROMPT_TEXT.length) setTimeout(tick, 55 + Math.random() * 70);
    }, 500);
    return () => clearTimeout(start);
  }, [ok, mounted]);
  return n;
};

const Tokens = ({ phase, typed }: { phase: Phase['tok']; typed: number }) => {
  let left = typed;
  const split = phase !== 'prompt';
  return (
    <motion.div
      layout
      transition={SPRING}
      aria-hidden
      className={cn(
        'pointer-events-none absolute flex',
        phase === 'prompt' || phase === 'tokens'
          ? 'inset-x-4 inset-y-0 flex-wrap content-center items-end justify-center'
          : 'inset-x-4 top-[29%] flex-wrap items-start justify-center md:bottom-0 md:left-[6%] md:right-auto md:top-[26%] md:flex-col md:flex-nowrap md:items-start md:justify-center',
        phase === 'tokens' ? 'gap-2 sm:gap-3' : phase === 'column' ? 'gap-1.5 md:gap-2' : 'gap-0',
        phase === 'hidden' && 'opacity-0 transition-opacity duration-500'
      )}
    >
      {PROMPT.map((tk, i) => {
        const shown = tk.t.slice(0, Math.max(0, left));
        left -= tk.t.length;
        const hue = [24, 70, 210, 210, 210, 330][i];
        return (
          <motion.span
            layout
            key={tk.id}
            transition={{ ...SPRING, delay: split ? i * 0.035 : 0 }}
            className={cn(
              'relative inline-flex flex-col items-center whitespace-pre rounded-xl font-semibold tracking-[-0.04em] text-white',
              phase === 'prompt' && 'text-[clamp(1.9rem,8vw,7.5rem)] leading-none',
              phase === 'tokens' && 'px-2.5 pb-7 pt-2 text-[clamp(1.7rem,6vw,5.5rem)] leading-none sm:px-4 sm:pb-9',
              (phase === 'column' || phase === 'hidden') && 'px-2.5 py-1.5 text-[15px] leading-none md:text-[17px]'
            )}
            style={{
              background: split ? `hsla(${hue},90%,60%,0.14)` : 'transparent',
              boxShadow: split ? `inset 0 0 0 1px hsla(${hue},90%,65%,0.45)` : 'none'
            }}
          >
            <span>
              {split && tk.t.startsWith(' ') ? (
                <>
                  <span className="text-white/30">·</span>
                  {tk.t.slice(1)}
                </>
              ) : (
                shown || (phase === 'prompt' ? '' : tk.t)
              )}
            </span>
            {phase === 'tokens' && (
              <motion.span
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.05 }}
                className="absolute bottom-2 font-mono text-[10px] font-normal tracking-normal text-white/55 sm:bottom-2.5 sm:text-[12px]"
              >
                {tk.id}
              </motion.span>
            )}
          </motion.span>
        );
      })}
      {phase === 'prompt' && (
        <motion.span
          layout
          className="ml-1 inline-block h-[0.9em] w-[0.08em] translate-y-[0.06em] self-center bg-[#FF7A2F] text-[clamp(1.9rem,8vw,7.5rem)]"
          style={{ animation: 'fp-blink 1s steps(1) infinite' }}
        />
      )}
    </motion.div>
  );
};

const Caption = ({ stage, head }: { stage: number; head: number }) => (
  <div className="pointer-events-none absolute left-5 right-5 top-[112px] sm:left-8 sm:top-[124px] md:left-10 md:right-auto md:max-w-[380px]">
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={stage}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="font-mono text-[11px] text-white/45 sm:text-[12px]">
          layer {String(stage + 1).padStart(2, '0')} of 05
        </p>
        <p className="mt-1.5 text-[clamp(1.7rem,3vw,2.6rem)] font-semibold leading-none tracking-[-0.045em] text-white">
          {STAGES[stage].n}
          <span className="text-[#FF7A2F]">.</span>
        </p>
        <p className="mt-2.5 hidden text-[14px] leading-relaxed text-white/60 sm:block sm:text-[15px]">{STAGES[stage].d}</p>
        {stage === 2 && (
          <Glass as="span" refract={14} sheen={false} className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 text-[12px] font-medium text-white">
            <span className="h-2 w-2 rounded-full" style={{ background: GROUPS[head].color }} />
            head {head + 1} of 4 · {GROUPS[head].name}
          </Glass>
        )}
      </motion.div>
    </AnimatePresence>
  </div>
);

const Matrix = ({ head, show }: { head: number; show: boolean }) => (
  <motion.div
    aria-hidden
    initial={false}
    animate={{ opacity: show ? 1 : 0, y: show ? 0 : 16 }}
    transition={{ duration: 0.4 }}
    className="pointer-events-none absolute bottom-28 right-10 hidden md:block"
  >
    <Glass radius={24} refract={30} sheen={false} className="p-4">
    <p className="font-mono text-[10px] text-white/45">attention · head {head + 1}</p>
    <div className="mt-3 grid grid-cols-[44px_repeat(4,22px)] gap-1 font-mono text-[10px] text-white/60">
      <span />
      {GROUPS.map((g) => (
        <span key={g.name} className="text-center" style={{ color: g.color }}>
          {g.name[0]}
        </span>
      ))}
      {MATRIX(head).map((row, r) => (
        <div key={r} className="contents">
          <span className="truncate pr-1 text-right">{PROMPT[r].t.trim()}</span>
          {row.map((v, c) => (
            <motion.span
              key={c}
              className="h-[22px] w-[22px] rounded-[5px]"
              style={{ background: GROUPS[c].color }}
              animate={{ opacity: Math.min(1, 0.08 + v * 1.1) }}
              transition={{ duration: 0.5, delay: (r + c) * 0.02 }}
            />
          ))}
        </div>
      ))}
    </div>
    </Glass>
  </motion.div>
);

const Decode = ({ dec, show }: { dec: number; show: boolean }) => {
  const last = ANSWER[dec - 1];
  const lines: Tok[][] = [[]];
  ANSWER.slice(0, dec).forEach((t) => {
    lines[lines.length - 1].push(t);
    if (t.br) lines.push([]);
  });
  return (
    <motion.div
      aria-hidden
      initial={false}
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : -30 }}
      transition={{ duration: 0.5 }}
      className="pointer-events-none absolute inset-x-5 top-[30%] sm:inset-x-8 md:left-[8%] md:right-[8%] md:top-[28%]"
    >
      <div className="text-[clamp(1.9rem,5.2vw,5rem)] font-semibold leading-[1.02] tracking-[-0.05em] text-white">
        {lines.map((line, li) => (
          <div key={li} className="min-h-[1.02em]">
            {line.map((t, ti) => {
              const isLast = t === last;
              return (
                <span key={ti} className={cn('relative whitespace-pre-wrap', isLast ? 'text-[#FF7A2F]' : 'text-white')}>
                  <span style={isLast ? { animation: 'fp-glitch 0.45s steps(2) 1' } : undefined}>{t.t}</span>
                  {isLast && t.alts && (
                    <Glass as="span" radius={18} refract={24} sheen={false} className="absolute left-2 top-full z-10 mt-3 block w-[210px] p-3 text-[12px] font-normal leading-normal tracking-normal text-white/80">
                      {t.alts.map(([a, pr], k) => (
                        <span key={a} className="grid grid-cols-[72px_1fr_34px] items-center gap-2 py-0.5">
                          <span className={k === 0 ? 'font-semibold text-white' : ''}>{a}</span>
                          <span className="h-1.5 overflow-hidden rounded-full bg-white/10">
                            <span className="block h-full rounded-full" style={{ width: `${pr * 100}%`, background: k === 0 ? '#FF7A2F' : 'rgba(255,255,255,0.35)' }} />
                          </span>
                          <span className="text-right font-mono text-white/50">{pr.toFixed(2)}</span>
                        </span>
                      ))}
                    </Glass>
                  )}
                </span>
              );
            })}
            {li === lines.length - 1 && dec < ANSWER.length && (
              <span className="ml-1 inline-block h-[0.82em] w-[0.42em] translate-y-[0.1em] bg-white/80" style={{ animation: 'fp-blink 0.8s steps(1) infinite' }} />
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const Hi = ({ g, href, tab, children }: { g: number; href: Route; tab: number; children: string }) => (
  <Link
    href={href}
    tabIndex={tab}
    className="focus-ring rounded underline decoration-2 underline-offset-[0.14em] transition-opacity hover:opacity-80"
    style={{ color: GROUPS[g].color, textDecorationColor: `${GROUPS[g].color}66` }}
  >
    {children}
  </Link>
);

const Act = ({ show, grow, onReplay }: { show: boolean; grow: MotionValue<number>; onReplay: () => void }) => {
  const tab = show ? 0 : -1;
  return (
    <motion.div
      initial={false}
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : 30 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'absolute inset-x-5 bottom-24 top-[96px] flex flex-col justify-center sm:inset-x-8 sm:top-[104px] md:left-[7%] md:right-[7%]',
        !show && 'pointer-events-none'
      )}
    >
      <p className="font-mono text-[11px] text-white/45 sm:text-[12px]">output</p>
      <p className="mt-2 max-w-[34ch] text-[clamp(1.3rem,2.9vw,2.6rem)] font-semibold leading-[1.12] tracking-[-0.04em] text-white">
        I&apos;m an AI engineer studying CS at <Hi g={0} href="/about" tab={tab}>NTU</Hi>. Most recently ML at{' '}
        <Hi g={0} href="/about" tab={tab}>Panasonic Research</Hi>. Now building <Hi g={1} href={"/projects/soft-launch" as Route} tab={tab}>Soft Launch</Hi>.
        Open to work in <Hi g={3} href="/contact" tab={tab}>Singapore</Hi>.
      </p>
      <p className="mt-6 font-mono text-[11px] text-white/45 sm:mt-8 sm:text-[12px]">p(next step)</p>
      <ul className="mt-2 border-b border-white/10">
        {ACTIONS.map((a) => (
          <li key={a.href}>
            <Link
              href={a.href}
              tabIndex={tab}
              className="focus-ring group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-t border-white/10 py-2.5 text-white sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)_auto] sm:gap-x-8 sm:py-3"
            >
              <span className="text-[clamp(1.5rem,3.2vw,2.9rem)] font-semibold leading-none tracking-[-0.05em] transition-transform duration-500 group-hover:translate-x-2">
                {a.label}
              </span>
              <span className="relative order-3 col-span-2 mt-2 h-1.5 overflow-hidden rounded-full bg-white/10 sm:order-none sm:col-span-1 sm:mt-0 sm:h-2.5">
                <motion.span
                  className="absolute inset-y-0 left-0 origin-left rounded-full bg-white/70 transition-colors group-hover:bg-[#FF7A2F]"
                  style={{ width: `${a.p * 100 * 2}%`, scaleX: grow }}
                />
              </span>
              <span className="flex items-center gap-3 font-mono text-[13px] text-white/60">
                <span className="hidden text-white/40 lg:inline">{a.note}</span>
                {a.p.toFixed(2)}
                <ArrowUpRight className="h-5 w-5 text-white transition-transform duration-300 group-hover:rotate-45" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-white/55 sm:mt-5">
        <Glass as="span" refract={16} className="inline-flex">
          <button type="button" tabIndex={tab} onClick={onReplay} className="focus-ring inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-white">
            <RotateCcw className="h-3.5 w-3.5" /> Run it again
          </button>
        </Glass>
        <Glass as="span" refract={16} className="inline-flex">
          <a href={profile.resumeUrl} download tabIndex={tab} className="focus-ring inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-white">
            <Download className="h-3.5 w-3.5" /> Résumé PDF
          </a>
        </Glass>
        <a href={`mailto:${profile.email}`} tabIndex={tab} className="focus-ring hidden rounded underline decoration-white/30 underline-offset-4 hover:text-white sm:inline">
          {profile.email}
        </a>
      </div>
    </motion.div>
  );
};

/* ── The whole thing ──────────────────────────────────────────────────── */

export const ForwardPass = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { ok, mounted } = useMotionOk();
  const progress = useMotionValue(0);
  const [phase, setPhase] = useState<Phase>(phaseOf(0));
  const [playing, setPlaying] = useState(false);
  const typed = useTyped(ok, mounted);
  const pointer = useRef({ x: 0, y: 0, in: false });
  const flashes = useRef<Record<string, number>>({});
  const projected = useRef<Proj[]>([]);
  const hover = useRef(-1);
  const prevDec = useRef(0);
  const ctrl = useRef<AnimationPlaybackControls | null>(null);
  const touched = useRef(false);
  const [held, setHeld] = useState(false);
  const actGrow = useTransform(progress, [0.86, 0.97], [0, 1]);

  useMotionValueEvent(progress, 'change', (v) => {
    const next = phaseOf(v);
    setPhase((cur) =>
      cur.stage === next.stage && cur.tok === next.tok && cur.head === next.head && cur.dec === next.dec ? cur : next
    );
  });

  const stop = () => {
    ctrl.current?.stop();
    ctrl.current = null;
    setPlaying(false);
  };
  const play = (from?: number) => {
    ctrl.current?.stop();
    if (from !== undefined) progress.set(from);
    if (progress.get() >= 1) progress.set(0);
    ctrl.current = animate(progress, 1, {
      duration: (1 - progress.get()) * DURATION,
      ease: 'linear',
      onComplete: () => setPlaying(false)
    });
    setPlaying(true);
  };
  const jump = (i: number) => {
    touched.current = true;
    setHeld(true);
    if (!ok || i === 4) {
      stop();
      progress.set(ok ? START[i] : REST[i]);
      return;
    }
    play(START[i]);
  };
  const toggle = () => {
    const wasRunning = running;
    touched.current = true;
    setHeld(true);
    if (wasRunning) stop();
    else play();
  };

  // Reduced motion rests on the answer. Otherwise the pass starts once the prompt has typed itself.
  useEffect(() => {
    if (!mounted) return;
    if (!ok) {
      progress.set(1);
      return;
    }
    if (touched.current || typed < PROMPT_TEXT.length) return;
    const id = setTimeout(() => {
      if (!touched.current) play();
    }, 450);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, ok, typed >= PROMPT_TEXT.length]);

  useEffect(() => () => ctrl.current?.stop(), []);

  // When a decoded token names something in the space, that point lights up.
  useEffect(() => {
    if (phase.dec > prevDec.current) {
      ANSWER.slice(prevDec.current, phase.dec).forEach((t) => {
        if (t.c) flashes.current[t.c] = performance.now();
      });
    }
    prevDec.current = phase.dec;
  }, [phase.dec]);

  const local = (e: { clientX: number; clientY: number }) => {
    const b = stageRef.current?.getBoundingClientRect();
    return b ? { x: e.clientX - b.left, y: e.clientY - b.top } : { x: 0, y: 0 };
  };
  const pick = (x: number, y: number) => {
    let best = -1;
    let bd = 22;
    projected.current.forEach((q) => {
      const d = Math.hypot(q.x - x, q.y - y);
      if (d < bd) {
        bd = d;
        best = q.i;
      }
    });
    return best;
  };

  const done = phase.stage === 4;
  // While the prompt types itself the pass is already "running", so offer pause, not play.
  const running = playing || (ok && !held && progress.get() === 0);

  return (
    <section aria-labelledby="fp-title" className={FULL}>
      {/* Plain text for screen readers and search engines */}
      <div className="sr-only">
        <h1 id="fp-title">Yashwardhan Singh Tomar, AI engineer</h1>
        <p>
          I&apos;m an AI engineer studying CS at NTU. Most recently ML at Panasonic Research. Now building Soft Launch.
          Open to work in Singapore.
        </p>
      </div>

      <div
        ref={stageRef}
        className="relative -mt-[116px] h-[100svh] min-h-[640px] overflow-hidden bg-[#0A0A0B] text-white sm:-mt-[128px]"
        onPointerMove={(e) => {
          const { x, y } = local(e);
          pointer.current = { x, y, in: true };
          const h = pick(x, y);
          hover.current = h;
          if (stageRef.current) stageRef.current.style.cursor = h >= 0 ? 'pointer' : '';
        }}
        onPointerLeave={() => {
          pointer.current.in = false;
          hover.current = -1;
        }}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a,button')) return;
          const { x, y } = local(e);
          const h = pick(x, y);
          if (h >= 0) router.push(CONCEPTS[h].href as never);
        }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_60%_50%,rgba(255,122,47,0.10),transparent_70%)]" />
        <Space progress={progress} pointer={pointer} flashes={flashes} projected={projected} hover={hover} ok={ok} />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_50%,transparent_55%,rgba(0,0,0,0.55))]" />

        {/* HUD: top */}
        <div aria-hidden className="pointer-events-none absolute inset-x-5 top-[84px] flex items-center justify-between font-mono text-[10px] text-white/50 sm:inset-x-8 sm:top-[92px] sm:text-[11px] md:inset-x-10">
          <span className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping-soft absolute inset-0 rounded-full bg-[#FF7A2F]" />
              <span className="relative h-2 w-2 rounded-full bg-[#FF7A2F]" />
            </span>
            yash 1.0 · toy model
          </span>
          <span className="hidden sm:block">
            ctx {phase.tok === 'prompt' ? typed : PROMPT.length + phase.dec} tokens · temp 0.7 · layer {phase.stage + 1}/5
          </span>
          <span className="sm:hidden">layer {phase.stage + 1}/5</span>
        </div>

        {!done && <Caption stage={phase.stage} head={phase.head} />}
        <Tokens phase={phase.tok} typed={typed} />
        <Matrix head={phase.head} show={phase.stage === 2} />
        <Decode dec={phase.dec} show={phase.stage === 3} />
        <Act show={done} grow={actGrow} onReplay={() => jump(0)} />

        {/* Controls: a glass capsule. Play or pause, a lens that slides to the current stage, skip. */}
        <div className="absolute inset-x-3 bottom-3 flex justify-center sm:bottom-5">
          <Glass refract={34} className="flex w-full max-w-[720px] items-center gap-1 p-1.5 sm:gap-2">
            {ok && (
              <button
                type="button"
                onClick={toggle}
                aria-label={running ? 'Pause' : done ? 'Run it again' : 'Play'}
                className="focus-ring grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition hover:bg-white/10"
              >
                {running ? <Pause className="h-4 w-4" /> : done ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-px" />}
              </button>
            )}
            <div className="relative grid min-w-0 flex-1 grid-cols-5" role="group" aria-label="Jump to a stage">
              {STAGES.map((st, i) => (
                <button
                  key={st.n}
                  type="button"
                  onClick={() => jump(i)}
                  aria-current={i === phase.stage ? 'step' : undefined}
                  className={cn(
                    'focus-ring relative h-10 rounded-full px-1 text-center text-[12px] font-medium transition-colors sm:text-[13px]',
                    i === phase.stage ? 'text-white' : 'text-white/45 hover:text-white/80'
                  )}
                >
                  {i === phase.stage && (
                    <motion.span
                      layoutId="stage-lens"
                      aria-hidden
                      transition={{ type: 'spring', stiffness: 380, damping: 32, mass: 0.7 }}
                      className="absolute inset-0 rounded-full bg-white/[0.13] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),inset_0_-1px_0_rgba(255,255,255,0.05)]"
                    />
                  )}
                  <span className="relative sm:hidden">{i + 1}</span>
                  <span className="relative hidden sm:inline">{st.n}</span>
                </button>
              ))}
              <span aria-hidden className="pointer-events-none absolute inset-x-4 -bottom-0.5 h-[2px] overflow-hidden rounded-full bg-white/10">
                <motion.span className="absolute inset-0 origin-left rounded-full bg-[#FF7A2F]" style={{ scaleX: progress }} />
              </span>
            </div>
            <button
              type="button"
              onClick={() => jump(4)}
              tabIndex={done ? -1 : 0}
              aria-hidden={done}
              className={cn(
                'focus-ring inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-black transition hover:bg-white/85',
                done && 'pointer-events-none opacity-0'
              )}
            >
              Skip <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </Glass>
        </div>
      </div>
    </section>
  );
};
