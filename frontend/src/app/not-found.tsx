import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg card space-y-4 p-8 text-center">
      <h1 className="font-serif text-2xl font-bold text-ink">ไม่พบหน้าที่ค้นหา (404)</h1>
      <p className="text-sm text-muted">คำศัพท์หรือหน้านี้อาจไม่มีอยู่ในฐานข้อมูลปัจจุบัน</p>
      <div className="flex justify-center gap-2">
        <Link href="/" className="btn-primary">กลับหน้าหลัก</Link>
        <Link href="/dict" className="btn-outline">ค้นหาในพจนานุกรม</Link>
      </div>
    </div>
  );
}
