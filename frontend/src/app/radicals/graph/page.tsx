"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { fetchRadicals } from "@/lib/api";
import { SpeakButton } from "@/components/SpeakButton";
import { TonePinyin } from "@/components/TonePinyin";
import type { RadicalCharItem, RadicalSummary } from "@/types/linguamaster";

export default function RadicalGraphPage() {
  const [radicals, setRadicals] = useState<RadicalSummary[]>([]);
  const [activeRad, setActiveRad] = useState("女");
  const [radMeta, setRadMeta] = useState<{ char: string; nameTh: string; descTh: string } | null>(null);
  const [chars, setChars] = useState<RadicalCharItem[]>([]);
  const [selected, setSelected] = useState<RadicalCharItem | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    fetchRadicals()
      .then((res) => setRadicals((res.radicals ?? []).slice(0, 14)))
      .catch(() => setRadicals([]));
  }, []);

  useEffect(() => {
    fetchRadicals(activeRad)
      .then((res) => {
        setRadMeta(res.radical ?? null);
        const list = (res.chars ?? []).slice(0, 16);
        setChars(list);
        setSelected(list.find((x) => x.char === "好") ?? list[0] ?? null);
        setZoom(1);
        setPan({ x: 0, y: 0 });
      })
      .catch(() => setChars([]));
  }, [activeRad]);

  const W = 720;
  const H = 500;
  const cx = W / 2;
  const cy = H / 2;

  // Compute deterministic 2-ring orbital layout (no jitter across re-renders!)
  const nodes = useMemo(() => {
    const inner = chars.slice(0, 6);
    const outer = chars.slice(6, 16);
    const out: { item: RadicalCharItem; x: number; y: number; ring: number }[] = [];
    inner.forEach((item, i) => {
      const angle = (i / Math.max(1, inner.length)) * Math.PI * 2 - Math.PI / 2;
      out.push({ item, x: cx + Math.cos(angle) * 118, y: cy + Math.sin(angle) * 118, ring: 1 });
    });
    outer.forEach((item, i) => {
      const angle = (i / Math.max(1, outer.length)) * Math.PI * 2 - Math.PI / 2 + 0.2;
      out.push({ item, x: cx + Math.cos(angle) * 204, y: cy + Math.sin(angle) * 192, ring: 2 });
    });
    return out;
  }, [chars, cx, cy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/radicals" className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-accent">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับหน้าตารางรากอักษร</span>
          </Link>
          <h1 className="font-serif text-3xl font-bold text-ink">Radical Knowledge Graph</h1>
          <p className="text-sm text-muted">
            แผนผังเชื่อมโยงหมวดนำอักษรจีน → ตัวอักษรลูก (ลากเลื่อน / ซูม / คลิกโหนดเพื่อดูที่มาและเปิดวิเคราะห์เสียง)
          </p>
        </div>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))} className="btn-outline h-8 w-8 p-0" aria-label="ย่อกราฟ">
            <ZoomOut className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))} className="btn-outline h-8 w-8 p-0" aria-label="ขยายกราฟ">
            <ZoomIn className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className="btn-outline h-8 w-8 p-0" aria-label="รีเซ็ตมุมมอง">
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Quick Radical Switcher */}
      <div className="flex flex-wrap gap-1.5">
        {radicals.map((r) => (
          <button
            key={r.char}
            type="button"
            onClick={() => setActiveRad(r.char)}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition ${
              activeRad === r.char ? "border-accent bg-accent-btn text-white" : "border-line bg-surface text-ink hover:border-accent"
            }`}
          >
            <span className="font-zh text-sm">{r.char}</span>
            <span>{r.nameTh}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        {/* Interactive SVG Graph Canvas */}
        <section
          className="card overflow-hidden p-2 select-none"
          onPointerDown={(e) => {
            dragRef.current = { startX: e.clientX, startY: e.clientY, ox: pan.x, oy: pan.y };
          }}
          onPointerMove={(e) => {
            if (!dragRef.current) return;
            setPan({
              x: dragRef.current.ox + (e.clientX - dragRef.current.startX),
              y: dragRef.current.oy + (e.clientY - dragRef.current.startY),
            });
          }}
          onPointerUp={() => { dragRef.current = null; }}
          onPointerLeave={() => { dragRef.current = null; }}
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full cursor-grab active:cursor-grabbing"
            role="img"
            aria-label={`กราฟรากอักษรจีนหมวด ${activeRad}`}
          >
            <g transform={`translate(${pan.x} ${pan.y}) translate(${cx} ${cy}) scale(${zoom}) translate(${-cx} ${-cy})`}>
              {/* Subtle orbital rings */}
              <circle cx={cx} cy={cy} r={118} fill="none" stroke="var(--border)" strokeDasharray="4 5" />
              <ellipse cx={cx} cy={cy} rx={204} ry={192} fill="none" stroke="var(--border)" strokeDasharray="4 6" opacity={0.7} />

              {/* Edges */}
              {nodes.map((n) => {
                const isSel = selected?.char === n.item.char;
                return (
                  <line
                    key={`e-${n.item.char}`}
                    x1={cx}
                    y1={cy}
                    x2={n.x}
                    y2={n.y}
                    stroke={isSel ? "var(--primary)" : "var(--border)"}
                    strokeWidth={isSel ? 2.5 : 1.2}
                    opacity={isSel ? 0.95 : 0.75}
                  />
                );
              })}

              {/* Center Radical Node */}
              <g>
                <circle cx={cx} cy={cy} r={38} fill="var(--btn-primary-bg)" />
                <text x={cx} y={cy + 9} textAnchor="middle" fill="#ffffff" fontSize={32} fontWeight={700} className="font-zh">
                  {activeRad}
                </text>
              </g>

              {/* Character Nodes */}
              {nodes.map((n) => {
                const isSel = selected?.char === n.item.char;
                return (
                  <g
                    key={n.item.char}
                    role="button"
                    tabIndex={0}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected(n.item);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelected(n.item);
                      }
                    }}
                  >
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={isSel ? 29 : 25}
                      fill={isSel ? "var(--primary-soft)" : "var(--surface)"}
                      stroke={isSel ? "var(--primary)" : "var(--border)"}
                      strokeWidth={isSel ? 2.5 : 1.5}
                    />
                    <text x={n.x} y={n.y + 8} textAnchor="middle" fill="var(--text)" fontSize={21} fontWeight={700} className="font-zh">
                      {n.item.char}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </section>

        {/* Selected Node Inspector */}
        <aside className="card flex flex-col justify-between gap-4 h-fit">
          {selected ? (
            <div className="space-y-3">
              <span className="chip">
                หมวด {activeRad} · {radMeta?.nameTh ?? ""}
              </span>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-zh text-5xl font-bold text-ink">{selected.char}</div>
                  <div className="mt-1">
                    <TonePinyin word={selected.char} pinyin={selected.pinyin} showSandhiBadge={false} />
                  </div>
                </div>
                <SpeakButton text={selected.char} lang="zh" rate={0.85} />
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold text-ink">{selected.meaningTh || selected.meaningEn}</p>
                {selected.meaningTh && <p className="text-xs text-muted">{selected.meaningEn}</p>}
              </div>
              {selected.decomposition && (
                <div className="rounded-xl bg-surface-2 px-3 py-2 text-xs text-muted">
                  โครงสร้าง: <strong className="font-zh text-sm text-ink">{selected.decomposition}</strong>
                </div>
              )}
              {selected.etymHint && (
                <div className="rounded-xl border border-line bg-surface px-3 py-2 text-xs text-muted">
                  ที่มา: {selected.etymHint}
                </div>
              )}
              <Link
                href={`/dict/zh/${encodeURIComponent(selected.char)}`}
                className="btn-primary w-full text-xs"
              >
                <span>เปิดวิเคราะห์เสียง &amp; ประโยคจริง</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <p className="text-sm text-muted">คลิกที่ตัวอักษรใดก็ได้บนกราฟเพื่อดูรายละเอียด</p>
          )}
        </aside>
      </div>
    </div>
  );
}
