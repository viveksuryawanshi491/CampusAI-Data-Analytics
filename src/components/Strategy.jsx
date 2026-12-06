import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Calendar, Clock, Play, Map, Target, CheckCircle2, ChevronRight, Zap, RotateCcw, Trophy, Flame, BookOpen } from 'lucide-react';

const STRATEGY_KEY = 'campusai_strategy_progress';

const Strategy = () => {
    const [duration, setDuration] = useState('7');
    const [subject, setSubject] = useState('ds');
    const [completedPhases, setCompletedPhases] = useState({});
    const [activePhase, setActivePhase] = useState(null);
    const [showConfetti, setShowConfetti] = useState(false);

    // Load saved progress
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(STRATEGY_KEY) || '{}');
            setCompletedPhases(saved);
        } catch { setCompletedPhases({}); }
    }, []);

    const saveProgress = (updated) => {
        setCompletedPhases(updated);
        localStorage.setItem(STRATEGY_KEY, JSON.stringify(updated));
    };

    const plans = {
        '7': [
            { day: 'Day 1-2', title: 'Conceptual Foundation', desc: 'Read high-weightage topics (Unit 1 & 3). Clear doubts using AI Explainer.', icon: Compass, tip: 'Focus on understanding, not memorizing. Use the Doubt Solver for quick clarity.' },
            { day: 'Day 3-4', title: 'PYQ Deep Dive', desc: 'Solve past 3 years papers. Note down frequently asked questions.', icon: Map, tip: 'Use PYQ Explorer to generate question banks. Mark repeated patterns.' },
            { day: 'Day 5', title: 'Formula & Diagram Mastery', desc: 'Draw diagrams 3 times each. Write all formulas without looking.', icon: Target, tip: 'Diagrams alone can score 30-40% marks. Practice on blank paper.' },
            { day: 'Day 6-7', title: 'Mock Tests & Final Revision', desc: 'Give 1 timed mock test. Revise only Smart Notes.', icon: Clock, tip: 'Simulate real exam conditions. Time yourself strictly.' }
        ],
        '3': [
            { day: 'Day 1', title: 'PYQ Filtering', desc: 'Analyze past 5 years papers. Extract top 20 questions.', icon: Compass, tip: 'Use the AI Question Bank to find most repeated questions fast.' },
            { day: 'Day 2', title: 'Rote Learning Phase', desc: 'Learn the answers to the top 20 questions. Ignore complex theory.', icon: Target, tip: 'Focus on definitions, key points, and bullet-style answers.' },
            { day: 'Day 3', title: 'Speed Run Revision', desc: 'Read Smart Notes cheat sheets. Practice diagrams.', icon: Clock, tip: 'Revise formulas and diagrams only. Skip anything that confuses you.' }
        ],
        '1': [
            { day: '0-4 Hours', title: 'Panic Assessment', desc: 'Scan through 10 most repeated questions. Get basic understanding.', icon: Compass, tip: 'Don\'t try to learn everything. Pick the easiest 10 questions.' },
            { day: '5-9 Hours', title: 'Diagrams & Definitions', desc: 'Focus strictly on headers, definitions, and diagrams to score partial marks.', icon: Target, tip: 'Even 1-line answers with a diagram can score 3-4 marks.' },
            { day: '10-12 Hours', title: 'Skim Papers', desc: 'Look at past paper answers. Do not touch any unseen topic now.', icon: Clock, tip: 'Sleep at least 4-5 hours before the exam. Rest > cramming.' }
        ]
    };

    const getPhaseKey = (durationVal, idx) => `${subject}_${durationVal}_${idx}`;

    const togglePhase = (idx) => {
        const key = getPhaseKey(duration, idx);
        const updated = { ...completedPhases };

        if (updated[key]) {
            delete updated[key];
            setActivePhase(null);
        } else {
            updated[key] = { completedAt: Date.now() };
            setActivePhase(idx);

            // Check if all phases are complete
            const allDone = plans[duration].every((_, i) => {
                const k = getPhaseKey(duration, i);
                return i === idx || updated[k];
            });
            if (allDone) {
                setShowConfetti(true);
                setTimeout(() => setShowConfetti(false), 3000);
            }
        }
        saveProgress(updated);
    };

    const isPhaseComplete = (idx) => !!completedPhases[getPhaseKey(duration, idx)];

    const completedCount = plans[duration].filter((_, i) => isPhaseComplete(i)).length;
    const totalCount = plans[duration].length;
    const progressPercent = Math.round((completedCount / totalCount) * 100);

    const resetProgress = () => {
        const updated = { ...completedPhases };
        plans[duration].forEach((_, i) => {
            delete updated[getPhaseKey(duration, i)];
        });
        saveProgress(updated);
        setActivePhase(null);
    };

    const subjectNames = { ds: 'Data Structures', math: 'Discrete Mathematics', dl: 'Digital Logic' };

    return (
        <div className="max-w-4xl mx-auto p-4 space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-lg relative overflow-hidden">
                <div className="absolute bottom-[-50%] right-[-10%] w-[50%] h-[150%] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />
                <div className="z-10">
                    <h1 className="text-3xl font-extrabold text-white flex items-center gap-3 mb-2">
                        <Compass className="w-8 h-8 text-emerald-500" />
                        AI Study Strategy
                    </h1>
                    <p className="text-slate-400">Survival plans tailored for average students. No "study 16 hours a day" BS.</p>
                </div>
            </div>

            {/* Controls */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl">
                <div className="flex flex-col md:flex-row gap-6 mb-8 border-b border-slate-800 pb-8">
                    <div className="flex-1">
                        <label className="block text-sm font-semibold text-slate-400 mb-2">Select Subject</label>
                        <select
                            className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-shadow appearance-none cursor-pointer"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        >
                            <option value="ds">Data Structures</option>
                            <option value="math">Discrete Mathematics</option>
                            <option value="dl">Digital Logic</option>
                        </select>
                    </div>

                    <div className="flex-1">
                        <label className="block text-sm font-semibold text-slate-400 mb-2">Time Remaining</label>
                        <div className="grid grid-cols-3 gap-2">
                            {['7', '3', '1'].map((d) => (
                                <button
                                    key={d}
                                    onClick={() => setDuration(d)}
                                    className={`py-3 px-4 rounded-xl font-bold transition-all ${duration === d
                                        ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white border border-slate-700'}`}
                                >
                                    {d} {d === '1' ? 'Day' : 'Days'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-8 bg-slate-800/50 p-5 rounded-2xl border border-slate-700/50">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Trophy className={`w-5 h-5 ${progressPercent === 100 ? 'text-amber-400' : 'text-slate-500'}`} />
                            <span className="text-sm font-bold text-white">
                                {subjectNames[subject]} — {duration} Day Plan
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={`text-sm font-black ${progressPercent === 100 ? 'text-emerald-400' : 'text-slate-400'}`}>
                                {completedCount}/{totalCount} Phases
                            </span>
                            {completedCount > 0 && (
                                <button
                                    onClick={resetProgress}
                                    className="text-xs text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 bg-red-500/10 px-2 py-1 rounded-lg border border-red-500/20"
                                    title="Reset progress for this plan"
                                >
                                    <RotateCcw className="w-3 h-3" /> Reset
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className={`h-full rounded-full ${progressPercent === 100
                                ? 'bg-gradient-to-r from-emerald-500 to-amber-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                                : 'bg-gradient-to-r from-emerald-600 to-emerald-400'}`}
                        />
                    </div>
                    {progressPercent === 100 && (
                        <p className="text-xs text-emerald-400 mt-2 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> All phases complete! You're ready for the exam 🎉
                        </p>
                    )}
                </div>

                {/* Plan Title */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-blue-500" />
                        Your Smart Action Plan
                    </h2>
                    <div className="text-xs text-slate-500 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 font-bold">
                        {progressPercent}% DONE
                    </div>
                </div>

                {/* Timeline Phases */}
                <div className="relative border-l-2 border-slate-700 ml-4 space-y-6">
                    {plans[duration].map((plan, idx) => {
                        const done = isPhaseComplete(idx);
                        const expanded = activePhase === idx;
                        const Icon = plan.icon;

                        return (
                            <motion.div
                                key={`${duration}-${subject}-${idx}`}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: idx * 0.1 }}
                                className="relative pl-8 md:pl-10 group"
                            >
                                {/* Timeline Dot */}
                                <div className={`absolute w-7 h-7 rounded-full -left-[15px] top-5 flex items-center justify-center transition-all duration-300 ${
                                    done
                                        ? 'bg-emerald-500 border-4 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                                        : 'bg-slate-900 border-4 border-slate-600 group-hover:border-emerald-500 group-hover:shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                                }`}>
                                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                                </div>

                                <div className={`border rounded-2xl transition-all duration-300 overflow-hidden ${
                                    done
                                        ? 'bg-emerald-900/10 border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.08)]'
                                        : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/70 hover:border-slate-600'
                                }`}>
                                    {/* Phase Header */}
                                    <div className="p-5 md:p-6">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-lg ${done ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700/50 text-slate-400'}`}>
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h3 className={`font-bold uppercase tracking-wide text-sm ${done ? 'text-emerald-400' : 'text-slate-400'}`}>
                                                        {plan.day}
                                                    </h3>
                                                </div>
                                            </div>
                                            {done && (
                                                <span className="text-[10px] font-black uppercase tracking-widest bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/30 flex items-center gap-1 w-fit">
                                                    <CheckCircle2 className="w-3 h-3" /> Completed
                                                </span>
                                            )}
                                        </div>

                                        <h4 className={`text-lg md:text-xl font-bold mb-2 ${done ? 'text-emerald-300' : 'text-white'}`}>
                                            {plan.title}
                                        </h4>
                                        <p className="text-slate-400 leading-relaxed text-sm">{plan.desc}</p>

                                        {/* Action Buttons */}
                                        <div className="flex flex-wrap items-center gap-2 mt-4">
                                            <button
                                                onClick={() => togglePhase(idx)}
                                                className={`flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border transition-all ${
                                                    done
                                                        ? 'text-amber-400 bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/20'
                                                        : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20 shadow-lg shadow-emerald-900/10'
                                                }`}
                                            >
                                                {done ? (
                                                    <><RotateCcw className="w-4 h-4" /> Undo</>
                                                ) : (
                                                    <><Play className="w-4 h-4" /> Complete Phase</>
                                                )}
                                            </button>
                                            <button
                                                onClick={() => setActivePhase(expanded ? null : idx)}
                                                className="flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300 bg-blue-500/10 px-3 py-2 rounded-xl border border-blue-500/20 transition-all"
                                            >
                                                <Zap className="w-3.5 h-3.5" />
                                                {expanded ? 'Hide Tip' : 'Show Tip'}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Expandable Tip */}
                                    <AnimatePresence>
                                        {expanded && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-5 md:px-6 pb-5 pt-0">
                                                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                                                        <div className="flex items-start gap-2">
                                                            <Flame className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                                                            <div>
                                                                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Pro Tip</span>
                                                                <p className="text-sm text-blue-200/80 mt-1 leading-relaxed">{plan.tip}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* Completion Banner */}
            <AnimatePresence>
                {showConfetti && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                        onClick={() => setShowConfetti(false)}
                    >
                        <div className="bg-gradient-to-br from-emerald-900 to-slate-900 border border-emerald-500/40 rounded-3xl p-10 text-center shadow-2xl max-w-md mx-4">
                            <div className="text-6xl mb-4">🎉</div>
                            <h2 className="text-2xl font-black text-white mb-2">Plan Complete!</h2>
                            <p className="text-emerald-300/80 text-sm">You've finished all phases of the {duration}-day plan for {subjectNames[subject]}. You're ready!</p>
                            <button
                                onClick={() => setShowConfetti(false)}
                                className="mt-6 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-colors"
                            >
                                Let's Go! 🚀
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Target vs Reality Matrix */}
            <div className="bg-gradient-to-br from-indigo-900/60 to-purple-900/60 border border-indigo-500/30 p-6 rounded-3xl">
                <h3 className="text-center text-indigo-200 font-bold uppercase tracking-widest text-sm mb-4">Target vs Reality Matrix</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                        <div className="text-3xl font-black text-white mb-1">0%</div>
                        <div className="text-xs text-slate-400 font-medium">Topper's Syllabus</div>
                    </div>
                    <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                        <div className="text-3xl font-black text-emerald-400 mb-1">40%</div>
                        <div className="text-xs text-slate-400 font-medium">Your Target Syllabus</div>
                    </div>
                    <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                        <div className="text-3xl font-black text-purple-400 mb-1">80%</div>
                        <div className="text-xs text-slate-400 font-medium">Marks Covered By Target</div>
                    </div>
                    <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                        <div className="text-3xl font-black text-blue-400 mb-1">100%</div>
                        <div className="text-xs text-slate-400 font-medium">Chance of Passing</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Strategy;
