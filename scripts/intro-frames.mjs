// Renders the intro at exact timestamps. Usage: node scripts/intro-frames.mjs <base> <outDir> <WxH,..> [t,t,..]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const [base, out, sizes, times] = process.argv.slice(2);
const list = (times ?? '0.15,0.4,0.62,0.95,1.3,1.75,2.1,2.4,2.62,2.95,3.22,3.4,3.75,3.93,4.1,4.4,4.68,4.86,5.05,5.45,5.95,6.25').split(',').map(Number);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const size of sizes.split(',')) {
  const [width, height] = size.split('x').map(Number);
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`${base}/?intro=debug`);
  await page.waitForFunction(() => window.__intro, null, { timeout: 15000 });
  await page.evaluate(() => window.__intro.seek(0));
  await page.waitForTimeout(500);
  for (const t of list) {
    await page.evaluate((v) => window.__intro.seek(v), t);
    await page.waitForTimeout(90);
    await page.screenshot({ path: `${out}/${width}-${t.toFixed(2)}.png` });
  }
  console.log(size, errors.length ? errors : 'no errors');
  await page.close();
}
await browser.close();
