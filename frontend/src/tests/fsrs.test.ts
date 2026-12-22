import { describe, expect, it } from "vitest";
import { getCardRetrievability, scheduleFsrsCard } from "@/lib/fsrs";
import { STARTER_CARDS } from "@/lib/srs";

const DAY_MS = 24 * 60 * 60 * 1000;

describe("FSRS Spaced Repetition Scheduler", () => {
  const baseCard = { ...STARTER_CARDS[0], reps: 0, interval: 0, lapses: 0, due: 0 };

  it("initializes stability and difficulty on first review", () => {
    const now = 1_700_000_000_000;
    const good = scheduleFsrsCard(baseCard, 2, now);
    expect(good.reps).toBe(1);
    expect(good.stability).toBeGreaterThan(2);
    expect(good.interval).toBeGreaterThanOrEqual(3);
    expect(good.due).toBe(now + good.interval * DAY_MS);
  });

  it("decays retrievability over elapsed days and hits ~90% at stability S", () => {
    const now = 1_700_000_000_000;
    const reviewed = scheduleFsrsCard(baseCard, 2, now);
    const s = reviewed.stability ?? 3;
    expect(getCardRetrievability(reviewed, now)).toBeCloseTo(1.0, 2);
    expect(getCardRetrievability(reviewed, now + s * DAY_MS)).toBeCloseTo(0.9, 2);
    expect(getCardRetrievability(reviewed, now + s * 5 * DAY_MS)).toBeLessThan(0.7);
  });

  it("grows stability on recall and drops stability sharply on lapse", () => {
    const t0 = 1_700_000_000_000;
    const r1 = scheduleFsrsCard(baseCard, 2, t0);
    const r2 = scheduleFsrsCard(r1, 2, t0 + (r1.interval || 3) * DAY_MS);
    expect((r2.stability ?? 0)).toBeGreaterThan(r1.stability ?? 0);

    const lapsed = scheduleFsrsCard(r2, 0, t0 + 10 * DAY_MS);
    expect(lapsed.reps).toBe(0);
    expect(lapsed.lapses).toBe(1);
    expect((lapsed.stability ?? 99)).toBeLessThan(r2.stability ?? 0);
  });
});
