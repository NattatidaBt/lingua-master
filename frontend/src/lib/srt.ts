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
