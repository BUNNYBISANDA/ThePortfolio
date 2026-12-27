'use client';
import { useRef } from 'react';
import { trackProgress } from '@/lib/env';
import { useReducedMotion, useScrollFrame } from '@/lib/hooks';

/** All figures below are synthetic. They illustrate the kind of view, not any employer data. */
const EFF = [61, 68, 72, 66, 78, 81, 76, 84];
const DOWN = [['Machine', 34], ['Material', 22], ['Changeover', 18], ['Quality', 9]] as const;
const LINES = [['Line A', 24, 2], ['Line B', 31, -1], ['Line C', 27, -1]] as const;

// Where each loose record lies before it is filed: [x %, y %, rotation deg]
const SCATTER = [[-4, 8, -14], [58, -6, 9], [22, 52, -6], [70, 58, 15], [2, 70, 8], [44, 20, -19], [76, 26, -8], [30, 82, 12], [12, 34, 17], [55, 74, -12]];
const RECORDS = ['L-A · 09:00 · 72%', 'DT 14 min · needle', 'OP-017 → Line B', 'L-C · 11:00 · 66%', 'DT 6 min · thread', 'Manpower 27', 'SMV 0.84', 'L-B · 14:00 · 81%', 'ECRS · combine', 'DT 22 min · material'];

export function Assembly() {
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useScrollFrame(() => {
    const el = track.current!;
    const p = reduced ? 1 : trackProgress(el);
    el.style.setProperty('--stitch', Math.min(1, p / .34).toFixed(3));
    const file = Math.min(1, Math.max(0, (p - .3) / .42));
    el.style.setProperty('--file', (file * file * (3 - 2 * file)).toFixed(3));
    el.dataset.stage = p < .3 ? '0' : p < .72 ? '1' : '2';
  });

  return (
    <div ref={track} className="asm-track">
      <div className="asm" data-part="Assembly · synthetic data">
        <div className="asm-bar meta">
          <span>Illustrative demonstration — synthetic data</span>
          <span className="asm-stages"><b>1 Stitch</b><b>2 Record</b><b>3 Operate</b></span>
        </div>

        <div className="asm-sew" aria-hidden="true">
          <svg viewBox="0 0 1200 150" preserveAspectRatio="none">
            <path className="cloth" d="M0 118H1200" />
            <path className="seam" d="M0 110H1200" />
          </svg>
          <div className="needle">
            <svg viewBox="0 0 40 140"><path d="M20 0V118L17 134L20 140L23 134V0Z" /><ellipse cx="20" cy="112" rx="2" ry="9" /><path className="eye-thread" d="M20 112C44 90 40 30 6 0" /></svg>
          </div>
        </div>

        <div className="asm-board">
          <div className="asm-panel asm-eff">
            <h4 className="meta">Hourly efficiency</h4>
            <svg viewBox="0 0 320 120" preserveAspectRatio="none" role="img" aria-label="Illustrative line chart of hourly efficiency rising from 61 to 84 percent">
              {[30, 60, 90].map((y) => <path key={y} className="gridline" d={`M0 ${y}H320`} />)}
              <polyline className="eff-line" pathLength={1} points={EFF.map((v, i) => `${i * (320 / 7)},${160 - v * 1.6}`).join(' ')} />
            </svg>
            <p className="asm-num">84<small>%</small></p>
          </div>
          <div className="asm-panel">
            <h4 className="meta">Downtime, minutes</h4>
            <ul>{DOWN.map(([l, v]) => <li key={l}><span>{l}</span><i style={{ '--v': v / 34 } as React.CSSProperties} /><b>{v}</b></li>)}</ul>
          </div>
          <div className="asm-panel">
            <h4 className="meta">Manpower by line</h4>
            <table><tbody>{LINES.map(([l, n, d]) => <tr key={l}><th scope="row">{l}</th><td>{n}</td><td data-neg={d < 0 || undefined}>{d > 0 ? `+${d}` : d}</td></tr>)}</tbody></table>
            <p className="meta">Net transfers balance to zero</p>
          </div>
        </div>

        <ul className="asm-records" aria-hidden="true">
          {RECORDS.map((r, i) => {
            const [x, y, rot] = SCATTER[i];
            return <li key={r} style={{ '--x': x, '--y': y, '--r': rot, '--tx': 6 + (i % 5) * 19, '--ty': i < 5 ? 28 : 72 } as React.CSSProperties}>{r}</li>;
          })}
        </ul>
      </div>
    </div>
  );
}
