"""
Generate open-license HSK 1-6 (Chinese) and frequency-based CEFR A1-B2 (English)
level tags into data/seed/levels.json.gz and apply them to local data/linguamaster.db.

Sources (100% open-license):
- Chinese HSK 1-6: drkameleon/complete-hsk-vocabulary (MIT License)
- English A1-B2: Derived from Tatoeba (CC BY 2.0 FR) everyday corpus frequency
  + Thai Wiktionary (CC BY-SA 4.0) overlap (zero proprietary wordlists).

Run:
  python tools/export_levels.py
"""

from __future__ import annotations

import gzip
import json
import re
import sqlite3
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "data" / "linguamaster.db"
SEED_PATH = ROOT / "data" / "seed" / "levels.json.gz"

HSK_URL = "https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/complete.min.json"
UA = "LinguaMaster-LevelTagger/1.0"


def fetch_hsk_map() -> dict[str, str]:
    print(f"Downloading MIT HSK vocabulary from {HSK_URL} ...")
    req = urllib.request.Request(HSK_URL, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=45) as resp:
        items = json.loads(resp.read().decode("utf-8"))

    zh_levels: dict[str, int] = {}
    for entry in items:
        word = str(entry.get("s") or "").strip()
        levels = entry.get("l") or []
        if not word or not isinstance(levels, list):
            continue
        best: int | None = None
        for tag in levels:
            t = str(tag)
            # Prefer classic HSK 2.0 (o1..o6 / old-1..old-6), fallback to HSK 3.0 (n1..n6 / new-1..new-6)
            m = re.match(r"^(?:o|n|old-|new-)([1-6])$", t)
            if m:
                lv = int(m.group(1))
                if best is None or lv < best:
                    best = lv
        if best is not None:
            prev = zh_levels.get(word)
            if prev is None or best < prev:
                zh_levels[word] = best

    result = {w: f"HSK {lv}" for w, lv in zh_levels.items()}
    print(f"Mapped {len(result):,} Chinese HSK 1-6 words.")
    return result


def build_en_levels(conn: sqlite3.Connection) -> dict[str, str]:
    en_sents = [r[0] for r in conn.execute("SELECT text FROM sentences WHERE lang = 'en'").fetchall()]
    freq: Counter[str] = Counter()
    for s in en_sents:
        for tok in re.findall(r"[A-Za-z]{3,}", s.lower()):
            freq[tok] += 1

    dict_en = conn.execute(
        "SELECT LOWER(word), meaning_th FROM dictionary WHERE lang = 'en'"
    ).fetchall()
    valid_words = {r[0]: bool((r[1] or "").strip()) for r in dict_en}

    scored: list[tuple[int, int, str]] = []
    for w, has_th in valid_words.items():
        c = freq.get(w, 0)
        if c > 0 or has_th:
            # Rank by Tatoeba spoken frequency first, then Thai Wiktionary everyday presence & brevity
            score = c * 100 + (30 if has_th else 0) - len(w)
            scored.append((score, c, w))

    scored.sort(key=lambda x: (-x[0], x[2]))
    en_levels: dict[str, str] = {}
    for rank, (_, c, w) in enumerate(scored):
        if rank < 450 and c >= 3:
            en_levels[w] = "A1"
        elif rank < 1300:
            en_levels[w] = "A2"
        elif rank < 3200:
            en_levels[w] = "B1"
        elif rank < 6200:
            en_levels[w] = "B2"
    print(f"Mapped {len(en_levels):,} English A1-B2 everyday words.")
    return en_levels


def main() -> None:
    zh_map = fetch_hsk_map()
    conn = sqlite3.connect(DB_PATH)
    en_map = build_en_levels(conn)
    conn.close()

    payload = {"zh": zh_map, "en": en_map}
    SEED_PATH.parent.mkdir(parents=True, exist_ok=True)
    with gzip.open(SEED_PATH, "wt", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    print(f"Wrote {SEED_PATH} ({SEED_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
