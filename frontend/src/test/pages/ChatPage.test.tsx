import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastContainer } from '../../components/ui/ToastContainer';
import { AuthContext, type AuthContextValue } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';
import { ApiClientError } from '../../services/apiClient';
import * as chatApi from '../../services/chat.api';
import * as sessionApi from '../../services/session.api';
import { authUserSchema, type AuthUser } from '../../types/auth.types';
import {
  chatMessageSchema,
  chatSessionSummarySchema,
  type ChatMessage,
  type ChatSessionSummary,
} from '../../types/chat.types';
import { ChatPage } from '../../pages/chat';

function createMockUser(disclaimerAcceptedAt: string | null): AuthUser {
  return authUserSchema.parse({
    id: '22222222-3333-4444-8555-666666666666',
    full_name: 'Siti Rahmawati',
    email: 'siti.rahma@email.id',
    role: 'user',
    disclaimer_accepted_at: disclaimerAcceptedAt,
    created_at: '2026-12-03T09:00:00.000Z',
  });
}

const MOCK_SESSION: ChatSessionSummary = chatSessionSummarySchema.parse({
  id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
  title: 'Tips meredakan demam ringan di rumah',
  last_message_preview: 'Perbanyak minum air putih.',
  message_count: 2,
  created_at: '2026-12-04T07:00:00.000Z',
  updated_at: '2026-12-04T07:20:00.000Z',
});

const MOCK_USER_MESSAGE: ChatMessage = chatMessageSchema.parse({
  id: '11111111-1111-4111-8111-111111111111',
  session_id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
  sender: 'user',
  content: 'Suhu badan saya 38°C sejak semalam. Langkah awal apa yang aman?',
  is_emergency: false,
  sources: [],
  feedback: null,
  created_at: '2026-12-04T07:20:00.000Z',
});

const MOCK_ASSISTANT_MESSAGE: ChatMessage = chatMessageSchema.parse({
  id: '22222222-2222-4222-8222-222222222222',
  session_id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
  sender: 'assistant',
  content: 'Untuk demam ringan:\n- Perbanyak minum air putih [1]\n- Istirahat cukup [2]',
  is_emergency: false,
  sources: [
    { title: 'Panduan Demam Dewasa', source: 'Kemenkes RI' },
    { title: 'Pedoman Perawatan Mandiri', source: 'Puskesmas' },
  ],
  feedback: null,
  created_at: '2026-12-04T07:20:05.000Z',
});

function renderChatPage(params: {
  readonly initialRoute: string;
  readonly disclaimerAcceptedAt: string | null;
}): { readonly setAuthenticatedUserMock: ReturnType<typeof vi.fn> } {
  const setAuthenticatedUserMock = vi.fn();
  const authContextValue: AuthContextValue = {
    authState: { kind: 'authenticated', user: createMockUser(params.disclaimerAcceptedAt) },
    refreshSession: vi.fn(async () => undefined),
    setAuthenticatedUser: setAuthenticatedUserMock,
    clearAuthenticatedUser: vi.fn(),
    signOut: vi.fn(async () => undefined),
  };

  render(
    <ToastProvider>
      <AuthContext.Provider value={authContextValue}>
        <MemoryRouter initialEntries={[params.initialRoute]}>
          <ToastContainer />
          <Routes>
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/chat/:sessionId" element={<ChatPage />} />
            <Route path="/dashboard" element={<h1>Dashboard</h1>} />
            <Route path="/history" element={<h1>History</h1>} />
            <Route path="/profile" element={<h1>Profile</h1>} />
            <Route path="/login" element={<h1>Login</h1>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </ToastProvider>,
  );

  return { setAuthenticatedUserMock };
}

describe('ChatPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    vi.spyOn(sessionApi, 'fetchChatSessions').mockResolvedValue([MOCK_SESSION]);
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it('langsung mengaktifkan input chat tanpa memblokir dengan DisclaimerModal wajib', async () => {
    renderChatPage({
      initialRoute: '/chat',
      disclaimerAcceptedAt: null,
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).not.toBeDisabled();
  });

  it('memuat ulang riwayat sesi lengkap dengan badge Riwayat dimuat ulang, rujukan sumber, dan feedback', async () => {
    vi.spyOn(sessionApi, 'fetchSessionMessages').mockResolvedValueOnce({
      session: MOCK_SESSION,
      messages: [MOCK_USER_MESSAGE, MOCK_ASSISTANT_MESSAGE],
    });

    const feedbackSpy = vi.spyOn(chatApi, 'submitMessageFeedback').mockResolvedValueOnce({
      ...MOCK_ASSISTANT_MESSAGE,
      feedback: 'up',
    });

    renderChatPage({
      initialRoute: `/chat/${MOCK_SESSION.id}`,
      disclaimerAcceptedAt: '2026-12-03T10:00:00.000Z',
    });

    expect(await screen.findByText('Riwayat dimuat ulang')).toBeInTheDocument();
    expect(screen.getByText(/Kemenkes RI — Panduan Demam Dewasa/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Membantu' }));

    await waitFor(() => {
      expect(feedbackSpy).toHaveBeenCalledWith({
        messageId: MOCK_ASSISTANT_MESSAGE.id,
        feedbackInput: { feedback: 'up' },
      });
    });

    expect(await screen.findByText('Terima kasih atas masukan Anda.')).toBeInTheDocument();
  });

  it('merender EmergencyAlertCard dan mengunci input saat AI mendeteksi gawat darurat, lalu bisa dibuka kembali', async () => {
    const emergencyAssistantMessage = chatMessageSchema.parse({
      id: '33333333-3333-4333-8333-333333333333',
      session_id: MOCK_SESSION.id,
      sender: 'assistant',
      content: 'Segera menuju IGD terdekat atau hubungi 119 sekarang juga.',
      is_emergency: true,
      sources: [],
      feedback: null,
      created_at: '2026-12-04T07:25:00.000Z',
    });

    vi.spyOn(chatApi, 'sendChatMessage').mockResolvedValueOnce({
      session: MOCK_SESSION,
      user_message: {
        ...MOCK_USER_MESSAGE,
        content: 'Dada kiri saya nyeri hebat dan sesak napas',
      },
      assistant_message: emergencyAssistantMessage,
    });

    renderChatPage({
      initialRoute: '/chat',
      disclaimerAcceptedAt: '2026-12-03T10:00:00.000Z',
    });

    const inputEl = screen.getByRole('textbox');
    fireEvent.change(inputEl, {
      target: { value: 'Dada kiri saya nyeri hebat dan sesak napas' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Kirim' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Peringatan Darurat');
    expect(screen.getByRole('link', { name: /Hubungi 119/i })).toHaveAttribute('href', 'tel:119');
    expect(
      screen.getByRole('button', { name: 'Saya Sudah Aman, Lanjutkan Obrolan' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Saya Sudah Aman, Lanjutkan Obrolan' }));
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('mengembalikan teks draft ke input dan menampilkan error toast saat kirim pesan gagal', async () => {
    vi.spyOn(chatApi, 'sendChatMessage').mockRejectedValueOnce(
      new ApiClientError({
        message: 'Terjadi kesalahan pada server. Silakan coba lagi.',
        statusCode: 500,
      }),
    );

    renderChatPage({
      initialRoute: '/chat',
      disclaimerAcceptedAt: '2026-12-03T10:00:00.000Z',
    });

    const inputEl = screen.getByRole('textbox');
    fireEvent.change(inputEl, { target: { value: 'Apakah aman minum air hangat saat demam?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kirim' }));

    expect(
      await screen.findByText('Terjadi kesalahan pada server. Silakan coba lagi.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('Apakah aman minum air hangat saat demam?');
  });

  it('mereset sesi dan pesan menjadi Obrolan Kesehatan Baru saat tombol Obrolan Baru diklik', async () => {
    vi.spyOn(sessionApi, 'fetchSessionMessages').mockResolvedValueOnce({
      session: MOCK_SESSION,
      messages: [MOCK_USER_MESSAGE, MOCK_ASSISTANT_MESSAGE],
    });

    renderChatPage({
      initialRoute: `/chat/${MOCK_SESSION.id}`,
      disclaimerAcceptedAt: null,
    });

    expect(
      await screen.findByText('Suhu badan saya 38°C sejak semalam. Langkah awal apa yang aman?'),
    ).toBeInTheDocument();

    const newChatButtons = screen.getAllByRole('button', { name: 'Obrolan Baru' });
    fireEvent.click(newChatButtons[0]!);

    await waitFor(() => {
      expect(
        screen.getAllByRole('heading', { name: 'Obrolan Kesehatan Baru' }).length,
      ).toBeGreaterThan(0);
    });
    expect(
      screen.queryByText('Suhu badan saya 38°C sejak semalam. Langkah awal apa yang aman?'),
    ).not.toBeInTheDocument();
  });
});
