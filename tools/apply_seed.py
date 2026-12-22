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

    cols = {r[1] for r in conn.execute("PRAGMA table_info(dictionary)").fetchall()}
    if "level" not in cols:
        conn.execute("ALTER TABLE dictionary ADD COLUMN level TEXT DEFAULT ''")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_dict_lang_level ON dictionary(lang, level)")

    levels_path = SEED_DIR / "levels.json.gz"
    if levels_path.exists():
        with gzip.open(levels_path, "rt", encoding="utf-8") as f:
            levels_data = json.load(f)
        zh_lv = levels_data.get("zh") or {}
        en_lv = levels_data.get("en") or {}
        conn.executemany(
            "UPDATE dictionary SET level = ? WHERE lang = 'zh' AND word = ?",
            [(lv, w) for w, lv in zh_lv.items()],
        )
        conn.executemany(
            "UPDATE dictionary SET level = ? WHERE lang = 'en' AND word = ?",
            [(lv, w) for w, lv in en_lv.items()],
        )
    conn.commit()

    n_sent = conn.execute("SELECT COUNT(*) FROM sentences").fetchone()[0]
    n_th = conn.execute(
        "SELECT COUNT(*) FROM dictionary WHERE lang = 'en' AND meaning_th != ''"
    ).fetchone()[0]
    n_lv_zh = conn.execute(
        "SELECT COUNT(*) FROM dictionary WHERE lang = 'zh' AND level != ''"
    ).fetchone()[0]
    n_lv_en = conn.execute(
        "SELECT COUNT(*) FROM dictionary WHERE lang = 'en' AND level != ''"
    ).fetchone()[0]
    conn.close()
    print(
        f"Seed applied: sentences={n_sent:,}, EN-TH={n_th:,}, "
        f"tagged ZH(HSK)={n_lv_zh:,}, EN(A1-B2)={n_lv_en:,}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
