// Records short clips of the companion. Usage: node scripts/bun-demo.mjs <base> [outDir]
import { chromium } from '@playwright/test';
import { mkdirSync, renameSync, rmSync } from 'node:fs';
const [base, out = 'docs/companion'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist'] });

async function record(name, size, script, intro = false) {
  const ctx = await browser.newContext({ viewport: size, recordVideo: { dir: `${out}/tmp`, size } });
  if (!intro) await ctx.addInitScript(() => localStorage.setItem('bun-intro', 'off'));
  const page = await ctx.newPage();
  const wait = (ms) => page.waitForTimeout(ms);
  await script(page, wait, (word) => page.keyboard.type(word, { delay: 90 }));
  const video = page.video();
  await ctx.close();
  renameSync(await video.path(), `${out}/${name}.webm`);
  console.log('recorded', name);
}

const tour = async (page, wait, type) => {
  const { width, height } = page.viewportSize();
  await page.goto(base);
  await page.mouse.move(width - 30, height - 60);
  await wait(width > 700 ? 9000 : 8000); // the intro, then the jump to the perch
  const b = await page.locator('.bun-hit').boundingBox();
  await page.mouse.move(b.x + b.width + 40, b.y + b.height, { steps: 25 }); await wait(900);
  await page.locator('.bun-hit').click(); await wait(2000);
  await page.mouse.move(width - 30, height - 60, { steps: 15 });
  await type('hello'); await wait(2500);
  for (let i = 0; i < 45; i++) { await page.mouse.wheel(0, 140); await wait(16); }
  await wait(2000);
  for (const sel of ['.exhibit.hook', '.exhibit.medi', '#beyond', '#contact']) {
    await page.evaluate((s) => window.scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY + 40 }), sel);
    await wait(3200);
  }
  await type('dance'); await wait(2800);
  await type('sleep'); await wait(3500);
};
const court = async (page, wait, type, url) => {
  await page.goto(url);
  await page.mouse.move(200, 400);
  await wait(3000);
  await type('bunny');
  await wait(10000);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  // a simple player: follow the shuttle and swing when it is close
  await page.evaluate(() => new Promise((done) => {
    const area = document.querySelector('.bun-court-area').getBoundingClientRect(), t0 = performance.now();
    const go = () => {
      const g = window.__game, s = g.shuttle;
      if (g.mode === 'over') g.play();
      if (s.x < g.court.net && s.vy > 0) {
        g.move(s.x, Math.min(s.y + 8, g.court.strike));
        if (Math.hypot(s.x - g.racket.x, s.y - g.racket.y) < g.court.reach) g.swing();
      }
      if (performance.now() - t0 < 14000 && area) requestAnimationFrame(go); else done();
    };
    go();
  }));
  await page.keyboard.press('Escape'); await wait(2500);
};

rmSync(`${out}/tmp`, { recursive: true, force: true });
await record('companion-desktop', { width: 1440, height: 900 }, tour, true);
await record('companion-mobile', { width: 390, height: 844 }, tour, true);
await record('badminton-desktop', { width: 1280, height: 720 }, (p, w, t) => court(p, w, t, `${base}/?bun=debug`));
rmSync(`${out}/tmp`, { recursive: true, force: true });
await browser.close();
