import gsap from 'gsap';
import { BAKE_HZ, T } from './config';
import type { Layout } from './layout';
import { basePose, type EarSpring, type Pose } from './pose';

/** The master timeline for one layout. Returns sample(t), a pure function of time. */
export function createAnimator(L: Layout) {
  const u = L.unit, S = L.surface, x0 = L.ox;
  const top2 = S - L.cap;                 // top of JAYATHILAKA at rest
  const top1 = S - L.lh - L.cap;          // top of BISANDA at rest
  const right1 = x0 + L.w1, right2 = x0 + L.w2;
  const mid = L.vw / 2;
  const hidden = S + u * 1.75;
  const dotEnd = { x: x0 + (L.hero.dot.cx - L.hero.last.x) * L.k, y: S + (L.hero.dot.cy - L.hero.base2) * L.k };
  const dotR = (L.hero.dot.d * L.k) / 2;

  const p: Pose = { ...basePose, x: mid, y: hidden, unit: u, clip: S, w1: L.lh + L.cap + 8, w2: L.lh + L.cap + 8, earRx: -1.5, earRz: -.5 };
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
  const to = (at: number, dur: number, vars: Partial<Pose>, ease?: string) => { tl.to(p, { ...vars, duration: dur, ...(ease && { ease }) }, at); };
  const set = (at: number, vars: Partial<Pose>) => { tl.set(p, vars, at); };
  const blink = (at: number, back = 1) => { to(at, .055, { eyeOpen: .08 }, 'power1.in'); to(at + .075, .085, { eyeOpen: back }, 'power1.out'); };

  /* 01 — something is hiding: ears first, one ahead of the other */
  to(.02, .34, { y: S + u * 1.06 }, 'back.out(1.5)');
  to(.2, .2, { earRx: 0, earRz: -.14 }, 'back.out(2.6)');
  to(.3, .07, { earLz: .42 }); to(.38, .1, { earLz: .14 }, 'back.out(3)');

  /* 02 — the discovery: paws on the edge, left, right, you */
  to(T.discover, .24, { y: S + u * .4 }, 'back.out(1.3)');
  set(T.discover, { hlx: mid - u * .36, hly: S - u * .03, hrx: mid + u * .36, hry: S - u * .03 });
  to(T.discover + .03, .15, { hlw: 1, hrw: 1 }, 'power3.out');
  to(.56, .1, { lookX: -1, headYaw: -.42 }, 'power3.out');
  to(.69, .11, { lookX: 1, headYaw: .42 }, 'power3.inOut');
  to(.82, .09, { lookX: 0, headYaw: .12, headRoll: .2, earRz: -.4, earRb: -.35 }, 'back.out(2)');
  blink(.87);
  to(T.hide, .14, { y: hidden, headRoll: 0, earRz: -.14, earRb: 0, headYaw: 0 }, 'back.in(1.7)');
  set(T.hide + .14, { hlw: 0, hrw: 0, yaw: -.3 });

  /* 03 + 04 — two lifts. The paws are keyed to the word's own top edge, so contact is exact. */
  const grip = (at: number, edgeX: number, topY: number) => {
    set(at, { hlx: edgeX - u * .02, hrx: edgeX + u * .13, hly: topY, hry: topY + u * .02, x: edgeX + u * .46 });
  };
  grip(T.lift1, right1, S + 8);
  to(T.lift1, .16, { y: S, hlw: 1, hrw: 1, slant: 1, eyeOpen: .62 }, 'back.out(1.4)');
  const l1 = T.lift1 + .18;
  to(l1, .12, { squash: .2, lean: .06 });                                          // anticipation
  to(l1 + .12, .48, { w1: L.lh }, 'back.out(1.25)');
  to(l1 + .12, .48, { hly: S - L.cap, hry: S - L.cap + u * .02 }, 'back.out(1.25)');
  to(l1 + .12, .3, { lean: -.34, squash: -.03, earLx: -1.05, earRx: -1.15, headPitch: -.16 }, 'power3.out');
  to(l1 + .46, .2, { x: right1 + u * .54 });
  to(l1 + .62, .18, { lean: 0, squash: 0, earLx: 0, earRx: 0, headPitch: 0, eyeOpen: 1, slant: 0 }, 'back.out(2)');

  to(T.lift2 - .2, .14, { hlw: 0, hrw: 0 });
  to(T.lift2 - .14, .2, { x: right2 + u * .46, lean: 0 }, 'power1.inOut');
  to(T.lift2 - .14, .1, { y: S - u * .24, squash: -.06 }, 'power2.out');
  to(T.lift2 - .04, .1, { y: S, squash: .12 }, 'power2.in');
  set(T.lift2 + .06, { hlx: right2 - u * .02, hrx: right2 + u * .13, hly: S + 6, hry: S + 6 + u * .02 });
  to(T.lift2 + .06, .08, { hlw: 1, hrw: 1, slant: 1, eyeOpen: .5 });
  const a2 = T.lift2 + .14, hold = S - L.cap;
  // first heave, carrying both lines
  const heave = (at: number, dur: number, frac: number, ease: string) => {
    const w2 = (1 - frac) * (L.lh + L.cap);
    const edge = S - L.cap + w2;
    to(at, dur, { w2, w1: Math.min(L.lh, w2) }, ease);
    to(at, dur, { hly: Math.min(S + 6, edge), hry: Math.min(S + 6, edge) + u * .02 }, ease);
  };
  heave(a2, T.slip - a2, .72, 'power2.out');
  to(a2, .24, { lean: -.38, squash: .04, earLx: -1.2, earRx: -1.3, headPitch: -.2 }, 'power3.out');
  // the slip
  heave(T.slip, .11, .56, 'power3.in');
  to(T.slip, .1, { lean: .2, x: right2 + u * .33, eyeSize: 1.35, eyeOpen: 1.15, slant: 0, earLx: .35, earRx: .2, headPitch: .12 }, 'power2.out');
  // recovery
  to(T.slip + .14, .08, { eyeSize: 1, eyeOpen: .4, slant: 1, squash: .18 });
  heave(T.slip + .2, .3, 1, 'back.out(1.5)');
  to(T.slip + .2, .24, { lean: -.4, x: right2 + u * .52, squash: -.03, earLx: -1.25, earRx: -1.1, headPitch: -.18 }, 'power3.out');
  to(T.slip + .34, .14, { hly: hold, hry: hold + u * .02 }, 'power1.out');

  /* 05 — something is missing */
  to(2.96, .12, { lean: 0, earLx: 0, earRx: 0, headPitch: 0, eyeOpen: 1, slant: 0, hlw: 0, hrw: 0, yaw: -.1 }, 'back.out(1.8)');
  const perch = right1 - u * .5;
  to(T.jump, .09, { squash: .24, earLz: .3, earRz: -.3 }, 'power2.in');             // crouch
  set(T.jump + .09, { clip: 9999 });
  to(T.jump + .09, .28, { x: perch }, 'none');
  to(T.jump + .09, .17, { y: top1 - u * .3, squash: -.1, earLx: .25, earRx: .25 }, 'power2.out');
  to(T.jump + .26, .11, { y: top1, earLx: -.5, earRx: -.45 }, 'power2.in');
  to(T.jump + .37, .06, { squash: .26, earLx: .3, earRx: .25 }, 'power1.out');     // landing
  to(T.jump + .43, .1, { squash: 0, earLx: 0, earRx: 0, earLz: .14, earRz: -.14 }, 'back.out(2.5)');
  to(3.2, .1, { lookY: -1, headPitch: .24 });
  to(3.34, .1, { lookY: -.2, lookX: 1, headYaw: .55, headPitch: .06, eyeSize: 1.3, earRz: -.02, earRx: .12, earLz: .7, headRoll: -.2 }, 'back.out(2)');
  set(T.duck, { clip: top1 });
  to(T.duck, .14, { y: top1 + u * 1.75, headRoll: 0, headYaw: 0, headPitch: 0, lookX: 0, lookY: 0, eyeSize: 1, earLz: .14 }, 'back.in(1.6)');

  /* 06 — the signature dot */
  const post = Math.min(right1 + u * .62, right2 - u * .2);
  set(T.carry - .02, { x: post, y: top2 + u * 1.7, clip: top2, yaw: .22, dot: 1 });
  const hold6 = (at: number, dur: number, cx: number, cy: number, ease: string) => {
    to(at, dur, { dx: cx, dy: cy }, ease);
    to(at, dur, { hlx: cx - u * .2, hrx: cx + u * .2, hly: cy + u * .03, hry: cy + u * .03 }, ease);
  };
  set(T.carry - .02, { dx: post, dy: top2 + u * .5, hlx: post - u * .2, hrx: post + u * .2, hly: top2 + u * .5, hry: top2 + u * .5, hlw: 1, hrw: 1, hz: .4, dsize: 2.3 });
  to(T.carry, .2, { y: top2, happy: 0, earLz: .2 }, 'back.out(1.4)');
  hold6(T.carry, .2, post, top2 - u * .38, 'back.out(1.4)');
  set(T.carry + .2, { clip: 9999 });
  hold6(T.throw - .14, .12, post - u * .24, top2 - u * .3, 'power2.inOut');       // wind up
  to(T.throw - .14, .12, { lean: .22, squash: .1, slant: .7, lookX: .9, headYaw: .3 });
  to(T.throw, .09, { lean: -.24, squash: -.05 }, 'power3.out');
  to(T.throw, .1, { hlx: post + u * .36, hrx: post + u * .64, hly: top2 - u * .95, hry: top2 - u * .85 }, 'power3.out');
  to(T.throw, T.dotLands - T.throw, { dsize: 1 }, 'power1.in');
  const flight = T.dotLands - T.throw, apex = Math.min(top1, top2 - u * 1.25);
  to(T.throw, flight, { dx: dotEnd.x }, 'none');
  to(T.throw, flight * .42, { dy: apex }, 'power2.out');
  to(T.throw + flight * .42, flight * .58, { dy: dotEnd.y }, 'power2.in');
  to(T.throw + .12, .2, { hlw: 0, hrw: 0, lean: 0, slant: 0, hz: .17 });
  to(T.throw + .08, .28, { lookY: -.8, headPitch: .14 });
  const hop = (T.dotLock - T.dotLands) / 2;
  to(T.dotLands, .05, { jolt: 4 }, 'power1.out'); to(T.dotLands + .05, .12, { jolt: 0 }, 'back.out(3)');
  to(T.dotLands, hop, { dy: dotEnd.y - dotR * 3.2 }, 'power2.out');
  to(T.dotLands + hop, hop, { dy: dotEnd.y }, 'power2.in');
  set(T.dotLock, { dot: 0, dotSet: 1 });
  to(T.dotLock, .04, { jolt: 2 }); to(T.dotLock + .04, .09, { jolt: 0 });

  /* 07 — proud; an ear flops; a paw puts it right */
  to(T.proud, .12, { lookX: 0, lookY: 0, headYaw: -.12, headPitch: -.1, headRoll: .06, yaw: -.08 });
  set(T.proud + .14, { happy: 1 });
  to(T.proud + .14, .08, { squash: .07 }); to(T.proud + .24, .12, { squash: 0 }, 'back.out(3)');
  to(4.82, .14, { earRz: -1.75, earRb: -.6 }, 'bounce.out');
  set(4.95, { happy: 0, hrx: post + u * .5, hry: top2 - u * 1.12 });
  to(4.92, .06, { lookX: .8, lookY: .7 });
  to(4.96, .09, { hrw: 1 }, 'power3.out');
  to(5.04, .1, { earRz: -.1, earRb: 0, hrx: post + u * .2, hry: top2 - u * 1.35 }, 'back.out(2.2)');
  to(5.13, .1, { hrw: 0, lookX: 0, lookY: 0 });
  set(5.16, { happy: 1 });

  /* hand-over: the name walks to its place in the site, the bunny to its perch */
  const d = T.open - T.leave;
  to(T.leave, d, { move: 1 }, 'power3.inOut');
  to(T.leave, .1, { squash: .2 });                                                 // gather, looking where it is going
  set(T.leave + .1, { happy: 0 });
  to(T.leave, .12, { headPitch: -.22, lookY: 1, earLx: .12, earRx: .12 });
  // shrink early and rise late, so the ears never leave the top of the screen
  to(T.leave + .12, d - .12, { x: L.rest.x, yaw: -.12, headRoll: 0, headYaw: 0 }, 'power1.inOut');
  to(T.leave + .12, (d - .12) * .6, { unit: L.rest.unit, squash: -.08, earLx: -.45, earRx: -.45 }, 'power2.out');
  to(T.leave + .12, d - .12, { y: L.rest.y }, 'power2.inOut');
  to(T.leave + .12 + (d - .12) * .6, (d - .12) * .4, { squash: 0 }, 'power2.in');
  to(T.open, .08, { squash: .24, earLx: .3, earRx: .3, headPitch: .1, lookY: 0 }, 'power1.out');   // the legs take the landing
  to(T.open + .08, .24, { squash: 0, earLx: 0, earRx: 0, headPitch: 0 }, 'back.out(3)');
  to(T.open, T.end - T.open, { open: 1 }, 'power3.inOut');

  /* bake: poses at a fixed rate, and ear springs driven by how the head actually accelerates */
  const n = Math.ceil(T.end * BAKE_HZ) + 1;
  const poses: Pose[] = [];
  for (let i = 0; i < n; i++) { tl.time(Math.min(T.end, i / BAKE_HZ), false); poses.push({ ...p }); }
  tl.kill();

  const springs: EarSpring[] = [];
  const state = { lz: 0, vlz: 0, lx: 0, vlx: 0, rz: 0, vrz: 0, rx: 0, vrx: 0 };
  const dt = 1 / BAKE_HZ;
  const headAt = (i: number) => {
    const q = poses[Math.max(0, Math.min(n - 1, i))];
    return { x: q.x / q.unit + q.headYaw * .25 - q.lean * .8, y: -q.y / q.unit + q.squash * -.6 - q.headPitch * .2 };
  };
  const step = (a: 'lz' | 'lx' | 'rz' | 'rx', force: number, k: number, c: number) => {
    const v = `v${a}` as const;
    state[v] += (-k * state[a] - c * state[v] + force) * dt;
    state[a] = Math.max(-.6, Math.min(.6, state[a] + state[v] * dt));
  };
  const clamp = (v: number) => Math.max(-140, Math.min(140, v));
  for (let i = 0; i < n; i++) {
    const a = headAt(i - 2), b = headAt(i), c = headAt(i + 2), h = (2 * dt) ** 2;
    // a teleport while hidden is not an acceleration
    const jumpCut = Math.abs(c.x - b.x) > .6 || Math.abs(b.x - a.x) > .6;
    const ax = jumpCut ? 0 : clamp((c.x - 2 * b.x + a.x) / h), ay = jumpCut ? 0 : clamp((c.y - 2 * b.y + a.y) / h);
    step('lz', ax * 1.1 - ay * .25, 300, 13); step('lx', -ay * .9, 250, 11);
    step('rz', ax * 1.1 + ay * .25, 250, 11); step('rx', -ay * .9, 300, 13);
    springs.push({ lz: state.lz, lx: state.lx, rz: state.rz, rx: state.rx });
  }

  const at = (t: number) => Math.max(0, Math.min(n - 1, Math.round(t * BAKE_HZ)));
  return { sample: (t: number) => ({ pose: poses[at(t)], spring: springs[at(t)] }), dotR };
}
export type Animator = ReturnType<typeof createAnimator>;
