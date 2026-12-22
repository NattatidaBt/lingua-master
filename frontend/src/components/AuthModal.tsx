"use client";

import { useEffect, useState } from "react";
import { Cloud, Download, LogOut, RefreshCw, X } from "lucide-react";
import { authLogin, authLogout, authRegister } from "@/lib/api";
import {
  collectLocalSnapshot,
  getAuthToken,
  getAuthUser,
  pullSnapshotNow,
  pushSnapshotNow,
  setAuthSession,
  type AuthUser,
} from "@/lib/sync";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;
    setUser(getAuthUser());
    setMsg("");
    setErr("");
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  if (!open) return null;

  function exportJson() {
    const data = collectLocalSnapshot();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `linguamaster-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg("ส่งออกไฟล์สำรองข้อมูล JSON แล้ว");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const res =
        mode === "register"
          ? await authRegister(username.trim(), password, displayName.trim())
          : await authLogin(username.trim(), password);
      setAuthSession(res.token, res.user);
      setUser(res.user);
      if (mode === "register") {
        await pushSnapshotNow();
        setMsg("สมัครสมาชิกและซิงก์ข้อมูลขึ้น SQLite เรียบร้อยแล้ว");
      } else {
        await pullSnapshotNow();
        setMsg("เข้าสู่ระบบและดึงความคืบหน้าจาก SQLite แล้ว");
      }
      setPassword("");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "ดำเนินการไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  async function handleSyncPush() {
    setBusy(true);
    setErr("");
    setMsg("");
    const res = await pushSnapshotNow();
    setBusy(false);
    if (res.ok) setMsg("ซิงก์ Flashcards, Confusion Matrix และระดับวัดผลขึ้น SQLite แล้ว");
    else setErr(res.error || "ซิงก์ไม่สำเร็จ");
  }

  async function handleSyncPull() {
    setBusy(true);
    setErr("");
    setMsg("");
    const res = await pullSnapshotNow();
    setBusy(false);
    if (res.ok) setMsg("ดึงข้อมูลล่าสุดจาก SQLite เรียบร้อยแล้ว");
    else setErr(res.error || "ดึงข้อมูลไม่สำเร็จ");
  }

  async function handleLogout() {
    const token = getAuthToken();
    if (token) await authLogout(token);
    setAuthSession(null, null);
    setUser(null);
    setMsg("ออกจากระบบแล้ว (ข้อมูลในเครื่องยังอยู่ครบ)");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="บัญชีผู้ใช้และซิงก์ฐานข้อมูล SQLite"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-accent" />
            <h2 className="text-base font-bold text-ink">บัญชี &amp; ซิงก์ SQLite</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-outline h-8 w-8 p-0"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {user ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-line bg-accent-soft p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-accent">เชื่อมต่อฐานข้อมูลแล้ว</div>
                <div className="mt-1 text-lg font-bold text-ink">{user.display_name || user.username}</div>
                <div className="text-xs text-muted">@{user.username}</div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={handleSyncPush} disabled={busy} className="btn-primary text-xs">
                  <Cloud className="h-3.5 w-3.5" />
                  <span>ซิงก์ขึ้น DB</span>
                </button>
                <button type="button" onClick={handleSyncPull} disabled={busy} className="btn-outline text-xs">
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>ดึงข้อมูลล่าสุด</span>
                </button>
              </div>
              <button type="button" onClick={exportJson} className="btn-outline w-full text-xs">
                <Download className="h-3.5 w-3.5" />
                <span>ส่งออกข้อมูลสำรอง (JSON)</span>
              </button>
              <button type="button" onClick={handleLogout} className="btn-outline w-full text-xs text-red-700 dark:text-red-300">
                <LogOut className="h-3.5 w-3.5" />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className={mode === "login" ? "btn-primary py-1.5 text-xs" : "btn-outline py-1.5 text-xs"}
                >
                  เข้าสู่ระบบ
                </button>
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className={mode === "register" ? "btn-primary py-1.5 text-xs" : "btn-outline py-1.5 text-xs"}
                >
                  สมัครสมาชิก
                </button>
              </div>
              <div>
                <label htmlFor="nextAuthUser" className="mb-1 block text-xs font-bold text-ink">
                  ชื่อผู้ใช้ (Username)
                </label>
                <input
                  id="nextAuthUser"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  minLength={3}
                  placeholder="เช่น student01"
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                />
              </div>
              {mode === "register" && (
                <div>
                  <label htmlFor="nextAuthDisplay" className="mb-1 block text-xs font-bold text-ink">
                    ชื่อที่แสดง
                  </label>
                  <input
                    id="nextAuthDisplay"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="เช่น น้องมายด์"
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                  />
                </div>
              )}
              <div>
                <label htmlFor="nextAuthPass" className="mb-1 block text-xs font-bold text-ink">
                  รหัสผ่าน
                </label>
                <input
                  id="nextAuthPass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={4}
                  placeholder="อย่างน้อย 4 ตัวอักษร"
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                />
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full">
                {busy ? "กำลังดำเนินการ..." : mode === "register" ? "สมัคร & เริ่มซิงก์ SQLite" : "เข้าสู่ระบบ"}
              </button>
              <button type="button" onClick={exportJson} className="btn-outline w-full text-xs">
                <Download className="h-3.5 w-3.5" />
                <span>สำรองข้อมูลในเครื่อง (JSON)</span>
              </button>
              <p className="text-[11px] leading-relaxed text-muted">
                ใช้บัญชีเดียวกับเว็บหลักได้ (PBKDF2-HMAC-SHA256) — ซิงก์ Flashcards, Confusion Matrix,
                ความคุ้นเคยคำศัพท์ และผลวัดระดับลง SQLite ภายใต้ <code>nextApp</code> โดยไม่ทับข้อมูลเดิม
              </p>
            </form>
          )}

          {msg && (
            <div className="rounded-xl border border-green-300 bg-green-50 p-2.5 text-xs font-semibold text-green-900 dark:border-green-500/40 dark:bg-green-500/15 dark:text-green-200">
              {msg}
            </div>
          )}
          {err && (
            <div className="rounded-xl border border-red-300 bg-red-50 p-2.5 text-xs font-semibold text-red-900 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-200">
              {err}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
