# Comprehensive Frontend Audit — LinguaMaster

> **Audit Date:** 2026-12-21  
> **Target Application:** `C:\2_2025\lingua-master` (`http://127.0.0.1:8765/`)  
> **Mode:** Strictly Read-Only Audit (zero application source files modified)  
> **Artifacts:**  
> - Static metrics JSON: `frontend-audit/reports/static-audit.json`  
> - Host-verified runtime screenshot: `frontend-audit/screenshots/runtime_final_step_54.png`

---

## 1. Executive Summary

LinguaMaster is a functional, zero-framework full-stack English and Chinese learning web application powered by a Python stdlib backend (`server.py`), SQLite3 (`data/linguamaster.db` — 108,133 Chinese entries with 106,882 Thai translations, 25,000 English entries, 5,000 Tatoeba sentences), and cached neural TTS (`edge-tts` MP3 playback). Runtime verification across **all 10 target viewports (`320×568` through `2560×1440`)** and **all 9 views in both English and Chinese** recorded **0 console errors, 0 failed HTTP requests (4xx/5xx), and 0 broken images**. All UI emojis have been eliminated (`0` across `index.html`, `js/app.js`, and `js/mascot-engine.js`).

However, from a **production-release readiness** standpoint, the application scores **65.5 / 100** (**Conditional Hold — Remediate P1 Issues Before Public Release**). Key blockers and high-impact risks are:

1. **Severe WCAG 2.2 AA contrast failures** in Dark Mode (`#fff` on `#22c55e` = **2.28:1**, `#fff` on `#f87171` = **2.77:1**) and Light Mode semantic buttons/chips (**2.15:1 – 3.91:1**).
2. **Mobile header & FAB collisions** on `320×568`–`430×932` (page `<h1>` squeezed to **7px** wide at `320px`; floating mascot FAB occludes interactive buttons such as `วิเคราะห์คำศัพท์` and `เริ่ม` at initial scroll).
3. **Keyboard & dialog accessibility gaps** (`Escape` does not close modals, no modal focus trap/restoration, `0` `:focus-visible` rules, `15` unassociated `<label>` tags, clickable non-button `<div>`/`<span>` elements, no skip link).
4. **Maintainability & performance debt** (`js/app.js` is a **3,156-line** monolith with **226 inline styles**, duplicate `:root` CSS override layers, eager **124.7 KB** `opendata-zh.js` loaded in English mode, **214.5 KB** unused assets, and a `window.addEventListener("mouseup")` listener leak in the Hanzi Canvas).
5. **Security & deployment hardening gaps** (no CSP / `X-Content-Type-Options` / `X-Frame-Options` / `Referrer-Policy`, auth token stored in `localStorage`, no API rate limiting, missing favicon/SEO metadata if deployed publicly).

---

## 2. Project Overview

| Attribute | Details |
| --- | --- |
| **Product Name** | LinguaMaster (`LinguaMaster — ฝึกภาษาอังกฤษและจีนครบทุกทักษะ`) |
| **Intended Audience** | Thai learners studying English (CEFR / TOEIC / IELTS) and Mandarin Chinese (HSK 1–3) |
| **Business / Product Goal** | 100% free, zero-paid-API, open-license full-stack language-learning platform *(inferred from session requirements — no formal `PRODUCT.md` exists)* |
| **Technology Stack** | Vanilla HTML5, CSS3, ES6 JavaScript (classic global `<script>` tags), Python 3 stdlib `ThreadingHTTPServer`, SQLite3, `edge-tts` |
| **External CDN Dependencies** | Google Fonts (`Noto Sans Thai`, `Noto Sans SC`, `Plus Jakarta Sans`), `hanzi-writer@3.5` (MIT License) |
| **Build System / Package Manager** | None (`package.json` does not exist; no bundler, transpiler, linter, or test runner) |
| **Documentation Files** | `AGENTS.md`: Missing · `DESIGN.md`: Missing · `PRODUCT.md`: Missing · `README.md`: Missing |
| **Data Scale (SQLite)** | `data/linguamaster.db` (`46.49 MB`): `108,133` Chinese words (`106,882` w/ Thai), `25,000` English words, `5,000` Tatoeba sentences (`2,500` EN–TH, `2,500` ZH–EN) |

### Inventory

- **Views (SPA client-side state, single route `/`):**
  1. `dashboard` (หน้าหลัก) — Hero + mascot, Daily Roadmap, 4 stat tiles, 6 skill cards, 7-day XP chart, Leech Words, Tone Guide (ZH), Exam History
  2. `course` (เส้นทางบทเรียน) — Progressive Units 1–5 (EN A1–B2 / ZH HSK 1–3) + Unit Lesson Runner
  3. `vocab` (คำศัพท์) — 5 sub-tabs: Flashcards (SRS), รายการคำศัพท์, พจนานุกรมฐานข้อมูล, เพิ่มคำศัพท์, นำเข้า CSV/JSON
  4. `listening` (การฟัง) — 2 sub-tabs: บทสนทนาจับใจความ, Dictation
  5. `speaking` (การพูด) — Shadowing + SpeechRecognition, Tone Quiz (ZH)
  6. `roleplay` (บทสนทนา) — Branching real-life dialogue scenarios
  7. `reading` (การอ่าน) — 2 sub-tabs: บทความแนะนำ, วางบทความอ่านเอง (LingQ/Pleco Reader)
  8. `writing` (เขียน & ไวยากรณ์) — 4–5 sub-tabs: สรุปไวยากรณ์, เรียงประโยค, เติมคำในบริบท (Cloze), ฝึกเขียน, ลำดับขีดอักษรจีน (ZH Hanzi Writer + Canvas)
  9. `exam` (จำลองสอบ) — 3 sub-tabs: ข้อสอบจำลอง (Curated), ควิซสุ่มไม่จำกัด (SQLite), คลังข้อที่พลาด (Mistake Bank)
- **Layouts:** Fixed left sidebar (`244px` desktop / `76px` tablet icon rail / slide drawer mobile), sticky topbar, mobile language strip, sticky 5-tab mobile bottom nav (`<=767px`), floating collapsed mascot FAB (`#lmMascot`).
- **Modals & Overlays:** Single reusable modal (`#modalBackdrop` — used for gloss popups, reader word popups, dictionary edit-before-SRS, custom word edit, Auth/Sync, Open Data Credits), Toast stack (`#toastContainer`), Mobile drawer backdrop (`#sidebarBackdrop`).
- **Forms:** Add custom word, Bulk CSV/JSON import, Dictionary search, Reader text analyzer, Free writing prompt, Auth Login/Register, Dictionary/Custom word edit.
- **Animations:** 3D flashcard flip, mascot float/bounce/talk pulse, XP bar fill transition, toast fade-up, Hanzi Writer stroke animation.
- **External Integrations:** Google Fonts CDN, `hanzi-writer@3.5` JSDelivr CDN, `edge-tts` neural voice synthesis (server-side), Browser `SpeechRecognition` (Web Speech API).
- **Critical User Journeys:**
  1. Switch language track (EN ↔ ZH) and navigate views.
  2. Complete Unit 1 Lesson & unlock Unit 2.
  3. Review Flashcards (SRS), rate memory, and use keyboard shortcuts (`Space`, `1–4`, `R`, `←/→`).
  4. Search 108,133 ZH / 25,000 EN SQLite dictionary, edit Thai gloss, and save to SRS.
  5. Paste article into Custom Reader, click any word, hear neural TTS, save to SRS.
  6. Practice Listening/Dictation, Speaking/Tone Quiz, Cloze Sentences, Hanzi Writer.
  7. Take Curated or Dynamic SQLite Mock Exam and review mistakes in Mistake Bank.
  8. Register, login, sync progress to SQLite, and export JSON backup.

---

## 3. Audit Scope

- **Included:** Full source inspection of `index.html`, `css/styles.css`, `js/*.js`, `server.py`, asset inventory, WCAG 2.2 AA contrast calculations, static security/SEO/a11y analysis, and live runtime inspection across 10 viewports and all 9 views (EN & ZH) in Light and Dark modes.
- **Excluded / Intentionally Out of Scope:** Backend load/penetration testing, destructive data operations, production server deployment, paid AI API integration (product requirement specifies 100% free).

---

## 4. Testing Environment

- **OS:** Windows 11 (PowerShell 5.1)
- **Server:** Python 3.10 `server.py` running at `http://127.0.0.1:8765/`
- **Runtime Browser Tool:** Built-in Chromium-based webview browser subagent (`read-only`)
- **Static Analysis Tools:** Python 3.10 custom AST/regex/contrast analyzer + Node.js (`node --check` syntax validation)
- **Screenshot Storage:** `frontend-audit/screenshots/runtime_final_step_54.png` (host-verified)
- **Not Installed / Unavailable:** Python `playwright`, Lighthouse CLI, axe-core CLI, real Firefox/WebKit browsers, real iOS/Android physical devices.

---

## 5. Tested Pages and Routes

| View ID | Thai Label | EN Mode | ZH Mode | Sub-tabs Checked |
| --- | --- | :---: | :---: | --- |
| `dashboard` | หน้าหลัก | Yes | Yes | Hero, Roadmap, Stats, Skills, XP Chart, Leech Words, Tone Guide, History |
| `course` | เส้นทางบทเรียน | Yes | Yes | Units 1–5 Path, Unit 1 Lesson |
| `vocab` | คำศัพท์ | Yes | Yes | Flashcards, รายการคำศัพท์, พจนานุกรมฐานข้อมูล, เพิ่มคำศัพท์, นำเข้า CSV/JSON |
| `listening` | การฟัง | Yes | Yes | บทสนทนาจับใจความ, Dictation |
| `speaking` | การพูด | Yes | Yes | Shadowing, ฝึกแยกเสียงวรรณยุกต์ (ZH) |
| `roleplay` | บทสนทนา | Yes | Yes | Branching scenario |
| `reading` | การอ่าน | Yes | Yes | บทความแนะนำ, วางบทความอ่านเอง (Reader) |
| `writing` | เขียน & ไวยากรณ์ | Yes | Yes | สรุปไวยากรณ์, เรียงประโยค, เติมคำในบริบท (Cloze), ฝึกเขียน, ลำดับขีดอักษรจีน (ZH) |
| `exam` | จำลองสอบ | Yes | Yes | ข้อสอบจำลอง, ควิซสุ่มไม่จำกัด, คลังข้อที่พลาด |
| Modal | ข้อมูลเปิด & ลิขสิทธิ์ | Yes | — | Open/Close button + Escape key test |

---

## 6. Tested Viewports

| Viewport | Category | Page H-Overflow | Header `<h1>` | Tables | Floating FAB Behavior |
| --- | --- | :---: | --- | --- | --- |
| `320 × 568` | Small phone | None | **Severely clipped (`w=7px` / 1 char)** | **Overflow (`520px` inside card)** | **Occludes `วิเคราะห์คำศัพท์` button** |
| `375 × 812` | iPhone | None | **Clipped (`w=57px`)** | **Overflow (`520px`)** | Overlaps bottom-right content |
| `390 × 844` | iPhone 14 | None | **Clipped (`w=57px`)** | **Overflow (`520px`)** | Overlaps bottom-right content |
| `430 × 932` | iPhone Pro Max | None | **Clipped (`w=57px`)** | **Overflow (`520px`)** | Overlaps bottom-right content |
| `768 × 1024` | iPad portrait | None | Fits (`w=277px`) | Clean | Overlaps bottom-right content |
| `1024 × 768` | iPad landscape | None | Fits (`w=277px`) | Clean | Overlaps `"เลือกเริ่มได้ทันที"` |
| `1280 × 800` | Laptop | None | Fits (`w=277px`) | Clean | Overlaps `"เลือกเริ่มได้ทันที"` |
| `1440 × 900` | Desktop | None | Fits | Clean | Near `main` right edge |
| `1920 × 1080` | Full HD | None | Fits | Clean | Clean outer margin |
| `2560 × 1440` | QHD / ultrawide | None | Fits | Clean | Clean outer margin |

---

## 7. Audit Coverage

| Domain | Status | Notes |
| --- | :---: | --- |
| Project Structure & Static Metrics | **Evaluated (100%)** | Full file, CSS, JS, asset, SEO, a11y, security scan |
| Runtime Multi-Viewport (10 sizes) | **Evaluated (100%)** | Chromium webview across all 9 views |
| Visual Design & Contrast (Light/Dark) | **Evaluated (100%)** | Mathematical WCAG 2.2 AA contrast ratios + runtime check |
| Keyboard Navigation & Dialogs | **Evaluated (Partial)** | Tab order, focus ring, Escape tested; screen reader AT not tested |
| Functional Flows (EN & ZH) | **Evaluated (High)** | Read-only inspection; destructive reset/delete not triggered |
| Performance (Static Payload) | **Evaluated (Partial)** | Bundle sizes & asset audit measured; Lighthouse/CWV traces unavailable |
| Browser Compatibility | **Evaluated (Partial)** | Chromium only; Firefox/WebKit not available |
| Zoom 200% / Slow Network / Offline | **Not Evaluated** | Not executed in this webview sandbox |

---

## 8. Overall Quality Score

**Weighted Score: `65.5 / 100`** *(Evaluated on 11 categories; performance field data, AT screen readers, Firefox/WebKit, and 200% zoom are noted as partial/not evaluated.)*

---

## 9. Category Score Breakdown

| Category | Max | Score | Key Deductions (Evidence-Based) |
| --- | :---: | :---: | --- |
| Visual Design | 15 | **11.0** | Clean editorial direction & 0 emojis; deducted for unused assets (`214.5 KB`), FAB overlap (`≤1280px`), and broken dark-mode button visual balance |
| Typography and Spacing | 10 | **7.0** | Good Thai/CJK fonts; deducted for severe `<h1>` clipping (`7px` at `320px`, `57px` at `375–430px`), mid-word Thai wraps in narrow hero, missing spaces (`สลับเป็น...แล้ว`, `A.brier`), 226 inline styles |
| UX and Navigation | 10 | **7.5** | Strong Course Path, bottom nav, icon rail, Mistake Bank; deducted for `examMode` leaking across EN↔ZH switches, clipped sub-tab edges without scroll fade, no skip link before 15 sidebar stops |
| Responsive Design | 10 | **6.0** | Zero page H-overflow across 10 sizes; deducted for `320–430px` header crowding, `520px` table overflow without affordance, FAB occluding primary buttons |
| Accessibility | 10 | **4.5** | Severe WCAG contrast failures (`2.15:1`–`3.91:1`), `Escape` broken on modals, no focus trap/restoration, `0` `:focus-visible` CSS rules + `outline: none`, `15` labels missing `for=`, non-button clickables |
| Functional Correctness | 10 | **8.5** | Zero console/network/image errors across 9 views; deducted for modal Escape bug, stale `examMode` across tracks, transient double-active nav item on rapid clicks, Hanzi Canvas `mouseup` leak |
| Performance *(Lab/Static)* | 10 | **6.5** | Lean zero-framework stack & cached MP3s; deducted for `169.8 KB` `app.js` monolith, eager `124.7 KB` `opendata-zh.js`, `725.8 KB` PNGs, `214.5 KB` dead assets, unbounded `tts_cache` |
| Code Quality & Architecture | 10 | **5.5** | Clean stdlib backend & SQLite; deducted for 3,156-line `app.js`, full `innerHTML` re-renders, 226 inline styles, listener leak, 0 automated tests, no README/DESIGN docs |
| Design System Consistency | 5 | **3.0** | Unified SVG icons (`ic()`); deducted for **2 duplicate `:root` token blocks** (`1–51` overridden by `1569–1606`), 78 raw hex colors, uncoupled dark-mode foreground tokens |
| Motion and Interaction | 5 | **4.0** | Smooth flashcard flip & talking pulse; deducted for full DOM replacement breaking focus/transitions and `prefers-reduced-motion` only targeting mascot classes |
| SEO and Reliability | 5 | **2.0** | Good `.db`/`.py` blocking (`403`) & PBKDF2 hashing; deducted for 0 security headers (CSP, XCTO, XFO, Referrer), `localStorage` auth token, 0 rate limiting, missing SEO/PWA meta tags |
| **Total** | **100** | **65.5** | |

---

## 10. Critical Findings (P0)

No **P0** launch-blocking crashes, blank screens, broken API calls, or database exposure bugs were observed (`0` console errors, `0` 4xx/5xx responses, `/data/linguamaster.db` and `/server.py` return `403 Forbidden`).

---

## 11. High-Priority Findings (P1)

### [P1] FE-001 — Severe WCAG 2.2 AA Contrast Failures in Dark Mode & Semantic Controls

- **Category:** Accessibility / Color System
- **Location:** Primary buttons, active sub-tabs, unread badges, semantic buttons/chips, Hanzi Writer action buttons
- **Viewport:** All viewports (most visible in Dark Mode)
- **File:** `css/styles.css:467-483`, `css/styles.css:1594-1609`
- **Evidence:** Computed luminance contrast ratios (from `static-audit.json`) + runtime verification in Dark Mode:
  - Dark Mode EN: `#ffffff` on `--primary: #22c55e` = **2.28:1** (fails AA 4.5:1 normal & 3.0:1 large)
  - Dark Mode ZH: `#ffffff` on `--primary: #f87171` = **2.77:1** (fails AA 4.5:1 & 3.0:1)
  - Light `.btn-warning`: `#ffffff` on `#f59e0b` = **2.15:1**
  - Light `.btn-success`: `#ffffff` on `#22b573` = **2.65:1**
  - Light `.btn-danger`: `#ffffff` on `#e5484d` = **3.91:1**
  - Light `.chip-warning`: `#d97706` on `#fff6dc` = **2.95:1**
  - Light `.chip-success`: `#16a34a` on `#e7f8ef` = **2.99:1**
  - Light `.chip-danger`: `#e5484d` on `#feecec` = **3.43:1**
  - EN Light `--primary` on `--primary-soft`: `#15803d` on `#eaf5ee` = **4.49:1** (borderline)
- **Observed behavior:** White text on bright green (`#22c55e`) and salmon red (`#f87171`) in Dark Mode and amber/green semantic buttons in Light Mode is hard to read.
- **Expected behavior:** Normal text (`<18pt`) achieves **≥4.5:1** contrast; large text/UI components achieve **≥3.0:1**.
- **Steps to reproduce:** Toggle `สลับธีม` to Dark Mode in English or Chinese track; inspect `.btn-primary`, `.tab-btn.active`, `.nav-badge`, and Hanzi Writer buttons.
- **User impact:** Visually impaired users and low-light readers struggle to read primary CTAs and status badges.
- **Root cause:** Dark mode lightened `--primary` (`#22c55e` / `#f87171`) without introducing a paired `--on-primary` dark ink token (`#052e16` / `#450a0a`) or darker solid button fill.
- **Recommended fix:** Add `--on-primary` token (dark text on bright dark-mode accents) or keep button fills dark enough (`#15803d` / `#b91c1c` / `#b45309`) for white text; darken chip text shades (`#166534`, `#92400e`, `#b91c1c`).
- **Estimated effort:** Small (1–2 hours)
- **Acceptance criteria:** Every button, active tab, badge, and chip passes `>=4.5:1` contrast in both Light and Dark modes for EN and ZH.
- **Confidence:** High (measured mathematically & verified at runtime)

### [P1] FE-002 — Mobile Header `<h1>` Severely Clipped at `320px–430px`

- **Category:** Responsive Design / Typography
- **Location:** Sticky Topbar (`.topbar`, `.page-title`)
- **Viewport:** `320×568`, `375×812`, `390×844`, `430×932`
- **File:** `css/styles.css:2094`, `index.html:101-130`
- **Evidence:** Runtime measurements: `<h1>` width drops to **`w=7px`** at `320×568` (showing single letter `"ก"` on Reading, `"ไ"` on Grammar) and **`w=57px`** at `375–430px` (`"คลังคำ..."`).
- **Observed behavior:** Hamburger button + title + 3 stat pills share one horizontal flex row, crushing the page heading to unreadable 1-character stubs on small phones.
- **Expected behavior:** Users clearly see which page they are viewing on all phone sizes (`>=320px`).
- **Steps to reproduce:** Load app at `320×568` or `375×812` and navigate to Reading or Grammar.
- **User impact:** Loss of spatial orientation on mobile devices.
- **Root cause:** Topbar keeps all 3 `.stat-pill` badges on the same row as `.topbar-left` even at `<=430px`.
- **Recommended fix:** At `<=480px`, compact or wrap `.topbar-stats` into a clean second thin strip (or move streak/XP inside the drawer/mobile strip) so `<h1>` gets full width.
- **Estimated effort:** Small (1 hour)
- **Acceptance criteria:** Full Thai page title fits without single-character truncation at `320×568`.
- **Confidence:** High (runtime measured)

### [P1] FE-003 — Modal Keyboard Accessibility Failure (`Escape`, Focus Trap, Focus Restoration)

- **Category:** Accessibility / Functional Correctness
- **Location:** Global modal (`#modalBackdrop`, `openModal()`, `closeModal()`)
- **Viewport:** All viewports
- **File:** `js/app.js:145-150`, `js/app.js:3095-3096`
- **Evidence:** `Escape` tested on `ข้อมูลเปิด & ลิขสิทธิ์` modal → `stillVisibleAfterEsc: true`. Static audit confirms `Escape` handler does not exist in `js/app.js` and no focus-trap/restoration code exists.
- **Observed behavior:** Pressing `Escape` leaves modal open; focus is not moved inside modal on open nor returned to trigger button on close.
- **Expected behavior:** WCAG 2.2 AA dialog pattern: move focus into modal on open, trap `Tab`/`Shift+Tab` inside modal, close on `Escape`, and restore focus to the opener.
- **Steps to reproduce:** Click `ข้อมูลเปิด & ลิขสิทธิ์`, press `Escape`.
- **User impact:** Keyboard-only and screen-reader users get stuck or lose their position on the page.
- **Root cause:** `openModal()` only flips `hidden = false` without focus management or `keydown` handling.
- **Recommended fix:** Track `lastFocusedEl`, focus first focusable element (or `#modalClose`), trap `Tab`, close on `Escape`, restore focus in `closeModal()`.
- **Estimated effort:** Small (1–2 hours)
- **Acceptance criteria:** Opening any modal focuses inside, traps `Tab`, closes on `Escape`, and restores focus to the trigger.
- **Confidence:** High (runtime verified)

### [P1] FE-004 — Floating Mascot FAB Overlaps Interactive Controls Across `320px–1280px`

- **Category:** Responsive Design / Visual Design / UX
- **Location:** `#lmMascot` floating bottom-right button
- **Viewport:** `320×568` through `1280×800`
- **File:** `css/styles.css:1507-1511`, `css/styles.css:1780-1790`, `css/styles.css:2220-2240`
- **Evidence:** Runtime measurements:
  - At `320×568`, FAB (`46×46` at `x=242, y=441`) occludes **`วิเคราะห์คำศัพท์`** button on Custom Reader.
  - At `375–430px`, FAB overlaps right-side buttons at initial top scroll.
  - At `1024×768` and `1280×800`, FAB (`52×52`) overlaps `"เลือกเริ่มได้ทันที"` on Dashboard.
- **Observed behavior:** Fixed bottom-right widget sits directly over real clickable controls until user scrolls past them.
- **Expected behavior:** Persistent floating controls must not obscure primary actions on standard phone/tablet/laptop viewports.
- **Steps to reproduce:** Open Custom Reader at `320×568` or Dashboard at `1280×800`.
- **User impact:** Mis-clicks and hidden CTAs, especially on mobile touchscreens.
- **Root cause:** Fixed corner positioning conflicts with full-width cards inside viewports `<=1280px`.
- **Recommended fix:** Move the mascot trigger into the topbar/sidebar on `<1440px` (or provide a dismiss/dock-to-topbar option), keeping the floating FAB only when generous outer margin exists (`>=1440px`).
- **Estimated effort:** Medium (2–3 hours)
- **Acceptance criteria:** Zero interactive button occlusion across `320×568`–`2560×1440`.
- **Confidence:** High (runtime verified)

### [P1] FE-005 — Missing Security Headers, `localStorage` Auth Token & No API Rate Limiting

- **Category:** Security & Reliability
- **Location:** Backend HTTP responses & client auth storage
- **Viewport:** All
- **File:** `server.py:182-184`, `server.py:275-278`, `js/api.js:2`
- **Evidence:** Static scan verified **0 security headers** (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), **0 rate limiting** on `/api/auth/login` or `/api/tts`, and auth token persisted in `localStorage` (`linguamaster_auth_token`).
- **Observed behavior:** Any XSS vector (especially given `innerHTML` templating across 3,156 lines) could read the session token; `/api/tts` and `/api/auth/*` accept unlimited requests.
- **Expected behavior:** Defensive headers sent on every response, `HttpOnly; SameSite=Lax` cookie session (for web deployment), and basic per-IP rate limiting before public hosting.
- **Steps to reproduce:** Inspect response headers from `GET /api/health` or `GET /`.
- **User impact:** Acceptable for local `127.0.0.1` study; **unsafe to expose directly to the public internet**.
- **Root cause:** Built as a zero-dependency local-first server.
- **Recommended fix:** Add baseline security headers in `LinguaHandler.end_headers()`, switch to `HttpOnly` cookies for sessions, and add basic in-memory rate limiting + TTS cache size cap.
- **Estimated effort:** Medium (3–4 hours)
- **Acceptance criteria:** Responses include `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and a tested CSP header; login/TTS throttle excessive bursts.
- **Confidence:** High (source verified)

---

## 12. Medium-Priority Findings (P2)

### [P2] FE-006 — Keyboard-Inaccessible Clickable Non-Buttons & Missing Skip Link / Label Links

- **Category:** Accessibility
- **Location:** Skill cards, Reading gloss words, Custom Reader tokens, Flashcard flip surface, all forms
- **Viewport:** All
- **File:** `js/app.js:506`, `js/app.js:705`, `js/app.js:1375`, `js/app.js:1430`; `css/styles.css:865`; `index.html:19-42`
- **Evidence:** Static audit found:
  - `clickable_non_button_skill_cards`: `<div>` used with `data-goto`
  - `clickable_span_gloss` / `clickable_span_reader_tok`: `<span>` without `role="button"` / `tabindex="0"` / Enter handler
  - `html_input_labels_missing`: **15** `<label>` tags missing `for=` attribute
  - `focus_visible_css_count`: **0** `:focus-visible` rules; `outline: none;` on `.input/.textarea/.select` at `css/styles.css:865`
  - `skip_link`: missing (users must press `Tab` **15 times** through sidebar before reaching main CTA)
- **Observed behavior:** Keyboard users cannot activate Reading word popups or skill cards via Tab+Enter; form inputs remove default outline.
- **Expected behavior:** Native `<button>` (or full keyboard semantics), explicit `<label for="">`, `:focus-visible` styling, and a skip-to-content link.
- **Recommended fix:** Convert interactive cards/gloss/reader words to `<button>`, associate every `<label>` with `id`/`for`, add global `:focus-visible` ring, and add `<a class="skip-link" href="#viewRoot">ข้ามไปยังเนื้อหาหลัก</a>`.
- **Estimated effort:** Medium (3–4 hours)
- **Acceptance criteria:** Every interactive control is reachable & activatable via keyboard; 0 unassociated labels.
- **Confidence:** High (source + runtime Tab check)

### [P2] FE-007 — `window.addEventListener("mouseup", endDraw)` Memory / Listener Leak

- **Category:** Code Quality / Performance
- **Location:** Hanzi free-draw Canvas binding
- **Viewport:** All (Chinese Writing → วาดอิสระ)
- **File:** `js/app.js:2800`
- **Evidence:** Inside `bindViewEvents()`, `window.addEventListener("mouseup", endDraw)` executes every time `render()` re-runs while `#hanziCanvas` exists, with **0** `removeEventListener` calls anywhere in `js/app.js`.
- **Observed behavior:** Switching characters or re-rendering accumulates duplicate `mouseup` handlers on `window`.
- **Expected behavior:** Attach once via delegation/singleton flag or clean up before re-rendering.
- **Recommended fix:** Register `pointerup` on `hCanvas` (with `setPointerCapture`) or abort previous listener via `AbortController`.
- **Estimated effort:** Small (30 minutes)
- **Acceptance criteria:** Listener count on `window` stays constant across repeated Hanzi renders.
- **Confidence:** High (source verified)

### [P2] FE-008 — Mobile Table Overflow & Off-Screen `+ SRS` Actions

- **Category:** Responsive Design / UX
- **Location:** Dictionary table & Dashboard Exam History table
- **Viewport:** `320×568` – `430×932`
- **File:** `css/styles.css:1147-1155`
- **Evidence:** `table.vocab-table { min-width: 520px; }` overflows card width (`right=551px` at `320px–430px`), pushing the `จัดการ / + SRS` column off-screen with no visual scroll cue.
- **Observed behavior:** On phones, users may not realize they must swipe the table horizontally to access `+ SRS` or audio buttons.
- **Expected behavior:** Either stacked card rows on `<=640px` or clear edge scroll fade + sticky action column.
- **Recommended fix:** Transform dictionary/history rows into compact vertical cards at `@media (max-width: 640px)`.
- **Estimated effort:** Medium (2–3 hours)
- **Acceptance criteria:** All dictionary actions (`ฟังเสียง`, `แก้ไข`, `+ SRS`) are immediately visible without horizontal scrolling at `320×568`.
- **Confidence:** High (runtime measured)

### [P2] FE-009 — Oversized Monolithic `js/app.js` & Duplicate CSS `:root` Override Layers

- **Category:** Code Quality & Design System
- **Location:** `js/app.js`, `css/styles.css`
- **Viewport:** All
- **File:** `js/app.js` (**3,156 lines / 169.8 KB**), `css/styles.css` (**2 duplicate `:root` blocks** at lines `1` and `1569`, **78 unique hex values**, **9 `@media` queries**, **226 inline `style=""` attributes** in `app.js`)
- **Observed behavior:** Adding redesign overrides by appending a second `:root` + theme block at line `1569` caused CSS bloat (`44.2 KB`) and conflicting rules (e.g., light `.btn-success` kept `#22b573` while `:root` changed `--primary` to `#15803d`).
- **Expected behavior:** Single consolidated token block, modular JS files (`views/dashboard.js`, `views/vocab.js`, etc.), CSS utility classes instead of inline styles.
- **Recommended fix:** Consolidate `css/styles.css` into one clean token section + split `js/app.js` by feature view.
- **Estimated effort:** Large (1–2 days)
- **Acceptance criteria:** 1 `:root` block, `<30` inline styles, no module exceeding ~400 lines.
- **Confidence:** High (source verified)

### [P2] FE-010 — Eager Payload, Unoptimized PNGs & Unused Assets

- **Category:** Performance
- **Location:** `index.html:207`, `assets/`
- **Viewport:** All (especially mobile networks)
- **File:** `js/opendata-zh.js` (**124.7 KB**), `assets/lingua-girl.png` (**192.8 KB**), `assets/panda-explorer.png` (**241.7 KB**), `assets/red-panda-scholar.png` (**291.3 KB**), unused `assets/mascot.png` (**210.4 KB**) & `assets/mascot.svg` (**4.2 KB**)
- **Observed behavior:** Total initial JS (`400 KB` uncompressed) loads `opendata-zh.js` (`124.7 KB`) even when studying English; active mascots are `725.8 KB` PNGs.
- **Expected behavior:** Lazy-load `opendata-zh.js` only when entering Chinese mode; convert active mascots to WebP (`~25–45 KB` each); delete unused `mascot.png`/`mascot.svg`.
- **Estimated effort:** Small (1–2 hours)
- **Acceptance criteria:** Initial English payload cut by `~125 KB` JS; mascot images cut by `~80%` via WebP; zero unused assets in `assets/`.
- **Confidence:** High (filesystem verified)

### [P2] FE-011 — `examMode` Persists Across Language Switch (`EN ↔ ZH`)

- **Category:** Functional Correctness / State Management
- **Location:** `switchLang()`
- **Viewport:** All
- **File:** `js/app.js:240-290`, `js/app.js:2823`
- **Observed behavior:** Switching from `EN` to `ZH` leaves `ui.examMode` (e.g., `"mistakes"` or `"dynamic"`) stuck instead of resetting to a clean per-track default or preserving curated/dynamic intent predictably.
- **Expected behavior:** Clear transient `examMode`/`dynamicQuestions` state on track change (or scope per language).
- **Recommended fix:** Reset `ui.examMode = "curated"; ui.dynamicQuestions = [];` inside `switchLang()`.
- **Estimated effort:** Small (15 minutes)
- **Acceptance criteria:** Switching EN↔ZH never shows stale quiz state from the previous language.
- **Confidence:** High (runtime verified)

### [P2] FE-012 — Missing SEO, Favicon & PWA Metadata (If Publicly Hosted)

- **Category:** SEO & Reliability
- **Location:** `index.html:1-15`
- **Viewport:** All
- **File:** `index.html`
- **Evidence:** Missing `meta description`, `canonical`, `og:*`, `twitter:card`, `<link rel="icon">`, `theme-color`, `manifest.json`, `robots.txt`, `sitemap.xml`.
- **Note:** Only critical if deployed publicly; low priority while running strictly locally on `127.0.0.1`.
- **Recommended fix:** Add baseline meta description, OG tags, favicon, `theme-color`, and optional PWA manifest for "Add to Home Screen" on iPad/iPhone.
- **Estimated effort:** Small (1 hour)
- **Acceptance criteria:** Complete `<head>` metadata and valid SVG/PNG favicon.
- **Confidence:** High (source verified)

---

## 13. Low-Priority Findings (P3)

### [P3] FE-013 — Minor Copy Spacing Typos & Native `confirm()` Dialogs

- **Category:** Content & Microcopy / UX
- **File:** `js/app.js:285`, `js/app.js:1579`, `js/app.js:2099`, `js/app.js:3082`
- **Observed behavior:**
  - `สลับเป็นภาษาอังกฤษ (English)แล้ว` — missing space before `แล้ว` (`js/app.js:285`).
  - Cloze options render `A.brier`, `A.转制` without space after `.` (`js/app.js:1579`).
  - Native browser `confirm()` used for deleting words (`2099`) and resetting all progress (`3082`).
- **Recommended fix:** Add spaces in both template strings and replace `confirm()` with the app's existing styled modal.
- **Estimated effort:** Small (30 minutes)
- **Confidence:** High (runtime + source verified)

### [P3] FE-014 — Horizontal Sub-Tab Scroll Affordance Missing on Narrow Viewports

- **Category:** Visual Design / Responsive UX
- **Viewport:** `320×568` – `430×932`
- **File:** `css/styles.css:1740-1755`
- **Observed behavior:** Single-row `.tabs` cleanly avoids wrapping, but clips labels like `"วางบทความอ่านเอง (Re"` with no right-edge fade mask indicating horizontal scrollability.
- **Recommended fix:** Add subtle right-edge CSS `mask-image` or scroll shadow indicator.
- **Estimated effort:** Small (30 minutes)
- **Confidence:** High (runtime verified)

### [P3] FE-015 — `prefers-reduced-motion` Incomplete & Transient Nav Double-Active Flash

- **Category:** Motion & Interaction
- **File:** `css/styles.css:1562-1564`, `js/app.js:126-145`
- **Observed behavior:** `prefers-reduced-motion` only disables `.lm-avatar/.lm-bounce/.lm-speech`, leaving flashcard 3D flip, toast entrance, and XP bar transitions active. Rapid view switching briefly displayed prior active nav item green alongside the new item.
- **Recommended fix:** Expand `@media (prefers-reduced-motion: reduce)` globally; ensure `updateChrome()` executes synchronously at the start of `switchView()`.
- **Estimated effort:** Small (30 minutes)
- **Confidence:** High (source + runtime verified)

### [P3] FE-016 — Missing Project Documentation & Automated Test Suite

- **Category:** Engineering Quality
- **File:** Project root
- **Observed behavior:** No `README.md`, `DESIGN.md`, `AGENTS.md`, linting config, or Playwright/pytest smoke tests exist.
- **Recommended fix:** Add a concise `README.md` (setup, commands, Open Data credits) and a small pytest API + Playwright UI smoke suite.
- **Estimated effort:** Medium (4 hours)
- **Confidence:** High (filesystem verified)

---

## 14. Visual Design Review

- **Strengths:** Moving to the `#faf8f5` warm paper canvas, crisp 1px hairline borders, unified inline SVG icons (**0 emojis** across the entire frontend), numbered `01–06` skill indices, and 3 cohesive custom mascot PNGs (`Lingua Girl`, `Red Panda Scholar`, `Panda Explorer`) significantly elevated perceived quality over generic templates.
- **Weaknesses *(with design principles)*:**
  - *Visual Hierarchy:* On desktop, the Dashboard stacks Hero → Roadmap → 4 Stat Tiles → 6 Skill Cards → 2 Analytics Cards → Tone Guide → History. Consolidating the 4 stat tiles into the Hero/Roadmap footer would tighten above-the-fold clarity.
  - *Duplication:* Showing the same mascot in the sidebar logo, Hero banner, Mock Exam intro, AND floating FAB dilutes brand impact *(subjective preference — keeping Hero + collapsed FAB or topbar icon feels calmer)*.
  - *Dark Mode Craft:* Bright accent fills with white text look harsh and break legibility; tonal dark-mode pills with high-contrast text will feel far more deliberate.
  - *Thai Typography:* Line height is comfortable on desktop cards, but narrow flex columns at `320–390px` cause awkward mid-word Thai wraps in the Hero card.

---

## 15. UX Review

- **High points:** The progression from **Course Path (Unit 1–5)** → **LingQ Custom Reader** → **SQLite Dictionary (133,133 words w/ Thai gloss edit-before-SRS)** → **Cloze Sentences (5,000 Tatoeba pairs)** → **Mistake Bank** forms a genuinely cohesive, daily-use learning loop rarely seen in free apps. Anki keyboard shortcuts (`Space`, `1–4`, `R`, `←/→`) feel fast on laptops.
- **Friction points:** Unclear horizontal scroll affordance on mobile sub-tabs and tables, `<h1>` truncation on phones, floating FAB blocking content on `<=1280px`, native `confirm()` prompts, and missing undo after deleting a mistake/custom word.

---

## 16. Accessibility Review (WCAG 2.2 Level AA Target)

- **Passes:** `lang="th"` declared; logical DOM/Tab order; `aria-live="polite"` on toast container; `aria-label` on modal close and icon-only buttons; `prefers-reduced-motion` partially honored; `0` emojis used as unlabeled icons.
- **Fails (see FE-001, FE-003, FE-006):**
  - Contrast failures on Dark Mode primary CTAs (`2.28:1`, `2.77:1`) and Light semantic buttons/chips (`2.15:1`–`3.91:1`).
  - Missing `Escape` close, focus trap, and focus restoration on `#modalBackdrop`.
  - `0` `:focus-visible` rules; `outline: none` at `css/styles.css:865`.
  - `15` unassociated `<label>` tags.
  - Non-button clickable elements (`<div>` skill cards, `<span>` gloss/reader tokens).
  - No skip-to-content link.
- **Not Verified:** NVDA / VoiceOver screen-reader readout, 200% browser zoom reflow, Windows High Contrast mode.

---

## 17. Performance Measurements

*(Static payload measurements only — Lighthouse/Core Web Vitals lab traces were NOT available in this environment.)*

| Asset / Bundle | Bytes | Notes |
| --- | ---: | --- |
| `index.html` | `14,241` | Clean, lightweight shell |
| `css/styles.css` | `44,193` | Bloated by duplicate `:root` override layers |
| `js/` total (9 files) | `399,960` | Unminified, uncompressed |
| — `js/app.js` | `169,771` | Monolithic (`3,156` lines) |
| — `js/opendata-zh.js` | `124,719` | **Loaded eagerly even in English mode** |
| Active images (3 PNGs) | `725,767` | Convert to WebP (`~80%` smaller) |
| Unused assets (`mascot.png`, `mascot.svg`) | `214,535` | Safe to remove |
| `data/linguamaster.db` (server-side) | `46,485,504` | Never served over HTTP (`403`) |
| `data/tts_cache/*.mp3` (server-side) | 27 cached MP3s | Unbounded disk growth over time |

- **Lab CWV (LCP / INP / CLS / TBT):** **Not Evaluated** (Lighthouse CLI / DevTools trace unavailable).

---

## 18. Engineering Review

- **Positive:** Zero external JS/Python build dependencies; clean parameterized SQL queries preventing SQL injection; `PBKDF2-HMAC-SHA256` salted password hashing; server blocks direct `/data/`, `/tools/`, `.db`, `.py` requests (`403 Forbidden`); clean `AbortError`/rapid-click handling in `js/speech.js`.
- **Risks:**
  - `js/app.js` full `innerHTML` re-rendering causes focus loss, listener churn, and poor scalability (`3,156` lines).
  - Uncleaned `window.addEventListener("mouseup", endDraw)` inside Hanzi Canvas (`app.js:2800`).
  - `61` static template lines matched for manual unescaped-interpolation review (`static-audit.json`) — recommend auditing every dynamic API string uses `esc()` consistently.
  - Zero HTTP security headers & no rate limiting on `server.py`.

---

## 19. Edge Case Results

| Edge Case | Result | Evidence |
| --- | --- | --- |
| Rapid audio re-clicks / cancel | **Pass** *(fixed in `speech.js?v=4`)* | Server returns `200`, `playSeq` prevents `AbortError` fallback |
| Rapid view switching | **Minor visual glitch** | Stale green active sidebar item flashed briefly |
| Switch EN ↔ ZH while on Mistake Bank | **Minor bug (FE-011)** | `examMode` persists across tracks |
| `320×568` small phone | **Partial fail (FE-002, FE-004, FE-008)** | Header `<h1>` `7px`, table overflow, FAB covers CTA |
| `2560×1440` QHD | **Pass** | Centered cleanly (`1120px`), no overflow |
| Modal `Escape` key | **Fail (FE-003)** | `stillVisibleAfterEsc: true` |
| Thai + English + CJK mixed content | **Pass** | Clean rendering across Dictionary, Reader, Cloze |
| Empty states (Leech Words, Mistake Bank) | **Pass** | Helpful Thai guidance messages rendered |
| Offline mode / Slow API / 200% Zoom / Multi-tab | **Not Evaluated** | Outside automated webview test capability |

---

## 20. Screenshot Evidence

- **Host-verified latest runtime screenshot:** [runtime_final_step_54.png](file:///C:/2_2025/lingua-master/frontend-audit/screenshots/runtime_final_step_54.png)
- **Full structured static metrics JSON:** [static-audit.json](file:///C:/2_2025/lingua-master/frontend-audit/reports/static-audit.json)
- *Note:* Per-viewport screenshot captures (all 10 sizes individually) were not persisted to disk by the webview sandbox; only the final host-verified screenshot was exported.

---

## 21. Recommended Improvements

1. **Immediate (Before Public Sharing):** Fix Dark Mode & semantic button/chip WCAG contrast (FE-001); fix `320–430px` topbar `<h1>` truncation (FE-002); implement modal `Escape` + focus trap (FE-003); dock/reposition floating FAB on `<=1280px` (FE-004); add security headers + rate limiting if exposed publicly (FE-005).
2. **Short-Term (1–2 Days):** Convert non-button clickables, add `<label for="">`, add `:focus-visible` & skip link (FE-006); fix Hanzi `mouseup` listener leak (FE-007); convert mobile Dictionary table to stacked cards (FE-008); lazy-load `opendata-zh.js` + convert mascots to WebP + delete unused assets (FE-010); fix `switchLang` `examMode` reset (FE-011), copy spacing typos (FE-013), sub-tab fade (FE-014), and global `prefers-reduced-motion` (FE-015).
3. **Long-Term (1–2 Weeks):** Consolidate duplicate `:root` CSS into one clean design-token file; split `js/app.js` into modular ES modules (`views/*`); add `README.md`, `DESIGN.md`, pytest API tests, and Playwright E2E regression tests; consider `HttpOnly` cookie auth + TTS cache LRU cap.
4. **Optional Creative Enhancements *(subjective)*:** Simplify desktop Dashboard above-the-fold by merging 4 stat pills into the Hero card; reduce mascot appearances to Hero + compact header/FAB trigger; add subtle streak milestone celebrations.

---

## 22. Quick Wins (< 30–60 min each)

- Fix Dark Mode `--on-primary` & semantic chip contrast (**FE-001**)
- Add spaces in `สลับเป็น...แล้ว` & `A. ` Cloze prefix (**FE-013**)
- Reset `ui.examMode = "curated"` in `switchLang()` (**FE-011**)
- Add `Escape` key handler + focus return to `#modalBackdrop` (**FE-003**)
- Remove unused `assets/mascot.png` & `assets/mascot.svg` (**214.5 KB saved**)
- Fix `window.addEventListener("mouseup", endDraw)` leak (**FE-007**)
- Expand `@media (prefers-reduced-motion: reduce)` globally (**FE-015**)

---

## 23. Prioritized Remediation Roadmap

| Phase | Items | Goal |
| --- | --- | --- |
| **Phase A — Immediate Fixes** | FE-001, FE-002, FE-003, FE-004, FE-007, FE-011, FE-013 | Accessible contrast, readable mobile header, working keyboard modal, zero FAB occlusion |
| **Phase B — Short-Term Polish** | FE-006, FE-008, FE-010, FE-012, FE-014, FE-015 | Full keyboard a11y, mobile card tables, ~80% smaller images, lazy ZH vocab, PWA/SEO tags |
| **Phase C — Hardening & Refactor** | FE-005, FE-009, FE-016 | Security headers & cookies, single CSS token system, modular JS views, automated tests |

---

## 24. Untested Areas and Limitations

- **Real Firefox & WebKit/Safari** (only Chromium-based webview tested).
- **Physical iOS / Android devices** (safe-area inset, iOS virtual keyboard resize, real touch scroll inertia).
- **Lighthouse / Core Web Vitals field & lab metrics** (LCP, INP, CLS, TBT not measured due to missing CLI).
- **Screen readers** (NVDA / JAWS / VoiceOver).
- **200% browser zoom & OS High Contrast mode.**
- **Slow 3G throttling, API timeout simulation, and full offline service-worker behavior.**
- **Individual per-viewport screenshots** (1 host-verified screenshot saved).

---

## 25. Production Readiness Verdict

**Verdict: READY FOR LOCAL / INTERNAL USE — HOLD FOR PUBLIC PRODUCTION (`65.5 / 100`)**

For **personal or local `127.0.0.1` learning**, LinguaMaster is already **feature-rich, fast, error-free, and genuinely useful** across all 9 modules with 133,133 free dictionary words and 5,000 Tatoeba sentences.  
Before a **public production release**, resolve **FE-001 through FE-005** (Dark Mode WCAG contrast, mobile `<h1>` truncation, modal `Escape`/focus trap, FAB occlusion, and HTTP security headers/cookies/rate-limiting).
