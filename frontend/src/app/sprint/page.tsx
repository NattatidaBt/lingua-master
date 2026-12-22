"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Mic, MicOff, RotateCw, Send, Trophy, Zap } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { SpeakButton } from "@/components/SpeakButton";
import { TonePinyin } from "@/components/TonePinyin";
import { readStoredSrsCards, writeStoredSrsCards } from "@/components/SaveToSrsButton";
import { isCardDue, scheduleSrsCard, STARTER_CARDS } from "@/lib/srs";
import { pickMinimalPairQuestion, type MinimalPairQuestion } from "@/lib/minimal-pairs";
import { SHADOWING_PACKS, parseSubtitles } from "@/lib/srt";
import { addDailyXp, recordActivity } from "@/lib/activity";
import { addMistake } from "@/lib/mistakes";
import { playSfx } from "@/lib/sfx";
import type { SrsCard, SrsRating } from "@/types/linguamaster";

type Stage = 1 | 2 | 3 | 4 | 5;

const STAGE_LABELS = ["1. คำศัพท์ (3 ใบ)", "2. แยกเสียง (3 ข้อ)", "3. เงาเสียง (2 ประโยค)", "4. พูดโต้ตอบ AI"];

const SPRINT_PROMPTS = {
  en: {
    question: "What is one small thing you want to accomplish today?",
    th: "วันนี้มีเรื่องเล็กๆ อะไรสักอย่างที่คุณอยากทำให้สำเร็จบ้าง?",
    hint: "Today I want to finish my work and practice English for ten minutes.",
  },
  zh: {
    question: "你今天最想完成的一件小事是什么？",
    pinyin: "Nǐ jīntiān zuì xiǎng wánchéng de yí jiàn xiǎoshì shì shénme?",
    th: "วันนี้มีเรื่องเล็กๆ อะไรสักอย่างที่คุณอยากทำให้สำเร็จที่สุด?",
    hint: "我今天想完成工作，然后练习十分钟中文。",
  },
};

type SpeechRecLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export default function SprintPage() {
  const { lang } = useLang();
  const [stage, setStage] = useState<Stage>(1);

  // Stage 1: Flashcards (3 cards)
  const [allCards, setAllCards] = useState<SrsCard[]>(STARTER_CARDS);
  const [sprintCards, setSprintCards] = useState<SrsCard[]>([]);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Stage 2: Minimal Pairs (3 questions)
  const [mpCount, setMpCount] = useState(0);
  const [mpCorrect, setMpCorrect] = useState(0);
  const [mpQ, setMpQ] = useState<MinimalPairQuestion | null>(null);
  const [mpPicked, setMpPicked] = useState<0 | 1 | null>(null);

  // Stage 3: Shadowing (2 lines)
  const [shadowIdx, setShadowIdx] = useState(0);

  // Stage 4: Quick AI Output (1 turn)
  const [replyInput, setReplyInput] = useState("");
  const [listening, setListening] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiResult, setAiResult] = useState<{
    reply: string;
    pinyin?: string;
    translationTh?: string;
    correction?: string;
    naturalAlternative?: string;
  } | null>(null);

  useEffect(() => {
    const stored = readStoredSrsCards();
    const pool = stored.length > 0 ? stored : STARTER_CARDS;
    setAllCards(pool);
    const forLang = pool.filter((c) => c.lang === lang);
    const dueFirst = [...forLang.filter((c) => isCardDue(c)), ...forLang.filter((c) => !isCardDue(c))];
    setSprintCards(dueFirst.slice(0, 3));
    setStage(1);
    setCardIdx(0);
    setFlipped(false);
    setMpCount(0);
    setMpCorrect(0);
    setMpQ(pickMinimalPairQuestion(lang, "all", {}));
    setMpPicked(null);
    setShadowIdx(0);
    setReplyInput("");
    setAiResult(null);
  }, [lang]);

  const shadowCues = parseSubtitles(SHADOWING_PACKS[lang][0].srt).slice(0, 2);

  function rateSprintCard(rating: SrsRating) {
    const cur = sprintCards[cardIdx];
    if (!cur) return;
    const updated = scheduleSrsCard(cur, rating);
    const nextAll = allCards.map((c) => (c.id === cur.id ? updated : c));
    setAllCards(nextAll);
    writeStoredSrsCards(nextAll);
    recordActivity(lang, "flashcards", 2);
    playSfx(rating === 0 ? "bad" : "ok");

    if (cardIdx + 1 >= sprintCards.length) {
      setStage(2);
    } else {
      setCardIdx((i) => i + 1);
      setFlipped(false);
    }
  }

  function answerMp(side: 0 | 1) {
    if (!mpQ || mpPicked !== null) return;
    setMpPicked(side);
    const ok = side === mpQ.answerSide;
    if (ok) setMpCorrect((c) => c + 1);
    else {
      const p = mpQ.pair;
      const rightWord = mpQ.answerSide === 0 ? p.a : p.b;
      const rightTh = mpQ.answerSide === 0 ? p.thA : p.thB;
      const wrongWord = side === 0 ? p.a : p.b;
      const wrongTh = side === 0 ? p.thA : p.thB;
      addMistake({
        lang,
        kind: "ear",
        original: wrongWord,
        target: rightWord,
        noteTh: `${rightTh} (เทียบกับ ${wrongWord}: ${wrongTh})`,
      });
    }
    recordActivity(lang, "minimal-pairs", ok ? 2 : 1);
    playSfx(ok ? "ok" : "bad");
  }

  function nextMp() {
    if (mpCount + 1 >= 3) {
      setStage(3);
    } else {
      setMpCount((c) => c + 1);
      setMpQ(pickMinimalPairQuestion(lang, "all", {}));
      setMpPicked(null);
    }
  }

  function completeShadowCue() {
    recordActivity(lang, "shadowing", 3);
    playSfx("ok");
    if (shadowIdx + 1 >= shadowCues.length) {
      setStage(4);
    } else {
      setShadowIdx((i) => i + 1);
    }
  }

  function startMic() {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = lang === "zh" ? "zh-CN" : "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      let combined = "";
      for (let i = 0; i < e.results.length; i += 1) combined += e.results[i][0].transcript;
      setReplyInput(combined);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  }

  async function submitOutput() {
    const txt = replyInput.trim();
    if (!txt || aiBusy) return;
    setAiBusy(true);
    try {
      const prompt = SPRINT_PROMPTS[lang];
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          level: lang === "zh" ? "HSK 2" : "A2",
          scenario: "free",
          message: txt,
          history: [{ role: "assistant", text: prompt.question }],
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        reply?: string;
        pinyin?: string;
        translationTh?: string;
        correction?: string;
        naturalAlternative?: string;
      };
      if (data.ok && data.reply) {
        setAiResult({
          reply: data.reply,
          pinyin: data.pinyin,
          translationTh: data.translationTh,
          correction: data.correction,
          naturalAlternative: data.naturalAlternative,
        });
        if (data.correction || data.naturalAlternative) {
          addMistake({
            lang,
            kind: "ai",
            original: txt,
            target: data.naturalAlternative || txt,
            noteTh: data.correction || "คำแนะนำจาก AI ในรอบฝึก 5 นาที",
          });
        }
      }
      addDailyXp(40);
      recordActivity(lang, "dialogues", 5);
      playSfx("ok");
      setStage(5);
    } catch {
      addDailyXp(40);
      setStage(5);
    } finally {
      setAiBusy(false);
    }
  }

  const prompt = SPRINT_PROMPTS[lang];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-accent">
          <Zap className="h-3 w-3" />
          <span>Daily 5-Minute Sprint · +40 XP Bonus</span>
        </div>
        <h1 className="font-serif text-3xl font-bold text-ink">
          รอบฝึกประจำวัน 5 นาที ({lang === "zh" ? "中文" : "English"})
        </h1>
        <p className="text-sm text-muted">
          ครบ 4 ทักษะในลูปเดียว: ทบทวนคำศัพท์ → ฝึกหูแยกเสียง → เงาเสียง → พูดโต้ตอบกับ AI
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STAGE_LABELS.map((label, i) => {
          const num = (i + 1) as Stage;
          const active = stage === num;
          const done = stage > num;
          return (
            <div
              key={label}
              className={`rounded-xl border px-3 py-2 text-center text-xs font-bold ${
                done
                  ? "border-accent/40 bg-accent-soft text-accent"
                  : active
                    ? "border-accent bg-accent-btn text-white"
                    : "border-line bg-surface text-muted"
              }`}
            >
              {label}
            </div>
          );
        })}
      </div>

      {/* STAGE 1: Flashcards */}
      {stage === 1 && sprintCards[cardIdx] && (
        <section className="card space-y-4 p-6 text-center">
          <span className="chip">
            คำที่ {cardIdx + 1} / {sprintCards.length}
          </span>
          <div className={`text-4xl font-bold text-ink ${lang === "zh" ? "font-zh" : "font-serif"}`}>
            {sprintCards[cardIdx].word}
          </div>
          <div>
            {lang === "zh" ? (
              <TonePinyin word={sprintCards[cardIdx].word} pinyin={sprintCards[cardIdx].phonetic} />
            ) : (
              <span className="ipa text-base font-bold text-accent">{sprintCards[cardIdx].phonetic}</span>
            )}
          </div>
          <div className="flex justify-center">
            <SpeakButton text={sprintCards[cardIdx].word} lang={lang} label="ฟังเสียง" />
          </div>

          {!flipped ? (
            <button type="button" onClick={() => setFlipped(true)} className="btn-primary mx-auto px-6 py-2.5">
              <RotateCw className="h-4 w-4" />
              <span>เฉลยความหมาย</span>
            </button>
          ) : (
            <div className="space-y-4 border-t border-line pt-4">
              <p className="text-lg font-extrabold text-ink">{sprintCards[cardIdx].meaningTh}</p>
              {sprintCards[cardIdx].example && (
                <p className="text-xs text-muted">{sprintCards[cardIdx].example}</p>
              )}
              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => rateSprintCard(0)} className="btn-outline text-xs">
                  จำไม่ได้
                </button>
                <button type="button" onClick={() => rateSprintCard(2)} className="btn-outline text-xs">
                  พอได้
                </button>
                <button type="button" onClick={() => rateSprintCard(3)} className="btn-primary text-xs">
                  จำแม่นแล้ว
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* STAGE 2: Minimal Pairs */}
      {stage === 2 && mpQ && (
        <section className="card space-y-4 p-6">
          <div className="flex items-center justify-between">
            <span className="chip">ข้อ {mpCount + 1} / 3 · {mpQ.groupLabel}</span>
            <span className="text-xs font-bold text-muted">ถูก {mpCorrect}/{mpCount + (mpPicked !== null ? 1 : 0)}</span>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-2/60 p-4">
            <p className="text-sm font-semibold text-ink">กดฟังเสียงปริศนา แล้วเลือกคำที่ได้ยิน</p>
            <SpeakButton text={mpQ.answerSide === 0 ? mpQ.pair.a : mpQ.pair.b} lang={lang} label="ฟังเสียงปริศนา" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {([0, 1] as const).map((side) => {
              const word = side === 0 ? mpQ.pair.a : mpQ.pair.b;
              const phonetic = side === 0 ? mpQ.pair.ipaA : mpQ.pair.ipaB;
              const meaningTh = side === 0 ? mpQ.pair.thA : mpQ.pair.thB;
              let cls = "border-line bg-surface hover:border-accent";
              if (mpPicked !== null) {
                if (side === mpQ.answerSide) cls = "border-green-600 bg-green-50 dark:bg-green-500/20";
                else if (side === mpPicked) cls = "border-red-500 bg-red-50 dark:bg-red-500/20";
              }
              return (
                <button
                  key={side}
                  type="button"
                  disabled={mpPicked !== null}
                  onClick={() => answerMp(side)}
                  className={`rounded-xl border p-5 text-center transition ${cls}`}
                >
                  <div className={`text-2xl font-bold text-ink ${lang === "zh" ? "font-zh" : "font-serif"}`}>
                    {word}
                  </div>
                  {mpPicked !== null && (
                    <div className="mt-1 text-xs text-muted">
                      {phonetic} · {meaningTh}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          {mpPicked !== null && (
            <div className="flex justify-end">
              <button type="button" onClick={nextMp} className="btn-primary px-4 py-2 text-xs">
                <span>{mpCount + 1 >= 3 ? "ไปขั้นต่อไป (เงาเสียง)" : "ข้อถัดไป"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* STAGE 3: Shadowing */}
      {stage === 3 && shadowCues[shadowIdx] && (
        <section className="card space-y-4 p-6 text-center">
          <span className="chip">
            เงาเสียงประโยคที่ {shadowIdx + 1} / {shadowCues.length}
          </span>
          <p className={`text-2xl font-bold leading-relaxed text-ink ${lang === "zh" ? "font-zh" : "font-serif"}`}>
            {shadowCues[shadowIdx].text}
          </p>
          <p className="text-xs text-muted">กดฟังแล้วพูดออกเสียงตามให้ทันจังหวะ (เน้นเสียงสูง-ต่ำและวรรณยุกต์)</p>
          <div className="flex flex-wrap justify-center gap-2">
            <SpeakButton text={shadowCues[shadowIdx].text} lang={lang} rate={0.9} label="ฟังประโยค (0.9x)" />
            <button type="button" onClick={completeShadowCue} className="btn-primary px-5 py-2 text-xs">
              <CheckCircle2 className="h-4 w-4" />
              <span>{shadowIdx + 1 >= shadowCues.length ? "พูดตามแล้ว → ไปคุย AI" : "พูดตามแล้ว → ประโยคถัดไป"}</span>
            </button>
          </div>
        </section>
      )}

      {/* STAGE 4: Quick Output with AI */}
      {stage === 4 && (
        <section className="card space-y-4 p-6">
          <span className="chip">ขั้นสุดท้าย · ฝึกตอบสั้นๆ 1 ประโยค</span>
          <div className="rounded-xl border border-accent/30 bg-accent-soft/50 p-4 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <p className={`text-lg font-bold text-ink ${lang === "zh" ? "font-zh" : "font-serif"}`}>
                {prompt.question}
              </p>
              <SpeakButton text={prompt.question} lang={lang} />
            </div>
            {"pinyin" in prompt && <p className="text-xs font-semibold text-accent">{prompt.pinyin}</p>}
            <p className="text-xs text-muted">{prompt.th}</p>
          </div>
          <p className="text-xs text-muted">
            ตัวช่วยตอบ: <strong className="text-ink">{prompt.hint}</strong>
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={startMic}
              disabled={listening || aiBusy}
              className={listening ? "btn-outline text-xs text-red-600" : "btn-outline text-xs"}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>{listening ? "กำลังฟัง…" : "กดพูด"}</span>
            </button>
            <input
              value={replyInput}
              onChange={(e) => setReplyInput(e.target.value)}
              placeholder="พูดหรือพิมพ์คำตอบของคุณที่นี่…"
              className="min-w-[200px] flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent"
            />
            <button
              type="button"
              onClick={submitOutput}
              disabled={!replyInput.trim() || aiBusy}
              className="btn-primary px-4 py-2 text-xs"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{aiBusy ? "กำลังตรวจ…" : "ส่งคำตอบ"}</span>
            </button>
          </div>
        </section>
      )}

      {/* STAGE 5: Complete */}
      {stage === 5 && (
        <section className="card space-y-4 border-accent/40 bg-accent-soft/50 p-6 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent-btn text-white">
            <Trophy className="h-6 w-6" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-ink">จบรอบฝึก 5 นาทีแล้ว! (+40 XP)</h2>
          <p className="text-sm text-muted">
            คุณทบทวนคำศัพท์ 3 ใบ, แยกเสียงถูก {mpCorrect}/3 ข้อ, เงาเสียง 2 ประโยค และฝึกพูดโต้ตอบกับ AI ครบแล้ว
          </p>
          {aiResult && (
            <div className="rounded-xl border border-line bg-surface p-4 text-left text-sm space-y-1">
              <p className="text-xs font-bold text-accent">คำตอบจาก AI:</p>
              <p className={`font-bold text-ink ${lang === "zh" ? "font-zh" : ""}`}>{aiResult.reply}</p>
              {aiResult.translationTh && <p className="text-xs text-muted">{aiResult.translationTh}</p>}
              {aiResult.correction && (
                <p className="pt-1 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  คำแนะนำ: {aiResult.correction}
                </p>
              )}
              {aiResult.naturalAlternative && (
                <p className="text-xs text-ink">
                  พูดให้ธรรมชาติขึ้น: <strong>{aiResult.naturalAlternative}</strong>
                </p>
              )}
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Link href="/" className="btn-primary px-4 py-2 text-xs">
              กลับหน้าหลัก
            </Link>
            <Link href="/mistakes" className="btn-outline px-4 py-2 text-xs">
              ดูสมุดรวมจุดอ่อน
            </Link>
            <Link href="/ai-tutor" className="btn-outline px-4 py-2 text-xs">
              คุยกับ AI ต่อ
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
