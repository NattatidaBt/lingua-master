"use client";

import { useEffect, useState } from "react";
import { MessageSquare, RotateCcw } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { SpeakButton } from "@/components/SpeakButton";
import { getLegacyPack, type RoleplayChoice } from "@/lib/legacy-course";
import { recordActivity } from "@/lib/activity";
import { playSfx } from "@/lib/sfx";

interface LogEntry {
  who: "bot" | "user";
  text: string;
  th?: string;
  feedback?: string;
}

export default function DialoguesPage() {
  const { lang } = useLang();
  const pack = getLegacyPack(lang);
  const scenarios = pack.roleplay;

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [nodeKey, setNodeKey] = useState("");
  const [log, setLog] = useState<LogEntry[]>([]);
  const [score, setScore] = useState(0);
  const [showTh, setShowTh] = useState(true);

  const scenario = scenarios[Math.min(scenarioIdx, scenarios.length - 1)] || scenarios[0];

  useEffect(() => {
    setScenarioIdx(0);
    if (pack.roleplay[0]) {
      const s = pack.roleplay[0];
      const startNode = s.nodes[s.start];
      setNodeKey(s.start);
      setScore(0);
      setLog(startNode ? [{ who: "bot", text: startNode.bot, th: startNode.botTh }] : []);
    }
  }, [lang, pack]);

  function startScenario(idx: number) {
    const s = scenarios[idx];
    if (!s) return;
    setScenarioIdx(idx);
    setNodeKey(s.start);
    setScore(0);
    const startNode = s.nodes[s.start];
    setLog(startNode ? [{ who: "bot", text: startNode.bot, th: startNode.botTh }] : []);
    playSfx("click");
  }

  function pickChoice(choice: RoleplayChoice) {
    const nextLog: LogEntry[] = [
      ...log,
      { who: "user", text: choice.text, th: choice.th, feedback: choice.feedback },
    ];
    if (choice.score) setScore((v) => v + choice.score!);
    playSfx((choice.score || 0) >= 8 ? "ok" : "click");

    if (choice.next && scenario.nodes[choice.next]) {
      const nextNode = scenario.nodes[choice.next];
      nextLog.push({ who: "bot", text: nextNode.bot, th: nextNode.botTh });
      setNodeKey(choice.next);
      if (nextNode.end) recordActivity(lang, "dialogues", 15);
    }
    setLog(nextLog);
  }

  const currentNode = scenario?.nodes[nodeKey];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-bold text-ink">บทสนทนาจำลอง (Roleplay)</h1>
          <p className="text-sm text-muted">
            ฝึกโต้ตอบในสถานการณ์จริง พร้อมคำแนะนำทันที เสียงอ่าน และคำแปลภาษาไทย
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowTh((v) => !v)}
            className="btn-outline px-3 py-1.5 text-xs"
          >
            คำแปลไทย: {showTh ? "เปิด" : "ปิด"}
          </button>
          <span className="chip-amber">คะแนน: {score}</span>
        </div>
      </div>

      {/* Scenario Selector */}
      <div className="flex flex-wrap gap-2">
        {scenarios.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => startScenario(i)}
            className={i === scenarioIdx ? "btn-primary px-3 py-1.5 text-xs" : "btn-outline px-3 py-1.5 text-xs"}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{s.title}</span>
            <span className="opacity-80">({s.level})</span>
          </button>
        ))}
      </div>

      {/* Conversation Log */}
      <section className="card space-y-4">
        <div className="space-y-3">
          {log.map((entry, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${entry.who === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl border px-4 py-3 text-sm ${
                  entry.who === "user"
                    ? "border-accent/40 bg-accent-soft text-ink"
                    : "border-line bg-surface-2/60 text-ink"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className={`font-semibold leading-relaxed ${lang === "zh" ? "font-zh text-base" : ""}`}>
                    {entry.text}
                  </p>
                  <SpeakButton text={entry.text} lang={lang} />
                </div>
                {showTh && entry.th && <p className="mt-1 text-xs text-muted">{entry.th}</p>}
              </div>
              {entry.feedback && (
                <p className="mt-1 max-w-[85%] text-[11px] font-semibold text-accent">{entry.feedback}</p>
              )}
            </div>
          ))}
        </div>

        {/* Choices or End State */}
        <div className="border-t border-line pt-4">
          {currentNode?.choices && currentNode.choices.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-bold text-muted">เลือกคำตอบของคุณ:</p>
              <div className="grid gap-2">
                {currentNode.choices.map((ch, ci) => (
                  <button
                    key={ci}
                    type="button"
                    onClick={() => pickChoice(ch)}
                    className="rounded-xl border border-line bg-surface p-3 text-left transition hover:border-accent hover:bg-accent-soft/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <div className={`text-sm font-bold text-ink ${lang === "zh" ? "font-zh text-base" : ""}`}>
                      {ch.text}
                    </div>
                    {showTh && ch.th && <div className="mt-0.5 text-xs text-muted">{ch.th}</div>}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/30 bg-accent-soft/60 p-4">
              <div className="space-y-0.5">
                <p className="text-sm font-extrabold text-ink">จบบทสนทนาแล้ว! (+15 XP)</p>
                {currentNode?.summary && <p className="text-xs text-muted">{currentNode.summary}</p>}
              </div>
              <button type="button" onClick={() => startScenario(scenarioIdx)} className="btn-primary px-3 py-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>เล่นใหม่อีกครั้ง</span>
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
