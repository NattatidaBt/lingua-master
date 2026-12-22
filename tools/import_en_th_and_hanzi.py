"""
Import open-license datasets into data/linguamaster.db:
1. Make Me a Hanzi dictionary.txt (Arphic/LGPL/CC-BY-SA compatible, ~2.57 MB)
   -> table: hanzi_decomp (character, radical, decomposition, etymology, definition, pinyin)
2. Thai Wiktionary via Kaikki.org (CC BY-SA 4.0, ~76.7 MB .jsonl.gz)
   -> enriches dictionary.meaning_th and dictionary.pos for lang='en'

Run:
  python tools/import_en_th_and_hanzi.py --hanzi --en-th
"""

from __future__ import annotations

import argparse
import gzip
import json
import re
import sqlite3
import tempfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "data" / "linguamaster.db"

MAKEMEAHANZI_URL = "https://raw.githubusercontent.com/skishore/makemeahanzi/master/dictionary.txt"
THWIKT_URL = "https://kaikki.org/thwiktionary/raw-wiktextract-data.jsonl.gz"

UA = "LinguaMaster-OpenDataImporter/1.0"


def get_conn() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA synchronous = NORMAL")
    return conn


def import_hanzi() -> None:
    print(f"Downloading Make Me a Hanzi from {MAKEMEAHANZI_URL} ...")
    req = urllib.request.Request(MAKEMEAHANZI_URL, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw = resp.read().decode("utf-8")

    conn = get_conn()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS hanzi_decomp (
            char TEXT PRIMARY KEY,
            definition TEXT DEFAULT '',
            pinyin TEXT DEFAULT '',
            radical TEXT DEFAULT '',
            decomposition TEXT DEFAULT '',
            etym_type TEXT DEFAULT '',
            etym_hint TEXT DEFAULT '',
            etym_phonetic TEXT DEFAULT '',
            etym_semantic TEXT DEFAULT ''
        )
        """
    )
    conn.execute("CREATE INDEX IF NOT EXISTS idx_hanzi_radical ON hanzi_decomp(radical)")

    rows = []
    for line in raw.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            obj = json.loads(line)
        except Exception:
            continue
        ch = obj.get("character")
        if not ch:
            continue
        etym = obj.get("etymology") or {}
        py = ", ".join(obj.get("pinyin") or [])
        rows.append(
            (
                ch,
                str(obj.get("definition") or ""),
                py,
                str(obj.get("radical") or ""),
                str(obj.get("decomposition") or ""),
                str(etym.get("type") or ""),
                str(etym.get("hint") or ""),
                str(etym.get("phonetic") or ""),
                str(etym.get("semantic") or ""),
            )
        )

    conn.executemany(
        """
        INSERT INTO hanzi_decomp (
            char, definition, pinyin, radical, decomposition,
            etym_type, etym_hint, etym_phonetic, etym_semantic
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(char) DO UPDATE SET
            definition=excluded.definition,
            pinyin=excluded.pinyin,
            radical=excluded.radical,
            decomposition=excluded.decomposition,
            etym_type=excluded.etym_type,
            etym_hint=excluded.etym_hint,
            etym_phonetic=excluded.etym_phonetic,
            etym_semantic=excluded.etym_semantic
        """,
        rows,
    )
    conn.commit()
    total = conn.execute("SELECT COUNT(*) FROM hanzi_decomp").fetchone()[0]
    conn.close()
    print(f"Done! Imported {len(rows):,} entries. Total hanzi_decomp rows: {total:,}")


def clean_th_gloss(g: str) -> str:
    txt = (g or "").strip()
    txt = re.sub(r"\s+", " ", txt)
    # Remove wiki meta templates or noise if any
    if not txt or len(txt) < 1:
        return ""
    if any(skip in txt for skip in ("รูปพหูพจน์ของ", "รูปอดีตของ", "รูปผันของ", "คำกริยาช่อง", "การสะกดแบบ")):
        return ""
    return txt[:90]


def has_thai(s: str) -> bool:
    return any("\u0e00" <= ch <= "\u0e7f" for ch in s)


def import_en_th() -> None:
    print(f"Downloading Thai Wiktionary extract from {THWIKT_URL} ...")
    with tempfile.NamedTemporaryFile(suffix=".jsonl.gz", delete=False) as tf:
        tmp_path = Path(tf.name)
    try:
        req = urllib.request.Request(THWIKT_URL, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=180) as resp, open(tmp_path, "wb") as out:
            total_bytes = 0
            while True:
                chunk = resp.read(256 * 1024)
                if not chunk:
                    break
                out.write(chunk)
                total_bytes += len(chunk)
        print(f"Downloaded {total_bytes / (1024 * 1024):.2f} MB. Extracting English -> Thai glosses ...")

        conn = get_conn()
        existing_en = {
            r[0].lower()
            for r in conn.execute("SELECT word FROM dictionary WHERE lang = 'en'").fetchall()
        }
        en_map: dict[str, tuple[list[str], str]] = {}
        scanned = 0
        matched_raw = 0
        with gzip.open(tmp_path, "rt", encoding="utf-8", errors="ignore") as f:
            for line in f:
                scanned += 1
                if '"lang_code": "en"' not in line and '"lang_code":"en"' not in line:
                    continue
                try:
                    obj = json.loads(line)
                except Exception:
                    continue
                if obj.get("lang_code") != "en":
                    continue
                word = str(obj.get("word") or "").strip().lower()
                if not word or word not in existing_en:
                    continue
                senses = obj.get("senses") or []
                pos = str(obj.get("pos") or "").strip()
                glosses: list[str] = []
                for s in senses:
                    for g in s.get("glosses") or []:
                        cg = clean_th_gloss(g)
                        if cg and has_thai(cg) and cg not in glosses:
                            glosses.append(cg)
                            if len(glosses) >= 4:
                                break
                    if len(glosses) >= 4:
                        break
                if not glosses:
                    continue
                matched_raw += 1
                prev = en_map.get(word)
                if prev is None:
                    en_map[word] = (glosses, pos)
                else:
                    merged_g = list(prev[0])
                    for g in glosses:
                        if g not in merged_g and len(merged_g) < 4:
                            merged_g.append(g)
                    en_map[word] = (merged_g, prev[1] or pos)

        print(f"Scanned {scanned:,} entries. Matched {len(en_map):,} unique English words with Thai meanings.")
        updates = [
            (
                "; ".join(glosses)[:220],
                pos,
                word,
            )
            for word, (glosses, pos) in en_map.items()
        ]
        conn.executemany(
            """
            UPDATE dictionary
            SET meaning_th = ?,
                pos = CASE WHEN (pos IS NULL OR pos = '') AND ? != '' THEN ? ELSE pos END,
                source = CASE WHEN source LIKE '%Thai Wiktionary%' THEN source ELSE source || ' + Thai Wiktionary (CC BY-SA 4.0)' END
            WHERE lang = 'en' AND LOWER(word) = ?
            """,
            [(mth, pos, pos, w) for (mth, pos, w) in updates],
        )
        conn.commit()
        count_th = conn.execute(
            "SELECT COUNT(*) FROM dictionary WHERE lang = 'en' AND meaning_th != ''"
        ).fetchone()[0]
        conn.close()
        print(f"Done! Total English rows with Thai meaning in SQLite: {count_th:,}")
    finally:
        tmp_path.unlink(missing_ok=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--hanzi", action="store_true")
    parser.add_argument("--en-th", action="store_true")
    args = parser.parse_args()
    if args.hanzi:
        import_hanzi()
    if args.en_th:
        import_en_th()
    if not args.hanzi and not args.en_th:
        import_hanzi()
        import_en_th()


if __name__ == "__main__":
    main()
