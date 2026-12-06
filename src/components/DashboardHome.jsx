import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, TrendingUp, Book, Target, Zap, ChevronRight, Activity, FileQuestion, BookOpen, AlertCircle, Compass, Flame, MessageCircleQuestion, BarChart3 } from 'lucide-react';

const DashboardHome = ({ onTabChange }) => {
    const [tracker, setTracker] = useState({});
    const [studiedQs, setStudiedQs] = useState([]);

    // Load live data from localStorage
    useEffect(() => {
        try {
            const t = JSON.parse(localStorage.getItem('campusai_study_tracker') || '{}');
            setTracker(t);
        } catch { setTracker({}); }
        try {
            const s = JSON.parse(localStorage.getItem('campusai_studied_qs') || '[]');
            setStudiedQs(s);
        } catch { setStudiedQs([]); }
    }, []);

    // Calculate live stats
    const totalAnswers = tracker.answersGenerated || 0;
    const totalQuestions = tracker.questionsViewed || 0;
    const totalDoubts = tracker.doubtsCleared || 0;
    const pyqsSolved = totalAnswers;
    
    // Daily streak
    const dailyLog = tracker.dailyLog || {};
    const today = new Date().toDateString();
    const todayLog = dailyLog[today] || { questions: 0, answers: 0, doubts: 0 };
    const todayTotal = todayLog.questions + todayLog.answers + todayLog.doubts;
    const dailyTarget = 10;
    const dailyPercent = Math.min(100, Math.round((todayTotal / dailyTarget) * 100));
    const remaining = Math.max(0, dailyTarget - todayTotal);

    // Streak calculation
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 30; i++) {
        const key = new Date(d - i * 86400000).toDateString();
        const log = dailyLog[key];
        if (log && (log.questions + log.answers + (log.doubts || 0)) > 0) {
            streak++;
        } else if (i > 0) break;
    }

    // Subject progress from tracker
    const subjects = tracker.subjects || {};
    const subjectList = Object.keys(subjects);
    const subjectCards = subjectList.length > 0 ? subjectList.slice(0, 3).map((name, i) => {
        const s = subjects[name];
        const total = s.totalQuestions || 10;
        const progress = Math.min(100, Math.round(((s.questionsViewed || 0) / total) * 100));
        const colors = ['bg-emerald-500', 'bg-orange-500', 'bg-blue-500'];
        const icons = ['🌳', '∑', '💻'];
        return { name, code: name.slice(0, 6).toUpperCase(), progress, color: colors[i % 3], icon: icons[i % 3] };
    }) : [
        { name: "Data Structures", code: "CSC303", progress: 0, color: "bg-emerald-500", icon: "🌳" },
        { name: "Discrete Math", code: "CSC302", progress: 0, color: "bg-orange-500", icon: "∑" },
        { name: "Digital Logic", code: "CSC304", progress: 0, color: "bg-blue-500", icon: "💻" },
    ];

    // Passing probability estimate
    const passingProb = totalAnswers > 0 ? Math.min(99, 40 + Math.round(totalAnswers * 3.5) + Math.round(studiedQs.length * 2)) : 0;
    
    // Focus suggestions
    const focusSuggestions = ['Trees & Graphs', 'Normalization in DBMS', 'Process Scheduling', 'OSI Model', 'Binary Search Trees', 'Linked Lists'];
    const todaySuggestion = focusSuggestions[new Date().getDay() % focusSuggestions.length];

    // Recent activity from daily log
    const recentActivity = [];
    const sortedDays = Object.keys(dailyLog).sort((a, b) => new Date(b) - new Date(a)).slice(0, 5);
    for (const day of sortedDays) {
        const log = dailyLog[day];
        if (log.answers > 0) recentActivity.push({ title: `Generated ${log.answers} AI Answer${log.answers > 1 ? 's' : ''}`, subject: 'PYQ Explorer', time: day === today ? 'Today' : day.split(' ').slice(0, 3).join(' '), type: 'pyq' });
        if (log.doubts > 0) recentActivity.push({ title: `Cleared ${log.doubts} Doubt${log.doubts > 1 ? 's' : ''}`, subject: 'Doubt Solver', time: day === today ? 'Today' : day.split(' ').slice(0, 3).join(' '), type: 'strategy' });
        if (log.questions > 0 && !log.answers) recentActivity.push({ title: `Viewed ${log.questions} Question${log.questions > 1 ? 's' : ''}`, subject: 'Question Bank', time: day === today ? 'Today' : day.split(' ').slice(0, 3).join(' '), type: 'note' });
    }
    if (recentActivity.length === 0) {
        recentActivity.push(
            { title: "No activity yet", subject: "Start exploring PYQs!", time: "Now", type: "pyq" }
        );
    }

    const navigate = (tab) => {
        if (onTabChange) onTabChange(tab);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Hero Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl p-8 text-white relative overflow-hidden"
                style={{
                    background: 'linear-gradient(135deg, rgba(88, 28, 235, 0.25), rgba(15, 23, 42, 0.8), rgba(6, 182, 212, 0.15))',
                    border: '1px solid rgba(139, 92, 246, 0.2)',
                    boxShadow: '0 0 40px rgba(139, 92, 246, 0.08), 0 20px 60px rgba(0,0,0,0.3)'
                }}
            >
                <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-[120px] -mr-20 -mt-20" style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15), transparent)' }}></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full blur-[100px] -ml-20 -mb-20" style={{ background: 'radial-gradient(circle, rgba(6, 182, 212, 0.1), transparent)' }}></div>
                
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-end gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <h2 className="text-4xl font-extrabold tracking-tight">
                                Status: {streak >= 3 ? 'On Fire 🔥' : totalAnswers > 0 ? 'Surviving 🔥' : 'Getting Started 🚀'}
                            </h2>
                        </div>
                        <p className="text-violet-200/80 max-w-xl text-lg leading-relaxed font-medium">
                            {streak > 0 ? (
                                <>You're on a <strong className="text-white px-2 py-0.5 rounded" style={{ background: 'rgba(139, 92, 246, 0.25)' }}>{streak}-day streak</strong>. You've solved {pyqsSolved} PYQs and cleared {totalDoubts} doubts. Keep pushing.</>
                            ) : (
                                <>Welcome to CampusSurvive AI! Start solving PYQs and clearing doubts to track your progress here.</>
                            )}
                        </p>

                        <div className="mt-8 flex items-center gap-4">
                            <span className="text-sm text-indigo-300 flex items-center gap-2 font-medium">
                                <Zap className="w-4 h-4 text-emerald-400" /> AI suggests focusing on <span className="text-white underline decoration-emerald-500 underline-offset-4">{todaySuggestion}</span> today.
                            </span>
                        </div>
                    </div>

                    <div className="backdrop-blur-md p-5 rounded-2xl w-full md:w-auto min-w-[200px]" style={{
                        background: 'rgba(5, 10, 24, 0.6)',
                        border: '1px solid rgba(139, 92, 246, 0.12)',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
                    }}>
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-sm text-slate-300 font-bold uppercase tracking-wide">Daily Target</span>
                            <span className="text-sm font-black text-cyan-400">{dailyPercent}%</span>
                        </div>
                        <div className="w-full rounded-full h-3 overflow-hidden" style={{ background: 'rgba(139, 92, 246, 0.1)' }}>
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${dailyPercent}%` }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className="h-3 rounded-full"
                                style={{ background: 'linear-gradient(90deg, #7c3aed, #06b6d4)', boxShadow: '0 0 12px rgba(139, 92, 246, 0.4)' }}
                            />
                        </div>
                        <p className="text-xs text-slate-500 mt-3 text-right font-medium">
                            {remaining > 0 ? `${remaining} activities remaining` : '✅ Target complete!'}
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { title: "Streak", value: streak > 0 ? `${streak}🔥` : "0", unit: streak > 0 ? "Days Active" : "Start Today", icon: Flame, color: "text-violet-400", accentHex: '#7c3aed', tab: 'tracker' },
                    { title: "PYQs Solved", value: String(pyqsSolved), unit: `${studiedQs.length} Studied`, icon: FileQuestion, color: "text-cyan-400", accentHex: '#06b6d4', tab: 'pyqs' },
                    { title: "Passing Prob", value: passingProb > 0 ? `${passingProb}%` : "—", unit: passingProb > 0 ? "Based on Prep" : "Solve PYQs", icon: TrendingUp, color: "text-emerald-400", accentHex: '#10b981', tab: 'tracker' },
                    { title: "Doubts", value: String(totalDoubts), unit: "Cleared", icon: MessageCircleQuestion, color: "text-amber-400", accentHex: '#f59e0b', tab: 'doubts' },
                ].map((stat, idx) => (
                    <motion.div
                        key={idx}
                        whileHover={{ y: -5, scale: 1.02 }}
                        onClick={() => navigate(stat.tab)}
                        className="p-6 rounded-2xl relative overflow-hidden group transition-all cursor-pointer"
                        style={{
                            background: 'rgba(15, 23, 42, 0.5)',
                            border: `1px solid ${stat.accentHex}15`,
                            boxShadow: `0 0 20px ${stat.accentHex}08`
                        }}
                    >
                        <div className="absolute top-0 right-0 w-24 h-24 rounded-bl-full group-hover:scale-125 transition-transform opacity-30" style={{ background: `radial-gradient(circle, ${stat.accentHex}20, transparent)` }}></div>
                        <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4`} style={{ background: `${stat.accentHex}15`, border: `1px solid ${stat.accentHex}25` }}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{stat.title}</p>
                            <h4 className="text-3xl font-black text-white flex items-baseline gap-2">
                                {stat.value}
                                <span className="text-xs text-slate-600 pb-1 font-semibold uppercase">{stat.unit}</span>
                            </h4>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Subjects Progress */}
            <div>
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-xl text-white flex items-center gap-2">
                        <Target className="w-5 h-5 text-violet-400" /> Syllabus Survival
                    </h3>
                    <button 
                        onClick={() => navigate('strategy')}
                        className="text-sm font-bold transition-colors uppercase tracking-wide flex items-center gap-1"
                        style={{ color: 'rgba(139, 92, 246, 0.7)' }}
                    >
                        View Strategy <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {subjectCards.map((sub, i) => (
                        <div
                            key={i}
                            onClick={() => navigate('pyqs')}
                            className="p-6 rounded-2xl group cursor-pointer transition-all hover:scale-[1.01]"
                            style={{
                                background: 'rgba(15, 23, 42, 0.5)',
                                border: '1px solid rgba(139, 92, 246, 0.08)',
                            }}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className={`w-12 h-12 rounded-xl ${sub.color} bg-opacity-20 flex items-center justify-center text-2xl shadow-[0_0_15px_rgba(0,0,0,0.5)]`}>
                                    {sub.icon}
                                </div>
                                <div className="bg-slate-800 border border-slate-700 px-2 py-1 rounded text-xs font-bold text-slate-400">
                                    {sub.code}
                                </div>
                            </div>
                            <h4 className="font-bold text-lg text-white mb-2 group-hover:text-violet-300 transition-colors">
                                {sub.name}
                            </h4>
                            <div className="flex items-center gap-2 text-sm text-slate-400 mb-3">
                                <span className="font-semibold">{sub.progress}% Covered</span>
                            </div>
                            <div className="w-full rounded-full h-2 overflow-hidden" style={{ background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.05)' }}>
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${sub.progress}%` }}
                                    transition={{ duration: 1, delay: i * 0.2 }}
                                    className={`${sub.color} h-full rounded-full`}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent AI Activity */}
                <div className="lg:col-span-2 p-8 rounded-3xl" style={{ background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(139, 92, 246, 0.08)' }}>
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="font-bold text-xl text-white flex items-center gap-2">
                            <Activity className="w-5 h-5 text-violet-400" /> AI Log
                        </h3>
                        <button 
                            onClick={() => navigate('tracker')}
                            className="text-xs font-bold hover:text-violet-300 transition-colors uppercase tracking-wide flex items-center gap-1"
                            style={{ color: 'rgba(139, 92, 246, 0.6)' }}
                        >
                            View All <ChevronRight className="w-3 h-3" />
                        </button>
                    </div>
                    <div className="space-y-4">
                        {recentActivity.slice(0, 4).map((item, i) => (
                            <div 
                                key={i} 
                                onClick={() => navigate(item.type === 'pyq' ? 'pyqs' : item.type === 'strategy' ? 'doubts' : 'notes')}
                                className="flex gap-4 items-center group cursor-pointer p-4 rounded-2xl transition-all"
                                style={{ background: 'rgba(139, 92, 246, 0.03)', border: '1px solid rgba(139, 92, 246, 0.05)' }}
                            >
                                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-all" style={{ background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.1)', color: 'rgba(139, 92, 246, 0.5)' }}>
                                    {item.type === 'strategy' ? <MessageCircleQuestion className="w-5 h-5" /> : item.type === 'pyq' ? <FileQuestion className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h5 className="font-bold text-slate-200 group-hover:text-white transition-colors truncate">{item.title}</h5>
                                    <p className="text-sm text-slate-500 font-medium truncate">{item.subject} • {item.time}</p>
                                </div>
                                <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-slate-400 transition-colors" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Actions Panel */}
                <div className="space-y-6">
                    <div className="p-8 rounded-3xl text-white relative overflow-hidden" style={{
                        background: 'linear-gradient(135deg, rgba(234, 88, 12, 0.15), rgba(239, 68, 68, 0.1))',
                        border: '1px solid rgba(234, 88, 12, 0.2)',
                        boxShadow: '0 0 30px rgba(234, 88, 12, 0.08)'
                    }}>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-[30px] -mr-10 -mt-10"></div>
                        <h3 className="font-black text-xl mb-4 flex items-center gap-2">
                            <AlertCircle className="w-6 h-6" /> {totalAnswers < 5 ? 'Get Started' : 'Critical Alert'}
                        </h3>
                        <p className="text-orange-100 text-sm leading-relaxed mb-6 font-medium">
                            {totalAnswers < 5 
                                ? "Jump into PYQs now! Solve at least 5 questions today to build momentum."
                                : "Keep your streak alive! Practice PYQs from your weakest subject today."
                            }
                        </p>
                        <button 
                            onClick={() => navigate('pyqs')}
                            className="w-full py-3.5 px-4 rounded-xl text-sm font-black transition-all hover:scale-105 flex justify-center items-center gap-2"
                            style={{
                                background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                                boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)',
                                border: '1px solid rgba(255,255,255,0.1)'
                            }}
                        >
                            {totalAnswers < 5 ? 'Start PYQs' : 'Solve PYQs Now'} <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="p-6 rounded-3xl space-y-3" style={{ background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(139, 92, 246, 0.08)' }}>
                        <h4 className="font-bold text-slate-300 uppercase tracking-widest text-xs mb-4">Quick Actions</h4>
                        
                        <button 
                            onClick={() => navigate('notes')}
                            className="w-full flex items-center justify-between p-4 rounded-xl transition-colors group"
                            style={{ background: 'rgba(139, 92, 246, 0.04)', border: '1px solid rgba(139, 92, 246, 0.06)' }}
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(6, 182, 212, 0.1)', color: '#06b6d4' }}>
                                    <BookOpen className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <div className="font-bold text-white text-sm">Smart Notes</div>
                                    <div className="text-xs text-slate-400">AI-generated notes</div>
                                </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                        </button>

                        <button 
                            onClick={() => navigate('doubts')}
                            className="w-full flex items-center justify-between p-4 rounded-xl transition-colors group"
                            style={{ background: 'rgba(139, 92, 246, 0.04)', border: '1px solid rgba(139, 92, 246, 0.06)' }}
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
                                    <MessageCircleQuestion className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <div className="font-bold text-white text-sm">Doubt Solver</div>
                                    <div className="text-xs text-slate-400">Ask any doubt</div>
                                </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                        </button>

                        <button 
                            onClick={() => navigate('tracker')}
                            className="w-full flex items-center justify-between p-4 rounded-xl transition-colors group"
                            style={{ background: 'rgba(139, 92, 246, 0.04)', border: '1px solid rgba(139, 92, 246, 0.06)' }}
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                                    <BarChart3 className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <div className="font-bold text-white text-sm">Study Tracker</div>
                                    <div className="text-xs text-slate-400">Track your progress</div>
                                </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardHome;
