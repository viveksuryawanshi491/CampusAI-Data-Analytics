-- ============================================================================
-- CampusAI Analytics - 18 Practical Analytical SQL Queries (MySQL 8.0+)
-- ============================================================================
-- Demonstrates: Multi-table JOINs, Aggregations, Subqueries, CTEs, and
-- Window Functions (ROW_NUMBER, DENSE_RANK, LAG, SUM() OVER, AVG() OVER, NTILE).
-- ============================================================================

USE campusai_analytics;

-- ----------------------------------------------------------------------------
-- SECTION A: PYQ ANALYSIS (Queries 1 - 6)
-- ----------------------------------------------------------------------------

-- Q1. Frequently Repeated Questions (2+ appearances) with Branch & Subject
-- Concepts: Multi-table JOIN, GROUP BY, HAVING, GROUP_CONCAT
SELECT
    p.normalized_question,
    MIN(p.question_text) AS sample_question,
    b.branch_name,
    s.subject_name,
    p.topic,
    COUNT(*) AS paper_appearances,
    ROUND(AVG(p.marks), 2) AS avg_marks,
    GROUP_CONCAT(DISTINCT p.exam_session ORDER BY p.exam_year SEPARATOR ', ') AS exam_sessions
FROM pyq_questions p
JOIN subjects s ON p.subject_id = s.subject_id
JOIN branches b ON p.branch_id = b.branch_id
GROUP BY p.normalized_question, b.branch_name, s.subject_name, p.topic
HAVING COUNT(*) >= 2
ORDER BY paper_appearances DESC, avg_marks DESC
LIMIT 15;

-- Q2. Subject-wise PYQ Question Distribution & Marks Breakdown
-- Concepts: LEFT JOIN, Aggregations, Conditional SUM
SELECT
    b.branch_id,
    s.semester,
    s.subject_name,
    COUNT(p.pyq_id) AS total_questions,
    SUM(CASE WHEN p.data_origin = 'actual_codebase' THEN 1 ELSE 0 END) AS actual_codebase_qs,
    SUM(CASE WHEN p.is_repeated = 1 THEN 1 ELSE 0 END) AS repeated_qs,
    ROUND(AVG(p.marks), 2) AS avg_marks,
    COALESCE(SUM(p.marks), 0) AS total_documented_marks
FROM subjects s
JOIN branches b ON s.branch_id = b.branch_id
LEFT JOIN pyq_questions p ON s.subject_id = p.subject_id
GROUP BY b.branch_id, s.semester, s.subject_name
HAVING COUNT(p.pyq_id) > 0
ORDER BY total_questions DESC, b.branch_id, s.semester;

-- Q3. Year-wise PYQ Trends with Year-over-Year (YoY) Change
-- Concepts: CTE + LAG() Window Function
WITH yearly_pyqs AS (
    SELECT
        exam_year,
        COUNT(*) AS question_count,
        SUM(COALESCE(marks, 0)) AS total_marks,
        COUNT(DISTINCT subject_id) AS subjects_covered
    FROM pyq_questions
    WHERE exam_year IS NOT NULL
    GROUP BY exam_year
)
SELECT
    exam_year,
    question_count,
    LAG(question_count) OVER (ORDER BY exam_year) AS prev_year_count,
    question_count - LAG(question_count) OVER (ORDER BY exam_year) AS yoy_delta,
    ROUND(
        100.0 * (question_count - LAG(question_count) OVER (ORDER BY exam_year))
        / NULLIF(LAG(question_count) OVER (ORDER BY exam_year), 0),
        2
    ) AS yoy_growth_pct,
    subjects_covered
FROM yearly_pyqs
ORDER BY exam_year;

-- Q4. Top Topic Frequency Ranked Within Each Branch
-- Concepts: CTE + DENSE_RANK() OVER (PARTITION BY ...)
WITH branch_topic_counts AS (
    SELECT
        b.branch_name,
        p.topic,
        COUNT(*) AS topic_frequency,
        ROUND(AVG(p.marks), 2) AS avg_marks
    FROM pyq_questions p
    JOIN branches b ON p.branch_id = b.branch_id
    GROUP BY b.branch_name, p.topic
)
SELECT
    branch_name,
    topic,
    topic_frequency,
    avg_marks,
    DENSE_RANK() OVER (PARTITION BY branch_name ORDER BY topic_frequency DESC) AS branch_topic_rank
FROM branch_topic_counts
ORDER BY branch_name, branch_topic_rank;

-- Q5. High-Weightage Subjects Whose Average Marks Exceed Overall Dataset Average
-- Concepts: Scalar Subquery in HAVING
SELECT
    s.subject_name,
    b.branch_id,
    COUNT(p.pyq_id) AS rated_questions,
    ROUND(AVG(p.marks), 2) AS subject_avg_marks
FROM pyq_questions p
JOIN subjects s ON p.subject_id = s.subject_id
JOIN branches b ON p.branch_id = b.branch_id
WHERE p.marks IS NOT NULL
GROUP BY s.subject_name, b.branch_id
HAVING AVG(p.marks) > (
    SELECT AVG(marks) FROM pyq_questions WHERE marks IS NOT NULL
)
ORDER BY subject_avg_marks DESC;

-- Q6. Data Provenance Audit Across PYQs (Actual Codebase vs Synthetic Simulation)
-- Concepts: GROUP BY, Window SUM() OVER () for share %
SELECT
    data_origin,
    COUNT(*) AS record_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS share_pct,
    COUNT(DISTINCT subject_id) AS distinct_subjects
FROM pyq_questions
GROUP BY data_origin;


-- ----------------------------------------------------------------------------
-- SECTION B: STUDENT ACTIVITY & SEARCH ANALYSIS (Queries 7 - 12)
-- ----------------------------------------------------------------------------

-- Q7. Daily Active Users (DAU) & 7-Day Rolling Average Activity
-- Concepts: CTE + Rolling Window Frame (ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)
WITH daily_stats AS (
    SELECT
        activity_date,
        COUNT(DISTINCT student_id) AS dau,
        COUNT(*) AS total_events,
        ROUND(SUM(session_duration_sec) / 60.0, 1) AS total_study_minutes
    FROM student_activity_logs
    GROUP BY activity_date
)
SELECT
    activity_date,
    dau,
    total_events,
    total_study_minutes,
    ROUND(AVG(dau) OVER (ORDER BY activity_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS rolling_7d_avg_dau,
    ROUND(AVG(total_events) OVER (ORDER BY activity_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS rolling_7d_avg_events
FROM daily_stats
ORDER BY activity_date;

-- Q8. Most Popular Subjects by Unique Active Students & Total Study Hours
-- Concepts: Multi-table JOIN, COUNT(DISTINCT ...), Aggregations
SELECT
    s.subject_name,
    b.branch_name,
    COUNT(DISTINCT a.student_id) AS unique_students,
    COUNT(a.activity_id) AS total_interactions,
    ROUND(SUM(a.session_duration_sec) / 3600.0, 2) AS total_study_hours,
    ROUND(AVG(a.session_duration_sec), 1) AS avg_session_sec
FROM student_activity_logs a
JOIN subjects s ON a.subject_id = s.subject_id
JOIN branches b ON a.branch_id = b.branch_id
WHERE s.subject_name <> 'General Engineering'
GROUP BY s.subject_name, b.branch_name
ORDER BY total_interactions DESC, unique_students DESC
LIMIT 12;

-- Q9. Feature Usage Share & Engagement Depth Across CampusAI Modules
-- Concepts: CTE + Window SUM() OVER ()
WITH feature_agg AS (
    SELECT
        feature_name,
        COUNT(*) AS total_events,
        COUNT(DISTINCT student_id) AS unique_users,
        ROUND(AVG(session_duration_sec), 1) AS avg_duration_sec
    FROM student_activity_logs
    GROUP BY feature_name
)
SELECT
    feature_name,
    total_events,
    ROUND(100.0 * total_events / SUM(total_events) OVER (), 2) AS usage_share_pct,
    unique_users,
    avg_duration_sec,
    RANK() OVER (ORDER BY total_events DESC) AS popularity_rank
FROM feature_agg
ORDER BY total_events DESC;

-- Q10. Top Search Queries & Zero-Result Content Gaps
-- Concepts: GROUP BY, Conditional Aggregation, HAVING
SELECT
    normalized_query,
    COUNT(*) AS search_count,
    COUNT(DISTINCT student_id) AS unique_searchers,
    SUM(CASE WHEN has_results = 0 THEN 1 ELSE 0 END) AS zero_result_count,
    ROUND(100.0 * SUM(CASE WHEN has_results = 0 THEN 1 ELSE 0 END) / COUNT(*), 2) AS zero_result_pct,
    ROUND(AVG(results_count), 1) AS avg_results_returned
FROM search_logs
GROUP BY normalized_query
HAVING COUNT(*) >= 5
ORDER BY search_count DESC, zero_result_pct DESC;

-- Q11. Top 3 Most Active Students Per Engineering Branch
-- Concepts: CTE + ROW_NUMBER() OVER (PARTITION BY branch_id ...)
WITH student_engagement AS (
    SELECT
        st.branch_id,
        st.student_id,
        st.academic_year,
        COUNT(a.activity_id) AS total_events,
        ROUND(SUM(a.session_duration_sec) / 60.0, 1) AS total_minutes
    FROM students st
    JOIN student_activity_logs a ON st.student_id = a.student_id
    GROUP BY st.branch_id, st.student_id, st.academic_year
),
ranked_students AS (
    SELECT
        *,
        ROW_NUMBER() OVER (PARTITION BY branch_id ORDER BY total_events DESC, total_minutes DESC) AS branch_rank
    FROM student_engagement
)
SELECT
    branch_id,
    branch_rank,
    student_id,
    academic_year,
    total_events,
    total_minutes
FROM ranked_students
WHERE branch_rank <= 3
ORDER BY branch_id, branch_rank;

-- Q12. Peak Study Hours & Weekend vs Weekday Comparison
-- Concepts: CASE expression, GROUP BY, RANK() OVER
SELECT
    activity_hour,
    CASE
        WHEN activity_hour BETWEEN 5 AND 11 THEN 'Morning (05-11)'
        WHEN activity_hour BETWEEN 12 AND 16 THEN 'Afternoon (12-16)'
        WHEN activity_hour BETWEEN 17 AND 21 THEN 'Evening Peak (17-21)'
        ELSE 'Late Night (22-04)'
    END AS time_band,
    SUM(CASE WHEN is_weekend = 0 THEN 1 ELSE 0 END) AS weekday_events,
    SUM(CASE WHEN is_weekend = 1 THEN 1 ELSE 0 END) AS weekend_events,
    COUNT(*) AS total_events,
    RANK() OVER (ORDER BY COUNT(*) DESC) AS hour_rank
FROM student_activity_logs
GROUP BY activity_hour, time_band
ORDER BY activity_hour;


-- ----------------------------------------------------------------------------
-- SECTION C: AI USAGE ANALYSIS - GROQ, OPENAI, GEMINI (Queries 13 - 18)
-- ----------------------------------------------------------------------------

-- Q13. Provider-wise AI Usage, Success/Failure Counts & Response-Time KPIs
-- Concepts: Aggregations, Conditional SUM, Window Share %
SELECT
    provider,
    COUNT(*) AS total_requests,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS traffic_share_pct,
    SUM(is_success) AS successful_requests,
    COUNT(*) - SUM(is_success) AS failed_requests,
    ROUND(100.0 * SUM(is_success) / COUNT(*), 2) AS success_rate_pct,
    ROUND(AVG(response_time_ms), 2) AS avg_response_ms,
    ROUND(MIN(response_time_ms), 2) AS min_response_ms,
    ROUND(MAX(response_time_ms), 2) AS max_response_ms,
    SUM(tokens_used) AS total_tokens
FROM ai_request_logs
GROUP BY provider
ORDER BY total_requests DESC;

-- Q14. Model-wise Comparison with Latency Quartile Distribution
-- Concepts: CTE + NTILE(4) Window Function
WITH model_quartiles AS (
    SELECT
        provider,
        model_name,
        response_time_ms,
        is_success,
        NTILE(4) OVER (PARTITION BY model_name ORDER BY response_time_ms) AS latency_quartile
    FROM ai_request_logs
)
SELECT
    provider,
    model_name,
    COUNT(*) AS total_calls,
    ROUND(AVG(CASE WHEN latency_quartile = 1 THEN response_time_ms END), 2) AS q1_fast_avg_ms,
    ROUND(AVG(CASE WHEN latency_quartile = 2 THEN response_time_ms END), 2) AS q2_avg_ms,
    ROUND(AVG(CASE WHEN latency_quartile = 3 THEN response_time_ms END), 2) AS q3_avg_ms,
    ROUND(AVG(CASE WHEN latency_quartile = 4 THEN response_time_ms END), 2) AS q4_slow_avg_ms,
    ROUND(100.0 * SUM(is_success) / COUNT(*), 2) AS success_rate_pct
FROM model_quartiles
GROUP BY provider, model_name
ORDER BY total_calls DESC;

-- Q15. AI Failure Breakdown by Provider & Error Type
-- Concepts: GROUP BY, Filtering, Percentage within Provider
SELECT
    provider,
    model_name,
    error_type,
    COUNT(*) AS failure_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (PARTITION BY provider), 2) AS pct_of_provider_errors,
    ROUND(AVG(response_time_ms), 2) AS avg_failed_latency_ms
FROM ai_request_logs
WHERE status = 'failed'
GROUP BY provider, model_name, error_type
ORDER BY provider, failure_count DESC;

-- Q16. Latency Anomaly Detection: Requests Exceeding Own Provider Average & Z > 2.5
-- Concepts: Correlated Subquery
SELECT
    a.request_id,
    a.provider,
    a.model_name,
    a.feature_name,
    a.status,
    a.response_time_ms,
    a.z_score_latency,
    a.requested_at
FROM ai_request_logs a
WHERE a.is_latency_outlier = 1
  AND a.response_time_ms > (
      SELECT AVG(b.response_time_ms)
      FROM ai_request_logs b
      WHERE b.provider = a.provider
  )
ORDER BY a.z_score_latency DESC
LIMIT 20;

-- Q17. Cumulative AI Request Growth & Daily Reliability Trend
-- Concepts: CTE + Cumulative SUM() OVER (ORDER BY request_date)
WITH daily_ai AS (
    SELECT
        request_date,
        COUNT(*) AS daily_requests,
        SUM(is_success) AS daily_success,
        ROUND(AVG(response_time_ms), 2) AS daily_avg_ms
    FROM ai_request_logs
    GROUP BY request_date
)
SELECT
    request_date,
    daily_requests,
    daily_success,
    ROUND(100.0 * daily_success / daily_requests, 2) AS daily_success_rate_pct,
    daily_avg_ms,
    SUM(daily_requests) OVER (ORDER BY request_date) AS cumulative_requests
FROM daily_ai
ORDER BY request_date;

-- Q18. Cross-Module Funnel: Students Who Searched PYQs AND Used Multiple AI Providers
-- Concepts: Multi-CTE + JOIN + HAVING COUNT(DISTINCT ...)
WITH searchers AS (
    SELECT student_id, COUNT(*) AS search_events
    FROM search_logs
    GROUP BY student_id
),
multi_ai_users AS (
    SELECT
        student_id,
        COUNT(*) AS ai_calls,
        COUNT(DISTINCT provider) AS providers_used,
        ROUND(AVG(response_time_ms), 2) AS avg_user_ai_latency_ms
    FROM ai_request_logs
    GROUP BY student_id
    HAVING COUNT(DISTINCT provider) >= 2
)
SELECT
    st.student_id,
    b.branch_name,
    st.academic_year,
    sr.search_events,
    ai.ai_calls,
    ai.providers_used,
    ai.avg_user_ai_latency_ms
FROM students st
JOIN branches b ON st.branch_id = b.branch_id
JOIN searchers sr ON st.student_id = sr.student_id
JOIN multi_ai_users ai ON st.student_id = ai.student_id
ORDER BY ai.ai_calls DESC, sr.search_events DESC
LIMIT 20;
