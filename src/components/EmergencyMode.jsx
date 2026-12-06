import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Clock, BookOpen, CheckCircle, Flame, ArrowRight, Zap, Target } from 'lucide-react';

const EmergencyMode = () => {
    const [step, setStep] = useState(0); // 0: Start, 1: Form, 2: Result
    const [subject, setSubject] = useState('');
    const [timeLeft, setTimeLeft] = useState('');
    const [prepLevel, setPrepLevel] = useState('');
    const [activeTab, setActiveTab] = useState('plan'); // 'plan' or 'revision'

    const handleStart = () => setStep(1);
    
    const handleGenerate = (e) => {
        e.preventDefault();
        if (subject && timeLeft && prepLevel) {
            setStep(2);
        }
    };

    return (
        <div className="max-w-5xl mx-auto p-4 py-8">
            <AnimatePresence mode="wait">
                {step === 0 && (
                    <motion.div 
                        key="start"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4"
                    >
                        {/* Futuristic Emergency Banner */}
                        <div className="flex gap-4 mb-4 items-center">
                            <div className="h-[1px] w-20 bg-gradient-to-r from-transparent to-red-500/50" />
                            <div className="text-[10px] font-black text-red-500 uppercase tracking-[0.3em] flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                                Protocol 404: Critical
                                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                            </div>
                            <div className="h-[1px] w-20 bg-gradient-to-l from-transparent to-red-500/50" />
                        </div>

                        <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tighter">
                            Emergency <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">Survival</span> Mode
                        </h2>

                        <p className="text-slate-400 max-w-lg mb-12 text-sm md:text-base leading-relaxed">
                            Exams approaching fast? Don't panic. Our AI creates a fast, practical, and stress-free plan to help you focus only on what matters most.
                        </p>

                        <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl relative group overflow-hidden max-w-md w-full backdrop-blur-sm">
                            <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity">
                                <AlertTriangle className="w-20 h-20 text-red-600 rotate-12" />
                            </div>

                            <div className="relative z-10">
                                <h3 className="text-white font-bold text-lg mb-2">Initialize Survival Plan</h3>
                                <p className="text-slate-500 text-xs mb-8 italic">Maximize your chances of passing in minimal time.</p>
                                
                                <motion.button 
                                    onClick={handleStart}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full bg-gradient-to-r from-red-600 to-orange-600 text-white font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(220,38,38,0.3)] hover:shadow-[0_0_50px_rgba(220,38,38,0.5)] transition-all uppercase tracking-widest text-xs"
                                >
                                    <Flame className="w-4 h-4 fill-white animate-bounce" />
                                    Activate Emergency Mode
                                    <ArrowRight className="w-4 h-4" />
                                </motion.button>
                            </div>

                            <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-red-500/30 rounded-tl" />
                            <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-red-500/30 rounded-br" />
                        </div>

                        <div className="mt-12 flex gap-8 text-slate-600 text-[10px] font-bold uppercase tracking-widest flex-wrap justify-center">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-3 h-3 text-emerald-500/50" />
                                Smart Survival Plan
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-3 h-3 text-emerald-500/50" />
                                Rapid Revision Pack
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-3 h-3 text-emerald-500/50" />
                                Realistic Targets
                            </div>
                        </div>
                    </motion.div>
                )}

                {step === 1 && (
                    <motion.div
                        key="form"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-slate-900 border border-red-500/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(234,88,12,0.15)] max-w-md mx-auto relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-orange-500" />
                        <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                            <Target className="w-6 h-6 text-orange-500" /> Survival Setup
                        </h3>
                        <form onSubmit={handleGenerate} className="space-y-6">
                            <div>
                                <label className="block text-slate-300 font-medium mb-2 text-sm">Subject Name</label>
                                <input 
                                    type="text" 
                                    required
                                    placeholder="e.g. Data Structures, Physics" 
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-slate-300 font-medium mb-2 text-sm">Time Left</label>
                                <select 
                                    required
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors appearance-none"
                                    value={timeLeft}
                                    onChange={(e) => setTimeLeft(e.target.value)}
                                >
                                    <option value="" disabled>Select time left...</option>
                                    <option value="12h">12 Hours (Overnight)</option>
                                    <option value="1d">1 Day</option>
                                    <option value="2d">2 Days</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-slate-300 font-medium mb-2 text-sm">Preparation Level</label>
                                <select 
                                    required
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors appearance-none"
                                    value={prepLevel}
                                    onChange={(e) => setPrepLevel(e.target.value)}
                                >
                                    <option value="" disabled>Select your current state...</option>
                                    <option value="0">Zero (Starting fresh)</option>
                                    <option value="basic">Basic (Know some definitions)</option>
                                    <option value="moderate">Moderate (Studied but forgot)</option>
                                </select>
                            </div>
                            <button 
                                type="submit"
                                className="w-full bg-gradient-to-r from-red-600 to-orange-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 transition-all hover:-translate-y-1"
                            >
                                Generate Strategy <ArrowRight className="w-5 h-5" />
                            </button>
                        </form>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div
                        key="result"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-6"
                    >
                        <div className="flex items-center justify-between bg-red-500/10 border border-red-500/20 p-6 rounded-2xl shadow-inner">
                            <div>
                                <h2 className="text-2xl font-black text-white flex items-center gap-3">
                                    <AlertTriangle className="text-red-500 animate-pulse" />
                                    EMERGENCY SURVIVAL MODE ACTIVE
                                </h2>
                                <p className="text-red-200 mt-1 font-medium text-sm">Subject: {subject} | Time Left: {timeLeft} | Prep: {prepLevel.charAt(0).toUpperCase() + prepLevel.slice(1)}</p>
                            </div>
                            <button 
                                onClick={() => setStep(0)}
                                className="text-slate-400 hover:text-white underline text-sm font-semibold"
                            >
                                Reset Settings
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-4 border-b border-slate-800 pb-2">
                            <button 
                                onClick={() => setActiveTab('plan')} 
                                className={`px-6 py-3 rounded-t-xl font-bold transition-all ${activeTab === 'plan' ? 'bg-orange-500/20 text-orange-400 border-b-2 border-orange-500' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4" /> Study Plan
                                </div>
                            </button>
                            <button 
                                onClick={() => setActiveTab('revision')} 
                                className={`px-6 py-3 rounded-t-xl font-bold transition-all ${activeTab === 'revision' ? 'bg-blue-500/20 text-blue-400 border-b-2 border-blue-500' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                                <div className="flex items-center gap-2">
                                    <Zap className="w-4 h-4" /> Rapid Revision Pack
                                </div>
                            </button>
                        </div>

                        {activeTab === 'plan' && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
                                <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-2">
                                    <Target className="w-6 h-6 text-orange-500" /> Time-Based Execution Plan
                                </h3>
                                <div className="relative border-l-2 border-slate-700/50 ml-4 space-y-10 pb-4">
                                    {/* Phase 1 */}
                                    <div className="relative pl-8">
                                        <div className="absolute w-4 h-4 bg-red-500 rounded-full -left-[9px] top-1 shadow-[0_0_15px_rgba(239,68,68,0.8)] border-2 border-slate-900"></div>
                                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-2">
                                            <h4 className="font-bold text-white text-lg">Phase 1: High-Weightage Core</h4>
                                            <div className="flex gap-2">
                                                <span className="px-2.5 py-1 text-[10px] font-black bg-red-500/20 text-red-400 rounded-md uppercase tracking-wider border border-red-500/30">Must Study</span>
                                                <span className="px-2.5 py-1 text-[10px] font-bold bg-slate-800 text-slate-300 rounded-md uppercase tracking-wider">First 40% of time</span>
                                            </div>
                                        </div>
                                        <p className="text-slate-400 text-sm mb-4">Focus strictly on the most repeated PYQs. Do not read the entire textbook.</p>
                                        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50">
                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div>
                                                    <h5 className="text-xs font-bold text-slate-300 uppercase mb-2">Topics to Cover</h5>
                                                    <ul className="list-disc list-inside text-slate-400 space-y-1 text-sm">
                                                        <li>Module 1 & 2 (Highest weightage)</li>
                                                        <li>Important definitions and formulas</li>
                                                    </ul>
                                                </div>
                                                <div>
                                                    <h5 className="text-xs font-bold text-slate-300 uppercase mb-2">Action Items</h5>
                                                    <ul className="list-disc list-inside text-slate-400 space-y-1 text-sm">
                                                        <li>Memorize top 5 repeated PYQs</li>
                                                        <li>Draw block diagrams rough hand</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Phase 2 */}
                                    <div className="relative pl-8">
                                        <div className="absolute w-4 h-4 bg-orange-500 rounded-full -left-[9px] top-1 shadow-[0_0_15px_rgba(249,115,22,0.8)] border-2 border-slate-900"></div>
                                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-2">
                                            <h4 className="font-bold text-white text-lg">Phase 2: Scoring Topics</h4>
                                            <div className="flex gap-2">
                                                <span className="px-2.5 py-1 text-[10px] font-black bg-orange-500/20 text-orange-400 rounded-md uppercase tracking-wider border border-orange-500/30">Recommended</span>
                                                <span className="px-2.5 py-1 text-[10px] font-bold bg-slate-800 text-slate-300 rounded-md uppercase tracking-wider">Next 40% of time</span>
                                            </div>
                                        </div>
                                        <p className="text-slate-400 text-sm mb-4">Target easy-to-understand concepts that frequently appear as short notes or 5-markers.</p>
                                        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50">
                                            <ul className="list-disc list-inside text-slate-400 space-y-1 text-sm">
                                                <li>Differences / Distinguish between questions</li>
                                                <li>Short numericals (if applicable)</li>
                                                <li>Module 4 basic concepts</li>
                                            </ul>
                                        </div>
                                    </div>

                                    {/* Phase 3 */}
                                    <div className="relative pl-8">
                                        <div className="absolute w-4 h-4 bg-slate-600 rounded-full -left-[9px] top-1 border-2 border-slate-900"></div>
                                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-2">
                                            <h4 className="font-bold text-slate-300 text-lg">Phase 3: The Danger Zone</h4>
                                            <div className="flex gap-2">
                                                <span className="px-2.5 py-1 text-[10px] font-black bg-slate-800 text-slate-400 rounded-md uppercase tracking-wider border border-slate-700">Skip if no time</span>
                                            </div>
                                        </div>
                                        <p className="text-slate-500 text-sm mb-4">Complex derivations and tricky numericals. Do not start these unless Phase 1 & 2 are 100% done.</p>
                                    </div>

                                    {/* Phase 4 */}
                                    <div className="relative pl-8">
                                        <div className="absolute w-4 h-4 bg-emerald-500 rounded-full -left-[9px] top-1 shadow-[0_0_15px_rgba(16,185,129,0.8)] border-2 border-slate-900"></div>
                                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-2">
                                            <h4 className="font-bold text-white text-lg">Phase 4: Final Polish</h4>
                                            <div className="flex gap-2">
                                                <span className="px-2.5 py-1 text-[10px] font-black bg-emerald-500/20 text-emerald-400 rounded-md uppercase tracking-wider border border-emerald-500/30">Crucial</span>
                                                <span className="px-2.5 py-1 text-[10px] font-bold bg-slate-800 text-slate-300 rounded-md uppercase tracking-wider">Last 20% of time</span>
                                            </div>
                                        </div>
                                        <p className="text-slate-400 text-sm mb-4">Stop studying new things. Switch to the <strong>Rapid Revision Pack</strong>.</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'revision' && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                                <div className="bg-gradient-to-br from-blue-900/40 to-slate-900 border border-blue-500/30 rounded-2xl p-6 md:p-8 shadow-xl">
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                                                <Zap className="w-6 h-6 text-blue-400 fill-blue-400" /> Rapid Revision Pack
                                            </h3>
                                            <p className="text-blue-200/70 text-sm mt-1">Top 7-10 high-scoring questions. No long theory. Easy to revise in 60 mins.</p>
                                        </div>
                                        <div className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-xs font-bold border border-blue-500/30">
                                            10 Items
                                        </div>
                                    </div>
                                    
                                    <div className="grid gap-4">
                                        {[
                                            { title: "Define the core principles.", type: "Definition", needDiagram: false },
                                            { title: "Explain the architecture.", type: "Structure", needDiagram: true },
                                            { title: "Differentiate between approach A and B.", type: "Comparison", needDiagram: false },
                                            { title: "List the advantages and applications.", type: "Points", needDiagram: false },
                                            { title: "State the primary theorem.", type: "Formula", needDiagram: false },
                                            { title: "Describe the lifecycle phases.", type: "Process", needDiagram: true },
                                            { title: "Key numerical formula sheet.", type: "Cheat Sheet", needDiagram: false },
                                        ].map((item, idx) => (
                                            <div key={idx} className="bg-slate-800/60 p-5 rounded-xl border border-slate-700/50 hover:border-blue-500/50 transition-colors group">
                                                <div className="flex justify-between items-start mb-3">
                                                    <h4 className="text-white font-bold flex items-start gap-3">
                                                        <span className="bg-blue-500/20 text-blue-400 w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0 font-black">Q{idx + 1}</span>
                                                        <span className="mt-0.5">{item.title}</span>
                                                    </h4>
                                                    <span className="text-[10px] font-bold text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-700 uppercase tracking-wide">High Freq</span>
                                                </div>
                                                <div className="pl-10 space-y-3">
                                                    <div className="flex gap-2">
                                                        <span className="text-xs bg-slate-700/50 text-slate-300 px-2 py-1 rounded font-medium">{item.type}</span>
                                                        {item.needDiagram && (
                                                            <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded font-medium flex items-center gap-1">
                                                                <BookOpen className="w-3 h-3" /> Diagram Req.
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                                                        <p className="text-sm text-slate-300 font-mono text-opacity-80">
                                                            [Short concise answer point 1]<br/>
                                                            [Short concise answer point 2]<br/>
                                                            [Formula: X = Y * Z]
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default EmergencyMode;
