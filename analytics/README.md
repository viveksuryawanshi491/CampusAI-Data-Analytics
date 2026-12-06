# CampusAI — Data Analytics Module

A standalone, interview-ready academic analytics module built alongside the existing **CampusAI** React + Firebase + Multi-AI web application using **strictly four technologies**:
1. **Python** – Data extraction, cleaning, deduplication, transformations, and pipeline orchestration.
2. **NumPy** – Numerical & statistical calculations (mean, median, std dev, IQR, P25–P99 percentiles, Z-score latency anomaly detection, Pearson correlation).
3. **MySQL 8.0+** – Normalized 3NF schema with PK/FK constraints, 18 analytical queries (JOINs, Subqueries, CTEs, Window Functions), and pre-aggregated Power BI Views.
4. **Power BI** – 4 interactive dashboards built with native aggregations & MySQL Views (**Zero DAX**).

---

## Directory Structure

```text
analytics/
├── .env.example
├── requirements.txt
├── README.md
├── docs/
│   ├── DATA_PROVENANCE.md        # Strict separation of actual vs synthetic data
│   ├── BROWSER_EXPORT_GUIDE.md   # Optional export of real localStorage activity
│   └── INTERVIEW_QA_GUIDE.md     # Data Analyst fresher interview preparation
├── data/
│   ├── raw/                      # Extracted CampusAI raw CSVs
│   ├── cleaned/                  # Cleaned CSVs, audit JSON, NumPy EDA reports
│   └── powerbi/                  # Power BI-ready CSVs (star schema + KPI tables)
├── python/
│   ├── extract_campusai_data.py  # Parses src/data/academicData.js & src/components/PYQs.jsx
│   ├── data_cleaning.py          # Missing-value imputation, deduplication, transformation
│   ├── eda_numpy_analysis.py     # NumPy statistical EDA + Power BI CSV export
│   ├── load_to_mysql.py          # Parameterized MySQL 8.0+ loader
│   └── run_mysql_queries.py      # Executes & verifies all 18 SQL queries
├── mysql/
│   ├── 01_schema.sql             # 3NF DDL (7 tables, PKs, FKs, CHECKs, indexes)
│   ├── 03_analytical_queries.sql # 18 analytical queries (CTEs, Window Functions, Joins)
│   └── 04_powerbi_views.sql      # 8 pre-aggregated Views for Power BI (Zero DAX)
└── powerbi/
    ├── POWER_BI_DASHBOARD_GUIDE.md
    └── campusai_theme.json
```

---

## Quick Start

### 1. Run Python + NumPy Pipeline
```powershell
pip install -r analytics\requirements.txt
python analytics\python\extract_campusai_data.py
python analytics\python\data_cleaning.py
python analytics\python\eda_numpy_analysis.py
```

### 2. Load into MySQL 8.0+ & Run 18 Analytical Queries
```powershell
copy analytics\.env.example analytics\.env
# Edit analytics/.env and set MYSQL_PASSWORD
python analytics\python\load_to_mysql.py
python analytics\python\run_mysql_queries.py
```

### 3. Open in Power BI Desktop
Follow [POWER_BI_DASHBOARD_GUIDE.md](powerbi/POWER_BI_DASHBOARD_GUIDE.md) to connect either to MySQL (`campusai_analytics` views) or directly to `analytics/data/powerbi/*.csv` and apply `campusai_theme.json`.
