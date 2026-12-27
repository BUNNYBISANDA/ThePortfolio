import Link from 'next/link';
import { projects } from '@/content/projects';
import { AttendDemo } from './AttendDemo';

const att = projects[2];

export function AttendExhibit() {
  return (
    <article className="exhibit attend wrap" data-theme="dark" aria-labelledby="attend-title">
      <i data-thread className="t-att" />
      <p className="meta exhibit-no"><span className="fig">Exhibit {att.no} — {att.category}</span></p>
      <h3 id="attend-title" className="display attend-title" data-reveal>
        <span className="mask"><span>Attend<b>X</b></span></span>
      </h3>
      <div className="grid12 attend-grid">
        <div className="attend-text">
          <p className="serif exhibit-short">{att.short}</p>
          <p className="body">{att.intro}</p>
          <ul className="rows">{att.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <p className="meta">Grade A · Repository private</p>
          <Link className="act" data-magnetic href={`/work/${att.slug}`}>Read the case study <span aria-hidden="true">→</span></Link>
        </div>
        <div className="attend-demo"><AttendDemo /></div>
      </div>
    </article>
  );
}
