import { describe, expect, it } from "vitest";
import {
  buildBossChallenge,
  checkSpelling,
  HERO_POOL,
  normalizeSpelling,
  SPELLING_POOL,
} from "@/lib/arcade-games";

describe("Arcade Games & Boss Stage", () => {
  it("normalizes tone marks and spaces when checking spelling / pinyin", () => {
    expect(normalizeSpelling("Nǐ Hǎo!")).toBe("nihao");
    expect(checkSpelling("  Schedule ", SPELLING_POOL.en[0])).toBe(true);
    expect(checkSpelling("nǐ hǎo", SPELLING_POOL.zh[0])).toBe(true);
    expect(checkSpelling("wrong", SPELLING_POOL.en[0])).toBe(false);
  });

  it("provides valid Tone/Stress Hero choices for every item", () => {
    for (const lang of ["en", "zh"] as const) {
      expect(HERO_POOL[lang].length).toBeGreaterThanOrEqual(8);
      for (const item of HERO_POOL[lang]) {
        expect(item.choices.some((c) => c.value === item.answer)).toBe(true);
      }
    }
  });

  it("builds a 6-round mixed Boss Challenge for both EN and ZH", () => {
    for (const lang of ["en", "zh"] as const) {
      const rounds = buildBossChallenge(lang);
      expect(rounds).toHaveLength(6);
      expect(rounds.filter((r) => r.kind === "hero")).toHaveLength(2);
      expect(rounds.filter((r) => r.kind === "spelling")).toHaveLength(2);
      expect(rounds.filter((r) => r.kind === "speed")).toHaveLength(2);
    }
  });
});
