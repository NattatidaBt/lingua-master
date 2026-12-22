"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, Mic, Square, Play } from "lucide-react";
import {
  buildDemoLearnerContour,
  buildReferenceContour,
  compareToneContours,
  detectPitchHz,
  normalizeToChaoScale,
  type PitchPoint,
  type ToneComparison,
} from "@/lib/pitch";
import { SpeakButton } from "@/components/SpeakButton";
import { TonePinyin } from "@/components/TonePinyin";
import { recordActivity } from "@/lib/activity";

interface TonePreset {
  id: string;
  word: string;
  pinyin: string;
  meaningTh: string;
  tones: (1 | 2 | 3 | 4 | 5)[];
  note: string;
}

const PRESETS: TonePreset[] = [
  { id: "t1", word: "妈", pinyin: "mā", meaningTh: "แม่ (เสียง 1 สูงเรียบ 5–5)", tones: [1], note: "คุมระดับเสียงให้สูงสม่ำเสมอไม่ตกปลาย" },
  { id: "t2", word: "麻", pinyin: "má", meaningTh: "ป่าน (เสียง 2 ไต่ขึ้น 3–5)", tones: [2], note: "เริ่มระดับกลางแล้วยกเสียงขึ้นเหมือนถามว่า 'หา?'" },
  { id: "t3", word: "马", pinyin: "mǎ", meaningTh: "ม้า (เสียง 3 ลง–ขึ้น 2–1–4)", tones: [3], note: "กดเสียงให้ต่ำที่สุดก่อนแล้วค่อยตวัดขึ้น" },
  { id: "t4", word: "骂", pinyin: "mà", meaningTh: "ดุ / ด่า (เสียง 4 ตกสั้น 5–1)", tones: [4], note: "เริ่มสูงแล้วทิ้งเสียงลงเร็วและหนักแน่น" },
  { id: "s-nihao", word: "你好", pinyin: "nǐ hǎo", meaningTh: "สวัสดี (Sandhi 3+3 → 2+3)", tones: [3, 3], note: "รูปเขียนเป็นเสียง 3 คู่ แต่พูดจริงพยางค์หน้ายกเป็นเสียง 2 (ní hǎo)" },
  { id: "s-bushi", word: "不是", pinyin: "bù shì", meaningTh: "ไม่ใช่ (Sandhi 不 → bú)", tones: [2, 4], note: "ไม่ (不) อยู่หน้าเสียง 4 เปลี่ยนเป็นเสียง 2 (bú shì)" },
  { id: "s-yiding", word: "一定", pinyin: "yī dìng", meaningTh: "แน่นอน (Sandhi 一 → yí)", tones: [2, 4], note: "หนึ่ง (一) อยู่หน้าเสียง 4 เปลี่ยนเป็นเสียง 2 (yí dìng)" },
  { id: "s-yitian", word: "一天", pinyin: "yī tiān", meaningTh: "หนึ่งวัน (Sandhi 一 → yì)", tones: [4, 1], note: "หนึ่ง (一) อยู่หน้าเสียง 1 เปลี่ยนเป็นเสียง 4 (yì tiān)" },
];

function toSvgPath(points: PitchPoint[], width: number, height: number, padX = 44, padY = 24): string {
  if (points.length === 0) return "";
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  return points
    .map((p, i) => {
      const x = padX + p.t * plotW;
      const y = padY + ((5 - p.toneLevel) / 4) * plotH;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

export default function ToneLabPage() {
  const [presetId, setPresetId] = useState("s-nihao");
  const [recording, setRecording] = useState(false);
  const [liveHz, setLiveHz] = useState<number | null>(null);
  const [learnerPoints, setLearnerPoints] = useState<PitchPoint[]>([]);
  const [comparison, setComparison] = useState<ToneComparison | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const hzBufferRef = useRef<number[]>([]);

  const preset = useMemo(() => PRESETS.find((p) => p.id === presetId) ?? PRESETS[0], [presetId]);
  const refPoints = useMemo(() => buildReferenceContour(preset.tones, 18), [preset]);

  useEffect(() => {
    setLearnerPoints([]);
    setComparison(null);
    setLiveHz(null);
    setErrorMsg("");
  }, [presetId]);

  useEffect(() => {
    return () => {
      stopMic();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopMic() {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setRecording(false);
    setLiveHz(null);

    if (hzBufferRef.current.length >= 4) {
      const norm = normalizeToChaoScale(hzBufferRef.current);
      setLearnerPoints(norm);
      setComparison(compareToneContours(norm, refPoints));
    }
  }

  async function startMic() {
    setErrorMsg("");
    setComparison(null);
    setLearnerPoints([]);
    hzBufferRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      const frame = new Float32Array(analyser.fftSize);
      setRecording(true);

      const tick = () => {
        analyser.getFloatTimeDomainData(frame);
        const hz = detectPitchHz(frame, ctx.sampleRate);
        if (hz) {
          setLiveHz(Math.round(hz));
          hzBufferRef.current.push(hz);
          if (hzBufferRef.current.length > 140) hzBufferRef.current.shift();
          setLearnerPoints(normalizeToChaoScale(hzBufferRef.current));
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setErrorMsg("ไม่สามารถเข้าถึงไมโครโฟนได้ในเบราว์เซอร์นี้ — กดปุ่ม \"จำลองเส้นเสียงตัวอย่าง\" เพื่อดูกราฟเปรียบเทียบได้ทันที");
    }
  }

  function runDemoComparison() {
    stopMic();
    setErrorMsg("");
    const demo = buildDemoLearnerContour(refPoints);
    setLearnerPoints(demo);
    setComparison(compareToneContours(demo, refPoints));
  }

  useEffect(() => {
    if (comparison) recordActivity("zh", "tone-lab", 5);
  }, [comparison]);

  const W = 720;
  const H = 260;
  const refPath = toSvgPath(refPoints, W, H);
  const learnerPath = toSvgPath(learnerPoints, W, H);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-line bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-accent">
            <Activity className="h-3 w-3" />
            <span>Web Audio API · Autocorrelation F0 · Chao 1–5 Scale</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-ink">Mandarin Tone Pitch Lab</h1>
          <p className="text-sm text-muted">
            วิเคราะห์เส้นระดับเสียงพูด (F0 Pitch Contour) แบบเรียลไทม์บนเบราว์เซอร์ 100% — เปรียบเทียบทับกับกราฟต้นแบบตามมาตรา Chao 1–5
          </p>
        </div>
      </div>

      {/* Preset Picker */}
      <section className="card space-y-3">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">เลือกคำฝึกเสียง / กฎเปลี่ยนเสียง (Tone Sandhi)</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPresetId(p.id)}
              className={`rounded-xl border p-3 text-left transition ${
                presetId === p.id ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent"
              }`}
            >
              <div className="font-zh text-2xl font-bold text-ink">{p.word}</div>
              <div className="text-xs">
                <TonePinyin word={p.word} pinyin={p.pinyin} showSandhiBadge={p.id.startsWith("s-")} />
              </div>
              <div className="mt-1 truncate text-[11px] text-muted">{p.meaningTh}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Pitch Contour Stage */}
      <section className="card space-y-5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="font-zh text-4xl font-bold text-ink">{preset.word}</span>
              <TonePinyin word={preset.word} pinyin={preset.pinyin} className="text-lg" />
            </div>
            <p className="text-sm font-medium text-muted">{preset.note}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <SpeakButton text={preset.word} lang="zh" rate={0.85} label="ฟังต้นแบบ" />
            {recording ? (
              <button type="button" onClick={stopMic} className="btn-primary bg-red-700 hover:bg-red-800">
                <Square className="h-3.5 w-3.5" />
                <span>หยุด &amp; ประเมินผล</span>
              </button>
            ) : (
              <button type="button" onClick={startMic} className="btn-primary">
                <Mic className="h-4 w-4" />
                <span>เริ่มอัดเสียงวัดโทน</span>
              </button>
            )}
            <button type="button" onClick={runDemoComparison} className="btn-outline text-xs">
              <Play className="h-3.5 w-3.5" />
              <span>จำลองเส้นเสียงตัวอย่าง</span>
            </button>
          </div>
        </div>

        {/* SVG Pitch Graph */}
        <div className="overflow-hidden rounded-2xl border border-line bg-surface-2/40 p-2 sm:p-4">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full"
            role="img"
            aria-label={`กราฟระดับเสียงวรรณยุกต์ของคำว่า ${preset.word}`}
          >
            {/* Chao 1–5 Horizontal Guide Lines */}
            {[1, 2, 3, 4, 5].map((lvl) => {
              const y = 24 + ((5 - lvl) / 4) * (H - 48);
              return (
                <g key={lvl}>
                  <line x1={44} y1={y} x2={W - 44} y2={y} stroke="var(--border)" strokeDasharray="4 4" strokeWidth={1} />
                  <text x={20} y={y + 4} fill="var(--text-muted)" fontSize={12} fontWeight={700}>
                    {lvl}
                  </text>
                </g>
              );
            })}

            {/* Reference Contour */}
            <path d={refPath} fill="none" stroke="var(--primary)" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />

            {/* Learner Live / Demo Contour */}
            {learnerPath && (
              <path
                d={learnerPath}
                fill="none"
                stroke="#d97706"
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={recording ? "none" : "0"}
              />
            )}
          </svg>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-3 text-xs font-semibold text-muted">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-6 rounded-full bg-accent" />
                <span>เส้นต้นแบบ (Chao 1–5)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-6 rounded-full bg-amber-600" />
                <span>เสียงของคุณ {liveHz ? `(${liveHz} Hz)` : ""}</span>
              </span>
            </div>
            <span>Scale: 1 = ต่ำสุด · 5 = สูงสุด (Normalized Semitones รองรับเสียงทุ้ม/แหลมทุกเพศ)</span>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200">
            {errorMsg}
          </div>
        )}

        {comparison && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-accent-soft p-4">
            <div className="space-y-0.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-accent">ผลการเทียบเส้นเสียง (Pitch Similarity)</div>
              <p className="text-sm font-semibold text-ink">{comparison.feedback}</p>
              <p className="text-xs text-muted">ค่าคลาดเคลื่อนเฉลี่ย (MAE): {comparison.mae} ระดับบนมาตรา Chao</p>
            </div>
            <div className="text-right">
              <div className="font-serif text-4xl font-bold tabular-nums text-accent">{comparison.score}%</div>
              <div className="text-[11px] font-bold text-muted">ความแม่นยำโทน</div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
