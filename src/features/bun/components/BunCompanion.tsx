'use client';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BunMark } from '@/features/intro/BunMark';
import { setSound, playCue } from '@/features/intro/sound';
import { canRender3D } from '@/lib/env';
import { createBun, type Zone } from '../behavior/behaviorController';
import { useCompanionEvents } from '../hooks/useCompanionEvents';
import { useSecretSequences, type Word } from '../hooks/useSecretSequences';
import { findPerch, type Perch } from '../perch';
import { DEFAULTS, discover, loadPrefs, savePrefs, type Prefs } from '../prefs';
import { BunControls, type Action } from './BunControls';

const BunModel = dynamic(() => import('./BunModel'), { ssr: false });
const BadmintonGame = dynamic(() => import('../game/BadmintonGame'), { ssr: false });

/** Which part of BUN was touched, from where in its box the pointer landed (0..1). */
function zoneAt(x: number, y: number): Zone {
  if (y < .36) return x < .5 ? 'earL' : 'earR';
  if (y > .72 && (x < .2 || x > .8)) return 'tail';
  if (y > .5 && y < .7 && x > .36 && x < .64) return 'nose';
  return 'head';
}

export function BunCompanion() {
  const path = usePathname();
  const [bun] = useState(() => createBun());
  const [perch, setPerch] = useState<Perch | null>(null);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const [caps, setCaps] = useState({ three: false, awake: false, hidden: false, covered: false });
  const [game, setGame] = useState<null | 'show' | 'play'>(null);
  const perchRef = useRef<Perch>({ x: -999, y: 0, unit: 44 });
  const sense = useCompanionEvents(bun, perchRef, path);

  // preferences, and a note that they have been here (nothing else about them)
  useEffect(() => {
    const read = () => { const p = loadPrefs(); setPrefs({ ...p }); setSound(p.sound); };
    const first = setTimeout(read, 0);
    const later = setTimeout(() => savePrefs({ visited: true }), 4000);
    window.addEventListener('bun:prefs', read);
    return () => { window.removeEventListener('bun:prefs', read); clearTimeout(first); clearTimeout(later); };
  }, []);

  // stay on the perch through resizes, route changes and font loading
  useEffect(() => {
    const place = () => { const p = findPerch(); perchRef.current = p; setPerch((old) => (old && old.x === p.x && old.y === p.y && old.unit === p.unit ? old : p)); };
    const soon = setTimeout(place, 60), late = setTimeout(place, 700);
    void document.fonts.ready.then(place);
    window.addEventListener('resize', place);
    // only a perch that lives in the page itself (the 404 sign) moves with scrolling
    const follow = () => { if (document.querySelector('[data-bun-perch]')) place(); };
    window.addEventListener('scroll', follow, { passive: true });
    return () => { clearTimeout(soon); clearTimeout(late); window.removeEventListener('resize', place); window.removeEventListener('scroll', follow); };
  }, [path]);

  // the 3D model waits for the first sign of a visitor (or a few quiet seconds), so it never competes with loading
  useEffect(() => {
    let done = false;
    const wake = () => { if (done) return; done = true; setCaps((c) => ({ ...c, three: canRender3D(), awake: true })); };
    const timer = setTimeout(wake, document.documentElement.dataset.intro ? 0 : 3500);
    const events = ['pointermove', 'pointerdown', 'keydown', 'scroll'] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true, once: true }));
    return () => { clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, wake)); };
  }, []);

  // once badminton has been found, BUN now and then takes the racket out to look at it
  useEffect(() => {
    if (!prefs.found.includes('badminton')) return;
    const timer = setInterval(() => { if (bun.state === 'IDLE') bun.request('PLAYFUL', 'badminton'); }, 47_000);
    return () => clearInterval(timer);
  }, [bun, prefs.found]);

  // step aside for menus and dialogs, and stop drawing in a hidden tab
  useEffect(() => {
    const read = () => setCaps((c) => ({ ...c, hidden: document.hidden, covered: !!document.querySelector('.head[data-open], dialog[open]') }));
    const watch = new MutationObserver(read);
    watch.observe(document.body, { subtree: true, attributeFilter: ['open', 'data-open'] });
    document.addEventListener('visibilitychange', read);
    return () => { watch.disconnect(); document.removeEventListener('visibilitychange', read); };
  }, []);

  const animate = caps.three && !prefs.still;
  const openGame = useCallback((mode: 'show' | 'play') => { discover('badminton'); setGame(animate || mode === 'play' ? mode : 'play'); }, [animate]);

  const word = useCallback((w: Word) => {
    discover(w);
    if (!loadPrefs().enabled && w !== 'reset') return;
    if (w === 'bunny') { if (caps.three || canRender3D()) openGame('show'); return; }
    if (w === 'reset') { bun.reset(); return; }
    bun.activity();
    bun.release();
    if (w === 'sleep') bun.sleep();
    if (w === 'hello') bun.request('WAVING', 'greet');
    if (w === 'dance') bun.request('PLAYFUL', 'dance');
    if (w === 'carrot') bun.request('PROUD', 'carrot');
  }, [bun, caps.three, openGame]);
  useSecretSequences(word);

  const act = (a: Action) => {
    if (a === 'play') openGame('play');
    else if (a === 'pat') { bun.click('head'); playCue('tap'); }
    else word(a);
  };

  const closeGame = useCallback(() => { setGame(null); bun.release(); bun.request('PROUD'); }, [bun]);

  if (!perch) return null;
  const u = perch.unit, width = Math.round(u * 4.6), height = Math.round(u * 2.9), top = perch.y - Math.round(u * 1.95);
  return (
    <>
      <div className="bun" data-hidden={caps.covered || undefined} data-part="BUN">
        {prefs.enabled && (
          <>
            <div className="bun-stage" style={{ left: perch.x - width / 2, top, width, height }} aria-hidden="true">
              {animate && !game ? (
                <BunModel bun={bun} width={width} height={height} feet={perch.y - top} unit={u} small={u < 40} paused={caps.hidden || caps.covered} sense={sense.current} />
              ) : null}
              {!animate && <span className="bun-static" style={{ top: perch.y - top - u * 1.3 }}><BunMark size={Math.round(u * 1.25)} /></span>}
            </div>
            <button
              type="button" className="bun-hit" aria-label="BUN, the mascot. Press to pat."
              style={{ left: perch.x - u * .55, top: perch.y - u * 1.6, width: u * 1.1, height: u * 1.6 }}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                // a keyboard press has no position: treat it as a pat on the head
                bun.click(e.detail === 0 ? 'head' : zoneAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height));
                playCue('tap');
                // after a mouse or touch press, let go of focus so the ring does not linger; keyboard focus keeps it
                if (e.detail > 0) e.currentTarget.blur();
              }}
            />
          </>
        )}
        <BunControls prefs={prefs} x={perch.x + (prefs.enabled ? u * .62 : -12)} y={perch.y - 32} canPlay={caps.three || !caps.awake} canAnimate={caps.three} onAction={act} />
      </div>
      {game && <BadmintonGame mode={game} onClose={closeGame} />}
    </>
  );
}
