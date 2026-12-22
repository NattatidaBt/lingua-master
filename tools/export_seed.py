"""
Export small open-license seed files from the local SQLite DB so cloud builds
(Render / Fly.io) do not need to download hundreds of MB of source dumps.

Outputs (committed to git under data/seed/):
  - sentences.json.gz : Tatoeba sentence pairs (CC BY 2.0 FR)
  - en_th.json.gz     : English -> Thai glosses from Thai Wiktionary via Kaikki (CC BY-SA 4.0)

Run:
  python tools/export_seed.py
"""

from __future__ import annotations

import gzip
import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "data" / "linguamaster.db"
SEED_DIR = ROOT / "data" / "seed"


def write_gz(name: str, payload: object) -> None:
    SEED_DIR.mkdir(parents=True, exist_ok=True)
    path = SEED_DIR / name
    with gzip.open(path, "wt", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    print(f"Wrote {path} ({path.stat().st_size / 1024:.1f} KB)")


def main() -> None:
    conn = sqlite3.connect(DB_PATH)
    sentences = [
        {"lang": r[0], "text": r[1], "translation": r[2], "source": r[3]}
        for r in conn.execute("SELECT lang, text, translation, source FROM sentences ORDER BY id")
    ]
    write_gz("sentences.json.gz", sentences)

    en_th = [
        {"word": r[0], "meaning_th": r[1], "pos": r[2] or ""}
        for r in conn.execute(
            "SELECT LOWER(word), meaning_th, pos FROM dictionary "
            "WHERE lang = 'en' AND meaning_th IS NOT NULL AND meaning_th != ''"
        )
    ]
    write_gz("en_th.json.gz", en_th)
    conn.close()
    print(f"sentences={len(sentences):,} en_th={len(en_th):,}")


if __name__ == "__main__":
    main()
