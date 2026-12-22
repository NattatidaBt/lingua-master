import { describe, expect, it } from "vitest";
import {
  buildDemoLearnerContour,
  buildReferenceContour,
  compareToneContours,
  detectPitchHz,
  medianSmooth,
  normalizeToChaoScale,
} from "@/lib/pitch";

describe("Autocorrelation F0 Pitch & Tone Contour Engine", () => {
  it("accurately detects a synthetic 220 Hz sine wave (A3)", () => {
    const sr = 44100;
    const len = 2048;
    const buf = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      buf[i] = 0.5 * Math.sin((2 * Math.PI * 220 * i) / sr);
    }
    const hz = detectPitchHz(buf, sr);
    expect(hz).not.toBeNull();
    expect(hz!).toBeGreaterThan(215);
    expect(hz!).toBeLessThan(225);
  });

  it("returns null on silence", () => {
    expect(detectPitchHz(new Float32Array(1024), 44100)).toBeNull();
  });

  it("removes isolated octave spikes with median smoothing", () => {
    expect(medianSmooth([200, 400, 202, 205])).toEqual([200, 202, 205, 205]);
  });

  it("normalizes Hz series onto Chao 1–5 tone scale", () => {
    const pts = normalizeToChaoScale([100, 150, 200]);
    expect(pts[0].toneLevel).toBeCloseTo(1, 1);
    expect(pts[pts.length - 1].toneLevel).toBeCloseTo(5, 1);
  });

  it("builds reference contours and scores identical contours at 100%", () => {
    const ref = buildReferenceContour([3, 3]); // 2-3 sandhi
    expect(ref.length).toBeGreaterThan(20);
    const same = compareToneContours(ref, ref);
    expect(same.score).toBe(100);

    const demo = buildDemoLearnerContour(ref);
    const cmp = compareToneContours(demo, ref);
    expect(cmp.score).toBeGreaterThan(70);
    expect(cmp.score).toBeLessThan(100);
  });
});
