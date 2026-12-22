import { describe, expect, it } from "vitest";
import { computeComprehensibility, getWordFamiliarity } from "@/lib/familiarity";
import { STARTER_CARDS } from "@/lib/srs";

describe("LingQ-Style Familiarity Engine", () => {
  const srs = [
    { ...STARTER_CARDS[0], lang: "en" as const, word: "learn", reps: 3 },
    { ...STARTER_CARDS[0], lang: "en" as const, word: "focus", reps: 1 },
  ];
  const seen = new Set(["daily"]);
  const known = new Set(["practice"]);

  it("classifies words across 4 familiarity tiers", () => {
    expect(getWordFamiliarity("Learn", "en", srs, seen, known)).toBe("known");
    expect(getWordFamiliarity("practice", "en", srs, seen, known)).toBe("known");
    expect(getWordFamiliarity("focus", "en", srs, seen, known)).toBe("learning");
    expect(getWordFamiliarity("daily", "en", srs, seen, known)).toBe("seen");
    expect(getWordFamiliarity("fluency", "en", srs, seen, known)).toBe("new");
  });

  it("computes accurate comprehensibility percentage ignoring punctuation tokens", () => {
    const tokens = [
      { t: "Learn", info: { word: "learn", source: "DB" } },
      { t: " ", info: null },
      { t: "focus", info: { word: "focus", source: "DB" } },
      { t: " ", info: null },
      { t: "daily", info: { word: "daily", source: "DB" } },
      { t: " ", info: null },
      { t: "fluency", info: { word: "fluency", source: "DB" } },
    ];
    const stats = computeComprehensibility(tokens, "en", srs, seen, known);
    expect(stats.totalContentTokens).toBe(4);
    expect(stats.knownCount).toBe(1);
    expect(stats.learningCount).toBe(1);
    expect(stats.seenCount).toBe(1);
    expect(stats.newCount).toBe(1);
    expect(stats.comprehensionPct).toBe(50);
    expect(stats.knownOnlyPct).toBe(25);
  });
});
