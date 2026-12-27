import { test, expect, type Page } from '@playwright/test';

// a clean visitor, with a real GPU where the machine has one
test.use({ storageState: { cookies: [], origins: [] }, launchOptions: { args: ['--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist'] } });

const intro = (page: Page) => page.locator('.intro');
const playing = (page: Page) => page.evaluate(() => !!document.documentElement.dataset.intro);
type Debug = { __intro?: { seek(t: number): void; duration: number } };

function watch(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

test('plays once, ends on its own, and is not shown again this session', async ({ page }) => {
  const errors = watch(page);
  await page.goto('/');
  await expect(page.getByRole('button', { name: /skip intro/i })).toBeVisible();
  await expect(intro(page)).toHaveCount(0, { timeout: 20_000 });
  expect(await playing(page)).toBe(false);
  await page.reload();
  await expect(intro(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const how of ['button', 'Escape', 'scroll'] as const) {
  test(`can be skipped with ${how}`, async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: /skip intro/i })).toBeVisible();
    if (how === 'button') await page.getByRole('button', { name: /skip intro/i }).click();
    if (how === 'Escape') await page.keyboard.press('Escape');
    if (how === 'scroll') { await page.waitForTimeout(700); await page.mouse.wheel(0, 300); }
    await expect(intro(page)).toBeHidden({ timeout: 2000 });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
}

test('replay link brings it back', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Escape');
  await page.locator('.bun-replay').click();
  await expect(page.getByRole('button', { name: /skip intro/i })).toBeVisible();
});

test('reduced motion never sees it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(intro(page)).toBeHidden();
  expect(await playing(page)).toBe(false);
});

test('deep links go straight to the content', async ({ page }) => {
  await page.goto('/#contact');
  await expect(intro(page)).toBeHidden();
});

test('without WebGL a short branded still appears, then the site', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (get as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof get;
  });
  await page.goto('/');
  await expect(page.locator('.intro-still')).toBeVisible();
  await expect(intro(page)).toHaveCount(0, { timeout: 5000 });
});

test('a failed bundle cannot trap the visitor', async ({ page }) => {
  await page.route('**/_next/static/chunks/*.js', (r) => r.abort());
  await page.goto('/');
  await page.locator('[data-intro-skip]').click();
  await expect(intro(page)).toBeHidden();
});

for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1440, 900], [1920, 1080]] as const) {
  test(`letters and dot finish exactly on the hero at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/?intro=debug');
    const ok = await page.waitForFunction(() => (window as Debug).__intro, null, { timeout: 8000 }).catch(() => null);
    test.skip(!ok, 'no hardware GPU on this machine');
    await page.evaluate(() => { const d = (window as Debug).__intro!; d.seek(d.duration); });
    await page.waitForTimeout(300);
    const gaps = await page.evaluate(() => {
      // the text node only: the surname element also holds the dot, which is compared separately
      const box = (s: string) => { const r = document.createRange(); r.selectNodeContents(document.querySelector(s)!.firstChild!); return r.getBoundingClientRect(); };
      const rect = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const pairs = [[box('.intro-word--1'), box('.hero-first')], [box('.intro-word--2'), box('.hero-last')], [rect('.intro-dot'), rect('.hero-last i')]];
      return pairs.flatMap(([a, b]) => [Math.abs(a.left - b.left), Math.abs(a.top - b.top), Math.abs(a.width - b.width)]);
    });
    expect(Math.max(...gaps)).toBeLessThan(1.5);
  });
}
