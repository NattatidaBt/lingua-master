import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { fetchWordDetail } from "@/lib/api";
import { analyzeZhSandhi, arpabetToIpa, getTrickyEnNotes, syllabifyArpabet } from "@/lib/phonetics";
import { SpeakButton } from "@/components/SpeakButton";
import { ToneLegend, TonePinyin } from "@/components/TonePinyin";
import { SaveToSrsButton } from "@/components/SaveToSrsButton";
import type { Lang } from "@/types/linguamaster";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ lang: string; word: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang: rawLang, word: rawWord } = await params;
  const lang: Lang = rawLang === "zh" ? "zh" : "en";
  const word = decodeURIComponent(rawWord);
  const detail = await fetchWordDetail(lang, word);
  const entry = detail?.entry;
  const ph = entry?.phonetic ?? "";
  const desc = entry
    ? `${word} ${ph} — ${entry.meaning_th || entry.meaning}`
    : `ค้นหาคำแปล การออกเสียง และประโยคตัวอย่างของ ${word} บน LinguaMaster`;

  return {
    title: `${word}${ph ? ` (${ph})` : ""} — ${lang === "zh" ? "คำศัพท์จีน" : "คำศัพท์อังกฤษ"}`,
    description: desc.slice(0, 155),
    openGraph: {
      title: `${word} — LinguaMaster`,
      description: desc.slice(0, 155),
      type: "article",
    },
  };
}

export default async function WordDetailPage({ params }: PageProps) {
  const { lang: rawLang, word: rawWord } = await params;
  if (rawLang !== "en" && rawLang !== "zh") notFound();
  const lang: Lang = rawLang;
  const word = decodeURIComponent(rawWord);
  const detail = await fetchWordDetail(lang, word);

  if (!detail || (!detail.entry && detail.decomp.length === 0)) {
    notFound();
  }

  const entry = detail.entry;
  const isZh = lang === "zh";
  const rawPh = entry?.phonetic_raw ?? entry?.phonetic ?? "";
  const ipa = !isZh ? arpabetToIpa(rawPh) : (entry?.phonetic ?? "");
  const syllables = !isZh ? syllabifyArpabet(rawPh) : [];
  const trickyNotes = !isZh ? getTrickyEnNotes(rawPh) : [];
  const sandhi = isZh && entry?.phonetic ? analyzeZhSandhi(word, entry.phonetic) : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/dict" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-accent">
        <ArrowLeft className="h-4 w-4" />
        <span>กลับไปหน้าพจนานุกรม</span>
      </Link>

      {/* Header Card */}
      <section className="card space-y-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="chip">{isZh ? "ภาษาจีนกลาง · CC-CEDICT" : "English · CMUdict + Wiktionary"}</span>
            <h1 className={`text-4xl font-bold text-ink sm:text-5xl ${isZh ? "font-zh tracking-wide" : "font-serif"}`}>
              {word}
            </h1>
            {entry?.trad && entry.trad !== word && (
              <p className="text-sm text-muted">
                อักษรตัวเต็ม: <span className="font-zh font-semibold text-ink">{entry.trad}</span>
              </p>
            )}
            <div className="text-lg">
              {isZh && entry?.phonetic ? (
                <TonePinyin word={word} pinyin={entry.phonetic} />
              ) : (
                <span className="ipa font-bold text-accent">{ipa}</span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <SpeakButton text={word} lang={lang} rate={0.95} label="ฟังปกติ" variant="primary" />
            <SpeakButton text={word} lang={lang} rate={0.7} label="ช้า 0.7x" />
          </div>
        </div>

        {entry?.is_archaic && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>พจนานุกรมระบุว่าความหมายนี้เป็นคำโบราณหรือพบได้น้อยในภาษาอังกฤษยุคปัจจุบัน ([Obs.] / [Archaic])</span>
          </div>
        )}

        <div className="space-y-1 border-t border-line pt-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">ความหมาย</h2>
          {entry?.meaning_th && <p className="text-xl font-bold text-ink">{entry.meaning_th}</p>}
          {entry?.meaning && (
            <p className={`text-sm leading-relaxed ${entry.meaning_th ? "text-muted" : "text-base font-medium text-ink"}`}>
              {entry.meaning}
            </p>
          )}
          {entry?.source && <p className="pt-1 text-xs text-muted">แหล่งข้อมูล: {entry.source}</p>}
        </div>

        <SaveToSrsButton
          lang={lang}
          word={word}
          phonetic={isZh ? entry?.phonetic ?? "" : ipa}
          meaningTh={entry?.meaning_th ?? ""}
          meaningEn={entry?.meaning ?? ""}
          example={detail.examples[0]?.text}
          exampleTh={detail.examples[0]?.translation}
        />
      </section>

      {/* English Stress Map */}
      {!isZh && syllables.length > 0 && (
        <section className="card space-y-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">
            แผนผังการเน้นพยางค์ (American IPA — CMUdict)
          </h2>
          <div className="flex flex-wrap items-end gap-2.5">
            {syllables.map((s, idx) => (
              <div
                key={`${s.ipa}-${idx}`}
                className={`flex min-w-[68px] flex-col items-center gap-1.5 rounded-xl border px-3.5 py-2.5 ${
                  s.stress === 1
                    ? "border-accent bg-accent-soft"
                    : "border-line bg-surface-2"
                }`}
              >
                <span
                  className={`block w-8 rounded-full ${
                    s.stress === 1
                      ? "h-2 bg-accent"
                      : s.stress === 2
                        ? "h-1.5 bg-muted"
                        : "h-1 bg-line"
                  }`}
                  aria-hidden="true"
                />
                <span className="ipa text-base font-extrabold text-ink">
                  {syllables.length > 1 && s.stress === 1 ? "ˈ" : syllables.length > 1 && s.stress === 2 ? "ˌ" : ""}
                  {s.ipa}
                </span>
                <span className="text-[11px] font-semibold text-muted">
                  {s.stress === 1 ? "เน้นหนัก" : s.stress === 2 ? "เน้นรอง" : "เบา"}
                </span>
              </div>
            ))}
          </div>
          {trickyNotes.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
              {trickyNotes.map((n) => (
                <li key={n.sym}>
                  <strong className="ipa text-accent">{n.sym}</strong> — {n.note}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Mandarin Tone Sandhi Coach */}
      {isZh && entry?.phonetic && (
        <section className="card space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">
            วิเคราะห์วรรณยุกต์ &amp; กฎเปลี่ยนเสียง (Tone Sandhi)
          </h2>
          <ToneLegend />
          {sandhi ? (
            <div className="space-y-2 rounded-xl border border-amber-300/70 bg-amber-50/50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
              <div className="flex flex-wrap items-center gap-2 text-lg">
                <span className="text-xs font-bold text-muted">รูปเขียนมาตรฐาน:</span>
                {sandhi.citation.map((p, i) => (
                  <span key={`c-${i}`} className={`font-bold tone-${p.tone}`}>{p.syl}</span>
                ))}
                <span className="text-muted">→</span>
                <span className="text-xs font-bold text-muted">เสียงพูดจริง:</span>
                {sandhi.spoken.map((p, i) => (
                  <span key={`s-${i}`} className={`font-extrabold tone-${p.tone}`}>{p.syl}</span>
                ))}
              </div>
              <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
                {sandhi.rules.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-muted">คำนี้ออกเสียงตามวรรณยุกต์ตรงตัว ไม่มีการเปลี่ยนเสียง (Tone Sandhi)</p>
          )}
        </section>
      )}

      {/* Hanzi Radical & Component Decomposition */}
      {isZh && detail.decomp.length > 0 && (
        <section className="card space-y-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">
            โครงสร้างตัวอักษร &amp; รากศัพท์ (Make Me a Hanzi)
          </h2>
          <div className="space-y-4">
            {detail.decomp.map((d) => (
              <div key={d.char} className="space-y-2.5 border-b border-line pb-4 last:border-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-xl border border-line bg-surface-2 px-3 py-1 font-zh text-2xl font-bold text-accent">
                    {d.char}
                  </span>
                  <span className="font-bold text-muted">=</span>
                  {d.components.length > 0 ? (
                    d.components.map((c, ci) => (
                      <span key={`${c.char}-${ci}`} className="inline-flex items-center gap-2">
                        {ci > 0 && <span className="text-muted">+</span>}
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1 text-sm">
                          <strong className="font-zh text-lg text-ink">{c.char}</strong>
                          <span className="text-xs text-muted">{c.def}</span>
                        </span>
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-muted">
                      รากหลัก: <strong className="font-zh text-ink">{d.radical}</strong> {d.radical_def}
                    </span>
                  )}
                </div>
                {d.radical && (
                  <p className="text-xs text-muted">
                    หมวดนำ (Radical): <strong className="font-zh text-ink">{d.radical}</strong>
                    {d.radical_def ? ` — ${d.radical_def}` : ""}
                    {d.etym_hint ? ` · ที่มา: ${d.etym_hint}` : ""}
                  </p>
                )}
                {d.related.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold text-muted">ตัวอักษรที่ใช้รากเดียวกัน (คลิกดูต่อได้):</div>
                    <div className="flex flex-wrap gap-2">
                      {d.related.map((r) => (
                        <Link
                          key={r.char}
                          href={`/dict/zh/${encodeURIComponent(r.char)}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink transition hover:border-accent hover:bg-accent-soft hover:text-accent"
                        >
                          <strong className="font-zh text-sm">{r.char}</strong>
                          <span>{r.meaning}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Real Tatoeba Examples */}
      <section className="card space-y-3">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">
          ประโยคตัวอย่างจริงจากคลัง Tatoeba (CC BY 2.0 FR)
        </h2>
        {detail.examples.length > 0 ? (
          <div className="space-y-2.5">
            {detail.examples.map((ex, i) => (
              <div key={i} className="flex items-start justify-between gap-3 rounded-xl border border-line bg-surface-2/60 p-3.5">
                <div className="space-y-0.5">
                  <p className={`font-bold text-ink ${isZh ? "font-zh text-base" : "text-sm"}`}>{ex.text}</p>
                  <p className="text-xs text-muted">{ex.translation}</p>
                </div>
                <SpeakButton text={ex.text} lang={lang} rate={0.92} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">ยังไม่พบประโยคตัวอย่างสำหรับคำนี้ในคลัง Tatoeba ปัจจุบัน</p>
        )}
      </section>
    </div>
  );
}
