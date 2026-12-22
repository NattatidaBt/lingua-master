"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
import { searchDictionary } from "@/lib/api";
import { arpabetToIpa } from "@/lib/phonetics";
import type { DictionaryEntry, Lang } from "@/types/linguamaster";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_ROUTES = [
  { label: "หน้าหลัก (Dashboard)", href: "/", hint: "Home" },
  { label: "วัดระดับ Smart Placement Quiz (6 ข้อ)", href: "/placement", hint: "Quiz" },
  { label: "Mandarin Tone Pitch Lab (วัดโทนสด F0)", href: "/tone-lab", hint: "Pitch" },
  { label: "Radical Knowledge Graph (แผนผังรากอักษร)", href: "/radicals/graph", hint: "Graph" },
  { label: "พจนานุกรม 133,133 คำ", href: "/dict", hint: "Dict" },
  { label: "LingQ-Style Reader (% ความเข้าใจ)", href: "/reader", hint: "Reader" },
  { label: "Subtitle / .srt Shadowing Player", href: "/shadowing", hint: "SRT" },
  { label: "Radical Browser & Hanzi Writer", href: "/radicals", hint: "Hanzi" },
  { label: "Minimal Pairs Lab (ฝึกแยกเสียง)", href: "/minimal-pairs", hint: "Ear" },
  { label: "Flashcards (SM-2 SRS)", href: "/flashcards", hint: "SRS" },
];

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState<Lang>("zh");
  const [results, setResults] = useState<DictionaryEntry[]>([]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setResults([]);
    const t = setTimeout(() => inputRef.current?.focus(), 10);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const autoLang: Lang = /[\u4e00-\u9fff]/.test(trimmed) ? "zh" : lang;
    const timer = setTimeout(async () => {
      try {
        const res = await searchDictionary(autoLang, trimmed, 1, 6);
        setResults(res.items);
      } catch {
        setResults([]);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query, lang, open]);

  if (!open) return null;

  function go(href: string) {
    onClose();
    router.push(href);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="ค้นหาคำศัพท์และนำทางด่วน"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
            }}
            placeholder="พิมพ์คำศัพท์ (ไทย / จีน / พินอิน / อังกฤษ)..."
            className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          />
          <div className="flex shrink-0 gap-1">
            {(["zh", "en"] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                  lang === l ? "bg-accent-btn text-white" : "bg-surface-2 text-muted"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          <div className="px-2 pb-1 pt-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">นำทางด่วน</div>
          {QUICK_ROUTES.map((r) => (
            <button
              key={r.href}
              type="button"
              onClick={() => go(r.href)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium text-ink hover:bg-accent-soft hover:text-accent"
            >
              <span>{r.label}</span>
              <span className="text-xs text-muted">{r.hint}</span>
            </button>
          ))}

          {results.length > 0 && (
            <>
              <div className="px-2 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-muted">
                ผลลัพธ์จากฐานข้อมูล ({lang === "zh" ? "ZH" : "EN"})
              </div>
              {results.map((item, idx) => {
                const targetLang: Lang = /[\u4e00-\u9fff]/.test(item.word) ? "zh" : "en";
                const ph = targetLang === "en" ? arpabetToIpa(item.phonetic) : item.phonetic;
                return (
                  <button
                    key={`${item.word}-${idx}`}
                    type="button"
                    onClick={() => go(`/dict/${targetLang}/${encodeURIComponent(item.word)}`)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left hover:bg-accent-soft"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold text-ink ${targetLang === "zh" ? "font-zh text-base" : ""}`}>
                          {item.word}
                        </span>
                        <span className="ipa text-xs font-semibold text-accent">{ph}</span>
                      </div>
                      <p className="truncate text-xs text-muted">{item.meaning_th || item.meaning}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted" />
                  </button>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
