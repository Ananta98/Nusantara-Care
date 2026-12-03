import { expect, test } from '@playwright/test';

const MOCK_REGISTERED_USER = {
  id: '22222222-3333-4444-8555-666666666666',
  full_name: 'Siti Rahmawati',
  email: 'siti.rahma@email.id',
  role: 'user',
  disclaimer_accepted_at: null,
  created_at: '2026-12-03T10:30:00.000Z',
};

test.describe('Register Page E2E', () => {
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

  test('renders register form cleanly with >=48px targets and no horizontal overflow', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('/register', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: 'Buat Akun Baru', level: 1 })).toBeVisible();

    const fullNameInput = page.getByLabel('Nama Lengkap');
    const emailInput = page.getByLabel('Email');
    const passwordInput = page.getByLabel('Password', { exact: true });
    const togglePasswordButton = page.getByRole('button', { name: 'Tampilkan password' });
    const submitButton = page.getByRole('button', { name: 'Daftar Akun' });

    for (const control of [
      fullNameInput,
      emailInput,
      passwordInput,
      togglePasswordButton,
      submitButton,
    ]) {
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

  test('validates invalid fields client-side and toggles password visibility', async ({ page }) => {
    let registerRequestCount = 0;
    await page.route('**/api/auth/register', async (route) => {
      registerRequestCount += 1;
      await route.abort();
    });

    await page.goto('/register', { waitUntil: 'domcontentloaded' });

    await page.getByLabel('Nama Lengkap').fill('A');
    await page.getByLabel('Email').fill('email-tidak-valid');
    await page.getByLabel('Password', { exact: true }).fill('123');
    await page.getByRole('button', { name: 'Daftar Akun' }).click();

    await expect(page.getByText('Nama minimal 2 karakter')).toBeVisible();
    await expect(page.getByText('Format email tidak valid')).toBeVisible();
    await expect(page.getByText('Password minimal 6 karakter')).toBeVisible();
    expect(registerRequestCount).toBe(0);

    const passwordInput = page.getByLabel('Password', { exact: true });
    await expect(passwordInput).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Tampilkan password' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'text');
  });

  test('shows duplicate email error on 409 conflict', async ({ page }) => {
    await page.route('**/api/auth/register', async (route) => {
      await route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          message: 'Email sudah terdaftar',
        }),
      });
    });

    await page.goto('/register', { waitUntil: 'domcontentloaded' });

    await page.getByLabel('Nama Lengkap').fill('Siti Rahmawati');
    await page.getByLabel('Email').fill('siti.rahma@email.id');
    await page.getByLabel('Password', { exact: true }).fill('rahasia123');
    await page.getByRole('button', { name: 'Daftar Akun' }).click();

    await expect(page.getByText('Email sudah terdaftar').first()).toBeVisible();
  });

  test('registers successfully, displays success toast, and redirects to /dashboard', async ({
    page,
  }) => {
    await page.route('**/api/auth/register', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Registrasi berhasil',
          data: { user: MOCK_REGISTERED_USER },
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

    await page.goto('/register', { waitUntil: 'domcontentloaded' });

    await page.getByLabel('Nama Lengkap').fill('Siti Rahmawati');
    await page.getByLabel('Email').fill('siti.rahma@email.id');
    await page.getByLabel('Password', { exact: true }).fill('rahasia123');
    await page.getByRole('button', { name: 'Daftar Akun' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText('Registrasi berhasil!')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Halo, Siti Rahmawati' })).toBeVisible();
  });

  test('redirects already authenticated users from /register to /dashboard', async ({ page }) => {
    await page.unroute('**/api/auth/me');
    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: { user: MOCK_REGISTERED_USER },
        }),
      });
    });

    await page.goto('/register', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/dashboard$/);
  });
});
