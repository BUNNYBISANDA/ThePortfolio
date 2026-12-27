import { profile } from '@/content/profile';
import { Clock } from '@/components/ui/Clock';
import { BunMark } from '@/features/intro/BunMark';
import { HeroStage } from './HeroStage';

export function Hero() {
  return (
    <HeroStage>
      <div className="hero-copy">
        <p className="hero-statement serif">I turn complexity <br />into clarity.</p>
        <p className="hero-role">
          <strong>{profile.title}</strong>
          <span>Based in {profile.city}.</span>
        </p>
      </div>
      <div className="hero-actions">
        <a href="#work" className="act act--solid" data-magnetic>Selected Work <span aria-hidden="true">↓</span></a>
        <a href={profile.cv} className="act" data-magnetic target="_blank" rel="noopener">View CV <span aria-hidden="true">↗</span></a>
      </div>
      <h1 className="hero-name display">
        <span className="hero-first">{profile.first}</span>{' '}
        <span className="hero-last">{profile.last}<i aria-hidden="true" /></span>
      </h1>
      <div className="hero-base meta">
        <Clock />
        <span className="hero-hint">Scroll to take it apart</span>
        {/* a full load on purpose: the intro has to be in place before first paint */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/?intro=1" className="bun-replay link"><BunMark size={22} /><span className="bun-label">Replay intro</span></a>
      </div>
    </HeroStage>
  );
}
