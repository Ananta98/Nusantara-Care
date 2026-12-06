# Nusantara Care

An AI-powered preliminary health information web application designed to be warm, clear, and accessible for users aged 18–60. Nusantara Care provides educational health guidance, safe self-care tips, and recommendations on when to seek professional medical care.

![Nusantara Care Landing Page](assets/landing.png)

## Key Features

- **AI Health Assistant:** Interactive chat powered by Google Gemini that delivers clear, easy-to-understand health information in Indonesian, complete with source references and response feedback.
- **Medical Safety Guardrails:** Requires user acknowledgment of a medical disclaimer before starting a consultation. The assistant does not provide definitive medical diagnoses or prescribe medications.
- **Emergency Detection:** Automatically detects critical red-flag symptoms and immediately displays an emergency alert with direct access to Indonesian emergency services (`118`, `119`, `112`).
- **Dashboard & Chat History:** Provides a summary dashboard, searchable conversation history, and session management so users can easily revisit past consultations.
- **Accessible & Responsive Design:** Built with high-contrast colors, readable typography, and touch-friendly controls across both desktop and mobile devices.

## Screenshots

### AI Chat Room & Emergency Alert
![AI Chat Room](assets/chat.png)

### Dashboard
![Dashboard](assets/dashboard.png)

### Chat History
![Chat History](assets/history.png)

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express, TypeScript, Zod
- **Database & Auth:** Supabase (PostgreSQL)
- **AI:** Google Gemini (`@google/genai`)
- **Testing:** Vitest, Playwright

## Project Structure

```text
nusantara-care/
├── assets/          # Screenshots and visual assets for documentation
├── backend/         # Express API, AI integration, and database services
├── frontend/        # React web application
├── api/             # Serverless entry point for deployment
├── design/          # Approved UI mockups
└── spec/            # Product and technical specifications
```

## Getting Started

### Prerequisites

- Node.js (LTS)
- A [Supabase](https://supabase.com/) project
- A [Google AI Studio](https://aistudio.google.com/) API key for Gemini

### 1. Clone the Repository

```bash
git clone <repository-url>
cd nusantara-care
```

### 2. Configure Environment Variables

Copy the example environment files and fill in your credentials:

- `backend/.env` (from `backend/.env.example`):
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `SUPABASE_SECRET_KEY`
  - `GEMINI_API_KEY`
  - `GEMINI_MODEL` (e.g., `gemini-2.5-flash`)
- `frontend/.env` (from `frontend/.env.example`):
  - `VITE_API_BASE_URL` (e.g., `http://localhost:4000/api` for local development)

### 3. Install Dependencies & Run Locally

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (in a separate terminal)
cd frontend
npm install
npm run dev
```

### 4. Run Tests & Typecheck

```bash
npm run typecheck
npm run test
```

## Deployment

The repository is configured for single-project deployment on **Vercel** using `vercel.json` and the root `package.json`:

1. Import the repository into Vercel with the root directory set to `.`.
2. Add the required environment variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `CORS_ORIGIN`, and `NODE_ENV=production`) in the Vercel dashboard.
3. Deploy via the Vercel dashboard or CLI (`npx vercel --prod`).

## Medical Disclaimer

Nusantara Care is an educational health information tool and is **not a substitute for a doctor or licensed healthcare professional**. Always consult a qualified physician for medical diagnosis, treatment, or emergencies.
