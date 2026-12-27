/** Two damped springs per ear, pushed by how the head actually accelerates. Fixed sub-steps: frame-rate independent. */
export function createEarSpring() {
  const s = { lz: 0, lx: 0, rz: 0, rx: 0 }, v = { lz: 0, lx: 0, rz: 0, rx: 0 };
  const keys = ['lz', 'lx', 'rz', 'rx'] as const;
  let px: number | null = null, py = 0, vx = 0, vy = 0;
  return {
    kick(ear: 'l' | 'r', force: number) { v[`${ear}z`] += force; },
    step(x: number, y: number, dt: number) {
      if (px === null || dt <= 0) { px = x; py = y; return s; }
      const nvx = (x - px) / dt, nvy = (y - py) / dt;
      const clamp = (a: number) => Math.max(-60, Math.min(60, a));
      const ax = clamp((nvx - vx) / dt), ay = clamp((nvy - vy) / dt);
      px = x; py = y; vx = nvx; vy = nvy;
      for (let left = Math.min(dt, .1); left > 0; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120);
        keys.forEach((k, i) => {
          const force = k.endsWith('z') ? ax * .9 + (i ? 1 : -1) * ay * .2 : -ay * .8;
          v[k] += (-(250 + i * 16) * s[k] - 11 * v[k] + force) * h;
          s[k] = Math.max(-.6, Math.min(.6, s[k] + v[k] * h));
        });
      }
      return s;
    },
  };
}
