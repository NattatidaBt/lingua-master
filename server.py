"""
LinguaMaster Full-Stack Backend (Python stdlib + SQLite3)
Zero external dependencies — 100% free & local-first.

Run:
  python server.py
Then open:
  http://127.0.0.1:8765
"""

from __future__ import annotations

import asyncio
import hashlib
import hmac
import json
import mimetypes
import os
import random
import re
import secrets
import sqlite3
import threading
import time
from collections import defaultdict, deque
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

try:
    import edge_tts
except Exception:
    edge_tts = None

import ai_tutor

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
TTS_CACHE_DIR = DATA_DIR / "tts_cache"
DB_PATH = DATA_DIR / "linguamaster.db"
HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", "8765"))

VOICE_MAP = {
    "zh": "zh-CN-XiaoxiaoNeural",
    "en": "en-US-AriaNeural",
    "th": "th-TH-PremwadeeNeural",
}

MAX_TTS_CACHE_FILES = 300
_RATE_LOCK = threading.Lock()
_RATE_BUCKETS: dict[str, deque[float]] = defaultdict(deque)

# ---------------------------------------------------------------------------
# Linguistic Accuracy Engine: ARPAbet -> American IPA, Definition Cleaner,
# and Everyday Tatoeba Frequency Cache (zero external deps, 100% deterministic)
# ---------------------------------------------------------------------------
ARPABET_TO_IPA = {
    "AA": "ɑː", "AE": "æ", "AH": "ʌ", "AO": "ɔː", "AW": "aʊ", "AY": "aɪ",
    "EH": "ɛ", "ER": "ɝ", "EY": "eɪ", "IH": "ɪ", "IY": "iː", "OW": "oʊ",
    "OY": "ɔɪ", "UH": "ʊ", "UW": "uː",
    "B": "b", "CH": "tʃ", "D": "d", "DH": "ð", "F": "f", "G": "ɡ",
    "HH": "h", "JH": "dʒ", "K": "k", "L": "l", "M": "m", "N": "n",
    "NG": "ŋ", "P": "p", "R": "r", "S": "s", "SH": "ʃ", "T": "t",
    "TH": "θ", "V": "v", "W": "w", "Y": "j", "Z": "z", "ZH": "ʒ",
}
_VALID_ONSETS = {
    "p", "t", "k", "b", "d", "g", "f", "v", "th", "dh", "s", "z", "sh", "zh",
    "hh", "m", "n", "l", "r", "w", "y", "ch", "jh",
    "pl", "pr", "bl", "br", "tr", "dr", "kl", "kr", "gl", "gr", "fl", "fr",
    "thr", "shr", "sp", "st", "sk", "sm", "sn", "sl", "sw",
    "spl", "spr", "str", "skr", "kw", "tw", "dw", "gw", "skw",
}
_EN_NAME_STOP = {"tom", "mary", "john", "don", "mr", "mrs", "ms", "boston", "japan", "china"}
_ZH_NAME_STOP = {"汤姆", "玛丽", "汤"}
_PREF_READINGS = {
    "的": "de", "了": "le", "得": "de", "地": "de", "这": "zhè", "那": "nà",
    "着": "zhe", "过": "guò", "会": "huì", "为": "wèi", "中": "zhōng",
    "好": "hǎo", "大": "dà", "说": "shuō", "要": "yào", "都": "dōu",
    "还": "hái", "行": "xíng", "长": "cháng", "发": "fā", "觉": "jué",
}
_CORE_RADICALS = [
    ("氵", "น้ำ (水)", "เกี่ยวข้องกับน้ำ ของเหลว การล้าง"),
    ("口", "ปาก", "เกี่ยวข้องกับการพูด กิน ร้อง เสียง"),
    ("亻", "คน (人)", "เกี่ยวข้องกับบุคคล การกระทำของคน"),
    ("心", "ใจ", "เกี่ยวข้องกับอารมณ์ ความคิด ความรู้สึก"),
    ("忄", "ใจ (รูปข้าง)", "เกี่ยวข้องกับอารมณ์ ความรู้สึก"),
    ("木", "ไม้ / ต้นไม้", "เกี่ยวข้องกับต้นไม้ ไม้ เฟอร์นิเจอร์"),
    ("女", "ผู้หญิง", "เกี่ยวข้องกับเพศหญิง ครอบครัว"),
    ("日", "ดวงอาทิตย์ / วัน", "เกี่ยวข้องกับแสง เวลา วัน"),
    ("月", "ดวงจันทร์ / เนื้อ", "เกี่ยวข้องกับเดือน เวลา หรือร่างกาย"),
    ("火", "ไฟ", "เกี่ยวข้องกับความร้อน ไฟ การทำอาหาร"),
    ("土", "ดิน", "เกี่ยวข้องกับพื้นดิน สถานที่ การก่อสร้าง"),
    ("手", "มือ", "เกี่ยวข้องกับการใช้มือ"),
    ("扌", "มือ (รูปข้าง)", "เกี่ยวข้องกับการหยิบ จับ ผลัก ตี"),
    ("言", "คำพูด", "เกี่ยวข้องกับภาษา คำพูด การสื่อสาร"),
    ("讠", "คำพูด (ตัวย่อ)", "เกี่ยวข้องกับภาษา การพูด อ่าน"),
    ("食", "อาหาร", "เกี่ยวข้องกับการกิน อาหาร"),
    ("饣", "อาหาร (ตัวย่อ)", "เกี่ยวข้องกับการกิน อาหาร"),
    ("艹", "หญ้า / พืช", "เกี่ยวข้องกับพืช ดอกไม้ ผัก"),
    ("目", "ดวงตา", "เกี่ยวข้องกับการมองเห็น ดวงตา"),
    ("足", "เท้า", "เกี่ยวข้องกับการเดิน วิ่ง กระโดด"),
    ("走", "เดิน / วิ่ง", "เกี่ยวข้องกับการเคลื่อนที่"),
    ("辶", "เดินทาง", "เกี่ยวข้องกับถนน การไปมา การเคลื่อนที่"),
    ("门", "ประตู", "เกี่ยวข้องกับทางเข้า ห้อง เปิดปิด"),
    ("金", "โลหะ / ทอง", "เกี่ยวข้องกับโลหะ เงิน เครื่องมือ"),
    ("钅", "โลหะ (ตัวย่อ)", "เกี่ยวข้องกับโลหะ เงิน เครื่องมือ"),
    ("车", "รถ", "เกี่ยวข้องกับยานพาหนะ การขนส่ง"),
    ("雨", "ฝน / อากาศ", "เกี่ยวข้องกับสภาพอากาศ"),
    ("山", "ภูเขา", "เกี่ยวข้องกับภูเขา ภูมิประเทศ"),
]

_FREQ_LOCK = threading.Lock()
_FREQ_CACHE: dict[str, list[dict]] | None = None


def _arpabet_tok_ipa(base: str, stress: int | None) -> str:
    if base == "AH":
        return "ə" if stress == 0 else "ʌ"
    if base == "ER":
        return "ɚ" if stress == 0 else "ɝ"
    return ARPABET_TO_IPA.get(base, base.lower())


def syllabify_arpabet(raw: str) -> list[dict]:
    parsed: list[tuple[str, int | None]] = []
    for tok in (raw or "").strip().upper().split():
        m = re.match(r"^([A-Z]+)([012]?)$", tok)
        if m and m.group(1) in ARPABET_TO_IPA:
            parsed.append((m.group(1), int(m.group(2)) if m.group(2) else None))
    if not parsed:
        return []
    vowel_idxs = [i for i, (_, s) in enumerate(parsed) if s is not None]
    if not vowel_idxs:
        return [{"ipa": "".join(_arpabet_tok_ipa(b, s) for b, s in parsed), "stress": 0, "tokens": [b for b, _ in parsed]}]
    cuts = [0]
    for vi in range(len(vowel_idxs) - 1):
        v1 = vowel_idxs[vi]
        v2 = vowel_idxs[vi + 1]
        cluster = [parsed[k][0].lower() for k in range(v1 + 1, v2)]
        best_onset_start = v2
        for onset_len in range(min(3, len(cluster)), 0, -1):
            if "".join(cluster[-onset_len:]) in _VALID_ONSETS:
                best_onset_start = v2 - onset_len
                break
        cuts.append(best_onset_start)
    cuts.append(len(parsed))
    sylls = []
    for i in range(len(cuts) - 1):
        chunk = parsed[cuts[i]:cuts[i + 1]]
        st = next((s for _, s in chunk if s is not None), 0)
        sylls.append({
            "ipa": "".join(_arpabet_tok_ipa(b, s) for b, s in chunk),
            "stress": st,
            "tokens": [f"{b}{'' if s is None else s}" for b, s in chunk],
        })
    return sylls


def arpabet_to_ipa(raw: str) -> str:
    raw_clean = (raw or "").strip()
    if not raw_clean:
        return ""
    if raw_clean.startswith("/") and raw_clean.endswith("/"):
        return raw_clean
    # Only convert strings that genuinely look like CMUdict ARPAbet tokens
    toks = raw_clean.split()
    if not all(re.match(r"^[A-Z]{1,2}[012]?$", t) for t in toks):
        return raw_clean
    sylls = syllabify_arpabet(raw_clean)
    if not sylls:
        return raw_clean
    has_multi = len(sylls) > 1
    out = []
    for sy in sylls:
        mark = ""
        if has_multi and sy["stress"] == 1:
            mark = "ˈ"
        elif has_multi and sy["stress"] == 2:
            mark = "ˌ"
        out.append(mark + sy["ipa"])
    return "/" + "".join(out) + "/"


def is_archaic_en(meaning: str) -> bool:
    low = (meaning or "").lower()
    return "[obs.]" in low or "[archaic]" in low or "[rare]" in low or "obsolete" in low


def clean_en_meaning(meaning: str) -> str:
    txt = (meaning or "").strip()
    if not txt:
        return ""
    # Drop trailing truncated numbered clause like "3. (Naut." or "2. See "
    txt = re.sub(r"\s*\d+\.\s*\([A-Za-z.]*$", "", txt).strip()
    # Keep first clean sense when Webster packs multiple numbered senses + old poetry quotes
    if txt.startswith("1. "):
        m = re.match(r"^1\.\s*(.+?)(?=\s+2\.\s|\s+[A-Z][a-z]+\.\s*$|$)", txt)
        if m:
            txt = m.group(1).strip()
    txt = re.sub(r'\s*"[^"]{0,90}"\s*[A-Z][a-z]+\.?', "", txt).strip()
    txt = re.sub(r"\s*\[(?:Obs|Archaic|R)\.\]", "", txt, flags=re.I).strip()
    txt = re.sub(r"\s{2,}", " ", txt)
    return txt.rstrip(" ;,") or (meaning or "").strip()


def enrich_dict_row(row_dict: dict, lang: str) -> dict:
    item = dict(row_dict)
    raw_ph = item.get("phonetic") or ""
    if lang == "en" and raw_ph:
        item["phonetic_raw"] = raw_ph
        item["phonetic"] = arpabet_to_ipa(raw_ph)
        raw_m = item.get("meaning") or ""
        item["is_archaic"] = is_archaic_en(raw_m)
        item["meaning_full"] = raw_m
        item["meaning"] = clean_en_meaning(raw_m)
    else:
        item["is_archaic"] = False
    return item


def get_everyday_cache() -> dict[str, list[dict]]:
    global _FREQ_CACHE
    with _FREQ_LOCK:
        if _FREQ_CACHE is not None:
            return _FREQ_CACHE
        cache: dict[str, list[dict]] = {"zh": [], "en": []}
        try:
            with get_conn() as conn:
                # Chinese everyday frequency from Tatoeba corpus
                zh_sents = [r[0] for r in conn.execute("SELECT text FROM sentences WHERE lang='zh'").fetchall()]
                zh_blob = "\n".join(zh_sents)
                zh_rows = conn.execute(
                    """
                    SELECT id, lang, word, trad, phonetic, pos, meaning, meaning_th, source
                    FROM dictionary
                    WHERE lang = 'zh'
                      AND LENGTH(word) BETWEEN 1 AND 2
                      AND meaning_th != ''
                      AND meaning_th NOT LIKE '%แม่น้ำ%'
                      AND meaning_th NOT LIKE '%ชื่อย่อ%'
                      AND meaning_th NOT LIKE '%ชาติพันธุ์%'
                      AND meaning_th NOT LIKE '%อำเภอ%'
                      AND meaning_th NOT LIKE '%มณฑล%'
                      AND meaning_th NOT LIKE '%นามสกุล%'
                      AND meaning NOT LIKE '%surname %'
                      AND meaning NOT LIKE '%variant of%'
                      AND meaning NOT LIKE '%old variant%'
                      AND meaning NOT LIKE '%used in %'
                      AND meaning NOT LIKE '%archaic%'
                      AND meaning NOT LIKE '%short name for%'
                      AND meaning NOT LIKE '%abbr. for%'
                      AND meaning NOT LIKE '%province%'
                      AND meaning NOT LIKE '%county%'
                      AND meaning NOT LIKE '%prefecture%'
                      AND meaning NOT LIKE '%name of %'
                    """
                ).fetchall()
                best_zh: dict[str, tuple[int, dict]] = {}
                for r in zh_rows:
                    w = r["word"]
                    if w in _ZH_NAME_STOP:
                        continue
                    freq = zh_blob.count(w)
                    if freq < 2:
                        continue
                    ph = (r["phonetic"] or "").strip()
                    pen = 1 if (ph and ph[0].isupper()) else 0
                    if w in _PREF_READINGS and ph == _PREF_READINGS[w]:
                        pen = -10
                    score = freq * 10 - pen * 500
                    prev = best_zh.get(w)
                    if prev is None or score > prev[0]:
                        best_zh[w] = (score, dict(r))
                cache["zh"] = [
                    pair[1] for pair in sorted(best_zh.values(), key=lambda x: (-x[0], len(x[1]["word"])))
                ]

                # English everyday frequency from Tatoeba corpus
                en_sents = [r[0] for r in conn.execute("SELECT text FROM sentences WHERE lang='en'").fetchall()]
                en_counts: dict[str, int] = {}
                for s in en_sents:
                    for tok in re.findall(r"[A-Za-z]+", s.lower()):
                        en_counts[tok] = en_counts.get(tok, 0) + 1
                en_rows = conn.execute(
                    """
                    SELECT id, lang, word, trad, phonetic, pos, meaning, meaning_th, source
                    FROM dictionary
                    WHERE lang = 'en'
                      AND LENGTH(word) BETWEEN 3 AND 11
                      AND LOWER(meaning) NOT LIKE 'see %'
                      AND LOWER(meaning) NOT LIKE 'like %'
                      AND meaning NOT LIKE '%[Obs.]%'
                      AND meaning NOT LIKE '%[Archaic]%'
                      AND meaning NOT LIKE '%[R.]%'
                    """
                ).fetchall()
                en_scored = []
                for r in en_rows:
                    wl = r["word"].lower()
                    if wl in _EN_NAME_STOP:
                        continue
                    freq = en_counts.get(wl, 0)
                    cm = clean_en_meaning(r["meaning"])
                    if freq >= 2 and 10 <= len(cm) <= 140:
                        en_scored.append((freq, r["word"], dict(r)))
                en_scored.sort(key=lambda x: (-x[0], x[1]))
                cache["en"] = [x[2] for x in en_scored]
        except Exception:
            pass
        _FREQ_CACHE = cache
        return _FREQ_CACHE


def find_example_sentences(conn: sqlite3.Connection, lang: str, word: str, limit: int = 4) -> list[dict]:
    w = (word or "").strip()
    if not w:
        return []
    out: list[dict] = []
    if lang == "zh":
        rows = conn.execute(
            "SELECT text, translation, source FROM sentences WHERE lang = 'zh' AND text LIKE ? LIMIT ?",
            (f"%{w}%", limit * 3),
        ).fetchall()
        for r in rows:
            out.append({"text": r["text"], "translation": r["translation"], "source": r["source"]})
            if len(out) >= limit:
                break
    else:
        pat = re.compile(rf"\b{re.escape(w)}\b", re.I)
        rows = conn.execute(
            "SELECT text, translation, source FROM sentences WHERE lang = 'en' AND LOWER(text) LIKE ? LIMIT ?",
            (f"%{w.lower()}%", limit * 6),
        ).fetchall()
        for r in rows:
            if pat.search(r["text"]):
                out.append({"text": r["text"], "translation": r["translation"], "source": r["source"]})
                if len(out) >= limit:
                    break
    return out


def check_rate_limit(key: str, max_hits: int, window_sec: float = 60.0) -> bool:
    """Return True if allowed, False if rate limit exceeded."""
    now = time.monotonic()
    with _RATE_LOCK:
        dq = _RATE_BUCKETS[key]
        while dq and now - dq[0] > window_sec:
            dq.popleft()
        if len(dq) >= max_hits:
            return False
        dq.append(now)
        return True


def prune_tts_cache() -> None:
    try:
        files = sorted(TTS_CACHE_DIR.glob("*.mp3"), key=lambda p: p.stat().st_mtime)
        while len(files) > MAX_TTS_CACHE_FILES:
            oldest = files.pop(0)
            oldest.unlink(missing_ok=True)
    except Exception:
        pass


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_conn() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db() -> None:
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                display_name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS user_progress (
                user_id INTEGER PRIMARY KEY,
                state_json TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS exam_results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                lang TEXT NOT NULL,
                score INTEGER NOT NULL,
                total INTEGER NOT NULL,
                level TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS writing_drafts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                prompt_id TEXT NOT NULL,
                content TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                UNIQUE(user_id, prompt_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS custom_vocab (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                client_id TEXT NOT NULL,
                lang TEXT NOT NULL,
                word TEXT NOT NULL,
                phonetic TEXT DEFAULT '',
                pos TEXT DEFAULT '',
                meaning TEXT NOT NULL,
                category TEXT DEFAULT 'คำศัพท์ของฉัน',
                level TEXT DEFAULT 'กำหนดเอง',
                example TEXT DEFAULT '',
                example_th TEXT DEFAULT '',
                created_at TEXT NOT NULL,
                UNIQUE(user_id, client_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS dictionary (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lang TEXT NOT NULL,
                word TEXT NOT NULL,
                trad TEXT DEFAULT '',
                phonetic TEXT DEFAULT '',
                phonetic_plain TEXT DEFAULT '',
                pos TEXT DEFAULT '',
                meaning TEXT NOT NULL,
                meaning_th TEXT DEFAULT '',
                source TEXT NOT NULL,
                UNIQUE(lang, word, phonetic)
            );

            CREATE INDEX IF NOT EXISTS idx_dict_lang_word ON dictionary(lang, word);
            CREATE INDEX IF NOT EXISTS idx_dict_lang_plain ON dictionary(lang, phonetic_plain);

            CREATE TABLE IF NOT EXISTS sentences (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lang TEXT NOT NULL,
                text TEXT NOT NULL,
                translation TEXT NOT NULL,
                source TEXT NOT NULL,
                UNIQUE(lang, text)
            );
            CREATE INDEX IF NOT EXISTS idx_sent_lang ON sentences(lang);
            """
        )
        dict_cols = {r[1] for r in conn.execute("PRAGMA table_info(dictionary)").fetchall()}
        if "meaning_th" not in dict_cols:
            conn.execute("ALTER TABLE dictionary ADD COLUMN meaning_th TEXT DEFAULT ''")
        if "level" not in dict_cols:
            conn.execute("ALTER TABLE dictionary ADD COLUMN level TEXT DEFAULT ''")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_dict_lang_level ON dictionary(lang, level)")
        conn.commit()


def hash_password(password: str, salt: str | None = None) -> tuple[str, str]:
    if salt is None:
        salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000)
    return dk.hex(), salt


def verify_password(password: str, expected_hash: str, salt: str) -> bool:
    actual_hash, _ = hash_password(password, salt)
    return hmac.compare_digest(actual_hash, expected_hash)


class LinguaHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format: str, *args) -> None:
        # Keep console logs concise
        super().log_message(format, *args)

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Permissions-Policy", "camera=(), geolocation=(), microphone=(self)")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; "
            "script-src 'self' https://cdn.jsdelivr.net; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com data:; "
            "img-src 'self' data: blob:; "
            "media-src 'self' blob: data:; "
            "connect-src 'self' https://cdn.jsdelivr.net; "
            "frame-ancestors 'none';",
        )
        super().end_headers()

    def _client_ip(self) -> str:
        return self.client_address[0] if self.client_address else "unknown"

    def _send_json(self, payload: dict, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > 2_000_000:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def _get_token(self) -> str | None:
        auth = self.headers.get("Authorization", "")
        if auth.lower().startswith("bearer "):
            return auth[7:].strip()
        return None

    def _get_current_user(self):
        token = self._get_token()
        if not token:
            return None
        with get_conn() as conn:
            row = conn.execute(
                """
                SELECT u.id, u.username, u.display_name, u.created_at
                FROM sessions s
                JOIN users u ON u.id = s.user_id
                WHERE s.token = ?
                """,
                (token,),
            ).fetchone()
            return dict(row) if row else None

    def _require_user(self):
        user = self._get_current_user()
        if not user:
            self._send_json({"ok": False, "error": "กรุณาเข้าสู่ระบบก่อน"}, 401)
            return None
        return user

    # -------- Route Dispatch --------
    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return

        if path == "/api/tts":
            if edge_tts is None:
                self._send_json({"ok": False, "error": "edge-tts not installed"}, 503)
                return
            if not check_rate_limit(f"tts:{self._client_ip()}", max_hits=60, window_sec=60.0):
                self._send_json({"ok": False, "error": "Too many TTS requests, please slow down"}, 429)
                return
            qs = parse_qs(parsed.query)
            text = (qs.get("text", [""])[0] or "").strip()[:400]
            lang = (qs.get("lang", ["en-US"])[0] or "en-US").strip().lower()
            try:
                rate_val = max(0.5, min(1.8, float(qs.get("rate", ["1.0"])[0])))
            except ValueError:
                rate_val = 1.0
            if not text:
                self._send_json({"ok": False, "error": "Missing text"}, 400)
                return
            prefix = lang.split("-")[0]
            voice = VOICE_MAP.get(prefix, "en-US-AriaNeural")
            rate_pct = int(round((rate_val - 1.0) * 100))
            rate_str = f"{rate_pct:+d}%"

            TTS_CACHE_DIR.mkdir(parents=True, exist_ok=True)
            cache_key = hashlib.sha1(f"{voice}|{rate_str}|{text}".encode("utf-8")).hexdigest()
            cache_file = TTS_CACHE_DIR / f"{cache_key}.mp3"

            if not cache_file.exists():
                try:
                    async def _synth():
                        comm = edge_tts.Communicate(text, voice, rate=rate_str)
                        await comm.save(str(cache_file))
                    asyncio.run(_synth())
                    prune_tts_cache()
                except Exception as exc:
                    if cache_file.exists():
                        cache_file.unlink(missing_ok=True)
                    self._send_json({"ok": False, "error": f"TTS failed: {exc}"}, 502)
                    return

            audio_bytes = cache_file.read_bytes()
            try:
                self.send_response(200)
                self.send_header("Content-Type", "audio/mpeg")
                self.send_header("Content-Length", str(len(audio_bytes)))
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Cache-Control", "public, max-age=604800")
                self.end_headers()
                self.wfile.write(audio_bytes)
            except (ConnectionAbortedError, BrokenPipeError, ConnectionResetError):
                pass
            return

        if path == "/api/ai-tutor/status":
            self._send_json({"ok": True, **ai_tutor.get_provider_status()})
            return

        if path == "/api/health":
            with get_conn() as conn:
                user_count = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
                vocab_count = conn.execute("SELECT COUNT(*) FROM custom_vocab").fetchone()[0]
                exam_count = conn.execute("SELECT COUNT(*) FROM exam_results").fetchone()[0]
                dict_zh = conn.execute("SELECT COUNT(*) FROM dictionary WHERE lang = 'zh'").fetchone()[0]
                dict_en = conn.execute("SELECT COUNT(*) FROM dictionary WHERE lang = 'en'").fetchone()[0]
                sent_zh = conn.execute("SELECT COUNT(*) FROM sentences WHERE lang = 'zh'").fetchone()[0]
                sent_en = conn.execute("SELECT COUNT(*) FROM sentences WHERE lang = 'en'").fetchone()[0]
            self._send_json(
                {
                    "ok": True,
                    "backend": "LinguaMaster Python API",
                    "database": "SQLite3",
                    "stats": {
                        "users": user_count,
                        "customVocab": vocab_count,
                        "examResults": exam_count,
                        "dictionaryZh": dict_zh,
                        "dictionaryEn": dict_en,
                        "sentencesZh": sent_zh,
                        "sentencesEn": sent_en,
                    },
                }
            )
            return

        if path == "/api/match-stage":
            qs = parse_qs(parsed.query)
            lang = (qs.get("lang", ["zh"])[0] or "zh").strip().lower()
            if lang not in ("zh", "en"):
                lang = "zh"
            try:
                pairs_n = min(6, max(4, int(qs.get("pairs", ["5"])[0])))
            except ValueError:
                pairs_n = 5
            cache_pool = get_everyday_cache().get(lang, [])
            if len(cache_pool) >= pairs_n * 3:
                rows = random.sample(cache_pool[:350], min(len(cache_pool[:350]), pairs_n * 4))
            else:
                with get_conn() as conn:
                    if lang == "zh":
                        rows = [dict(r) for r in conn.execute(
                            """
                            SELECT word, phonetic, meaning, meaning_th
                            FROM dictionary
                            WHERE lang = 'zh' AND LENGTH(word) <= 2 AND meaning_th != '' AND LENGTH(meaning_th) <= 32
                            ORDER BY RANDOM() LIMIT ?
                            """,
                            (pairs_n * 3,),
                        ).fetchall()]
                    else:
                        rows = [dict(r) for r in conn.execute(
                            """
                            SELECT word, phonetic, meaning, meaning_th
                            FROM dictionary
                            WHERE lang = 'en' AND LENGTH(word) BETWEEN 4 AND 10 AND LENGTH(meaning) BETWEEN 8 AND 48 AND LOWER(meaning) NOT LIKE 'see %'
                            ORDER BY RANDOM() LIMIT ?
                            """,
                            (pairs_n * 3,),
                        ).fetchall()]
            pairs = []
            seen_w, seen_m = set(), set()
            for r in rows:
                enriched = enrich_dict_row(r, lang)
                disp = enriched["meaning_th"] if (lang == "zh" and enriched.get("meaning_th")) else enriched["meaning"]
                disp = disp.split(";")[0].strip()[:36]
                if not disp or enriched["word"] in seen_w or disp.lower() in seen_m:
                    continue
                seen_w.add(enriched["word"])
                seen_m.add(disp.lower())
                pairs.append({"word": enriched["word"], "phonetic": enriched["phonetic"], "meaning": disp})
                if len(pairs) >= pairs_n:
                    break
            self._send_json({"ok": True, "lang": lang, "pairs": pairs})
            return

        if path == "/api/word-of-day":
            qs = parse_qs(parsed.query)
            lang = (qs.get("lang", ["en"])[0] or "en").strip().lower()
            if lang not in ("en", "zh"):
                lang = "en"
            today_key = datetime.now().strftime("%Y-%m-%d")
            seed_hash = int(hashlib.sha256(f"{today_key}:{lang}".encode("utf-8")).hexdigest()[:8], 16)
            pool = [x for x in get_everyday_cache().get(lang, [])[:400] if len(x.get("word", "")) >= (2 if lang == "zh" else 4)]
            item = None
            if pool:
                item = enrich_dict_row(pool[seed_hash % len(pool)], lang)
            else:
                with get_conn() as conn:
                    row = conn.execute(
                        "SELECT word, trad, phonetic, meaning, meaning_th, source FROM dictionary WHERE lang = ? ORDER BY id LIMIT 1 OFFSET ?",
                        (lang, seed_hash % 50),
                    ).fetchone()
                    if row:
                        item = enrich_dict_row(dict(row), lang)
            if not item:
                self._send_json({"ok": False, "error": "No word available"}, 404)
                return
            with get_conn() as conn:
                examples = find_example_sentences(conn, lang, item["word"], limit=2)
            item["examples"] = examples
            self._send_json({"ok": True, "date": today_key, "lang": lang, "item": item})
            return

        if path == "/api/word-detail":
            qs = parse_qs(parsed.query)
            lang = (qs.get("lang", ["en"])[0] or "en").strip().lower()
            if lang not in ("en", "zh"):
                lang = "en"
            word = (qs.get("word", [""])[0] or "").strip()[:80]
            if not word:
                self._send_json({"ok": False, "error": "Missing word"}, 400)
                return
            with get_conn() as conn:
                if lang == "zh":
                    rows = conn.execute(
                        """
                        SELECT id, lang, word, trad, phonetic, pos, meaning, meaning_th, source
                        FROM dictionary
                        WHERE lang = 'zh' AND (word = ? OR trad = ?)
                        ORDER BY CASE WHEN meaning_th != '' THEN 0 ELSE 1 END, id
                        LIMIT 8
                        """,
                        (word, word),
                    ).fetchall()
                    pref_ph = _PREF_READINGS.get(word)
                    rows = sorted(
                        rows,
                        key=lambda r: (
                            0 if (pref_ph and (r["phonetic"] or "").strip() == pref_ph) else 1,
                            1 if (r["phonetic"] and r["phonetic"][0].isupper()) else 0,
                            0 if (r["meaning_th"] or "").strip() else 1,
                            r["id"],
                        ),
                    )[:4]
                else:
                    rows = conn.execute(
                        """
                        SELECT id, lang, word, trad, phonetic, pos, meaning, meaning_th, source
                        FROM dictionary
                        WHERE lang = 'en' AND LOWER(word) = LOWER(?)
                        LIMIT 3
                        """,
                        (word,),
                    ).fetchall()
                examples = find_example_sentences(conn, lang, word, limit=4)
                decomp_list = []
                if lang == "zh":
                    seen_ch = set()
                    has_decomp_tbl = conn.execute(
                        "SELECT 1 FROM sqlite_master WHERE type='table' AND name='hanzi_decomp'"
                    ).fetchone()
                    if has_decomp_tbl:
                        for ch in word:
                            if not ("\u4e00" <= ch <= "\u9fff") or ch in seen_ch:
                                continue
                            seen_ch.add(ch)
                            drow = conn.execute(
                                """
                                SELECT char, definition, pinyin, radical, decomposition,
                                       etym_type, etym_hint, etym_phonetic, etym_semantic
                                FROM hanzi_decomp WHERE char = ?
                                """,
                                (ch,),
                            ).fetchone()
                            if not drow:
                                continue
                            d = dict(drow)
                            # Find everyday related chars sharing the same radical
                            related = []
                            rad = d.get("radical") or ""
                            if rad:
                                r_rows = conn.execute(
                                    """
                                    SELECT h.char, h.pinyin, h.definition, d.meaning_th
                                    FROM hanzi_decomp h
                                    LEFT JOIN dictionary d ON d.lang = 'zh' AND d.word = h.char AND d.meaning_th != ''
                                    WHERE h.radical = ? AND h.char != ?
                                    GROUP BY h.char
                                    ORDER BY CASE WHEN d.meaning_th IS NOT NULL AND d.meaning_th != '' THEN 0 ELSE 1 END, h.char
                                    LIMIT 12
                                    """,
                                    (rad, ch),
                                ).fetchall()
                                for rr in r_rows:
                                    related.append({
                                        "char": rr["char"],
                                        "pinyin": rr["pinyin"],
                                        "meaning": (rr["meaning_th"] or rr["definition"] or "").split(";")[0].strip()[:30],
                                    })
                                    if len(related) >= 6:
                                        break
                            # Lookup meaning of radical itself if available
                            rad_row = conn.execute(
                                "SELECT definition, pinyin FROM hanzi_decomp WHERE char = ?",
                                (rad,),
                            ).fetchone() if rad else None
                            d["radical_def"] = rad_row["definition"].split(";")[0].strip()[:40] if rad_row and rad_row["definition"] else ""
                            d["radical_pinyin"] = rad_row["pinyin"] if rad_row else ""
                            d["related"] = related
                            # Clean IDC characters and pull component chars with meanings
                            comps = []
                            for cc in d.get("decomposition") or "":
                                if "\u4e00" <= cc <= "\u9fff" and cc != ch and cc not in [x["char"] for x in comps]:
                                    crow = conn.execute(
                                        "SELECT definition, pinyin FROM hanzi_decomp WHERE char = ?",
                                        (cc,),
                                    ).fetchone()
                                    if crow:
                                        comps.append({
                                            "char": cc,
                                            "pinyin": crow["pinyin"],
                                            "def": (crow["definition"] or "").split(";")[0].strip()[:36],
                                        })
                                    if len(comps) >= 4:
                                        break
                            d["components"] = comps
                            decomp_list.append(d)
            enriched_entries = [enrich_dict_row(dict(r), lang) for r in rows]
            self._send_json({
                "ok": True,
                "lang": lang,
                "word": word,
                "entry": enriched_entries[0] if enriched_entries else None,
                "alternates": enriched_entries[1:],
                "examples": examples,
                "decomp": decomp_list,
            })
            return

        if path == "/api/radicals":
            qs = parse_qs(parsed.query)
            rad = (qs.get("radical", [""])[0] or "").strip()[:4]
            with get_conn() as conn:
                has_tbl = conn.execute(
                    "SELECT 1 FROM sqlite_master WHERE type='table' AND name='hanzi_decomp'"
                ).fetchone()
                if not has_tbl:
                    self._send_json({"ok": True, "items": []})
                    return
                if rad:
                    rows = conn.execute(
                        """
                        SELECT h.char, h.pinyin, h.definition, h.decomposition, h.etym_hint, d.meaning_th
                        FROM hanzi_decomp h
                        LEFT JOIN dictionary d ON d.lang = 'zh' AND d.word = h.char AND d.meaning_th != ''
                        WHERE h.radical = ?
                        GROUP BY h.char
                        ORDER BY CASE WHEN d.meaning_th IS NOT NULL AND d.meaning_th != '' THEN 0 ELSE 1 END, h.char
                        LIMIT 48
                        """,
                        (rad,),
                    ).fetchall()
                    meta = next(((r, n, desc) for r, n, desc in _CORE_RADICALS if r == rad), (rad, rad, ""))
                    self._send_json({
                        "ok": True,
                        "radical": {"char": meta[0], "nameTh": meta[1], "descTh": meta[2]},
                        "chars": [
                            {
                                "char": r["char"],
                                "pinyin": r["pinyin"],
                                "meaningTh": (r["meaning_th"] or "").split(";")[0].strip()[:40],
                                "meaningEn": (r["definition"] or "").split(";")[0].strip()[:50],
                                "decomposition": r["decomposition"],
                                "etymHint": r["etym_hint"],
                            }
                            for r in rows
                        ],
                    })
                    return
                out = []
                for r_ch, name_th, desc_th in _CORE_RADICALS:
                    cnt = conn.execute("SELECT COUNT(*) FROM hanzi_decomp WHERE radical = ?", (r_ch,)).fetchone()[0]
                    if cnt == 0:
                        continue
                    samples = [
                        sr[0]
                        for sr in conn.execute(
                            """
                            SELECT h.char FROM hanzi_decomp h
                            LEFT JOIN dictionary d ON d.lang = 'zh' AND d.word = h.char AND d.meaning_th != ''
                            WHERE h.radical = ?
                            GROUP BY h.char
                            ORDER BY CASE WHEN d.meaning_th IS NOT NULL AND d.meaning_th != '' THEN 0 ELSE 1 END, h.char
                            LIMIT 5
                            """,
                            (r_ch,),
                        ).fetchall()
                    ]
                    out.append({"char": r_ch, "nameTh": name_th, "descTh": desc_th, "count": cnt, "samples": samples})
                self._send_json({"ok": True, "radicals": out})
            return

        if path == "/api/cloze":
            qs = parse_qs(parsed.query)
            lang = (qs.get("lang", ["en"])[0] or "en").strip().lower()
            if lang not in ("en", "zh"):
                lang = "en"

            with get_conn() as conn:
                sent_rows = conn.execute(
                    "SELECT text, translation, source FROM sentences WHERE lang = ? ORDER BY RANDOM() LIMIT 12",
                    (lang,),
                ).fetchall()
                if not sent_rows:
                    self._send_json({"ok": False, "error": "ยังไม่มีประโยคในฐานข้อมูล"}, 404)
                    return

                chosen = None
                if lang == "en":
                    for row in sent_rows:
                        text = row["text"]
                        words = re.findall(r"[A-Za-z]{3,}", text)
                        if len(words) < 2:
                            continue
                        target = random.choice(words)
                        masked = re.sub(rf"\b{re.escape(target)}\b", "_____", text, count=1)
                        if masked == text:
                            continue
                        dist_rows = conn.execute(
                            "SELECT word FROM dictionary WHERE lang = 'en' AND LENGTH(word) BETWEEN ? AND ? AND word != ? ORDER BY RANDOM() LIMIT 3",
                            (max(3, len(target) - 2), len(target) + 2, target.lower()),
                        ).fetchall()
                        opts = [r["word"] for r in dist_rows] + [target.lower()]
                        if len(set(opts)) < 4:
                            continue
                        random.shuffle(opts)
                        ans_idx = opts.index(target.lower())
                        chosen = {
                            "lang": "en",
                            "sentence": text,
                            "masked": masked,
                            "answer": target.lower(),
                            "answerIdx": ans_idx,
                            "options": opts,
                            "translation": row["translation"],
                            "hint": "เลือกคำภาษาอังกฤษที่เหมาะสมกับประโยค",
                            "explain": f"ประโยคเต็ม: {text} — {row['translation']}",
                            "source": row["source"],
                        }
                        break
                else:
                    for row in sent_rows:
                        text = row["text"]
                        cands = set()
                        for pos in range(len(text)):
                            for ln in (2, 1):
                                sub = text[pos : pos + ln]
                                if len(sub) == ln and all("\u4e00" <= c <= "\u9fff" for c in sub):
                                    cands.add(sub)
                        if not cands:
                            continue
                        placeholders = ",".join("?" for _ in cands)
                        dict_hits = conn.execute(
                            f"SELECT word, phonetic, meaning, meaning_th FROM dictionary WHERE lang = 'zh' AND word IN ({placeholders}) AND meaning_th != ''",
                            list(cands),
                        ).fetchall()
                        preferred = [r for r in dict_hits if len(r["word"]) == 2] or list(dict_hits)
                        if not preferred:
                            continue
                        tgt = random.choice(preferred)
                        tw = tgt["word"]
                        masked = text.replace(tw, "____", 1)
                        if masked == text:
                            continue
                        dist_rows = conn.execute(
                            "SELECT word FROM dictionary WHERE lang = 'zh' AND LENGTH(word) = ? AND word != ? AND meaning_th != '' ORDER BY RANDOM() LIMIT 3",
                            (len(tw), tw),
                        ).fetchall()
                        opts = [r["word"] for r in dist_rows] + [tw]
                        if len(set(opts)) < 4:
                            continue
                        random.shuffle(opts)
                        ans_idx = opts.index(tw)
                        chosen = {
                            "lang": "zh",
                            "sentence": text,
                            "masked": masked,
                            "answer": tw,
                            "answerIdx": ans_idx,
                            "options": opts,
                            "translation": row["translation"],
                            "hint": f"คำใบ้ความหมาย: {tgt['meaning_th']} ({tgt['phonetic']})",
                            "explain": f"{tw} ({tgt['phonetic']}) = {tgt['meaning_th']} · ประโยคเต็ม: {text} ({row['translation']})",
                            "source": row["source"],
                        }
                        break

            if not chosen:
                self._send_json({"ok": False, "error": "สุ่มประโยคไม่สำเร็จ ลองกดอีกครั้ง"}, 404)
                return
            self._send_json({"ok": True, "item": chosen})
            return

        if path == "/api/dictionary":
            qs = parse_qs(parsed.query)
            lang = (qs.get("lang", ["zh"])[0] or "zh").strip().lower()
            if lang not in ("zh", "en"):
                lang = "zh"
            q = (qs.get("q", [""])[0] or "").strip()
            level = (qs.get("level", [""])[0] or "").strip()[:16]
            try:
                page = max(1, int(qs.get("page", ["1"])[0]))
            except ValueError:
                page = 1
            try:
                limit = min(100, max(10, int(qs.get("limit", ["40"])[0])))
            except ValueError:
                limit = 40
            offset = (page - 1) * limit

            with get_conn() as conn:
                if q or level:
                    where = ["lang = ?"]
                    params: list = [lang]
                    if level:
                        where.append("level = ?")
                        params.append(level)
                    if q:
                        q_low = q.lower()
                        like = f"%{q_low}%"
                        where.append(
                            "(word LIKE ? OR LOWER(phonetic) LIKE ? OR phonetic_plain LIKE ? OR LOWER(meaning) LIKE ? OR meaning_th LIKE ?)"
                        )
                        params.extend([f"%{q}%", like, like, like, f"%{q}%"])
                    where_sql = " AND ".join(where)
                    total = conn.execute(
                        f"SELECT COUNT(*) FROM dictionary WHERE {where_sql}",
                        params,
                    ).fetchone()[0]
                    if q:
                        q_low = q.lower()
                        rows = conn.execute(
                            f"""
                            SELECT id, lang, word, trad, phonetic, pos, level, meaning, meaning_th, source
                            FROM dictionary
                            WHERE {where_sql}
                            ORDER BY CASE WHEN word = ? THEN 0 WHEN word LIKE ? THEN 1 WHEN phonetic_plain LIKE ? THEN 2 ELSE 3 END, LENGTH(word), id
                            LIMIT ? OFFSET ?
                            """,
                            [*params, q, f"{q}%", f"{q_low}%", limit, offset],
                        ).fetchall()
                    else:
                        rows = conn.execute(
                            f"""
                            SELECT id, lang, word, trad, phonetic, pos, level, meaning, meaning_th, source
                            FROM dictionary
                            WHERE {where_sql}
                            ORDER BY CASE WHEN meaning_th != '' THEN 0 ELSE 1 END, LENGTH(word), id
                            LIMIT ? OFFSET ?
                            """,
                            [*params, limit, offset],
                        ).fetchall()
                else:
                    total = conn.execute("SELECT COUNT(*) FROM dictionary WHERE lang = ?", (lang,)).fetchone()[0]
                    everyday = get_everyday_cache().get(lang, [])
                    if everyday and offset < len(everyday):
                        rows = everyday[offset:offset + limit]
                        if len(rows) < limit:
                            need = limit - len(rows)
                            extra = conn.execute(
                                "SELECT id, lang, word, trad, phonetic, pos, level, meaning, meaning_th, source FROM dictionary WHERE lang = ? ORDER BY id LIMIT ?",
                                (lang, need),
                            ).fetchall()
                            rows = rows + [dict(r) for r in extra]
                    else:
                        db_rows = conn.execute(
                            """
                            SELECT id, lang, word, trad, phonetic, pos, level, meaning, meaning_th, source
                            FROM dictionary
                            WHERE lang = ?
                            ORDER BY id
                            LIMIT ? OFFSET ?
                            """,
                            (lang, limit, offset),
                        ).fetchall()
                        rows = [dict(r) for r in db_rows]

            total_pages = max(1, (total + limit - 1) // limit)
            self._send_json(
                {
                    "ok": True,
                    "lang": lang,
                    "query": q,
                    "page": page,
                    "limit": limit,
                    "total": total,
                    "totalPages": total_pages,
                    "items": [enrich_dict_row(dict(r), lang) for r in rows],
                }
            )
            return

        if path == "/api/quiz":
            qs = parse_qs(parsed.query)
            lang = (qs.get("lang", ["zh"])[0] or "zh").strip().lower()
            if lang not in ("zh", "en"):
                lang = "zh"
            mode = (qs.get("mode", ["meaning"])[0] or "meaning").strip().lower()
            try:
                count = min(20, max(3, int(qs.get("count", ["8"])[0])))
            except ValueError:
                count = 8

            with get_conn() as conn:
                # Sample from practical entries (shorter words for zh, clean defs for en)
                if lang == "zh":
                    pool = conn.execute(
                        """
                        SELECT word, phonetic, meaning, meaning_th, source FROM dictionary
                        WHERE lang = 'zh' AND LENGTH(word) <= 2 AND meaning_th != '' AND LENGTH(meaning_th) <= 75
                        ORDER BY RANDOM() LIMIT ?
                        """,
                        (count * 5,),
                    ).fetchall()
                else:
                    pool = conn.execute(
                        """
                        SELECT word, phonetic, meaning, meaning_th, source FROM dictionary
                        WHERE lang = 'en' AND LENGTH(word) >= 3 AND LENGTH(meaning) <= 95
                        ORDER BY RANDOM() LIMIT ?
                        """,
                        (count * 5,),
                    ).fetchall()

            pool_list = [enrich_dict_row(dict(r), lang) for r in pool]
            if len(pool_list) < 4:
                self._send_json({"ok": False, "error": "คำศัพท์ในฐานข้อมูลยังไม่พอสำหรับสุ่มควิซ"}, 404)
                return

            questions = []
            used_words = set()
            for target in pool_list:
                if len(questions) >= count:
                    break
                if target["word"] in used_words:
                    continue
                used_words.add(target["word"])

                distractors = [x for x in pool_list if x["word"] != target["word"]]
                if len(distractors) < 3:
                    continue
                picks = random.sample(distractors, 3) + [target]
                random.shuffle(picks)
                ans_idx = picks.index(target)

                def display_mean(item):
                    return item["meaning_th"] if (lang == "zh" and item.get("meaning_th")) else item["meaning"]

                if lang == "zh" and mode == "pinyin":
                    m_label = f"{target['meaning_th']} ({target['meaning']})" if target.get("meaning_th") else target["meaning"]
                    q_text = f"พินอินของคำว่า “{target['word']}” ({m_label}) คือข้อใด?"
                    options = [p["phonetic"] for p in picks]
                    explain = f"{target['word']} อ่านว่า {target['phonetic']} — {m_label}"
                else:
                    ph_part = f" [{target['phonetic']}]" if target["phonetic"] else ""
                    q_text = f"“{target['word']}”{ph_part} หมายความว่าอย่างไร?"
                    options = [display_mean(p) for p in picks]
                    explain = (
                        f"{target['word']}{ph_part} = {target['meaning_th']} / {target['meaning']}"
                        if (lang == "zh" and target.get("meaning_th"))
                        else f"{target['word']}{ph_part} = {target['meaning']}"
                    )

                questions.append(
                    {
                        "section": "Dynamic Quiz (DB)",
                        "q": q_text,
                        "word": target["word"],
                        "options": options,
                        "answer": ans_idx,
                        "explain": explain,
                    }
                )

            self._send_json({"ok": True, "lang": lang, "mode": mode, "questions": questions})
            return

        if path == "/api/auth/me":
            user = self._require_user()
            if user:
                self._send_json({"ok": True, "user": user})
            return

        if path == "/api/state":
            user = self._require_user()
            if not user:
                return
            with get_conn() as conn:
                row = conn.execute(
                    "SELECT state_json, updated_at FROM user_progress WHERE user_id = ?",
                    (user["id"],),
                ).fetchone()
                state = json.loads(row["state_json"]) if row else None

                # Merge relational tables for consistency
                exam_rows = conn.execute(
                    "SELECT lang, score, total, level, created_at FROM exam_results WHERE user_id = ? ORDER BY id DESC LIMIT 20",
                    (user["id"],),
                ).fetchall()
                draft_rows = conn.execute(
                    "SELECT prompt_id, content FROM writing_drafts WHERE user_id = ?",
                    (user["id"],),
                ).fetchall()
                vocab_rows = conn.execute(
                    "SELECT client_id, lang, word, phonetic, pos, meaning, category, level, example, example_th FROM custom_vocab WHERE user_id = ? ORDER BY id DESC",
                    (user["id"],),
                ).fetchall()

            custom_vocab = {"en": [], "zh": []}
            for v in vocab_rows:
                lang_key = v["lang"] if v["lang"] in custom_vocab else "en"
                custom_vocab[lang_key].append(
                    {
                        "id": v["client_id"],
                        "word": v["word"],
                        "phonetic": v["phonetic"],
                        "pos": v["pos"],
                        "meaning": v["meaning"],
                        "category": v["category"],
                        "level": v["level"],
                        "example": v["example"],
                        "exampleTh": v["example_th"],
                    }
                )

            drafts = {d["prompt_id"]: d["content"] for d in draft_rows}
            exams = [
                {
                    "lang": e["lang"],
                    "score": e["score"],
                    "total": e["total"],
                    "level": e["level"],
                    "date": e["created_at"],
                }
                for e in exam_rows
            ]

            self._send_json(
                {
                    "ok": True,
                    "state": state,
                    "updatedAt": row["updated_at"] if row else None,
                    "relational": {"customVocab": custom_vocab, "writingDrafts": drafts, "examHistory": exams},
                }
            )
            return

        # Prevent serving SQLite database file directly over HTTP
        if path.startswith("/data/") or path.startswith("/tools/") or path.endswith(".db") or path.endswith(".py"):
            self._send_json({"ok": False, "error": "Forbidden"}, 403)
            return

        # Default static file serving
        super().do_GET()

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        try:
            body = self._read_json()
        except Exception:
            self._send_json({"ok": False, "error": "Invalid JSON"}, 400)
            return

        if path == "/api/auth/register":
            if not check_rate_limit(f"auth:{self._client_ip()}", max_hits=20, window_sec=60.0):
                self._send_json({"ok": False, "error": "คำขอมากเกินไป กรุณารอสักครู่"}, 429)
                return
            username = str(body.get("username", "")).strip().lower()
            password = str(body.get("password", ""))
            display_name = str(body.get("displayName", "")).strip() or username

            if len(username) < 3 or not username.replace("_", "").replace("-", "").isalnum():
                self._send_json({"ok": False, "error": "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร (a-z, 0-9, _, -)"}, 400)
                return
            if len(password) < 4:
                self._send_json({"ok": False, "error": "รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร"}, 400)
                return

            pw_hash, salt = hash_password(password)
            now = utc_now()
            token = secrets.token_urlsafe(32)
            try:
                with get_conn() as conn:
                    cur = conn.execute(
                        "INSERT INTO users (username, display_name, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?)",
                        (username, display_name, pw_hash, salt, now),
                    )
                    user_id = cur.lastrowid
                    conn.execute(
                        "INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)",
                        (token, user_id, now),
                    )
                    conn.commit()
            except sqlite3.IntegrityError:
                self._send_json({"ok": False, "error": "ชื่อผู้ใช้นี้ถูกใช้ไปแล้ว"}, 409)
                return

            self._send_json(
                {
                    "ok": True,
                    "token": token,
                    "user": {"id": user_id, "username": username, "display_name": display_name, "created_at": now},
                },
                201,
            )
            return

        if path == "/api/auth/login":
            if not check_rate_limit(f"auth:{self._client_ip()}", max_hits=20, window_sec=60.0):
                self._send_json({"ok": False, "error": "คำขอมากเกินไป กรุณารอสักครู่"}, 429)
                return
            username = str(body.get("username", "")).strip().lower()
            password = str(body.get("password", ""))
            with get_conn() as conn:
                row = conn.execute(
                    "SELECT id, username, display_name, password_hash, salt, created_at FROM users WHERE username = ?",
                    (username,),
                ).fetchone()
                if not row or not verify_password(password, row["password_hash"], row["salt"]):
                    self._send_json({"ok": False, "error": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง"}, 401)
                    return
                token = secrets.token_urlsafe(32)
                conn.execute(
                    "INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)",
                    (token, row["id"], utc_now()),
                )
                conn.commit()
            self._send_json(
                {
                    "ok": True,
                    "token": token,
                    "user": {
                        "id": row["id"],
                        "username": row["username"],
                        "display_name": row["display_name"],
                        "created_at": row["created_at"],
                    },
                }
            )
            return

        if path == "/api/auth/logout":
            token = self._get_token()
            if token:
                with get_conn() as conn:
                    conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
                    conn.commit()
            self._send_json({"ok": True})
            return

        if path == "/api/lookup-text":
            lang = str(body.get("lang", "zh")).strip().lower()
            text = str(body.get("text", ""))[:4000]
            if not text.strip():
                self._send_json({"ok": False, "error": "กรุณาวางข้อความก่อนวิเคราะห์"}, 400)
                return

            tokens = []
            with get_conn() as conn:
                if lang == "zh":
                    # Greedy longest-match tokenizer (up to 4 chars) against SQLite CC-CEDICT
                    i = 0
                    n = len(text)
                    cand_cache: dict[str, dict | None] = {}
                    # Pre-collect unique substrings of len 1..4 for fast single lookup batch
                    cands = set()
                    for pos in range(n):
                        ch = text[pos]
                        if "\u4e00" <= ch <= "\u9fff":
                            for ln in (4, 3, 2, 1):
                                sub = text[pos : pos + ln]
                                if len(sub) == ln and all("\u4e00" <= c <= "\u9fff" for c in sub):
                                    cands.add(sub)
                    if cands:
                        cand_list = list(cands)
                        for start in range(0, len(cand_list), 500):
                            chunk = cand_list[start : start + 500]
                            placeholders = ",".join("?" for _ in chunk)
                            rows = conn.execute(
                                f"""
                                SELECT word, trad, phonetic, meaning, meaning_th, source
                                FROM dictionary
                                WHERE lang = 'zh' AND word IN ({placeholders})
                                ORDER BY CASE WHEN meaning_th != '' THEN 0 ELSE 1 END, id
                                """,
                                chunk,
                            ).fetchall()
                            for r in rows:
                                if r["word"] not in cand_cache:
                                    cand_cache[r["word"]] = dict(r)
                    while i < n:
                        ch = text[i]
                        if "\u4e00" <= ch <= "\u9fff":
                            matched = None
                            for ln in (4, 3, 2, 1):
                                if i + ln <= n:
                                    sub = text[i : i + ln]
                                    if sub in cand_cache:
                                        matched = cand_cache[sub]
                                        tokens.append({"t": sub, "info": matched})
                                        i += ln
                                        break
                            if not matched:
                                tokens.append({"t": ch, "info": None})
                                i += 1
                        else:
                            tokens.append({"t": ch, "info": None})
                            i += 1
                else:
                    # English word tokenizer + batch SQLite lookup
                    parts = re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[^A-Za-z]+", text)
                    words_lower = list({p.lower() for p in parts if p[0].isalpha()})
                    en_cache: dict[str, dict] = {}
                    for start in range(0, len(words_lower), 500):
                        chunk = words_lower[start : start + 500]
                        placeholders = ",".join("?" for _ in chunk)
                        rows = conn.execute(
                            f"""
                            SELECT word, trad, phonetic, meaning, meaning_th, source
                            FROM dictionary
                            WHERE lang = 'en' AND word IN ({placeholders})
                            """,
                            chunk,
                        ).fetchall()
                        for r in rows:
                            if r["word"] not in en_cache:
                                en_cache[r["word"]] = enrich_dict_row(dict(r), "en")
                    for p in parts:
                        if p and p[0].isalpha():
                            info = en_cache.get(p.lower())
                            tokens.append({"t": p, "info": info})
                        else:
                            tokens.append({"t": p, "info": None})

            self._send_json({"ok": True, "lang": lang, "tokens": tokens})
            return

        if path == "/api/exams":
            user = self._require_user()
            if not user:
                return
            lang = str(body.get("lang", "en"))
            score = int(body.get("score", 0))
            total = int(body.get("total", 0))
            level = str(body.get("level", ""))
            now = datetime.now().strftime("%d/%m/%Y %H:%M")
            with get_conn() as conn:
                conn.execute(
                    "INSERT INTO exam_results (user_id, lang, score, total, level, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                    (user["id"], lang, score, total, level, now),
                )
                conn.commit()
            self._send_json({"ok": True})
            return

        if path == "/api/vocab":
            user = self._require_user()
            if not user:
                return
            lang = str(body.get("lang", "en"))
            items = body.get("items")
            if not isinstance(items, list):
                items = [body]
            now = utc_now()
            saved = 0
            with get_conn() as conn:
                for w in items:
                    word = str(w.get("word", "")).strip()
                    meaning = str(w.get("meaning", "")).strip()
                    if not word or not meaning:
                        continue
                    cid = str(w.get("id") or f"{lang}-srv-{secrets.token_hex(4)}")
                    conn.execute(
                        """
                        INSERT INTO custom_vocab (user_id, client_id, lang, word, phonetic, pos, meaning, category, level, example, example_th, created_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        ON CONFLICT(user_id, client_id) DO UPDATE SET
                            word=excluded.word, phonetic=excluded.phonetic, meaning=excluded.meaning
                        """,
                        (
                            user["id"],
                            cid,
                            lang,
                            word,
                            str(w.get("phonetic", "")),
                            str(w.get("pos", "")),
                            meaning,
                            str(w.get("category", "คำศัพท์ของฉัน")),
                            str(w.get("level", "กำหนดเอง")),
                            str(w.get("example", "")),
                            str(w.get("exampleTh", "")),
                            now,
                        ),
                    )
                    saved += 1
                conn.commit()
            self._send_json({"ok": True, "saved": saved})
            return

        if path == "/api/ai-tutor":
            if not check_rate_limit(f"ai:{self._client_ip()}", max_hits=30, window_sec=3600.0):
                self._send_json(
                    {"ok": False, "error": "ส่งข้อความครบโควต้าชั่วโมงนี้แล้ว (30 ครั้ง/ชม.) กรุณารอสักครู่"},
                    429,
                )
                return
            lang = str(body.get("lang", "en")).strip().lower()
            if lang not in ("en", "zh"):
                lang = "en"
            level = str(body.get("level", "A2")).strip()[:20] or ("HSK 2" if lang == "zh" else "A2")
            scenario = str(body.get("scenario", "free")).strip()[:30] or "free"
            message = str(body.get("message", "")).strip()[:500]
            if not message:
                self._send_json({"ok": False, "error": "กรุณาพูดหรือพิมพ์ข้อความก่อนส่ง"}, 400)
                return
            raw_history = body.get("history")
            history = raw_history if isinstance(raw_history, list) else []
            result = ai_tutor.generate_tutor_reply(
                lang=lang,
                level=level,
                scenario=scenario,
                message=message,
                history=history,
            )
            self._send_json(result)
            return

        if path == "/api/ai-story":
            if not check_rate_limit(f"ai:{self._client_ip()}", max_hits=30, window_sec=3600.0):
                self._send_json({"ok": False, "error": "ใช้งานครบโควต้าชั่วโมงนี้แล้ว (30 ครั้ง/ชม.)"}, 429)
                return
            lang = str(body.get("lang", "en")).strip().lower()
            if lang not in ("en", "zh"):
                lang = "en"
            level = str(body.get("level", "A2")).strip()[:20] or ("HSK 2" if lang == "zh" else "A2")
            raw_words = body.get("words")
            words = raw_words if isinstance(raw_words, list) else []
            result = ai_tutor.generate_story(lang=lang, level=level, words=words)
            self._send_json(result)
            return

        if path == "/api/ai-explain":
            if not check_rate_limit(f"ai:{self._client_ip()}", max_hits=30, window_sec=3600.0):
                self._send_json({"ok": False, "error": "ใช้งานครบโควต้าชั่วโมงนี้แล้ว (30 ครั้ง/ชม.)"}, 429)
                return
            lang = str(body.get("lang", "en")).strip().lower()
            if lang not in ("en", "zh"):
                lang = "en"
            result = ai_tutor.explain_exam_answer(
                lang=lang,
                question=str(body.get("question", ""))[:400],
                chosen=str(body.get("chosen", ""))[:160],
                correct=str(body.get("correct", ""))[:160],
                base_explain=str(body.get("baseExplain", ""))[:300],
            )
            self._send_json(result)
            return

        self._send_json({"ok": False, "error": "Not Found"}, 404)

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/vocab":
            user = self._require_user()
            if not user:
                return
            qs = parse_qs(parsed.query)
            client_id = (qs.get("id", [""])[0] or "").strip()
            if not client_id:
                self._send_json({"ok": False, "error": "Missing id"}, 400)
                return
            with get_conn() as conn:
                conn.execute("DELETE FROM custom_vocab WHERE user_id = ? AND client_id = ?", (user["id"], client_id))
                conn.commit()
            self._send_json({"ok": True})
            return
        self._send_json({"ok": False, "error": "Not Found"}, 404)

    def do_PUT(self) -> None:
        path = urlparse(self.path).path
        try:
            body = self._read_json()
        except Exception:
            self._send_json({"ok": False, "error": "Invalid JSON"}, 400)
            return

        if path == "/api/state":
            user = self._require_user()
            if not user:
                return
            state = body.get("state")
            if not isinstance(state, dict):
                self._send_json({"ok": False, "error": "state must be an object"}, 400)
                return
            now = utc_now()
            with get_conn() as conn:
                conn.execute(
                    """
                    INSERT INTO user_progress (user_id, state_json, updated_at)
                    VALUES (?, ?, ?)
                    ON CONFLICT(user_id) DO UPDATE SET
                        state_json=excluded.state_json,
                        updated_at=excluded.updated_at
                    """,
                    (user["id"], json.dumps(state, ensure_ascii=False), now),
                )
                # Keep writing_drafts table mirrored
                for pid, content in (state.get("writingDrafts") or {}).items():
                    conn.execute(
                        """
                        INSERT INTO writing_drafts (user_id, prompt_id, content, updated_at)
                        VALUES (?, ?, ?, ?)
                        ON CONFLICT(user_id, prompt_id) DO UPDATE SET
                            content=excluded.content, updated_at=excluded.updated_at
                        """,
                        (user["id"], str(pid), str(content), now),
                    )
                conn.commit()
            self._send_json({"ok": True, "updatedAt": now})
            return

        if path == "/api/drafts":
            user = self._require_user()
            if not user:
                return
            prompt_id = str(body.get("promptId", "")).strip()
            content = str(body.get("content", ""))
            if not prompt_id:
                self._send_json({"ok": False, "error": "Missing promptId"}, 400)
                return
            now = utc_now()
            with get_conn() as conn:
                conn.execute(
                    """
                    INSERT INTO writing_drafts (user_id, prompt_id, content, updated_at)
                    VALUES (?, ?, ?, ?)
                    ON CONFLICT(user_id, prompt_id) DO UPDATE SET
                        content=excluded.content, updated_at=excluded.updated_at
                    """,
                    (user["id"], prompt_id, content, now),
                )
                conn.commit()
            self._send_json({"ok": True, "updatedAt": now})
            return

        self._send_json({"ok": False, "error": "Not Found"}, 404)


def main() -> None:
    mimetypes.add_type("application/javascript", ".js")
    mimetypes.add_type("text/css", ".css")
    init_db()
    # Warm everyday frequency cache for instant Page-1 dictionary & Word of the Day
    cache = get_everyday_cache()
    print(f"Everyday index ready: ZH={len(cache['zh'])}, EN={len(cache['en'])}")
    server = ThreadingHTTPServer((HOST, PORT), LinguaHandler)
    print(f"LinguaMaster Full-Stack Server running at http://{HOST}:{PORT}")
    print(f"SQLite Database: {DB_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down...")
        server.server_close()


if __name__ == "__main__":
    main()
