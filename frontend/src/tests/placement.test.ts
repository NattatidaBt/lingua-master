import { describe, expect, it } from "vitest";
import { evaluatePlacement, PLACEMENT_QUESTIONS } from "@/lib/placement";

describe("Smart Placement Quiz Evaluator", () => {
  it("provides 6 calibrated questions for both EN and ZH", () => {
    expect(PLACEMENT_QUESTIONS.en).toHaveLength(6);
    expect(PLACEMENT_QUESTIONS.zh).toHaveLength(6);
  });

  it("assigns accurate CEFR bands for English scores", () => {
    expect(evaluatePlacement("en", "communication", 6, 6).level).toContain("B2+");
    expect(evaluatePlacement("en", "exam", 4, 6).level).toContain("B1");
    expect(evaluatePlacement("en", "daily", 2, 6).level).toContain("A2");
    expect(evaluatePlacement("en", "daily", 0, 6).level).toContain("A1");
  });

  it("assigns accurate HSK bands and recommends Hanzi Radicals for Chinese", () => {
    const high = evaluatePlacement("zh", "communication", 6, 6);
    expect(high.level).toContain("HSK 3–4");
    expect(high.recommendedRoutes.some((r) => r.href === "/radicals")).toBe(true);
    expect(evaluatePlacement("zh", "exam", 1, 6).level).toContain("HSK 1");
  });
});
