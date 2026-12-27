'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { isTyping } from '@/lib/env';

type Stats = Record<string, string>;

function DevPanel({ close }: { close: () => void }) {
  const [stats, setStats] = useState<Stats>({});
  useEffect(() => {
    let frames = 0, last = performance.now(), raf = 0, lcp = 0, cls = 0;
    const obs: PerformanceObserver[] = [];
    const watch = (type: string, fn: (e: PerformanceEntry) => void) => {
      try { const o = new PerformanceObserver((l) => l.getEntries().forEach(fn)); o.observe({ type, buffered: true }); obs.push(o); } catch { /* unsupported */ }
    };
    watch('largest-contentful-paint', (e) => { lcp = e.startTime; });
    watch('layout-shift', (e) => { const s = e as PerformanceEntry & { value: number; hadRecentInput: boolean }; if (!s.hadRecentInput) cls += s.value; });
    const loop = (now: number) => {
      frames++;
      if (now - last >= 500) {
        const gl = (window as Window & { __gl?: { calls: number; triangles: number; dpr: number; name: string } }).__gl;
        setStats({
          'Frame rate': `${Math.round((frames * 1000) / (now - last))} fps`,
          Viewport: `${innerWidth} × ${innerHeight} @ ${devicePixelRatio.toFixed(2)}x`,
          'WebGL scene': gl ? gl.name : 'none active',
          'Draw calls': gl ? `${gl.calls}` : '—',
          Triangles: gl ? gl.triangles.toLocaleString('en') : '—',
          'Canvas DPR': gl ? gl.dpr.toFixed(2) : '—',
          'DOM nodes': `${document.getElementsByTagName('*').length}`,
          LCP: lcp ? `${(lcp / 1000).toFixed(2)} s` : '—',
          CLS: cls.toFixed(3),
        });
        frames = 0; last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); obs.forEach((o) => o.disconnect()); };
  }, []);
  return (
    <aside className="dev" aria-label="Developer view">
      <div className="dev-top"><span>Developer view — live readings</span><button onClick={close}>Close</button></div>
      <dl>{Object.entries(stats).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p>Next.js App Router · one WebGL scene mounted at a time · The Thread is a single SVG path rebuilt from layout anchors.</p>
    </aside>
  );
}

export function Shortcuts() {
  const [dev, setDev] = useState(false);
  const [blue, setBlue] = useState(false);
  const [on, setOn] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  const help = useCallback(() => { if (!dialog.current?.open) dialog.current?.showModal(); }, []);

  useEffect(() => { document.documentElement.classList.toggle('blueprint', blue); }, [blue]);

  useEffect(() => {
    // a lone B or D is a shortcut; followed quickly by more letters it is someone typing a word
    let pending: ReturnType<typeof setTimeout> | undefined, lastLetter = 0;
    const key = (e: KeyboardEvent) => {
      if (!on || e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      const k = e.key.toLowerCase();
      const letter = /^[a-z]$/.test(k), mid = letter && e.timeStamp - lastLetter < 450;
      if (letter) { lastLetter = e.timeStamp; clearTimeout(pending); }
      if ((k === 'b' || k === 'd') && !mid) pending = setTimeout(() => (k === 'b' ? setBlue : setDev)((v) => !v), 450);
      else if (e.key === '?') help();
      else if (k === 'escape') { setBlue(false); setDev(false); }
    };
    window.addEventListener('keydown', key);
    window.addEventListener('bj:help', help);
    return () => { clearTimeout(pending); window.removeEventListener('keydown', key); window.removeEventListener('bj:help', help); };
  }, [on, help]);

  return (
    <>
      {blue && (
        <div className="bp" aria-hidden="true">
          <div className="bp-cols">{Array.from({ length: 12 }, (_, i) => <i key={i}><b>{i + 1}</b></i>)}</div>
          <span className="bp-note">Blueprint — grid 4 / 8 / 12 · press B to close</span>
        </div>
      )}
      {dev && <DevPanel close={() => setDev(false)} />}
      <dialog ref={dialog} className="help" aria-labelledby="help-title">
        <h2 id="help-title" className="display">Shortcuts</h2>
        <dl>
          <div><dt><kbd>B</kbd></dt><dd>Blueprint view: grid and component boundaries</dd></div>
          <div><dt><kbd>D</kbd></dt><dd>Developer view: live rendering readings</dd></div>
          <div><dt><kbd>?</kbd></dt><dd>This menu</dd></div>
          <div><dt><kbd>Esc</kbd></dt><dd>Close any of the above</dd></div>
        </dl>
        <label className="help-toggle"><input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} /> Single-key shortcuts enabled</label>
        <div className="help-row">
          <button className="act" onClick={() => { setBlue((v) => !v); dialog.current?.close(); }}>Toggle blueprint</button>
          <button className="act" onClick={() => { setDev((v) => !v); dialog.current?.close(); }}>Toggle developer view</button>
          <button className="act" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  );
}

export function HelpButton() {
  return <button className="link" onClick={() => window.dispatchEvent(new Event('bj:help'))}>Shortcuts</button>;
}
