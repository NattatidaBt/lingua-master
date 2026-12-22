"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Mic, MicOff, RotateCcw, Send, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { SpeakButton } from "@/components/SpeakButton";
import { recordActivity } from "@/lib/activity";
import { playSfx } from "@/lib/sfx";
import type { Lang } from "@/types/linguamaster";

interface TutorStatus {
  geminiConfigured: boolean;
  groqConfigured: boolean;
  geminiModel: string;
  groqModel: string;
}

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
  pinyin?: string;
  translationTh?: string;
  correction?: string;
  naturalAlternative?: string;
  provider?: string;
  failoverUsed?: boolean;
  note?: string;
}

const SCENARIOS = [
  { id: "free", label: "คุยทั่วไป" },
  { id: "cafe", label: "สั่งกาแฟ / อาหาร" },
  { id: "interview", label: "สัมภาษณ์งาน" },
  { id: "travel", label: "เดินทาง / โรงแรม" },
  { id: "work", label: "คุยงานในออฟฟิศ" },
];

const LEVELS: Record<Lang, string[]> = {
  en: ["A1", "A2", "B1", "B2"],
  zh: ["HSK 1", "HSK 2", "HSK 3", "HSK 4"],
};

const OPENERS: Record<Lang, Record<string, { text: string; pinyin?: string; th: string }>> = {
  en: {
    free: { text: "Hi! Great to see you today. How has your day been so far?", th: "สวัสดี! ดีใจที่ได้คุยกัน วันนี้ของคุณเป็นยังไงบ้าง?" },
    cafe: { text: "Welcome to Sunbeam Cafe! What can I get started for you today?", th: "ยินดีต้อนรับสู่ร้าน Sunbeam Cafe วันนี้รับอะไรดีครับ?" },
    interview: { text: "Thanks for coming in today. Could you tell me a bit about yourself?", th: "ขอบคุณที่มาสัมภาษณ์วันนี้ ช่วยแนะนำตัวสั้นๆ หน่อยได้ไหมครับ?" },
    travel: { text: "Good afternoon! Welcome to the hotel. Do you have a reservation?", th: "สวัสดีตอนบ่าย ยินดีต้อนรับสู่โรงแรมครับ คุณได้จองห้องไว้ไหมครับ?" },
    work: { text: "Morning! Ready for our quick standup? What are you working on today?", th: "อรุณสวัสดิ์! พร้อมอัปเดตงานสั้นๆ ไหม วันนี้กำลังทำส่วนไหนอยู่?" },
  },
  zh: {
    free: { text: "你好！很高兴见到你，你今天过得怎么样？", pinyin: "Nǐ hǎo! Hěn gāoxìng jiàndào nǐ, nǐ jīntiān guò de zěnmeyàng?", th: "สวัสดี! ยินดีที่ได้เจอคุณ วันนี้เป็นยังไงบ้าง?" },
    cafe: { text: "欢迎光临！请问今天想喝点儿什么？", pinyin: "Huānyíng guānglín! Qǐngwèn jīntiān xiǎng hē diǎnr shénme?", th: "ยินดีต้อนรับครับ! วันนี้อยากดื่มอะไรดีครับ?" },
    interview: { text: "你好，欢迎来参加面试。请先简单介绍一下你自己吧。", pinyin: "Nǐ hǎo, huānyíng lái cānjiā miànshì. Qǐng xiān jiǎndān jièshào yíxià nǐ zìjǐ ba.", th: "สวัสดี ยินดีต้อนรับสู่การสัมภาษณ์ ช่วยแนะนำตัวเองสั้นๆ ก่อนนะครับ" },
    travel: { text: "你好！请问你要去哪里，需要我帮你指路吗？", pinyin: "Nǐ hǎo! Qǐngwèn nǐ yào qù nǎlǐ, xūyào wǒ bāng nǐ zhǐlù ma?", th: "สวัสดี! คุณจะไปที่ไหน ให้ฉันช่วยบอกทางไหม?" },
    work: { text: "早上好！今天你的工作安排是什么？", pinyin: "Zǎoshang hǎo! Jīntiān nǐ de gōngzuò ānpái shì shénme?", th: "อรุณสวัสดิ์! วันนี้แผนการทำงานของคุณมีอะไรบ้าง?" },
  },
};

type SpeechRecLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export default function AiTutorPage() {
  const { lang } = useLang();
  const [scenario, setScenario] = useState("free");
  const [level, setLevel] = useState("HSK 2");
  const [status, setStatus] = useState<TutorStatus | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [micSupported, setMicSupported] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showTh, setShowTh] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const recRef = useRef<SpeechRecLike | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    setMicSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
    fetch("/api/ai-tutor/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok) setStatus(d as TutorStatus);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLevel(lang === "zh" ? "HSK 2" : "A2");
    const opener = OPENERS[lang][scenario] || OPENERS[lang].free;
    setTurns([{ role: "assistant", text: opener.text, pinyin: opener.pinyin, translationTh: opener.th }]);
    setErrorMsg("");
  }, [lang, scenario]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, sending]);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
      audioRef.current?.pause();
    };
  }, []);

  function speakText(text: string) {
    if (!autoSpeak || !text.trim()) return;
    audioRef.current?.pause();
    const params = new URLSearchParams({
      text: text.slice(0, 260),
      lang: lang === "zh" ? "zh-CN" : "en-US",
      rate: "0.95",
    });
    const audio = new Audio(`/api/tts?${params.toString()}`);
    audioRef.current = audio;
    audio.play().catch(() => {});
  }

  async function sendMessage(overrideText?: string) {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;
    setErrorMsg("");
    setInput("");
    const nextTurns: ChatTurn[] = [...turns, { role: "user", text }];
    setTurns(nextTurns);
    setSending(true);
    playSfx("click");

    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          level,
          scenario,
          message: text,
          history: nextTurns.slice(-8).map((t) => ({ role: t.role, text: t.text })),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        reply?: string;
        pinyin?: string;
        translationTh?: string;
        correction?: string;
        naturalAlternative?: string;
        provider?: string;
        failoverUsed?: boolean;
        note?: string;
      };
      if (!res.ok || !data.ok || !data.reply) {
        setErrorMsg(data.error || "ไม่สามารถรับคำตอบจาก AI ได้ชั่วคราว กรุณาลองใหม่");
        return;
      }
      const replyTurn: ChatTurn = {
        role: "assistant",
        text: data.reply,
        pinyin: data.pinyin,
        translationTh: data.translationTh,
        correction: data.correction,
        naturalAlternative: data.naturalAlternative,
        provider: data.provider,
        failoverUsed: data.failoverUsed,
        note: data.note,
      };
      setTurns((prev) => [...prev, replyTurn]);
      recordActivity(lang, "dialogues", 5);
      playSfx("ok");
      speakText(data.reply);
    } catch {
      setErrorMsg("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ กรุณารอสักครู่แล้วลองใหม่อีกครั้ง");
    } finally {
      setSending(false);
    }
  }

  function toggleMic() {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      setErrorMsg("เบราว์เซอร์นี้ไม่รองรับ Web Speech API แนะนำใช้ Chrome / Edge หรือพิมพ์ตอบด้านล่างแทนครับ");
      return;
    }
    setErrorMsg("");
    const rec = new Ctor();
    rec.lang = lang === "zh" ? "zh-CN" : "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    let finalTranscript = "";
    rec.onresult = (e) => {
      let combined = "";
      for (let i = 0; i < e.results.length; i += 1) {
        combined += e.results[i][0].transcript;
        if (e.results[i].isFinal) finalTranscript = combined;
      }
      setInput(combined);
    };
    rec.onerror = () => {
      setListening(false);
      setErrorMsg("ไม่สามารถรับเสียงจากไมค์ได้ กรุณาตรวจสอบสิทธิ์ไมโครโฟนหรือพิมพ์ข้อความแทน");
    };
    rec.onend = () => {
      setListening(false);
      const spoken = finalTranscript.trim();
      if (spoken) sendMessage(spoken);
    };
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  function resetChat() {
    audioRef.current?.pause();
    const opener = OPENERS[lang][scenario] || OPENERS[lang].free;
    setTurns([{ role: "assistant", text: opener.text, pinyin: opener.pinyin, translationTh: opener.th }]);
    setErrorMsg("");
  }

  const statusLabel = !status
    ? "กำลังตรวจสถานะ AI…"
    : status.geminiConfigured && status.groqConfigured
      ? "Gemini + Groq Failover พร้อมใช้"
      : status.geminiConfigured
        ? "Gemini Free Tier พร้อมใช้"
        : status.groqConfigured
          ? "Groq Free Tier พร้อมใช้"
          : "โหมดทดลองออฟไลน์ (ยังไม่ใส่ API Key)";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-accent">
            <Sparkles className="h-3 w-3" />
            <span>{statusLabel}</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-ink">
            คุยสดด้วยเสียงกับ AI ({lang === "zh" ? "中文" : "English"})
          </h1>
          <p className="text-sm text-muted">
            กดพูดผ่านไมค์หรือพิมพ์โต้ตอบได้ทันที — AI จะตอบกลับเป็นเสียงพร้อมแก้ประโยคให้เป็นธรรมชาติ (+5 XP/รอบ)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAutoSpeak((v) => !v)}
            className="btn-outline px-3 py-1.5 text-xs"
          >
            {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>เสียงตอบอัตโนมัติ: {autoSpeak ? "เปิด" : "ปิด"}</span>
          </button>
          <button type="button" onClick={() => setShowTh((v) => !v)} className="btn-outline px-3 py-1.5 text-xs">
            คำแปลไทย: {showTh ? "เปิด" : "ปิด"}
          </button>
          <button type="button" onClick={resetChat} className="btn-outline px-3 py-1.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>เริ่มใหม่</span>
          </button>
        </div>
      </div>

      {/* Scenario & Level Controls */}
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScenario(s.id)}
              className={scenario === s.id ? "btn-primary px-3 py-1.5 text-xs" : "btn-outline px-3 py-1.5 text-xs"}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-muted">ระดับ:</span>
          {LEVELS[lang].map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setLevel(lv)}
              className={level === lv ? "btn-primary px-2.5 py-1 text-xs" : "btn-outline px-2.5 py-1 text-xs"}
            >
              {lv}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Stream */}
      <section className="card space-y-4">
        <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
          {turns.map((t, i) => (
            <div key={i} className={`flex flex-col ${t.role === "user" ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[88%] rounded-2xl border px-4 py-3 text-sm ${
                  t.role === "user"
                    ? "border-accent/40 bg-accent-soft text-ink"
                    : "border-line bg-surface-2/60 text-ink"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className={`font-semibold leading-relaxed ${lang === "zh" ? "font-zh text-base" : ""}`}>
                      {t.text}
                    </p>
                    {t.pinyin && <p className="text-xs font-semibold text-accent">{t.pinyin}</p>}
                    {showTh && t.translationTh && <p className="text-xs text-muted">{t.translationTh}</p>}
                  </div>
                  <SpeakButton text={t.text} lang={lang} />
                </div>

                {(t.correction || t.naturalAlternative) && (
                  <div className="mt-2.5 space-y-1 rounded-xl border border-amber-300/70 bg-amber-50/70 p-2.5 text-xs dark:border-amber-500/30 dark:bg-amber-500/10">
                    {t.correction && (
                      <p className="font-semibold text-amber-900 dark:text-amber-200">
                        คำแนะนำ: {t.correction}
                      </p>
                    )}
                    {t.naturalAlternative && (
                      <p className="text-ink">
                        พูดให้ธรรมชาติขึ้น: <strong className={lang === "zh" ? "font-zh" : ""}>{t.naturalAlternative}</strong>
                      </p>
                    )}
                  </div>
                )}

                {t.provider && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-muted">
                    <Bot className="h-3 w-3" />
                    <span>
                      {t.provider === "gemini"
                        ? "Gemini"
                        : t.provider === "groq"
                          ? t.failoverUsed
                            ? "Groq (สลับอัตโนมัติ)"
                            : "Groq"
                          : "Offline Practice"}
                    </span>
                    {t.note && <span>· {t.note}</span>}
                  </div>
                )}
              </div>
            </div>
          ))}
          {sending && (
            <div className="text-xs font-semibold text-muted">AI กำลังคิดคำตอบและตรวจประโยค…</div>
          )}
          <div ref={bottomRef} />
        </div>

        {errorMsg && (
          <p className="rounded-xl border border-red-300 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-800 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200">
            {errorMsg}
          </p>
        )}

        {/* Voice + Text Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex flex-wrap items-center gap-2 border-t border-line pt-3"
        >
          <button
            type="button"
            onClick={toggleMic}
            disabled={!micSupported || sending}
            className={
              listening
                ? "inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-red-700"
                : "btn-primary px-4 py-2.5 text-xs"
            }
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            <span>{listening ? "กำลังฟัง… กดหยุด" : "กดพูด"}</span>
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              lang === "zh"
                ? "หรือพิมพ์ภาษาจีน / พินอิน แล้วกดส่ง…"
                : "Or type in English and press Send…"
            }
            className="min-w-[200px] flex-1 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
          />
          <button type="submit" disabled={sending || !input.trim()} className="btn-outline px-4 py-2.5 text-xs">
            <Send className="h-4 w-4" />
            <span>ส่ง</span>
          </button>
        </form>
      </section>
    </div>
  );
}
