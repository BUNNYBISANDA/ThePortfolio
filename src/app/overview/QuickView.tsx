'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { profile } from '@/content/profile';
import { projects, otherProjects } from '@/content/projects';
import { stack } from '@/content/stack';
import { asset } from '@/lib/base';
import { PrintButton } from './PrintButton';

type Item = {
  id: string; name: string; kind: string; text: string; uses: string[];
  shot?: { src: string; alt: string }; flow?: string[]; page?: string; links: { label: string; href: string }[];
};

const items: Item[] = [
  ...projects.map((p) => ({
    id: p.slug, name: p.name, kind: p.category.split(' · ')[0], text: p.intro,
    // the internship is three separate applications in the technology index
    uses: p.slug === 'industrial-digitalization' ? ['CEODA', 'O2 Kaizen', 'Review Intelligence'] : [p.name],
    shot: p.shots[0], flow: p.shots.length ? undefined : p.architecture.nodes.map(([n]) => n),
    page: `/work/${p.slug}`, links: p.links.filter((l) => l.label.includes('live')).map((l) => ({ label: 'Live site', href: l.href })),
  })),
  ...otherProjects.map((p) => ({
    id: p.name, name: p.name, kind: p.what, text: `${p.what}. Built with ${p.tech.split(' · ').join(', ')}.`, uses: [p.name],
    flow: p.tech.split(' · '), links: [{ label: 'Code', href: p.href }, ...(p.live ? [{ label: 'Live site', href: p.live }] : [])],
  })),
];

const tabs = [['about', 'About'], ['work', 'Work'], ['experience', 'Experience'], ['skills', 'Skills']] as const;
type Tab = (typeof tabs)[number][0];

export function QuickView() {
  const e = profile.education, x = profile.experience, tools = projects[3].decisions!;
  const [tab, setTab] = useState<Tab>('about');
  const [id, setId] = useState(items[0].id);
  const [skill, setSkill] = useState<string | null>(null);
  const [tool, setTool] = useState(0);
  const active = items.find((i) => i.id === id)!;
  const usedBy = skill ? stack.flatMap((l) => l.items).find((t) => t.name === skill)!.used : null;
  const uses = (i: Item, names: readonly string[]) => i.uses.some((u) => names.includes(u));

  const pickSkill = (name: string, used: string[]) => {
    if (skill === name) return setSkill(null);
    setSkill(name);
    const first = items.find((i) => uses(i, used));
    if (first && !uses(active, used)) setId(first.id);
  };

  return (
    <main id="main" className="qv" data-theme="bone" data-tab={tab}>
      <header className="qv-id" data-theme="dark">
        <Image className="qv-photo" src={asset('/images/portrait/bisanda.webp')} alt={`Portrait of ${profile.name}`} width={960} height={1200} sizes="(max-width: 1099px) 96px, 22vw" priority />
        <div className="qv-name">
          <p className="meta">Quick view</p>
          <h1 className="display">{profile.first}<br />{profile.last}<span aria-hidden="true">.</span></h1>
          <p className="qv-role">{profile.title} · {profile.city}</p>
        </div>
        <p className="qv-intro">{profile.intro}</p>
        <div className="qv-contact">
          <a className="act act--solid" href={profile.cv} download="Bisanda-Jayathilaka-CV.pdf">Download CV <span aria-hidden="true">↓</span></a>
          <p>
            <a className="link" href={`mailto:${profile.email}`} aria-label={`Email ${profile.email}`}><span className="qv-long">{profile.email}</span><span className="qv-short">Email</span></a>
            <a className="link" href={profile.github}>GitHub</a>
            <a className="link" href={profile.linkedin}>LinkedIn</a>
            <PrintButton />
          </p>
        </div>
      </header>

      <nav className="qv-tabs" aria-label="Quick view sections">
        {tabs.map(([k, label]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{label}</button>)}
      </nav>

      <ul className="qv-stats qv-tile" data-in="about" aria-label="Highlights">
        {[
          [e.gpa, `GPA out of ${e.gpaScale}`],
          ['A', 'Final Year Project'],
          ['4', 'Apps built in my internship'],
          ['5,347', 'Reviews turned into themes'],
          ['2×', 'Singles badminton champion'],
        ].map(([n, l]) => <li key={l}><strong className="display">{n}</strong><span className="meta">{l}</span></li>)}
      </ul>

      <section className="qv-work qv-tile" data-in="work" aria-labelledby="qv-work">
        <h2 className="meta" id="qv-work">Projects{skill && <> · using {skill} <button className="link" onClick={() => setSkill(null)}>clear</button></>}</h2>
        <div className="qv-deck">
          <ul className="qv-list">
            {items.map((i) => (
              <li key={i.id}>
                <button aria-pressed={i.id === id} data-dim={usedBy && !uses(i, usedBy) ? '' : undefined} onClick={() => setId(i.id)}>
                  <span>{i.name}</span><span className="meta">{i.kind}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="qv-stage">
            {items.map((i) => (
              <article key={i.id} className="qv-project" data-on={i.id === id ? '' : undefined} aria-label={i.name}>
                <div className="qv-visual">
                  {i.shot
                    ? <Image src={i.shot.src} alt={i.shot.alt} fill sizes="(max-width: 699px) 92vw, 40vw" />
                    : <ol aria-label="How it fits together">{i.flow!.map((f) => <li key={f}>{f}</li>)}</ol>}
                </div>
                <h3 className="display">{i.name}</h3>
                <p>{i.text}</p>
                <div className="qv-links">
                  {i.page && <Link className="link" href={i.page}>Case study →</Link>}
                  {i.links.map((l) => <a key={l.href} className="link" href={l.href} target="_blank" rel="noopener" aria-label={`${l.label}: ${i.name}`}>{l.label} ↗</a>)}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="qv-skills qv-tile" data-in="skills" aria-labelledby="qv-skills">
        <h2 className="meta" id="qv-skills">Skills · tap one to see where</h2>
        {stack.map((l) => (
          <div key={l.id}>
            <h3 className="meta">{l.label}</h3>
            <ul>
              {l.items.map((t) => (
                <li key={t.name}>
                  {t.used.length
                    ? <button aria-pressed={skill === t.name} data-lit={!skill && uses(active, t.used) ? '' : undefined} onClick={() => pickSkill(t.name, t.used)}>{t.name}</button>
                    : <span>{t.name}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="qv-where" role="status">{usedBy ? <><strong>{skill}:</strong> {usedBy.join(', ')}</> : <>Highlighted: used in <strong>{active.name}</strong></>}</p>
      </section>

      <section className="qv-exp qv-tile" data-in="experience" aria-labelledby="qv-exp">
        <h2 className="meta" id="qv-exp">Experience · {x.period}</h2>
        <h3>{x.role}</h3>
        <p className="meta">{x.org} · {x.department}</p>
        <div className="qv-tools">
          {tools.map((t, n) => <button key={t.title} aria-pressed={tool === n} onClick={() => setTool(n)}>{t.title}</button>)}
        </div>
        {tools.map((t, n) => <p key={t.title} className="qv-tool" data-on={tool === n ? '' : undefined}><strong>{t.title}.</strong> {t.body}</p>)}
      </section>

      <section className="qv-about qv-tile" data-in="about" aria-labelledby="qv-edu">
        <h2 className="meta" id="qv-edu">Education · {e.years}</h2>
        <h3>{e.degree}</h3>
        <p className="meta">{e.school}</p>
        <p className="qv-grade">GPA {e.gpa} / {e.gpaScale} · {e.project}</p>
        <dl>
          <div><dt className="meta">Certified</dt><dd>{profile.certifications.join(' · ')}</dd></div>
          <div><dt className="meta">Speaks</dt><dd>{profile.languages.map(([l, v]) => `${l} (${v.toLowerCase()})`).join(' · ')}</dd></div>
          <div><dt className="meta">Off screen</dt><dd>{profile.sport.join(' · ')}</dd></div>
        </dl>
      </section>
    </main>
  );
}
