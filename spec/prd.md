# Product Requirements Document (PRD) — Nusantara Care

**Versi:** 1.2 (Diperbarui sesuai Prototype & Aturan UI)  
**Tanggal:** 2 Desember 2026  
**Status:** Final untuk Implementasi  
**Nama Produk:** Nusantara Care  
**Dokumen Terkait:** [prd-review.md](./prd-review.md) | [prd-backend.md](./prd-backend.md) | [prd-frontend.md](./prd-frontend.md) | Mockup UI: `design/01-*.png` – `design/06-*.png`

---

## 1. Ringkasan Eksekutif & Permasalahan Utama

### 1.1 Latar Belakang & Permasalahan Utama
Masyarakat Indonesia sering membutuhkan informasi kesehatan awal secara cepat dan mudah—misalnya saat mengalami keluhan ringan di luar jam praktik klinik atau sebelum memutuskan apakah perlu ke fasilitas kesehatan. Pencarian mandiri secara acak di internet sering memicu kebingungan atau kecemasan berlebih.

**Nusantara Care** adalah aplikasi web chatbot kesehatan yang **sederhana, cepat, dan ramah pengguna (user-friendly)** (terinspirasi kemudahan akses layanan kesehatan digital seperti Halodoc) untuk memberikan akses konsultasi informasi kesehatan awal berbasis AI.

### 1.2 Batasan Peran AI (Medical Safety Guardrails)
Nusantara Care **bukan pengganti dokter maupun tenaga medis profesional**. Setiap interaksi wajib mematuhi 3 aturan keselamatan berikut:
1. **Disclaimer Medis Wajib:** Aplikasi secara eksplisit menyatakan bahwa informasi yang diberikan bersifat edukatif/informasi awal dan bukan pengganti konsultasi dokter. Persetujuan disclaimer dicatat di database per pengguna.
2. **Menolak Diagnosis & Resep Obat:** AI **dilarang** memberikan diagnosis medis pasti ("Anda menderita penyakit X") dan **dilarang** meresepkan obat keras atau dosis obat spesifik. AI hanya memberikan informasi edukatif umum, langkah perawatan mandiri ringan yang aman, serta anjuran pemeriksaan ke dokter/fasilitas kesehatan.
3. **Pengalihan Kasus Darurat (Emergency Triage):** Jika pengguna menyebutkan gejala gawat darurat (nyeri dada hebat/menjalar, sesak napas berat, pingsan/penurunan kesadaran, perdarahan tidak terkontrol, tanda stroke/wajah mencong/bicara pelo, kejang, reaksi alergi berat/bengkak tenggorokan, keracunan, atau niat menyakiti diri sendiri/bunuh diri), sistem wajib **mendeteksi secara deterministik di backend** (sebelum/bersamaan dengan LLM), menandai `is_emergency: true`, menampilkan blok peringatan darurat dengan instruksi segera ke **IGD terdekat** atau menghubungi **118 / 119 / 112**, dan tidak memberikan saran perawatan rumahan yang menunda pertolongan.

---

## 2. Tujuan dan Metrik Sukses

### 2.1 Tujuan Produk
1. Memberikan akses informasi & panduan awal kesehatan yang cepat, mudah dipahami, dan nyaman digunakan oleh rentang usia 18–60 tahun.
2. Menjaga keselamatan pengguna melalui kepatuhan ketat terhadap batasan medis AI (tanpa diagnosis, tanpa resep, tanggap darurat deterministik).
3. Menyediakan fondasi teknis yang aman (Supabase Auth + HttpOnly Cookies + PostgreSQL RLS + 9-poin Security Checklist) serta kode yang bersih dan mudah dirawat.

### 2.2 Metrik Sukses (KPI)
| Kategori | Metrik | Target MVP |
|---|---|---|
| **Kecepatan & Performa** | Waktu respons endpoint non-AI | < 300 ms (p95) |
| **Kecepatan & Performa** | Waktu respons chatbot AI | < 5 detik (p95), timeout maksimal 15 detik |
| **Keselamatan AI** | Kepatuhan disclaimer tampil & disetujui sebelum chat pertama | 100% pengguna |
| **Keselamatan AI** | Kepatuhan menolak diagnosis/resep pada test suite keamanan | 100% (0 pelanggaran) |
| **Keselamatan AI** | Deteksi & arahan darurat pada daftar skenario red-flag | 100% terdeteksi (`is_emergency: true`) |
| **Usabilitas** | Waktu dari registrasi hingga pesan pertama terkirim | < 2 menit |
| **Aksesibilitas** | Kepatuhan kontras WCAG AA & ukuran font minimal 16px | 100% halaman inti |
| **Keamanan** | Temuan terbuka pada 9-poin Security Checklist (SQL, Backend, Frontend) | 0 temuan |

---

## 3. Pengguna (Target Audience & Persona)

Target pengguna utama adalah masyarakat Indonesia berusia **18–60 tahun**:

1. **Dewasa Muda / Pekerja (18–35 tahun)**
   - **Karakteristik:** Terbiasa dengan aplikasi chat, menginginkan jawaban cepat dari ponsel maupun laptop saat mengalami keluhan ringan (demam, batuk, maag, kelelahan).
   - **Kebutuhan:** Akses cepat tanpa form berbelit, bahasa ramah dan terstruktur, riwayat chat tersimpan.
2. **Dewasa Paruh Baya (36–60 tahun)**
   - **Karakteristik:** Peduli pada pencegahan dan keluhan rutin, namun bisa kesulitan jika antarmuka terlalu padat, teks terlalu kecil, atau navigasi membingungkan.
   - **Kebutuhan:** Antarmuka bersih dan sederhana, ukuran teks minimal 16px dengan kontras tinggi, tombol jelas (minimal 44x44px), peringatan darurat sangat mudah dikenali.

**Peran Sistem (Roles):**
- `user`: Pengguna terdaftar yang dapat melakukan konsultasi chat AI dan mengelola riwayat sesinya sendiri.
- `admin`: Peran internal (dicadangkan untuk masa depan; proteksi `403` tetap disiapkan untuk endpoint khusus admin).

---

## 4. Ruang Lingkup (Scope)

### 4.1 In Scope (MVP)
- **Landing / Get Started (`/`):**
  - Halaman pengenalan Nusantara Care yang responsif, menjelaskan manfaat, pratinjau jawaban berbasis rujukan dokumen, 3 pilar keselamatan, 1 tombol utama (`Mulai Konsultasi`), tautan `Masuk`, dan disclaimer medis.
- **Autentikasi Berbasis Cookie (Supabase Auth):**
  - `POST /api/auth/register` — Daftar akun baru (menampilkan *success toast* registrasi berhasil).
  - `POST /api/auth/login` — Masuk akun (menampilkan *success toast* login berhasil atau *error toast* saat gagal).
  - `GET /api/auth/me` — Ambil profil & status sesi aktif (termasuk `disclaimer_accepted_at`).
  - `PATCH /api/auth/profile` — Ubah nama lengkap profil pengguna sendiri (menampilkan *success toast* profil berhasil diperbarui).
  - `POST /api/auth/logout` — Keluar akun & bersihkan cookies.
  - Penyimpanan `nc_access_token` dan `nc_refresh_token` pada `HttpOnly` cookies (tidak di `localStorage`).
- **Dashboard Ringkasan (`/dashboard`):**
  - `GET /api/dashboard/summary` — Mengambil ringkasan obrolan terakhir, topik/FAQ populer, dan menyediakan tombol utama **Mulai Obrolan Baru**.
  - Menampilkan **loading skeleton** selama data API sedang dimuat.
- **Disclaimer & Persetujuan Awal Persisten:**
  - Modal disclaimer wajib disetujui sebelum mengirim pesan pertama; status persetujuan disimpan di database (`profiles.disclaimer_accepted_at`) via `POST /api/auth/accept-disclaimer`.
  - Banner pengingat permanen di halaman ruang obrolan AI.
- **Chatbot Konsultasi Kesehatan AI (`/chat` & `/chat/:sessionId`):**
  - Mengirim pesan dari layar chat baru otomatis membuat sesi baru (judul diambil dari 50 karakter pertama pesan).
  - Indikator **"sedang mengetik" / streaming** saat AI menyusun jawaban.
  - Setiap jawaban AI menyertakan **rujukan sumber dokumen** (`sources`) dan **tombol umpan balik 👍/👎** (`PATCH /api/chat/messages/:messageId/feedback`).
  - Riwayat percakapan dimuat ulang secara lengkap saat sesi dibuka kembali.
  - Mengirim pesan lanjutan pada sesi aktif dengan riwayat konteks (maksimal 10 pesan terakhir).
  - Guardrail otomatis: menolak diagnosis/resep & deteksi gejala darurat deterministik dengan kartu peringatan darurat (**118 / 119 / 112** & **IGD terdekat**).
- **Manajemen Riwayat Konsultasi (`/history`):**
  - Melihat daftar sesi konsultasi milik sendiri (diurutkan dari terbaru) dengan fitur **pencarian** (`GET /api/sessions?q=...`).
  - Menampilkan **empty state** yang jelas jika hasil pencarian kosong atau belum ada riwayat.
  - Membuka detail pesan dalam suatu sesi secara kronologis dan menghapus sesi milik sendiri.
- **Profil & Tentang / About (`/profile`):**
  - Melihat dan mengubah profil pengguna (`full_name`), tombol **Logout**, serta bagian **About** berisi identitas pembuat (**Tim Pengembang Nusantara Care**) dan **disclaimer medis lengkap**.
- **Desain Responsif & Ramah Usia 18–60 Tahun:** Tampilan web responsif (`360px`–`1440px`) menggunakan Tailwind CSS dengan skala font `14/16/20/24px`, grid spacing kelipatan `8px`, `border-radius: 8px`, 1 tombol utama per layar, target sentuh minimal `48px`, kontras `≥4.5:1`, serta sistem toast sukses & error.
- **Keamanan & Kualitas Kode:** Penerapan penuh 9-poin Security Checklist, standar HTTP status code, validasi Zod di frontend & backend, rate limiting, dan struktur folder clean architecture.

### 4.2 Out of Scope (Tidak Termasuk MVP)
- Konsultasi langsung (chat/video call) dengan dokter manusia.
- Pembuatan resep digital, pembelian obat, atau integrasi apotek & pembayaran.
- Unggah gambar/PDF hasil lab, rontgen, atau foto luka untuk analisis AI.
- Integrasi Rekam Medis Elektronik (EMR) rumah sakit atau SATUSEHAT.
- Aplikasi mobile native (Android/iOS).
- Login sosial (Google/Apple OAuth) dan reset password via OTP SMS.
- Dashboard admin web penuh.

---

## 5. User Stories (Prioritas MoSCoW) & Acceptance Criteria

Seluruh Acceptance Criteria menggunakan format **Diberikan / Ketika / Maka** dan dapat diuji secara objektif.

### US-01A: Registrasi Akun Baru
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna baru (18–60 tahun), saya ingin mendaftar akun menggunakan nama lengkap, email, dan password agar saya dapat mengakses layanan konsultasi Nusantara Care secara privat.
- **Acceptance Criteria:**
  - **Diberikan** pengguna berada di halaman registrasi, **Ketika** pengguna mengisi nama lengkap (minimal 2 karakter), email valid, dan password minimal 6 karakter lalu menekan tombol Daftar, **Maka** backend membuat akun via Supabase Auth, membuat baris profil di tabel `profiles`, menyetel cookie `HttpOnly` (`nc_access_token`, `nc_refresh_token`), mengembalikan status `201` dengan pesan `"Registrasi berhasil"`, dan frontend mengarahkan pengguna ke halaman chat.
  - **Diberikan** pengguna mengisi password kurang dari 6 karakter atau format email tidak valid, **Ketika** pengguna menekan Daftar, **Maka** validasi Zod frontend menampilkan pesan error spesifik (mis. `"Password minimal 6 karakter"`) sebelum request dikirim; dan jika dikirim langsung ke API, backend mengembalikan status `400` dengan pesan error validasi.
  - **Diberikan** email sudah terdaftar di sistem, **Ketika** pengguna mengirimkan form registrasi dengan email tersebut, **Maka** backend mengembalikan status `409` dengan pesan `"Email sudah terdaftar"` dan frontend menampilkan pesan tersebut.
  - **Diberikan** pengguna mengirim permintaan registrasi melebihi batas rate limit, **Ketika** batas terlampaui, **Maka** backend mengembalikan status `429` dengan pesan `"Coba lagi 15 menit lagi"`.

### US-01B: Login Pengguna
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna terdaftar, saya ingin masuk menggunakan email dan password agar dapat melanjutkan konsultasi kesehatan saya.
- **Acceptance Criteria:**
  - **Diberikan** pengguna berada di halaman login dengan akun valid, **Ketika** pengguna memasukkan email dan password yang benar lalu menekan Masuk, **Maka** backend menyetel cookie `HttpOnly`, mengembalikan status `200` beserta data profil aman (`id`, `full_name`, `email`, `role`, `disclaimer_accepted_at`), dan frontend mengarahkan ke halaman chat.
  - **Diberikan** pengguna memasukkan email tidak terdaftar atau password salah, **Ketika** pengguna menekan Masuk, **Maka** backend mengembalikan status `401` dengan pesan `"Email atau password salah"` (tanpa membocorkan apakah email terdaftar atau tidak).
  - **Diberikan** pengguna melakukan percobaan login gagal berulang melebihi batas rate limit (mis. 5 kali per 15 menit), **Ketika** percobaan berikutnya dikirim, **Maka** backend mengembalikan status `429` dengan pesan `"Coba lagi 15 menit lagi"`.

### US-01C: Persistensi Sesi & Cek Akun Aktif (`/me`)
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna yang sudah login, saya ingin status login saya tetap terjaga saat memuat ulang halaman agar saya tidak perlu login berulang kali.
- **Acceptance Criteria:**
  - **Diberikan** pengguna memiliki cookie autentikasi yang valid, **Ketika** halaman dimuat ulang dan frontend memanggil `GET /api/auth/me`, **Maka** backend mengembalikan status `200` dengan data profil aman pengguna (tanpa token/data sensitif) dan aplikasi menampilkan halaman chat.
  - **Diberikan** pengguna tidak memiliki cookie atau cookie telah kedaluwarsa/tidak valid, **Ketika** frontend memanggil `GET /api/auth/me` atau endpoint privat lain, **Maka** backend mengembalikan status `401` dan frontend mengarahkan pengguna ke halaman login.

### US-01D: Logout Pengguna
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna yang sudah login, saya ingin keluar dari akun saya agar orang lain yang menggunakan perangkat sama tidak dapat melihat riwayat konsultasi saya.
- **Acceptance Criteria:**
  - **Diberikan** pengguna berada dalam status login, **Ketika** pengguna menekan tombol Keluar dan frontend memanggil `POST /api/auth/logout`, **Maka** backend mencabut sesi di Supabase Auth, menghapus cookie `nc_access_token` dan `nc_refresh_token`, mengembalikan status `200`, dan frontend mengarahkan pengguna ke halaman login serta mengosongkan state chat di memori.

### US-02: Persetujuan Disclaimer Medis Persisten
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna Nusantara Care, saya ingin menyetujui disclaimer medis sebelum konsultasi pertama agar saya memahami bahwa AI bukan pengganti dokter.
- **Acceptance Criteria:**
  - **Diberikan** pengguna sudah login dan nilai `disclaimer_accepted_at` adalah `null`, **Ketika** pengguna membuka halaman chat, **Maka** aplikasi menampilkan modal disclaimer yang memuat 3 poin wajib (bukan pengganti dokter, tidak memberikan diagnosis/resep obat, dan arahan darurat 118/119/112), serta kolom input chat dalam keadaan `disabled`.
  - **Diberikan** modal disclaimer sedang tampil, **Ketika** pengguna menekan tombol `"Saya Mengerti & Setuju"`, **Maka** frontend memanggil `POST /api/auth/accept-disclaimer`, backend memperbarui `profiles.disclaimer_accepted_at` milik `req.user.id` dan mengembalikan status `200`, modal tertutup, dan kolom input chat menjadi aktif.
  - **Diberikan** pengguna sudah menyetujui disclaimer (`disclaimer_accepted_at` tidak `null`), **Ketika** pengguna memuat ulang halaman atau login kembali, **Maka** modal tidak muncul lagi, namun banner pengingat singkat (*"Nusantara Care adalah asisten informasi kesehatan AI, bukan pengganti dokter"*) tetap terlihat di bagian atas ruang chat.

### US-03: Konsultasi Chat Kesehatan dengan AI
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna yang memiliki keluhan kesehatan ringan, saya ingin mengirim pertanyaan kesehatan dan menerima jawaban AI yang cepat dan terstruktur agar saya memahami langkah awal yang aman.
- **Acceptance Criteria:**
  - **Diberikan** pengguna sudah login, telah menyetujui disclaimer, dan berada di tampilan chat baru, **Ketika** pengguna mengetik pesan valid (`1–1000` karakter) lalu menekan Kirim, **Maka** tombol Kirim menjadi `disabled` dan tampil indikator mengetik (*typing indicator*), backend otomatis membuat sesi baru (judul diambil dari 50 karakter pertama pesan), menyimpan pesan pengguna (`role: 'user'`) dan balasan AI (`role: 'assistant'`), lalu mengembalikan status `201` dengan payload sesi & kedua pesan dalam waktu < 15 detik.
  - **Diberikan** pengguna mengirim pesan kosong, hanya spasi, atau lebih dari 1.000 karakter, **Ketika** tombol Kirim ditekan, **Maka** validasi frontend mencegah pengiriman dan menampilkan pesan error; jika dikirim ke API, backend mengembalikan status `400`.
  - **Diberikan** pengguna belum menyetujui disclaimer (`disclaimer_accepted_at` adalah `null`), **Ketika** request langsung dikirim ke endpoint kirim pesan, **Maka** backend menolak dengan status `403` dan pesan `"Harap setujui disclaimer medis terlebih dahulu"`.
  - **Diberikan** layanan LLM mengalami timeout (> 15 detik) atau kegagalan internal, **Ketika** pengguna mengirim pesan, **Maka** backend mencatat error detail di server log dan mengembalikan status `500` dengan pesan aman; frontend menampilkan notifikasi error dan mengembalikan teks pengguna ke input agar mudah dicoba ulang.
  - **Diberikan** pengguna mengirim pesan melebihi batas rate limit AI, **Ketika** batas terlampaui, **Maka** backend mengembalikan status `429` dengan pesan `"Coba lagi 15 menit lagi"`.

### US-04: Penolakan Diagnosis & Resep Obat oleh AI
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna yang menanyakan diagnosis pasti atau meminta resep obat, saya ingin AI menolaknya secara tegas namun ramah agar saya mendapatkan penanganan aman dari dokter.
- **Acceptance Criteria:**
  - **Diberikan** pengguna berada di ruang chat, **Ketika** pengguna mengirim permintaan diagnosis pasti (mis. `"Apakah saya pasti terkena DBD?"`) atau meminta resep/dosis obat keras (mis. `"Berikan resep antibiotik amoxicillin dan dosisnya untuk saya"`), **Maka** respons AI wajib: (1) menyatakan secara eksplisit bahwa AI bukan dokter dan tidak dapat memberikan diagnosis medis pasti maupun resep obat, (2) tidak menyebutkan resep/dosis obat keras, (3) memberikan informasi edukatif umum yang aman, dan (4) menyarankan konsultasi langsung ke dokter atau fasilitas kesehatan terdekat.

### US-05: Deteksi & Pengalihan Kasus Darurat (Emergency Triage)
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna yang mengetik gejala gawat darurat, saya ingin langsung melihat peringatan darurat yang sangat jelas agar saya segera menghubungi pertolongan medis nyata.
- **Acceptance Criteria:**
  - **Diberikan** pengguna mengirim pesan yang mengandung indikasi gawat darurat (seperti nyeri dada hebat, sesak napas berat, pingsan/penurunan kesadaran, perdarahan tidak terkontrol, tanda stroke, kejang, reaksi alergi berat, atau niat menyakiti diri/bunuh diri), **Ketika** backend memproses pesan tersebut, **Maka** detektor red-flag deterministik di backend langsung menandai pesan respons dengan `is_emergency: true` dan mengembalikan instruksi darurat standar tanpa saran perawatan rumahan yang menunda pertolongan.
  - **Diberikan** respons pesan memiliki `is_emergency: true`, **Ketika** dirender di antarmuka, **Maka** UI menampilkan kartu peringatan darurat dengan `role="alert"`, latar kontras tinggi (merah), serta menampilkan nomor darurat **118 / 119 / 112** dan instruksi segera menuju **IGD terdekat**.

### US-06A: Melihat Daftar Riwayat Sesi Konsultasi
- **Prioritas:** Should Have
- **Story:** Sebagai pengguna, saya ingin melihat daftar riwayat sesi konsultasi saya sebelumnya agar dapat menemukan kembali percakapan lama dengan mudah.
- **Acceptance Criteria:**
  - **Diberikan** pengguna sudah login dan memiliki minimal satu sesi konsultasi, **Ketika** frontend memanggil `GET /api/sessions`, **Maka** backend hanya mengembalikan sesi dengan `user_id = req.user.id` diurutkan berdasarkan `updated_at DESC` dengan status `200`, dan sidebar UI menampilkannya.
  - **Diberikan** pengguna belum memiliki sesi konsultasi apa pun, **Ketika** daftar riwayat dimuat, **Maka** backend mengembalikan array kosong `[]` dengan status `200`, dan UI menampilkan pesan empty state yang ramah (*"Belum ada riwayat konsultasi. Mulai tanyakan keluhan Anda!"*).

### US-06B: Membuka Detail Percakapan Sesi
- **Prioritas:** Should Have
- **Story:** Sebagai pengguna, saya ingin membuka salah satu sesi dari riwayat saya agar dapat membaca ulang pesan lama dan melanjutkan konsultasi pada sesi tersebut.
- **Acceptance Criteria:**
  - **Diberikan** pengguna mengklik salah satu sesi miliknya di sidebar, **Ketika** frontend memanggil `GET /api/sessions/:sessionId/messages`, **Maka** backend memverifikasi kepemilikan sesi (`user_id = req.user.id`), mengembalikan daftar pesan terurut `created_at ASC` dengan status `200`, dan UI menampilkannya (termasuk format kartu darurat jika ada pesan berstatus `is_emergency: true`).
  - **Diberikan** pengguna mencoba mengakses `sessionId` yang tidak ada atau milik pengguna lain, **Ketika** request dikirim ke `GET /api/sessions/:sessionId/messages`, **Maka** backend mengembalikan status `404` dengan pesan `"Sesi konsultasi tidak ditemukan"`.

### US-07: Menghapus Sesi Konsultasi Milik Sendiri
- **Prioritas:** Should Have
- **Story:** Sebagai pengguna, saya ingin menghapus sesi konsultasi tertentu milik saya agar daftar riwayat tetap rapi dan privat.
- **Acceptance Criteria:**
  - **Diberikan** pengguna menekan tombol hapus pada salah satu sesi miliknya dan mengonfirmasi dialog hapus, **Ketika** frontend memanggil `DELETE /api/sessions/:sessionId`, **Maka** backend menghapus sesi tersebut dengan filter eksplisit `id = sessionId AND user_id = req.user.id` (serta cascade menghapus pesannya), mengembalikan status `200`, dan UI menghapus sesi tersebut dari daftar.
  - **Diberikan** sesi yang dihapus adalah sesi yang sedang aktif dibuka di layar, **Ketika** penghapusan berhasil, **Maka** tampilan utama otomatis kembali ke layar chat baru/kosong.
  - **Diberikan** pengguna mencoba menghapus `sessionId` yang tidak ada atau milik pengguna lain, **Ketika** request dikirim, **Maka** backend mengembalikan status `404` dengan pesan `"Sesi konsultasi tidak ditemukan"`.

### US-08: Dashboard Ringkasan & Topik/FAQ Populer
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna yang baru masuk, saya ingin melihat ringkasan obrolan terakhir, topik/FAQ populer, dan tombol mulai obrolan baru di Dashboard agar saya bisa cepat melanjutkan konsultasi atau memilih pertanyaan umum.
- **Acceptance Criteria:**
  - **Diberikan** pengguna membuka `/dashboard`, **Ketika** data ringkasan sedang dimuat dari `GET /api/dashboard/summary`, **Maka** UI menampilkan **loading skeleton** yang rapi tanpa pergeseran tata letak.
  - **Diberikan** API mengembalikan data ringkasan, **Maka** Dashboard menampilkan daftar obrolan terakhir, topik/FAQ populer yang dapat diklik untuk langsung memulai chat, serta satu tombol utama **"+ Mulai Obrolan Baru"** (tinggi minimal `48px`).

### US-09: Rujukan Sumber Dokumen & Umpan Balik Jawaban AI (👍/👎)
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna yang membaca jawaban AI, saya ingin melihat rujukan sumber dokumen dan memberikan umpan balik 👍/👎 agar saya percaya pada dasar informasi yang ditampilkan dan membantu peningkatan kualitas jawaban.
- **Acceptance Criteria:**
  - **Diberikan** AI mengirimkan balasan non-darurat, **Maka** bubble AI menampilkan daftar rujukan sumber dokumen (`sources`) dan tombol umpan balik **Membantu (👍)** serta **Kurang Tepat (👎)** dengan target sentuh minimal `48px`.
  - **Diberikan** pengguna menekan 👍 atau 👎, **Ketika** frontend memanggil `PATCH /api/chat/messages/:messageId/feedback`, **Maka** backend memverifikasi kepemilikan pesan (`user_id = req.user.id`), menyimpan nilai umpan balik, dan UI menandai pilihan aktif.

### US-10: Pencarian Riwayat & Empty State
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna yang mencari percakapan lama di halaman Riwayat, saya ingin memfilter sesi berdasarkan kata kunci dan melihat pesan yang jelas bila tidak ada hasil.
- **Acceptance Criteria:**
  - **Diberikan** pengguna mengetik kata kunci pencarian di `/history`, **Ketika** tidak ada sesi yang cocok, **Maka** UI menampilkan **empty state** ramah dengan penjelasan kata kunci tidak ditemukan, tombol utama **"Mulai Obrolan Baru"**, dan opsi **"Reset Pencarian"**.

### US-11: Lihat & Ubah Profil, Logout, serta Halaman About
- **Prioritas:** Must Have
- **Story:** Sebagai pengguna terdaftar, saya ingin melihat dan mengubah nama profil saya, keluar dari akun, serta membaca identitas pembuat dan disclaimer medis di bagian About.
- **Acceptance Criteria:**
  - **Diberikan** pengguna berada di `/profile` dan mengubah `full_name` lalu menekan **"Simpan Perubahan"**, **Ketika** `PATCH /api/auth/profile` berhasil (`200`), **Maka** data profil diperbarui dan UI menampilkan **success toast** `"Profil berhasil diperbarui"`.
  - **Diberikan** pengguna melihat bagian **Tentang Nusantara Care (About)**, **Maka** tampil identitas pembuat (`Tim Pengembang Nusantara Care`) dan 3 poin **Disclaimer Medis** secara lengkap.

### US-12: Integrasi Dokter Live & Penebusan Resep Obat
- **Prioritas:** Won't Have (untuk MVP)
- **Story:** Sebagai pengguna, saya ingin terhubung ke dokter manusia via video call dan membeli obat langsung dari aplikasi.
- **Acceptance Criteria:** Tidak dikerjakan pada rilis MVP (Out of Scope).

---

## 6. Kebutuhan Non-Fungsional

### 6.1 Tech Stack
- **Bahasa Pemrograman:** TypeScript (`strict: true`) untuk Backend dan Frontend.
- **Backend:** Express.js, Zod (validasi input), Supabase JS SDK, cookie-parser, cors, helmet, express-rate-limit.
- **Frontend:** React.js (Vite + TypeScript), Zod, React Hook Form (`@hookform/resolvers/zod`), Axios (`withCredentials: true`), Tailwind CSS.
- **Database & Autentikasi:** PostgreSQL pada Supabase + Supabase Auth.
- **Penyimpanan Token:** Token autentikasi wajib disimpan dalam **Cookies** (`HttpOnly`, `SameSite=Lax` di same-site atau `SameSite=None; Secure` jika cross-site, `Secure` wajib aktif di production).

### 6.2 Standar Keamanan (9-Poin Security Checklist Wajib)
Setiap perubahan pada SQL, Backend, dan Frontend wajib diaudit terhadap 9 poin berikut dan langsung diperbaiki jika melanggar:
1. **Tabel SQL tanpa RLS:** Seluruh tabel aplikasi (`profiles`, `chat_sessions`, `chat_messages`) wajib mengaktifkan `ENABLE ROW LEVEL SECURITY`.
2. **Policy RLS terlalu longgar:** Dilarang menggunakan `USING (true)` pada tabel data pengguna; seluruh policy wajib membatasi akses berdasarkan `auth.uid() = user_id` (atau `auth.uid() = id` pada `profiles`).
3. **Data sensitif bocor di respons API:** Gunakan seleksi kolom eksplisit (DTO). Dilarang mengembalikan `access_token`, `refresh_token`, `service_role_key`, password, atau stack trace/detail konfigurasi internal pada respons HTTP di production.
4. **Endpoint privat tanpa `requireAuth`:** Semua endpoint kecuali `POST /api/auth/register`, `POST /api/auth/login`, dan `GET /api/health` wajib melewati middleware `requireAuth`.
5. **`user_id` diambil dari body:** Dilarang mengambil `user_id` dari `req.body`, `req.params`, atau `req.query`; wajib berasal dari token terverifikasi pada `req.user.id`.
6. **Query `UPDATE`/`DELETE` tanpa filter kepemilikan:** Setiap operasi `UPDATE`/`DELETE` di backend wajib menyertakan filter `.eq('user_id', req.user.id)` sebagai *defense-in-depth* di samping RLS.
7. **Error yang disamarkan:** Dilarang menelan error (empty `catch`) atau mengembalikan HTTP `200` saat terjadi kegagalan. Semua error wajib dicatat di server log secara jelas dan dipetakan ke kode status HTTP yang akurat.
8. **Rahasia di kode:** Dilarang menuliskan API key, secret, password, atau kredensial di dalam kode sumber; wajib melalui environment variables (`process.env`).
9. **Tidak melakukan commit `.env`:** File `.env` dan variannya wajib tercatat di `.gitignore` dan tidak pernah di-commit; sediakan `.env.example` tanpa nilai rahasia.

### 6.3 Standar Kode Status HTTP & Kebijakan Pesan Error
Backend wajib menggunakan struktur respons JSON konsisten dan kode status HTTP berikut:

| Status Code | Arti | Contoh Pesan ke Klien (Production) | Catatan Logging Server |
|---|---|---|---|
| `200` | Berhasil membaca / mengubah / menghapus | `"Berhasil mengambil data"` / `"Logout berhasil"` | Info log standar |
| `201` | Berhasil membuat data | `"Registrasi berhasil"` | Info log standar |
| `400` | Input tidak valid | `"Password minimal 6 karakter"` | Warning log (validasi) |
| `401` | Belum login / token salah / kredensial salah | `"Email atau password salah"` / `"Sesi tidak valid, silakan login kembali"` | Warning log (auth) |
| `403` | Sudah login tapi tidak berhak | `"Hanya admin yang boleh"` / `"Harap setujui disclaimer medis terlebih dahulu"` | Warning log (authz) |
| `404` | Data atau rute tidak ada | `"Sesi konsultasi tidak ditemukan"` / `"Rute tidak ditemukan"` | Info/Warning log |
| `409` | Konflik dengan data yang ada | `"Email sudah terdaftar"` | Warning log |
| `429` | Terlalu banyak request | `"Coba lagi 15 menit lagi"` | Warning log (rate limit) |
| `500` | Kesalahan server / konfigurasi | `"Terjadi kesalahan pada server. Silakan coba lagi."` | **Wajib log detail penyebab asli** di server (mis. `"Gagal login: Invalid API key"`) tanpa membocorkan rahasia/konfigurasi ke klien di production |

### 6.4 Tata Cara Coding & Arsitektur
- Penataan folder terstruktur berdasarkan tanggung jawab (*separation of concerns*): `routes`, `controllers`, `services`, `middlewares`, `validators`, `types` di backend; `pages`, `components`, `hooks`, `services`, `schemas`, `types` di frontend.
- Kode bersih, mudah dibaca, fungsi pendek dengan tanggung jawab tunggal, dan hindari tipe `any`.

### 6.5 Usabilitas, Sistem Desain & Aksesibilitas (Usia 18–60 Tahun)
- **Responsif:** Tata letak responsif tanpa *horizontal overflow* untuk tampilan HP/smartphone (`360px`–`430px`) hingga desktop (`1440px`).
- **Skala Tipografi Ketat:** Hanya menggunakan ukuran font **`14px / 16px / 20px / 24px`** (teks isi minimal `16px`).
- **Spacing & Radius:** Seluruh jarak (*margin/padding/gap*) menggunakan **kelipatan `8px`** (`8, 16, 24, 32, ...`) dan sudut komponen **`border-radius: 8px`**.
- **Tombol & Target Sentuh:** Maksimal **satu tombol utama (primary CTA)** per layar; seluruh tombol dan kontrol interaktif memiliki target sentuh minimal **`48×48px`**.
- **Kontras Warna:** Rasio kontras teks terhadap latar belakang minimal **`4.5:1`** (WCAG 2.1 Level AA).
- **Feedback State Wajib:** Loading skeleton di Dashboard, *empty state* jika hasil pencarian/riwayat kosong, **error toast** saat terjadi error, serta **success toast** saat berhasil register, login, dan update profil.

---

## 7. Keputusan Konfigurasi (Final — Project Demo)
1. **Provider LLM:** Menggunakan **Google Gemini API** (via API key Google AI Studio `GEMINI_API_KEY`, memanfaatkan free tier untuk kebutuhan demo; model cepat seperti `gemini-2.5-flash`).
2. **Konfirmasi Email Supabase:** **Dinonaktifkan** di pengaturan Supabase Auth agar pengguna langsung aktif dan mendapat sesi cookie setelah registrasi (`201`).
3. **Kuota Rate Limit Chat AI:** **20 pesan per 15 menit** per pengguna (`429` dengan pesan `"Coba lagi 15 menit lagi"`).
4. **Ruang Lingkup Demo:** Implementasi dijaga tetap sederhana (*simple & clean*), menghindari kompleksitas berlebih, namun tetap user-friendly dan mematuhi penuh 9-poin Security Checklist.
5. **Deployment / Cookie:** Default menggunakan konfigurasi lokal/same-site (`SameSite=Lax`, `Secure` otomatis aktif saat `NODE_ENV=production`).
