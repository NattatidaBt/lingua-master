"use client";

import { useState } from "react";
import { BookmarkPlus, Check } from "lucide-react";
import { scheduleCloudSync } from "@/lib/sync";
import type { Lang, SrsCard } from "@/types/linguamaster";

const STORAGE_KEY = "lm_next_srs_cards_v1";

export function readStoredSrsCards(): SrsCard[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SrsCard[]) : [];
  } catch {
    return [];
  }
}

export function writeStoredSrsCards(cards: SrsCard[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    scheduleCloudSync();
  } catch {
    // ignore storage errors
  }
}

interface SaveToSrsButtonProps {
  lang: Lang;
  word: string;
  phonetic: string;
  meaningTh: string;
  meaningEn?: string;
  example?: string;
  exampleTh?: string;
}

export function SaveToSrsButton({
  lang,
  word,
  phonetic,
  meaningTh,
  meaningEn,
  example,
  exampleTh,
}: SaveToSrsButtonProps) {
  const [saved, setSaved] = useState(false);

  function handleSave() {
    const list = readStoredSrsCards();
    if (!list.some((c) => c.lang === lang && c.word.toLowerCase() === word.toLowerCase())) {
      const next: SrsCard = {
        id: `${lang}-${word}-${Date.now()}`,
        lang,
        word,
        phonetic,
        meaningTh: meaningTh || meaningEn || word,
        meaningEn: meaningTh ? meaningEn : undefined,
        example,
        exampleTh,
        category: "Dictionary",
        level: "SRS",
        reps: 0,
        interval: 0,
        ease: 2.5,
        lapses: 0,
        due: Date.now(),
      };
      writeStoredSrsCards([next, ...list]);
    }
    setSaved(true);
  }

  return (
    <button type="button" onClick={handleSave} className="btn-primary px-3.5 py-2 text-xs" disabled={saved}>
      {saved ? <Check className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
      <span>{saved ? "บันทึกเข้า SRS แล้ว" : "เก็บเข้า Flashcards (SRS)"}</span>
    </button>
  );
}
