'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { MONOGRAM_PATH } from '@/components/ui/Monogram';
import { canRender3D, trackProgress } from '@/lib/env';
import { useInView, useScrollFrame } from '@/lib/hooks';

const MonogramScene = dynamic(() => import('@/experience/scenes/MonogramScene'), { ssr: false });

/** Static drawing of the sculpture: the poster before (or instead of) WebGL. */
function Poster() {
  return (
    <svg className="hero-poster" viewBox="-3 -4 18 20" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={MONOGRAM_PATH} fill="none" stroke="#898989" strokeOpacity={.12 + i * .05} strokeWidth="1.5"
          transform={`translate(${(5 - i) * .22} ${(5 - i) * -.16})`} />
      ))}
      <path d={MONOGRAM_PATH} fill="none" stroke="#b9b6b0" strokeWidth="1.42" />
      <path d={`M11 -7 ${MONOGRAM_PATH.slice(5).trim()}`} fill="none" stroke="#ff4d24" strokeWidth=".11" />
    </svg>
  );
}

export function HeroStage({ children }: { children: React.ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [stage, inView] = useInView<HTMLDivElement>();
  const [mode, setMode] = useState<null | { small: boolean }>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!canRender3D()) return;
    // Let text paint and the page settle before fetching the 3D code.
    const go = () => setMode({ small: window.matchMedia('(max-width: 900px)').matches });
    let id: number | ReturnType<typeof setTimeout> | undefined;
    const schedule = () => { id = 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 900 }) : setTimeout(go, 300); };
    // one WebGL scene at a time: the sculpture waits for the intro to finish
    if (document.documentElement.dataset.intro) window.addEventListener('intro:done', schedule, { once: true });
    else schedule();
    return () => {
      window.removeEventListener('intro:done', schedule);
      if ('cancelIdleCallback' in window) cancelIdleCallback(id as number); else clearTimeout(id);
    };
  }, []);

  useScrollFrame(() => {
    const el = track.current!;
    progress.current = trackProgress(el);
    el.style.setProperty('--p', progress.current.toFixed(3));
  });

  return (
    <section ref={track} className="hero" data-theme="dark" aria-label="Introduction">
      <div ref={stage} className="hero-stage" data-part="Hero · sticky stage">
        <div className="hero-object" data-ready={ready || undefined}>
          {!ready && <Poster />}
          {mode && <MonogramScene progress={progress} small={mode.small} active={inView} onReady={() => setReady(true)} />}
        </div>
        {children}
      </div>
      <i data-thread style={{ top: 'calc(100% - 150px)' }} />
    </section>
  );
}
