"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { SpeakButton } from "@/components/SpeakButton";
import { getLegacyPack } from "@/lib/legacy-course";
import { recordActivity } from "@/lib/activity";
import { playSfx } from "@/lib/sfx";

const DRAFTS_KEY = "lm_next_writing_drafts_v1";

type Tab = "grammar" | "builder" | "writing";

export default function GrammarPage() {
  const { lang } = useLang();
  const pack = getLegacyPack(lang);

  const [tab, setTab] = useState<Tab>("grammar");
  const [sbIdx, setSbIdx] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFTS_KEY);
      if (raw) setDrafts(JSON.parse(raw) as Record<string, string>);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setSbIdx(0);
    setPicked([]);
    setChecked(null);
  }, [lang]);

  const sbItem = pack.sentenceBuilder[Math.min(sbIdx, pack.sentenceBuilder.length - 1)] || pack.sentenceBuilder[0];
  const assembled = picked.map((i) => sbItem.tiles[i]).join(lang === "zh" ? "" : " ");

  function checkAnswer() {
    const cleanA = assembled.replace(/\s+/g, "").toLowerCase();
    const cleanB = sbItem.answer.replace(/\s+/g, "").toLowerCase();
    const ok = cleanA === cleanB;
    setChecked(ok);
    playSfx(ok ? "ok" : "bad");
    if (ok) recordActivity(lang, "grammar", 10);
  }

  function updateDraft(id: string, value: string) {
    const next = { ...drafts, [id]: value };
    setDrafts(next);
    try {
      window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-serif text-3xl font-bold text-ink">เขียน &amp; ไวยากรณ์</h1>
        <p className="text-sm text-muted">
          สรุปโครงสร้างไวยากรณ์สำคัญ ฝึกเรียงประโยค และเขียนตามโจทย์พร้อมเช็กลิสต์
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["grammar", "สรุปไวยากรณ์"],
            ["builder", "เรียงประโยค"],
            ["writing", "ฝึกเขียนตามโจทย์"],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={tab === id ? "btn-primary px-4 py-2 text-xs" : "btn-outline px-4 py-2 text-xs"}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Grammar Rules */}
      {tab === "grammar" && (
        <div className="space-y-4">
          {pack.grammar.map((g) => (
            <article key={g.id} className="card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-ink">{g.title}</h2>
                <span className="chip">{g.level}</span>
              </div>
              <div className="rounded-xl border border-accent/30 bg-accent-soft/60 px-3.5 py-2 font-mono text-sm font-bold text-accent">
                {g.formula}
              </div>
              <p className="text-sm leading-relaxed text-muted">{g.explanation}</p>
              <div className="space-y-2">
                {g.examples.map((ex, i) => {
                  const main = ex.en || ex.zh || "";
                  return (
                    <div
                      key={i}
                      className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-line bg-surface-2/50 p-3"
                    >
                      <div className="space-y-0.5">
                        <p className={`text-sm font-bold text-ink ${lang === "zh" ? "font-zh text-base" : ""}`}>
                          {main}
                        </p>
                        {ex.py && <p className="text-xs font-semibold text-accent">{ex.py}</p>}
                        <p className="text-xs text-muted">{ex.th}</p>
                      </div>
                      <SpeakButton text={main} lang={lang} />
                    </div>
                  );
                })}
              </div>
              {g.tip && <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">หมายเหตุ: {g.tip}</p>}
            </article>
          ))}
        </div>
      )}

      {/* Tab 2: Sentence Builder */}
      {tab === "builder" && sbItem && (
        <section className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="chip">
                ข้อ {sbIdx + 1} / {pack.sentenceBuilder.length}
              </span>
              <h2 className="mt-2 text-lg font-extrabold text-ink">แปลเป็นประโยค: “{sbItem.promptTh}”</h2>
            </div>
            <div className="flex gap-2">
              {pack.sentenceBuilder.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSbIdx(i);
                    setPicked([]);
                    setChecked(null);
                  }}
                  className={i === sbIdx ? "btn-primary h-8 w-8 p-0 text-xs" : "btn-outline h-8 w-8 p-0 text-xs"}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Answer drop zone */}
          <div className="min-h-[60px] rounded-xl border border-dashed border-accent/50 bg-accent-soft/40 p-3">
            {picked.length === 0 ? (
              <span className="text-xs text-muted">กดเลือกคำด้านล่างมาเรียงเป็นประโยค…</span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {picked.map((tileIdx, pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => {
                      setPicked(picked.filter((_, p) => p !== pos));
                      setChecked(null);
                    }}
                    className="btn-primary px-3 py-1.5 text-sm"
                  >
                    {sbItem.tiles[tileIdx]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Word Bank */}
          <div className="flex flex-wrap gap-2">
            {sbItem.tiles.map((tile, i) => {
              const used = picked.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  disabled={used}
                  onClick={() => {
                    setPicked([...picked, i]);
                    setChecked(null);
                    playSfx("click");
                  }}
                  className="btn-outline px-3 py-1.5 text-sm disabled:opacity-30"
                >
                  {tile}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={checkAnswer} disabled={picked.length === 0} className="btn-primary px-4 py-2 text-xs">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>ตรวจคำตอบ</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPicked([]);
                setChecked(null);
              }}
              className="btn-outline px-3 py-2 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>ล้างคำตอบ</span>
            </button>
          </div>

          {checked !== null && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                checked
                  ? "border-accent/40 bg-accent-soft/60 text-ink"
                  : "border-red-300 bg-red-50/70 text-ink dark:border-red-500/40 dark:bg-red-500/10"
              }`}
            >
              <p className="font-extrabold">{checked ? "ถูกต้อง! (+10 XP)" : "ยังไม่ตรง ลองเรียงดูใหม่นะครับ"}</p>
              <p className="mt-1 text-xs text-muted">
                เฉลย: <strong className="text-ink">{sbItem.answer}</strong>
              </p>
              <p className="mt-1 text-xs text-muted">{sbItem.explain}</p>
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Writing Prompts */}
      {tab === "writing" && (
        <div className="space-y-4">
          {pack.writingPrompts.map((wp) => {
            const val = drafts[wp.id] || "";
            const words = lang === "zh" ? val.replace(/\s+/g, "").length : val.trim() ? val.trim().split(/\s+/).length : 0;
            return (
              <article key={wp.id} className="card space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-ink">{wp.title}</h2>
                  <span className="chip">{words} {lang === "zh" ? "ตัวอักษร" : "คำ"}</span>
                </div>
                <p className="text-sm leading-relaxed text-muted">{wp.prompt}</p>
                <ul className="list-inside list-disc space-y-1 rounded-xl border border-line bg-surface-2/50 p-3 text-xs text-muted">
                  {wp.checklist.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                <textarea
                  rows={5}
                  value={val}
                  onChange={(e) => updateDraft(wp.id, e.target.value)}
                  placeholder="พิมพ์งานเขียนของคุณที่นี่ (บันทึกอัตโนมัติในเบราว์เซอร์)…"
                  className="w-full rounded-xl border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-accent"
                />
                {wp.sample && (
                  <details className="rounded-xl border border-line bg-surface-2/40 p-3 text-xs">
                    <summary className="cursor-pointer font-bold text-ink">ดูตัวอย่างคำตอบ</summary>
                    <p className="mt-2 whitespace-pre-wrap text-muted">{wp.sample}</p>
                  </details>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
