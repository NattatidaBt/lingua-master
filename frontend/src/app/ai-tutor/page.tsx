"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, CheckCircle2, Lightbulb, Mic, MicOff, Plus, RotateCcw, Send, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { SpeakButton } from "@/components/SpeakButton";
import { readStoredSrsCards, writeStoredSrsCards } from "@/components/SaveToSrsButton";
import { addDailyXp, recordActivity } from "@/lib/activity";
import { addMistake } from "@/lib/mistakes";
import { playSfx } from "@/lib/sfx";
import type { Lang, SrsCard } from "@/types/linguamaster";

interface TutorStatus {
  geminiConfigured: boolean;
  groqConfigured: boolean;
  geminiModel: string;
  groqModel: string;
}

interface SuggestionItem {
  text: string;
  pinyin?: string;
  th: string;
}

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
  pinyin?: string;
  translationTh?: string;
  correction?: string;
  naturalAlternative?: string;
  suggestions?: SuggestionItem[];
  provider?: string;
  failoverUsed?: boolean;
  note?: string;
}

const SCENARIOS = [
  { id: "parent", label: "สอนพูดเหมือนแม่สอนลูก" },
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

const OPENERS: Record<
  Lang,
  Record<string, { text: string; pinyin?: string; th: string; suggestions: SuggestionItem[] }>
> = {
  en: {
    parent: {
      text: "Hi! Are you hungry? Let's eat! What do you want to eat?",
      th: "สวัสดี! หิวไหม? ไปกินข้าวกันเถอะ! อยากกินอะไรดี?",
      suggestions: [
        { text: "I want rice.", th: "ฉันอยากกินข้าว" },
        { text: "I am hungry!", th: "ฉันหิวแล้ว!" },
        { text: "Water, please.", th: "ขอน้ำหน่อย" },
      ],
    },
    free: {
      text: "Hi! Great to see you today. How has your day been so far?",
      th: "สวัสดี! ดีใจที่ได้คุยกัน วันนี้ของคุณเป็นยังไงบ้าง?",
      suggestions: [
        { text: "Hi! My day has been pretty good so far.", th: "สวัสดี! วันนี้ก็โอเคดีเลยครับ/ค่ะ" },
        { text: "A little busy, but I am happy to practice English.", th: "ยุ่งนิดหน่อย แต่ดีใจที่ได้ฝึกภาษาอังกฤษ" },
        { text: "Not bad! I just finished my work.", th: "ไม่เลวเลย! เพิ่งทำงานเสร็จพอดี" },
      ],
    },
    cafe: {
      text: "Welcome to Sunbeam Cafe! What can I get started for you today?",
      th: "ยินดีต้อนรับสู่ร้าน Sunbeam Cafe วันนี้รับอะไรดีครับ?",
      suggestions: [
        { text: "Could I get an iced latte, less sweet please?", th: "ขอลาเต้เย็นหวานน้อยแก้วหนึ่งครับ/ค่ะ" },
        { text: "I'd like a hot Americano and one croissant.", th: "ขออเมริกาโน่ร้อนกับครัวซองต์หนึ่งชิ้นครับ/ค่ะ" },
        { text: "What drink do you recommend today?", th: "วันนี้มีเครื่องดื่มอะไรแนะนำบ้างครับ/ค่ะ?" },
      ],
    },
    interview: {
      text: "Thanks for coming in today. Could you tell me a bit about yourself?",
      th: "ขอบคุณที่มาสัมภาษณ์วันนี้ ช่วยแนะนำตัวสั้นๆ หน่อยได้ไหมครับ?",
      suggestions: [
        { text: "Sure! I am a web developer who loves building clean applications.", th: "ได้ค่ะ ฉันเป็นนักพัฒนาเว็บที่ชอบสร้างแอปที่ใช้งานง่าย" },
        { text: "I recently built a full-stack language platform using Next.js and Python.", th: "ล่าสุดฉันเพิ่งสร้างเว็บเรียนภาษาแบบ full-stack ด้วย Next.js และ Python" },
        { text: "I enjoy solving problems and working closely with a team.", th: "ฉันชอบแก้ปัญหาและทำงานร่วมกับทีมอย่างใกล้ชิด" },
      ],
    },
    travel: {
      text: "Good afternoon! Welcome to the hotel. Do you have a reservation?",
      th: "สวัสดีตอนบ่าย ยินดีต้อนรับสู่โรงแรมครับ คุณได้จองห้องไว้ไหมครับ?",
      suggestions: [
        { text: "Yes, I have a reservation for two nights.", th: "ใช่ค่ะ ฉันจองห้องไว้ 2 คืนค่ะ" },
        { text: "Yes, here is my passport and booking confirmation.", th: "ใช่ค่ะ นี่พาสปอร์ตและใบยืนยันการจองค่ะ" },
        { text: "Not yet. Do you have any available rooms tonight?", th: "ยังไม่ได้จองค่ะ คืนนี้ยังมีห้องว่างไหมคะ?" },
      ],
    },
    work: {
      text: "Morning! Ready for our quick standup? What are you working on today?",
      th: "อรุณสวัสดิ์! พร้อมอัปเดตงานสั้นๆ ไหม วันนี้กำลังทำส่วนไหนอยู่?",
      suggestions: [
        { text: "Today I am finishing the new dashboard layout.", th: "วันนี้กำลังทำหน้า Dashboard ใหม่ให้เสร็จค่ะ" },
        { text: "I fixed a bug yesterday and now I am testing the mobile view.", th: "เมื่อวานแก้บั๊กเสร็จแล้ว ตอนนี้กำลังเทสหน้าจอมือถือค่ะ" },
        { text: "No blockers for me today, everything is on track.", th: "วันนี้ไม่ติดปัญหาอะไร ทุกอย่างเป็นไปตามแผนค่ะ" },
      ],
    },
  },
  zh: {
    parent: {
      text: "你好呀！你饿了吗？我们吃饭吧！你想吃什么？",
      pinyin: "Nǐ hǎo ya! Nǐ è le ma? Wǒmen chīfàn ba! Nǐ xiǎng chī shénme?",
      th: "สวัสดีจ้า! หิวหรือยัง? ไปกินข้าวกันเถอะ! อยากกินอะไรดี?",
      suggestions: [
        { text: "我饿了！", pinyin: "Wǒ è le!", th: "ฉันหิวแล้ว!" },
        { text: "我想吃米饭。", pinyin: "Wǒ xiǎng chī mǐfàn.", th: "ฉันอยากกินข้าวสวย" },
        { text: "我想喝水。", pinyin: "Wǒ xiǎng hē shuǐ.", th: "ฉันอยากดื่มน้ำ" },
      ],
    },
    free: {
      text: "你好！很高兴见到你，你今天过得怎么样？",
      pinyin: "Nǐ hǎo! Hěn gāoxìng jiàndào nǐ, nǐ jīntiān guò de zěnmeyàng?",
      th: "สวัสดี! ยินดีที่ได้เจอคุณ วันนี้เป็นยังไงบ้าง?",
      suggestions: [
        { text: "你好！我今天过得不错，谢谢。", pinyin: "Nǐ hǎo! Wǒ jīntiān guò de búcuò, xièxie.", th: "สวัสดี! วันนี้ฉันสบายดีเลย ขอบคุณ" },
        { text: "今天有点儿忙，但是很开心。", pinyin: "Jīntiān yǒudiǎnr máng, dànshì hěn kāixīn.", th: "วันนี้ยุ่งนิดหน่อย แต่มีความสุขมาก" },
        { text: "很好！我刚才在练习中文。", pinyin: "Hěn hǎo! Wǒ gāngcái zài liànxí Zhōngwén.", th: "ดีมาก! เมื่อกี้ฉันกำลังฝึกภาษาจีนอยู่" },
      ],
    },
    cafe: {
      text: "欢迎光临！请问今天想喝点儿什么？",
      pinyin: "Huānyíng guānglín! Qǐngwèn jīntiān xiǎng hē diǎnr shénme?",
      th: "ยินดีต้อนรับครับ! วันนี้อยากดื่มอะไรดีครับ?",
      suggestions: [
        { text: "你好，我要一杯冰拿铁，少糖。", pinyin: "Nǐ hǎo, wǒ yào yì bēi bīng nátiě, shǎo táng.", th: "สวัสดี ขอลาเต้เย็นหวานน้อย 1 แก้วครับ/ค่ะ" },
        { text: "请问有什么推荐的饮料吗？", pinyin: "Qǐngwèn yǒu shénme tuījiàn de yǐnliào ma?", th: "ขอถามหน่อย มีเครื่องดื่มอะไรแนะนำไหมครับ/ค่ะ?" },
        { text: "我要一杯热美式咖啡，谢谢。", pinyin: "Wǒ yào yì bēi rè měishì kāfēi, xièxie.", th: "ขออเมริกาโน่ร้อน 1 แก้ว ขอบคุณครับ/ค่ะ" },
      ],
    },
    interview: {
      text: "你好，欢迎来参加面试。请先简单介绍一下你自己吧。",
      pinyin: "Nǐ hǎo, huānyíng lái cānjiā miànshì. Qǐng xiān jiǎndān jièshào yíxià nǐ zìjǐ ba.",
      th: "สวัสดี ยินดีต้อนรับสู่การสัมภาษณ์ ช่วยแนะนำตัวเองสั้นๆ ก่อนนะครับ",
      suggestions: [
        { text: "你好！我是来自泰国的程序员。", pinyin: "Nǐ hǎo! Wǒ shì láizì Tàiguó de chéngxùyuán.", th: "สวัสดี! ฉันเป็นโปรแกรมเมอร์จากประเทศไทย" },
        { text: "我喜欢开发网站，最近做了一个学语言的平台。", pinyin: "Wǒ xǐhuan kāifā wǎngzhàn, zuìjìn zuò le yígè xué yǔyán de píngtái.", th: "ฉันชอบพัฒนาเว็บไซต์ ล่าสุดทำแพลตฟอร์มเรียนภาษาขึ้นมา" },
        { text: "我学习能力很强，希望加入你们的团队。", pinyin: "Wǒ xuéxí nénglì hěn qiáng, xīwàng jiārù nǐmen de tuánduì.", th: "ฉันเรียนรู้เร็ว หวังว่าจะได้ร่วมงานกับทีมของคุณ" },
      ],
    },
    travel: {
      text: "你好！请问你要去哪里，需要我帮你指路吗？",
      pinyin: "Nǐ hǎo! Qǐngwèn nǐ yào qù nǎlǐ, xūyào wǒ bāng nǐ zhǐlù ma?",
      th: "สวัสดี! คุณจะไปที่ไหน ให้ฉันช่วยบอกทางไหม?",
      suggestions: [
        { text: "请问，最近的地铁站在哪里？", pinyin: "Qǐngwèn, zuìjìn de dìtiězhàn zài nǎlǐ?", th: "ขอโทษครับ สถานีรถไฟใต้ดินที่ใกล้ที่สุดอยู่ที่ไหน?" },
        { text: "我想去市中心，应该坐几号线？", pinyin: "Wǒ xiǎng qù shìzhōngxīn, yīnggāi zuò jǐ hào xiàn?", th: "ฉันอยากไปใจกลางเมือง ควรนั่งสายอะไร?" },
        { text: "太谢谢你了！请问走路要多久？", pinyin: "Tài xièxie nǐ le! Qǐngwèn zǒulù yào duōjiǔ?", th: "ขอบคุณมากเลย! เดินไปใช้เวลานานแค่ไหน?" },
      ],
    },
    work: {
      text: "早上好！今天你的工作安排是什么？",
      pinyin: "Zǎoshang hǎo! Jīntiān nǐ de gōngzuò ānpái shì shénme?",
      th: "อรุณสวัสดิ์! วันนี้แผนการทำงานของคุณมีอะไรบ้าง?",
      suggestions: [
        { text: "今天上午我会完成新页面的测试。", pinyin: "Jīntiān shàngwǔ wǒ huì wánchéng xīn yèmiàn de cèshì.", th: "เช้านี้ฉันจะทดสอบหน้าเว็บใหม่ให้เสร็จ" },
        { text: "我已经修好了昨天的错误，现在一切顺利。", pinyin: "Wǒ yǐjīng xiūhǎo le zuótiān de cuòwù, xiànzài yíqiè shùnlì.", th: "ฉันแก้บั๊กเมื่อวานเสร็จแล้ว ตอนนี้ทุกอย่างราบรื่น" },
        { text: "下午两点我有一个项目会议。", pinyin: "Xiàwǔ liǎng diǎn wǒ yǒu yígè xiàngmù huìyì.", th: "บ่ายสองฉันมีประชุมโปรเจกต์" },
      ],
    },
  },
};

const MISSION_GOALS: Record<string, string> = {
  parent: "ภารกิจ: โต้ตอบสั้นๆ 3 รอบโดยไม่พิมพ์ภาษาไทย (+30 XP)",
  free: "ภารกิจ: คุยเรื่องชีวิตประจำวันให้ครบ 3 รอบโดยไม่พิมพ์ภาษาไทย (+30 XP)",
  cafe: "ภารกิจ: สั่งเครื่องดื่มและพูดคุยกับบาริสต้าครบ 3 รอบโดยไม่ใช้ภาษาไทย (+30 XP)",
  interview: "ภารกิจ: ตอบคำถามสัมภาษณ์ครบ 3 รอบเป็นภาษาเป้าหมายล้วน (+30 XP)",
  travel: "ภารกิจ: สื่อสารเรื่องการเดินทาง/โรงแรมครบ 3 รอบโดยไม่ใช้ภาษาไทย (+30 XP)",
  work: "ภารกิจ: อัปเดตงานกับเพื่อนร่วมงานครบ 3 รอบเป็นภาษาเป้าหมายล้วน (+30 XP)",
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
  const [scenario, setScenario] = useState("parent");
  const [level, setLevel] = useState("HSK 2");
  const [status, setStatus] = useState<TutorStatus | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [micSupported, setMicSupported] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showTh, setShowTh] = useState(true);
  const [showHints, setShowHints] = useState(false);
  const [savedSentences, setSavedSentences] = useState<Set<string>>(new Set());
  const [missionTurns, setMissionTurns] = useState(0);
  const [missionWon, setMissionWon] = useState(false);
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
    setTurns([
      {
        role: "assistant",
        text: opener.text,
        pinyin: opener.pinyin,
        translationTh: opener.th,
        suggestions: opener.suggestions,
      },
    ]);
    setShowHints(false);
    setMissionTurns(0);
    setMissionWon(false);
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
      rate: scenario === "parent" ? "0.82" : "0.95",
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
    setShowHints(false);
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
        suggestions?: SuggestionItem[];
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
        suggestions: data.suggestions,
        provider: data.provider,
        failoverUsed: data.failoverUsed,
        note: data.note,
      };
      setTurns((prev) => [...prev, replyTurn]);
      if (data.correction || data.naturalAlternative) {
        addMistake({
          lang,
          kind: "ai",
          original: text,
          target: data.naturalAlternative || text,
          noteTh: data.correction || "วิธีพูดให้ธรรมชาติขึ้นจาก AI Tutor",
        });
      }
      recordActivity(lang, "dialogues", 5);
      const hasThai = /[\u0e00-\u0e7f]/.test(text);
      if (!hasThai && !missionWon) {
        const nextCount = missionTurns + 1;
        setMissionTurns(nextCount);
        if (nextCount >= 3) {
          setMissionWon(true);
          addDailyXp(30);
        }
      }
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

  function mineSentence(sentence: string, pinyin = "", th = "") {
    const clean = sentence.trim();
    if (!clean) return;
    const existing = readStoredSrsCards();
    if (!existing.some((c) => c.lang === lang && c.word.toLowerCase() === clean.toLowerCase())) {
      const card: SrsCard = {
        id: `mine-${lang}-${Date.now()}`,
        lang,
        word: clean,
        phonetic: pinyin,
        meaningTh: th || "ประโยคจากการคุยกับ AI",
        meaningEn: "",
        example: clean,
        exampleTh: th,
        level: level,
        category: "Sentence Mining",
        reps: 0,
        interval: 0,
        ease: 2.5,
        lapses: 0,
        due: 0,
      };
      writeStoredSrsCards([card, ...existing]);
      addDailyXp(5);
    }
    setSavedSentences((prev) => new Set(prev).add(clean));
    playSfx("ok");
  }

  function resetChat() {
    audioRef.current?.pause();
    const opener = OPENERS[lang][scenario] || OPENERS[lang].free;
    setTurns([
      {
        role: "assistant",
        text: opener.text,
        pinyin: opener.pinyin,
        translationTh: opener.th,
        suggestions: opener.suggestions,
      },
    ]);
    setShowHints(false);
    setMissionTurns(0);
    setMissionWon(false);
    setErrorMsg("");
  }

  // Latest assistant suggestions for the "Ask for help" panel
  const latestSuggestions: SuggestionItem[] =
    [...turns].reverse().find((t) => t.role === "assistant" && t.suggestions && t.suggestions.length > 0)
      ?.suggestions ||
    (OPENERS[lang][scenario] || OPENERS[lang].free).suggestions;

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
            กดพูดผ่านไมค์หรือกด <strong>“ขอตัวช่วยพูด”</strong> เพื่อดูตัวอย่างประโยค ฟังก่อน แล้วพูดตามได้เลย (+5 XP/รอบ)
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

      {/* Mission Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs ${
          missionWon
            ? "border-accent bg-accent-soft/70 font-bold text-accent"
            : "border-line bg-surface-2/50 text-ink"
        }`}
      >
        <span className="font-bold">
          {missionWon ? "ทำภารกิจสำเร็จแล้ว! รับโบนัส +30 XP" : MISSION_GOALS[scenario] || MISSION_GOALS.free}
        </span>
        <span className="chip">{Math.min(missionTurns, 3)} / 3 รอบ</span>
      </div>

      {/* Chat Stream */}
      <section className="card space-y-4">
        <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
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
                      <p className="font-semibold text-amber-900 dark:text-amber-200">คำแนะนำ: {t.correction}</p>
                    )}
                    {t.naturalAlternative && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <p className="text-ink">
                          พูดให้ธรรมชาติขึ้น:{" "}
                          <strong className={lang === "zh" ? "font-zh" : ""}>{t.naturalAlternative}</strong>
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            mineSentence(t.naturalAlternative || "", "", t.correction || "ประโยคธรรมชาติจาก AI")
                          }
                          disabled={savedSentences.has(t.naturalAlternative)}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-400/70 bg-surface px-2 py-0.5 text-[11px] font-bold text-ink hover:border-accent disabled:opacity-60"
                        >
                          {savedSentences.has(t.naturalAlternative) ? (
                            <>
                              <CheckCircle2 className="h-3 w-3 text-accent" />
                              <span>เก็บแล้ว</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3 w-3" />
                              <span>เก็บเข้า Flashcards</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {t.role === "assistant" && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-muted">
                      {t.provider && (
                        <>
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
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => mineSentence(t.text, t.pinyin || "", t.translationTh || "")}
                      disabled={savedSentences.has(t.text)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-accent hover:underline disabled:opacity-60"
                    >
                      {savedSentences.has(t.text) ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>เก็บประโยคแล้ว (+5 XP)</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3 w-3" />
                          <span>เก็บประโยคนี้เข้า Flashcards</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {sending && <div className="text-xs font-semibold text-muted">AI กำลังคิดคำตอบและตรวจประโยค…</div>}
          <div ref={bottomRef} />
        </div>

        {/* Beginner Helper Panel ("ขอตัวช่วยพูด") */}
        {showHints && latestSuggestions.length > 0 && (
          <div className="space-y-2 rounded-2xl border border-accent/35 bg-accent-soft/50 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-accent">
                <Lightbulb className="h-3.5 w-3.5" />
                <span>ตัวช่วยพูด — กดฟังตัวอย่าง แล้วกด “กดพูด” เพื่ออ่านตามได้เลย</span>
              </p>
              <button
                type="button"
                onClick={() => setShowHints(false)}
                className="text-[11px] font-bold text-muted hover:text-ink"
              >
                ซ่อน
              </button>
            </div>
            <div className="grid gap-2">
              {latestSuggestions.map((s, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface p-2.5"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className={`text-sm font-bold text-ink ${lang === "zh" ? "font-zh text-base" : ""}`}>
                      {s.text}
                    </p>
                    {s.pinyin && <p className="text-xs font-semibold text-accent">{s.pinyin}</p>}
                    <p className="text-xs text-muted">{s.th}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <SpeakButton text={s.text} lang={lang} label="ฟังก่อนพูด" />
                    <button
                      type="button"
                      onClick={() => sendMessage(s.text)}
                      disabled={sending}
                      className="btn-outline px-2.5 py-1.5 text-xs"
                    >
                      ใช้ประโยคนี้
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {errorMsg && (
          <p className="rounded-xl border border-red-300 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-800 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200">
            {errorMsg}
          </p>
        )}

        {/* Voice + Helper + Text Input Bar */}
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
          <button
            type="button"
            onClick={() => {
              setShowHints((v) => !v);
              playSfx("click");
            }}
            className={showHints ? "btn-primary px-3 py-2.5 text-xs" : "btn-outline px-3 py-2.5 text-xs"}
          >
            <Lightbulb className="h-4 w-4" />
            <span>ขอตัวช่วยพูด</span>
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              lang === "zh"
                ? "หรือพิมพ์ภาษาจีน / พินอิน แล้วกดส่ง…"
                : "Or type in English and press Send…"
            }
            className="min-w-[180px] flex-1 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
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
