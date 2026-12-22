# LinguaMaster — Full-Stack English & Mandarin Learning Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?logo=vercel&logoColor=white)](https://lingua-master-five.vercel.app/)
[![API Status](https://img.shields.io/badge/API-Render-46E3B7?logo=render&logoColor=black)](https://linguamaster-api.onrender.com/api/health)
[![CI](https://github.com/NattatidaBt/lingua-master/actions/workflows/ci.yml/badge.svg)](https://github.com/NattatidaBt/lingua-master/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
![Next.js 15](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)
![SQLite3](https://img.shields.io/badge/Database-SQLite3-003B57?logo=sqlite&logoColor=white)

A **100% free, open-data** full-stack language-learning platform built for Thai learners studying **English** (CEFR / TOEIC / IELTS) and **Mandarin Chinese** (HSK).

Combines a **Next.js 15 (App Router) + TypeScript + Tailwind CSS** portfolio frontend (`frontend/`) with a zero-framework **Python + SQLite3 + `edge-tts`** REST API backend (`server.py`), enriched by a custom open-data ETL pipeline (`tools/`).

---

## Architecture

```mermaid
flowchart LR
  User["Browser (Phone / iPad / Desktop)"] --> Next["Next.js 15 App Router (TypeScript) :3001"]
  Next -- "/api/* rewrites" --> API["Python REST API (server.py) :8765"]
  API --> DB[("SQLite3 (data/linguamaster.db)")]
  API --> TTS["edge-tts Neural MP3 Cache"]
  ETL["Open Data ETL (tools/*.py)"] --> DB
```

### Repository Structure

```text
lingua-master/
├── frontend/                   # Next.js 15 (App Router) + TypeScript + Tailwind CSS
│   ├── src/app/
│   │   ├── page.tsx            # Editorial Home + Live Word of the Day (SSR)
│   │   ├── dict/page.tsx       # Searchable 133,133-word Dictionary
│   │   ├── dict/[lang]/[word]/ # Dynamic SSR/SEO Word Inspector (IPA, Sandhi, Radicals)
│   │   ├── reader/             # LingQ-Style Familiarity Reader (% Comprehensible Input)
│   │   ├── shadowing/          # Subtitle .srt / .vtt Shadowing Player + A–B Loop
│   │   ├── radicals/           # Chinese Radical Browser (28 core) + Hanzi Writer Quiz
│   │   ├── minimal-pairs/      # Ear Training Lab + Confusion Matrix
│   │   └── flashcards/         # 3D SM-2 Spaced Repetition Deck
│   ├── src/components/         # Navbar, CommandPalette (Ctrl+K), TonePinyin, SpeakButton
│   ├── src/lib/                # phonetics.ts, srs.ts, srt.ts, familiarity.ts, api.ts
│   ├── src/tests/              # Vitest unit tests (phonetics, SRS, SRT, familiarity)
│   └── tests-e2e/              # Playwright E2E smoke suite
├── server.py                   # Python stdlib REST API + Linguistics Engine + edge-tts
├── api_fastapi.py              # Optional FastAPI wrapper with OpenAPI Swagger (/docs)
├── docker-compose.yml          # One-command run (:3001 frontend + :8765 Python API)
├── tools/                      # Open Data ETL importers (CC-CEDICT, Kaikki, Make Me a Hanzi)
├── docs/screenshots/           # Real UI screenshots for GitHub README
├── DEPLOYMENT.md               # Free-tier deploy guide (Vercel + Render/Fly.io + Neon)
├── LICENSE                     # MIT (source code)
└── .github/workflows/ci.yml    # GitHub Actions CI (typecheck, vitest, next build, py_compile)
```

---

## Screenshots

![LinguaMaster Home Dashboard](docs/screenshots/home.png)

| Mandarin Tone Pitch Lab (`F0` + Chao 1–5) | Radical Knowledge Graph |
| :---: | :---: |
| ![Tone Pitch Lab](docs/screenshots/tone-lab.png) | ![Radical Knowledge Graph](docs/screenshots/radical-graph.png) |

| American IPA & Syllable Stress Map | LingQ-Style Familiarity Reader |
| :---: | :---: |
| ![IPA Stress Map](docs/screenshots/ipa-stress-map.png) | ![LingQ Reader](docs/screenshots/lingq-reader.png) |

| Smart Placement Quiz |
| :---: |
| ![Placement Quiz](docs/screenshots/placement-quiz.png) |

---

## Key Features

- **Real-Time Mandarin Tone Pitch Lab (`/tone-lab`)** — Browser-native **Web Audio API** autocorrelation `F0` pitch detector with semitone normalization mapped onto the **Chao 1–5 tone scale**, live mic overlay vs. textbook/sandhi reference curve, MAE similarity scoring, and one-click demo simulation.
- **Interactive Radical Knowledge Graph (`/radicals/graph`)** — Pure SVG orbital graph linking 14+ core Chinese radicals to character nodes with zoom, drag/pan, etymology inspector, and direct links to `/dict/zh/[word]`.
- **Dynamic SSR/SEO Dictionary Routes (`/dict/[lang]/[word]`)** — Server-rendered pages with `generateMetadata` Open Graph previews, `loading.tsx` skeletons, and `not-found.tsx` boundaries.
- **Offline-First PWA** — Installable via `manifest.webmanifest` + custom Service Worker (`sw.js`) with offline status badge and automatic reconnect sync.
- **Auth & SQLite Sync Modal** — PBKDF2-HMAC-SHA256 login/register synced under `nextApp` in `user_progress` (`Flashcards`, `Confusion Matrix`, `Reader familiarity`, `Placement`), plus JSON backup export.
- **Smart Placement Quiz (`/placement`)** — 6-question calibrated EN (`CEFR A1–B2+`) & ZH (`HSK 1–4`) quiz with goal-based adaptive study plans.
- **Linguistics Accuracy Engine (`src/lib/phonetics.ts` & `server.py`)**
  - Converts **25,000 CMUdict ARPAbet** entries into textbook **American IPA** using Maximal Onset syllabification (e.g. `quixotic` → `/kwɪkˈsɑːtɪk/`), with visual syllable stress bars and non-Thai phoneme coaching (`/θ/`, `/ð/`, `/v/`, `/z/`, `/ʃ/`, `/ʒ/`, `/dʒ/`, `/r/`).
  - **Mandarin 5-Tone Color-Coded Pinyin** + **Tone Sandhi Coach** (`你好 nǐ hǎo → ní hǎo`, `不是 bù shi → bú shi`, `一定 yī dìng → yí dìng`, `一天 yī tiān → yì tiān`).
  - Archaic definition detection (`[Obs.]` / `[Archaic]`) so learners do not memorize obsolete English.
- **Hanzi Radical & Component Explorer** — Powered by **Make Me a Hanzi (9,574 characters)**; breaks down `好 = 女 (woman, girl) + 子 (son, child)` and links directly to related characters sharing the same radical.
- **Minimal Pairs Lab + Confusion Matrix (`/minimal-pairs`)** — Blind ear-training drills for English (`/ɪ/ vs /iː/`, `/l/ vs /r/`, `/θ/ vs /s/`, `/v/ vs /w/`, `/æ/ vs /ɛ/`) and Mandarin (`z/c/s vs zh/ch/sh`, `j/q/x`, `b/p & d/t`, `n/l`, and 2-syllable tone pairs) with live per-group accuracy tracking and adaptive weak-spot drilling.
- **Command Palette (`Ctrl+K` / `⌘K`)** — Instant navigation and debounced SQLite dictionary search.
- **SM-2 Flashcards (`/flashcards`)** — Pure TypeScript SM-2 scheduler with 3D flip animation and keyboard shortcuts (`Space`, `1–4`, `←/→`).
- **Neural TTS (`edge-tts`)** — Free cached MP3 synthesis (`en-US-AriaNeural`, `zh-CN-XiaoxiaoNeural`, `th-TH-PremwadeeNeural`).

---

## Quick Start

### 1. Run the Backend & Database (`:8765`)

```powershell
# Optional: rebuild open-license datasets (SQLite DB is git-ignored)
python tools/import_to_sqlite.py --cedict --cedict-th --english
python tools/import_en_th_and_hanzi.py --hanzi --en-th

# Start REST API (also serves the legacy Vanilla SPA at http://127.0.0.1:8765)
python server.py
```

### 2. Run the Next.js + TypeScript Frontend (`:3001`)

```powershell
cd frontend
npm install
npm run dev
```

Open **`http://localhost:3001`**. All `/api/*` requests proxy to `http://127.0.0.1:8765` via `next.config.ts`. *(Ports `3000` and `3004` are intentionally left free to avoid conflicting with other local projects.)*

### 3. Optional: FastAPI Swagger `/docs` or Docker Compose

```powershell
# Run with FastAPI (interactive docs at http://127.0.0.1:8765/docs)
pip install -r requirements.txt
uvicorn api_fastapi:app --host 127.0.0.1 --port 8765 --reload

# Or run the full stack with Docker Compose (:3001 + :8765)
docker compose up --build
```

### 4. Quality Checks

```powershell
cd frontend
npm run typecheck
npm test
npm run build
# Optional Playwright E2E (against running :3001)
npx playwright test
```

---

## Open Data Licenses & Attribution

All datasets are free and properly attributed:

- **CC-CEDICT** (`CC BY-SA 4.0`) — 108,133 Chinese dictionary entries
- **CC-CPLUSDICT Thai** (`CC BY-SA 4.0`, R8VEN LLC) — 106,882 Chinese–Thai translations
- **Webster's Revised Unabridged Dictionary 1913 & CMU Pronouncing Dictionary** (`Public Domain`) — 25,000 English entries + phonetics
- **Thai Wiktionary via Kaikki.org** (`CC BY-SA 4.0`) — 6,219 English–Thai definitions
- **Tatoeba / ManyThings** (`CC BY 2.0 FR`) — 5,000 bilingual example sentences
- **Make Me a Hanzi** (Arphic / LGPL / Open License) — 9,574 character decompositions & radicals
- **Hanzi Writer** (`MIT License`) — Stroke-order animation in legacy SPA
