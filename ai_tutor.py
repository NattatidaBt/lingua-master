"""
Multi-Provider AI Voice Tutor Router (Zero external dependencies, stdlib only).

Failover chain:
  1) Google Gemini Free Tier (GEMINI_API_KEY, auto-discovers active flash model on 404)
  2) Groq Free Tier          (GROQ_API_KEY,   auto-discovers active llama model on 404)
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

GEMINI_CANDIDATES = [
    "gemini-2.5-flash",
    "gemini-flash-latest",
    "gemini-2.0-flash",
    "gemini-1.5-flash-latest",
]
GROQ_CANDIDATES = [
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
]
TIMEOUT_SEC = 18

_DISCOVERED_GEMINI: str | None = None
_DISCOVERED_GROQ: str | None = None
_STORY_CACHE: dict[str, dict[str, Any]] = {}
_EXPLAIN_CACHE: dict[str, dict[str, Any]] = {}

SCENARIOS = {
    "parent": "Warm native parent teaching a young child to speak through simple, repetitive everyday words",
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
        "geminiModel": _DISCOVERED_GEMINI or (os.environ.get("GEMINI_MODEL") or GEMINI_CANDIDATES[0]).strip(),
        "groqModel": _DISCOVERED_GROQ or (os.environ.get("GROQ_MODEL") or GROQ_CANDIDATES[0]).strip(),
    }


def _build_system_prompt(lang: str, level: str, scenario: str) -> str:
    scene_desc = SCENARIOS.get(scenario, SCENARIOS["free"])
    target = "Mandarin Chinese (Simplified)" if lang == "zh" else "American English"
    pinyin_rule = (
        'Include tone-marked Pinyin for your reply in "pinyin" (e.g. "Nǐ hǎo!").'
        if lang == "zh"
        else 'Set "pinyin" to "".'
    )
    parent_style = (
        "PARENT-STYLE SCAFFOLDING MODE:\n"
        "- Speak like a warm, patient native parent teaching a child to talk.\n"
        "- Use very short, crystal-clear everyday sentences (3-7 words each) and naturally repeat 1-2 key words.\n"
        "- NEVER lecture grammar rules. Instead, warmly recast what the learner tried to say in simple natural words, praise them briefly, and ask one cozy everyday question (food, weather, feelings, colors, daily actions).\n"
        "- Make all 3 suggestions ultra-short (2-5 words) so a complete beginner can repeat them easily.\n"
        if scenario == "parent"
        else ""
    )
    return (
        f"You are a warm, encouraging {target} speaking partner and tutor for a Thai learner.\n"
        f"Learner level: {level}. Scenario: {scene_desc}.\n"
        f"{parent_style}"
        "Respond ONLY with a single valid JSON object (no markdown fences) with these exact keys:\n"
        '  "reply": Short natural response in the target language (1-2 sentences, end with a simple follow-up question to keep the conversation going),\n'
        f'  "pinyin": {pinyin_rule}\n'
        '  "translationTh": Accurate Thai translation of "reply",\n'
        '  "correction": If the learner made a clear grammar/vocabulary error, explain it kindly in concise Thai (1 sentence). If their message is natural and correct, return "",\n'
        '  "naturalAlternative": A more natural native way to say what the learner meant in the target language (or "" if already natural),\n'
        '  "suggestions": An array of 3 short, beginner-friendly replies the learner could say next to answer your question. Each item must be {"text": "...", "pinyin": "...", "th": "..."} (leave "pinyin" as "" for English).\n'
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
    raw_sugg = parsed.get("suggestions")
    suggestions: list[dict[str, str]] = []
    if isinstance(raw_sugg, list):
        for item in raw_sugg[:3]:
            if isinstance(item, dict) and str(item.get("text") or "").strip():
                suggestions.append(
                    {
                        "text": str(item.get("text") or "").strip(),
                        "pinyin": str(item.get("pinyin") or "").strip(),
                        "th": str(item.get("th") or "").strip(),
                    }
                )
    return {
        "reply": str(parsed.get("reply") or "").strip(),
        "pinyin": str(parsed.get("pinyin") or "").strip(),
        "translationTh": str(parsed.get("translationTh") or "").strip(),
        "correction": str(parsed.get("correction") or "").strip(),
        "naturalAlternative": str(parsed.get("naturalAlternative") or "").strip(),
        "suggestions": suggestions,
    }


def _discover_gemini_model(api_key: str) -> str | None:
    req = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/models",
        headers={"x-goog-api-key": api_key},
        method="GET",
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    models = data.get("models") or []
    flash_hits: list[str] = []
    any_hits: list[str] = []
    for m in models:
        methods = m.get("supportedGenerationMethods") or []
        if "generateContent" not in methods:
            continue
        name = str(m.get("name") or "").replace("models/", "")
        if not name or "embedding" in name or "tts" in name or "image" in name or "audio" in name:
            continue
        if "flash" in name and "lite" not in name:
            flash_hits.append(name)
        elif "flash" in name:
            any_hits.insert(0, name)
        else:
            any_hits.append(name)
    if flash_hits:
        return flash_hits[-1]
    return any_hits[0] if any_hits else None


def _discover_groq_model(api_key: str) -> str | None:
    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/models",
        headers={
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "LinguaMaster-AITutor/1.0",
        },
        method="GET",
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    ids = [str(m.get("id") or "") for m in (data.get("data") or [])]
    chat_ids = [
        i
        for i in ids
        if i
        and not any(bad in i.lower() for bad in ("whisper", "guard", "tts", "embed", "vision", "safeguard"))
    ]
    for pref in ("llama-3.3", "llama-3.1", "llama", "qwen", "gemma"):
        for cid in chat_ids:
            if pref in cid.lower():
                return cid
    return chat_ids[0] if chat_ids else None


def _call_gemini(
    api_key: str,
    model: str,
    system_prompt: str,
    history: list[dict[str, str]],
    user_message: str,
) -> dict[str, Any]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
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
            "maxOutputTokens": 650,
            "responseMimeType": "application/json",
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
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
        "max_tokens": 650,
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
            "suggestions": [
                {"text": "我今天去上班，下班后练习中文。", "pinyin": "Wǒ jīntiān qù shàngbān, xiàbān hòu liànxí Zhōngwén.", "th": "วันนี้ฉันไปทำงาน หลังเลิกงานฝึกภาษาจีน"},
                {"text": "我今天在家休息，看了一部电影。", "pinyin": "Wǒ jīntiān zài jiā xiūxi, kàn le yí bù diànyǐng.", "th": "วันนี้ฉันพักผ่อนอยู่บ้าน ดูหนังไปหนึ่งเรื่อง"},
                {"text": "今天很忙，但是很开心！", "pinyin": "Jīntiān hěn máng, dànshì hěn kāixīn!", "th": "วันนี้ยุ่งมาก แต่ก็มีความสุขมาก!"},
            ],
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
        "suggestions": [
            {"text": "Today was busy, but I learned something new.", "pinyin": "", "th": "วันนี้ยุ่งหน่อย แต่ฉันได้เรียนรู้อะไรใหม่ๆ"},
            {"text": "I had a relaxing day and drank good coffee.", "pinyin": "", "th": "วันนี้สบายๆ แล้วก็ดื่มกาแฟอร่อยด้วย"},
            {"text": "I am practicing English for ten minutes today.", "pinyin": "", "th": "วันนี้ฉันกำลังฝึกภาษาอังกฤษสิบนาที"},
        ],
    }


def generate_tutor_reply(
    *,
    lang: str,
    level: str,
    scenario: str,
    message: str,
    history: list[dict[str, str]],
) -> dict[str, Any]:
    global _DISCOVERED_GEMINI, _DISCOVERED_GROQ

    system_prompt = _build_system_prompt(lang, level, scenario)
    gemini_key = (os.environ.get("GEMINI_API_KEY") or "").strip()
    groq_key = (os.environ.get("GROQ_API_KEY") or "").strip()
    errors: list[str] = []

    if gemini_key:
        model = _DISCOVERED_GEMINI or (os.environ.get("GEMINI_MODEL") or GEMINI_CANDIDATES[0]).strip()
        try:
            res = _call_gemini(gemini_key, model, system_prompt, history, message)
            _DISCOVERED_GEMINI = model
            return {"ok": True, "provider": "gemini", "model": model, "failoverUsed": False, **res}
        except urllib.error.HTTPError as e:
            if e.code == 404:
                try:
                    found = _discover_gemini_model(gemini_key)
                    if found and found != model:
                        res = _call_gemini(gemini_key, found, system_prompt, history, message)
                        _DISCOVERED_GEMINI = found
                        return {"ok": True, "provider": "gemini", "model": found, "failoverUsed": False, **res}
                except urllib.error.HTTPError as e2:
                    errors.append(f"gemini:http-{e2.code}")
                except Exception:
                    errors.append("gemini:discover-error")
            else:
                errors.append(f"gemini:http-{e.code}")
        except Exception:
            errors.append("gemini:error")

    if groq_key:
        model = _DISCOVERED_GROQ or (os.environ.get("GROQ_MODEL") or GROQ_CANDIDATES[0]).strip()
        try:
            res = _call_groq(groq_key, model, system_prompt, history, message)
            _DISCOVERED_GROQ = model
            return {"ok": True, "provider": "groq", "model": model, "failoverUsed": bool(gemini_key), **res}
        except urllib.error.HTTPError as e:
            if e.code == 404:
                try:
                    found = _discover_groq_model(groq_key)
                    if found and found != model:
                        res = _call_groq(groq_key, found, system_prompt, history, message)
                        _DISCOVERED_GROQ = found
                        return {"ok": True, "provider": "groq", "model": found, "failoverUsed": bool(gemini_key), **res}
                except urllib.error.HTTPError as e2:
                    errors.append(f"groq:http-{e2.code}")
                except Exception:
                    errors.append("groq:discover-error")
            else:
                errors.append(f"groq:http-{e.code}")
        except Exception:
            errors.append("groq:error")

    if not gemini_key and not groq_key:
        reason = "ยังไม่ได้ตั้งค่า GEMINI_API_KEY หรือ GROQ_API_KEY บน Render (กำลังใช้โหมดทดลองออฟไลน์)"
    else:
        reason = f"โควต้าหรือการเชื่อมต่อชั่วคราวขัดข้อง ({', '.join(errors)}) กำลังใช้โหมดสำรองออฟไลน์"
    return _offline_fallback(lang, message, reason)


def _parse_any_json(raw: str) -> dict[str, Any]:
    txt = (raw or "").strip()
    if txt.startswith("```"):
        txt = re.sub(r"^```(?:json)?\s*", "", txt)
        txt = re.sub(r"\s*```$", "", txt)
    start = txt.find("{")
    end = txt.rfind("}")
    if start != -1 and end != -1 and end > start:
        txt = txt[start : end + 1]
    obj = json.loads(txt)
    if not isinstance(obj, dict):
        raise ValueError("Expected JSON object")
    return obj


def _call_provider_json(system_prompt: str, user_prompt: str) -> tuple[str, str, dict[str, Any]] | None:
    """Calls Gemini -> Groq (with 404 model auto-discovery) and returns (provider, model, json_dict)."""
    global _DISCOVERED_GEMINI, _DISCOVERED_GROQ
    gemini_key = (os.environ.get("GEMINI_API_KEY") or "").strip()
    groq_key = (os.environ.get("GROQ_API_KEY") or "").strip()

    if gemini_key:
        model = _DISCOVERED_GEMINI or (os.environ.get("GEMINI_MODEL") or GEMINI_CANDIDATES[0]).strip()
        for attempt_model in (model, None):
            m = attempt_model
            if m is None:
                try:
                    m = _discover_gemini_model(gemini_key)
                except Exception:
                    break
                if not m or m == model:
                    break
            try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent"
                payload = {
                    "systemInstruction": {"parts": [{"text": system_prompt}]},
                    "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
                    "generationConfig": {"temperature": 0.65, "maxOutputTokens": 700, "responseMimeType": "application/json"},
                }
                req = urllib.request.Request(
                    url,
                    data=json.dumps(payload).encode("utf-8"),
                    headers={"Content-Type": "application/json", "x-goog-api-key": gemini_key},
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=TIMEOUT_SEC) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                raw_text = "".join(str(p.get("text") or "") for p in data["candidates"][0]["content"]["parts"])
                _DISCOVERED_GEMINI = m
                return ("gemini", m, _parse_any_json(raw_text))
            except urllib.error.HTTPError as e:
                if e.code != 404:
                    break
            except Exception:
                break

    if groq_key:
        model = _DISCOVERED_GROQ or (os.environ.get("GROQ_MODEL") or GROQ_CANDIDATES[0]).strip()
        for attempt_model in (model, None):
            m = attempt_model
            if m is None:
                try:
                    m = _discover_groq_model(groq_key)
                except Exception:
                    break
                if not m or m == model:
                    break
            try:
                payload = {
                    "model": m,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    "temperature": 0.65,
                    "max_tokens": 700,
                    "response_format": {"type": "json_object"},
                }
                req = urllib.request.Request(
                    "https://api.groq.com/openai/v1/chat/completions",
                    data=json.dumps(payload).encode("utf-8"),
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": f"Bearer {groq_key}",
                        "User-Agent": "LinguaMaster-AITutor/1.0",
                    },
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=TIMEOUT_SEC) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                raw_text = data["choices"][0]["message"]["content"]
                _DISCOVERED_GROQ = m
                return ("groq", m, _parse_any_json(raw_text))
            except urllib.error.HTTPError as e:
                if e.code != 404:
                    break
            except Exception:
                break

    return None


def generate_story(*, lang: str, level: str, words: list[str]) -> dict[str, Any]:
    clean_words = [str(w).strip()[:40] for w in words if str(w).strip()][:6]
    if not clean_words:
        clean_words = ["学习", "朋友", "咖啡"] if lang == "zh" else ["schedule", "coffee", "improve"]

    cache_key = f"{lang}:{level}:{'|'.join(sorted(w.lower() for w in clean_words))}"
    if cache_key in _STORY_CACHE:
        return {**_STORY_CACHE[cache_key], "cached": True}

    target = "Mandarin Chinese (Simplified)" if lang == "zh" else "American English"
    system_prompt = (
        f"You are a warm language teacher writing a cozy, natural 4-5 sentence micro-story in {target} for a Thai learner at {level} level.\n"
        "Respond ONLY with valid JSON with keys:\n"
        '  "title": Short story title in target language,\n'
        '  "story": 4-5 clear sentences naturally using ALL given vocabulary words,\n'
        '  "translationTh": Natural Thai translation of the whole story.\n'
        "Keep grammar clear, everyday, and accurate."
    )
    user_prompt = f"Use these words naturally in the story: {', '.join(clean_words)}"

    hit = _call_provider_json(system_prompt, user_prompt)
    if hit:
        provider, model, obj = hit
        story = str(obj.get("story") or "").strip()
        if story:
            res = {
                "ok": True,
                "provider": provider,
                "model": model,
                "cached": False,
                "wordsUsed": clean_words,
                "title": str(obj.get("title") or ("นิทานสั้นจากคำศัพท์ของคุณ")).strip(),
                "story": story,
                "translationTh": str(obj.get("translationTh") or "").strip(),
            }
            if len(_STORY_CACHE) > 80:
                _STORY_CACHE.clear()
            _STORY_CACHE[cache_key] = res
            return res

    # Offline fallback story
    if lang == "zh":
        joined = "、".join(clean_words[:4])
        return {
            "ok": True,
            "provider": "fallback",
            "model": "offline-story",
            "cached": False,
            "wordsUsed": clean_words,
            "title": "今天的练习故事",
            "story": f"今天天气很好，我和朋友一起练习中文。我们重点复习了这些词：{joined}。每天花十分钟阅读，进步会非常快！",
            "translationTh": f"วันนี้อากาศดีมาก ฉันฝึกภาษาจีนกับเพื่อน พวกเราทบทวนคำเหล่านี้: {joined} อ่านวันละสิบนาทีจะเก่งไวมาก!",
        }
    joined = ", ".join(clean_words[:4])
    return {
        "ok": True,
        "provider": "fallback",
        "model": "offline-story",
        "cached": False,
        "wordsUsed": clean_words,
        "title": "A Short Practice Story",
        "story": f"This morning I sat at a quiet cafe to review my favorite words: {joined}. Reading them inside short sentences made each word much easier to remember and use aloud.",
        "translationTh": f"เช้านี้ฉันนั่งที่คาเฟ่เงียบๆ เพื่อทบทวนคำศัพท์ที่ชอบ: {joined} การอ่านคำเหล่านี้ในประโยคสั้นๆ ช่วยให้จำและนำไปพูดได้ง่ายขึ้นมาก",
    }


def explain_exam_answer(
    *,
    lang: str,
    question: str,
    chosen: str,
    correct: str,
    base_explain: str,
) -> dict[str, Any]:
    cache_key = f"{lang}:{question[:100]}:{chosen[:40]}:{correct[:40]}"
    if cache_key in _EXPLAIN_CACHE:
        return {**_EXPLAIN_CACHE[cache_key], "cached": True}

    system_prompt = (
        "You are a clear, encouraging language tutor explaining an exam question to a Thai learner.\n"
        "CRITICAL: The ground-truth correct answer is provided by the exam system. NEVER contradict or change the correct answer.\n"
        "Respond ONLY with valid JSON with keys:\n"
        '  "whyCorrect": Concise Thai explanation (1-2 sentences) of why the correct option is right,\n'
        '  "whyWrong": Concise Thai explanation (1 sentence) of why the learner\'s chosen option does not fit (or "" if they answered correctly),\n'
        '  "memoryTip": One practical Thai tip or pattern to remember this rule next time.'
    )
    user_prompt = (
        f"Language: {lang}\nQuestion: {question}\n"
        f"Learner chose: {chosen}\nGround-truth correct answer: {correct}\n"
        f"Reference note: {base_explain}"
    )

    hit = _call_provider_json(system_prompt, user_prompt)
    if hit:
        provider, model, obj = hit
        why_ok = str(obj.get("whyCorrect") or "").strip()
        if why_ok:
            res = {
                "ok": True,
                "provider": provider,
                "model": model,
                "cached": False,
                "whyCorrect": why_ok,
                "whyWrong": str(obj.get("whyWrong") or "").strip(),
                "memoryTip": str(obj.get("memoryTip") or "").strip(),
            }
            if len(_EXPLAIN_CACHE) > 120:
                _EXPLAIN_CACHE.clear()
            _EXPLAIN_CACHE[cache_key] = res
            return res

    return {
        "ok": True,
        "provider": "fallback",
        "model": "offline-explain",
        "cached": False,
        "whyCorrect": base_explain or f"คำตอบที่ถูกต้องคือ “{correct}”",
        "whyWrong": "" if chosen == correct else f"ตัวเลือก “{chosen}” ยังไม่ตรงกับโครงสร้างหรือความหมายของประโยคนี้",
        "memoryTip": "ลองอ่านประโยคเต็มพร้อมคำตอบที่ถูกออกเสียง 2 รอบเพื่อให้จำรูปแบบได้เป็นธรรมชาติ",
    }
