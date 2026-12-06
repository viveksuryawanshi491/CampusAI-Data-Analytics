# CampusAI Data Analytics — Fresher Data Analyst Interview Q&A Guide

Use this guide to confidently walk interviewers through the architecture, metrics, SQL patterns, and engineering integrity of your CampusAI Analytics module.

---

## 1. Project Elevator Pitch (30 Seconds)
> "CampusAI is an engineering exam-prep platform built with React, Firebase, and a multi-provider AI fallback chain (Groq, OpenAI, and Gemini). I built a standalone Data Analytics module around it using Python, NumPy, MySQL 8.0+, and Power BI. I extracted real syllabus and PYQ data directly from the codebase, cleaned and deduplicated raw logs using NumPy statistical imputation, modeled a 7-table 3NF MySQL database with 18 CTE and Window-Function queries, and designed 4 zero-DAX Power BI dashboards."

---

## 2. Data Provenance & Integrity
**Q: How did you handle real vs. simulated data?**
- **Actual Codebase Data (`actual_codebase`)**: Extracted 8 branches, 203 branch-semester-subject mappings, and 78 real PYQ records directly by parsing `src/data/academicData.js` and `src/components/PYQs.jsx`.
- **Optional Real Browser Data (`actual_localstorage`)**: Supported exporting real student sessions from CampusAI's `localStorage` (`campusai_study_tracker`, `campusai_doubt_history`).
- **Simulated Telemetry (`synthetic_simulation`)**: Since the frontend app didn't have a historical telemetry database yet, multi-user activity and AI latency logs were deterministically simulated (`seed=42`) and explicitly tagged `data_origin = 'synthetic_simulation'`. **Never claim synthetic data is real.**

---

## 3. Python & NumPy Data Cleaning Questions
**Q: How did you handle missing values without pandas?**
- Used Python's `csv` + `collections` + **NumPy** (`np.median`, `np.mean`, `np.std`):
  - For **AI response times** (missing or invalid negative values like `-50ms`), imputed using **provider-grouped NumPy median** (`Groq`: ~639ms, `OpenAI`: ~1477ms, `Gemini`: ~1805ms) because latency distributions are right-skewed—median is robust against spikes.
  - For **session durations**, imputed using **feature-grouped NumPy median**.
  - For **actual codebase PYQs** lacking exam year or marks in the JS source, preserved `NULL` instead of fabricating values so SQL `AVG(marks)` remains unbiased.

**Q: How did you detect latency anomalies in NumPy?**
- Computed per-provider Z-scores: `z = (rt - np.mean(arr)) / np.std(arr, ddof=1)` and flagged requests with `|z| > 2.5` as `is_latency_outlier = 1`.
- Computed `P25`, `P50 (median)`, `P75`, `IQR = P75 - P25`, `P90`, `P95`, and `P99` using `np.percentile()`.
- Computed **Pearson correlation (`np.corrcoef`)** between daily student activity and search/AI volume.

---

## 4. MySQL 8.0+ Schema & Query Questions
**Q: Why did you normalize the database into 3NF?**
- Separating `branches`, `subjects`, and `students` from fact tables (`pyq_questions`, `student_activity_logs`, `search_logs`, `ai_request_logs`) prevents update anomalies (e.g., renaming `"theoretical Computer Science"` once in `subjects` rather than across hundreds of rows) and enforces referential integrity via `FOREIGN KEY` constraints.

**Q: Which MySQL 8.0+ advanced features did you use in your 18 queries?**
- **CTEs (`WITH`)**: Multi-step aggregations for YoY PYQ trends, rolling DAU, and student funnels.
- **Window Functions**:
  - `LAG()` for Year-over-Year PYQ growth (`Q3`).
  - `DENSE_RANK() OVER (PARTITION BY branch_name ...)` for top topics per branch (`Q4`).
  - `ROW_NUMBER() OVER (PARTITION BY branch_id ...)` for top 3 active students per branch (`Q11`).
  - `AVG() OVER (ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)` for 7-day rolling DAU (`Q7`).
  - `NTILE(4) OVER (PARTITION BY model_name ORDER BY response_time_ms)` for AI latency quartiles (`Q14`).
  - `SUM() OVER (ORDER BY request_date)` for cumulative AI request growth (`Q17`).
- **Correlated Subqueries**: Flagging AI requests slower than their own provider's average (`Q16`), and high-weightage subjects exceeding overall average marks (`Q5`).

---

## 5. Power BI Questions (Zero-DAX Design)
**Q: How did you build 4 interactive Power BI dashboards without DAX?**
- By shifting calculation logic upstream into **MySQL 8.0+ Views (`04_powerbi_views.sql`)** and **Python/NumPy pre-aggregated CSVs (`pbi_daily_kpis.csv`, `pbi_ai_model_kpis.csv`)**.
- In Power BI Desktop, visuals bind directly to pre-computed columns and use native aggregations (`Sum`, `Average`, `Count`, `Count (Distinct)`, and `Show value as -> % of grand total`), keeping the PBIX model lightweight, fast, and transparent.
