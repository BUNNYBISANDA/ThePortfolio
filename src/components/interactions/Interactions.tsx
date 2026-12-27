'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { reducedMotion } from '@/lib/env';

/** One delegated layer: masked reveals, magnetic actions, and the contextual cursor label. */
export function Interactions() {
  const path = usePathname();
  const tag = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || reducedMotion()) return;
    const el = tag.current!;
    let magnet: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      const t = e.target as Element;
      const c = t.closest?.<HTMLElement>('[data-cursor]');
      el.dataset.on = c ? '1' : '';
      if (c) el.textContent = c.dataset.cursor!;
      el.style.transform = `translate3d(${e.clientX + 16}px, ${e.clientY + 16}px, 0)`;
      const m = t.closest?.<HTMLElement>('[data-magnetic]') ?? null;
      if (magnet && magnet !== m) magnet.style.translate = '';
      magnet = m;
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.translate = `${(e.clientX - r.left - r.width / 2) * .12}px ${(e.clientY - r.top - r.height / 2) * .2}px`;
      }
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); if (magnet) magnet.style.translate = ''; };
  }, [path]);

  return <div ref={tag} className="cursor-tag" aria-hidden="true" />;
}
