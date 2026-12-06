import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { academicData } from '../data/academicData';
import { Search, Send, Clock, Sparkles, Printer, ArrowRight, PenTool, BookOpen, ChevronRight, X } from 'lucide-react';
import SolveMode from './features/SolveMode';


// Helper to simulate AI Response based on the Requested Prompt Structure
const generateMockAIResponse = (question) => {
    return `
### **Question Analysis**
**Topic:** ${question.split(' ').slice(0, 3).join(' ')}...
**Exam Weightage:** High

---

### **Answer**

**1. Definition**
${question} refers to a core concept in the syllabus. It forms the foundation for understanding advanced topics.

**2. Key Principles**
*   **Principle A:** The system operates on the conservation of energy.
*   **Principle B:** It minimizes redundancy to optimize performance.
*   **Principle C:** Key factor is the feedback loop mechanism.

**3. Working Mechanism (Step-by-Step)**
1.  **Input Stage:** Signal is received and filtered.
2.  **Processing:** The core algorithm processes according to ${question.includes('Algorithm') ? 'time complexity rules' : 'standard protocols'}.
3.  **Output:** The final result is generated with high precision.

**4. Example**
> *Consider a real-world scenario like a Traffic Light System where Time Division Multiplexing is used to allocate slots to different lanes.*

**5. Formula / Equation**
$$ E = mc^2 $$ (if applicable)

---
**💡 Exam Tip:** Focus on valid diagrams and point-wise explanations to score full marks.
    `;
};

const ExamTool = ({ title, type }) => {
    const [branch, setBranch] = useState('');
    const [year, setYear] = useState('');
    const [semester, setSemester] = useState('');
    const [subject, setSubject] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    // Feature States
    const [activeQuestionForSolve, setActiveQuestionForSolve] = useState(null);
    const [selectedQuestionForAnswer, setSelectedQuestionForAnswer] = useState(null);
    const [aiAnswer, setAiAnswer] = useState('');
    const [answering, setAnswering] = useState(false);

    // Derived logic
    const availableSemesters = year ? [(year - 1) * 2 + 1, (year - 1) * 2 + 2] : [];

    const getSubjects = () => {
        if (!year || !semester) return [];

        let targetBranch = branch;
        // First Year is Common for everyone
        if (year === '1') targetBranch = 'Common';

        if (!targetBranch) return [];

        const branchData = academicData.subjects[targetBranch];
        if (!branchData) return [];

        const yearData = branchData[year];
        if (!yearData) return [];

        const semesterData = yearData[semester];
        return semesterData ? Object.keys(semesterData) : [];
    };

    const availableSubjects = getSubjects();

    const handleGenerate = () => {
        setLoading(true);
        // Reset previous selections
        setSelectedQuestionForAnswer(null);
        setAiAnswer('');

        setTimeout(() => {
            let targetBranch = year === '1' ? 'Common' : branch;
            const data = academicData.subjects[targetBranch]?.[year]?.[semester]?.[subject];
            setResult(data);
            setLoading(false);
        }, 1200);
    };

    const handleGetAnswer = (q) => {
        setSelectedQuestionForAnswer(q);
        setAnswering(true);
        setAiAnswer('');

        // Simulating the AI Agent Prompt Delay
        setTimeout(() => {
            setAiAnswer(generateMockAIResponse(q));
            setAnswering(false);
        }, 1500);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white capitalize transition-colors">{title}</h2>

            {/* Controls */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 transition-colors">
                {/* Branch Selector */}
                <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Select Branch</label>
                    <select
                        className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                        onChange={(e) => setBranch(e.target.value)}
                        value={branch}
                    >
                        <option value="">-- Branch --</option>
                        {academicData.branches.map(b => (
                            <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Select Year</label>
                    <select className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-colors" onChange={(e) => setYear(e.target.value)} value={year}>
                        <option value="">-- Year --</option>
                        <option value="1">First Year</option>
                        <option value="2">Second Year</option>
                        <option value="3">Third Year</option>
                        <option value="4">Fourth Year</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Select Semester</label>
                    <select className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-colors" disabled={!year} onChange={(e) => setSemester(e.target.value)} value={semester}>
                        <option value="">-- Semester --</option>
                        {availableSemesters.map(s => <option key={s} value={s}>Semester {s}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Select Subject</label>
                    <select className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-colors" disabled={!semester} onChange={(e) => setSubject(e.target.value)} value={subject}>
                        <option value="">-- Subject --</option>
                        {availableSubjects.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    onClick={handleGenerate}
                    disabled={!subject || loading}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-blue-500/30 flex items-center gap-2 disabled:opacity-50 disabled:shadow-none transition-all"
                >
                    {loading ? <Clock className="animate-spin w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                    {loading ? 'Analyzing Syllabus...' : 'Generate Content'}
                </button>
            </div>

            {/* Results - Split View Layout for Questions */}
            <AnimatePresence>
                {result && type === 'questions' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col lg:flex-row gap-6 h-[600px]"
                    >
                        {/* Left Panel: Question List */}
                        <div className={`${selectedQuestionForAnswer ? 'lg:w-1/3' : 'lg:w-full'} bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col transition-all duration-500`}>
                            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-200 flex justify-between items-center transition-colors">
                                <span>Master Expected Questions</span>
                                <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 px-2 py-1 rounded-full">{result.questions.length} Items</span>
                            </div>
                            <div className="overflow-y-auto flex-1 p-4 space-y-3 custom-scrollbar">
                                {result.questions.map((q, i) => (
                                    <div
                                        key={i}
                                        onClick={() => handleGetAnswer(q)}
                                        className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${selectedQuestionForAnswer === q
                                            ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500 ring-1 ring-blue-500'
                                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500'
                                            }`}
                                    >
                                        <div className="flex justify-between items-start gap-2">
                                            <p className={`text-sm font-medium ${selectedQuestionForAnswer === q ? 'text-blue-900 dark:text-blue-300' : 'text-slate-700 dark:text-slate-300'}`}>
                                                {q}
                                            </p>
                                            <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${selectedQuestionForAnswer === q ? 'text-blue-600 dark:text-blue-400 rotate-90' : 'text-slate-400'}`} />
                                        </div>

                                        <div className="flex gap-2 mt-3">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setActiveQuestionForSolve(q); }}
                                                className="text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded hover:bg-indigo-100 dark:hover:bg-indigo-900/50 font-medium flex items-center gap-1 transition-colors"
                                            >
                                                <PenTool className="w-3 h-3" /> Practice
                                            </button>
                                            <span className="text-xs bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-2 py-1 rounded font-medium">High Prob.</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Panel: AI Answer Render */}
                        <AnimatePresence>
                            {selectedQuestionForAnswer && (
                                <motion.div
                                    initial={{ opacity: 0, x: 20, width: 0 }}
                                    animate={{ opacity: 1, x: 0, width: '100%' }}
                                    exit={{ opacity: 0, width: 0 }}
                                    className="lg:w-2/3 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
                                >
                                    <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-slate-900 to-slate-800 dark:from-slate-950 dark:to-slate-900 text-white flex justify-between items-center">
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="w-5 h-5 text-yellow-400" />
                                            <span className="font-bold">AI Exam Assistant</span>
                                        </div>
                                        <button onClick={() => setSelectedQuestionForAnswer(null)} className="text-slate-400 hover:text-white">
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-8 relative custom-scrollbar bg-white dark:bg-slate-900 transition-colors">
                                        {answering ? (
                                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white dark:bg-slate-900 z-10 transition-colors">
                                                <div className="w-12 h-12 border-4 border-blue-100 dark:border-slate-700 border-t-blue-600 dark:border-t-blue-500 rounded-full animate-spin mb-4"></div>
                                                <p className="text-slate-500 dark:text-slate-400 font-medium animate-pulse">Generating Exam-Ready Answer...</p>
                                                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Analyzing Topic • Formatting Structure • Checking Key Points</p>
                                            </div>
                                        ) : (
                                            <div className="prose max-w-none prose-slate dark:prose-invert prose-headings:font-bold prose-headings:text-slate-800 dark:prose-headings:text-white prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-li:text-slate-600 dark:prose-li:text-slate-300">
                                                <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-400 dark:border-amber-600 p-4 mb-6 text-sm text-amber-800 dark:text-amber-200 shadow-sm">
                                                    <strong>System Prompt:</strong> "You are an intelligent exam assistant. Give a well-structured answers using simple English, headings, and examples."
                                                </div>

                                                {/* Simulated Markdown Rendering by splitting and styling */}
                                                {aiAnswer.split('\n').map((line, idx) => {
                                                    if (line.startsWith('###')) return <h3 key={idx} className="text-xl font-bold mt-6 mb-3 text-blue-800 dark:text-blue-300 pb-2 border-b border-blue-100 dark:border-slate-700">{line.replace('###', '')}</h3>;
                                                    if (line.startsWith('**Question')) return <div key={idx} className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4">{line.replace(/\*\*/g, '')}</div>;
                                                    if (line.startsWith('**')) return <h4 key={idx} className="text-md font-bold mt-4 mb-2 text-slate-800 dark:text-white">{line.replace(/\*\*/g, '')}</h4>;
                                                    if (line.startsWith('*')) return <li key={idx} className="ml-4 mb-1 list-disc font-medium">{line.replace('*', '')}</li>;
                                                    if (line.startsWith('>')) return <div key={idx} className="bg-slate-50 dark:bg-slate-800 border-l-4 border-slate-400 dark:border-slate-600 p-3 italic my-4 text-slate-600 dark:text-slate-300">{line.replace('>', '')}</div>;
                                                    if (line.startsWith('---')) return <hr key={idx} className="my-6 border-slate-200 dark:border-slate-700" />;
                                                    if (line.trim() === '') return <br key={idx} />;
                                                    return <p key={idx} className="mb-2 leading-relaxed">{line}</p>;
                                                })}
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 flex justify-end gap-2 transition-colors">
                                        <button className="text-xs text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium">Report Error</button>
                                        <div className="h-4 w-px bg-slate-300 dark:bg-slate-700"></div>
                                        <button className="text-xs text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium">Copy Answer</button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                )}

                {/* Legacy Paper View (preserved) */}
                {result && type === 'paper' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden"
                    >
                        <div className="p-8 bg-white text-black font-serif">
                            <div className="text-center border-b-2 border-black pb-6 mb-8">
                                <h1 className="text-3xl font-bold uppercase mb-2">Vishwanatan College of Engineering</h1>
                                <p className="text-lg">End Semester Examination - Practice Paper</p>
                            </div>
                            <div className="space-y-6">
                                <h4 className="font-bold text-lg">Q1. Solve any Three (15 Marks)</h4>
                                <ol className="list-decimal pl-6 space-y-2">
                                    <li>{result.questions[0]}</li>
                                    <li>{result.questions[1]}</li>
                                    <li>{result.questions[2]}</li>
                                </ol>
                            </div>
                            <div className="mt-8 flex justify-end no-print">
                                <button onClick={() => window.print()} className="bg-slate-900 text-white px-4 py-2 rounded flex items-center gap-2">
                                    <Printer className="w-4 h-4" /> Print Paper
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Solve Mode Modal */}
            <AnimatePresence>
                {activeQuestionForSolve && (
                    <SolveMode
                        question={activeQuestionForSolve}
                        subject={subject}
                        onClose={() => setActiveQuestionForSolve(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default ExamTool;
