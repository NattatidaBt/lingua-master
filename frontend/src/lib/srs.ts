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

export const EXTRA_VOCAB_PACKS: Record<"en" | "zh", SrsCard[]> = {
  en: [
    { id: "en-pack-1", lang: "en", word: "schedule", phonetic: "/ˈskɛdʒuːl/", meaningTh: "ตารางเวลา / จัดตาราง", meaningEn: "a plan for carrying out a process or procedure", example: "Let's check our schedule before booking the trip.", exampleTh: "มาตรวจตารางเวลาก่อนจองทริปกันเถอะ", level: "A2", category: "Everyday", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "en-pack-2", lang: "en", word: "recommend", phonetic: "/ˌrɛkəˈmɛnd/", meaningTh: "แนะนำ", meaningEn: "to suggest something as good or suitable", example: "Could you recommend a quiet cafe nearby?", exampleTh: "ช่วยแนะนำคาเฟ่เงียบๆ แถวนี้หน่อยได้ไหม", level: "B1", category: "Everyday", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "en-pack-3", lang: "en", word: "available", phonetic: "/əˈveɪləbəl/", meaningTh: "ว่าง / พร้อมใช้งาน", meaningEn: "able to be used or obtained; free", example: "Are you available for a quick call at three?", exampleTh: "ตอนบ่ายสามคุณสะดวกคุยสั้นๆ ไหม", level: "A2", category: "Workplace", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "en-pack-4", lang: "en", word: "improve", phonetic: "/ɪmˈpruːv/", meaningTh: "พัฒนา / ทำให้ดีขึ้น", meaningEn: "to make or become better", example: "Reading aloud helps improve pronunciation.", exampleTh: "การอ่านออกเสียงช่วยพัฒนาการออกเสียงให้ดีขึ้น", level: "A2", category: "Study", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "en-pack-5", lang: "en", word: "confirm", phonetic: "/kənˈfɝːm/", meaningTh: "ยืนยัน", meaningEn: "to establish the truth or correctness of", example: "Please confirm your reservation by email.", exampleTh: "กรุณายืนยันการจองของคุณทางอีเมล", level: "B1", category: "Workplace", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "en-pack-6", lang: "en", word: "accurate", phonetic: "/ˈækjərət/", meaningTh: "แม่นยำ / ถูกต้อง", meaningEn: "correct in all details; exact", example: "This dictionary provides accurate IPA symbols.", exampleTh: "พจนานุกรมนี้ให้สัญลักษณ์ IPA ที่แม่นยำ", level: "B1", category: "Study", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "en-pack-7", lang: "en", word: "postpone", phonetic: "/poʊstˈpoʊn/", meaningTh: "เลื่อนออกไป", meaningEn: "to arrange for something to take place at a later time", example: "We had to postpone the launch until Friday.", exampleTh: "เราจำเป็นต้องเลื่อนวันเปิดตัวไปเป็นวันศุกร์", level: "B1", category: "Workplace", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "en-pack-8", lang: "en", word: "consistent", phonetic: "/kənˈsɪstənt/", meaningTh: "สม่ำเสมอ", meaningEn: "acting or done in the same way over time", example: "Consistent daily practice beats cramming.", exampleTh: "การฝึกอย่างสม่ำเสมอทุกวันดีกว่าการอัดอ่านทีเดียว", level: "B2", category: "Study", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "en-pack-9", lang: "en", word: "feedback", phonetic: "/ˈfiːdbæk/", meaningTh: "ข้อเสนอแนะ / ผลตอบรับ", meaningEn: "information about reactions to a product or performance", example: "Thank you for your constructive feedback.", exampleTh: "ขอบคุณสำหรับข้อเสนอแนะที่สร้างสรรค์ครับ", level: "B1", category: "Workplace", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "en-pack-10", lang: "en", word: "convenient", phonetic: "/kənˈviːnjənt/", meaningTh: "สะดวกสบาย", meaningEn: "fitting in well with a person's needs and plans", example: "Taking the subway is fast and convenient.", exampleTh: "การนั่งรถไฟใต้ดินทั้งเร็วและสะดวก", level: "B1", category: "Travel", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
  ],
  zh: [
    { id: "zh-pack-1", lang: "zh", word: "学习", phonetic: "xué xí", meaningTh: "เรียนรู้ / ศึกษา", meaningEn: "to learn; to study", example: "我每天学习二十分钟中文。", exampleTh: "ฉันเรียนภาษาจีนวันละ 20 นาที", level: "HSK 1", category: "พื้นฐาน", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "zh-pack-2", lang: "zh", word: "谢谢", phonetic: "xiè xie", meaningTh: "ขอบคุณ", meaningEn: "to thank; thanks", example: "非常谢谢你的帮助！", exampleTh: "ขอบคุณสำหรับความช่วยเหลือของคุณมากครับ!", level: "HSK 1", category: "พื้นฐาน", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "zh-pack-3", lang: "zh", word: "请问", phonetic: "qǐng wèn", meaningTh: "ขอถามหน่อยครับ/ค่ะ", meaningEn: "excuse me; may I ask...", example: "请问，洗手间在哪里？", exampleTh: "ขอโทษครับ ห้องน้ำอยู่ที่ไหนครับ?", level: "HSK 1", category: "สื่อสาร", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "zh-pack-4", lang: "zh", word: "朋友", phonetic: "péng you", meaningTh: "เพื่อน", meaningEn: "friend", example: "周末我和朋友去看电影。", exampleTh: "สุดสัปดาห์ฉันไปดูหนังกับเพื่อน", level: "HSK 1", category: "ชีวิตประจำวัน", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "zh-pack-5", lang: "zh", word: "方便", phonetic: "fāng biàn", meaningTh: "สะดวก", meaningEn: "convenient", example: "坐地铁去机场非常方便。", exampleTh: "นั่งรถไฟใต้ดินไปสนามบินสะดวกมาก", level: "HSK 2", category: "เดินทาง", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "zh-pack-6", lang: "zh", word: "习惯", phonetic: "xí guàn", meaningTh: "เคยชิน / นิสัย", meaningEn: "habit; to be accustomed to", example: "我已经习惯早起了。", exampleTh: "ฉันชินกับการตื่นเช้าแล้ว", level: "HSK 3", category: "ชีวิตประจำวัน", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "zh-pack-7", lang: "zh", word: "进步", phonetic: "jìn bù", meaningTh: "ก้าวหน้า / พัฒนาขึ้น", meaningEn: "progress; to make progress", example: "你的发音进步真快！", exampleTh: "การออกเสียงของคุณพัฒนาเร็วมาก!", level: "HSK 2", category: "การเรียน", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "zh-pack-8", lang: "zh", word: "明白", phonetic: "míng bai", meaningTh: "เข้าใจชัดเจน", meaningEn: "clear; to understand", example: "我明白你的意思了。", exampleTh: "ฉันเข้าใจความหมายของคุณแล้ว", level: "HSK 2", category: "สื่อสาร", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "zh-pack-9", lang: "zh", word: "推荐", phonetic: "tuī jiàn", meaningTh: "แนะนำ", meaningEn: "to recommend", example: "你能推荐一家好吃的餐厅吗？", exampleTh: "คุณช่วยแนะนำร้านอาหารอร่อยๆ สักร้านได้ไหม", level: "HSK 3", category: "สื่อสาร", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
    { id: "zh-pack-10", lang: "zh", word: "坚持", phonetic: "jiān chí", meaningTh: "ยืนหยัด / ทำต่อเนื่องไม่ท้อ", meaningEn: "to persist; to keep going", example: "每天坚持练习一定会成功。", exampleTh: "ฝึกต่อเนื่องทุกวันต้องสำเร็จแน่นอน", level: "HSK 4", category: "การเรียน", reps: 0, interval: 0, ease: 2.5, lapses: 0, due: 0 },
  ],
};
