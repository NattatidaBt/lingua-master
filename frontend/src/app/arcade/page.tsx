"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Sparkles, Trophy } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { recordActivity } from "@/lib/activity";
import { playSfx } from "@/lib/sfx";

interface MatchPair {
  word: string;
  phonetic: string;
  meaning: string;
}

const FALLBACK_PAIRS: Record<"en" | "zh", MatchPair[]> = {
  en: [
    { word: "schedule", phonetic: "/ˈskedʒuːl/", meaning: "ตารางเวลา" },
    { word: "recommend", phonetic: "/ˌrɛkəˈmɛnd/", meaning: "แนะนำ" },
    { word: "improve", phonetic: "/ɪmˈpruːv/", meaning: "พัฒนา / ทำให้ดีขึ้น" },
    { word: "confident", phonetic: "/ˈkɑːnfɪdənt/", meaning: "มั่นใจ" },
    { word: "accurate", phonetic: "/ˈækjərət/", meaning: "แม่นยำ" },
  ],
  zh: [
    { word: "你好", phonetic: "nǐ hǎo", meaning: "สวัสดี" },
    { word: "谢谢", phonetic: "xiè xie", meaning: "ขอบคุณ" },
    { word: "学习", phonetic: "xué xí", meaning: "เรียนรู้ / ศึกษา" },
    { word: "准备", phonetic: "zhǔn bèi", meaning: "เตรียมตัว" },
    { word: "朋友", phonetic: "péng you", meaning: "เพื่อน" },
  ],
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function ArcadePage() {
  const { lang } = useLang();
  const [pairs, setPairs] = useState<MatchPair[]>([]);
  const [rightOrder, setRightOrder] = useState<MatchPair[]>([]);
  const [selWord, setSelWord] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(1);

  const loadStage = useCallback(async (targetLang: "en" | "zh", nextStage = false) => {
    setLoading(true);
    setSelWord(null);
    setMatched([]);
    setMistakes(0);
    if (nextStage) setStage((s) => s + 1);
    try {
      const res = await fetch(`/api/match-stage?lang=${targetLang}&pairs=5`, { cache: "no-store" });
      const data = (await res.json()) as { ok: boolean; pairs?: MatchPair[] };
      const chosen = data.ok && data.pairs && data.pairs.length >= 4 ? data.pairs : FALLBACK_PAIRS[targetLang];
      setPairs(chosen);
      setRightOrder(shuffle(chosen));
    } catch {
      const fallback = FALLBACK_PAIRS[targetLang];
      setPairs(fallback);
      setRightOrder(shuffle(fallback));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setStage(1);
    loadStage(lang, false);
  }, [lang, loadStage]);

  function handlePickMeaning(target: MatchPair) {
    if (!selWord || matched.includes(target.word)) return;
    if (selWord === target.word) {
      const nextMatched = [...matched, target.word];
      setMatched(nextMatched);
      setSelWord(null);
      playSfx("ok");
      if (nextMatched.length === pairs.length) {
        recordActivity(lang, "arcade", 20);
      }
    } else {
      setMistakes((m) => m + 1);
      playSfx("bad");
    }
  }

  const finished = pairs.length > 0 && matched.length === pairs.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-bold text-ink">อาร์เคด &amp; ด่านจับคู่คำศัพท์</h1>
          <p className="text-sm text-muted">
            กดเลือกคำศัพท์ฝั่งซ้าย แล้วจับคู่กับความหมายฝั่งขวาให้ครบเพื่อผ่านด่าน (+20 XP)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip">ด่าน {stage}</span>
          <span className="chip-amber">พลาด: {mistakes}</span>
          <button
            type="button"
            onClick={() => loadStage(lang, false)}
            disabled={loading}
            className="btn-outline px-3 py-1.5 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>สุ่มด่านใหม่</span>
          </button>
        </div>
      </div>

      {finished && (
        <section className="card flex flex-wrap items-center justify-between gap-3 border-accent/40 bg-accent-soft/60">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-btn text-white">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-ink">ผ่านด่านที่ {stage} แล้ว! (+20 XP)</h2>
              <p className="text-xs text-muted">จำนวนครั้งที่กดผิด: {mistakes} ครั้ง</p>
            </div>
          </div>
          <button type="button" onClick={() => loadStage(lang, true)} className="btn-primary px-4 py-2 text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            <span>ลุยด่านถัดไป</span>
          </button>
        </section>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-muted">คำศัพท์ ({lang === "zh" ? "จีน" : "อังกฤษ"})</div>
          {pairs.map((p) => {
            const isMatched = matched.includes(p.word);
            const isSel = selWord === p.word;
            return (
              <button
                key={p.word}
                type="button"
                disabled={isMatched}
                onClick={() => {
                  setSelWord(p.word);
                  playSfx("click");
                }}
                className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition ${
                  isMatched
                    ? "border-accent/40 bg-accent-soft/60 opacity-60"
                    : isSel
                      ? "border-accent bg-accent-soft shadow-sm"
                      : "border-line bg-surface hover:border-accent"
                }`}
              >
                <span className={`font-extrabold text-ink ${lang === "zh" ? "font-zh text-lg" : "text-base"}`}>
                  {p.word}
                </span>
                <span className="text-xs font-semibold text-accent">{p.phonetic}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-muted">ความหมาย</div>
          {rightOrder.map((p) => {
            const isMatched = matched.includes(p.word);
            return (
              <button
                key={p.word}
                type="button"
                disabled={isMatched || !selWord}
                onClick={() => handlePickMeaning(p)}
                className={`w-full rounded-xl border p-3.5 text-left text-sm font-semibold transition ${
                  isMatched
                    ? "border-accent/40 bg-accent-soft/60 text-accent opacity-60"
                    : selWord
                      ? "border-line bg-surface text-ink hover:border-accent hover:bg-accent-soft/40"
                      : "border-line bg-surface-2/40 text-muted"
                }`}
              >
                {p.meaning}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
