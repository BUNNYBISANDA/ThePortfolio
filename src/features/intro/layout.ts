export type Layout = {
  vw: number; vh: number;
  /** final hero typography, measured from the real DOM */
  hero: {
    first: { x: number; top: number; w: number }; last: { x: number; top: number; w: number };
    base2: number; size: number; lineHeight: number; letterSpacing: string; family: string; dot: { cx: number; cy: number; d: number };
  };
  rest: { x: number; y: number; unit: number };
  /** intro composition: scale of the name, its left edge, and the surface line (baseline of line two) */
  k: number; ox: number; surface: number; lh: number; cap: number; w1: number; w2: number; unit: number;
};

import { findPerch } from '@/features/bun/perch';

const CAP = .7; // cap height of Instrument Sans, in em

function textBox(el: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(el.firstChild!);
  const r = range.getBoundingClientRect();
  return { x: r.left, top: el.getBoundingClientRect().top, w: r.width };
}

export function measure(): Layout | null {
  const h1 = document.querySelector<HTMLElement>('h1.hero-name');
  const firstEl = h1?.querySelector<HTMLElement>('.hero-first');
  const lastEl = h1?.querySelector<HTMLElement>('.hero-last');
  const dotEl = lastEl?.querySelector('i');
  if (!h1 || !firstEl || !lastEl || !dotEl) return null;
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const first = textBox(firstEl), last = textBox(lastEl);
  const probe = document.createElement('b');
  probe.style.cssText = 'display:inline-block;width:0;height:0';
  lastEl.appendChild(probe);
  const base2 = probe.getBoundingClientRect().bottom;
  probe.remove();
  const style = getComputedStyle(h1);
  const size = parseFloat(style.fontSize);
  const lh = lastEl.getBoundingClientRect().height;
  const d = dotEl.getBoundingClientRect();
  const full = d.right - last.x;
  const narrow = vw < 700;
  // phones keep a lane free on the right, where BUN does the lifting
  const k = Math.min(1.15, (vw * (narrow ? .61 : .6)) / full, (vh * .34) / (lh * 2));
  const unit = Math.max(68, Math.min(230, narrow ? vw * .245 : vw * .15, vh * .2));
  return {
    vw, vh,
    hero: { first, last, base2, size, lineHeight: lh, letterSpacing: style.letterSpacing, family: style.fontFamily, dot: { cx: d.left + d.width / 2, cy: d.top + d.height / 2, d: d.width } },
    rest: findPerch(),
    k, ox: narrow ? vw * .07 : (vw - full * k) / 2, surface: Math.round(vh * .7), lh: lh * k, cap: size * CAP * k, w1: first.w * k, w2: last.w * k, unit,
  };
}
