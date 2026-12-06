import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Coffee, Brain, Volume2, VolumeX } from 'lucide-react';

const PomodoroTimer = () => {
    const [isActive, setIsActive] = useState(false);
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [mode, setMode] = useState('focus'); // focus, shortBreak, longBreak
    const [soundEnabled, setSoundEnabled] = useState(false);
    const [sessionsCompleted, setSessionsCompleted] = useState(0);

    useEffect(() => {
        let interval = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(timeLeft - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
            if (mode === 'focus') {
                setSessionsCompleted(s => s + 1);
                setMode('shortBreak');
                setTimeLeft(5 * 60);
            } else {
                setMode('focus');
                setTimeLeft(25 * 60);
            }
            if (soundEnabled) {
                // Mock notification sound
                alert("Timer Complete!");
            }
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft, mode, soundEnabled]);

    const toggleTimer = () => setIsActive(!isActive);
    const resetTimer = () => {
        setIsActive(false);
        setMode('focus');
        setTimeLeft(25 * 60);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="max-w-md mx-auto">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors"
            >
                <div className={`p-6 text-center text-white transition-colors duration-500 ${mode === 'focus' ? 'bg-indigo-600 dark:bg-indigo-700' : 'bg-teal-500 dark:bg-teal-600'}`}>
                    <h2 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
                        {mode === 'focus' ? <Brain className="w-6 h-6" /> : <Coffee className="w-6 h-6" />}
                        {mode === 'focus' ? 'Focus Mode' : 'Break Time'}
                    </h2>
                    <p className="opacity-80">Sessions completed today: {sessionsCompleted}</p>
                </div>

                <div className="p-8 flex flex-col items-center">
                    <div className="relative mb-8">
                        <motion.div
                            className="text-7xl font-mono font-bold text-slate-800 dark:text-slate-100 tracking-wider"
                            key={timeLeft}
                            initial={{ scale: 1.1 }}
                            animate={{ scale: 1 }}
                        >
                            {formatTime(timeLeft)}
                        </motion.div>
                    </div>

                    <div className="flex gap-4 mb-8">
                        <button
                            onClick={toggleTimer}
                            className={`p-4 rounded-full text-white shadow-lg transition-transform hover:scale-110 active:scale-95 ${isActive ? 'bg-amber-500 hover:bg-amber-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}
                        >
                            {isActive ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                        </button>
                        <button
                            onClick={resetTimer}
                            className="p-4 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700 transition-transform hover:scale-110 active:scale-95"
                        >
                            <RotateCcw className="w-8 h-8" />
                        </button>
                    </div>

                    <div className="w-full flex justify-between items-center text-sm text-slate-500 dark:text-slate-400 px-4 py-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                        <span>Ambient Sound</span>
                        <button onClick={() => setSoundEnabled(!soundEnabled)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
                            {soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> : <VolumeX className="w-4 h-4" />}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default PomodoroTimer;
