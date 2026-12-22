"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { searchDictionary } from "@/lib/api";
import { SpeakButton } from "@/components/SpeakButton";
import { TonePinyin } from "@/components/TonePinyin";
import { useLang } from "@/components/LanguageProvider";
import { recordActivity } from "@/lib/activity";
import type { DictionaryEntry } from "@/types/linguamaster";

const LEVEL_FILTERS = {
  zh: ["", "HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"],
  en: ["", "A1", "A2", "B1", "B2"],
} as const;

export default function DictPage() {
  const { lang } = useLang();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<DictionaryEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setPage(1);
    setLevelFilter("");
  }, [lang]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    searchDictionary(lang, submitted, page, 24, levelFilter)
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      })
      .catch(() => {
        if (!active) return;
        setError("เชื่อมต่อฐานข้อมูลพจนานุกรมไม่สำเร็จ กรุณารอสักครู่แล้วลองใหม่อีกครั้ง");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lang, submitted, page, levelFilter]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setSubmitted(query.trim());
    if (query.trim()) recordActivity(lang, "dict", 1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">พจนานุกรม Open Data</h1>
          <p className="text-sm text-muted">
            ค้นหาได้ทั้งภาษาไทย จีน พินอิน (ไม่ต้องใส่วรรณยุกต์) และอังกฤษ — คลิกคำศัพท์เพื่อเปิดหน้าวิเคราะห์เสียง SEO Route
          </p>
        </div>
        <span className="chip">{total ? `พบ ${total.toLocaleString()} คำ` : "SQLite Dictionary"}</span>
      </div>

      <div className="card space-y-4">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="กรองตามระดับคำศัพท์">
          {LEVEL_FILTERS[lang].map((lv) => (
            <button
              key={lv || "all"}
              type="button"
              onClick={() => {
                setLevelFilter(lv);
                setPage(1);
              }}
              className={
                levelFilter === lv
                  ? "btn-primary px-3 py-1 text-xs"
                  : "btn-outline px-3 py-1 text-xs"
              }
            >
              {lv || "ทั้งหมด"}
            </button>
          ))}
        </div>
        <form onSubmit={onSubmit} className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === "zh"
                  ? "ค้นหาอักษรจีน, พินอิน (เช่น pengyou), ไทย หรืออังกฤษ..."
                  : "ค้นหาคำศัพท์หรือความหมายภาษาอังกฤษ..."
              }
              className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-4 text-sm text-ink outline-none focus:border-accent"
            />
          </div>
          <button type="submit" className="btn-primary">
            ค้นหา
          </button>
          {submitted && (
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setQuery("");
                setSubmitted("");
                setPage(1);
              }}
            >
              ล้างคำค้น
            </button>
          )}
        </form>

        {error && (
          <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-900 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-xl bg-surface-2" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((w, idx) => (
              <article
                key={`${w.word}-${w.phonetic}-${idx}`}
                className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface p-4 transition hover:border-accent"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/dict/${lang}/${encodeURIComponent(w.word)}`}
                      className={`text-xl font-bold text-ink hover:text-accent ${lang === "zh" ? "font-zh" : "font-serif"}`}
                    >
                      {w.word}
                    </Link>
                    <SpeakButton text={w.word} lang={lang} />
                  </div>
                  <div className="text-sm">
                    {lang === "zh" ? (
                      <TonePinyin word={w.word} pinyin={w.phonetic} />
                    ) : (
                      <span className="ipa font-semibold text-accent">{w.phonetic}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {w.level && <span className="chip">{w.level}</span>}
                    {w.is_archaic && <span className="chip-amber">คำโบราณ</span>}
                  </div>
                  {w.meaning_th && <p className="text-sm font-semibold text-ink">{w.meaning_th}</p>}
                  <p className="line-clamp-2 text-xs text-muted">{w.meaning}</p>
                </div>
                <Link
                  href={`/dict/${lang}/${encodeURIComponent(w.word)}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline"
                >
                  <span>เปิดวิเคราะห์เสียง &amp; ตัวอย่าง</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </article>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-line pt-4">
          <span className="text-xs font-semibold text-muted">
            หน้า {page.toLocaleString()} / {totalPages.toLocaleString()}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn-outline px-3 py-1.5 text-xs"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>ก่อนหน้า</span>
            </button>
            <button
              type="button"
              className="btn-outline px-3 py-1.5 text-xs"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <span>ถัดไป</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
