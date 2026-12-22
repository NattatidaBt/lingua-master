"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  AudioLines,
  BookA,
  BookOpen,
  Compass,
  FileText,
  Headphones,
  Home,
  Layers,
  Menu,
  Moon,
  Network,
  Search,
  Sun,
  User,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { CommandPalette } from "./CommandPalette";
import { AuthModal } from "./AuthModal";
import { useLang } from "./LanguageProvider";
import { getAuthUser } from "@/lib/sync";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "ภาพรวม",
    items: [
      { href: "/", label: "หน้าหลัก", icon: Home },
      { href: "/placement", label: "วัดระดับ", icon: Compass },
    ],
  },
  {
    title: "คำศัพท์และการอ่าน",
    items: [
      { href: "/dict", label: "พจนานุกรม", icon: BookA },
      { href: "/reader", label: "การอ่าน", icon: FileText },
      { href: "/radicals", label: "รากอักษร", icon: Network },
    ],
  },
  {
    title: "ฝึกฟังและออกเสียง",
    items: [
      { href: "/tone-lab", label: "Tone Lab", icon: Activity },
      { href: "/shadowing", label: "Shadowing", icon: Headphones },
      { href: "/minimal-pairs", label: "แยกเสียง", icon: AudioLines },
    ],
  },
  {
    title: "ทบทวน",
    items: [{ href: "/flashcards", label: "Flashcards", icon: Layers }],
  },
];

export function Navbar() {
  const pathname = usePathname();
  const { lang, setLang } = useLang();
  const [dark, setDark] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const saved = typeof window !== "undefined" && window.localStorage.getItem("lm_next_dark") === "1";
    setDark(saved);
    document.documentElement.classList.toggle("dark", saved);
    setSignedIn(Boolean(getAuthUser()));
    const onAuth = () => setSignedIn(Boolean(getAuthUser()));
    window.addEventListener("lm:auth-changed", onAuth);
    return () => window.removeEventListener("lm:auth-changed", onAuth);
  }, []);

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
  }

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-line px-4">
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
      <div className="px-3 pt-3">
        <div
          className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface-2/80 p-1"
          role="group"
          aria-label="เลือกภาษาที่เรียน"
        >
          <button
            type="button"
            onClick={() => setLang("en")}
            aria-pressed={lang === "en"}
            className={`rounded-lg px-2 py-1.5 text-xs font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
              lang === "en"
                ? "bg-surface text-accent shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            EN อังกฤษ
          </button>
          <button
            type="button"
            onClick={() => setLang("zh")}
            aria-pressed={lang === "zh"}
            className={`rounded-lg px-2 py-1.5 text-xs font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
              lang === "zh"
                ? "bg-surface text-accent shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            中 จีน
          </button>
        </div>
      </div>

      {/* Quick Search */}
      <div className="px-3 pt-2.5">
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            setPaletteOpen(true);
          }}
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/60 px-3 py-2 text-xs font-medium text-muted transition hover:border-accent hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4" aria-label="เมนูหลัก">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="mb-1 px-2.5 text-[11px] font-bold tracking-wide text-muted">{group.title}</div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        active
                          ? "bg-accent-soft text-accent"
                          : "text-muted hover:bg-surface-2 hover:text-ink"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2.2 : 1.9} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Controls */}
      <div className="space-y-1.5 border-t border-line p-3">
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            setAuthOpen(true);
          }}
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink transition hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="flex items-center gap-2">
            <User className="h-3.5 w-3.5 text-muted" />
            <span>{signedIn ? "ซิงก์ SQLite แล้ว" : "เข้าสู่ระบบ / ซิงก์ DB"}</span>
          </span>
          <span
            className={`h-2 w-2 rounded-full ${signedIn ? "bg-green-600" : "bg-stone-400"}`}
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          onClick={toggleDark}
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink transition hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          aria-label="สลับโหมดสี"
        >
          <span className="flex items-center gap-2">
            {dark ? <Sun className="h-3.5 w-3.5 text-muted" /> : <Moon className="h-3.5 w-3.5 text-muted" />}
            <span>{dark ? "สลับเป็นโหมดสว่าง" : "สลับเป็นโหมดมืด"}</span>
          </span>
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

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
