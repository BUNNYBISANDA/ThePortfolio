import { basePose, type Pose } from '@/features/intro/pose';
import type { Channels } from '../types';

/** Model-space channels → the intro rig's pose, for a character standing with its feet at (x, y). */
export function toPose(c: Channels, x: number, y: number, unit: number): Pose {
  return {
    ...basePose, ...c, x, y: y - (c.lift - c.sit * .09) * unit, unit,
    hlx: x + c.hlx * unit, hly: y - (c.hly + c.lift) * unit, hrx: x + c.hrx * unit, hry: y - (c.hry + c.lift) * unit,
  };
}
