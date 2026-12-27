export const STATES = ['IDLE', 'OBSERVING', 'CURIOUS', 'PLAYFUL', 'EXCITED', 'SLEEPY', 'SLEEPING', 'WAKING', 'SURPRISED', 'CONFUSED', 'PROUD', 'SALUTING', 'HIDING', 'PEEKING', 'HOLDING_ON', 'JUMPING', 'LANDING', 'WAVING', 'CARRYING_ENVELOPE', 'PLAYING_BADMINTON', 'RETURNING_HOME', 'DISABLED'] as const;
export type State = (typeof STATES)[number];

export type Prop = 'apron' | 'comb' | 'glasses' | 'book' | 'box' | 'helmet' | 'diagram' | 'scan' | 'racket' | 'headband' | 'envelope' | 'wrench' | 'airplane' | 'carrot' | 'zzz' | 'puff';

/** What a clip may move, in model units and radians. One writer per frame: the controller. */
export type Channels = {
  lift: number; sit: number; yaw: number; lean: number; squash: number;
  headYaw: number; headPitch: number; headRoll: number;
  earLx: number; earLz: number; earLb: number; earRx: number; earRz: number; earRb: number;
  lookX: number; lookY: number; eyeOpen: number; eyeSize: number; slant: number; happy: number; closed: number; cheeks: number; wink: number;
  /** paws: x from the centre line, y above the feet, and how strongly to reach there */
  hlx: number; hly: number; hlw: number; hrx: number; hry: number; hrw: number; hz: number;
};
export type Frame = Partial<Channels> & { props?: Prop[] };
export type Variant = 'head' | 'earL' | 'earR' | 'nose' | 'tail' | 'yawn' | 'squint' | 'relax' | 'nod' | 'point' | 'concern' | 'airplane' | 'carrot' | 'dance' | 'bounce' | 'greet'
  | 'portrait' | 'hook' | 'medi' | 'chainos' | 'attendx' | 'industry' | 'tech' | 'badminton' | 'name' | 'offer' | 'lost' | undefined;
export type ClipInput = { t: number; variant: Variant; dir: number };
export type Clip = (i: ClipInput) => Frame;
