-- ============================================================================
-- CampusAI Analytics - Pre-Aggregated Power BI Views (MySQL 8.0+)
-- ============================================================================
-- Designed so Power BI dashboards require ZERO DAX measures or DAX columns.
-- All ratios, rates, and aggregations are computed cleanly in MySQL 8.0+.
-- ============================================================================

USE campusai_analytics;

-- 1. Executive Overview KPIs (Single-row summary card view)
CREATE OR REPLACE VIEW vw_exec_kpis AS
SELECT
    (SELECT COUNT(*) FROM students) AS total_students,
    (SELECT COUNT(DISTINCT student_id) FROM student_activity_logs) AS active_students,
    (SELECT COUNT(*) FROM student_activity_logs) AS total_activity_events,
    (SELECT COUNT(*) FROM pyq_questions) AS total_pyq_records,
    (SELECT COUNT(*) FROM pyq_questions WHERE data_origin = 'actual_codebase') AS actual_codebase_pyqs,
    (SELECT COUNT(*) FROM search_logs) AS total_searches,
    (SELECT COUNT(*) FROM ai_request_logs) AS total_ai_requests,
    (SELECT ROUND(100.0 * SUM(is_success) / COUNT(*), 2) FROM ai_request_logs) AS ai_success_rate_pct,
    (SELECT ROUND(AVG(response_time_ms), 2) FROM ai_request_logs) AS ai_avg_response_ms;

-- 2. Daily Unified Trend View (Executive & Engagement Trends)
CREATE OR REPLACE VIEW vw_daily_trends AS
WITH dates AS (
    SELECT activity_date AS dt FROM student_activity_logs
    UNION
    SELECT request_date AS dt FROM ai_request_logs
    UNION
    SELECT search_date AS dt FROM search_logs
)
SELECT
    d.dt AS metric_date,
    COALESCE(a.dau, 0) AS dau,
    COALESCE(a.activity_events, 0) AS activity_events,
    COALESCE(a.total_study_minutes, 0) AS total_study_minutes,
    COALESCE(s.search_count, 0) AS search_count,
    COALESCE(ai.ai_requests, 0) AS ai_requests,
    COALESCE(ai.ai_success, 0) AS ai_success_count,
    COALESCE(ai.ai_failed, 0) AS ai_failed_count,
    COALESCE(ai.ai_avg_ms, 0) AS ai_avg_response_ms
FROM dates d
LEFT JOIN (
    SELECT
        activity_date,
        COUNT(DISTINCT student_id) AS dau,
        COUNT(*) AS activity_events,
        ROUND(SUM(session_duration_sec) / 60.0, 1) AS total_study_minutes
    FROM student_activity_logs
    GROUP BY activity_date
) a ON d.dt = a.activity_date
LEFT JOIN (
    SELECT search_date, COUNT(*) AS search_count
    FROM search_logs
    GROUP BY search_date
) s ON d.dt = s.search_date
LEFT JOIN (
    SELECT
        request_date,
        COUNT(*) AS ai_requests,
        SUM(is_success) AS ai_success,
        COUNT(*) - SUM(is_success) AS ai_failed,
        ROUND(AVG(response_time_ms), 2) AS ai_avg_ms
    FROM ai_request_logs
    GROUP BY request_date
) ai ON d.dt = ai.request_date
ORDER BY d.dt;

-- 3. PYQ Dashboard: Subject, Branch, Year & Topic Breakdown
CREATE OR REPLACE VIEW vw_pyq_summary AS
SELECT
    p.pyq_id,
    b.branch_id,
    b.branch_name,
    s.academic_year,
    p.semester,
    s.subject_name,
    p.topic,
    p.exam_session,
    p.exam_year,
    p.marks,
    p.question_type,
    p.appearance_count,
    p.is_repeated,
    p.priority_tier,
    p.data_origin
FROM pyq_questions p
JOIN subjects s ON p.subject_id = s.subject_id
JOIN branches b ON p.branch_id = b.branch_id;

-- 4. PYQ Dashboard: Deduplicated Repeated Questions Table
CREATE OR REPLACE VIEW vw_pyq_repeated_questions AS
SELECT
    p.normalized_question,
    MIN(p.question_text) AS question_text,
    b.branch_name,
    s.subject_name,
    p.topic,
    COUNT(*) AS repeat_count,
    ROUND(AVG(p.marks), 1) AS avg_marks,
    MAX(p.priority_tier) AS priority_tier,
    MIN(p.data_origin) AS data_origin
FROM pyq_questions p
JOIN subjects s ON p.subject_id = s.subject_id
JOIN branches b ON p.branch_id = b.branch_id
GROUP BY p.normalized_question, b.branch_name, s.subject_name, p.topic
HAVING COUNT(*) >= 2;

-- 5. Student Engagement Dashboard: Feature & Branch Usage
CREATE OR REPLACE VIEW vw_student_feature_usage AS
SELECT
    a.activity_id,
    a.student_id,
    b.branch_id,
    b.branch_name,
    st.academic_year,
    s.subject_name,
    a.feature_name,
    a.action_type,
    a.session_duration_sec,
    ROUND(a.session_duration_sec / 60.0, 2) AS session_duration_min,
    a.activity_date,
    a.activity_hour,
    a.day_of_week,
    a.is_weekend,
    a.data_origin
FROM student_activity_logs a
JOIN students st ON a.student_id = st.student_id
JOIN branches b ON a.branch_id = b.branch_id
JOIN subjects s ON a.subject_id = s.subject_id;

-- 6. Student Engagement Dashboard: Search Insights
CREATE OR REPLACE VIEW vw_search_insights AS
SELECT
    sl.normalized_query,
    s.subject_name,
    sl.feature_name,
    COUNT(*) AS total_searches,
    SUM(sl.has_results) AS matched_searches,
    COUNT(*) - SUM(sl.has_results) AS zero_result_searches,
    ROUND(AVG(sl.results_count), 1) AS avg_results_count
FROM search_logs sl
JOIN subjects s ON sl.subject_id = s.subject_id
GROUP BY sl.normalized_query, s.subject_name, sl.feature_name;

-- 7. AI Usage Dashboard: Provider & Model Comparison
CREATE OR REPLACE VIEW vw_ai_provider_comparison AS
SELECT
    provider,
    model_name,
    feature_name,
    COUNT(*) AS total_requests,
    SUM(is_success) AS successful_requests,
    COUNT(*) - SUM(is_success) AS failed_requests,
    ROUND(100.0 * SUM(is_success) / COUNT(*), 2) AS success_rate_pct,
    ROUND(AVG(response_time_ms), 2) AS avg_response_ms,
    ROUND(MIN(response_time_ms), 2) AS min_response_ms,
    ROUND(MAX(response_time_ms), 2) AS max_response_ms,
    SUM(is_latency_outlier) AS latency_outlier_count,
    SUM(tokens_used) AS total_tokens
FROM ai_request_logs
GROUP BY provider, model_name, feature_name;

-- 8. AI Usage Dashboard: Failure & Latency Tier Breakdown
CREATE OR REPLACE VIEW vw_ai_error_breakdown AS
SELECT
    provider,
    model_name,
    status,
    error_type,
    latency_tier,
    request_date,
    COUNT(*) AS request_count,
    ROUND(AVG(response_time_ms), 2) AS avg_response_ms
FROM ai_request_logs
GROUP BY provider, model_name, status, error_type, latency_tier, request_date;
