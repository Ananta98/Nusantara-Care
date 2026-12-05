# Nusantara Care

Asisten informasi kesehatan awal berbasis AI yang hangat, jelas, dan ramah pengguna usia 18–60 tahun.

## Deploy ke Vercel (1 Project — Direkomendasikan)

Menggunakan satu project Vercel membuat Frontend (`frontend/dist`) dan Backend Serverless (`/api/index.ts`) berjalan di **origin yang sama**, sehingga cookie autentikasi `HttpOnly` (`SameSite=lax`) bekerja langsung tanpa kendala *cross-site cookie*.

1. **Import Repository ke Vercel**
   - Pilih root repository `nusantara-care` (biarkan **Root Directory** kosong / `.`).
   - Vercel otomatis membaca [vercel.json](vercel.json) dan [package.json](package.json).
2. **Atur Environment Variables di Vercel Dashboard (`Settings → Environment Variables`)**:
   - `NODE_ENV` = `production`
   - `CORS_ORIGIN` = `https://<domain-project-anda>.vercel.app`
   - `COOKIE_SAME_SITE` = `lax`
   - `SUPABASE_URL` = URL project Supabase Anda
   - `SUPABASE_ANON_KEY` = Anon key Supabase Anda
   - `SUPABASE_SECRET_KEY` = Service role key Supabase Anda
   - `GEMINI_API_KEY` = API key Google AI Studio Anda
   - `GEMINI_MODEL` = `gemini-2.5-flash` (atau model Gemini pilihan Anda)
   - *(Opsional)* `VITE_API_BASE_URL` = `/api` (sudah menjadi default)
3. **Deploy** (atau jalankan `npx vercel --prod` dari root folder).

## Deploy Terpisah (Opsional)

- **Frontend saja**: Atur **Root Directory** ke `frontend` (menggunakan [frontend/vercel.json](frontend/vercel.json)) dan set `VITE_API_BASE_URL=https://<domain-backend>.vercel.app/api`.
- **Backend saja**: Atur **Root Directory** ke `backend` (menggunakan [backend/vercel.json](backend/vercel.json)), set `COOKIE_SAME_SITE=none`, dan set `CORS_ORIGIN=https://<domain-frontend>.vercel.app`.
