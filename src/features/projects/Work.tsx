import { HookExhibit } from './HookExhibit';
import { MediExhibit } from './MediExhibit';
import { AttendExhibit } from './AttendExhibit';
import { IndustryExhibit } from './IndustryExhibit';
import { ProjectIndex } from './ProjectIndex';

export function Work() {
  return (
    <>
      <section id="work" className="work-open" data-theme="dark" aria-labelledby="work-title">
        <div className="wrap">
          <i data-thread className="t-work t-right" />
          <div className="chapter-head meta"><span className="fig">02 — Selected Work</span><span>Four exhibitions, one index</span></div>
          <h2 id="work-title" className="display work-title" data-reveal>
            <span className="mask"><span>Selected</span></span>
            <span className="mask" style={{ '--i': 1 } as React.CSSProperties}><span>Work<sup>04</sup></span></span>
          </h2>
        </div>
        <HookExhibit />
      </section>
      <MediExhibit />
      <AttendExhibit />
      <IndustryExhibit />
      <ProjectIndex />
    </>
  );
}
