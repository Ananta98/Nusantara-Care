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

    const primaryCta = page.getByRole('button', { name: 'Mulai Konsultasi' });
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

  test('routes Mulai Konsultasi to /login when unauthenticated and to /dashboard when authenticated', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Mulai Konsultasi' }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.unroute('**/api/auth/me');
    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: {
            user: {
              id: '33333333-4444-4555-8666-777777777777',
              full_name: 'Andi Wijaya',
              email: 'andi@email.id',
              role: 'user',
              disclaimer_accepted_at: null,
              created_at: '2026-12-03T10:30:00.000Z',
            },
          },
        }),
      });
    });

    await page.route('**/api/dashboard/summary', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: {
            total_sessions: 0,
            recent_sessions: [],
            popular_topics: [],
          },
        }),
      });
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Mulai Konsultasi' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('renders NotFoundPage on unknown routes', async ({ page }) => {
    await page.goto('/rute-tidak-tersedia', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Halaman Tidak Ditemukan' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Kembali ke Beranda' })).toBeVisible();
  });
});
