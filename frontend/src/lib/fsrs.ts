import type { SrsCard, SrsRating } from "@/types/linguamaster";

const DAY_MS = 24 * 60 * 60 * 1000;
const FIVE_MIN_MS = 5 * 60 * 1000;

/**
 * FSRS-4.5 inspired Free Spaced Repetition Scheduler (pure, zero-dependency).
 *
 * Models each card with:
 * - stability (S): days until recall probability drops to 90%
 * - difficulty (D): item difficulty on [1.0, 10.0]
 * - retrievability (R): current recall probability = (1 + elapsedDays / (9 * S))^-1
 *
 * Backward-compatible with existing SM-2 SrsCard records in localStorage.
 */

const INIT_STABILITY: Record<SrsRating, number> = {
  0: 0.4, // Again
  1: 1.2, // Hard
  2: 3.1, // Good
  3: 7.5, // Easy
};

const INIT_DIFFICULTY: Record<SrsRating, number> = {
  0: 7.2,
  1: 6.1,
  2: 4.9,
  3: 3.2,
};

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function getCardStability(card: SrsCard): number {
  if (typeof card.stability === "number" && card.stability > 0) return card.stability;
  if (card.interval > 0) return Math.max(0.5, card.interval);
  return 0;
}

export function getCardDifficulty(card: SrsCard): number {
  if (typeof card.difficulty === "number" && card.difficulty >= 1) return clamp(card.difficulty, 1, 10);
  // Approximate from SM-2 ease (2.5 -> ~5.0)
  return clamp(Number((10 - (card.ease - 1.3) * 4.2).toFixed(2)), 1, 10);
}

/**
 * Computes current memory retrievability in [0, 1] using the FSRS power-law forgetting curve:
 *   R(t, S) = (1 + t / (9 * S))^-1
 * Returns 1.0 for brand-new cards (no stability yet).
 */
export function getCardRetrievability(card: SrsCard, now: number = Date.now()): number {
  const s = getCardStability(card);
  if (s <= 0) return 0;
  const last = card.lastReview ?? (card.due > 0 && card.interval > 0 ? card.due - card.interval * DAY_MS : now);
  const elapsedDays = Math.max(0, (now - last) / DAY_MS);
  const r = Math.pow(1 + elapsedDays / (9 * s), -1);
  return clamp(Number(r.toFixed(4)), 0, 1);
}

/**
 * Schedules the next review for a card using FSRS stability & difficulty updates.
 * Target retention: 90% (so next interval in days ≈ S).
 */
export function scheduleFsrsCard(card: SrsCard, rating: SrsRating, now: number = Date.now()): SrsCard {
  const isNew = getCardStability(card) <= 0 || card.reps === 0;
  let stability = getCardStability(card);
  let difficulty = getCardDifficulty(card);
  let { reps, lapses, ease } = card;

  if (isNew) {
    stability = INIT_STABILITY[rating];
    difficulty = INIT_DIFFICULTY[rating];
    if (rating === 0) {
      lapses += 1;
      reps = 0;
      return {
        ...card,
        reps,
        lapses,
        interval: 0,
        ease: Math.max(1.3, Number((ease - 0.2).toFixed(2))),
        stability: Number(stability.toFixed(2)),
        difficulty: Number(difficulty.toFixed(2)),
        lastReview: now,
        due: now + FIVE_MIN_MS,
      };
    }
    reps = 1;
    const interval = Math.max(1, Math.round(stability));
    return {
      ...card,
      reps,
      lapses,
      interval,
      ease: rating === 3 ? Number((ease + 0.15).toFixed(2)) : ease,
      stability: Number(stability.toFixed(2)),
      difficulty: Number(difficulty.toFixed(2)),
      lastReview: now,
      due: now + interval * DAY_MS,
    };
  }

  const r = getCardRetrievability(card, now);

  // Mean-reverting difficulty update
  const deltaD = rating === 0 ? 1.1 : rating === 1 ? 0.45 : rating === 2 ? -0.15 : -0.65;
  difficulty = clamp(0.9 * (difficulty + deltaD) + 0.1 * 5.0, 1.0, 10.0);

  if (rating === 0) {
    // Lapse: stability drops sharply, schedule quick re-learning
    lapses += 1;
    reps = 0;
    stability = Math.max(0.4, stability * 0.28);
    return {
      ...card,
      reps,
      lapses,
      interval: 0,
      ease: Math.max(1.3, Number((ease - 0.2).toFixed(2))),
      stability: Number(stability.toFixed(2)),
      difficulty: Number(difficulty.toFixed(2)),
      lastReview: now,
      due: now + FIVE_MIN_MS,
    };
  }

  // Successful recall: stability grows faster when difficulty is lower and when recalled near forgetting (low R)
  const hardPenalty = rating === 1 ? 0.65 : 1.0;
  const easyBonus = rating === 3 ? 1.35 : 1.0;
  const spacingBonus = 1 + (1 - r) * 2.2;
  const growth = (1 + (11 - difficulty) * 0.16 * spacingBonus) * hardPenalty * easyBonus;

  stability = Math.min(365, Math.max(stability + 0.5, stability * Math.max(1.15, growth)));
  reps += 1;
  const interval = Math.max(1, Math.round(stability));

  return {
    ...card,
    reps,
    lapses,
    interval,
    ease: rating === 3 ? Number((ease + 0.1).toFixed(2)) : ease,
    stability: Number(stability.toFixed(2)),
    difficulty: Number(difficulty.toFixed(2)),
    lastReview: now,
    due: now + interval * DAY_MS,
  };
}

export function formatRetentionLabel(r: number): { pct: number; label: string; urgent: boolean } {
  const pct = Math.round(r * 100);
  if (pct === 0) return { pct: 0, label: "คำใหม่", urgent: true };
  if (pct < 70) return { pct, label: "ใกล้ลืมแล้ว", urgent: true };
  if (pct < 90) return { pct, label: "ควรทบทวน", urgent: false };
  return { pct, label: "จำได้แม่น", urgent: false };
}
