import Image from 'next/image';
import { profile } from '@/content/profile';
import { geo } from '@/content/geo';
import { asset } from '@/lib/base';
import { RouteMap } from './RouteMap';

const Lines = ({ items }: { items: string[] }) => items.map((l, i) => (
  <span className="mask" key={l} style={{ '--i': i } as React.CSSProperties}><span>{l}</span></span>
));

export function Engineer() {
  return (
    <section id="about" className="chapter engineer wrap" data-theme="light" aria-labelledby="about-title">
      {/* the thread leaves the hero down the left margin, then crosses above the headline */}
      <i data-thread className="t-about t-right" />

      <div className="chapter-head meta"><span className="fig">01 — The Engineer</span><span>{profile.origin} → {profile.city}</span></div>

      <div className="grid12 engineer-top">
        <h2 id="about-title" className="engineer-title" data-reveal>
          <span className="display"><Lines items={['I like', 'understanding', 'how things work.']} /></span>{' '}
          <em className="serif"><span className="mask" style={{ '--i': 3 } as React.CSSProperties}><span>Especially when</span></span>
            <span className="mask" style={{ '--i': 4 } as React.CSSProperties}><span>they don’t.</span></span></em>
        </h2>

        <figure className="portrait" data-part="Portrait · survey">
          <div className="portrait-frame">
            <Image src={asset('/images/portrait/bisanda.webp')} alt="Bisanda Jayathilaka smiling, wearing glasses, a navy blazer and a white shirt"
              width={960} height={1200} sizes="(max-width: 700px) 90vw, 36vw" />
            <svg className="portrait-marks" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
              <path d="M-14 0H24M0 -14V24M376 0H414M400 -14V24M-14 500H24M0 476V514M376 500H414M400 476V514" />
              <path d="M-12 62H412M-12 250H24M376 250H412" strokeDasharray="2 5" />
              <path d="M200 -12V24M200 476V512" />
            </svg>
          </div>
          <figcaption className="meta"><span>Fig. 01 — {profile.name}</span><span>Bangkok</span></figcaption>
        </figure>

        <div className="engineer-copy">
          <p className="lede">{profile.intro}</p>
          <p className="body">{profile.summary}</p>
        </div>
      </div>

      <ol className="method grid12" aria-label="How I approach a problem">
        {[
          ['Observe', 'Watch how the work actually happens before deciding what software it needs.'],
          ['Find the structure', 'Underneath the mess there are a few things, and relationships between them. Model those.'],
          ['Make it work', 'Ship something people can use, then simplify what they stumble on.'],
        ].map(([t, d], i) => (
          <li key={t} data-reveal>
            <span className="meta">{String.fromCharCode(65 + i)}</span>
            <h3 className="display"><span className="mask" style={{ '--i': i } as React.CSSProperties}><span>{t}</span></span></h3>
            <p className="body">{d}</p>
          </li>
        ))}
      </ol>

      <div className="journey grid12">
        <div className="journey-map" data-part="Route · Natural Earth">
          <RouteMap />
        </div>
        <dl className="journey-facts">
          <div><dt className="meta">From</dt><dd>{profile.origin}<span className="meta">{geo.fromCoord}</span></dd></div>
          <div><dt className="meta">To</dt><dd>Bangkok<span className="meta">{geo.toCoord}</span></dd></div>
          <div><dt className="meta">{profile.education.years}</dt><dd>BSc Information Technology<span className="meta">{profile.education.school} · GPA {profile.education.gpa}/{profile.education.gpaScale} · Final project A</span></dd></div>
          <div><dt className="meta">{profile.experience.period}</dt><dd>{profile.experience.role}<span className="meta">{profile.experience.org}</span></dd></div>
        </dl>
      </div>
    </section>
  );
}
