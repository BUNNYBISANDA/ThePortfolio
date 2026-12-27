import Link from 'next/link';
import { projects } from '@/content/projects';
import { Assembly } from './Assembly';

const ind = projects[3];
const APPS = [
  { n: 'CEODA', kind: 'Manufacturing analytics', d: 'One operational view of hourly efficiency, downtime and manpower.', t: 'React · TypeScript · PostgreSQL · REST' },
  { n: 'ManLoad Daily', kind: 'Workforce allocation', d: 'Spreadsheet-style drag-and-paste entry, operator transfers, line and date filters, automated net headcounts.', t: 'Internal tool' },
  { n: 'O2 Kaizen', kind: 'Continuous improvement', d: 'SMV against AMV comparison, ECRS records, video comparison and management reporting.', t: 'Django REST Framework · React' },
  { n: 'Review Intelligence', kind: 'Customer voice', d: '5,347 reviews and 1,109 images classified into complaint themes and trend reports.', t: 'Python · Express · MongoDB · React' },
];

export function IndustryExhibit() {
  return (
    <article className="exhibit industry wrap" data-theme="light" aria-labelledby="ind-title">
      <i data-thread className="t-ind t-right" />
      <div className="grid12 ind-head">
        <p className="meta exhibit-no"><span className="fig">Exhibit {ind.no} — {ind.category}</span></p>
        <h3 id="ind-title" className="display ind-title">From the<br />sewing floor<br />to the screen</h3>
        <div className="ind-text">
          <p className="body">{ind.intro}</p>
          <p className="meta">Role: Data Analyst Intern — Digital Excellence</p>
          <Link className="act" data-magnetic href={`/work/${ind.slug}`}>Read the case study <span aria-hidden="true">→</span></Link>
        </div>
      </div>
      <Assembly />
      <ol className="apps">
        {APPS.map((a, i) => (
          <li key={a.n}>
            <span className="meta">04.{i + 1}</span>
            <h4 className="display">{a.n}</h4>
            <p><strong>{a.kind}.</strong> {a.d}</p>
            <span className="meta">{a.t}</span>
          </li>
        ))}
      </ol>
      <p className="meta">No employer screens, files or internal data appear on this site.</p>
    </article>
  );
}
