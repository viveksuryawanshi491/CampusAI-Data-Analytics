# CampusAI Exploratory Data Analysis (Python + NumPy)

> **Data Provenance Note:** Actual branches, subjects, and 78 PYQ records were extracted directly from `src/data/academicData.js` and `src/components/PYQs.jsx` (`data_origin = actual_codebase`). Multi-user sessions, search logs, and AI latency logs are clearly labeled `synthetic_simulation` benchmarks.

## 1. PYQ Analysis
- **Total PYQ Records:** 209 (`actual_codebase`: 78, `synthetic_simulation`: 131)
- **Unique Questions:** 104 | **Repeated Questions (2+ papers):** 26
- **Marks Stats (NumPy):** Mean = 6.24, Median = 5.0, Std Dev = 3.17

### Top 5 Most Repeated Questions
- **(7x)** [Data Structures] Differentiate between Stack and Queue with applications. *(synthetic_simulation)*
- **(7x)** [Operating Systems] Compare CPU Scheduling algorithms: FCFS, SJF, and Round Robin. *(synthetic_simulation)*
- **(7x)** [Network Theory] State and prove Thevenin's Theorem with numerical example. *(synthetic_simulation)*
- **(7x)** [Fluid Mechanics] State and derive Bernoulli's Equation with assumptions. *(synthetic_simulation)*
- **(6x)** [Operating Systems] Differentiate between Process and Thread. State Deadlock conditions. *(synthetic_simulation)*

## 2. Student Activity Analysis
- **Registered Students:** 120 | **Active Students:** 120 (100.0%)
- **Total Activity Events:** 1800
- **Daily Active Users (NumPy):** Mean = 17.73, Median = 18.0, P95 = 25.3
- **Session Duration Sec (NumPy):** Mean = 189.48s, Median = 188.0s, P90 = 310.1s
- **Search Activity:** 434 searches, 41 zero-result (9.45%)

## 3. AI Usage Analysis (Groq, OpenAI, Gemini)
- **Total AI Requests:** 1400 | **Success Rate:** 93.07% (1303 success / 97 failed)
- **Daily Correlation (NumPy):** Activity vs AI Requests `r = -0.0477`, Activity vs Searches `r = 0.4899`

| Provider | Model | Requests | Share % | Success % | Mean (ms) | Median (ms) | P95 (ms) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Groq | `llama-3.3-70b-versatile` | 790 | 56.43% | 94.43% | 699.07 | 639.17 | 1036.44 |
| OpenAI | `gpt-4o-mini` | 344 | 24.57% | 90.7% | 1574.56 | 1476.66 | 2268.15 |
| Gemini | `gemini-pro` | 266 | 19.0% | 92.11% | 1865.17 | 1805.03 | 2757.19 |