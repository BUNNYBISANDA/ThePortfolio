'use client';
import dynamic from 'next/dynamic';
import { useRef, useState, useSyncExternalStore } from 'react';
import { canRender3D } from '@/lib/env';
import { useInView } from '@/lib/hooks';

const ShuttleScene = dynamic(() => import('@/experience/scenes/ShuttleScene'), { ssr: false });
const PARTS = ['Cork base', 'Band', '16 goose feathers', 'Two rows of stitching'];
const never = () => () => {};

/** Flat technical drawing, used when 3D is unavailable. */
function Drawing({ exploded }: { exploded: boolean }) {
  return (
    <svg viewBox="-110 -150 220 260" className="shuttle-drawing" data-exploded={exploded || undefined} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => {
        const x = (i - 4) * (exploded ? 22 : 17);
        return <path key={i} d={`M${(i - 4) * 5} 52 L${x} ${exploded ? -92 : -72} c-11 -20 -6 -50 0 -54 c6 4 11 34 0 54`} />;
      })}
      <path className="stitch" d={`M-44 ${exploded ? -30 : -4} Q0 ${exploded ? -16 : 10} 44 ${exploded ? -30 : -4}`} />
      <path className="stitch" d={`M-60 ${exploded ? -60 : -34} Q0 ${exploded ? -44 : -18} 60 ${exploded ? -60 : -34}`} />
      <path d={`M-24 ${exploded ? 76 : 52} h48 v14 c0 30 -48 30 -48 0 Z M-24 ${exploded ? 88 : 64} h48`} />
    </svg>
  );
}

export function Shuttlecock() {
  const [ref, inView] = useInView<HTMLDivElement>('200px');
  const [live, near] = useInView<HTMLSpanElement>('200px', true);
  const has3D = useSyncExternalStore(never, canRender3D, () => false);
  const [exploded, setExploded] = useState(false);
  const dragRef = useRef(0);
  const last = useRef<number | null>(null);

  return (
    <figure className="shuttle" data-part="Shuttlecock · procedural">
      <span ref={live} />
      <div ref={ref} className="shuttle-stage" data-cursor={has3D ? 'Drag to spin' : undefined}
        onPointerDown={(e) => { last.current = e.clientX; }}
        onPointerMove={(e) => { if (last.current !== null) { dragRef.current = (e.clientX - last.current) * .006; last.current = e.clientX; } }}
        onPointerUp={() => { last.current = null; }} onPointerLeave={() => { last.current = null; }}
        role="img" aria-label={`A shuttlecock${exploded ? ', shown in an exploded view' : ''}: ${PARTS.join(', ')}`}>
        {has3D && near ? <ShuttleScene exploded={exploded} dragRef={dragRef} active={inView} /> : <Drawing exploded={exploded} />}
      </div>
      <figcaption>
        <button className="act" aria-pressed={exploded} onClick={() => setExploded(!exploded)}>{exploded ? 'Reassemble' : 'Exploded view'} <span aria-hidden="true">✳</span></button>
        {exploded && <ol className="meta">{PARTS.map((p, i) => <li key={p}>{i + 1}. {p}</li>)}</ol>}
      </figcaption>
    </figure>
  );
}
