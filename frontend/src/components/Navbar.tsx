"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  AudioLines,
  BookA,
  BookOpen,
  Bot,
  ClipboardCheck,
  Compass,
  FileText,
  Gamepad2,
  GitBranch,
  Headphones,
  Home,
  Info,
  Layers,
  Menu,
  MessageSquare,
  Moon,
  Network,
  PenLine,
  RotateCcw,
  Search,
  Sun,
  User,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { CommandPalette } from "./CommandPalette";
import { AuthModal } from "./AuthModal";
import { useLang } from "./LanguageProvider";
import { getAuthUser } from "@/lib/sync";
import { isSfxEnabled, playSfx, setSfxEnabled } from "@/lib/sfx";
import { isCardDue, STARTER_CARDS } from "@/lib/srs";
import type { SrsCard } from "@/types/linguamaster";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badgeKey?: "due";
  onlyLang?: "en" | "zh";
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "หลัก",
    items: [
      { href: "/", label: "หน้าหลัก", icon: Home },
      { href: "/sprint", label: "รอบฝึก 5 นาที", icon: Zap },
      { href: "/course", label: "เส้นทางบทเรียน", icon: GitBranch },
      { href: "/placement", label: "วัดระดับ", icon: Compass },
      { href: "/flashcards", label: "คำศัพท์ (SRS)", icon: Layers, badgeKey: "due" },
      { href: "/mistakes", label: "สมุดรวมจุดอ่อน", icon: AlertCircle },
    ],
  },
  {
    title: "ฝึกทักษะ",
    items: [
      { href: "/minimal-pairs", label: "การฟัง / แยกเสียง", icon: AudioLines },
      { href: "/tone-lab", label: "การพูด / Tone Lab", icon: Activity, onlyLang: "zh" },
      { href: "/shadowing", label: "Shadowing (.srt)", icon: Headphones },
      { href: "/dialogues", label: "บทสนทนา", icon: MessageSquare },
      { href: "/ai-tutor", label: "คุยกับ AI (เสียง)", icon: Bot },
      { href: "/reader", label: "การอ่าน", icon: FileText },
      { href: "/grammar", label: "เขียน & ไวยากรณ์", icon: PenLine },
    ],
  },
  {
    title: "คลังและทดสอบ",
    items: [
      { href: "/dict", label: "พจนานุกรม", icon: BookA },
      { href: "/radicals", label: "รากอักษร", icon: Network, onlyLang: "zh" },
      { href: "/exam", label: "จำลองสอบ", icon: ClipboardCheck },
      { href: "/arcade", label: "อาร์เคด & ด่าน", icon: Gamepad2 },
    ],
  },
];

const SRS_KEY = "lm_next_srs_cards_v1";

function countDueCards(lang: "en" | "zh"): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(SRS_KEY);
    const list: SrsCard[] = raw ? (JSON.parse(raw) as SrsCard[]) : STARTER_CARDS;
    return list.filter((c) => c.lang === lang && isCardDue(c)).length;
  } catch {
    return 0;
  }
}

export function Navbar() {
  const pathname = usePathname();
  const { lang, setLang } = useLang();
  const [dark, setDark] = useState(false);
  const [sfx, setSfx] = useState(true);
  const [dueCount, setDueCount] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const saved = typeof window !== "undefined" && window.localStorage.getItem("lm_next_dark") === "1";
    setDark(saved);
    document.documentElement.classList.toggle("dark", saved);
    setSfx(isSfxEnabled());
    setSignedIn(Boolean(getAuthUser()));
    const onAuth = () => setSignedIn(Boolean(getAuthUser()));
    const onSfx = () => setSfx(isSfxEnabled());
    window.addEventListener("lm:auth-changed", onAuth);
    window.addEventListener("lm:sfx-changed", onSfx);
    return () => {
      window.removeEventListener("lm:auth-changed", onAuth);
      window.removeEventListener("lm:sfx-changed", onSfx);
    };
  }, []);

  useEffect(() => {
    setDueCount(countDueCards(lang));
  }, [lang, pathname]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === "Escape") {
        setDrawerOpen(false);
        setResetOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toggleDark() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("lm_next_dark", next ? "1" : "0");
    playSfx("click");
  }

  function toggleSfx() {
    const next = !sfx;
    setSfx(next);
    setSfxEnabled(next);
    if (next) playSfx("ok");
  }

  function confirmReset() {
    try {
      const keysToClear = [
        "lm_next_srs_cards_v1",
        "lm_next_mp_stats_v1",
        "lm_next_seen_words_v1",
        "lm_next_known_words_v1",
        "lm_next_placement_v1",
        "lm_next_activity_v1",
        "lm_next_progress_v1",
        "lm_next_course_done_v1",
        "lm_next_writing_drafts_v1",
        "lm_next_mistakes_v1",
        "lm_next_elo_v1",
      ];
      for (const k of keysToClear) window.localStorage.removeItem(k);
    } catch {
      // ignore
    }
    setResetOpen(false);
    window.location.reload();
  }

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-btn text-white transition-colors">
            <BookOpen className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <div>
            <div className="text-sm font-extrabold leading-tight tracking-tight text-ink">LinguaMaster</div>
            <div className="text-[11px] font-medium text-muted">
              {lang === "zh" ? "Chinese · HSK Track" : "English · CEFR Track"}
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="btn-outline h-8 w-8 p-0 lg:hidden"
          aria-label="ปิดเมนู"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* EN / ZH Language Switcher */}
      <div className="shrink-0 px-3 pt-3">
        <div
          className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface-2/80 p-1"
          role="group"
          aria-label="เลือกภาษาที่เรียน"
        >
          <button
            type="button"
            onClick={() => {
              setLang("en");
              playSfx("click");
            }}
            aria-pressed={lang === "en"}
            className={`rounded-lg px-2 py-1.5 text-xs font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
              lang === "en" ? "bg-surface text-accent shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            EN อังกฤษ
          </button>
          <button
            type="button"
            onClick={() => {
              setLang("zh");
              playSfx("click");
            }}
            aria-pressed={lang === "zh"}
            className={`rounded-lg px-2 py-1.5 text-xs font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
              lang === "zh" ? "bg-surface text-accent shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            中 จีน
          </button>
        </div>
      </div>

      {/* Quick Search */}
      <div className="shrink-0 px-3 pt-2.5">
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            setPaletteOpen(true);
          }}
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/60 px-3 py-1.5 text-xs font-medium text-muted transition hover:border-accent hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          aria-label="ค้นหาคำศัพท์ (Ctrl+K)"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            <span>ค้นหาคำศัพท์…</span>
          </span>
          <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-bold text-muted">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 space-y-3.5 overflow-y-auto px-3 py-3" aria-label="เมนูหลัก">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="mb-1 px-2.5 text-[10px] font-bold uppercase tracking-wider text-muted">
              {group.title}
            </div>
            <ul className="space-y-0.5">
              {group.items
                .filter((item) => !item.onlyLang || item.onlyLang === lang)
                .map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-[13px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        active ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2.2 : 1.9} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badgeKey === "due" && dueCount > 0 && (
                        <span className="shrink-0 rounded-full bg-accent-btn px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white">
                          {dueCount > 99 ? "99+" : dueCount}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Utility Actions */}
      <div className="shrink-0 space-y-0.5 border-t border-line p-2.5">
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            setAuthOpen(true);
          }}
          className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-ink"
        >
          <span className="flex items-center gap-2.5">
            <User className="h-3.5 w-3.5" />
            <span>{signedIn ? "ซิงก์ SQLite แล้ว" : "เข้าสู่ระบบ / ซิงก์ DB"}</span>
          </span>
          <span
            className={`h-2 w-2 rounded-full ${signedIn ? "bg-green-600" : "bg-blue-500"}`}
            aria-hidden="true"
          />
        </button>
        <Link
          href="/licenses"
          className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
            isActive("/licenses") ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"
          }`}
        >
          <Info className="h-3.5 w-3.5" />
          <span>ข้อมูลเปิด &amp; ลิขสิทธิ์</span>
        </Link>
        <button
          type="button"
          onClick={toggleSfx}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-ink"
        >
          {sfx ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          <span>เสียงเอฟเฟกต์: {sfx ? "เปิด" : "ปิด"}</span>
        </button>
        <button
          type="button"
          onClick={toggleDark}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-ink"
          aria-label="สลับโหมดสี"
        >
          {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          <span>{dark ? "สลับเป็นโหมดสว่าง" : "สลับธีม (โหมดมืด)"}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            setResetOpen(true);
          }}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/15 dark:hover:text-red-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>รีเซ็ตข้อมูล</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 border-r border-line bg-surface lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile / iPad Portrait Compact Topbar */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-md lg:hidden">
        <div className="flex h-14 items-center justify-between gap-2 px-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="btn-outline h-9 w-9 p-0"
              aria-label="เปิดเมนูนำทาง"
              aria-expanded={drawerOpen}
            >
              <Menu className="h-4 w-4" />
            </button>
            <Link href="/" className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-btn text-white transition-colors">
                <BookOpen className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <span className="text-sm font-extrabold tracking-tight text-ink">LinguaMaster</span>
            </Link>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "zh" : "en")}
              className="btn-outline h-9 px-2.5 text-xs font-bold text-accent"
              aria-label="สลับภาษาที่เรียน"
            >
              {lang === "en" ? "EN" : "中"}
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="btn-outline h-9 w-9 p-0"
              aria-label="ค้นหาคำศัพท์ (Ctrl+K)"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleDark}
              className="btn-outline h-9 w-9 p-0"
              aria-label="สลับโหมดสี"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="เมนูหลัก">
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
            aria-label="ปิดเมนู"
          />
          <aside className="relative h-full w-64 max-w-[82vw] border-r border-line bg-surface shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Styled Reset Confirm Modal (replaces window.confirm) */}
      {resetOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
        >
          <div className="card w-full max-w-sm space-y-4 p-5 shadow-xl">
            <div className="space-y-1">
              <h2 id="reset-modal-title" className="text-base font-extrabold text-ink">
                รีเซ็ตข้อมูลการเรียนในเครื่อง?
              </h2>
              <p className="text-xs leading-relaxed text-muted">
                ความคืบหน้า Flashcards, XP, ด่านที่ผ่าน, และแบบร่างงานเขียนที่เก็บในเบราว์เซอร์นี้จะถูกล้างทั้งหมด
                (บัญชีที่ซิงก์บนเซิร์ฟเวอร์จะไม่ถูกลบ)
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setResetOpen(false)} className="btn-outline px-3 py-1.5 text-xs">
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={confirmReset}
                className="inline-flex items-center justify-center rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
              >
                ยืนยันรีเซ็ต
              </button>
            </div>
          </div>
        </div>
      )}

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
