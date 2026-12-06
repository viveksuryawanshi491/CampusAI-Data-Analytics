"""
Phase 2B: Python & NumPy Exploratory Data Analysis (EDA) & Power BI CSV Export
-----------------------------------------------------------------------------
Performs numerical and statistical analysis using ONLY Python + NumPy across:
  1. PYQ Analysis (repeated questions, subject distribution, year trends, topics, marks stats)
  2. Student Activity Analysis (active users, popular subjects, searches, feature usage)
  3. AI Usage Analysis (Gemini/Groq/OpenAI success/fail, model comparison, NumPy latency percentiles/IQR/Z-score, daily correlation)

Also exports clean star-schema / flat CSV datasets to analytics/data/powerbi/
ready for Power BI Desktop import (no Excel, no DAX required).
"""

import csv
import json
import shutil
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np

SCRIPT_DIR = Path(__file__).resolve().parent
ANALYTICS_DIR = SCRIPT_DIR.parent
PROJECT_ROOT = ANALYTICS_DIR.parent
CLEAN_DIR = ANALYTICS_DIR / "data" / "cleaned"
POWERBI_DIR = ANALYTICS_DIR / "data" / "powerbi"
PUBLIC_ANALYTICS_DIR = PROJECT_ROOT / "public" / "analytics"
POWERBI_DIR.mkdir(parents=True, exist_ok=True)
PUBLIC_ANALYTICS_DIR.mkdir(parents=True, exist_ok=True)


def read_csv(path: Path) -> list[dict]:
    with path.open("r", newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def write_csv(path: Path, fieldnames: list[str], rows: list[dict]):
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def numpy_summary(values: list[float]) -> dict:
    if not values:
        return {"count": 0}
    arr = np.array(values, dtype=np.float64)
    q25, q50, q75, q90, q95, q99 = np.percentile(arr, [25, 50, 75, 90, 95, 99])
    return {
        "count": int(arr.size),
        "min": round(float(np.min(arr)), 2),
        "p25": round(float(q25), 2),
        "median_p50": round(float(q50), 2),
        "mean": round(float(np.mean(arr)), 2),
        "p75": round(float(q75), 2),
        "iqr": round(float(q75 - q25), 2),
        "p90": round(float(q90), 2),
        "p95": round(float(q95), 2),
        "p99": round(float(q99), 2),
        "max": round(float(np.max(arr)), 2),
        "std_dev": round(float(np.std(arr, ddof=1)) if arr.size > 1 else 0.0, 2),
    }


def main():
    print("=" * 72)
    print("PHASE 2B: PYTHON & NUMPY EXPLORATORY DATA ANALYSIS (EDA)")
    print("=" * 72)

    branches = read_csv(CLEAN_DIR / "clean_branches.csv")
    subjects = read_csv(CLEAN_DIR / "clean_subjects.csv")
    pyqs = read_csv(CLEAN_DIR / "clean_pyq_questions.csv")
    students = read_csv(CLEAN_DIR / "clean_students.csv")
    activity = read_csv(CLEAN_DIR / "clean_student_activity.csv")
    searches = read_csv(CLEAN_DIR / "clean_search_logs.csv")
    ai_logs = read_csv(CLEAN_DIR / "clean_ai_requests.csv")

    # ------------------------------------------------------------------
    # 1. PYQ Analysis
    # ------------------------------------------------------------------
    actual_pyqs = [r for r in pyqs if r["data_origin"] == "actual_codebase"]
    sim_pyqs = [r for r in pyqs if r["data_origin"] == "synthetic_simulation"]

    # Repeated questions (deduplicated by normalized question text)
    question_meta = {}
    for r in pyqs:
        nq = r["normalized_question"]
        if nq not in question_meta:
            question_meta[nq] = {
                "question_text": r["question_text"],
                "subject_name": r["subject_name"],
                "branch_id": r["branch_id"],
                "topic": r["topic"],
                "appearance_count": int(r["appearance_count"]),
                "data_origin": r["data_origin"],
            }
    top_repeated = sorted(
        [v for v in question_meta.values() if v["appearance_count"] >= 2],
        key=lambda x: x["appearance_count"],
        reverse=True,
    )[:15]

    subj_counts = Counter(r["subject_name"] for r in pyqs)
    topic_counts = Counter(r["topic"] for r in pyqs)
    year_counts = Counter(r["exam_year"] for r in pyqs if str(r["exam_year"]).strip().isdigit())
    marks_values = [float(r["marks"]) for r in pyqs if str(r["marks"]).strip().isdigit()]

    pyq_analysis = {
        "total_pyq_records": len(pyqs),
        "actual_codebase_records": len(actual_pyqs),
        "synthetic_simulation_records": len(sim_pyqs),
        "unique_questions": len(question_meta),
        "repeated_questions_count": sum(1 for v in question_meta.values() if v["appearance_count"] >= 2),
        "marks_statistics_numpy": numpy_summary(marks_values),
        "top_15_repeated_questions": top_repeated,
        "top_10_subjects_by_pyqs": subj_counts.most_common(10),
        "year_wise_trends": sorted((int(y), c) for y, c in year_counts.items()),
        "top_12_topics": topic_counts.most_common(12),
    }

    # ------------------------------------------------------------------
    # 2. Student Activity Analysis
    # ------------------------------------------------------------------
    unique_active_students = len(set(r["student_id"] for r in activity))
    daily_users = defaultdict(set)
    daily_events = Counter()
    for r in activity:
        d = r["activity_date"]
        daily_users[d].add(r["student_id"])
        daily_events[d] += 1

    dau_values = [float(len(u)) for u in daily_users.values()]
    durations = [float(r["session_duration_sec"]) for r in activity]
    feature_counts = Counter(r["feature_name"] for r in activity)
    popular_subjects = Counter(r["subject_name"] for r in activity if r["subject_name"] != "General Engineering")
    hour_counts = Counter(int(r["activity_hour"]) for r in activity)

    search_queries = Counter(r["normalized_query"] for r in searches)
    zero_result_searches = sum(1 for r in searches if int(r["results_count"]) == 0)

    student_analysis = {
        "total_registered_students": len(students),
        "active_students": unique_active_students,
        "activation_rate_pct": round(100.0 * unique_active_students / max(1, len(students)), 2),
        "total_activity_events": len(activity),
        "daily_active_users_numpy": numpy_summary(dau_values),
        "session_duration_sec_numpy": numpy_summary(durations),
        "feature_usage": feature_counts.most_common(),
        "top_10_popular_subjects": popular_subjects.most_common(10),
        "peak_study_hours_top5": hour_counts.most_common(5),
        "search_activity": {
            "total_searches": len(searches),
            "zero_result_searches": zero_result_searches,
            "zero_result_rate_pct": round(100.0 * zero_result_searches / max(1, len(searches)), 2),
            "top_10_queries": search_queries.most_common(10),
        },
    }

    # ------------------------------------------------------------------
    # 3. AI Usage Analysis (Gemini, Groq, OpenAI)
    # ------------------------------------------------------------------
    provider_groups = defaultdict(list)
    model_groups = defaultdict(list)
    error_counts = Counter()
    daily_ai_counts = Counter()
    daily_search_counts = Counter(r["search_date"] for r in searches)

    for r in ai_logs:
        provider_groups[r["provider"]].append(r)
        model_groups[(r["provider"], r["model_name"])].append(r)
        if r["status"] == "failed":
            error_counts[r["error_type"]] += 1
        daily_ai_counts[r["request_date"]] += 1

    provider_comparison = {}
    for prov, rows in provider_groups.items():
        latencies = [float(x["response_time_ms"]) for x in rows]
        succ = sum(int(x["is_success"]) for x in rows)
        outliers = sum(int(x["is_latency_outlier"]) for x in rows)
        tokens = [float(x["tokens_used"]) for x in rows if int(x["tokens_used"]) > 0]
        provider_comparison[prov] = {
            "total_requests": len(rows),
            "successful_requests": succ,
            "failed_requests": len(rows) - succ,
            "success_rate_pct": round(100.0 * succ / len(rows), 2),
            "latency_outliers_z_gt_2_5": outliers,
            "response_time_ms_numpy": numpy_summary(latencies),
            "tokens_per_success_numpy": numpy_summary(tokens),
        }

    model_comparison = []
    for (prov, model), rows in model_groups.items():
        latencies = np.array([float(x["response_time_ms"]) for x in rows], dtype=np.float64)
        succ = sum(int(x["is_success"]) for x in rows)
        model_comparison.append({
            "provider": prov,
            "model_name": model,
            "total_requests": len(rows),
            "share_pct": round(100.0 * len(rows) / len(ai_logs), 2),
            "success_rate_pct": round(100.0 * succ / len(rows), 2),
            "mean_latency_ms": round(float(np.mean(latencies)), 2),
            "median_latency_ms": round(float(np.median(latencies)), 2),
            "p95_latency_ms": round(float(np.percentile(latencies, 95)), 2),
        })

    # Daily correlation between student activity, AI requests, and searches using NumPy
    all_dates = sorted(set(daily_events.keys()) | set(daily_ai_counts.keys()))
    act_vec = np.array([daily_events.get(d, 0) for d in all_dates], dtype=np.float64)
    ai_vec = np.array([daily_ai_counts.get(d, 0) for d in all_dates], dtype=np.float64)
    src_vec = np.array([daily_search_counts.get(d, 0) for d in all_dates], dtype=np.float64)

    corr_act_ai = float(np.corrcoef(act_vec, ai_vec)[0, 1]) if np.std(act_vec) > 0 and np.std(ai_vec) > 0 else 0.0
    corr_act_src = float(np.corrcoef(act_vec, src_vec)[0, 1]) if np.std(act_vec) > 0 and np.std(src_vec) > 0 else 0.0

    total_succ_ai = sum(int(r["is_success"]) for r in ai_logs)
    ai_analysis = {
        "total_ai_requests": len(ai_logs),
        "successful_requests": total_succ_ai,
        "failed_requests": len(ai_logs) - total_succ_ai,
        "overall_success_rate_pct": round(100.0 * total_succ_ai / len(ai_logs), 2),
        "overall_latency_ms_numpy": numpy_summary([float(r["response_time_ms"]) for r in ai_logs]),
        "provider_breakdown": provider_comparison,
        "model_comparison": sorted(model_comparison, key=lambda x: x["total_requests"], reverse=True),
        "failure_reasons": error_counts.most_common(),
        "daily_correlations_numpy": {
            "activity_vs_ai_requests_pearson_r": round(corr_act_ai, 4),
            "activity_vs_searches_pearson_r": round(corr_act_src, 4),
        },
    }

    report = {
        "data_provenance_note": "PYQ syllabus/questions include actual_codebase records from src/data/academicData.js and src/components/PYQs.jsx; multi-user activity and AI telemetry are clearly tagged synthetic_simulation unless localStorage export was provided.",
        "pyq_analysis": pyq_analysis,
        "student_activity_analysis": student_analysis,
        "ai_usage_analysis": ai_analysis,
    }

    (CLEAN_DIR / "eda_summary_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

    # Write human-readable Markdown EDA summary
    md_lines = [
        "# CampusAI Exploratory Data Analysis (Python + NumPy)",
        "",
        "> **Data Provenance Note:** Actual branches, subjects, and 78 PYQ records were extracted directly from `src/data/academicData.js` and `src/components/PYQs.jsx` (`data_origin = actual_codebase`). Multi-user sessions, search logs, and AI latency logs are clearly labeled `synthetic_simulation` benchmarks.",
        "",
        "## 1. PYQ Analysis",
        f"- **Total PYQ Records:** {pyq_analysis['total_pyq_records']} (`actual_codebase`: {pyq_analysis['actual_codebase_records']}, `synthetic_simulation`: {pyq_analysis['synthetic_simulation_records']})",
        f"- **Unique Questions:** {pyq_analysis['unique_questions']} | **Repeated Questions (2+ papers):** {pyq_analysis['repeated_questions_count']}",
        f"- **Marks Stats (NumPy):** Mean = {pyq_analysis['marks_statistics_numpy']['mean']}, Median = {pyq_analysis['marks_statistics_numpy']['median_p50']}, Std Dev = {pyq_analysis['marks_statistics_numpy']['std_dev']}",
        "",
        "### Top 5 Most Repeated Questions",
    ]
    for q in top_repeated[:5]:
        md_lines.append(f"- **({q['appearance_count']}x)** [{q['subject_name']}] {q['question_text']} *({q['data_origin']})*")

    md_lines.extend([
        "",
        "## 2. Student Activity Analysis",
        f"- **Registered Students:** {student_analysis['total_registered_students']} | **Active Students:** {student_analysis['active_students']} ({student_analysis['activation_rate_pct']}%)",
        f"- **Total Activity Events:** {student_analysis['total_activity_events']}",
        f"- **Daily Active Users (NumPy):** Mean = {student_analysis['daily_active_users_numpy']['mean']}, Median = {student_analysis['daily_active_users_numpy']['median_p50']}, P95 = {student_analysis['daily_active_users_numpy']['p95']}",
        f"- **Session Duration Sec (NumPy):** Mean = {student_analysis['session_duration_sec_numpy']['mean']}s, Median = {student_analysis['session_duration_sec_numpy']['median_p50']}s, P90 = {student_analysis['session_duration_sec_numpy']['p90']}s",
        f"- **Search Activity:** {student_analysis['search_activity']['total_searches']} searches, {student_analysis['search_activity']['zero_result_searches']} zero-result ({student_analysis['search_activity']['zero_result_rate_pct']}%)",
        "",
        "## 3. AI Usage Analysis (Groq, OpenAI, Gemini)",
        f"- **Total AI Requests:** {ai_analysis['total_ai_requests']} | **Success Rate:** {ai_analysis['overall_success_rate_pct']}% ({ai_analysis['successful_requests']} success / {ai_analysis['failed_requests']} failed)",
        f"- **Daily Correlation (NumPy):** Activity vs AI Requests `r = {corr_act_ai:.4f}`, Activity vs Searches `r = {corr_act_src:.4f}`",
        "",
        "| Provider | Model | Requests | Share % | Success % | Mean (ms) | Median (ms) | P95 (ms) |",
        "| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |",
    ])
    for m in ai_analysis["model_comparison"]:
        md_lines.append(
            f"| {m['provider']} | `{m['model_name']}` | {m['total_requests']} | {m['share_pct']}% | {m['success_rate_pct']}% | {m['mean_latency_ms']} | {m['median_latency_ms']} | {m['p95_latency_ms']} |"
        )

    (CLEAN_DIR / "eda_summary_report.md").write_text("\n".join(md_lines), encoding="utf-8")

    # ------------------------------------------------------------------
    # 4. Export Power BI-ready CSVs (Zero DAX needed)
    # ------------------------------------------------------------------
    for fname in [
        "clean_branches.csv", "clean_subjects.csv", "clean_students.csv",
        "clean_pyq_questions.csv", "clean_student_activity.csv",
        "clean_search_logs.csv", "clean_ai_requests.csv",
    ]:
        shutil.copyfile(CLEAN_DIR / fname, POWERBI_DIR / fname)

    # Pre-aggregated summary tables for Power BI cards & direct visuals without DAX
    # a) Daily KPI Summary
    daily_summary_rows = []
    for d in all_dates:
        act_d = daily_events.get(d, 0)
        dau_d = len(daily_users.get(d, set()))
        src_d = daily_search_counts.get(d, 0)
        ai_d_rows = [r for r in ai_logs if r["request_date"] == d]
        ai_cnt = len(ai_d_rows)
        ai_succ = sum(int(r["is_success"]) for r in ai_d_rows)
        ai_fail = ai_cnt - ai_succ
        avg_rt = round(float(np.mean([float(r["response_time_ms"]) for r in ai_d_rows])), 2) if ai_d_rows else 0.0
        daily_summary_rows.append({
            "activity_date": d,
            "dau": dau_d,
            "total_activity_events": act_d,
            "total_searches": src_d,
            "total_ai_requests": ai_cnt,
            "ai_success_count": ai_succ,
            "ai_failed_count": ai_fail,
            "ai_avg_response_ms": avg_rt,
        })
    write_csv(
        POWERBI_DIR / "pbi_daily_kpis.csv",
        [
            "activity_date", "dau", "total_activity_events", "total_searches",
            "total_ai_requests", "ai_success_count", "ai_failed_count", "ai_avg_response_ms",
        ],
        daily_summary_rows,
    )

    # b) Provider/Model KPI Summary
    write_csv(
        POWERBI_DIR / "pbi_ai_model_kpis.csv",
        [
            "provider", "model_name", "total_requests", "share_pct",
            "success_rate_pct", "mean_latency_ms", "median_latency_ms", "p95_latency_ms",
        ],
        ai_analysis["model_comparison"],
    )

    print("EDA Summary saved to:", CLEAN_DIR / "eda_summary_report.md")
    print("Power BI CSVs exported to:", POWERBI_DIR)

    # Sync JSON reports to public/analytics/ for one-click web viewing
    for json_name in ["eda_summary_report.json", "cleaning_audit_report.json"]:
        src_file = CLEAN_DIR / json_name
        if src_file.exists():
            shutil.copyfile(src_file, PUBLIC_ANALYTICS_DIR / json_name)
    print("Synced JSON reports for web viewer:", PUBLIC_ANALYTICS_DIR)


if __name__ == "__main__":
    main()
