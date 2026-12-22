"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { SpeakButton } from "@/components/SpeakButton";
import { readStoredSrsCards, writeStoredSrsCards } from "@/components/SaveToSrsButton";
import {
  clearResolvedMistakes,
  readMistakes,
  toggleMistakeResolved,
  type MistakeEntry,
} from "@/lib/mistakes";
import { addDailyXp } from "@/lib/activity";
import { playSfx } from "@/lib/sfx";
import type { SrsCard } from "@/types/linguamaster";

export default function MistakesPage() {
  const { lang } = useLang();
  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [srsCards, setSrsCards] = useState<SrsCard[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const load = () => {
      setMistakes(readMistakes());
      setSrsCards(readStoredSrsCards());
    };
    load();
    window.addEventListener("lm:mistakes-changed", load);
    window.addEventListener("lm:data-synced", load);
    return () => {
      window.removeEventListener("lm:mistakes-changed", load);
      window.removeEventListener("lm:data-synced", load);
    };
  }, []);

  const langMistakes = useMemo(
    () => mistakes.filter((m) => m.lang === lang),
    [mistakes, lang]
  );
  const aiMistakes = langMistakes.filter((m) => m.kind === "ai");
  const earMistakes = langMistakes.filter((m) => m.kind === "ear");
  const leechCards = useMemo(
    () =>
      srsCards
        .filter((c) => c.lang === lang && c.lapses > 0)
        .sort((a, b) => b.lapses - a.lapses),
    [srsCards, lang]
  );

  const openCount =
    langMistakes.filter((m) => !m.resolved).length + leechCards.length;

  function saveMistakeToSrs(m: MistakeEntry) {
    const existing = readStoredSrsCards();
    if (!existing.some((c) => c.lang === m.lang && c.word.toLowerCase() === m.target.toLowerCase())) {
      const card: SrsCard = {
        id: `mine-${m.lang}-${Date.now()}`,
        lang: m.lang,
        word: m.target,
        phonetic: m.pinyin || "",
        meaningTh: m.noteTh || "ประโยคจากสมุดจุดอ่อน",
        meaningEn: "",
        example: m.target,
        exampleTh: m.noteTh,
        level: "Sentence Mining",
        category: "จุดอ่อนส่วนตัว",
        reps: 0,
        interval: 0,
        ease: 2.5,
        lapses: 0,
        due: 0,
      };
      writeStoredSrsCards([card, ...existing]);
      setSrsCards([card, ...existing]);
      addDailyXp(5);
    }
    setSavedIds((prev) => new Set(prev).add(m.id));
    playSfx("ok");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-bold text-ink">
            สมุดรวมจุดอ่อน ({lang === "zh" ? "中文" : "English"})
          </h1>
          <p className="text-sm text-muted">
            รวบรวมประโยคที่ AI แก้ให้, คู่เสียงที่พลาด และคำศัพท์ที่กดลืมใน Flashcards มาซ่อมเฉพาะจุด
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip-amber">รอซ่อม {openCount} รายการ</span>
          {langMistakes.some((m) => m.resolved) && (
            <button
              type="button"
              onClick={() => setMistakes(clearResolvedMistakes())}
              className="btn-outline px-3 py-1.5 text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>ล้างรายการที่ซ่อมแล้ว</span>
            </button>
          )}
        </div>
      </div>

      {openCount === 0 && langMistakes.length === 0 && (
        <section className="card space-y-3 p-6 text-center">
          <p className="text-base font-extrabold text-ink">ยังไม่มีรายการจุดอ่อนในภาษานี้</p>
          <p className="text-xs text-muted">
            เมื่อคุณฝึกคุยกับ AI, ฝึกแยกเสียง หรือกด “จำไม่ได้” ใน Flashcards ระบบจะเก็บจุดอ่อนมาไว้ที่นี่ให้อัตโนมัติ
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <Link href="/sprint" className="btn-primary px-4 py-2 text-xs">
              <span>เริ่มรอบฝึก 5 นาที</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/ai-tutor" className="btn-outline px-4 py-2 text-xs">
              คุยกับ AI (เสียง)
            </Link>
          </div>
        </section>
      )}

      {/* 1. AI Coaching Corrections */}
      {aiMistakes.length > 0 && (
        <section className="card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">ประโยคที่ AI แนะนำให้ปรับ ({aiMistakes.length})</h2>
            <Link href="/ai-tutor" className="text-xs font-bold text-accent hover:underline">
              ไปฝึกพูดต่อ →
            </Link>
          </div>
          <div className="space-y-2.5">
            {aiMistakes.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-3.5 transition ${
                  m.resolved ? "border-line bg-surface-2/40 opacity-60" : "border-line bg-surface"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    {m.original && (
                      <p className="text-xs text-muted line-through">ที่พูดไว้: {m.original}</p>
                    )}
                    <p className={`text-sm font-extrabold text-ink ${lang === "zh" ? "font-zh text-base" : ""}`}>
                      {m.target}
                    </p>
                    {m.noteTh && <p className="text-xs text-muted">{m.noteTh}</p>}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <SpeakButton text={m.target} lang={m.lang} />
                    <button
                      type="button"
                      onClick={() => saveMistakeToSrs(m)}
                      disabled={savedIds.has(m.id)}
                      className="btn-outline px-2.5 py-1.5 text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{savedIds.has(m.id) ? "เก็บแล้ว" : "เข้า Flashcards"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMistakes(toggleMistakeResolved(m.id));
                        playSfx("ok");
                      }}
                      className={m.resolved ? "btn-outline px-2.5 py-1.5 text-xs" : "btn-primary px-2.5 py-1.5 text-xs"}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{m.resolved ? "ซ่อมแล้ว" : "ทำเครื่องหมายซ่อมแล้ว"}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. Flashcard Leech Words */}
      {leechCards.length > 0 && (
        <section className="card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">คำศัพท์ที่กดลืมบ่อย ({leechCards.length})</h2>
            <Link href="/flashcards" className="text-xs font-bold text-accent hover:underline">
              ทบทวนใน Flashcards →
            </Link>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {leechCards.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/45 p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className={`font-extrabold text-ink ${lang === "zh" ? "font-zh text-base" : "text-sm"}`}>
                      {c.word}
                    </span>
                    <span className="text-xs font-semibold text-accent">{c.phonetic}</span>
                  </div>
                  <p className="truncate text-xs text-muted">{c.meaningTh}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="chip-amber">ลืม {c.lapses}</span>
                  <SpeakButton text={c.word} lang={c.lang} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Ear Training Misses */}
      {earMistakes.length > 0 && (
        <section className="card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">คู่เสียงที่ฟังพลาด ({earMistakes.length})</h2>
            <Link href="/minimal-pairs" className="text-xs font-bold text-accent hover:underline">
              ฝึกแยกเสียงเพิ่ม →
            </Link>
          </div>
          <div className="space-y-2">
            {earMistakes.map((m) => (
              <div
                key={m.id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${
                  m.resolved ? "border-line bg-surface-2/40 opacity-60" : "border-line bg-surface"
                }`}
              >
                <div>
                  <p className={`text-sm font-extrabold text-ink ${lang === "zh" ? "font-zh text-base" : ""}`}>
                    {m.target} <span className="font-normal text-muted">(เทียบกับ {m.original})</span>
                  </p>
                  <p className="text-xs text-muted">{m.noteTh}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <SpeakButton text={m.target} lang={m.lang} label="ฟังคำถูก" />
                  <button
                    type="button"
                    onClick={() => {
                      setMistakes(toggleMistakeResolved(m.id));
                      playSfx("ok");
                    }}
                    className="btn-outline px-2.5 py-1.5 text-xs"
                  >
                    {m.resolved ? "ซ่อมแล้ว" : "เข้าใจแล้ว"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
