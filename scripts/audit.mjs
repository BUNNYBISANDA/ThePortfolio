// Lighthouse audits. Usage: npm run audit -- http://localhost:3000 [--gpu]   (server must already be running)
// Headless Chrome has no GPU by default, so the site serves its static drawing. --gpu measures the 3D path.
import lighthouse, { desktopConfig } from 'lighthouse';
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:3000';
const gpu = process.argv.includes('--gpu');
const port = 9333;
const browser = await chromium.launch({ args: [`--remote-debugging-port=${port}`, ...(gpu ? ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : [])] });
const rows = [];
for (const form of ['mobile', 'desktop']) {
  for (const route of gpu ? ['/'] : ['/', '/overview', '/work/hook-menclub']) {
    const { lhr } = await lighthouse(base + route, { port, output: 'json', logLevel: 'error' }, form === 'desktop' ? desktopConfig : undefined);
    const s = (k) => Math.round(lhr.categories[k].score * 100), a = (k) => lhr.audits[k].displayValue;
    rows.push({ form, route, perf: s('performance'), a11y: s('accessibility'), best: s('best-practices'), seo: s('seo'), FCP: a('first-contentful-paint'), LCP: a('largest-contentful-paint'), TBT: a('total-blocking-time'), CLS: a('cumulative-layout-shift') });
  }
}
await browser.close();
mkdirSync('docs', { recursive: true });
writeFileSync(gpu ? 'docs/lighthouse-gpu.json' : 'docs/lighthouse.json', JSON.stringify(rows, null, 2));
console.table(rows);
