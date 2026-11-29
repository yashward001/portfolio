'use client';

import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';

import { ContactForm } from '@/components/sections/contact-form';
import { BLEED, EASE, INNER, Rise } from '@/components/ui/bold';
import { profile } from '@/content/profile';
import { cn } from '@/lib/utils';

/* ── Live Singapore time, so people know when they'll hear back ──────── */

const useSgTime = () => {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!now) return null;
  const parts = new Intl.DateTimeFormat('en-SG', {
    timeZone: 'Asia/Singapore',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const hour = Number(
    new Intl.DateTimeFormat('en-SG', { timeZone: 'Asia/Singapore', hour: 'numeric', hour12: false }).format(now)
  );
  return { h: get('hour'), m: get('minute'), ap: get('dayPeriod').toUpperCase(), awake: hour >= 8 && hour < 24, tick: now.getSeconds() % 2 === 0 };
};

const Clock = () => {
  const t = useSgTime();
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-muted shadow-chip">
      <span className={cn('h-2 w-2 rounded-full', t?.awake === false ? 'bg-subtle' : 'bg-success')} />
      {t ? (
        <span className="tabular-nums">
          {t.h}
          <span className={cn('transition-opacity', t.tick ? 'opacity-100' : 'opacity-20')}>:</span>
          {t.m} {t.ap} in Singapore{t.awake ? '' : ', probably asleep'}
        </span>
      ) : (
        <span>Singapore time</span>
      )}
    </span>
  );
};

/* ── Hero ─────────────────────────────────────────────────────────────── */

const BigEmail = () => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };
  return (
    <div className="mt-12 flex flex-col gap-4 border-y border-black/10 py-6 sm:mt-16 sm:flex-row sm:items-center sm:justify-between sm:py-8">
      <a
        href={`mailto:${profile.email}`}
        className="focus-ring group relative min-w-0 rounded-lg text-[clamp(1.1rem,3.3vw,3.1rem)] font-semibold leading-none tracking-[-0.045em]"
      >
        <span className="break-all sm:break-normal">{profile.email}</span>
        <span
          aria-hidden
          className="absolute -bottom-2 left-0 h-[3px] w-full origin-left scale-x-0 rounded-full bg-accent transition-transform duration-500 group-hover:scale-x-100"
          style={{ transitionTimingFunction: EASE }}
        />
      </a>
      <button
        type="button"
        onClick={copy}
        className={cn(
          'focus-ring inline-flex shrink-0 items-center gap-2 self-start rounded-full px-5 py-3 text-[15px] font-medium transition sm:self-auto',
          copied ? 'bg-success text-white' : 'bg-fg text-white hover:bg-black/80'
        )}
        aria-live="polite"
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {copied ? 'Copied' : 'Copy email'}
      </button>
    </div>
  );
};

const Hero = () => (
  <section className={BLEED}>
    <div className={INNER}>
      <div className="flex flex-wrap items-center gap-2 text-[13px]" style={{ animation: `pj-fade 0.8s ${EASE} both` }}>
        <span className="card-label">Contact</span>
        <Clock />
      </div>
      <h1 className="mt-6 text-[clamp(4.2rem,17vw,15rem)] font-semibold leading-[0.82] tracking-[-0.07em] sm:mt-8">
        <Rise delay={0.05}>Let&apos;s</Rise>
        <Rise delay={0.16}>
          <span className="inline-flex items-end">
            <span>
              talk<span className="text-accent">.</span>
            </span>
            <span
              aria-hidden
              className="mb-[0.16em] ml-[0.14em] inline-grid h-[0.62em] w-[0.62em] place-items-center rounded-full bg-accent text-white"
              style={{ animation: 'ct-wiggle 2.8s ease-in-out infinite', animationDelay: '1.4s' }}
            >
              <MessageCircle className="h-[0.36em] w-[0.36em]" strokeWidth={2.2} />
            </span>
          </span>
        </Rise>
      </h1>
      <p
        className="mt-8 max-w-2xl text-[clamp(1.1rem,1.9vw,1.5rem)] leading-[1.45] text-fg/80"
        style={{ animation: `pj-fade 1s ${EASE} both`, animationDelay: '0.4s' }}
      >
        Open to ML and software engineering roles, research collaborations, or just a good conversation about AI systems.
        Investors interested in {profile.venture?.name ?? 'my startup'} are very welcome too. Email is the fastest way to
        reach me.
      </p>
      <BigEmail />
    </div>
  </section>
);

/* ── Channels and the form ────────────────────────────────────────────── */

const CHANNELS = [
  { label: 'Email', value: profile.email, href: `mailto:${profile.email}`, Icon: Mail, bg: '#E8600F', external: false },
  {
    label: 'LinkedIn',
    value: profile.linkedin.replace(/^https?:\/\/(www\.)?/, ''),
    href: profile.linkedin,
    Icon: Linkedin,
    bg: '#0A66C2',
    external: true
  },
  {
    label: 'GitHub',
    value: profile.github.replace(/^https?:\/\/(www\.)?/, ''),
    href: profile.github,
    Icon: Github,
    bg: '#121212',
    external: true
  },
  {
    label: 'Phone',
    value: profile.phone,
    href: `tel:${profile.phone.replace(/\s+/g, '')}`,
    Icon: Phone,
    bg: '#16A34A',
    external: false
  }
];

const Channels = () => (
  <section className={cn(BLEED, 'mt-20 sm:mt-28')} aria-labelledby="elsewhere">
    <div className={cn(INNER, 'grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-14')}>
      <div className="min-w-0">
        <h2 id="elsewhere" className="text-[clamp(2.6rem,6.5vw,5.5rem)] font-semibold leading-[0.88] tracking-[-0.06em]">
          Find me
          <br />
          elsewhere<span className="text-accent">.</span>
        </h2>
        <ul className="mt-8 border-b border-black/10">
          {CHANNELS.map(({ label, value, href, Icon, bg, external }) => (
            <li key={label}>
              <a
                href={href}
                {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="focus-ring group relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 overflow-hidden border-t border-black/10 px-2 py-5 sm:gap-6 sm:px-4 sm:py-6"
                style={{ '--c': bg } as CSSProperties}
              >
                <span
                  aria-hidden
                  className="absolute inset-0 origin-bottom scale-y-0 bg-[color:var(--c)] transition-transform duration-500 group-hover:scale-y-100"
                  style={{ transitionTimingFunction: EASE }}
                />
                <span
                  className="relative grid h-12 w-12 place-items-center rounded-2xl text-white transition-colors duration-300 group-hover:bg-white group-hover:text-[color:var(--c)] sm:h-14 sm:w-14"
                  style={{ backgroundColor: 'var(--c)' }}
                >
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden />
                </span>
                <span className="relative min-w-0">
                  <span
                    className="block text-[clamp(1.7rem,3.6vw,3rem)] font-semibold leading-none tracking-[-0.045em] transition-[transform,color] duration-500 group-hover:translate-x-2 group-hover:text-white"
                    style={{ transitionTimingFunction: EASE }}
                  >
                    {label}
                  </span>
                  <span className="mt-1.5 block truncate text-[13px] text-muted transition-colors duration-300 group-hover:text-white/80 sm:text-[14px]">
                    {value}
                  </span>
                </span>
                <span className="relative grid h-10 w-10 place-items-center rounded-full border border-black/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-white group-hover:text-[color:var(--c)] sm:h-12 sm:w-12">
                  <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="min-w-0 lg:pt-4">
        <h2 className="text-[clamp(2.6rem,6.5vw,5.5rem)] font-semibold leading-[0.88] tracking-[-0.06em]">
          Or write
          <br />
          here<span className="text-accent">.</span>
        </h2>
        <div className="mt-8">
          <ContactForm email={profile.email} />
        </div>
      </div>
    </div>
  </section>
);

export const ContactShow = () => (
  <div>
    <Hero />
    <Channels />
  </div>
);
