"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { searchDictionary } from "@/lib/api";
import { SpeakButton } from "@/components/SpeakButton";
import { TonePinyin } from "@/components/TonePinyin";
import { useLang } from "@/components/LanguageProvider";
import type { DictionaryEntry } from "@/types/linguamaster";

export default function DictPage() {
  const { lang, setLang } = useLang();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<DictionaryEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setPage(1);
  }, [lang]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    searchDictionary(lang, submitted, page, 24)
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
  }, [lang, submitted, page]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setSubmitted(query.trim());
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
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setLang("zh");
              setPage(1);
            }}
            className={lang === "zh" ? "btn-primary" : "btn-outline"}
          >
            จีนกลาง (108,133)
          </button>
          <button
            type="button"
            onClick={() => {
              setLang("en");
              setPage(1);
            }}
            className={lang === "en" ? "btn-primary" : "btn-outline"}
          >
            อังกฤษ (25,000)
          </button>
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
                  {w.is_archaic && <span className="chip-amber">คำโบราณ</span>}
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
