# Free Production Deployment Guide — LinguaMaster

This guide deploys LinguaMaster publicly using **100% free-tier** services while keeping local development on ports **`3001`** (Next.js) and **`8765`** (Python API).

---

## 1. Local Docker Compose (Fastest Demo)

```powershell
docker compose up --build
```

- Frontend: `http://localhost:3001`
- Backend FastAPI + Swagger UI: `http://127.0.0.1:8765/docs`

---

## 2. Public Free-Tier Stack

| Layer | Service | Free Tier Notes |
| --- | --- | --- |
| **Frontend (Next.js 15)** | **Vercel** | Root directory: `frontend`, set `BACKEND_URL` env var to your API URL |
| **Backend (FastAPI)** | **Render** or **Fly.io** | Build from `Dockerfile.backend`, expose port `8765` |
| **Database (Upgrade path)** | **Neon** / **Supabase** (PostgreSQL) | Replace SQLite connection when scaling multi-instance users |
| **Auth Hardening** | HttpOnly Cookie | Switch bearer token from `localStorage` to `HttpOnly; SameSite=Lax; Secure` cookie |

### Vercel Settings (`frontend/`)
1. Connect your GitHub repo on Vercel.
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable:
   - `BACKEND_URL` = `https://your-fastapi-service.onrender.com`
4. Deploy — all `/api/*` requests rewrite seamlessly via `next.config.ts`.

### Render / Fly.io Settings (Backend)
1. Point to `Dockerfile.backend`.
2. Note: for ephemeral free-tier filesystems, seed the SQLite dictionary during build or mount a persistent volume at `/app/data`, or migrate `users`/`user_progress` to **Neon PostgreSQL**.
