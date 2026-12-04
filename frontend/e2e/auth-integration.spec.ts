import { expect, test } from '@playwright/test';

const MOCK_AUTH_USER = {
  id: '44444444-5555-4666-8777-888888888888',
  full_name: 'Siti Rahmawati',
  email: 'siti.rahma@email.id',
  role: 'user',
  disclaimer_accepted_at: null,
  created_at: '2026-12-04T08:00:00.000Z',
};

test.describe('Auth Integration E2E (Landing -> Login -> Profile -> Logout)', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
    await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
  });

  test('verifies full token-cookie flow from Landing CTA to Login, Profile, Logout, and back', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    let isSessionActive = false;

    await page.route('**/api/auth/me', async (route) => {
      if (!isSessionActive) {
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({
            success: false,
            message: 'Sesi tidak valid, silakan login kembali',
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Profil berhasil diambil',
          data: { user: MOCK_AUTH_USER },
        }),
      });
    });

    await page.route('**/api/auth/login', async (route) => {
      isSessionActive = true;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Login berhasil',
          data: { user: MOCK_AUTH_USER },
        }),
      });
    });

    await page.route('**/api/auth/logout', async (route) => {
      isSessionActive = false;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Logout berhasil',
          data: null,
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

    // 1. Landing without valid token -> clicking Mulai Konsultasi redirects to /login
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Mulai Konsultasi' }).click();
    await expect(page).toHaveURL(/\/login$/);

    // 2. Login -> redirects to /dashboard
    await page.getByLabel('Email').fill('siti.rahma@email.id');
    await page.getByLabel('Password', { exact: true }).fill('rahasia123');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    // 3. Landing WITH valid token -> clicking Mulai Konsultasi redirects directly to /dashboard
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Mulai Konsultasi' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    // 4. Open /profile -> verify user details, >=48px Logout button, no overflow
    await page.goto('/profile', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Profil & Tentang', level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Siti Rahmawati', level: 2 })).toBeVisible();
    await expect(page.getByText('Tim Pengembang Nusantara Care')).toBeVisible();

    const logoutButton = page.getByRole('button', { name: 'Keluar dari Akun' });
    const logoutBox = await logoutButton.boundingBox();
    expect(logoutBox).not.toBeNull();
    if (logoutBox !== null) {
      expect(logoutBox.height).toBeGreaterThanOrEqual(48);
    }

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);

    // 5. Click Logout -> clears session & redirects to /login
    await logoutButton.click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText('Anda berhasil keluar dari akun.')).toBeVisible();

    // 6. Verify localStorage/sessionStorage never store auth tokens
    const storedTokenKeys = await page.evaluate(() => {
      return [...Object.keys(window.localStorage), ...Object.keys(window.sessionStorage)];
    });
    expect(storedTokenKeys).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
