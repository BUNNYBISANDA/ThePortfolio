import type { Metadata } from 'next';
import Link from 'next/link';
import { profile } from '@/content/profile';
import { projects, otherProjects } from '@/content/projects';
import { stack } from '@/content/stack';
import { Monogram } from '@/components/ui/Monogram';
import { PrintButton } from './PrintButton';

export const metadata: Metadata = { title: 'Quick view', description: `Professional overview of ${profile.name}: experience, education, projects, skills, contact and CV.` };

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <section className="ov-row grid12" aria-label={label}>
    <h2 className="meta ov-label">{label}</h2>
    <div className="ov-body">{children}</div>
  </section>
);

export default function Overview() {
  const e = profile.education, x = profile.experience;
  return (
    <main id="main" className="ov wrap" data-theme="bone">
      <header className="ov-head grid12">
        <div className="ov-title">
          <p className="meta">Quick view — the whole picture on one page</p>
          <h1 className="display">{profile.first}<br />{profile.last}</h1>
          <p className="ov-role">{profile.title} · {profile.city}</p>
        </div>
        <div className="ov-contact">
          <Monogram size={64} weight={1.6} />
          <a className="act act--solid" href={profile.cv} download="Bisanda-Jayathilaka-CV.pdf">Download CV <span aria-hidden="true">↓</span></a>
          <a className="link" href={`mailto:${profile.email}`}>{profile.email}</a>
          <a className="link" href={profile.github}>github.com/BUNNYBISANDA</a>
          <a className="link" href={profile.linkedin}>LinkedIn profile</a>
          <PrintButton />
        </div>
      </header>

      <Row label="Introduction"><p className="lede">{profile.intro}</p><p className="body">{profile.summary}</p></Row>
      <Row label="Experience">
        <h3>{x.role} — {x.department}</h3>
        <p className="meta">{x.org} · {x.period}</p>
        <ul className="rows">{projects[3].decisions!.map((d) => <li key={d.title}><strong>{d.title}</strong><span>{d.body}</span></li>)}</ul>
      </Row>
      <Row label="Education">
        <h3>{e.degree}</h3>
        <p className="meta">{e.school} · {e.years}</p>
        <p>GPA {e.gpa} / {e.gpaScale} · {e.project}</p>
      </Row>
      <Row label="Selected projects">
        <ul className="rows">
          {projects.map((p) => <li key={p.slug}><strong><Link className="link" href={`/work/${p.slug}`}>{p.name}</Link></strong><span>{p.intro}</span></li>)}
          {otherProjects.map((p) => <li key={p.name}><strong><a className="link" href={p.href}>{p.name} ↗</a></strong><span>{p.what} — {p.tech}</span></li>)}
        </ul>
      </Row>
      <Row label="Technical capabilities">
        <ul className="rows">{stack.map((l) => <li key={l.id}><strong>{l.label}</strong><span>{l.items.map((i) => i.name).join(', ')}</span></li>)}
          <li><strong>Languages (code)</strong><span>TypeScript, JavaScript, Python, SQL</span></li></ul>
      </Row>
      <Row label="Certifications and languages">
        <ul className="rows">
          <li><strong>Certifications</strong><span>{profile.certifications.join(' · ')}</span></li>
          <li><strong>Spoken</strong><span>{profile.languages.map(([l, v]) => `${l} — ${v}`).join(' · ')}</span></li>
          <li><strong>Beyond work</strong><span>{profile.sport.join(' · ')}</span></li>
        </ul>
      </Row>
    </main>
  );
}
