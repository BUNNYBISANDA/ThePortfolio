/** Everything that can move, as flat numbers. Screen px for positions, radians for angles. */
export const basePose = {
  x: 0, y: 0, unit: 1, clip: 9999,
  yaw: -.16, lean: 0, squash: 0,
  headYaw: 0, headPitch: 0, headRoll: 0,
  earLz: .14, earLx: 0, earLb: 0, earRz: -.14, earRx: 0, earRb: 0,
  lookX: 0, lookY: 0, eyeOpen: 1, eyeSize: 1, slant: 0, happy: 0, closed: 0, cheeks: 0, wink: 0,
  hlx: 0, hly: 0, hlw: 0, hrx: 0, hry: 0, hrw: 0, hz: .17,
  w1: 0, w2: 0, jolt: 0,       // vertical offsets of the two words
  dx: 0, dy: 0, dot: 0, dsize: 1,  // the signature sphere: position and visibility
  dotSet: 0,                   // 1 once the sphere has become the period
  move: 0,                     // 0 intro composition → 1 hero layout
  open: 0,                     // backdrop opening
  shadow: 0,
};
export type Pose = typeof basePose;
export type EarSpring = { lz: number; lx: number; rz: number; rx: number };
