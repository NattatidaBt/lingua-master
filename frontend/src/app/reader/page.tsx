"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { lookupText } from "@/lib/api";
import { computeComprehensibility, getWordFamiliarity, type FamiliarityLevel } from "@/lib/familiarity";
import { arpabetToIpa } from "@/lib/phonetics";
import { readStoredSrsCards, SaveToSrsButton } from "@/components/SaveToSrsButton";
import { SpeakButton } from "@/components/SpeakButton";
import { TonePinyin } from "@/components/TonePinyin";
import { useLang } from "@/components/LanguageProvider";
import { recordActivity } from "@/lib/activity";
import { READER_LIBRARY } from "@/lib/reader-library";
import { scheduleCloudSync } from "@/lib/sync";
import type { Lang, LookupToken, SrsCard } from "@/types/linguamaster";

const SEEN_KEY = "lm_next_seen_words_v1";
const KNOWN_KEY = "lm_next_known_words_v1";

const SAMPLE_TEXT: Record<Lang, string> = {
  zh: "今天天气很好，我和朋友去咖啡店学习中文。虽然有一些生词很难，但是每天坚持阅读就会越来越进步！学习语言最重要的是每天听、每天说，不要害怕犯错。",
  en: "Learning a language becomes much easier when you read short articles you genuinely enjoy every day. Even ten minutes of focused reading builds lasting vocabulary and natural grammar intuition.",
};

const LEVEL_STYLES: Record<FamiliarityLevel, string> = {
  new: "bg-sky-100 text-sky-900 border-b-2 border-sky-400 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400",
  seen: "bg-amber-100 text-amber-900 border-b-2 border-amber-400 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400",
  learning: "bg-orange-100 text-orange-900 border-b-2 border-orange-400 dark:bg-orange-500/20 dark:text-orange-200 dark:border-orange-400",
  known: "border-b border-dotted border-green-500/50 text-ink hover:bg-accent-soft",
};

export default function ReaderPage() {
  const { lang } = useLang();
  const [input, setInput] = useState(SAMPLE_TEXT.zh);
  const [tokens, setTokens] = useState<LookupToken[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<LookupToken | null>(null);
  const [srsCards, setSrsCards] = useState<SrsCard[]>([]);
  const [seenWords, setSeenWords] = useState<Set<string>>(new Set());
  const [knownWords, setKnownWords] = useState<Set<string>>(new Set());
  const [storyLoading, setStoryLoading] = useState(false);
  const [storyMeta, setStoryMeta] = useState<{ title: string; th: string; words: string[]; provider: string } | null>(null);

  useEffect(() => {
    setInput(SAMPLE_TEXT[lang]);
    setTokens(null);
    setSelected(null);
    setStoryMeta(null);
    setError("");
  }, [lang]);

  async function generateMyStory() {
    if (storyLoading) return;
    setStoryLoading(true);
    setError("");
    try {
      const langCards = readStoredSrsCards().filter((c) => c.lang === lang);
      const words = langCards.slice(0, 6).map((c) => c.word);
      const res = await fetch("/api/ai-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, level: lang === "zh" ? "HSK 2" : "A2", words }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        title?: string;
        story?: string;
        translationTh?: string;
        wordsUsed?: string[];
        provider?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.story) {
        setError(data.error || "ยังสร้างนิทานไม่ได้ชั่วคราว กรุณาลองใหม่");
        return;
      }
      setInput(data.story);
      setStoryMeta({
        title: data.title || "นิทานจากคำศัพท์ของคุณ",
        th: data.translationTh || "",
        words: data.wordsUsed || words,
        provider: data.provider || "ai",
      });
      await analyze(lang, data.story);
    } catch {
      setError("เชื่อมต่อ AI Story ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setStoryLoading(false);
    }
  }

  useEffect(() => {
    const load = () => {
      setSrsCards(readStoredSrsCards());
      try {
        const s = window.localStorage.getItem(SEEN_KEY);
        if (s) setSeenWords(new Set(JSON.parse(s) as string[]));
        const k = window.localStorage.getItem(KNOWN_KEY);
        if (k) setKnownWords(new Set(JSON.parse(k) as string[]));
      } catch {
        // ignore
      }
    };
    load();
    window.addEventListener("lm:data-synced", load);
    return () => window.removeEventListener("lm:data-synced", load);
  }, []);

  const stats = useMemo(
    () => (tokens ? computeComprehensibility(tokens, lang, srsCards, seenWords, knownWords) : null),
    [tokens, lang, srsCards, seenWords, knownWords]
  );

  async function analyze(targetLang = lang, text = input) {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    setSelected(null);
    try {
      const res = await lookupText(targetLang, text);
      setTokens(res.tokens);
      setSrsCards(readStoredSrsCards());
      recordActivity(targetLang, "reader", 5);
    } catch {
      setError("ไม่สามารถตัดคำจากฐานข้อมูล SQLite ได้ กรุณาตรวจสอบว่า python server.py เปิดอยู่");
    } finally {
      setLoading(false);
    }
  }

  function persistSet(key: string, set: Set<string>) {
    try {
      window.localStorage.setItem(key, JSON.stringify(Array.from(set)));
      scheduleCloudSync();
    } catch {
      // ignore
    }
  }

  function onSelectToken(tok: LookupToken) {
    if (!tok.info) return;
    setSelected(tok);
    const wordKey = lang === "en" ? tok.info.word.toLowerCase() : tok.info.word;
    if (!seenWords.has(wordKey) && !knownWords.has(wordKey)) {
      const next = new Set(seenWords);
      next.add(wordKey);
      setSeenWords(next);
      persistSet(SEEN_KEY, next);
    }
  }

  function markKnown(word: string) {
    const key = lang === "en" ? word.toLowerCase() : word;
    const next = new Set(knownWords);
    next.add(key);
    setKnownWords(next);
    persistSet(KNOWN_KEY, next);
    recordActivity(lang, "reader", 1, 0);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">
            LingQ-Style Reader ({lang === "zh" ? "中文" : "English"})
          </h1>
          <p className="text-sm text-muted">
            {lang === "zh"
              ? "วางบทความภาษาจีน — ระบบแยกคำ ไฮไลต์ 4 ระดับความคุ้นเคย และคำนวณ % ที่คุณเข้าใจก่อนอ่านจริง"
              : "วางบทความภาษาอังกฤษ — ระบบแยกคำ ไฮไลต์ 4 ระดับความคุ้นเคย และคำนวณ % ที่คุณเข้าใจก่อนอ่านจริง"}
          </p>
        </div>
        <span className="chip">{lang === "zh" ? "ภาษาจีนกลาง" : "ภาษาอังกฤษ"}</span>
      </div>

      {/* Graded Reader Library + AI Story */}
      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">
            คลังบทอ่านสั้นพร้อมเรียน ({READER_LIBRARY[lang].length} เรื่อง · กดเลือกแล้ววิเคราะห์ทันที)
          </h2>
          <button
            type="button"
            onClick={generateMyStory}
            disabled={storyLoading}
            className="btn-primary px-3 py-1.5 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{storyLoading ? "AI กำลังแต่งนิทาน…" : "AI แต่งนิทานจากคำใน Flashcards ของฉัน"}</span>
          </button>
        </div>
        {storyMeta && (
          <div className="rounded-xl border border-accent/35 bg-accent-soft/50 p-3 text-xs space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-accent">นิทานเฉพาะคุณ: {storyMeta.title}</span>
              <span className="chip">{storyMeta.provider === "fallback" ? "Offline" : storyMeta.provider}</span>
            </div>
            <p className="text-muted">คำที่ใช้: {storyMeta.words.join(", ")}</p>
            {storyMeta.th && (
              <details className="pt-1">
                <summary className="cursor-pointer font-bold text-ink">ดูคำแปลภาษาไทยของนิทาน</summary>
                <p className="mt-1 text-muted">{storyMeta.th}</p>
              </details>
            )}
          </div>
        )}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {READER_LIBRARY[lang].map((art) => {
            const active = input.trim() === art.text.trim();
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => {
                  setInput(art.text);
                  analyze(lang, art.text);
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  active ? "border-accent bg-accent-soft/60" : "border-line bg-surface hover:border-accent"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="chip">{art.level}</span>
                  <span className="text-[11px] font-semibold text-muted">{art.topic}</span>
                </div>
                <div className="mt-1.5 text-sm font-extrabold text-ink">{art.title}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Input Card */}
      <section className="card space-y-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={4}
          placeholder={`วางข้อความภาษา${lang === "zh" ? "จีน" : "อังกฤษ"}ที่นี่...`}
          className={`w-full rounded-xl border border-line bg-surface p-3.5 text-sm leading-relaxed text-ink outline-none focus:border-accent ${
            lang === "zh" ? "font-zh text-base" : ""
          }`}
        />
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => analyze()} disabled={loading} className="btn-primary">
            <Sparkles className="h-4 w-4" />
            <span>{loading ? "กำลังวิเคราะห์..." : "วิเคราะห์คำศัพท์ & % ความเข้าใจ"}</span>
          </button>
          <SpeakButton text={input.slice(0, 350)} lang={lang} rate={0.92} label="ฟังทั้งบทความ" />
        </div>
        {error && <p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p>}
      </section>

      {/* Comprehensibility Gauge */}
      {stats && (
        <section className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Comprehensible Input Score</p>
              <h2 className="font-serif text-2xl font-bold text-ink">
                คุณรู้จักและกำลังฝึกประมาณ <span className="text-accent">{stats.comprehensionPct}%</span> ของบทความนี้
              </h2>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full bg-accent-soft px-2.5 py-1 text-accent">จำแม่น {stats.knownCount}</span>
              <span className="rounded-full bg-orange-100 px-2.5 py-1 text-orange-900 dark:bg-orange-500/20 dark:text-orange-200">
                กำลังฝึก {stats.learningCount}
              </span>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                เคยเจอ {stats.seenCount}
              </span>
              <span className="rounded-full bg-sky-100 px-2.5 py-1 text-sky-900 dark:bg-sky-500/20 dark:text-sky-200">
                คำใหม่ {stats.newCount}
              </span>
            </div>
          </div>
          <div className="flex h-3 overflow-hidden rounded-full bg-surface-2">
            <div className="bg-green-700" style={{ width: `${(stats.knownCount / Math.max(1, stats.totalContentTokens)) * 100}%` }} />
            <div className="bg-orange-500" style={{ width: `${(stats.learningCount / Math.max(1, stats.totalContentTokens)) * 100}%` }} />
            <div className="bg-amber-400" style={{ width: `${(stats.seenCount / Math.max(1, stats.totalContentTokens)) * 100}%` }} />
            <div className="bg-sky-400" style={{ width: `${(stats.newCount / Math.max(1, stats.totalContentTokens)) * 100}%` }} />
          </div>

          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            <div
              className={`rounded-2xl border border-line bg-surface-2/40 p-5 leading-[2.3] ${
                lang === "zh" ? "font-zh text-xl tracking-wide" : "text-lg"
              }`}
            >
              {tokens?.map((tok, i) => {
                if (!tok.info) return <span key={i}>{tok.t}</span>;
                const lv = getWordFamiliarity(tok.info.word, lang, srsCards, seenWords, knownWords);
                return (
                  <button
                    key={`${tok.t}-${i}`}
                    type="button"
                    onClick={() => onSelectToken(tok)}
                    className={`mx-0.5 inline rounded px-1 py-0.5 transition ${LEVEL_STYLES[lv]}`}
                  >
                    {tok.t}
                  </button>
                );
              })}
            </div>

            <aside className="rounded-2xl border border-line bg-surface p-4">
              {selected?.info ? (
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className={`text-2xl font-bold text-ink ${lang === "zh" ? "font-zh" : "font-serif"}`}>
                        {selected.info.word}
                      </div>
                      <div className="text-sm">
                        {lang === "zh" ? (
                          <TonePinyin word={selected.info.word} pinyin={selected.info.phonetic} />
                        ) : (
                          <span className="ipa font-semibold text-accent">{arpabetToIpa(selected.info.phonetic)}</span>
                        )}
                      </div>
                    </div>
                    <SpeakButton text={selected.info.word} lang={lang} />
                  </div>
                  <p className="text-sm font-bold text-ink">{selected.info.meaning_th || selected.info.meaning}</p>
                  {selected.info.meaning_th && (
                    <p className="text-xs text-muted">{selected.info.meaning}</p>
                  )}
                  <div className="flex flex-col gap-2 pt-2">
                    <SaveToSrsButton
                      lang={lang}
                      word={selected.info.word}
                      phonetic={lang === "zh" ? selected.info.phonetic : arpabetToIpa(selected.info.phonetic)}
                      meaningTh={selected.info.meaning_th ?? ""}
                      meaningEn={selected.info.meaning}
                    />
                    <button
                      type="button"
                      onClick={() => markKnown(selected.info!.word)}
                      className="btn-outline px-3 py-1.5 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>ทำเครื่องหมาย "จำแม่นแล้ว"</span>
                    </button>
                    <Link
                      href={`/dict/${lang}/${encodeURIComponent(selected.info.word)}`}
                      className="inline-flex items-center justify-center gap-1 pt-1 text-xs font-bold text-accent hover:underline"
                    >
                      <span>เปิดหน้าวิเคราะห์เสียงเต็ม</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="py-10 text-center text-sm text-muted">คลิกคำใดก็ได้ในบทความเพื่อดูความหมายและบันทึกความคุ้นเคย</p>
              )}
            </aside>
          </div>
        </section>
      )}
    </div>
  );
}
