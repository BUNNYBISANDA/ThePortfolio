import Image from 'next/image';
import Link from 'next/link';
import { projects } from '@/content/projects';
import { KnowledgeGraph } from './KnowledgeGraph';

const medi = projects[1];

export function MediExhibit() {
  return (
    <article className="exhibit medi wrap" data-theme="bone" aria-labelledby="medi-title">
      <i data-thread className="t-medi t-right" />
      <div className="grid12 medi-head">
        <p className="meta exhibit-no"><span className="fig">Exhibit {medi.no} — {medi.category}</span></p>
        <h3 id="medi-title" className="medi-title">MEDI <em className="serif">Notes</em></h3>
        <p className="serif exhibit-short medi-short">{medi.short}</p>
        <div className="medi-text">
          <p className="body">{medi.intro}</p>
          <p className="meta">{medi.tech.join(' · ')}</p>
          <Link className="act" data-magnetic href={`/work/${medi.slug}`}>Read the case study <span aria-hidden="true">→</span></Link>
        </div>
      </div>

      <dl className="medi-figures">
        {[['63', 'notes'], ['28', 'concept maps'], ['267', 'media files imported'], ['11', 'tables in the schema']].map(([n, l]) => (
          <div key={l}><dt>{l}</dt><dd>{n}</dd></div>
        ))}
      </dl>

      <div className="grid12 medi-body">
        <figure className="medi-graph">
          <KnowledgeGraph />
          <figcaption className="meta">Fig. 02a — from the platform’s real category tree. Choose a branch.</figcaption>
        </figure>
        <figure className="medi-shot">
          <Image src={medi.shots[0].src} alt={medi.shots[0].alt} width={1075} height={800} sizes="(max-width: 699px) 1px, (max-width: 1100px) 92vw, 48vw" className="medi-wide" />
          <Image src={medi.shots[2].src} alt={medi.shots[2].alt} width={390} height={844} sizes="(max-width: 699px) 70vw, 1px" className="medi-phone" />
          <figcaption className="meta">Fig. 02b — the product</figcaption>
        </figure>
      </div>
      <p className="meta medi-also">Also: full-text + trigram search · hierarchical browsing · row-level security · automated media ingestion</p>
    </article>
  );
}
