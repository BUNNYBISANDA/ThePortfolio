/** Every timing in the intro, in seconds. Edit here; the animator derives the rest. */
export const T = {
  discover: .45,   // head rises, looks around
  hide: .98,
  lift1: 1.16,     // BISANDA
  lift2: 2.15,     // JAYATHILAKA
  slip: 2.55,
  jump: 3.05,
  duck: 3.45,
  carry: 3.62,     // back with the dot
  throw: 3.98,
  dotLands: 4.36,  // one bounce, then locks at dotLock
  dotLock: 4.52,
  proud: 4.55,
  leave: 5.15,     // hand-over to the site
  open: 5.8,       // the backdrop opens
  end: 6.25,
} as const;

export const SPEED = 1;
export const BAKE_HZ = 120;

export const CUES: [number, 'click' | 'servo' | 'tap' | 'lift' | 'thud' | 'dot'][] = [
  [.08, 'click'], [.27, 'click'], [.5, 'servo'], [.66, 'tap'], [T.hide, 'servo'],
  [T.lift1, 'lift'], [1.82, 'tap'], [T.lift2, 'lift'], [T.slip, 'click'], [2.93, 'tap'],
  [3.33, 'thud'], [T.duck, 'servo'], [T.throw, 'servo'], [T.dotLands, 'dot'], [T.dotLock, 'dot'], [4.92, 'click'],
];
