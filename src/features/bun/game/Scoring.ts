export type Milestone = { at: number; mood: 'impressed' | 'compete' | 'smash' | 'trophy'; line?: string };
export const MILESTONES: Milestone[] = [
  { at: 5, mood: 'impressed' }, { at: 10, mood: 'compete' }, { at: 20, mood: 'smash' }, { at: 30, mood: 'trophy', line: 'Okay, you can play.' },
];
export const milestone = (rally: number) => MILESTONES.find((m) => m.at === rally);
/** 0..1 over the first thirty returns: faster, deeper shots. */
export const difficulty = (rally: number) => Math.min(1, rally / 30);
/** BUN is good, not perfect. */
export const bunMissChance = (rally: number) => (rally < 3 ? 0 : .07);
