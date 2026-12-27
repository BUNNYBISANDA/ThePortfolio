import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Instrument_Serif, IBM_Plex_Mono } from 'next/font/google';
import '@/styles/globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Interactions } from '@/components/interactions/Interactions';
import { Shortcuts } from '@/components/interactions/Shortcuts';
import { profile } from '@/content/profile';
import { base } from '@/lib/base';
import { BunCompanion } from '@/features/bun/components/BunCompanion';

const sans = Instrument_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-sans', display: 'swap' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: 'italic', variable: '--font-serif', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap', preload: false });

/*
 * Runs before first paint. Marks that scripting exists (so reveals never hide content without it) and
 * decides whether the intro plays: home page, once per session, never with reduced motion or a deep link.
 * Skip works from this moment, before React has loaded, and a failed bundle cannot trap anyone.
 */
const boot = `(function(){var d=document.documentElement;d.classList.add('js');try{
var q=location.search,force=/[?&]intro=(1|debug)/.test(q);
if(location.pathname.replace(/\\/$/,'')!=='${base}'||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
if(!force&&(sessionStorage.getItem('bun-intro')||localStorage.getItem('bun-intro')==='off'))return;
d.dataset.intro='play';
var end=function(){if(window.__introClaimed)return;delete d.dataset.intro;try{sessionStorage.setItem('bun-intro','seen')}catch(e){}};
addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-intro-skip]'))end()});
addEventListener('keydown',function(e){if(e.key==='Escape')end()});
setTimeout(end,6000)}catch(e){delete d.dataset.intro}})()`;

const site = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: `${profile.name} — ${profile.title}, Bangkok`, template: `%s — ${profile.name}` },
  description: `${profile.name} is a full-stack software engineer in Bangkok. ${profile.statement} Selected work, case studies, CV and contact.`,
  openGraph: { type: 'website', siteName: profile.name },
};
export const viewport: Viewport = { themeColor: '#090909' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        {children}
        <Footer />
        <Interactions />
        <Shortcuts />
        <BunCompanion />
      </body>
    </html>
  );
}
