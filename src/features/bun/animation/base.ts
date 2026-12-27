import type { Channels } from '../types';

export const REST: Channels = {
  lift: 0, sit: 0, yaw: -.12, lean: 0, squash: 0, headYaw: 0, headPitch: 0, headRoll: 0,
  earLx: 0, earLz: .14, earLb: 0, earRx: 0, earRz: -.14, earRb: 0,
  lookX: 0, lookY: 0, eyeOpen: 1, eyeSize: 1, slant: 0, happy: 0, closed: 0, cheeks: 0, wink: 0,
  hlx: -.3, hly: .25, hlw: 0, hrx: .3, hry: .25, hrw: 0, hz: .2,
};
export const hands = (lx: number, ly: number, rx: number, ry: number, z = .3) => ({ hlx: lx, hly: ly, hlw: 1, hrx: rx, hry: ry, hrw: 1, hz: z });
export const pulse = (t: number, at: number, dur: number) => (t > at && t < at + dur ? Math.sin(((t - at) / dur) * Math.PI) : 0);
