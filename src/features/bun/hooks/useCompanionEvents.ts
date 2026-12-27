import { useEffect, useRef } from 'react';
import type { Bun, Pointer } from '../behavior/behaviorController';
import { loadPrefs } from '../prefs';
import type { Perch } from '../perch';
import { base } from '@/lib/base';
import type { Variant, State } from '../types';

/** selector (or case-study path) → what that part of the site brings out */
const SECTIONS: [string, State, Variant][] = [
  ['.hero', 'CURIOUS', 'name'], ['#about', 'CURIOUS', 'portrait'], ['.exhibit.hook', 'PLAYFUL', 'hook'], ['.exhibit.medi', 'CURIOUS', 'medi'],
  ['.exhibit.attend', 'CURIOUS', 'attendx'], ['.exhibit.industry', 'CURIOUS', 'industry'], ['#architecture', 'CURIOUS', 'tech'], ['#beyond', 'PLAYFUL', 'badminton'],
];
const ROUTES: Record<string, [State, Variant]> = {
  '/work/hook-menclub': ['PLAYFUL', 'hook'], '/work/medi-notes': ['CURIOUS', 'medi'], '/work/attendx': ['CURIOUS', 'attendx'], '/work/industrial-digitalization': ['CURIOUS', 'industry'],
};

/** Turns what happens on the page into events for BUN. Listens passively and never cancels anything. */
export function useCompanionEvents(bun: Bun, perch: { current: Perch }, path: string) {
  const state = useRef({ pointer: null as { x: number; y: number } | null, scrollDir: 0, seen: new Set<string>() });

  useEffect(() => {
    const s = state.current, off = new AbortController(), opt = { passive: true, signal: off.signal } as const;
    const fine = matchMedia('(pointer: fine)').matches;
    let lastY = scrollY, lastT = performance.now(), velocity = 0, stop: ReturnType<typeof setTimeout>, dwell: ReturnType<typeof setTimeout>;
    let holding = false, wasFooter = false, current = '';
    const active = () => bun.activity();

    addEventListener('pointermove', (e) => { if (fine && e.pointerType === 'mouse') s.pointer = { x: e.clientX, y: e.clientY }; active(); }, opt);
    document.addEventListener('pointerleave', () => { s.pointer = null; }, opt);
    for (const type of ['pointerdown', 'keydown', 'touchstart'] as const) addEventListener(type, active, opt);

    const sections = () => {
      const mid = innerHeight * .5;
      const hit = SECTIONS.find(([sel]) => { const r = document.querySelector(sel)?.getBoundingClientRect(); return r && r.top <= mid && r.bottom > mid; });
      const contact = document.querySelector('#contact')?.getBoundingClientRect();
      bun.setAmbient(contact && contact.top < mid && contact.bottom > mid ? { state: 'CARRYING_ENVELOPE' } : null);
      const key = hit?.[0] ?? '';
      if (key !== current) {
        current = key;
        clearTimeout(dwell);
        // only once per visit, and only if they actually stay
        if (hit && !s.seen.has(key)) dwell = setTimeout(() => { if (bun.request(hit[1], hit[2])) s.seen.add(key); }, key === '.hero' ? 6000 : 900);
      }
      const foot = document.querySelector('.foot')?.getBoundingClientRect();
      const atFooter = !!foot && foot.top < innerHeight - 8;
      if (atFooter && !wasFooter) bun.request('WAVING');
      if (!atFooter && wasFooter && scrollY < 80) bun.request('JUMPING');
      wasFooter = atFooter || (wasFooter && scrollY >= 80);
    };

    addEventListener('scroll', () => {
      const now = performance.now(), dt = Math.max(8, now - lastT);
      // low-pass filtered velocity, in px per second
      velocity += (((scrollY - lastY) / dt) * 1000 - velocity) * Math.min(1, dt / 90);
      lastY = scrollY; lastT = now;
      const speed = Math.abs(velocity);
      s.scrollDir = speed > 500 ? Math.sign(velocity) : 0;
      if (speed > 2600 && !holding) holding = bun.request('HOLDING_ON');
      active();
      clearTimeout(stop);
      stop = setTimeout(() => {
        velocity = 0; s.scrollDir = 0;
        if (holding) { holding = false; bun.release('HOLDING_ON'); bun.request('LANDING'); }
        sections();
      }, 160);
      if (speed < 2600) sections();
    }, opt);

    // chapters change the header's tone: the nearest thing this site has to light and dark mode
    const head = document.querySelector('.head');
    let tone = head?.getAttribute('data-tone'), lastTone = 0;
    const toneWatch = new MutationObserver(() => {
      const next = head!.getAttribute('data-tone');
      const light = next === 'light' || next === 'bone', was = tone === 'light' || tone === 'bone';
      tone = next;
      if (light === was || performance.now() - lastTone < 30000) return;
      if (bun.request(light ? 'SURPRISED' : 'PROUD', light ? 'squint' : 'relax')) lastTone = performance.now();
    });
    if (head) toneWatch.observe(head, { attributeFilter: ['data-tone'] });

    document.addEventListener('click', (e) => {
      const a = (e.target as Element).closest?.('a');
      if (!a) return;
      const raw = a.getAttribute('href') ?? '';
      const href = base && raw.startsWith(base) ? raw.slice(base.length) || '/' : raw;
      if (href.endsWith('.pdf')) bun.request('SALUTING');
      else if (href === '/' && document.querySelector('.nf')) bun.request('RETURNING_HOME');
      else if (a.target === '_blank' || href.startsWith('/work/')) {
        const dir = a.getBoundingClientRect().left + a.clientWidth / 2 < perch.current.x ? -1 : 1;
        bun.request('CURIOUS', 'point', dir);
      }
    }, { capture: true, signal: off.signal });

    const over = (e: Event) => {
      const el = e.target as Element;
      if (el.closest?.('.mail-addr, .mail button')) { bun.release('CARRYING_ENVELOPE'); bun.request('CARRYING_ENVELOPE', 'offer'); }
      const row = el.closest?.('.index li, .index-row, li');
      if (row?.textContent?.includes('ChainOS') && !s.seen.has('chainos') && bun.request('CURIOUS', 'chainos')) s.seen.add('chainos');
    };
    document.addEventListener('pointerover', over, opt);
    document.addEventListener('focusin', over, opt);

    // copying is not sending: a nod, and nothing more
    const mail = new MutationObserver((list) => {
      if (list.some((m) => (m.target as Element).getAttribute('data-state') === 'done')) { bun.release(); bun.request('PROUD', 'nod'); }
    });
    const box = document.querySelector('.mail');
    if (box) mail.observe(box, { attributeFilter: ['data-state'] });

    // for a contact form, should the site ever gain one: dispatch only after the server has answered
    addEventListener('bun:form', (e) => {
      const ok = (e as CustomEvent<{ ok: boolean }>).detail?.ok === true;
      bun.release();
      if (ok) bun.request('WAVING', 'airplane'); else bun.request('CURIOUS', 'concern');
    }, { signal: off.signal });
    addEventListener('intro:done', () => { bun.release(); bun.request('LANDING'); }, { signal: off.signal });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) bun.activity(); }, { signal: off.signal });

    // arriving on this page
    const t = setTimeout(() => {
      if (document.querySelector('.nf')) { bun.setAmbient({ state: 'CONFUSED', variant: 'lost' }); return; }
      const route = ROUTES[path];
      if (route) bun.request(route[0], route[1]);
      else if (loadPrefs().visited && !s.seen.has('greet') && bun.request('WAVING', 'greet')) s.seen.add('greet');
      sections();
    }, 900);

    return () => { off.abort(); toneWatch.disconnect(); mail.disconnect(); clearTimeout(stop); clearTimeout(dwell); clearTimeout(t); bun.setAmbient(null); bun.release(); };
  }, [bun, perch, path]);

  /** read by the render loop */
  const sense = useRef(() => {
    const p = state.current.pointer, at = perch.current;
    const pointer: Pointer = p ? { dx: p.x - at.x, dy: p.y - (at.y - at.unit * .75) } : null;
    return { pointer, scrollDir: state.current.scrollDir };
  });
  return sense;
}
