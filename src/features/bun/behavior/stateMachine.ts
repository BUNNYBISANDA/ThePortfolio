import { airplane, confused, curious, envelope, excited, hiding, holdingOn, jumping, landing, peeking, playful, proud, returningHome, saluting, surprised, waving } from '../animation/reactions';
import { idle, observing, sleeping, sleepy, waking } from '../animation/idle';
import { STATES, type Clip, type State, type Variant } from '../types';

/** Higher wins. A request below the running state's tier waits until that state has finished. */
export const PRIORITY = { idle: 1, cursor: 2, section: 3, event: 4, direct: 5, transition: 6, game: 7, disabled: 8 } as const;

export type Definition = {
  clip: Clip;
  priority: number;
  /** seconds; 0 means it holds until something else replaces it */
  duration: number;
  cooldown: number;
  /** how quickly the pose travels in (1/s): the entry and exit blend */
  blend: number;
  /** may a request of the same priority cut it short? */
  interruptible: boolean;
  next: State;
};

const def = (clip: Clip, priority: number, duration: number, extra: Partial<Definition> = {}): Definition =>
  ({ clip, priority, duration, cooldown: 0, blend: 11, interruptible: true, next: 'IDLE', ...extra });

const P = PRIORITY;
export const MACHINE: Record<State, Definition> = {
  IDLE: def(idle, P.idle, 0, { blend: 8 }),
  OBSERVING: def(observing, P.idle, 2.6),
  CURIOUS: def(curious, P.section, 2.8),
  PLAYFUL: def(playful, P.section, 2.6, { blend: 14 }),
  EXCITED: def(excited, P.direct, 1.1, { cooldown: 2, blend: 22, interruptible: false }),
  SLEEPY: def(sleepy, P.idle, 0, { blend: 4 }),
  SLEEPING: def(sleeping, P.idle, 0, { blend: 2.5 }),
  WAKING: def(waking, P.event, 3.4, { cooldown: 12, blend: 7 }),
  SURPRISED: def(surprised, P.event, 1.2, { cooldown: .6, blend: 16 }),
  CONFUSED: def(confused, P.direct, 2.4, { cooldown: 1.5 }),
  PROUD: def(proud, P.event, 1.4, { blend: 16 }),
  SALUTING: def(saluting, P.event, 2, { cooldown: 2, interruptible: false, blend: 15 }),
  HIDING: def(hiding, P.direct, 2.4, { cooldown: 12, interruptible: false, next: 'PEEKING', blend: 15 }),
  PEEKING: def(peeking, P.direct, 1.8, { interruptible: false }),
  HOLDING_ON: def(holdingOn, P.event, 0, { blend: 18 }),
  JUMPING: def(jumping, P.event, .65, { next: 'LANDING', blend: 22 }),
  LANDING: def(landing, P.event, 1, { blend: 20 }),
  WAVING: def(waving, P.event, 2, { cooldown: 4, blend: 14 }),
  CARRYING_ENVELOPE: def(envelope, P.section, 0),
  PLAYING_BADMINTON: def(idle, P.game, 0),
  RETURNING_HOME: def(returningHome, P.event, 1, { blend: 18 }),
  DISABLED: def(idle, P.disabled, 0),
};
/** The airplane is a variant of waving, with its own clip. */
export const clipFor = (state: State, variant: Variant): Clip => (variant === 'airplane' ? airplane : MACHINE[state].clip);

export function createMachine() {
  let state: State = 'IDLE', variant: Variant, since = 0;
  const readyAt = new Map<State, number>(STATES.map((s) => [s, 0]));

  const enter = (next: State, now: number, v: Variant) => {
    readyAt.set(state, now + MACHINE[state].cooldown);
    state = next; variant = v; since = now;
  };
  return {
    get state() { return state; },
    get variant() { return variant; },
    age: (now: number) => now - since,
    /** ask for a state; returns whether it was accepted */
    request(next: State, now: number, v?: Variant) {
      const cur = MACHINE[state], want = MACHINE[next];
      const done = cur.duration > 0 && now - since >= cur.duration;
      if (now < readyAt.get(next)!) return false;
      if (!done && (want.priority < cur.priority || (want.priority === cur.priority && !cur.interruptible))) return false;
      enter(next, now, v);
      return true;
    },
    /** leave a held state, or force a return to rest */
    release(now: number, from?: State) { if (!from || from === state) enter('IDLE', now, undefined); },
    tick(now: number) {
      const d = MACHINE[state];
      if (d.duration > 0 && now - since >= d.duration) enter(d.next, now, undefined);
    },
  };
}
