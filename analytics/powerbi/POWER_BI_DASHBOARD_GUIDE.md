# CampusAI Power BI Dashboard Guide (Zero-DAX Architecture)

This guide defines the **4 interactive Power BI dashboards** for CampusAI using **strictly Power BI Desktop + MySQL 8.0+ Views (or CSV imports)** with **ZERO DAX** and **ZERO Excel**.

> **Why Zero DAX?** Every KPI card, percentage share, latency bucket, and rolling metric is pre-computed in Python/NumPy (`analytics/data/powerbi/*.csv`) and MySQL 8.0+ Views (`analytics/mysql/04_powerbi_views.sql`). In Power BI Desktop, use only **native visual aggregations** (`Sum`, `Average`, `Count`, `Count (Distinct)`, and **Show value as -> Percent of grand total**).

---

## Step 1: Connect Data in Power BI Desktop

### Option A: Connect Directly to MySQL 8.0+ (Recommended for Interviews)
1. Open **Power BI Desktop** -> **Home** -> **Get Data** -> **Database** -> **MySQL database**.
2. Server: `localhost:3306` | Database: `campusai_analytics`.
3. Select and load the 8 pre-aggregated Views:
   - `vw_exec_kpis`
   - `vw_daily_trends`
   - `vw_pyq_summary`
   - `vw_pyq_repeated_questions`
   - `vw_student_feature_usage`
   - `vw_search_insights`
   - `vw_ai_provider_comparison`
   - `vw_ai_error_breakdown`

### Option B: Connect via Clean CSV Exports (No DB Setup Needed)
1. **Get Data** -> **Text/CSV** -> select all files inside `analytics/data/powerbi/`:
   - `pbi_daily_kpis.csv`, `pbi_ai_model_kpis.csv`
   - `clean_branches.csv`, `clean_subjects.csv`, `clean_students.csv`
   - `clean_pyq_questions.csv`, `clean_student_activity.csv`, `clean_search_logs.csv`, `clean_ai_requests.csv`
2. In **Model view**, verify 1-to-Many (`1:*`) relationships:
   - `clean_branches[branch_id]` -> `clean_subjects[branch_id]`, `clean_students[branch_id]`, `clean_pyq_questions[branch_id]`, `clean_student_activity[branch_id]`
   - `clean_subjects[subject_id]` -> `clean_pyq_questions[subject_id]`, `clean_student_activity[subject_id]`, `clean_search_logs[subject_id]`
   - `clean_students[student_id]` -> `clean_student_activity[student_id]`, `clean_search_logs[student_id]`, `clean_ai_requests[student_id]`

### Step 2: Apply Custom Theme
- **View** -> **Themes dropdown** -> **Browse for themes** -> select `analytics/powerbi/campusai_theme.json`.

---

## Dashboard 1: Executive Overview Dashboard
**Purpose:** High-level snapshot of CampusAI adoption, PYQ coverage, and AI reliability.

| Visual Type | Source Table / View | Fields & Native Aggregation (No DAX) |
| :--- | :--- | :--- |
| **Multi-row Card / KPI Cards (5x)** | `vw_exec_kpis` (or `clean_*`) | `active_students` (Sum / Distinct Count), `total_activity_events`, `total_pyq_records`, `total_ai_requests`, `ai_success_rate_pct` (Average) |
| **Line & Clustered Column Chart** | `vw_daily_trends` / `pbi_daily_kpis.csv` | X-axis: `metric_date`; Column Y: `activity_events` (Sum); Line Y: `ai_requests` (Sum) |
| **Donut Chart** | `vw_student_feature_usage` | Legend: `feature_name`; Values: `activity_id` (Count, Show value as `% of grand total`) |
| **Stacked Bar Chart** | `vw_student_feature_usage` | Y-axis: `branch_name`; X-axis: `activity_id` (Count); Legend: `feature_name` |
| **Data Provenance Card** | `vw_pyq_summary` | Table visual showing `data_origin` (`actual_codebase` vs `synthetic_simulation`) and `Count of pyq_id` |
| **Slicers** | `vw_student_feature_usage` | `branch_name`, `data_origin` |

---

## Dashboard 2: PYQ Analytics Dashboard
**Purpose:** Identify repeated exam questions, high-weightage subjects, topic frequency, and yearly paper trends.

| Visual Type | Source Table / View | Fields & Native Aggregation (No DAX) |
| :--- | :--- | :--- |
| **KPI Cards (3x)** | `vw_pyq_summary` | Count of `pyq_id`, Distinct Count of `subject_name`, Average of `marks` |
| **Clustered Bar Chart** | `vw_pyq_summary` | Y-axis: `subject_name` (Top 10 filter by Count of `pyq_id`); X-axis: Count of `pyq_id`; Legend: `data_origin` |
| **Line Chart** | `vw_pyq_summary` | X-axis: `exam_year` (filter out blanks); Y-axis: Count of `pyq_id` |
| **Horizontal Bar Chart** | `vw_pyq_summary` | Y-axis: `topic`; X-axis: Count of `pyq_id` |
| **Clustered Column Chart** | `vw_pyq_summary` | X-axis: `marks`; Y-axis: Count of `pyq_id`; Legend: `priority_tier` |
| **Table Visual (Repeated PYQs)** | `vw_pyq_repeated_questions` | Columns: `question_text`, `subject_name`, `branch_name`, `repeat_count`, `avg_marks`, `priority_tier`, `data_origin` (sorted desc by `repeat_count`) |
| **Slicers** | `vw_pyq_summary` | `branch_name`, `semester`, `priority_tier`, `data_origin` |

---

## Dashboard 3: Student Engagement Dashboard
**Purpose:** Track active learners, peak study hours, popular subjects, feature adoption, and search gaps.

| Visual Type | Source Table / View | Fields & Native Aggregation (No DAX) |
| :--- | :--- | :--- |
| **KPI Cards (4x)** | `vw_student_feature_usage` & `vw_search_insights` | Distinct Count of `student_id`, Average of `session_duration_min`, Sum of `total_searches`, Sum of `zero_result_searches` |
| **Area Chart (Daily Active Users)** | `vw_daily_trends` / `pbi_daily_kpis.csv` | X-axis: `metric_date`; Y-axis: `dau` (Sum) |
| **Column Chart (Peak Hours)** | `vw_student_feature_usage` | X-axis: `activity_hour`; Y-axis: Count of `activity_id`; Legend: `is_weekend` |
| **Clustered Bar Chart (Popular Subjects)** | `vw_student_feature_usage` | Y-axis: `subject_name` (exclude `General Engineering`); X-axis: Distinct Count of `student_id` & Sum of `session_duration_min` |
| **Funnel / Bar Chart (Feature Usage)** | `vw_student_feature_usage` | Category: `feature_name`; Values: Count of `activity_id` |
| **Table (Top Search Queries & Gaps)** | `vw_search_insights` | Columns: `normalized_query`, `subject_name`, `total_searches`, `zero_result_searches`, `avg_results_count` |
| **Slicers** | `vw_student_feature_usage` | `branch_name`, `academic_year`, `day_of_week`, `feature_name` |

---

## Dashboard 4: AI Usage Dashboard (Groq, OpenAI, Gemini)
**Purpose:** Monitor multi-provider reliability, model performance, latency distribution, and error diagnostics.

| Visual Type | Source Table / View | Fields & Native Aggregation (No DAX) |
| :--- | :--- | :--- |
| **KPI Cards (4x)** | `clean_ai_requests.csv` / `vw_ai_provider_comparison` | Count of `request_id`, Sum of `successful_requests`, Sum of `failed_requests`, Average of `response_time_ms` |
| **Donut Chart (Provider Share)** | `pbi_ai_model_kpis.csv` | Legend: `provider`; Values: `total_requests` (Sum, Show value as `% of grand total`) |
| **Clustered Bar Chart (Model Success %)** | `pbi_ai_model_kpis.csv` | Y-axis: `model_name`; X-axis: `success_rate_pct` (Average) |
| **Clustered Column Chart (Latency Benchmark)** | `pbi_ai_model_kpis.csv` | X-axis: `model_name`; Y-axis: `mean_latency_ms`, `median_latency_ms`, `p95_latency_ms` (all native Average/Sum) |
| **Stacked Bar Chart (Failure Reasons)** | `vw_ai_error_breakdown` | Filter `status = failed`; Y-axis: `error_type`; X-axis: `request_count` (Sum); Legend: `provider` |
| **100% Stacked Column Chart (Latency Tiers)** | `vw_ai_error_breakdown` | X-axis: `provider`; Y-axis: `request_count` (Sum); Legend: `latency_tier` |
| **Slicers** | `vw_ai_error_breakdown` | `provider`, `model_name`, `status`, `latency_tier` |
