import type { Layout } from './layout';
import type { Pose } from './pose';

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Drives the DOM letters from the same pose the WebGL scene uses. */
export function createTypography(host: HTMLElement, L: Layout) {
  const q = <E extends HTMLElement>(s: string) => host.querySelector<E>(s)!;
  const clip = q('.intro-clip'), words = [q('.intro-word--1'), q('.intro-word--2')], dot = q('.intro-dot');
  const h = L.hero;
  for (const w of words) Object.assign(w.style, { fontSize: `${h.size}px`, lineHeight: `${h.lineHeight}px`, letterSpacing: h.letterSpacing });
  const lines = [h.first, h.last];

  return function apply(p: Pose) {
    const k = mix(L.k, 1, p.move), ox = mix(L.ox, h.last.x, p.move), base = mix(L.surface, h.base2, p.move);
    const off = [p.w1, p.w2];
    words.forEach((w, i) => {
      const x = ox + (lines[i].x - h.last.x) * k;
      const y = base + (lines[i].top - h.base2) * k + off[i] * (1 - p.move) + p.jolt;
      w.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${k})`;
      // letter tops overshoot the cap height, so a word that has not been touched yet is not drawn at all
      w.style.visibility = p.move === 0 && off[i] > L.lh + L.cap + 7.9 ? 'hidden' : 'visible';
      w.style.setProperty('--depth', String(1 - p.move));
    });
    // below the surface is out of sight until the letters have left it
    clip.style.clipPath = p.move > 0 ? 'none' : `inset(0 0 ${Math.max(0, L.vh - L.surface - 3 - p.jolt)}px 0)`;
    const d = h.dot.d * k;
    dot.style.width = dot.style.height = `${d}px`;
    dot.style.transform = `translate3d(${ox + (h.dot.cx - h.last.x) * k - d / 2}px, ${base + (h.dot.cy - h.base2) * k - d / 2 + p.jolt}px, 0)`;
    dot.style.opacity = String(p.dotSet);
  };
}
