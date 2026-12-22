"use client";

import type { Lang } from "@/types/linguamaster";

const MISTAKES_KEY = "lm_next_mistakes_v1";

export type MistakeKind = "ai" | "ear";

export interface MistakeEntry {
  id: string;
  lang: Lang;
  kind: MistakeKind;
  original: string;
  target: string;
  pinyin?: string;
  noteTh: string;
  createdAt: string;
  resolved: boolean;
}

export function readMistakes(): MistakeEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MISTAKES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MistakeEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeMistakes(list: MistakeEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MISTAKES_KEY, JSON.stringify(list.slice(0, 120)));
    window.dispatchEvent(new CustomEvent("lm:mistakes-changed"));
  } catch {
    // ignore
  }
}

export function addMistake(entry: Omit<MistakeEntry, "id" | "createdAt" | "resolved">): void {
  if (typeof window === "undefined") return;
  const list = readMistakes();
  // Deduplicate identical unresolved target for the same language
  const dup = list.find(
    (m) =>
      !m.resolved &&
      m.lang === entry.lang &&
      m.kind === entry.kind &&
      m.target.toLowerCase() === entry.target.toLowerCase()
  );
  if (dup) return;
  const next: MistakeEntry = {
    ...entry,
    id: `mk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    resolved: false,
  };
  writeMistakes([next, ...list]);
}

export function toggleMistakeResolved(id: string): MistakeEntry[] {
  const next = readMistakes().map((m) => (m.id === id ? { ...m, resolved: !m.resolved } : m));
  writeMistakes(next);
  return next;
}

export function clearResolvedMistakes(): MistakeEntry[] {
  const next = readMistakes().filter((m) => !m.resolved);
  writeMistakes(next);
  return next;
}
