# PRD Frontend — Nusantara Care

**Versi:** 1.1 (Diperbarui sesuai Prototype & Aturan UI)  
**Tanggal:** 2 Desember 2026  
**Referensi Utama:** [prd.md](./prd.md) | [prd-backend.md](./prd-backend.md) | Mockup UI: `design/01-*.png` – `design/06-*.png`

---

## 1. Tujuan & Tanggung Jawab Frontend
Frontend Nusantara Care menyediakan antarmuka web yang **sederhana, cepat, responsif (HP/smartphone & desktop), dan ramah untuk usia 18–60 tahun** agar pengguna dapat:
1. Mengenal Nusantara Care melalui halaman **Landing / Get Started** sebelum memulai konsultasi.
2. Mendaftar, masuk, mengubah profil, dan keluar dengan aman melalui autentikasi berbasis `HttpOnly` cookies (tanpa menyimpan token di browser storage), disertai **success toast** dan **error toast**.
3. Melihat ringkasan aktivitas di **Dashboard** (obrolan terakhir, topik/FAQ populer, tombol mulai obrolan baru) lengkap dengan **loading skeleton**.
4. Menelusuri dan mencari **History Chat** lengkap dengan **empty state** saat hasil pencarian kosong.
5. Memahami dan menyetujui disclaimer medis, melakukan percakapan di **Ruang Obrolan AI** dengan indikator "sedang mengetik"/streaming, rujukan sumber dokumen, tombol umpan balik 👍/👎, pemuatan ulang riwayat saat sesi dibuka kembali, serta kartu peringatan darurat 118/119/112.
6. Mengelola akun di halaman **Profil & About** (lihat/ubah profil, logout, identitas pembuat, dan disclaimer medis lengkap).

---

## 2. Tech Stack Frontend
- **Framework & Bahasa:** React.js (Vite) + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS
- **Manajemen Form:** React Hook Form (`react-hook-form`) + `@hookform/resolvers/zod`
- **Validasi Schema:** Zod
- **HTTP Client:** Axios (dikonfigurasi dengan `withCredentials: true`)
- **Routing:** React Router (`react-router-dom`)

---

## 3. Struktur Folder (Clean Architecture)

```text
frontend/
├── src/
│   ├── components/
│   │   ├── ui/                    # Button, Input, Alert, Modal, ToastContainer, Skeleton, EmptyState
│   │   ├── layout/                # ProtectedRoute, GuestRoute, AppShell (Desktop Sidebar + Mobile BottomNav)
│   │   ├── auth/                  # LoginForm, RegisterForm
│   │   ├── dashboard/             # DashboardSkeleton, RecentChatsSection, PopularFaqSection
│   │   ├── history/               # HistorySearchBar, HistoryList, EmptySearchState
│   │   ├── profile/               # ProfileForm, AboutMedicalSection
│   │   └── chat/
│   │       ├── DisclaimerModal.tsx        # Modal persetujuan disclaimer wajib
│   │       ├── MedicalDisclaimerBanner.tsx # Banner pengingat permanen di atas chat
│   │       ├── SessionSidebar.tsx         # Daftar riwayat sesi + tombol sesi baru & hapus
│   │       ├── MessageList.tsx            # Daftar bubble pesan user & AI + rujukan sumber & 👍/👎
│   │       ├── SourceCitationList.tsx     # Chip rujukan sumber dokumen pada jawaban AI
│   │       ├── FeedbackButtons.tsx        # Tombol umpan balik 👍 Membantu / 👎 Kurang Tepat (≥48px)
│   │       ├── EmergencyAlertCard.tsx     # Kartu darurat merah (118/119/112 & IGD)
│   │       ├── QuickTopicChips.tsx        # Saran pertanyaan awal saat chat kosong
│   │       ├── TypingIndicator.tsx        # Indikator "sedang mengetik"/streaming
│   │       └── ChatInputBar.tsx           # Input pesan + validasi + tombol Kirim (≥48px)
│   ├── context/
│   │   ├── AuthContext.tsx        # State user aktif, inisialisasi /api/auth/me, login/logout/profile
│   │   └── ToastContext.tsx       # Manajemen global error toast & success toast
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useToast.ts
│   │   ├── useDashboardSummary.ts # Fetch GET /api/dashboard/summary + skeleton state
│   │   ├── useChatSessions.ts     # Fetch list sesi (+ pencarian ?q=), pilih sesi, hapus sesi
│   │   └── useChatMessages.ts     # Fetch/reload pesan sesi, kirim pesan AI, kirim umpan balik 👍/👎
│   ├── pages/
│   │   ├── LandingPage.tsx        # Landing / Get Started (/)
│   │   ├── LoginPage.tsx          # Autentikasi Login (/login)
│   │   ├── RegisterPage.tsx       # Autentikasi Register (/register)
│   │   ├── DashboardPage.tsx      # Dashboard Ringkasan API + Skeleton (/dashboard)
│   │   ├── HistoryPage.tsx        # History Chat + Pencarian + Empty State (/history)
│   │   ├── ChatPage.tsx           # Ruang Obrolan AI (/chat & /chat/:sessionId)
│   │   ├── ProfilePage.tsx        # Profil, Logout & About (/profile)
│   │   └── NotFoundPage.tsx
│   ├── schemas/
│   │   ├── auth.schema.ts         # Zod schema login, register, & update profile
│   │   └── chat.schema.ts         # Zod schema kirim pesan & feedback
│   ├── services/
│   │   ├── apiClient.ts           # Instance Axios (baseURL, withCredentials: true, interceptor)
│   │   ├── auth.api.ts            # register, login, me, updateProfile, logout, acceptDisclaimer
│   │   ├── dashboard.api.ts       # getDashboardSummary
│   │   ├── session.api.ts         # getSessions(q?), getSessionMessages, deleteSession
│   │   └── chat.api.ts            # sendMessage, submitMessageFeedback
│   ├── types/
│   │   ├── auth.types.ts
│   │   └── chat.types.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env.example                   # Hanya berisi VITE_API_BASE_URL (tanpa rahasia!)
├── .gitignore                     # WAJIB menyertakan .env & .env.*
├── package.json
└── tsconfig.json
```

---

## 4. Arsitektur Routing & Proteksi Halaman

| Rute | Akses | Perilaku |
|---|---|---|
| `/` | Publik | Halaman **Landing / Get Started** (`LandingPage`). Menampilkan tombol utama `"Mulai Konsultasi"` (mengarahkan ke `/dashboard` jika sudah login atau `/register` jika belum) dan tautan `"Masuk"`. |
| `/login` | Guest Only | Jika sudah login (`user !== null`), redirect otomatis ke `/dashboard`. Sukses login menampilkan **success toast** dan mengarahkan ke `/dashboard`. |
| `/register` | Guest Only | Jika sudah login (`user !== null`), redirect otomatis ke `/dashboard`. Sukses register menampilkan **success toast** dan mengarahkan ke `/dashboard`. |
| `/dashboard` | Protected | Memerlukan sesi aktif dari `GET /api/auth/me`. Memuat ringkasan API dengan **loading skeleton**. Jika `401`, redirect ke `/login`. |
| `/history` | Protected | Menampilkan daftar riwayat percakapan kronologis, pencarian, dan **empty state** jika hasil pencarian kosong. |
| `/chat` | Protected | Ruang obrolan AI baru. Jika `401`, redirect ke `/login`. |
| `/chat/:sessionId` | Protected | Memuat ulang riwayat pesan lengkap untuk `sessionId` (termasuk rujukan sumber, status feedback, & kartu darurat). Jika `404`, tampilkan error toast `"Sesi konsultasi tidak ditemukan"` dan arahkan ke `/chat`. |
| `/profile` | Protected | Lihat & ubah profil (`full_name`), tombol Logout, serta bagian **About** (identitas pembuat & disclaimer medis). Sukses ubah profil menampilkan **success toast**. |
| `*` | Publik | Halaman `NotFoundPage` (`404`) dengan tombol kembali ke beranda/dashboard. |

---

## 5. Integrasi API (Axios) & Manajemen Error

### 5.1 Konfigurasi `apiClient.ts`
- `baseURL`: `import.meta.env.VITE_API_BASE_URL` (default `/api` atau `http://localhost:4000/api`).
- `withCredentials: true` **WAJIB aktif** agar cookie `HttpOnly` dikirim otomatis di setiap request.
- `timeout: 20000` (20 detik, sedikit lebih panjang dari timeout LLM backend 15 detik agar error timeout dari backend tertangkap rapi).
- **Dilarang keras** membaca/menyimpan JWT atau token autentikasi di `localStorage` maupun `sessionStorage`.

### 5.2 Pemetaan Error HTTP di UI
| Status Backend | Perilaku UI |
|---|---|
| `400` | Tampilkan pesan error validasi spesifik di bawah input terkait atau alert form. |
| `401` | Di halaman login: tampilkan `"Email atau password salah"`. Di halaman privat: reset `AuthContext`, tampilkan notifikasi sesi habis, dan redirect ke `/login`. |
| `403` | Tampilkan pesan dari backend (mis. buka kembali `DisclaimerModal` jika disclaimer belum disetujui). |
| `404` | Tampilkan pesan `"Sesi konsultasi tidak ditemukan"` dan reset tampilan ke chat baru. |
| `409` | Tampilkan `"Email sudah terdaftar"` di form registrasi. |
| `429` | Tampilkan alert peringatan `"Coba lagi 15 menit lagi"`. |
| `500` / Network Error | Tampilkan pesan error ramah + tombol **Coba Lagi**; pada form chat, kembalikan teks pesan ke input agar pengguna tidak perlu mengetik ulang. |

---

## 6. Spesifikasi Form & Validasi (Zod + React Hook Form)

### 6.1 `registerSchema` (`schemas/auth.schema.ts`)
- `full_name`: `z.string().trim().min(2, "Nama minimal 2 karakter").max(100, "Nama maksimal 100 karakter")`
- `email`: `z.string().trim().email("Format email tidak valid")`
- `password`: `z.string().min(6, "Password minimal 6 karakter").max(72, "Password maksimal 72 karakter")`

### 6.2 `loginSchema` (`schemas/auth.schema.ts`)
- `email`: `z.string().trim().email("Format email tidak valid")`
- `password`: `z.string().min(6, "Password minimal 6 karakter")`

### 6.3 `updateProfileSchema` (`schemas/auth.schema.ts`)
- `full_name`: `z.string().trim().min(2, "Nama minimal 2 karakter").max(100, "Nama maksimal 100 karakter")`

### 6.4 `chatMessageSchema` (`schemas/chat.schema.ts`)
- `message`: `z.string().trim().min(1, "Pesan tidak boleh kosong").max(1000, "Pesan maksimal 1000 karakter")`

---

## 7. Spesifikasi Halaman & Komponen Utama (6 Permukaan Inti)

### 7.1 Landing / Get Started (`LandingPage.tsx`)
- Referensi mockup: `design/01-landing-get-started.png`.
- Header berisi logo **Nusantara Care**, tautan `"Tentang"`, dan tombol sekunder `"Masuk"`.
- Hero memuat judul utama (`24px`), deskripsi singkat (`16px`), satu tombol utama **`"Mulai Konsultasi"`** (`≥48px`), dan kartu pratinjau contoh jawaban berbasis rujukan dokumen.
- 3 kartu ringkas keunggulan (Rujukan Sumber Jelas, Ramah Usia 18–60 Tahun, Siaga Darurat 118/119/112) dan banner disclaimer medis di bagian bawah.

### 7.2 Halaman Autentikasi (`LoginPage` & `RegisterPage`)
- Referensi mockup: `design/02-auth-login-register.png`.
- Layout kartu terpusat yang bersih dengan logo & nama **Nusantara Care**.
- Label input jelas di atas setiap kolom (tidak hanya mengandalkan placeholder, ramah untuk usia 45–60 tahun).
- Fitur toggle tampilkan/sembunyikan password (`≥48px` touch target).
- Satu tombol utama per layar (`"Masuk"` / `"Daftar Akun"`, tinggi `≥48px`, state loading saat request berjalan).
- Memunculkan **error toast** saat autentikasi gagal (`401`/`409`/`429`/`500`) dan **success toast** saat berhasil register (`"Registrasi berhasil!"`) maupun login (`"Login berhasil! Selamat datang kembali."`).

### 7.3 Dashboard (`DashboardPage.tsx`)
- Referensi mockup: `design/03-dashboard-and-skeleton.png`.
- Memuat ringkasan dari `GET /api/dashboard/summary` dengan **loading skeleton** selama proses fetch (tanpa *layout shift*).
- Menampilkan sapaan pengguna, daftar **Obrolan Terakhir** (maksimal 2–4 sesi terbaru beserta tautan `"Lihat Semua Riwayat"`), dan grid **Topik & FAQ Populer** yang dapat diklik untuk langsung memulai chat.
- Satu tombol utama **`"+ Obrolan Baru"`** (`≥48px`, `border-radius: 8px`) di header kanan atas pada tampilan desktop (konsisten dengan History Chat) dan sebagai **Floating Action Button (FAB)** di pojok kanan bawah di atas bottom navigation bar pada tampilan mobile (dengan `padding-bottom` clearance agar tidak menutupi konten).

### 7.4 History Chat (`HistoryPage.tsx`)
- Referensi mockup: `design/04-history-chat-and-empty-state.png`.
- Menampilkan input pencarian (`GET /api/sessions?q=...`), satu tombol utama **`"+ Obrolan Baru"`**, dan daftar sesi terkelompok kronologis (`Hari Ini`, `Kemarin`, `Sebelumnya`) lengkap dengan cuplikan pesan, jumlah pesan/rujukan, serta tombol hapus (`≥48px`) dengan dialog konfirmasi.
- **Empty State Wajib:** Jika hasil pencarian kosong, tampilkan ikon pencarian, teks `"Pencarian Tidak Ditemukan"` beserta kata kunci yang dicari, tombol utama `"Mulai Obrolan Baru"`, dan tombol `"Reset Pencarian"`.

### 7.5 Modal Disclaimer Medis (`DisclaimerModal.tsx`)
- Muncul otomatis dan tidak bisa ditutup dengan klik luar (*non-dismissible*) ketika `user.disclaimer_accepted_at === null`.
- Memuat 3 poin keselamatan utama secara ringkas dan mudah dibaca:
  1. Nusantara Care adalah asisten informasi kesehatan berbasis AI dan **bukan pengganti dokter**.
  2. AI **tidak memberikan diagnosis medis pasti** dan **tidak meresepkan obat**.
  3. Untuk kondisi gawat darurat, segera ke **IGD terdekat** atau hubungi **118 / 119 / 112**.
- Tombol utama: **"Saya Mengerti & Setuju"** (memanggil `POST /api/auth/accept-disclaimer`, memperbarui state user, lalu mengaktifkan input chat).

### 7.6 Ruang Obrolan AI (`ChatPage.tsx`)
- Referensi mockup: `design/05-ai-chat-room.png`.
1. **Header & Banner Medis (`AppHeader` + `MedicalDisclaimerBanner`)**
   - Menampilkan judul sesi, indikator `"Riwayat dimuat ulang"` saat membuka sesi lama, dan banner pengingat permanen: *"Informasi dari Nusantara Care bersifat edukatif dan bukan pengganti konsultasi dokter."*
2. **Sidebar Riwayat Sesi (`SessionSidebar.tsx`)**
   - Desktop: Sidebar tetap di sisi kiri. Mobile (`360px`–`767px`): Slide-over drawer / navigasi kembali ke daftar riwayat.
   - Tombol `"+ Obrolan Baru"` (sekunder di sidebar chat) dan daftar sesi aktif, sambil tetap mempertahankan tautan navigasi utama (`Dashboard`, `Riwayat Obrolan`, `Profil & Tentang`) pada lebar sidebar konsisten `248px`.
3. **Area Percakapan (`MessageList.tsx`, `SourceCitationList.tsx`, `FeedbackButtons.tsx`, `EmergencyAlertCard.tsx`)**
   - **Saat membuka sesi lama:** Seluruh riwayat pesan dimuat ulang secara kronologis beserta rujukan sumber dan status umpan balik sebelumnya.
   - **Saat ada pesan:**
     - Bubble pengguna (kanan, Deep Botanical Pine `#0B3B32`, teks `#F5F2EB` `16px`) dan bubble AI (kiri, Warm Ivory `#FFFDF9`, teks `#14231F` `16px`) lengkap dengan penanda rujukan inline (`[1]`, `[2]`) dan timestamp pesan.
     - Rendering teks pesan AI wajib aman (tanpa `dangerouslySetInnerHTML`).
     - **Rujukan Sumber Dokumen (`SourceCitationList`):** Menampilkan chip referensi dokumen (mis. `[1] Kemenkes RI — Panduan Demam Dewasa`) di bawah jawaban AI.
     - **Tombol Umpan Balik (`FeedbackButtons`):** Tombol **👍 Membantu** dan **👎 Kurang Tepat** (`min-height: 48px`) terhubung ke `PATCH /api/chat/messages/:messageId/feedback`.
     - **Kartu Peringatan Darurat (`EmergencyAlertCard`):** Jika `message.is_emergency === true`, render blok khusus `role="alert"` berlatar `#FEF2F2` dan border `#B91C1C` dengan tombol tap-to-call `≥48px` (`tel:119`, `tel:118`, `tel:112`), instruksi segera ke **IGD terdekat**, serta mengunci/menonaktifkan sementara input chat dengan opsi buka kembali bila pengguna sudah aman.
   - **Loading / Streaming:** Menampilkan `TypingIndicator` (`"Nusantara Care sedang mengetik jawaban..."`) selama menunggu atau menerima respons streaming AI.
4. **Input Bar (`ChatInputBar.tsx`)**
   - Textarea `16px` dengan placeholder *"Tulis keluhan atau pertanyaan kesehatan Anda..."*, mendukung `Enter` untuk kirim dan `Shift + Enter` untuk baris baru.
   - Satu tombol utama **`"Kirim"`** minimal `48×48px`, `disabled` saat `isSubmitting` atau disclaimer belum disetujui.

### 7.7 Profil, Logout & Tentang / About (`ProfilePage.tsx`)
- Referensi mockup: `design/06-profile-and-about.png`.
- **Kartu Profil:** Menampilkan avatar inisial, input edit `Nama Lengkap` (`16px`, tinggi `48px`), kolom `Email` (*read-only*), satu tombol utama **`"Simpan Perubahan"`** (`≥48px`), dan tombol sekunder outline merah **`"Keluar dari Akun"`** (`POST /api/auth/logout`, tinggi `≥48px`).
- Menyimpan perubahan profil menampilkan **success toast** `"Profil berhasil diperbarui."` (atau **error toast** bila gagal).
- **Bagian About (`AboutMedicalSection`):** Menampilkan judul `"Tentang Nusantara Care"`, versi aplikasi, **Identitas Pembuat (`Tim Pengembang Nusantara Care`)**, serta kotak **Disclaimer Medis** lengkap (3 poin keselamatan + nomor darurat 118/119/112).

---

## 8. Aturan UI Design, Aksesibilitas & Usabilitas (Wajib)
- **Responsif:** Mendukung penuh tampilan HP/smartphone (`360px`–`430px`, bottom tab navigation 3 menu: `Dashboard`, `Riwayat`, `Profil`) hingga desktop (`1024px`–`1440px`, sidebar kiri) tanpa horizontal scroll.
- **Palet Warna (Loka Sehat Nusantara — Kontras ≥ 4.5:1 WCAG AA, lihat `DESIGN.md`):**
  - Navigation Shell: Deep Botanical Pine `#0B3B32` (teks `#F5F2EB` = `11.8:1`, aksen aktif `#144F44` + dot `#F5B73B`).
  - Primer CTA: Rich Jade-Pine `#0D5C4B` (teks putih `#FFFFFF` = rasio `8.1:1`), tint `#E4EFEA` dengan teks `#0B3B32` (`10.4:1`).
  - Permukaan Tonal: Kanvas Warm Limestone `#F4F0E8`, lembaran baca Warm Ivory `#FFFDF9`, panel indeks Warm Sandstone `#EAE4D7`, hairline `#DDD6C8`.
  - Teks Utama & Sekunder: `#14231F` (`15.4:1`) & `#3F524C` (`7.9:1`).
  - Status: Sukses (`#E6F7EE` / `#047857` / `#064E3B`), Error & Darurat (`#FEF2F2` / `#B91C1C` / `#7F1D1D`, header darurat `#991B1B`), Peringatan/Disclaimer (`#FEF5E7` / `#C27803` / `#78350F`).
- **Skala Tipografi Ketat:** Hanya menggunakan ukuran font **`14px / 16px / 20px / 24px`** (teks isi minimal `16px`).
- **Spacing & Border Radius:** Seluruh margin, padding, dan gap menggunakan **kelipatan `8px`** (`8, 16, 24, 32, ...`); seluruh komponen memakai **`border-radius: 8px`**.
- **Tombol Utama & Target Sentuh:** Maksimal **satu tombol utama solid** per layar; seluruh tombol, input, tab, dan kontrol interaktif minimal **`48×48px`**.
- **Sistem Toast & State:**
  - **Loading Skeleton** pada Dashboard saat memuat API.
  - **Empty State** saat hasil pencarian atau riwayat kosong.
  - **Error Toast** setiap kali terjadi kegagalan API/jaringan.
  - **Success Toast** saat berhasil **register**, **login**, dan **update profile**.
- **Fokus Keyboard:** `focus-visible:ring-2` jelas pada seluruh elemen interaktif.

---

## 9. Checklist Keamanan Frontend
1. [ ] Tidak ada token autentikasi yang disimpan di `localStorage`, `sessionStorage`, atau `document.cookie` dari sisi JS.
2. [ ] Axios wajib menggunakan `withCredentials: true`.
3. [ ] Tidak pernah mengirimkan `user_id` di request body/params/query ke backend.
4. [ ] Tidak ada rahasia/API key LLM atau Supabase `service_role` di variabel environment `VITE_*`.
5. [ ] Tidak menggunakan `dangerouslySetInnerHTML` untuk merender pesan pengguna maupun respons AI (mencegah XSS).
6. [ ] Tidak ada error API yang ditelan diam-diam; setiap kegagalan menampilkan feedback yang jelas ke pengguna.
7. [ ] File `.env` frontend masuk di `.gitignore` dan tidak di-commit.
