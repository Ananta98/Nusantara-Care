import { expect, test } from '@playwright/test';

const MOCK_USER = {
  id: '11111111-2222-4333-8444-555555555555',
  full_name: 'Budi Santoso',
  email: 'budi.santoso@email.id',
  role: 'user',
  disclaimer_accepted_at: null,
  created_at: '2026-12-03T10:00:00.000Z',
};

test.describe('Login Page E2E', () => {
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

  test('renders login form cleanly with >=48px targets and no horizontal overflow', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('/login', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: 'Masuk ke Akun Anda', level: 1 })).toBeVisible();

    const emailInput = page.getByLabel('Email');
    const passwordInput = page.getByLabel('Password', { exact: true });
    const togglePasswordButton = page.getByRole('button', { name: 'Tampilkan password' });
    const submitButton = page.getByRole('button', { name: 'Masuk' });

    for (const control of [emailInput, passwordInput, togglePasswordButton, submitButton]) {
      await expect(control).toBeVisible();
      const box = await control.boundingBox();
      expect(box).not.toBeNull();
      if (box !== null) {
        expect(box.height).toBeGreaterThanOrEqual(48);
      }
    }

    const toggleBox = await togglePasswordButton.boundingBox();
    expect(toggleBox).not.toBeNull();
    if (toggleBox !== null) {
      expect(toggleBox.width).toBeGreaterThanOrEqual(48);
    }

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test('validates invalid email and short password client-side and toggles password visibility', async ({
    page,
  }) => {
    let loginRequestCount = 0;
    await page.route('**/api/auth/login', async (route) => {
      loginRequestCount += 1;
      await route.abort();
    });

    await page.goto('/login', { waitUntil: 'domcontentloaded' });

    await page.getByLabel('Email').fill('email-tidak-valid');
    await page.getByLabel('Password', { exact: true }).fill('123');
    await page.getByRole('button', { name: 'Masuk' }).click();

    await expect(page.getByText('Format email tidak valid')).toBeVisible();
    await expect(page.getByText('Password minimal 6 karakter')).toBeVisible();
    expect(loginRequestCount).toBe(0);

    const passwordInput = page.getByLabel('Password', { exact: true });
    await expect(passwordInput).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Tampilkan password' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Sembunyikan password' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('shows error banner and toast on 401 invalid credentials', async ({ page }) => {
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          message: 'Email atau password salah',
        }),
      });
    });

    await page.goto('/login', { waitUntil: 'domcontentloaded' });

    await page.getByLabel('Email').fill('budi.santoso@email.id');
    await page.getByLabel('Password', { exact: true }).fill('password-salah');
    await page.getByRole('button', { name: 'Masuk' }).click();

    await expect(
      page.getByText('Email atau password salah. Silakan periksa kembali keduanya.').first(),
    ).toBeVisible();
  });

  test('logs in successfully, displays success toast, and redirects to /dashboard', async ({
    page,
  }) => {
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Login berhasil',
          data: { user: MOCK_USER },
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

    await page.goto('/login', { waitUntil: 'domcontentloaded' });

    await page.getByLabel('Email').fill('budi.santoso@email.id');
    await page.getByLabel('Password', { exact: true }).fill('rahasia123');
    await page.getByRole('button', { name: 'Masuk' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText('Login berhasil! Selamat datang kembali.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Halo, Budi Santoso' })).toBeVisible();
  });

  test('redirects already authenticated users from /login to /dashboard', async ({ page }) => {
    await page.unroute('**/api/auth/me');
    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: { user: MOCK_USER },
        }),
      });
    });

    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/dashboard$/);
  });
});
