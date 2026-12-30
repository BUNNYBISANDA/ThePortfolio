import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = ['/', '/overview', '/work/hook-menclub', '/work/medi-notes', '/work/attendx', '/work/industrial-digitalization'];

const watch = (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
};

test.describe('routes', () => {
  for (const route of ROUTES) {
    test(`${route} loads cleanly with one h1`, async ({ page }) => {
      const errors = watch(page);
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await page.waitForTimeout(800);
      expect(errors).toEqual([]);
    });
  }

  test('unknown project is a 404', async ({ page }) => {
    expect((await page.goto('/work/nope'))?.status()).toBe(404);
  });

  test('every internal link and asset resolves', async ({ page, request }) => {
    const seen = new Set<string>();
    for (const route of ROUTES) {
      await page.goto(route);
      for (const href of await page.locator('a[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) {
        if (href.startsWith('/')) seen.add(href.split('#')[0] || '/');
        if (href.startsWith('#')) await expect(page.locator(href)).toHaveCount(1);
      }
    }
    for (const href of seen) expect((await request.get(href)).status(), href).toBe(200);
  });
});

test.describe('first screen', () => {
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844], [320, 640]] as const) {
    test(`name, role, city and CV are visible without scrolling at ${w}×${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto('/');
      for (const locator of [page.locator('h1'), page.locator('.hero-role strong'), page.locator('.hero-role span'), page.locator('.hero-actions').getByRole('link', { name: 'View CV' }), page.getByRole('link', { name: 'Quick view', exact: true }).first()]) {
        await expect(locator).toBeInViewport({ ratio: 1 });
      }
    });
  }
});

test.describe('layout', () => {
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ROUTES) {
        await page.goto(route);
        await page.waitForTimeout(300);
        const over = await page.evaluate(() => {
          const limit = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth > limit) return 'document';
          // headings must fit too: body clips horizontal overflow, which would hide a cut-off word
          return [...document.querySelectorAll<HTMLElement>('h1, h2, h3, h4, .mask > span')].filter((e) => { const r = e.getBoundingClientRect(); if (!r.width) return false; if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) return true; const range = document.createRange(); range.selectNodeContents(e); return range.getBoundingClientRect().right > limit + 1; }).map((e) => e.textContent).join(', ');
        });
        expect(over, `${route} at ${width}`).toBe('');
      }
    });
  }
});

test.describe('quick view', () => {
  for (const [w, h] of [[1920, 1080], [1440, 900], [1366, 650], [390, 844]] as const) {
    test(`is one screen with no page scroll at ${w}×${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto('/overview');
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBe(0);
      await expect(page.getByRole('link', { name: /Download CV/ })).toBeInViewport({ ratio: 1 });
    });
  }

  test('a skill lights up where it was used, and a project can be picked', async ({ page }) => {
    await page.goto('/overview');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'MongoDB', exact: true }).click();
    await expect(page.locator('.qv-where')).toHaveText('MongoDB: Review Intelligence');
    await expect(page.locator('.qv-project[data-on] h3')).toHaveText('Industrial Digitalization');
    await page.locator('.qv-list').getByRole('button', { name: /MEDI Notes/ }).click();
    await expect(page.locator('.qv-project[data-on] h3')).toHaveText('MEDI Notes');
  });

  test('on a phone the GPA opens first and the tabs switch sections', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/overview');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.qv-stats').getByText('GPA out of 4.00')).toBeVisible();
    await expect(page.locator('.qv-work')).toBeHidden();
    await expect(page.locator('.qv-exp')).toBeHidden();
    await page.locator('.qv-tabs').getByRole('button', { name: 'Experience' }).click();
    await expect(page.locator('.qv-exp')).toBeVisible();
    await expect(page.locator('.qv-work')).toBeHidden();
  });
});

test.describe('interactions', () => {
  test('copy email writes to the clipboard and confirms', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#contact');
    await page.getByRole('button', { name: 'Copy email' }).click();
    await expect(page.getByRole('status')).toContainText('Tied off');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('bunnybisanda05@gmail.com');
  });

  test('request tracer runs through all five stages', async ({ page }) => {
    await page.goto('/#architecture');
    await page.getByRole('button', { name: /Book a barber/ }).click();
    await page.getByRole('button', { name: /Send the request/ }).click();
    await expect(page.locator('.rig-detail h3')).toContainText('Response', { timeout: 10_000 });
  });

  test('technology index names the projects that used it', async ({ page }) => {
    await page.goto('/#architecture');
    await page.getByRole('button', { name: 'MongoDB', exact: true }).click();
    await expect(page.locator('.tools-used li')).toHaveText(['Review Intelligence']);
  });

  test('attendance demonstration steps and never asks for the camera', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as Window & { __camera?: boolean };
      if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => { w.__camera = true; return Promise.reject(new Error('blocked')); };
    });
    await page.goto('/work/attendx');
    for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next step' }).click();
    await expect(page.getByRole('row', { name: /Student 003/ })).toContainText('corrected');
    expect(await page.evaluate(() => (window as Window & { __camera?: boolean }).__camera)).toBeUndefined();
  });

  test('knowledge graph switches branch', async ({ page }) => {
    await page.goto('/work/medi-notes');
    await page.getByRole('button', { name: 'Short cases' }).click();
    await expect(page.getByRole('list', { name: 'Topics in Short cases' })).toContainText('Hernia');
  });

  test('walkthrough preview changes view', async ({ page }) => {
    await page.goto('/');
    const inside = page.getByRole('button', { name: /04/ });
    await inside.click();
    await expect(inside).toHaveAttribute('aria-pressed', 'true');
  });

  test('shortcuts: blueprint, developer view, help, and not while typing', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.keyboard.press('b');
    await expect(page.locator('.bp')).toBeVisible();
    await page.keyboard.press('b');
    await expect(page.locator('.bp')).toHaveCount(0);
    await page.keyboard.press('d');
    await expect(page.locator('.dev')).toContainText('fps');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Shift+?');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByLabel('Single-key shortcuts enabled').uncheck();
    await page.getByRole('button', { name: 'Close' }).click();
    await page.keyboard.press('b');
    await expect(page.locator('.bp')).toHaveCount(0);
  });

  test('mobile menu opens, navigates and closes with Escape', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.keyboard.press('Escape');
    await expect(page.locator('#menu')).toHaveCount(0);
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('#menu').getByRole('link', { name: 'Quick view' }).click();
    await expect(page).toHaveURL(/\/overview/);
  });

  test('keyboard reaches the skip link first', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  });
});

test.describe('fallbacks', () => {
  test('without WebGL the drawing and all content remain', async ({ page }) => {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return type.startsWith('webgl') ? null : (get as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof get;
    });
    const errors = watch(page);
    await page.goto('/');
    await page.waitForTimeout(2000);
    await expect(page.locator('.hero-poster')).toBeVisible();
    await expect(page.locator('.hero-object canvas')).toHaveCount(0);
    await expect(page.locator('h1')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('reduced motion: no 3D, no sticky tracks, headings shown', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForTimeout(1500);
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(await page.locator('.hero').evaluate((e) => e.clientHeight)).toBeLessThan(1100);
    await expect(page.locator('#contact .next-title')).toHaveCSS('visibility', 'visible');
  });

  test('without JavaScript the overview is complete', async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    await page.goto('http://localhost:3200/overview');
    await expect(page.getByRole('link', { name: /Download CV/ })).toBeVisible();
    await expect(page.getByText('GPA 3.85 / 4.00')).toBeVisible();
    await page.goto('http://localhost:3200/');
    await expect(page.locator('.engineer-title')).toContainText('how things work');
  });
});

test.describe('accessibility (axe, WCAG 2.2 A/AA rules)', () => {
  for (const route of ROUTES) {
    for (const width of [1440, 390]) {
      test(`${route} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        // reduced motion shows every state at full opacity, so contrast is judged on final colours
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(route);
        await page.waitForTimeout(600);
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
      });
    }
  }
});
