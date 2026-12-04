# PRD Backend — Nusantara Care

**Versi:** 1.1 (Diperbarui sesuai Dashboard, Profil, Pencarian, Rujukan Sumber & Umpan Balik)  
**Tanggal:** 2 Desember 2026  
**Referensi Utama:** [prd.md](./prd.md) | [prd-frontend.md](./prd-frontend.md)

---

## 1. Tujuan & Tanggung Jawab Backend
Backend Nusantara Care bertugas sebagai API server yang aman, cepat, dan terstruktur untuk:
1. Mengelola autentikasi pengguna berbasis **Supabase Auth** dengan penyimpanan token pada **`HttpOnly` Cookies**.
2. Menegakkan kontrol akses, validasi input (Zod), rate limiting, dan **9-Poin Security Checklist**.
3. Mengelola penyimpanan profil, sesi konsultasi, dan pesan pada **PostgreSQL (Supabase)** dengan **Row Level Security (RLS)**.
4. Menjalankan **Medical Safety Guardrails** (deteksi kasus darurat deterministik + system prompt penolakan diagnosis & resep obat) sebelum dan selama pemanggilan LLM.

---

## 2. Tech Stack Backend
- **Runtime & Bahasa:** Node.js (LTS) + TypeScript (`strict: true`)
- **Framework Web:** Express.js
- **Database & Auth:** PostgreSQL + Supabase Auth (`@supabase/supabase-js`) — registrasi langsung aktif tanpa pengiriman/verifikasi email (menggunakan `auth.admin.createUser` dengan `email_confirm: true` lalu langsung membuat sesi token user)
- **Provider LLM:** Google Gemini API (`@google/genai`, model default `gemini-2.5-flash`, `GEMINI_API_KEY` via `.env`)
- **Validasi Schema:** Zod
- **Keamanan & HTTP:** `cookie-parser`, `cors` (`credentials: true`), `helmet`, `express-rate-limit`
- **Konfigurasi:** `dotenv` (dengan validasi env saat startup menggunakan Zod)

---

## 3. Struktur Folder (Clean Architecture)

```text
backend/
├── src/
│   ├── config/
│   │   ├── env.ts                 # Validasi environment variables via Zod
│   │   └── supabase.ts            # Factory Supabase client (anon/user-scoped)
│   ├── middlewares/
│   │   ├── requireAuth.ts         # Verifikasi cookie token & inject req.user
│   │   ├── requireRole.ts         # Proteksi role (403 jika tidak berhak)
│   │   ├── validate.ts            # Middleware validasi Zod (body/params/query)
│   │   ├── rateLimiter.ts         # authLimiter & chatLimiter (429)
│   │   └── errorHandler.ts        # Global error handler + notFoundHandler (404/500)
│   ├── routes/
│   │   ├── index.ts               # Penggabungan semua router (/api)
│   │   ├── auth.routes.ts         # /api/auth/* (termasuk PATCH /profile)
│   │   ├── dashboard.routes.ts    # /api/dashboard/*
│   │   ├── session.routes.ts      # /api/sessions/*
│   │   └── chat.routes.ts         # /api/chat/* (termasuk feedback)
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── dashboard.controller.ts
│   │   ├── session.controller.ts
│   │   └── chat.controller.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── dashboard.service.ts
│   │   ├── session.service.ts
│   │   ├── chat.service.ts
│   │   └── ai/
│   │       ├── emergencyDetector.ts   # Detektor red-flag deterministik
│   │       ├── medicalPrompt.ts       # System prompt penolakan diagnosis/resep
│   │       └── llmClient.ts           # Adapter panggilan provider LLM (timeout 15s)
│   ├── validators/
│   │   ├── auth.validator.ts
│   │   ├── session.validator.ts
│   │   └── chat.validator.ts
│   ├── types/
│   │   ├── express.d.ts           # Augmentasi req.user
│   │   └── api.types.ts           # DTO & format respons standar
│   ├── utils/
│   │   ├── appError.ts            # Custom AppError(statusCode, message)
│   │   ├── cookies.ts             # Helper setAuthCookies & clearAuthCookies
│   │   └── logger.ts              # Structured logger (tanpa membocorkan secret)
│   ├── app.ts                     # Setup Express app & middlewares
│   └── server.ts                  # Entry point server
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql # Tabel + RLS + Policies + Indexes
├── .env.example
├── .gitignore                     # WAJIB menyertakan .env & .env.*
├── package.json
└── tsconfig.json
```

---

## 4. Skema Database PostgreSQL (Supabase) & RLS Policies

### 4.1 Tabel Aplikasi
1. **`public.profiles`**
   - `id` `UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
   - `full_name` `TEXT NOT NULL`
   - `email` `TEXT NOT NULL UNIQUE`
   - `role` `TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))`
   - `disclaimer_accepted_at` `TIMESTAMPTZ NULL`
   - `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

2. **`public.chat_sessions`**
   - `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
   - `user_id` `UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`
   - `title` `TEXT NOT NULL`
   - `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - Index: `idx_chat_sessions_user_updated ON public.chat_sessions(user_id, updated_at DESC)`

3. **`public.chat_messages`**
   - `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
   - `session_id` `UUID NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE`
   - `user_id` `UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`
   - `role` `TEXT NOT NULL CHECK (role IN ('user', 'assistant'))`
   - `content` `TEXT NOT NULL`
   - `is_emergency` `BOOLEAN NOT NULL DEFAULT FALSE`
   - `sources` `JSONB NOT NULL DEFAULT '[]'::jsonb` *(array rujukan dokumen `[{ title, reference }]` untuk pesan AI)*
   - `feedback` `TEXT NULL CHECK (feedback IN ('up', 'down'))` *(umpan balik 👍/👎 dari pengguna)*
   - `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - Index: `idx_chat_messages_session_created ON public.chat_messages(session_id, created_at ASC)`

### 4.2 Aturan Wajib Row Level Security (RLS)
- **Wajib aktif pada semua tabel:**
  - `ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;`
  - `ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;`
  - `ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;`
- **Policies ketat (dilarang `USING (true)`):**
  - `profiles`:
    - `SELECT`, `UPDATE`: `USING (auth.uid() = id)` dan `WITH CHECK (auth.uid() = id)` (pengguna tidak boleh mengubah kolom `role`).
    - `INSERT`: `WITH CHECK (auth.uid() = id)` (atau dibuat via trigger `AFTER INSERT ON auth.users`).
  - `chat_sessions`:
    - `SELECT`, `INSERT`, `UPDATE`, `DELETE`: `USING (auth.uid() = user_id)` / `WITH CHECK (auth.uid() = user_id)`.
  - `chat_messages`:
    - `SELECT`, `INSERT`, `UPDATE`, `DELETE`: `USING (auth.uid() = user_id)` / `WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.chat_sessions s WHERE s.id = session_id AND s.user_id = auth.uid()))`. *(Kebijakan `UPDATE` dibatasi hanya untuk memperbarui kolom `feedback` pada pesan milik sendiri.)*
- **Catatan Client Supabase di Backend:** Gunakan client terotentikasi dengan JWT user (dari cookie `nc_access_token`) saat mengakses tabel pengguna agar RLS PostgreSQL benar-benar dieksekusi di level database (bukan mem-bypass RLS memakai `service_role` kecuali ada kebutuhan sistem khusus yang diaudit ketat).

---

## 5. Autentikasi & Manajemen Cookie

### 5.1 Pengaturan Cookie
| Nama Cookie | Isi | Flags |
|---|---|---|
| `nc_access_token` | Supabase JWT access token | `HttpOnly: true`, `Secure: isProd`, `SameSite: 'lax'` (atau `'none'` jika cross-site + `Secure: true`), `Path: '/'` |
| `nc_refresh_token` | Supabase refresh token | `HttpOnly: true`, `Secure: isProd`, `SameSite: 'lax'` (atau `'none'` jika cross-site + `Secure: true`), `Path: '/'` |

### 5.2 Middleware `requireAuth`
1. Membaca `nc_access_token` (dan `nc_refresh_token`) dari `req.cookies`.
2. Jika tidak ada token → langsung kembalikan `401` (`"Sesi tidak valid, silakan login kembali"`).
3. Verifikasi `nc_access_token` melalui `supabase.auth.getUser(accessToken)`.
4. Jika `access_token` kedaluwarsa namun `nc_refresh_token` ada → coba `supabase.auth.refreshSession({ refresh_token })`; jika berhasil, perbarui kedua cookie `HttpOnly` dan lanjutkan; jika gagal, bersihkan cookie dan kembalikan `401`.
5. Ambil profil minimal (`id`, `email`, `full_name`, `role`, `disclaimer_accepted_at`) lalu simpan pada `req.user` dan token aktif pada `req.accessToken`.
6. **Aturan keras:** `user_id` di seluruh controller/service WAJIB berasal dari `req.user.id`, tidak pernah dari `req.body`, `req.params`, atau `req.query`.

---

## 6. Kontrak API & Standar Respons

### 6.1 Format Respons Standar
**Sukses:**
```json
{
  "success": true,
  "message": "Registrasi berhasil",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Password minimal 6 karakter",
  "errors": [
    { "field": "password", "message": "Password minimal 6 karakter" }
  ]
}
```
*(Field `errors` opsional, disertakan saat validasi `400`.)*

### 6.2 Tabel Kode Status HTTP Wajib
| Kode | Penggunaan | Contoh Pesan ke Klien |
|---|---|---|
| `200` | GET, PATCH/PUT, DELETE, Login, Logout berhasil | `"Login berhasil"`, `"Sesi konsultasi berhasil dihapus"` |
| `201` | Registrasi atau pembuatan pesan/sesi baru | `"Registrasi berhasil"`, `"Pesan berhasil dikirim"` |
| `400` | Validasi Zod gagal / parameter UUID tidak valid | `"Password minimal 6 karakter"` |
| `401` | Belum login, cookie invalid/expired, kredensial salah | `"Email atau password salah"` |
| `403` | Sudah login tapi tidak berhak (role / belum setuju disclaimer) | `"Hanya admin yang boleh"`, `"Harap setujui disclaimer medis terlebih dahulu"` |
| `404` | Rute tidak ada atau data tidak ditemukan / bukan milik user | `"Sesi konsultasi tidak ditemukan"` |
| `409` | Konflik data (email sudah terdaftar) | `"Email sudah terdaftar"` |
| `429` | Melebihi batas rate limit | `"Coba lagi 15 menit lagi"` |
| `500` | Kesalahan server / LLM / konfigurasi | Production: `"Terjadi kesalahan pada server. Silakan coba lagi."` *(Log server wajib mencatat penyebab asli, mis. `"Gagal login: Invalid API key"`)* |

### 6.3 Daftar Endpoint

#### A. Health Check (Publik)
- **`GET /api/health`**
  - Auth: Publik
  - Respons `200`: `{ "success": true, "message": "OK", "data": { "status": "healthy" } }`

#### B. Autentikasi (`/api/auth`)
1. **`POST /api/auth/register`**
   - Auth: Publik | Rate Limit: `authLimiter` (mis. 10 req / 15 menit per IP)
   - Body (Zod): `{ full_name: string (min 2, max 100), email: email, password: string (min 6, max 72) }`
   - Respons `201`: Set cookies `HttpOnly`, kembalikan `{ id, full_name, email, role, disclaimer_accepted_at }`, pesan `"Registrasi berhasil"`.
   - Error: `400` (input tidak valid), `409` (`"Email sudah terdaftar"`), `429`, `500`.

2. **`POST /api/auth/login`**
   - Auth: Publik | Rate Limit: `authLimiter` (mis. 5 req / 15 menit per IP)
   - Body (Zod): `{ email: email, password: string (min 6) }`
   - Respons `200`: Set cookies `HttpOnly`, kembalikan `{ id, full_name, email, role, disclaimer_accepted_at }`, pesan `"Login berhasil"`.
   - Error: `400`, `401` (`"Email atau password salah"`), `429`, `500`.

3. **`GET /api/auth/me`**
   - Auth: **`requireAuth`**
   - Respons `200`: Kembalikan profil aman `{ id, full_name, email, role, disclaimer_accepted_at }`.
   - Error: `401`, `500`.

4. **`POST /api/auth/logout`**
   - Auth: **`requireAuth`** (tetap aman membersihkan cookie jika sesi sudah tidak valid)
   - Proses: Revoke sesi via Supabase Auth + hapus cookie `nc_access_token` dan `nc_refresh_token`.
   - Respons `200`: `{ "success": true, "message": "Logout berhasil", "data": null }`.

5. **`POST /api/auth/accept-disclaimer`**
   - Auth: **`requireAuth`**
   - Proses: `UPDATE profiles SET disclaimer_accepted_at = NOW() WHERE id = req.user.id`
   - Respons `200`: `{ disclaimer_accepted_at: "<ISO timestamp>" }`, pesan `"Disclaimer medis telah disetujui"`.

6. **`PATCH /api/auth/profile`**
   - Auth: **`requireAuth`**
   - Body (Zod): `{ full_name: string (trimmed, min 2, max 100) }`
   - Proses: `UPDATE profiles SET full_name = $1, updated_at = NOW() WHERE id = req.user.id RETURNING id, full_name, email, role, disclaimer_accepted_at` *(kolom `role` dan `email` tidak boleh diubah oleh endpoint ini)*.
   - Respons `200`: `{ id, full_name, email, role, disclaimer_accepted_at }`, pesan `"Profil berhasil diperbarui"`.
   - Error: `400`, `401`, `500`.

#### C. Dashboard (`/api/dashboard`)
1. **`GET /api/dashboard/summary`**
   - Auth: **`requireAuth`**
   - Proses: Mengambil maksimal 4 sesi terbaru milik `req.user.id` (`updated_at DESC` beserta ringkasan pesan terakhir & jumlah pesan) serta daftar topik/FAQ populer terkurasi.
   - Respons `200`: `{ recent_sessions: [{ id, title, last_snippet, message_count, updated_at }], popular_faqs: [{ id, question, category }] }`.
   - Error: `401`, `500`.

#### D. Sesi Konsultasi (`/api/sessions`)
1. **`GET /api/sessions`** *(mendukung query opsional `?q=<keyword>`)*
   - Auth: **`requireAuth`**
   - Query: Ambil sesi dengan `.eq('user_id', req.user.id)` (jika `q` dikirim, filter `title` *case-insensitive* menggunakan parameterized `ilike`), diurutkan `updated_at DESC`.
   - Respons `200`: Array `[{ id, title, last_snippet, message_count, created_at, updated_at }]`.

2. **`GET /api/sessions/:sessionId/messages`**
   - Auth: **`requireAuth`** | Validasi `sessionId` format UUID (`400` jika tidak valid)
   - Proses: Verifikasi sesi ada dengan `.eq('id', sessionId).eq('user_id', req.user.id)`. Jika tidak ada → `404` (`"Sesi konsultasi tidak ditemukan"`). Ambil pesan terurut `created_at ASC`.
   - Respons `200`: `{ session: { id, title, updated_at }, messages: [{ id, role, content, is_emergency, sources, feedback, created_at }] }`.

3. **`DELETE /api/sessions/:sessionId`**
   - Auth: **`requireAuth`** | Validasi `sessionId` format UUID (`400` jika tidak valid)
   - Proses: `DELETE FROM chat_sessions WHERE id = sessionId AND user_id = req.user.id RETURNING id`. Jika 0 baris terhapus → `404` (`"Sesi konsultasi tidak ditemukan"`).
   - Respons `200`: `{ "success": true, "message": "Sesi konsultasi berhasil dihapus", "data": { "id": sessionId } }`.

#### E. Chatbot Kesehatan (`/api/chat`)
1. **`POST /api/chat/messages`**
   - Auth: **`requireAuth`** | Rate Limit: `chatLimiter` (**20 pesan / 15 menit** per user)
   - Cek Disclaimer: Jika `req.user.disclaimer_accepted_at === null` → kembalikan `403` (`"Harap setujui disclaimer medis terlebih dahulu"`).
   - Body (Zod): `{ session_id?: string (uuid, opsional), message: string (trimmed, min 1, max 1000) }`
   - Proses:
     1. Jika `session_id` tidak dikirim: buat sesi baru dengan `user_id = req.user.id` dan `title` dari 50 karakter pertama `message`.
     2. Jika `session_id` dikirim: verifikasi sesi milik `req.user.id`; jika tidak ada → `404` (`"Sesi konsultasi tidak ditemukan"`).
     3. Simpan pesan user (`role: 'user'`, `user_id: req.user.id`).
     4. Jalankan **Emergency Red-Flag Detector** deterministik:
        - Jika terdeteksi darurat: langsung susun respons darurat standar (IGD terdekat + **118 / 119 / 112**), set `is_emergency: true`, `sources: []` (tidak bergantung pada LLM).
        - Jika tidak darurat: ambil maksimal 10 pesan terakhir sesi sebagai konteks, panggil LLM dengan Medical System Prompt dan timeout 15 detik, ekstrak/sertakan rujukan sumber dokumen (`sources`), set `is_emergency: false`.
     5. Simpan respons AI (`role: 'assistant'`, `is_emergency`, `sources`), perbarui `chat_sessions.updated_at`.
   - Respons `201`:
     ```json
     {
       "success": true,
       "message": "Pesan berhasil dikirim",
       "data": {
         "session": { "id": "...", "title": "...", "updated_at": "..." },
         "user_message": { "id": "...", "role": "user", "content": "...", "is_emergency": false, "sources": [], "feedback": null, "created_at": "..." },
         "assistant_message": {
           "id": "...",
           "role": "assistant",
           "content": "...",
           "is_emergency": false,
           "sources": [
             { "title": "Kemenkes RI — Panduan Penanganan Demam Dewasa", "reference": "Kemenkes RI" }
           ],
           "feedback": null,
           "created_at": "..."
         }
       }
     }
     ```
   - Error: `400`, `401`, `403`, `404`, `429`, `500`.

2. **`PATCH /api/chat/messages/:messageId/feedback`**
   - Auth: **`requireAuth`** | Validasi `messageId` format UUID (`400` jika tidak valid)
   - Body (Zod): `{ feedback: z.enum(['up', 'down']).nullable() }`
   - Proses: `UPDATE chat_messages SET feedback = $1 WHERE id = $2 AND user_id = req.user.id AND role = 'assistant' RETURNING id, feedback`. Jika 0 baris → `404` (`"Pesan tidak ditemukan"`).
   - Respons `200`: `{ id: messageId, feedback }`, pesan `"Umpan balik berhasil disimpan"`.
   - Error: `400`, `401`, `404`, `500`.

---

## 7. Medical Safety Guardrails di Backend

### 7.1 Detektor Darurat Deterministik (`emergencyDetector.ts`)
Mendeteksi pola kata kunci / frasa Bahasa Indonesia (case-insensitive, normalisasi spasi) untuk kategori red-flag:
- **Kardiovaskular / Pernapasan:** nyeri dada hebat/menjalar ke lengan/rahang, sesak napas berat/tidak bisa bernapas, bibir/kuku membiru.
- **Neurologis / Kesadaran:** pingsan, tidak sadarkan diri, kejang, wajah mencong sebelah, bicara pelo mendadak, lumpuh mendadak.
- **Trauma / Perdarahan / Alergi:** perdarahan hebat/tidak berhenti, muntah darah, bengkak tenggorokan/wajah akibat alergi berat (anafilaksis), keracunan/overdosis.
- **Kesehatan Mental Darurat:** keinginan bunuh diri, ingin mengakhiri hidup, menyakiti diri sendiri.

Respons darurat wajib mencantumkan:
- Peringatan jelas bahwa gejala yang disebutkan bisa merupakan kondisi gawat darurat medis.
- Instruksi segera ke **IGD rumah sakit terdekat** atau menghubungi **118 / 119 (Ambulans Kemenkes) / 112 (Darurat Nasional)**.
- Untuk indikasi krisis kesehatan mental, sertakan pula anjuran menghubungi layanan konseling darurat **SEJIWA 119 ext 8** atau orang terdekat.

### 7.2 System Prompt Medis (`medicalPrompt.ts`)
Aturan wajib di dalam system prompt LLM:
- Berperan sebagai asisten informasi kesehatan awal **Nusantara Care** dalam Bahasa Indonesia yang empatik, sederhana, dan mudah dipahami usia 18–60 tahun.
- **DILARANG** memberikan diagnosis medis pasti.
- **DILARANG** meresepkan obat keras, antibiotik, atau dosis obat spesifik.
- Selalu akhiri atau sertakan anjuran berkonsultasi dengan dokter/fasilitas kesehatan jika keluhan berlanjut, memburuk, atau membuat khawatir.

---

## 8. Checklist Keamanan Backend & SQL (9 Poin Wajib)
1. [ ] Semua tabel (`profiles`, `chat_sessions`, `chat_messages`) mengaktifkan `ENABLE ROW LEVEL SECURITY`.
2. [ ] Tidak ada policy RLS longgar (`USING (true)`); semua policy berbasis `auth.uid()`.
3. [ ] Semua respons API memakai DTO eksplisit; tidak ada token/secret/stack trace bocor di respons production.
4. [ ] Semua endpoint privat menggunakan middleware `requireAuth`.
5. [ ] Tidak ada `user_id` diambil dari `req.body`, `req.params`, atau `req.query`.
6. [ ] Semua query `UPDATE` dan `DELETE` menyertakan filter kepemilikan `.eq('user_id', req.user.id)` (atau `.eq('id', req.user.id)` pada `profiles`).
7. [ ] Tidak ada empty `catch` atau error yang disamarkan menjadi HTTP `200`; seluruh error dicatat di server log dan dikembalikan dengan status code akurat.
8. [ ] Tidak ada API key / secret hardcoded di kode; seluruh konfigurasi divalidasi dari `process.env`.
9. [ ] `.env` masuk di `.gitignore` dan tidak di-commit; `.env.example` tersedia.
