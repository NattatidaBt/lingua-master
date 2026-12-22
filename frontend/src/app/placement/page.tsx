"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, Target } from "lucide-react";
import {
  evaluatePlacement,
  PLACEMENT_QUESTIONS,
  type PlacementResult,
  type StudyGoal,
} from "@/lib/placement";
import { readPlacementLocal, savePlacementLocal } from "@/lib/sync";
import { SpeakButton } from "@/components/SpeakButton";
import type { Lang } from "@/types/linguamaster";

const GOALS: { id: StudyGoal; title: string; desc: string }[] = [
  { id: "communication", title: "สื่อสารและฟัง-พูดคล่อง", desc: "เน้น Shadowing, IPA/Sandhi และ Minimal Pairs" },
  { id: "exam", title: "เตรียมสอบ (TOEIC / IELTS / HSK)", desc: "เน้นอ่านเร็วด้วย Reader และพจนานุกรมความถี่สูง" },
  { id: "daily", title: "ฝึกสบาย ๆ วันละ 5 นาที", desc: "เน้น SM-2 Flashcards และสร้างนิสัยต่อเนื่อง" },
];

export default function PlacementPage() {
  const [step, setStep] = useState<"setup" | "quiz" | "result">("setup");
  const [lang, setLang] = useState<Lang>("zh");
  const [goal, setGoal] = useState<StudyGoal>("communication");
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [previous, setPrevious] = useState<PlacementResult | null>(null);

  useEffect(() => {
    setPrevious(readPlacementLocal(lang));
  }, [lang]);

  const questions = PLACEMENT_QUESTIONS[lang];
  const currentQ = questions[qIdx];

  function startQuiz() {
    setQIdx(0);
    setAnswers([]);
    setPicked(null);
    setStep("quiz");
  }

  function submitChoice(choiceIdx: number) {
    if (picked !== null) return;
    setPicked(choiceIdx);
  }

  function nextQuestion() {
    if (picked === null) return;
    const nextAnswers = [...answers, picked];
    setAnswers(nextAnswers);
    setPicked(null);

    if (qIdx + 1 >= questions.length) {
      const score = nextAnswers.reduce((s, a, i) => s + (a === questions[i].answer ? 1 : 0), 0);
      const evaluated = evaluatePlacement(lang, goal, score, questions.length);
      savePlacementLocal(evaluated);
      setResult(evaluated);
      setPrevious(evaluated);
      setStep("result");
    } else {
      setQIdx((i) => i + 1);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-ink">Smart Placement Quiz</h1>
        <p className="text-sm text-muted">
          วัดระดับสั้น ๆ 6 ข้อ (ไม่เกิน 3 นาที) เพื่อรับคำแนะนำเส้นทางเรียนเฉพาะเป้าหมายของคุณ
        </p>
      </div>

      {step === "setup" && (
        <section className="card space-y-5 p-6">
          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">1. เลือกภาษาที่ต้องการวัดระดับ</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLang("zh")}
                className={`rounded-xl border-2 p-4 text-left transition ${
                  lang === "zh" ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent"
                }`}
              >
                <div className="font-zh text-2xl font-bold text-ink">中文</div>
                <div className="text-xs font-semibold text-muted">ภาษาจีนกลาง (HSK 1–4)</div>
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-xl border-2 p-4 text-left transition ${
                  lang === "en" ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent"
                }`}
              >
                <div className="font-serif text-2xl font-bold text-ink">English</div>
                <div className="text-xs font-semibold text-muted">ภาษาอังกฤษ (CEFR A1–B2+)</div>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">2. เป้าหมายหลักของคุณ</h2>
            <div className="space-y-2">
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className={`flex w-full items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition ${
                    goal === g.id ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent"
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-ink">{g.title}</div>
                    <div className="text-xs text-muted">{g.desc}</div>
                  </div>
                  {goal === g.id && <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" />}
                </button>
              ))}
            </div>
          </div>

          {previous && (
            <div className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-xs text-muted">
              ผลวัดระดับล่าสุด ({previous.lang.toUpperCase()}):{" "}
              <strong className="text-ink">{previous.level}</strong> ({previous.score}/{previous.total})
            </div>
          )}

          <button type="button" onClick={startQuiz} className="btn-primary w-full py-3">
            <Target className="h-4 w-4" />
            <span>เริ่มทำควิซวัดระดับ 6 ข้อ</span>
          </button>
        </section>
      )}

      {step === "quiz" && currentQ && (
        <section className="card space-y-5 p-6">
          <div className="flex items-center justify-between text-xs font-bold text-muted">
            <span>ข้อที่ {qIdx + 1} / {questions.length}</span>
            <span className="chip">{currentQ.level}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-accent-btn transition-all"
              style={{ width: `${((qIdx + (picked !== null ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-bold leading-relaxed text-ink">{currentQ.prompt}</h2>
            {currentQ.speakText && <SpeakButton text={currentQ.speakText} lang={lang} label="ฟังเสียงประกอบ" />}
          </div>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, oi) => {
              let cls = "border-line bg-surface hover:border-accent hover:bg-accent-soft/50";
              if (picked !== null) {
                if (oi === currentQ.answer) cls = "border-green-600 bg-green-50 dark:bg-green-500/15";
                else if (oi === picked) cls = "border-red-600 bg-red-50 dark:bg-red-500/15";
              }
              return (
                <button
                  key={oi}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => submitChoice(oi)}
                  className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold text-ink transition ${cls}`}
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-bold text-muted">
                    {String.fromCharCode(65 + oi)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="space-y-3 rounded-xl border border-line bg-surface-2/80 p-4">
              <p className="text-sm font-bold text-ink">
                {picked === currentQ.answer ? "ถูกต้อง" : "ยังไม่ตรง — เก็บไว้เป็นจุดสังเกต"}
              </p>
              <p className="text-xs leading-relaxed text-muted">{currentQ.explain}</p>
              <button type="button" onClick={nextQuestion} className="btn-primary px-4 py-2 text-xs">
                <span>{qIdx + 1 >= questions.length ? "ดูผลประเมิน & แผนเรียน" : "ข้อถัดไป"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </section>
      )}

      {step === "result" && result && (
        <section className="card space-y-5 p-6">
          <div className="space-y-1 text-center">
            <span className="chip">{result.lang === "zh" ? "ภาษาจีนกลาง" : "ภาษาอังกฤษ"} · {result.score}/{result.total} คะแนน</span>
            <h2 className="font-serif text-3xl font-bold text-ink">{result.level}</h2>
            <p className="text-sm text-muted">{result.levelDesc}</p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted">แผนฝึกที่แนะนำสำหรับคุณ</h3>
            {result.recommendedRoutes.map((r) => (
              <Link
                key={r.href}
                href={r.href}
                className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface p-4 transition hover:border-accent hover:bg-accent-soft/50"
              >
                <div>
                  <div className="text-sm font-bold text-ink">{r.title}</div>
                  <div className="text-xs text-muted">{r.reason}</div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-accent" />
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button type="button" onClick={() => setStep("setup")} className="btn-outline text-xs">
              <RotateCcw className="h-3.5 w-3.5" />
              <span>วัดระดับอีกครั้ง</span>
            </button>
            <Link href="/" className="btn-primary text-xs">
              กลับหน้าหลัก
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
