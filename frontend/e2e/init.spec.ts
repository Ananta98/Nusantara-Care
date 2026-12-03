import { expect, test } from '@playwright/test';

test.describe('Frontend Initialization Smoke Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
    await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, message: 'Belum login' }),
      });
    });
  });

  test('renders LandingPage cleanly without horizontal overflow or page errors', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(
      page.getByRole('heading', {
        name: /Informasi Kesehatan Awal yang Hangat, Jelas, dan Terarah/i,
      }),
    ).toBeVisible();

    const primaryCta = page.getByRole('link', { name: 'Mulai Konsultasi' });
    await expect(primaryCta).toBeVisible();
    const ctaBox = await primaryCta.boundingBox();
    expect(ctaBox).not.toBeNull();
    if (ctaBox !== null) {
      expect(ctaBox.height).toBeGreaterThanOrEqual(48);
    }

    await expect(page.getByText('118 / 119 / 112', { exact: true })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test('renders NotFoundPage on unknown routes', async ({ page }) => {
    await page.goto('/rute-tidak-tersedia', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Halaman Tidak Ditemukan' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Kembali ke Beranda' })).toBeVisible();
  });
});
