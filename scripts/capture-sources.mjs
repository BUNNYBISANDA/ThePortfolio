// Captures screenshots of the live Hook Menclub walkthrough and DrawBuilder for use as project assets.
import { chromium } from '@playwright/test';
const out = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
// Keep only the WebGL world: HTML overlays are hidden so the frames read as architecture.
const CLEAN = 'body * { visibility: hidden !important } canvas { visibility: visible !important }';
await p.goto('https://hook-menclub.vercel.app/', { waitUntil: 'load', timeout: 90000 });
await p.waitForTimeout(10000);
await p.addStyleTag({ content: CLEAN });
const h = await p.evaluate(() => document.documentElement.scrollHeight);
console.log('height', h);
const fr = [0, 0.06, 0.12, 0.18, 0.26, 0.34, 0.42, 0.5, 0.58, 0.68];
for (let i = 0; i < fr.length; i++) {
  await p.evaluate((y) => window.scrollTo(0, y), Math.round(h * fr[i]));
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${out}/hook-${i}.png` });
}
await b.close();
