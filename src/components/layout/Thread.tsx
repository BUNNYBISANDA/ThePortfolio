'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { reducedMotion } from '@/lib/env';

/**
 * THE THREAD. Chapters place invisible anchors (<i data-thread />); this draws one orthogonal,
 * rounded route through them in document order: down to the next anchor's height, then across.
 * Anchors therefore must be ordered top to bottom, which also keeps draw length monotonic with scroll.
 */
export function Thread() {
  const path = usePathname();
  const svg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const tip = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = svg.current!, p = line.current!, head = tip.current!;
    const host = el.parentElement!;
    let samples: { y: number; l: number }[] = [];
    let total = 0, shown = 0, raf = 0, timer = 0;
    const still = reducedMotion();

    const build = () => {
      const base = host.getBoundingClientRect();
      const pts = Array.from(host.querySelectorAll<HTMLElement>('[data-thread]'))
        .filter((a) => a.offsetParent !== null)
        .map((a) => { const r = a.getBoundingClientRect(); return [r.left - base.left, r.top - base.top] as const; });
      el.setAttribute('viewBox', `0 0 ${base.width} ${base.height}`);
      el.style.height = `${base.height}px`;
      if (pts.length < 2) { p.setAttribute('d', ''); return; }
      // expand to the orthogonal polyline, dropping repeats
      const poly: [number, number][] = [[pts[0][0], pts[0][1]]];
      const push = (x: number, y: number) => { const q = poly[poly.length - 1]; if (Math.abs(q[0] - x) > .5 || Math.abs(q[1] - y) > .5) poly.push([x, y]); };
      for (let i = 1; i < pts.length; i++) { push(pts[i - 1][0], Math.max(pts[i][1], pts[i - 1][1])); push(pts[i][0], Math.max(pts[i][1], pts[i - 1][1])); }
      const R = base.width < 700 ? 10 : 28;
      let d = `M${poly[0][0]} ${poly[0][1]}`;
      for (let i = 1; i < poly.length - 1; i++) {
        const [ax, ay] = poly[i - 1], [bx, by] = poly[i], [cx, cy] = poly[i + 1];
        const la = Math.hypot(bx - ax, by - ay), lc = Math.hypot(cx - bx, cy - by);
        const r = Math.min(R, la / 2, lc / 2);
        d += ` L${bx - ((bx - ax) / la) * r} ${by - ((by - ay) / la) * r} Q${bx} ${by} ${bx + ((cx - bx) / lc) * r} ${by + ((cy - by) / lc) * r}`;
      }
      const end = poly[poly.length - 1];
      d += ` L${end[0]} ${end[1]}`;
      p.setAttribute('d', d);
      total = p.getTotalLength();
      samples = [];
      for (let l = 0; l <= total; l += 16) samples.push({ y: p.getPointAtLength(l).y, l });
      samples.push({ y: end[1], l: total });
      p.style.strokeDasharray = `${total}`;
      p.style.strokeDashoffset = still ? '0' : `${total - shown}`;
      head.style.display = still ? 'none' : '';
      tick();
    };

    const target = () => {
      const base = host.getBoundingClientRect();
      const y = window.innerHeight * .72 - base.top;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) return total;
      let lo = 0, hi = samples.length - 1;
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (samples[m].y <= y) lo = m; else hi = m - 1; }
      return samples[lo]?.l ?? 0;
    };

    const tick = () => {
      cancelAnimationFrame(raf);
      if (still || !total) return;
      const t = target();
      shown += (t - shown) * .14;
      if (Math.abs(t - shown) < .6) shown = t;
      p.style.strokeDashoffset = `${total - shown}`;
      const pt = p.getPointAtLength(shown);
      head.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      head.style.opacity = shown > 4 && shown < total - 2 ? '1' : '0';
      if (shown !== t) raf = requestAnimationFrame(tick);
    };

    const rebuild = () => { clearTimeout(timer); timer = window.setTimeout(build, 120); };
    const ro = new ResizeObserver(rebuild);
    ro.observe(host);
    rebuild();
    window.addEventListener('scroll', tick, { passive: true });
    return () => { ro.disconnect(); clearTimeout(timer); cancelAnimationFrame(raf); window.removeEventListener('scroll', tick); };
  }, [path]);

  return (
    <svg ref={svg} className="thread" aria-hidden="true" preserveAspectRatio="none">
      <path ref={line} fill="none" stroke="var(--vermilion)" strokeWidth="1.5" />
      <g ref={tip} style={{ opacity: 0 }}>
        <circle r="3.5" fill="var(--vermilion)" />
        <circle r="9" fill="none" stroke="var(--vermilion)" strokeWidth=".75" />
      </g>
    </svg>
  );
}
