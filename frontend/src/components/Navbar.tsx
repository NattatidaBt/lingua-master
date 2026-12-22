"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, Moon, Search, Sun, User } from "lucide-react";
import { CommandPalette } from "./CommandPalette";
import { AuthModal } from "./AuthModal";
import { getAuthUser } from "@/lib/sync";

const NAV_LINKS = [
  { href: "/", label: "หน้าหลัก" },
  { href: "/placement", label: "วัดระดับ" },
  { href: "/dict", label: "พจนานุกรม" },
  { href: "/tone-lab", label: "Tone Lab" },
  { href: "/reader", label: "การอ่าน" },
  { href: "/shadowing", label: "Shadowing" },
  { href: "/radicals", label: "รากอักษร" },
  { href: "/minimal-pairs", label: "แยกเสียง" },
  { href: "/flashcards", label: "Flashcards" },
];

export function Navbar() {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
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
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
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

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-btn text-white">
              <BookOpen className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <div className="hidden lg:block">
              <div className="text-sm font-extrabold leading-tight tracking-tight text-ink">LinguaMaster</div>
              <div className="text-[11px] font-medium text-muted">EN &amp; 中文</div>
            </div>
          </Link>

          <nav
            className="flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="เมนูหลัก"
          >
            {NAV_LINKS.map((l) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-semibold transition ${
                    active ? "bg-accent-btn text-white" : "text-muted hover:bg-surface-2 hover:text-ink"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="btn-outline px-2.5 py-1.5 text-xs"
              aria-label="ค้นหาคำศัพท์ (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">ค้นหา</span>
              <kbd className="hidden rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[10px] font-bold text-muted xl:inline">
                Ctrl K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="btn-outline relative h-8 w-8 p-0"
              aria-label="บัญชีผู้ใช้และซิงก์ SQLite"
              title={signedIn ? "เชื่อมต่อ SQLite แล้ว" : "เข้าสู่ระบบ / ซิงก์ฐานข้อมูล"}
            >
              <User className="h-4 w-4" />
              <span
                className={`absolute right-1 top-1 h-2 w-2 rounded-full ${
                  signedIn ? "bg-green-600" : "bg-stone-400"
                }`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={toggleDark}
              className="btn-outline h-8 w-8 p-0"
              aria-label="สลับโหมดสี"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
