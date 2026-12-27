// Behaviour rules and physics, exercised directly: no browser needed.
import { test, expect } from '@playwright/test';
import { createBun } from '../src/features/bun/behavior/behaviorController';
import { createMachine, MACHINE } from '../src/features/bun/behavior/stateMachine';
import { aim, airFor, createShuttle, predict, stepShuttle } from '../src/features/bun/physics/shuttlecock';
import { createGame } from '../src/features/bun/game/GameController';
import { STATES } from '../src/features/bun/types';

function run(bun: ReturnType<typeof createBun>, from: number, seconds: number, dt = 1 / 30) {
  let out = bun.update(from, dt, null, 0);
  for (let t = from + dt; t <= from + seconds; t += dt) out = bun.update(t, dt, null, 0);
  return out;
}

test('every state is fully defined and leads somewhere real', () => {
  for (const s of STATES) {
    expect(MACHINE[s], s).toBeTruthy();
    expect(STATES).toContain(MACHINE[s].next);
    expect(MACHINE[s].priority).toBeGreaterThan(0);
  }
});

test('priority, interruption and cooldown are respected', () => {
  const m = createMachine();
  expect(m.request('SALUTING', 1)).toBe(true);
  expect(m.request('CURIOUS', 1.5), 'a section reaction cannot cut a salute').toBe(false);
  expect(m.request('PROUD', 1.6), 'nor can an equal event while the salute is uninterruptible').toBe(false);
  m.tick(4);
  expect(m.state).toBe('IDLE');
  expect(m.request('SALUTING', 4.5), 'cooling down').toBe(false);
  expect(m.request('SALUTING', 7)).toBe(true);
});

test('left alone, BUN yawns, sits, sleeps; a visitor wakes it once', () => {
  const bun = createBun(1);
  run(bun, 0, 1);
  bun.activity();
  run(bun, 1, 30.5);
  expect([bun.state, bun.variant]).toEqual(['SLEEPY', 'yawn']);
  run(bun, 32, 32);
  expect(bun.state).toBe('SLEEPY');
  run(bun, 64, 30);
  expect(bun.state).toBe('SLEEPING');
  run(bun, 94, 5);
  bun.activity();
  expect(bun.state).toBe('WAKING');
  run(bun, 99, 4);
  expect(bun.state).toBe('IDLE');
});

test('clicks: pat, three quick, and too many', () => {
  const bun = createBun(2);
  run(bun, 0, .5);
  bun.click('head');
  expect(bun.state).toBe('PROUD');
  run(bun, .5, .3); bun.click('head'); run(bun, .8, .3); bun.click('head');
  expect(bun.state).toBe('EXCITED');
  for (let i = 0; i < 3; i++) { run(bun, 1.2 + i * .4, .4); bun.click('head'); }
  expect(bun.state).toBe('HIDING');
  run(bun, 2.6, 2.5);
  expect(bun.state).toBe('PEEKING');
});

test('the same seed behaves the same way, at any frame rate', () => {
  const a = createBun(9), b = createBun(9);
  const x = run(a, 0, 4, 1 / 30), y = run(b, 0, 4, 1 / 120);
  expect(Math.abs(x.pose.squash - y.pose.squash)).toBeLessThan(.02);
});

test('a shuttlecock slows fast, falls at terminal speed and leads with its cork', () => {
  const air = airFor(500), s = createShuttle(0, 0);
  Object.assign(s, { vx: 1500, vy: -200, angle: Math.PI });
  stepShuttle(s, air, .25);
  expect(s.vx).toBeLessThan(750);
  stepShuttle(s, air, 3);
  expect(Math.abs(s.vy - air.terminal)).toBeLessThan(air.terminal * .05);
  const off = s.angle - Math.PI / 2;
  expect(Math.abs(Math.atan2(Math.sin(off), Math.cos(off))), 'cork points the way it is falling').toBeLessThan(.15);
});

test('aimed shots arrive where intended, and independent of step size', () => {
  const air = airFor(500), from = { x: 200, y: 300 };
  for (const target of [600, 700, 80]) {
    const v = aim(from, target, 300, 180, air);
    expect(Math.abs(predict({ ...createShuttle(from.x, from.y), ...v }, air, 300).x - target)).toBeLessThan(6);
  }
});

test('a rally can be played: well-timed swings score, and BUN returns them', () => {
  const g = createGame(900, 500, 'play', () => {});
  for (let i = 0; i < 60 * 60 && g.rally < 8 && g.mode === 'play'; i++) {
    const s = g.shuttle;
    if (s.x < g.court.net && s.vy > 0) {
      g.move(s.x, Math.min(s.y + 10, g.court.strike));
      if (Math.hypot(s.x - g.racket.x, s.y - g.racket.y) < g.court.reach) g.swing();
    }
    g.update(1 / 60);
  }
  expect(g.rally).toBeGreaterThanOrEqual(3);
});

test('doing nothing loses the point, and the performance ends by asking', () => {
  const g = createGame(900, 500, 'play', () => {});
  for (let i = 0; i < 60 * 8; i++) g.update(1 / 60);
  expect(g.mode).toBe('over');
  for (const [w, h] of [[900, 500], [360, 420]]) {
    const g2 = createGame(w, h, 'show', () => {});
    let swings = 0, swinging = false, s = 0;
    for (; g2.mode === 'show' && s < 14; s += 1 / 60) { g2.update(1 / 60); if (!!g2.bun.swing !== swinging) { swinging = !!g2.bun.swing; if (swinging) swings++; } }
    expect(swings, `${w}px: forehands, backhand, smash and the miss`).toBeGreaterThanOrEqual(5);
  }
  const show = createGame(900, 500, 'show', () => {});
  let t = 0;
  while (show.mode === 'show' && t < 14) { show.update(1 / 60); t += 1 / 60; }
  expect(show.mode).toBe('ask');
  expect(t).toBeGreaterThan(4);
});
