import type { Lang } from "@/types/linguamaster";

export type StudyGoal = "communication" | "exam" | "daily";

export interface PlacementQuestion {
  id: string;
  level: string;
  prompt: string;
  speakText?: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface PlacementResult {
  lang: Lang;
  goal: StudyGoal;
  score: number;
  total: number;
  level: string;
  levelDesc: string;
  recommendedRoutes: { href: string; title: string; reason: string }[];
  completedAt: string;
}

export const PLACEMENT_QUESTIONS: Record<Lang, PlacementQuestion[]> = {
  en: [
    {
      id: "en-p1",
      level: "A1",
      prompt: "Choose the correct sentence:",
      options: ["She go to school every day.", "She goes to school every day.", "She going to school every day.", "She gone to school every day."],
      answer: 1,
      explain: "ประธานเอกพจน์ (She) ใน Present Simple ต้องเติม -es → goes",
    },
    {
      id: "en-p2",
      level: "A2",
      prompt: "What is the past tense of 'buy'?",
      options: ["buyed", "bought", "brought", "build"],
      answer: 1,
      explain: "buy → bought (กริยาไม่ปกติ) ส่วน brought มาจาก bring",
    },
    {
      id: "en-p3",
      level: "B1",
      prompt: "I have lived in Bangkok _____ 2020.",
      options: ["for", "since", "during", "from"],
      answer: 1,
      explain: "since ใช้กับจุดเริ่มต้นเวลา (2020) ส่วน for ใช้กับระยะเวลา",
    },
    {
      id: "en-p4",
      level: "B1",
      prompt: "Could you speak more slowly? I didn't _____ that last part.",
      options: ["catch", "hold", "throw", "reach"],
      answer: 0,
      explain: "catch that = ฟังทัน / จับใจความได้ (สำนวนสื่อสารจริง)",
    },
    {
      id: "en-p5",
      level: "B2",
      prompt: "If I _____ more time yesterday, I would have finished the report.",
      options: ["have", "had", "had had", "would have"],
      answer: 2,
      explain: "Third Conditional (อดีตที่ไม่ได้เกิดจริง): If + had + V.3 (had had)",
    },
    {
      id: "en-p6",
      level: "B2+",
      prompt: "The proposal was rejected because it was deemed too _____ to implement.",
      options: ["resilient", "quixotic", "fluent", "practical"],
      answer: 1,
      explain: "quixotic = เพ้อฝัน / อุดมคติจัดจนทำจริงได้ยาก",
    },
  ],
  zh: [
    {
      id: "zh-p1",
      level: "HSK 1",
      prompt: "คำทักทายว่า “你好” เวลาพูดจริงเสียงวรรณยุกต์เปลี่ยนเป็นอย่างไร?",
      speakText: "你好",
      options: ["nǐ hǎo (3-3 คงเดิม)", "ní hǎo (เปลี่ยนเป็น 2-3)", "nì hǎo (เปลี่ยนเป็น 4-3)", "nī hǎo (เปลี่ยนเป็น 1-3)"],
      answer: 1,
      explain: "กฎ Tone Sandhi: เสียง 3 ชนเสียง 3 พยางค์หน้ายกเป็นเสียง 2 → ní hǎo",
    },
    {
      id: "zh-p2",
      level: "HSK 1",
      prompt: "“谢谢你” แปลว่าอะไร?",
      speakText: "谢谢你",
      options: ["ขอโทษ", "ลาก่อน", "ขอบคุณคุณ", "ไม่เป็นไร"],
      answer: 2,
      explain: "谢谢 (xiè xie) = ขอบคุณ",
    },
    {
      id: "zh-p3",
      level: "HSK 2",
      prompt: "“明天我 _____ 去北京。” (พรุ่งนี้ฉันจะไปปักกิ่ง)",
      options: ["要", "了", "过", "着"],
      answer: 0,
      explain: "要 (yào) ใช้บอกความตั้งใจหรืออนาคตอันใกล้ “จะไป...”",
    },
    {
      id: "zh-p4",
      level: "HSK 3",
      prompt: "_____ 下雨了，但是我们还是去公园。",
      options: ["因为", "所以", "虽然", "如果"],
      answer: 2,
      explain: "ประโยคหลังมี 但是 ต้องจับคู่กับ 虽然 (แม้ว่า ... แต่ว่า ...)",
    },
    {
      id: "zh-p5",
      level: "HSK 3",
      prompt: "ในคำว่า “不是” คำว่า 不 ออกเสียงจริงเป็นเสียงใด?",
      speakText: "不是",
      options: ["เสียง 1 (bū)", "เสียง 2 (bú)", "เสียง 3 (bǔ)", "เสียง 4 (bù)"],
      answer: 1,
      explain: "กฎ Tone Sandhi ของ 不: ใน 不是 พยางค์หน้าออกเสียงเป็นเสียง 2 (bú)",
    },
    {
      id: "zh-p6",
      level: "HSK 4",
      prompt: "คำว่า “效率 (xiào lǜ)” มีความหมายว่าอย่างไร?",
      speakText: "效率",
      options: ["ประสบการณ์", "ความรับผิดชอบ", "ประสิทธิภาพ", "โอกาส"],
      answer: 2,
      explain: "效率 = ประสิทธิภาพ (เช่น 提高学习效率 = เพิ่มประสิทธิภาพการเรียน)",
    },
  ],
};

export function evaluatePlacement(lang: Lang, goal: StudyGoal, score: number, total: number): PlacementResult {
  const pct = total > 0 ? (score / total) * 100 : 0;

  let level = "";
  let levelDesc = "";
  if (lang === "en") {
    if (pct >= 83) {
      level = "B2+ (Upper-Intermediate)";
      levelDesc = "พื้นฐานแข็งแรงมาก พร้อมต่อยอดคำศัพท์เชิงบริบทและสำนวนระดับสูง";
    } else if (pct >= 66) {
      level = "B1–B2 (Intermediate)";
      levelDesc = "สื่อสารใจความหลักได้แล้ว แนะนำเน้นฝึกแยกเสียง IPA และการอ่านบทความจริง";
    } else if (pct >= 33) {
      level = "A2 (Elementary)";
      levelDesc = "เข้าใจประโยคพื้นฐาน แนะนำสร้างคลังคำศัพท์ SRS และฝึกฟังช้า-เร็วทุกวัน";
    } else {
      level = "A1 (Beginner)";
      levelDesc = "เริ่มต้นจากคำศัพท์ใช้บ่อยและคู่เสียงพื้นฐานจะไปได้ไวและแม่นที่สุด";
    }
  } else {
    if (pct >= 83) {
      level = "HSK 3–4 (Intermediate)";
      levelDesc = "แม่นทั้งไวยากรณ์และกฎ Tone Sandhi พร้อมอ่านบทความและฝึก Shadowing ต่อ";
    } else if (pct >= 66) {
      level = "HSK 2–3 (Pre-Intermediate)";
      levelDesc = "เข้าใจโครงสร้างหลักดี แนะนำขยายคลังคำด้วยรากอักษรจีนและประโยคจริง";
    } else if (pct >= 33) {
      level = "HSK 1–2 (Elementary)";
      levelDesc = "เริ่มจับจังหวะวรรณยุกต์ได้แล้ว เน้น Minimal Pairs จีนและลำดับขีดพื้นฐาน";
    } else {
      level = "HSK 1 (Beginner)";
      levelDesc = "ปูพื้นวรรณยุกต์ 4 เสียง + เสียงเบา และรากอักษรยอดนิยมก่อนจำศัพท์จะเร็วขึ้นมาก";
    }
  }

  const routes: { href: string; title: string; reason: string }[] = [];
  if (goal === "communication") {
    routes.push({
      href: "/shadowing",
      title: "Subtitle Shadowing Player",
      reason: "ฝึกพูดตามจังหวะธรรมชาติและโหมดฟังตาบอด (Blind Mode)",
    });
    routes.push({
      href: "/minimal-pairs",
      title: "Minimal Pairs Lab",
      reason: lang === "zh" ? "แยกเสียง z/zh, j/q/x และคู่วรรณยุกต์ 2 พยางค์" : "แยกเสียง /l/-/r/, /θ/-/s/, /v/-/w/ และสระสั้น-ยาว",
    });
  } else if (goal === "exam") {
    routes.push({
      href: "/reader",
      title: "LingQ-Style Reader",
      reason: "เพิ่มความเร็วในการอ่านและวัด % คำศัพท์ที่เข้าใจจริงก่อนอ่าน",
    });
    routes.push({
      href: "/dict",
      title: lang === "zh" ? "พจนานุกรม HSK / CC-CEDICT" : "พจนานุกรม IPA + Thai Wiktionary",
      reason: "เจาะคำศัพท์ที่ใช้บ่อยพร้อมประโยคจริงจาก Tatoeba",
    });
  } else {
    routes.push({
      href: "/flashcards",
      title: "Flashcards (SM-2 SRS)",
      reason: "ใช้เวลาวันละ 5 นาทีทบทวนตามรอบความจำระยะยาว",
    });
  }

  if (lang === "zh") {
    routes.push({
      href: "/radicals",
      title: "Radical Browser & Hanzi Writer",
      reason: "จำอักษรจีนจากโครงสร้างรากศัพท์แทนการท่องขีดเปล่า ๆ",
    });
  } else if (routes.length < 3) {
    routes.push({
      href: "/dict/en/quixotic",
      title: "American IPA & Stress Map",
      reason: "ฝึกอ่านเน้นพยางค์ให้ถูกต้องตาม CMUdict",
    });
  }

  if (routes.length < 3) {
    routes.push({
      href: "/flashcards",
      title: "Flashcards (SM-2 SRS)",
      reason: "เก็บคำศัพท์จากทุกหน้ามาทวนซ้ำตามจังหวะ SM-2",
    });
  }

  return {
    lang,
    goal,
    score,
    total,
    level,
    levelDesc,
    recommendedRoutes: routes.slice(0, 3),
    completedAt: new Date().toISOString(),
  };
}
