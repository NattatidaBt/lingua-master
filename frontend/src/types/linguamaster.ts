export type Lang = "en" | "zh";

export interface HealthStats {
  users: number;
  customVocab: number;
  examResults: number;
  dictionaryZh: number;
  dictionaryEn: number;
  sentencesZh: number;
  sentencesEn: number;
}

export interface HealthResponse {
  ok: boolean;
  backend: string;
  database: string;
  stats: HealthStats;
}

export interface ExampleSentence {
  text: string;
  translation: string;
  source: string;
}

export interface DictionaryEntry {
  id?: number;
  lang?: Lang;
  word: string;
  trad?: string;
  phonetic: string;
  phonetic_raw?: string;
  pos?: string;
  level?: string;
  meaning: string;
  meaning_full?: string;
  meaning_th?: string;
  is_archaic?: boolean;
  source: string;
  examples?: ExampleSentence[];
}

export interface DictionarySearchResponse {
  ok: boolean;
  lang: Lang;
  query: string;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  items: DictionaryEntry[];
}

export interface HanziComponent {
  char: string;
  pinyin: string;
  def: string;
}

export interface HanziRelated {
  char: string;
  pinyin: string;
  meaning: string;
}

export interface HanziDecomposition {
  char: string;
  definition: string;
  pinyin: string;
  radical: string;
  radical_def: string;
  radical_pinyin: string;
  decomposition: string;
  etym_type: string;
  etym_hint: string;
  etym_phonetic: string;
  etym_semantic: string;
  components: HanziComponent[];
  related: HanziRelated[];
}

export interface WordDetailResponse {
  ok: boolean;
  lang: Lang;
  word: string;
  entry: DictionaryEntry | null;
  alternates: DictionaryEntry[];
  examples: ExampleSentence[];
  decomp: HanziDecomposition[];
}

export interface WordOfDayResponse {
  ok: boolean;
  date: string;
  lang: Lang;
  item: DictionaryEntry;
}

export interface MinimalPairItem {
  a: string;
  ipaA: string;
  thA: string;
  b: string;
  ipaB: string;
  thB: string;
  tip: string;
}

export interface MinimalPairGroup {
  id: string;
  label: string;
  desc: string;
  pairs: MinimalPairItem[];
}

export interface SrsCard {
  id: string;
  lang: Lang;
  word: string;
  phonetic: string;
  meaningTh: string;
  meaningEn?: string;
  example?: string;
  exampleTh?: string;
  level?: string;
  category?: string;
  // SM-2 scheduling
  reps: number;
  interval: number; // days
  ease: number;
  lapses: number;
  due: number; // epoch ms
  /** FSRS memory stability in days (time until retrievability drops to 90%). */
  stability?: number;
  /** FSRS item difficulty on a 1.0 (easy) to 10.0 (hard) scale. */
  difficulty?: number;
  /** Timestamp (ms) of the most recent review. */
  lastReview?: number;
}

export interface RadicalSummary {
  char: string;
  nameTh: string;
  descTh: string;
  count: number;
  samples: string[];
}

export interface RadicalCharItem {
  char: string;
  pinyin: string;
  meaningTh: string;
  meaningEn: string;
  decomposition: string;
  etymHint: string;
}

export interface RadicalsResponse {
  ok: boolean;
  radicals?: RadicalSummary[];
  radical?: { char: string; nameTh: string; descTh: string };
  chars?: RadicalCharItem[];
}

export interface LookupToken {
  t: string;
  info: DictionaryEntry | null;
}

export interface LookupTextResponse {
  ok: boolean;
  lang: Lang;
  tokens: LookupToken[];
}

export type SrsRating = 0 | 1 | 2 | 3; // 0=Again, 1=Hard, 2=Good, 3=Easy
