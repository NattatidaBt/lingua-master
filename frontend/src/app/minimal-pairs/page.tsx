"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  MINIMAL_PAIR_GROUPS,
  pickMinimalPairQuestion,
  type MinimalPairQuestion,
  type MinimalPairStats,
} from "@/lib/minimal-pairs";
import { SpeakButton } from "@/components/SpeakButton";
import { TonePinyin } from "@/components/TonePinyin";
import { scheduleCloudSync } from "@/lib/sync";
import { useLang } from "@/components/LanguageProvider";
import { recordActivity } from "@/lib/activity";
import { recordEloResult } from "@/lib/elo";
import { addMistake } from "@/lib/mistakes";
import type { Lang } from "@/types/linguamaster";

const STATS_KEY = "lm_next_mp_stats_v1";

export default function MinimalPairsPage() {
  const { lang } = useLang();
  const [groupFilter, setGroupFilter] = useState("all");
  const [stats, setStats] = useState<Record<Lang, MinimalPairStats>>({ en: {}, zh: {} });
  const [question, setQuestion] = useState<MinimalPairQuestion | null>(null);
  const [selected, setSelected] = useState<0 | 1 | null>(null);

  useEffect(() => {
    const load = () => {
      try {
        const raw = window.localStorage.getItem(STATS_KEY);
        if (raw) setStats(JSON.parse(raw) as Record<Lang, MinimalPairStats>);
      } catch {
        // ignore
      }
    };
    load();
    window.addEventListener("lm:data-synced", load);
    return () => window.removeEventListener("lm:data-synced", load);
  }, []);

  useEffect(() => {
    setGroupFilter("all");
  }, [lang]);

  useEffect(() => {
    setQuestion(pickMinimalPairQuestion(lang, groupFilter, stats[lang]));
    setSelected(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, groupFilter]);

  const groups = MINIMAL_PAIR_GROUPS[lang];
  const curStats = stats[lang];
  const checked = selected !== null;
  const totalAttempts = Object.values(curStats).reduce((s, x) => s + x.total, 0);
  const totalCorrect = Object.values(curStats).reduce((s, x) => s + x.correct, 0);
  const hasWeak = Object.values(curStats).some((x) => x.total > x.correct);

  function pick(side: 0 | 1) {
    if (!question || checked) return;
    setSelected(side);
    const ok = side === question.answerSide;
    recordActivity(lang, "minimal-pairs", ok ? 2 : 1);
    recordEloResult(lang, question.groupId, ok);
    if (!ok) {
      const p = question.pair;
      const rightWord = question.answerSide === 0 ? p.a : p.b;
      const rightTh = question.answerSide === 0 ? p.thA : p.thB;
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
    setStats((prev) => {
      const cur = prev[lang][question.groupId] ?? { correct: 0, total: 0 };
      const next = {
        ...prev,
        [lang]: {
          ...prev[lang],
          [question.groupId]: { correct: cur.correct + (ok ? 1 : 0), total: cur.total + 1 },
        },
      };
      try {
        window.localStorage.setItem(STATS_KEY, JSON.stringify(next));
        scheduleCloudSync();
      } catch {
        // ignore
      }
      return next;
    });
  }

  function nextQuestion() {
    setQuestion(pickMinimalPairQuestion(lang, groupFilter, curStats));
    setSelected(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">Minimal Pairs Lab</h1>
          <p className="text-sm text-muted">
            ฝึกแยกเสียงที่คนไทยสับสนบ่อยด้วยเสียงจริงจาก Neural TTS พร้อม Confusion Matrix
          </p>
        </div>
        <span className="chip">
          {totalAttempts > 0
            ? `แม่นยำ ${Math.round((totalCorrect / totalAttempts) * 100)}% (${totalCorrect}/${totalAttempts})`
            : "ยังไม่เริ่มสถิติ"}
        </span>
      </div>

      <div className="card space-y-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setGroupFilter("all")}
            className={groupFilter === "all" ? "btn-primary px-3 py-1.5 text-xs" : "btn-outline px-3 py-1.5 text-xs"}
          >
            ทุกคู่เสียง
          </button>
          {hasWeak && (
            <button
              type="button"
              onClick={() => setGroupFilter("weak")}
              className={groupFilter === "weak" ? "btn-primary px-3 py-1.5 text-xs" : "btn-outline px-3 py-1.5 text-xs"}
            >
              จุดอ่อนของฉัน
            </button>
          )}
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroupFilter(g.id)}
              className={groupFilter === g.id ? "btn-primary px-3 py-1.5 text-xs" : "btn-outline px-3 py-1.5 text-xs"}
            >
              {g.label}
            </button>
          ))}
        </div>

        {question && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface-2/70 p-4">
              <div>
                <span className="chip">{question.groupLabel}</span>
                <p className="mt-1.5 text-xs text-muted">
                  กดฟังเสียงปริศนา แล้วเลือกคำที่ได้ยิน (คำอ่านและความหมายจะแสดงหลังตอบเพื่อฝึกหูจริง)
                </p>
              </div>
              <div className="flex gap-2">
                <SpeakButton text={question.targetText} lang={lang} rate={0.95} label="ฟังเสียงปริศนา" variant="primary" />
                <SpeakButton text={question.targetText} lang={lang} rate={0.72} label="ช้า 0.72x" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {([0, 1] as const).map((side) => {
                const word = side === 0 ? question.pair.a : question.pair.b;
                const ipa = side === 0 ? question.pair.ipaA : question.pair.ipaB;
                const th = side === 0 ? question.pair.thA : question.pair.thB;
                let borderCls = "border-line bg-surface hover:border-accent hover:bg-accent-soft/50";
                if (checked) {
                  if (side === question.answerSide) borderCls = "border-green-600 bg-green-50 dark:bg-green-500/15";
                  else if (side === selected) borderCls = "border-red-600 bg-red-50 dark:bg-red-500/15";
                }
                return (
                  <button
                    key={side}
                    type="button"
                    disabled={checked}
                    onClick={() => pick(side)}
                    className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-7 text-center transition ${borderCls}`}
                  >
                    <span className={`text-4xl font-bold text-ink ${lang === "zh" ? "font-zh" : "font-serif"}`}>
                      {word}
                    </span>
                    {checked ? (
                      <>
                        <div className="text-sm">
                          {lang === "zh" ? (
                            <TonePinyin word={word} pinyin={ipa} />
                          ) : (
                            <span className="ipa font-bold text-accent">{ipa}</span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-muted">{th}</span>
                      </>
                    ) : (
                      <span className="text-xs text-muted">คลิกเพื่อเลือก</span>
                    )}
                  </button>
                );
              })}
            </div>

            {checked && (
              <div className="space-y-3 rounded-xl border border-line bg-surface-2/70 p-4">
                <p className="text-sm font-bold text-ink">
                  {selected === question.answerSide
                    ? "แยกเสียงได้ถูกต้อง"
                    : `คำที่ได้ยินคือ "${question.targetText}"`}
                </p>
                <p className="text-sm text-muted">{question.pair.tip}</p>
                <div className="flex flex-wrap gap-2">
                  <SpeakButton text={question.pair.a} lang={lang} rate={0.88} label={`เทียบ "${question.pair.a}"`} />
                  <SpeakButton text={question.pair.b} lang={lang} rate={0.88} label={`เทียบ "${question.pair.b}"`} />
                  <button type="button" onClick={nextQuestion} className="btn-primary px-3 py-1.5 text-xs">
                    <span>ข้อถัดไป</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Confusion Matrix */}
      <section className="card space-y-3">
        <h2 className="text-base font-bold text-ink">Confusion Matrix — สถิติความแม่นยำรายคู่เสียง</h2>
        <div className="divide-y divide-line">
          {groups.map((g) => {
            const s = curStats[g.id] ?? { correct: 0, total: 0 };
            const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
            const barColor = s.total === 0 ? "bg-transparent" : pct < 60 ? "bg-red-600" : pct < 85 ? "bg-amber-500" : "bg-accent-btn";
            return (
              <div key={g.id} className="grid grid-cols-1 items-center gap-2 py-3 sm:grid-cols-[1.4fr_1fr_80px]">
                <div>
                  <div className="text-sm font-bold text-ink">{g.label}</div>
                  <div className="text-xs text-muted">{g.desc}</div>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                  <div className={`h-full rounded-full ${barColor}`} style={{ width: `${s.total ? pct : 0}%` }} />
                </div>
                <div className="text-right text-sm font-bold tabular-nums text-ink">
                  {s.total ? `${pct}% (${s.correct}/${s.total})` : "-"}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
