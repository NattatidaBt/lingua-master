# Free Production Deployment Guide — LinguaMaster

This guide deploys LinguaMaster publicly using **free-tier** services while keeping local development on ports **`3001`** (Next.js) and **`8765`** (Python API).

---

## 1. Local Docker Compose (Fastest Demo)

```powershell
docker compose up --build
```

- Frontend: `http://localhost:3001`
- Backend API: `http://127.0.0.1:8765/api/health`

*(Optional: for interactive Swagger docs on core read endpoints locally, run `uvicorn api_fastapi:app --host 127.0.0.1 --port 8765 --reload` and visit `/docs`.)*

---

## 2. Public Free-Tier Stack (Recommended: Render + Vercel)

| Layer | Service | Key Config |
| --- | --- | --- |
| **Backend (Python API + SQLite + `edge-tts`)** | **Render** (Blueprint via `render.yaml`) or **Fly.io** (`fly.toml`) | Docker build from `Dockerfile.backend` (pre-seeds CC-CEDICT, CC-CPLUSDICT Thai, Webster/CMUdict, Make Me a Hanzi at build time) |
| **Frontend (Next.js 15)** | **Vercel** | Root Directory: `frontend`, Env Var: `BACKEND_URL` |
| **Database (Upgrade path)** | **Neon** / **Supabase** (PostgreSQL) | Recommended for persistent multi-user storage beyond free ephemeral disk |

### Step A — Deploy Backend on Render (No Credit Card Required)
1. Sign in at [render.com](https://render.com) with GitHub.
2. Click **New +** → **Blueprint** (or **Web Service**).
3. Select repository `NattatidaBt/lingua-master`.
4. Render automatically detects [`render.yaml`](./render.yaml) (`linguamaster-api`, Singapore region, Free plan, Docker `Dockerfile.backend`, health check `/api/health`).
5. Click **Apply** / **Create Web Service** and wait for the initial build (pre-seeding open-data dictionaries takes ~1–3 minutes on first build).
6. Verify `https://<your-service>.onrender.com/api/health` returns `{"ok": true, ...}`.

> **Alternative — Fly.io:** If you have `flyctl` installed and logged in, run `fly launch --copy-config --no-deploy` then `fly deploy` from the repo root (uses [`fly.toml`](./fly.toml), region `sin`).

### Step B — Deploy Frontend on Vercel
1. Sign in at [vercel.com](https://vercel.com) with GitHub.
2. Click **Add New…** → **Project** → import `NattatidaBt/lingua-master`.
3. Set **Root Directory** to `frontend`.
4. Under **Environment Variables**, add:
   - `BACKEND_URL` = `https://<your-service>.onrender.com` *(no trailing slash)*
5. Click **Deploy**. All `/api/*` SSR and client requests route seamlessly to your Render backend via `frontend/next.config.ts` and `frontend/src/lib/api.ts`.

### Step C — Add Live URL to GitHub
1. Copy your Vercel URL (e.g. `https://lingua-master-xxx.vercel.app`).
2. On GitHub (`NattatidaBt/lingua-master`), click the gear icon next to **About** → paste it into **Website** → **Save changes**.

---

## Free-Tier Notes & Upgrade Path
- **Cold start:** Render Free Tier spins down after ~15 minutes of inactivity; the first request after idle takes ~30–60 seconds.
- **Ephemeral SQLite:** User accounts/progress saved on Render Free Tier disk reset when the container redeploys. For permanent accounts, migrate `users` / `sessions` / `user_progress` to **Neon PostgreSQL** (free tier).
- **Optional EN→TH Wiktionary:** `tools/import_en_th_and_hanzi.py --en-th` downloads ~76 MB and scans 2.35M lines (~4–5 min), so it is omitted from the default Docker build to stay well inside free-tier build limits. Run it locally or against a persistent database if desired.
- **Auth hardening:** For production multi-user security, switch bearer tokens from `localStorage` to `HttpOnly; SameSite=Lax; Secure` cookies.
