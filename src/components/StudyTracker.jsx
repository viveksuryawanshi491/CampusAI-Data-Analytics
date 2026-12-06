import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BarChart3, Flame, Target, CheckCircle2, TrendingUp,
    BookOpen, MessageCircleQuestion, FileText, Calendar,
    Trophy, Star, Zap, ChevronRight, RefreshCw, Clock,
    Award, Sparkles
} from 'lucide-react';

const TRACKER_KEY = 'campusai_study_tracker';

const getTrackerData = () => {
    try {
        return JSON.parse(localStorage.getItem(TRACKER_KEY) || '{}');
    } catch {
        return {};
    }
};

const calculateStreak = (dailyLog = {}) => {
    const today = new Date();
    let streak = 0;
    let date = new Date(today);

    // Check today first
    const todayStr = date.toDateString();
    if (dailyLog[todayStr]) streak = 1;
    else {
        // Check if yesterday had activity (streak isn't broken until end of today)
        date.setDate(date.getDate() - 1);
        if (!dailyLog[date.toDateString()]) return 0;
    }

    // Walk backwards
    date = new Date(today);
    date.setDate(date.getDate() - 1);

    while (true) {
        const dateStr = date.toDateString();
        if (dailyLog[dateStr]) {
            streak++;
            date.setDate(date.getDate() - 1);
        } else {
            break;
        }
    }

    return streak;
};

const getLast7Days = (dailyLog = {}) => {
    const days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toDateString();
        const data = dailyLog[dateStr] || { doubts: 0, answers: 0, questions: 0 };
        days.push({
            day: date.toLocaleDateString('en-IN', { weekday: 'short' }),
            date: date.getDate(),
            ...data,
            total: (data.doubts || 0) + (data.answers || 0) + (data.questions || 0),
            hasActivity: !!(data.doubts || data.answers || data.questions)
        });
    }
    return days;
};

const StudyTracker = () => {
    const [tracker, setTracker] = useState({});
    const [activeTab, setActiveTab] = useState('overview');
    const [showResetConfirm, setShowResetConfirm] = useState(false);

    useEffect(() => {
        loadTracker();
        // Refresh every 30 seconds to catch updates from other components
        const interval = setInterval(loadTracker, 30000);
        return () => clearInterval(interval);
    }, []);

    const loadTracker = () => {
        const data = getTrackerData();
        setTracker(data);
    };

    const resetTracker = () => {
        localStorage.removeItem(TRACKER_KEY);
        setTracker({});
        setShowResetConfirm(false);
    };

    const dailyLog = tracker.dailyLog || {};
    const streak = calculateStreak(dailyLog);
    const last7Days = getLast7Days(dailyLog);
    const maxActivity = Math.max(...last7Days.map(d => d.total), 1);

    // Aggregate stats
    const totalDoubts = tracker.doubtsCleared || 0;
    const totalAnswers = tracker.answersGenerated || 0;
    const totalQuestions = tracker.questionsViewed || 0;
    const totalSessions = Object.keys(dailyLog).length;

    // Subject tracking
    const subjectProgress = tracker.subjects || {};
    const subjectList = Object.entries(subjectProgress).map(([name, data]) => ({
        name,
        questionsViewed: data.questionsViewed || 0,
        answersGenerated: data.answersGenerated || 0,
        totalQuestions: data.totalQuestions || 10,
        progress: Math.min(100, Math.round(((data.questionsViewed || 0) / (data.totalQuestions || 10)) * 100))
    })).sort((a, b) => b.progress - a.progress);

    // Achievements
    const achievements = [
        { id: 'first_doubt', label: 'First Doubt', desc: 'Asked your first doubt', icon: MessageCircleQuestion, unlocked: totalDoubts >= 1, color: 'violet' },
        { id: 'five_answers', label: 'Knowledge Seeker', desc: 'Generated 5 answers', icon: FileText, unlocked: totalAnswers >= 5, color: 'blue' },
        { id: 'streak_3', label: '3-Day Streak', desc: 'Study 3 days in a row', icon: Flame, unlocked: streak >= 3, color: 'orange' },
        { id: 'streak_7', label: 'Week Warrior', desc: '7-day study streak', icon: Trophy, unlocked: streak >= 7, color: 'amber' },
        { id: 'ten_doubts', label: 'Doubt Destroyer', desc: 'Cleared 10 doubts', icon: Zap, unlocked: totalDoubts >= 10, color: 'emerald' },
        { id: 'twenty_five', label: 'Quarter Century', desc: 'Generated 25 answers', icon: Star, unlocked: totalAnswers >= 25, color: 'purple' },
    ];

    const unlockedCount = achievements.filter(a => a.unlocked).length;

    const statCards = [
        {
            title: "Questions Explored",
            value: totalQuestions,
            icon: FileText,
            color: "blue",
            bgGrad: "from-blue-600/20 to-blue-800/10",
            borderColor: "border-blue-500/20",
            textColor: "text-blue-400"
        },
        {
            title: "Answers Generated",
            value: totalAnswers,
            icon: CheckCircle2,
            color: "emerald",
            bgGrad: "from-emerald-600/20 to-emerald-800/10",
            borderColor: "border-emerald-500/20",
            textColor: "text-emerald-400"
        },
        {
            title: "Doubts Cleared",
            value: totalDoubts,
            icon: MessageCircleQuestion,
            color: "violet",
            bgGrad: "from-violet-600/20 to-violet-800/10",
            borderColor: "border-violet-500/20",
            textColor: "text-violet-400"
        },
        {
            title: "Daily Streak",
            value: `${streak}🔥`,
            icon: Flame,
            color: "orange",
            bgGrad: "from-orange-600/20 to-orange-800/10",
            borderColor: "border-orange-500/20",
            textColor: "text-orange-400"
        }
    ];

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl shadow-cyan-900/10">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-cyan-500/10 p-2.5 rounded-xl border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
                            <BarChart3 className="w-6 h-6 text-cyan-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-extrabold text-white">Smart Study Tracker</h2>
                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Track Progress • Build Streaks • Stay Consistent</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={loadTracker}
                            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl border border-slate-700 transition-all"
                            title="Refresh data"
                        >
                            <RefreshCw className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setShowResetConfirm(true)}
                            className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-xs font-bold transition-all"
                        >
                            Reset
                        </button>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex items-center gap-2 mt-5 pt-4 border-t border-slate-800/50">
                    {[
                        { id: 'overview', label: 'Overview', icon: TrendingUp },
                        { id: 'subjects', label: 'Subjects', icon: BookOpen },
                        { id: 'achievements', label: 'Achievements', icon: Trophy }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest border transition-all flex items-center gap-2 ${
                                activeTab === tab.id
                                    ? 'bg-cyan-600 text-white border-cyan-500 shadow-lg shadow-cyan-900/30'
                                    : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:border-slate-600 hover:text-slate-300'
                            }`}
                        >
                            <tab.icon className="w-3.5 h-3.5" />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Reset Confirmation Modal */}
            <AnimatePresence>
                {showResetConfirm && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={() => setShowResetConfirm(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                            className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
                            onClick={e => e.stopPropagation()}
                        >
                            <h3 className="text-lg font-bold text-white mb-2">Reset All Progress?</h3>
                            <p className="text-sm text-slate-400 mb-6">This will clear all your study tracking data, streaks, and achievements. This action cannot be undone.</p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowResetConfirm(false)}
                                    className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl border border-slate-700 text-sm font-semibold transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={resetTracker}
                                    className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-red-900/30"
                                >
                                    Reset All
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* Stat Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {statCards.map((stat, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                whileHover={{ y: -4, scale: 1.02 }}
                                className={`bg-gradient-to-br ${stat.bgGrad} p-5 rounded-2xl border ${stat.borderColor} shadow-lg relative overflow-hidden group transition-all`}
                            >
                                <div className={`absolute top-0 right-0 w-20 h-20 bg-${stat.color}-500/10 rounded-bl-full group-hover:scale-110 transition-transform opacity-50`}></div>
                                <div className={`${stat.textColor} mb-3`}>
                                    <stat.icon className="w-6 h-6" />
                                </div>
                                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">{stat.title}</p>
                                <h4 className="text-3xl font-black text-white">{stat.value}</h4>
                            </motion.div>
                        ))}
                    </div>

                    {/* Weekly Activity Chart */}
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-lg">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-cyan-500" />
                                Last 7 Days Activity
                            </h3>
                            <div className="flex items-center gap-3 text-xs text-slate-400">
                                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-violet-500"></span>Doubts</span>
                                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500"></span>Answers</span>
                                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>Questions</span>
                            </div>
                        </div>

                        <div className="flex items-end justify-between gap-2 h-40">
                            {last7Days.map((day, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                                    <div className="w-full flex flex-col items-center justify-end h-28 gap-0.5">
                                        {day.total > 0 ? (
                                            <>
                                                {day.doubts > 0 && (
                                                    <motion.div
                                                        initial={{ height: 0 }}
                                                        animate={{ height: `${(day.doubts / maxActivity) * 100}%` }}
                                                        transition={{ delay: i * 0.1, duration: 0.5 }}
                                                        className="w-full max-w-[32px] bg-gradient-to-t from-violet-600 to-violet-500 rounded-t-md min-h-[4px]"
                                                        title={`${day.doubts} doubts`}
                                                    />
                                                )}
                                                {day.answers > 0 && (
                                                    <motion.div
                                                        initial={{ height: 0 }}
                                                        animate={{ height: `${(day.answers / maxActivity) * 100}%` }}
                                                        transition={{ delay: i * 0.1 + 0.1, duration: 0.5 }}
                                                        className="w-full max-w-[32px] bg-gradient-to-t from-blue-600 to-blue-500 rounded-t-md min-h-[4px]"
                                                        title={`${day.answers} answers`}
                                                    />
                                                )}
                                                {day.questions > 0 && (
                                                    <motion.div
                                                        initial={{ height: 0 }}
                                                        animate={{ height: `${(day.questions / maxActivity) * 100}%` }}
                                                        transition={{ delay: i * 0.1 + 0.2, duration: 0.5 }}
                                                        className="w-full max-w-[32px] bg-gradient-to-t from-emerald-600 to-emerald-500 rounded-t-md min-h-[4px]"
                                                        title={`${day.questions} questions`}
                                                    />
                                                )}
                                            </>
                                        ) : (
                                            <div className="w-full max-w-[32px] h-1 bg-slate-800 rounded-full" />
                                        )}
                                    </div>
                                    <div className="text-center">
                                        <p className={`text-[10px] font-bold ${day.hasActivity ? 'text-cyan-400' : 'text-slate-600'}`}>{day.day}</p>
                                        <p className="text-[9px] text-slate-500">{day.date}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Streak & Motivation */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Streak Card */}
                        <div className="bg-gradient-to-br from-orange-900/30 via-amber-900/20 to-red-900/20 border border-orange-500/20 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-[40px] -mr-10 -mt-10"></div>
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="bg-orange-500/20 p-3 rounded-xl border border-orange-500/30">
                                        <Flame className="w-8 h-8 text-orange-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-white">{streak} Day Streak</h3>
                                        <p className="text-xs text-orange-300/80">
                                            {streak === 0 ? "Start studying to begin your streak!" :
                                             streak < 3 ? "Keep going! Build consistency." :
                                             streak < 7 ? "Great momentum! Don't break the chain!" :
                                             "🏆 Incredible discipline! You're on fire!"}
                                        </p>
                                    </div>
                                </div>

                                {/* Streak dots */}
                                <div className="flex items-center gap-1.5 mt-4">
                                    {last7Days.map((day, i) => (
                                        <div
                                            key={i}
                                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                                                day.hasActivity
                                                    ? 'bg-orange-500 text-white shadow-[0_0_10px_rgba(249,115,22,0.4)]'
                                                    : 'bg-slate-800 text-slate-600 border border-slate-700'
                                            }`}
                                            title={`${day.day} ${day.date}`}
                                        >
                                            {day.hasActivity ? '🔥' : day.date}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Study Summary */}
                        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-lg">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-cyan-500" />
                                Study Summary
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-400">Total Study Sessions</span>
                                    <span className="text-sm font-bold text-white">{totalSessions} days</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-400">Avg. Questions/Day</span>
                                    <span className="text-sm font-bold text-white">
                                        {totalSessions > 0 ? Math.round((totalQuestions + totalAnswers) / totalSessions) : 0}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-400">Best Streak</span>
                                    <span className="text-sm font-bold text-orange-400">{streak} days 🔥</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-400">Achievements Unlocked</span>
                                    <span className="text-sm font-bold text-amber-400">{unlockedCount}/{achievements.length} ⭐</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Subjects Tab */}
            {activeTab === 'subjects' && (
                <div className="space-y-6">
                    {subjectList.length === 0 ? (
                        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center">
                            <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-cyan-500/20">
                                <BookOpen className="w-10 h-10 text-cyan-500/50" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-400 mb-2">No Subject Data Yet</h3>
                            <p className="text-sm text-slate-500 max-w-sm mx-auto">
                                Start using the PYQ Explorer or Doubt Solver — your subject-wise progress will automatically appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {subjectList.map((sub, idx) => (
                                <motion.div
                                    key={sub.name}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-lg hover:border-slate-700 transition-all group"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div>
                                            <h4 className="text-base font-bold text-white group-hover:text-cyan-400 transition-colors">{sub.name}</h4>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {sub.questionsViewed} questions viewed • {sub.answersGenerated} answers
                                            </p>
                                        </div>
                                        <div className={`text-sm font-black px-2.5 py-1 rounded-lg ${
                                            sub.progress >= 80 ? 'bg-emerald-500/20 text-emerald-400' :
                                            sub.progress >= 50 ? 'bg-amber-500/20 text-amber-400' :
                                            'bg-red-500/20 text-red-400'
                                        }`}>
                                            {sub.progress}%
                                        </div>
                                    </div>

                                    <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden border border-slate-700/50">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${sub.progress}%` }}
                                            transition={{ duration: 1, delay: idx * 0.15 }}
                                            className={`h-full rounded-full ${
                                                sub.progress >= 80 ? 'bg-gradient-to-r from-emerald-600 to-emerald-400' :
                                                sub.progress >= 50 ? 'bg-gradient-to-r from-amber-600 to-amber-400' :
                                                'bg-gradient-to-r from-red-600 to-red-400'
                                            }`}
                                        />
                                    </div>

                                    <p className="text-[11px] text-slate-400 mt-2">
                                        {sub.progress >= 80 ? '✅ Great coverage! Focus on revision.' :
                                         sub.progress >= 50 ? '📖 Good progress. Cover remaining topics.' :
                                         '⚠️ Needs attention. Start with important questions.'}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Achievements Tab */}
            {activeTab === 'achievements' && (
                <div className="space-y-6">
                    <div className="bg-gradient-to-r from-amber-900/20 to-purple-900/20 border border-amber-500/20 rounded-3xl p-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-amber-500/20 p-3 rounded-xl border border-amber-500/30">
                                <Award className="w-8 h-8 text-amber-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-white">{unlockedCount} / {achievements.length} Unlocked</h3>
                                <p className="text-xs text-amber-300/70">Keep studying to unlock more achievements!</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {achievements.map((ach, idx) => (
                            <motion.div
                                key={ach.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.08 }}
                                className={`relative p-5 rounded-2xl border transition-all ${
                                    ach.unlocked
                                        ? `bg-${ach.color}-500/10 border-${ach.color}-500/30 shadow-[0_0_20px_rgba(0,0,0,0.3)]`
                                        : 'bg-slate-900/40 border-slate-800 opacity-60'
                                }`}
                            >
                                {ach.unlocked && (
                                    <div className="absolute top-3 right-3">
                                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                    </div>
                                )}
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                                    ach.unlocked ? `bg-${ach.color}-500/20` : 'bg-slate-800'
                                }`}>
                                    <ach.icon className={`w-6 h-6 ${ach.unlocked ? `text-${ach.color}-400` : 'text-slate-600'}`} />
                                </div>
                                <h4 className={`text-sm font-bold mb-1 ${ach.unlocked ? 'text-white' : 'text-slate-500'}`}>{ach.label}</h4>
                                <p className={`text-xs ${ach.unlocked ? 'text-slate-400' : 'text-slate-600'}`}>{ach.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudyTracker;
