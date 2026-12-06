import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, Clock, BookOpen, ChevronRight, Save, Cloud } from 'lucide-react';
import { academicData } from '../../data/academicData';

const StudyPlanner = () => {
    const [step, setStep] = useState(1);
    const [preferences, setPreferences] = useState({
        examDate: '',
        hoursPerDay: 4,
        weakSubjects: []
    });
    const [schedule, setSchedule] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    // Mock data based on existing academicData
    const allSubjects = Object.values(academicData.subjects["1"]["1"] || {}).map((_, i) => Object.keys(academicData.subjects["1"]["1"])[i] || "Subject " + i);

    const generateSchedule = () => {
        // Simple mock algorithm
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const newSchedule = days.map(day => ({
            day,
            sessions: [
                { time: '09:00 AM - 11:00 AM', subject: 'Engineering Physics', topic: 'Quantum Mechanics', type: 'Learn' },
                { time: '02:00 PM - 04:00 PM', subject: 'Maths-I', topic: 'Matrices', type: 'Practice' },
                { time: '06:00 PM - 07:00 PM', subject: 'Revision', topic: 'Formula Review', type: 'Revise' }
            ]
        }));
        setSchedule(newSchedule);
        setStep(2);
        saveToCloud(newSchedule);
    };

    const saveToCloud = (data) => {
        setIsSaving(true);
        // Mocking Cloud Save
        setTimeout(() => {
            setIsSaving(false);
            console.log("Saved to Firebase!", data);
        }, 1500);
    };

    return (
        <div className="max-w-5xl mx-auto">
            {step === 1 ? (
                <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 transition-colors">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" /> Smart Study Planner
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Target Exam Date</label>
                                <input
                                    type="date"
                                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 dark:text-slate-200"
                                    onChange={(e) => setPreferences({ ...preferences, examDate: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Daily Study Hours</label>
                                <input
                                    type="range"
                                    min="1" max="12"
                                    value={preferences.hoursPerDay}
                                    onChange={(e) => setPreferences({ ...preferences, hoursPerDay: e.target.value })}
                                    className="w-full accent-blue-600 dark:accent-blue-500"
                                />
                                <div className="text-right text-sm text-blue-600 dark:text-blue-400 font-bold">{preferences.hoursPerDay} Hours</div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Prioritize Subjects (Weak Areas)</label>
                            <div className="flex flex-wrap gap-2">
                                {['Engg Physics', 'Maths-I', 'Chemistry', 'Mechanics', 'C Programming'].map(sub => (
                                    <button
                                        key={sub}
                                        onClick={() => {
                                            const weaks = preferences.weakSubjects.includes(sub)
                                                ? preferences.weakSubjects.filter(w => w !== sub)
                                                : [...preferences.weakSubjects, sub];
                                            setPreferences({ ...preferences, weakSubjects: weaks });
                                        }}
                                        className={`px-3 py-1.5 text-sm rounded-full border transition-all ${preferences.weakSubjects.includes(sub)
                                            ? 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 font-medium'
                                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                                            }`}
                                    >
                                        {sub}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end">
                        <button
                            onClick={generateSchedule}
                            className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-transform hover:scale-105"
                        >
                            Generate AI Plan <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Your Weekly Schedule</h2>
                        <div className="flex items-center gap-4">
                            {isSaving ? (
                                <span className="text-sm text-blue-600 dark:text-blue-400 flex items-center gap-1"><Cloud className="w-4 h-4 animate-bounce" /> Saving to Cloud...</span>
                            ) : (
                                <span className="text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><CheckCircle className="w-4 h-4" /> Saved to Cloud</span>
                            )}
                            <button onClick={() => setStep(1)} className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm font-medium">Configure Again</button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {schedule.map((day, idx) => (
                            <motion.div
                                key={day.day}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm"
                            >
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-slate-800 dark:text-white">{day.day}</h3>
                                    <span className="text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-1 rounded">3 Sessions</span>
                                </div>
                                <div className="space-y-3">
                                    {day.sessions.map((sess, i) => (
                                        <div key={i} className="flex gap-3 items-start p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700">
                                            <div className={`mt-1 w-2 h-2 rounded-full ${sess.type === 'Learn' ? 'bg-blue-500' : sess.type === 'Practice' ? 'bg-purple-500' : 'bg-orange-500'}`}></div>
                                            <div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mb-0.5">{sess.time}</p>
                                                <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{sess.subject}</h4>
                                                <p className="text-xs text-slate-600 dark:text-slate-400">{sess.topic}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudyPlanner;
