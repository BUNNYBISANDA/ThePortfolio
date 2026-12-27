'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { profile } from '@/content/profile';
import { Monogram } from '@/components/ui/Monogram';

const links = [
  { href: '/#work', label: 'Selected Work' },
  { href: '/#about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [spin, setSpin] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);

  // Take the colour of whichever chapter is currently under the header.
  useEffect(() => {
    let id = 0;
    const read = () => {
      id = 0;
      const sections = document.querySelectorAll<HTMLElement>('main [data-theme]');
      let next = 'dark';
      sections.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= 36 && r.bottom > 36) next = s.dataset.theme!; });
      setTheme(next);
    };
    const req = () => { id ||= requestAnimationFrame(read); };
    req();
    window.addEventListener('scroll', req, { passive: true });
    const late = setTimeout(req, 250);
    return () => { window.removeEventListener('scroll', req); cancelAnimationFrame(id); clearTimeout(late); };
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    window.addEventListener('keydown', esc);
    document.documentElement.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', esc); document.documentElement.style.overflow = ''; };
  }, [open]);

  return (
    <header className="head" data-tone={open ? 'dark' : theme} data-open={open || undefined}>
      <Link href="/" className="head-mark" aria-label={`${profile.name} — home`} onClick={() => { setSpin((s) => s + 1); setOpen(false); }}>
        <span key={spin} className={spin ? 'mark-turn' : undefined}><Monogram size={34} weight={1.8} /></span>
        <span className="head-name">{profile.name}</span>
      </Link>
      <nav aria-label="Primary" className="head-nav">
        {links.map((l) => <Link key={l.href} href={l.href} className="link">{l.label}</Link>)}
        <a href={profile.cv} className="link" target="_blank" rel="noopener">View CV</a>
      </nav>
      <Link href="/overview" className="head-quick" aria-current={path === '/overview' ? 'page' : undefined}>Quick view</Link>
      <button ref={btn} className="head-menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      {open && (
        <nav id="menu" aria-label="Mobile" className="menu">
          {[...links, { href: '/overview', label: 'Quick view' }].map((l, i) => (
            <Link key={l.href} href={l.href} className="display menu-item" style={{ '--i': i } as React.CSSProperties} onClick={() => setOpen(false)}>{l.label}</Link>
          ))}
          <a href={profile.cv} className="display menu-item" style={{ '--i': 4 } as React.CSSProperties} target="_blank" rel="noopener">View CV</a>
          <a href={`mailto:${profile.email}`} className="meta">{profile.email}</a>
        </nav>
      )}
    </header>
  );
}
