"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, PenTool, Play } from "lucide-react";
import { fetchRadicals } from "@/lib/api";
import { SpeakButton } from "@/components/SpeakButton";
import { TonePinyin } from "@/components/TonePinyin";
import { recordActivity } from "@/lib/activity";
import type { RadicalCharItem, RadicalSummary } from "@/types/linguamaster";

declare global {
  interface Window {
    HanziWriter?: {
      create: (
        el: HTMLElement,
        char: string,
        opts: Record<string, unknown>
      ) => {
        animateCharacter: () => void;
        quiz: (opts?: Record<string, unknown>) => void;
      };
    };
  }
}

export default function RadicalsPage() {
  const [radicals, setRadicals] = useState<RadicalSummary[]>([]);
  const [activeRad, setActiveRad] = useState("女");
  const [radMeta, setRadMeta] = useState<{ char: string; nameTh: string; descTh: string } | null>(null);
  const [chars, setChars] = useState<RadicalCharItem[]>([]);
  const [selectedChar, setSelectedChar] = useState("好");

  useEffect(() => {
    recordActivity("zh", "radicals", 1);
  }, [selectedChar]);
  const [hwReady, setHwReady] = useState(false);
  const [quizStatus, setQuizStatus] = useState("");
  const targetRef = useRef<HTMLDivElement>(null);
  const writerRef = useRef<{ animateCharacter: () => void; quiz: (opts?: Record<string, unknown>) => void } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.HanziWriter) setHwReady(true);
    fetchRadicals()
      .then((res) => setRadicals(res.radicals ?? []))
      .catch(() => setRadicals([]));
  }, []);

  useEffect(() => {
    fetchRadicals(activeRad)
      .then((res) => {
        setRadMeta(res.radical ?? null);
        const list = res.chars ?? [];
        setChars(list);
        if (list.length > 0 && !list.some((x) => x.char === selectedChar)) {
          setSelectedChar(list[0].char);
        }
      })
      .catch(() => setChars([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRad]);

  useEffect(() => {
    if (!hwReady || !targetRef.current || !window.HanziWriter || !selectedChar) return;
    targetRef.current.innerHTML = "";
    setQuizStatus("");
    try {
      writerRef.current = window.HanziWriter.create(targetRef.current, selectedChar, {
        width: 210,
        height: 210,
        padding: 12,
        showOutline: true,
        strokeAnimationSpeed: 1,
        delayBetweenStrokes: 180,
        strokeColor: "#15803d",
        radicalColor: "#b91c1c",
      });
    } catch {
      writerRef.current = null;
    }
  }, [hwReady, selectedChar]);

  const activeItem = chars.find((c) => c.char === selectedChar);

  return (
    <div className="space-y-6">
      <Script
        src="https://cdn.jsdelivr.net/npm/hanzi-writer@3.5/dist/hanzi-writer.min.js"
        strategy="afterInteractive"
        onLoad={() => setHwReady(true)}
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">Radical Browser &amp; Hanzi Writer</h1>
          <p className="text-sm text-muted">
            สำรวจหมวดนำอักษรจีนยอดนิยม (Make Me a Hanzi · 9,574 ตัว) เพื่อจำโครงสร้างแทนการท่องขีด พร้อมฝึกเขียนลำดับขีดจริง (MIT)
          </p>
        </div>
        <Link href="/radicals/graph" className="btn-primary text-xs">
          <span>เปิดแผนผัง Knowledge Graph</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Radical selector */}
      <section className="card space-y-3">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">เลือกหมวดนำ (Radical)</h2>
        <div className="flex flex-wrap gap-2">
          {radicals.map((r) => (
            <button
              key={r.char}
              type="button"
              onClick={() => setActiveRad(r.char)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-semibold transition ${
                activeRad === r.char
                  ? "border-accent bg-accent-btn text-white"
                  : "border-line bg-surface text-ink hover:border-accent"
              }`}
            >
              <span className="font-zh text-lg">{r.char}</span>
              <span className="text-xs opacity-85">{r.nameTh}</span>
              <span className="text-[11px] opacity-70">({r.count})</span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Character grid */}
        <section className="card space-y-3">
          {radMeta && (
            <div>
              <h2 className="font-zh text-xl font-bold text-ink">
                หมวด {radMeta.char} — {radMeta.nameTh}
              </h2>
              <p className="text-xs text-muted">{radMeta.descTh}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {chars.map((c) => (
              <button
                key={c.char}
                type="button"
                onClick={() => setSelectedChar(c.char)}
                className={`rounded-xl border p-3 text-left transition ${
                  selectedChar === c.char
                    ? "border-accent bg-accent-soft"
                    : "border-line bg-surface hover:border-accent"
                }`}
              >
                <div className="font-zh text-3xl font-bold text-ink">{c.char}</div>
                <div className="mt-0.5 text-xs">
                  <TonePinyin word={c.char} pinyin={c.pinyin} showSandhiBadge={false} />
                </div>
                <div className="mt-1 truncate text-xs text-muted">{c.meaningTh || c.meaningEn}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Live Hanzi Writer Sidebar */}
        <aside className="card flex flex-col items-center gap-4 text-center h-fit lg:sticky lg:top-20">
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-muted">ฝึกเขียนลำดับขีดจริง</div>
            <div className="font-zh text-3xl font-bold text-ink">{selectedChar}</div>
            {activeItem && (
              <>
                <TonePinyin word={activeItem.char} pinyin={activeItem.pinyin} showSandhiBadge={false} />
                <p className="text-xs text-muted">{activeItem.meaningTh || activeItem.meaningEn}</p>
              </>
            )}
          </div>

          <div
            ref={targetRef}
            className="grid h-[210px] w-[210px] place-items-center rounded-2xl border border-line bg-surface-2/40"
            aria-label={`กระดานฝึกเขียนอักษรจีน ${selectedChar}`}
          >
            {!hwReady && <span className="text-xs text-muted">กำลังโหลด Hanzi Writer...</span>}
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              className="btn-primary px-3 py-1.5 text-xs"
              onClick={() => writerRef.current?.animateCharacter()}
            >
              <Play className="h-3.5 w-3.5" />
              <span>ดูลำดับขีด</span>
            </button>
            <button
              type="button"
              className="btn-outline px-3 py-1.5 text-xs"
              onClick={() => {
                setQuizStatus("เริ่มลากเส้นตามลำดับได้เลย");
                writerRef.current?.quiz({
                  onMistake: () => setQuizStatus("ขีดยังไม่ตรง ลองลากใหม่อีกครั้ง"),
                  onComplete: () => setQuizStatus(`เขียน "${selectedChar}" ครบถูกลำดับขีดแล้ว`),
                });
              }}
            >
              <PenTool className="h-3.5 w-3.5" />
              <span>ทดสอบลากขีด</span>
            </button>
            <SpeakButton text={selectedChar} lang="zh" rate={0.85} />
          </div>

          {quizStatus && <p className="text-xs font-semibold text-accent">{quizStatus}</p>}
          {activeItem?.etymHint && (
            <p className="rounded-xl bg-surface-2 px-3 py-2 text-xs text-muted">ที่มา: {activeItem.etymHint}</p>
          )}
          <Link
            href={`/dict/zh/${encodeURIComponent(selectedChar)}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline"
          >
            <span>ดูรากศัพท์ &amp; ประโยคตัวอย่างเต็ม</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
