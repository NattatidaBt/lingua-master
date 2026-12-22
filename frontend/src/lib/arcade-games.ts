import type { Lang } from "@/types/linguamaster";

export type ArcadeMode = "match" | "hero" | "spelling" | "speed" | "boss";

export interface HeroItem {
  word: string;
  phonetic: string;
  meaningTh: string;
  /** For zh: tone number 1..4. For en: 1-based primary stressed syllable index (1..3). */
  answer: number;
  choices: { value: number; label: string }[];
  tip: string;
}

export interface SpellingItem {
  word: string;
  /** Target string the learner types (lowercase EN word or tone-free ZH pinyin). */
  answer: string;
  displayPhonetic: string;
  meaningTh: string;
  level: string;
}

export interface SpeedItem {
  text: string;
  correctTh: string;
  distractorsTh: string[];
  level: string;
}

export interface BossRound {
  kind: "hero" | "spelling" | "speed";
  hero?: HeroItem;
  spelling?: SpellingItem;
  speed?: SpeedItem;
}

const ZH_TONE_CHOICES = [
  { value: 1, label: "เสียง 1 (สูงเรียบ ā)" },
  { value: 2, label: "เสียง 2 (ไต่ขึ้น á)" },
  { value: 3, label: "เสียง 3 (ลง–ขึ้น ǎ)" },
  { value: 4, label: "เสียง 4 (ตกสั้น à)" },
];

const EN_STRESS_CHOICES = [
  { value: 1, label: "เน้นพยางค์ที่ 1" },
  { value: 2, label: "เน้นพยางค์ที่ 2" },
  { value: 3, label: "เน้นพยางค์ที่ 3" },
];

export const HERO_POOL: Record<Lang, HeroItem[]> = {
  zh: [
    { word: "妈", phonetic: "mā", meaningTh: "แม่", answer: 1, choices: ZH_TONE_CHOICES, tip: "เสียง 1 สูงเรียบสม่ำเสมอ (55)" },
    { word: "麻", phonetic: "má", meaningTh: "ป่าน / ชา", answer: 2, choices: ZH_TONE_CHOICES, tip: "เสียง 2 ไต่ขึ้นเหมือนเสียงถาม (35)" },
    { word: "马", phonetic: "mǎ", meaningTh: "ม้า", answer: 3, choices: ZH_TONE_CHOICES, tip: "เสียง 3 ลงต่ำแล้วตวัดขึ้น (214)" },
    { word: "骂", phonetic: "mà", meaningTh: "ด่า", answer: 4, choices: ZH_TONE_CHOICES, tip: "เสียง 4 ตกเร็วและหนักแน่น (51)" },
    { word: "书", phonetic: "shū", meaningTh: "หนังสือ", answer: 1, choices: ZH_TONE_CHOICES, tip: "เสียง 1 สูงเรียบ shū" },
    { word: "茶", phonetic: "chá", meaningTh: "ชา", answer: 2, choices: ZH_TONE_CHOICES, tip: "เสียง 2 ไต่ขึ้น chá" },
    { word: "水", phonetic: "shuǐ", meaningTh: "น้ำ", answer: 3, choices: ZH_TONE_CHOICES, tip: "เสียง 3 ลง–ขึ้น shuǐ" },
    { word: "热", phonetic: "rè", meaningTh: "ร้อน", answer: 4, choices: ZH_TONE_CHOICES, tip: "เสียง 4 ตกสั้น rè" },
    { word: "天", phonetic: "tiān", meaningTh: "วัน / ท้องฟ้า", answer: 1, choices: ZH_TONE_CHOICES, tip: "เสียง 1 สูงเรียบ tiān" },
    { word: "人", phonetic: "rén", meaningTh: "คน", answer: 2, choices: ZH_TONE_CHOICES, tip: "เสียง 2 ไต่ขึ้น rén" },
    { word: "好", phonetic: "hǎo", meaningTh: "ดี", answer: 3, choices: ZH_TONE_CHOICES, tip: "เสียง 3 ลง–ขึ้น hǎo" },
    { word: "大", phonetic: "dà", meaningTh: "ใหญ่", answer: 4, choices: ZH_TONE_CHOICES, tip: "เสียง 4 ตกสั้น dà" },
  ],
  en: [
    { word: "schedule", phonetic: "/ˈskɛdʒ.uːl/", meaningTh: "ตารางเวลา", answer: 1, choices: EN_STRESS_CHOICES.slice(0, 2), tip: "เน้นพยางค์แรก SKE-dule" },
    { word: "hotel", phonetic: "/hoʊˈtɛl/", meaningTh: "โรงแรม", answer: 2, choices: EN_STRESS_CHOICES.slice(0, 2), tip: "เน้นพยางค์ที่ 2 ho-TEL (ไม่ใช่ HO-tel)" },
    { word: "confirm", phonetic: "/kənˈfɝːm/", meaningTh: "ยืนยัน", answer: 2, choices: EN_STRESS_CHOICES.slice(0, 2), tip: "เน้นพยางค์ที่ 2 con-FIRM" },
    { word: "recommend", phonetic: "/ˌrɛk.əˈmɛnd/", meaningTh: "แนะนำ", answer: 3, choices: EN_STRESS_CHOICES, tip: "เน้นพยางค์ที่ 3 rec-om-MEND" },
    { word: "accurate", phonetic: "/ˈæk.jə.rət/", meaningTh: "แม่นยำ", answer: 1, choices: EN_STRESS_CHOICES, tip: "เน้นพยางค์แรก AC-cu-rate" },
    { word: "available", phonetic: "/əˈveɪ.lə.bəl/", meaningTh: "ว่าง / พร้อมใช้", answer: 2, choices: EN_STRESS_CHOICES, tip: "เน้นพยางค์ที่ 2 a-VAIL-a-ble" },
    { word: "engineer", phonetic: "/ˌɛn.dʒəˈnɪr/", meaningTh: "วิศวกร", answer: 3, choices: EN_STRESS_CHOICES, tip: "เน้นพยางค์ที่ 3 en-gi-NEER" },
    { word: "develop", phonetic: "/dɪˈvɛl.əp/", meaningTh: "พัฒนา", answer: 2, choices: EN_STRESS_CHOICES, tip: "เน้นพยางค์ที่ 2 de-VEL-op" },
    { word: "coffee", phonetic: "/ˈkɔː.fi/", meaningTh: "กาแฟ", answer: 1, choices: EN_STRESS_CHOICES.slice(0, 2), tip: "เน้นพยางค์แรก COF-fee" },
    { word: "improve", phonetic: "/ɪmˈpruːv/", meaningTh: "ปรับปรุง / พัฒนา", answer: 2, choices: EN_STRESS_CHOICES.slice(0, 2), tip: "เน้นพยางค์ที่ 2 im-PROVE" },
  ],
};

export const SPELLING_POOL: Record<Lang, SpellingItem[]> = {
  en: [
    { word: "schedule", answer: "schedule", displayPhonetic: "/ˈskɛdʒuːl/", meaningTh: "ตารางเวลา", level: "A2" },
    { word: "recommend", answer: "recommend", displayPhonetic: "/ˌrɛkəˈmɛnd/", meaningTh: "แนะนำ", level: "B1" },
    { word: "available", answer: "available", displayPhonetic: "/əˈveɪləbəl/", meaningTh: "ว่าง / พร้อมใช้งาน", level: "A2" },
    { word: "confirm", answer: "confirm", displayPhonetic: "/kənˈfɝːm/", meaningTh: "ยืนยัน", level: "B1" },
    { word: "accurate", answer: "accurate", displayPhonetic: "/ˈækjərət/", meaningTh: "แม่นยำ", level: "B1" },
    { word: "postpone", answer: "postpone", displayPhonetic: "/poʊstˈpoʊn/", meaningTh: "เลื่อนออกไป", level: "B1" },
    { word: "convenient", answer: "convenient", displayPhonetic: "/kənˈviːnjənt/", meaningTh: "สะดวกสบาย", level: "B1" },
    { word: "consistent", answer: "consistent", displayPhonetic: "/kənˈsɪstənt/", meaningTh: "สม่ำเสมอ", level: "B2" },
    { word: "feedback", answer: "feedback", displayPhonetic: "/ˈfiːdbæk/", meaningTh: "ข้อเสนอแนะ", level: "B1" },
    { word: "improve", answer: "improve", displayPhonetic: "/ɪmˈpruːv/", meaningTh: "พัฒนาให้ดีขึ้น", level: "A2" },
  ],
  zh: [
    { word: "你好", answer: "nihao", displayPhonetic: "nǐ hǎo", meaningTh: "สวัสดี", level: "HSK 1" },
    { word: "谢谢", answer: "xiexie", displayPhonetic: "xiè xie", meaningTh: "ขอบคุณ", level: "HSK 1" },
    { word: "学习", answer: "xuexi", displayPhonetic: "xué xí", meaningTh: "เรียนรู้ / ศึกษา", level: "HSK 1" },
    { word: "朋友", answer: "pengyou", displayPhonetic: "péng you", meaningTh: "เพื่อน", level: "HSK 1" },
    { word: "请问", answer: "qingwen", displayPhonetic: "qǐng wèn", meaningTh: "ขอถามหน่อย", level: "HSK 1" },
    { word: "准备", answer: "zhunbei", displayPhonetic: "zhǔn bèi", meaningTh: "เตรียมตัว", level: "HSK 2" },
    { word: "方便", answer: "fangbian", displayPhonetic: "fāng biàn", meaningTh: "สะดวก", level: "HSK 2" },
    { word: "明白", answer: "mingbai", displayPhonetic: "míng bai", meaningTh: "เข้าใจชัดเจน", level: "HSK 2" },
    { word: "习惯", answer: "xiguan", displayPhonetic: "xí guàn", meaningTh: "เคยชิน / นิสัย", level: "HSK 3" },
    { word: "坚持", answer: "jianchi", displayPhonetic: "jiān chí", meaningTh: "ทำต่อเนื่องไม่ท้อ", level: "HSK 4" },
  ],
};

export const SPEED_POOL: Record<Lang, SpeedItem[]> = {
  en: [
    {
      text: "Could I get an iced latte, less sweet please?",
      correctTh: "ขอลาเต้เย็นหวานน้อยแก้วหนึ่งครับ/ค่ะ",
      distractorsTh: ["ขอเช็กอินโรงแรมสองคืนครับ", "สถานีรถไฟใต้ดินอยู่ทางไหนครับ", "พรุ่งนี้ประชุมเวลาสิบโมงเช้า"],
      level: "A2",
    },
    {
      text: "Let's postpone the meeting until Thursday afternoon.",
      correctTh: "ขอเลื่อนการประชุมไปเป็นบ่ายวันพฤหัสบดีนะ",
      distractorsTh: ["ช่วยแนะนำร้านอาหารแถวนี้หน่อย", "ฉันทำงานที่นี่มาสามปีแล้ว", "อากาศวันนี้ร้อนกว่าเมื่อวานมาก"],
      level: "B1",
    },
    {
      text: "Please keep your passport ready for security.",
      correctTh: "กรุณาเตรียมพาสปอร์ตให้พร้อมสำหรับจุดตรวจความปลอดภัย",
      distractorsTh: ["ฉันจองห้องชั้นสูงไว้สองคืน", "กาแฟร้านนี้อร่อยและเงียบมาก", "เรามีเวลาเหลืออีกสิบห้านาที"],
      level: "B1",
    },
    {
      text: "Consistency beats intensity when learning a language.",
      correctTh: "ความสม่ำเสมอชนะการโหมเรียนหนักเวลาฝึกภาษา",
      distractorsTh: ["การเดินทางด้วยรถไฟสะดวกกว่าขับรถ", "ทีมของเราทำงานเสร็จก่อนกำหนด", "ฉันเพิ่งส่งรายงานให้ผู้จัดการแล้ว"],
      level: "B2",
    },
    {
      text: "Are you available for a quick call after lunch?",
      correctTh: "หลังอาหารกลางวันคุณสะดวกคุยสั้นๆ ไหม",
      distractorsTh: ["วันนี้ฉันอยากพักผ่อนอยู่บ้าน", "ขอบคุณสำหรับข้อเสนอแนะดีๆ นะ", "ช่วยพูดช้าลงอีกนิดได้ไหม"],
      level: "A2",
    },
  ],
  zh: [
    {
      text: "请问，最近的地铁站在哪里？",
      correctTh: "ขอโทษครับ สถานีรถไฟใต้ดินที่ใกล้ที่สุดอยู่ที่ไหน?",
      distractorsTh: ["ขอลาเต้เย็นหวานน้อยหนึ่งแก้วครับ", "วันนี้อากาศร้อนกว่าเมื่อวานมาก", "ฉันเรียนภาษาจีนมาหนึ่งปีแล้ว"],
      level: "HSK 1",
    },
    {
      text: "我要一杯冰美式咖啡，不要加糖。",
      correctTh: "ขออเมริกาโน่เย็นหนึ่งแก้ว ไม่ใส่น้ำตาลครับ",
      distractorsTh: ["เสื้อตัวนี้ราคาเท่าไร ลองใส่ได้ไหม", "เดินตรงไปแล้วเลี้ยวขวาห้านาทีถึง", "พรุ่งนี้เช้าเรามีประชุมทีม"],
      level: "HSK 2",
    },
    {
      text: "今天比昨天热得多。",
      correctTh: "วันนี้อากาศร้อนกว่าเมื่อวานมาก",
      distractorsTh: ["ฉันนั่งรถไฟใต้ดินมาทำงาน", "ถึงแม้จะเหนื่อยแต่ก็มีความสุข", "กรุณาวางหนังสือไว้บนโต๊ะ"],
      level: "HSK 2",
    },
    {
      text: "虽然汉字有点儿难，但是非常有意思。",
      correctTh: "ถึงแม้อักษรจีนจะยากนิดหน่อย แต่น่าสนใจมาก",
      distractorsTh: ["วันเสาร์นี้คุณว่างไปกินข้าวไหม", "ฉันชินกับการตื่นเจ็ดโมงเช้าแล้ว", "ช่วยพูดช้าลงหน่อยได้ไหมครับ"],
      level: "HSK 3",
    },
    {
      text: "每天坚持十分钟就会慢慢进步。",
      correctTh: "ทำต่อเนื่องวันละสิบนาทีก็จะค่อยๆ พัฒนาขึ้น",
      distractorsTh: ["ฉันเพิ่งดูหนังจบไปหนึ่งเรื่อง", "ขอบคุณสำหรับความช่วยเหลือมากครับ", "ไม่ทราบว่าลดราคาได้อีกไหม"],
      level: "HSK 3",
    },
  ],
};

export function normalizeSpelling(raw: string): string {
  return (raw || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

export function checkSpelling(input: string, item: SpellingItem): boolean {
  return normalizeSpelling(input) === normalizeSpelling(item.answer);
}

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Builds a 6-round mixed Boss Challenge: 2 Hero + 2 Spelling + 2 Speed Listening. */
export function buildBossChallenge(lang: Lang): BossRound[] {
  const heroes = shuffleArray(HERO_POOL[lang]).slice(0, 2);
  const spellings = shuffleArray(SPELLING_POOL[lang]).slice(0, 2);
  const speeds = shuffleArray(SPEED_POOL[lang]).slice(0, 2);
  return [
    { kind: "hero", hero: heroes[0] },
    { kind: "speed", speed: speeds[0] },
    { kind: "spelling", spelling: spellings[0] },
    { kind: "hero", hero: heroes[1] },
    { kind: "spelling", spelling: spellings[1] },
    { kind: "speed", speed: speeds[1] },
  ];
}
