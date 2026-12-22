import { describe, expect, it } from "vitest";
import {
  analyzeZhSandhi,
  arpabetToIpa,
  detectTone,
  getTrickyEnNotes,
  isArpabet,
  syllabifyArpabet,
} from "@/lib/phonetics";

describe("ARPAbet -> American IPA", () => {
  it("converts multi-syllable words with accurate Maximal Onset stress placement", () => {
    expect(arpabetToIpa("K W IH0 K S AA1 T IH0 K")).toBe("/kwɪkˈsɑːtɪk/");
    expect(arpabetToIpa("HH AH0 L OW1")).toBe("/həˈloʊ/");
    expect(arpabetToIpa("B AH1 T ER0")).toBe("/ˈbʌtɚ/");
    expect(arpabetToIpa("B AH0 N AE1 N AH0")).toBe("/bəˈnænə/");
    expect(arpabetToIpa("N EH1 S AH0 S EH2 R IY0")).toBe("/ˈnɛsəˌsɛriː/");
  });

  it("omits primary stress mark on single-syllable words", () => {
    expect(arpabetToIpa("TH AO1 T")).toBe("/θɔːt/");
    expect(arpabetToIpa("TH R UW1")).toBe("/θruː/");
    expect(arpabetToIpa("JH AH1 JH")).toBe("/dʒʌdʒ/");
  });

  it("preserves already-formatted IPA strings", () => {
    expect(isArpabet("/kwɪkˈsɑːtɪk/")).toBe(false);
    expect(arpabetToIpa("/kwɪkˈsɑːtɪk/")).toBe("/kwɪkˈsɑːtɪk/");
  });

  it("syllabifies quixotic into 3 syllables with middle primary stress", () => {
    const sylls = syllabifyArpabet("K W IH0 K S AA1 T IH0 K");
    expect(sylls.map((s) => `${s.ipa}:${s.stress}`)).toEqual(["kwɪk:0", "sɑː:1", "tɪk:0"]);
  });

  it("flags phonemes absent from Central Thai", () => {
    const notes = getTrickyEnNotes("TH AO1 T");
    expect(notes.map((n) => n.sym)).toContain("/θ/");
    expect(getTrickyEnNotes("K AE1 T")).toEqual([]);
  });
});

describe("Mandarin Tone Detection & Sandhi Coach", () => {
  it("detects tones 1-5 accurately", () => {
    expect(detectTone("mā")).toBe(1);
    expect(detectTone("má")).toBe(2);
    expect(detectTone("mǎ")).toBe(3);
    expect(detectTone("mà")).toBe(4);
    expect(detectTone("ma")).toBe(5);
  });

  it("applies 3rd + 3rd tone sandhi", () => {
    const res = analyzeZhSandhi("你好", "nǐ hǎo");
    expect(res).not.toBeNull();
    expect(res?.spokenPlain).toBe("ní hǎo");
    expect(analyzeZhSandhi("很好", "hěn hǎo")?.spokenPlain).toBe("hén hǎo");
  });

  it("applies 不 (bù -> bú) sandhi before 4th tone and lexicalized 不是 (bú shi)", () => {
    expect(analyzeZhSandhi("不是", "bù shì")?.spokenPlain).toBe("bú shì");
    expect(analyzeZhSandhi("不是", "bù shi")?.spokenPlain).toBe("bú shi");
    expect(analyzeZhSandhi("不会", "bù huì")?.spokenPlain).toBe("bú huì");
  });

  it("applies 一 (yī -> yí / yì) tone sandhi", () => {
    expect(analyzeZhSandhi("一定", "yī dìng")?.spokenPlain).toBe("yí dìng");
    expect(analyzeZhSandhi("一天", "yī tiān")?.spokenPlain).toBe("yì tiān");
    expect(analyzeZhSandhi("一起", "yī qǐ")?.spokenPlain).toBe("yì qǐ");
  });

  it("avoids false positives when no sandhi applies", () => {
    expect(analyzeZhSandhi("谢谢", "xiè xie")).toBeNull();
    expect(analyzeZhSandhi("朋友", "péng you")).toBeNull();
  });
});
