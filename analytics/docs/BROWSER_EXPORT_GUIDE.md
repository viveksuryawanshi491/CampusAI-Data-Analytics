# Exporting Real Browser Activity from CampusAI

CampusAI stores your real usage in browser `localStorage` under four keys:
- `campusai_study_tracker`
- `campusai_studied_qs`
- `campusai_doubt_history`
- `campusai_strategy_progress`

You can export this real data **without modifying any React code**:

1. Open your running CampusAI app in Chrome/Edge (`npm run dev`).
2. Press `F12` -> **Console** tab and paste:

```javascript
(() => {
  const payload = {
    exported_at: new Date().toISOString(),
    study_tracker: JSON.parse(localStorage.getItem('campusai_study_tracker') || '{}'),
    studied_questions: JSON.parse(localStorage.getItem('campusai_studied_qs') || '[]'),
    doubt_history: JSON.parse(localStorage.getItem('campusai_doubt_history') || '[]'),
    strategy_progress: JSON.parse(localStorage.getItem('campusai_strategy_progress') || '{}')
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'campusai_localstorage_export.json';
  a.click();
})();
```

3. Move the downloaded file to:
   `analytics/data/raw/campusai_localstorage_export.json`
4. Re-run `python analytics/python/extract_campusai_data.py` — your real events will be ingested and tagged `data_origin = actual_localstorage`.
