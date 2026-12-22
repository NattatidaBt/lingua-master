"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg card space-y-4 p-8 text-center">
      <h1 className="font-serif text-2xl font-bold text-ink">เกิดข้อผิดพลาดในการโหลดหน้า</h1>
      <p className="text-sm text-muted">{error.message || "กรุณาตรวจสอบว่า python server.py เปิดทำงานอยู่"}</p>
      <button type="button" onClick={reset} className="btn-primary">
        ลองใหม่อีกครั้ง
      </button>
    </div>
  );
}
