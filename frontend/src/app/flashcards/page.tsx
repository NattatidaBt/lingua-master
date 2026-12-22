"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Plus, RotateCw } from "lucide-react";
import { EXTRA_VOCAB_PACKS, isCardDue, isCardMastered, STARTER_CARDS } from "@/lib/srs";
import { formatRetentionLabel, getCardRetrievability, scheduleFsrsCard } from "@/lib/fsrs";
import { DEFAULT_ELO, eloToBand, readEloState, recordEloResult } from "@/lib/elo";
import { readStoredSrsCards, writeStoredSrsCards } from "@/components/SaveToSrsButton";
import { SpeakButton } from "@/components/SpeakButton";
import { TonePinyin } from "@/components/TonePinyin";
import { useLang } from "@/components/LanguageProvider";
import { recordActivity } from "@/lib/activity";
import type { SrsCard, SrsRating } from "@/types/linguamaster";

export default function FlashcardsPage() {
  const { lang } = useLang();
  const [cards, setCards] = useState<SrsCard[]>(STARTER_CARDS);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [dueOnly, setDueOnly] = useState(false);
  const [packNotice, setPackNotice] = useState("");
  const [learnerElo, setLearnerElo] = useState(DEFAULT_ELO);

  useEffect(() => {
    setLearnerElo(readEloState().learner[lang]);
  }, [lang]);

  useEffect(() => {
    const load = () => {
      const saved = readStoredSrsCards();
      if (saved.length > 0) setCards(saved);
      else {
        window.localStorage.setItem("lm_next_srs_cards_v1", JSON.stringify(STARTER_CARDS));
        setCards(STARTER_CARDS);
      }
    };
    load();
    window.addEventListener("lm:data-synced", load);
    return () => window.removeEventListener("lm:data-synced", load);
  }, []);

  const allLangCards = cards.filter((c) => c.lang === lang);
  const langCards = dueOnly ? allLangCards.filter((c) => isCardDue(c)) : allLangCards;
  const current = langCards[idx % Math.max(1, langCards.length)];
  const dueCount = allLangCards.filter((c) => isCardDue(c)).length;
  const masteredCount = allLangCards.filter((c) => isCardMastered(c)).length;

  function addCorePack() {
    const pack = EXTRA_VOCAB_PACKS[lang];
    const existing = new Set(cards.filter((c) => c.lang === lang).map((c) => c.word.toLowerCase()));
    const toAdd = pack.filter((c) => !existing.has(c.word.toLowerCase()));
    if (toAdd.length === 0) {
      setPackNotice("มีคำศัพท์ชุดนี้ครบในคลังแล้วครับ");
      setTimeout(() => setPackNotice(""), 2200);
      return;
    }
    const next = [...cards, ...toAdd];
    setCards(next);
    writeStoredSrsCards(next);
    setPackNotice(`เพิ่มคำศัพท์ใหม่ ${toAdd.length} คำเรียบร้อย!`);
    setTimeout(() => setPackNotice(""), 2500);
  }

  useEffect(() => {
    setIdx(0);
    setFlipped(false);
  }, [lang]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.target as HTMLElement)?.tagName === "INPUT" || langCards.length === 0) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (["1", "2", "3", "4"].includes(e.key)) {
        rate(Number(e.key) - 1 as SrsRating);
      } else if (e.key === "ArrowRight") {
        setIdx((i) => (i + 1) % langCards.length);
        setFlipped(false);
      } else if (e.key === "ArrowLeft") {
        setIdx((i) => (i - 1 + langCards.length) % langCards.length);
        setFlipped(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function rate(rating: SrsRating) {
    if (!current) return;
    const updated = scheduleFsrsCard(current, rating);
    const next = cards.map((c) => (c.id === current.id ? updated : c));
    setCards(next);
    writeStoredSrsCards(next);
    const elo = recordEloResult(lang, current.word, rating >= 2);
    setLearnerElo(elo.learner[lang]);
    recordActivity(lang, "flashcards", rating === 0 ? 1 : 2);
    setIdx((i) => (i + 1) % Math.max(1, langCards.length));
    setFlipped(false);
  }

  const retention = current ? formatRetentionLabel(getCardRetrievability(current)) : null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">
            Flashcards ({lang === "zh" ? "中文" : "English"})
          </h1>
          <p className="text-sm text-muted">ทบทวนแบบเว้นระยะ SM-2 — กด Space เพื่อพลิกการ์ด, ปุ่ม 1–4 เพื่อประเมินความจำ</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="chip-amber">
            Elo {learnerElo} · {eloToBand(lang, learnerElo)}
          </span>
          <span className="chip">รอทบทวน {dueCount}</span>
          <span className="chip">จำแม่น {masteredCount}/{allLangCards.length}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={addCorePack} className="btn-outline px-3 py-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" />
            <span>{lang === "zh" ? "เพิ่มชุดคำศัพท์ HSK 1–4 (+10 คำ)" : "เพิ่มชุดคำศัพท์ A2–B2 (+10 คำ)"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setDueOnly((v) => !v);
              setIdx(0);
              setFlipped(false);
            }}
            className={dueOnly ? "btn-primary px-3 py-1.5 text-xs" : "btn-outline px-3 py-1.5 text-xs"}
          >
            <span>เฉพาะคำถึงกำหนด ({dueCount})</span>
          </button>
        </div>
        {packNotice && <span className="text-xs font-bold text-accent">{packNotice}</span>}
      </div>

      {langCards.length === 0 && (
        <div className="card space-y-2 p-6 text-center">
          <p className="text-base font-extrabold text-ink">ทบทวนครบทุกคำที่ถึงกำหนดแล้ว!</p>
          <p className="text-xs text-muted">กดปิดโหมดเฉพาะคำถึงกำหนด หรือเพิ่มชุดคำศัพท์ใหม่เพื่อฝึกต่อได้เลยครับ</p>
        </div>
      )}

      {current && (
        <>
          <div className="perspective">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setFlipped((v) => !v)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setFlipped((v) => !v);
                }
              }}
              aria-label="คลิกเพื่อพลิกการ์ดคำศัพท์"
              className={`preserve-3d relative min-h-[290px] w-full cursor-pointer ${flipped ? "rotate-y-180" : ""}`}
            >
              {/* Front */}
              <div className="backface-hidden card absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span className="chip">{current.level ?? current.category ?? current.lang.toUpperCase()}</span>
                  {retention && (
                    <span className={retention.urgent ? "chip-amber" : "chip"}>
                      {retention.pct > 0 ? `FSRS ความจำ ${retention.pct}% · ${retention.label}` : retention.label}
                    </span>
                  )}
                </div>
                <div className={`text-5xl font-bold text-ink ${current.lang === "zh" ? "font-zh" : "font-serif"}`}>
                  {current.word}
                </div>
                <div className="text-base">
                  {current.lang === "zh" ? (
                    <TonePinyin word={current.word} pinyin={current.phonetic} />
                  ) : (
                    <span className="ipa font-bold text-accent">{current.phonetic}</span>
                  )}
                </div>
                <div onClick={(e) => e.stopPropagation()} className="flex gap-2 pt-2">
                  <SpeakButton text={current.word} lang={current.lang} rate={0.95} label="ฟังเสียง" />
                  <Link
                    href={`/dict/${current.lang}/${encodeURIComponent(current.word)}`}
                    className="btn-outline px-3 py-1.5 text-xs"
                  >
                    วิเคราะห์เสียง
                  </Link>
                </div>
                <span className="pt-2 text-xs text-muted">คลิกการ์ดหรือกด Space เพื่อดูคำแปล</span>
              </div>

              {/* Back */}
              <div className="backface-hidden rotate-y-180 card absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center">
                <div className="text-2xl font-bold text-ink">{current.meaningTh}</div>
                {current.meaningEn && <div className="text-sm font-medium text-muted">EN: {current.meaningEn}</div>}
                {current.example && (
                  <div className="mt-2 w-full rounded-xl border border-line bg-surface-2 p-3.5 text-left">
                    <div className={`text-sm font-bold text-ink ${current.lang === "zh" ? "font-zh" : ""}`}>
                      {current.example}
                    </div>
                    {current.exampleTh && <div className="mt-1 text-xs text-muted">{current.exampleTh}</div>}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <button type="button" onClick={() => rate(0)} className="btn-outline flex-col gap-0.5 py-3 text-red-700 dark:text-red-300">
              <span>1 · ลืม</span>
              <span className="text-[11px] font-normal text-muted">5 นาที</span>
            </button>
            <button type="button" onClick={() => rate(1)} className="btn-outline flex-col gap-0.5 py-3 text-amber-700 dark:text-amber-300">
              <span>2 · ยาก</span>
              <span className="text-[11px] font-normal text-muted">1 วัน</span>
            </button>
            <button type="button" onClick={() => rate(2)} className="btn-outline flex-col gap-0.5 py-3 text-accent">
              <span>3 · พอได้</span>
              <span className="text-[11px] font-normal text-muted">ตามรอบ SM-2</span>
            </button>
            <button type="button" onClick={() => rate(3)} className="btn-primary flex-col gap-0.5 py-3">
              <span>4 · ง่ายมาก</span>
              <span className="text-[11px] font-normal text-white/80">เว้นยาวขึ้น</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              className="btn-outline px-3 py-1.5 text-xs"
              onClick={() => {
                setIdx((i) => (i - 1 + langCards.length) % langCards.length);
                setFlipped(false);
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>ก่อนหน้า</span>
            </button>
            <button type="button" className="btn-outline px-3 py-1.5 text-xs" onClick={() => setFlipped((v) => !v)}>
              <RotateCw className="h-3.5 w-3.5" />
              <span>พลิกการ์ด ({(idx % langCards.length) + 1}/{langCards.length})</span>
            </button>
            <button
              type="button"
              className="btn-outline px-3 py-1.5 text-xs"
              onClick={() => {
                setIdx((i) => (i + 1) % langCards.length);
                setFlipped(false);
              }}
            >
              <span>ถัดไป</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
