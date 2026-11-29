'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as RPointerEvent,
  type ReactNode
} from 'react';

import { cn } from '@/lib/utils';

/* Liquid glass.
   Layers, back to front: the backdrop (blurred, saturated and, in Chromium, bent at the edges by an SVG
   displacement map so it reads as a lens), a tint, a light catching rim, and a soft sheen that follows the
   pointer. Browsers that cannot run SVG filters in backdrop-filter get the frosted version. */

export type GlassTone = 'light' | 'dark';

let chromium: boolean | null = null;
const canRefract = () => {
  if (chromium === null) chromium = typeof navigator !== 'undefined' && /Chrome\//.test(navigator.userAgent);
  return chromium;
};

/* A displacement map for a rounded rectangle: neutral grey in the middle, pushing inward near the edges. */
const makeMap = (w: number, h: number, radius: number, band: number) => {
  const k = 0.5;
  const W = Math.max(2, Math.round(w * k));
  const H = Math.max(2, Math.round(h * k));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(W, H);
  const r = Math.min(radius, w / 2, h / 2);
  const hx = w / 2 - r;
  const hy = h / 2 - r;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = (x + 0.5) / k - w / 2;
      const py = (y + 0.5) / k - h / 2;
      const qx = Math.abs(px) - hx;
      const qy = Math.abs(py) - hy;
      const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
      const d = out + Math.min(Math.max(qx, qy), 0) - r;
      const t = Math.min(1, Math.max(0, 1 + d / band));
      const f = t * t * t;
      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        nx = qx / (out || 1);
        ny = qy / (out || 1);
      } else if (qx > qy) nx = 1;
      else ny = 1;
      nx *= Math.sign(px) || 1;
      ny *= Math.sign(py) || 1;
      const i = (y * W + x) * 4;
      img.data[i] = 128 - nx * f * 127;
      img.data[i + 1] = 128 - ny * f * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
};

export const Glass = ({
  children,
  className,
  style,
  tone = 'dark',
  radius = 999,
  blur = 10,
  refract = 36,
  sheen = true,
  as: Tag = 'div'
}: {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  tone?: GlassTone;
  radius?: number;
  blur?: number;
  refract?: number;
  sheen?: boolean;
  as?: 'div' | 'nav' | 'span';
}) => {
  const ref = useRef<HTMLElement>(null);
  const id = `lg${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [map, setMap] = useState('');
  const [lens, setLens] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setLens(canRefract() && refract > 0);
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      const h = Math.round(e.contentRect.height);
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [refract]);

  useEffect(() => {
    if (!lens || !size || size.w < 4 || size.h < 4) return;
    setMap(makeMap(size.w, size.h, radius, Math.min(size.h / 2, size.w / 2, 26)));
  }, [lens, size, radius]);

  const dark = tone === 'dark';
  const useLens = lens && map && size;
  const frost = `blur(${blur}px) saturate(1.9) brightness(${dark ? 0.92 : 1.06})`;

  return (
    <Tag
      ref={ref as never}
      data-tone={tone}
      className={cn('glass relative z-0', className)}
      style={{ borderRadius: radius, ...style }}
      onPointerMove={
        sheen
          ? (e: RPointerEvent<HTMLElement>) => {
              const b = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty('--gx', `${e.clientX - b.left}px`);
              e.currentTarget.style.setProperty('--gy', `${e.clientY - b.top}px`);
            }
          : undefined
      }
    >
      {useLens && (
        <svg aria-hidden width="0" height="0" className="absolute">
          <filter id={id} x="0" y="0" width={size.w} height={size.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={map} x="0" y="0" width={size.w} height={size.h} preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={refract} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      {/* backdrop */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-[1]"
        style={{
          borderRadius: 'inherit',
          backdropFilter: useLens ? `blur(${Math.max(2, blur * 0.4)}px) url(#${id}) ${frost}` : frost,
          WebkitBackdropFilter: frost
        }}
      />
      {/* tint */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-[1]"
        style={{
          borderRadius: 'inherit',
          background: dark
            ? 'linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03) 60%, rgba(255,255,255,0.06))'
            : 'linear-gradient(180deg, rgba(255,255,255,0.62), rgba(255,255,255,0.38) 60%, rgba(255,255,255,0.5))',
          boxShadow: dark
            ? 'inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1px 0 rgba(255,255,255,0.06), inset 0 0 20px rgba(255,255,255,0.04), 0 10px 34px rgba(0,0,0,0.38)'
            : 'inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -1px 0 rgba(0,0,0,0.04), inset 0 0 18px rgba(255,255,255,0.35), 0 10px 30px rgba(0,0,0,0.09), 0 1px 2px rgba(0,0,0,0.06)'
        }}
      />
      {/* rim: a thin gradient edge that catches light top left and bottom right */}
      <span aria-hidden className={cn('glass-rim pointer-events-none absolute inset-0 -z-[1]', dark ? 'glass-rim-dark' : 'glass-rim-light')} style={{ borderRadius: 'inherit' }} />
      {/* sheen that follows the pointer */}
      {sheen && <span aria-hidden className="glass-sheen pointer-events-none absolute inset-0 -z-[1]" style={{ borderRadius: 'inherit' }} />}
      {children}
    </Tag>
  );
};
