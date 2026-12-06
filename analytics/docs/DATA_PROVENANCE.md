# CampusAI Analytics — Data Provenance & Transparency Policy

This document strictly separates **actual data extracted from the CampusAI codebase/browser state** from **clearly labeled synthetic benchmark data** created for end-to-end statistical, SQL, and Power BI demonstration.

> **Core Principle:** Synthetic or simulated data is **never** presented as real production user telemetry. Every table and CSV includes an explicit `data_origin` column.

---

## 1. `actual_codebase` — Extracted Directly from CampusAI Source Files

| Dataset | Source File | What Was Extracted |
| :--- | :--- | :--- |
| Branches & Syllabus Hierarchy | `src/data/academicData.js` | All 8 engineering branches (`Common`, `CE`, `AIML`, `IT`, `EXTC`, `Electrical`, `Civil`, `Mechanical`), Years 1–4, Semesters 1–8, and subject mappings. |
| Embedded PYQ Questions | `src/data/academicData.js` | Real embedded syllabus questions (e.g., *"Explain Rank of Matrix"*, *"Derive Schrödinger's wave equation"*, *"Stack vs Queue"*, *"Normalization 1NF 2NF 3NF"*, *"A* Algorithm"*, *"CNN Architecture"*). |
| Mumbai University Subject Map | `src/components/PYQs.jsx` | `subjectMap` covering Computer Engineering & AI/ML Semesters 1–8. |
| PYQ Explorer Question List | `src/components/PYQs.jsx` | The 10 hardcoded `questions` array records (`id` 1–10) with branch, year, semester, subject, and question text. |
| AI Provider Architecture | `src/components/PYQs.jsx`, `SmartNotes.jsx`, `DoubtSolver.jsx`, `FloatingChat.jsx` | Actual providers and models configured in CampusAI: **Groq** (`llama-3.3-70b-versatile`), **OpenAI** (`gpt-4o-mini`), and **Gemini** (`gemini-pro`). |

---

## 2. `actual_localstorage` — Optional Real Browser Session Export

CampusAI currently stores live student progress in browser `localStorage` keys (`campusai_study_tracker`, `campusai_studied_qs`, `campusai_doubt_history`, `campusai_strategy_progress`) and does not yet ship a backend telemetry collector.

- If you export your browser `localStorage` into `analytics/data/raw/campusai_localstorage_export.json` (see `BROWSER_EXPORT_GUIDE.md`), `extract_campusai_data.py` automatically ingests those real events and tags them `actual_localstorage`.

---

## 3. `synthetic_simulation` — Clearly Labeled Benchmark Telemetry

Because the static repository has no historical multi-user database or AI latency log table yet, the following operational logs are **synthetically simulated** using a deterministic seed (`seed=42`) anchored to real CampusAI branches, subjects, features, and AI models:

1. **Extended Historical PYQ Trends** (`raw_pyq_questions.csv` rows tagged `synthetic_simulation`): Simulated exam years (`May 2021`–`Dec 2024`), marks (`2`, `5`, `10`), question types, and repeated appearances across Mumbai University exam cycles.
2. **Simulated Student Cohort** (`raw_students.csv`): Simulated students distributed across the 8 real CampusAI branches.
3. **Simulated Student Activity & Search Logs** (`raw_student_activity.csv`, `raw_search_logs.csv`): Realistic session activity across `PYQ Explorer`, `Smart Notes`, `Doubt Solver`, `Strategy`, `Study Tracker`, `Emergency Mode`, and `Floating Chat`.
4. **Simulated AI API Request Logs** (`raw_ai_requests.csv`): Realistic success/failure outcomes, fallback chains (Groq -> OpenAI -> Gemini), HTTP/rate-limit errors, and response-time distributions (ms).
5. **Intentional Raw Data Anomalies**: Missing values (`NULL`/empty), casing inconsistencies (`"ce "` vs `"CE"`), negative/extreme latency outliers, and duplicate records are intentionally placed in raw CSVs so `data_cleaning.py` demonstrates genuine ETL data quality engineering.
