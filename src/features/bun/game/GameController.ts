import { hands, pulse, REST } from '../animation/base';
import { aim, airFor, createShuttle, predict, racketHits, stepShuttle } from '../physics/shuttlecock';
import { personality } from '../behavior/personality';
import type { Channels, Prop } from '../types';
import { bunMissChance, difficulty, milestone } from './Scoring';

export type Mode = 'show' | 'ask' | 'play' | 'over';
type Swing = { t: number; back: boolean };
export type Snapshot = { mode: Mode; rally: number; line: string };

const SWING = .26;
/** script for the hidden performance: what BUN does with each falling shuttle */
const ROUTINE = ['fore', 'back', 'fore', 'smash', 'miss'] as const;

/**
 * The whole court, in CSS pixels, with no rendering in it. The visitor is on the left, BUN on the right.
 * Also drives the automatic performance, with the same physics.
 */
export function createGame(w: number, h: number, start: 'show' | 'play', onChange: (s: Snapshot) => void, seed = 7) {
  const rng = personality(seed), air = airFor(h);
  const floor = h * .86, net = w / 2, netTop = floor - h * .27;
  const unit = Math.min(h * .2, w * .15, 110);
  const reach = unit * .48, strike = floor - unit * .95;
  const home = w * .76;
  const shuttle = createShuttle(start === 'show' ? home - unit * .5 : home, -30);
  const racket = { x: w * .24, y: strike, swing: null as Swing | null };
  const bun = { x: home, lift: 0, swing: null as Swing | null, mood: 0, moodName: '' as string, missNext: false, jump: -1 };
  let mode: Mode = start, rally = 0, line = '', time = 0, live = start === 'show', step = 0, serveIn = start === 'play' ? 1.1 : -1, poseFor = 0, lastHit: 'me' | 'bun' = 'bun';

  const emit = () => onChange({ mode, rally, line });
  const bunHead = (back: boolean) => ({ x: bun.x - unit * (back ? -.1 : .55), y: strike - bun.lift * unit });

  const serve = () => {
    Object.assign(shuttle, createShuttle(bun.x - unit * .6, strike), { angle: Math.PI });
    const v = aim(shuttle, w * .24, strike, h * .42, air);
    shuttle.vx = v.vx; shuttle.vy = v.vy;
    bun.swing = { t: 0, back: false };
    live = true; lastHit = 'bun';
  };

  const bunHit = () => {
    const d = difficulty(rally);
    if (mode === 'show') {
      const kind = ROUTINE[step++] ?? 'fore';
      if (kind === 'smash') {
        const v = aim(shuttle, w * .1, floor, h * .04, air);
        shuttle.vx = v.vx; shuttle.vy = Math.abs(v.vy) * .4;
        // a fresh one drops in for the finale
        setTimeoutLike(1.1, () => { Object.assign(shuttle, createShuttle(home - unit * .5, -20)); live = true; });
      } else {
        const v = aim(shuttle, home - unit * (kind === 'back' ? -.1 : .55), strike, h * (kind === 'fore' ? .3 : .24), air);
        shuttle.vx = v.vx; shuttle.vy = v.vy;
      }
      return;
    }
    const smash = bun.moodName === 'smash';
    const target = w * (.24 + rng.between(-.14, .16) * (.4 + d));
    const v = aim(shuttle, target, strike, h * (smash ? .2 : .46 - d * .16), air);
    shuttle.vx = v.vx; shuttle.vy = v.vy;
    if (smash) { bun.moodName = 'compete'; bun.jump = 0; }
    lastHit = 'bun';
    bun.missNext = rng.between(0, 1) < bunMissChance(rally);
  };

  const pending: { at: number; fn: () => void }[] = [];
  const setTimeoutLike = (secs: number, fn: () => void) => pending.push({ at: time + secs, fn });

  const end = (why: string) => {
    live = false; mode = 'over'; line = why; emit();
  };

  return {
    get mode() { return mode; },
    get rally() { return rally; },
    court: { w, h, floor, net, netTop, unit, strike, reach },
    shuttle, racket, bun,
    move(x: number, y: number) {
      racket.x = Math.max(unit * .4, Math.min(net - unit * .35, x));
      racket.y = Math.max(h * .12, Math.min(floor - unit * .2, y));
    },
    swing() { if (mode === 'play' && !racket.swing) racket.swing = { t: 0, back: shuttle.x < racket.x }; },
    play() {
      mode = 'play'; rally = 0; line = ''; live = false; serveIn = 1; bun.mood = 0; bun.moodName = ''; bun.x = home; racket.swing = null; pending.length = 0;
      Object.assign(shuttle, createShuttle(home, -30));
      emit();
    },
    update(dt: number): { pose: Channels; props: Prop[] } {
      time += dt;
      for (const p of [...pending]) if (time >= p.at) { pending.splice(pending.indexOf(p), 1); p.fn(); }
      if (serveIn > 0 && (serveIn -= dt) <= 0) serve();
      for (const who of [racket, bun]) if (who.swing && (who.swing.t += dt) > SWING) who.swing = null;
      if (bun.jump >= 0 && (bun.jump += dt) > .6) bun.jump = -1;
      bun.lift = bun.jump >= 0 ? Math.sin((bun.jump / .6) * Math.PI) * .7 : 0;
      bun.mood = Math.max(0, bun.mood - dt);

      if (live) {
        const before = shuttle.x;
        stepShuttle(shuttle, air, dt);
        // the net
        if ((before - net) * (shuttle.x - net) < 0 && shuttle.y > netTop) { shuttle.x = before; shuttle.vx *= -.15; }
        if (shuttle.y >= floor) {
          shuttle.y = floor; live = false;
          if (mode === 'play') end(shuttle.x > net ? 'BUN missed that one.' : 'It landed on your side.');
          else if (step >= ROUTINE.length) { bun.moodName = 'miss'; bun.mood = 1.2; poseFor = 2.6; }
        }
        if (mode === 'play' && (shuttle.x < -40 || shuttle.x > w + 40)) end('Out of court.');
      }

      // BUN: walk to where it will come down, then swing as it arrives
      const coming = live && shuttle.vy > -air.terminal && (mode === 'show' || shuttle.x > net * .9 || shuttle.vx > 0);
      const land = coming ? predict(shuttle, air, strike) : null;
      const kindNow = mode === 'show' ? ROUTINE[step] ?? 'miss' : 'fore';
      const goal = land && land.x > net ? land.x + unit * (kindNow === 'back' ? -.1 : .55) : home;
      const speed = unit * (3.4 + difficulty(rally) * 2.2);
      bun.x += Math.max(-speed * dt, Math.min(speed * dt, goal - bun.x));
      bun.x = Math.max(net + unit * .5, Math.min(w - unit * .5, bun.x));
      if (live && !bun.swing && shuttle.vy > 0) {
        const head = bunHead(kindNow === 'back');
        if (mode === 'show' && kindNow === 'smash' && bun.jump < 0 && land && land.t < .3) bun.jump = 0;
        const miss = mode === 'show' ? kindNow === 'miss' && step >= 4 : bun.missNext;
        if (miss && shuttle.y > strike - unit * .9 && shuttle.x > net) { bun.swing = { t: 0, back: false }; bun.missNext = false; if (mode === 'show') step = ROUTINE.length; else bun.x += unit * .1; setTimeoutLike(.2, () => { bun.moodName = 'miss'; bun.mood = 1; }); bun.lift = 0; }
        else if (!miss && shuttle.x > net && racketHits(shuttle, head, reach)) { bun.swing = { t: 0, back: kindNow === 'back' }; bunHit(); }
      }
      // the visitor
      if (mode === 'play' && live && racket.swing && lastHit === 'bun' && shuttle.x < net && racketHits(shuttle, racket, reach * 1.25)) {
        lastHit = 'me'; rally++;
        const d = difficulty(rally);
        const v = aim(shuttle, w * (.76 + rng.between(-.12, .14) * (.5 + d)), strike, Math.max(h * .12, (.44 - d * .14) * h), air);
        shuttle.vx = v.vx; shuttle.vy = v.vy;
        const m = milestone(rally);
        if (m) { bun.moodName = m.mood; bun.mood = m.mood === 'trophy' ? 6 : 1.6; line = m.line ?? ''; }
        emit();
      }

      if (poseFor > 0 && (poseFor -= dt) < 1.6) { bun.moodName = 'pose'; bun.mood = 2; if (poseFor <= 0) { mode = 'ask'; emit(); } }
      if (mode === 'show' && time > 11) { mode = 'ask'; emit(); }

      // ---- body language ----
      const s = bun.swing ? bun.swing.t / SWING : 0;
      const angle = bun.swing ? (bun.swing.back ? -1.4 + s * 2.8 : 1.9 - s * 3.3) : -.7;
      const shoulder = .26;
      const alert = mode === 'show' && time < 1.3;
      const pose: Channels = {
        ...REST, yaw: -.5, lift: bun.lift, lean: -pulse(s, 0, 1) * .14, lookX: Math.max(-1, Math.min(1, (shuttle.x - bun.x) / (unit * 3))), lookY: Math.max(-1, Math.min(1, (bun.x && strike - shuttle.y) / (h * .3))),
        headYaw: -.25, hrx: shoulder - Math.sin(angle) * .34, hry: .42 + Math.cos(angle) * .3, hrw: 1, hz: .42,
        squash: bun.jump >= 0 ? -.05 : Math.abs(goal - bun.x) > 4 ? Math.abs(Math.sin(time * 16)) * .07 : .02,
        earLx: bun.jump >= 0 ? -.6 : 0, earRx: bun.jump >= 0 ? -.6 : 0, slant: bun.moodName === 'compete' || bun.moodName === 'smash' ? .8 : 0,
      };
      if (alert) Object.assign(pose, { eyeSize: 1.35, earLx: .15, earRx: .15, headYaw: time < .9 ? Math.sin(time * 9) * .5 : 0, ...(time > .7 ? hands(-.3, .4, .42, .4, -.35) : {}) });
      if (bun.mood > 0 && bun.moodName === 'impressed') Object.assign(pose, { eyeSize: 1.35, earRz: -.6 });
      if (bun.mood > 0 && bun.moodName === 'miss') Object.assign(pose, { headRoll: .3, earRz: -1.2, slant: -.5, lookY: -1 });
      if (bun.mood > 0 && bun.moodName === 'pose') Object.assign(pose, { happy: 1, hlx: -.6, hly: .9, hlw: 1, hrx: .6, hry: 1, lift: Math.abs(Math.sin(time * 6)) * .14 });
      if (bun.mood > 0 && bun.moodName === 'trophy') Object.assign(pose, { happy: 1, hlx: -.2, hly: .5, hlw: 1 });

      const props: Prop[] = !alert || time > 1 ? ['headband'] : [];
      return { pose, props };
    },
    /** racket angles for drawing: 0 points up, positive tips toward the net on the left */
    racketAngle(who: 'me' | 'bun') {
      const sw = who === 'me' ? racket.swing : bun.swing;
      const s = sw ? sw.t / SWING : 0;
      if (who === 'bun') return sw ? (sw.back ? -1.4 + s * 2.8 : 1.9 - s * 3.3) : -.7;
      return sw ? .9 - s * 2.6 : -.25;
    },
  };
}
export type Game = ReturnType<typeof createGame>;
