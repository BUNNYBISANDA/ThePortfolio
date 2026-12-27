'use client';
import { useRef } from 'react';
import { profile } from '@/content/profile';
import { MONOGRAM_PATH } from '@/components/ui/Monogram';
import { useInView } from '@/lib/hooks';
import { CopyEmail } from './CopyEmail';

export function NextProblem() {
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -35% 0px', true);
  const top = useRef<HTMLButtonElement>(null);
  return (
    <section id="contact" className="chapter next wrap" data-theme="dark" aria-labelledby="next-title">
      {/* the page's thread ends exactly where the monogram's first stroke begins */}
      <i data-thread className="t-next-a" />
      <div className="chapter-head meta"><span className="fig">05 — The Next Problem</span><span>End of thread</span></div>

      <div ref={ref} className="next-mark" data-in={inView || undefined}>
        <svg viewBox="-.25 -.75 12.5 13.5" aria-hidden="true">
          <path d={MONOGRAM_PATH} pathLength={1} />
          <circle cx="1" cy="6" r=".42" />
        </svg>
        <i data-thread className="t-next-b" />
      </div>

      <h2 id="next-title" className="display next-title" data-reveal>
        <span className="mask"><span>What are we</span></span>
        <span className="mask" style={{ '--i': 1 } as React.CSSProperties}><span>building next?</span></span>
      </h2>

      <CopyEmail />

      <ul className="next-links">
        <li><a href={profile.github} target="_blank" rel="noopener">GitHub <span aria-hidden="true">↗</span></a></li>
        <li><a href={profile.linkedin} target="_blank" rel="noopener">LinkedIn <span aria-hidden="true">↗</span></a></li>
        <li><a href={profile.cv} download="Bisanda-Jayathilaka-CV.pdf">Download CV <span aria-hidden="true">↓</span></a></li>
        <li><button ref={top} onClick={() => { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); document.querySelector<HTMLElement>('.head-mark')?.focus({ preventScroll: true }); }}>Back to top <span aria-hidden="true">↑</span></button></li>
      </ul>
    </section>
  );
}
