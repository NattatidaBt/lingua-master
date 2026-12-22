import rawData from "./legacy-course.json";
import { EXTRA_COURSE_PACKS } from "./course-expansion";
import type { ActivityKey } from "./activity";
import type { Lang } from "@/types/linguamaster";

export interface RoleplayChoice {
  text: string;
  th?: string;
  next?: string;
  feedback?: string;
  score?: number;
}

export interface RoleplayNode {
  bot: string;
  botTh?: string;
  choices?: RoleplayChoice[];
  end?: boolean;
  summary?: string;
}

export interface RoleplayScenario {
  id: string;
  title: string;
  level: string;
  start: string;
  nodes: Record<string, RoleplayNode>;
}

export interface GrammarRule {
  id: string;
  title: string;
  level: string;
  formula: string;
  explanation: string;
  examples: { en?: string; zh?: string; py?: string; th: string }[];
  tip?: string;
}

export interface SentenceBuilderItem {
  id: string;
  promptTh: string;
  tiles: string[];
  answer: string;
  explain: string;
}

export interface WritingPromptItem {
  id: string;
  title: string;
  prompt: string;
  checklist: string[];
  sample?: string;
}

export interface ExamQuestion {
  id: string;
  section: string;
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface CourseUnit {
  id: string;
  step: number;
  level: string;
  title: string;
  desc: string;
  href: string;
  actionLabel: string;
}

interface LegacyLangPack {
  roleplay: RoleplayScenario[];
  grammar: GrammarRule[];
  sentenceBuilder: SentenceBuilderItem[];
  writingPrompts: WritingPromptItem[];
  exam: ExamQuestion[];
}

const DATA = rawData as unknown as Record<Lang, LegacyLangPack>;

export function getLegacyPack(lang: Lang): LegacyLangPack {
  const base = DATA[lang];
  const extra = EXTRA_COURSE_PACKS[lang];
  return {
    roleplay: [...base.roleplay, ...extra.roleplay],
    grammar: [...base.grammar, ...extra.grammar],
    sentenceBuilder: [...base.sentenceBuilder, ...extra.sentenceBuilder],
    writingPrompts: [...base.writingPrompts, ...extra.writingPrompts],
    exam: [...base.exam, ...extra.exam],
  };
}

/** What the learner must actually do for a course unit to complete automatically. */
const UNIT_GOALS: Record<string, { activity: ActivityKey; target: number; unit: string }> = {
  "/placement": { activity: "placement", target: 1, unit: "ครั้ง" },
  "/flashcards": { activity: "flashcards", target: 10, unit: "การ์ด" },
  "/tone-lab": { activity: "tone-lab", target: 3, unit: "ครั้ง" },
  "/radicals": { activity: "radicals", target: 3, unit: "ตัวอักษร" },
  "/minimal-pairs": { activity: "minimal-pairs", target: 10, unit: "ข้อ" },
  "/dialogues": { activity: "dialogues", target: 1, unit: "บท" },
  "/reader": { activity: "reader", target: 1, unit: "บทความ" },
  "/grammar": { activity: "grammar", target: 2, unit: "ข้อ" },
  "/shadowing": { activity: "shadowing", target: 5, unit: "ประโยค" },
  "/dict": { activity: "dict", target: 3, unit: "ครั้งที่ค้น" },
  "/arcade": { activity: "arcade", target: 1, unit: "ด่าน" },
  "/exam": { activity: "exam", target: 1, unit: "ชุด" },
};

export interface UnitProgress {
  done: number;
  target: number;
  unit: string;
  auto: boolean;
  complete: boolean;
}

export function getUnitProgress(
  lang: Lang,
  unit: CourseUnit,
  progress: Record<string, number>,
  manualIds: string[]
): UnitProgress {
  const goal = UNIT_GOALS[unit.href] ?? { activity: "dict" as ActivityKey, target: 1, unit: "ครั้ง" };
  const raw = progress[`${lang}:${goal.activity}`] || 0;
  const auto = raw >= goal.target;
  return {
    done: Math.min(raw, goal.target),
    target: goal.target,
    unit: goal.unit,
    auto,
    complete: auto || manualIds.includes(unit.id),
  };
}

/** First unit the learner has not completed yet (or null when the path is finished). */
export function nextCourseUnit(
  lang: Lang,
  progress: Record<string, number>,
  manualIds: string[]
): CourseUnit | null {
  return COURSE_UNITS[lang].find((u) => !getUnitProgress(lang, u, progress, manualIds).complete) ?? null;
}

export const COURSE_UNITS: Record<Lang, CourseUnit[]> = {
  en: [
    { id: "en-u1", step: 1, level: "A1", title: "วัดระดับและตั้งเป้าการเรียน", desc: "ทำควิซ 6 ข้อเพื่อรู้ระดับ CEFR ของคุณและรับแผนการฝึก", href: "/placement", actionLabel: "เริ่มวัดระดับ" },
    { id: "en-u2", step: 2, level: "A1", title: "คำศัพท์พื้นฐาน & Flashcards SRS", desc: "จำคำศัพท์ที่ใช้บ่อยทุกวันด้วยระบบทบทวนเว้นระยะ SM-2", href: "/flashcards", actionLabel: "เปิด Flashcards" },
    { id: "en-u3", step: 3, level: "A2", title: "แยกเสียงที่ไม่มีในภาษาไทย", desc: "ฝึกแยก /ɪ/-/iː/, /l/-/r/, /θ/-/s/, /v/-/w/ พร้อม Confusion Matrix", href: "/minimal-pairs", actionLabel: "ฝึกแยกเสียง" },
    { id: "en-u4", step: 4, level: "A2", title: "บทสนทนาสถานการณ์จริง", desc: "ฝึกสั่งกาแฟและคุยเรื่องงานในชีวิตประจำวันแบบเลือกตอบ", href: "/dialogues", actionLabel: "เริ่มบทสนทนา" },
    { id: "en-u5", step: 5, level: "B1", title: "อ่านวิเคราะห์คำศัพท์ (LingQ)", desc: "คลิกเช็กคำศัพท์พร้อมวัด % ความเข้าใจอัตโนมัติ", href: "/reader", actionLabel: "เปิดหน้าการอ่าน" },
    { id: "en-u6", step: 6, level: "B1", title: "ไวยากรณ์ & เรียงประโยค", desc: "สรุป Present Perfect vs Past Simple และฝึกเรียงประโยค", href: "/grammar", actionLabel: "เรียนไวยากรณ์" },
    { id: "en-u7", step: 7, level: "B1", title: "เงาเสียงตามซับไตเติล (.srt)", desc: "ฝึกฟัง–พูดตามทีละประโยค วนซ้ำ A–B และซ่อนซับฝึกหู", href: "/shadowing", actionLabel: "เปิด Shadowing" },
    { id: "en-u8", step: 8, level: "B2", title: "พจนานุกรม IPA & เน้นพยางค์", desc: "ค้นหาคำศัพท์พร้อมแผนผังเน้นพยางค์ American IPA", href: "/dict", actionLabel: "ค้นหาพจนานุกรม" },
    { id: "en-u9", step: 9, level: "B2", title: "อาร์เคดจับคู่คำศัพท์ด่วน", desc: "ทบทวนความแม่นยำผ่านเกมจับคู่จับเวลาจากฐานข้อมูลจริง", href: "/arcade", actionLabel: "เล่นอาร์เคด" },
    { id: "en-u10", step: 10, level: "B2", title: "จำลองสอบ TOEIC / CEFR", desc: "ทดสอบจับเวลาพร้อมเฉลยละเอียดและสรุปคะแนน", href: "/exam", actionLabel: "เข้าห้องสอบ" },
  ],
  zh: [
    { id: "zh-u1", step: 1, level: "HSK 1", title: "วัดระดับและวางแผน HSK", desc: "ทำควิซ 6 ข้อเพื่อประเมินพื้นฐานภาษาจีนของคุณ", href: "/placement", actionLabel: "เริ่มวัดระดับ" },
    { id: "zh-u2", step: 2, level: "HSK 1", title: "Tone Lab วรรณยุกต์ 4 เสียง", desc: "ฝึกออกเสียงตามกราฟ F0 เทียบมาตรา Chao 1–5", href: "/tone-lab", actionLabel: "เปิด Tone Lab" },
    { id: "zh-u3", step: 3, level: "HSK 1", title: "คำศัพท์ HSK & Flashcards SRS", desc: "จำอักษรจีน พินอิน และคำแปลไทย–อังกฤษแบบเว้นระยะ", href: "/flashcards", actionLabel: "เปิด Flashcards" },
    { id: "zh-u4", step: 4, level: "HSK 2", title: "โครงสร้างรากอักษรจีน", desc: "เข้าใจที่มาของตัวอักษรจีน 28 หมวดนำหลักและกราฟความสัมพันธ์", href: "/radicals", actionLabel: "สำรวจรากอักษร" },
    { id: "zh-u5", step: 5, level: "HSK 2", title: "แยกเสียง z/c/s กับ zh/ch/sh", desc: "ฝึกหูแยกพยัญชนะและคู่วรรณยุกต์ที่คนไทยสับสนบ่อย", href: "/minimal-pairs", actionLabel: "ฝึกแยกเสียง" },
    { id: "zh-u6", step: 6, level: "HSK 2", title: "บทสนทนาชีวิตประจำวัน", desc: "ฝึกคุยโต้ตอบพร้อมเสียงอ่านและคำแปลภาษาไทย", href: "/dialogues", actionLabel: "เริ่มบทสนทนา" },
    { id: "zh-u7", step: 7, level: "HSK 3", title: "อ่านบทความ & คลิกดูคำ", desc: "ฝึกอ่านประโยคจีนจริงพร้อมเก็บคำที่ไม่คุ้นเข้าคลัง", href: "/reader", actionLabel: "เปิดหน้าการอ่าน" },
    { id: "zh-u8", step: 8, level: "HSK 3", title: "ไวยากรณ์ เรียงประโยค & เขียน", desc: "ฝึกโครงสร้างประโยคจีนสำคัญและเขียนตอบตามโจทย์", href: "/grammar", actionLabel: "เรียนไวยากรณ์" },
    { id: "zh-u9", step: 9, level: "HSK 3", title: "อาร์เคดจับคู่คำศัพท์จีน–ไทย", desc: "ท้าทายความไวในการจับคู่คำศัพท์และพินอิน", href: "/arcade", actionLabel: "เล่นอาร์เคด" },
    { id: "zh-u10", step: 10, level: "HSK 4", title: "จำลองสอบ HSK", desc: "ทดสอบจับเวลาพร้อมเฉลยละเอียดและโหมดสุ่มจากฐานข้อมูลจริง", href: "/exam", actionLabel: "เข้าห้องสอบ" },
  ],
};
