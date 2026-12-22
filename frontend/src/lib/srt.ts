export interface SubtitleCue {
  index: number;
  startSec: number;
  endSec: number;
  timestamp: string;
  text: string;
}

function parseTimeToSec(raw: string): number {
  const clean = raw.trim().replace(",", ".");
  const parts = clean.split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

/**
 * Pure parser supporting both SubRip (.srt) and WebVTT (.vtt) subtitle formats.
 * Strips HTML formatting tags like <i>, <font>, <b> safely.
 */
export function parseSubtitles(raw: string): SubtitleCue[] {
  const normalized = (raw ?? "")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/^WEBVTT[^\n]*\n+/, "");

  const blocks = normalized.split(/\n{2,}/);
  const cues: SubtitleCue[] = [];

  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;

    const timeLineIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeLineIdx === -1) continue;

    const [startRaw, endRaw] = lines[timeLineIdx].split("-->").map((x) => x.trim().split(" ")[0]);
    const startSec = parseTimeToSec(startRaw);
    const endSec = parseTimeToSec(endRaw);
    const text = lines
      .slice(timeLineIdx + 1)
      .join(" ")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!text) continue;
    cues.push({
      index: cues.length + 1,
      startSec,
      endSec: Math.max(startSec, endSec),
      timestamp: `${formatClock(startSec)} – ${formatClock(endSec)}`,
      text,
    });
  }
  return cues;
}

export const DEMO_SRT_EN = `1
00:00:01,000 --> 00:00:04,200
Learning a language works best when you practice a little every single day.

2
00:00:04,600 --> 00:00:08,100
Try listening first without reading the subtitles to train your ear.

3
00:00:08,500 --> 00:00:12,000
Then pause, shadow each sentence aloud, and match the natural stress rhythm.

4
00:00:12,400 --> 00:00:16,000
Consistency beats intensity when building lasting fluency.`;

export const DEMO_SRT_ZH = `1
00:00:01,000 --> 00:00:04,000
你好！今天我们一起练习中文的发音和声调。

2
00:00:04,500 --> 00:00:08,000
我每天晚上都会花十分钟听句子并大声跟读。

3
00:00:08,500 --> 00:00:12,200
虽然一开始觉得有点儿难，但是慢慢就会习惯。

4
00:00:12,600 --> 00:00:16,000
不要害怕犯错，大胆说出来才是最好的方法。`;

export interface ShadowingPack {
  id: string;
  level: string;
  title: string;
  srt: string;
}

export const SHADOWING_PACKS: Record<"en" | "zh", ShadowingPack[]> = {
  en: [
    {
      id: "en-daily",
      level: "A1–A2",
      title: "Daily Study Habit (4 ประโยค)",
      srt: DEMO_SRT_EN,
    },
    {
      id: "en-cafe",
      level: "A2",
      title: "Ordering at a Cafe (6 ประโยค)",
      srt: `1
00:00:01,000 --> 00:00:04,000
Good morning! Could I get an iced oat latte, please?

2
00:00:04,500 --> 00:00:07,800
Sure thing. Would you like that medium or large?

3
00:00:08,200 --> 00:00:11,500
Medium is fine, and less sweet if possible.

4
00:00:12,000 --> 00:00:15,500
No problem. Anything to eat with your coffee today?

5
00:00:16,000 --> 00:00:19,500
Yes, I'll take one butter croissant, warmed up please.

6
00:00:20,000 --> 00:00:23,500
That comes to eight dollars. You can tap your card right here.`,
    },
    {
      id: "en-meeting",
      level: "B1",
      title: "Team Standup Update (6 ประโยค)",
      srt: `1
00:00:01,000 --> 00:00:04,500
Morning everyone, here is a quick update from my side.

2
00:00:05,000 --> 00:00:08,800
Yesterday I finished the dictionary search page and verified all unit tests.

3
00:00:09,200 --> 00:00:13,000
Today I'm focusing on mobile layout polish and performance checks.

4
00:00:13,500 --> 00:00:17,200
I noticed one minor delay on the first request after idle.

5
00:00:17,800 --> 00:00:21,500
If anyone has time after lunch, I'd love a quick second pair of eyes.

6
00:00:22,000 --> 00:00:25,000
Otherwise, no blockers for me. Thanks, team!`,
    },
    {
      id: "en-airport",
      level: "B1–B2",
      title: "Airport & Boarding (6 ประโยค)",
      srt: `1
00:00:01,000 --> 00:00:04,500
Excuse me, where is the baggage drop counter for Flight 402?

2
00:00:05,000 --> 00:00:08,500
Head straight down to Row C, just past the information desk.

3
00:00:09,000 --> 00:00:12,800
Please keep your passport and boarding pass ready for security.

4
00:00:13,200 --> 00:00:17,000
Attention passengers: boarding for Gate 18 will begin in fifteen minutes.

5
00:00:17,500 --> 00:00:21,200
Could we switch to an aisle seat if one is still available?

6
00:00:21,800 --> 00:00:25,000
Thank you so much for your help. Have a pleasant flight!`,
    },
  ],
  zh: [
    {
      id: "zh-daily",
      level: "HSK 1–2",
      title: "ฝึกออกเสียงทุกวัน (4 ประโยค)",
      srt: DEMO_SRT_ZH,
    },
    {
      id: "zh-cafe",
      level: "HSK 2",
      title: "สั่งเครื่องดื่มในร้าน (6 ประโยค)",
      srt: `1
00:00:01,000 --> 00:00:04,000
你好！我想点一杯冰美式咖啡，谢谢。

2
00:00:04,500 --> 00:00:07,500
好的，请问要中杯还是大杯？

3
00:00:08,000 --> 00:00:11,000
要中杯，少冰，不要加糖。

4
00:00:11,500 --> 00:00:14,800
明白，请问在这里喝还是打包带走？

5
00:00:15,200 --> 00:00:18,500
在这里喝，顺便请给我一杯温水。

6
00:00:19,000 --> 00:00:22,500
一共二十八块，请扫码支付，稍等两分钟就好。`,
    },
    {
      id: "zh-travel",
      level: "HSK 2–3",
      title: "เดินทางด้วยรถไฟใต้ดิน (6 ประโยค)",
      srt: `1
00:00:01,000 --> 00:00:04,200
请问，去市中心应该坐几号线？

2
00:00:04,600 --> 00:00:08,000
坐二号线，坐四站在人民广场换乘一号线。

3
00:00:08,500 --> 00:00:11,800
好的，从这里到市中心大概要多长时间？

4
00:00:12,200 --> 00:00:15,500
不堵车的话，坐地铁二十分钟左右就到了。

5
00:00:16,000 --> 00:00:19,200
太方便了！请问在哪里买单程票？

6
00:00:19,600 --> 00:00:23,000
前面那台自动售票机就可以，也可以直接刷手机进站。`,
    },
    {
      id: "zh-work",
      level: "HSK 3–4",
      title: "ประชุมทีมสั้นๆ (6 ประโยค)",
      srt: `1
00:00:01,000 --> 00:00:04,200
大家早上好，我们现在开始今天的简短例会。

2
00:00:04,800 --> 00:00:08,500
昨天我已经完成了新版本的界面测试，没有发现严重问题。

3
00:00:09,000 --> 00:00:12,800
今天上午我会继续优化手机端的排版和加载速度。

4
00:00:13,200 --> 00:00:17,000
如果下午有时间，请大家帮忙体验一下并提出建议。

5
00:00:17,500 --> 00:00:21,000
目前进度一切顺利，预计本周五之前可以正式上线。

6
00:00:21,500 --> 00:00:24,500
辛苦大家了，有任何问题随时在群里沟通！`,
    },
  ],
};
