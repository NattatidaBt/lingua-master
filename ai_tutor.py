"""
Multi-Provider AI Voice Tutor Router (Zero external dependencies, stdlib only).

Failover chain:
  1) Google Gemini Free Tier (GEMINI_API_KEY, default: gemini-2.5-flash)
  2) Groq Free Tier          (GROQ_API_KEY,   default: llama-3.3-70b-versatile)
  3) Safe Offline Practice   (deterministic fallback when no keys or both exhausted)

API keys are read strictly from environment variables and NEVER logged or returned.
"""

from __future__ import annotations

import json
import os
import re
import urllib.error
import urllib.request
from typing import Any

GEMINI_DEFAULT_MODEL = "gemini-2.5-flash"
GROQ_DEFAULT_MODEL = "llama-3.3-70b-versatile"
TIMEOUT_SEC = 18

SCENARIOS = {
    "free": "Everyday friendly conversation",
    "cafe": "Ordering coffee or food at a cafe",
    "interview": "Job interview for a software/tech role",
    "travel": "Asking for directions or checking into a hotel while traveling",
    "work": "Daily standup / chatting with a coworker at the office",
}


def get_provider_status() -> dict[str, Any]:
    return {
        "geminiConfigured": bool((os.environ.get("GEMINI_API_KEY") or "").strip()),
        "groqConfigured": bool((os.environ.get("GROQ_API_KEY") or "").strip()),
        "geminiModel": (os.environ.get("GEMINI_MODEL") or GEMINI_DEFAULT_MODEL).strip(),
        "groqModel": (os.environ.get("GROQ_MODEL") or GROQ_DEFAULT_MODEL).strip(),
    }


def _build_system_prompt(lang: str, level: str, scenario: str) -> str:
    scene_desc = SCENARIOS.get(scenario, SCENARIOS["free"])
    target = "Mandarin Chinese (Simplified)" if lang == "zh" else "American English"
    pinyin_rule = (
        'Include tone-marked Pinyin for your reply in "pinyin" (e.g. "Nǐ hǎo!").'
        if lang == "zh"
        else 'Set "pinyin" to "".'
    )
    return (
        f"You are a warm, encouraging {target} speaking partner and tutor for a Thai learner.\n"
        f"Learner level: {level}. Scenario: {scene_desc}.\n"
        "Respond ONLY with a single valid JSON object (no markdown fences) with these exact keys:\n"
        '  "reply": Short natural response in the target language (1-2 sentences, end with a simple follow-up question to keep the conversation going),\n'
        f'  "pinyin": {pinyin_rule}\n'
        '  "translationTh": Accurate Thai translation of "reply",\n'
        '  "correction": If the learner made a clear grammar/vocabulary error, explain it kindly in concise Thai (1 sentence). If their message is natural and correct, return "",\n'
        '  "naturalAlternative": A more natural native way to say what the learner meant in the target language (or "" if already natural).\n'
        "Keep replies concise and spoken-friendly for Text-to-Speech."
    )


def _extract_json_object(raw: str) -> dict[str, Any]:
    txt = (raw or "").strip()
    if txt.startswith("```"):
        txt = re.sub(r"^```(?:json)?\s*", "", txt)
        txt = re.sub(r"\s*```$", "", txt)
    start = txt.find("{")
    end = txt.rfind("}")
    if start != -1 and end != -1 and end > start:
        txt = txt[start : end + 1]
    parsed = json.loads(txt)
    if not isinstance(parsed, dict) or not str(parsed.get("reply") or "").strip():
        raise ValueError("Invalid JSON shape from LLM")
    return {
        "reply": str(parsed.get("reply") or "").strip(),
        "pinyin": str(parsed.get("pinyin") or "").strip(),
        "translationTh": str(parsed.get("translationTh") or "").strip(),
        "correction": str(parsed.get("correction") or "").strip(),
        "naturalAlternative": str(parsed.get("naturalAlternative") or "").strip(),
    }


def _call_gemini(
    api_key: str,
    model: str,
    system_prompt: str,
    history: list[dict[str, str]],
    user_message: str,
) -> dict[str, Any]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    contents = []
    for turn in history[-8:]:
        role = "model" if turn.get("role") == "assistant" else "user"
        text = str(turn.get("text") or "").strip()
        if text:
            contents.append({"role": role, "parts": [{"text": text}]})
    contents.append({"role": "user", "parts": [{"text": user_message}]})

    payload = {
        "systemInstruction": {"parts": [{"text": system_prompt}]},
        "contents": contents,
        "generationConfig": {
            "temperature": 0.6,
            "maxOutputTokens": 400,
            "responseMimeType": "application/json",
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=TIMEOUT_SEC) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    parts = data["candidates"][0]["content"]["parts"]
    raw_text = "".join(str(p.get("text") or "") for p in parts)
    return _extract_json_object(raw_text)


def _call_groq(
    api_key: str,
    model: str,
    system_prompt: str,
    history: list[dict[str, str]],
    user_message: str,
) -> dict[str, Any]:
    url = "https://api.groq.com/openai/v1/chat/completions"
    messages = [{"role": "system", "content": system_prompt}]
    for turn in history[-8:]:
        role = "assistant" if turn.get("role") == "assistant" else "user"
        text = str(turn.get("text") or "").strip()
        if text:
            messages.append({"role": role, "content": text})
    messages.append({"role": "user", "content": user_message})

    payload = {
        "model": model,
        "messages": messages,
        "temperature": 0.6,
        "max_tokens": 400,
        "response_format": {"type": "json_object"},
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "LinguaMaster-AITutor/1.0",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=TIMEOUT_SEC) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    raw_text = data["choices"][0]["message"]["content"]
    return _extract_json_object(raw_text)


def _offline_fallback(lang: str, user_message: str, reason: str) -> dict[str, Any]:
    if lang == "zh":
        return {
            "ok": True,
            "provider": "fallback",
            "model": "offline-practice",
            "failoverUsed": True,
            "note": reason,
            "reply": "我听到了！你可以再多说一句，比如今天你做了什么吗？",
            "pinyin": "Wǒ tīng dào le! Nǐ kěyǐ zài duō shuō yí jù, bǐrú jīntiān nǐ zuò le shénme ma?",
            "translationTh": "ฉันได้ยินแล้ว! ลองพูดเพิ่มอีกสักประโยคได้ไหม เช่น วันนี้คุณทำอะไรมาบ้าง?",
            "correction": "",
            "naturalAlternative": "",
        }
    return {
        "ok": True,
        "provider": "fallback",
        "model": "offline-practice",
        "failoverUsed": True,
        "note": reason,
        "reply": f'I heard: "{user_message[:80]}". Could you tell me a little more about your day?',
        "pinyin": "",
        "translationTh": "ฉันได้ยินที่คุณพูดแล้ว ลองเล่าเกี่ยวกับวันนี้เพิ่มอีกสักนิดได้ไหม?",
        "correction": "",
        "naturalAlternative": "",
    }


def generate_tutor_reply(
    *,
    lang: str,
    level: str,
    scenario: str,
    message: str,
    history: list[dict[str, str]],
) -> dict[str, Any]:
    system_prompt = _build_system_prompt(lang, level, scenario)
    gemini_key = (os.environ.get("GEMINI_API_KEY") or "").strip()
    groq_key = (os.environ.get("GROQ_API_KEY") or "").strip()
    gemini_model = (os.environ.get("GEMINI_MODEL") or GEMINI_DEFAULT_MODEL).strip()
    groq_model = (os.environ.get("GROQ_MODEL") or GROQ_DEFAULT_MODEL).strip()

    errors: list[str] = []

    if gemini_key:
        try:
            res = _call_gemini(gemini_key, gemini_model, system_prompt, history, message)
            return {
                "ok": True,
                "provider": "gemini",
                "model": gemini_model,
                "failoverUsed": False,
                **res,
            }
        except urllib.error.HTTPError as e:
            errors.append(f"gemini:http-{e.code}")
        except Exception:
            errors.append("gemini:error")

    if groq_key:
        try:
            res = _call_groq(groq_key, groq_model, system_prompt, history, message)
            return {
                "ok": True,
                "provider": "groq",
                "model": groq_model,
                "failoverUsed": bool(gemini_key),
                **res,
            }
        except urllib.error.HTTPError as e:
            errors.append(f"groq:http-{e.code}")
        except Exception:
            errors.append("groq:error")

    if not gemini_key and not groq_key:
        reason = "ยังไม่ได้ตั้งค่า GEMINI_API_KEY หรือ GROQ_API_KEY บน Render (กำลังใช้โหมดทดลองออฟไลน์)"
    else:
        reason = f"โควต้าหรือการเชื่อมต่อชั่วคราวขัดข้อง ({', '.join(errors)}) กำลังใช้โหมดสำรองออฟไลน์"
    return _offline_fallback(lang, message, reason)
