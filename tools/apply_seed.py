"""
Apply committed open-license seed files (data/seed/*.json.gz) to data/linguamaster.db.

Used by Dockerfile.backend so cloud deployments start with Tatoeba example
sentences and Thai glosses for English words without large downloads.

Run:
  python tools/apply_seed.py
"""

from __future__ import annotations

import gzip
import json
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "data" / "linguamaster.db"
SEED_DIR = ROOT / "data" / "seed"


def load_gz(name: str) -> list[dict]:
    path = SEED_DIR / name
    if not path.exists():
        print(f"Seed file missing, skipping: {path}")
        return []
    with gzip.open(path, "rt", encoding="utf-8") as f:
        return json.load(f)


def main() -> int:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.executescript(
        """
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

    sentences = load_gz("sentences.json.gz")
    conn.executemany(
        "INSERT OR IGNORE INTO sentences (lang, text, translation, source) VALUES (?, ?, ?, ?)",
        [(s["lang"], s["text"], s["translation"], s["source"]) for s in sentences],
    )

    en_th = load_gz("en_th.json.gz")
    conn.executemany(
        """
        UPDATE dictionary
        SET meaning_th = ?,
            pos = CASE WHEN (pos IS NULL OR pos = '') AND ? != '' THEN ? ELSE pos END,
            source = CASE WHEN source LIKE '%Thai Wiktionary%' THEN source
                          ELSE source || ' + Thai Wiktionary (CC BY-SA 4.0)' END
        WHERE lang = 'en' AND word = ?
        """,
        [(r["meaning_th"], r["pos"], r["pos"], r["word"]) for r in en_th],
    )
    conn.commit()

    n_sent = conn.execute("SELECT COUNT(*) FROM sentences").fetchone()[0]
    n_th = conn.execute(
        "SELECT COUNT(*) FROM dictionary WHERE lang = 'en' AND meaning_th != ''"
    ).fetchone()[0]
    conn.close()
    print(f"Seed applied: sentences={n_sent:,}, English rows with Thai={n_th:,}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
