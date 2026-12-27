import type { Clip } from '../types';
import { hands, pulse } from './base';

export const idle: Clip = ({ t }) => ({ squash: Math.sin(t * 1.9) * .012 });
export const observing: Clip = ({ t, dir }) => ({ headYaw: dir * .42 * pulse(t, 0, 2.4), lookX: dir * pulse(t, 0, 2.2), headRoll: dir * -.16 * pulse(t, .5, 1.6), earRz: -.3 });

export const sleepy: Clip = ({ t, variant }) => {
  if (variant === 'yawn') {
    const a = pulse(t, 0, 2.4);
    return { ...hands(-.62, .5 + a * .72, .62, .5 + a * .72, .15), squash: -.05 * a, headPitch: -.22 * a, eyeOpen: 1 - a * .92, earLx: -.5 * a, earRx: -.5 * a };
  }
  const nod = Math.sin(t * .9) * .05;
  return { sit: 1, eyeOpen: .34, headPitch: .12 + nod, earLx: -.35, earRx: -.35, earLz: .42, earRz: -.42 };
};
export const sleeping: Clip = ({ t }) => ({
  sit: 1.25, closed: 1, headPitch: .3, headRoll: .2, yaw: -.3, earLx: -1.05, earRx: -1.15, earLz: .5, earRz: -.5,
  squash: .07 + Math.sin(t * 1.3) * .025, ...hands(-.14, .12, .14, .12, .34), props: t % 7 < 2.4 ? ['zzz'] : [],
});
export const waking: Clip = ({ t }) => {
  if (t < .8) return { sit: 1, wink: 1, eyeOpen: .7, headRoll: .12 };
  if (t < 1.5) return { sit: .6, eyeOpen: 1.2, eyeSize: 1.2, earLx: .1, earRx: .1, earLz: .05, earRz: -.05 };
  return sleepy({ t: t - 1.5, variant: 'yawn', dir: 1 });
};
