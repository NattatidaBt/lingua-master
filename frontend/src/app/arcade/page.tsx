"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  Flame,
  Gamepad2,
  Gauge,
  Heart,
  HelpCircle,
  Keyboard,
  RefreshCw,
  Shield,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { SpeakButton } from "@/components/SpeakButton";
import {
  buildBossChallenge,
  checkSpelling,
  HERO_POOL,
  shuffleArray,
  SPEED_POOL,
  SPELLING_POOL,
  type ArcadeMode,
  type BossRound,
  type HeroItem,
  type SpeedItem,
  type SpellingItem,
} from "@/lib/arcade-games";
import { DEFAULT_ELO, eloToBand, readEloState, recordEloResult } from "@/lib/elo";
import { addDailyXp, recordActivity } from "@/lib/activity";
import { addMistake } from "@/lib/mistakes";
import { playSfx } from "@/lib/sfx";

interface MatchPair {
  word: string;
  phonetic: string;
  meaning: string;
}

const BOSS_WINS_KEY = "lm_next_boss_wins_v1";

const FALLBACK_PAIRS: Record<"en" | "zh", MatchPair[]> = {
  en: [
    { word: "schedule", phonetic: "/ˈskɛdʒuːl/", meaning: "ตารางเวลา" },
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

export default function ArcadePage() {
  const { lang } = useLang();
  const [mode, setMode] = useState<ArcadeMode>("match");
  const [learnerElo, setLearnerElo] = useState(DEFAULT_ELO);
  const [bossWins, setBossWins] = useState(0);
  const [combo, setCombo] = useState(0);

  // Mode 1: Match Pairs
  const [pairs, setPairs] = useState<MatchPair[]>([]);
  const [rightOrder, setRightOrder] = useState<MatchPair[]>([]);
  const [selWord, setSelWord] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(1);

  // Mode 2: Tone / Stress Hero
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroDeck, setHeroDeck] = useState<HeroItem[]>([]);
  const [heroPicked, setHeroPicked] = useState<number | null>(null);

  // Mode 3: Spelling Bee
  const [spellIdx, setSpellIdx] = useState(0);
  const [spellDeck, setSpellDeck] = useState<SpellingItem[]>([]);
  const [spellInput, setSpellInput] = useState("");
  const [spellHint, setSpellHint] = useState(false);
  const [spellChecked, setSpellChecked] = useState<boolean | null>(null);

  // Mode 4: Speed Listening (1.0x -> 1.4x)
  const [speedIdx, setSpeedIdx] = useState(0);
  const [speedDeck, setSpeedDeck] = useState<SpeedItem[]>([]);
  const [speedOptions, setSpeedOptions] = useState<string[]>([]);
  const [speedPicked, setSpeedPicked] = useState<string | null>(null);
  const [speedScore, setSpeedScore] = useState(0);

  // Mode 5: Boss Challenge (6 mixed rounds, 3 hearts)
  const [bossRounds, setBossRounds] = useState<BossRound[]>([]);
  const [bossIdx, setBossIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [bossDone, setBossDone] = useState<"win" | "lose" | null>(null);
  const [bossPicked, setBossPicked] = useState<string | number | null>(null);
  const [bossSpellInput, setBossSpellInput] = useState("");
  const [bossSpeedOpts, setBossSpeedOpts] = useState<string[]>([]);

  const loadMatchStage = useCallback(async (targetLang: "en" | "zh", nextStage = false) => {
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
      setRightOrder(shuffleArray(chosen));
    } catch {
      const fallback = FALLBACK_PAIRS[targetLang];
      setPairs(fallback);
      setRightOrder(shuffleArray(fallback));
    } finally {
      setLoading(false);
    }
  }, []);

  const resetBoss = useCallback((targetLang: "en" | "zh") => {
    const rounds = buildBossChallenge(targetLang);
    setBossRounds(rounds);
    setBossIdx(0);
    setHearts(3);
    setBossDone(null);
    setBossPicked(null);
    setBossSpellInput("");
    if (rounds[0]?.kind === "speed" && rounds[0].speed) {
      setBossSpeedOpts(shuffleArray([rounds[0].speed.correctTh, ...rounds[0].speed.distractorsTh]));
    }
  }, []);

  useEffect(() => {
    setLearnerElo(readEloState().learner[lang]);
    try {
      setBossWins(Number(window.localStorage.getItem(BOSS_WINS_KEY) || "0") || 0);
    } catch {
      // ignore
    }
    setCombo(0);
    setStage(1);
    loadMatchStage(lang, false);

    setHeroDeck(shuffleArray(HERO_POOL[lang]));
    setHeroIdx(0);
    setHeroPicked(null);

    setSpellDeck(shuffleArray(SPELLING_POOL[lang]));
    setSpellIdx(0);
    setSpellInput("");
    setSpellHint(false);
    setSpellChecked(null);

    const sp = shuffleArray(SPEED_POOL[lang]);
    setSpeedDeck(sp);
    setSpeedIdx(0);
    setSpeedPicked(null);
    setSpeedScore(0);
    if (sp[0]) setSpeedOptions(shuffleArray([sp[0].correctTh, ...sp[0].distractorsTh]));

    resetBoss(lang);
  }, [lang, loadMatchStage, resetBoss]);

  function bumpElo(itemKey: string, ok: boolean) {
    const next = recordEloResult(lang, itemKey, ok);
    setLearnerElo(next.learner[lang]);
    setCombo((c) => (ok ? c + 1 : 0));
  }

  // --- Match Pairs handler ---
  function handlePickMeaning(target: MatchPair) {
    if (!selWord || matched.includes(target.word)) return;
    if (selWord === target.word) {
      const nextMatched = [...matched, target.word];
      setMatched(nextMatched);
      setSelWord(null);
      bumpElo(target.word, true);
      playSfx("ok");
      if (nextMatched.length === pairs.length) {
        recordActivity(lang, "arcade", 20);
      }
    } else {
      setMistakes((m) => m + 1);
      bumpElo(target.word, false);
      playSfx("bad");
    }
  }

  // --- Hero handler ---
  const curHero = heroDeck[heroIdx % Math.max(1, heroDeck.length)];
  function answerHero(val: number) {
    if (!curHero || heroPicked !== null) return;
    setHeroPicked(val);
    const ok = val === curHero.answer;
    bumpElo(`hero:${curHero.word}`, ok);
    recordActivity(lang, "arcade", ok ? 5 : 1, ok ? 1 : 0);
    playSfx(ok ? "ok" : "bad");
    if (!ok) {
      addMistake({
        lang,
        kind: "ear",
        original: `ตอบตัวเลือก ${val}`,
        target: `${curHero.word} (${curHero.phonetic})`,
        noteTh: curHero.tip,
      });
    }
  }

  // --- Spelling Bee handler ---
  const curSpell = spellDeck[spellIdx % Math.max(1, spellDeck.length)];
  function submitSpelling() {
    if (!curSpell || !spellInput.trim() || spellChecked !== null) return;
    const ok = checkSpelling(spellInput, curSpell);
    setSpellChecked(ok);
    bumpElo(`spell:${curSpell.word}`, ok);
    recordActivity(lang, "arcade", ok ? 8 : 2, ok ? 1 : 0);
    playSfx(ok ? "ok" : "bad");
  }

  // --- Speed Listening handler ---
  const curSpeed = speedDeck[speedIdx];
  const speedRate = Number((1.0 + speedIdx * 0.1).toFixed(1));
  const speedFinished = speedIdx >= speedDeck.length && speedDeck.length > 0;

  function answerSpeed(choice: string) {
    if (!curSpeed || speedPicked !== null) return;
    setSpeedPicked(choice);
    const ok = choice === curSpeed.correctTh;
    if (ok) setSpeedScore((s) => s + 1);
    bumpElo(`speed:${speedIdx}`, ok);
    recordActivity(lang, "arcade", ok ? 6 : 1, ok ? 1 : 0);
    playSfx(ok ? "ok" : "bad");
  }

  function nextSpeed() {
    const nextIdx = speedIdx + 1;
    setSpeedIdx(nextIdx);
    setSpeedPicked(null);
    if (speedDeck[nextIdx]) {
      setSpeedOptions(shuffleArray([speedDeck[nextIdx].correctTh, ...speedDeck[nextIdx].distractorsTh]));
    } else {
      addDailyXp(25);
    }
  }

  // --- Boss Challenge handlers ---
  const curBoss = bossRounds[bossIdx];
  const bossHpPct = useMemo(
    () => Math.max(0, Math.round(((bossRounds.length - bossIdx) / Math.max(1, bossRounds.length)) * 100)),
    [bossRounds.length, bossIdx]
  );

  function resolveBossTurn(ok: boolean, pickedVal: string | number) {
    if (bossPicked !== null || bossDone) return;
    setBossPicked(pickedVal);
    bumpElo(`boss:${bossIdx}`, ok);
    playSfx(ok ? "ok" : "bad");
    if (!ok) {
      setHearts((h) => {
        const nextH = h - 1;
        if (nextH <= 0) setBossDone("lose");
        return nextH;
      });
    }
  }

  function advanceBoss() {
    if (bossDone) return;
    const nextI = bossIdx + 1;
    if (nextI >= bossRounds.length) {
      setBossDone("win");
      recordActivity(lang, "arcade", 60, 1);
      const nextWins = bossWins + 1;
      setBossWins(nextWins);
      try {
        window.localStorage.setItem(BOSS_WINS_KEY, String(nextWins));
      } catch {
        // ignore
      }
      playSfx("ok");
      return;
    }
    setBossIdx(nextI);
    setBossPicked(null);
    setBossSpellInput("");
    const nr = bossRounds[nextI];
    if (nr?.kind === "speed" && nr.speed) {
      setBossSpeedOpts(shuffleArray([nr.speed.correctTh, ...nr.speed.distractorsTh]));
    }
  }

  const matchFinished = pairs.length > 0 && matched.length === pairs.length;

  const MODES: { id: ArcadeMode; label: string; desc: string; icon: typeof Gamepad2 }[] = [
    { id: "match", label: "จับคู่คำศัพท์", desc: "จับคู่ 5 คำจากฐานข้อมูลจริง", icon: Gamepad2 },
    {
      id: "hero",
      label: lang === "zh" ? "Tone Hero" : "Stress Hero",
      desc: lang === "zh" ? "ฟังเสียงแล้วกดวรรณยุกต์ 1–4" : "ฟังเสียงแล้วจับพยางค์เน้น",
      icon: Activity,
    },
    {
      id: "spelling",
      label: "Spelling Bee",
      desc: lang === "zh" ? "ฟังแล้วพิมพ์พินอินให้ถูก" : "ฟังแล้วสะกดคำอังกฤษให้เป๊ะ",
      icon: Keyboard,
    },
    { id: "speed", label: "ฟังเร็วแข่งเวลา", desc: "เร็วขึ้นเรื่อยๆ 1.0x → 1.4x", icon: Gauge },
    { id: "boss", label: "ด่านบอส (รวมทุกทักษะ)", desc: "6 รอบ · 3 หัวใจ · +60 XP", icon: Shield },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-bold text-ink">
            อาร์เคด &amp; ด่านบอส ({lang === "zh" ? "中文" : "English"})
          </h1>
          <p className="text-sm text-muted">
            ฝึกครบ 5 เกมไม่ซ้ำเดิม ปรับระดับตามคะแนน Elo และเก็บ XP ทุกตา
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip-amber">
            Elo {learnerElo} · {eloToBand(lang, learnerElo)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-bold text-ink">
            <Flame className="h-3.5 w-3.5 text-amber-600" />
            <span>Combo {combo}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-bold text-accent">
            <Trophy className="h-3.5 w-3.5" />
            <span>ชนะบอส {bossWins}</span>
          </span>
        </div>
      </div>

      {/* Mode Selector Grid */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                playSfx("click");
              }}
              className={`rounded-2xl border p-3.5 text-left transition ${
                active
                  ? "border-accent bg-accent-soft/70 shadow-sm"
                  : "border-line bg-surface hover:border-accent"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-accent" : "text-muted"}`} />
              <div className="mt-2 text-xs font-extrabold text-ink">{m.label}</div>
              <div className="mt-0.5 text-[11px] leading-snug text-muted">{m.desc}</div>
            </button>
          );
        })}
      </div>

      {lang === "zh" && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/50 px-4 py-2.5 text-xs">
          <span className="font-semibold text-muted">อยากแข่งเขียนลำดับขีดอักษรจีนด้วย Hanzi Writer?</span>
          <Link href="/radicals" className="font-bold text-accent hover:underline">
            เปิดหน้าเขียนอักษรจีน →
          </Link>
        </div>
      )}

      {/* MODE 1: MATCH PAIRS */}
      {mode === "match" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="chip">ด่าน {stage} · พลาด {mistakes}</span>
            <button
              type="button"
              onClick={() => loadMatchStage(lang, false)}
              disabled={loading}
              className="btn-outline px-3 py-1.5 text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>สุ่มด่านใหม่</span>
            </button>
          </div>

          {matchFinished && (
            <section className="card flex flex-wrap items-center justify-between gap-3 border-accent/40 bg-accent-soft/60">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-btn text-white">
                  <Trophy className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-ink">ผ่านด่านที่ {stage} แล้ว! (+20 XP)</h2>
                  <p className="text-xs text-muted">กดผิด {mistakes} ครั้ง</p>
                </div>
              </div>
              <button type="button" onClick={() => loadMatchStage(lang, true)} className="btn-primary px-4 py-2 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ลุยด่านถัดไป</span>
              </button>
            </section>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2.5">
              <div className="text-xs font-extrabold text-muted">คำศัพท์</div>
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
      )}

      {/* MODE 2: TONE HERO / STRESS HERO */}
      {mode === "hero" && curHero && (
        <section className="card mx-auto max-w-xl space-y-5 p-6 text-center">
          <div className="flex items-center justify-between">
            <span className="chip">{lang === "zh" ? "Tone Hero" : "Stress Hero"}</span>
            <span className="text-xs font-bold text-muted">ข้อ {(heroIdx % heroDeck.length) + 1}/{heroDeck.length}</span>
          </div>
          <div className={`text-5xl font-bold text-ink ${lang === "zh" ? "font-zh" : "font-serif"}`}>
            {curHero.word}
          </div>
          <p className="text-sm font-semibold text-muted">{curHero.meaningTh}</p>
          <div className="flex justify-center">
            <SpeakButton text={curHero.word} lang={lang} label="ฟังเสียงคำนี้" />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {curHero.choices.map((c) => {
              let cls = "border-line bg-surface hover:border-accent";
              if (heroPicked !== null) {
                if (c.value === curHero.answer) cls = "border-green-600 bg-green-50 text-green-900 dark:bg-green-500/20 dark:text-green-200";
                else if (c.value === heroPicked) cls = "border-red-500 bg-red-50 text-red-900 dark:bg-red-500/20 dark:text-red-200";
              }
              return (
                <button
                  key={c.value}
                  type="button"
                  disabled={heroPicked !== null}
                  onClick={() => answerHero(c.value)}
                  className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${cls}`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          {heroPicked !== null && (
            <div className="space-y-3 rounded-xl border border-line bg-surface-2/60 p-4 text-sm">
              <p className="font-extrabold text-ink">
                {heroPicked === curHero.answer ? "แม่นมาก! (+5 XP)" : "ยังไม่ตรง ลองฟังอีกทีนะครับ"} ·{" "}
                <span className="text-accent">{curHero.phonetic}</span>
              </p>
              <p className="text-xs text-muted">{curHero.tip}</p>
              <button
                type="button"
                onClick={() => {
                  setHeroIdx((i) => i + 1);
                  setHeroPicked(null);
                }}
                className="btn-primary px-4 py-2 text-xs"
              >
                <span>คำถัดไป</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* MODE 3: SPELLING BEE */}
      {mode === "spelling" && curSpell && (
        <section className="card mx-auto max-w-xl space-y-5 p-6 text-center">
          <div className="flex items-center justify-between">
            <span className="chip">{curSpell.level} · Spelling Bee</span>
            <span className="text-xs font-bold text-muted">คำที่ {(spellIdx % spellDeck.length) + 1}/{spellDeck.length}</span>
          </div>
          <p className="text-lg font-extrabold text-ink">ความหมาย: {curSpell.meaningTh}</p>
          {lang === "zh" && <div className="font-zh text-4xl font-bold text-ink">{curSpell.word}</div>}
          <div className="flex justify-center gap-2">
            <SpeakButton text={curSpell.word} lang={lang} label="ฟังเสียงแล้วสะกด" />
            <button
              type="button"
              onClick={() => setSpellHint(true)}
              className="btn-outline px-3 py-1.5 text-xs"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>ขออักษรใบ้</span>
            </button>
          </div>
          {spellHint && (
            <p className="text-xs font-bold text-accent">
              คำใบ้: ขึ้นต้นด้วย “{curSpell.answer.slice(0, 2)}…” ({curSpell.answer.length} ตัวอักษร)
            </p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitSpelling();
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              value={spellInput}
              onChange={(e) => setSpellInput(e.target.value)}
              disabled={spellChecked !== null}
              placeholder={lang === "zh" ? "พิมพ์พินอินไม่ต้องใส่วรรณยุกต์ เช่น nihao" : "พิมพ์คำศัพท์ภาษาอังกฤษ…"}
              className="min-w-[200px] flex-1 rounded-xl border border-line bg-surface px-4 py-2.5 text-center text-base font-bold text-ink outline-none focus:border-accent"
            />
            <button type="submit" disabled={!spellInput.trim() || spellChecked !== null} className="btn-primary px-5 py-2.5 text-xs">
              ตรวจคำสะกด
            </button>
          </form>

          {spellChecked !== null && (
            <div className="space-y-3 rounded-xl border border-line bg-surface-2/60 p-4 text-sm">
              <p className="font-extrabold text-ink">
                {spellChecked ? "สะกดเป๊ะ! (+8 XP)" : "ยังไม่ถูกนะ ลองดูเฉลยด้านล่าง"}
              </p>
              <p className="text-base font-bold text-accent">
                {curSpell.word} · {curSpell.displayPhonetic} ({curSpell.answer})
              </p>
              <button
                type="button"
                onClick={() => {
                  setSpellIdx((i) => i + 1);
                  setSpellInput("");
                  setSpellHint(false);
                  setSpellChecked(null);
                }}
                className="btn-primary px-4 py-2 text-xs"
              >
                <span>คำถัดไป</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* MODE 4: SPEED LISTENING */}
      {mode === "speed" && (
        <section className="card mx-auto max-w-xl space-y-5 p-6">
          {speedFinished ? (
            <div className="space-y-3 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent-btn text-white">
                <Trophy className="h-6 w-6" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-ink">
                จบด่านฟังเร็ว! คะแนน {speedScore}/{speedDeck.length} (+25 XP)
              </h2>
              <button
                type="button"
                onClick={() => {
                  const fresh = shuffleArray(SPEED_POOL[lang]);
                  setSpeedDeck(fresh);
                  setSpeedIdx(0);
                  setSpeedPicked(null);
                  setSpeedScore(0);
                  if (fresh[0]) setSpeedOptions(shuffleArray([fresh[0].correctTh, ...fresh[0].distractorsTh]));
                }}
                className="btn-primary px-5 py-2 text-xs"
              >
                เล่นรอบใหม่
              </button>
            </div>
          ) : (
            curSpeed && (
              <>
                <div className="flex items-center justify-between">
                  <span className="chip-amber">ความเร็ว {speedRate}x</span>
                  <span className="text-xs font-bold text-muted">
                    ข้อ {speedIdx + 1}/{speedDeck.length} · ถูก {speedScore}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2/60 p-4">
                  <p className="text-sm font-semibold text-ink">กดฟังประโยคความเร็ว {speedRate}x แล้วเลือกความหมายที่ตรงกัน</p>
                  <SpeakButton text={curSpeed.text} lang={lang} rate={speedRate} label={`ฟัง (${speedRate}x)`} />
                </div>
                <div className="grid gap-2">
                  {speedOptions.map((opt) => {
                    let cls = "border-line bg-surface hover:border-accent";
                    if (speedPicked !== null) {
                      if (opt === curSpeed.correctTh) cls = "border-green-600 bg-green-50 text-green-900 dark:bg-green-500/20 dark:text-green-200";
                      else if (opt === speedPicked) cls = "border-red-500 bg-red-50 text-red-900 dark:bg-red-500/20 dark:text-red-200";
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={speedPicked !== null}
                        onClick={() => answerSpeed(opt)}
                        className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {speedPicked !== null && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/50 p-3 text-xs">
                    <span className={`font-bold text-ink ${lang === "zh" ? "font-zh text-sm" : ""}`}>
                      ประโยคเต็ม: {curSpeed.text}
                    </span>
                    <button type="button" onClick={nextSpeed} className="btn-primary px-3 py-1.5 text-xs">
                      <span>{speedIdx + 1 >= speedDeck.length ? "สรุปคะแนน" : "ข้อถัดไป"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </>
            )
          )}
        </section>
      )}

      {/* MODE 5: BOSS CHALLENGE */}
      {mode === "boss" && (
        <section className="card mx-auto max-w-xl space-y-5 p-6">
          {/* Boss Header + Hearts */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-accent" />
                <span className="text-sm font-extrabold text-ink">
                  ด่านบอส · รอบ {Math.min(bossIdx + 1, bossRounds.length)}/{bossRounds.length}
                </span>
              </div>
              <div className="flex items-center gap-1" aria-label={`เหลือพลังชีวิต ${hearts} จาก 3`}>
                {[0, 1, 2].map((i) => (
                  <Heart
                    key={i}
                    className={`h-4 w-4 ${i < hearts ? "fill-red-600 text-red-600" : "text-line"}`}
                  />
                ))}
              </div>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${bossDone === "win" ? 0 : bossHpPct}%` }}
              />
            </div>
          </div>

          {bossDone ? (
            <div className="space-y-3 py-4 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent-btn text-white">
                <Trophy className="h-6 w-6" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-ink">
                {bossDone === "win" ? "พิชิตด่านบอสสำเร็จ! (+60 XP)" : "พลังชีวิตหมดแล้ว ลองท้าสู้ใหม่อีกครั้ง!"}
              </h2>
              <p className="text-xs text-muted">
                {bossDone === "win"
                  ? `คุณผ่านครบทั้ง 6 รอบแบบผสมทุกทักษะ เหลือ ${hearts} หัวใจ`
                  : "ฝึกอุ่นเครื่องในโหมดอื่นสักครู่ แล้วกลับมาท้าบอสใหม่ได้เลย"}
              </p>
              <button type="button" onClick={() => resetBoss(lang)} className="btn-primary px-5 py-2 text-xs">
                ท้าด่านบอสอีกครั้ง
              </button>
            </div>
          ) : (
            curBoss && (
              <div className="space-y-4">
                {curBoss.kind === "hero" && curBoss.hero && (
                  <>
                    <span className="chip">{lang === "zh" ? "บอสทดสอบวรรณยุกต์" : "บอสทดสอบพยางค์เน้น"}</span>
                    <div className="text-center space-y-2">
                      <div className={`text-4xl font-bold text-ink ${lang === "zh" ? "font-zh" : "font-serif"}`}>
                        {curBoss.hero.word}
                      </div>
                      <p className="text-xs text-muted">{curBoss.hero.meaningTh}</p>
                      <div className="flex justify-center">
                        <SpeakButton text={curBoss.hero.word} lang={lang} label="ฟังเสียง" />
                      </div>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {curBoss.hero.choices.map((c) => {
                        let cls = "border-line bg-surface hover:border-accent";
                        if (bossPicked !== null) {
                          if (c.value === curBoss.hero!.answer) cls = "border-green-600 bg-green-50 dark:bg-green-500/20";
                          else if (c.value === bossPicked) cls = "border-red-500 bg-red-50 dark:bg-red-500/20";
                        }
                        return (
                          <button
                            key={c.value}
                            type="button"
                            disabled={bossPicked !== null}
                            onClick={() => resolveBossTurn(c.value === curBoss.hero!.answer, c.value)}
                            className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${cls}`}
                          >
                            {c.label}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {curBoss.kind === "spelling" && curBoss.spelling && (
                  <>
                    <span className="chip">บอสทดสอบการสะกดคำ</span>
                    <div className="text-center space-y-2">
                      <p className="text-base font-extrabold text-ink">{curBoss.spelling.meaningTh}</p>
                      {lang === "zh" && <div className="font-zh text-3xl font-bold text-ink">{curBoss.spelling.word}</div>}
                      <div className="flex justify-center">
                        <SpeakButton text={curBoss.spelling.word} lang={lang} label="ฟังเสียง" />
                      </div>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!bossSpellInput.trim()) return;
                        resolveBossTurn(checkSpelling(bossSpellInput, curBoss.spelling!), bossSpellInput);
                      }}
                      className="flex gap-2"
                    >
                      <input
                        value={bossSpellInput}
                        onChange={(e) => setBossSpellInput(e.target.value)}
                        disabled={bossPicked !== null}
                        placeholder={lang === "zh" ? "พิมพ์พินอิน…" : "พิมพ์คำศัพท์…"}
                        className="flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-sm font-bold text-ink outline-none focus:border-accent"
                      />
                      <button type="submit" disabled={!bossSpellInput.trim() || bossPicked !== null} className="btn-primary px-4 py-2 text-xs">
                        โจมตี!
                      </button>
                    </form>
                    {bossPicked !== null && (
                      <p className="text-center text-xs font-bold text-accent">
                        เฉลย: {curBoss.spelling.word} ({curBoss.spelling.answer})
                      </p>
                    )}
                  </>
                )}

                {curBoss.kind === "speed" && curBoss.speed && (
                  <>
                    <span className="chip">บอสทดสอบฟังเร็ว (1.2x)</span>
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/60 p-3">
                      <span className="text-xs font-semibold text-ink">ฟังแล้วเลือกความหมายที่ถูกต้อง</span>
                      <SpeakButton text={curBoss.speed.text} lang={lang} rate={1.2} label="ฟัง (1.2x)" />
                    </div>
                    <div className="grid gap-2">
                      {bossSpeedOpts.map((opt) => {
                        let cls = "border-line bg-surface hover:border-accent";
                        if (bossPicked !== null) {
                          if (opt === curBoss.speed!.correctTh) cls = "border-green-600 bg-green-50 dark:bg-green-500/20";
                          else if (opt === bossPicked) cls = "border-red-500 bg-red-50 dark:bg-red-500/20";
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={bossPicked !== null}
                            onClick={() => resolveBossTurn(opt === curBoss.speed!.correctTh, opt)}
                            className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {bossPicked !== null && (
                  <div className="flex justify-end">
                    <button type="button" onClick={advanceBoss} className="btn-primary px-4 py-2 text-xs">
                      <span>{bossIdx + 1 >= bossRounds.length ? "ปิดฉากบอส!" : "รอบต่อไป"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )
          )}
        </section>
      )}
    </div>
  );
}
