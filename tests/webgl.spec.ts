import { test, expect } from '@playwright/test';

// The 3D path needs a hardware GPU; without one the site deliberately serves the static drawing.
test.use({ launchOptions: { args: ['--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist'] } });

for (const [w, h] of [[1440, 900], [390, 844]] as const) {
  test(`3D sculpture mounts and replaces the drawing at ${w}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    const gpu = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      const info = gl?.getExtension('WEBGL_debug_renderer_info');
      return !!gl && !/swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
    });
    test.skip(!gpu, 'no hardware GPU on this machine');
    await expect(page.locator('.hero-object canvas')).toHaveCount(1, { timeout: 15_000 });
    await expect(page.locator('.hero-poster')).toHaveCount(0, { timeout: 15_000 });
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(800);
    // near the top of the page: the sculpture, plus at most the companion's small canvas
    expect(await page.locator('canvas').count()).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);
  });
}
