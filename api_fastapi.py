"""
Optional FastAPI + OpenAPI (/docs) backend wrapper reusing LinguaMaster's SQLite DB
and Linguistics Engine from server.py.

Run:
  pip install -r requirements.txt
  uvicorn api_fastapi:app --host 127.0.0.1 --port 8765 --reload

Interactive Swagger docs: http://127.0.0.1:8765/docs
"""

from __future__ import annotations

from typing import Literal

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import server as core

app = FastAPI(
    title="LinguaMaster API",
    version="2.0.0",
    description=(
        "Open-data English & Mandarin Chinese learning API featuring CMUdict ARPAbet→IPA, "
        "Tone Sandhi metadata, Make Me a Hanzi radical decomposition, and Tatoeba examples."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001", "http://127.0.0.1:3001", "http://127.0.0.1:8765"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LookupTextRequest(BaseModel):
    lang: Literal["en", "zh"] = "zh"
    text: str


@app.get("/api/health")
def health() -> dict:
    with core.get_conn() as conn:
        return {
            "ok": True,
            "backend": "LinguaMaster FastAPI",
            "database": "SQLite3",
            "stats": {
                "users": conn.execute("SELECT COUNT(*) FROM users").fetchone()[0],
                "customVocab": conn.execute("SELECT COUNT(*) FROM custom_vocab").fetchone()[0],
                "examResults": conn.execute("SELECT COUNT(*) FROM exam_results").fetchone()[0],
                "dictionaryZh": conn.execute("SELECT COUNT(*) FROM dictionary WHERE lang='zh'").fetchone()[0],
                "dictionaryEn": conn.execute("SELECT COUNT(*) FROM dictionary WHERE lang='en'").fetchone()[0],
                "sentencesZh": conn.execute("SELECT COUNT(*) FROM sentences WHERE lang='zh'").fetchone()[0],
                "sentencesEn": conn.execute("SELECT COUNT(*) FROM sentences WHERE lang='en'").fetchone()[0],
            },
        }


@app.get("/api/dictionary")
def search_dictionary(
    lang: Literal["en", "zh"] = "zh",
    q: str = "",
    page: int = Query(1, ge=1),
    limit: int = Query(24, ge=10, le=100),
) -> dict:
    offset = (page - 1) * limit
    with core.get_conn() as conn:
        if q.strip():
            qs = q.strip()
            ql = f"%{qs.lower()}%"
            total = conn.execute(
                """
                SELECT COUNT(*) FROM dictionary
                WHERE lang = ? AND (word LIKE ? OR LOWER(phonetic) LIKE ? OR phonetic_plain LIKE ? OR LOWER(meaning) LIKE ? OR meaning_th LIKE ?)
                """,
                (lang, f"%{qs}%", ql, ql, ql, f"%{qs}%"),
            ).fetchone()[0]
            rows = conn.execute(
                """
                SELECT id, lang, word, trad, phonetic, pos, meaning, meaning_th, source
                FROM dictionary
                WHERE lang = ? AND (word LIKE ? OR LOWER(phonetic) LIKE ? OR phonetic_plain LIKE ? OR LOWER(meaning) LIKE ? OR meaning_th LIKE ?)
                ORDER BY CASE WHEN word = ? THEN 0 WHEN word LIKE ? THEN 1 WHEN phonetic_plain LIKE ? THEN 2 ELSE 3 END, LENGTH(word), id
                LIMIT ? OFFSET ?
                """,
                (lang, f"%{qs}%", ql, ql, ql, f"%{qs}%", qs, f"{qs}%", f"{qs.lower()}%", limit, offset),
            ).fetchall()
        else:
            total = conn.execute("SELECT COUNT(*) FROM dictionary WHERE lang = ?", (lang,)).fetchone()[0]
            everyday = core.get_everyday_cache().get(lang, [])
            rows = everyday[offset : offset + limit] if offset < len(everyday) else conn.execute(
                "SELECT id, lang, word, trad, phonetic, pos, meaning, meaning_th, source FROM dictionary WHERE lang = ? ORDER BY id LIMIT ? OFFSET ?",
                (lang, limit, offset),
            ).fetchall()
    return {
        "ok": True,
        "lang": lang,
        "query": q,
        "page": page,
        "limit": limit,
        "total": total,
        "totalPages": max(1, (total + limit - 1) // limit),
        "items": [core.enrich_dict_row(dict(r), lang) for r in rows],
    }


@app.get("/api/word-detail")
def word_detail(lang: Literal["en", "zh"], word: str = Query(..., min_length=1, max_length=80)) -> dict:
    with core.get_conn() as conn:
        if lang == "zh":
            rows = conn.execute(
                "SELECT id, lang, word, trad, phonetic, pos, meaning, meaning_th, source FROM dictionary WHERE lang='zh' AND (word=? OR trad=?) LIMIT 8",
                (word, word),
            ).fetchall()
            pref_ph = core._PREF_READINGS.get(word)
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
                "SELECT id, lang, word, trad, phonetic, pos, meaning, meaning_th, source FROM dictionary WHERE lang='en' AND LOWER(word)=LOWER(?) LIMIT 3",
                (word,),
            ).fetchall()
        examples = core.find_example_sentences(conn, lang, word, limit=4)
    if not rows:
        raise HTTPException(status_code=404, detail="Word not found")
    enriched = [core.enrich_dict_row(dict(r), lang) for r in rows]
    return {"ok": True, "lang": lang, "word": word, "entry": enriched[0], "alternates": enriched[1:], "examples": examples}


@app.get("/api/radicals")
def radicals(radical: str = "") -> dict:
    with core.get_conn() as conn:
        if radical:
            rows = conn.execute(
                "SELECT char, pinyin, definition, decomposition, etym_hint FROM hanzi_decomp WHERE radical = ? LIMIT 48",
                (radical,),
            ).fetchall()
            return {"ok": True, "radical": radical, "chars": [dict(r) for r in rows]}
        return {
            "ok": True,
            "radicals": [
                {
                    "char": r_ch,
                    "nameTh": name_th,
                    "descTh": desc_th,
                    "count": conn.execute("SELECT COUNT(*) FROM hanzi_decomp WHERE radical = ?", (r_ch,)).fetchone()[0],
                }
                for r_ch, name_th, desc_th in core._CORE_RADICALS
            ],
        }
