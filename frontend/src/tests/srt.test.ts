import { describe, expect, it } from "vitest";
import { DEMO_SRT_EN, DEMO_SRT_ZH, parseSubtitles } from "@/lib/srt";

describe("SRT / VTT Subtitle Parser", () => {
  it("parses SubRip (.srt) cues with accurate timestamps", () => {
    const cues = parseSubtitles(DEMO_SRT_EN);
    expect(cues).toHaveLength(4);
    expect(cues[0].startSec).toBeCloseTo(1.0);
    expect(cues[0].endSec).toBeCloseTo(4.2);
    expect(cues[0].timestamp).toBe("00:01 – 00:04");
    expect(cues[0].text).toContain("Learning a language");
  });

  it("parses Chinese subtitles and strips inline HTML tags", () => {
    const vtt = `WEBVTT\n\n00:00:02.500 --> 00:00:05.000 align:center\n<i>你好</i> <b>世界</b>\n\n00:01:05.000 --> 00:01:09.000\n今天天气很好`;
    const cues = parseSubtitles(vtt);
    expect(cues).toHaveLength(2);
    expect(cues[0].text).toBe("你好 世界");
    expect(cues[1].timestamp).toBe("01:05 – 01:09");
  });

  it("handles empty or malformed subtitle text gracefully", () => {
    expect(parseSubtitles("")).toEqual([]);
    expect(parseSubtitles("random text without timestamps")).toEqual([]);
    expect(parseSubtitles(DEMO_SRT_ZH)).toHaveLength(4);
  });
});
