import { expect, test } from '@playwright/test';

const MOCK_USER = {
  id: '22222222-3333-4444-8555-666666666666',
  full_name: 'Siti Rahmawati',
  email: 'siti.rahma@email.id',
  role: 'user',
  disclaimer_accepted_at: '2026-12-03T10:00:00.000Z',
  created_at: '2026-12-03T09:00:00.000Z',
};

function createMockSessions() {
  const nowIso = new Date().toISOString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  return [
    {
      id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
      title: 'Tips meredakan demam ringan di rumah',
      last_message_preview: 'Kompres hangat di dahi, perbanyak minum air putih, dan istirahat cukup.',
      message_count: 4,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff',
      title: 'Cara mengatasi sakit maag ringan setelah makan',
      last_message_preview: 'Makan dalam porsi kecil namun teratur dan hindari makanan terlalu pedas.',
      message_count: 8,
      created_at: yesterday.toISOString(),
      updated_at: yesterday.toISOString(),
    },
  ];
}

test.describe('History Page E2E', () => {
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

  test('renders grouped sessions, supports delete confirmation, and has no horizontal overflow', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    let sessions = createMockSessions();

    await page.route('**/api/sessions**', async (route) => {
      const request = route.request();
      if (request.method() === 'DELETE') {
        sessions = sessions.filter((s) => !request.url().includes(s.id));
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, message: 'Dihapus', data: {} }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: { sessions },
        }),
      });
    });

    await page.goto('/history', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: 'Riwayat Obrolan', level: 1 })).toBeVisible();
    await expect(page.getByText('HARI INI')).toBeVisible();
    await expect(page.getByText('KEMARIN')).toBeVisible();
    await expect(page.getByText('Tips meredakan demam ringan di rumah')).toBeVisible();

    const deleteButton = page.getByRole('button', {
      name: 'Hapus sesi Tips meredakan demam ringan di rumah',
    });
    const deleteBox = await deleteButton.boundingBox();
    expect(deleteBox).not.toBeNull();
    if (deleteBox !== null) {
      expect(deleteBox.height).toBeGreaterThanOrEqual(48);
      expect(deleteBox.width).toBeGreaterThanOrEqual(48);
    }

    await deleteButton.click();
    await expect(
      page.getByText(/Konfirmasi Hapus:.*Tips meredakan demam ringan di rumah/i),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Hapus Sesi', exact: true }).click();

    await expect(
      page.getByRole('link', { name: 'Tips meredakan demam ringan di rumah' }),
    ).not.toBeVisible();
    await expect(page.getByText('Sesi obrolan berhasil dihapus.')).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test('shows empty search state and resets search cleanly', async ({ page }) => {
    const sessions = createMockSessions();

    await page.route('**/api/sessions**', async (route) => {
      const requestUrl = new URL(route.request().url());
      const query = requestUrl.searchParams.get('q') ?? '';
      const filtered = query.includes('migrain') ? [] : sessions;

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: { sessions: filtered },
        }),
      });
    });

    await page.goto('/history', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Tips meredakan demam ringan di rumah')).toBeVisible();

    await page.getByLabel('Cari riwayat obrolan').fill('migrain kronis');
    await expect(page.getByText('Pencarian Tidak Ditemukan')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Mulai Obrolan Baru' })).toBeVisible();

    await page.getByRole('button', { name: 'Reset Pencarian' }).click();
    await expect(page.getByText('Tips meredakan demam ringan di rumah')).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
