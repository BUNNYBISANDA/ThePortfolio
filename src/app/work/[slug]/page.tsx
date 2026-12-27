import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { projects, type Project } from '@/content/projects';
import { Assembly } from '@/features/projects/Assembly';
import { AttendDemo } from '@/features/projects/AttendDemo';
import { KnowledgeGraph } from '@/features/projects/KnowledgeGraph';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: `${p.name} — case study`, description: p.intro } : {};
}

const theme: Record<Project['tone'], string> = { hook: 'dark', medi: 'bone', attend: 'dark', industry: 'light' };

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="cs-section grid12" aria-label={title}>
      <h2 className="cs-h"><span className="meta">{String(n).padStart(2, '0')}</span>{title}</h2>
      <div className="cs-body">{children}</div>
    </section>
  );
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const p = projects[index], next = projects[(index + 1) % projects.length];
  let n = 0;

  return (
    <main id="main" className={`cs cs--${p.tone}`} data-theme={theme[p.tone]}>
      <header className="cs-hero wrap">
        <div className="chapter-head meta"><Link className="link" href="/#work">← All work</Link><span>Case study {p.no} — {p.category}</span></div>
        <h1 className={p.tone === 'medi' ? 'cs-title cs-title--serif' : 'cs-title display'}>{p.name}</h1>
        <div className="grid12 cs-lead">
          <p className="serif cs-short">{p.short}</p>
          <div className="cs-intro">
            <p>{p.intro}</p>
            <p className="meta">{p.tech.join(' · ')}</p>
            {p.links.length > 0 && <div className="cs-links">{p.links.map((l, i) => <a key={l.href} className={i ? 'act' : 'act act--solid'} href={l.href} target="_blank" rel="noopener">{l.label} <span aria-hidden="true">↗</span></a>)}</div>}
          </div>
        </div>
      </header>

      {p.tone === 'hook' && (
        <figure className="cs-bleed">
          <Image src={p.shots[0].src} alt={p.shots[0].alt} width={1600} height={1000} sizes="100vw" priority />
        </figure>
      )}

      <div className="wrap">
        <Section n={++n} title="Context and problem"><p className="lede">{p.context}</p></Section>
        <Section n={++n} title="My responsibilities"><ul className="cs-list">{p.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul></Section>

        {p.tone === 'medi' && <div className="cs-wide"><KnowledgeGraph /><p className="meta">From the platform’s real category tree</p></div>}
        {p.tone === 'attend' && <div className="cs-demo"><AttendDemo /></div>}
        {p.tone === 'industry' && <div className="cs-wide"><Assembly /></div>}

        {p.decisions && (
          <Section n={++n} title={p.tone === 'industry' ? 'The four applications' : 'Design and engineering decisions'}>
            <ul className="rows">{p.decisions.map((d) => <li key={d.title}><strong>{d.title}</strong><span>{d.body}</span></li>)}</ul>
          </Section>
        )}

        <Section n={++n} title="System architecture">
          <ol className="arch">{p.architecture.nodes.map(([a, b]) => <li key={a}><strong>{a}</strong><span className="meta">{b}</span></li>)}</ol>
          <p className="body">{p.architecture.note}</p>
        </Section>

        {p.shots.length > 0 && (
          <div className={`cs-shots cs-shots--${p.tone}`}>
            {p.shots.slice(p.tone === 'hook' ? 1 : 0).map((s) => (
              <figure key={s.src} data-tall={s.h > s.w || undefined}>
                <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 900px) 92vw, 46vw" />
                <figcaption className="meta">{s.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}

        <Section n={++n} title="Key features"><ul className="cs-list">{p.features.map((f) => <li key={f}>{f}</li>)}</ul></Section>
        {p.tradeoffs && <Section n={++n} title="Challenges and trade-offs"><ul className="rows">{p.tradeoffs.map((t) => <li key={t.title}><strong>{t.title}</strong><span>{t.body}</span></li>)}</ul></Section>}
        <Section n={++n} title="Verified outcomes"><ul className="cs-outcomes">{p.outcomes.map((o) => <li key={o} className="serif">{o}</li>)}</ul></Section>
        {p.lessons && <Section n={++n} title="Lessons learned"><ul className="cs-list">{p.lessons.map((l) => <li key={l}>{l}</li>)}</ul></Section>}
      </div>

      <nav className="cs-next wrap" aria-label="Next project">
        <Link href={`/work/${next.slug}`} data-cursor="Next">
          <span className="meta">Next exhibit — {next.no}</span>
          <span className="display">{next.name} <i aria-hidden="true">→</i></span>
        </Link>
      </nav>
    </main>
  );
}
