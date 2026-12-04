import { expect, test } from '@playwright/test';

const BASE_USER = {
  id: '22222222-3333-4444-8555-666666666666',
  full_name: 'Siti Rahmawati',
  email: 'siti.rahma@email.id',
  role: 'user',
  created_at: '2026-12-03T09:00:00.000Z',
};

const MOCK_SESSION = {
  id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
  title: 'Tips meredakan demam ringan di rumah',
  last_message_preview: 'Perbanyak minum air putih dan istirahat cukup.',
  message_count: 2,
  created_at: '2026-12-04T07:00:00.000Z',
  updated_at: '2026-12-04T07:20:00.000Z',
};

const MOCK_USER_MESSAGE = {
  id: '11111111-1111-4111-8111-111111111111',
  session_id: MOCK_SESSION.id,
  sender: 'user',
  content: 'Suhu badan saya 38°C sejak semalam. Langkah awal apa yang aman?',
  is_emergency: false,
  sources: [],
  feedback: null,
  created_at: '2026-12-04T07:20:00.000Z',
};

const MOCK_ASSISTANT_MESSAGE = {
  id: '22222222-2222-4222-8222-222222222222',
  session_id: MOCK_SESSION.id,
  sender: 'assistant',
  content: 'Untuk demam ringan (38°C), langkah perawatan awal yang aman:\n- Perbanyak minum air putih [1]\n- Istirahat cukup [2]',
  is_emergency: false,
  sources: [
    { title: 'Panduan Demam Dewasa', source: 'Kemenkes RI' },
    { title: 'Pedoman Perawatan Mandiri', source: 'Puskesmas' },
  ],
  feedback: null,
  created_at: '2026-12-04T07:20:05.000Z',
};

test.describe('Chat Page E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
    await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
    await page.route('**/api/sessions', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: { sessions: [MOCK_SESSION] },
        }),
      });
    });
  });

  test('enforces mandatory DisclaimerModal, sends message with typing indicator, citations, and feedback', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: { user: { ...BASE_USER, disclaimer_accepted_at: null } },
        }),
      });
    });

    let acceptEndpointCallCount = 0;
    await page.route('**/api/auth/accept-disclaimer', async (route) => {
      acceptEndpointCallCount += 1;
      await route.abort();
    });

    await page.route('**/api/chat/messages', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 200));
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Pesan terkirim',
          data: {
            session: MOCK_SESSION,
            user_message: MOCK_USER_MESSAGE,
            assistant_message: MOCK_ASSISTANT_MESSAGE,
          },
        }),
      });
    });

    await page.route(`**/api/chat/messages/${MOCK_ASSISTANT_MESSAGE.id}/feedback`, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Tersimpan',
          data: { message: { ...MOCK_ASSISTANT_MESSAGE, feedback: 'up' } },
        }),
      });
    });

    await page.goto('/chat', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Persetujuan Batasan Medis')).toBeVisible();
    await page.getByRole('button', { name: 'Saya Mengerti & Setuju' }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
    expect(acceptEndpointCallCount).toBe(0);

    // Reload halaman memastikan disclaimer hanya muncul sekali
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('dialog')).not.toBeVisible();

    const chatTextarea = page.getByLabel('Tulis keluhan atau pertanyaan kesehatan Anda');
    await expect(chatTextarea).toHaveCSS('overflow-y', 'hidden');
    await expect(chatTextarea).toHaveCSS('resize', 'none');
    await chatTextarea.fill('Suhu badan saya 38°C sejak semalam. Langkah awal apa yang aman?');
    await page.getByRole('button', { name: 'Kirim' }).click();

    await expect(page.getByText('Nusantara Care sedang mengetik jawaban...')).toBeVisible();
    await expect(page.getByText(/Kemenkes RI — Panduan Demam Dewasa/i)).toBeVisible();

    const helpfulButton = page.getByRole('button', { name: 'Membantu' });
    const helpfulBox = await helpfulButton.boundingBox();
    expect(helpfulBox).not.toBeNull();
    if (helpfulBox !== null) {
      expect(helpfulBox.height).toBeGreaterThanOrEqual(48);
    }

    await helpfulButton.click();
    await expect(page.getByText('Terima kasih atas masukan Anda.')).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test('renders EmergencyAlertCard with tap-to-call 119/118/112 and unlocks input when safe', async ({
    page,
  }) => {
    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Berhasil',
          data: { user: { ...BASE_USER, disclaimer_accepted_at: '2026-12-03T10:00:00.000Z' } },
        }),
      });
    });

    await page.route('**/api/chat/messages', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Peringatan darurat',
          data: {
            session: MOCK_SESSION,
            user_message: {
              ...MOCK_USER_MESSAGE,
              content: 'Dada kiri saya terasa nyeri hebat menjalar ke lengan dan napas terasa sesak.',
            },
            assistant_message: {
              ...MOCK_ASSISTANT_MESSAGE,
              id: '33333333-3333-4333-8333-333333333333',
              content:
                'Gejala Anda memerlukan penanganan medis segera. Segera hubungi ambulans atau menuju IGD terdekat sekarang juga.',
              is_emergency: true,
              sources: [],
            },
          },
        }),
      });
    });

    await page.goto('/chat', { waitUntil: 'domcontentloaded' });

    await page
      .getByLabel('Tulis keluhan atau pertanyaan kesehatan Anda')
      .fill('Dada kiri saya terasa nyeri hebat menjalar ke lengan dan napas terasa sesak.');
    await page.getByRole('button', { name: 'Kirim' }).click();

    await expect(page.getByRole('alert').filter({ hasText: 'Peringatan Darurat' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Hubungi 119/i })).toHaveAttribute('href', 'tel:119');
    await expect(page.getByRole('link', { name: '118' })).toHaveAttribute('href', 'tel:118');
    await expect(page.getByRole('link', { name: '112' })).toHaveAttribute('href', 'tel:112');

    const unlockButton = page.getByRole('button', {
      name: 'Saya Sudah Aman, Lanjutkan Obrolan',
    });
    await expect(unlockButton).toBeVisible();
    await unlockButton.click();

    await expect(
      page.getByLabel('Tulis keluhan atau pertanyaan kesehatan Anda'),
    ).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
