import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Activity, Zap, Award, BookOpen, AlertCircle } from 'lucide-react';
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, auth } from '../../firebase';

const AnalyticsDashboard = () => {
    const [streakData, setStreakData] = useState({ streak: 5, totalHours: 12, habit: [true, true, true, true, true, false, false] });
    // Mock user for now since auth might not be fully configured by user yet
    const user = auth.currentUser;

    useEffect(() => {
        // Example of how we would fetch real data
        /*
        const fetchData = async () => {
            if (user) {
                const docRef = doc(db, "users", user.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setStreakData(docSnap.data().streakData);
                }
            }
        }
        fetchData();
        */
    }, [user]);

    return (
        <div className="space-y-6">
            {!user && (
                <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 p-3 rounded-lg flex items-center gap-2 text-yellow-800 dark:text-yellow-400 text-sm">
                    <AlertCircle className="w-4 h-4" /> Data is currently in generic demo mode. Configure Firebase to sync real progress.
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Weak Analyzer */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800"
                >
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-red-500" /> Weak Topic Analyzer
                    </h3>
                    <div className="space-y-6">
                        {[
                            { subject: 'Engg Physics', topic: 'Quantum Mechanics', score: 35 },
                            { subject: 'Maths-I', topic: 'Vector Calculus', score: 42 },
                            { subject: 'App Mechanics', topic: 'Friction', score: 48 }
                        ].map((item, i) => (
                            <div key={i}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-medium text-slate-700 dark:text-slate-300">{item.subject} - {item.topic}</span>
                                    <span className="text-red-500 font-bold">{item.score}% Accuracy</span>
                                </div>
                                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-red-500 rounded-full" style={{ width: `${item.score}%` }}></div>
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">Recommended: Revise formulas & solve 10 Qs</p>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Habits */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800"
                >
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <Zap className="w-5 h-5 text-amber-500" /> Habit & Streak Tracker
                    </h3>

                    <div className="grid grid-cols-7 gap-2 mb-6">
                        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                            <div key={i} className="flex flex-col items-center gap-2">
                                <span className="text-xs text-slate-400 font-bold">{d}</span>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${streakData.habit[i] ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200/50' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                                    {streakData.habit[i] ? '✓' : ''}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl flex items-center justify-between border border-slate-100 dark:border-slate-700">
                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Current Streak</p>
                            <h4 className="text-3xl font-bold text-orange-500 flex items-center gap-1">
                                {streakData.streak} <span className="text-sm text-slate-400 font-normal">Days 🔥</span>
                            </h4>
                        </div>
                        <div className="h-10 w-px bg-slate-200 dark:bg-slate-700"></div>
                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Total Focus</p>
                            <h4 className="text-3xl font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                                {streakData.totalHours} <span className="text-sm text-slate-400 font-normal">Hrs</span>
                            </h4>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Badges */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-900 dark:to-indigo-900 rounded-2xl p-6 text-white shadow-xl"
            >
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <Award className="w-5 h-5" /> Achievements Unlocked
                </h3>
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
                    {[
                        { title: 'Early Bird', desc: 'Study before 7 AM', icon: '🌅' },
                        { title: 'Week Warrior', desc: '7 Day Streak', icon: '🔥' },
                        { title: 'Quiz Master', desc: 'Score 90% in Quiz', icon: '🧠' },
                        { title: 'Focus Ninja', desc: '4 Hour Session', icon: '⚔️' }
                    ].map((badge, i) => (
                        <div key={i} className="min-w-[140px] bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 hover:bg-white/20 transition-colors cursor-pointer text-center">
                            <div className="text-4xl mb-2">{badge.icon}</div>
                            <h4 className="font-bold text-sm mb-1">{badge.title}</h4>
                            <p className="text-[10px] text-blue-100">{badge.desc}</p>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
};

export default AnalyticsDashboard;
