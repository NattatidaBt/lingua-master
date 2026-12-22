import type { SrsCard, SrsRating } from "@/types/linguamaster";

const DAY_MS = 24 * 60 * 60 * 1000;
const FIVE_MIN_MS = 5 * 60 * 1000;

/**
 * Pure SM-2 spaced repetition scheduler.
 * rating: 0 = Again, 1 = Hard, 2 = Good, 3 = Easy
 */
export function scheduleSrsCard(card: SrsCard, rating: SrsRating, now: number = Date.now()): SrsCard {
  let { reps, interval, ease, lapses } = card;

  if (rating === 0) {
    reps = 0;
    interval = 0;
    lapses += 1;
    ease = Math.max(1.3, Number((ease - 0.2).toFixed(2)));
    return { ...card, reps, interval, ease, lapses, due: now + FIVE_MIN_MS };
  }

  if (rating === 1) {
    reps = Math.max(1, reps);
    interval = interval <= 1 ? 1 : Math.round(interval * 1.2);
    ease = Math.max(1.3, Number((ease - 0.15).toFixed(2)));
  } else if (rating === 2) {
    reps += 1;
    if (reps === 1) interval = 1;
    else if (reps === 2) interval = 4;
    else interval = Math.round(interval * ease);
  } else {
    reps += 1;
    if (reps === 1) interval = 4;
    else interval = Math.round(Math.max(4, interval) * ease * 1.3);
    ease = Number((ease + 0.15).toFixed(2));
  }

  return {
    ...card,
    reps,
    interval,
    ease,
    lapses,
    due: now + interval * DAY_MS,
  };
}

export function isCardDue(card: SrsCard, now: number = Date.now()): boolean {
  return card.due <= now;
}

export function isCardMastered(card: SrsCard): boolean {
  return card.reps >= 2;
}

export const STARTER_CARDS: SrsCard[] = [
  {
    id: "zh-hsk1-1",
    lang: "zh",
    word: "你好",
    phonetic: "nǐ hǎo",
    meaningTh: "สวัสดี",
    meaningEn: "hello; hi",
    example: "你好！很高兴认识你。",
    exampleTh: "สวัสดี! ยินดีที่ได้รู้จักคุณ",
    level: "HSK 1",
    category: "พื้นฐาน",
    reps: 0,
    interval: 0,
    ease: 2.5,
    lapses: 0,
    due: 0,
  },
  {
    id: "zh-hsk1-2",
    lang: "zh",
    word: "不是",
    phonetic: "bù shi",
    meaningTh: "ไม่ใช่",
    meaningEn: "is not; no",
    example: "我不是学生，我是老师。",
    exampleTh: "ฉันไม่ใช่นักเรียน ฉันเป็นครู",
    level: "HSK 1",
    category: "พื้นฐาน",
    reps: 0,
    interval: 0,
    ease: 2.5,
    lapses: 0,
    due: 0,
  },
  {
    id: "zh-hsk2-1",
    lang: "zh",
    word: "准备",
    phonetic: "zhǔn bèi",
    meaningTh: "เตรียมตัว / เตรียมพร้อม",
    meaningEn: "to prepare; to get ready",
    example: "我正在准备明天的会议。",
    exampleTh: "ฉันกำลังเตรียมตัวสำหรับการประชุมพรุ่งนี้",
    level: "HSK 2",
    category: "สื่อสาร",
    reps: 0,
    interval: 0,
    ease: 2.5,
    lapses: 0,
    due: 0,
  },
  {
    id: "en-core-1",
    lang: "en",
    word: "quixotic",
    phonetic: "/kwɪkˈsɑːtɪk/",
    meaningTh: "เพ้อฝัน / อุดมคติจัดจนไม่ตรงความเป็นจริง",
    meaningEn: "exceedingly idealistic; unrealistic and impractical",
    example: "His quixotic plan made everyone smile.",
    exampleTh: "แผนที่เพ้อฝันของเขาทำให้ทุกคนยิ้มออกมา",
    level: "C1",
    category: "Vocabulary",
    reps: 0,
    interval: 0,
    ease: 2.5,
    lapses: 0,
    due: 0,
  },
  {
    id: "en-core-2",
    lang: "en",
    word: "resilient",
    phonetic: "/rɪˈzɪljənt/",
    meaningTh: "ยืดหยุ่น ฟื้นตัวเร็วจากอุปสรรค",
    meaningEn: "able to recover quickly from difficulties",
    example: "Learners who practice daily become resilient speakers.",
    exampleTh: "ผู้เรียนที่ฝึกทุกวันจะสื่อสารได้อย่างมั่นคง",
    level: "B2",
    category: "Communication",
    reps: 0,
    interval: 0,
    ease: 2.5,
    lapses: 0,
    due: 0,
  },
];
