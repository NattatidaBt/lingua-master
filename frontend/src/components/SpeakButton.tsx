"use client";

import { useRef, useState } from "react";
import { Volume2, Loader2 } from "lucide-react";
import type { Lang } from "@/types/linguamaster";

interface SpeakButtonProps {
  text: string;
  lang: Lang;
  rate?: number;
  label?: string;
  variant?: "primary" | "outline";
  className?: string;
}

export function SpeakButton({
  text,
  lang,
  rate = 0.95,
  label,
  variant = "outline",
  className = "",
}: SpeakButtonProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const seqRef = useRef(0);
  const [loading, setLoading] = useState(false);

  async function handleSpeak() {
    const seq = ++seqRef.current;
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setLoading(true);
    try {
      const params = new URLSearchParams({
        text,
        lang: lang === "zh" ? "zh-CN" : "en-US",
        rate: String(rate),
      });
      const audio = new Audio(`/api/tts?${params.toString()}`);
      audioRef.current = audio;
      audio.onended = () => {
        if (seq === seqRef.current) setLoading(false);
      };
      audio.onerror = () => {
        if (seq === seqRef.current) setLoading(false);
      };
      await audio.play();
      if (seq === seqRef.current) setLoading(false);
    } catch {
      if (seq === seqRef.current) setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleSpeak}
      className={`${variant === "primary" ? "btn-primary" : "btn-outline"} px-3 py-1.5 text-xs ${className}`}
      aria-label={label ? `${label}: ${text}` : `ฟังเสียง ${text}`}
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Volume2 className="h-3.5 w-3.5" />}
      {label && <span>{label}</span>}
    </button>
  );
}
