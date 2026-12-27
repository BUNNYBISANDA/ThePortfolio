// Records the intro as video and exports the character as GLB. Usage: node scripts/intro-assets.mjs <base>
import { chromium } from '@playwright/test';
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
const base = process.argv[2] ?? 'http://localhost:3000';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist'] });
mkdirSync('docs/intro', { recursive: true });
for (const [name, width, height] of [['desktop', 1280, 720], ['mobile', 390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height }, recordVideo: { dir: 'docs/intro/tmp', size: { width, height } } });
  const page = await context.newPage();
  await page.goto(base);
  await page.waitForFunction(() => !document.querySelector('.intro'), null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  const video = page.video();
  await context.close();
  renameSync(await video.path(), `docs/intro/intro-${name}.webm`);
}
rmSync('docs/intro/tmp', { recursive: true, force: true });
const page = await browser.newPage();
await page.goto(`${base}/?intro=debug`);
await page.waitForFunction(() => window.__intro, null, { timeout: 15000 });
mkdirSync('public/identity', { recursive: true });
writeFileSync('public/identity/bun.glb', Buffer.from(await page.evaluate(() => window.__intro.exportGLB())));
// frame pacing over one real play-through
await page.goto(`${base}/?intro=1`);
const fps = await page.evaluate(() => new Promise((done) => {
  const gaps = []; let last = 0;
  const tick = (t) => { if (last && document.querySelector('.intro-canvas')) gaps.push(t - last); last = t;
    if (document.querySelector('.intro') && performance.now() < 20000) requestAnimationFrame(tick);
    else { gaps.sort((a, b) => a - b); done({ frames: gaps.length, medianMs: gaps[gaps.length >> 1], p95Ms: gaps[Math.floor(gaps.length * .95)], worstMs: gaps.at(-1) }); } };
  requestAnimationFrame(tick);
}));
console.log('frame pacing', fps);
await browser.close();
