"""
Phase 5: Execute All 18 MySQL 8.0+ Analytical Queries & Export Results
--------------------------------------------------------------------
Connects to MySQL 8.0+ using analytics/.env, runs every query in
analytics/mysql/03_analytical_queries.sql, prints formatted previews,
and writes full results to analytics/data/cleaned/mysql_query_results.json.
"""

import json
import os
import re
import sys
from pathlib import Path
import mysql.connector

SCRIPT_DIR = Path(__file__).resolve().parent
ANALYTICS_DIR = SCRIPT_DIR.parent
MYSQL_DIR = ANALYTICS_DIR / "mysql"
OUT_PATH = ANALYTICS_DIR / "data" / "cleaned" / "mysql_query_results.json"
ENV_FILE = ANALYTICS_DIR / ".env"


def load_env_file(path: Path):
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())


def main():
    load_env_file(ENV_FILE)
    password = os.getenv("MYSQL_PASSWORD", "")
    if not password or password == "your_mysql_password_here":
        print("ERROR: Set MYSQL_PASSWORD in analytics/.env before running MySQL queries.")
        sys.exit(1)

    conn = mysql.connector.connect(
        host=os.getenv("MYSQL_HOST", "localhost"),
        port=int(os.getenv("MYSQL_PORT", "3306")),
        user=os.getenv("MYSQL_USER", "root"),
        password=password,
        database=os.getenv("MYSQL_DATABASE", "campusai_analytics"),
    )
    cursor = conn.cursor(dictionary=True)

    sql_text = (MYSQL_DIR / "03_analytical_queries.sql").read_text(encoding="utf-8")
    # Extract labeled query blocks (-- Q1. ... up to ;)
    blocks = [b.strip() for b in sql_text.split(";") if b.strip()]
    results = {}

    for block in blocks:
        lines = [ln for ln in block.splitlines() if ln.strip()]
        non_comment = [ln for ln in lines if not ln.strip().startswith("--")]
        if not non_comment:
            continue
        sql_stmt = "\n".join(non_comment)
        if sql_stmt.upper().startswith("USE "):
            continue

        title_match = re.search(r"--\s*(Q\d+\.\s*.+)", block)
        title = title_match.group(1).strip() if title_match else sql_stmt[:50]

        cursor.execute(sql_stmt)
        rows = cursor.fetchall()
        results[title] = rows
        print(f"[OK] {title} -> {len(rows)} rows")

    OUT_PATH.write_text(json.dumps(results, indent=2, default=str), encoding="utf-8")
    print(f"\nSaved all {len(results)} query outputs to {OUT_PATH}")

    cursor.close()
    conn.close()


if __name__ == "__main__":
    main()
