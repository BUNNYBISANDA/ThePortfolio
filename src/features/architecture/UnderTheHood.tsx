'use client';
import { useEffect, useState } from 'react';
import { flows, stack } from '@/content/stack';
import { reducedMotion } from '@/lib/env';

export function UnderTheHood() {
  const [flowId, setFlow] = useState(flows[0].id);
  const [stage, setStage] = useState(0);
  const [running, setRunning] = useState(false);
  const [tech, setTech] = useState('PostgreSQL');
  const flow = flows.find((f) => f.id === flowId)!;
  const s = flow.stages[stage];
  const used = stack.flatMap((l) => l.items).find((t) => t.name === tech)!.used;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => (stage >= 4 ? setRunning(false) : setStage(stage + 1)), 1100);
    return () => clearTimeout(t);
  }, [running, stage]);

  const run = () => {
    if (reducedMotion()) { setStage(4); return; }
    setStage(0);
    setRunning(true);
  };

  return (
    <section id="architecture" className="chapter hood wrap" data-theme="carbon" aria-labelledby="hood-title">
      <i data-thread className="t-hood t-right" />
      <div className="chapter-head meta"><span className="fig">03 — Under the Hood</span><span>Interface → API → Logic → Data → Response</span></div>

      <div className="grid12 hood-head">
        <h2 id="hood-title" className="display" data-reveal>
          <span className="mask"><span>Follow one</span></span>
          <span className="mask" style={{ '--i': 1 } as React.CSSProperties}><span>request down.</span></span>
        </h2>
        <p className="body">Software is a chain of promises. Pick an action, send it, and watch which layer is responsible for what.</p>
      </div>

      <div className="rig" data-part="Request tracer">
        <div className="rig-pick" role="group" aria-label="Demonstration action">
          {flows.map((f) => (
            <button key={f.id} aria-pressed={f.id === flowId} onClick={() => { setFlow(f.id); setStage(0); setRunning(false); }}>
              {f.action}<span className="meta">{f.project}</span>
            </button>
          ))}
          <button className="act act--solid rig-run" onClick={run}>{running ? 'Travelling…' : 'Send the request'} <span aria-hidden="true">→</span></button>
        </div>

        <ol className="rig-line" style={{ '--at': stage } as React.CSSProperties}>
          {flow.stages.map((x, i) => (
            <li key={flowId + x.name} data-passed={i <= stage || undefined}>
              <button aria-current={i === stage ? 'step' : undefined} onClick={() => { setRunning(false); setStage(i); }}>
                <span className="rig-node" aria-hidden="true" />
                <span className="rig-name">{x.name}</span>
                <span className="meta">{x.tech}</span>
              </button>
            </li>
          ))}
          <li className="rig-packet" aria-hidden="true" />
        </ol>

        <div className="rig-detail" aria-live="polite">
          <span className="rig-step display" aria-hidden="true">{stage + 1}</span>
          <div><h3>{s.name} <span className="meta">{s.tech}</span></h3><p>{s.detail}</p></div>
          <p className="meta">{flow.note}</p>
        </div>
      </div>

      <div className="tools" data-part="Technology index">
        <div className="tools-used" aria-live="polite">
          <p className="meta">{tech} — used in</p>
          {used.length
            ? <ul>{used.map((u) => <li key={u} className="serif">{u}</li>)}</ul>
            : <p className="serif tools-none">Part of my working toolkit; not tied to a project listed here.</p>}
        </div>
        <div className="tools-cols">
          {stack.map((l) => (
            <div key={l.id}>
              <h3 className="meta">{l.label}</h3>
              <ul>
                {l.items.map((t) => (
                  <li key={t.name}>
                    <button aria-pressed={t.name === tech} data-shared={(t.name !== tech && t.used.some((u) => used.includes(u))) || undefined}
                      onClick={() => setTech(t.name)} onPointerEnter={(e) => e.pointerType === 'mouse' && setTech(t.name)} onFocus={() => setTech(t.name)}>
                      {t.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
