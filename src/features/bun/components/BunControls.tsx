'use client';
import { useEffect, useRef } from 'react';
import { resetPrefs, savePrefs, type Prefs } from '../prefs';

export type Action = 'pat' | 'hello' | 'dance' | 'sleep' | 'play' | 'reset';

/** Keyboard and touch access to everything that matters, plus the off switch. */
export function BunControls({ prefs, x, y, canPlay, canAnimate, onAction }: { prefs: Prefs; x: number; y: number; canPlay: boolean; canAnimate: boolean; onAction: (a: Action) => void }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const close = () => { if (ref.current) ref.current.open = false; };
  useEffect(() => {
    const away = (e: Event) => { if (ref.current?.open && !ref.current.contains(e.target as Node)) close(); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && ref.current?.open) { close(); ref.current.querySelector('summary')?.focus(); } };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, []);
  const item = (a: Action, label: string) => <button type="button" onClick={() => { onAction(a); close(); }}>{label}</button>;
  return (
    <details ref={ref} className="bun-menu" style={{ left: x, top: y }}>
      <summary aria-label="BUN options"><span aria-hidden="true">⋯</span></summary>
      <div role="group" aria-label="BUN options">
        {prefs.enabled && canAnimate && <>{item('pat', 'Pat BUN')}{item('hello', 'Say hello')}{item('dance', 'Dance')}{item('sleep', 'Nap time')}</>}
        {canPlay && item('play', 'Play badminton')}
        {canAnimate && <button type="button" aria-pressed={prefs.still} onClick={() => savePrefs({ still: !prefs.still })}>Keep BUN still</button>}
        <button type="button" aria-pressed={prefs.sound} onClick={() => savePrefs({ sound: !prefs.sound })}>Sound {prefs.sound ? 'on' : 'off'}</button>
        <button type="button" onClick={() => { savePrefs({ enabled: !prefs.enabled }); close(); }}>{prefs.enabled ? 'Hide BUN' : 'Show BUN'}</button>
        <button type="button" onClick={() => { resetPrefs(); onAction('reset'); close(); }}>Reset BUN preferences</button>
      </div>
    </details>
  );
}
