import { REST } from '../animation/base';
import { createEarSpring } from '../physics/earSpring';
import type { Channels, Prop, State, Variant } from '../types';
import { personality } from './personality';
import { clipFor, createMachine, MACHINE, PRIORITY } from './stateMachine';

export type Zone = 'head' | 'earL' | 'earR' | 'nose' | 'tail';
export type Pointer = { dx: number; dy: number } | null;

const SLEEPY_AT = 60, SLEEP_AT = 90, YAWN_AT = 30;

/** The one place that decides what BUN does. Time is passed in, so it can be tested without a browser. */
export function createBun(seed?: number) {
  const machine = createMachine(), rng = personality(seed), ears = createEarSpring();
  const pose: Channels = { ...REST };
  let now = 0, lastActive = 0, clicks: number[] = [], yawned = false, dir = 1, ambient: { state: State; variant?: Variant } | null = null;
  const timers = { blink: rng.between(3, 8), twitch: rng.between(10, 25), observe: rng.between(20, 40) };
  let blinkAt = -1;

  const request = (s: State, v?: Variant, d?: number) => {
    const ok = machine.request(s, now, v);
    if (ok && d !== undefined) dir = d;
    return ok;
  };
  const asleep = () => machine.state === 'SLEEPING' || machine.state === 'SLEEPY';

  return {
    get state() { return machine.state; },
    get variant() { return machine.variant; },
    request,
    release: (from?: State) => machine.release(now, from),
    /** a posture to fall back to while the visitor is in a section (the envelope) */
    setAmbient(a: typeof ambient) {
      ambient = a;
      if (!a && machine.state === 'CARRYING_ENVELOPE') machine.release(now);
    },
    /** the visitor did something */
    activity() {
      lastActive = now; yawned = false;
      if (!asleep()) return;
      // wake with ceremony only after a real nap; otherwise simply get up
      if (machine.state !== 'SLEEPING' || machine.age(now) < 3 || !machine.request('WAKING', now)) machine.release(now);
    },
    sleep() { machine.release(now); lastActive = now - SLEEP_AT; yawned = true; request('SLEEPING'); },
    reset() { machine.release(now); ambient = null; clicks = []; lastActive = now; yawned = false; },
    click(zone: Zone) {
      lastActive = now;
      if (asleep()) { this.activity(); return; }
      clicks = [...clicks.filter((t) => now - t < 4), now];
      if (clicks.length >= 6) { clicks = []; request('HIDING'); return; }
      if (clicks.filter((t) => now - t < 1.2).length === 3) { request('EXCITED'); return; }
      // a finished or interruptible reaction of the same tier is fair game; a new tap restarts it
      if (zone === 'head') { if (machine.state !== 'PROUD') { machine.release(now); request('PROUD', 'head'); } }
      else if (zone === 'nose') { machine.release(now); request('SURPRISED', 'nose'); }
      else { if (MACHINE[machine.state].interruptible) machine.release(now); request(zone === 'tail' ? 'CONFUSED' : 'CURIOUS', zone); }
    },
    update(at: number, dt: number, pointer: Pointer, scrollDir: number) {
      now = at;
      machine.tick(now);
      const quiet = now - lastActive;
      const calm = MACHINE[machine.state].priority <= PRIORITY.cursor;

      // nothing happening: settle into the section's posture, then yawn, sit, sleep
      if (machine.state === 'IDLE' && ambient) request(ambient.state, ambient.variant);
      if (machine.state !== 'SLEEPING' && quiet >= SLEEP_AT && calm) request('SLEEPING');
      else if (quiet >= SLEEPY_AT && (machine.state === 'IDLE' || machine.state === 'OBSERVING')) request('SLEEPY');
      else if (quiet >= YAWN_AT && !yawned && machine.state === 'IDLE') { yawned = true; request('SLEEPY', 'yawn'); }
      if (machine.state === 'SLEEPY' && machine.variant === 'yawn' && machine.age(now) > 2.4) machine.release(now);

      if ((timers.observe -= dt) <= 0) {
        timers.observe = rng.between(20, 40);
        if (machine.state === 'IDLE') request('OBSERVING', undefined, rng.sign());
      }
      if ((timers.twitch -= dt) <= 0) {
        timers.twitch = rng.between(10, 25);
        if (calm) ears.kick(rng.sign() < 0 ? 'l' : 'r', 5);
      }
      if ((timers.blink -= dt) <= 0) { timers.blink = rng.between(3, 8); blinkAt = now; }

      const frame = clipFor(machine.state, machine.variant)({ t: machine.age(now), variant: machine.variant, dir: machine.state === 'HOLDING_ON' ? scrollDir || 1 : dir });
      const target: Channels = { ...REST, ...frame };

      // cursor awareness layers on top of rest only: eyes first, then head, then an ear, then a lean
      let eyeBoost = 0;
      if (pointer && calm && !asleep()) {
        const d = Math.hypot(pointer.dx, pointer.dy) || 1, ux = pointer.dx / d, uy = pointer.dy / d;
        if (d < 300) { target.lookX = ux; target.lookY = -uy; eyeBoost = 6; }
        if (d < 180) { target.headYaw += ux * .38; target.headPitch += uy * .2; }
        if (d < 90) { target.earRz = -.02; target.earRx = .14; target.earLz = .3; }
        if (d < 40) { target.headRoll = ux * -.22; target.headPitch += .14; target.lean = ux * -.05; }
      }
      // medium scrolling: lean against the movement
      if (scrollDir && calm && !asleep()) { target.lean += scrollDir * .05; target.headPitch -= scrollDir * .12; target.earLx += scrollDir * .35; target.earRx += scrollDir * .35; }

      const rate = MACHINE[machine.state].blend;
      for (const key of Object.keys(REST) as (keyof Channels)[]) {
        // paw targets arrive immediately while the paw is still at rest, so arms never sweep from a stale point
        if (/^h[lr][xy]$/.test(key) && pose[key[1] === 'l' ? 'hlw' : 'hrw'] < .05) { pose[key] = target[key]; continue; }
        const speed = key === 'lookX' || key === 'lookY' ? rate + 8 + eyeBoost : rate;
        pose[key] += (target[key] - pose[key]) * (1 - Math.exp(-speed * dt));
      }
      const blink = now - blinkAt < .13 ? .1 : 1;
      const spring = ears.step(pose.headYaw * .25 - pose.lean * .8, pose.lift - pose.sit * .1 - pose.squash * .6, dt);
      return { pose: { ...pose, eyeOpen: pose.eyeOpen * blink }, spring, props: (frame.props ?? []) as Prop[] };
    },
  };
}
export type Bun = ReturnType<typeof createBun>;
