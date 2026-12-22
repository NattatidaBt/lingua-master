"use client";

import { fetchState, pushState } from "./api";
import type { MinimalPairStats } from "./minimal-pairs";
import type { PlacementResult } from "./placement";
import type { Lang, SrsCard } from "@/types/linguamaster";

const KEYS = {
  srs: "lm_next_srs_cards_v1",
  mp: "lm_next_mp_stats_v1",
  seen: "lm_next_seen_words_v1",
  known: "lm_next_known_words_v1",
  placement: "lm_next_placement_v1",
  token: "lm_next_auth_token",
  user: "lm_next_auth_user",
};

export interface AuthUser {
  id: number;
  username: string;
  display_name: string;
}

export interface SyncedSnapshot {
  srsCards: SrsCard[];
  minimalPairStats: Record<Lang, MinimalPairStats>;
  seenWords: string[];
  knownWords: string[];
  placement: Partial<Record<Lang, PlacementResult>>;
  updatedAt: string;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(KEYS.token);
  } catch {
    return null;
  }
}

export function getAuthUser(): AuthUser | null {
  return readJson<AuthUser | null>(KEYS.user, null);
}

export function setAuthSession(token: string | null, user: AuthUser | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token && user) {
      window.localStorage.setItem(KEYS.token, token);
      window.localStorage.setItem(KEYS.user, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(KEYS.token);
      window.localStorage.removeItem(KEYS.user);
    }
    window.dispatchEvent(new CustomEvent("lm:auth-changed"));
  } catch {
    // ignore
  }
}

export function collectLocalSnapshot(): SyncedSnapshot {
  return {
    srsCards: readJson<SrsCard[]>(KEYS.srs, []),
    minimalPairStats: readJson<Record<Lang, MinimalPairStats>>(KEYS.mp, { en: {}, zh: {} }),
    seenWords: readJson<string[]>(KEYS.seen, []),
    knownWords: readJson<string[]>(KEYS.known, []),
    placement: readJson<Partial<Record<Lang, PlacementResult>>>(KEYS.placement, {}),
    updatedAt: new Date().toISOString(),
  };
}

export function applySnapshotToLocal(snap: Partial<SyncedSnapshot>): void {
  if (typeof window === "undefined") return;
  try {
    if (Array.isArray(snap.srsCards) && snap.srsCards.length > 0) {
      window.localStorage.setItem(KEYS.srs, JSON.stringify(snap.srsCards));
    }
    if (snap.minimalPairStats && typeof snap.minimalPairStats === "object") {
      window.localStorage.setItem(KEYS.mp, JSON.stringify(snap.minimalPairStats));
    }
    if (Array.isArray(snap.seenWords)) {
      window.localStorage.setItem(KEYS.seen, JSON.stringify(snap.seenWords));
    }
    if (Array.isArray(snap.knownWords)) {
      window.localStorage.setItem(KEYS.known, JSON.stringify(snap.knownWords));
    }
    if (snap.placement && typeof snap.placement === "object") {
      window.localStorage.setItem(KEYS.placement, JSON.stringify(snap.placement));
    }
    window.dispatchEvent(new CustomEvent("lm:data-synced"));
  } catch {
    // ignore
  }
}

let syncTimer: ReturnType<typeof setTimeout> | null = null;

export function scheduleCloudSync(): void {
  const token = getAuthToken();
  if (!token) return;
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    void pushSnapshotNow();
  }, 400);
}

export async function pushSnapshotNow(): Promise<{ ok: boolean; updatedAt?: string; error?: string }> {
  const token = getAuthToken();
  if (!token) return { ok: false, error: "ยังไม่ได้เข้าสู่ระบบ" };
  try {
    // Merge nextjs snapshot under `nextApp` key so legacy Vanilla SPA state stays intact!
    const remote = await fetchState(token).catch(() => null);
    const baseState = remote && remote.state && typeof remote.state === "object" ? remote.state : {};
    const snapshot = collectLocalSnapshot();
    const res = await pushState(token, { ...baseState, nextApp: snapshot });
    return { ok: true, updatedAt: res.updatedAt };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "ซิงก์ไม่สำเร็จ" };
  }
}

export async function pullSnapshotNow(): Promise<{ ok: boolean; error?: string }> {
  const token = getAuthToken();
  if (!token) return { ok: false, error: "ยังไม่ได้เข้าสู่ระบบ" };
  try {
    const res = await fetchState(token);
    const nextApp = (res.state as { nextApp?: Partial<SyncedSnapshot> } | null)?.nextApp;
    if (nextApp) {
      applySnapshotToLocal(nextApp);
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "ดึงข้อมูลไม่สำเร็จ" };
  }
}

export function savePlacementLocal(result: PlacementResult): void {
  const existing = readJson<Partial<Record<Lang, PlacementResult>>>(KEYS.placement, {});
  const next = { ...existing, [result.lang]: result };
  try {
    window.localStorage.setItem(KEYS.placement, JSON.stringify(next));
  } catch {
    // ignore
  }
  scheduleCloudSync();
}

export function readPlacementLocal(lang: Lang): PlacementResult | null {
  const existing = readJson<Partial<Record<Lang, PlacementResult>>>(KEYS.placement, {});
  return existing[lang] ?? null;
}
