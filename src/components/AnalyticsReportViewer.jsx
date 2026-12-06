import React, { useState, useEffect } from 'react';
import {
    Activity, Database, Cpu, FileText, Users, Search,
    CheckCircle2, AlertTriangle, RefreshCw, ExternalLink, ShieldCheck
} from 'lucide-react';

const POWERBI_URL_KEY = 'campusai_powerbi_embed_url';

const AnalyticsReportViewer = () => {
    const [eda, setEda] = useState(null);
    const [audit, setAudit] = useState(null);
    const [activeSection, setActiveSection] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [powerBiUrl, setPowerBiUrl] = useState(() => localStorage.getItem(POWERBI_URL_KEY) || '');
    const [showEmbed, setShowEmbed] = useState(false);

    const loadReports = async () => {
        setLoading(true);
        setError('');
        try {
            const [edaRes, auditRes] = await Promise.all([
                fetch('/analytics/eda_summary_report.json'),
                fetch('/analytics/cleaning_audit_report.json'),
            ]);
            if (!edaRes.ok || !auditRes.ok) {
                throw new Error('Analytics JSON reports not found. Run python analytics/python/eda_numpy_analysis.py.');
            }
            const [edaJson, auditJson] = await Promise.all([edaRes.json(), auditRes.json()]);
            setEda(edaJson);
            setAudit(auditJson);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReports();
    }, []);

    const savePowerBiUrl = (val) => {
        setPowerBiUrl(val);
        localStorage.setItem(POWERBI_URL_KEY, val);
    };

    if (loading) {
        return (
            <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 text-center text-slate-300">
                Loading Python &amp; NumPy Analytics Report...
            </div>
        );
    }

    if (error || !eda) {
        return (
            <div className="p-8 rounded-3xl bg-red-950/30 border border-red-500/30 text-red-200 space-y-3">
                <div className="flex items-center gap-2 font-bold text-lg">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                    Unable to Load Analytics Report
                </div>
                <p className="text-sm text-red-200/80">{error}</p>
                <code className="block text-xs bg-black/40 p-3 rounded-xl text-cyan-300">
                    python analytics/python/extract_campusai_data.py &amp;&amp; python analytics/python/data_cleaning.py &amp;&amp; python analytics/python/eda_numpy_analysis.py
                </code>
            </div>
        );
    }

    const { pyq_analysis: pyq, student_activity_analysis: stu, ai_usage_analysis: ai } = eda;

    const sections = [
        { id: 'overview', label: 'Executive Overview', icon: Activity },
        { id: 'pyq', label: 'PYQ Analysis', icon: FileText },
        { id: 'students', label: 'Student Activity', icon: Users },
        { id: 'ai', label: 'AI Usage (Groq/OpenAI/Gemini)', icon: Cpu },
        { id: 'powerbi', label: 'Power BI & MySQL', icon: Database },
    ];

    return (
        <div className="space-y-6">
            {/* Header & Provenance Notice */}
            <div className="rounded-3xl p-6 bg-slate-900/70 border border-violet-500/20 shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-black text-white">CampusAI Data Analytics Report</h2>
                        <p className="text-xs text-slate-400 uppercase tracking-wider mt-1">
                            Powered by Python • NumPy • MySQL 8.0+ • Power BI (Zero DAX)
                        </p>
                    </div>
                    <button
                        onClick={loadReports}
                        className="px-4 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/30 text-violet-200 text-xs font-bold flex items-center gap-2 transition"
                    >
                        <RefreshCw className="w-4 h-4" /> Refresh Report
                    </button>
                </div>

                <div className="p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-200 flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                        <span className="font-bold text-white">Data Provenance Guarantee: </span>
                        {eda.data_provenance_note}
                    </div>
                </div>

                {/* Section Tabs */}
                <div className="flex flex-wrap gap-2 pt-2">
                    {sections.map((sec) => (
                        <button
                            key={sec.id}
                            onClick={() => setActiveSection(sec.id)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition ${
                                activeSection === sec.id
                                    ? 'bg-gradient-to-r from-violet-600 to-cyan-600 text-white border-violet-400/50 shadow-lg'
                                    : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:text-white'
                            }`}
                        >
                            <sec.icon className="w-3.5 h-3.5" />
                            {sec.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* 1. Executive Overview */}
            {activeSection === 'overview' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {[
                            { label: 'Actual Codebase PYQs', value: pyq.actual_codebase_records, sub: `${pyq.total_pyq_records} Total PYQs`, color: 'text-violet-400' },
                            { label: 'Active Students', value: stu.active_students, sub: `${stu.activation_rate_pct}% Activation`, color: 'text-cyan-400' },
                            { label: 'Activity Events', value: stu.total_activity_events, sub: `Mean DAU: ${stu.daily_active_users_numpy.mean}`, color: 'text-emerald-400' },
                            { label: 'Total Searches', value: stu.search_activity.total_searches, sub: `${stu.search_activity.zero_result_rate_pct}% Zero-Result`, color: 'text-amber-400' },
                            { label: 'AI Success Rate', value: `${ai.overall_success_rate_pct}%`, sub: `${ai.total_ai_requests} AI Calls`, color: 'text-pink-400' },
                        ].map((card, i) => (
                            <div key={i} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{card.label}</p>
                                <p className={`text-3xl font-black mt-2 ${card.color}`}>{card.value}</p>
                                <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
                            </div>
                        ))}
                    </div>

                    {/* NumPy Correlations & Cleaning Audit */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                            <h3 className="text-lg font-bold text-white">NumPy Statistical Correlations</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between p-3 rounded-xl bg-slate-800/60">
                                    <span className="text-slate-300">Daily Activity vs Searches (Pearson r)</span>
                                    <span className="font-mono font-bold text-cyan-400">{ai.daily_correlations_numpy.activity_vs_searches_pearson_r}</span>
                                </div>
                                <div className="flex justify-between p-3 rounded-xl bg-slate-800/60">
                                    <span className="text-slate-300">Daily Activity vs AI Requests (Pearson r)</span>
                                    <span className="font-mono font-bold text-violet-400">{ai.daily_correlations_numpy.activity_vs_ai_requests_pearson_r}</span>
                                </div>
                                <div className="flex justify-between p-3 rounded-xl bg-slate-800/60">
                                    <span className="text-slate-300">Session Duration Median / P90 (NumPy)</span>
                                    <span className="font-mono font-bold text-emerald-400">
                                        {stu.session_duration_sec_numpy.median_p50}s / {stu.session_duration_sec_numpy.p90}s
                                    </span>
                                </div>
                            </div>
                        </div>

                        {audit && (
                            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                                <h3 className="text-lg font-bold text-white">Python &amp; NumPy Data Cleaning Audit</h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-xs text-left">
                                        <thead>
                                            <tr className="text-slate-400 border-b border-slate-800">
                                                <th className="py-2">Dataset</th>
                                                <th className="py-2">Raw</th>
                                                <th className="py-2">Cleaned</th>
                                                <th className="py-2">Dups Removed</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-800/60 text-slate-300">
                                            {['pyq_questions', 'student_activity', 'search_logs', 'ai_requests'].map((t) => (
                                                <tr key={t}>
                                                    <td className="py-2 font-mono text-violet-300">{t}</td>
                                                    <td className="py-2">{audit.tables[t]?.raw_rows}</td>
                                                    <td className="py-2 font-bold text-emerald-400">{audit.tables[t]?.clean_rows}</td>
                                                    <td className="py-2 text-amber-400">{audit.tables[t]?.duplicates_removed}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* 2. PYQ Analysis */}
            {activeSection === 'pyq' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
                            <p className="text-xs text-slate-400 uppercase font-bold">Total PYQ Rows</p>
                            <p className="text-2xl font-black text-white mt-1">{pyq.total_pyq_records}</p>
                        </div>
                        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
                            <p className="text-xs text-slate-400 uppercase font-bold">Actual Codebase PYQs</p>
                            <p className="text-2xl font-black text-emerald-400 mt-1">{pyq.actual_codebase_records}</p>
                        </div>
                        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
                            <p className="text-xs text-slate-400 uppercase font-bold">Repeated Questions</p>
                            <p className="text-2xl font-black text-violet-400 mt-1">{pyq.repeated_questions_count}</p>
                        </div>
                        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
                            <p className="text-xs text-slate-400 uppercase font-bold">Marks Mean / Median</p>
                            <p className="text-2xl font-black text-cyan-400 mt-1">
                                {pyq.marks_statistics_numpy.mean} / {pyq.marks_statistics_numpy.median_p50}
                            </p>
                        </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                        <h3 className="text-lg font-bold text-white">Top Repeated Questions</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                                <thead>
                                    <tr className="text-slate-400 border-b border-slate-800">
                                        <th className="py-2 pr-3">Count</th>
                                        <th className="py-2 pr-3">Subject</th>
                                        <th className="py-2 pr-3">Question</th>
                                        <th className="py-2 pr-3">Topic</th>
                                        <th className="py-2">Origin</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                                    {pyq.top_15_repeated_questions.map((q, i) => (
                                        <tr key={i}>
                                            <td className="py-2.5 pr-3 font-black text-violet-400">{q.appearance_count}x</td>
                                            <td className="py-2.5 pr-3 font-semibold text-white">{q.subject_name}</td>
                                            <td className="py-2.5 pr-3">{q.question_text}</td>
                                            <td className="py-2.5 pr-3 text-cyan-300">{q.topic}</td>
                                            <td className="py-2.5">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                    q.data_origin === 'actual_codebase'
                                                        ? 'bg-emerald-500/20 text-emerald-300'
                                                        : 'bg-amber-500/20 text-amber-300'
                                                }`}>
                                                    {q.data_origin}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                            <h3 className="text-lg font-bold text-white">Top Subjects by PYQ Count</h3>
                            {pyq.top_10_subjects_by_pyqs.map(([subj, cnt]) => (
                                <div key={subj} className="space-y-1">
                                    <div className="flex justify-between text-xs text-slate-300">
                                        <span>{subj}</span>
                                        <span className="font-bold text-white">{cnt}</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full"
                                            style={{ width: `${Math.min(100, (cnt / pyq.top_10_subjects_by_pyqs[0][1]) * 100)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                            <h3 className="text-lg font-bold text-white">Year-wise Trends &amp; Top Topics</h3>
                            <div className="grid grid-cols-5 gap-2">
                                {pyq.year_wise_trends.map(([yr, cnt]) => (
                                    <div key={yr} className="p-3 rounded-xl bg-slate-800/60 text-center">
                                        <div className="text-xs text-slate-400">{yr}</div>
                                        <div className="text-lg font-black text-cyan-400">{cnt}</div>
                                    </div>
                                ))}
                            </div>
                            <div className="pt-3 space-y-2">
                                {pyq.top_12_topics.slice(0, 6).map(([topic, cnt]) => (
                                    <div key={topic} className="flex justify-between text-xs p-2 rounded-lg bg-slate-800/40 text-slate-300">
                                        <span>{topic}</span>
                                        <span className="font-bold text-violet-300">{cnt} Qs</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 3. Student Activity */}
            {activeSection === 'students' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                        <h3 className="text-lg font-bold text-white">CampusAI Feature Usage</h3>
                        {stu.feature_usage.map(([feat, cnt]) => (
                            <div key={feat} className="space-y-1">
                                <div className="flex justify-between text-xs text-slate-300">
                                    <span>{feat}</span>
                                    <span className="font-bold text-white">{cnt} events</span>
                                </div>
                                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full"
                                        style={{ width: `${Math.min(100, (cnt / stu.feature_usage[0][1]) * 100)}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Search className="w-4 h-4 text-cyan-400" /> Top Search Queries &amp; Popular Subjects
                        </h3>
                        <div className="space-y-2">
                            {stu.search_activity.top_10_queries.slice(0, 6).map(([q, cnt]) => (
                                <div key={q} className="flex justify-between text-xs p-2.5 rounded-xl bg-slate-800/50 text-slate-300">
                                    <span className="font-medium text-white">{q}</span>
                                    <span className="text-cyan-400 font-bold">{cnt} searches</span>
                                </div>
                            ))}
                        </div>
                        <h4 className="text-sm font-bold text-slate-300 pt-2">Top Popular Subjects</h4>
                        <div className="grid grid-cols-2 gap-2">
                            {stu.top_10_popular_subjects.slice(0, 6).map(([subj, cnt]) => (
                                <div key={subj} className="p-2.5 rounded-xl bg-slate-800/40 text-xs">
                                    <div className="font-semibold text-white truncate">{subj}</div>
                                    <div className="text-violet-400 font-bold">{cnt} interactions</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* 4. AI Usage */}
            {activeSection === 'ai' && (
                <div className="space-y-6">
                    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                        <h3 className="text-lg font-bold text-white">Model-wise Usage &amp; NumPy Latency Benchmarks</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                                <thead>
                                    <tr className="text-slate-400 border-b border-slate-800">
                                        <th className="py-2">Provider</th>
                                        <th className="py-2">Model</th>
                                        <th className="py-2">Requests</th>
                                        <th className="py-2">Share %</th>
                                        <th className="py-2">Success %</th>
                                        <th className="py-2">Mean (ms)</th>
                                        <th className="py-2">Median (ms)</th>
                                        <th className="py-2">P95 (ms)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                                    {ai.model_comparison.map((m) => (
                                        <tr key={m.model_name}>
                                            <td className="py-3 font-bold text-white">{m.provider}</td>
                                            <td className="py-3 font-mono text-cyan-300">{m.model_name}</td>
                                            <td className="py-3">{m.total_requests}</td>
                                            <td className="py-3">{m.share_pct}%</td>
                                            <td className="py-3 font-bold text-emerald-400">{m.success_rate_pct}%</td>
                                            <td className="py-3">{m.mean_latency_ms}</td>
                                            <td className="py-3">{m.median_latency_ms}</td>
                                            <td className="py-3 text-amber-400 font-bold">{m.p95_latency_ms}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                        <h3 className="text-lg font-bold text-white">Failed Request Breakdown</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {ai.failure_reasons.map(([err, cnt]) => (
                                <div key={err} className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                                    <div className="text-xs font-mono text-red-300">{err}</div>
                                    <div className="text-2xl font-black text-white mt-1">{cnt}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* 5. Power BI & MySQL */}
            {activeSection === 'powerbi' && (
                <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-5">
                    <div>
                        <h3 className="text-lg font-bold text-white">Power BI Service Web Embed (Optional Live Link)</h3>
                        <p className="text-xs text-slate-400 mt-1">
                            After publishing your 4 Power BI dashboards (built from <code>analytics/mysql/04_powerbi_views.sql</code> or <code>analytics/data/powerbi/*.csv</code>) to Power BI Service, paste your report embed URL below to view it directly inside CampusAI.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <input
                            type="url"
                            value={powerBiUrl}
                            onChange={(e) => savePowerBiUrl(e.target.value)}
                            placeholder="https://app.powerbi.com/reportEmbed?reportId=..."
                            className="flex-1 min-w-[260px] bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                        />
                        <button
                            onClick={() => setShowEmbed((prev) => !prev)}
                            disabled={!powerBiUrl.trim()}
                            className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs font-bold transition"
                        >
                            {showEmbed ? 'Hide Embed' : 'Load Power BI Report'}
                        </button>
                        {powerBiUrl.trim() && (
                            <a
                                href={powerBiUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-cyan-300 text-xs font-bold flex items-center gap-1.5"
                            >
                                Open Tab <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                        )}
                    </div>
                    {showEmbed && powerBiUrl.trim() && (
                        <iframe
                            title="CampusAI Power BI Report"
                            src={powerBiUrl}
                            className="w-full h-[620px] rounded-2xl border border-slate-700 bg-black"
                            allowFullScreen
                        />
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs text-slate-300">
                        <div className="p-4 rounded-xl bg-slate-800/50 space-y-1">
                            <div className="font-bold text-white flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> MySQL 8.0+ Artifacts
                            </div>
                            <p><code>analytics/mysql/01_schema.sql</code> (7 3NF tables)</p>
                            <p><code>analytics/mysql/03_analytical_queries.sql</code> (18 queries)</p>
                            <p><code>analytics/mysql/04_powerbi_views.sql</code> (8 zero-DAX views)</p>
                        </div>
                        <div className="p-4 rounded-xl bg-slate-800/50 space-y-1">
                            <div className="font-bold text-white flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-cyan-400" /> Power BI Artifacts
                            </div>
                            <p><code>analytics/powerbi/POWER_BI_DASHBOARD_GUIDE.md</code></p>
                            <p><code>analytics/powerbi/campusai_theme.json</code></p>
                            <p><code>analytics/data/powerbi/*.csv</code></p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AnalyticsReportViewer;
