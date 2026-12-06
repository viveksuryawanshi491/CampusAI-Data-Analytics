import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    MessageCircleQuestion, Send, Lightbulb, BookOpen, ListChecks, 
    Mic, MicOff, RefreshCw, Copy, CheckCircle2, Sparkles, 
    ChevronRight, Trash2, Clock, Zap
} from 'lucide-react';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

const DOUBT_HISTORY_KEY = 'campusai_doubt_history';

const formatBoldText = (text) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={i} className="text-white bg-violet-500/10 px-1 rounded font-bold border-b border-violet-500/30">{part.slice(2, -2)}</strong>;
        }
        return part;
    });
};

const formatResponse = (text) => {
    const lines = text.split('\n');
    let formatted = [];

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        if (line.startsWith('### ')) {
            formatted.push(<h3 key={i} className="text-lg font-bold text-white mt-5 mb-2 flex items-center gap-2">{formatBoldText(line.replace('### ', ''))}</h3>);
        } else if (line.startsWith('## ')) {
            formatted.push(<h2 key={i} className="text-xl font-bold text-violet-400 mt-6 mb-3">{formatBoldText(line.replace('## ', ''))}</h2>);
        } else if (line.startsWith('# ')) {
            formatted.push(<h1 key={i} className="text-2xl font-extrabold text-violet-500 mt-6 mb-3 border-b border-slate-700 pb-2">{formatBoldText(line.replace('# ', ''))}</h1>);
        } else if (line.startsWith('* ') || line.startsWith('- ')) {
            formatted.push(
                <li key={i} className="ml-5 mb-1.5 text-slate-300 list-disc marker:text-violet-500">
                    {formatBoldText(line.substring(2))}
                </li>
            );
        } else if (line.trim().match(/^\d+\.\s/)) {
            formatted.push(
                <li key={i} className="ml-5 mb-1.5 text-slate-300 list-decimal marker:text-violet-500 marker:font-bold">
                    {formatBoldText(line.replace(/^\d+\.\s/, ''))}
                </li>
            );
        } else if (line.startsWith('> ')) {
            formatted.push(
                <blockquote key={i} className="border-l-4 border-violet-500 pl-4 py-1 my-3 bg-violet-500/10 text-slate-300 italic rounded-r">
                    {formatBoldText(line.replace('> ', ''))}
                </blockquote>
            );
        } else if (line.trim() === '') {
            formatted.push(<div key={i} className="h-1.5"></div>);
        } else {
            formatted.push(<p key={i} className="text-slate-300 mb-2 leading-relaxed text-sm">{formatBoldText(line)}</p>);
        }
    }
    return formatted;
};

const DoubtSolver = () => {
    const [doubtInput, setDoubtInput] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [currentAnswer, setCurrentAnswer] = useState('');
    const [currentQuestion, setCurrentQuestion] = useState('');
    const [activeMode, setActiveMode] = useState(null); // 'explain', 'example', 'points'
    const [copied, setCopied] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [doubtHistory, setDoubtHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);

    const answerRef = useRef(null);
    const recognitionRef = useRef(null);
    const inputRef = useRef(null);

    // Load doubt history from localStorage
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(DOUBT_HISTORY_KEY) || '[]');
            setDoubtHistory(saved);
        } catch { setDoubtHistory([]); }
    }, []);

    // Save doubt history
    const saveToHistory = (question, answer) => {
        const entry = { question, answer, timestamp: Date.now() };
        const updated = [entry, ...doubtHistory].slice(0, 30);
        setDoubtHistory(updated);
        localStorage.setItem(DOUBT_HISTORY_KEY, JSON.stringify(updated));

        // Track in study tracker
        try {
            const tracker = JSON.parse(localStorage.getItem('campusai_study_tracker') || '{}');
            tracker.doubtsCleared = (tracker.doubtsCleared || 0) + 1;
            tracker.lastActivity = Date.now();

            // Track daily streak
            const today = new Date().toDateString();
            if (!tracker.dailyLog) tracker.dailyLog = {};
            if (!tracker.dailyLog[today]) tracker.dailyLog[today] = { doubts: 0, answers: 0, questions: 0 };
            tracker.dailyLog[today].doubts += 1;
            localStorage.setItem('campusai_study_tracker', JSON.stringify(tracker));
        } catch {}
    };

    // Speech recognition setup
    const startListening = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Speech recognition is not supported in your browser. Please use Chrome or Edge.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-IN';

        recognition.onresult = (event) => {
            let transcript = '';
            for (let i = 0; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            setDoubtInput(transcript);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
    };

    const stopListening = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        setIsListening(false);
    };

    const generateDoubtAnswer = async (question, mode = null) => {
        if (!question.trim()) return;

        setIsGenerating(true);
        setCurrentAnswer('');
        setCurrentQuestion(question);
        setActiveMode(mode);

        let modeInstruction = '';
        if (mode === 'explain') {
            modeInstruction = `Explain this concept in the simplest way possible. Use analogies, everyday language, and avoid jargon. 
            Make it so a 10-year-old could understand. Keep it under 200 words.`;
        } else if (mode === 'example') {
            modeInstruction = `Give 2-3 clear, practical examples for this concept. Each example should be:
            - Relatable and easy to visualize
            - Show input → output or before → after
            - Relevant to exam scenarios
            Keep each example brief (2-3 lines).`;
        } else if (mode === 'points') {
            modeInstruction = `List the most important exam-oriented points for this topic. Format as:
            - 5-8 bullet points maximum
            - Each point should be 1 line (concise, no fluff)
            - Highlight which points are "most repeated in exams"
            - Include any key formulas or definitions
            Add a "🎯 Exam Tip" at the end.`;
        } else {
            modeInstruction = `Give a short, exam-oriented explanation. Include:
            1. **Key Points** (3-5 bullet points)
            2. **Simple Example** (1 practical example)
            3. **When to use in exams** (1-2 lines on where this appears in papers)
            Keep the total answer under 300 words. Be concise and marks-focused.`;
        }

        const prompt = `You are campusAI Doubt Solver — a fast, exam-focused AI tutor for engineering students.
        
Student's Doubt: "${question}"

${modeInstruction}

Rules:
- NO long paragraphs or theory dumps
- Use markdown formatting (bold, bullets, headers)
- Be direct and exam-relevant
- If it's a formula, write it clearly
- End with a one-line exam tip if applicable`;

        const groqKey = import.meta.env.VITE_GROQ_API_KEY;
        const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

        try {
            // Try Groq first (fastest)
            if (groqKey) {
                try {
                    const groq = new OpenAI({
                        apiKey: groqKey,
                        baseURL: "https://api.groq.com/openai/v1",
                        dangerouslyAllowBrowser: true
                    });
                    const stream = await groq.chat.completions.create({
                        model: "llama-3.3-70b-versatile",
                        messages: [
                            { role: "system", content: "You are a concise exam-focused tutor. Give short, structured answers." },
                            { role: "user", content: prompt }
                        ],
                        stream: true,
                    });

                    let text = '';
                    for await (const chunk of stream) {
                        text += chunk.choices[0]?.delta?.content || "";
                        setCurrentAnswer(text);
                        if (answerRef.current) answerRef.current.scrollTop = answerRef.current.scrollHeight;
                    }
                    saveToHistory(question, text);
                    return;
                } catch (err) {
                    console.warn("Groq failed, trying Gemini...", err.message);
                }
            }

            // Fallback to Gemini
            if (geminiKey) {
                const genAI = new GoogleGenerativeAI(geminiKey);
                const model = genAI.getGenerativeModel({ model: "gemini-pro" });
                const result = await model.generateContentStream(prompt);
                let text = '';
                for await (const chunk of result.stream) {
                    text += chunk.text();
                    setCurrentAnswer(text);
                    if (answerRef.current) answerRef.current.scrollTop = answerRef.current.scrollHeight;
                }
                saveToHistory(question, text);
                return;
            }

            // Mock fallback
            setCurrentAnswer(`## Quick Answer: ${question}\n\n### Key Points\n- This is a placeholder response\n- Configure your Groq or Gemini API key in the .env file\n- Restart the dev server after adding keys\n\n> 🎯 Exam Tip: Always structure answers with definitions first, then examples.`);
        } catch (error) {
            console.error("Doubt Solver Error:", error);
            setCurrentAnswer(`### ⚠️ Error\n\n${error.message}\n\nPlease check your API keys and try again.`);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSubmit = () => {
        if (!doubtInput.trim() || isGenerating) return;
        generateDoubtAnswer(doubtInput);
    };

    const handleQuickAction = (mode) => {
        const question = doubtInput.trim() || currentQuestion;
        if (!question) {
            inputRef.current?.focus();
            return;
        }
        generateDoubtAnswer(question, mode);
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(currentAnswer);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const clearHistory = () => {
        setDoubtHistory([]);
        localStorage.removeItem(DOUBT_HISTORY_KEY);
    };

    const quickSuggestions = [
        "What is normalization in DBMS?",
        "Explain deadlock in OS",
        "BFS vs DFS difference",
        "What is TCP 3-way handshake?",
        "Explain backpropagation simply",
        "What is virtual memory?",
    ];

    return (
        <div className="flex flex-col h-[calc(100vh-10rem)] gap-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl shadow-violet-900/10">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                    <div className="flex items-center gap-3">
                        <div className="bg-violet-500/10 p-2.5 rounded-xl border border-violet-500/20 shadow-[0_0_15px_rgba(139,92,246,0.15)]">
                            <MessageCircleQuestion className="w-6 h-6 text-violet-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-extrabold text-white">AI Doubt Solver</h2>
                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Instant Exam-Oriented Answers</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowHistory(!showHistory)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest border transition-all flex items-center gap-2 ${
                                showHistory 
                                    ? 'bg-violet-600 text-white border-violet-500' 
                                    : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:border-slate-600'
                            }`}
                        >
                            <Clock className="w-3.5 h-3.5" />
                            History ({doubtHistory.length})
                        </button>
                    </div>
                </div>

                {/* Input Area */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <input
                            ref={inputRef}
                            type="text"
                            placeholder="Ask any doubt... e.g., 'What is normalization in DBMS?'"
                            value={doubtInput}
                            onChange={(e) => setDoubtInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                            className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-2xl pl-5 pr-24 py-4 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-sm font-medium shadow-inner placeholder:text-slate-500"
                        />
                        <div className="absolute right-2 top-2 flex items-center gap-1.5">
                            <button
                                onClick={isListening ? stopListening : startListening}
                                className={`p-2 rounded-xl transition-all ${
                                    isListening 
                                        ? 'bg-red-600 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.4)]' 
                                        : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-700'
                                }`}
                                title={isListening ? "Stop listening" : "Speak your doubt"}
                            >
                                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isGenerating || !doubtInput.trim()}
                                className="p-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-900/30"
                            >
                                {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quick Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-800/50">
                    <button
                        onClick={() => handleQuickAction('explain')}
                        disabled={isGenerating}
                        className="px-4 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 text-white text-xs font-black uppercase tracking-widest rounded-xl border border-white/10 transition-all flex items-center gap-2 shadow-lg shadow-amber-900/20"
                    >
                        <Lightbulb className="w-3.5 h-3.5" />
                        Explain Simply
                    </button>
                    <button
                        onClick={() => handleQuickAction('example')}
                        disabled={isGenerating}
                        className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white text-xs font-black uppercase tracking-widest rounded-xl border border-white/10 transition-all flex items-center gap-2 shadow-lg shadow-emerald-900/20"
                    >
                        <BookOpen className="w-3.5 h-3.5" />
                        Give Example
                    </button>
                    <button
                        onClick={() => handleQuickAction('points')}
                        disabled={isGenerating}
                        className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-black uppercase tracking-widest rounded-xl border border-white/10 transition-all flex items-center gap-2 shadow-lg shadow-blue-900/20"
                    >
                        <ListChecks className="w-3.5 h-3.5" />
                        Important Points
                    </button>

                    <div className="flex-1 hidden sm:block"></div>
                    
                    {activeMode && (
                        <div className="bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700 text-[10px] font-black uppercase tracking-widest text-violet-400 flex items-center gap-1.5">
                            <Sparkles className="w-3 h-3" />
                            {activeMode === 'explain' ? 'Simple Mode' : activeMode === 'example' ? 'Example Mode' : activeMode === 'points' ? 'Key Points Mode' : 'Full Answer'}
                        </div>
                    )}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex flex-col lg:flex-row flex-1 gap-6 min-h-0">

                {/* History Panel (Collapsible) */}
                <AnimatePresence>
                    {showHistory && (
                        <motion.div
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: '100%', opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full lg:w-[30%] flex flex-col bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-xl"
                        >
                            <div className="px-5 py-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
                                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest">Recent Doubts</h3>
                                {doubtHistory.length > 0 && (
                                    <button onClick={clearHistory} className="text-red-400 hover:text-red-300 transition-colors" title="Clear history">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                            <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                                {doubtHistory.length === 0 ? (
                                    <div className="text-center text-slate-500 mt-10 text-sm">No doubts asked yet</div>
                                ) : (
                                    doubtHistory.map((item, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => {
                                                setDoubtInput(item.question);
                                                setCurrentQuestion(item.question);
                                                setCurrentAnswer(item.answer);
                                            }}
                                            className="w-full text-left p-3 rounded-xl border border-slate-700/30 bg-slate-800/20 hover:border-slate-600 hover:bg-slate-800/40 transition-all group"
                                        >
                                            <p className="text-xs text-slate-200 font-semibold line-clamp-2 group-hover:text-white transition-colors">{item.question}</p>
                                            <p className="text-[10px] text-slate-500 mt-1.5 flex items-center gap-1">
                                                <Clock className="w-2.5 h-2.5" />
                                                {new Date(item.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </button>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Answer Panel */}
                <div className="flex-1 flex flex-col bg-[#0b1120] border border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-violet-900/10 relative">
                    
                    {/* Decorative glow */}
                    <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-violet-500/8 rounded-full blur-[100px] pointer-events-none" />

                    {/* Answer Display */}
                    <div
                        ref={answerRef}
                        className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar relative z-10 scroll-smooth"
                    >
                        {!currentQuestion && !isGenerating && !currentAnswer ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-6">
                                <div className="w-20 h-20 bg-violet-500/10 rounded-full flex items-center justify-center border border-violet-500/20 shadow-[0_0_30px_rgba(139,92,246,0.1)]">
                                    <MessageCircleQuestion className="w-10 h-10 text-violet-500/60" />
                                </div>
                                <div className="text-center">
                                    <h3 className="text-xl font-bold text-slate-400 mb-2">Ask Any Doubt</h3>
                                    <p className="text-sm max-w-sm text-slate-500">Type your question or use voice input. Use the quick buttons for different explanation styles.</p>
                                </div>

                                {/* Quick Suggestions */}
                                <div className="flex flex-wrap justify-center gap-2 mt-4 max-w-lg">
                                    {quickSuggestions.map((s, i) => (
                                        <button
                                            key={i}
                                            onClick={() => { setDoubtInput(s); generateDoubtAnswer(s); }}
                                            className="px-3 py-1.5 bg-slate-800/50 hover:bg-violet-600/20 text-slate-400 hover:text-violet-300 border border-slate-700/50 hover:border-violet-500/30 rounded-full text-xs font-medium transition-all flex items-center gap-1.5"
                                        >
                                            <ChevronRight className="w-3 h-3" />
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-5">
                                {/* Question Context */}
                                <div className="bg-violet-900/10 border-l-4 border-violet-500 p-4 rounded-r-xl">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-violet-400 uppercase tracking-wider">Your Doubt</span>
                                        {activeMode && (
                                            <span className="text-[10px] font-bold text-violet-300 bg-violet-500/20 px-2 py-0.5 rounded-full uppercase">
                                                {activeMode === 'explain' ? '💡 Simple' : activeMode === 'example' ? '📖 Example' : activeMode === 'points' ? '📋 Key Points' : '✨ Full'}
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-lg font-bold text-white mt-1">{currentQuestion}</h3>
                                </div>

                                {/* Answer Content */}
                                <div className="prose prose-invert max-w-none">
                                    {isGenerating && !currentAnswer ? (
                                        <div className="space-y-3 py-4 animate-pulse">
                                            <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                                            <div className="h-4 bg-slate-800 rounded w-1/2"></div>
                                            <div className="h-4 bg-slate-800 rounded w-5/6"></div>
                                            <div className="h-4 bg-slate-800 rounded w-2/3 mt-4"></div>
                                            <div className="flex items-center gap-3 mt-6 text-violet-400 text-sm font-medium">
                                                <RefreshCw className="w-4 h-4 animate-spin" />
                                                Solving your doubt...
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="pb-8">
                                            {formatResponse(currentAnswer)}
                                            {isGenerating && (
                                                <span className="inline-block w-2 h-4 bg-violet-500 ml-1 animate-ping"></span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Tools */}
                    <AnimatePresence>
                        {currentAnswer && !isGenerating && (
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                className="bg-slate-900/90 border-t border-slate-800 p-4 flex flex-wrap justify-between items-center backdrop-blur-md z-20 gap-3"
                            >
                                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                    Doubt Resolved • Exam-Optimized
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleCopy}
                                        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-sm font-semibold transition-colors"
                                    >
                                        {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                                        {copied ? 'Copied!' : 'Copy'}
                                    </button>
                                    <button
                                        onClick={() => { setCurrentAnswer(''); setCurrentQuestion(''); setDoubtInput(''); setActiveMode(null); }}
                                        className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-900/30 rounded-xl text-sm font-semibold transition-colors"
                                    >
                                        <Zap className="w-4 h-4" />
                                        New Doubt
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default DoubtSolver;
