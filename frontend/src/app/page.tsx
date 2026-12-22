import Link from "next/link";
import { ArrowRight, Ear, Layers, Library, Sparkles } from "lucide-react";
import { fetchHealth, fetchWordOfDay } from "@/lib/api";
import { SpeakButton } from "@/components/SpeakButton";
import { TonePinyin } from "@/components/TonePinyin";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [health, wotdEn, wotdZh] = await Promise.all([
    fetchHealth(),
    fetchWordOfDay("en"),
    fetchWordOfDay("zh"),
  ]);

  const stats = health?.stats;

  return (
    <div className="space-y-8">
      {/* Editorial Hero */}
      <section className="card space-y-5 p-6 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-accent-soft px-3 py-1 text-xs font-bold text-accent">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Next.js App Router · TypeScript · Open Data 100%</span>
        </div>
        <div className="max-w-2xl space-y-3">
          <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
            ฝึกภาษาอังกฤษและจีนกลางอย่างถูกต้องตามหลักภาษาศาสตร์
          </h1>
          <p className="text-base leading-relaxed text-muted">
            รวม American IPA พร้อมแผนผังเน้นพยางค์, กฎเปลี่ยนเสียงวรรณยุกต์จีน (Tone Sandhi), โครงสร้างรากอักษร 9,574 ตัว,
            Minimal Pairs Lab พร้อม Confusion Matrix และ SM-2 Flashcards — ขับเคลื่อนด้วยข้อมูลเปิดเสรีฟรี 100%
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/placement" className="btn-primary">
            <Sparkles className="h-4 w-4" />
            <span>วัดระดับ 3 นาที (รับแผนเรียน)</span>
          </Link>
          <Link href="/dict" className="btn-outline">
            <Library className="h-4 w-4" />
            <span>พจนานุกรม 133,133 คำ</span>
          </Link>
          <Link href="/minimal-pairs" className="btn-outline">
            <Ear className="h-4 w-4" />
            <span>แยกเสียง (Minimal Pairs)</span>
          </Link>
          <Link href="/flashcards" className="btn-outline">
            <Layers className="h-4 w-4" />
            <span>Flashcards (SRS)</span>
          </Link>
        </div>

        {/* Live Database Stats */}
        <div className="grid grid-cols-2 gap-3 border-t border-line pt-5 sm:grid-cols-4">
          <StatBox label="คำศัพท์จีน (CC-CEDICT)" value={stats ? stats.dictionaryZh.toLocaleString() : "108,133"} />
          <StatBox label="คำศัพท์อังกฤษ (IPA + ไทย)" value={stats ? stats.dictionaryEn.toLocaleString() : "25,000"} />
          <StatBox label="โครงสร้างรากอักษรจีน" value="9,574" />
          <StatBox label="ประโยคจริง (Tatoeba)" value={stats ? (stats.sentencesEn + stats.sentencesZh).toLocaleString() : "5,000"} />
        </div>
      </section>

      {/* Live Word of the Day — Dual Track */}
      <section className="grid gap-5 md:grid-cols-2">
        {wotdEn?.item && (
          <article className="card flex flex-col justify-between gap-4 border-amber-200 bg-amber-50/40 dark:border-amber-500/30 dark:bg-amber-500/5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-200">
                  Word of the Day · English
                </span>
                <span className="chip">{wotdEn.date}</span>
              </div>
              <Link
                href={`/dict/en/${encodeURIComponent(wotdEn.item.word)}`}
                className="block font-serif text-4xl font-bold text-ink hover:text-accent"
              >
                {wotdEn.item.word}
              </Link>
              <div className="ipa text-base font-bold text-accent">{wotdEn.item.phonetic}</div>
              <p className="text-base font-semibold text-ink">
                {wotdEn.item.meaning_th || wotdEn.item.meaning}
              </p>
              {wotdEn.item.meaning_th && (
                <p className="line-clamp-2 text-xs text-muted">{wotdEn.item.meaning}</p>
              )}
              {wotdEn.item.examples?.[0] && (
                <div className="rounded-xl border border-amber-200/80 bg-surface p-3 text-sm dark:border-line">
                  <p className="font-semibold text-ink">{wotdEn.item.examples[0].text}</p>
                  <p className="text-xs text-muted">{wotdEn.item.examples[0].translation}</p>
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <SpeakButton text={wotdEn.item.word} lang="en" label="ฟังเสียง" />
              <Link href={`/dict/en/${encodeURIComponent(wotdEn.item.word)}`} className="btn-primary px-3 py-1.5 text-xs">
                <span>วิเคราะห์เสียง &amp; ตัวอย่าง</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        )}

        {wotdZh?.item && (
          <article className="card flex flex-col justify-between gap-4 border-red-200 bg-red-50/30 dark:border-red-500/30 dark:bg-red-500/5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-red-800 dark:text-red-200">
                  Word of the Day · 中文
                </span>
                <span className="chip">{wotdZh.date}</span>
              </div>
              <Link
                href={`/dict/zh/${encodeURIComponent(wotdZh.item.word)}`}
                className="block font-zh text-4xl font-bold tracking-wide text-ink hover:text-accent"
              >
                {wotdZh.item.word}
              </Link>
              <div className="text-base">
                <TonePinyin word={wotdZh.item.word} pinyin={wotdZh.item.phonetic} />
              </div>
              <p className="text-base font-semibold text-ink">
                {wotdZh.item.meaning_th || wotdZh.item.meaning}
              </p>
              {wotdZh.item.examples?.[0] && (
                <div className="rounded-xl border border-red-200/80 bg-surface p-3 text-sm dark:border-line">
                  <p className="font-zh font-semibold text-ink">{wotdZh.item.examples[0].text}</p>
                  <p className="text-xs text-muted">{wotdZh.item.examples[0].translation}</p>
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <SpeakButton text={wotdZh.item.word} lang="zh" label="ฟังเสียง" />
              <Link href={`/dict/zh/${encodeURIComponent(wotdZh.item.word)}`} className="btn-primary px-3 py-1.5 text-xs">
                <span>ดูรากอักษร &amp; Sandhi</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        )}
      </section>

      {/* Feature Highlights */}
      <section className="grid gap-4 md:grid-cols-3">
        <FeatureLink
          href="/tone-lab"
          tag="WEB AUDIO F0 PITCH LAB"
          title="Real-Time Tone Pitch Visualizer"
          desc="วาดกราฟระดับเสียงพูดจริง (Autocorrelation F0) เทียบทับมาตรา Chao 1–5 พร้อมจำลองเส้นเสียงตัวอย่าง"
        />
        <FeatureLink
          href="/radicals/graph"
          tag="INTERACTIVE GRAPH"
          title="Radical Knowledge Graph"
          desc="แผนผังวงโคจรเชื่อมโยงหมวดนำอักษรจีนสู่ตัวอักษรลูก (ซูม/ลาก/คลิกดูที่มาและประโยคจริง)"
        />
        <FeatureLink
          href="/dict/en/quixotic"
          tag="SSR + SEO ROUTE"
          title="American IPA & Stress Map"
          desc="ตัวอย่างหน้า /dict/en/quixotic แปลง CMUdict เป็น /kwɪkˈsɑːtɪk/ พร้อมแผนผังเน้นพยางค์และ Open Graph"
        />
        <FeatureLink
          href="/reader"
          tag="LINGQ-STYLE READER"
          title="ไฮไลต์ 4 ระดับ & % ความเข้าใจ"
          desc="วางบทความแล้วคำนวณ Comprehensible Input Score พร้อมคลิกคำดู IPA/Sandhi และส่งเข้า SRS ทันที"
        />
        <FeatureLink
          href="/shadowing"
          tag="MIGAKU LIGHT"
          title="Subtitle .srt Shadowing Player"
          desc="อัปโหลดไฟล์ .srt / .vtt ฟังทีละประโยค วนซ้ำ A–B ปรับความเร็ว 0.7x–1.15x และโหมดฟังตาบอด"
        />
        <FeatureLink
          href="/radicals"
          tag="RADICALS + HANZI WRITER"
          title="สำรวจรากอักษรจีน & ลำดับขีด"
          desc="เจาะหมวดนำยอดนิยม 28 หมวด (Make Me a Hanzi 9,574 ตัว) พร้อมแอนิเมชันและทดสอบลากขีดจริง"
        />
        <FeatureLink
          href="/dict/zh/%E5%A5%BD"
          tag="SANDHI COACH"
          title="แยกเสียงหลัก & กฎเปลี่ยนเสียง"
          desc="หน้า /dict/zh/好 แสดงเสียงหลัก hǎo พร้อมแยก 好 = 女 + 子 และเชื่อมตัวอักษรที่ใช้รากเดียวกัน"
        />
        <FeatureLink
          href="/minimal-pairs"
          tag="EAR TRAINING"
          title="Minimal Pairs & Confusion Matrix"
          desc="ฝึกแยกคู่เสียงที่คนไทยสับสนจริง (l/r, θ/s, z/zh, Tone Pairs) เก็บสถิติและเน้นฝึกจุดอ่อน"
        />
      </section>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface-2 px-3.5 py-3">
      <div className="text-xl font-extrabold tracking-tight text-ink tabular-nums">{value}</div>
      <div className="text-xs font-medium text-muted">{label}</div>
    </div>
  );
}

function FeatureLink({ href, tag, title, desc }: { href: string; tag: string; title: string; desc: string }) {
  return (
    <Link href={href} className="card group flex flex-col justify-between gap-3 transition hover:border-accent">
      <div className="space-y-1.5">
        <span className="text-[11px] font-extrabold tracking-wider text-accent">{tag}</span>
        <h2 className="text-base font-bold text-ink group-hover:text-accent">{title}</h2>
        <p className="text-xs leading-relaxed text-muted">{desc}</p>
      </div>
      <span className="inline-flex items-center gap-1 text-xs font-bold text-accent">
        <span>ลองเปิดดู</span>
        <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
