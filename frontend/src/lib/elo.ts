import type { Lang } from "@/types/linguamaster";

const ELO_KEY = "lm_next_elo_v1";
export const DEFAULT_ELO = 1000;

export interface EloState {
  learner: Record<Lang, number>;
  /** Per-item difficulty ratings keyed by "<lang>:<itemKey>" */
  items: Record<string, number>;
}

/** Standard Elo expected probability of success in [0, 1]. */
export function expectedScore(learnerRating: number, itemRating: number): number {
  return 1 / (1 + Math.pow(10, (itemRating - learnerRating) / 400));
}

/** Updates both learner rating and item difficulty after one attempt. */
export function updateElo(
  learnerRating: number,
  itemRating: number,
  correct: boolean,
  kLearner = 24,
  kItem = 16
): { learner: number; item: number } {
  const exp = expectedScore(learnerRating, itemRating);
  const actual = correct ? 1 : 0;
  const nextLearner = Math.round(Math.min(1800, Math.max(700, learnerRating + kLearner * (actual - exp))));
  const nextItem = Math.round(Math.min(1800, Math.max(700, itemRating + kItem * (exp - actual))));
  return { learner: nextLearner, item: nextItem };
}

/** Maps a learner's numeric Elo rating to a human-readable CEFR / HSK band. */
export function eloToBand(lang: Lang, rating: number): string {
  if (lang === "zh") {
    if (rating < 950) return "HSK 1";
    if (rating < 1080) return "HSK 2";
    if (rating < 1220) return "HSK 3";
    if (rating < 1360) return "HSK 4";
    if (rating < 1500) return "HSK 5";
    return "HSK 6";
  }
  if (rating < 950) return "CEFR A1";
  if (rating < 1080) return "CEFR A2";
  if (rating < 1240) return "CEFR B1";
  if (rating < 1420) return "CEFR B2";
  return "CEFR C1";
}

export function readEloState(): EloState {
  const fallback: EloState = { learner: { en: DEFAULT_ELO, zh: DEFAULT_ELO }, items: {} };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(ELO_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<EloState>;
    return {
      learner: {
        en: typeof parsed.learner?.en === "number" ? parsed.learner.en : DEFAULT_ELO,
        zh: typeof parsed.learner?.zh === "number" ? parsed.learner.zh : DEFAULT_ELO,
      },
      items: parsed.items && typeof parsed.items === "object" ? parsed.items : {},
    };
  } catch {
    return fallback;
  }
}

export function recordEloResult(lang: Lang, itemKey: string, correct: boolean, baseItemElo = DEFAULT_ELO): EloState {
  const state = readEloState();
  const key = `${lang}:${itemKey.toLowerCase()}`;
  const curItem = state.items[key] ?? baseItemElo;
  const curLearner = state.learner[lang] ?? DEFAULT_ELO;
  const updated = updateElo(curLearner, curItem, correct);
  const next: EloState = {
    learner: { ...state.learner, [lang]: updated.learner },
    items: { ...state.items, [key]: updated.item },
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ELO_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("lm:elo-changed"));
    } catch {
      // ignore
    }
  }
  return next;
}
