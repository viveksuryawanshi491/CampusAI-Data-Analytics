import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Check, ArrowRight, Brain, AlertCircle, Save } from 'lucide-react';

const SolveMode = ({ question, subject, onClose }) => {
    const [answer, setAnswer] = useState('');
    const [feedback, setFeedback] = useState(null); // null, 'loading', 'correct', 'incorrect'
    const [analysis, setAnalysis] = useState('');
    const [splitRatio, setSplitRatio] = useState(50); // percentage for left pane

    const handleCheck = () => {
        if (!answer.trim()) return;
        setFeedback('loading');

        // Mock AI Check
        setTimeout(() => {
            const isCorrect = answer.length > 20; // Mock validation
            setFeedback(isCorrect ? 'correct' : 'incorrect');
            setAnalysis(isCorrect
                ? "Great explanation! You covered the key principles correctly. Key points included: definition, working principle, and application."
                : "Your answer seems a bit incomplete. You missed explaining the 'working principle'. This is a high-weightage topic, consider revising Chapter 3.");
        }, 1500);
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white dark:bg-slate-900 w-full h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-colors"
            >
                {/* Header */}
                <div className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex justify-between items-center transition-colors">
                    <div className="flex items-center gap-2">
                        <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded text-xs font-bold uppercase">{subject}</span>
                        <h2 className="font-bold text-slate-800 dark:text-white">Solve Mode</h2>
                    </div>
                    <div className="flex gap-2">
                        <button className="px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-sm font-medium flex items-center gap-1 transition-colors">
                            <Save className="w-4 h-4" /> Save Session
                        </button>
                        <button onClick={onClose} className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Split Content */}
                <div className="flex-1 flex overflow-hidden relative">
                    {/* Left Pane: Question */}
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-8 overflow-y-auto border-r border-slate-200 dark:border-slate-700 transition-colors" style={{ width: `${splitRatio}%` }}>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Question</h3>
                        <div className="prose dark:prose-invert max-w-none">
                            <p className="text-xl text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                                {question}
                            </p>

                            <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                                <h4 className="text-sm font-bold text-blue-800 dark:text-blue-300 flex items-center gap-2 mb-2">
                                    <Brain className="w-4 h-4" /> AI Hint
                                </h4>
                                <p className="text-sm text-blue-700 dark:text-blue-300/80">
                                    Focus on defining the core concept first, then explain its application in real-world scenarios. Don't forget to mention the governing laws/formulas if applicable.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Drag Handle (Visual only for this demo, functional via buttons if needed, but simple flex is safer) */}
                    {/* <div className="w-1 bg-slate-300 cursor-col-resize hover:bg-blue-500 transition-colors" /> */}

                    {/* Right Pane: Answer */}
                    <div className="bg-white dark:bg-slate-900 p-8 overflow-y-auto flex flex-col transition-colors" style={{ width: `${100 - splitRatio}%` }}>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Your Answer</h3>

                        <textarea
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            placeholder="Type your answer here..."
                            className="flex-1 w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500 outline-none resize-none font-mono text-slate-700 dark:text-slate-200 text-base leading-relaxed transition-colors"
                        />

                        {feedback && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`mt-4 p-4 rounded-xl border transition-colors ${feedback === 'correct' ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800' :
                                    feedback === 'incorrect' ? 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                                    }`}
                            >
                                {feedback === 'loading' ? (
                                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                                        <div className="w-4 h-4 border-2 border-slate-500 dark:border-slate-400 border-t-transparent rounded-full animate-spin" />
                                        Checking answer...
                                    </div>
                                ) : (
                                    <>
                                        <h4 className={`font-bold flex items-center gap-2 ${feedback === 'correct' ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                                            {feedback === 'correct' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                                            {feedback === 'correct' ? 'Excellent Work!' : 'Needs Improvement'}
                                        </h4>
                                        <p className="text-sm mt-1 text-slate-700 dark:text-slate-300">{analysis}</p>
                                    </>
                                )}
                            </motion.div>
                        )}

                        <div className="mt-4 flex justify-between items-center">
                            <div className="text-xs text-slate-400 dark:text-slate-500">
                                Words: {answer.trim().split(/\s+/).filter(w => w).length}
                            </div>
                            <button
                                onClick={handleCheck}
                                disabled={!answer.trim() || feedback === 'loading'}
                                className="bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold flex items-center gap-2 disabled:opacity-50 transition-all"
                            >
                                {feedback ? 'Check Again' : 'Submit Answer'} <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default SolveMode;
