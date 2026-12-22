"use client";

const ACTIVITY_KEY = "lm_next_activity_v1";

export interface ActivityLog {
  /** Map of YYYY-MM-DD -> XP earned that day */
  dailyXp: Record<string, number>;
  /** Daily mission completions keyed by YYYY-MM-DD */
  dailyChecks: Record<string, string[]>;
}

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function readActivity(): ActivityLog {
  if (typeof window === "undefined") return { dailyXp: {}, dailyChecks: {} };
  try {
    const raw = window.localStorage.getItem(ACTIVITY_KEY);
    if (!raw) return { dailyXp: {}, dailyChecks: {} };
    const parsed = JSON.parse(raw) as Partial<ActivityLog>;
    return {
      dailyXp: parsed.dailyXp && typeof parsed.dailyXp === "object" ? parsed.dailyXp : {},
      dailyChecks: parsed.dailyChecks && typeof parsed.dailyChecks === "object" ? parsed.dailyChecks : {},
    };
  } catch {
    return { dailyXp: {}, dailyChecks: {} };
  }
}

export function addDailyXp(points: number): ActivityLog {
  const log = readActivity();
  const key = getTodayKey();
  log.dailyXp[key] = (log.dailyXp[key] || 0) + points;
  try {
    window.localStorage.setItem(ACTIVITY_KEY, JSON.stringify(log));
  } catch {
    // ignore
  }
  return log;
}

const PROGRESS_KEY = "lm_next_progress_v1";

export type ActivityKey =
  | "placement"
  | "flashcards"
  | "minimal-pairs"
  | "dialogues"
  | "reader"
  | "grammar"
  | "shadowing"
  | "dict"
  | "arcade"
  | "exam"
  | "tone-lab"
  | "radicals";

/** Per-language activity counters, keyed as "<lang>:<activity>". */
export function readProgress(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Records one real learning action: bumps the activity counter used by the
 * course path, and awards XP (which feeds streak, chart and achievements).
 */
export function recordActivity(lang: "en" | "zh", key: ActivityKey, xp = 0, count = 1): void {
  if (typeof window === "undefined") return;
  try {
    if (count > 0) {
      const progress = readProgress();
      const k = `${lang}:${key}`;
      progress[k] = (progress[k] || 0) + count;
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    }
    if (xp > 0) addDailyXp(xp);
    window.dispatchEvent(new CustomEvent("lm:progress-changed"));
  } catch {
    // ignore storage failures
  }
}

export function computeStreak(dailyXp: Record<string, number>, now: Date = new Date()): number {
  let streak = 0;
  const cursor = new Date(now);
  cursor.setHours(0, 0, 0, 0);
  // Allow streak to remain active if today has 0 XP yet but yesterday had XP
  if ((dailyXp[getTodayKey(cursor)] || 0) === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }
  for (let i = 0; i < 365; i += 1) {
    const k = getTodayKey(cursor);
    if ((dailyXp[k] || 0) > 0) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function lastNDays(n: number, now: Date = new Date()): { key: string; label: string; isToday: boolean }[] {
  const thaiDays = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];
  const result: { key: string; label: string; isToday: boolean }[] = [];
  const todayKey = getTodayKey(now);
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = getTodayKey(d);
    result.push({
      key,
      label: key === todayKey ? "วันนี้" : thaiDays[d.getDay()],
      isToday: key === todayKey,
    });
  }
  return result;
}
