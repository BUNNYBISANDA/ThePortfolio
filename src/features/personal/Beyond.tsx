import { profile } from '@/content/profile';
import { Racket } from './Racket';
import { Shuttlecock } from './Shuttlecock';
import { Rally } from './Rally';

export function Beyond() {
  return (
    <section id="beyond" className="chapter beyond wrap" data-theme="dark" aria-labelledby="beyond-title">
      <i data-thread className="t-beyond" />
      <div className="chapter-head meta"><span className="fig">04 — Beyond the Screen</span><span>Badminton · Coaching · Bangkok</span></div>

      <h2 id="beyond-title" className="serif beyond-title" data-reveal>
        <span className="mask"><span>Some problems are solved</span></span>
        <span className="mask" style={{ '--i': 1 } as React.CSSProperties}><span>away from the keyboard.</span></span>
      </h2>

      <div className="grid12 court">
        <div className="court-racket"><Racket /></div>
        <div className="court-shuttle"><Shuttlecock /></div>
        <div className="court-facts">
          <p className="display court-champion">Men’s singles champion</p>
          <p className="court-years display"><span>2025</span><span>2026</span></p>
          <p className="meta">HU Kwang Games, Siam University</p>
          <ul className="rows">
            <li><strong>Competing</strong><span>Singles is a problem that changes every three seconds. You read it, or you chase it.</span></li>
            <li><strong>Coaching</strong><span>I coach badminton in Bangkok — breaking a movement down until someone else can do it.</span></li>
            <li><strong>Home</strong><span>From {profile.origin}, living in Bangkok. {profile.languages.map(([l, v]) => `${l} (${v.toLowerCase()})`).join(', ')}.</span></li>
          </ul>
        </div>
      </div>
      <Rally />
    </section>
  );
}
