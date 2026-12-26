# DEVPORTFOLIO

A full-stack developer portfolio website split into two deployable apps:

- `frontend/` — React + Vite + Tailwind SPA → deploy to **Vercel**
- `backend/` — Express API + Supabase integration → deploy to **Render**
- `shared/` — TypeScript types and seed data shared by both

## Project structure

```
frontend/   React app (src/, index.html, vite.config.ts, vercel.json)
backend/    Express server (server.ts, server/, .env.local)
shared/     portfolioTypes.ts + defaultData.ts
```

## Prerequisites

1. Create a Supabase project and run `devportfolio_database.sql` in the SQL
   Editor (creates all tables, RLS policies, and storage buckets).
2. Get your keys from Supabase Dashboard → Project Settings → API Keys:
   - `sb_secret_...` secret key → `SUPABASE_SERVICE_ROLE_KEY` (backend only)
   - `sb_publishable_...` publishable key (optional, public-safe)

## Local development

```bash
cd backend  && npm install && npm run dev     # API on :3000
cd frontend && npm install && npm run dev     # UI on :5173 (proxies /api)
```

`backend/.env.local` needs: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
(`sb_secret_...`), `SESSION_SECRET`, and optionally `ADMIN_EMAIL` /
`ADMIN_PASSWORD` or a Supabase Auth admin user (`app_metadata.role = "admin"`).

## Deploy

### Frontend → Vercel
- Import the repo, set **Root Directory** to `frontend`
- Build: `npm run build` · Output: `dist`
- Env: `VITE_API_BASE_URL` = your Render backend URL (e.g. `https://devportfolio-api.onrender.com`)

### Backend → Render
- New Web Service, **Root Directory** `backend`
- Build: `npm install` · Start: `npm start`
- Env vars: all of `backend/.env.example` (`SUPABASE_URL`,
  `SUPABASE_SERVICE_ROLE_KEY`, `SESSION_SECRET`, `APP_URL`, `PORT`,
  `FRONTEND_URL` = your Vercel URL for CORS)

## Scripts (root)

- `npm run dev:frontend` / `npm run dev:backend`
- `npm run build` — frontend production build
- `npm run lint` / `npm test` — typecheck + unit tests for both apps
