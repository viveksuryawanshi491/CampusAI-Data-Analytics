-- ============================================================================
-- CampusAI Data Analytics Module - MySQL 8.0+ Relational Schema (3NF)
-- ============================================================================
-- Creates normalized tables with Primary Keys, Foreign Keys, CHECK constraints,
-- data_origin provenance tracking, and composite analytical indexes.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS campusai_analytics
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campusai_analytics;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS ai_request_logs;
DROP TABLE IF EXISTS search_logs;
DROP TABLE IF EXISTS student_activity_logs;
DROP TABLE IF EXISTS pyq_questions;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS branches;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Dimension: Engineering Branches
CREATE TABLE branches (
    branch_id    VARCHAR(20)  NOT NULL,
    branch_name  VARCHAR(100) NOT NULL,
    data_origin  ENUM('actual_codebase', 'actual_localstorage', 'synthetic_simulation') NOT NULL DEFAULT 'actual_codebase',
    PRIMARY KEY (branch_id)
) ENGINE=InnoDB;

-- 2. Dimension: Academic Subjects
CREATE TABLE subjects (
    subject_id     INT          NOT NULL,
    branch_id      VARCHAR(20)  NOT NULL,
    academic_year  TINYINT      NOT NULL,
    semester       TINYINT      NOT NULL,
    subject_name   VARCHAR(150) NOT NULL,
    data_origin    ENUM('actual_codebase', 'actual_localstorage', 'synthetic_simulation') NOT NULL DEFAULT 'actual_codebase',
    PRIMARY KEY (subject_id),
    UNIQUE KEY uq_branch_subject (branch_id, subject_name),
    CONSTRAINT fk_subjects_branch FOREIGN KEY (branch_id) REFERENCES branches (branch_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_academic_year CHECK (academic_year BETWEEN 1 AND 4),
    CONSTRAINT chk_semester CHECK (semester BETWEEN 1 AND 8)
) ENGINE=InnoDB;

-- 3. Dimension: Students
CREATE TABLE students (
    student_id     VARCHAR(30)  NOT NULL,
    branch_id      VARCHAR(20)  NOT NULL,
    academic_year  TINYINT      NOT NULL,
    semester       TINYINT      NOT NULL,
    signup_date    DATE         NOT NULL,
    auth_mode      VARCHAR(40)  NOT NULL,
    data_origin    ENUM('actual_codebase', 'actual_localstorage', 'synthetic_simulation') NOT NULL DEFAULT 'synthetic_simulation',
    PRIMARY KEY (student_id),
    CONSTRAINT fk_students_branch FOREIGN KEY (branch_id) REFERENCES branches (branch_id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 4. Fact: Previous Year Questions (PYQs)
CREATE TABLE pyq_questions (
    pyq_id               VARCHAR(30)   NOT NULL,
    subject_id           INT           NOT NULL,
    branch_id            VARCHAR(20)   NOT NULL,
    semester             TINYINT       NOT NULL,
    question_text        TEXT          NOT NULL,
    normalized_question  VARCHAR(500)  NOT NULL,
    topic                VARCHAR(120)  NOT NULL,
    exam_session         VARCHAR(50)   NOT NULL,
    exam_year            SMALLINT      NULL,
    marks                TINYINT       NULL,
    question_type        VARCHAR(40)   NOT NULL,
    appearance_count     INT           NOT NULL DEFAULT 1,
    is_repeated          TINYINT(1)    NOT NULL DEFAULT 0,
    priority_tier        VARCHAR(20)   NOT NULL DEFAULT 'Standard',
    source_file          VARCHAR(150)  NOT NULL,
    data_origin          ENUM('actual_codebase', 'actual_localstorage', 'synthetic_simulation') NOT NULL DEFAULT 'actual_codebase',
    PRIMARY KEY (pyq_id),
    CONSTRAINT fk_pyq_subject FOREIGN KEY (subject_id) REFERENCES subjects (subject_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_pyq_branch FOREIGN KEY (branch_id) REFERENCES branches (branch_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_pyq_subject (subject_id),
    INDEX idx_pyq_year (exam_year),
    INDEX idx_pyq_topic (topic),
    INDEX idx_pyq_norm (normalized_question(191))
) ENGINE=InnoDB;

-- 5. Fact: Student Activity Logs
CREATE TABLE student_activity_logs (
    activity_id           VARCHAR(30)  NOT NULL,
    student_id            VARCHAR(30)  NOT NULL,
    branch_id             VARCHAR(20)  NOT NULL,
    subject_id            INT          NOT NULL,
    feature_name          VARCHAR(60)  NOT NULL,
    action_type           VARCHAR(60)  NOT NULL,
    session_duration_sec  INT          NOT NULL,
    event_timestamp       DATETIME     NOT NULL,
    activity_date         DATE         NOT NULL,
    activity_hour         TINYINT      NOT NULL,
    day_of_week           VARCHAR(15)  NOT NULL,
    is_weekend            TINYINT(1)   NOT NULL DEFAULT 0,
    data_origin           ENUM('actual_codebase', 'actual_localstorage', 'synthetic_simulation') NOT NULL DEFAULT 'synthetic_simulation',
    PRIMARY KEY (activity_id),
    CONSTRAINT fk_act_student FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_act_branch FOREIGN KEY (branch_id) REFERENCES branches (branch_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_act_subject FOREIGN KEY (subject_id) REFERENCES subjects (subject_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_act_date (activity_date),
    INDEX idx_act_feature (feature_name),
    INDEX idx_act_student_date (student_id, activity_date)
) ENGINE=InnoDB;

-- 6. Fact: Student Search Logs
CREATE TABLE search_logs (
    search_id         VARCHAR(30)   NOT NULL,
    student_id        VARCHAR(30)   NOT NULL,
    subject_id        INT           NOT NULL,
    feature_name      VARCHAR(60)   NOT NULL,
    search_query      VARCHAR(200)  NOT NULL,
    normalized_query  VARCHAR(200)  NOT NULL,
    results_count     INT           NOT NULL DEFAULT 0,
    has_results       TINYINT(1)    NOT NULL DEFAULT 0,
    searched_at       DATETIME      NOT NULL,
    search_date       DATE          NOT NULL,
    data_origin       ENUM('actual_codebase', 'actual_localstorage', 'synthetic_simulation') NOT NULL DEFAULT 'synthetic_simulation',
    PRIMARY KEY (search_id),
    CONSTRAINT fk_search_student FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_search_subject FOREIGN KEY (subject_id) REFERENCES subjects (subject_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_search_date (search_date),
    INDEX idx_search_query (normalized_query)
) ENGINE=InnoDB;

-- 7. Fact: AI API Request Telemetry Logs (Groq, OpenAI, Gemini)
CREATE TABLE ai_request_logs (
    request_id          VARCHAR(30)    NOT NULL,
    student_id          VARCHAR(30)    NOT NULL,
    feature_name        VARCHAR(60)    NOT NULL,
    provider            VARCHAR(30)    NOT NULL,
    model_name          VARCHAR(80)    NOT NULL,
    status              ENUM('success', 'failed') NOT NULL,
    is_success          TINYINT(1)     NOT NULL,
    error_type          VARCHAR(60)    NOT NULL DEFAULT 'NONE',
    response_time_ms    DECIMAL(10,2)  NOT NULL,
    latency_tier        VARCHAR(30)    NOT NULL,
    z_score_latency     DECIMAL(8,3)   NOT NULL,
    is_latency_outlier  TINYINT(1)     NOT NULL DEFAULT 0,
    tokens_used         INT            NOT NULL DEFAULT 0,
    requested_at        DATETIME       NOT NULL,
    request_date        DATE           NOT NULL,
    data_origin         ENUM('actual_codebase', 'actual_localstorage', 'synthetic_simulation') NOT NULL DEFAULT 'synthetic_simulation',
    PRIMARY KEY (request_id),
    CONSTRAINT fk_ai_student FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT chk_rt_positive CHECK (response_time_ms > 0),
    INDEX idx_ai_provider_model (provider, model_name),
    INDEX idx_ai_date_status (request_date, status)
) ENGINE=InnoDB;
