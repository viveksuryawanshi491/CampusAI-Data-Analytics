"""
Phase 3: MySQL 8.0+ Schema Creation, Parameterized CSV Loader & Verification
----------------------------------------------------------------------------
Connects to MySQL 8.0+ using credentials from analytics/.env (or environment variables),
executes 01_schema.sql, bulk-inserts cleaned CSVs in Foreign-Key dependency order,
executes 04_powerbi_views.sql, and prints verified table row counts.

Usage:
  1. Copy analytics/.env.example to analytics/.env and set MYSQL_PASSWORD
  2. Run: python analytics/python/load_to_mysql.py
"""

import csv
import os
import sys
from pathlib import Path
import mysql.connector

SCRIPT_DIR = Path(__file__).resolve().parent
ANALYTICS_DIR = SCRIPT_DIR.parent
CLEAN_DIR = ANALYTICS_DIR / "data" / "cleaned"
MYSQL_DIR = ANALYTICS_DIR / "mysql"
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


def read_csv(path: Path) -> list[dict]:
    with path.open("r", newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def execute_sql_file(cursor, sql_path: Path):
    sql_text = sql_path.read_text(encoding="utf-8")
    # Split statements safely on semicolon + newline
    statements = [s.strip() for s in sql_text.split(";") if s.strip()]
    for stmt in statements:
        # Skip pure comment blocks
        non_comment_lines = [ln for ln in stmt.splitlines() if not ln.strip().startswith("--")]
        if not any(ln.strip() for ln in non_comment_lines):
            continue
        cursor.execute(stmt)


def nullable_int(val: str):
    s = str(val or "").strip()
    return int(s) if s.isdigit() else None


def main():
    load_env_file(ENV_FILE)
    host = os.getenv("MYSQL_HOST", "localhost")
    port = int(os.getenv("MYSQL_PORT", "3306"))
    user = os.getenv("MYSQL_USER", "root")
    password = os.getenv("MYSQL_PASSWORD", "")
    database = os.getenv("MYSQL_DATABASE", "campusai_analytics")

    if not password or password == "your_mysql_password_here":
        print("ERROR: MYSQL_PASSWORD is not configured.")
        print(f"Create {ENV_FILE} from analytics/.env.example and set your local MySQL password.")
        sys.exit(1)

    print("=" * 72)
    print(f"CONNECTING TO MYSQL 8.0+ AT {host}:{port} AS {user}")
    print("=" * 72)

    conn = mysql.connector.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        autocommit=False,
    )
    cursor = conn.cursor()

    try:
        # 1. Create database & schema
        execute_sql_file(cursor, MYSQL_DIR / "01_schema.sql")
        cursor.execute(f"USE `{database}`")

        # 2. Load tables in FK dependency order
        branches = read_csv(CLEAN_DIR / "clean_branches.csv")
        cursor.executemany(
            "INSERT INTO branches (branch_id, branch_name, data_origin) VALUES (%s, %s, %s)",
            [(r["branch_id"], r["branch_name"], r["data_origin"]) for r in branches],
        )

        subjects = read_csv(CLEAN_DIR / "clean_subjects.csv")
        cursor.executemany(
            """INSERT INTO subjects (subject_id, branch_id, academic_year, semester, subject_name, data_origin)
               VALUES (%s, %s, %s, %s, %s, %s)""",
            [
                (int(r["subject_id"]), r["branch_id"], int(r["academic_year"]), int(r["semester"]), r["subject_name"], r["data_origin"])
                for r in subjects
            ],
        )

        students = read_csv(CLEAN_DIR / "clean_students.csv")
        cursor.executemany(
            """INSERT INTO students (student_id, branch_id, academic_year, semester, signup_date, auth_mode, data_origin)
               VALUES (%s, %s, %s, %s, %s, %s, %s)""",
            [
                (r["student_id"], r["branch_id"], int(r["academic_year"]), int(r["semester"]), r["signup_date"], r["auth_mode"], r["data_origin"])
                for r in students
            ],
        )

        pyqs = read_csv(CLEAN_DIR / "clean_pyq_questions.csv")
        cursor.executemany(
            """INSERT INTO pyq_questions (
                   pyq_id, subject_id, branch_id, semester, question_text,
                   normalized_question, topic, exam_session, exam_year, marks,
                   question_type, appearance_count, is_repeated, priority_tier,
                   source_file, data_origin
               ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            [
                (
                    r["pyq_id"], int(r["subject_id"]), r["branch_id"], int(r["semester"]),
                    r["question_text"], r["normalized_question"][:500], r["topic"],
                    r["exam_session"], nullable_int(r["exam_year"]), nullable_int(r["marks"]),
                    r["question_type"], int(r["appearance_count"]), int(r["is_repeated"]),
                    r["priority_tier"], r["source_file"], r["data_origin"],
                )
                for r in pyqs
            ],
        )

        activity = read_csv(CLEAN_DIR / "clean_student_activity.csv")
        cursor.executemany(
            """INSERT INTO student_activity_logs (
                   activity_id, student_id, branch_id, subject_id, feature_name,
                   action_type, session_duration_sec, event_timestamp, activity_date,
                   activity_hour, day_of_week, is_weekend, data_origin
               ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            [
                (
                    r["activity_id"], r["student_id"], r["branch_id"], int(r["subject_id"]),
                    r["feature_name"], r["action_type"], int(r["session_duration_sec"]),
                    r["event_timestamp"], r["activity_date"], int(r["activity_hour"]),
                    r["day_of_week"], int(r["is_weekend"]), r["data_origin"],
                )
                for r in activity
            ],
        )

        searches = read_csv(CLEAN_DIR / "clean_search_logs.csv")
        cursor.executemany(
            """INSERT INTO search_logs (
                   search_id, student_id, subject_id, feature_name, search_query,
                   normalized_query, results_count, has_results, searched_at,
                   search_date, data_origin
               ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            [
                (
                    r["search_id"], r["student_id"], int(r["subject_id"]), r["feature_name"],
                    r["search_query"], r["normalized_query"], int(r["results_count"]),
                    int(r["has_results"]), r["searched_at"], r["search_date"], r["data_origin"],
                )
                for r in searches
            ],
        )

        ai_logs = read_csv(CLEAN_DIR / "clean_ai_requests.csv")
        cursor.executemany(
            """INSERT INTO ai_request_logs (
                   request_id, student_id, feature_name, provider, model_name,
                   status, is_success, error_type, response_time_ms, latency_tier,
                   z_score_latency, is_latency_outlier, tokens_used, requested_at,
                   request_date, data_origin
               ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            [
                (
                    r["request_id"], r["student_id"], r["feature_name"], r["provider"],
                    r["model_name"], r["status"], int(r["is_success"]), r["error_type"],
                    float(r["response_time_ms"]), r["latency_tier"], float(r["z_score_latency"]),
                    int(r["is_latency_outlier"]), int(r["tokens_used"]), r["requested_at"],
                    r["request_date"], r["data_origin"],
                )
                for r in ai_logs
            ],
        )

        # 3. Create Power BI views
        execute_sql_file(cursor, MYSQL_DIR / "04_powerbi_views.sql")
        conn.commit()

        # 4. Verify counts
        print("Loaded MySQL 8.0+ Tables Successfully:")
        for tbl in [
            "branches", "subjects", "students", "pyq_questions",
            "student_activity_logs", "search_logs", "ai_request_logs",
        ]:
            cursor.execute(f"SELECT COUNT(*) FROM {tbl}")
            cnt = cursor.fetchone()[0]
            print(f"  - {tbl:<24}: {cnt} rows")

    except Exception:
        conn.rollback()
        raise
    finally:
        cursor.close()
        conn.close()


if __name__ == "__main__":
    main()
