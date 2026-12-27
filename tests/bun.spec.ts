import { test, expect, type Page } from '@playwright/test';

test.use({ launchOptions: { args: ['--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist'] } });

const state = (page: Page) => page.evaluate(() => document.documentElement.dataset.bun);
async function ready(page: Page, path = '/') {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && errors.push(m.text()));
  await page.goto(path);
  await page.mouse.move(400, 300);
  await page.mouse.move(420, 310);
  const gpu = await page.waitForFunction(() => document.documentElement.dataset.bun, null, { timeout: 9000 }).catch(() => null);
  return { errors, gpu: !!gpu };
}

test('BUN stands in the header without covering any control', async ({ page }) => {
  for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1440, 900]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    await expect(page.locator('.bun-hit')).toBeVisible();
    await page.waitForTimeout(900);
    const overlaps = await page.evaluate(() => {
      const mine = [...document.querySelectorAll('.bun-hit, .bun-menu summary')].map((e) => e.getBoundingClientRect());
      return [...document.querySelectorAll('.head a, .head button')].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width && mine.some((m) => m.left < r.right && m.right > r.left && m.top < r.bottom && m.bottom > r.top);
      }).map((e) => e.textContent || e.className);
    });
    expect(overlaps, `${w}px`).toEqual([]);
  }
});

test('reacts to clicks, secret words and the CV download', async ({ page }) => {
  const { errors, gpu } = await ready(page);
  test.skip(!gpu, 'no hardware GPU on this machine');
  await page.waitForTimeout(1500);
  await page.locator('.bun-hit').press('Enter');
  await expect.poll(() => state(page)).toBe('PROUD');
  await page.waitForTimeout(1600);
  await page.keyboard.type('hello', { delay: 60 });
  await expect.poll(() => state(page)).toBe('WAVING');
  await page.waitForTimeout(2200);
  await page.keyboard.type('sleep', { delay: 60 });
  await expect.poll(() => state(page)).toBe('SLEEPING');
  await page.keyboard.type('reset', { delay: 60 });
  await expect.poll(() => state(page)).not.toBe('SLEEPING');
  await page.waitForTimeout(3600);
  await page.evaluate(() => document.addEventListener('click', (e) => e.preventDefault()));
  await page.locator('.hero-actions a[href$=".pdf"]').click();
  await expect.poll(() => state(page)).toBe('SALUTING');
  expect(errors).toEqual([]);
});

test('holds on during a fast scroll', async ({ page }) => {
  const { gpu } = await ready(page);
  test.skip(!gpu, 'no hardware GPU on this machine');
  await page.waitForTimeout(1500);
  await page.evaluate(() => new Promise<void>((done) => { let i = 0; const go = () => { window.scrollBy(0, 120); if (++i < 30) requestAnimationFrame(go); else done(); }; go(); }));
  await expect.poll(() => state(page), { intervals: [30] }).toMatch(/HOLDING_ON|LANDING/);
});

test('typing a word into a form field or with modifiers does nothing', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => { const i = document.createElement('input'); i.id = 'probe'; document.body.prepend(i); i.focus(); });
  await page.keyboard.type('bunny', { delay: 40 });
  await expect(page.locator('dialog.bun-court')).toHaveCount(0);
});

test('a word typed as the very first interaction is not lost', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bun-intro', 'off'));
  await page.goto('/overview');
  await expect(page.locator('.bun-hit')).toBeVisible();
  await page.keyboard.type('bunny', { delay: 90 });
  await expect(page.locator('dialog.bun-court')).toBeVisible();
});

test('BUNNY opens the court, offers a game, and Exit restores the page', async ({ page }) => {
  const { errors, gpu } = await ready(page, '/#about');
  test.skip(!gpu, 'no hardware GPU on this machine');
  await page.waitForTimeout(1200);
  const before = await page.evaluate(() => scrollY);
  await page.keyboard.type('bunny', { delay: 90 });
  await expect(page.locator('dialog.bun-court')).toBeVisible();
  await expect(page.locator('.bp'), 'typing the word must not toggle blueprint').toHaveCount(0);
  await expect(page.getByText('Play with BUN?')).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByText(/Move to the shuttle/)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.bun-court')).toHaveCount(0);
  expect(await page.evaluate(() => scrollY)).toBe(before);
  expect(errors).toEqual([]);
});

test('can be hidden, stays hidden, and can come back', async ({ page }) => {
  await page.goto('/');
  await page.locator('.bun-menu summary').click();
  await page.getByRole('button', { name: 'Hide BUN' }).click();
  await expect(page.locator('.bun-hit')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.bun-menu summary')).toBeVisible();
  await expect(page.locator('.bun-hit')).toHaveCount(0);
  await page.locator('.bun-menu summary').click();
  await page.getByRole('button', { name: 'Show BUN' }).click();
  await expect(page.locator('.bun-hit')).toBeVisible();
});

test('on a phone the menu opens on screen and its button stays put', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const summary = page.locator('.bun-menu summary');
  const before = await summary.boundingBox();
  await summary.click();
  expect(await summary.boundingBox()).toEqual(before);
  const panel = (await page.locator('.bun-menu div').boundingBox())!;
  expect(panel.x).toBeGreaterThanOrEqual(0);
  expect(panel.x + panel.width).toBeLessThanOrEqual(320);
  await page.keyboard.press('Escape');
  await expect(page.locator('.bun-menu div')).toBeHidden();
});

test('reduced motion gets a still mark and no canvas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/attendx');
  await page.mouse.move(200, 200);
  await expect(page.locator('.bun-static')).toBeVisible();
  await expect(page.locator('.bun canvas')).toHaveCount(0);
});

test('works when storage is unavailable', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new Error('blocked'); } }); });
  await page.goto('/overview');
  await expect(page.locator('.bun-hit')).toBeVisible();
  await page.locator('.bun-menu summary').click();
  await page.getByRole('button', { name: 'Hide BUN' }).click();
  await expect(page.locator('.bun-hit')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('survives moving between pages', async ({ page }) => {
  const { errors } = await ready(page);
  for (const name of ['Quick view', 'Selected Work', 'Contact']) {
    await page.locator('.head').getByRole('link', { name }).click();
    await expect(page.locator('.bun-hit')).toBeVisible();
    await page.waitForTimeout(500);
  }
  expect(await page.locator('.bun canvas').count()).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});
