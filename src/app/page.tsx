import { Thread } from '@/components/layout/Thread';
import { Hero } from '@/features/hero/Hero';
import { IntroController } from '@/features/intro/IntroController';
import { Engineer } from '@/features/identity/Engineer';
import { Work } from '@/features/projects/Work';
import { UnderTheHood } from '@/features/architecture/UnderTheHood';
import { Beyond } from '@/features/personal/Beyond';
import { NextProblem } from '@/features/contact/NextProblem';

export default function Home() {
  return (
    <main id="main" className="main">
      <IntroController />
      <Hero />
      <Engineer />
      <Work />
      <UnderTheHood />
      <Beyond />
      <NextProblem />
      <Thread />
    </main>
  );
}
