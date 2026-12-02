# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React.js (Vite) + TypeScript + Tailwind CSS (per `spec/prd-frontend.md`). Tahap saat ini: mockup desain dalam bentuk file PNG di folder `design/` untuk persetujuan pengguna sebelum implementasi kode React.js.

## Users

Masyarakat Indonesia berusia 18–60 tahun yang membutuhkan informasi kesehatan awal secara cepat dan mudah di luar jam praktik klinik atau sebelum memutuskan ke fasilitas kesehatan:
- **Dewasa Muda / Pekerja (18–35 tahun):** Terbiasa dengan aplikasi chat, mengakses dari ponsel maupun laptop untuk keluhan ringan (demam, batuk, maag, kelelahan).
- **Dewasa Paruh Baya (36–60 tahun):** Peduli pencegahan dan keluhan rutin; membutuhkan antarmuka bersih, sederhana, teks mudah dibaca, kontras tinggi, dan navigasi jelas.

## Product Purpose

**Nusantara Care** menyediakan akses konsultasi informasi kesehatan awal berbasis AI yang sederhana, cepat, responsif, dan ramah untuk usia 18–60 tahun—dilengkapi dashboard ringkasan, riwayat percakapan, ruang obrolan AI dengan rujukan sumber dokumen & umpan balik, serta manajemen profil dan disclaimer medis.

## Positioning

Asisten informasi kesehatan awal berbahasa Indonesia yang menggabungkan kemudahan akses percakapan dengan pagar keselamatan medis ketat: menolak diagnosis pasti dan resep obat, menyertakan rujukan sumber dokumen pada jawaban AI, dan mengalihkan gejala gawat darurat secara deterministik ke IGD terdekat serta nomor darurat **118 / 119 / 112**.

## Operating Context

Digunakan di ponsel (smartphone) maupun layar desktop/laptop, sering kali saat pengguna sedang cemas atau mengalami keluhan kesehatan ringan di rumah atau di luar jam praktik dokter. Sesi autentikasi menggunakan `HttpOnly` cookies (`nc_access_token`, `nc_refresh_token`) tanpa penyimpanan token di browser storage.

## Capabilities and Constraints

- **6 Permukaan Utama (Prototype & Implementasi):**
  1. **Landing / Get Started:** Pengenalan Nusantara Care dan ajakan mulai konsultasi.
  2. **Autentikasi (Login, Register, Logout):** Form dengan label jelas, validasi Zod, toggle tampilkan/sembunyikan password, state loading, dan feedback toast sukses/error.
  3. **Dashboard:** Ringkasan dari API (obrolan terakhir, topik/FAQ populer, tombol mulai obrolan baru) beserta tampilan loading skeleton.
  4. **History Chat:** Daftar riwayat sesi konsultasi dengan pencarian, empty state saat hasil pencarian/riwayat kosong, serta opsi buka ulang dan hapus sesi.
  5. **Ruang Obrolan AI:** Kirim pertanyaan, indikator "sedang mengetik"/streaming, jawaban AI dengan rujukan sumber dokumen, tombol umpan balik 👍/👎, kartu peringatan darurat (118/119/112 & IGD) untuk gejala red-flag, banner disclaimer permanen, dan pemuatan ulang riwayat saat sesi dibuka kembali.
  6. **Profil & About:** Lihat dan ubah profil, logout, serta bagian About berisi identitas pembuat (`Tim Pengembang Nusantara Care` — placeholder yang mudah diubah) dan disclaimer medis lengkap.
- **Aturan UI Wajib (User-Pinned Constraints):**
  1. Responsif untuk tampilan HP/smartphone dan desktop (360px–1440px tanpa horizontal scroll).
  2. Skala ukuran font ketat: `14px / 16px / 20px / 24px` (isi minimal 16px untuk ramah usia 18–60 tahun).
  3. Spacing kelipatan `8px` (`8, 16, 24, 32, ...`); border-radius `8px`.
  4. Satu tombol utama (primary CTA) per layar; target sentuh minimal `48px`.
  5. Kontras teks minimal `4.5:1` (WCAG AA).
  6. Menyertakan empty state untuk hasil pencarian kosong, error toast saat terjadi error, dan success toast untuk berhasil register, login, dan update profile.
- **Out of Scope MVP:** Konsultasi dokter manusia live, resep digital/pembelian obat, unggah gambar/PDF lab, integrasi SATUSEHAT/EMR, aplikasi mobile native, OAuth sosial.

## Brand Commitments

- Nama produk: **Nusantara Care**.
- Identitas pembuat di bagian About: **Tim Pengembang Nusantara Care** (placeholder yang mudah diubah kemudian).
- Bahasa utama antarmuka: Bahasa Indonesia yang hangat, jelas, dan mudah dipahami usia 18–60 tahun.
- Panduan palet dari PRD: Hijau medis / Emerald-Teal untuk kesan sehat, tenang, dan profesional; latar bersih kontras tinggi; merah kontras tinggi khusus peringatan darurat (118/119/112 & IGD).

## Evidence on Hand

- Spesifikasi produk lengkap di `spec/prd.md`, `spec/prd-frontend.md`, `spec/prd-backend.md`, dan `spec/prd-review.md`.
- Belum ada data pengguna nyata, testimoni, atau metrik produksi; seluruh contoh percakapan, ringkasan dashboard, dan rujukan dokumen pada mockup bersifat data demonstrasi sintetis.

## Product Principles

1. **Keselamatan Medis di Atas Segalanya:** Disclaimer jelas, nol diagnosis pasti, nol resep obat, dan peringatan darurat 118/119/112 yang mustahil terlewat.
2. **Ramah Usia 18–60 Tahun:** Tipografi lega (14/16/20/24px), target sentuh ≥48px, kontras ≥4.5:1, dan satu aksi utama yang jelas di setiap layar.
3. **Transparansi & Kepercayaan:** Setiap jawaban AI menampilkan rujukan sumber dokumen dan tombol umpan balik 👍/👎.
4. **Kejelasan di Setiap State:** Tidak ada layar kosong tanpa penjelasan—skeleton saat memuat, empty state saat pencarian nihil, serta toast sukses/error yang lugas.

## Accessibility & Inclusion

- Target kontras teks minimal `4.5:1` (WCAG AA) di seluruh layar.
- Target sentuh minimal `48x48px` untuk semua tombol dan kontrol interaktif.
- Label form eksplisit di atas kolom input (tidak hanya mengandalkan placeholder).
- Fokus keyboard jelas dan tidak ada horizontal scroll di lebar smartphone (`360px`–`430px`) maupun desktop.
