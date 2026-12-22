"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Circle, Sparkles } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { COURSE_UNITS, getUnitProgress } from "@/lib/legacy-course";
import { addDailyXp, readProgress } from "@/lib/activity";
import { playSfx } from "@/lib/sfx";

const COURSE_KEY = "lm_next_course_done_v1";

export default function CoursePage() {
  const { lang } = useLang();
  const [manualIds, setManualIds] = useState<string[]>([]);
  const [progress, setProgress] = useState<Record<string, number>>({});

  useEffect(() => {
    const load = () => {
      setProgress(readProgress());
      try {
        const raw = window.localStorage.getItem(COURSE_KEY);
        if (raw) setManualIds(JSON.parse(raw) as string[]);
      } catch {
        // ignore
      }
    };
    load();
    window.addEventListener("lm:progress-changed", load);
    return () => window.removeEventListener("lm:progress-changed", load);
  }, []);

  const units = COURSE_UNITS[lang];
  const statuses = units.map((u) => getUnitProgress(lang, u, progress, manualIds));
  const completedCount = statuses.filter((s) => s.complete).length;
  const pct = Math.round((completedCount / units.length) * 100);
  const nextIdx = statuses.findIndex((s) => !s.complete);

  function toggleManual(id: string) {
    setManualIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(COURSE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (!exists) {
        addDailyXp(5);
        playSfx("ok");
      } else {
        playSfx("click");
      }
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-bold text-ink">เส้นทางบทเรียน (10 ด่าน)</h1>
          <p className="text-sm text-muted">
            {lang === "zh"
              ? "ลำดับการเรียนภาษาจีนกลางตั้งแต่ HSK 1 → HSK 4"
              : "ลำดับการเรียนภาษาอังกฤษตั้งแต่ CEFR A1 → B2"}{" "}
            — ด่านจะผ่านอัตโนมัติเมื่อคุณทำกิจกรรมนั้นครบตามเป้า
          </p>
        </div>
        <span className="chip-amber">
          ผ่านแล้ว {completedCount}/{units.length} ด่าน ({pct}%)
        </span>
      </div>

      <div className="card p-4">
        <div className="mb-2 flex items-center justify-between text-xs font-bold">
          <span className="text-ink">ความคืบหน้าคอร์ส {lang === "zh" ? "ภาษาจีน (HSK)" : "ภาษาอังกฤษ (CEFR)"}</span>
          <span className="text-accent">{pct}%</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="space-y-3">
        {units.map((u, i) => {
          const st = statuses[i];
          const isNext = i === nextIdx;
          const unitPct = Math.round((st.done / st.target) * 100);
          return (
            <article
              key={u.id}
              className={`card flex flex-col justify-between gap-4 p-4 transition sm:flex-row sm:items-center ${
                st.complete
                  ? "border-accent/40 bg-accent-soft/50"
                  : isNext
                    ? "border-accent ring-1 ring-accent/40"
                    : "hover:border-accent/50"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => toggleManual(u.id)}
                  disabled={st.auto}
                  title={st.auto ? "ผ่านอัตโนมัติจากกิจกรรมที่ทำแล้ว" : "ทำเครื่องหมายผ่านด่านเอง"}
                  className="mt-0.5 shrink-0 text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default"
                  aria-label={st.complete ? `ด่าน ${u.step} ผ่านแล้ว` : `ทำเครื่องหมายผ่านด่าน ${u.step}`}
                >
                  {st.complete ? (
                    <CheckCircle2 className="h-6 w-6 text-accent" />
                  ) : (
                    <Circle className="h-6 w-6 text-muted" />
                  )}
                </button>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-accent">ด่าน {String(u.step).padStart(2, "0")}</span>
                    <span className="chip">{u.level}</span>
                    {isNext && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent-btn px-2 py-0.5 text-[10px] font-bold text-white">
                        ด่านถัดไป
                      </span>
                    )}
                    {st.complete && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">
                        <Sparkles className="h-3 w-3" />
                        {st.auto ? "ผ่านอัตโนมัติ" : "ผ่านแล้ว"}
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-extrabold text-ink">{u.title}</h2>
                  <p className="text-xs leading-relaxed text-muted">{u.desc}</p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <div className="h-1.5 w-32 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${unitPct}%` }} />
                    </div>
                    <span className="text-[11px] font-semibold text-muted">
                      เป้าหมาย {st.done}/{st.target} {st.unit}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 sm:pl-4">
                <Link
                  href={u.href}
                  className={st.complete ? "btn-outline px-3 py-1.5 text-xs" : "btn-primary px-3 py-1.5 text-xs"}
                >
                  <span>{u.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
