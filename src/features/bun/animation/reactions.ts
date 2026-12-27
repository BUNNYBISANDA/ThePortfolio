import type { Clip } from '../types';
import { hands, pulse } from './base';

export const curious: Clip = ({ t, variant, dir }) => {
  switch (variant) {
    case 'earL': return { earLx: -1.2 * pulse(t, 0, .9), earLb: 1.1 * pulse(t, 0, .9), lookX: -1, lookY: .8, headRoll: .18, headYaw: -.2 };
    case 'earR': return { earRx: -1.2 * pulse(t, 0, .9), earRb: -1.1 * pulse(t, 0, .9), lookX: 1, lookY: .8, headRoll: -.18, headYaw: .2 };
    case 'portrait': return { headRoll: .26 * pulse(t, .3, 2.2), lookY: -1, headPitch: .22, earRz: -.45 };
    case 'tech': return { lookX: ((t % 1.2) / 1.2) * 2 - 1, headYaw: (((t % 1.2) / 1.2) * 2 - 1) * .2, lookY: -.8, headPitch: .2 };
    case 'name': return { lookX: -1, headYaw: -.45, headPitch: .12, lookY: -.5, earLx: .12 };
    case 'medi': return { props: ['glasses', 'book'], ...hands(-.2, .3, .2, .3, .5), lookY: -1, headPitch: .24 };
    case 'attendx': return { props: ['scan'], eyeOpen: .55, eyeSize: 1.1 };
    case 'industry': return { props: ['helmet', 'diagram'], lookX: .8, lookY: -.7, headYaw: .3, headPitch: .14 };
    case 'chainos': {
      const down = t > 1.6;
      return { props: ['box'], ...(down ? hands(-.26, .14, .26, .14, .5) : hands(-.24, .42, .24, .42, .52)), squash: down && t < 2.4 ? .16 : 0, lookY: -1 };
    }
    case 'point': return { hrx: .78 * dir, hry: .5, hrw: 1, hlx: .78 * dir, hly: .5, hlw: dir < 0 ? 1 : 0, ...(dir < 0 ? { hrw: 0 } : {}), lookX: dir, headYaw: dir * .35, lean: -dir * .06 };
    case 'concern': return { slant: -.7, headRoll: .2, lookY: -1, headPitch: .26, hrx: .5, hry: .08, hrw: 1, earLx: -.7, earRx: -.7 };
    default: return { earRz: -.42, earRb: -.3, headRoll: .14 };
  }
};
export const surprised: Clip = ({ t, variant }) => {
  if (variant === 'nose') return t < .34 ? { eyeOpen: .5, headPitch: -.2, earLx: .2, earRx: .2 } : { squash: .24 * pulse(t, .34, .3), headPitch: .34 * pulse(t, .34, .4), closed: 1, props: ['puff'] };
  if (variant === 'squint') return { eyeOpen: .28, slant: .4, hrx: .16, hry: 1.02, hrw: 1, hz: .5, headPitch: .12 };
  return { eyeSize: 1.35, eyeOpen: 1.15, earLx: .15, earRx: .15, earLz: .04, earRz: -.04, squash: -.04 };
};
export const proud: Clip = ({ t, variant }) => {
  if (variant === 'head') return { closed: 1, cheeks: 1, squash: .1 * pulse(t, 0, .5), headPitch: .18 * pulse(t, 0, .6), earLx: -.7 * pulse(t, 0, .45), earRx: -.7 * pulse(t, .05, .45) };
  if (variant === 'nod') return { happy: 1, headPitch: .34 * (pulse(t, 0, .45) + pulse(t, .5, .45)) };
  if (variant === 'relax') return { happy: t > .4 && t < 1.2 ? 1 : 0, eyeSize: 1.12 };
  if (variant === 'carrot') return { happy: 1, props: ['carrot'], ...hands(-.16, .42, .16, .42, .48), headRoll: Math.sin(t * 9) * .08 };
  return { happy: 1, headPitch: -.14, headRoll: .1, squash: -.03 };
};
export const confused: Clip = ({ t, variant }) => {
  if (variant === 'tail') return t < 1.5 ? { yaw: 2.5, headYaw: -1.1, lookX: -1, headRoll: .2 } : { headRoll: -.2, earRz: -.6 };
  if (variant === 'lost') return { props: ['wrench'], sit: .8, hrx: .4, hry: .3, hrw: 1, hz: .45, headRoll: Math.sin(t * .8) * .24, earRz: -.7, earRb: -.6, lookX: Math.sin(t * .55) };
  return { headRoll: .26, earRz: -.75, earRb: -.5, slant: -.3, lookY: .5 };
};
export const playful: Clip = ({ t, variant }) => {
  if (variant === 'dance') {
    const beat = t * Math.PI * 2.4, s = Math.sin(beat);
    return { lift: Math.abs(s) * .14, lean: s * .2, headRoll: -s * .22, yaw: Math.sin(beat / 2) * .5, happy: 1, ...hands(-.56, .5 + s * .3, .56, .5 - s * .3, .2) };
  }
  if (variant === 'hook') return { props: ['apron', 'comb'], hrx: .34, hry: .7 + Math.sin(t * 8) * .08, hrw: 1, hz: .5, lookY: 1, headRoll: .14 };
  if (variant === 'badminton') return { props: ['racket'], earLx: .12, earRx: .12, earLz: .05, earRz: -.05, eyeSize: 1.25, lift: Math.abs(Math.sin(t * 7)) * .1 * (t < 1.3 ? 1 : 0), hrx: .5, hry: .5, hrw: 1 };
  return { happy: 1, lift: .1 * pulse(t, 0, .4) };
};
export const excited: Clip = ({ t }) => ({
  lift: .5 * pulse(t, .14, .5), squash: .22 * pulse(t, 0, .18) + .2 * pulse(t, .62, .2) - .06 * pulse(t, .14, .3), happy: 1,
  ...hands(-.55, .95, .55, .95, .15), hlw: pulse(t, .1, .9), hrw: pulse(t, .1, .9),
});
export const saluting: Clip = () => ({ hrx: .36, hry: .92, hrw: 1, hz: .42, headPitch: -.06, squash: -.05, yaw: 0, earLx: .08, earRx: .08, earLz: .06, earRz: -.06, slant: .2 });
export const waving: Clip = ({ t, variant }) => ({
  hrx: .66 + Math.sin(t * 11) * .14, hry: .92, hrw: 1, hz: .24, headRoll: -.12, happy: t > .5 ? 1 : 0, lift: variant === 'greet' ? .12 * pulse(t, 0, .4) : 0,
});
export const hiding: Clip = () => ({ lift: -.42, squash: .16, ...hands(-.26, .92, .26, .92, .48), closed: 1, earLx: -1.35, earRx: -1.35 });
export const peeking: Clip = ({ t }) => ({ lift: t < 1 ? -.3 : 0, hlx: -.3, hly: .7, hlw: t < 1 ? 1 : 0, lookX: Math.sin(t * 4), eyeSize: 1.15, earLx: -.5 });
export const holdingOn: Clip = ({ dir }) => ({
  sit: .9, squash: .14, ...hands(-.44, -.02, .44, -.02, .28), lean: dir * .12, headPitch: -dir * .26, eyeSize: 1.3, eyeOpen: 1.1,
  earLx: dir * 1.1, earRx: dir * 1.15, earLb: .3, earRb: -.3,
});
export const jumping: Clip = ({ t }) => ({ lift: .55 * pulse(t, .1, .46), squash: .24 * pulse(t, 0, .14) - .08 * pulse(t, .1, .3), earLx: -.5 * pulse(t, .1, .46), earRx: -.5 * pulse(t, .1, .46) });
export const landing: Clip = ({ t }) => ({ squash: .24 * pulse(t, 0, .34), earLx: -.4 * pulse(t, 0, .5), earRx: -.45 * pulse(t, .04, .5), eyeOpen: t > .7 && t < .82 ? .08 : 1, lookX: 0 });
export const returningHome: Clip = ({ t }) => ({ happy: 1, lift: .3 * pulse(t, 0, .35) + .2 * pulse(t, .45, .3), lean: -.1 });
export const envelope: Clip = ({ t, variant }) => {
  const reach = variant === 'offer' ? .22 : 0;
  return { props: ['envelope'], ...hands(-.22, .34 + reach, .22, .34 + reach, .46 + reach), headPitch: variant === 'offer' ? -.12 : .06, happy: variant === 'offer' ? 1 : 0, squash: Math.sin(t * 1.9) * .012 };
};
export const airplane: Clip = ({ t }) => ({ props: ['airplane'], lookX: Math.min(1, t), lookY: Math.min(1, t * .8), headYaw: Math.min(.5, t * .5), headPitch: -.2, ...(t > 1.1 ? waving({ t, variant: undefined, dir: 1 }) : {}) });
