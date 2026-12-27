/** Where BUN stands: the header's lower edge, in the clear space between the name and the navigation. */
export type Perch = { x: number; y: number; unit: number };

export function findPerch(): Perch {
  const vw = document.documentElement.clientWidth;
  const small = vw < 700;
  const own = document.querySelector('[data-bun-perch]')?.getBoundingClientRect();
  if (own && own.width) return { x: own.left + own.width / 2, y: own.bottom, unit: small ? 40 : 58 };
  const head = document.querySelector('.head')?.getBoundingClientRect();
  const left = document.querySelector('.head-mark')?.getBoundingClientRect().right ?? 60;
  const rightEls = ['.head-nav', '.head-quick'].map((s) => document.querySelector(s)?.getBoundingClientRect()).filter((r) => r && r.width);
  const right = Math.min(vw, ...rightEls.map((r) => r!.left));
  // ears reach about 1.65 units above the feet, and must stay inside the header
  const unit = small ? (vw < 360 ? 30 : 33) : 44;
  const room = right - left;
  return { x: Math.round(left + Math.max(unit, room * (small ? .34 : .62))), y: Math.round(head?.bottom ?? 72) + 3, unit };
}
