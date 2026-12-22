import { describe, expect, it } from "vitest";
import { isCardDue, isCardMastered, scheduleSrsCard, STARTER_CARDS } from "@/lib/srs";

describe("SM-2 Spaced Repetition Scheduler", () => {
  const baseCard = { ...STARTER_CARDS[0], reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 };
  const NOW = 1_700_000_000_000;

  it("resets reps and increments lapses on Again (0)", () => {
    const afterGood = scheduleSrsCard(baseCard, 2, NOW);
    const lapsed = scheduleSrsCard(afterGood, 0, NOW);
    expect(lapsed.reps).toBe(0);
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.due).toBeGreaterThan(NOW);
    expect(lapsed.ease).toBeLessThan(afterGood.ease);
  });

  it("expands interval progressively on Good (2)", () => {
    const r1 = scheduleSrsCard(baseCard, 2, NOW);
    expect(r1.reps).toBe(1);
    expect(r1.interval).toBe(1);
    expect(isCardMastered(r1)).toBe(false);

    const r2 = scheduleSrsCard(r1, 2, NOW);
    expect(r2.reps).toBe(2);
    expect(r2.interval).toBe(4);
    expect(isCardMastered(r2)).toBe(true);
    expect(isCardDue(r2, NOW)).toBe(false);
  });

  it("increases ease factor on Easy (3)", () => {
    const r1 = scheduleSrsCard(baseCard, 3, NOW);
    expect(r1.ease).toBeGreaterThan(2.5);
    expect(r1.interval).toBe(4);
  });
});
