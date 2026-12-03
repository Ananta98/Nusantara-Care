import { expect, test } from '@playwright/test';

const MOCK_USER = {
  id: '22222222-3333-4444-8555-666666666666',
  full_name: 'Siti Rahmawati',
  email: 'siti.rahma@email.id',
  role: 'user',
  disclaimer_accepted_at: '2026-12-03T10:00:00.000Z',
  created_at: '2026-12-03T09:00:00.000Z',
};

const MOCK_DASHBOARD_SUMMARY = {
  total_sessions: 3,
  recent_sessions: [
    {
      id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
      title: 'Tips meredakan demam ringan di rumah',
      last_message_preview: 'Perbanyak cairan, istirahat cukup, dan kompres air hangat di dahi.',
      message_count: 4,
      created_at: '2026-12-03T07:00:00.000Z',
      updated_at: '2026-12-03T07:20:00.000Z',
    },
    {
      id: 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff',
      title: 'Cara mengatasi sakit maag setelah makan',
      last_message_preview: 'Makan porsi kecil namun teratur dan hindari berbaring langsung.',
      message_count: 6,
      created_at: '2026-12-02T12:00:00.000Z',
      updated_at: '2026-12-02T12:05:00.000Z',
    },
  ],
  popular_topics: [
    {
      id: 'faq-batuk',
      title: 'Kapan batuk perlu diperiksa ke dokter?',
      prompt: 'Kapan batuk perlu diperiksa ke dokter?',
    },
    {
      id: 'faq-nyeri-dada',
      title: 'Tanda bahaya nyeri dada yang harus ke IGD',
      prompt: 'Apa tanda bahaya nyeri dada yang harus segera ke IGD?',
    },
  ],
};

test.describe('Dashboard Page E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
    await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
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
  });

  test('shows loading skeleton then renders summary cleanly without horizontal overflow', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.route('**/api/dashboard/summary', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 200));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: MOCK_DASHBOARD_SUMMARY,
        }),
      });
    });

    await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('status', { name: 'Memuat ringkasan dashboard' })).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Halo, Siti Rahmawati', level: 1 })).toBeVisible();
    await expect(page.getByText('Tips meredakan demam ringan di rumah')).toBeVisible();
    await expect(page.getByText('Tanda bahaya nyeri dada yang harus ke IGD')).toBeVisible();

    const visibleNewChatLinks = page.locator('a[href="/chat"]:visible');
    await expect(visibleNewChatLinks).toHaveCount(1);
    const ctaBox = await visibleNewChatLinks.first().boundingBox();
    expect(ctaBox).not.toBeNull();
    if (ctaBox !== null) {
      expect(ctaBox.height).toBeGreaterThanOrEqual(48);
    }

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test('navigates to chat session from recent list and starts new chat from popular FAQ', async ({
    page,
  }) => {
    await page.route('**/api/dashboard/summary', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: MOCK_DASHBOARD_SUMMARY,
        }),
      });
    });

    await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });

    await page.getByRole('link', { name: /Tips meredakan demam ringan di rumah/i }).click();
    await expect(page).toHaveURL(/\/chat\/aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee$/);

    await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Kapan batuk perlu diperiksa ke dokter?' }).click();
    await expect(page).toHaveURL(/\/chat$/);
  });

  test('shows error state with retry button and recovers on retry', async ({ page }) => {
    let attemptCount = 0;
    await page.route('**/api/dashboard/summary', async (route) => {
      attemptCount += 1;
      if (attemptCount === 1) {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({
            success: false,
            message: 'Terjadi kesalahan pada server.',
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: MOCK_DASHBOARD_SUMMARY,
        }),
      });
    });

    await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Gagal memuat ringkasan dashboard')).toBeVisible();

    await page.getByRole('button', { name: 'Coba Lagi' }).click();
    await expect(page.getByText('Tips meredakan demam ringan di rumah')).toBeVisible();
  });

  test('redirects unauthenticated users from /dashboard to /login', async ({ page }) => {
    await page.unroute('**/api/auth/me');
    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, message: 'Belum login' }),
      });
    });

    await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/login$/);
  });
});
