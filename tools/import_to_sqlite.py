"""
Bulk Open Data Importer -> SQLite (data/linguamaster.db)
100% free & legally reusable open-license sources:
- CC-CEDICT (CC BY-SA 4.0): Chinese-English dictionary (up to ~120,000+ entries)

Usage:
  python tools/import_to_sqlite.py --cedict --limit 15000
  python tools/import_to_sqlite.py --cedict --limit 120000   # import full dictionary
"""

from __future__ import annotations

import argparse
import gzip
import json
import re
import sqlite3
import unicodedata
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "data" / "linguamaster.db"
CEDICT_URL = "https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz"
CCCPLUSDICT_TH_URL = "https://raw.githubusercontent.com/R8VEN-LLC/CC-CPLUSDICT/main/dictionaries/CC-CPLUSDICT_th.u8"
WEBSTER_URL = "https://raw.githubusercontent.com/matthewreagan/WebstersEnglishDictionary/master/dictionary.json"
CMUDICT_URL = "https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict"

TONE_MARKS = {
    "a": "āáǎàa",
    "e": "ēéěèe",
    "i": "īíǐìi",
    "o": "ōóǒòo",
    "u": "ūúǔùu",
    "ü": "ǖǘǚǜü",
}


def ensure_schema(conn: sqlite3.Connection) -> None:
    conn.executescript(
        """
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
        """
    )
    cols = {r[1] for r in conn.execute("PRAGMA table_info(dictionary)").fetchall()}
    if "meaning_th" not in cols:
        conn.execute("ALTER TABLE dictionary ADD COLUMN meaning_th TEXT DEFAULT ''")
        conn.commit()


def strip_diacritics(s: str) -> str:
    nfd = unicodedata.normalize("NFD", s)
    return "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn").lower()


def tone_number_to_mark(syllable: str) -> str:
    s = syllable.replace("u:", "ü").replace("U:", "Ü").replace("v", "ü")
    m = re.match(r"^([a-zA-ZüÜ]+)([1-5])$", s)
    if not m:
        return s
    body, tone = m.group(1), int(m.group(2))
    if tone == 5:
        return body
    lower = body.lower()
    if "a" in lower:
        idx = lower.index("a")
    elif "e" in lower:
        idx = lower.index("e")
    elif "ou" in lower:
        idx = lower.index("o")
    else:
        idx = -1
        for i in range(len(lower) - 1, -1, -1):
            if lower[i] in TONE_MARKS:
                idx = i
                break
    if idx == -1:
        return body
    marked = TONE_MARKS[lower[idx]][tone - 1]
    if body[idx].isupper():
        marked = marked.upper()
    return body[:idx] + marked + body[idx + 1 :]


def convert_pinyin(raw: str) -> tuple[str, str]:
    marked = " ".join(tone_number_to_mark(part) for part in raw.strip().split())
    plain = re.sub(r"\s+", " ", strip_diacritics(marked)).strip()
    return marked, plain


def import_cedict(limit: int = 15000) -> None:
    print(f"Downloading CC-CEDICT from {CEDICT_URL} ...")
    req = urllib.request.Request(CEDICT_URL, headers={"User-Agent": "LinguaMaster-SQLiteImporter/1.0"})
    with urllib.request.urlopen(req, timeout=45) as resp:
        raw_gz = resp.read()
    lines = gzip.decompress(raw_gz).decode("utf-8", errors="ignore").splitlines()
    print(f"Downloaded {len(lines):,} lines. Parsing up to {limit:,} clean entries ...")

    pattern = re.compile(r"^(\S+)\s+(\S+)\s+\[([^\]]+)\]\s+/(.+)/\s*$")
    skip_terms = ("variant of", "old variant", "surname ", "used in ", "see also", "abbr. for")

    rows = []
    seen = set()
    for line in lines:
        if not line or line.startswith("#"):
            continue
        m = pattern.match(line.strip())
        if not m:
            continue
        trad, simp, raw_py, gloss_raw = m.groups()
        if not re.fullmatch(r"[\u4e00-\u9fff]+", simp):
            continue
        if len(simp) > 4:
            continue
        low_g = gloss_raw.lower()
        if any(tag in low_g for tag in skip_terms):
            continue
        meanings = []
        for g in gloss_raw.split("/"):
            g = re.sub(r"\s*\(CL:[^)]*\)", "", g).strip()
            if not g or g.startswith("CL:") or g.lower().startswith("see "):
                continue
            meanings.append(g)
        if not meanings:
            continue
        meaning = "; ".join(meanings[:3])
        if len(meaning) > 140:
            meaning = meaning[:137] + "..."

        py_marked, py_plain = convert_pinyin(raw_py)
        key = (simp, py_marked)
        if key in seen:
            continue
        seen.add(key)

        rows.append(("zh", simp, trad if trad != simp else "", py_marked, py_plain, "CC-CEDICT", meaning, "CC-CEDICT (CC BY-SA 4.0)"))

    # Prioritize shorter, common 1-2 character words first
    rows.sort(key=lambda r: (0 if len(r[1]) <= 2 else 1 if len(r[1]) == 3 else 2, len(r[1]), r[3]))
    selected = rows[:limit]

    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        ensure_schema(conn)
        conn.executemany(
            """
            INSERT OR IGNORE INTO dictionary (lang, word, trad, phonetic, phonetic_plain, pos, meaning, source)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            selected,
        )
        conn.commit()
        total_zh = conn.execute("SELECT COUNT(*) FROM dictionary WHERE lang = 'zh'").fetchone()[0]

    print(f"Done! Inserted up to {len(selected):,} entries. Total Chinese dictionary rows in SQLite: {total_zh:,}")


def import_english(limit: int = 20000) -> None:
    print("Downloading CMU Pronouncing Dictionary (Public Domain / BSD) ...")
    req_cmu = urllib.request.Request(CMUDICT_URL, headers={"User-Agent": "LinguaMaster-SQLiteImporter/1.0"})
    with urllib.request.urlopen(req_cmu, timeout=45) as resp:
        cmu_lines = resp.read().decode("utf-8", errors="ignore").splitlines()
    cmu_map: dict[str, str] = {}
    for line in cmu_lines:
        if not line or line.startswith(";;;"):
            continue
        parts = line.split()
        if len(parts) < 2:
            continue
        w = re.sub(r"\(\d+\)$", "", parts[0]).lower()
        if w not in cmu_map and re.fullmatch(r"[a-z]+", w):
            cmu_map[w] = " ".join(parts[1:])
    print(f"Loaded {len(cmu_map):,} pronunciations.")

    print("Downloading Webster's Public Domain English Dictionary ...")
    req_web = urllib.request.Request(WEBSTER_URL, headers={"User-Agent": "LinguaMaster-SQLiteImporter/1.0"})
    with urllib.request.urlopen(req_web, timeout=60) as resp:
        web_data = json.loads(resp.read().decode("utf-8", errors="ignore"))
    print(f"Loaded {len(web_data):,} raw English entries.")

    rows = []
    for raw_word, raw_def in web_data.items():
        w = raw_word.strip().lower()
        if not re.fullmatch(r"[a-z]{3,16}", w):
            continue
        # Prefer words present in CMUdict (real spoken vocabulary!)
        if w not in cmu_map:
            continue
        clean_def = re.sub(r"\s+", " ", str(raw_def)).strip()
        # Keep concise first sentence/clause for clean flashcard display
        short_def = clean_def.split(";")[0].split(".")[0].strip()
        if len(short_def) < 4:
            short_def = clean_def[:120].strip()
        if len(short_def) > 130:
            short_def = short_def[:127].rstrip() + "..."
        if not short_def:
            continue
        phon = cmu_map.get(w, "")
        rows.append(("en", w, "", phon, w, "Open Data", short_def, "Webster 1913 + CMUdict (Public Domain)"))

    # Prefer common shorter words first
    rows.sort(key=lambda r: (len(r[1]), r[1]))
    selected = rows[:limit]

    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        ensure_schema(conn)
        conn.executemany(
            """
            INSERT OR IGNORE INTO dictionary (lang, word, trad, phonetic, phonetic_plain, pos, meaning, source)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            selected,
        )
        conn.commit()
        total_en = conn.execute("SELECT COUNT(*) FROM dictionary WHERE lang = 'en'").fetchone()[0]

    print(f"Done! Inserted up to {len(selected):,} entries. Total English dictionary rows in SQLite: {total_en:,}")


def import_cedict_thai() -> None:
    print(f"Downloading CC-CPLUSDICT Thai (CC BY-SA 4.0) from {CCCPLUSDICT_TH_URL} ...")
    req = urllib.request.Request(CCCPLUSDICT_TH_URL, headers={"User-Agent": "LinguaMaster-SQLiteImporter/1.0"})
    with urllib.request.urlopen(req, timeout=90) as resp:
        lines = resp.read().decode("utf-8", errors="ignore").splitlines()
    print(f"Downloaded {len(lines):,} lines. Parsing Thai definitions ...")

    # Format: trad simp [[pinyin]] /thai1/thai2/  OR  [pinyin]
    pattern = re.compile(r"^(\S+)\s+(\S+)\s+\[+([^\]]+)\]+\s+/(.+)/\s*$")
    updates = []
    seen = set()
    for line in lines:
        if not line or line.startswith("#"):
            continue
        m = pattern.match(line.strip())
        if not m:
            continue
        trad, simp, raw_py, gloss_raw = m.groups()
        if not re.fullmatch(r"[\u4e00-\u9fff]+", simp):
            continue
        meanings = []
        for g in gloss_raw.split("/"):
            g = re.sub(r"\s*\(CL:[^)]*\)", "", g).strip()
            if not g or g.startswith("CL:"):
                continue
            meanings.append(g)
        if not meanings:
            continue
        th = "; ".join(meanings[:3])
        if len(th) > 160:
            th = th[:157].rstrip() + "..."
        py_marked, py_plain = convert_pinyin(raw_py)
        key = (simp, py_plain)
        if key in seen:
            continue
        seen.add(key)
        updates.append((th, "zh", simp, py_plain))

    print(f"Parsed {len(updates):,} Thai entries. Updating SQLite dictionary ...")
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        ensure_schema(conn)
        conn.executemany(
            """
            UPDATE dictionary
            SET meaning_th = ?,
                source = CASE
                    WHEN source LIKE '%CC-CPLUSDICT%' THEN source
                    ELSE source || ' + CC-CPLUSDICT Thai'
                END
            WHERE lang = ? AND word = ? AND phonetic_plain = ?
            """,
            updates,
        )
        # Second pass by word only for any remaining rows with empty meaning_th
        word_map = {}
        for th, _, simp, _ in updates:
            if simp not in word_map:
                word_map[simp] = th
        conn.executemany(
            """
            UPDATE dictionary
            SET meaning_th = ?,
                source = CASE
                    WHEN source LIKE '%CC-CPLUSDICT%' THEN source
                    ELSE source || ' + CC-CPLUSDICT Thai'
                END
            WHERE lang = 'zh' AND word = ? AND (meaning_th IS NULL OR meaning_th = '')
            """,
            [(th, simp) for simp, th in word_map.items()],
        )
        conn.commit()
        total_zh = conn.execute("SELECT COUNT(*) FROM dictionary WHERE lang = 'zh'").fetchone()[0]
        with_th = conn.execute("SELECT COUNT(*) FROM dictionary WHERE lang = 'zh' AND meaning_th != ''").fetchone()[0]

    print(f"Done! Chinese rows with Thai translation: {with_th:,} / {total_zh:,}")


def main():
    parser = argparse.ArgumentParser(description="Import large open-license dictionaries into SQLite.")
    parser.add_argument("--cedict", action="store_true", help="Download and import CC-CEDICT Chinese dictionary")
    parser.add_argument("--cedict-th", action="store_true", help="Merge Thai translations from CC-CPLUSDICT (CC BY-SA 4.0)")
    parser.add_argument("--english", action="store_true", help="Download and import Public Domain English dictionary (Webster + CMUdict)")
    parser.add_argument("--limit", type=int, default=20000, help="Max entries to import")
    args = parser.parse_args()
    if args.cedict:
        import_cedict(limit=args.limit)
    if args.cedict_th:
        import_cedict_thai()
    if args.english:
        import_english(limit=args.limit)
    if not (args.cedict or args.cedict_th or args.english):
        parser.print_help()


if __name__ == "__main__":
    main()
