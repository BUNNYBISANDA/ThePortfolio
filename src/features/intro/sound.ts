/** Original synthesised cues. Silent until a visitor switches sound on. */
let ctx: AudioContext | null = null;
let on = false;

export function setSound(value: boolean) {
  on = value;
  if (on) { ctx ??= new AudioContext(); void ctx.resume(); }
}

function tone(type: OscillatorType, from: number, to: number, dur: number, gain: number, delay = 0) {
  const a = ctx!, t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + .006);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + .02);
}

export function playCue(kind: 'click' | 'servo' | 'tap' | 'lift' | 'thud' | 'dot') {
  if (!on || !ctx) return;
  if (kind === 'click') tone('square', 2600, 1800, .025, .025);
  if (kind === 'servo') tone('sawtooth', 380, 620, .13, .012);
  if (kind === 'tap') tone('sine', 1150, 700, .06, .06);
  if (kind === 'lift') { tone('triangle', 90, 210, .55, .05); tone('sawtooth', 180, 330, .5, .008); }
  if (kind === 'thud') tone('sine', 170, 55, .17, .14);
  if (kind === 'dot') { tone('sine', 880, 880, .28, .07); tone('sine', 1318.5, 1318.5, .34, .045, .025); }
}
