"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Pause, Play, Repeat, Upload } from "lucide-react";
import { DEMO_SRT_EN, DEMO_SRT_ZH, parseSubtitles, SHADOWING_PACKS, type SubtitleCue } from "@/lib/srt";
import { useLang } from "@/components/LanguageProvider";
import { recordActivity } from "@/lib/activity";
import type { Lang } from "@/types/linguamaster";

export default function ShadowingPage() {
  const { lang, setLang } = useLang();
  const [rawText, setRawText] = useState(DEMO_SRT_ZH);
  const [cues, setCues] = useState<SubtitleCue[]>(() => parseSubtitles(DEMO_SRT_ZH));
  const [activeIdx, setActiveIdx] = useState(0);
  const [rate, setRate] = useState(0.95);
  const [loopAB, setLoopAB] = useState(false);
  const [blindMode, setBlindMode] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopFlag = useRef(false);

  useEffect(() => {
    stop();
    const demo = lang === "zh" ? DEMO_SRT_ZH : DEMO_SRT_EN;
    setRawText(demo);
    setCues(parseSubtitles(demo));
    setActiveIdx(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    return () => {
      stopFlag.current = true;
      audioRef.current?.pause();
    };
  }, []);

  function loadText(newLang: Lang, text: string) {
    stop();
    setLang(newLang);
    setRawText(text);
    const parsed = parseSubtitles(text);
    setCues(parsed);
    setActiveIdx(0);
  }

  function stop() {
    stopFlag.current = true;
    setPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }

  async function playCue(index: number, autoContinue = false) {
    const cue = cues[index];
    if (!cue) return;
    stopFlag.current = false;
    setActiveIdx(index);
    setPlaying(true);

    if (audioRef.current) audioRef.current.pause();
    const params = new URLSearchParams({
      text: cue.text,
      lang: lang === "zh" ? "zh-CN" : "en-US",
      rate: String(rate),
    });
    const audio = new Audio(`/api/tts?${params.toString()}`);
    audioRef.current = audio;

    audio.onended = () => {
      if (stopFlag.current) return;
      recordActivity(lang, "shadowing", 2);
      if (loopAB) {
        setTimeout(() => {
          if (!stopFlag.current) playCue(index, autoContinue);
        }, 650);
      } else if (autoContinue && index + 1 < cues.length) {
        setTimeout(() => {
          if (!stopFlag.current) playCue(index + 1, true);
        }, 450);
      } else {
        setPlaying(false);
      }
    };
    audio.onerror = () => setPlaying(false);
    try {
      await audio.play();
    } catch {
      setPlaying(false);
    }
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const guessedLang: Lang = /[\u4e00-\u9fff]/.test(text) ? "zh" : "en";
      loadText(guessedLang, text);
    };
    reader.readAsText(file, "utf-8");
  }

  const activeCue = cues[activeIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">Subtitle Shadowing Player</h1>
          <p className="text-sm text-muted">
            เลือกบทฝึกตามระดับหรืออัปโหลดไฟล์ .srt / .vtt — ฟังทีละประโยค วนซ้ำ A–B ปรับความเร็ว และซ่อนซับฝึกหู (ใช้เสียง Neural TTS สำหรับฝึกจังหวะการพูด)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="btn-primary cursor-pointer">
            <Upload className="h-4 w-4" />
            <span>อัปโหลด .srt / .vtt</span>
            <input type="file" accept=".srt,.vtt,.txt" onChange={handleFile} className="sr-only" />
          </label>
        </div>
      </div>

      {/* Graded Shadowing Packs */}
      <div className="flex flex-wrap gap-2">
        {SHADOWING_PACKS[lang].map((pack) => {
          const active = rawText.trim() === pack.srt.trim();
          return (
            <button
              key={pack.id}
              type="button"
              onClick={() => loadText(lang, pack.srt)}
              className={active ? "btn-primary px-3 py-1.5 text-xs" : "btn-outline px-3 py-1.5 text-xs"}
            >
              <span>{pack.level} · {pack.title}</span>
            </button>
          );
        })}
      </div>

      {/* Controls Bar */}
      <section className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {playing ? (
              <button type="button" onClick={stop} className="btn-primary">
                <Pause className="h-4 w-4" />
                <span>หยุด</span>
              </button>
            ) : (
              <button type="button" onClick={() => playCue(activeIdx, true)} className="btn-primary">
                <Play className="h-4 w-4" />
                <span>เล่นต่อเนื่อง</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setLoopAB((v) => !v)}
              className={loopAB ? "btn-primary px-3 py-2 text-xs" : "btn-outline px-3 py-2 text-xs"}
            >
              <Repeat className="h-3.5 w-3.5" />
              <span>วนซ้ำประโยค A–B: {loopAB ? "เปิด" : "ปิด"}</span>
            </button>
            <button
              type="button"
              onClick={() => setBlindMode((v) => !v)}
              className={blindMode ? "btn-primary px-3 py-2 text-xs" : "btn-outline px-3 py-2 text-xs"}
            >
              {blindMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{blindMode ? "ซ่อนซับ (Blind)" : "แสดงซับ"}</span>
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-muted">ความเร็ว:</span>
            {[0.7, 0.85, 0.95, 1.15].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRate(r)}
                className={rate === r ? "btn-primary px-2.5 py-1 text-xs" : "btn-outline px-2.5 py-1 text-xs"}
              >
                {r}x
              </button>
            ))}
          </div>
        </div>

        {/* Active Cue Stage */}
        {activeCue && (
          <div className="rounded-2xl border border-accent/30 bg-accent-soft/60 p-6 text-center">
            <span className="chip">{activeCue.timestamp} · ประโยค {activeIdx + 1}/{cues.length}</span>
            <p
              className={`mt-3 text-2xl font-bold leading-relaxed text-ink transition ${
                lang === "zh" ? "font-zh" : "font-serif"
              } ${blindMode ? "blur-md select-none hover:blur-none" : ""}`}
            >
              {activeCue.text}
            </p>
            <p className="mt-2 text-xs text-muted">
              {blindMode ? "โหมดฟังตาบอด: นำเมาส์ชี้ข้อความเพื่อแอบดูเฉลย" : "คลิกที่คำภาษาอังกฤษหรือจีนด้านล่างเพื่อเปิดดู IPA / Tone Sandhi"}
            </p>
          </div>
        )}
      </section>

      {/* Cue Timeline */}
      <section className="card space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">ไทม์ไลน์ประโยค ({cues.length} ประโยค)</h2>
        </div>
        <div className="divide-y divide-line">
          {cues.map((cue, i) => {
            const isActive = i === activeIdx;
            const tokens = lang === "en" ? cue.text.split(/(\s+)/) : Array.from(cue.text);
            return (
              <div
                key={cue.index}
                className={`flex flex-wrap items-start gap-3 py-3 transition ${
                  isActive ? "rounded-xl bg-accent-soft/50 px-3" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => playCue(i, false)}
                  className={isActive ? "btn-primary px-2.5 py-1.5 text-xs" : "btn-outline px-2.5 py-1.5 text-xs"}
                  aria-label={`เล่นประโยคที่ ${i + 1}`}
                >
                  <Play className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{cue.timestamp}</span>
                </button>
                <div className={`flex-1 leading-relaxed ${lang === "zh" ? "font-zh text-lg" : "text-sm"} ${blindMode && !isActive ? "blur-sm" : ""}`}>
                  {lang === "en"
                    ? tokens.map((tok, ti) => {
                        const clean = tok.replace(/[^A-Za-z']/g, "");
                        if (clean.length < 2) return <span key={ti}>{tok}</span>;
                        return (
                          <Link
                            key={ti}
                            href={`/dict/en/${encodeURIComponent(clean.toLowerCase())}`}
                            className="hover:text-accent hover:underline"
                          >
                            {tok}
                          </Link>
                        );
                      })
                    : tokens.map((ch, ci) =>
                        /[\u4e00-\u9fff]/.test(ch) ? (
                          <Link
                            key={ci}
                            href={`/dict/zh/${encodeURIComponent(ch)}`}
                            className="hover:text-accent hover:underline"
                          >
                            {ch}
                          </Link>
                        ) : (
                          <span key={ci}>{ch}</span>
                        )
                      )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Paste Custom SRT */}
      <details className="card">
        <summary className="cursor-pointer text-sm font-bold text-ink">วางโค้ดซับไตเติล .srt / .vtt เอง</summary>
        <div className="mt-3 space-y-2">
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={5}
            className="w-full rounded-xl border border-line bg-surface p-3 font-mono text-xs text-ink outline-none focus:border-accent"
          />
          <button type="button" onClick={() => loadText(lang, rawText)} className="btn-primary px-3 py-1.5 text-xs">
            แปลงเป็นไทม์ไลน์
          </button>
        </div>
      </details>
    </div>
  );
}
