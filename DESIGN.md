# Design System — Nusantara Care ("Loka Sehat Nusantara")

<!-- impeccable:design-schema 1 -->

## 1. Visual World & Aesthetic Direction

**Loka Sehat Nusantara** — sistem desain kesehatan digital Indonesia yang terinspirasi arsitektur ruang perawatan modern dan jurnal kesehatan publik: hangat, tenang, berwibawa, dan jauh dari tampilan generik SaaS putih-abu (*card-soup*).

- **Komitmen Warna pada Shell:** Navigasi utama (Sidebar Desktop & Top Anchor Bar Smartphone) menggunakan **Deep Botanical Pine (`#0B3B32`)** dengan aksen indikator **Warm Marigold (`#F5B73B`)**, memisahkan navigasi dari ruang kerja secara tegas.
- **Permukaan Tonal (Bukan Tumpukan Kartu Ber-border):** Ruang kerja menggunakan **Warm Limestone (`#F4F0E8`)** sebagai kanvas, **Warm Ivory (`#FFFDF9`)** sebagai lembaran baca/ledger utama (*ruled ledger*), dan **Warm Sandstone (`#EAE4D7`)** untuk panel indeks sekunder (Topik/FAQ Populer & Tentang/Disclaimer).
- **Signature Move:** **Ruled Editorial Ledger & Verifiable Source Ribbons** — daftar obrolan dan FAQ disusun dalam ritme baris bernomor (`01`–`04`) dengan pemisah tipis `#DDD6C8`, serta jawaban AI dilengkapi pita rujukan dokumen bernomor (`[1]`, `[2]`).

---

## 2. Color Tokens (WCAG AA ≥ 4.5:1 Verified)

| Role | Token CSS | Hex | Penggunaan & Rasio Kontras |
|---|---|---|---|
| Navigation Shell | `--shell` | `#0B3B32` | Sidebar desktop, header mobile, panel editorial kiri Landing/Auth |
| Shell Elevated | `--shell-elevated` | `#144F44` | Item navigasi aktif & tombol ghost di dalam shell gelap |
| Shell Hairline | `--shell-border` | `#1E6356` | Garis pemisah internal pada shell gelap |
| Shell Primary Ink | `--shell-ink` | `#F5F2EB` | Teks utama di atas `#0B3B32` (**11.8:1**) |
| Shell Muted Ink | `--shell-muted` | `#B6CEC8` | Teks sekunder di atas `#0B3B32` (**7.2:1**) |
| Shell Accent Dot | `--gold` | `#F5B73B` | Titik indikator aktif, nomor penanda, & tautan sekunder di atas `#0B3B32` |
| Primary CTA | `--primary` | `#0D5C4B` | **Satu tombol utama per layar** (teks `#FFFFFF` = **8.1:1**) |
| Primary Tint | `--primary-tint` | `#E4EFEA` | Highlight tab aktif mobile, badge status, tombol feedback terpilih |
| Primary Ink | `--primary-ink` | `#0B3B32` | Teks di atas `--primary-tint` (**10.4:1**) |
| Canvas Ground | `--canvas` | `#F4F0E8` | Latar belakang utama halaman (*Warm Limestone*) |
| Editorial Sheet | `--sheet` | `#FFFDF9` | Lembaran konten utama, form, bubble AI (*Warm Ivory*) |
| Sandstone Panel | `--sand` | `#EAE4D7` | Panel sekunder (Indeks FAQ, Header Grup Riwayat, Panel About) |
| Divider Hairline | `--rule` | `#DDD6C8` | Garis pemisah horizontal antar baris ledger |
| Input Border | `--rule-strong` | `#B8AFA0` | Border input form & tombol sekunder |
| Primary Ink | `--ink` | `#14231F` | Teks judul & isi utama (**15.4:1** di `#FFFDF9`, **13.9:1** di `#F4F0E8`) |
| Secondary Ink | `--ink-muted` | `#3F524C` | Teks keterangan & metadata (**7.9:1** di `#FFFDF9`, **7.1:1** di `#F4F0E8`) |
| Success Toast | `--success-bg` / `--success-border` / `--success-ink` | `#E6F7EE` / `#047857` / `#064E3B` | Toast berhasil Register, Login, dan Update Profile (**9.8:1**) |
| Error & Emergency | `--error-bg` / `--error-border` / `--error-ink` / `--emergency-head` | `#FEF2F2` / `#B91C1C` / `#7F1D1D` / `#991B1B` | Error Toast & Kartu Peringatan Darurat 118/119/112 (**9.2:1**) |
| Medical Disclaimer | `--warn-bg` / `--warn-border` / `--warn-ink` | `#FEF5E7` / `#C27803` / `#78350F` | Banner disclaimer permanen & kotak disclaimer di About (**8.1:1**) |

---

## 3. Typography & Strict Scale

- **Display / Headings (`20px`, `24px`):** `Noto Sans Display` (atau `Bricolage Grotesque` / `Plus Jakarta Sans` saat tersedia di web), `font-weight: 700`, `letter-spacing: -0.015em` s.d. `-0.02em`.
- **Body / UI (`14px`, `16px`):** `Noto Sans`, `font-weight: 400 / 500 / 600`.
- **Tabular Metadata (`14px`):** `DejaVu Sans Mono` / `ui-monospace` khusus untuk jam (`14:20`), penomoran indeks (`01`–`04`), sitasi (`[1]`, `[2]`), dan nomor darurat (`118 / 119 / 112`).

**Skala Ukuran Ketat (Hanya 4 ukuran di seluruh UI):**
- `14px` (`line-height: 20px`) — Label form, metadata waktu, chip rujukan sumber, toast, banner disclaimer ringkas.
- `16px` (`line-height: 24px`) — Teks isi utama, input form, tombol, isi bubble percakapan (ramah usia 18–60 tahun).
- `20px` (`line-height: 28px`) — Subjudul bagian, judul panel, judul header mobile.
- `24px` (`line-height: 32px`) — Judul halaman utama (H1).

---

## 4. Layout, Spacing, Radius & Touch Targets

- **Grid & Spacing:** Seluruh `padding`, `margin`, dan `gap` wajib kelipatan **`8px`** (`8, 16, 24, 32, 48, 64`).
- **Border Radius:** Seragam **`8px`** pada seluruh tombol, input, lembaran, bubble pesan, chip sitasi, dan toast.
- **Satu Tombol Utama Per Layar:** Hanya satu tombol solid `--primary` (`#0D5C4B`) pada setiap layar. Aksi sekunder menggunakan tombol outline (`--sheet` + `--rule-strong`) atau tautan teks.
- **Target Sentuh Minimal `48×48px`:** Semua tombol, input, tab navigasi, tombol hapus, dan tombol umpan balik 👍/👎 memiliki `min-height: 48px` (FAB Dashboard `56px`).
- **Responsif (`360px`–`1440px`):**
  - **Desktop (`≥1024px`):** Sidebar tetap `248px` (`#0B3B32`) di kiri + area kerja asimetris di kanan.
  - **Smartphone (`360px`–`767px`):** Top Anchor Bar `64px` (`#0B3B32`) + konten stack vertikal tanpa horizontal overflow + Bottom Navigation Bar `64px` (3 tab: `Dashboard`, `Riwayat`, `Profil`).

---

## 5. Screen Blueprints & Approved Mockups (`design/`)

1. **[01-landing-get-started.png](design/01-landing-get-started.png)** — Split Editorial Landing: hero kiri di atas `#F4F0E8` dengan 1 CTA **`Mulai Konsultasi`** + strip bernomor `01–03`; panel kanan `#0B3B32` menampilkan pratinjau nyata jawaban berbasis rujukan dokumen & disclaimer.
2. **[02-auth-login-register.png](design/02-auth-login-register.png)** — Split-Screen Auth Desktop (panel kiri `#0B3B32` dengan 3 jaminan privasi & keselamatan, panel kanan `#FFFDF9` form login + **Error Toast**) & Mobile Register (header `#0B3B32` + **Success Toast**).
3. **[03-dashboard-and-skeleton.png](design/03-dashboard-and-skeleton.png)** — Dashboard asimetris: **Obrolan Terakhir** (ruled ledger di `#FFFDF9`) + **Topik & FAQ Populer** (indeks bernomor `01–04` di `#EAE4D7`) + **Login Success Toast** + **Floating Action Button (`+ Mulai Obrolan Baru`)** di pojok kanan bawah (tanpa banner ajakan). Mobile menampilkan **Loading Skeleton** + FAB `+ Obrolan Baru`.
4. **[04-history-chat-and-empty-state.png](design/04-history-chat-and-empty-state.png)** — Ruled Timeline Sheet dikelompokkan berdasarkan waktu (`HARI INI`, `KEMARIN`) dengan kolom jam monospasi, pencarian, dan hapus sesi. Mobile menampilkan **Empty State** pencarian kosong (`"Pencarian Tidak Ditemukan"` + CTA `"Mulai Obrolan Baru"` + `"Reset Pencarian"`).
5. **[05-ai-chat-room.png](design/05-ai-chat-room.png)** — Ruang Obrolan AI: session rail `#0B3B32`, header dengan status `"Riwayat dimuat ulang"`, banner disclaimer permanen, bubble AI `#FFFDF9` dengan kotak rujukan dokumen `#EAE4D7` (`[1]`, `[2]`), tombol umpan balik **Membantu (👍) / Kurang Tepat (👎)** (`≥48px`), indikator **"Nusantara Care sedang mengetik jawaban..."**, serta tampilan Mobile untuk **Kartu Peringatan Darurat** berkepala merah `#991B1B` (`118 / 119 / 112 & IGD`).
6. **[06-profile-and-about.png](design/06-profile-and-about.png)** — Layout 2 kolom asimetris: editor profil di `#FFFDF9` (monogram avatar `#0B3B32`/`#F5B73B`, CTA **`Simpan Perubahan`**, outline merah **`Keluar`**, **Update Profile Success Toast**) + plakat **Tentang Nusantara Care** di `#EAE4D7` berisi identitas pembuat (`Tim Pengembang Nusantara Care`) dan kotak **Disclaimer Medis** lengkap.
