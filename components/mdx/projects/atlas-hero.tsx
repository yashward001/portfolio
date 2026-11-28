'use client';

import { animate, useInView } from 'framer-motion';
import { Check, Github, Mic } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

import { useMotionOk } from '../kit';

/* Opening of the ATLAS case study: a big wordmark, one live voice command running through the
   real state names, and the four numbers that matter. */

const COMMAND = 'Find the latest invoice in Gmail and post it to #finance on Slack';
const FLOW: [number, string][] = [
  [0, 'listening'],
  [2.9, 'planning'],
  [3.7, 'awaiting_approval'],
  [4.6, 'executing'],
  [5.5, 'completed']
];
const TYPE_END = 2.6;
const LOOP = 8.5;

const STATS = [
  { value: 5, prefix: '<', suffix: 's', label: 'from a spoken command to an executed workflow' },
  { value: 6, label: 'apps driven: Gmail, Slack, Spotify, Notion, Outlook and Docs' },
  { value: 50, prefix: '~', label: 'typed capabilities in the Firestore registry' },
  { value: 0, label: 'lines of code written by the model', hot: true }
];

const WIDE = 'lg:ml-[calc(50%_-_min(590px,_50vw_-_40px))] lg:w-[min(1180px,_100vw_-_80px)]';

export const AtlasHero = ({ meta, stack, repo }: { meta: string; stack: string[]; repo?: string }) => (
  <header className={cn('mt-8', WIDE)}>
    <p className="text-sm text-subtle">{meta}</p>

    <div className="mt-5 grid items-end gap-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-14">
      <h1 className="text-[clamp(5.5rem,20vw,12rem)] font-bold leading-[0.78] tracking-[-0.05em]">
        ATLAS<span className="text-accent">.</span>
        <span className="sr-only"> Agentic Desktop Automation System</span>
      </h1>
      <div className="lg:pb-2">
        <p className="text-[clamp(1.4rem,3vw,2rem)] font-semibold leading-tight tracking-[-0.025em]">
          Agentic desktop automation
        </p>
        <p className="mt-3 max-w-[560px] text-[clamp(1.1rem,2vw,1.4rem)] leading-snug text-muted">
          An LLM that operates your computer,{' '}
          <span className="font-semibold text-fg">without writing a single line of code.</span>
        </p>
      </div>
    </div>

    <VoiceBar />
    <Stats />

    <div className="mt-8 flex flex-wrap items-center gap-2">
      {repo && (
        <a href={repo} target="_blank" rel="noreferrer" className="btn-primary focus-ring mr-2">
          <Github className="h-4 w-4" /> View code
        </a>
      )}
      {stack.map((s) => (
        <span key={s} className="chip">
          {s}
        </span>
      ))}
    </div>
  </header>
);

const VoiceBar = () => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.4 });
  const { mounted, ok } = useMotionOk();
  const [c, setC] = useState(0);

  useEffect(() => {
    if (!ok || !visible) return;
    const start = performance.now() - c * 1000;
    const id = setInterval(() => setC(((performance.now() - start) / 1000) % LOOP), 40);
    return () => clearInterval(id);
    // the clock resumes from where it was when the bar scrolls back into view
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok, visible]);

  const clock = mounted && !ok ? LOOP - 0.5 : c;
  const typed = COMMAND.slice(0, Math.round(Math.min(1, clock / TYPE_END) * COMMAND.length));
  const state = FLOW.filter(([s]) => s <= clock).pop()![1];
  const listening = clock < TYPE_END + 0.2;
  const done = state === 'completed';

  return (
    <div
      ref={ref}
      className="mt-10 flex flex-col gap-4 rounded-[28px] bg-fg p-4 text-white shadow-card sm:flex-row sm:items-center sm:gap-5 sm:p-5"
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent">
          {listening && ok && <span className="absolute inset-0 animate-ping rounded-full bg-accent/60" />}
          <Mic className="relative h-5 w-5" />
        </span>
        <span className="hidden h-8 shrink-0 items-center gap-[3px] sm:flex" aria-hidden>
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              className="w-[3px] rounded-full bg-accent"
              style={{
                height: listening && ok ? `${6 + 22 * Math.abs(Math.sin(clock * 9 + i * 0.8))}px` : '4px',
                opacity: listening ? 1 : 0.35
              }}
            />
          ))}
        </span>
        <p className="min-w-0 text-[15px] leading-snug sm:text-[17px]">
          “{typed}
          {clock < TYPE_END ? <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-white" /> : '”'}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[12.5px] transition-colors duration-300',
            done ? 'bg-success text-white' : state === 'awaiting_approval' ? 'bg-accent text-white' : 'bg-white/10 text-white'
          )}
          aria-live="polite"
        >
          {done && <Check className="h-3.5 w-3.5" />}
          {state}
        </span>
      </div>
    </div>
  );
};

const Stats = () => {
  const ref = useRef<HTMLDListElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const { mounted, ok } = useMotionOk();
  return (
    <dl ref={ref} className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[28px] border border-border bg-border lg:grid-cols-4">
      {STATS.map((s) => (
        <div key={s.label} className="bg-card p-5 sm:p-6">
          <dt className="sr-only">{s.label}</dt>
          <dd
            className={cn(
              'text-[clamp(3rem,8vw,4.75rem)] font-bold leading-none tracking-[-0.05em]',
              s.hot ? 'text-accent' : 'text-fg'
            )}
          >
            {s.prefix && <span className="mr-0.5 text-[0.6em] align-[0.3em] text-subtle">{s.prefix}</span>}
            <Count to={s.value} go={seen && ok} still={mounted && !ok} />
            {s.suffix && <span className="ml-0.5 text-[0.55em] text-subtle">{s.suffix}</span>}
          </dd>
          <p className="mt-3 text-[13.5px] leading-snug text-muted" aria-hidden>
            {s.label}
          </p>
        </div>
      ))}
    </dl>
  );
};

const Count = ({ to, go, still }: { to: number; go: boolean; still: boolean }) => {
  const [n, setN] = useState(to);
  const started = useRef(false);
  useEffect(() => {
    if (!go || started.current || to === 0) return;
    started.current = true;
    const c = animate(0, to, { duration: 1.2, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [go, to]);
  return <>{still ? to : n}</>;
};
