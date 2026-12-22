"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Play,
  Plus,
  Star,
  Target,
} from "lucide-react";
import { useLang } from "./LanguageProvider";
import { SpeakButton } from "./SpeakButton";
import { TonePinyin } from "./TonePinyin";
import { addDailyXp, computeStreak, getTodayKey, lastNDays, readActivity, readProgress } from "@/lib/activity";
import { nextCourseUnit } from "@/lib/legacy-course";
import { isCardDue, isCardMastered, STARTER_CARDS } from "@/lib/srs";
import type { MinimalPairStats } from "@/lib/minimal-pairs";
import type { PlacementResult } from "@/lib/placement";
import type { HealthResponse, Lang, SrsCard, WordOfDayResponse } from "@/types/linguamaster";

const SRS_KEY = "lm_next_srs_cards_v1";
const MP_KEY = "lm_next_mp_stats_v1";
const KNOWN_KEY = "lm_next_known_words_v1";
const PLACEMENT_KEY = "lm_next_placement_v1";
const DAILY_GOAL = 100;

interface Props {
  health: HealthResponse | null;
  wotdEn: WordOfDayResponse | null;
  wotdZh: WordOfDayResponse | null;
}

function getThaiGreeting(hour: number): string {
  if (hour < 12) return "สวัสดีตอนเช้า";
  if (hour < 17) return "สวัสดีตอนบ่าย";
  return "สวัสดีตอนเย็น";
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function HomeDashboard({ health, wotdEn, wotdZh }: Props) {
  const { lang } = useLang();
  const [greeting, setGreeting] = useState("สวัสดี");
  const [dailyXp, setDailyXp] = useState<Record<string, number>>({});
  const [cards, setCards] = useState<SrsCard[]>(STARTER_CARDS);
  const [mpStats, setMpStats] = useState<Record<Lang, MinimalPairStats>>({ en: {}, zh: {} });
  const [knownCount, setKnownCount] = useState(0);
  const [placement, setPlacement] = useState<Partial<Record<Lang, PlacementResult>>>({});
  const [savedNotice, setSavedNotice] = useState(false);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [manualDone, setManualDone] = useState<string[]>([]);

  useEffect(() => {
    setGreeting(getThaiGreeting(new Date().getHours()));
    const act = readActivity();
    setDailyXp(act.dailyXp);
    const storedCards = readJson<SrsCard[]>(SRS_KEY, []);
    setCards(storedCards.length > 0 ? storedCards : STARTER_CARDS);
    setMpStats(readJson<Record<Lang, MinimalPairStats>>(MP_KEY, { en: {}, zh: {} }));
    const known = readJson<string[]>(KNOWN_KEY, []);
    setKnownCount(Array.isArray(known) ? known.length : 0);
    setPlacement(readJson<Partial<Record<Lang, PlacementResult>>>(PLACEMENT_KEY, {}));
    setProgress(readProgress());
    setManualDone(readJson<string[]>("lm_next_course_done_v1", []));
  }, []);

  const todayKey = useMemo(() => getTodayKey(), []);
  const xpToday = dailyXp[todayKey] || 0;
  const totalXp = useMemo(
    () => Object.values(dailyXp).reduce((sum, v) => sum + (Number(v) || 0), 0),
    [dailyXp]
  );
  const streak = useMemo(() => computeStreak(dailyXp), [dailyXp]);
  const goalPct = Math.min(100, Math.round((xpToday / DAILY_GOAL) * 100));

  const langCards = useMemo(() => cards.filter((c) => c.lang === lang), [cards, lang]);
  const dueCards = useMemo(() => langCards.filter((c) => isCardDue(c)), [langCards]);
  const masteredCount = useMemo(() => langCards.filter((c) => isCardMastered(c)).length, [langCards]);
  const leechCards = useMemo(
    () => [...langCards].sort((a, b) => b.lapses - a.lapses || a.due - b.due).slice(0, 4),
    [langCards]
  );

  const mpLang = mpStats[lang] || {};
  const mpTotals = useMemo(() => {
    let ok = 0;
    let total = 0;
    for (const s of Object.values(mpLang)) {
      ok += s.correct || 0;
      total += s.total || 0;
    }
    return { ok, total, pct: total > 0 ? Math.round((ok / total) * 100) : 0 };
  }, [mpLang]);

  const activeWotd = lang === "zh" ? wotdZh : wotdEn;
  const dictTotal =
    lang === "zh"
      ? health?.stats?.dictionaryZh ?? 25000
      : health?.stats?.dictionaryEn ?? 25000;

  const isWotdSaved = useMemo(() => {
    const w = activeWotd?.item?.word;
    if (!w) return false;
    return cards.some((c) => c.lang === lang && c.word.toLowerCase() === w.toLowerCase());
  }, [activeWotd, cards, lang]);

  function handleSaveWotd() {
    const item = activeWotd?.item;
    if (!item || isWotdSaved) return;
    const newCard: SrsCard = {
      id: `wotd-${lang}-${item.word}-${Date.now()}`,
      lang,
      word: item.word,
      phonetic: item.phonetic || "",
      meaningTh: item.meaning_th || item.meaning || "",
      meaningEn: lang === "zh" ? item.meaning || "" : "",
      example: item.examples?.[0]?.text || "",
      exampleTh: item.examples?.[0]?.translation || "",
      level: lang === "zh" ? "WOTD" : "WOTD",
      category: "คำประจำวัน",
      reps: 0,
      interval: 0,
      ease: 2.5,
      lapses: 0,
      due: 0,
    };
    const next = [newCard, ...cards];
    setCards(next);
    try {
      window.localStorage.setItem(SRS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    const updated = addDailyXp(10);
    setDailyXp({ ...updated.dailyXp });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  }

  const days30 = useMemo(() => lastNDays(30), []);
  const days7 = useMemo(() => lastNDays(7), []);
  const max7Xp = useMemo(
    () => Math.max(20, ...days7.map((d) => dailyXp[d.key] || 0)),
    [days7, dailyXp]
  );

  const achievements = useMemo(
    () => [
      { id: "first", title: "ก้าวแรก", desc: "เก็บ XP อย่างน้อย 10", unlocked: totalXp >= 10 },
      { id: "goal", title: "ครบเป้าวัน", desc: "ทำครบ 100 XP/วัน", unlocked: xpToday >= DAILY_GOAL },
      { id: "streak3", title: "ต่อเนื่อง 3 วัน", desc: "ฝึกติดกัน 3 วัน", unlocked: streak >= 3 },
      { id: "placed", title: "รู้ระดับตัวเอง", desc: "ทำแบบวัดระดับแล้ว", unlocked: Boolean(placement[lang]) },
      { id: "vocab", title: "นักสะสมศัพท์", desc: "มีคำศัพท์ 10+ คำ", unlocked: cards.length >= 10 || knownCount >= 10 },
      { id: "ear", title: "หูแยกเสียง", desc: "ฝึกแยกเสียงครบ 10 ข้อ", unlocked: mpTotals.total >= 10 },
    ],
    [totalXp, xpToday, streak, placement, lang, cards.length, knownCount, mpTotals.total]
  );
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const hasActivity = totalXp > 0;
  const upNext = nextCourseUnit(lang, progress, manualDone);

  const roadmap = [
    {
      title: "ทบทวนคำศัพท์ SRS",
      progress: `${Math.max(0, langCards.length - dueCards.length)}/${Math.max(1, langCards.length)}`,
      href: "/flashcards",
      done: dueCards.length === 0 && langCards.length > 0,
    },
    {
      title: "ฝึกฟังแยกเสียง (Minimal Pairs)",
      progress: `${Math.min(mpTotals.total, 5)}/5`,
      href: "/minimal-pairs",
      done: mpTotals.total >= 5,
    },
    {
      title: lang === "zh" ? "ฝึกผันเสียง Tone Lab (F0)" : "ฝึกเงาเสียง Shadowing (.srt)",
      progress: placement[lang] ? "พร้อม" : "แนะนำ",
      href: lang === "zh" ? "/tone-lab" : "/shadowing",
      done: false,
    },
    {
      title: "ฝึกอ่านบทความจริง (LingQ)",
      progress: `${knownCount} คำ`,
      href: "/reader",
      done: knownCount >= 5,
    },
  ];

  const skillCards = [
    {
      num: "01",
      title: "คำศัพท์ (SRS)",
      desc: "ทบทวนแบบเว้นระยะ SM-2 พร้อมเสียงอ่านและคำแปลไทย–อังกฤษ",
      href: "/flashcards",
      badge: `${masteredCount}/${langCards.length}`,
    },
    {
      num: "02",
      title: "แยกเสียง (Minimal Pairs)",
      desc: lang === "zh" ? "ฝึกแยก z/c/s กับ zh/ch/sh และคู่วรรณยุกต์พร้อม Confusion Matrix" : "ฝึกแยก /ɪ/-/iː/, /l/-/r/, /θ/-/s/ พร้อม Confusion Matrix",
      href: "/minimal-pairs",
      badge: mpTotals.total > 0 ? `${mpTotals.pct}%` : "เริ่มฝึก",
    },
    {
      num: "03",
      title: lang === "zh" ? "Tone Lab & Pitch" : "พจนานุกรม IPA",
      desc: lang === "zh" ? "กราฟระดับเสียงพูดจริง F0 เทียบมาตรา Chao 1–5" : "ค้นหาคำศัพท์พร้อม American IPA และแผนผังเน้นพยางค์",
      href: lang === "zh" ? "/tone-lab" : "/dict",
      badge: lang === "zh" ? "F0" : `${dictTotal.toLocaleString()}`,
    },
    {
      num: "04",
      title: "Shadowing (.srt)",
      desc: "อัปโหลดซับไตเติล วนซ้ำ A–B ปรับความเร็ว และซ่อนซับฝึกหูจริง",
      href: "/shadowing",
      badge: "A–B",
    },
    {
      num: "05",
      title: "การอ่าน (LingQ Reader)",
      desc: "อ่านบทความคลิกดูคำศัพท์ วัด % ความเข้าใจอัตโนมัติ",
      href: "/reader",
      badge: `${knownCount} คำ`,
    },
    {
      num: "06",
      title: lang === "zh" ? "รากอักษรจีน & Graph" : "วัดระดับ & แผนเรียน",
      desc: lang === "zh" ? "สำรวจหมวดนำ 28 ตัว และกราฟเชื่อมโยงอักษรลูก" : "ทำควิซ 6 ข้อ รับระดับ CEFR และแผนฝึกที่เหมาะกับคุณ",
      href: lang === "zh" ? "/radicals" : "/placement",
      badge: lang === "zh" ? "28" : placement.en ? placement.en.level : "3 นาที",
    },
  ];

  // SVG circular ring calculation
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (goalPct / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* Compact Desktop Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink">หน้าหลัก</h1>
          <p className="text-xs text-muted">
            {lang === "zh"
              ? "ฝึกภาษาจีนกลาง (中文) เพื่อการสื่อสารและการสอบ HSK"
              : "ฝึกภาษาอังกฤษ (English) เพื่อการสื่อสารและการสอบ CEFR / TOEIC"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-bold text-ink">
            <Flame className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span>{streak} วัน</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-bold text-ink">
            <Star className="h-3.5 w-3.5 text-accent" />
            <span>{totalXp} XP</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-bold text-accent">
            <Target className="h-3.5 w-3.5" />
            <span>
              {xpToday}/{DAILY_GOAL}
            </span>
          </span>
        </div>
      </div>

      {/* Continue CTA */}
      <section className="card flex flex-wrap items-center justify-between gap-4 border-accent bg-accent-soft/60 p-4 sm:p-5">
        <div className="min-w-0 space-y-0.5">
          <p className="text-[11px] font-extrabold text-accent">
            {hasActivity ? "ทำต่อจากที่ค้างไว้" : "เริ่มตรงนี้"}
          </p>
          <p className="truncate text-base font-extrabold text-ink">
            {upNext ? `ด่าน ${upNext.step}: ${upNext.title}` : "คุณผ่านครบทุกด่านแล้ว ทบทวนคำศัพท์ต่อได้เลย"}
          </p>
          {upNext && <p className="line-clamp-1 text-xs text-muted">{upNext.desc}</p>}
        </div>
        <Link href={upNext ? upNext.href : "/flashcards"} className="btn-primary shrink-0 px-5 py-2.5 text-sm">
          <Play className="h-4 w-4" />
          <span>{upNext ? "ทำต่อเลย" : "ทบทวนคำศัพท์"}</span>
        </Link>
      </section>

      {/* Greeting Hero Card */}
      <section className="card border-accent/25 bg-accent-soft/50 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-accent">
              {greeting} — {lang === "zh" ? "ทักษะรวมบททบทวนที่ฝึก" : "ฝึกทุกวันทีละนิดให้คล่องจริง"}
            </p>
            <h2 className="font-serif text-2xl font-bold leading-snug text-ink sm:text-3xl">
              {lang === "zh"
                ? "你好 พร้อมฝึกภาษาจีนวันละนิดไปด้วยกัน"
                : "Hello! พร้อมฝึกภาษาอังกฤษวันละนิดไปด้วยกัน"}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted">
              {lang === "zh"
                ? "เน้นออกเสียงถูก 4 เสียง + เสียงเบา ฟัง–พูดบทสนทนาจริง จำคำศัพท์จีนกลางด้วย Flashcards SM-2 พร้อมรากอักษรและคำแปลไทย–อังกฤษ"
                : "เน้น American IPA และการเน้นพยางค์ ฝึกแยกเสียงที่ไม่คุ้นเคยด้วย Minimal Pairs อ่านบทความจริง และจำคำศัพท์ด้วย SM-2 Flashcards"}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link href="/flashcards" className="btn-primary px-4 py-2 text-xs">
                <Play className="h-3.5 w-3.5" />
                <span>เริ่มรอบฝึกวันนี้ (5 นาที)</span>
              </Link>
              <Link href="/reader" className="btn-outline px-4 py-2 text-xs">
                <span>เล่นคำศัพท์ &amp; อ่าน</span>
              </Link>
              <Link href="/placement" className="btn-outline px-4 py-2 text-xs">
                <span>{placement[lang] ? `ระดับของคุณ: ${placement[lang]?.level}` : "วัดระดับ & แผนเรียน (3 นาที)"}</span>
              </Link>
            </div>
          </div>

          {/* Daily Goal Ring */}
          <div className="flex shrink-0 flex-col items-center justify-center">
            <div className="relative h-24 w-24">
              <svg viewBox="0 0 88 88" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  fill="none"
                  className="stroke-line"
                  strokeWidth="8"
                />
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  fill="none"
                  className="stroke-accent transition-all duration-500"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-extrabold leading-none text-ink">{goalPct}%</span>
                <span className="mt-0.5 text-[10px] font-semibold text-muted">เป้าหมายวันนี้</span>
              </div>
            </div>
            <span className="mt-1 text-[11px] font-bold text-muted">
              {xpToday} / {DAILY_GOAL} XP
            </span>
          </div>
        </div>
      </section>

      {/* Due Review Banner */}
      {dueCards.length > 0 && (
        <section className="card flex flex-wrap items-center justify-between gap-3 border-amber-300/70 bg-amber-50/70 px-4 py-3 dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="text-sm text-ink">
            <span className="block text-[11px] font-bold text-amber-800 dark:text-amber-300">
              คำแนะนำเวลาเหมาะสุด
            </span>
            <span className="font-semibold">
              มีคำศัพท์ที่ต้องทบทวน {dueCards.length} คำ
              {dueCards.slice(0, 3).length > 0 && (
                <> ({dueCards.slice(0, 3).map((c) => c.word).join(", ")})</>
              )}{" "}
              กดทบทวนผ่าน Flashcards ทันที
            </span>
          </div>
          <Link href="/flashcards" className="btn-outline px-3 py-1.5 text-xs">
            <span>ทบทวนคำศัพท์</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      )}

      {/* Word of the Day + 30-Day Streak Heatmap */}
      <section className="grid gap-4 lg:grid-cols-2">
        {/* Word of the Day */}
        <article className="card flex flex-col justify-between gap-4">
          {activeWotd?.item ? (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-accent">
                    คำประจำวัน ({lang === "zh" ? "จีน" : "อังกฤษ"})
                  </span>
                  <span className="chip">{activeWotd.date}</span>
                </div>
                <Link
                  href={`/dict/${lang}/${encodeURIComponent(activeWotd.item.word)}`}
                  className={`block text-3xl font-bold tracking-wide text-ink hover:text-accent sm:text-4xl ${
                    lang === "zh" ? "font-zh" : "font-serif"
                  }`}
                >
                  {activeWotd.item.word}
                </Link>
                {lang === "zh" ? (
                  <div className="text-base">
                    <TonePinyin word={activeWotd.item.word} pinyin={activeWotd.item.phonetic} />
                  </div>
                ) : (
                  <div className="ipa text-base font-bold text-accent">{activeWotd.item.phonetic}</div>
                )}
                <p className="text-base font-bold text-ink">
                  {activeWotd.item.meaning_th || activeWotd.item.meaning}
                </p>
                {activeWotd.item.meaning_th && (
                  <p className="line-clamp-2 text-xs text-muted">{activeWotd.item.meaning}</p>
                )}
                {activeWotd.item.examples?.[0] && (
                  <div className="rounded-xl border border-line bg-surface-2/60 p-3 text-xs">
                    <p className={`font-semibold text-ink ${lang === "zh" ? "font-zh text-sm" : ""}`}>
                      {activeWotd.item.examples[0].text}
                    </p>
                    <p className="mt-0.5 text-muted">{activeWotd.item.examples[0].translation}</p>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <SpeakButton text={activeWotd.item.word} lang={lang} label="ฟังเสียง" />
                <Link
                  href={`/dict/${lang}/${encodeURIComponent(activeWotd.item.word)}`}
                  className="btn-outline px-3 py-1.5 text-xs"
                >
                  <span>{lang === "zh" ? "วิเคราะห์เสียง & ราก" : "วิเคราะห์ IPA"}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSaveWotd}
                  disabled={isWotdSaved}
                  className="btn-primary px-3 py-1.5 text-xs"
                >
                  {isWotdSaved ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{savedNotice ? "เก็บแล้ว +10 XP" : "อยู่ใน Flashcards แล้ว"}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      <span>เก็บเข้า Flashcards</span>
                    </>
                  )}
                </button>
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col justify-center gap-2 text-sm text-muted">
              <p className="font-bold text-ink">กำลังเชื่อมต่อฐานข้อมูลคำประจำวัน…</p>
              <p className="text-xs">สามารถเข้าใช้งานพจนานุกรมหรือ Flashcards ได้ทันที</p>
              <div>
                <Link href="/dict" className="btn-primary px-3 py-1.5 text-xs">
                  เปิดพจนานุกรม
                </Link>
              </div>
            </div>
          )}
        </article>

        {/* 30-Day Heatmap Calendar */}
        <article className="card flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-ink">ปฏิทินต่อเนื่อง 30 วัน</h2>
              <p className="text-xs text-muted">ไฟต่อเนื่องปัจจุบัน: {streak} วัน</p>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-semibold text-muted">
              <span>น้อย</span>
              <span className="h-2.5 w-2.5 rounded-sm border border-line bg-surface-2" />
              <span className="h-2.5 w-2.5 rounded-sm bg-accent/35" />
              <span className="h-2.5 w-2.5 rounded-sm bg-accent" />
              <span>มาก</span>
            </div>
          </div>
          <div className="grid grid-cols-10 gap-1.5" aria-label="ปฏิทินการฝึก 30 วันล่าสุด">
            {days30.map((d) => {
              const xp = dailyXp[d.key] || 0;
              let tone = "bg-surface-2 border-line";
              if (xp >= 60) tone = "bg-accent border-accent";
              else if (xp >= 20) tone = "bg-accent/55 border-accent/40";
              else if (xp > 0) tone = "bg-accent/25 border-accent/25";
              return (
                <div
                  key={d.key}
                  title={`${d.key}: ${xp} XP`}
                  className={`aspect-square rounded-md border transition ${tone} ${
                    d.isToday ? "ring-2 ring-accent ring-offset-1 ring-offset-surface" : ""
                  }`}
                />
              );
            })}
          </div>
          <p className="text-[11px] text-muted">
            เก็บ XP จากการบันทึกคำศัพท์ประจำวัน, ทบทวน Flashcards หรือฝึกในเว็บทุกวัน
          </p>
        </article>
      </section>

      {/* Achievement Badges */}
      {hasActivity && (
      <section className="card space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-ink">
            <Award className="h-4 w-4 text-accent" />
            <span>เหรียญความสำเร็จ</span>
          </h2>
          <span className="chip-amber">
            ปลดล็อก {unlockedCount}/{achievements.length}
          </span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                a.unlocked
                  ? "border-accent/40 bg-accent-soft/60"
                  : "border-line bg-surface-2/40 opacity-75"
              }`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${
                  a.unlocked
                    ? "border-accent bg-accent-btn text-white"
                    : "border-line bg-surface text-muted"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-ink">{a.title}</div>
                <div className="truncate text-[11px] text-muted">{a.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* Daily Roadmap */}
      <section className="card space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-ink">ภารกิจแนะนำวันนี้ (Daily Roadmap)</h2>
          <span className="chip">ครบทุกทักษะ</span>
        </div>
        <div className="grid gap-2.5 md:grid-cols-2">
          {roadmap.map((m) => (
            <div
              key={m.title}
              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-2/45 px-3.5 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${
                    m.done ? "border-accent bg-accent-btn text-white" : "border-line bg-surface"
                  }`}
                >
                  {m.done && <CheckCircle2 className="h-3.5 w-3.5" />}
                </span>
                <span className="truncate text-xs font-bold text-ink">{m.title}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-[11px] font-semibold text-muted">{m.progress}</span>
                <Link href={m.href} className="btn-outline px-2.5 py-1 text-xs">
                  เริ่ม
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4 KPI Stat Cards */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="คำศัพท์ที่จำแม่นแล้ว" value={`${masteredCount}`} sub={`/ ${langCards.length}`} />
        <KpiCard label="คำรอทบทวนวันนี้" value={`${dueCards.length}`} accent />
        <KpiCard label="คำในคลังฐานข้อมูล" value={dictTotal.toLocaleString()} />
        <KpiCard
          label="ความแม่นยำแยกเสียง"
          value={`${mpTotals.pct}%`}
          sub={mpTotals.total > 0 ? `(${mpTotals.ok}/${mpTotals.total})` : ""}
        />
      </section>

      {/* 6 Skill Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-ink">ฝึกครบทุกทักษะ</h2>
          <span className="text-xs font-semibold text-muted">เลือกเรียนได้ทันที</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {skillCards.map((s) => (
            <Link
              key={s.num}
              href={s.href}
              className="card group flex flex-col justify-between gap-2 p-4 transition hover:border-accent"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-accent">{s.num}</span>
                <span className="chip">{s.badge}</span>
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-ink group-hover:text-accent">{s.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{s.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Language-Specific Sound Guide */}
      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-ink">
              {lang === "zh"
                ? "คู่มือวรรณยุกต์ภาษาจีน 4 เสียง + เสียงเบา"
                : "คู่มือเสียงภาษาอังกฤษที่ไม่มีในภาษาไทย"}
            </h2>
            <p className="text-xs text-muted">
              {lang === "zh"
                ? "หัวใจของการสื่อสารภาษาจีนกลาง — แยกเสียงให้ชัดความหมายไม่เพี้ยน"
                : "ฝึกออกเสียงให้ถูกต้องด้วย American IPA และตำแหน่งลิ้น"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <SpeakButton
              text={lang === "zh" ? "妈 麻 马 骂 吗" : "think this very zoo she red"}
              lang={lang}
              label={lang === "zh" ? "ฟังตัวอย่าง mā má mǎ mà ma" : "ฟังตัวอย่างทั้ง 6 เสียง"}
            />
            <Link
              href={lang === "zh" ? "/tone-lab" : "/minimal-pairs"}
              className="btn-outline px-3 py-1.5 text-xs"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>{lang === "zh" ? "เปิด Tone Lab" : "ฝึกแยกเสียง"}</span>
            </Link>
          </div>
        </div>

        {lang === "zh" ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <ToneTile mark="ā" name="เสียง 1 (สูงเรียบ)" desc="โทนสูงสม่ำเสมอ เช่น mā (แม่)" cls="tone-1" />
            <ToneTile mark="á" name="เสียง 2 (ไต่ขึ้น)" desc="เหมือนเสียงถาม เช่น má (ป่าน)" cls="tone-2" />
            <ToneTile mark="ǎ" name="เสียง 3 (ลง–ขึ้น)" desc="ต่ำแล้วตวัดขึ้น เช่น mǎ (ม้า)" cls="tone-3" />
            <ToneTile mark="à" name="เสียง 4 (ตกสั้น)" desc="ลงเร็วหนักแน่น เช่น mà (ด่า)" cls="tone-4" />
            <ToneTile mark="a" name="เสียงเบา (轻声)" desc="สั้นและเบา เช่น ma (ไหม)" cls="tone-5" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            <ToneTile mark="/θ/" name="think" desc="ลิ้นแตะฟันบน ไม่มีเสียงสั่น" cls="text-accent" />
            <ToneTile mark="/ð/" name="this" desc="ลิ้นแตะฟันบน สั่นเส้นเสียง" cls="text-accent" />
            <ToneTile mark="/v/" name="very" desc="ฟันบนแตะริมฝีปากล่าง" cls="text-accent" />
            <ToneTile mark="/z/" name="zoo" desc="ลมออกไรฟันพร้อมเสียงสั่น" cls="text-accent" />
            <ToneTile mark="/ʃ/" name="she" desc="ห่อปากปล่อยลมยาว" cls="text-accent" />
            <ToneTile mark="/r/" name="red" desc="ม้วนปลายลิ้นไม่แตะเพดาน" cls="text-accent" />
          </div>
        )}
      </section>

      {/* Bottom Row: 7-Day XP Chart + Priority Review Words */}
      <section className={`grid gap-4 ${hasActivity ? "lg:grid-cols-2" : ""}`}>
        {hasActivity && (
        <article className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">กราฟความก้าวหน้า XP 7 วันล่าสุด</h2>
            <span className="chip">รวม {totalXp} XP</span>
          </div>
          <div className="grid h-36 grid-cols-7 items-end gap-2 pt-2">
            {days7.map((d) => {
              const xp = dailyXp[d.key] || 0;
              const pct = Math.max(xp > 0 ? 12 : 0, Math.round((xp / max7Xp) * 100));
              return (
                <div key={d.key} className="flex h-full flex-col items-center justify-end gap-1.5">
                  <span className="text-[10px] font-bold text-muted">{xp > 0 ? xp : ""}</span>
                  <div className="flex h-24 w-full max-w-[36px] items-end rounded-lg bg-surface-2 p-0.5">
                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-full rounded-md transition-all ${
                        d.isToday ? "bg-accent" : "bg-accent/70"
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-bold ${
                      d.isToday ? "text-accent" : "text-muted"
                    }`}
                  >
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </article>
        )}

        <article className="card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">คำที่ควรทบทวนด่วน (Review Queue)</h2>
            <span className="chip">{leechCards.length} คำ</span>
          </div>
          <div className="space-y-2">
            {leechCards.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/45 px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className={`font-bold text-ink ${c.lang === "zh" ? "font-zh text-base" : "text-sm"}`}>
                      {c.word}
                    </span>
                    <span className="truncate text-xs text-muted">{c.meaningTh}</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {c.lapses > 0 && <span className="chip-amber">ลืม {c.lapses} ครั้ง</span>}
                  <SpeakButton text={c.word} lang={c.lang} />
                </div>
              </div>
            ))}
            {leechCards.length === 0 && (
              <p className="text-xs text-muted">ยังไม่มีคำศัพท์ในคิวทบทวนสำหรับภาษานี้</p>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div className="card p-4">
      <div className="text-xs font-semibold text-muted">{label}</div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className={`text-2xl font-extrabold tabular-nums ${accent ? "text-accent" : "text-ink"}`}>
          {value}
        </span>
        {sub && <span className="text-xs font-semibold text-muted">{sub}</span>}
      </div>
    </div>
  );
}

function ToneTile({
  mark,
  name,
  desc,
  cls,
}: {
  mark: string;
  name: string;
  desc: string;
  cls: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-surface-2/50 p-3 text-center">
      <div className={`text-2xl font-extrabold ${cls}`}>{mark}</div>
      <div className="mt-1 text-xs font-bold text-ink">{name}</div>
      <div className="mt-0.5 text-[11px] leading-snug text-muted">{desc}</div>
    </div>
  );
}
