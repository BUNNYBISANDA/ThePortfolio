'use client';
import { useEffect, useState } from 'react';

const STEPS = [
  { k: 'Session', t: 'Staff open a session', d: 'Attendance is captured per class session, by a role that is allowed to open one.' },
  { k: 'QR', t: 'Student checks in by QR', d: 'The session code is presented. Here it is a drawing — it cannot be scanned.' },
  { k: 'Face', t: 'Facial verification', d: 'A second check that the person checking in is who they claim to be. No camera is used in this demonstration.' },
  { k: 'Record', t: 'Attendance is recorded', d: 'The record appears in the session register.' },
  { k: 'Correct', t: 'Correction workflow', d: 'A mistake is corrected through a reviewed workflow instead of a silent edit.' },
  { k: 'Report', t: 'Analytics', d: 'Records roll up into attendance reporting.' },
];
const hash = (n: number) => ((n * 2654435761) >>> 0) % 7 < 3;

function Matrix() {
  const cells = [];
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
    if (!finder && hash(x * 31 + y * 17 + 5)) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
  }
  return (
    <svg viewBox="-2 -2 25 25" className="att-qr" aria-hidden="true">
      {[[0, 0], [14, 0], [0, 14]].map(([x, y]) => <g key={`${x}${y}`}><path d={`M${x + .5} ${y + .5}h6v6h-6z`} fill="none" stroke="currentColor" /><rect x={x + 2} y={y + 2} width="3" height="3" /></g>)}
      {cells}
    </svg>
  );
}

/** A synthetic face: contour lines and landmark points. Not derived from any person. */
function Mesh() {
  const pts = [[50, 12], [28, 24], [72, 24], [22, 46], [78, 46], [35, 42], [45, 42], [55, 42], [65, 42], [50, 56], [44, 62], [56, 62], [38, 74], [50, 71], [62, 74], [50, 78], [30, 72], [70, 72], [50, 92]];
  const tri = 'M50 12 28 24 22 46 30 72 50 92 70 72 78 46 72 24Z M28 24 35 42 45 42 50 12 55 42 65 42 72 24 M22 46 35 42 44 62 50 56 45 42 M78 46 65 42 56 62 50 56 55 42 M30 72 38 74 44 62 50 71 56 62 62 74 70 72 M38 74 50 78 62 74 50 71Z M50 78V92';
  return (
    <svg viewBox="0 0 100 104" className="att-face" aria-hidden="true">
      <path d={tri} />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.3" />)}
    </svg>
  );
}

export function AttendDemo() {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => (step >= STEPS.length - 1 ? setAuto(false) : setStep(step + 1)), 1500);
    return () => clearTimeout(t);
  }, [auto, step]);

  const s = STEPS[step];
  const marked = step >= 3;
  return (
    <div className="att" data-part="Attendance demonstration">
      <div className="att-bar meta"><span>Demonstration · fictional data</span><span>Step {step + 1} / {STEPS.length}</span></div>
      <ol className="att-steps">
        {STEPS.map((x, i) => (
          <li key={x.k}><button aria-current={i === step ? 'step' : undefined} data-done={i < step || undefined} onClick={() => { setAuto(false); setStep(i); }}>{x.k}</button></li>
        ))}
      </ol>
      <div className="att-view">
        <div className="att-optic" data-scan={step === 1 || step === 2 || undefined}>
          {step === 0 && <p className="att-big">Session<br />open</p>}
          {step === 1 && <Matrix />}
          {step === 2 && <Mesh />}
          {step === 3 && <p className="att-big">✓<br />Present</p>}
          {step === 4 && <p className="att-big att-strike"><s>Absent</s><br />Present</p>}
          {step === 5 && <div className="att-chart" aria-hidden="true">{[62, 74, 70, 86, 80, 92].map((v, i) => <i key={i} style={{ height: `${v}%` }} />)}</div>}
        </div>
        <table className="att-table">
          <caption className="sr-only">Example register</caption>
          <thead><tr><th scope="col">Student</th><th scope="col">Status</th></tr></thead>
          <tbody>
            <tr data-hot={step >= 3 && step <= 4 || undefined}><th scope="row">Student 001</th><td>{marked ? 'Present' : '—'}</td></tr>
            <tr><th scope="row">Student 002</th><td>Present</td></tr>
            <tr data-hot={step === 4 || undefined}><th scope="row">Student 003</th><td>{step >= 4 ? 'Present · corrected' : 'Absent'}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="att-caption" aria-live="polite"><h4>{s.t}</h4><p>{s.d}</p></div>
      <div className="att-actions">
        <button className="act act--solid" onClick={() => { setStep(0); setAuto(true); }}>{auto ? 'Running…' : 'Run the flow'}</button>
        <button className="act" onClick={() => { setAuto(false); setStep((step + 1) % STEPS.length); }}>Next step <span aria-hidden="true">→</span></button>
      </div>
    </div>
  );
}
