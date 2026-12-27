'use client';
import { useEffect, useRef } from 'react';
import { reducedMotion } from '@/lib/env';
import { useInView } from '@/lib/hooks';

const CX = 260, CY = 300, RX = 200, RY = 250;
const V = Array.from({ length: 17 }, (_, i) => CX - 168 + i * 21);
const H = Array.from({ length: 19 }, (_, i) => CY - 216 + i * 24);
const spanY = (x: number) => (RY - 14) * Math.sqrt(1 - ((x - CX) / (RX - 14)) ** 2);
const spanX = (y: number) => (RX - 14) * Math.sqrt(1 - ((y - CY) / (RY - 14)) ** 2);
const vPath = (x: number, bend = 0, at = CY) => `M${x} ${CY - spanY(x)} Q${x + bend} ${at} ${x} ${CY + spanY(x)}`;
const hPath = (y: number, bend = 0, at = CX) => `M${CX - spanX(y)} ${y} Q${at} ${y + bend} ${CX + spanX(y)} ${y}`;

type Pluck = { el: SVGPathElement; make: (b: number, at: number) => string; amp: number; at: number; t: number };

/** The thread, restrung. Sweep across the strings to pluck them. */
export function Racket() {
  const [ref, inView] = useInView<SVGSVGElement>('0px 0px -15% 0px', true);
  const plucks = useRef(new Map<SVGPathElement, Pluck>());
  const raf = useRef(0);
  const last = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef<() => void>(() => {});

  useEffect(() => {
    frame.current = () => {
      plucks.current.forEach((p, el) => {
        p.t += 1;
        const a = p.amp * Math.exp(-p.t / 22) * Math.cos(p.t * .75);
        el.setAttribute('d', p.make(a, p.at));
        if (p.t > 110) { el.setAttribute('d', p.make(0, p.at)); plucks.current.delete(el); }
      });
      raf.current = plucks.current.size ? requestAnimationFrame(() => frame.current()) : 0;
    };
    return () => cancelAnimationFrame(raf.current);
  }, []);

  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (reducedMotion()) return;
    const m = e.currentTarget.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const q = last.current;
    last.current = p;
    if (!q) return;
    const svg = e.currentTarget;
    const hit = (sel: string, list: number[], a: number, b: number, along: number, v: boolean) => list.forEach((c, i) => {
      if ((a - c) * (b - c) >= 0) return;
      const el = svg.querySelectorAll<SVGPathElement>(sel)[i];
      plucks.current.set(el, { el, make: v ? (bend, at) => vPath(c, bend, at) : (bend, at) => hPath(c, bend, at), amp: Math.max(-26, Math.min(26, (b - a) * 1.4)), at: along, t: 0 });
    });
    hit('.sv', V, q.x, p.x, p.y, true);
    hit('.sh', H, q.y, p.y, p.x, false);
    if (!raf.current && plucks.current.size) raf.current = requestAnimationFrame(() => frame.current());
  };

  return (
    <svg ref={ref} className="racket" data-in={inView || undefined} viewBox="0 0 520 860" aria-hidden="true"
      onPointerMove={move} onPointerLeave={() => { last.current = null; }}>
      <g className="strings">
        {V.map((x, i) => <path key={x} className="sv" pathLength={1} style={{ '--i': i } as React.CSSProperties} d={vPath(x)} />)}
        {H.map((y, i) => <path key={y} className="sh" pathLength={1} style={{ '--i': i + 6 } as React.CSSProperties} d={hPath(y)} />)}
      </g>
      <ellipse cx={CX} cy={CY} rx={RX} ry={RY} className="frame" />
      <ellipse cx={CX} cy={CY} rx={RX - 14} ry={RY - 14} className="frame-in" />
      <path className="throat" d="M192 536 L254 620 V700 M328 536 L266 620 V700 M222 577 Q260 590 298 577" />
      <path className="grip" d="M241 700 h38 v146 h-38 Z" />
      <path className="wrap-lines" d={Array.from({ length: 9 }, (_, i) => `M241 ${716 + i * 15} l38 -11`).join(' ')} />
    </svg>
  );
}
