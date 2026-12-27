import { profile } from '@/content/profile';
import { Clock, Year } from '@/components/ui/Clock';
import { HelpButton } from '@/components/interactions/Shortcuts';

export function Footer() {
  return (
    <footer className="foot meta">
      <span>© <Year /> {profile.name}</span>
      <span>Designed and engineered in Bangkok</span>
      <Clock />
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/?intro=1" className="link">Replay intro</a>
      <HelpButton />
    </footer>
  );
}
