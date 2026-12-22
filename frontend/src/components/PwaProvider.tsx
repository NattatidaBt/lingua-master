"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { pushSnapshotNow } from "@/lib/sync";

export function PwaProvider() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    setOffline(!navigator.onLine);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const onOffline = () => setOffline(true);
    const onOnline = () => {
      setOffline(false);
      void pushSnapshotNow();
    };
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-3.5 py-2 text-xs font-bold text-amber-900 shadow-lg dark:border-amber-500/40 dark:bg-amber-900/90 dark:text-amber-100"
    >
      <WifiOff className="h-3.5 w-3.5" />
      <span>โหมดออฟไลน์ — ใช้ Flashcards และข้อมูลที่แคชไว้ได้ปกติ</span>
    </div>
  );
}
