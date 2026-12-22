import { describe, expect, it } from "vitest";
import { DEFAULT_ELO, eloToBand, expectedScore, updateElo } from "@/lib/elo";

describe("Adaptive Elo Difficulty Engine", () => {
  it("computes 0.5 expected score for equal ratings", () => {
    expect(expectedScore(1000, 1000)).toBeCloseTo(0.5, 4);
    expect(expectedScore(1200, 1000)).toBeGreaterThan(0.7);
  });

  it("raises learner Elo and lowers item difficulty on success, and vice versa on miss", () => {
    const win = updateElo(DEFAULT_ELO, DEFAULT_ELO, true);
    expect(win.learner).toBeGreaterThan(DEFAULT_ELO);
    expect(win.item).toBeLessThan(DEFAULT_ELO);

    const loss = updateElo(DEFAULT_ELO, DEFAULT_ELO, false);
    expect(loss.learner).toBeLessThan(DEFAULT_ELO);
    expect(loss.item).toBeGreaterThan(DEFAULT_ELO);
  });

  it("maps ratings to accurate HSK and CEFR bands", () => {
    expect(eloToBand("zh", 900)).toBe("HSK 1");
    expect(eloToBand("zh", 1150)).toBe("HSK 3");
    expect(eloToBand("en", 900)).toBe("CEFR A1");
    expect(eloToBand("en", 1300)).toBe("CEFR B2");
  });
});
