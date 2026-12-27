'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

export function useInView<T extends Element>(rootMargin = '0px', once = false) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (e.isIntersecting && once) io.disconnect();
    }, { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, once]);
  return [ref, inView] as const;
}

const motionQuery = '(prefers-reduced-motion: reduce)';
export function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => { const m = window.matchMedia(motionQuery); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); },
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
}

/** Calls `cb(progress)` on scroll and resize, once per frame. */
export function useScrollFrame(cb: () => void) {
  const fn = useRef(cb);
  useEffect(() => { fn.current = cb; });
  useEffect(() => {
    let id = 0;
    const run = () => { id = 0; fn.current(); };
    const req = () => { if (!id) id = requestAnimationFrame(run); };
    req();
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', req); window.removeEventListener('resize', req); };
  }, []);
}
