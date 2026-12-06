"""
Phase 1: Actual CampusAI Data Extraction & Raw Dataset Builder
-------------------------------------------------------------
1. Parses ACTUAL CampusAI codebase data from:
   - src/data/academicData.js (branches, years, semesters, subjects, embedded PYQs)
   - src/components/PYQs.jsx (subjectMap & hardcoded questions array)
2. Optionally ingests REAL browser localStorage exports from:
   - analytics/data/raw/campusai_localstorage_export.json
3. Generates clearly labeled synthetic simulation records (data_origin='synthetic_simulation')
   for multi-user activity, search queries, and Gemini/Groq/OpenAI request telemetry,
   including realistic raw data quality issues (missing values, duplicates, casing errors,
   and latency outliers) to exercise Phase 2 cleaning & NumPy statistical validation.

Technologies used: Python standard library + NumPy only.
"""

import csv
import json
import os
import re
from datetime import datetime, timedelta
from pathlib import Path
import numpy as np

# Paths
SCRIPT_DIR = Path(__file__).resolve().parent
ANALYTICS_DIR = SCRIPT_DIR.parent
PROJECT_ROOT = ANALYTICS_DIR.parent
RAW_DIR = ANALYTICS_DIR / "data" / "raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)

ACADEMIC_DATA_JS = PROJECT_ROOT / "src" / "data" / "academicData.js"
PYQS_JSX = PROJECT_ROOT / "src" / "components" / "PYQs.jsx"
LOCALSTORAGE_EXPORT = RAW_DIR / "campusai_localstorage_export.json"


def _js_object_to_json(js_text: str) -> str:
    """Convert a simple JS object literal into valid JSON."""
    # Remove single-line comments
    cleaned = re.sub(r"//.*", "", js_text)
    # Quote unquoted keys: e.g. `branches:` -> `"branches":`
    cleaned = re.sub(r'([{\[,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:', r'\1"\2":', cleaned)
    # Remove trailing commas before } or ]
    cleaned = re.sub(r",\s*([}\]])", r"\1", cleaned)
    return cleaned


def extract_academic_data() -> dict:
    """Extract actual branches, subjects, and PYQ questions from src/data/academicData.js."""
    text = ACADEMIC_DATA_JS.read_text(encoding="utf-8")
    match = re.search(r"export\s+const\s+academicData\s*=\s*(\{[\s\S]*\})\s*;?\s*$", text)
    if not match:
        raise ValueError("Could not locate `academicData` object in src/data/academicData.js")
    json_str = _js_object_to_json(match.group(1))
    return json.loads(json_str)


def extract_pyqs_jsx_data() -> tuple[dict, list]:
    """Extract actual `subjectMap` and `questions` array from src/components/PYQs.jsx."""
    text = PYQS_JSX.read_text(encoding="utf-8")

    # Extract subjectMap
    sm_match = re.search(r"const\s+subjectMap\s*=\s*(\{[\s\S]*?\n\})\s*;", text)
    subject_map = {}
    if sm_match:
        sm_raw = sm_match.group(1)
        # Convert single-quoted JS strings to double-quoted JSON strings safely
        sm_json = re.sub(r"'([^']*)'", lambda m: json.dumps(m.group(1)), sm_raw)
        sm_json = re.sub(r",\s*([}\]])", r"\1", sm_json)
        subject_map = json.loads(sm_json)

    # Extract questions array
    q_match = re.search(r"const\s+questions\s*=\s*(\[[\s\S]*?\n\])\s*;", text)
    pyq_list = []
    if q_match:
        q_raw = q_match.group(1)
        q_json = re.sub(r"'([^']*)'", lambda m: json.dumps(m.group(1)), q_raw)
        q_json = re.sub(r'([{\[,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:', r'\1"\2":', q_json)
        q_json = re.sub(r",\s*([}\]])", r"\1", q_json)
        pyq_list = json.loads(q_json)

    return subject_map, pyq_list


def infer_topic(question_text: str, subject_name: str) -> str:
    """Derive a clean topic tag from real question text and subject."""
    q = question_text.lower()
    keyword_topics = [
        (["matrix", "euler", "theorem", "calculus", "differential"], "Engineering Mathematics"),
        (["interference", "schrödinger", "superconductivity", "hall effect", "quantum"], "Quantum & Wave Physics"),
        (["green chemistry", "water", "hardness"], "Applied Chemistry"),
        (["pointer", "c program", "structure"], "C Programming Basics"),
        (["stack", "queue", "quicksort", "binary search tree", "bst", "linked list"], "Data Structures & Trees"),
        (["class", "object", "inheritance", "oop"], "Object Oriented Concepts"),
        (["8086", "8051", "microprocessor", "microcontroller"], "Microprocessor Architecture"),
        (["normalization", "1nf", "2nf", "3nf", "sql", "nosql", "dbms"], "Database Design & SQL"),
        (["process", "thread", "deadlock", "paging", "virtual memory", "os"], "Operating Systems"),
        (["osi", "tcp", "udp", "network", "wireless", "gsm"], "Computer & Wireless Networks"),
        (["dfa", "nfa", "turing", "finite automata"], "Automata & Formal Languages"),
        (["regression", "supervised", "unsupervised", "central limit", "ml"], "Machine Learning & Stats"),
        (["a*", "minimax", "bfs", "dfs", "ai"], "AI Search & Reasoning"),
        (["iaas", "paas", "saas", "aws", "azure", "cloud"], "Cloud Computing"),
        (["list", "tuple", "pandas", "python"], "Python Programming"),
        (["cnn", "backpropagation", "neural", "vanishing gradient", "deep learning"], "Deep Learning"),
        (["tokenization", "bert", "nlp"], "Natural Language Processing"),
        (["kirchhoff", "thevenin", "bjt", "mosfet", "fourier", "pid", "maxwell", "cmos", "rtos"], "Electronics & Control"),
        (["am vs fm", "superheterodyne", "communication"], "Communication Systems"),
        (["transformer", "wheatstone", "induction motor", "transmission", "scr", "circuit breaker", "solar"], "Electrical & Power"),
        (["stress", "strain", "leveling", "limit state", "highway", "water treatment", "pert", "cpm"], "Civil & Structural"),
        (["sfd", "bmd", "thermodynamics", "bernoulli", "conduction", "convection", "sensor", "vapor", "inventory"], "Mechanical & Thermal"),
    ]
    for keywords, topic in keyword_topics:
        if any(kw in q for kw in keywords):
            return topic
    return f"{subject_name} Core"


def write_csv(path: Path, fieldnames: list[str], rows: list[dict]):
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def main():
    rng = np.random.default_rng(42)

    print("=" * 72)
    print("PHASE 1: EXTRACTING ACTUAL CAMPUSAI DATA & BUILDING RAW DATASETS")
    print("=" * 72)

    # 1. Extract real codebase data
    academic = extract_academic_data()
    subject_map, pyq_jsx_questions = extract_pyqs_jsx_data()

    branches = academic["branches"]
    branch_name_by_id = {b["id"]: b["name"] for b in branches}
    branch_id_by_name = {
        "Computer Engineering": "CE",
        "AI/ML": "AIML",
        "AI & Machine Learning": "AIML",
        "First Year (Common)": "Common",
    }

    # Build catalog of ACTUAL subjects from academicData.js + PYQs.jsx subjectMap
    actual_subjects = []
    seen_subject_keys = set()

    for branch_id, years_dict in academic["subjects"].items():
        for yr, sems_dict in years_dict.items():
            for sem, subs_dict in sems_dict.items():
                for subj_name, subj_payload in subs_dict.items():
                    key = (branch_id, int(yr), int(sem), subj_name)
                    if key not in seen_subject_keys:
                        seen_subject_keys.add(key)
                        actual_subjects.append({
                            "branch_id": branch_id,
                            "academic_year": int(yr),
                            "semester": int(sem),
                            "subject_name": subj_name,
                            "data_origin": "actual_codebase",
                        })

    for mu_branch, sems_dict in subject_map.items():
        b_id = branch_id_by_name.get(mu_branch, mu_branch)
        for sem_label, subj_list in sems_dict.items():
            sem_num = int(re.search(r"\d+", sem_label).group())
            yr_num = (sem_num + 1) // 2
            for subj_name in subj_list:
                key = (b_id, yr_num, sem_num, subj_name)
                if key not in seen_subject_keys:
                    seen_subject_keys.add(key)
                    actual_subjects.append({
                        "branch_id": b_id,
                        "academic_year": yr_num,
                        "semester": sem_num,
                        "subject_name": subj_name,
                        "data_origin": "actual_codebase",
                    })

    # Save actual branches & subjects reference CSVs
    write_csv(
        RAW_DIR / "raw_branches.csv",
        ["branch_id", "branch_name", "data_origin"],
        [{"branch_id": b["id"], "branch_name": b["name"], "data_origin": "actual_codebase"} for b in branches],
    )
    write_csv(
        RAW_DIR / "raw_subjects.csv",
        ["branch_id", "academic_year", "semester", "subject_name", "data_origin"],
        actual_subjects,
    )

    # 2. Build raw_pyq_questions.csv (Actual codebase PYQs + clearly tagged simulated historical records)
    raw_pyqs = []
    q_counter = 1

    # 2a. Actual PYQs from academicData.js
    for branch_id, years_dict in academic["subjects"].items():
        for yr, sems_dict in years_dict.items():
            for sem, subs_dict in sems_dict.items():
                for subj_name, payload in subs_dict.items():
                    for q_text in payload.get("questions", []):
                        raw_pyqs.append({
                            "raw_pyq_id": f"PYQ-ACT-{q_counter:04d}",
                            "branch_id": branch_id,
                            "semester": int(sem),
                            "subject_name": subj_name,
                            "question_text": q_text,
                            "topic": infer_topic(q_text, subj_name),
                            "exam_session": "Codebase Syllabus",
                            "exam_year": "",  # missing in codebase -> handled in cleaning
                            "marks": "",      # missing in codebase -> handled in cleaning
                            "question_type": "Concept / Exam",
                            "source_file": "src/data/academicData.js",
                            "data_origin": "actual_codebase",
                        })
                        q_counter += 1

    # 2b. Actual PYQs from src/components/PYQs.jsx
    for item in pyq_jsx_questions:
        b_id = branch_id_by_name.get(item["branch"], item["branch"])
        sem_num = int(re.search(r"\d+", item["semester"]).group())
        # Note: PYQs.jsx item #9 intentionally has lowercase "theoretical Computer Science" in actual code!
        raw_pyqs.append({
            "raw_pyq_id": f"PYQ-JSX-{item['id']:04d}",
            "branch_id": b_id,
            "semester": sem_num,
            "subject_name": item["subject"],
            "question_text": item["q"],
            "topic": infer_topic(item["q"], item["subject"]),
            "exam_session": "PYQ Explorer Bank",
            "exam_year": "",
            "marks": "",
            "question_type": "Theory",
            "source_file": "src/components/PYQs.jsx",
            "data_origin": "actual_codebase",
        })

    actual_pyq_count = len(raw_pyqs)

    # 2c. Clearly labeled synthetic simulation PYQ paper history (2021-2025)
    #     anchored to real subjects & real questions so PYQ trend/repeat analysis is rich
    exam_sessions = [
        ("May 2021", 2021), ("Dec 2021", 2021),
        ("May 2022", 2022), ("Dec 2022", 2022),
        ("May 2023", 2023), ("Dec 2023", 2023),
        ("May 2024", 2024), ("Dec 2024", 2024),
        ("May 2025", 2025),
    ]
    marks_choices = ["2", "5", "10"]
    marks_probs = [0.25, 0.375, 0.375]  # Matches CampusAI PYQs.jsx 2M/5M/10M distribution
    q_types_by_marks = {
        "2": ["Short", "Definition"],
        "5": ["Short Answer", "Numerical", "Diagram"],
        "10": ["Long Answer", "Derivation", "Diagram"],
    }

    # Core recurring question templates tied to actual CampusAI subjects
    subject_question_pool = [
        ("CE", 3, "Data Structures", "Explain QuickSort algorithm with time complexity analysis.", "Data Structures & Trees"),
        ("CE", 3, "Data Structures", "Differentiate between Stack and Queue with applications.", "Data Structures & Trees"),
        ("CE", 3, "Data Structures", "What is a Binary Search Tree? Explain insertion and deletion.", "Data Structures & Trees"),
        ("CE", 4, "Operating Systems", "Explain Virtual Memory and Demand Paging with page fault handling.", "Operating Systems"),
        ("CE", 4, "Operating Systems", "Differentiate between Process and Thread. State Deadlock conditions.", "Operating Systems"),
        ("CE", 4, "Database Management Systems", "Explain Normalization 1NF, 2NF, 3NF and BCNF with examples.", "Database Design & SQL"),
        ("CE", 4, "Database Management Systems", "Compare SQL vs NoSQL databases for modern web apps.", "Database Design & SQL"),
        ("CE", 5, "Computer Networks", "Explain OSI Model 7 layers with neat diagram and protocols.", "Computer & Wireless Networks"),
        ("CE", 5, "Computer Networks", "Differentiate between TCP and UDP headers and reliability.", "Computer & Wireless Networks"),
        ("CE", 5, "Theoretical Computer Science", "Differentiate between DFA and NFA with conversion example.", "Automata & Formal Languages"),
        ("CE", 5, "Artificial Intelligence", "Explain A* Search Algorithm and admissibility of heuristics.", "AI Search & Reasoning"),
        ("CE", 6, "Machine Learning", "Derive Linear Regression cost function and Gradient Descent update.", "Machine Learning & Stats"),
        ("AIML", 3, "Python Programming", "Differentiate between List, Tuple, and Dictionary in Python.", "Python Programming"),
        ("AIML", 5, "Machine Learning", "Compare Supervised vs Unsupervised Learning with algorithms.", "Machine Learning & Stats"),
        ("AIML", 6, "Deep Learning", "Explain CNN Architecture (Convolution, Pooling, FC layers).", "Deep Learning"),
        ("AIML", 6, "Deep Learning", "Explain Vanishing Gradient Problem and ReLU/Residual fixes.", "Deep Learning"),
        ("AIML", 5, "Natural Language Processing", "Explain BERT Architecture and Masked Language Modeling.", "Natural Language Processing"),
        ("IT", 4, "Database Management Systems", "Explain ACID properties and Transaction states in DBMS.", "Database Design & SQL"),
        ("IT", 5, "Operating Systems", "Compare CPU Scheduling algorithms: FCFS, SJF, and Round Robin.", "Operating Systems"),
        ("EXTC", 3, "Network Theory", "State and prove Thevenin's Theorem with numerical example.", "Electronics & Control"),
        ("EXTC", 5, "Analog Communication", "Compare AM vs FM modulation index, bandwidth, and noise.", "Communication Systems"),
        ("Common", 1, "Engineering Physics", "Derive Schrödinger's time-independent wave equation.", "Quantum & Wave Physics"),
        ("Common", 1, "Engineering Mathematics I", "Find Rank of Matrix using Echelon form and Normal form.", "Engineering Mathematics"),
        ("Mechanical", 3, "Fluid Mechanics", "State and derive Bernoulli's Equation with assumptions.", "Mechanical & Thermal"),
        ("Electrical", 3, "Electrical Machines I", "Derive EMF Equation of a Single Phase Transformer.", "Electrical & Power"),
        ("Civil", 3, "Strength of Materials", "Draw Stress Strain Curve for ductile material and mark salient points.", "Civil & Structural"),
    ]

    sim_id = 1
    for b_id, sem_num, subj_name, q_text, topic in subject_question_pool:
        # Simulate 3 to 7 appearances across years so repeat-frequency is meaningful
        appearances = int(rng.integers(3, 8))
        chosen_idx = rng.choice(len(exam_sessions), size=min(appearances, len(exam_sessions)), replace=False)
        for idx in chosen_idx:
            sess_name, yr_val = exam_sessions[int(idx)]
            m = str(rng.choice(marks_choices, p=marks_probs))
            qt = str(rng.choice(q_types_by_marks[m]))
            # Inject occasional messy formatting / missing marks for Phase 2 cleaning demo
            noisy_branch = f" {b_id.lower()} " if rng.random() < 0.06 else b_id
            noisy_marks = "" if rng.random() < 0.05 else m
            raw_pyqs.append({
                "raw_pyq_id": f"PYQ-SIM-{sim_id:04d}",
                "branch_id": noisy_branch,
                "semester": sem_num,
                "subject_name": subj_name,
                "question_text": q_text if rng.random() > 0.05 else f"  {q_text}  ",
                "topic": topic,
                "exam_session": sess_name,
                "exam_year": yr_val,
                "marks": noisy_marks,
                "question_type": qt,
                "source_file": "simulated_mu_exam_history",
                "data_origin": "synthetic_simulation",
            })
            sim_id += 1

    # Add 5 intentional duplicate rows to raw_pyqs to test duplicate detection
    for dup in raw_pyqs[actual_pyq_count:actual_pyq_count + 5]:
        raw_pyqs.append(dict(dup))

    write_csv(
        RAW_DIR / "raw_pyq_questions.csv",
        [
            "raw_pyq_id", "branch_id", "semester", "subject_name", "question_text",
            "topic", "exam_session", "exam_year", "marks", "question_type",
            "source_file", "data_origin",
        ],
        raw_pyqs,
    )

    # 3. Build raw_students.csv (Clearly labeled synthetic cohort across real CampusAI branches)
    branch_ids = [b["id"] for b in branches]
    branch_weights = [0.16, 0.24, 0.18, 0.14, 0.10, 0.07, 0.05, 0.06]
    n_students = 120
    base_date = datetime(2026, 9, 1, 9, 0, 0)

    raw_students = []
    for i in range(1, n_students + 1):
        b_id = str(rng.choice(branch_ids, p=branch_weights))
        yr = 1 if b_id == "Common" else int(rng.choice([2, 3, 4], p=[0.4, 0.35, 0.25]))
        sem = int(yr * 2 - rng.choice([0, 1]))
        signup = base_date + timedelta(days=int(rng.integers(0, 60)))
        raw_students.append({
            "student_id": f"STU-{i:04d}",
            "branch_id": b_id if rng.random() > 0.04 else b_id.lower(),
            "academic_year": yr,
            "semester": sem,
            "signup_date": signup.strftime("%Y-%m-%d"),
            "auth_mode": str(rng.choice(["local_demo", "google_firebase"], p=[0.68, 0.32])),
            "data_origin": "synthetic_simulation",
        })

    # Optional: If real localStorage export exists, add real local user profile
    real_ls_data = None
    if LOCALSTORAGE_EXPORT.exists():
        real_ls_data = json.loads(LOCALSTORAGE_EXPORT.read_text(encoding="utf-8"))
        raw_students.append({
            "student_id": "STU-REAL-0001",
            "branch_id": "CE",
            "academic_year": 2,
            "semester": 3,
            "signup_date": datetime.now().strftime("%Y-%m-%d"),
            "auth_mode": "local_browser_session",
            "data_origin": "actual_localstorage",
        })

    write_csv(
        RAW_DIR / "raw_students.csv",
        ["student_id", "branch_id", "academic_year", "semester", "signup_date", "auth_mode", "data_origin"],
        raw_students,
    )

    # 4. Build raw_student_activity.csv & raw_search_logs.csv
    features = [
        "PYQ Explorer", "Smart Notes", "Doubt Solver",
        "Floating Chat", "Strategy", "Study Tracker", "Emergency Mode"
    ]
    feature_probs = [0.34, 0.20, 0.21, 0.10, 0.06, 0.05, 0.04]
    actions_by_feature = {
        "PYQ Explorer": ["question_viewed", "answer_generated", "roadmap_generated", "subject_analysis"],
        "Smart Notes": ["notes_generated", "diagram_generated", "notes_downloaded"],
        "Doubt Solver": ["doubt_asked", "explain_simple", "example_mode", "exam_points"],
        "Floating Chat": ["quick_chat_sent"],
        "Strategy": ["phase_completed", "plan_selected"],
        "Study Tracker": ["tracker_viewed", "streak_checked"],
        "Emergency Mode": ["survival_plan_started", "rapid_revision_viewed"],
    }

    subject_names_by_branch = {}
    for s in actual_subjects:
        subject_names_by_branch.setdefault(s["branch_id"], []).append(s["subject_name"])

    raw_activity = []
    raw_searches = []
    act_id = 1
    search_id = 1

    search_terms = [
        "OSI Model", "Normalization 1NF 2NF 3NF", "QuickSort", "Deadlock",
        "Backpropagation", "Linear Regression", "A* Algorithm", "TCP vs UDP",
        "8086 Architecture", "Schrödinger equation", "Rank of Matrix", "Thevenin Theorem",
        "CNN Architecture", "BERT", "Binary Search Tree", "Virtual Memory",
        "DFA vs NFA", "Bernoulli Equation", "Transformer EMF", "PID Controller",
    ]

    # 95 days of activity up to 2026-12-05
    start_window = datetime(2026, 9, 2, 0, 0, 0)
    n_events = 1800

    for _ in range(n_events):
        stu = raw_students[int(rng.integers(0, len(raw_students)))]
        stu_branch = stu["branch_id"].strip().upper()
        if stu_branch == "COMMON":
            stu_branch = "Common"
        elif stu_branch == "ELECTRICAL":
            stu_branch = "Electrical"
        elif stu_branch == "CIVIL":
            stu_branch = "Civil"
        elif stu_branch == "MECHANICAL":
            stu_branch = "Mechanical"

        avail_subjs = subject_names_by_branch.get(stu_branch, ["Data Structures", "Operating Systems"])
        subj = str(rng.choice(avail_subjs))
        feat = str(rng.choice(features, p=feature_probs))
        action = str(rng.choice(actions_by_feature[feat]))

        day_offset = int(rng.integers(0, 95))
        # Realistic evening study peak hours (18:00 - 23:59)
        hour_choices = list(range(24))
        hour_weights = np.array([
            0.02, 0.01, 0.01, 0.01, 0.01, 0.02,
            0.03, 0.04, 0.04, 0.05, 0.05, 0.05,
            0.04, 0.04, 0.05, 0.05, 0.06, 0.07,
            0.08, 0.09, 0.09, 0.09, 0.07, 0.03,
        ])
        hour_weights /= hour_weights.sum()
        hr = int(rng.choice(hour_choices, p=hour_weights))
        minute = int(rng.integers(0, 60))
        ts = start_window + timedelta(days=day_offset, hours=hr, minutes=minute)
        duration_sec = int(max(10, rng.normal(185, 95)))

        # Intentional missing subject/duration in ~3% of raw rows for cleaning
        raw_subj = "" if rng.random() < 0.03 else subj
        raw_dur = "" if rng.random() < 0.03 else duration_sec

        raw_activity.append({
            "activity_id": f"ACT-{act_id:05d}",
            "student_id": stu["student_id"],
            "branch_id": stu["branch_id"],
            "feature_name": feat,
            "action_type": action,
            "subject_name": raw_subj,
            "session_duration_sec": raw_dur,
            "event_timestamp": ts.strftime("%Y-%m-%d %H:%M:%S"),
            "data_origin": "synthetic_simulation",
        })
        act_id += 1

        # Search logs triggered from PYQ Explorer & Smart Notes
        if feat in ("PYQ Explorer", "Smart Notes") and rng.random() < 0.45:
            q_term = str(rng.choice(search_terms))
            res_count = int(rng.integers(0, 12))
            raw_searches.append({
                "search_id": f"SRC-{search_id:05d}",
                "student_id": stu["student_id"],
                "feature_name": feat,
                "subject_name": subj,
                "search_query": q_term if rng.random() > 0.05 else f"  {q_term.lower()} ",
                "results_count": res_count,
                "searched_at": ts.strftime("%Y-%m-%d %H:%M:%S"),
                "data_origin": "synthetic_simulation",
            })
            search_id += 1

    # Ingest real localStorage doubt/study events if user exported them
    if real_ls_data:
        for idx, d_item in enumerate(real_ls_data.get("doubt_history", []), start=1):
            ts_ms = d_item.get("timestamp", int(datetime.now().timestamp() * 1000))
            ts_str = datetime.fromtimestamp(ts_ms / 1000.0).strftime("%Y-%m-%d %H:%M:%S")
            raw_activity.append({
                "activity_id": f"ACT-REAL-{idx:04d}",
                "student_id": "STU-REAL-0001",
                "branch_id": "CE",
                "feature_name": "Doubt Solver",
                "action_type": "doubt_asked",
                "subject_name": "General Engineering",
                "session_duration_sec": 120,
                "event_timestamp": ts_str,
                "data_origin": "actual_localstorage",
            })

    # Add 6 intentional duplicates to raw_activity & 4 to raw_searches
    raw_activity.extend([dict(r) for r in raw_activity[:6]])
    raw_searches.extend([dict(r) for r in raw_searches[:4]])

    write_csv(
        RAW_DIR / "raw_student_activity.csv",
        [
            "activity_id", "student_id", "branch_id", "feature_name", "action_type",
            "subject_name", "session_duration_sec", "event_timestamp", "data_origin",
        ],
        raw_activity,
    )
    write_csv(
        RAW_DIR / "raw_search_logs.csv",
        [
            "search_id", "student_id", "feature_name", "subject_name",
            "search_query", "results_count", "searched_at", "data_origin",
        ],
        raw_searches,
    )

    # 5. Build raw_ai_requests.csv (Groq, OpenAI, Gemini telemetry matching CampusAI's actual models)
    providers = [
        ("Groq", "llama-3.3-70b-versatile", 0.56, 620.0, 180.0, 0.94),
        ("OpenAI", "gpt-4o-mini", 0.24, 1450.0, 380.0, 0.91),
        ("Gemini", "gemini-pro", 0.20, 1820.0, 490.0, 0.88),
    ]
    provider_probs = [p[2] for p in providers]
    error_codes = ["RATE_LIMIT_429", "TIMEOUT_504", "INVALID_JSON", "API_QUOTA_EXCEEDED"]

    raw_ai = []
    ai_id = 1
    ai_features = ["PYQ Explorer", "Smart Notes", "Doubt Solver", "Floating Chat"]

    for _ in range(1400):
        p_idx = int(rng.choice(len(providers), p=provider_probs))
        prov, model_name, _, mean_ms, std_ms, success_rate = providers[p_idx]
        stu = raw_students[int(rng.integers(0, len(raw_students)))]
        feat = str(rng.choice(ai_features, p=[0.42, 0.24, 0.22, 0.12]))
        day_offset = int(rng.integers(0, 95))
        ts = start_window + timedelta(days=day_offset, hours=int(rng.integers(0, 24)), minutes=int(rng.integers(0, 60)))

        is_success = rng.random() < success_rate
        status = "success" if is_success else "failed"
        err = "" if is_success else str(rng.choice(error_codes))

        if is_success:
            rt = float(max(180.0, rng.normal(mean_ms, std_ms)))
            # Inject 1.5% realistic latency spikes for NumPy Z-score outlier analysis
            if rng.random() < 0.015:
                rt *= float(rng.uniform(3.2, 5.5))
            tokens = int(max(80, rng.normal(460, 190)))
        else:
            rt = float(max(120.0, rng.normal(mean_ms * 1.4, std_ms)))
            tokens = 0

        # Inject ~2.5% missing/corrupt response times for Phase 2 cleaning demo
        if rng.random() < 0.015:
            rt_str = ""
        elif rng.random() < 0.01:
            rt_str = "-50"  # invalid negative latency -> caught by cleaning
        else:
            rt_str = f"{rt:.2f}"

        raw_ai.append({
            "request_id": f"AI-{ai_id:05d}",
            "student_id": stu["student_id"],
            "feature_name": feat,
            "provider": prov,
            "model_name": model_name,
            "status": status,
            "error_type": err,
            "response_time_ms": rt_str,
            "tokens_used": tokens,
            "requested_at": ts.strftime("%Y-%m-%d %H:%M:%S"),
            "data_origin": "synthetic_simulation",
        })
        ai_id += 1

    # Add 5 intentional duplicate AI logs
    raw_ai.extend([dict(r) for r in raw_ai[:5]])

    write_csv(
        RAW_DIR / "raw_ai_requests.csv",
        [
            "request_id", "student_id", "feature_name", "provider", "model_name",
            "status", "error_type", "response_time_ms", "tokens_used",
            "requested_at", "data_origin",
        ],
        raw_ai,
    )

    print(f"Extracted {len(branches)} actual branches & {len(actual_subjects)} actual subject mappings.")
    print(f"Extracted {actual_pyq_count} ACTUAL PYQ records from academicData.js & PYQs.jsx.")
    print(f"Generated {len(raw_pyqs)} total raw PYQ rows (actual + clearly tagged synthetic_simulation).")
    print(f"Generated {len(raw_students)} raw student rows (localStorage ingested: {bool(real_ls_data)}).")
    print(f"Generated {len(raw_activity)} raw student activity rows & {len(raw_searches)} raw search rows.")
    print(f"Generated {len(raw_ai)} raw AI request rows (Groq / OpenAI / Gemini).")
    print(f"Raw files saved under: {RAW_DIR}")


if __name__ == "__main__":
    main()
