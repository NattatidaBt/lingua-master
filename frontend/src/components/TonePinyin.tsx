import { analyzeZhSandhi, splitPinyinSyllables } from "@/lib/phonetics";

interface TonePinyinProps {
  word: string;
  pinyin: string;
  showSandhiBadge?: boolean;
  className?: string;
}

export function TonePinyin({ word, pinyin, showSandhiBadge = true, className = "" }: TonePinyinProps) {
  const parts = splitPinyinSyllables(pinyin);
  if (parts.length === 0) return null;
  const sandhi = showSandhiBadge ? analyzeZhSandhi(word, pinyin) : null;

  return (
    <span className={`inline-flex flex-wrap items-center gap-1.5 ${className}`}>
      <span className="inline-flex flex-wrap gap-1">
        {parts.map((p, i) => (
          <span
            key={`${p.syl}-${i}`}
            className={`font-bold tone-${p.tone}`}
            title={`เสียง ${p.tone === 5 ? "เบา" : p.tone}`}
          >
            {p.syl}
          </span>
        ))}
      </span>
      {sandhi && (
        <span className="chip-amber" title={`ออกเสียงจริง: ${sandhi.spokenPlain}`}>
          เปลี่ยนเสียง
        </span>
      )}
    </span>
  );
}

export function ToneLegend() {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold" aria-label="รหัสสีวรรณยุกต์จีน">
      <span className="tone-1">● 1 สูง</span>
      <span className="tone-2">● 2 ขึ้น</span>
      <span className="tone-3">● 3 ลง-ขึ้น</span>
      <span className="tone-4">● 4 ลง</span>
      <span className="tone-5">● 5 เบา</span>
    </div>
  );
}
