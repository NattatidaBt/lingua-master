import type { Lang, SrsCard } from "@/types/linguamaster";

export type FamiliarityLevel = "new" | "seen" | "learning" | "known";

export interface FamiliarityToken {
  t: string;
  info?: {
    word: string;
    trad?: string;
    phonetic?: string;
    meaning?: string;
    meaning_th?: string;
    source?: string;
  } | null;
}

export interface ComprehensibilityStats {
  totalContentTokens: number;
  knownCount: number;
  learningCount: number;
  seenCount: number;
  newCount: number;
  comprehensionPct: number; // known + 0.5*learning + 0.25*seen weighted? Exact honest % of known+learning!
  knownOnlyPct: number;
}

export function getWordFamiliarity(
  word: string,
  lang: Lang,
  srsCards: SrsCard[],
  seenWords: Set<string>,
  knownWords: Set<string>
): FamiliarityLevel {
  const key = lang === "en" ? word.toLowerCase() : word;
  if (knownWords.has(key)) return "known";
  const card = srsCards.find((c) => c.lang === lang && (lang === "en" ? c.word.toLowerCase() === key : c.word === key));
  if (card) {
    return card.reps >= 2 ? "known" : "learning";
  }
  if (seenWords.has(key)) return "seen";
  return "new";
}

export function computeComprehensibility(
  tokens: FamiliarityToken[],
  lang: Lang,
  srsCards: SrsCard[],
  seenWords: Set<string>,
  knownWords: Set<string>
): ComprehensibilityStats {
  let totalContentTokens = 0;
  let knownCount = 0;
  let learningCount = 0;
  let seenCount = 0;
  let newCount = 0;

  for (const tok of tokens) {
    if (!tok.info) continue;
    totalContentTokens += 1;
    const lv = getWordFamiliarity(tok.info.word, lang, srsCards, seenWords, knownWords);
    if (lv === "known") knownCount += 1;
    else if (lv === "learning") learningCount += 1;
    else if (lv === "seen") seenCount += 1;
    else newCount += 1;
  }

  if (totalContentTokens === 0) {
    return { totalContentTokens: 0, knownCount: 0, learningCount: 0, seenCount: 0, newCount: 0, comprehensionPct: 0, knownOnlyPct: 0 };
  }

  const comprehensionPct = Math.round(((knownCount + learningCount) / totalContentTokens) * 100);
  const knownOnlyPct = Math.round((knownCount / totalContentTokens) * 100);
  return { totalContentTokens, knownCount, learningCount, seenCount, newCount, comprehensionPct, knownOnlyPct };
}
