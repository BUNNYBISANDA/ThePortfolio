// Close-ups of the companion in each behaviour, and the court. Usage: node scripts/bun-shots.mjs <base> <outDir> [width]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const [base, out, width = '1440'] = process.argv.slice(2);
const w = Number(width), h = w < 700 ? 844 : 900;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: w, height: h } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.addInitScript(() => localStorage.setItem('bun-intro', 'off'));
let n = 0;
const shot = async (name) => {
  const b = await page.locator('.bun-hit').boundingBox();
  const u = b.width / 1.1, cx = b.x + b.width / 2;
  await page.screenshot({ path: `${out}/${w}-${String(n++).padStart(2, '0')}-${name}.png`, clip: { x: Math.max(0, cx - u * 2.2), y: 0, width: Math.min(u * 4.4, w), height: u * 3 } });
};
const type = (word) => page.keyboard.type(word, { delay: 50 });
const rest = async (ms = 2800) => { await page.waitForTimeout(ms); };
const open = async (path) => { await page.goto(base + path); await page.mouse.move(w - 40, h - 40); await page.waitForFunction(() => document.documentElement.dataset.bun, null, { timeout: 10000 }); await rest(1800); };

await open('/');
await shot('idle');
const hit = await page.locator('.bun-hit').boundingBox();
await page.mouse.move(hit.x + hit.width / 2 + 20, hit.y + hit.height / 2); await rest(700); await shot('cursor-near');
await page.mouse.move(w - 40, h - 40); await rest(600);
await page.locator('.bun-hit').press('Enter'); await rest(350); await shot('pat'); await rest();
await page.mouse.click(hit.x + hit.width * .25, hit.y + hit.height * .15); await page.mouse.move(w - 40, h - 40); await rest(450); await shot('ear'); await rest();
await type('hello'); await rest(900); await shot('wave'); await rest();
await type('dance'); await rest(500); await shot('dance'); await rest();
await type('carrot'); await rest(600); await shot('carrot'); await rest();
await type('sleep'); await rest(1800); await shot('sleeping'); await type('reset'); await rest();
for (let i = 0; i < 6; i++) { await page.locator('.bun-hit').press('Enter'); await page.waitForTimeout(150); }
await rest(700); await shot('hiding'); await rest(5000);
for (const [sel, name] of [['#about', 'about'], ['.exhibit.hook', 'hook'], ['.exhibit.medi', 'medi'], ['.exhibit.attend', 'attendx'], ['.exhibit.industry', 'industry'], ['#beyond', 'badminton'], ['#contact', 'contact']]) {
  await page.evaluate((s) => { const e = document.querySelector(s); window.scrollTo(0, e.getBoundingClientRect().top + scrollY + 40); }, sel);
  await rest(name === 'about' || name === 'contact' ? 2200 : 2000); await shot(name); await rest(1600);
}
for (const [route, name] of [['/work/medi-notes', 'route-medi'], ['/nope', '404']]) {
  await open(route);
  if (name === '404') await page.screenshot({ path: `${out}/${w}-90-404page.png` }); else await shot(name);
}
await open('/');
await type('bunny');
const frames = [900, 900, 900, 1200, 1300, 3500, 4000];
let i = 0;
for (const ms of frames) { await rest(ms); await page.screenshot({ path: `${out}/${w}-court-${i++}.png` }); }
const play = page.getByRole('button', { name: 'Play', exact: true });
if (await play.isVisible()) { await play.click(); await rest(1500); await page.screenshot({ path: `${out}/${w}-court-${i++}.png` }); }
console.log(w, errors.length ? errors : 'no errors');
await browser.close();
