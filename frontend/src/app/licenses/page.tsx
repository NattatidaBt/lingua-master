import Link from "next/link";
import { BookOpen, ExternalLink, ShieldCheck } from "lucide-react";

const SOURCES = [
  {
    name: "CC-CEDICT",
    license: "CC BY-SA 4.0",
    scope: "พจนานุกรมจีน–อังกฤษ (Simplified/Traditional, พินอิน)",
    url: "https://www.mdbg.net/chinese/dictionary?page=cc-cedict",
  },
  {
    name: "CC-CPLUSDICT Thai",
    license: "CC BY-SA 4.0",
    scope: "คำแปลภาษาไทยสำหรับคำศัพท์ภาษาจีน",
    url: "https://github.com/R8VEN-LLC/CC-CPLUSDICT",
  },
  {
    name: "Webster's Unabridged Dictionary (1913)",
    license: "Public Domain",
    scope: "นิยามคำศัพท์ภาษาอังกฤษสาธารณะ",
    url: "https://github.com/matthewreagan/WebstersEnglishDictionary",
  },
  {
    name: "CMU Pronouncing Dictionary",
    license: "BSD / Public Domain",
    scope: "ข้อมูลเสียง ARPAbet แปลงเป็น American IPA",
    url: "https://github.com/cmusphinx/cmudict",
  },
  {
    name: "Thai Wiktionary (via Kaikki.org)",
    license: "CC BY-SA 4.0",
    scope: "คำแปลไทย–อังกฤษสำหรับพจนานุกรมภาษาอังกฤษ",
    url: "https://kaikki.org/thwiktionary/",
  },
  {
    name: "Tatoeba",
    license: "CC BY 2.0 FR",
    scope: "ประโยคตัวอย่างจริงภาษาอังกฤษและภาษาจีน",
    url: "https://tatoeba.org/",
  },
  {
    name: "Make Me a Hanzi",
    license: "Open License (Arphic / LGPL)",
    scope: "โครงสร้างรากอักษรและที่มาของตัวอักษรจีน 9,574 ตัว",
    url: "https://github.com/skishore/makemeahanzi",
  },
  {
    name: "Complete HSK Vocabulary (drkameleon)",
    license: "MIT License",
    scope: "ป้ายระดับคำศัพท์จีน HSK 1–6 สำหรับตัวกรองพจนานุกรม",
    url: "https://github.com/drkameleon/complete-hsk-vocabulary",
  },
  {
    name: "Hanzi Writer",
    license: "MIT License",
    scope: "ไลบรารีแอนิเมชันและแบบฝึกเขียนลำดับขีดอักษรจีน",
    url: "https://hanziwriter.org/",
  },
];

export default function LicensesPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-serif text-3xl font-bold text-ink">ข้อมูลเปิด &amp; ลิขสิทธิ์</h1>
        <p className="text-sm text-muted">
          LinguaMaster ใช้ข้อมูลเปิดสาธารณะที่ถูกกฎหมาย 100% และให้เครดิตเจ้าของผลงานต้นฉบับครบทุกรายการ
        </p>
      </div>

      <section className="card space-y-3 border-accent/30 bg-accent-soft/50">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-btn text-white">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="space-y-1 text-sm">
            <h2 className="font-extrabold text-ink">สัญญาอนุญาตซอร์สโค้ด</h2>
            <p className="text-muted">
              ซอร์สโค้ดของแอปพลิเคชันเผยแพร่ภายใต้ <strong>MIT License</strong> ส่วนชุดข้อมูลพจนานุกรม ประโยคตัวอย่าง
              และรากอักษรยังคงอยู่ภายใต้สัญญาอนุญาตต้นฉบับด้านล่าง (เช่น CC BY-SA 4.0 และ CC BY 2.0 FR)
            </p>
          </div>
        </div>
      </section>

      <section className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead className="border-b border-line bg-surface-2/70 text-xs font-extrabold text-muted">
              <tr>
                <th className="px-4 py-3">แหล่งข้อมูล</th>
                <th className="px-4 py-3">สัญญาอนุญาต</th>
                <th className="px-4 py-3">การใช้งานในเว็บ</th>
                <th className="px-4 py-3 text-right">ลิงก์ต้นทาง</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {SOURCES.map((s) => (
                <tr key={s.name} className="hover:bg-surface-2/40">
                  <td className="px-4 py-3 font-bold text-ink">{s.name}</td>
                  <td className="px-4 py-3">
                    <span className="chip">{s.license}</span>
                  </td>
                  <td className="px-4 py-3 text-muted">{s.scope}</td>
                  <td className="px-4 py-3 text-right">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline"
                    >
                      <span>เปิดดู</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <Link href="/" className="btn-outline text-xs">
          <BookOpen className="h-3.5 w-3.5" />
          <span>กลับหน้าหลัก</span>
        </Link>
      </div>
    </div>
  );
}
