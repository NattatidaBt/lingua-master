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
