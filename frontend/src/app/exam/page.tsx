"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock, RefreshCw, RotateCcw, Sparkles } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { getLegacyPack, type ExamQuestion } from "@/lib/legacy-course";
import { recordActivity } from "@/lib/activity";
import { playSfx } from "@/lib/sfx";

interface QuizApiResponse {
  ok: boolean;
  questions?: { q: string; options: string[]; answerIdx: number; explain: string; section?: string }[];
}

export default function ExamPage() {
  const { lang } = useLang();
  const pack = getLegacyPack(lang);

  const [mode, setMode] = useState<"standard" | "live">("standard");
  const [questions, setQuestions] = useState<ExamQuestion[]>(pack.exam);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loadingLive, setLoadingLive] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [aiExplains, setAiExplains] = useState<
    Record<number, { loading?: boolean; whyCorrect?: string; whyWrong?: string; memoryTip?: string; error?: string }>
  >({});

  useEffect(() => {
    setMode("standard");
    setQuestions(getLegacyPack(lang).exam);
    setAnswers({});
    setSubmitted(false);
    setErrorMsg("");
    setSecondsLeft(300);
    setAiExplains({});
  }, [lang]);

  useEffect(() => {
    if (submitted || secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [submitted, secondsLeft]);

  async function loadLiveQuiz() {
    setLoadingLive(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/quiz?lang=${lang}&count=8`, { cache: "no-store" });
      const data = (await res.json()) as QuizApiResponse;
      if (!data.ok || !data.questions?.length) {
        setErrorMsg("ยังดึงข้อสอบสุ่มจากเซิร์ฟเวอร์ไม่ได้ ลองใช้ชุดมาตรฐานก่อนนะครับ");
        return;
      }
      setMode("live");
      setQuestions(
        data.questions.map((q, i) => ({
          id: `live-${i}`,
          section: q.section || "SQLite Random Quiz",
          q: q.q,
          options: q.options,
          answer: q.answerIdx,
          explain: q.explain,
        }))
      );
      setAnswers({});
      setSubmitted(false);
      setSecondsLeft(360);
    } catch {
      setErrorMsg("เชื่อมต่อ API ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoadingLive(false);
    }
  }

  function resetStandard() {
    setMode("standard");
    setQuestions(pack.exam);
    setAnswers({});
    setSubmitted(false);
    setErrorMsg("");
    setSecondsLeft(300);
  }

  async function askAiWhy(qi: number, q: ExamQuestion) {
    if (aiExplains[qi]?.loading) return;
    setAiExplains((prev) => ({ ...prev, [qi]: { loading: true } }));
    try {
      const chosenIdx = answers[qi];
      const chosenText = chosenIdx !== undefined ? q.options[chosenIdx] : "(ไม่ได้เลือก)";
      const correctText = q.options[q.answer] || "";
      const res = await fetch("/api/ai-explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          question: q.q,
          chosen: chosenText,
          correct: correctText,
          baseExplain: q.explain,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        whyCorrect?: string;
        whyWrong?: string;
        memoryTip?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setAiExplains((prev) => ({ ...prev, [qi]: { error: data.error || "ยังอธิบายไม่ได้ชั่วคราว" } }));
        return;
      }
      setAiExplains((prev) => ({
        ...prev,
        [qi]: { whyCorrect: data.whyCorrect, whyWrong: data.whyWrong, memoryTip: data.memoryTip },
      }));
    } catch {
      setAiExplains((prev) => ({ ...prev, [qi]: { error: "เชื่อมต่อ AI ไม่สำเร็จ" } }));
    }
  }

  function handleSubmit() {
    setSubmitted(true);
    const correct = questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0);
    const earned = Math.max(10, correct * 10);
    recordActivity(lang, "exam", earned);
    playSfx(correct >= Math.ceil(questions.length / 2) ? "ok" : "click");
  }

  const score = questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-bold text-ink">
            จำลองสอบ ({lang === "zh" ? "HSK" : "TOEIC / CEFR"})
          </h1>
          <p className="text-sm text-muted">
            ทำข้อสอบจับเวลาพร้อมเฉลยละเอียด หรือสุ่มข้อสอบคำศัพท์ไม่ซ้ำจากฐานข้อมูลจริง
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-bold text-ink">
            <Clock className="h-3.5 w-3.5 text-accent" />
            <span className="tabular-nums">
              {mins}:{secs}
            </span>
          </span>
          <button
            type="button"
            onClick={resetStandard}
            className={mode === "standard" ? "btn-primary px-3 py-1.5 text-xs" : "btn-outline px-3 py-1.5 text-xs"}
          >
            ชุดมาตรฐาน
          </button>
          <button
            type="button"
            onClick={loadLiveQuiz}
            disabled={loadingLive}
            className={mode === "live" ? "btn-primary px-3 py-1.5 text-xs" : "btn-outline px-3 py-1.5 text-xs"}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingLive ? "animate-spin" : ""}`} />
            <span>{loadingLive ? "กำลังสุ่ม…" : "สุ่มจากฐานข้อมูล"}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-3 text-xs font-semibold text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
          {errorMsg}
        </div>
      )}

      {submitted && (
        <section className="card border-accent/40 bg-accent-soft/60">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-ink">
                คะแนนของคุณ: {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
              </h2>
              <p className="text-xs text-muted">รับ +{Math.max(10, score * 10)} XP และดูเฉลยรายข้อด้านล่างได้เลยครับ</p>
            </div>
            <button
              type="button"
              onClick={mode === "live" ? loadLiveQuiz : resetStandard}
              className="btn-primary px-3 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>ทำรอบใหม่</span>
            </button>
          </div>
        </section>
      )}

      <div className="space-y-4">
        {questions.map((q, qi) => (
          <article key={q.id} className="card space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-accent">ข้อที่ {qi + 1}</span>
              <span className="chip">{q.section}</span>
            </div>
            <p className="text-sm font-bold leading-relaxed text-ink">{q.q}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((opt, oi) => {
                const selected = answers[qi] === oi;
                let cls = "border-line bg-surface hover:border-accent hover:bg-accent-soft/40";
                if (submitted) {
                  if (oi === q.answer) cls = "border-green-600 bg-green-50 text-green-900 dark:bg-green-500/20 dark:text-green-200";
                  else if (selected) cls = "border-red-500 bg-red-50 text-red-900 dark:bg-red-500/20 dark:text-red-200";
                } else if (selected) {
                  cls = "border-accent bg-accent-soft text-accent";
                }
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={submitted}
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [qi]: oi }));
                      playSfx("click");
                    }}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <div className="space-y-2 border-t border-line pt-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-muted">เฉลย: {q.explain}</p>
                  <button
                    type="button"
                    onClick={() => askAiWhy(qi, q)}
                    disabled={aiExplains[qi]?.loading}
                    className="btn-outline px-2.5 py-1 text-[11px]"
                  >
                    <Sparkles className="h-3 w-3 text-accent" />
                    <span>{aiExplains[qi]?.loading ? "AI กำลังอธิบาย…" : "ถาม AI: ทำไมตอบข้อนี้?"}</span>
                  </button>
                </div>
                {aiExplains[qi]?.error && (
                  <p className="text-xs font-semibold text-red-700 dark:text-red-300">{aiExplains[qi].error}</p>
                )}
                {aiExplains[qi]?.whyCorrect && (
                  <div className="space-y-1 rounded-xl border border-accent/30 bg-accent-soft/50 p-3 text-xs">
                    <p className="font-bold text-ink">{aiExplains[qi].whyCorrect}</p>
                    {aiExplains[qi].whyWrong && <p className="text-muted">{aiExplains[qi].whyWrong}</p>}
                    {aiExplains[qi].memoryTip && (
                      <p className="font-semibold text-accent">ทริกจำง่าย: {aiExplains[qi].memoryTip}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </article>
        ))}
      </div>

      {!submitted && (
        <div className="flex justify-end">
          <button type="button" onClick={handleSubmit} className="btn-primary px-6 py-2.5">
            <CheckCircle2 className="h-4 w-4" />
            <span>ส่งคำตอบและตรวจคะแนน</span>
          </button>
        </div>
      )}
    </div>
  );
}
