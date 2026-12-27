import { profile } from '@/content/profile';
import { Clock, Year } from '@/components/ui/Clock';
import { asset } from '@/lib/base';
import { HelpButton } from '@/components/interactions/Shortcuts';

export function Footer() {
  return (
    <footer className="foot meta">
      <span>© <Year /> {profile.name}</span>
      <span>Designed and engineered in Bangkok</span>
      <Clock />
      <a href={asset('/?intro=1')} className="link">Replay intro</a>
      <HelpButton />
    </footer>
  );
}
