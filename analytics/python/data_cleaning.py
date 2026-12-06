"""
Phase 2A: Python & NumPy Data Cleaning, Missing-Value Handling, Deduplication & Transformation
---------------------------------------------------------------------------------------------
Reads raw CSVs from analytics/data/raw/, applies rigorous data quality pipelines
using Python standard library + NumPy, logs every cleaning decision to
cleaning_audit_report.json, and writes normalized 3NF-ready CSVs to analytics/data/cleaned/.
"""

import csv
import json
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path
import numpy as np

SCRIPT_DIR = Path(__file__).resolve().parent
ANALYTICS_DIR = SCRIPT_DIR.parent
RAW_DIR = ANALYTICS_DIR / "data" / "raw"
CLEAN_DIR = ANALYTICS_DIR / "data" / "cleaned"
CLEAN_DIR.mkdir(parents=True, exist_ok=True)

BRANCH_CANONICAL = {
    "common": "Common",
    "ce": "CE",
    "aiml": "AIML",
    "it": "IT",
    "extc": "EXTC",
    "electrical": "Electrical",
    "civil": "Civil",
    "mechanical": "Mechanical",
}

SUBJECT_FIXES = {
    "theoretical computer science": "Theoretical Computer Science",
    "general / unspecified": "General Engineering",
    "general engineering": "General Engineering",
}


def read_csv(path: Path) -> list[dict]:
    with path.open("r", newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def write_csv(path: Path, fieldnames: list[str], rows: list[dict]):
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def clean_branch(val: str) -> str:
    cleaned = (val or "").strip()
    return BRANCH_CANONICAL.get(cleaned.lower(), cleaned)


def clean_subject(val: str) -> str:
    cleaned = re.sub(r"\s+", " ", (val or "").strip())
    if not cleaned:
        return "General Engineering"
    return SUBJECT_FIXES.get(cleaned.lower(), cleaned)


def normalize_text(val: str) -> str:
    text = re.sub(r"\s+", " ", (val or "").strip().lower())
    text = re.sub(r"[^\w\s*+]", "", text)
    return text.strip()


def count_missing(rows: list[dict]) -> dict[str, int]:
    if not rows:
        return {}
    counts = {col: 0 for col in rows[0].keys()}
    for r in rows:
        for col, v in r.items():
            if v is None or str(v).strip() == "":
                counts[col] += 1
    return counts


def main():
    print("=" * 72)
    print("PHASE 2A: DATA CLEANING, DEDUPLICATION & TRANSFORMATION")
    print("=" * 72)

    audit = {
        "executed_at": datetime.now().isoformat(),
        "tables": {},
    }

    # ------------------------------------------------------------------
    # 1. Clean Branches & Build Canonical Subject Dimension (3NF Ready)
    # ------------------------------------------------------------------
    raw_branches = read_csv(RAW_DIR / "raw_branches.csv")
    clean_branches = [
        {
            "branch_id": clean_branch(r["branch_id"]),
            "branch_name": r["branch_name"].strip(),
            "data_origin": r["data_origin"].strip(),
        }
        for r in raw_branches
    ]
    write_csv(
        CLEAN_DIR / "clean_branches.csv",
        ["branch_id", "branch_name", "data_origin"],
        clean_branches,
    )

    raw_subjects = read_csv(RAW_DIR / "raw_subjects.csv")
    subject_lookup = {}  # (branch_id, subject_name_lower) -> subject_id
    clean_subjects = []
    subj_id_counter = 1

    for r in raw_subjects:
        b_id = clean_branch(r["branch_id"])
        s_name = clean_subject(r["subject_name"])
        key = (b_id, s_name.lower())
        if key not in subject_lookup:
            subject_lookup[key] = subj_id_counter
            clean_subjects.append({
                "subject_id": subj_id_counter,
                "branch_id": b_id,
                "academic_year": int(r["academic_year"]),
                "semester": int(r["semester"]),
                "subject_name": s_name,
                "data_origin": r["data_origin"].strip(),
            })
            subj_id_counter += 1

    def get_or_create_subject_id(branch_id: str, subject_name: str, semester: int = 1, origin: str = "actual_codebase") -> int:
        key = (branch_id, subject_name.lower())
        if key in subject_lookup:
            return subject_lookup[key]
        # Fallback: match subject name across branches if branch-specific isn't listed
        # Otherwise register cleanly so FK integrity in MySQL is 100% preserved
        nonlocal subj_id_counter
        subject_lookup[key] = subj_id_counter
        yr = max(1, min(4, (int(semester) + 1) // 2)) if semester else 1
        clean_subjects.append({
            "subject_id": subj_id_counter,
            "branch_id": branch_id,
            "academic_year": yr,
            "semester": int(semester) if semester else 1,
            "subject_name": subject_name,
            "data_origin": origin,
        })
        subj_id_counter += 1
        return subject_lookup[key]

    # ------------------------------------------------------------------
    # 2. Clean PYQ Questions
    # ------------------------------------------------------------------
    raw_pyqs = read_csv(RAW_DIR / "raw_pyq_questions.csv")
    pyq_missing_before = count_missing(raw_pyqs)

    # Compute NumPy median marks from valid simulated PYQs for missing-value imputation
    valid_marks = np.array(
        [int(r["marks"]) for r in raw_pyqs if str(r["marks"]).strip().isdigit()],
        dtype=np.int64,
    )
    median_marks = int(np.median(valid_marks)) if len(valid_marks) > 0 else 5

    seen_pyq_keys = set()
    pyq_duplicates_removed = 0
    sim_marks_imputed = 0
    standardized_pyqs = []

    for r in raw_pyqs:
        b_id = clean_branch(r["branch_id"])
        sem = int(r["semester"]) if str(r["semester"]).strip().isdigit() else 1
        s_name = clean_subject(r["subject_name"])
        q_text = re.sub(r"\s+", " ", (r["question_text"] or "").strip())
        q_norm = normalize_text(q_text)
        sess = (r["exam_session"] or "").strip() or "Unspecified"
        origin = r["data_origin"].strip()

        dedup_key = (b_id, s_name.lower(), sess.lower(), q_norm)
        if dedup_key in seen_pyq_keys:
            pyq_duplicates_removed += 1
            continue
        seen_pyq_keys.add(dedup_key)

        subj_id = get_or_create_subject_id(b_id, s_name, sem, origin)
        raw_yr = str(r["exam_year"]).strip()
        exam_year = int(raw_yr) if raw_yr.isdigit() else ""

        raw_m = str(r["marks"]).strip()
        if raw_m.isdigit():
            marks_val = int(raw_m)
        elif origin == "synthetic_simulation":
            marks_val = median_marks
            sim_marks_imputed += 1
        else:
            # Keep actual_codebase marks NULL/empty where not annotated in source JS
            marks_val = ""

        standardized_pyqs.append({
            "pyq_id": r["raw_pyq_id"].strip(),
            "subject_id": subj_id,
            "branch_id": b_id,
            "semester": sem,
            "subject_name": s_name,
            "question_text": q_text,
            "normalized_question": q_norm,
            "topic": (r["topic"] or "").strip() or "General",
            "exam_session": sess,
            "exam_year": exam_year,
            "marks": marks_val,
            "question_type": (r["question_type"] or "").strip() or "Theory",
            "source_file": r["source_file"].strip(),
            "data_origin": origin,
        })

    # Transformation: Compute question repetition counts across papers
    q_freq = Counter(r["normalized_question"] for r in standardized_pyqs)
    for r in standardized_pyqs:
        cnt = q_freq[r["normalized_question"]]
        r["appearance_count"] = cnt
        r["is_repeated"] = 1 if cnt >= 2 else 0
        if cnt >= 4 or r["marks"] == 10:
            r["priority_tier"] = "High"
        elif cnt >= 2 or r["marks"] == 5:
            r["priority_tier"] = "Medium"
        else:
            r["priority_tier"] = "Standard"

    pyq_fields = [
        "pyq_id", "subject_id", "branch_id", "semester", "subject_name",
        "question_text", "normalized_question", "topic", "exam_session",
        "exam_year", "marks", "question_type", "appearance_count",
        "is_repeated", "priority_tier", "source_file", "data_origin",
    ]
    write_csv(CLEAN_DIR / "clean_pyq_questions.csv", pyq_fields, standardized_pyqs)

    audit["tables"]["pyq_questions"] = {
        "raw_rows": len(raw_pyqs),
        "clean_rows": len(standardized_pyqs),
        "duplicates_removed": pyq_duplicates_removed,
        "missing_before": pyq_missing_before,
        "simulated_marks_imputed_with_numpy_median": sim_marks_imputed,
        "numpy_median_marks_used": median_marks,
    }

    # ------------------------------------------------------------------
    # 3. Clean Students
    # ------------------------------------------------------------------
    raw_students = read_csv(RAW_DIR / "raw_students.csv")
    clean_students = []
    seen_students = set()
    stu_dups = 0
    for r in raw_students:
        sid = r["student_id"].strip()
        if sid in seen_students:
            stu_dups += 1
            continue
        seen_students.add(sid)
        clean_students.append({
            "student_id": sid,
            "branch_id": clean_branch(r["branch_id"]),
            "academic_year": int(r["academic_year"]),
            "semester": int(r["semester"]),
            "signup_date": r["signup_date"].strip(),
            "auth_mode": r["auth_mode"].strip(),
            "data_origin": r["data_origin"].strip(),
        })
    write_csv(
        CLEAN_DIR / "clean_students.csv",
        ["student_id", "branch_id", "academic_year", "semester", "signup_date", "auth_mode", "data_origin"],
        clean_students,
    )
    audit["tables"]["students"] = {
        "raw_rows": len(raw_students),
        "clean_rows": len(clean_students),
        "duplicates_removed": stu_dups,
    }

    # ------------------------------------------------------------------
    # 4. Clean Student Activity Logs
    # ------------------------------------------------------------------
    raw_activity = read_csv(RAW_DIR / "raw_student_activity.csv")
    act_missing_before = count_missing(raw_activity)

    # Compute NumPy median session duration grouped by feature
    dur_by_feature = defaultdict(list)
    for r in raw_activity:
        d = str(r["session_duration_sec"]).strip()
        if d.isdigit() and int(d) > 0:
            dur_by_feature[r["feature_name"].strip()].append(int(d))
    median_dur_by_feature = {
        feat: int(np.median(np.array(vals, dtype=np.int64)))
        for feat, vals in dur_by_feature.items()
    }
    global_median_dur = int(np.median(np.array([v for vals in dur_by_feature.values() for v in vals], dtype=np.int64)))

    clean_activity = []
    seen_act_ids = set()
    act_dups = 0
    act_subj_imputed = 0
    act_dur_imputed = 0

    for r in raw_activity:
        aid = r["activity_id"].strip()
        if aid in seen_act_ids:
            act_dups += 1
            continue
        seen_act_ids.add(aid)

        b_id = clean_branch(r["branch_id"])
        feat = r["feature_name"].strip()
        raw_s = (r["subject_name"] or "").strip()
        if not raw_s:
            act_subj_imputed += 1
            s_name = "General Engineering"
        else:
            s_name = clean_subject(raw_s)

        subj_id = get_or_create_subject_id(b_id, s_name, 1, r["data_origin"].strip())

        raw_d = str(r["session_duration_sec"]).strip()
        if raw_d.isdigit() and int(raw_d) > 0:
            dur = int(raw_d)
        else:
            dur = median_dur_by_feature.get(feat, global_median_dur)
            act_dur_imputed += 1

        dt = datetime.strptime(r["event_timestamp"].strip(), "%Y-%m-%d %H:%M:%S")
        clean_activity.append({
            "activity_id": aid,
            "student_id": r["student_id"].strip(),
            "branch_id": b_id,
            "subject_id": subj_id,
            "subject_name": s_name,
            "feature_name": feat,
            "action_type": r["action_type"].strip(),
            "session_duration_sec": dur,
            "event_timestamp": dt.strftime("%Y-%m-%d %H:%M:%S"),
            "activity_date": dt.strftime("%Y-%m-%d"),
            "activity_hour": dt.hour,
            "day_of_week": dt.strftime("%A"),
            "is_weekend": 1 if dt.weekday() >= 5 else 0,
            "data_origin": r["data_origin"].strip(),
        })

    write_csv(
        CLEAN_DIR / "clean_student_activity.csv",
        [
            "activity_id", "student_id", "branch_id", "subject_id", "subject_name",
            "feature_name", "action_type", "session_duration_sec", "event_timestamp",
            "activity_date", "activity_hour", "day_of_week", "is_weekend", "data_origin",
        ],
        clean_activity,
    )
    audit["tables"]["student_activity"] = {
        "raw_rows": len(raw_activity),
        "clean_rows": len(clean_activity),
        "duplicates_removed": act_dups,
        "missing_before": act_missing_before,
        "subjects_imputed": act_subj_imputed,
        "durations_imputed_with_numpy_median": act_dur_imputed,
    }

    # ------------------------------------------------------------------
    # 5. Clean Search Logs
    # ------------------------------------------------------------------
    raw_searches = read_csv(RAW_DIR / "raw_search_logs.csv")
    clean_searches = []
    seen_search_ids = set()
    search_dups = 0
    student_branch_map = {s["student_id"]: s["branch_id"] for s in clean_students}

    for r in raw_searches:
        sid = r["search_id"].strip()
        if sid in seen_search_ids:
            search_dups += 1
            continue
        seen_search_ids.add(sid)

        stu_id = r["student_id"].strip()
        b_id = student_branch_map.get(stu_id, "CE")
        s_name = clean_subject(r["subject_name"])
        subj_id = get_or_create_subject_id(b_id, s_name, 1, r["data_origin"].strip())
        raw_q = re.sub(r"\s+", " ", (r["search_query"] or "").strip())
        res_cnt = int(r["results_count"]) if str(r["results_count"]).strip().isdigit() else 0

        clean_searches.append({
            "search_id": sid,
            "student_id": stu_id,
            "subject_id": subj_id,
            "subject_name": s_name,
            "feature_name": r["feature_name"].strip(),
            "search_query": raw_q,
            "normalized_query": normalize_text(raw_q),
            "results_count": res_cnt,
            "has_results": 1 if res_cnt > 0 else 0,
            "searched_at": r["searched_at"].strip(),
            "search_date": r["searched_at"].strip()[:10],
            "data_origin": r["data_origin"].strip(),
        })

    write_csv(
        CLEAN_DIR / "clean_search_logs.csv",
        [
            "search_id", "student_id", "subject_id", "subject_name", "feature_name",
            "search_query", "normalized_query", "results_count", "has_results",
            "searched_at", "search_date", "data_origin",
        ],
        clean_searches,
    )
    audit["tables"]["search_logs"] = {
        "raw_rows": len(raw_searches),
        "clean_rows": len(clean_searches),
        "duplicates_removed": search_dups,
    }

    # ------------------------------------------------------------------
    # 6. Clean AI Request Logs (Groq, OpenAI, Gemini) + NumPy Z-Scores
    # ------------------------------------------------------------------
    raw_ai = read_csv(RAW_DIR / "raw_ai_requests.csv")
    ai_missing_before = count_missing(raw_ai)

    # First pass: collect valid positive latencies per provider
    valid_rt_by_provider = defaultdict(list)
    for r in raw_ai:
        try:
            val = float(r["response_time_ms"])
            if val > 0:
                valid_rt_by_provider[r["provider"].strip()].append(val)
        except (ValueError, TypeError):
            continue

    provider_stats = {}
    for prov, vals in valid_rt_by_provider.items():
        arr = np.array(vals, dtype=np.float64)
        provider_stats[prov] = {
            "median": float(np.median(arr)),
            "mean": float(np.mean(arr)),
            "std": float(np.std(arr, ddof=1)) if len(arr) > 1 else 1.0,
        }

    clean_ai = []
    seen_ai_ids = set()
    ai_dups = 0
    ai_rt_imputed_or_fixed = 0

    for r in raw_ai:
        rid = r["request_id"].strip()
        if rid in seen_ai_ids:
            ai_dups += 1
            continue
        seen_ai_ids.add(rid)

        prov = r["provider"].strip()
        try:
            rt = float(r["response_time_ms"])
            if rt <= 0:
                raise ValueError("Non-positive latency")
        except (ValueError, TypeError):
            rt = provider_stats[prov]["median"]
            ai_rt_imputed_or_fixed += 1

        mean_p = provider_stats[prov]["mean"]
        std_p = provider_stats[prov]["std"] or 1.0
        z_score = (rt - mean_p) / std_p

        if rt < 800:
            tier = "Fast (<800ms)"
        elif rt <= 1800:
            tier = "Moderate (800-1800ms)"
        else:
            tier = "Slow (>1800ms)"

        status = r["status"].strip().lower()
        clean_ai.append({
            "request_id": rid,
            "student_id": r["student_id"].strip(),
            "feature_name": r["feature_name"].strip(),
            "provider": prov,
            "model_name": r["model_name"].strip(),
            "status": status,
            "is_success": 1 if status == "success" else 0,
            "error_type": (r["error_type"] or "").strip() or "NONE",
            "response_time_ms": round(rt, 2),
            "latency_tier": tier,
            "z_score_latency": round(float(z_score), 3),
            "is_latency_outlier": 1 if abs(z_score) > 2.5 else 0,
            "tokens_used": int(r["tokens_used"]) if str(r["tokens_used"]).strip().isdigit() else 0,
            "requested_at": r["requested_at"].strip(),
            "request_date": r["requested_at"].strip()[:10],
            "data_origin": r["data_origin"].strip(),
        })

    write_csv(
        CLEAN_DIR / "clean_ai_requests.csv",
        [
            "request_id", "student_id", "feature_name", "provider", "model_name",
            "status", "is_success", "error_type", "response_time_ms", "latency_tier",
            "z_score_latency", "is_latency_outlier", "tokens_used",
            "requested_at", "request_date", "data_origin",
        ],
        clean_ai,
    )
    audit["tables"]["ai_requests"] = {
        "raw_rows": len(raw_ai),
        "clean_rows": len(clean_ai),
        "duplicates_removed": ai_dups,
        "missing_before": ai_missing_before,
        "negative_or_missing_latencies_imputed": ai_rt_imputed_or_fixed,
        "provider_numpy_medians_ms": {k: round(v["median"], 2) for k, v in provider_stats.items()},
    }

    # Finally write clean_subjects.csv after any fallback subjects were registered
    write_csv(
        CLEAN_DIR / "clean_subjects.csv",
        ["subject_id", "branch_id", "academic_year", "semester", "subject_name", "data_origin"],
        clean_subjects,
    )
    audit["tables"]["subjects"] = {"clean_rows": len(clean_subjects)}

    audit_path = CLEAN_DIR / "cleaning_audit_report.json"
    audit_path.write_text(json.dumps(audit, indent=2), encoding="utf-8")

    print(f"Cleaned PYQs: {len(raw_pyqs)} -> {len(standardized_pyqs)} (removed {pyq_duplicates_removed} dups)")
    print(f"Cleaned Activity: {len(raw_activity)} -> {len(clean_activity)} (removed {act_dups} dups, imputed {act_dur_imputed} durations)")
    print(f"Cleaned Searches: {len(raw_searches)} -> {len(clean_searches)} (removed {search_dups} dups)")
    print(f"Cleaned AI Logs: {len(raw_ai)} -> {len(clean_ai)} (removed {ai_dups} dups, fixed {ai_rt_imputed_or_fixed} latencies)")
    print(f"Canonical Subjects: {len(clean_subjects)}")
    print(f"Audit saved to: {audit_path}")


if __name__ == "__main__":
    main()
