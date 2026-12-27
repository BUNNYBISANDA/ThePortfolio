import { forwardRef } from 'react';
import { profile } from '@/content/profile';

/** The hero's own typography, rebuilt as movable layers. Same font, same metrics: nothing to swap. */
export const IntroTypography = forwardRef<HTMLDivElement>(function IntroTypography(_, ref) {
  return (
    <div ref={ref} className="intro-type" aria-hidden="true">
      <div className="intro-clip">
        <span className="intro-word intro-word--1 display">{profile.first}</span>
        <span className="intro-word intro-word--2 display">{profile.last}</span>
      </div>
      <span className="intro-dot" />
    </div>
  );
});
