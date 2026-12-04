# AGENTS.md — Aturan Pengembangan Nusantara Care

Dokumen ini adalah panduan wajib bagi seluruh AI agent dan pengembang yang bekerja pada repositori **Nusantara Care**. Seluruh implementasi kode, skema database, API, dan UI **wajib** mematuhi aturan yang bersumber dari spesifikasi di folder `spec/` dan sistem desain di `DESIGN.md`.

---

## 1. Sumber Kebenaran (Source of Truth)

Sebelum menulis atau mengubah kode, selalu rujuk dokumen berikut:
- `spec/prd.md` — Ringkasan produk, user stories, medical safety guardrails, 9-poin security checklist, dan keputusan konfigurasi MVP.
- `spec/prd-backend.md` — Arsitektur backend, skema PostgreSQL + RLS, kontrak API, validasi, dan guardrail AI.
- `spec/prd-frontend.md` — Arsitektur frontend, routing, validasi form, spesifikasi 6 halaman inti, dan checklist keamanan frontend.
- `DESIGN.md` — Sistem desain **"Loka Sehat Nusantara"** (token warna, tipografi, spacing, layout, aksesibilitas).
- `PRODUCT.md` — Persona pengguna (usia 18–60 tahun), prinsip produk, dan batasan MVP.
- `design/01-*.png` s.d. `design/06-*.png` — Mockup UI yang sudah disetujui untuk 6 permukaan inti.

---

## 2. Konteks Produk & Batasan Ruang Lingkup (MVP)

- **Produk:** Nusantara Care — aplikasi web chatbot informasi kesehatan awal berbasis AI yang sederhana, cepat, responsif, dan ramah pengguna usia **18–60 tahun**.
- **Bahasa Antarmuka & Pesan:** Bahasa Indonesia yang hangat, jelas, dan mudah dipahami.
- **Prinsip Demo MVP:** Jaga implementasi tetap **simple & clean** (hindari over-engineering), namun 100% patuh pada keamanan, keselamatan medis, dan aturan UI.
- **6 Permukaan Inti (In Scope):**
  1. Landing / Get Started (`/`)
  2. Autentikasi Login & Register (`/login`, `/register`)
  3. Dashboard Ringkasan + Loading Skeleton (`/dashboard`)
  4. History Chat + Pencarian + Empty State (`/history`)
  5. Ruang Obrolan AI (`/chat` & `/chat/:sessionId`)
  6. Profil, Logout & Tentang/About (`/profile`)
- **Out of Scope (JANGAN DIIMPLEMENTASIKAN pada MVP):**
  - Konsultasi live (chat/video call) dengan dokter manusia.
  - Resep digital, pembelian obat, integrasi apotek/pembayaran.
  - Unggah gambar/PDF hasil lab, rontgen, atau foto luka.
  - Integrasi EMR rumah sakit / SATUSEHAT.
  - Aplikasi mobile native (Android/iOS), login sosial (OAuth Google/Apple), reset password OTP SMS, dan dashboard admin web penuh.

---

## 3. Medical Safety Guardrails (WAJIB & TIDAK BISA DITAWAR)

Nusantara Care **bukan pengganti dokter maupun tenaga medis profesional**.

1. **Persetujuan Disclaimer Medis Persisten:**
   - Pengguna wajib menyetujui disclaimer sebelum mengirim pesan chat pertama (`profiles.disclaimer_accepted_at` dicatat via `POST /api/auth/accept-disclaimer`).
   - **Frontend:** Tampilkan `DisclaimerModal` (*non-dismissible*) saat `user.disclaimer_accepted_at === null` dan nonaktifkan input chat; setelah disetujui, tetap tampilkan `MedicalDisclaimerBanner` permanen di ruang chat.
   - **Backend:** Jika `req.user.disclaimer_accepted_at === null` pada `POST /api/chat/messages`, wajib tolak dengan `403` (`"Harap setujui disclaimer medis terlebih dahulu"`).

2. **Penolakan Diagnosis Pasti & Resep Obat (`medicalPrompt.ts`):**
   - System prompt LLM wajib melarang keras pemberian diagnosis medis pasti ("Anda menderita penyakit X") dan melarang peresepan obat keras, antibiotik, atau dosis obat spesifik.
   - AI hanya memberikan informasi edukatif umum, langkah perawatan mandiri ringan yang aman, serta anjuran pemeriksaan ke dokter/fasilitas kesehatan.

3. **Deteksi Gawat Darurat Deterministik (`emergencyDetector.ts`):**
   - Deteksi red-flag wajib dijalankan **secara deterministik di backend sebelum memanggil LLM** (tidak boleh bergantung pada LLM).
   - Kategori red-flag:
     - Kardiovaskular/pernapasan: nyeri dada hebat/menjalar, sesak napas berat/tidak bisa bernapas, bibir/kuku membiru.
     - Neurologis/kesadaran: pingsan, tidak sadarkan diri, kejang, wajah mencong sebelah, bicara pelo mendadak, lumpuh mendadak.
     - Trauma/perdarahan/alergi: perdarahan hebat/tidak berhenti, muntah darah, bengkak tenggorokan/wajah (anafilaksis), keracunan/overdosis.
     - Kesehatan mental darurat: keinginan bunuh diri, ingin mengakhiri hidup, menyakiti diri sendiri.
   - Saat terdeteksi: langsung kembalikan `is_emergency: true`, `sources: []`, instruksi segera ke **IGD terdekat** atau menghubungi **118 / 119 / 112** (tambahkan **SEJIWA 119 ext 8** untuk krisis kesehatan mental), **tanpa** saran perawatan rumahan yang menunda pertolongan.
   - **Frontend:** Render `EmergencyAlertCard` dengan `role="alert"`, latar `#FEF2F2`, border `#B91C1C`, header `#991B1B`, tombol tap-to-call `≥48px` (`tel:119`, `tel:118`, `tel:112`), serta kunci sementara input chat dengan opsi buka kembali bila pengguna sudah aman.

---

## 4. Tech Stack & Arsitektur Folder

### 4.1 Standar Kode Umum & Strong Typing TypeScript
- **TypeScript (`strict: true`)** untuk backend dan frontend. **Dilarang menggunakan tipe `any`.**
- **Wajib mengikuti skill `.agents/skills/typescript-best-practices/SKILL.md`** saat membaca, menulis, atau merefaktor file `.ts`/`.tsx`.
- **Strong Type & Penamaan Variabel Spesifik Domain:**
  - Gunakan strong type untuk setiap variabel, parameter, nilai kembali (*return type*), dan state untuk meminimalkan error (gunakan branded types seperti `UserId`, `SessionId`, `MessageId`, discriminated unions dengan `kind` untuk state, `z.infer` dari schema Zod, `unknown` untuk data eksternal, dan `satisfies` alih-alih `as`).
  - Beri nama variabel secara deskriptif sesuai domain & tipenya (mis. `validatedSessionId: SessionId`, `authenticatedUser: AuthUser`, `emergencyResult: EmergencyDetectionResult`); hindari nama generik tanpa tipe jelas seperti `data`, `res`, `item`, `temp`.
- Terapkan *separation of concerns*, fungsi pendek dengan tanggung jawab tunggal, kode bersih dan mudah dirawat.

### 4.2 Backend (`backend/`)
- **Stack:** Node.js (LTS), TypeScript, Express.js, Zod, `@supabase/supabase-js`, `@google/genai` (model default `gemini-2.5-flash`, `GEMINI_API_KEY`, timeout maksimal **15 detik**, konteks maks **10 pesan terakhir**), `cookie-parser`, `cors` (`credentials: true`), `helmet`, `express-rate-limit`, `dotenv` (validasi env saat startup via Zod).
- **Konfigurasi Demo:** Registrasi akun langsung aktif tanpa provider/verifikasi email (backend membuat akun langsung terkonfirmasi via `auth.admin.createUser` dengan `email_confirm: true`, lalu segera login untuk mengeluarkan cookie sesi `201`; seluruh query tabel tetap memakai JWT user agar RLS ditegakkan).
- **Struktur Folder Wajib:**
  - `src/config/` (`env.ts`, `supabase.ts`)
  - `src/middlewares/` (`requireAuth.ts`, `requireRole.ts`, `validate.ts`, `rateLimiter.ts`, `errorHandler.ts`)
  - `src/routes/` (`index.ts`, `auth.routes.ts`, `dashboard.routes.ts`, `session.routes.ts`, `chat.routes.ts`)
  - `src/controllers/` (`auth`, `dashboard`, `session`, `chat`)
  - `src/services/` (`auth`, `dashboard`, `session`, `chat`, dan `ai/emergencyDetector.ts`, `ai/medicalPrompt.ts`, `ai/llmClient.ts`)
  - `src/validators/` (`auth`, `session`, `chat`)
  - `src/types/` (`express.d.ts`, `api.types.ts`)
  - `src/utils/` (`appError.ts`, `cookies.ts`, `logger.ts`)
  - `supabase/migrations/001_initial_schema.sql`

### 4.3 Frontend (`frontend/`)
- **Stack:** React.js (Vite), TypeScript, Tailwind CSS, React Hook Form (`react-hook-form` + `@hookform/resolvers/zod`), Zod, Axios (`withCredentials: true`, `timeout: 20000`), React Router (`react-router-dom`).
- **Struktur Folder Wajib:**
  - `src/components/` (`ui/`, `layout/`, `auth/`, `dashboard/`, `history/`, `profile/`, `chat/`)
  - `src/context/` (`AuthContext.tsx`, `ToastContext.tsx`)
  - `src/hooks/` (`useAuth.ts`, `useToast.ts`, `useDashboardSummary.ts`, `useChatSessions.ts`, `useChatMessages.ts`)
  - `src/pages/` (`LandingPage`, `LoginPage`, `RegisterPage`, `DashboardPage`, `HistoryPage`, `ChatPage`, `ProfilePage`, `NotFoundPage`)
  - `src/schemas/` (`auth.schema.ts`, `chat.schema.ts`)
  - `src/services/` (`apiClient.ts`, `auth.api.ts`, `dashboard.api.ts`, `session.api.ts`, `chat.api.ts`)
  - `src/types/` (`auth.types.ts`, `chat.types.ts`)

---

## 5. Aturan Keamanan Wajib (Security Checklists)

Setiap perubahan pada SQL, Backend, dan Frontend **wajib** diaudit terhadap checklist di bawah ini. Jika ditemukan pelanggaran, perbaiki segera sebelum melanjutkan.

### 5.1 9-Poin Security Checklist (SQL & Backend)
1. **RLS Wajib Aktif:** Semua tabel (`public.profiles`, `public.chat_sessions`, `public.chat_messages`) wajib memiliki `ENABLE ROW LEVEL SECURITY`.
2. **Dilarang Policy Longgar (`USING (true)`):** Seluruh policy RLS wajib membatasi akses berdasarkan `auth.uid() = user_id` (atau `auth.uid() = id` pada `profiles`, tanpa mengizinkan user mengubah kolom `role`). Gunakan Supabase client terotentikasi dengan JWT user (`nc_access_token`) agar RLS dieksekusi di level DB; jangan bypass RLS memakai `service_role`.
3. **Tidak Ada Kebocoran Data Sensitif:** Gunakan seleksi kolom eksplisit (DTO). Dilarang mengembalikan `access_token`, `refresh_token`, `service_role_key`, password, atau stack trace/detail konfigurasi internal pada respons HTTP di production.
4. **Proteksi `requireAuth`:** Seluruh endpoint **kecuali** `GET /api/health`, `POST /api/auth/register`, dan `POST /api/auth/login` wajib melewati middleware `requireAuth`.
5. **Sumber `user_id` Tunggal:** Dilarang keras mengambil `user_id` dari `req.body`, `req.params`, atau `req.query`; wajib selalu dari `req.user.id`.
6. **Filter Kepemilikan pada `UPDATE`/`DELETE`:** Setiap query `UPDATE` dan `DELETE` di backend wajib menyertakan `.eq('user_id', req.user.id)` (atau `.eq('id', req.user.id)` pada `profiles`) sebagai *defense-in-depth* selain RLS.
7. **Dilarang Menyamarkan Error:** Tidak boleh ada empty `catch` atau mengembalikan HTTP `200` saat terjadi kegagalan. Semua error wajib dicatat di server log dan dipetakan ke status HTTP yang akurat.
8. **Tidak Ada Rahasia di Kode:** Dilarang hardcode API key, secret, password, atau kredensial; semua wajib melalui `process.env` dan divalidasi saat startup.
9. **Perlindungan `.env`:** File `.env` dan `.env.*` (kecuali `.env.example`) wajib berada di `.gitignore` dan tidak pernah di-commit.

### 5.2 7-Poin Security Checklist (Frontend)
1. **Dilarang Simpan Token di Browser Storage:** Tidak boleh menyimpan token/JWT di `localStorage`, `sessionStorage`, atau `document.cookie` via JS. Autentikasi hanya melalui `HttpOnly` cookies (`nc_access_token`, `nc_refresh_token`).
2. **`withCredentials: true`:** Instance Axios wajib mengaktifkan `withCredentials: true`.
3. **Tidak Mengirim `user_id`:** Frontend tidak pernah mengirim `user_id` pada body, params, atau query request.
4. **Tidak Ada Rahasia di `VITE_*`:** Variabel environment frontend hanya boleh berisi konfigurasi publik (seperti `VITE_API_BASE_URL`), tidak boleh berisi API key LLM atau `service_role`.
5. **Anti-XSS:** Dilarang menggunakan `dangerouslySetInnerHTML` saat merender pesan pengguna maupun jawaban AI.
6. **Penanganan Error Eksplisit:** Tidak ada error API yang ditelan diam-diam; tampilkan feedback error yang jelas ke pengguna.
7. **`.env` Frontend di `.gitignore`:** Jangan pernah commit `.env` frontend; sediakan `.env.example`.

---

## 6. Standar API, Status HTTP, Cookie & Rate Limit

### 6.1 Format Respons JSON Konsisten
- **Sukses:** `{ "success": true, "message": "...", "data": ... }`
- **Error:** `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }` (`errors` opsional, wajib saat validasi `400`).

### 6.2 Kode Status HTTP Wajib
- `200` — GET, PATCH/PUT, DELETE, Login, Logout berhasil.
- `201` — Registrasi akun baru atau pengiriman pesan/pembuatan sesi baru.
- `400` — Validasi Zod gagal atau format UUID parameter tidak valid.
- `401` — Belum login, cookie invalid/expired, atau kredensial salah (`"Email atau password salah"` — jangan bocorkan apakah email terdaftar).
- `403` — Sudah login tapi tidak berhak (role atau belum menyetujui disclaimer).
- `404` — Rute tidak ada, atau data tidak ditemukan / bukan milik user (`"Sesi konsultasi tidak ditemukan"`).
- `409` — Konflik data (`"Email sudah terdaftar"`).
- `429` — Rate limit terlampaui (`"Coba lagi 15 menit lagi"`).
- `500` — Kesalahan server/LLM/konfigurasi. Di production kembalikan `"Terjadi kesalahan pada server. Silakan coba lagi."`, namun **wajib log detail penyebab asli di server** tanpa membocorkan secret.

### 6.3 Pengaturan Cookie & Rate Limit
- **Cookies:** `nc_access_token` dan `nc_refresh_token` dengan `HttpOnly: true`, `SameSite: 'lax'` (atau `'none'` + `Secure: true` jika cross-site), `Secure: NODE_ENV === 'production'`, `Path: '/'`.
- **Rate Limits:**
  - `POST /api/auth/register`: 10 req / 15 menit per IP.
  - `POST /api/auth/login`: 5 req / 15 menit per IP.
  - `POST /api/chat/messages`: **20 pesan / 15 menit** per user.

### 6.4 Daftar Endpoint Wajib
- `GET /api/health` (Publik)
- `POST /api/auth/register` (Publik, `authLimiter`)
- `POST /api/auth/login` (Publik, `authLimiter`)
- `GET /api/auth/me` (`requireAuth`)
- `POST /api/auth/logout` (`requireAuth`)
- `POST /api/auth/accept-disclaimer` (`requireAuth`)
- `PATCH /api/auth/profile` (`requireAuth`, hanya ubah `full_name`)
- `GET /api/dashboard/summary` (`requireAuth`)
- `GET /api/sessions` (`requireAuth`, dukung `?q=<keyword>` dengan parameterized `ilike`)
- `GET /api/sessions/:sessionId/messages` (`requireAuth`, validasi UUID)
- `DELETE /api/sessions/:sessionId` (`requireAuth`, validasi UUID)
- `POST /api/chat/messages` (`requireAuth`, `chatLimiter`, cek disclaimer)
- `PATCH /api/chat/messages/:messageId/feedback` (`requireAuth`, validasi UUID, `feedback: 'up' | 'down' | null`)

---

## 7. Aturan UI Design, Aksesibilitas & Usabilitas ("Loka Sehat Nusantara")

Seluruh implementasi frontend wajib mengikuti `DESIGN.md`, `spec/prd-frontend.md`, dan mockup di `design/01-*.png`–`06-*.png`:

1. **Palet Warna & Kontras (WCAG AA `≥ 4.5:1`):**
   - Navigation Shell: Deep Botanical Pine `#0B3B32`, teks `#F5F2EB`, muted `#B6CEC8`, elevated `#144F44`, border `#1E6356`, aksen dot Warm Marigold `#F5B73B`.
   - Primary CTA: Rich Jade-Pine `#0D5C4B` (teks `#FFFFFF`), tint `#E4EFEA` (teks `#0B3B32`).
   - Permukaan Tonal: Canvas Warm Limestone `#F4F0E8`, lembaran baca Warm Ivory `#FFFDF9`, panel sekunder Warm Sandstone `#EAE4D7`, hairline `#DDD6C8`, input border `#B8AFA0`.
   - Teks: Utama `#14231F`, Sekunder `#3F524C`.
   - Status: Sukses (`#E6F7EE` / `#047857` / `#064E3B`), Error & Darurat (`#FEF2F2` / `#B91C1C` / `#7F1D1D`, header darurat `#991B1B`), Disclaimer/Peringatan (`#FEF5E7` / `#C27803` / `#78350F`).
2. **Skala Tipografi Ketat (HANYA 4 ukuran di seluruh UI):**
   - `14px` (label, metadata, chip sitasi, toast, banner ringkas), `16px` (teks isi utama, input, tombol, bubble chat), `20px` (subjudul, judul panel/header mobile), `24px` (judul halaman H1).
   - Font: `Noto Sans Display` (heading), `Noto Sans` (body/UI), `ui-monospace` / `DejaVu Sans Mono` (jam, indeks `01`–`04`, sitasi `[1]`, nomor darurat).
3. **Spacing, Radius & Tombol:**
   - Semua `margin`, `padding`, dan `gap` wajib **kelipatan `8px`** (`8, 16, 24, 32, 48, 64`).
   - `border-radius: 8px` seragam pada seluruh komponen.
   - **Maksimal 1 tombol utama solid (`#0D5C4B`) per layar.**
   - **Target sentuh minimal `48×48px`** untuk semua tombol, input, tab navigasi, tombol hapus, toggle password, dan tombol umpan balik 👍/👎 (FAB mobile `56px`).
4. **Responsif & Aksesibilitas:**
   - Mendukung `360px`–`1440px` tanpa *horizontal overflow*.
   - Desktop (`≥1024px`): Sidebar tetap `248px` (`#0B3B32`).
   - Mobile (`360px`–`767px`): Top Anchor Bar `64px` (`#0B3B32`) + Bottom Navigation Bar `64px` (3 menu: `Dashboard`, `Riwayat`, `Profil`).
   - Label form eksplisit di atas kolom input (bukan hanya placeholder) dan `focus-visible:ring-2` yang jelas pada semua elemen interaktif.
5. **State & Fitur UI Wajib:**
   - **Loading Skeleton** di Dashboard saat memuat `/api/dashboard/summary`.
   - **Empty State** di History saat hasil pencarian/riwayat kosong (dengan CTA `"Mulai Obrolan Baru"` dan `"Reset Pencarian"`).
   - **Error Toast** untuk setiap kegagalan API/jaringan; pada form chat, kembalikan teks pesan pengguna ke input saat gagal kirim.
   - **Success Toast** saat berhasil **register**, **login**, dan **update profile**.
   - **Ruang Chat:** indikator `"sedang mengetik"` (`TypingIndicator`), chip rujukan sumber dokumen (`SourceCitationList`), tombol umpan balik 👍/👎 (`FeedbackButtons`), pemuatan ulang riwayat lengkap saat membuka sesi lama (`"Riwayat dimuat ulang"`), dan kartu darurat `EmergencyAlertCard`.
   - **Halaman About (`/profile`):** menampilkan identitas pembuat **`Tim Pengembang Nusantara Care`** dan 3 poin **Disclaimer Medis** lengkap.

---

## 8. Aturan Validasi Input (Sinkron Frontend & Backend)

- `full_name`: `string`, trim, min `2`, max `100` karakter.
- `email`: `string`, trim, format email valid.
- `password`: `string`, min `6`, max `72` karakter (login: min `6`).
- `message`: `string`, trim, min `1`, max `1000` karakter.
- `sessionId` / `messageId`: format UUID valid (`400` jika tidak valid).
- `feedback`: `'up' | 'down' | null`.

---

## 9. Review, Testing Wajib (TypeScript Test & Playwright), & Aturan Atomic Commit

Setiap kali selesai menulis atau mengubah kode, agent **wajib** menjalankan siklus review, testing, perbaikan, dan commit berikut secara disiplin:

### 9.1 Review & Testing Wajib Setelah Coding
1. **TypeScript Typecheck & Automated Tests (Unit/Integration):**
   - Jalankan `tsc --noEmit` pada `backend/` dan `frontend/` tanpa error.
   - Jalankan suite **TypeScript test** (unit & integration test untuk validator Zod, `emergencyDetector.ts`, service/controller backend, serta utilitas/komponen frontend).
2. **Playwright E2E & UI Verification:**
   - Jalankan pengujian **Playwright** pada build/aplikasi yang berjalan untuk memverifikasi alur nyata pengguna (Landing, Register/Login + toast, Dashboard + skeleton, History + pencarian + empty state, Disclaimer modal, Chat AI + typing indicator + rujukan sumber + feedback 👍/👎 + kartu darurat, Profil/About + logout) pada viewport mobile (`360px`) dan desktop (`1440px`) tanpa *horizontal overflow* maupun console/page error.
3. **Siklus Fix-and-Retest (Wajib Bebas Bug):**
   - Jika hasil review, TypeScript test, atau Playwright masih menemukan bug, error tipe, atau kegagalan test, **perbaiki terlebih dahulu** lalu **jalankan ulang TypeScript test dan Playwright** hingga seluruh pemeriksaan lulus 100%. Jangan melewati atau menunda perbaikan bug.

### 9.2 Aturan Git Commit (Atomic Commits)
- Setiap commit **wajib bersifat atomic**: satu perubahan logis yang utuh, fokus pada satu tanggung jawab, dan dalam kondisi lulus typecheck & test agar proses code review mudah, jelas, dan aman untuk di-revert.
- Hindari menggabungkan beberapa fitur, bugfix, atau refactor yang tidak berhubungan dalam satu commit.
- Gunakan pesan commit yang jelas dan terstruktur (mis. Conventional Commits: `feat(auth): ...`, `fix(chat): ...`, `test(e2e): ...`, `refactor(types): ...`).

### 9.3 Checklist Verifikasi Akhir
Sebelum melaporkan tugas selesai, pastikan seluruh poin berikut terpenuhi:
1. TypeScript check (`tsc --noEmit`), **TypeScript test**, **Playwright test**, dan build lulus tanpa error.
2. Seluruh **9-Poin Security Checklist (SQL & Backend)** dan **7-Poin Security Checklist (Frontend)** telah diaudit dan terpenuhi.
3. Medical Safety Guardrails (disclaimer, penolakan diagnosis/resep, deteksi darurat deterministik) berfungsi sesuai spesifikasi.
4. Aturan UI (skala font `14/16/20/24px`, spacing kelipatan `8px`, radius `8px`, 1 primary CTA per layar, target sentuh `≥48px`, kontras `≥4.5:1`, responsif tanpa overflow) terpenuhi.
5. Strong typing & penamaan variabel mengikuti `.agents/skills/typescript-best-practices/SKILL.md` (nol `any`, nol `as` cast tidak tervalidasi).
6. Tidak ada file `.env` atau kredensial yang masuk ke git/kode sumber, dan seluruh commit bersifat atomic.
