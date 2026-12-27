'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { projects } from '@/content/projects';
import { trackProgress } from '@/lib/env';
import { useReducedMotion, useScrollFrame } from '@/lib/hooks';

const hook = projects[0];

/** Elevation traced over the captured frame (1600 × 1000), so the drawing resolves into the render. */
const WIRE = [
  'M0 912 L1600 781', 'M0 770 L1600 700', 'M0 116 L803 200 V252 L0 180', 'M0 180 V222 L1600 352', 'M0 285 L1600 396',
  'M806 163 L1376 234 V307 L806 257 Z', 'M974 186 V266 M1124 204 V283',
  'M0 376 L640 403 V750', 'M0 404 L622 418 V742', 'M82 405 V756 M292 409 V745 M466 414 V742',
  'M719 746 V408 L1231 431 V714', 'M737 731 V421 L1213 438 V690', 'M737 435 H843 V727 H737 Z', 'M737 551 H843', 'M862 437 V722 M997 440 V690 M1112 442 V690',
  'M657 408 H702 V492 H657 Z', 'M1259 440 H1277 V540 H1259 Z', 'M871 689 L1247 676 V720 L871 741 Z',
  'M654 682 H699 L696 755 H657 Z M676 682 V602 M664 650 V622 M689 655 V612',
  'M1283 440 L1600 455', 'M1383 452 V690 M1541 455 V682',
  'M1406 488 L1428 468 H1524 L1548 488 L1524 508 H1428 Z M1477 508 V747',
  'M1004 205 V283 M1046 209 V285 M1004 245 H1046', 'M1066 249 a34 41 0 1 0 68 4 a34 41 0 1 0 -68 -4', 'M1138 254 a34 41 0 1 0 68 4 a34 41 0 1 0 -68 -4', 'M1215 232 V309 M1262 236 L1215 272 L1262 309',
];
const VIEWS = hook.shots;

export function HookExhibit() {
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [view, setView] = useState(0);

  useScrollFrame(() => {
    const el = track.current!;
    const p = trackProgress(el);
    el.style.setProperty('--draw', Math.min(1, p / .42).toFixed(3));
    el.style.setProperty('--render', Math.min(1, Math.max(0, (p - .42) / .3)).toFixed(3));
    el.dataset.live = p > .7 || reduced ? '1' : '';
  });

  return (
    <article className="exhibit hook" aria-labelledby="hook-title">
      <div className="wrap exhibit-intro grid12">
        <p className="meta exhibit-no"><span className="fig">Exhibit {hook.no} — {hook.category}</span></p>
        <h3 id="hook-title" className="display exhibit-title">Hook<br />Menclub</h3>
        <div className="exhibit-summary">
          <p className="serif exhibit-short">{hook.short}</p>
          <p className="body">{hook.intro}</p>
          <p className="meta">{hook.tech.join(' · ')}</p>
        </div>
      </div>

      <div ref={track} className="hook-track">
        <i data-thread className="t-hook" />
        <div className="hook-stage" data-part="Hook · walkthrough preview">
          <div className="hook-frame" data-cursor={view === VIEWS.length - 1 ? 'Open live' : undefined}>
            <div className="hook-art">
            <div className="hook-render">
              {VIEWS.map((s, i) => (
                <Image key={s.src} src={s.src} alt={i === view ? s.alt : ''} fill sizes="(max-width: 900px) 160vw, 90vw"
                  className="hook-img" loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'low' : 'auto'} data-on={i === view || undefined} aria-hidden={i !== view} />
              ))}
            </div>
            <svg className="hook-wire" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-off={view !== 0 || undefined}>
              {WIRE.map((d, i) => <path key={i} d={d} pathLength={1} style={{ '--n': i / WIRE.length } as React.CSSProperties} />)}
            </svg>
            </div>
          </div>
          <div className="hook-controls">
            <div className="hook-views" role="group" aria-label="Preview the walkthrough">
              {VIEWS.map((s, i) => (
                <button key={s.src} aria-pressed={i === view} onClick={() => setView(i)}>
                  <span className="meta">{String(i + 1).padStart(2, '0')}</span><span className="hook-cap">{s.caption}</span>
                </button>
              ))}
            </div>
            <div className="hook-links">
              <a className="act act--solid" data-magnetic href={hook.links[0].href} target="_blank" rel="noopener">Open live <span aria-hidden="true">↗</span></a>
              <Link className="act" data-magnetic href={`/work/${hook.slug}`}>Case study <span aria-hidden="true">→</span></Link>
              <a className="link meta" href={hook.links[1].href} target="_blank" rel="noopener">Repository ↗</a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
