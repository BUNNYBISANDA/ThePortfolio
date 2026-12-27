/** A shuttlecock: light, draggy, quickly reaching terminal speed, and always turning cork first. */
export type Shuttle = { x: number; y: number; vx: number; vy: number; angle: number; spin: number; roll: number };
export type Air = { gravity: number; terminal: number };

export const airFor = (height: number): Air => ({ gravity: height * 2.4, terminal: height * 1.1 });
export const createShuttle = (x: number, y: number): Shuttle => ({ x, y, vx: 0, vy: 0, angle: Math.PI / 2, spin: 0, roll: 0 });

/** y grows downward. Quadratic drag sized so free fall settles at the terminal speed. */
export function stepShuttle(s: Shuttle, air: Air, dt: number) {
  const k = air.gravity / (air.terminal * air.terminal);
  for (let left = dt; left > 1e-6; left -= 1 / 240) {
    const h = Math.min(left, 1 / 240), speed = Math.hypot(s.vx, s.vy);
    s.vx -= k * speed * s.vx * h;
    s.vy += (air.gravity - k * speed * s.vy) * h;
    s.x += s.vx * h;
    s.y += s.vy * h;
    // feathers swing the cork round to lead, overshooting a little after a hit
    if (speed > 20) {
      const diff = Math.atan2(Math.sin(Math.atan2(s.vy, s.vx) - s.angle), Math.cos(Math.atan2(s.vy, s.vx) - s.angle));
      s.spin += (diff * 420 - s.spin * 22) * h;
    } else s.spin *= 1 - 8 * h;
    s.angle += s.spin * h;
    s.roll += speed * .02 * h;
  }
}

/** Where the shuttle will be when it next falls through height y. */
export function predict(s: Shuttle, air: Air, y: number) {
  const c = { ...s };
  for (let t = 0; t < 6; t += 1 / 60) {
    stepShuttle(c, air, 1 / 60);
    if (c.vy > 0 && c.y >= y) return { x: c.x, t };
  }
  return { x: c.x, t: 6 };
}

/** Launch velocity that lifts to `apex` pixels above the hit point and comes down near targetX. */
export function aim(from: { x: number; y: number }, targetX: number, targetY: number, apex: number, air: Air) {
  const k = air.gravity / (air.terminal * air.terminal);
  const vy = -Math.sqrt((air.gravity / k) * (Math.exp(2 * k * apex) - 1));
  let lo = -air.terminal * 14, hi = air.terminal * 14;
  for (let i = 0; i < 30; i++) {
    const vx = (lo + hi) / 2;
    const at = predict({ x: from.x, y: from.y, vx, vy, angle: 0, spin: 0, roll: 0 }, air, targetY).x;
    if (at > targetX) hi = vx; else lo = vx;
  }
  return { vx: (lo + hi) / 2, vy };
}

export const racketHits = (s: { x: number; y: number }, head: { x: number; y: number }, reach: number) => Math.hypot(s.x - head.x, s.y - head.y) <= reach;
