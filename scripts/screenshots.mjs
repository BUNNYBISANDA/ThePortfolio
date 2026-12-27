// Full visual review captures. Usage: node scripts/screenshots.mjs [baseURL] [outDir] [widths]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:3000';
const out = process.argv[3] ?? 'docs/screenshots';
const widths = (process.argv[4] ?? '1440,390').split(',').map(Number);
const heights = { 320: 640, 375: 667, 390: 844, 430: 932, 768: 1024, 1024: 768, 1440: 900, 1920: 1080 };
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });

const stops = [
  ['00-hero', '.hero', 0], ['00-exploded', '.hero', .6], ['01-engineer', '#about', 0], ['01-method', '.method', -.2], ['01-journey', '.journey', -.1],
  ['02-work', '#work', 0], ['02-hook-wire', '.hook-track', .22], ['02-hook-live', '.hook-track', .9], ['02-medi', '.medi', 0], ['02-medi-graph', '.medi-body', -.1],
  ['02-attend', '.attend', 0], ['02-attend-demo', '.att', -.08], ['02-industry', '.industry', 0], ['02-asm-scatter', '.asm-track', .12], ['02-asm-board', '.asm-track', .9],
  ['02-apps', '.apps', -.1], ['02-index', '.index', 0], ['03-hood', '#architecture', 0], ['03-tracer', '.rig', -.1], ['03-tools', '.tools', -.1],
  ['04-beyond', '#beyond', 0], ['04-court', '.court', -.05], ['05-next', '#contact', 0], ['05-contact', '.next-title', -.1], ['05-end', '.foot', 0],
];
/** Scroll to an element: frac in (0,1] is progress through a sticky track, <=0 is an offset in viewports. */
const go = (page, sel, frac) => page.evaluate(([sel, frac]) => {
  const el = document.querySelector(sel);
  if (!el) return false;
  const top = el.getBoundingClientRect().top + scrollY;
  scrollTo(0, frac > 0 ? top + (el.offsetHeight - innerHeight) * frac : top + innerHeight * frac);
  return true;
}, [sel, frac]);

const errors = [];
for (const w of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: heights[w] ?? 900 }, hasTouch: w < 700, isMobile: w < 700 });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${w}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${w}] ${e.message}`));
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(4500);
  for (const [name, sel, frac] of stops) {
    if (!(await go(page, sel, frac))) { errors.push(`missing ${sel}`); continue; }
    await page.waitForTimeout(name.startsWith('05') || name.startsWith('04') ? 2600 : 1600);
    await page.screenshot({ path: `${out}/${w}-${name}.png` });
  }
  for (const route of ['overview', 'work/hook-menclub', 'work/medi-notes', 'work/attendx', 'work/industrial-digitalization']) {
    await page.goto(`${base}/${route}`, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/${w}-r-${route.replace('/', '-')}.png` });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 0) errors.push(`[${w}] /${route} overflows by ${overflow}px`);
  }
  await page.goto(base + '/', { waitUntil: 'load' });
  const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (o > 0) errors.push(`[${w}] / overflows by ${o}px`);
  await page.close();
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no console errors or overflow');
