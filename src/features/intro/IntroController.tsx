'use client';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { canRender3D } from '@/lib/env';
import { BunMark } from './BunMark';
import { IntroTypography } from './IntroTypography';
import { measure, type Layout } from './layout';
import { setSound } from './sound';
import type { IntroProps } from './BunnyIntro';

const BunnyIntro = dynamic(() => import('./BunnyIntro'), { ssr: false });

/**
 * Owns the intro's life: it is server-rendered (hidden), switched on before first paint by the
 * script in the layout, and removed for good when it ends, is skipped, or anything goes wrong.
 */
export function IntroController() {
  const [phase, setPhase] = useState<'wait' | 'full' | 'still' | 'gone'>('wait');
  const [props, setProps] = useState<Pick<IntroProps, 'layout' | 'type' | 'backdrop' | 'low' | 'debug'> | null>(null);
  const [sound, setSoundOn] = useState(false);
  const type = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const ready = useRef(false);

  const finish = useCallback(() => {
    const html = document.documentElement;
    delete html.dataset.intro;
    delete html.dataset.introPerched;
    try { sessionStorage.setItem('bun-intro', 'seen'); } catch { /* private mode */ }
    setSound(false);
    setPhase('gone');
    window.dispatchEvent(new Event('intro:done'));
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.dataset.intro) { queueMicrotask(finish); return; }
    (window as unknown as { __introClaimed?: boolean }).__introClaimed = true;
    let cancelled = false, fallback: ReturnType<typeof setTimeout>;

    const still = () => { setPhase('still'); fallback = setTimeout(finish, 1500); };
    const start = async () => {
      await document.fonts.ready;
      if (cancelled) return;
      const layout: Layout | null = measure();
      if (!layout || window.scrollY > 40) { finish(); return; }
      if (!canRender3D()) { still(); return; }
      const cores = navigator.hardwareConcurrency ?? 8;
      setProps({ layout, type: type.current!, backdrop: backdrop.current!, low: cores <= 4, debug: location.search.includes('intro=debug') });
      setPhase('full');
      // if the scene cannot start in time, show the brand mark and get out of the way
      fallback = setTimeout(() => { if (!ready.current) finish(); }, 4000);
    };
    void start();

    // anything that says "let me in" lets them in
    const skip = () => finish();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Tab') skip(); };
    window.addEventListener('keydown', key);
    window.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('touchmove', skip, { passive: true });
    window.addEventListener('resize', skip);
    window.addEventListener('intro:skip', skip);
    return () => {
      cancelled = true;
      clearTimeout(fallback);
      window.removeEventListener('keydown', key);
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchmove', skip);
      window.removeEventListener('resize', skip);
      window.removeEventListener('intro:skip', skip);
    };
  }, [finish]);

  if (phase === 'gone') return null;
  return (
    <div className="intro" data-phase={phase}>
      <div ref={backdrop} className="intro-backdrop"><span className="intro-line" /></div>
      <IntroTypography ref={type} />
      {phase === 'still' && <div className="intro-still"><BunMark size={96} /><p className="display">Bisanda Jayathilaka<i /></p></div>}
      {phase === 'full' && props && (
        <BunnyIntro {...props} onReady={() => { ready.current = true; }} onDone={finish}
          onPerch={() => { document.documentElement.dataset.introPerched = ''; }} />
      )}
      <div className="intro-controls">
        <button type="button" className="meta" aria-pressed={sound} onClick={() => { setSound(!sound); setSoundOn(!sound); }}>
          Sound {sound ? 'on' : 'off'}
        </button>
        <button type="button" className="act" data-intro-skip onClick={finish}>Skip intro <span className="meta">Esc</span></button>
      </div>
    </div>
  );
}
