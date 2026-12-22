import type { Lang } from "@/types/linguamaster";

export interface ReaderArticle {
  id: string;
  level: string;
  title: string;
  topic: string;
  text: string;
}

export const READER_LIBRARY: Record<Lang, ReaderArticle[]> = {
  en: [
    {
      id: "en-a1-morning",
      level: "A1",
      title: "My Morning Routine",
      topic: "ชีวิตประจำวัน",
      text: "Every morning I wake up at seven o'clock. I drink a glass of warm water and open the window to get fresh air. Then I make coffee and eat simple toast with eggs. Before leaving home, I check my schedule and review five new English words.",
    },
    {
      id: "en-a2-cafe",
      level: "A2",
      title: "Working at a Quiet Cafe",
      topic: "คาเฟ่ & การทำงาน",
      text: "On Saturday afternoons, I like visiting a small coffee shop near the park. The music is soft, and the sunlight comes through the big windows. I usually order an iced latte and spend an hour reading short stories or writing notes for next week.",
    },
    {
      id: "en-b1-habit",
      level: "B1",
      title: "Why Ten Minutes a Day Works",
      topic: "เทคนิคเรียนภาษา",
      text: "Learning a language becomes much easier when you read short articles you genuinely enjoy every day. Even ten minutes of focused reading builds lasting vocabulary and natural grammar intuition. Instead of memorizing isolated lists, notice how words connect inside real sentences.",
    },
    {
      id: "en-b1-travel",
      level: "B1",
      title: "Taking the Train Abroad",
      topic: "การเดินทาง",
      text: "Traveling by train is often more relaxing than flying. You arrive right in the city center and avoid long security lines at the airport. Remember to double-check your platform number on the departure board and keep your ticket ready for inspection.",
    },
    {
      id: "en-b2-remote",
      level: "B2",
      title: "Clear Communication in Remote Teams",
      topic: "การทำงานยุคใหม่",
      text: "When a team works across different time zones, clear written updates become essential. Rather than scheduling unnecessary meetings, summarize your progress, highlight any blockers early, and propose a concrete next step so teammates can respond asynchronously.",
    },
    {
      id: "en-b2-sleep",
      level: "B2",
      title: "Sleep and Long-Term Memory",
      topic: "วิทยาศาสตร์การจำ",
      text: "Spaced repetition works hand in hand with quality sleep. While you rest, your brain consolidates fragile short-term memories into durable neural pathways. Reviewing difficult vocabulary briefly before bed can noticeably improve recall the following morning.",
    },
  ],
  zh: [
    {
      id: "zh-hsk1-day",
      level: "HSK 1",
      title: "我的一天 (หนึ่งวันของฉัน)",
      topic: "ชีวิตประจำวัน",
      text: "我每天早上七点起床。我喝一杯水，然后吃早饭。上午我去公司工作，中午和朋友一起吃午饭。晚上回家以后，我看书、听音乐，十一点睡觉。",
    },
    {
      id: "zh-hsk1-cafe",
      level: "HSK 1–2",
      title: "去咖啡店学习 (ไปเรียนที่ร้านกาแฟ)",
      topic: "คาเฟ่ & การเรียน",
      text: "今天天气很好，我和朋友去咖啡店学习中文。虽然有一些生词很难，但是每天坚持阅读就会越来越进步！学习语言最重要的是每天听、每天说，不要害怕犯错。",
    },
    {
      id: "zh-hsk2-subway",
      level: "HSK 2",
      title: "坐地铁上班 (นั่งรถไฟใต้ดินไปทำงาน)",
      topic: "การเดินทาง",
      text: "我家离公司有点儿远，所以我每天早上坐地铁去上班。虽然早高峰的时候人很多，但是地铁比开车快得多，也不会堵车。在地铁上我常常听中文播客。",
    },
    {
      id: "zh-hsk3-food",
      level: "HSK 3",
      title: "泰国菜和中国菜 (อาหารไทยกับอาหารจีน)",
      topic: "วัฒนธรรมอาหาร",
      text: "我很喜欢吃中国菜，尤其是饺子和炒面。我的中国朋友也特别喜欢泰国菜，他们觉得冬阴功汤又酸又辣，非常有特色。周末我们常常轮流做饭，一边吃一边聊天。",
    },
    {
      id: "zh-hsk3-habit",
      level: "HSK 3",
      title: "养成好习惯 (สร้างนิสัยที่ดี)",
      topic: "พัฒนาตัวเอง",
      text: "想要学好一门外语，最重要的不是一次学三个小时，而是每天坚持十分钟。把大目标分成每天都能完成的小任务，时间久了，你会发现自己听得懂越来越多。",
    },
    {
      id: "zh-hsk4-tech",
      level: "HSK 4",
      title: "合理使用手机 (ใช้มือถืออย่างพอดี)",
      topic: "ชีวิตยุคดิจิทัล",
      text: "智能手机给我们的生活带来了很多方便，无论是查词典、买车票还是和家人视频通话都很轻松。不过，如果花太多时间刷短视频，反而会分散注意力，影响学习和休息。",
    },
  ],
};
